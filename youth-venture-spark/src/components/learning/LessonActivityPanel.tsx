/**
 * Learner surface for the two module-level lesson types.
 *
 * `practical`  — submit a write-up and/or a link as evidence of execution.
 * `assessment` — answer the module quiz; a pass marks the lesson complete.
 *
 * Both write `lesson_completions` server-side, so the player never offers a
 * "mark complete" button for these lessons — the work itself is the gate.
 */
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pill } from "@/components/shared";
import { toast } from "sonner";
import { CheckCircle2, ClipboardList, Wrench, ExternalLink, RotateCcw } from "lucide-react";
import type { CourseLesson } from "@/lib/rows";
import {
  useLessonAssessmentForAttempt,
  useMyLessonAttempts,
  useMyLessonSubmissions,
  useSubmitLessonAssessment,
  useSubmitLessonPractical,
} from "@/hooks/useLessonActivities";
import { useRedoCourse } from "@/hooks/useCourses";

export function LessonActivityPanel({
  lesson,
  courseId,
}: {
  lesson: CourseLesson;
  courseId: string;
}) {
  if (lesson.content_type === "practical") {
    return <PracticalPanel lesson={lesson} courseId={courseId} />;
  }
  return <AssessmentPanel lesson={lesson} courseId={courseId} />;
}

/* -------------------------------------------------------------------------- */

function PracticalPanel({ lesson, courseId }: { lesson: CourseLesson; courseId: string }) {
  const submissionsQuery = useMyLessonSubmissions(courseId);
  const submit = useSubmitLessonPractical();
  const existing = submissionsQuery.data?.find((s) => s.lesson_id === lesson.id);

  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    setText(existing?.submission_text ?? "");
    setUrl(existing?.submission_url ?? "");
  }, [existing?.id, existing?.submission_text, existing?.submission_url]);

  const mode = lesson.submission_type ?? "any";
  const showText = mode === "text" || mode === "any";
  const showUrl = mode !== "text";

  const handleSubmit = async () => {
    try {
      await submit.mutateAsync({ lessonId: lesson.id, text, url });
      toast.success(existing ? "Submission updated" : "Work submitted", {
        description: "This lesson is now marked complete.",
      });
    } catch (err) {
      toast.error("Couldn't submit your work", { description: (err as Error).message });
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-muted/30 p-5">
        <div className="mb-2 flex items-center gap-2 font-display font-semibold text-navy">
          <Wrench className="size-4 text-gold" /> What you need to do
        </div>
        <div className="prose prose-sm max-w-none text-muted-foreground">
          <ReactMarkdown>
            {lesson.content_body ||
              "Your facilitator has not added instructions for this practical yet."}
          </ReactMarkdown>
        </div>
        {lesson.submission_guidance && (
          <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
            {lesson.submission_guidance}
          </p>
        )}
        {lesson.media_url && (
          <a
            href={lesson.media_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-gold hover:underline"
          >
            <ExternalLink className="size-3.5" /> Supporting resource
          </a>
        )}
      </div>

      {existing && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="size-4 shrink-0" />
          Submitted {new Date(existing.submitted_at).toLocaleDateString()} — you can revise it
          below.
        </div>
      )}

      <div className="space-y-4">
        {showText && (
          <div>
            <Label htmlFor="practical-text">Your write-up</Label>
            <Textarea
              id="practical-text"
              rows={6}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Describe what you did, what you learned, and the outcome."
              className="mt-1.5"
            />
          </div>
        )}
        {showUrl && (
          <div>
            <Label htmlFor="practical-url">
              {mode === "file" ? "File link" : "Link to your work"}
            </Label>
            <Input
              id="practical-url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://..."
              className="mt-1.5"
            />
          </div>
        )}
        <Button
          onClick={handleSubmit}
          disabled={submit.isPending}
          className="bg-navy text-navy-foreground hover:bg-navy/90"
        >
          {submit.isPending ? "Submitting…" : existing ? "Update submission" : "Submit work"}
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function AssessmentPanel({ lesson, courseId }: { lesson: CourseLesson; courseId: string }) {
  const attemptsQuery = useMyLessonAttempts(courseId);
  const attempts = useMemo(
    () => (attemptsQuery.data ?? []).filter((a) => a.lesson_id === lesson.id),
    [attemptsQuery.data, lesson.id],
  );
  const passed = attempts.some((a) => a.passed);
  const assessmentQuery = useLessonAssessmentForAttempt(lesson.id, !passed);
  const submit = useSubmitLessonAssessment();
  const redoCourse = useRedoCourse();

  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const questions = assessmentQuery.data?.questions ?? [];

  useEffect(() => {
    setAnswers(Array(questions.length).fill(null));
  }, [questions.length, lesson.id]);

  const attemptsUsed = attempts.length;
  const maxAttempts = assessmentQuery.data?.max_attempts ?? null;
  const outOfAttempts = maxAttempts !== null && attemptsUsed >= maxAttempts;

  const handleSubmit = async () => {
    if (answers.some((a) => a === null)) {
      toast.error("Answer every question before submitting");
      return;
    }
    try {
      const result = await submit.mutateAsync({ lessonId: lesson.id, answers });
      if (result?.passed) {
        toast.success(`Passed with ${result.score_percentage}%`, {
          description: "This lesson is now marked complete.",
        });
      } else {
        toast.error(`Scored ${result?.score_percentage ?? 0}% — not a pass`, {
          description:
            result?.attempts_remaining === null
              ? "Review the module and try again."
              : `${result?.attempts_remaining ?? 0} attempt(s) remaining.`,
        });
      }
    } catch (err) {
      toast.error("Couldn't submit the assessment", { description: (err as Error).message });
    }
  };

  if (passed) {
    const best = Math.max(...attempts.map((a) => a.score_percentage));
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
        <h3 className="mt-3 font-display text-lg font-semibold text-emerald-900">
          Assessment passed
        </h3>
        <p className="mt-1 text-sm text-emerald-800">
          You scored {best}% on this module assessment. It counts towards your certificate.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-muted/30 p-5">
        <div className="mb-2 flex items-center gap-2 font-display font-semibold text-navy">
          <ClipboardList className="size-4 text-gold" />
          {assessmentQuery.data?.title ?? "Module assessment"}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Pill>Pass mark {assessmentQuery.data?.pass_mark ?? 70}%</Pill>
          <Pill>{questions.length} questions</Pill>
          <Pill>
            {maxAttempts === null
              ? "Unlimited attempts"
              : `Attempt ${Math.min(attemptsUsed + 1, maxAttempts)} of ${maxAttempts}`}
          </Pill>
        </div>
        {lesson.content_body && (
          <div className="prose prose-sm mt-3 max-w-none text-muted-foreground">
            <ReactMarkdown>{lesson.content_body}</ReactMarkdown>
          </div>
        )}
      </div>

      {attempts.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Previous best: {Math.max(...attempts.map((a) => a.score_percentage))}% over{" "}
          {attempts.length} attempt(s).
        </p>
      )}

      {assessmentQuery.isLoading && (
        <p className="text-sm text-muted-foreground">Loading assessment…</p>
      )}

      {!assessmentQuery.isLoading && questions.length === 0 && (
        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No questions have been published for this assessment yet.
        </p>
      )}

      {outOfAttempts ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-center space-y-3">
          <p className="text-sm font-semibold text-destructive">
            You have used every attempt on this assessment ({maxAttempts} of {maxAttempts}).
          </p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            You can redo the entire course from the beginning to reset your progress and retake the
            lessons and assessments.
          </p>
          <Button
            size="sm"
            onClick={() => redoCourse.mutate(courseId)}
            disabled={redoCourse.isPending}
            className="bg-navy text-white hover:bg-navy/90 mt-2"
          >
            <RotateCcw
              className={`size-3.5 mr-1.5 ${redoCourse.isPending ? "animate-spin" : ""}`}
            />
            {redoCourse.isPending ? "Resetting Course..." : "Redo Whole Course"}
          </Button>
        </div>
      ) : (
        questions.length > 0 && (
          <div className="space-y-5">
            {questions.map((question, questionIndex) => (
              <fieldset key={questionIndex} className="rounded-xl border border-border p-4">
                <legend className="px-1 text-sm font-semibold text-navy">
                  {questionIndex + 1}. {question.question}
                </legend>
                <div className="mt-2 space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <label
                      key={optionIndex}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                        answers[questionIndex] === optionIndex
                          ? "border-gold bg-gold/10"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${questionIndex}`}
                        checked={answers[questionIndex] === optionIndex}
                        onChange={() =>
                          setAnswers((prev) => {
                            const next = [...prev];
                            next[questionIndex] = optionIndex;
                            return next;
                          })
                        }
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <Button
              onClick={handleSubmit}
              disabled={submit.isPending}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {submit.isPending ? "Marking…" : "Submit assessment"}
            </Button>
          </div>
        )
      )}
    </div>
  );
}
