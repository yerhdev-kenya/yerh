export type JourneyStage = string;
export type SurveyQuestionType = string;
export interface SurveyQuestion {
  id: string;
  prompt: string;
  type: SurveyQuestionType;
  options?: string[];
  required?: boolean;
}

export interface LessonResource {
  name: string;
  type: "PDF" | "Slides" | "Spreadsheet" | "Video" | "Template" | "Link";
  url?: string;
}

export interface LessonContent {
  title: string;
  videoTitle: string;
  videoDuration: string;
  document: string;
  assignment: string;
  resources: LessonResource[];
}

export type ModuleLessonType = "video" | "reading" | "pdf" | "link" | "quiz" | "assignment";

export interface ModuleLesson {
  id: string;
  index: number; // flat index, kept for backward-compatible progress tracking
  title: string;
  type: ModuleLessonType;
  videoTitle?: string;
  videoDuration?: string;
  richText?: string;
  document?: string;
  externalUrl?: string;
  assignment?: string;
  quizPrompt?: string;
  quizOptions?: string[];
  quizAnswerIndex?: number;
  resources: LessonResource[];
}

export interface CourseModule {
  id: string;
  title: string;
  summary: string;
  lessons: ModuleLesson[];
  resources?: LessonResource[];
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  modules: number;
  lessons: number;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  enrolled: number;
  progress?: number;
  instructor: string;
  facilitatorId?: string;
  meetingLink?: string;
  startDate?: string;
  endDate?: string;
  preSurvey?: SurveyQuestion[];
  postSurvey?: SurveyQuestion[];
  resources?: LessonResource[];
  courseModules?: CourseModule[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  problem: string;
  targetUsers: string;
  businessModel: string;
  stage: JourneyStage;
  progress: number;
  team: string[];
  updatedAt: string;
  featured?: boolean;
  imageGradient?: string;
  relatedCourseId?: string;
}

export interface Mentor {
  id: string;
  name: string;
  title: string;
  industry: string;
  skills: string[];
  experience: string;
  availability: "Open" | "Limited" | "Booked";
  rating: number;
  sessions: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  seller: string;
  description: string;
  status: "Live" | "Pending" | "Rejected";
  rating: number;
  imageGradient: string;
}

export interface EventItem {
  id: string;
  name: string;
  type: "Bootcamp" | "Summit" | "Demo Day" | "Exhibition" | "Workshop";
  date: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  location: string;
  description: string;
  spots: number;
  registered: number;
  facilitatorId?: string;
  meetingLink?: string;
  preSurvey?: SurveyQuestion[];
  postSurvey?: SurveyQuestion[];
  resources?: LessonResource[];
}

export interface Resource {
  id: string;
  title: string;
  type: "Template" | "Pitch Deck" | "Business Plan" | "Guide" | "Tool" | "Video" | "Article";
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  description: string;
}

export interface NetworkPost {
  id: string;
  author: string;
  role: string;
  time: string;
  body: string;
  likes: number;
  comments: number;
}

export type KanbanColumn = string;
export interface KanbanTask {
  id: string;
  title: string;
  column: KanbanColumn;
  assignee: string;
  due: string;
}

export interface Certificate {
  id: string;
  recipientName: string;
  type: "Course" | "Bootcamp" | "Incubation";
  refId: string;
  refTitle: string;
  refSubtitle: string;
  issueDate: string;
  signatoryName: string;
  signatoryTitle: string;
}

export interface VentureProfile {
  id: string;
  name: string;
  logoInitial: string;
  tagline: string;
  sector: string;
  stage: JourneyStage;
  location: string;
  founded: string;
  about: string;
  team: { name: string; role: string; avatarUrl?: string }[];
  featuredProducts: Product[];
  metrics: { label: string; value: string }[];
}

export interface Opportunity {
  id: string;
  title: string;
  provider: string;
  type: "Grant" | "Incubation" | "Competition" | "Debt" | "Equity";
  deadline: string;
  amount: string;
  location: string;
  description: string;
  requirements: string[];
  status: "Open" | "Closed" | "Reviewing";
}

export interface ComplementorProfile {
  id: string;
  organization: string;
  type: "Investor" | "Incubator" | "Government" | "Corporate" | "NGO";
  focusSectors: string[];
  website: string;
  supportOffered: string[];
  contactEmail: string;
}

export interface Application {
  id: string;
  opportunityId: string;
  ventureId: string;
  ventureName: string;
  applicantName: string;
  status: "Pending" | "Shortlisted" | "Matched" | "Rejected";
  appliedDate: string;
}

export interface Registrant {
  name: string;
  email: string;
  attended: boolean;
}

export interface CohortRecord {
  learnerName: string;
  courseId: string;
  progress: number;
  quizPassed: boolean;
  preSurveyDone: boolean;
  postSurveyDone: boolean;
  preConfidence: number | null;
  postConfidence: number | null;
  satisfaction: number | null;
  attended: boolean;
  certificateIssued: boolean;
  gender: "Female" | "Male";
}

