// Pre/post-training survey question sets (YERH-LMS-007, YERH-ME-004). These
// are platform configuration, not user data — answers are what get persisted,
// to `me_records.survey_responses`, via useSubmitMeRecord().
export const SURVEY_QUESTION_TYPES = [
  "short",
  "paragraph",
  "mcq",
  "checkbox",
  "dropdown",
  "rating",
  "yesno",
] as const;
export type SurveyQuestionType = (typeof SURVEY_QUESTION_TYPES)[number];

export interface SurveyQuestion {
  id: string;
  prompt: string;
  type: SurveyQuestionType;
  options?: string[];
  required?: boolean;
}

export type SurveyAnswers = Record<string, string | number | string[]>;

export const DEFAULT_PRE_SURVEY: SurveyQuestion[] = [
  {
    id: "q1",
    prompt: "How confident do you feel about this topic today?",
    type: "rating",
    required: true,
  },
  {
    id: "q2",
    prompt: "How would you rate your current business/entrepreneurial skills?",
    type: "rating",
    required: true,
  },
  {
    id: "q3",
    prompt: "Have you started a business or venture before?",
    type: "yesno",
    required: true,
  },
  {
    id: "q4",
    prompt: "What's the one outcome you most want from this course?",
    type: "paragraph",
    required: false,
  },
];

export const DEFAULT_POST_SURVEY: SurveyQuestion[] = [
  {
    id: "q1",
    prompt: "How confident do you feel about this topic now?",
    type: "rating",
    required: true,
  },
  {
    id: "q2",
    prompt: "How would you rate the quality of this learning experience?",
    type: "rating",
    required: true,
  },
  {
    id: "q3",
    prompt: "Which part of the course was most valuable?",
    type: "mcq",
    options: [
      "The lessons/videos",
      "The mentor sessions",
      "The final quiz",
      "The resources/templates",
    ],
    required: true,
  },
  {
    id: "q4",
    prompt: "What will you do differently as a result of this course?",
    type: "paragraph",
    required: false,
  },
];

/** Extracts a 1-5 confidence score from a submitted survey, if present, for pre/post comparison. */
export function confidenceScoreFrom(answers: SurveyAnswers): number | null {
  const raw = answers["q1"];
  return typeof raw === "number" ? raw : null;
}
