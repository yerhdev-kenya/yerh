import { Link, useParams } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { CertificateCard } from "@/components/yerh/CertificateCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCertificateVerification } from "@/hooks/useCertificates";
import { useCertificateTemplates } from "@/hooks/useCertificates";
import { CheckCircle2, XCircle, Search } from "lucide-react";

export default function VerifyCertificate() {
  const { id: certificateNumber } = useParams();
  const { data: record, isLoading } = useCertificateVerification(certificateNumber);
  const { data: templates = [] } = useCertificateTemplates();
  const template = record
    ? templates.find((t) => t.certificate_type === record.certificate_type)
    : undefined;
  const verifyUrl = `${window.location.origin}/verify/${certificateNumber ?? ""}`;

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <main className="mx-auto max-w-3xl px-4 py-14 lg:px-8">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-widest text-gold">
            Certificate Verification
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy">
            Confirm the authenticity of a YERH certificate
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Every certificate issued by the Youth Entrepreneurship Resource Hub carries a unique ID
            and verification link, checked here directly against our records — not a copy stored on
            any one device.
          </p>
        </div>

        {isLoading && <Skeleton className="mx-auto mt-10 h-80 max-w-2xl rounded-xl" />}

        {!isLoading && record && (
          <div className="mt-10">
            <div className="mb-6 flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="size-5" /> This certificate is valid and was issued by KCA
              University · YERH.
            </div>
            <CertificateCard
              certificate={{
                certificateNumber: record.certificate_number,
                certificateType: record.certificate_type,
                recipientName: record.recipient_name,
                credentialTitle: record.credential_title ?? "YERH Credential",
                issuedAt: record.issued_at,
                signatoryName: template?.signatory_name ?? "YERH Programme Lead",
                signatoryTitle: template?.signatory_title ?? "Youth Entrepreneurship Resource Hub",
                footerText:
                  template?.footer_text ??
                  "Issued by the Youth Entrepreneurship Resource Hub, KCA University.",
                verifyUrl,
              }}
            />
          </div>
        )}

        {!isLoading && !record && (
          <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
            <XCircle className="size-10 text-rose-500" />
            <div className="font-display text-lg font-semibold text-navy">
              No certificate found for this ID
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Double-check the verification link or certificate number provided by the recipient.
            </p>
            <Link to="/">
              <Button variant="outline" className="mt-2">
                <Search className="size-4" /> Back to YERH home
              </Button>
            </Link>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
