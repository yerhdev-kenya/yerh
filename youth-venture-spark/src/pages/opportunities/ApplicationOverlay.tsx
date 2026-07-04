import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DynamicActionButton } from "@/components/yerh/ui-bits";
import { CheckCircle2, FileText, Upload } from "lucide-react";
import type { Opportunity } from "@/app/mock-data";

export function ApplicationOverlay({ 
  opportunity, 
  open, 
  onOpenChange 
}: { 
  opportunity: Opportunity | null; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    // Simulate network request
    setTimeout(() => {
      setStatus("success");
    }, 1500);
  };

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      setTimeout(() => setStatus("idle"), 300); // Reset state after close animation
    }
    onOpenChange(newOpen);
  };

  if (!opportunity) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden bg-surface border-border">
        {status === "success" ? (
          <div className="p-10 text-center flex flex-col items-center">
            <div className="grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 mb-6">
              <CheckCircle2 className="size-8" />
            </div>
            <DialogTitle className="font-display text-2xl font-bold text-navy">Application Submitted</DialogTitle>
            <DialogDescription className="mt-2 text-muted-foreground text-base">
              Your application for <span className="font-semibold text-navy">{opportunity.title}</span> has been securely sent to {opportunity.provider}. 
            </DialogDescription>
            <DynamicActionButton 
              className="mt-8 w-full" 
              onClick={() => handleClose(false)}
            >
              Back to Opportunities
            </DynamicActionButton>
          </div>
        ) : (
          <>
            <div className="px-6 py-5 border-b border-border bg-background">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-gold/15 text-gold text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {opportunity.type}
                  </span>
                  <span className="text-xs text-muted-foreground">Deadline: {opportunity.deadline}</span>
                </div>
                <DialogTitle className="font-display text-xl text-navy">Apply for {opportunity.title}</DialogTitle>
                <DialogDescription>
                  Review your details before submitting to {opportunity.provider}.
                </DialogDescription>
              </DialogHeader>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="startupName">Venture Name</Label>
                  <Input id="startupName" defaultValue="AgriLink" required className="bg-background" />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="pitch">Why are you a fit for this opportunity?</Label>
                  <Textarea 
                    id="pitch" 
                    placeholder="Briefly explain your traction and alignment..." 
                    className="h-24 resize-none bg-background" 
                    required 
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Pitch Deck (Optional)</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center bg-background hover:bg-muted/30 transition-colors cursor-pointer">
                    <Upload className="size-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-navy font-medium">Click to upload PDF</p>
                    <p className="text-xs text-muted-foreground mt-1">Max file size 10MB</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50/50 p-4 rounded-lg flex gap-3 items-start border border-blue-100">
                <FileText className="size-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-900/80 leading-relaxed">
                  By submitting this application, your YERH public profile will be shared with the opportunity provider. Make sure your metrics and team info are up to date.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <DynamicActionButton 
                  type="button" 
                  variant="outline" 
                  onClick={() => handleClose(false)}
                  disabled={status === "submitting"}
                >
                  Cancel
                </DynamicActionButton>
                <DynamicActionButton 
                  type="submit" 
                  loading={status === "submitting"}
                >
                  Submit Application
                </DynamicActionButton>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
