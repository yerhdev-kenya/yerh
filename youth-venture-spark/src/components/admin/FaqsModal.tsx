import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { HelpCircle, Trash } from "lucide-react";
import { toast } from "sonner";
import { useCreateFaq, useDeleteFaq, useAdminCms } from "@/hooks/useCms";
import { EmptyHint } from "@/components/shared";

export function FaqsModal() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const { data: cms } = useAdminCms();
  const createFaq = useCreateFaq();
  const deleteFaq = useDeleteFaq();

  function addFaq() {
    if (!question.trim() || !answer.trim()) return toast.error("Question and answer are required.");
    createFaq.mutate(
      { question, answer, category: "general" },
      {
        onSuccess: () => {
          toast.success("FAQ added");
          setQuestion("");
          setAnswer("");
        },
        onError: (err) => toast.error("Error", { description: err.message }),
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <HelpCircle className="size-4" /> Manage FAQs
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Frequently Asked Questions</DialogTitle>
          <DialogDescription>
            Add or remove FAQs from the platform.
          </DialogDescription>
        </DialogHeader>
        
        <div className="card-soft mb-4 space-y-3 p-4">
          <Input
            placeholder="Question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <Textarea
            placeholder="Answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={2}
          />
          <Button
            onClick={addFaq}
            disabled={createFaq.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90 w-full"
          >
            <HelpCircle className="size-4 mr-2" /> Add FAQ
          </Button>
        </div>

        <div className="space-y-2 mt-4">
          <h3 className="font-semibold text-navy text-sm">Existing FAQs</h3>
          {(cms?.faqs ?? []).map((f) => (
            <div key={f.id} className="card-soft p-3 flex justify-between items-start gap-4">
              <div>
                <div className="text-sm font-medium text-navy">{f.question}</div>
                <p className="text-xs text-muted-foreground">{f.answer}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="size-7 text-muted-foreground hover:text-red-500 shrink-0"
                onClick={() => {
                  if (confirm("Delete this FAQ?")) {
                    deleteFaq.mutate(f.id, {
                      onSuccess: () => toast.success("FAQ deleted"),
                      onError: (err) => toast.error("Error deleting", { description: err.message }),
                    });
                  }
                }}
              >
                <Trash className="size-3.5" />
              </Button>
            </div>
          ))}
          {(cms?.faqs ?? []).length === 0 && <EmptyHint>No FAQs yet.</EmptyHint>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
