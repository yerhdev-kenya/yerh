import type { Certificate } from "@/app/mock-data";
import { Logo } from "@/components/yerh/Logo";
import { Award } from "lucide-react";

/**
 * Deterministic fake QR code — purely visual for the prototype.
 * Renders a stable pixel pattern seeded from the certificate id so the
 * same certificate always renders the same "code".
 */
function FakeQr({ seed, size = 96 }: { seed: string; size?: number }) {
  const grid = 9;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;

  const cells: boolean[] = [];
  for (let i = 0; i < grid * grid; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    cells.push((h >>> 16) % 100 < 46);
  }
  const cell = size / grid;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="rounded-sm bg-white p-1"
      role="img"
      aria-label="Certificate verification code"
    >
      {cells.map((on, i) => {
        if (!on) return null;
        const x = (i % grid) * cell;
        const y = Math.floor(i / grid) * cell;
        return <rect key={i} x={x} y={y} width={cell} height={cell} fill="oklch(0.2 0.02 264)" />;
      })}
      {/* corner finder squares, like a real QR */}
      {[
        [0, 0],
        [grid - 3, 0],
        [0, grid - 3],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          <rect
            x={cx * cell}
            y={cy * cell}
            width={cell * 3}
            height={cell * 3}
            fill="oklch(0.2 0.02 264)"
          />
          <rect
            x={cx * cell + cell * 0.6}
            y={cy * cell + cell * 0.6}
            width={cell * 1.8}
            height={cell * 1.8}
            fill="white"
          />
          <rect
            x={cx * cell + cell * 1.1}
            y={cy * cell + cell * 1.1}
            width={cell * 0.8}
            height={cell * 0.8}
            fill="oklch(0.2 0.02 264)"
          />
        </g>
      ))}
    </svg>
  );
}

export function CertificateCard({
  certificate,
  verifyUrl,
}: {
  certificate: Certificate;
  verifyUrl: string;
}) {
  const c = certificate;
  return (
    <div className="relative overflow-hidden rounded-xl border-2 border-gold/50 bg-gradient-to-br from-white via-white to-accent/30 p-8 shadow-elevated sm:p-12">
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 size-56 rounded-full bg-navy/5 blur-3xl" />

      <div className="relative flex items-center justify-between">
        <Logo />
        <div className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold-foreground">
          <Award className="size-3.5" />{" "}
          {c.type === "Course"
            ? "Course Certificate"
            : c.type === "Bootcamp"
              ? "Bootcamp Certificate"
              : "Incubation Certificate"}
        </div>
      </div>

      <div className="relative mt-10 text-center">
        <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
          This certifies that
        </div>
        <div className="mt-3 font-display text-3xl font-bold text-navy sm:text-4xl">
          {c.recipientName}
        </div>
        <div className="mt-4 text-sm text-muted-foreground">has successfully completed</div>
        <div className="mt-2 font-display text-xl font-semibold text-navy sm:text-2xl">
          {c.refTitle}
        </div>
        <div className="mt-1 text-sm text-muted-foreground">{c.refSubtitle}</div>
      </div>

      <div className="relative mt-12 flex flex-col items-center justify-between gap-8 border-t border-dashed border-border pt-8 sm:flex-row sm:items-end">
        <div className="text-center sm:text-left">
          <div className="font-display text-lg font-semibold italic text-navy">
            {c.signatoryName}
          </div>
          <div className="mt-1 h-px w-40 bg-border" />
          <div className="mt-1 text-xs text-muted-foreground">{c.signatoryTitle}</div>
        </div>

        <div className="flex items-center gap-4">
          <FakeQr seed={c.id} />
          <div className="text-left text-xs text-muted-foreground">
            <div>Certificate No.</div>
            <div className="font-mono font-semibold text-navy">{c.id}</div>
            <div className="mt-1">Issued {c.issueDate}</div>
            <div className="mt-1 max-w-40 truncate text-navy/70" title={verifyUrl}>
              {verifyUrl}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
