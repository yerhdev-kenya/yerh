import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/app/progress-context";
import { COURSES } from "@/app/mock-data";
import { ArrowLeft, CheckCircle2, XCircle, Award, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface Question {
  id: string;
  type: "mcq" | "truefalse" | "short";
  prompt: string;
  options?: string[];
  correctIndex?: number;
  correctAnswer?: string;
}

const QUESTIONS: Question[] = [
  {
    id: "q1",
    type: "mcq",
    prompt: "What is the primary purpose of a customer discovery interview?",
    options: [
      "To pitch your product to potential investors",
      "To validate assumptions about a customer's problem before building",
      "To collect email addresses for marketing",
      "To finalize your pricing strategy",
    ],
    correctIndex: 1,
  },
  {
    id: "q2",
    type: "truefalse",
    prompt: "A lean canvas replaces the need for any further business planning.",
    options: ["True", "False"],
    correctIndex: 1,
  },
  {
    id: "q3",
    type: "mcq",
    prompt: "Which of these is a sign of genuine customer validation?",
    options: [
      "Friends saying they'd 'definitely use it'",
      "A customer pre-paying or committing time to try your solution",
      "A large number of social media likes",
      "Positive feedback from your mentor",
    ],
    correctIndex: 1,
  },
  {
    id: "q4",
    type: "short",
    prompt: "In one word, what does MVP stand for the 'V' in?",
    correctAnswer: "viable",
  },
];

const PASS_MARK = 70;

export default function CourseQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = COURSES.find((c) => c.id === id) ?? COURSES[0];
  const { getCourseState, recordQuizAttempt } = useProgress();
  const state = getCourseState(course.id);

  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const allLessonsDone = state.enrolled && state.completedLessons.length >= course.lessons;

  if (!state.enrolled || !allLessonsDone) {
    return (
      <AppShell title="Final Quiz" subtitle={course.title}>
        <div className="mx-auto max-w-lg card-soft p-8 text-center">
          <XCircle className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-4 font-display text-lg font-semibold text-navy">
            Complete the curriculum first
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You need to finish every lesson in {course.title} before you can take the final quiz.
          </p>
          <Link to={`/courses/${course.id}`}>
            <Button className="mt-5 bg-navy text-navy-foreground hover:bg-navy/90">
              <ArrowLeft className="size-4" /> Back to course
            </Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const answeredAll = QUESTIONS.every((q) => answers[q.id] !== undefined && answers[q.id] !== "");

  const handleSubmit = () => {
    let correct = 0;
    for (const q of QUESTIONS) {
      const a = answers[q.id];
      if (q.type === "short") {
        if (
          typeof a === "string" &&
          a
            .trim()
            .toLowerCase()
            .includes(q.correctAnswer ?? "")
        )
          correct++;
      } else if (a === q.correctIndex) {
        correct++;
      }
    }
    const score = Math.round((correct / QUESTIONS.length) * 100);
    const passed = score >= PASS_MARK;
    const cert = recordQuizAttempt(course, passed);
    setResult({ score, passed });
    setSubmitted(true);
    if (passed) {
      toast.success("Quiz passed!", {
        description: cert ? "Your certificate has been issued." : "Certificate already on file.",
      });
    } else {
      toast("Not quite — you can retake the quiz.", {
        description: `You scored ${score}%. You need ${PASS_MARK}% to pass.`,
      });
    }
  };

  const retake = () => {
    setAnswers({});
    setSubmitted(false);
    setResult(null);
  };

  if (submitted && result) {
    return (
      <AppShell title="Final Quiz" subtitle={course.title}>
        <div className="mx-auto max-w-lg card-soft p-8 text-center">
          {result.passed ? (
            <>
              <Award className="mx-auto size-12 text-gold" />
              <h2 className="mt-4 font-display text-2xl font-bold text-navy">
                You passed — {result.score}%
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Congratulations on completing {course.title}. Your certificate is ready.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link to={`/courses/${course.id}`}>
                  <Button variant="outline" className="w-full sm:w-auto">
                    <ArrowLeft className="size-4" /> Back to course
                  </Button>
                </Link>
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
                You need {PASS_MARK}% to earn your certificate. Review the lessons and try again —
                attempts don't affect your progress.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link to={`/courses/${course.id}`}>
                  <Button variant="outline" className="w-full sm:w-auto">
                    <ArrowLeft className="size-4" /> Review lessons
                  </Button>
                </Link>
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
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Final Quiz"
      subtitle={course.title}
      actions={
        <Link to={`/courses/${course.id}`}>
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> Back to course
          </Button>
        </Link>
      }
    >
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="card-soft flex items-center justify-between p-4">
          <div className="text-sm text-navy">
            {QUESTIONS.length} questions · pass mark {PASS_MARK}%
          </div>
          <Pill tone="gold">Attempt {state.quizAttempts + 1}</Pill>
        </div>

        {QUESTIONS.map((q, qi) => (
          <div key={q.id} className="card-soft p-6">
            <div className="text-xs font-semibold uppercase tracking-widest text-gold">
              Question {qi + 1}
            </div>
            <p className="mt-2 font-display text-base font-semibold text-navy">{q.prompt}</p>

            {q.type === "short" ? (
              <input
                type="text"
                value={(answers[q.id] as string) ?? ""}
                onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                placeholder="Type your answer…"
                className="mt-4 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-navy outline-none focus:border-gold"
              />
            ) : (
              <div className="mt-4 space-y-2">
                {q.options!.map((opt, oi) => (
                  <button
                    key={oi}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className={`flex w-full items-center gap-3 rounded-md border px-4 py-3 text-left text-sm transition ${
                      answers[q.id] === oi
                        ? "border-gold bg-gold/10 text-navy"
                        : "border-border text-muted-foreground hover:border-navy/30"
                    }`}
                  >
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full border ${answers[q.id] === oi ? "border-gold bg-gold text-gold-foreground" : "border-border"}`}
                    >
                      {answers[q.id] === oi && <CheckCircle2 className="size-3.5" />}
                    </span>
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        <Button
          onClick={handleSubmit}
          disabled={!answeredAll}
          className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
        >
          Submit quiz
        </Button>
      </div>
    </AppShell>
  );
}
