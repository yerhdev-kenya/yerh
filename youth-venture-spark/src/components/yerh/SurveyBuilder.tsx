import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SurveyModal } from "@/components/yerh/SurveyModal";
import {
  SURVEY_QUESTION_TYPES,
  type SurveyQuestion,
  type SurveyQuestionType,
} from "@/config/surveys";
import { Plus, Trash2, ChevronUp, ChevronDown, Eye, GripVertical } from "lucide-react";

const TYPE_LABEL: Record<SurveyQuestionType, string> = {
  short: "Short answer",
  paragraph: "Paragraph",
  mcq: "Multiple choice",
  checkbox: "Checkboxes",
  dropdown: "Dropdown",
  rating: "Linear scale (1–5)",
  yesno: "Yes / No",
};

const NEEDS_OPTIONS: SurveyQuestionType[] = ["mcq", "checkbox", "dropdown"];

function newQuestion(): SurveyQuestion {
  return {
    id: `q${Date.now()}${Math.floor(Math.random() * 1000)}`,
    prompt: "",
    type: "short",
    required: true,
  };
}

export function SurveyBuilder({
  label,
  questions,
  onChange,
}: {
  label: string;
  questions: SurveyQuestion[];
  onChange: (q: SurveyQuestion[]) => void;
}) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const update = (i: number, patch: Partial<SurveyQuestion>) =>
    onChange(questions.map((q, qi) => (qi === i ? { ...q, ...patch } : q)));

  const remove = (i: number) => onChange(questions.filter((_, qi) => qi !== i));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= questions.length) return;
    const next = [...questions];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const add = () => onChange([...questions, newQuestion()]);

  const setType = (i: number, type: SurveyQuestionType) =>
    update(i, {
      type,
      options: NEEDS_OPTIONS.includes(type)
        ? (questions[i].options ?? ["Option 1", "Option 2"])
        : undefined,
    });

  const addOption = (i: number) =>
    update(i, {
      options: [
        ...(questions[i].options ?? []),
        `Option ${(questions[i].options?.length ?? 0) + 1}`,
      ],
    });
  const updateOption = (i: number, oi: number, value: string) =>
    update(i, { options: (questions[i].options ?? []).map((o, x) => (x === oi ? value : o)) });
  const removeOption = (i: number, oi: number) =>
    update(i, { options: (questions[i].options ?? []).filter((_, x) => x !== oi) });

  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-widest text-gold">{label}</div>
        <div className="flex gap-2">
          {questions.length > 0 && (
            <Button size="sm" variant="outline" type="button" onClick={() => setPreviewOpen(true)}>
              <Eye className="size-3.5" /> Preview
            </Button>
          )}
          <Button size="sm" variant="outline" type="button" onClick={add}>
            <Plus className="size-3.5" /> Add question
          </Button>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {questions.map((q, i) => (
          <div key={q.id} className="rounded-md border border-border bg-muted/20 p-3">
            <div className="flex items-start gap-2">
              <GripVertical className="mt-2.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex-1 space-y-2">
                <Input
                  value={q.prompt}
                  onChange={(e) => update(i, { prompt: e.target.value })}
                  placeholder="Question text"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={q.type} onValueChange={(v) => setType(i, v as SurveyQuestionType)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SURVEY_QUESTION_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {TYPE_LABEL[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Switch
                      checked={!!q.required}
                      onCheckedChange={(v) => update(i, { required: v })}
                    />
                    Required
                  </label>
                </div>

                {NEEDS_OPTIONS.includes(q.type) && (
                  <div className="space-y-1.5 pl-1">
                    {(q.options ?? []).map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <Input
                          value={opt}
                          onChange={(e) => updateOption(i, oi, e.target.value)}
                          className="h-8 text-sm"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          type="button"
                          onClick={() => removeOption(i, oi)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      onClick={() => addOption(i)}
                      className="text-xs text-navy"
                    >
                      <Plus className="size-3.5" /> Add option
                    </Button>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-0.5">
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                >
                  <ChevronUp className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === questions.length - 1}
                >
                  <ChevronDown className="size-3.5" />
                </Button>
                <Button size="sm" variant="ghost" type="button" onClick={() => remove(i)}>
                  <Trash2 className="size-3.5 text-rose-500" />
                </Button>
              </div>
            </div>
          </div>
        ))}
        {questions.length === 0 && (
          <p className="text-xs text-muted-foreground">
            No questions yet — add one to attach this survey.
          </p>
        )}
      </div>

      <SurveyModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title={`Preview — ${label}`}
        description="This is exactly what learners will see."
        questions={questions}
        onSubmit={() => setPreviewOpen(false)}
      />
    </div>
  );
}
