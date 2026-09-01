/**
 * Authoring UI for a module-level assessment lesson.
 *
 * Mirrors the course-level quiz editor in AdminCourses, but writes to
 * `public.lesson_assessments`, which is keyed on the lesson and readable only
 * by the course author or an admin — learners get the questions through
 * get_lesson_assessment(), with the answer key stripped server-side.
 */
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { QuizQuestionDraft } from "@/lib/types/learning";
import { useLessonAssessment, useSaveLessonAssessment } from "@/hooks/useLessonActivities";

export function LessonAssessmentEditor({ lessonId }: { lessonId: string }) {
  const { data: assessment, isLoading } = useLessonAssessment(lessonId);
  const saveAssessment = useSaveLessonAssessment();

  const [title, setTitle] = useState("Module assessment");
  const [passMark, setPassMark] = useState(70);
  const [maxAttempts, setMaxAttempts] = useState("");
  const [questions, setQuestions] = useState<QuizQuestionDraft[]>([]);

  useEffect(() => {
    if (!assessment) return;
    setTitle(assessment.title);
    setPassMark(assessment.pass_mark);
    setMaxAttempts(assessment.max_attempts ? String(assessment.max_attempts) : "");
    setQuestions(assessment.questions_json ?? []);
  }, [assessment]);

  const updateQuestion = (index: number, patch: Partial<QuizQuestionDraft>) =>
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));

  const save = async () => {
    if (questions.length === 0) {
      toast.error("Add at least one question before saving.");
      return;
    }
    if (questions.some((q) => !q.question.trim() || q.options.some((o) => !o.trim()))) {
      toast.error("Fill in every question and all four options before saving.");
      return;
    }
    try {
      await saveAssessment.mutateAsync({
        lesson_id: lessonId,
        title: title.trim() || "Module assessment",
        pass_mark: passMark,
        max_attempts: maxAttempts ? Number(maxAttempts) : null,
        questions_json: questions,
      });
      toast.success("Assessment saved");
    } catch (err) {
      toast.error("Couldn't save assessment", { description: (err as Error).message });
    }
  };

  if (isLoading) {
    return <p className="mt-2 text-xs text-muted-foreground">Loading assessment…</p>;
  }

  return (
    <div className="mt-3 rounded-md border border-dashed border-border bg-muted/20 p-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <div>
          <Label className="text-xs">Assessment title</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 h-8 text-sm"
          />
        </div>
        <div>
          <Label className="text-xs">Pass mark (%)</Label>
          <Input
            type="number"
            min={1}
            max={100}
            value={passMark}
            onChange={(e) => setPassMark(Number(e.target.value))}
            className="mt-1 h-8 text-sm"
          />
        </div>
        <div>
          <Label className="text-xs">Max attempts</Label>
          <Input
            type="number"
            min={1}
            value={maxAttempts}
            onChange={(e) => setMaxAttempts(e.target.value)}
            placeholder="Unlimited"
            className="mt-1 h-8 text-sm"
          />
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {questions.map((question, questionIndex) => (
          <div key={questionIndex} className="rounded-md border border-border bg-background p-2.5">
            <div className="flex items-center gap-2">
              <Input
                value={question.question}
                onChange={(e) => updateQuestion(questionIndex, { question: e.target.value })}
                placeholder={`Question ${questionIndex + 1}`}
                className="h-8 flex-1 text-sm"
              />
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Remove question ${questionIndex + 1}`}
                onClick={() =>
                  setQuestions((prev) => prev.filter((_, i) => i !== questionIndex))
                }
              >
                <Trash2 className="size-3.5 text-rose-500" />
              </Button>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => (
                <label key={optionIndex} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`answer-${lessonId}-${questionIndex}`}
                    checked={question.answer === optionIndex}
                    onChange={() => updateQuestion(questionIndex, { answer: optionIndex })}
                    aria-label={`Mark option ${optionIndex + 1} correct`}
                  />
                  <Input
                    value={option}
                    onChange={(e) =>
                      updateQuestion(questionIndex, {
                        options: question.options.map((o, i) =>
                          i === optionIndex ? e.target.value : o,
                        ),
                      })
                    }
                    placeholder={`Option ${optionIndex + 1}`}
                    className="h-8 text-sm"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setQuestions((prev) => [
              ...prev,
              { question: "", options: ["", "", "", ""], answer: 0 },
            ])
          }
        >
          <Plus className="size-3.5" /> Add question
        </Button>
        <Button size="sm" onClick={save} disabled={saveAssessment.isPending}>
          {saveAssessment.isPending ? "Saving…" : "Save assessment"}
        </Button>
        <span className="text-xs text-muted-foreground">
          Learners must pass this to finish the module.
        </span>
      </div>
    </div>
  );
}
