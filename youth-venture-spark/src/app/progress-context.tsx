import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/app/auth-context";
import {
  COURSES,
  EVENTS,
  CERTIFICATES,
  type Certificate,
  type Course,
  type EventItem,
} from "@/app/mock-data";

interface CourseState {
  enrolled: boolean;
  completedLessons: number[];
  quizAttempts: number;
  quizPassed: boolean;
  rating?: number;
}

interface EventState {
  registered: boolean;
  attended: boolean;
  feedbackSubmitted: boolean;
}

interface ProgressData {
  courses: Record<string, CourseState>;
  events: Record<string, EventState>;
  dynamicCertificates: Certificate[];
}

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
  getCertificatesFor: (type: Certificate["type"], refId: string) => Certificate[];
  allCertificates: Certificate[];
}

const Ctx = createContext<ProgressCtx | null>(null);
const KEY = "yerh_progress_v1";

function seedCourses(): Record<string, CourseState> {
  const seed: Record<string, CourseState> = {};
  for (const c of COURSES) {
    if (c.progress != null) {
      const completedCount = Math.floor((c.progress / 100) * c.lessons);
      seed[c.id] = {
        enrolled: true,
        completedLessons: Array.from({ length: completedCount }, (_, i) => i),
        quizAttempts: 0,
        quizPassed: false,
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
  return { courses: seedCourses(), events: {}, dynamicCertificates: [] };
}

function genCertId() {
  const n = Math.floor(100000 + Math.random() * 899999);
  return `YERH-2026-${n}`;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [data, setData] = useState<ProgressData>(loadInitial);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  const recipientName = user?.name ?? "YERH Member";

  const getCourseState = (courseId: string): CourseState =>
    data.courses[courseId] ?? {
      enrolled: false,
      completedLessons: [],
      quizAttempts: 0,
      quizPassed: false,
    };

  const getCourseProgress = (course: Course) => {
    const s = getCourseState(course.id);
    if (!s.enrolled) return 0;
    if (s.quizPassed) return 100;
    return Math.round((s.completedLessons.length / course.lessons) * 100);
  };

  const enrollCourse = (course: Course) =>
    setData((d) => ({
      ...d,
      courses: {
        ...d.courses,
        [course.id]: getCourseState(course.id).enrolled
          ? getCourseState(course.id)
          : { enrolled: true, completedLessons: [], quizAttempts: 0, quizPassed: false },
      },
    }));

  const completeLesson = (course: Course, lessonIndex: number) =>
    setData((d) => {
      const s = d.courses[course.id] ?? {
        enrolled: true,
        completedLessons: [],
        quizAttempts: 0,
        quizPassed: false,
      };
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
    const cert: Certificate = {
      id: genCertId(),
      recipientName,
      type: "Course",
      refId: course.id,
      refTitle: course.title,
      refSubtitle: `${course.category} · ${course.modules} modules`,
      issueDate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      signatoryName: "Alexander Njuguna",
      signatoryTitle: "Manager, EITT · KCA University",
    };
    return cert;
  };

  const recordQuizAttempt = (course: Course, passed: boolean): Certificate | null => {
    let issued: Certificate | null = null;
    setData((d) => {
      const s = d.courses[course.id] ?? {
        enrolled: true,
        completedLessons: [],
        quizAttempts: 0,
        quizPassed: false,
      };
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
      const s = d.courses[courseId] ?? {
        enrolled: true,
        completedLessons: [],
        quizAttempts: 0,
        quizPassed: false,
      };
      return { ...d, courses: { ...d.courses, [courseId]: { ...s, rating } } };
    });

  const isEventRegistered = (eventId: string) => !!data.events[eventId]?.registered;

  const registerEvent = (event: EventItem) =>
    setData((d) => ({
      ...d,
      events: {
        ...d.events,
        [event.id]: {
          registered: true,
          attended: d.events[event.id]?.attended ?? false,
          feedbackSubmitted: d.events[event.id]?.feedbackSubmitted ?? false,
        },
      },
    }));

  const unregisterEvent = (eventId: string) =>
    setData((d) => ({
      ...d,
      events: {
        ...d.events,
        [eventId]: {
          registered: false,
          attended: false,
          feedbackSubmitted: d.events[eventId]?.feedbackSubmitted ?? false,
        },
      },
    }));

  const markAttended = (event: EventItem) =>
    setData((d) => ({
      ...d,
      events: {
        ...d.events,
        [event.id]: {
          registered: true,
          attended: true,
          feedbackSubmitted: d.events[event.id]?.feedbackSubmitted ?? false,
        },
      },
    }));

  const submitEventFeedback = (event: EventItem): Certificate | null => {
    let issued: Certificate | null = null;
    setData((d) => {
      const es = d.events[event.id] ?? {
        registered: true,
        attended: true,
        feedbackSubmitted: false,
      };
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
          issueDate: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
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
        getCertificatesFor,
        allCertificates,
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
