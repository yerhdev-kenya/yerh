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

export const HOW_IT_WORKS_DATA = [
  {
    step: 1,
    title: "Join the Ecosystem",
    description: "Create your profile as an aspiring entrepreneur or scale-up founder. Set your goals and instantly connect with the vibrant KCA University innovation community.",
    icon: "UserPlus"
  },
  {
    step: 2,
    title: "Learn & Build",
    description: "Access premium, Coursera-style foundational courses. Validate your ideas, develop lean business models, and acquire practical technical skills.",
    icon: "BookOpen"
  },
  {
    step: 3,
    title: "Launch & Connect",
    description: "Publish your venture to the ecosystem marketplace. Match with mentors, find skilled co-founders, and showcase your products to potential buyers.",
    icon: "Rocket"
  },
  {
    step: 4,
    title: "Scale with Capital",
    description: "Leverage the Complementors Gateway to apply directly for grants, seed funding, and high-impact incubator programs.",
    icon: "TrendingUp"
  }
];

export const JOURNEY_STAGES = ["Idea", "Prototype", "Validation", "Growth", "Scaling"] as const;
export type JourneyStage = (typeof JOURNEY_STAGES)[number];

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

export function makeSurvey(prompts: string[]): SurveyQuestion[] {
  return prompts.map((prompt, i) => ({
    id: `q${i + 1}`,
    prompt,
    type: prompt.trim().endsWith("?") && prompt.length > 60 ? "paragraph" : "rating",
    required: true,
  }));
}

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

export const COURSES: Course[] = [
  {
    id: "c1",
    title: "From Idea to Business",
    category: "Entrepreneurship Fundamentals",
    description: "Validate an idea, find your first customers, and design a scalable model.",
    modules: 4,
    lessons: 14,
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
    modules: 3,
    lessons: 9,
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
  imageGradient?: string;
  relatedCourseId?: string;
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
    imageGradient: "from-emerald-500 to-teal-700",
    relatedCourseId: "c1",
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
    imageGradient: "from-blue-600 to-indigo-800",
    relatedCourseId: "c2",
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
    imageGradient: "from-amber-500 to-orange-700",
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

export const AGE_GROUPS = ["18-24", "25-30", "31-35", "above_35"];


/* ------------------------------------------------------------------ */
/*  DECOUPLED DATA FOR LANDING PAGE, VENTURES, AND COMPLEMENTORS      */
/* ------------------------------------------------------------------ */

// LANDING PAGE STRINGS
export const LANDING_PAGE_DATA = {
  hero: {
    badge: "Africa's Youth Innovation Ecosystem",
    titleLine1: "Empowering Youth.",
    titleLine2: "Building Enterprises.",
    titleLine3: "Creating the Future.",
    subtitle: "A digital hub connecting young innovators with skills, mentorship, markets and opportunities  backed by KCA University, built for founders.",
    primaryCta: "Join the hub",
    secondaryCta: "How it works"
  },
  stats: [
    { value: "12k+", label: "Young founders" },
    { value: "240+", label: "Active mentors" },
    { value: "38", label: "Partner institutions" }
  ],
  floatingCards: [
    { text: "New cohort opens Jun 24", icon: "Lightbulb", color: "gold" },
    { text: "47 startups funded", icon: "Trophy", color: "emerald" },
    { text: "240+ mentors online", icon: "Network", color: "blue" },
    { text: "4.9? mentor rating", icon: "Star", color: "amber" }
  ],
  partners: ["KCA University", "Ministry of ICT", "KCB Foundation", "UN Habitat", "GIZ"]
};

// VENTURE DIRECTORY DATA (LinkedIn Company Page Model)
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

export const VENTURE_PROFILES: VentureProfile[] = [
  {
    id: "v1",
    name: "AgriLink",
    logoInitial: "A",
    tagline: "Connecting smallholder farmers directly to urban buyers.",
    sector: "Agriculture",
    stage: "Validation",
    location: "Nairobi, Kenya",
    founded: "2025",
    about: "AgriLink is revolutionizing the agricultural supply chain by eliminating middlemen. Our platform empowers smallholder farmers by giving them direct access to urban grocers, increasing their revenue by up to 30% while ensuring fresh produce delivery.",
    team: [
      { name: "Mary K.", role: "Founder & CEO" },
      { name: "Joseph M.", role: "CTO" }
    ],
    featuredProducts: PRODUCTS.filter(p => p.seller === "AgriLink"),
    metrics: [{ label: "Farmers Onboarded", value: "450+" }, { label: "Monthly GMV", value: "KES 1.2M" }]
  },
  {
    id: "v2",
    name: "Mwendo Bikes",
    logoInitial: "M",
    tagline: "Sustainable mobility through bamboo bicycles.",
    sector: "Manufacturing",
    stage: "Growth",
    location: "Kisumu, Kenya",
    founded: "2024",
    about: "Mwendo Bikes manufactures high-quality, lightweight bicycles using locally sourced bamboo. We blend traditional craftsmanship with modern engineering to create sustainable transport solutions that create local jobs and reduce carbon footprint.",
    team: [
      { name: "Faith N.", role: "COO" }
    ],
    featuredProducts: PRODUCTS.filter(p => p.seller === "Mwendo Bikes"),
    metrics: [{ label: "Bikes Sold", value: "120+" }, { label: "CO2 Saved", value: "4.5 Tons" }]
  }
];

// COMPLEMENTORS / OPPORTUNITIES DATA (LinkedIn Jobs-Board Style)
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

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "opp1",
    title: "Youth Enterprise Fund  Cohort 5",
    provider: "KCB Foundation",
    type: "Grant",
    deadline: "Jul 30, 2026",
    amount: "KES 500K  2M",
    location: "Kenya (Nationwide)",
    description: "A non-dilutive grant aimed at early-stage youth-led enterprises demonstrating scalable impact in agriculture, manufacturing, or technology.",
    requirements: ["Founder under 35", "Registered business in Kenya", "MVP launched"],
    status: "Open"
  },
  {
    id: "opp2",
    title: "Climate Innovation Accelerator",
    provider: "GIZ East Africa",
    type: "Incubation",
    deadline: "Aug 15, 2026",
    amount: "6-month programme + KES 1M",
    location: "Nairobi (Hybrid)",
    description: "Intensive 6-month accelerator providing technical assistance, mentorship, and seed capital to climate-tech startups.",
    requirements: ["Focus on sustainability/climate", "Post-revenue", "Dedicated full-time team"],
    status: "Open"
  },
  {
    id: "opp3",
    title: "Africa Young Innovator Award 2026",
    provider: "UN Habitat",
    type: "Competition",
    deadline: "Sep 1, 2026",
    amount: "USD 10,000 prize",
    location: "Online",
    description: "Annual competition recognizing outstanding urban innovations improving city living conditions in Africa.",
    requirements: ["Urban development focus", "Demonstrated impact"],
    status: "Open"
  }
];

export interface ComplementorProfile {
  id: string;
  organization: string;
  type: "Investor" | "Incubator" | "Government" | "Corporate" | "NGO";
  focusSectors: string[];
  website: string;
  supportOffered: string[];
  contactEmail: string;
}

export const COMPLEMENTOR_PROFILES: ComplementorProfile[] = [
  {
    id: "comp1",
    organization: "KCB Foundation",
    type: "NGO",
    focusSectors: ["Agriculture", "Manufacturing", "Technology"],
    website: "https://kcbgroup.com/foundation",
    supportOffered: ["Grants", "Mentorship", "Market Access"],
    contactEmail: "partnerships@kcbfoundation.co.ke"
  }
];

export interface Application {
  id: string;
  opportunityId: string;
  ventureId: string;
  ventureName: string;
  applicantName: string;
  status: "Pending" | "Shortlisted" | "Matched" | "Rejected";
  appliedDate: string;
}

export const APPLICATIONS: Application[] = [
  {
    id: "app1",
    opportunityId: "opp1",
    ventureId: "v1",
    ventureName: "AgriLink",
    applicantName: "Mary K.",
    status: "Pending",
    appliedDate: "2 days ago"
  },
  {
    id: "app2",
    opportunityId: "opp1",
    ventureId: "v2",
    ventureName: "Mwendo Bikes",
    applicantName: "Faith N.",
    status: "Shortlisted",
    appliedDate: "1 week ago"
  }
];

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

// ---- Course Modules (structured module-based learning) ----

export const COURSE_MODULES: Record<string, CourseModule[]> = {
  c1: [
    {
      id: "c1-m1",
      title: "Finding the Real Problem",
      summary: "Learn to separate assumptions from evidence before you build anything.",
      lessons: [
        {
          id: "c1-m1-l1",
          index: 0,
          title: "Why most startups solve the wrong problem",
          type: "reading",
          richText:
            "Most failed ventures didn't fail because of execution — they failed because the founder fell in love with a solution before confirming anyone had the problem. In this reading, we break down the difference between a 'felt' problem (one you assume exists) and a 'validated' problem (one you've confirmed with evidence: time lost, money spent, workarounds people already pay for).\n\nBefore you write a single line of a business plan, you should be able to answer: who specifically has this problem, how are they solving it today, and what does it cost them not to have a better solution? If you can't answer these with real conversations rather than guesses, you're still in assumption territory — and that's fine, as long as you know it.",
          resources: [{ name: "Problem Statement Worksheet.pdf", type: "PDF" }],
        },
        {
          id: "c1-m1-l2",
          index: 1,
          title: "Customer discovery, done right",
          type: "video",
          videoTitle: "From Idea to Business — Customer discovery interviews",
          videoDuration: "12 min",
          resources: [{ name: "Interview Question Bank.pdf", type: "PDF" }],
        },
        {
          id: "c1-m1-l3",
          index: 2,
          title: "Checkpoint: spotting a validated problem",
          type: "quiz",
          quizPrompt: "Which of these is the strongest evidence of a validated problem?",
          quizOptions: [
            "Three friends said the idea 'sounds great'",
            "A potential customer is currently paying for a manual workaround",
            "You personally find the problem frustrating",
            "A competitor exists in an adjacent market",
          ],
          quizAnswerIndex: 1,
          resources: [],
        },
      ],
    },
    {
      id: "c1-m2",
      title: "Talking to Customers",
      summary: "Turn conversations into a repeatable discovery process.",
      lessons: [
        {
          id: "c1-m2-l1",
          index: 3,
          title: "The 5-question interview framework",
          type: "video",
          videoTitle: "From Idea to Business — The 5-question interview",
          videoDuration: "10 min",
          resources: [{ name: "5-Question Framework — slides.pptx", type: "Slides" }],
        },
        {
          id: "c1-m2-l2",
          index: 4,
          title: "Interview notes template",
          type: "pdf",
          document: "Customer Interview Notes Template.pdf",
          resources: [{ name: "Customer Interview Notes Template.pdf", type: "PDF" }],
        },
        {
          id: "c1-m2-l3",
          index: 5,
          title: "Further reading: Mom Test principles",
          type: "link",
          externalUrl: "https://www.momtestbook.com/",
          resources: [],
        },
      ],
    },
    {
      id: "c1-m3",
      title: "Designing Your Business Model",
      summary: "Translate what you've learned into a one-page business model.",
      lessons: [
        {
          id: "c1-m3-l1",
          index: 6,
          title: "Introducing the Lean Canvas",
          type: "reading",
          richText:
            "The Lean Canvas condenses a business plan into nine boxes you can fill in an afternoon: problem, customer segments, unique value proposition, solution, channels, revenue streams, cost structure, key metrics, and unfair advantage. It isn't meant to be perfect on day one — it's meant to be a living document you revise every time you learn something new from a customer conversation.\n\nAs you work through this module, keep your canvas open in a second tab and update it after every lesson. By the end of this module you should have a full first draft.",
          resources: [{ name: "Lean Canvas Template.pdf", type: "PDF" }],
        },
        {
          id: "c1-m3-l2",
          index: 7,
          title: "Walkthrough: filling in your canvas",
          type: "video",
          videoTitle: "From Idea to Business — Lean Canvas walkthrough",
          videoDuration: "14 min",
          resources: [{ name: "Course Slide Deck.pptx", type: "Slides" }],
        },
        {
          id: "c1-m3-l3",
          index: 8,
          title: "Revenue model options",
          type: "pdf",
          document: "Revenue Model Cheatsheet.pdf",
          resources: [{ name: "Revenue Model Cheatsheet.pdf", type: "PDF" }],
        },
        {
          id: "c1-m3-l4",
          index: 9,
          title: "Checkpoint: business model basics",
          type: "quiz",
          quizPrompt: "On a Lean Canvas, 'unfair advantage' refers to:",
          quizOptions: [
            "Something competitors can't easily copy or buy",
            "Your total marketing budget",
            "The number of features your product has",
            "Your personal motivation to succeed",
          ],
          quizAnswerIndex: 0,
          resources: [],
        },
      ],
    },
    {
      id: "c1-m4",
      title: "Pricing & Getting to Market",
      summary: "Set a price you can defend and plan your first 90 days of sales.",
      lessons: [
        {
          id: "c1-m4-l1",
          index: 10,
          title: "Pricing strategies for early-stage ventures",
          type: "video",
          videoTitle: "From Idea to Business — Pricing strategies",
          videoDuration: "11 min",
          resources: [{ name: "Pricing Worksheet.xlsx", type: "Spreadsheet" }],
        },
        {
          id: "c1-m4-l2",
          index: 11,
          title: "Positioning: why customers choose you",
          type: "reading",
          richText:
            "Positioning isn't a tagline — it's the answer to 'why you, and why now?' in the customer's own words. A strong position names the alternative (including 'doing nothing'), names the specific customer it's for, and names the one thing you're better at than every alternative combined. Weak positioning tries to be good at everything for everyone; strong positioning is happy to be irrelevant to people who aren't your customer.",
          resources: [],
        },
        {
          id: "c1-m4-l3",
          index: 12,
          title: "Case study: a Nairobi-based pricing pivot",
          type: "link",
          externalUrl: "https://hbr.org/topic/pricing",
          resources: [],
        },
        {
          id: "c1-m4-l4",
          index: 13,
          title: "Assignment: your 90-day go-to-market plan",
          type: "assignment",
          assignment:
            "Draft a one-page, 90-day plan covering your first 10 customers: where you'll find them, what you'll say, and what 'success' looks like at day 30, 60 and 90.",
          resources: [{ name: "90-Day Plan Template.pdf", type: "PDF" }],
        },
      ],
    },
  ],
  c2: [
    {
      id: "c2-m1",
      title: "The One-Page Canvas",
      summary: "Get your entire business logic onto a single page.",
      lessons: [
        {
          id: "c2-m1-l1",
          index: 0,
          title: "Why investors prefer one page over 40",
          type: "reading",
          richText:
            "A 40-page business plan signals effort, not clarity. Investors and partners want to see that you understand your business well enough to explain it in one page — because if you can't, you probably haven't stress-tested it enough yet. This module rebuilds the traditional business plan as a single, living canvas you can update in minutes, not weeks.",
          resources: [{ name: "Lean Canvas Template.pdf", type: "PDF" }],
        },
        {
          id: "c2-m1-l2",
          index: 1,
          title: "Filling in your canvas, box by box",
          type: "video",
          videoTitle: "Lean Business Planning — Canvas walkthrough",
          videoDuration: "13 min",
          resources: [{ name: "Course Slide Deck.pptx", type: "Slides" }],
        },
        {
          id: "c2-m1-l3",
          index: 2,
          title: "Checkpoint: canvas fundamentals",
          type: "quiz",
          quizPrompt: "Which canvas box should typically be filled in last?",
          quizOptions: ["Problem", "Key metrics", "Unfair advantage", "Cost structure"],
          quizAnswerIndex: 2,
          resources: [],
        },
      ],
    },
    {
      id: "c2-m2",
      title: "Financial Basics for Planners",
      summary: "Build numbers you can actually defend in a meeting.",
      lessons: [
        {
          id: "c2-m2-l1",
          index: 3,
          title: "Cashflow basics for first-time founders",
          type: "video",
          videoTitle: "Lean Business Planning — Cashflow basics",
          videoDuration: "12 min",
          resources: [{ name: "Pricing Worksheet.xlsx", type: "Spreadsheet" }],
        },
        {
          id: "c2-m2-l2",
          index: 4,
          title: "Break-even calculator template",
          type: "pdf",
          document: "Break-even Calculator.pdf",
          resources: [{ name: "Break-even Calculator.pdf", type: "PDF" }],
        },
        {
          id: "c2-m2-l3",
          index: 5,
          title: "Further reading: unit economics",
          type: "link",
          externalUrl: "https://a16z.com/tag/unit-economics/",
          resources: [],
        },
      ],
    },
    {
      id: "c2-m3",
      title: "Pitching Your Plan",
      summary: "Turn your canvas into a plan people fund.",
      lessons: [
        {
          id: "c2-m3-l1",
          index: 6,
          title: "Structuring a 10-minute plan walkthrough",
          type: "video",
          videoTitle: "Lean Business Planning — Pitching the plan",
          videoDuration: "10 min",
          resources: [],
        },
        {
          id: "c2-m3-l2",
          index: 7,
          title: "Anticipating investor questions",
          type: "reading",
          richText:
            "Every reviewer asks some version of the same five questions: why this problem, why you, why now, how big could this get, and how will you make money. Draft one clear paragraph answering each before you ever present — it forces the clarity a slide deck can hide.",
          resources: [],
        },
        {
          id: "c2-m3-l3",
          index: 8,
          title: "Assignment: record your plan walkthrough",
          type: "assignment",
          assignment:
            "Record a 5-minute video walking through your one-page plan and submit it for mentor review.",
          resources: [{ name: "Course Slide Deck.pptx", type: "Slides" }],
        },
      ],
    },
  ],
};

export function buildModulesFromTitles(
  course: Course,
  titles: { title: string; summary: string }[],
): CourseModule[] {
  if (titles.length === 0) return getCourseModules(course);
  const perModule = Math.max(1, Math.ceil(course.lessons / titles.length));
  const modules: CourseModule[] = [];
  let cursor = 0;
  for (let m = 0; m < titles.length; m++) {
    const start = cursor;
    const end =
      m === titles.length - 1 ? course.lessons : Math.min(course.lessons, start + perModule);
    if (start >= end && start >= course.lessons) break;
    const lessons: ModuleLesson[] = [];
    for (let i = start; i < Math.max(end, start + 1) && i < course.lessons; i++) {
      const lc = getLessonContent(course, i);
      lessons.push({
        id: `${course.id}-m${m}-l${i}`,
        index: i,
        title: lc.title,
        type: i % 4 === 3 ? "reading" : "video",
        videoTitle: lc.videoTitle,
        videoDuration: lc.videoDuration,
        richText: lc.assignment,
        document: lc.document,
        resources: lc.resources,
      });
    }
    modules.push({
      id: `${course.id}-m${m}`,
      title: titles[m].title || `Module ${m + 1}`,
      summary: titles[m].summary,
      lessons,
    });
    cursor = end;
  }
  return modules;
}

export function getTotalLessons(course: Course): number {
  const modules = course.courseModules ?? COURSE_MODULES[course.id];
  if (modules) return modules.reduce((sum, m) => sum + m.lessons.length, 0);
  return course.lessons;
}

export function getCourseModules(course: Course): CourseModule[] {
  const authored = course.courseModules ?? COURSE_MODULES[course.id];
  if (authored) return authored;

  // Synthesize modules from the generic lesson generator for courses without
  // hand-authored content, grouping the flat lesson list into even module chunks.
  const perModule = Math.max(1, Math.ceil(course.lessons / Math.max(1, course.modules)));
  const modules: CourseModule[] = [];
  for (let m = 0; m < course.modules; m++) {
    const start = m * perModule;
    const end = Math.min(course.lessons, start + perModule);
    if (start >= end) break;
    const lessons: ModuleLesson[] = [];
    for (let i = start; i < end; i++) {
      const lc = getLessonContent(course, i);
      lessons.push({
        id: `${course.id}-m${m}-l${i}`,
        index: i,
        title: lc.title,
        type: "video",
        videoTitle: lc.videoTitle,
        videoDuration: lc.videoDuration,
        document: lc.document,
        assignment: lc.assignment,
        resources: lc.resources,
      });
    }
    modules.push({
      id: `${course.id}-m${m}`,
      title: `Module ${m + 1}`,
      summary: `Lessons ${start + 1}–${end} of ${course.title}.`,
      lessons,
    });
  }
  return modules;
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
  preConfidence: number | null;
  postConfidence: number | null;
  satisfaction: number | null;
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
      const preSurveyDone = progress > 0;
      const postSurveyDone = quizPassed && rand() > 0.2;
      records.push({
        learnerName: learner,
        courseId: course.id,
        progress,
        quizPassed,
        preSurveyDone,
        postSurveyDone,
        preConfidence: preSurveyDone ? Math.round(1 + rand() * 2.5) : null,
        postConfidence: postSurveyDone ? Math.round(3 + rand() * 2) : null,
        satisfaction: postSurveyDone ? Math.round(3 + rand() * 2) : null,
        attended: rand() > 0.1,
        certificateIssued: quizPassed,
        gender: genders[Math.floor(rand() * 2)],
      });
    }
  }
  return records;
}

export const COHORT_RECORDS: CohortRecord[] = buildCohort();

export const FEEDBACK_THEMES: Record<string, { theme: string; mentions: number }[]> = {
  c1: [
    { theme: "Mentor support", mentions: 9 },
    { theme: "Pricing worksheet", mentions: 7 },
    { theme: "Wanted more live Q&A", mentions: 5 },
    { theme: "Pacing felt right", mentions: 4 },
  ],
  c2: [
    { theme: "Canvas template", mentions: 8 },
    { theme: "Cashflow basics", mentions: 6 },
    { theme: "Wanted more examples", mentions: 5 },
  ],
  c3: [
    { theme: "Financial modeling", mentions: 10 },
    { theme: "Mentor feedback", mentions: 6 },
    { theme: "Too fast in places", mentions: 4 },
  ],
  c4: [
    { theme: "Practical templates", mentions: 8 },
    { theme: "Facilitator engagement", mentions: 7 },
    { theme: "Wanted more case studies", mentions: 5 },
  ],
};

