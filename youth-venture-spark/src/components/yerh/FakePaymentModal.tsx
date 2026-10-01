import { useState } from "react";
import { useSiteSetting } from "@/hooks/useCms";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Smartphone } from "lucide-react";
import { toast } from "sonner";

interface FakePaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  price: number;
  currency: string;
  itemName: string;
  onSuccess: () => void;
  configKey?: string;
}

export function FakePaymentModal({
  open,
  onOpenChange,
  price,
  currency,
  itemName,
  onSuccess,
  configKey = "payment_modal_config",
}: FakePaymentModalProps) {
  const { data: config } = useSiteSetting(configKey, {
    enabled: true,
    title: "Complete Payment",
    description:
      "You are paying for {itemName}. This is a sandbox environment. No real money will be charged.",
    fake_price: price,
  });

  const [method, setMethod] = useState<"mpesa" | "card">("mpesa");
  const [loading, setLoading] = useState(false);

  const handlePay = () => {
    if (config && !config.enabled) {
      toast.success("Payment successful!");
      onSuccess();
      onOpenChange(false);
      return;
    }
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      toast.success("Payment successful!");
      onSuccess();
      onOpenChange(false);
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{config?.title ?? "Complete Payment"}</DialogTitle>
          <DialogDescription>
            {(
              config?.description ??
              "You are paying for {itemName}. This is a sandbox environment. No real money will be charged."
            ).replace("{itemName}", itemName)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
            <span className="font-medium text-navy">Total Amount</span>
            <span className="text-lg font-bold text-navy">
              {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
                config?.fake_price ?? price,
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMethod("mpesa")}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                method === "mpesa"
                  ? "border-green-600 bg-green-50 text-green-700"
                  : "border-border hover:border-green-600/50"
              }`}
            >
              <Smartphone className="size-6 mb-2" />
              <span className="text-sm font-semibold">M-Pesa</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod("card")}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                method === "card"
                  ? "border-navy bg-navy/5 text-navy"
                  : "border-border hover:border-navy/50"
              }`}
            >
              <CreditCard className="size-6 mb-2" />
              <span className="text-sm font-semibold">Card</span>
            </button>
          </div>

          {method === "mpesa" ? (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" placeholder="e.g. 0712 345 678" defaultValue="0712 345 678" />
              <p className="text-xs text-muted-foreground">
                You will receive an STK push on your phone.
              </p>
            </div>
          ) : (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
              <div className="space-y-2">
                <Label htmlFor="card">Card Number</Label>
                <Input
                  id="card"
                  placeholder="0000 0000 0000 0000"
                  defaultValue="4242 4242 4242 4242"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="exp">Expiry</Label>
                  <Input id="exp" placeholder="MM/YY" defaultValue="12/25" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input id="cvv" placeholder="123" defaultValue="123" />
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handlePay}
            disabled={loading}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            {loading ? "Processing..." : `Pay ${currency} ${config?.fake_price ?? price}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
