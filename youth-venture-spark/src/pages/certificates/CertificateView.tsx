import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { CertificateCard } from "@/components/yerh/CertificateCard";
import { Button } from "@/components/ui/button";
import { CERTIFICATES } from "@/app/mock-data";
import { ArrowLeft, Download, Link2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function CertificateView() {
  const { id } = useParams();
  const certificate = CERTIFICATES.find((c) => c.id === id) ?? CERTIFICATES[0];
  const verifyUrl = `yerh.kcau.ac.ke/verify/${certificate.id}`;

  const handleDownload = () => {
    // Prototype only — no PDF backend yet. Browser print-to-PDF stands in
    // for the real "download as PDF" flow described in YERH-LMS006.
    window.print();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${verifyUrl}`);
      toast.success("Verification link copied");
    } catch {
      toast("Verification link: https://" + verifyUrl);
    }
  };

  return (
    <AppShell
      title="Certificate"
      subtitle={certificate.refTitle}
      actions={
        <Link to="/certificates">
          <Button size="sm" variant="outline"><ArrowLeft className="size-4" /> My certificates</Button>
        </Link>
      }
    >
      <div className="mx-auto max-w-3xl">
        <CertificateCard certificate={certificate} verifyUrl={verifyUrl} />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
          <Button onClick={handleDownload} className="bg-navy text-navy-foreground hover:bg-navy/90">
            <Download className="size-4" /> Download PDF
          </Button>
          <Button onClick={handleCopyLink} variant="outline">
            <Link2 className="size-4" /> Copy verification link
          </Button>
          <Link to={`/verify/${certificate.id}`}>
            <Button variant="ghost"><ShieldCheck className="size-4" /> Preview public verification page</Button>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
