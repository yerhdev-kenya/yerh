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
import { Plus, Trash2, X, AlertCircle } from "lucide-react";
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
  const [assessmentErrors, setAssessmentErrors] = useState<{
    title?: string;
    questions: Record<number, { question?: string; options?: string; answer?: string }>;
  }>({ questions: {} });

  const clearQuestionError = (qi: number, field: "question" | "options" | "answer") => {
    if (assessmentErrors.questions[qi]?.[field]) {
      setAssessmentErrors((prev) => {
        const nextQ = { ...prev.questions };
        if (nextQ[qi]) {
          const updated = { ...nextQ[qi] };
          delete updated[field];
          if (Object.keys(updated).length === 0) {
            delete nextQ[qi];
          } else {
            nextQ[qi] = updated;
          }
        }
        return { ...prev, questions: nextQ };
      });
    }
  };

  useEffect(() => {
    if (!assessment) return;
    setTitle(assessment.title);
    setPassMark(assessment.pass_mark);
    setMaxAttempts(assessment.max_attempts ? String(assessment.max_attempts) : "");
    setQuestions(assessment.questions_json ?? []);
  }, [assessment]);

  const updateQuestion = (index: number, patch: Partial<QuizQuestionDraft>) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
    if (patch.question !== undefined) clearQuestionError(index, "question");
    if (patch.options !== undefined) clearQuestionError(index, "options");
    if (patch.answer !== undefined) clearQuestionError(index, "answer");
  };

  const addOption = (questionIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === questionIndex && q.options.length < 6
          ? { ...q, options: [...q.options, ""] }
          : q,
      ),
    );
  };

  const removeOption = (questionIndex: number, optionIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== questionIndex || q.options.length <= 2) return q;
        const newOpts = q.options.filter((_, idx) => idx !== optionIndex);
        let newAnswer = q.answer;
        if (q.answer === optionIndex) {
          newAnswer = 0;
        } else if (q.answer > optionIndex) {
          newAnswer = q.answer - 1;
        }
        return {
          ...q,
          options: newOpts,
          answer: Math.min(newAnswer, newOpts.length - 1),
        };
      }),
    );
  };

  const save = async () => {
    const errs: {
      title?: string;
      questions: Record<number, { question?: string; options?: string; answer?: string }>;
    } = { questions: {} };

    if (!title.trim()) {
      errs.title = "Assessment title is required.";
    }

    if (questions.length === 0) {
      toast.error("Add at least one question before saving.");
      return;
    }

    let hasQuestionErrors = false;
    for (let qi = 0; qi < questions.length; qi++) {
      const q = questions[qi];
      const qErr: { question?: string; options?: string; answer?: string } = {};

      if (!q.question.trim()) {
        qErr.question = "Question prompt is required.";
        hasQuestionErrors = true;
      }
      const nonEmptyOptions = q.options.map((o) => o.trim()).filter(Boolean);
      if (nonEmptyOptions.length < 2) {
        qErr.options = "At least 2 choices must be filled in.";
        hasQuestionErrors = true;
      }
      const selectedOptionText = q.options[q.answer]?.trim();
      if (!selectedOptionText) {
        qErr.answer = "Please select a filled choice as the correct answer.";
        hasQuestionErrors = true;
      }

      if (Object.keys(qErr).length > 0) {
        errs.questions[qi] = qErr;
      }
    }

    if (errs.title || hasQuestionErrors) {
      setAssessmentErrors(errs);
      toast.error("Please fill in missing assessment details highlighted below");
      return;
    }

    const cleanedQuestions: QuizQuestionDraft[] = questions.map((q) => {
      const selectedOptionText = q.options[q.answer]?.trim();
      const cleanedOptions = q.options.map((o) => o.trim()).filter(Boolean);
      const newAnswerIndex = Math.max(0, cleanedOptions.indexOf(selectedOptionText));
      return {
        question: q.question.trim(),
        options: cleanedOptions,
        answer: newAnswerIndex,
      };
    });

    try {
      await saveAssessment.mutateAsync({
        lesson_id: lessonId,
        title: title.trim() || "Module assessment",
        pass_mark: passMark,
        max_attempts: maxAttempts ? Number(maxAttempts) : null,
        questions_json: cleanedQuestions,
      });
      setQuestions(cleanedQuestions);
      setAssessmentErrors({ questions: {} });
      toast.success("Assessment saved successfully");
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
          <Label className="text-xs flex items-center gap-1 font-medium">
            Assessment title <span className="text-rose-500">*</span>
          </Label>
          <Input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (assessmentErrors.title) {
                setAssessmentErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            className={`mt-1 h-8 text-sm ${assessmentErrors.title ? "border-rose-500 ring-1 ring-rose-500/30" : ""}`}
          />
          {assessmentErrors.title && (
            <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">
              <AlertCircle className="size-3.5 shrink-0" /> {assessmentErrors.title}
            </p>
          )}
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
          <div
            key={questionIndex}
            className={`rounded-md border p-2.5 transition-colors ${
              assessmentErrors.questions[questionIndex]
                ? "border-rose-500 ring-1 ring-rose-500/30 bg-rose-50/10"
                : "border-border bg-background"
            }`}
          >
            <div className="flex items-center gap-2">
              <Input
                value={question.question}
                onChange={(e) => updateQuestion(questionIndex, { question: e.target.value })}
                placeholder={`Question ${questionIndex + 1}`}
                className={`h-8 flex-1 text-sm ${
                  assessmentErrors.questions[questionIndex]?.question
                    ? "border-rose-500 ring-1 ring-rose-500/30"
                    : ""
                }`}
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
            {assessmentErrors.questions[questionIndex]?.question && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">
                <AlertCircle className="size-3.5 shrink-0" /> {assessmentErrors.questions[questionIndex].question}
              </p>
            )}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">
                Select radio button beside correct choice (min 2 choices). Unfilled choices are ignored.
              </span>
              {question.options.length < 6 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-6 text-xs text-navy hover:text-gold"
                  onClick={() => addOption(questionIndex)}
                >
                  <Plus className="size-3 mr-1" /> Add choice
                </Button>
              )}
            </div>
            <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => (
                <div key={optionIndex} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`answer-${lessonId}-${questionIndex}`}
                    checked={question.answer === optionIndex}
                    onChange={() => updateQuestion(questionIndex, { answer: optionIndex })}
                    aria-label={`Mark choice ${optionIndex + 1} correct`}
                    className="accent-navy"
                  />
                  <div className="relative flex-1">
                    <Input
                      value={option}
                      onChange={(e) =>
                        updateQuestion(questionIndex, {
                          options: question.options.map((o, i) =>
                            i === optionIndex ? e.target.value : o,
                          ),
                        })
                      }
                      placeholder={`Choice ${optionIndex + 1} ${optionIndex >= 2 ? "(optional)" : ""}`}
                      className="h-8 text-sm pr-7"
                    />
                    {question.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(questionIndex, optionIndex)}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-rose-500 p-0.5"
                        title="Remove choice"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {(assessmentErrors.questions[questionIndex]?.options ||
              assessmentErrors.questions[questionIndex]?.answer) && (
              <p className="text-xs text-rose-500 mt-2 flex items-center gap-1 font-medium">
                <AlertCircle className="size-3.5 shrink-0" />{" "}
                {assessmentErrors.questions[questionIndex]?.options ||
                  assessmentErrors.questions[questionIndex]?.answer}
              </p>
            )}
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
              { question: "", options: ["", ""], answer: 0 },
            ])
          }
        >
          <Plus className="size-3.5" /> Add question
        </Button>
        <Button size="sm" onClick={save} disabled={saveAssessment.isPending} className="bg-navy text-white hover:bg-navy/90">
          {saveAssessment.isPending ? "Saving…" : "Save assessment"}
        </Button>
        <span className="text-xs text-muted-foreground">
          Learners must pass this to finish the module.
        </span>
      </div>
    </div>
  );
}
