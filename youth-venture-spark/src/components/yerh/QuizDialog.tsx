import { useState } from "react";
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
import { useSubmitQuiz } from "@/hooks/useCourses";
import { useIssueCourseCertificate } from "@/hooks/useCertificates";
import type { Quiz } from "@/lib/rows";
import { CheckCircle2, XCircle, Award, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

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
  quiz: Quiz | undefined;
}) {
  const submitQuiz = useSubmitQuiz();
  const issueCertificate = useIssueCourseCertificate();

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [attempt, setAttempt] = useState(1);

  const questions = (quiz?.questions_json as unknown as QuizQuestion[] | null) ?? [];
  const passMark = quiz?.pass_mark ?? 70;
  const answeredAll = questions.length > 0 && questions.every((_, i) => answers[i] !== undefined);

  const handleSubmit = async () => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) correct++;
    });
    const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    const passed = score >= passMark;
    setResult({ score, passed });

    try {
      await submitQuiz.mutateAsync({
        quizId: quiz?.id ?? "",
        courseId,
        scorePercentage: score,
        passed,
      });
      if (passed) {
        await issueCertificate.mutateAsync(courseId);
        toast.success("Quiz passed!", { description: "Your certificate has been issued." });
      } else {
        toast("Not quite — you can retake the quiz.", {
          description: `You scored ${score}%. You need ${passMark}% to pass.`,
        });
      }
    } catch (err) {
      toast.error("Something went wrong", { description: (err as Error).message });
    }
  };

  const retake = () => {
    setAnswers({});
    setResult(null);
    setAttempt((a) => a + 1);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setAnswers({});
      setResult(null);
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Final Quiz</DialogTitle>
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
                  You passed — {result.score}%
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Congratulations on completing {courseTitle}. Your certificate is ready.
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => handleOpenChange(false)}
                  >
                    Back to course
                  </Button>
                  <Link to="/certificates">
                    <Button className="w-full bg-navy text-navy-foreground hover:bg-navy/90 sm:w-auto">
                      View my certificates
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <XCircle className="mx-auto size-12 text-rose-500" />
                <h2 className="mt-4 font-display text-2xl font-bold text-navy">
                  {result.score}% — not a pass yet
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  You need {passMark}% to earn your certificate. Review the lessons and try again.
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => handleOpenChange(false)}
                  >
                    Review lessons
                  </Button>
                  <Button
                    onClick={retake}
                    className="w-full bg-navy text-navy-foreground hover:bg-navy/90 sm:w-auto"
                  >
                    <RotateCcw className="size-4" /> Retake quiz
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-5 py-2">
            <div className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-4 py-3">
              <div className="text-sm text-navy">
                {questions.length} questions · pass mark {passMark}%
              </div>
              <Pill tone="gold">Attempt {attempt}</Pill>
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
              disabled={!answeredAll || submitQuiz.isPending || issueCertificate.isPending}
              className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {submitQuiz.isPending || issueCertificate.isPending ? "Submitting…" : "Submit quiz"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
