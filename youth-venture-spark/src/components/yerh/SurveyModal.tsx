import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import type { SurveyQuestion } from "@/app/mock-data";

export function SurveyModal({
  open,
  onOpenChange,
  title,
  description,
  questions,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  questions: SurveyQuestion[];
  onSubmit: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string | number>>({});

  const answeredAll = questions.every((q) => answers[q.id] !== undefined && answers[q.id] !== "");

  const handleSubmit = () => {
    onSubmit();
    setAnswers({});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          {questions.map((q) => (
            <div key={q.id}>
              <label className="text-sm font-medium text-navy">{q.prompt}</label>
              {q.type === "rating" ? (
                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: n }))}
                      aria-label={`Rate ${n}`}
                    >
                      <Star
                        className={`size-6 transition ${Number(answers[q.id]) >= n ? "fill-gold text-gold" : "text-muted-foreground hover:text-gold"}`}
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <Textarea
                  className="mt-2"
                  rows={2}
                  value={(answers[q.id] as string) ?? ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  placeholder="Type your answer…"
                />
              )}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button
            className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
            disabled={!answeredAll}
            onClick={handleSubmit}
          >
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
