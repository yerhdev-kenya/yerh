import { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSiteSetting, useUpsertSiteSetting } from "@/hooks/useCms";
import { Banknote, ShieldCheck } from "lucide-react";

function PaymentConfigForm({
  configKey,
  titleLabel,
  defaultTitle = "Complete Payment",
  defaultDescription = "You are paying for {itemName}. This is a sandbox environment. No real money will be charged.",
  defaultPrice = 25000,
}: {
  configKey: string;
  titleLabel: string;
  defaultTitle?: string;
  defaultDescription?: string;
  defaultPrice?: number;
}) {
  const { data: config, isLoading } = useSiteSetting(configKey, {
    enabled: true,
    title: defaultTitle,
    description: defaultDescription,
    fake_price: defaultPrice,
  });
  const upsert = useUpsertSiteSetting();

  const [enabled, setEnabled] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(defaultPrice);

  useEffect(() => {
    if (config) {
      setEnabled(config.enabled ?? true);
      setTitle(config.title ?? defaultTitle);
      setDescription(config.description ?? defaultDescription);
      setPrice(config.fake_price ?? defaultPrice);
    }
  }, [config, defaultTitle, defaultDescription, defaultPrice]);

  const handleSave = () => {
    upsert.mutate({
      key: configKey,
      value: { enabled, title, description, fake_price: price },
    });
  };

  const hasChanges =
    config &&
    (enabled !== (config.enabled ?? true) ||
      title !== (config.title ?? defaultTitle) ||
      description !== (config.description ?? defaultDescription) ||
      price !== (config.fake_price ?? defaultPrice));

  if (isLoading) return <Skeleton className="h-40 w-full" />;

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="card-soft p-6 space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <Label className="text-base text-navy font-bold">Enable {titleLabel}</Label>
            <p className="text-sm text-muted-foreground">Turn this payment modal on or off.</p>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
        <div className="space-y-2">
          <Label>Modal Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Modal Description</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          <p className="text-xs text-muted-foreground">
            Use {"{itemName}"} to inject the dynamically requested item name.
          </p>
        </div>
        <div className="space-y-2">
          <Label>Default Fake Price (If not overridden)</Label>
          <Input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
        </div>
        {hasChanges && (
          <div className="pt-2 animate-in fade-in slide-in-from-top-2">
            <Button
              onClick={handleSave}
              disabled={upsert.isPending}
              className="bg-gold text-navy hover:bg-gold/90 w-full"
            >
              {upsert.isPending ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
          Live Preview
        </div>
        <div className="rounded-none border border-border bg-surface overflow-hidden shadow-2xl">
          <div className="bg-navy p-6 text-white text-center border-b border-navy-foreground/10">
            <Banknote className="w-12 h-12 mx-auto text-gold mb-3 opacity-90" />
            <h2 className="text-2xl font-display tracking-wide">{title || defaultTitle}</h2>
            <p className="text-white/70 mt-2 text-sm">
              {(description || defaultDescription).replace("{itemName}", "Incubation Course")}
            </p>
          </div>

          <div className="p-6 bg-white min-h-[220px] flex flex-col justify-center">
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-display font-bold text-navy">
                  KES {(price || 0).toLocaleString()}
                </div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-2">
                  Total Amount Due
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  disabled
                  className="flex flex-col items-center justify-center gap-2 border-2 border-emerald-500/20 bg-emerald-50 p-4 text-emerald-900 opacity-80"
                >
                  <div className="font-bold tracking-wide">M-PESA</div>
                  <div className="text-xs opacity-70">Pay via Phone</div>
                </button>
                <button
                  disabled
                  className="flex flex-col items-center justify-center gap-2 border-2 border-border p-4 text-navy opacity-80"
                >
                  <div className="font-bold tracking-wide">CARD</div>
                  <div className="text-xs opacity-70">Visa / Mastercard</div>
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                <ShieldCheck className="w-3 h-3" /> Secure Encrypted Checkout
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPayments() {
  return (
    <AppShell
      title="Admin · Payments"
      subtitle="Manage fake payment modal settings across the site."
    >
      <section>
        <div className="mb-6">
          <SectionTitle
            title="Payment Modal Configs"
            subtitle="Manage fake payment modal settings"
          />
        </div>

        <Tabs defaultValue="global" className="w-full">
          <TabsList className="mb-4 flex-wrap">
            <TabsTrigger value="global">Global Default</TabsTrigger>
            <TabsTrigger value="registration">Registration</TabsTrigger>
            <TabsTrigger value="venture">Venture Fast-Track</TabsTrigger>
            <TabsTrigger value="courses">Courses & Certificates</TabsTrigger>
          </TabsList>

          <TabsContent value="global">
            <PaymentConfigForm configKey="payment_modal_config" titleLabel="Global Fake Payments" />
          </TabsContent>

          <TabsContent value="registration">
            <PaymentConfigForm
              configKey="registration_payment_config"
              titleLabel="Registration Payments"
              defaultTitle="Platform Registration"
              defaultDescription="You are paying the registration fee for {itemName}."
              defaultPrice={1000}
            />
          </TabsContent>

          <TabsContent value="venture">
            <PaymentConfigForm
              configKey="venture_fast_track_config"
              titleLabel="Venture Fast-Track Payments"
            />
          </TabsContent>

          <TabsContent value="courses">
            <PaymentConfigForm configKey="course_payment_config" titleLabel="Course Payments" />
          </TabsContent>
        </Tabs>
      </section>
    </AppShell>
  );
}
