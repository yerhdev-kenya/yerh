import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Logo } from "@/components/yerh/Logo";
import { Award } from "lucide-react";
import type { CertificatePdfData } from "@/lib/certificate-pdf";

function CertQr({ verifyUrl, size = 96 }: { verifyUrl: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(verifyUrl, { margin: 1, width: size * 2 }).then((url) => {
      if (!cancelled) setDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [verifyUrl, size]);

  if (!dataUrl) {
    return <div className="rounded-sm bg-white p-1" style={{ width: size, height: size }} />;
  }
  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      className="rounded-sm bg-white p-1"
      alt="Certificate verification QR code"
    />
  );
}

const KIND_LABEL: Record<CertificatePdfData["certificateType"], string> = {
  course: "Course Certificate",
  bootcamp: "Bootcamp Certificate",
  incubation: "Incubation Certificate",
};

export function CertificateCard({ certificate }: { certificate: CertificatePdfData }) {
  const c = certificate;
  return (
    <div className="relative overflow-hidden rounded-xl border-2 border-gold/50 bg-gradient-to-br from-white via-white to-accent/30 p-8 shadow-elevated sm:p-12">
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 size-56 rounded-full bg-navy/5 blur-3xl" />

      <div className="relative flex items-center justify-between">
        <Logo />
        <div className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold-foreground">
          <Award className="size-3.5" /> {KIND_LABEL[c.certificateType]}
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
          {c.credentialTitle}
        </div>
        <div className="mt-1 text-sm text-muted-foreground">{c.footerText}</div>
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
          <CertQr verifyUrl={c.verifyUrl} />
          <div className="text-left text-xs text-muted-foreground">
            <div>Certificate No.</div>
            <div className="font-mono font-semibold text-navy">{c.certificateNumber}</div>
            <div className="mt-1">Issued {new Date(c.issuedAt).toLocaleDateString()}</div>
            <div className="mt-1 max-w-40 truncate text-navy/70" title={c.verifyUrl}>
              {c.verifyUrl.replace(/^https?:\/\//, "")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
