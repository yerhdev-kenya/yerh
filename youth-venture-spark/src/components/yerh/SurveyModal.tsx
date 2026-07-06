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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, ThumbsUp, ThumbsDown } from "lucide-react";
import type { SurveyQuestion } from "@/app/mock-data";

export type SurveyAnswers = Record<string, string | number | string[]>;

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
  onSubmit: (answers: SurveyAnswers) => void;
}) {
  const [answers, setAnswers] = useState<SurveyAnswers>({});

  const isAnswered = (q: SurveyQuestion) => {
    const a = answers[q.id];
    if (Array.isArray(a)) return a.length > 0;
    return a !== undefined && a !== "";
  };
  const answeredAll = questions.every((q) => !q.required || isAnswered(q));

  const handleSubmit = () => {
    onSubmit(answers);
    setAnswers({});
    onOpenChange(false);
  };

  const toggleCheckbox = (qid: string, option: string) => {
    setAnswers((a) => {
      const current = Array.isArray(a[qid]) ? (a[qid] as string[]) : [];
      const next = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option];
      return { ...a, [qid]: next };
    });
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
              <label className="text-sm font-medium text-navy">
                {q.prompt} {q.required && <span className="text-rose-500">*</span>}
              </label>

              {q.type === "rating" && (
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
              )}

              {q.type === "yesno" && (
                <div className="mt-2 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={answers[q.id] === "Yes" ? "default" : "outline"}
                    className={
                      answers[q.id] === "Yes" ? "bg-navy text-navy-foreground hover:bg-navy/90" : ""
                    }
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: "Yes" }))}
                  >
                    <ThumbsUp className="size-4" /> Yes
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={answers[q.id] === "No" ? "default" : "outline"}
                    className={
                      answers[q.id] === "No" ? "bg-navy text-navy-foreground hover:bg-navy/90" : ""
                    }
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: "No" }))}
                  >
                    <ThumbsDown className="size-4" /> No
                  </Button>
                </div>
              )}

              {q.type === "mcq" && (
                <div className="mt-2 space-y-2">
                  {(q.options ?? []).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                      className={`flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition ${
                        answers[q.id] === opt
                          ? "border-gold bg-gold/10 text-navy"
                          : "border-border text-muted-foreground hover:border-navy/30"
                      }`}
                    >
                      <span
                        className={`grid size-4 shrink-0 place-items-center rounded-full border ${answers[q.id] === opt ? "border-gold bg-gold" : "border-border"}`}
                      />
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {q.type === "checkbox" && (
                <div className="mt-2 space-y-2">
                  {(q.options ?? []).map((opt) => {
                    const checked =
                      Array.isArray(answers[q.id]) && (answers[q.id] as string[]).includes(opt);
                    return (
                      <label key={opt} className="flex items-center gap-2 text-sm text-navy">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleCheckbox(q.id, opt)}
                        />
                        {opt}
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === "dropdown" && (
                <Select
                  value={(answers[q.id] as string) ?? ""}
                  onValueChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Choose an option" />
                  </SelectTrigger>
                  <SelectContent>
                    {(q.options ?? []).map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {q.type === "short" && (
                <Input
                  className="mt-2"
                  value={(answers[q.id] as string) ?? ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  placeholder="Type your answer…"
                />
              )}

              {q.type === "paragraph" && (
                <Textarea
                  className="mt-2"
                  rows={3}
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
