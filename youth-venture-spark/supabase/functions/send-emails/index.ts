// Drains public.email_outbox and delivers each queued notification over SMTP.
//
// Runs with the service-role key, so it bypasses RLS on email_outbox (which has
// no client write policies by design). Invoke on a schedule (pg_cron / an
// external cron hitting this URL) or on demand.
//
// Required secrets (Edge Function environment):
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM_NAME, SITE_URL
//   SMTP_FROM_EMAIL (optional, defaults to SMTP_USER)
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (provided automatically)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const MAX_ATTEMPTS = 5;
const BATCH_SIZE = 25;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface OutboxRow {
  id: string;
  recipient_email: string;
  subject: string;
  body_text: string;
  link_path: string | null;
  attempts: number;
}

function sanitizeSubjectHeader(value: string): string {
  const normalized = value
    .replace(/[\r\n]+/g, " ")
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const safe = normalized.startsWith("=?") ? normalized.slice(2).trim() : normalized;
  return safe || "YERH Notification";
}

function htmlBody(row: OutboxRow, siteUrl: string): string {
  const link = row.link_path ? `${siteUrl.replace(/\/$/, "")}${row.link_path}` : null;
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<!doctype html>
<html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#111827">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <p style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#9a7b2f;margin:0 0 16px">YERH</p>
    <h1 style="font-size:20px;line-height:1.35;margin:0 0 12px">${esc(row.subject)}</h1>
    <p style="font-size:15px;line-height:1.6;color:#374151;white-space:pre-line;margin:0 0 24px">${esc(row.body_text)}</p>
    ${
      link
        ? `<a href="${esc(link)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-size:14px">View in YERH</a>`
        : ""
    }
    <p style="font-size:12px;color:#9ca3af;margin:32px 0 0">
      You are receiving this because of activity on your YERH account.
      Manage email notifications in your dashboard settings.
    </p>
  </div>
</body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const host = Deno.env.get("SMTP_HOST")!;
  const port = Number(Deno.env.get("SMTP_PORT") ?? "465");
  const user = Deno.env.get("SMTP_USER")!;
  const pass = Deno.env.get("SMTP_PASS")!;
  const fromName = Deno.env.get("SMTP_FROM_NAME") ?? "YERH";
  const fromEmail = Deno.env.get("SMTP_FROM_EMAIL") ?? user;
  const siteUrl = Deno.env.get("SITE_URL") ?? "https://yerh.org";

  const { data: rows, error } = await supabase
    .from("email_outbox")
    .select("id, recipient_email, subject, body_text, link_path, attempts")
    .eq("status", "pending")
    .lte("scheduled_for", new Date().toISOString())
    .order("created_at", { ascending: true })
    .limit(BATCH_SIZE);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
  if (!rows?.length) {
    return new Response(JSON.stringify({ sent: 0, failed: 0 }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
  

  // Port 465 is implicit TLS (SSL on connect), not STARTTLS.
  const client = new SMTPClient({
    connection: {
      hostname: host,
      port,
      tls: port === 465,
      auth: { username: user, password: pass },
    },
  });

  let sent = 0;
  let failed = 0;

  for (const row of rows as OutboxRow[]) {
    // Claim the row so a concurrent run cannot pick it up.
    const { data: claimed } = await supabase
      .from("email_outbox")
      .update({ status: "sending", attempts: row.attempts + 1 })
      .eq("id", row.id)
      .eq("status", "pending")
      .select("id");
    if (!claimed?.length) continue;

    try {
      await client.send({
        from: `${fromName} <${fromEmail}>`,
        to: row.recipient_email,
        subject: sanitizeSubjectHeader(row.subject),
        content: row.body_text,
        html: htmlBody(row, siteUrl),
      });
      await supabase
        .from("email_outbox")
        .update({ status: "sent", sent_at: new Date().toISOString(), last_error: null })
        .eq("id", row.id);
      sent++;
    } catch (e) {
      const attempts = row.attempts + 1;
      await supabase
        .from("email_outbox")
        .update({
          status: attempts >= MAX_ATTEMPTS ? "failed" : "pending",
          last_error: String(e),
        })
        .eq("id", row.id);
      failed++;
    }
  }

  try {
    await client.close();
  } catch {
    // connection already torn down
  }

  return new Response(JSON.stringify({ sent, failed }), {
    headers: { ...cors, "Content-Type": "application/json" },
  });
});
