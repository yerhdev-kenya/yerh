import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { CertificateCard } from "@/components/yerh/CertificateCard";
import { EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyCertificatesWithDetails } from "@/hooks/useCertificates";
import { downloadCertificatePdf } from "@/lib/certificate-pdf";
import { ArrowLeft, Download, Link2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function CertificateView() {
  const { id } = useParams();
  const { data: certificates = [], isLoading } = useMyCertificatesWithDetails();
  const certificate = certificates.find((c) => c.id === id);
  const verifyUrl = certificate
    ? `${window.location.origin}/verify/${certificate.certificate_number}`
    : "";
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!certificate) return;
    setDownloading(true);
    try {
      await downloadCertificatePdf({
        certificateNumber: certificate.certificate_number,
        certificateType: certificate.certificate_type,
        recipientName: certificate.recipientName,
        credentialTitle: certificate.credentialTitle,
        issuedAt: certificate.issued_at,
        signatoryName: certificate.template?.signatory_name ?? "YERH Programme Lead",
        signatoryTitle:
          certificate.template?.signatory_title ?? "Youth Entrepreneurship Resource Hub",
        footerText:
          certificate.template?.footer_text ??
          "Issued by the Youth Entrepreneurship Resource Hub, KCA University.",
        verifyUrl,
      });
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
      await navigator.clipboard.writeText(verifyUrl);
      toast.success("Verification link copied");
    } catch {
      toast(`Verification link: ${verifyUrl}`);
    }
  };

  if (isLoading) {
    return (
      <AppShell title="Certificate">
        <Skeleton className="mx-auto h-96 max-w-3xl rounded-xl" />
      </AppShell>
    );
  }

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
      subtitle={certificate.credentialTitle}
      actions={
        <Link to="/certificates">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> My certificates
          </Button>
        </Link>
      }
    >
      <div className="mx-auto max-w-3xl">
        <CertificateCard
          certificate={{
            certificateNumber: certificate.certificate_number,
            certificateType: certificate.certificate_type,
            recipientName: certificate.recipientName,
            credentialTitle: certificate.credentialTitle,
            issuedAt: certificate.issued_at,
            signatoryName: certificate.template?.signatory_name ?? "YERH Programme Lead",
            signatoryTitle:
              certificate.template?.signatory_title ?? "Youth Entrepreneurship Resource Hub",
            footerText:
              certificate.template?.footer_text ??
              "Issued by the Youth Entrepreneurship Resource Hub, KCA University.",
            verifyUrl,
          }}
        />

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
          <Link to={`/verify/${certificate.certificate_number}`}>
            <Button variant="ghost">
              <ShieldCheck className="size-4" /> Preview public verification page
            </Button>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
