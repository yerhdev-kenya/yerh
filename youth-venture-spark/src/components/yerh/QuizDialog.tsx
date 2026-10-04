import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useQuizForAttempt,
  useSubmitQuizAttempt,
  useMyQuizAttempts,
  useRedoCourse,
} from "@/hooks/useCourses";
import { useIssueCourseCertificate } from "@/hooks/useCertificates";
import type { CourseQuizSummary, QuizAttemptResult } from "@/lib/types/learning";
import { CheckCircle2, XCircle, Award, RotateCcw, Download } from "lucide-react";
import { toast } from "sonner";

/**
 * The learner never sees a correct-answer index: `get_quiz_for_attempt` strips
 * it, and `submit_quiz_attempt` does the scoring in the database. This
 * component's job is to collect answers and render the verdict it is given.
 */
export function QuizDialog({
  open,
  onOpenChange,
  courseId,
  courseTitle,
  quiz,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  courseTitle: string;
  /** Answer-free summary from `course_quiz_summary`. */
  quiz: CourseQuizSummary | null | undefined;
}) {
  // Only fetched once the dialog is actually open — never prefetched with the
  // course page.
  const { data: paper, isLoading } = useQuizForAttempt(courseId, open);
  const { data: attempts = [] } = useMyQuizAttempts(courseId);
  const submitAttempt = useSubmitQuizAttempt();
  const issueCertificate = useIssueCourseCertificate();

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [certificateId, setCertificateId] = useState<string | null>(null);

  // A fresh open is a fresh attempt.
  useEffect(() => {
    if (open) {
      setAnswers({});
      setResult(null);
    }
  }, [open]);

  const questions = paper?.questions ?? [];
  const passMark = paper?.pass_mark ?? quiz?.pass_mark ?? 70;
  const answeredAll = questions.length > 0 && questions.every((_, i) => answers[i] !== undefined);

  const maxAttempts = quiz?.max_quiz_attempts ?? null;
  const attemptsUsed = attempts.length;
  const attemptNo = attemptsUsed + 1;
  const outOfAttempts = maxAttempts !== null && attemptsUsed >= maxAttempts;

  const handleSubmit = async () => {
    try {
      const outcome = await submitAttempt.mutateAsync({
        courseId,
        // Positional: element i is the option chosen for question i.
        answers: questions.map((_, i) => answers[i] ?? null),
      });
      setResult(outcome);

      if (outcome.passed) {
        const certificate = await issueCertificate.mutateAsync(courseId);
        setCertificateId((certificate as { id?: string } | null)?.id ?? null);
      } else {
        toast("Not quite — review the lessons and try again.", {
          description: `You scored ${outcome.score_percentage}%. You need ${passMark}% to pass.`,
        });
      }
    } catch (err) {
      toast.error("Couldn't submit your answers", { description: (err as Error).message });
    }
  };

  const redoCourse = useRedoCourse();

  const handleRedoCourse = async () => {
    try {
      await redoCourse.mutateAsync(courseId);
      onOpenChange(false);
    } catch {
      // Handled by onError
    }
  };

  const retake = () => {
    setAnswers({});
    setResult(null);
  };

  const busy = submitAttempt.isPending || issueCertificate.isPending || redoCourse.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{paper?.title ?? quiz?.title ?? "Final Quiz"}</DialogTitle>
          <DialogDescription>{courseTitle}</DialogDescription>
        </DialogHeader>

        {!quiz ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            This course doesn't have a quiz configured yet — check back soon.
          </div>
        ) : result ? (
          <div className="py-4 text-center">
            {result.passed ? (
              <>
                <Award className="mx-auto size-12 text-gold" />
                <h2 className="mt-4 font-display text-2xl font-bold text-navy">
                  You passed — {result.score_percentage}%
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Congratulations on completing {courseTitle}. Your certificate is ready to view and
                  download.
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => onOpenChange(false)}
                  >
                    Back to course
                  </Button>
                  <Link to={certificateId ? `/certificates/${certificateId}` : "/certificates"}>
                    <Button className="w-full bg-navy text-navy-foreground hover:bg-navy/90 sm:w-auto">
                      <Download className="size-4" /> View certificate
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <XCircle className="mx-auto size-12 text-rose-500" />
                <h2 className="mt-4 font-display text-2xl font-bold text-navy">
                  {result.score_percentage}% — not a pass yet
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  You need {passMark}% to earn your certificate.{" "}
                  {result.attempts_remaining === null
                    ? "Review the lessons and try again."
                    : result.attempts_remaining > 0
                      ? `You have ${result.attempts_remaining} attempt${result.attempts_remaining === 1 ? "" : "s"} left.`
                      : "You have used all attempts for this quiz. You must redo the whole course from the beginning to unlock fresh attempts."}
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => onOpenChange(false)}
                  >
                    Review lessons
                  </Button>
                  {result.attempts_remaining !== 0 ? (
                    <Button
                      onClick={retake}
                      className="w-full bg-navy text-navy-foreground hover:bg-navy/90 sm:w-auto"
                    >
                      <RotateCcw className="size-4" /> Retake quiz
                    </Button>
                  ) : (
                    <Button
                      onClick={handleRedoCourse}
                      disabled={redoCourse.isPending}
                      className="w-full bg-navy text-navy-foreground hover:bg-navy/90 sm:w-auto"
                    >
                      <RotateCcw
                        className={`size-4 mr-1.5 ${redoCourse.isPending ? "animate-spin" : ""}`}
                      />
                      {redoCourse.isPending ? "Resetting Course..." : "Redo Whole Course"}
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        ) : outOfAttempts ? (
          <div className="py-8 text-center space-y-4">
            <XCircle className="mx-auto size-12 text-rose-500" />
            <h2 className="font-display text-xl font-bold text-navy">No Quiz Attempts Left</h2>
            <p className="max-w-md mx-auto text-sm text-muted-foreground">
              You've used all {maxAttempts} attempts for this quiz. Redo the entire course from the
              beginning to refresh your knowledge and unlock new attempts.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
              <Button
                onClick={handleRedoCourse}
                disabled={redoCourse.isPending}
                className="w-full bg-navy text-navy-foreground hover:bg-navy/90 sm:w-auto"
              >
                <RotateCcw
                  className={`size-4 mr-1.5 ${redoCourse.isPending ? "animate-spin" : ""}`}
                />
                {redoCourse.isPending ? "Resetting Course..." : "Redo Whole Course"}
              </Button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="space-y-3 py-2">
            <Skeleton className="h-12 rounded-md" />
            <Skeleton className="h-32 rounded-md" />
            <Skeleton className="h-32 rounded-md" />
          </div>
        ) : (
          <div className="space-y-5 py-2">
            <div className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-4 py-3">
              <div className="text-sm text-navy">
                {questions.length} questions · pass mark {passMark}%
              </div>
              <Pill tone="gold">
                Attempt {attemptNo}
                {maxAttempts !== null ? ` of ${maxAttempts}` : ""}
              </Pill>
            </div>

            {questions.map((q, qi) => (
              <div key={qi} className="rounded-md border border-border p-4">
                <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                  Question {qi + 1}
                </div>
                <p className="mt-2 font-display text-base font-semibold text-navy">{q.question}</p>
                <div className="mt-4 space-y-2">
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                      className={`flex w-full items-center gap-3 rounded-md border px-4 py-3 text-left text-sm transition ${
                        answers[qi] === oi
                          ? "border-gold bg-gold/10 text-navy"
                          : "border-border text-muted-foreground hover:border-navy/30"
                      }`}
                    >
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full border ${answers[qi] === oi ? "border-gold bg-gold text-gold-foreground" : "border-border"}`}
                      >
                        {answers[qi] === oi && <CheckCircle2 className="size-3.5" />}
                      </span>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <Button
              onClick={handleSubmit}
              disabled={!answeredAll || busy}
              className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {busy ? "Submitting…" : "Submit quiz"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
