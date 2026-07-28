export interface CurriculumPhase {
  title: string;
  description?: string;
  modules: {
    id: number;
    title: string;
    description: string;
  }[];
}

export interface CurriculumSection {
  title: string;
  description: string;
  isPremium: boolean;
  phases: CurriculumPhase[];
}

export const CURRICULUM: CurriculumSection[] = [
  {
    title: "Free Curriculum: The Entrepreneurship Foundation (20 Modules)",
    description: "These modules focus on mindset, ideation, and general business principles that can scale infinitely via pre-recorded videos and templates.",
    isPremium: false,
    phases: [
      {
        title: "Phase 1: Ideation & Problem Validation",
        modules: [
          { id: 1, title: "Introduction to the Kenyan Startup Ecosystem", description: "Navigating local innovation hubs, university incubators, and the basic funding landscape." },
          { id: 2, title: "Design Thinking for Youth Founders", description: "How to identify systemic community problems and brainstorm scalable digital or physical solutions." },
          { id: 3, title: "The Lean Startup Methodology", description: "Understanding Minimum Viable Products (MVPs) and avoiding building things nobody wants." },
          { id: 4, title: "Market Research on a Budget", description: "Using free tools, local social media trends, and ground-level surveys to validate your target customer." },
          { id: 5, title: "The Business Model Canvas (BMC)", description: "A step-by-step masterclass on mapping out your business logic on a single page." },
        ]
      },
      {
        title: "Phase 2: Fundamental Business Operations",
        modules: [
          { id: 6, title: "Basic Business Bookkeeping", description: "How to track cash flow, manage operational expenses, and separate personal finances from business funds." },
          { id: 7, title: "Introduction to Value Propositions", description: "Crafting a clear, compelling message that explains exactly why a customer should buy from you." },
          { id: 8, title: "Digital Literacy for Small Businesses", description: "Leveraging standard tools like Google Workspace, Notion, and basic project management software to stay organized." },
          { id: 9, title: "Introduction to B2C vs. B2B Models", description: "Understanding the fundamental structural differences between selling directly to consumers vs. selling to businesses." },
          { id: 10, title: "Customer Service Excellence", description: "Strategies for building customer loyalty, handling complaints, and driving word-of-mouth growth in the local market." },
        ]
      },
      {
        title: "Phase 3: Marketing & Sales Foundations",
        modules: [
          { id: 11, title: "Organic Social Media Marketing", description: "Maximizing visibility on TikTok, Instagram, and X (Twitter) without a paid advertising budget." },
          { id: 12, title: "Content Creation & Storytelling", description: "Crafting compelling brand narratives that resonate with Kenyan youth and consumers." },
          { id: 13, title: "Basic Pitching & Public Speaking", description: "Overcoming stage fright and structuring a clear 3-minute elevator pitch for your business idea." },
          { id: 14, title: "Bootstrapping 101", description: "Practical strategies for launching and sustaining a business using zero outside capital." },
          { id: 15, title: "Introduction to E-commerce", description: "Setting up basic digital storefronts using free or low-cost open-source tools." },
        ]
      },
      {
        title: "Phase 4: Leadership & Longevity",
        modules: [
          { id: 16, title: "Founder Mental Health & Resilience", description: "Navigating the psychological highs and lows of entrepreneurship and preventing burnout." },
          { id: 17, title: "Time Management for Student Entrepreneurs", description: "Balancing academic schedules, assignments, and exams while running an active startup." },
          { id: 18, title: "Building an Advisory Board", description: "How to find and approach experienced professors or industry veterans to guide your early steps." },
          { id: 19, title: "Ethical Business Practices", description: "Understanding corporate social responsibility, fair trade, and building an ethical brand." },
          { id: 20, title: "Post-Graduation Transition Planning", description: "Strategies for keeping your startup alive and thriving after leaving the university ecosystem." },
        ]
      }
    ]
  },
  {
    title: "Paid Curriculum: Advanced Scaling & Execution (20 Modules)",
    description: "These are high-value, highly specific modules. Startups pay for these because they include hands-on templates, legal walkthroughs, expert code reviews, or direct pipelines to talent and funding.",
    isPremium: true,
    phases: [
      {
        title: "Phase 5: Technical Execution & Product Architecture",
        modules: [
          { id: 21, title: "Architecting Scalable Web Applications", description: "Masterclass on building secure backends with Laravel and highly reactive user interfaces using Vue.js or React." },
          { id: 22, title: "Database Design & Optimization for Startups", description: "Relational data modeling, indexing, and structuring complex application architectures to scale efficiently." },
          { id: 23, title: "DevOps & Containerization for Early-Stage Tech", description: "Deploying, managing, and automating applications using Docker, cloud services, and CI/CD pipelines." },
          { id: 24, title: "Integrating Local Payment Gateways", description: "Technical implementation of M-Pesa STK Push, Daraja API, and third-party payment aggregators into web apps." },
          { id: 25, title: "Data Privacy & Data Protection Act Compliance", description: "Structuring your platform's backend and policies to align strictly with Kenya's data protection laws." },
        ]
      },
      {
        title: "Phase 6: Legal, Compliance & IP Protection",
        modules: [
          { id: 26, title: "Business Registration & Corporate Structuring", description: "Step-by-step walkthrough of BRS systems (e.g., eCitizen) for registering LLPs, private limited companies, and partnerships." },
          { id: 27, title: "Intellectual Property & Patenting in Kenya", description: "How to navigate KIPI (Kenya Industrial Property Institute) to protect software code, designs, and trademarks." },
          { id: 28, title: "Founders' Agreements & Equity Split", description: "Drafting legal contracts regarding vesting schedules, share allocations, and resolving co-founder disputes." },
          { id: 29, title: "Employment Law & Intern Management", description: "Understanding local labor laws, drafting compliant independent contractor agreements, and managing your YERH student talent pipeline legally." },
          { id: 30, title: "Tax Compliance for Startups", description: "Demystifying KRA iTax, corporate tax, VAT, and withholding tax obligations for growing enterprises." },
        ]
      },
      {
        title: "Phase 7: Advanced Growth & Fundraising",
        modules: [
          { id: 31, title: "Performance Marketing & Paid Ads Architecture", description: "Setting up highly conversion-optimized ad campaigns on Meta, Google, and LinkedIn with strict ROI tracking." },
          { id: 32, title: "Financial Modeling & Valuation", description: "Building complex, investor-ready financial models, forecasting revenue, and determining startup valuation." },
          { id: 33, title: "The Venture Capital (VC) & Grant Pipeline", description: "How to target and apply for local and international grants, angel investments, and seed funding." },
          { id: 34, title: "Mastering the Pitch Deck", description: "A slide-by-slide teardown and design workshop to prepare for major events like KCA Innovation Week." },
          { id: 35, title: "B2B Enterprise Sales & Contract Negotiation", description: "Corporate procurement processes, drafting Service Level Agreements (SLAs), and closing high-value corporate deals." },
        ]
      },
      {
        title: "Phase 8: Strategic Operations & Industry Niches",
        modules: [
          { id: 36, title: "FinTech Regulation & Compliance", description: "Navigating Central Bank of Kenya (CBK) guidelines, sandboxes, and compliance licenses for financial products." },
          { id: 37, title: "AgriTech Supply Chain & Logistics", description: "Building systems to manage agricultural distribution, cold chains, and direct-to-farm software models." },
          { id: 38, title: "E-Commerce Logistics & Fulfillment Operations", description: "Managing inventory, last-mile delivery partnerships, and warehouse systems in urban and rural setups." },
          { id: 39, title: "ERP & Odoo Implementation for Growth", description: "Configuring open-source Enterprise Resource Planning systems to manage inventory, payroll, and CRM for scaling businesses." },
          { id: 40, title: "AI Integration for Product Enhancements", description: "Implementing local, secure offline transcription models, LLM APIs, and intelligent automation into standard workflows to stay cutting-edge." },
        ]
      }
    ]
  }
];
