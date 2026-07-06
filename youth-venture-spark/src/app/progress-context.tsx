import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/app/auth-context";
import {
  COURSES,
  EVENTS,
  CERTIFICATES,
  getTotalLessons,
  type Certificate,
  type Course,
  type EventItem,
} from "@/app/mock-data";

type SurveyAnswers = Record<string, string | number | string[]>;

interface CourseState {
  enrolled: boolean;
  completedLessons: number[];
  quizAttempts: number;
  quizPassed: boolean;
  rating?: number;
  preSurveyDone?: boolean;
  postSurveyDone?: boolean;
  preSurveyAnswers?: SurveyAnswers;
  postSurveyAnswers?: SurveyAnswers;
}

interface EventState {
  registered: boolean;
  attended: boolean;
  feedbackSubmitted: boolean;
  preSurveyDone?: boolean;
  postSurveyDone?: boolean;
  preSurveyAnswers?: SurveyAnswers;
  postSurveyAnswers?: SurveyAnswers;
}

interface ProgressData {
  courses: Record<string, CourseState>;
  events: Record<string, EventState>;
  dynamicCertificates: Certificate[];
  featuredProjectIds: string[];
}

const BLANK_COURSE_STATE: CourseState = {
  enrolled: false,
  completedLessons: [],
  quizAttempts: 0,
  quizPassed: false,
};

const BLANK_EVENT_STATE: EventState = {
  registered: false,
  attended: false,
  feedbackSubmitted: false,
};

interface ProgressCtx {
  data: ProgressData;
  getCourseState: (courseId: string) => CourseState;
  getCourseProgress: (course: Course) => number;
  enrollCourse: (course: Course) => void;
  completeLesson: (course: Course, lessonIndex: number) => void;
  recordQuizAttempt: (course: Course, passed: boolean) => Certificate | null;
  rateCourse: (courseId: string, rating: number) => void;
  isEventRegistered: (eventId: string) => boolean;
  registerEvent: (event: EventItem) => void;
  unregisterEvent: (eventId: string) => void;
  markAttended: (event: EventItem) => void;
  submitEventFeedback: (event: EventItem) => Certificate | null;
  submitCoursePreSurvey: (courseId: string, answers?: SurveyAnswers) => void;
  submitCoursePostSurvey: (courseId: string, answers?: SurveyAnswers) => void;
  submitEventPreSurvey: (eventId: string, answers?: SurveyAnswers) => void;
  submitEventPostSurvey: (eventId: string, answers?: SurveyAnswers) => void;
  getCertificatesFor: (type: Certificate["type"], refId: string) => Certificate[];
  allCertificates: Certificate[];
  isProjectFeatured: (projectId: string) => boolean;
  toggleFeaturedProject: (projectId: string) => void;
}

const Ctx = createContext<ProgressCtx | null>(null);
const KEY = "yerh_progress_v2";

function seedCourses(): Record<string, CourseState> {
  const seed: Record<string, CourseState> = {};
  for (const c of COURSES) {
    if (c.progress != null) {
      const completedCount = Math.floor((c.progress / 100) * getTotalLessons(c));
      seed[c.id] = {
        ...BLANK_COURSE_STATE,
        enrolled: true,
        completedLessons: Array.from({ length: completedCount }, (_, i) => i),
        preSurveyDone: true,
      };
    }
  }
  return seed;
}

function loadInitial(): ProgressData {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) as ProgressData;
    } catch {
      /* fall through to seed */
    }
  }
  return { courses: seedCourses(), events: {}, dynamicCertificates: [], featuredProjectIds: [] };
}

function genCertId() {
  const n = Math.floor(100000 + Math.random() * 899999);
  return `YERH-2026-${n}`;
}

function todayLabel() {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [data, setData] = useState<ProgressData>(loadInitial);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  const recipientName = user?.name ?? "YERH Member";

  const getCourseState = (courseId: string): CourseState =>
    data.courses[courseId] ?? BLANK_COURSE_STATE;

  const getCourseProgress = (course: Course) => {
    const s = getCourseState(course.id);
    if (!s.enrolled) return 0;
    if (s.quizPassed) return 100;
    return Math.round((s.completedLessons.length / getTotalLessons(course)) * 100);
  };

  const enrollCourse = (course: Course) =>
    setData((d) => {
      const existing = d.courses[course.id] ?? BLANK_COURSE_STATE;
      return { ...d, courses: { ...d.courses, [course.id]: { ...existing, enrolled: true } } };
    });

  const completeLesson = (course: Course, lessonIndex: number) =>
    setData((d) => {
      const s = d.courses[course.id] ?? { ...BLANK_COURSE_STATE, enrolled: true };
      if (s.completedLessons.includes(lessonIndex)) return d;
      return {
        ...d,
        courses: {
          ...d.courses,
          [course.id]: {
            ...s,
            enrolled: true,
            completedLessons: [...s.completedLessons, lessonIndex].sort((a, b) => a - b),
          },
        },
      };
    });

  const issueCourseCertificate = (course: Course): Certificate => {
    const existing = [...CERTIFICATES, ...data.dynamicCertificates].find(
      (c) => c.type === "Course" && c.refId === course.id,
    );
    if (existing) return existing;
    return {
      id: genCertId(),
      recipientName,
      type: "Course",
      refId: course.id,
      refTitle: course.title,
      refSubtitle: `${course.category} · ${course.modules} modules`,
      issueDate: todayLabel(),
      signatoryName: "Alexander Njuguna",
      signatoryTitle: "Manager, EITT · KCA University",
    };
  };

  const recordQuizAttempt = (course: Course, passed: boolean): Certificate | null => {
    let issued: Certificate | null = null;
    setData((d) => {
      const s = d.courses[course.id] ?? { ...BLANK_COURSE_STATE, enrolled: true };
      const nextState: CourseState = {
        ...s,
        quizAttempts: s.quizAttempts + 1,
        quizPassed: s.quizPassed || passed,
      };
      let dynamicCertificates = d.dynamicCertificates;
      if (passed && !s.quizPassed) {
        const alreadyHas = [...CERTIFICATES, ...d.dynamicCertificates].some(
          (c) => c.type === "Course" && c.refId === course.id,
        );
        if (!alreadyHas) {
          issued = issueCourseCertificate(course);
          dynamicCertificates = [...dynamicCertificates, issued];
        }
      }
      return { ...d, courses: { ...d.courses, [course.id]: nextState }, dynamicCertificates };
    });
    return issued;
  };

  const rateCourse = (courseId: string, rating: number) =>
    setData((d) => {
      const s = d.courses[courseId] ?? { ...BLANK_COURSE_STATE, enrolled: true };
      return { ...d, courses: { ...d.courses, [courseId]: { ...s, rating } } };
    });

  const submitCoursePreSurvey = (courseId: string, answers?: SurveyAnswers) =>
    setData((d) => {
      const s = d.courses[courseId] ?? BLANK_COURSE_STATE;
      return {
        ...d,
        courses: {
          ...d.courses,
          [courseId]: { ...s, preSurveyDone: true, preSurveyAnswers: answers },
        },
      };
    });

  const submitCoursePostSurvey = (courseId: string, answers?: SurveyAnswers) =>
    setData((d) => {
      const s = d.courses[courseId] ?? BLANK_COURSE_STATE;
      return {
        ...d,
        courses: {
          ...d.courses,
          [courseId]: { ...s, postSurveyDone: true, postSurveyAnswers: answers },
        },
      };
    });

  const isEventRegistered = (eventId: string) => !!data.events[eventId]?.registered;

  const registerEvent = (event: EventItem) =>
    setData((d) => {
      const existing = d.events[event.id] ?? BLANK_EVENT_STATE;
      return { ...d, events: { ...d.events, [event.id]: { ...existing, registered: true } } };
    });

  const unregisterEvent = (eventId: string) =>
    setData((d) => {
      const existing = d.events[eventId] ?? BLANK_EVENT_STATE;
      return {
        ...d,
        events: { ...d.events, [eventId]: { ...existing, registered: false, attended: false } },
      };
    });

  const markAttended = (event: EventItem) =>
    setData((d) => {
      const existing = d.events[event.id] ?? BLANK_EVENT_STATE;
      return {
        ...d,
        events: { ...d.events, [event.id]: { ...existing, registered: true, attended: true } },
      };
    });

  const submitEventPreSurvey = (eventId: string, answers?: SurveyAnswers) =>
    setData((d) => {
      const existing = d.events[eventId] ?? BLANK_EVENT_STATE;
      return {
        ...d,
        events: {
          ...d.events,
          [eventId]: { ...existing, preSurveyDone: true, preSurveyAnswers: answers },
        },
      };
    });

  const submitEventPostSurvey = (eventId: string, answers?: SurveyAnswers) =>
    setData((d) => {
      const existing = d.events[eventId] ?? BLANK_EVENT_STATE;
      return {
        ...d,
        events: {
          ...d.events,
          [eventId]: { ...existing, postSurveyDone: true, postSurveyAnswers: answers },
        },
      };
    });

  const submitEventFeedback = (event: EventItem): Certificate | null => {
    let issued: Certificate | null = null;
    setData((d) => {
      const es = d.events[event.id] ?? { ...BLANK_EVENT_STATE, registered: true, attended: true };
      let dynamicCertificates = d.dynamicCertificates;
      const alreadyHas = [...CERTIFICATES, ...d.dynamicCertificates].some(
        (c) => c.type === "Bootcamp" && c.refId === event.id,
      );
      if (!alreadyHas) {
        issued = {
          id: genCertId(),
          recipientName,
          type: "Bootcamp",
          refId: event.id,
          refTitle: event.name,
          refSubtitle: event.type,
          issueDate: todayLabel(),
          signatoryName: "Alexander Njuguna",
          signatoryTitle: "Manager, EITT · KCA University",
        };
        dynamicCertificates = [...dynamicCertificates, issued];
      }
      return {
        ...d,
        events: { ...d.events, [event.id]: { ...es, feedbackSubmitted: true } },
        dynamicCertificates,
      };
    });
    return issued;
  };

  const getCertificatesFor = (type: Certificate["type"], refId: string) =>
    [...CERTIFICATES, ...data.dynamicCertificates].filter(
      (c) => c.type === type && c.refId === refId,
    );

  const allCertificates = useMemo(
    () => [...CERTIFICATES, ...data.dynamicCertificates],
    [data.dynamicCertificates],
  );

  const isProjectFeatured = (projectId: string) => data.featuredProjectIds.includes(projectId);

  const toggleFeaturedProject = (projectId: string) =>
    setData((d) => ({
      ...d,
      featuredProjectIds: d.featuredProjectIds.includes(projectId)
        ? d.featuredProjectIds.filter((id) => id !== projectId)
        : [...d.featuredProjectIds, projectId],
    }));

  return (
    <Ctx.Provider
      value={{
        data,
        getCourseState,
        getCourseProgress,
        enrollCourse,
        completeLesson,
        recordQuizAttempt,
        rateCourse,
        isEventRegistered,
        registerEvent,
        unregisterEvent,
        markAttended,
        submitEventFeedback,
        submitCoursePreSurvey,
        submitCoursePostSurvey,
        submitEventPreSurvey,
        submitEventPostSurvey,
        getCertificatesFor,
        allCertificates,
        isProjectFeatured,
        toggleFeaturedProject,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useProgress() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProgress must be inside ProgressProvider");
  return v;
}
