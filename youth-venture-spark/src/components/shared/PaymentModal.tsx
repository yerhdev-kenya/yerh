import { useState } from "react";
import { useSiteSetting } from "@/hooks/useCms";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ShieldCheck, Banknote, CheckCircle2, ArrowRight } from "lucide-react";

export function PaymentModal({
  isOpen,
  title = "Complete Payment",
  amount,
  description,
  onSuccess,
  onCancel,
  configKey = "payment_modal_config",
}: {
  isOpen: boolean;
  title?: string;
  amount: number;
  description: string;
  onSuccess: () => void;
  onCancel?: () => void;
  configKey?: string;
}) {
  const { data: config } = useSiteSetting(configKey, {
    enabled: true,
    title: title,
    description:
      "You are paying for {itemName}. This is a sandbox environment. No real money will be charged.",
    fake_price: amount,
  });

  const displayTitle = config?.title ?? title;
  const displayAmount = config?.fake_price ?? amount;
  const displayDescription = (
    config?.description ??
    "You are paying for {itemName}. This is a sandbox environment. No real money will be charged."
  ).replace("{itemName}", description);

  const [step, setStep] = useState<"method" | "processing" | "success">("method");

  const handleSimulatePayment = () => {
    if (config && !config.enabled) {
      onSuccess();
      return;
    }
    setStep("processing");
    setTimeout(() => {
      setStep("success");
      setTimeout(() => {
        onSuccess();
        // Reset state for future use
        setTimeout(() => setStep("method"), 500);
      }, 1500);
    }, 2000);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && onCancel && step === "method") {
      onCancel();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md rounded-none border border-border bg-surface p-0 overflow-hidden shadow-2xl">
        <div className="bg-navy p-6 text-white text-center border-b border-navy-foreground/10">
          <Banknote className="w-12 h-12 mx-auto text-gold mb-3 opacity-90" />
          <DialogTitle className="text-2xl font-display tracking-wide">{displayTitle}</DialogTitle>
          <p className="text-white/70 mt-2 text-sm">{displayDescription}</p>
        </div>

        <div className="p-6 bg-white min-h-[220px] flex flex-col justify-center">
          {step === "method" && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-display font-bold text-navy">
                  KES {displayAmount.toLocaleString()}
                </div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-2">
                  Total Amount Due
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleSimulatePayment}
                  className="flex flex-col items-center justify-center gap-2 border-2 border-emerald-500/20 bg-emerald-50 p-4 text-emerald-900 transition-colors hover:bg-emerald-100 hover:border-emerald-500/40"
                >
                  <div className="font-bold tracking-wide">M-PESA</div>
                  <div className="text-xs opacity-70">Pay via Phone</div>
                </button>
                <button
                  onClick={handleSimulatePayment}
                  className="flex flex-col items-center justify-center gap-2 border-2 border-border p-4 text-navy transition-colors hover:bg-muted"
                >
                  <div className="font-bold tracking-wide">CARD</div>
                  <div className="text-xs opacity-70">Visa / Mastercard</div>
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                <ShieldCheck className="w-3 h-3" /> Secure Encrypted Checkout
              </div>
            </div>
          )}

          {step === "processing" && (
            <div className="flex flex-col items-center justify-center space-y-4 py-8 text-center animate-in fade-in zoom-in duration-300">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-gold border-t-transparent" />
              <div className="font-display font-bold text-lg text-navy">Processing Payment...</div>
              <p className="text-sm text-muted-foreground">Please do not close this window.</p>
            </div>
          )}

          {step === "success" && (
            <div className="flex flex-col items-center justify-center space-y-4 py-8 text-center animate-in slide-in-from-bottom-4 fade-in duration-500">
              <div className="rounded-full bg-emerald-100 p-3">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              </div>
              <div className="font-display font-bold text-2xl text-emerald-600">
                Payment Successful!
              </div>
              <p className="text-sm text-emerald-600/80 font-medium">
                Your transaction has been verified.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
