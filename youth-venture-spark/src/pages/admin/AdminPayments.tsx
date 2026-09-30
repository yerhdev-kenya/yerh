import { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useSiteSetting, useUpsertSiteSetting } from "@/hooks/useCms";

export default function AdminPayments() {
  const { data: config, isLoading } = useSiteSetting('payment_modal_config', {
    enabled: true,
    title: 'Complete Payment',
    description: 'You are paying for {itemName}. This is a sandbox environment. No real money will be charged.',
    fake_price: 25000,
  });
  const upsert = useUpsertSiteSetting();
  const [enabled, setEnabled] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(25000);

  useEffect(() => {
    if (config) {
      setEnabled(config.enabled ?? true);
      setTitle(config.title ?? 'Complete Payment');
      setDescription(config.description ?? 'You are paying for {itemName}. This is a sandbox environment. No real money will be charged.');
      setPrice(config.fake_price ?? 25000);
    }
  }, [config]);

  const handleSave = () => {
    upsert.mutate({
      key: 'payment_modal_config',
      value: { enabled, title, description, fake_price: price },
    });
  };

  return (
    <AppShell
      title="Admin · Payments"
      subtitle="Manage fake payment modal settings across the site."
    >
      <section>
        <div className="flex items-center justify-between mb-6">
          <SectionTitle title="Payment Modal Config" subtitle="Manage fake payment modal settings" />
          <Button onClick={handleSave} disabled={upsert.isPending} className="bg-gold text-navy hover:bg-gold/90">
            {upsert.isPending ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <div className="card-soft p-6 space-y-6 max-w-2xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <Label className="text-base text-navy font-bold">Enable Fake Payments</Label>
                <p className="text-sm text-muted-foreground">Turn fake payment modals on or off across the site.</p>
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
              <p className="text-xs text-muted-foreground">Use {"{itemName}"} to inject the dynamically requested item name.</p>
            </div>
            <div className="space-y-2">
              <Label>Default Fake Price (If not overridden)</Label>
              <Input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
}
