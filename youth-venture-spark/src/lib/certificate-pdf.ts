import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { Certificate } from "@/app/mock-data";
import logoUrl from "@/assets/yerh-logo (2).png";

async function loadImageAsDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Generates a genuine PDF certificate document (not a screenshot of the UI)
 * with an embedded, scannable QR code linking to the public verification page.
 */
export async function downloadCertificatePdf(certificate: Certificate, verifyUrl: string) {
  const [qrDataUrl, logoDataUrl] = await Promise.all([
    QRCode.toDataURL(`https://${verifyUrl}`, { margin: 1, width: 240 }),
    loadImageAsDataUrl(logoUrl).catch(() => null),
  ]);

  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const navy = "#1b2a4a";
  const gold = "#c9a24b";

  // Border
  doc.setDrawColor(gold);
  doc.setLineWidth(3);
  doc.rect(24, 24, pageW - 48, pageH - 48);
  doc.setLineWidth(0.75);
  doc.rect(32, 32, pageW - 64, pageH - 64);

  // Logo
  if (logoDataUrl) {
    const logoSize = 56;
    doc.addImage(logoDataUrl, "PNG", pageW / 2 - logoSize / 2, 42, logoSize, logoSize);
  }

  // Header
  doc.setTextColor(navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("YOUTH ENTREPRENEURSHIP RESOURCE HUB", pageW / 2, 112, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor("#777777");
  const kindLabel =
    certificate.type === "Course"
      ? "COURSE CERTIFICATE"
      : certificate.type === "Bootcamp"
        ? "BOOTCAMP CERTIFICATE"
        : "INCUBATION CERTIFICATE";
  doc.text(kindLabel, pageW / 2, 128, { align: "center" });

  // Body
  doc.setTextColor("#555555");
  doc.setFontSize(11);
  doc.text("This certifies that", pageW / 2, 168, { align: "center" });

  doc.setTextColor(navy);
  doc.setFont("times", "bolditalic");
  doc.setFontSize(28);
  doc.text(certificate.recipientName, pageW / 2, 200, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor("#555555");
  doc.text("has successfully completed", pageW / 2, 224, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(navy);
  doc.text(certificate.refTitle, pageW / 2, 248, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor("#777777");
  doc.text(certificate.refSubtitle, pageW / 2, 264, { align: "center" });

  // Signature block
  const sigX = pageW / 2 - 220;
  const sigY = pageH - 120;
  doc.setFont("times", "italic");
  doc.setFontSize(14);
  doc.setTextColor(navy);
  doc.text(certificate.signatoryName, sigX, sigY, { align: "left" });
  doc.setDrawColor("#999999");
  doc.setLineWidth(0.5);
  doc.line(sigX, sigY + 8, sigX + 160, sigY + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor("#777777");
  doc.text(certificate.signatoryTitle, sigX, sigY + 22, { align: "left" });

  // QR + meta block
  const qrSize = 78;
  const qrX = pageW / 2 + 90;
  const qrY = pageH - 150;
  doc.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize);
  doc.setFontSize(8);
  doc.setTextColor("#777777");
  doc.text(`Certificate No. ${certificate.id}`, qrX + qrSize + 10, qrY + 20);
  doc.text(`Issued ${certificate.issueDate}`, qrX + qrSize + 10, qrY + 34);
  doc.text(verifyUrl, qrX + qrSize + 10, qrY + 48);

  doc.save(`${certificate.id}.pdf`);
}
