import { AppImage } from "@/components/shared";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Linkedin } from "lucide-react";
import { useSiteSetting } from "@/hooks/useCms";

export interface AboutTeamMember {
  name: string;
  role: string;
  positioning?: string;
  bio: string;
  photo_url?: string;
  linkedin?: string;
}

export const DEFAULT_TEAM_MEMBERS: AboutTeamMember[] = [
  {
    name: "Dr. Abraham Rotich",
    role: "Director, Innovation, Incubation & Linkages",
    positioning: "Strategic Director & Ecosystem Visionary",
    bio: "Dr. Rotich spearheads the overarching vision for youth empowerment at KCA University. He bridges the critical gap between academic innovation and external industry linkages, ensuring the YERH platform aligns with national economic goals and global partnership standards.",
    photo_url: "https://ui-avatars.com/api/?name=Abraham+Rotich&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
  {
    name: "Alexander Njuguna Kamau",
    role: "YERH Project Manager & Hub Supervisor",
    positioning: "Lead Project Manager & Student Engagement Director",
    bio: "Alexander is the operational engine driving YERH. He oversees the strategic milestones, ensures grant compliance, and directly supervises the integration of the Student Engagement Program within the university’s incubation center.",
    photo_url: "https://ui-avatars.com/api/?name=Alexander+Kamau&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
  {
    name: "Patience Githinji",
    role: "Hub Administrator / Student Worker",
    positioning: "Ecosystem Coordinator & Operations Lead",
    bio: "Patience keeps the administrative gears of the incubation center turning. From managing hub activity records to coordinating with the student development teams, she ensures the physical and digital operations of the ecosystem remain seamlessly aligned.",
    photo_url: "https://ui-avatars.com/api/?name=Patience+Githinji&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
  {
    name: "Anthony Ochieng",
    role: "Community Manager",
    positioning: "Community & Partnerships Strategist",
    bio: "Anthony plays a vital role in connecting the dots within the YERH network, ensuring that the needs of the youth entrepreneurs are effectively communicated and integrated into the broader platform initiatives.",
    photo_url: "https://ui-avatars.com/api/?name=Anthony+Ochieng&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
  {
    name: "Sam Moturi",
    role: "Code Reviewer & Dev Team Lead",
    positioning: "Lead Systems Architect & QA Head",
    bio: "Sam is the gatekeeper of the YERH codebase. He orchestrates the technical sprint cycles, oversees branch merges, and conducts rigorous code reviews to ensure the platform’s architecture remains secure, scalable, and enterprise-ready.",
    photo_url: "https://ui-avatars.com/api/?name=Sam+Moturi&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
  {
    name: "Feiswal Dindi Onyango",
    role: "Developer & Incubation Club Chairperson",
    positioning: "Front-End Lead Engineer & Product Lead Manager",
    bio: "Feiswal bridges the gap between technical execution and student needs. Utilizing modern web frameworks like Vue, React, and Laravel, he drives the core UI experience, marketplace storefronts, and front-page architecture.",
    photo_url: "https://ui-avatars.com/api/?name=Feiswal+Dindi&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
  {
    name: "Stephen Macharia",
    role: "Developer",
    positioning: "E-Learning & Interactive Systems Engineer",
    bio: "Stephen is the technical force behind YERH’s educational core. He architects the virtual incubation modules, course layouts, and the automated verification systems that deliver real value to learning entrepreneurs.",
    photo_url: "https://ui-avatars.com/api/?name=Stephen+Macharia&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
  {
    name: "Andrew",
    role: "Developer",
    positioning: "Security & Infrastructure Engineer",
    bio: "Andrew manages the underlying repository infrastructure and complex authentication pathways, ensuring user data and role-based access controls remain locked down and efficient.",
    photo_url: "https://ui-avatars.com/api/?name=Andrew&background=02112C&color=D4AF37&size=200&font-size=0.33",
    linkedin: "#",
  },
];

export function TeamSection() {
  const teamMembers = useSiteSetting<AboutTeamMember[]>("team_members").data ?? DEFAULT_TEAM_MEMBERS;
  const teamMedia = useSiteSetting<{ media_url?: string }>("team_media").data;

  return (
    <section className="bg-black text-white relative overflow-hidden pt-32 pb-24 mb-16">
      <div className="mx-auto max-w-4xl px-4 lg:px-8 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold md:text-5xl mb-6 tracking-tight text-white">
              Meet the Team
            </h2>
            <p className="text-gray-400 text-lg mb-8">
              The passionate individuals driving the future of youth entrepreneurship in Africa.
            </p>

            {teamMedia?.media_url && (
              <div className="mb-16 rounded-2xl overflow-hidden aspect-video bg-navy/5 mx-auto">
                {teamMedia.media_url.match(/\.(mp4|webm|ogg)$/i) ? (
                  <video
                    controls
                    className="w-full h-full object-cover"
                  >
                    <source src={teamMedia.media_url} />
                  </video>
                ) : (
                  <img
                    src={teamMedia.media_url}
                    alt="Our Team"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            )}
          </div>
        </ScrollReveal>

        <div className="space-y-8">
          {teamMembers.map((member, idx) => (
            <ScrollReveal key={idx} delay={idx * 50} distance="40px">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 rounded-sm bg-[#111111] border border-gray-800">
                <div className="flex-shrink-0 flex items-center justify-center size-12 rounded-full border-2 border-gold text-gold font-display text-xl font-bold">
                  {idx + 1}
                </div>
                
                <div className="flex-shrink-0 size-24 sm:size-32 rounded-sm overflow-hidden bg-gray-900 border border-gray-800">
                  <AppImage
                    src={member.photo_url || ""}
                    alt={member.name}
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-center">
                  <h3 className="text-xl font-bold text-white mb-1">{member.name}</h3>
                  <div className="text-gold text-sm font-semibold uppercase tracking-wider mb-2">
                    {member.role}
                  </div>
                  {member.positioning && (
                    <div className="text-gray-300 font-medium text-xs mb-3">
                      {member.positioning}
                    </div>
                  )}
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {member.bio}
                  </p>
                  
                  {member.linkedin && member.linkedin !== "#" && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-gray-700 bg-[#1a1a1a] px-4 py-2 text-xs font-semibold text-gray-300 transition-all hover:border-gold hover:bg-gold/10 hover:text-gold shadow-sm"
                    >
                      <Linkedin className="size-4" />
                      Connect on LinkedIn
                    </a>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
