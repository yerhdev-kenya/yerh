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
}

export const COURSES: Course[] = [
  { id: "c1", title: "From Idea to Business", category: "Entrepreneurship Fundamentals", description: "Validate an idea, find your first customers, and design a scalable model.", modules: 6, lessons: 28, duration: "4 weeks", level: "Beginner", enrolled: 1240, progress: 62, instructor: "Aisha Mwangi" },
  { id: "c2", title: "Lean Business Planning", category: "Business Planning", description: "Build a one-page lean canvas that investors actually read.", modules: 5, lessons: 22, duration: "3 weeks", level: "Beginner", enrolled: 980, progress: 30, instructor: "Daniel Otieno" },
  { id: "c3", title: "Financial Literacy for Founders", category: "Financial Literacy", description: "Read a P&L, manage cash flow, and price for profit.", modules: 7, lessons: 31, duration: "5 weeks", level: "Intermediate", enrolled: 612, instructor: "Grace Wanjiru" },
  { id: "c4", title: "Digital Marketing Playbook", category: "Digital Marketing", description: "Acquire your first 1,000 customers through organic and paid channels.", modules: 6, lessons: 26, duration: "4 weeks", level: "Intermediate", enrolled: 1532, progress: 12, instructor: "Brian Kiplagat" },
  { id: "c5", title: "Build Your First Product", category: "Innovation & Product Development", description: "Prototyping, testing and shipping with no engineering background.", modules: 8, lessons: 34, duration: "6 weeks", level: "Intermediate", enrolled: 421, instructor: "Linda Achieng" },
  { id: "c6", title: "Founder Leadership", category: "Leadership", description: "Lead a small team, hire well, and protect your time.", modules: 4, lessons: 18, duration: "3 weeks", level: "Advanced", enrolled: 188, instructor: "Samuel Karanja" },
  { id: "c7", title: "Practical Technology Skills", category: "Technology Skills", description: "No-code tools, automations and the basics of building software.", modules: 6, lessons: 24, duration: "4 weeks", level: "Beginner", enrolled: 870, instructor: "Faith Njeri" },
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
}

export const PROJECTS: Project[] = [
  { id: "p1", name: "AgriLink", description: "Connecting smallholder farmers directly to urban buyers.", problem: "Farmers lose 30% of produce to middlemen.", targetUsers: "Smallholder farmers, urban grocers.", businessModel: "5% transaction fee on completed orders.", stage: "Validation", progress: 64, team: ["You", "Mary K.", "Joseph M."], updatedAt: "2 days ago" },
  { id: "p2", name: "SkillSwap", description: "A marketplace where students trade skills instead of money.", problem: "Students need experience but can't afford services.", targetUsers: "University students 18-25.", businessModel: "Freemium + premium verification.", stage: "Prototype", progress: 32, team: ["You", "Cynthia W."], updatedAt: "5 days ago" },
  { id: "p3", name: "CleanRide", description: "Affordable electric boda-boda leasing.", problem: "Fuel costs eat 60% of rider income.", targetUsers: "Boda riders in Nairobi.", businessModel: "Daily lease with ownership path.", stage: "Idea", progress: 14, team: ["You"], updatedAt: "Today" },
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
  { id: "m1", name: "Dr. Wanjiku Kamau", title: "Founder, GreenTech Africa", industry: "Sustainability", skills: ["Fundraising", "Product", "Climate Tech"], experience: "12 yrs", availability: "Open", rating: 4.9, sessions: 84 },
  { id: "m2", name: "Peter Omondi", title: "CFO, Maridadi Group", industry: "Finance", skills: ["Financial Modeling", "Pricing", "Unit Economics"], experience: "15 yrs", availability: "Limited", rating: 4.8, sessions: 142 },
  { id: "m3", name: "Sarah Lemayian", title: "Growth Lead, Pesa Labs", industry: "FinTech", skills: ["Growth", "Paid Ads", "Retention"], experience: "9 yrs", availability: "Open", rating: 4.7, sessions: 56 },
  { id: "m4", name: "James Mutuku", title: "Engineering Director", industry: "Software", skills: ["Hiring", "Tech Strategy", "Cloud"], experience: "14 yrs", availability: "Booked", rating: 4.9, sessions: 73 },
  { id: "m5", name: "Naomi Chebet", title: "Brand Strategist", industry: "Creative", skills: ["Branding", "Storytelling", "PR"], experience: "8 yrs", availability: "Open", rating: 4.6, sessions: 38 },
  { id: "m6", name: "Ahmed Yusuf", title: "Agri-Business Advisor", industry: "Agriculture", skills: ["Supply Chain", "Exports", "Logistics"], experience: "11 yrs", availability: "Limited", rating: 4.7, sessions: 49 },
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
  { id: "pr1", name: "Solar Drip Kit (1/4 Acre)", category: "Agriculture", price: 18500, seller: "AgriLink", description: "Off-grid solar drip irrigation kit for smallholder farms.", status: "Live", rating: 4.8, imageGradient: "from-emerald-500 to-teal-700" },
  { id: "pr2", name: "Handwoven Sisal Tote", category: "Creative Industry", price: 2200, seller: "Kazi Crafts", description: "Eco-friendly sisal bag handcrafted by women's cooperatives.", status: "Live", rating: 4.9, imageGradient: "from-amber-500 to-orange-700" },
  { id: "pr3", name: "POS Lite — Cloud Till", category: "Technology", price: 4500, seller: "Pesa Labs", description: "Cloud point-of-sale for kiosks and small shops, works offline.", status: "Live", rating: 4.7, imageGradient: "from-blue-600 to-indigo-800" },
  { id: "pr4", name: "Cold-Pressed Avocado Oil 500ml", category: "Manufacturing", price: 850, seller: "Mavuno Pure", description: "Premium cold-pressed avocado oil, single-origin.", status: "Live", rating: 4.6, imageGradient: "from-lime-500 to-green-700" },
  { id: "pr5", name: "Brand Identity Sprint", category: "Services", price: 25000, seller: "Studio Karibu", description: "5-day branding sprint: logo, palette, guidelines.", status: "Pending", rating: 5.0, imageGradient: "from-fuchsia-500 to-rose-700" },
  { id: "pr6", name: "Bamboo Bicycle Frame", category: "Manufacturing", price: 32000, seller: "Mwendo Bikes", description: "Handcrafted bamboo frame, lighter than steel.", status: "Live", rating: 4.8, imageGradient: "from-stone-500 to-stone-800" },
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
}

export const EVENTS: EventItem[] = [
  { id: "e1", name: "YERH Founders Bootcamp — Cohort 7", type: "Bootcamp", date: "Jun 24 – Jul 19, 2026", location: "Nairobi + Online", description: "Four-week intensive: idea to MVP with weekly mentor reviews.", spots: 60, registered: 47 },
  { id: "e2", name: "Innovation Summit 2026", type: "Summit", date: "Aug 14, 2026", location: "KICC, Nairobi", description: "Africa's youth innovation summit, 1,200+ attendees.", spots: 1200, registered: 740 },
  { id: "e3", name: "Demo Day — Spring Cohort", type: "Demo Day", date: "Jul 5, 2026", location: "Online", description: "12 startups pitch to a panel of investors and partners.", spots: 500, registered: 312 },
  { id: "e4", name: "Youth Innovations Exhibition", type: "Exhibition", date: "Sep 2-4, 2026", location: "Sarit Centre", description: "Public exhibition of products built by YERH alumni.", spots: 300, registered: 102 },
  { id: "e5", name: "Pitch Deck Workshop", type: "Workshop", date: "Jun 18, 2026", location: "Online", description: "Live 2-hour workshop on writing a 10-slide deck.", spots: 200, registered: 156 },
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
  { id: "r1", title: "Lean Canvas Template", type: "Template", category: "Business Planning", level: "Beginner", description: "Editable one-page business model canvas." },
  { id: "r2", title: "Investor-Ready Pitch Deck", type: "Pitch Deck", category: "Fundraising", level: "Intermediate", description: "10-slide deck with annotated examples." },
  { id: "r3", title: "12-Month Business Plan", type: "Business Plan", category: "Business Planning", level: "Intermediate", description: "Full plan with financial projections." },
  { id: "r4", title: "African Grant Funding Guide 2026", type: "Guide", category: "Fundraising", level: "Beginner", description: "Active grants for African founders under 35." },
  { id: "r5", title: "No-Code MVP Toolkit", type: "Tool", category: "Product", level: "Beginner", description: "Stack of free tools to build an MVP in a weekend." },
  { id: "r6", title: "Storytelling for Founders (45 min)", type: "Video", category: "Communication", level: "Beginner", description: "How to tell a story that closes investors and customers." },
  { id: "r7", title: "Pricing for Profit", type: "Article", category: "Finance", level: "Intermediate", description: "Five pricing models and when to use each." },
  { id: "r8", title: "Hiring Your First Team", type: "Guide", category: "Leadership", level: "Advanced", description: "Frameworks for your first 5 hires." },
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
  { id: "n1", author: "Cynthia W.", role: "Founder, SkillSwap", time: "2h", body: "Looking for a co-founder with backend experience. We've validated with 80 student users in Nairobi.", likes: 24, comments: 8 },
  { id: "n2", author: "Brian K.", role: "Marketing Lead", time: "5h", body: "Sharing what worked: cut our CAC by 38% by switching from paid ads to community partnerships.", likes: 56, comments: 14 },
  { id: "n3", author: "Naomi C.", role: "Brand Strategist", time: "1d", body: "Free brand audits this week for any YERH founder. DM me your landing page.", likes: 88, comments: 22 },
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
  { id: "t1", title: "Interview 10 farmers in Kiambu", column: "Ideas", assignee: "Mary K.", due: "Jun 15" },
  { id: "t2", title: "Design landing page wireframe", column: "Planning", assignee: "You", due: "Jun 18" },
  { id: "t3", title: "Build buyer signup flow", column: "Development", assignee: "Joseph M.", due: "Jun 22" },
  { id: "t4", title: "User test with 5 buyers", column: "Testing", assignee: "You", due: "Jun 25" },
  { id: "t5", title: "Validate problem with surveys", column: "Completed", assignee: "Mary K.", due: "Jun 5" },
  { id: "t6", title: "Pricing experiment v1", column: "Planning", assignee: "You", due: "Jun 20" },
  { id: "t7", title: "Onboarding email sequence", column: "Development", assignee: "Mary K.", due: "Jun 23" },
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
