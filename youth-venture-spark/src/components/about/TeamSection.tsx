import { PremiumCard } from "@/components/shared/PremiumCard";
import { AppImage } from "@/components/shared";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSiteSetting } from "@/hooks/useCms";
import {
  Code,
  Building2,
  Users,
  Briefcase,
  Rocket,
  GraduationCap,
  Linkedin,
  type LucideIcon,
} from "lucide-react";

export interface AboutTeamMember {
  name: string;
  /** Job title, e.g. "YERH Project Manager". */
  role: string;
  /** Short positioning line shown in the pill under the role. */
  positioning?: string;
  bio: string;
  photo_url?: string;
  linkedin?: string;
}

export interface AboutTeamTier {
  label: string;
  subtitle?: string;
  description?: string;
  /** One of TEAM_ICON_NAMES — falls back to `users` when unknown. */
  icon?: string;
  members: AboutTeamMember[];
}

export interface AboutTeamContent {
  heading: string;
  intro: string;
  tiers: AboutTeamTier[];
}

const TEAM_ICONS: Record<string, LucideIcon> = {
  users: Users,
  building: Building2,
  code: Code,
  briefcase: Briefcase,
  rocket: Rocket,
  graduation: GraduationCap,
};

/** Icon keys an admin may type into the CMS editor. */
export const TEAM_ICON_NAMES = Object.keys(TEAM_ICONS);

/** Ships-with copy — used whenever the `about_team` site setting is absent. */
// eslint-disable-next-line react-refresh/only-export-components -- ships-with default content, co-located with the component it defaults
export const DEFAULT_ABOUT_TEAM: AboutTeamContent = {
  heading: "The Architecture of YERH",
  intro:
    "A hierarchical ecosystem of visionary leaders, operational catalysts, and technical builders driving the future of youth entrepreneurship in Africa.",
  tiers: [
    {
      label: "The Strategic Leadership",
      subtitle: "(The Visionaries)",
      description:
        "Establishing credibility and trust for external partners, investors, and the British Council by highlighting KCA University's institutional backing.",
      icon: "building",
      members: [
        {
          name: "Dr. Abraham Rotich",
          role: "Director, Innovation, Incubation & Linkages",
          positioning: "Strategic Director & Ecosystem Visionary",
          bio: "Dr. Rotich spearheads the overarching vision for youth empowerment at KCA University. He bridges the critical gap between academic innovation and external industry linkages, ensuring the YERH platform aligns with national economic goals and global partnership standards.",
          photo_url:
            "https://ui-avatars.com/api/?name=Abraham+Rotich&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
      ],
    },
    {
      label: "Hub Operations & Management",
      subtitle: "(The Catalysts)",
      description:
        "The core team making sure the day-to-day operations, grant compliance, and hub logistics run seamlessly.",
      icon: "users",
      members: [
        {
          name: "Alexander Njuguna Kamau",
          role: "YERH Project Manager & Hub Supervisor",
          positioning: "Lead Project Manager & Student Engagement Director",
          bio: "Alexander is the operational engine driving YERH. He oversees the strategic milestones, ensures grant compliance, and directly supervises the integration of the Student Engagement Program within the university’s incubation center.",
          photo_url:
            "https://ui-avatars.com/api/?name=Alexander+Kamau&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
        {
          name: "Patience Githinji",
          role: "Hub Administrator / Student Worker",
          positioning: "Ecosystem Coordinator & Operations Lead",
          bio: "Patience keeps the administrative gears of the incubation center turning. From managing hub activity records to coordinating with the student development teams, she ensures the physical and digital operations of the ecosystem remain seamlessly aligned.",
          photo_url:
            "https://ui-avatars.com/api/?name=Patience+Githinji&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
        {
          name: "Anthony Ochieng",
          role: "Community Manager",
          positioning: "Community & Partnerships Strategist",
          bio: "Anthony plays a vital role in connecting the dots within the YERH network, ensuring that the needs of the youth entrepreneurs are effectively communicated and integrated into the broader platform initiatives.",
          photo_url:
            "https://ui-avatars.com/api/?name=Anthony+Ochieng&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
      ],
    },
    {
      label: "The Core Engineering Team",
      subtitle: "(The Builders)",
      description:
        "The technical talent building the platform, ensuring investors and users experience a robust, capable, modern infrastructure.",
      icon: "code",
      members: [
        {
          name: "Sam Moturi",
          role: "Code Reviewer & Dev Team Lead",
          positioning: "Lead Systems Architect & QA Head",
          bio: "Sam is the gatekeeper of the YERH codebase. He orchestrates the technical sprint cycles, oversees branch merges, and conducts rigorous code reviews to ensure the platform’s architecture remains secure, scalable, and enterprise-ready.",
          photo_url:
            "https://ui-avatars.com/api/?name=Sam+Moturi&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
        {
          name: "Feiswal Dindi Onyango",
          role: "Developer & Incubation Club Chairperson",
          positioning: "Front-End Lead Engineer & Product Lead Manager",
          bio: "Feiswal bridges the gap between technical execution and student needs. Utilizing modern web frameworks like Vue, React, and Laravel, he drives the core UI experience, marketplace storefronts, and front-page architecture.",
          photo_url:
            "https://ui-avatars.com/api/?name=Feiswal+Dindi&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
        {
          name: "Stephen Macharia",
          role: "Developer",
          positioning: "E-Learning & Interactive Systems Engineer",
          bio: "Stephen is the technical force behind YERH’s educational core. He architects the virtual incubation modules, course layouts, and the automated verification systems that deliver real value to learning entrepreneurs.",
          photo_url:
            "https://ui-avatars.com/api/?name=Stephen+Macharia&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
        {
          name: "Andrew",
          role: "Developer",
          positioning: "Security & Infrastructure Engineer",
          bio: "Andrew manages the underlying repository infrastructure and complex authentication pathways, ensuring user data and role-based access controls remain locked down and efficient.",
          photo_url:
            "https://ui-avatars.com/api/?name=Andrew&background=02112C&color=D4AF37&size=200&font-size=0.33",
          linkedin: "#",
        },
      ],
    },
  ],
};

export function TeamSection() {
  const content = useSiteSetting<AboutTeamContent>("about_team").data ?? DEFAULT_ABOUT_TEAM;
  const tiers = content.tiers ?? [];

  return (
    <section className="bg-surface relative overflow-hidden py-32">
      <div className="absolute top-0 right-0 size-[800px] bg-gold/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 size-[600px] bg-navy/5 rounded-full blur-[100px] -z-10" />

      <div className="mx-auto max-w-7xl px-4 lg:px-8 relative">
        <ScrollReveal>
          <div className="text-center mb-24 relative z-20">
            <h2 className="font-display text-4xl font-bold text-navy md:text-5xl mb-6 tracking-tight">
              {content.heading}
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground text-lg leading-relaxed">
              {content.intro}
            </p>
          </div>
        </ScrollReveal>

        {/* Tree Structure Container */}
        <div className="relative">
          {/* Central Animated Trunk Line (Always Visible) */}
          <div className="absolute left-1/2 top-0 bottom-0 w-[3px] bg-gold shadow-[0_0_15px_rgba(212,175,55,0.6)] -translate-x-1/2 rounded-full z-0" />

          <div className="space-y-64">
            {tiers.map((tier, tierIdx) => {
              const TierIcon = TEAM_ICONS[tier.icon ?? "users"] ?? Users;
              const members = tier.members ?? [];
              return (
                <div key={tierIdx} className="relative z-10">
                  {/* Node Connection Point (The glowing dot on the trunk) */}
                  <div className="absolute left-1/2 -top-12 size-6 rounded-full bg-surface border-4 border-gold shadow-[0_0_30px_rgba(212,175,55,0.5)] -translate-x-1/2 z-20 flex items-center justify-center transition-transform duration-700 hover:scale-125">
                    <div className="size-2 bg-navy rounded-full animate-pulse" />
                  </div>

                  <ScrollReveal distance="60px" duration={1000}>
                    <div className="flex flex-col items-start sm:items-center text-center mb-16 relative">
                      {/* Header connecting line */}
                      <div className="absolute top-1/2 left-1/2 w-16 md:w-32 h-[3px] bg-gold shadow-[0_0_15px_rgba(212,175,55,0.6)] -translate-x-1/2 -translate-y-1/2 -z-10" />

                      <div className="bg-white px-8 py-4 rounded-2xl shadow-elevated border border-gold/50 inline-flex flex-col items-center">
                        <div className="size-14 rounded-2xl bg-gradient-to-br from-navy to-[#004466] flex items-center justify-center text-white mb-4 shadow-lg transform -translate-y-8 absolute">
                          <TierIcon className="size-7" />
                        </div>
                        <h3 className="font-display text-2xl font-bold text-navy mt-6">
                          {tier.label}
                        </h3>
                        {tier.subtitle && (
                          <span className="text-gold font-medium block mt-1">{tier.subtitle}</span>
                        )}
                        {tier.description && (
                          <p className="text-muted-foreground text-sm max-w-md mt-4 leading-relaxed">
                            {tier.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </ScrollReveal>

                  {/* Team Members Grid - adaptive based on tier size */}
                  <div
                    className={`grid gap-8 ${
                      members.length === 1
                        ? "max-w-3xl mx-auto"
                        : members.length === 3
                          ? "md:grid-cols-3 max-w-6xl mx-auto"
                          : "md:grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto"
                    }`}
                  >
                    {members.map((member, idx) => (
                      <ScrollReveal
                        key={idx}
                        delay={idx * 200}
                        distance="80px"
                        duration={1000}
                        direction="up"
                        className="relative group"
                      >
                        {/* Branching lines connecting cards to trunk (desktop only) */}
                        {members.length > 1 && (
                          <div className="hidden md:block absolute top-28 left-1/2 w-full h-[3px] bg-gold shadow-[0_0_15px_rgba(212,175,55,0.6)] -z-10 -translate-x-1/2" />
                        )}

                        <PremiumCard
                          className={`h-full relative overflow-hidden bg-white hover:border-gold hover:shadow-[0_20px_40px_-15px_rgba(212,175,55,0.3)] hover:-translate-y-3 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] p-6 flex flex-col items-center text-center ${members.length === 1 ? "md:flex-row md:text-left md:p-10 gap-8" : ""}`}
                        >
                          {/* Avatar */}
                          <div
                            className={`relative shrink-0 overflow-hidden rounded-full bg-muted shadow-lg ${members.length === 1 ? "size-40 md:size-56" : "size-32 mb-6"}`}
                          >
                            <AppImage
                              src={member.photo_url}
                              alt={member.name}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0"
                            />
                            <div className="absolute inset-0 border-4 border-white/20 rounded-full mix-blend-overlay" />
                          </div>

                          <div className="flex-1 flex flex-col items-center md:items-start w-full">
                            <div className="w-full flex items-start justify-between gap-4 mb-4">
                              <div
                                className={`flex flex-col ${members.length === 1 ? "md:items-start" : "items-center"} w-full`}
                              >
                                <h4 className="font-display text-xl font-bold text-navy group-hover:text-gold transition-colors">
                                  {member.name}
                                </h4>
                                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-2 mb-3">
                                  {member.role}
                                </p>
                                {member.positioning && (
                                  <div className="inline-flex px-3 py-1.5 rounded-lg bg-navy/5 text-navy font-medium text-xs border border-navy/10">
                                    {member.positioning}
                                  </div>
                                )}
                              </div>
                            </div>

                            <p
                              className={`text-sm text-muted-foreground leading-relaxed flex-1 ${members.length === 1 ? "text-left" : "text-center"}`}
                            >
                              {member.bio}
                            </p>

                            {/* LinkedIn Button */}
                            {member.linkedin && (
                              <div
                                className={`mt-8 pt-6 border-t border-border/50 w-full flex ${members.length === 1 ? "justify-start" : "justify-center"}`}
                              >
                                <a
                                  href={member.linkedin}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-[#0A66C2] transition-colors"
                                >
                                  <div className="size-8 rounded-full bg-navy/5 group-hover:bg-[#0A66C2]/10 flex items-center justify-center transition-colors">
                                    <Linkedin className="size-4" />
                                  </div>
                                  Connect on LinkedIn
                                </a>
                              </div>
                            )}
                          </div>
                        </PremiumCard>
                      </ScrollReveal>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
