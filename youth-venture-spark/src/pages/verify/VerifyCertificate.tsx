import { Link, useParams } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { CertificateCard } from "@/components/yerh/CertificateCard";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/app/progress-context";
import { CheckCircle2, XCircle, Search } from "lucide-react";

export default function VerifyCertificate() {
  const { id } = useParams();
  const { allCertificates } = useProgress();
  const certificate = allCertificates.find((c) => c.id === id);
  const verifyUrl = `yerh.kcau.ac.ke/verify/${id ?? ""}`;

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
            and verification link.
          </p>
        </div>

        {certificate ? (
          <div className="mt-10">
            <div className="mb-6 flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="size-5" /> This certificate is valid and was issued by KCA
              University · YERH.
            </div>
            <CertificateCard certificate={certificate} verifyUrl={verifyUrl} />
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
            <XCircle className="size-10 text-rose-500" />
            <div className="font-display text-lg font-semibold text-navy">
              No certificate found for this ID
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Double-check the verification link or certificate number, or search the recipient
              directly on the platform.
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
