export const COURSE_CATEGORIES = [
  "Entrepreneurship Fundamentals",
  "Business Planning",
  "Financial Literacy",
  "Digital Marketing",
  "Innovation & Product Development",
  "Leadership",
  "Technology Skills",
];

export const MARKET_CATEGORIES = [
  "Technology",
  "Agriculture",
  "Creative Industry",
  "Manufacturing",
  "Services",
];

export const JOURNEY_STAGES = ["Idea", "Prototype", "Validation", "Growth", "Scaling"] as const;
export type JourneyStage = (typeof JOURNEY_STAGES)[number];

export interface SurveyQuestion {
  id: string;
  prompt: string;
  type: "rating" | "text";
}

export function makeSurvey(prompts: string[]): SurveyQuestion[] {
  return prompts.map((prompt, i) => ({
    id: `q${i + 1}`,
    prompt,
    type: prompt.trim().endsWith("?") && prompt.length > 60 ? "text" : "rating",
  }));
}

export const DEFAULT_PRE_SURVEY = makeSurvey([
  "How confident do you feel about this topic today?",
  "How would you rate your current business/entrepreneurial skills?",
  "What's the one outcome you most want from this course?",
]);

export const DEFAULT_POST_SURVEY = makeSurvey([
  "How confident do you feel about this topic now?",
  "How would you rate the quality of this learning experience?",
  "What will you do differently as a result of this course?",
]);

export interface LessonResource {
  name: string;
  type: "PDF" | "Slides" | "Spreadsheet" | "Video" | "Template";
}

export interface LessonContent {
  title: string;
  videoTitle: string;
  videoDuration: string;
  document: string;
  assignment: string;
  resources: LessonResource[];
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
  preSurvey?: SurveyQuestion[];
  postSurvey?: SurveyQuestion[];
  resources?: LessonResource[];
}

export const COURSES: Course[] = [
  {
    id: "c1",
    title: "From Idea to Business",
    category: "Entrepreneurship Fundamentals",
    description: "Validate an idea, find your first customers, and design a scalable model.",
    modules: 6,
    lessons: 28,
    duration: "4 weeks",
    level: "Beginner",
    enrolled: 1240,
    progress: 62,
    instructor: "Aisha Mwangi",
    facilitatorId: "m1",
    meetingLink: "https://meet.google.com/idea-to-biz-c1",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Lean Canvas Template.pdf", type: "PDF" },
      { name: "Pricing Worksheet.xlsx", type: "Spreadsheet" },
      { name: "Course Slide Deck.pptx", type: "Slides" },
    ],
  },
  {
    id: "c2",
    title: "Lean Business Planning",
    category: "Business Planning",
    description: "Build a one-page lean canvas that investors actually read.",
    modules: 5,
    lessons: 22,
    duration: "3 weeks",
    level: "Beginner",
    enrolled: 980,
    progress: 30,
    instructor: "Daniel Otieno",
    facilitatorId: "m2",
    meetingLink: "https://zoom.us/j/lean-planning-c2",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Lean Canvas Template.pdf", type: "PDF" },
      { name: "Pricing Worksheet.xlsx", type: "Spreadsheet" },
      { name: "Course Slide Deck.pptx", type: "Slides" },
    ],
  },
  {
    id: "c3",
    title: "Financial Literacy for Founders",
    category: "Financial Literacy",
    description: "Read a P&L, manage cash flow, and price for profit.",
    modules: 7,
    lessons: 31,
    duration: "5 weeks",
    level: "Intermediate",
    enrolled: 612,
    instructor: "Grace Wanjiru",
    facilitatorId: "m2",
    meetingLink: "https://zoom.us/j/fin-literacy-c3",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Lean Canvas Template.pdf", type: "PDF" },
      { name: "Pricing Worksheet.xlsx", type: "Spreadsheet" },
      { name: "Course Slide Deck.pptx", type: "Slides" },
    ],
  },
  {
    id: "c4",
    title: "Digital Marketing Playbook",
    category: "Digital Marketing",
    description: "Acquire your first 1,000 customers through organic and paid channels.",
    modules: 6,
    lessons: 26,
    duration: "4 weeks",
    level: "Intermediate",
    enrolled: 1532,
    progress: 12,
    instructor: "Brian Kiplagat",
    facilitatorId: "m3",
    meetingLink: "https://meet.google.com/digital-marketing-c4",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Lean Canvas Template.pdf", type: "PDF" },
      { name: "Pricing Worksheet.xlsx", type: "Spreadsheet" },
      { name: "Course Slide Deck.pptx", type: "Slides" },
    ],
  },
  {
    id: "c5",
    title: "Build Your First Product",
    category: "Innovation & Product Development",
    description: "Prototyping, testing and shipping with no engineering background.",
    modules: 8,
    lessons: 34,
    duration: "6 weeks",
    level: "Intermediate",
    enrolled: 421,
    instructor: "Linda Achieng",
    facilitatorId: "m4",
    meetingLink: "https://teams.microsoft.com/l/meetup-join/product-c5",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Lean Canvas Template.pdf", type: "PDF" },
      { name: "Pricing Worksheet.xlsx", type: "Spreadsheet" },
      { name: "Course Slide Deck.pptx", type: "Slides" },
    ],
  },
  {
    id: "c6",
    title: "Founder Leadership",
    category: "Leadership",
    description: "Lead a small team, hire well, and protect your time.",
    modules: 4,
    lessons: 18,
    duration: "3 weeks",
    level: "Advanced",
    enrolled: 188,
    instructor: "Samuel Karanja",
    facilitatorId: "m5",
    meetingLink: "https://zoom.us/j/leadership-c6",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Lean Canvas Template.pdf", type: "PDF" },
      { name: "Pricing Worksheet.xlsx", type: "Spreadsheet" },
      { name: "Course Slide Deck.pptx", type: "Slides" },
    ],
  },
  {
    id: "c7",
    title: "Practical Technology Skills",
    category: "Technology Skills",
    description: "No-code tools, automations and the basics of building software.",
    modules: 6,
    lessons: 24,
    duration: "4 weeks",
    level: "Beginner",
    enrolled: 870,
    instructor: "Faith Njeri",
    facilitatorId: "m4",
    meetingLink: "https://meet.google.com/tech-skills-c7",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Lean Canvas Template.pdf", type: "PDF" },
      { name: "Pricing Worksheet.xlsx", type: "Spreadsheet" },
      { name: "Course Slide Deck.pptx", type: "Slides" },
    ],
  },
];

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
}

export const PROJECTS: Project[] = [
  {
    id: "p1",
    name: "AgriLink",
    description: "Connecting smallholder farmers directly to urban buyers.",
    problem: "Farmers lose 30% of produce to middlemen.",
    targetUsers: "Smallholder farmers, urban grocers.",
    businessModel: "5% transaction fee on completed orders.",
    stage: "Validation",
    progress: 64,
    team: ["You", "Mary K.", "Joseph M."],
    updatedAt: "2 days ago",
    featured: true,
  },
  {
    id: "p2",
    name: "SkillSwap",
    description: "A marketplace where students trade skills instead of money.",
    problem: "Students need experience but can't afford services.",
    targetUsers: "University students 18-25.",
    businessModel: "Freemium + premium verification.",
    stage: "Prototype",
    progress: 32,
    team: ["You", "Cynthia W."],
    updatedAt: "5 days ago",
  },
  {
    id: "p3",
    name: "CleanRide",
    description: "Affordable electric boda-boda leasing.",
    problem: "Fuel costs eat 60% of rider income.",
    targetUsers: "Boda riders in Nairobi.",
    businessModel: "Daily lease with ownership path.",
    stage: "Idea",
    progress: 14,
    team: ["You"],
    updatedAt: "Today",
  },
];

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

export const MENTORS: Mentor[] = [
  {
    id: "m1",
    name: "Dr. Wanjiku Kamau",
    title: "Founder, GreenTech Africa",
    industry: "Sustainability",
    skills: ["Fundraising", "Product", "Climate Tech"],
    experience: "12 yrs",
    availability: "Open",
    rating: 4.9,
    sessions: 84,
  },
  {
    id: "m2",
    name: "Peter Omondi",
    title: "CFO, Maridadi Group",
    industry: "Finance",
    skills: ["Financial Modeling", "Pricing", "Unit Economics"],
    experience: "15 yrs",
    availability: "Limited",
    rating: 4.8,
    sessions: 142,
  },
  {
    id: "m3",
    name: "Sarah Lemayian",
    title: "Growth Lead, Pesa Labs",
    industry: "FinTech",
    skills: ["Growth", "Paid Ads", "Retention"],
    experience: "9 yrs",
    availability: "Open",
    rating: 4.7,
    sessions: 56,
  },
  {
    id: "m4",
    name: "James Mutuku",
    title: "Engineering Director",
    industry: "Software",
    skills: ["Hiring", "Tech Strategy", "Cloud"],
    experience: "14 yrs",
    availability: "Booked",
    rating: 4.9,
    sessions: 73,
  },
  {
    id: "m5",
    name: "Naomi Chebet",
    title: "Brand Strategist",
    industry: "Creative",
    skills: ["Branding", "Storytelling", "PR"],
    experience: "8 yrs",
    availability: "Open",
    rating: 4.6,
    sessions: 38,
  },
  {
    id: "m6",
    name: "Ahmed Yusuf",
    title: "Agri-Business Advisor",
    industry: "Agriculture",
    skills: ["Supply Chain", "Exports", "Logistics"],
    experience: "11 yrs",
    availability: "Limited",
    rating: 4.7,
    sessions: 49,
  },
];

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

export const PRODUCTS: Product[] = [
  {
    id: "pr1",
    name: "Solar Drip Kit (1/4 Acre)",
    category: "Agriculture",
    price: 18500,
    seller: "AgriLink",
    description: "Off-grid solar drip irrigation kit for smallholder farms.",
    status: "Live",
    rating: 4.8,
    imageGradient: "from-emerald-500 to-teal-700",
  },
  {
    id: "pr2",
    name: "Handwoven Sisal Tote",
    category: "Creative Industry",
    price: 2200,
    seller: "Kazi Crafts",
    description: "Eco-friendly sisal bag handcrafted by women's cooperatives.",
    status: "Live",
    rating: 4.9,
    imageGradient: "from-amber-500 to-orange-700",
  },
  {
    id: "pr3",
    name: "POS Lite — Cloud Till",
    category: "Technology",
    price: 4500,
    seller: "Pesa Labs",
    description: "Cloud point-of-sale for kiosks and small shops, works offline.",
    status: "Live",
    rating: 4.7,
    imageGradient: "from-blue-600 to-indigo-800",
  },
  {
    id: "pr4",
    name: "Cold-Pressed Avocado Oil 500ml",
    category: "Manufacturing",
    price: 850,
    seller: "Mavuno Pure",
    description: "Premium cold-pressed avocado oil, single-origin.",
    status: "Live",
    rating: 4.6,
    imageGradient: "from-lime-500 to-green-700",
  },
  {
    id: "pr5",
    name: "Brand Identity Sprint",
    category: "Services",
    price: 25000,
    seller: "Studio Karibu",
    description: "5-day branding sprint: logo, palette, guidelines.",
    status: "Pending",
    rating: 5.0,
    imageGradient: "from-fuchsia-500 to-rose-700",
  },
  {
    id: "pr6",
    name: "Bamboo Bicycle Frame",
    category: "Manufacturing",
    price: 32000,
    seller: "Mwendo Bikes",
    description: "Handcrafted bamboo frame, lighter than steel.",
    status: "Live",
    rating: 4.8,
    imageGradient: "from-stone-500 to-stone-800",
  },
];

export interface EventItem {
  id: string;
  name: string;
  type: "Bootcamp" | "Summit" | "Demo Day" | "Exhibition" | "Workshop";
  date: string;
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

export const EVENTS: EventItem[] = [
  {
    id: "e1",
    name: "YERH Founders Bootcamp — Cohort 7",
    type: "Bootcamp",
    date: "Jun 24 – Jul 19, 2026",
    location: "Nairobi + Online",
    description: "Four-week intensive: idea to MVP with weekly mentor reviews.",
    spots: 60,
    registered: 47,
    facilitatorId: "m1",
    meetingLink: "https://zoom.us/j/founders-bootcamp-c7",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Slide deck: MVP Fundamentals.pptx", type: "Slides" },
      { name: "Weekly review checklist.pdf", type: "PDF" },
    ],
  },
  {
    id: "e2",
    name: "Innovation Summit 2026",
    type: "Summit",
    date: "Aug 14, 2026",
    location: "KICC, Nairobi",
    description: "Africa's youth innovation summit, 1,200+ attendees.",
    spots: 1200,
    registered: 740,
    facilitatorId: "m4",
    meetingLink: "https://teams.microsoft.com/l/meetup-join/innovation-summit",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "Summit agenda.pdf", type: "PDF" },
      { name: "Speaker bios.pdf", type: "PDF" },
    ],
  },
  {
    id: "e3",
    name: "Demo Day — Spring Cohort",
    type: "Demo Day",
    date: "Jul 5, 2026",
    location: "Online",
    description: "12 startups pitch to a panel of investors and partners.",
    spots: 500,
    registered: 312,
    facilitatorId: "m3",
    meetingLink: "https://zoom.us/j/demo-day-spring",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [{ name: "Pitch scoring rubric.pdf", type: "PDF" }],
  },
  {
    id: "e4",
    name: "Youth Innovations Exhibition",
    type: "Exhibition",
    date: "Sep 2-4, 2026",
    location: "Sarit Centre",
    description: "Public exhibition of products built by YERH alumni.",
    spots: 300,
    registered: 102,
    facilitatorId: "m6",
    meetingLink: "https://meet.google.com/youth-exhibition",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [{ name: "Exhibitor floor plan.pdf", type: "PDF" }],
  },
  {
    id: "e5",
    name: "Pitch Deck Workshop",
    type: "Workshop",
    date: "Jun 18, 2026",
    location: "Online",
    description: "Live 2-hour workshop on writing a 10-slide deck.",
    spots: 200,
    registered: 156,
    facilitatorId: "m5",
    meetingLink: "https://zoom.us/j/pitch-deck-workshop",
    preSurvey: DEFAULT_PRE_SURVEY,
    postSurvey: DEFAULT_POST_SURVEY,
    resources: [
      { name: "10-slide pitch template.pptx", type: "Slides" },
      { name: "Investor Q&A cheat sheet.pdf", type: "PDF" },
    ],
  },
];

export interface Resource {
  id: string;
  title: string;
  type: "Template" | "Pitch Deck" | "Business Plan" | "Guide" | "Tool" | "Video" | "Article";
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  description: string;
}

export const RESOURCES: Resource[] = [
  {
    id: "r1",
    title: "Lean Canvas Template",
    type: "Template",
    category: "Business Planning",
    level: "Beginner",
    description: "Editable one-page business model canvas.",
  },
  {
    id: "r2",
    title: "Investor-Ready Pitch Deck",
    type: "Pitch Deck",
    category: "Fundraising",
    level: "Intermediate",
    description: "10-slide deck with annotated examples.",
  },
  {
    id: "r3",
    title: "12-Month Business Plan",
    type: "Business Plan",
    category: "Business Planning",
    level: "Intermediate",
    description: "Full plan with financial projections.",
  },
  {
    id: "r4",
    title: "African Grant Funding Guide 2026",
    type: "Guide",
    category: "Fundraising",
    level: "Beginner",
    description: "Active grants for African founders under 35.",
  },
  {
    id: "r5",
    title: "No-Code MVP Toolkit",
    type: "Tool",
    category: "Product",
    level: "Beginner",
    description: "Stack of free tools to build an MVP in a weekend.",
  },
  {
    id: "r6",
    title: "Storytelling for Founders (45 min)",
    type: "Video",
    category: "Communication",
    level: "Beginner",
    description: "How to tell a story that closes investors and customers.",
  },
  {
    id: "r7",
    title: "Pricing for Profit",
    type: "Article",
    category: "Finance",
    level: "Intermediate",
    description: "Five pricing models and when to use each.",
  },
  {
    id: "r8",
    title: "Hiring Your First Team",
    type: "Guide",
    category: "Leadership",
    level: "Advanced",
    description: "Frameworks for your first 5 hires.",
  },
];

export interface NetworkPost {
  id: string;
  author: string;
  role: string;
  time: string;
  body: string;
  likes: number;
  comments: number;
}

export const NETWORK_POSTS: NetworkPost[] = [
  {
    id: "n1",
    author: "Cynthia W.",
    role: "Founder, SkillSwap",
    time: "2h",
    body: "Looking for a co-founder with backend experience. We've validated with 80 student users in Nairobi.",
    likes: 24,
    comments: 8,
  },
  {
    id: "n2",
    author: "Brian K.",
    role: "Marketing Lead",
    time: "5h",
    body: "Sharing what worked: cut our CAC by 38% by switching from paid ads to community partnerships.",
    likes: 56,
    comments: 14,
  },
  {
    id: "n3",
    author: "Naomi C.",
    role: "Brand Strategist",
    time: "1d",
    body: "Free brand audits this week for any YERH founder. DM me your landing page.",
    likes: 88,
    comments: 22,
  },
];

export const KANBAN_COLUMNS = ["Ideas", "Planning", "Development", "Testing", "Completed"] as const;
export type KanbanColumn = (typeof KANBAN_COLUMNS)[number];

export interface KanbanTask {
  id: string;
  title: string;
  column: KanbanColumn;
  assignee: string;
  due: string;
}

export const KANBAN_TASKS: KanbanTask[] = [
  {
    id: "t1",
    title: "Interview 10 farmers in Kiambu",
    column: "Ideas",
    assignee: "Mary K.",
    due: "Jun 15",
  },
  {
    id: "t2",
    title: "Design landing page wireframe",
    column: "Planning",
    assignee: "You",
    due: "Jun 18",
  },
  {
    id: "t3",
    title: "Build buyer signup flow",
    column: "Development",
    assignee: "Joseph M.",
    due: "Jun 22",
  },
  { id: "t4", title: "User test with 5 buyers", column: "Testing", assignee: "You", due: "Jun 25" },
  {
    id: "t5",
    title: "Validate problem with surveys",
    column: "Completed",
    assignee: "Mary K.",
    due: "Jun 5",
  },
  { id: "t6", title: "Pricing experiment v1", column: "Planning", assignee: "You", due: "Jun 20" },
  {
    id: "t7",
    title: "Onboarding email sequence",
    column: "Development",
    assignee: "Mary K.",
    due: "Jun 23",
  },
];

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

export const CERTIFICATES: Certificate[] = [
  {
    id: "YERH-2026-000142",
    recipientName: "Cynthia Wanjiru",
    type: "Course",
    refId: "c1",
    refTitle: "From Idea to Business",
    refSubtitle: "Entrepreneurship Fundamentals · 6 modules",
    issueDate: "May 28, 2026",
    signatoryName: "Alexander Njuguna",
    signatoryTitle: "Manager, EITT · KCA University",
  },
  {
    id: "YERH-2026-000098",
    recipientName: "Cynthia Wanjiru",
    type: "Bootcamp",
    refId: "e5",
    refTitle: "Pitch Deck Workshop",
    refSubtitle: "Live 2-hour workshop",
    issueDate: "Jun 18, 2026",
    signatoryName: "Alexander Njuguna",
    signatoryTitle: "Manager, EITT · KCA University",
  },
];

export const ENTREPRENEUR_CATEGORIES = [
  "Student Founder",
  "Side-Hustler",
  "Full-Time Founder",
  "Aspiring Innovator",
  "Creative",
  "Tech Builder",
  "Agripreneur",
];

export const AGE_GROUPS = ["16-20", "21-25", "26-30", "31-35"];

// ---- Lesson content (Module 1: E-learning) ----

const VIDEO_TOPICS = [
  {
    video: "Framing the problem",
    doc: "Lesson worksheet.pdf",
    assignment: "Write a 3-sentence problem statement for your own idea.",
  },
  {
    video: "Walkthrough & live example",
    doc: "Annotated example.pdf",
    assignment: "Apply the framework to your venture and submit a screenshot.",
  },
  {
    video: "Founder interview: lessons learned",
    doc: "Interview transcript.pdf",
    assignment: "Note 3 takeaways relevant to your stage.",
  },
  {
    video: "Case study breakdown",
    doc: "Case study.pdf",
    assignment: "Identify what you'd do differently in this case.",
  },
  {
    video: "Practice exercise & review",
    doc: "Practice exercise.xlsx",
    assignment: "Complete the exercise and self-grade against the rubric.",
  },
];

export function getLessonContent(course: Course, index: number): LessonContent {
  const t = VIDEO_TOPICS[index % VIDEO_TOPICS.length];
  return {
    title: `Lesson ${index + 1} · ${t.video}`,
    videoTitle: `${course.title} — ${t.video}`,
    videoDuration: `${8 + (index % 5) * 2} min`,
    document: t.doc,
    assignment: t.assignment,
    resources: [
      { name: t.doc, type: t.doc.endsWith("xlsx") ? "Spreadsheet" : "PDF" },
      { name: `${t.video} — slides.pptx`, type: "Slides" },
    ],
  };
}

// ---- Attendance rosters (Module 3: Bootcamps & Events) ----

export interface Registrant {
  name: string;
  email: string;
  attended: boolean;
}

const NAME_POOL = [
  "Cynthia Wanjiru",
  "Brian Kiplagat",
  "Mary Kamau",
  "Joseph Mwangi",
  "Naomi Chebet",
  "Peter Omondi",
  "Faith Njeri",
  "Samuel Karanja",
  "Grace Wanjiru",
  "Ahmed Yusuf",
  "Linda Achieng",
  "James Mutuku",
  "Sarah Lemayian",
  "Daniel Otieno",
  "Aisha Mwangi",
];

function makeRoster(count: number, attendedRatio: number): Registrant[] {
  return Array.from({ length: count }, (_, i) => {
    const name = NAME_POOL[i % NAME_POOL.length];
    return {
      name: count > NAME_POOL.length ? `${name} ${Math.floor(i / NAME_POOL.length) + 1}` : name,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      attended: i / count < attendedRatio,
    };
  });
}

export const EVENT_REGISTRANTS: Record<string, Registrant[]> = {
  e1: makeRoster(18, 0.7),
  e2: makeRoster(14, 0.5),
  e3: makeRoster(12, 0.9),
  e4: makeRoster(10, 0.4),
  e5: makeRoster(16, 0.85),
};

// ---- Cohort completion data (M&E reporting) ----

export interface CohortRecord {
  learnerName: string;
  courseId: string;
  progress: number;
  quizPassed: boolean;
  preSurveyDone: boolean;
  postSurveyDone: boolean;
  attended: boolean;
  certificateIssued: boolean;
  gender: "Female" | "Male";
}

function buildCohort(): CohortRecord[] {
  const learners = NAME_POOL.slice(0, 12);
  const genders: CohortRecord["gender"][] = ["Female", "Male"];
  const records: CohortRecord[] = [];
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (const course of COURSES.slice(0, 4)) {
    for (const learner of learners) {
      const progress = Math.round(rand() * 100);
      const quizPassed = progress === 100 && rand() > 0.15;
      records.push({
        learnerName: learner,
        courseId: course.id,
        progress,
        quizPassed,
        preSurveyDone: progress > 0,
        postSurveyDone: quizPassed && rand() > 0.2,
        attended: rand() > 0.1,
        certificateIssued: quizPassed,
        gender: genders[Math.floor(rand() * 2)],
      });
    }
  }
  return records;
}

export const COHORT_RECORDS: CohortRecord[] = buildCohort();
