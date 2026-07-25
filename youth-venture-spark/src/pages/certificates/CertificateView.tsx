import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { CertificateCard } from "@/components/yerh/CertificateCard";
import { EmptyHint } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/app/progress-context";
import { downloadCertificatePdf } from "@/lib/certificate-pdf";
import { ArrowLeft, Download, Link2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function CertificateView() {
  const { id } = useParams();
  const { allCertificates } = useProgress();
  const certificate = allCertificates.find((c) => c.id === id);
  const verifyUrl = `yerh.kcau.ac.ke/verify/${id}`;
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!certificate) return;
    setDownloading(true);
    try {
      await downloadCertificatePdf(certificate, verifyUrl);
      toast.success("Certificate downloaded", {
        description: "A clean PDF file was saved, with a scannable QR code.",
      });
    } catch {
      toast.error("Couldn't generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${verifyUrl}`);
      toast.success("Verification link copied");
    } catch {
      toast("Verification link: https://" + verifyUrl);
    }
  };

  if (!certificate) {
    return (
      <AppShell
        title="Certificate"
        actions={
          <Link to="/certificates">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4" /> My certificates
            </Button>
          </Link>
        }
      >
        <EmptyHint>We couldn't find that certificate. It may not have been issued yet.</EmptyHint>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Certificate"
      subtitle={certificate.refTitle}
      actions={
        <Link to="/certificates">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> My certificates
          </Button>
        </Link>
      }
    >
      <div className="mx-auto max-w-3xl">
        <CertificateCard certificate={certificate} verifyUrl={verifyUrl} />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
          <Button
            onClick={handleDownload}
            disabled={downloading}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <Download className="size-4" /> {downloading ? "Preparing PDF…" : "Download PDF"}
          </Button>
          <Button onClick={handleCopyLink} variant="outline">
            <Link2 className="size-4" /> Copy verification link
          </Button>
          <Link to={`/verify/${certificate.id}`}>
            <Button variant="ghost">
              <ShieldCheck className="size-4" /> Preview public verification page
            </Button>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
