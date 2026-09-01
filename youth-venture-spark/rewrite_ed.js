const fs = require('fs');
let content = fs.readFileSync('src/pages/EducationHub.tsx', 'utf8');

// Add imports
if (!content.includes('useIncubationPrograms')) {
  content = content.replace(
    'import { useCourses } from "@/hooks/useCourses";',
    'import { useCourses } from "@/hooks/useCourses";\nimport { useIncubationPrograms, useIncubationMilestones } from "@/hooks/useIncubation";\nimport { useAuth } from "@/app/auth-context";'
  );
}

// Inside the component
const componentStart = 'export default function EducationHub() {\n';
if (content.includes(componentStart)) {
  const hooksInjection =   const { data: programs = [] } = useIncubationPrograms();
  const programId = programs[0]?.id;
  const { data: milestones = [], isLoading: milestonesLoading } = useIncubationMilestones(programId);
  const { user } = useAuth();
  const corePrograms = published.filter((c) => !c.instructor_name);
  const mentorPrograms = published.filter((c) => !!c.instructor_name);
;
  if (!content.includes('const { data: programs')) {
    content = content.replace('  const { data: courses = [], isLoading } = useCourses();\n', '  const { data: courses = [], isLoading } = useCourses();\n' + hooksInjection);
  }
}

// Modify the search logic
const filterBlock =   const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return published.filter((c) => {
      const matchesSearch =
        !q || c.title.toLowerCase().includes(q) || (c.description ?? "").toLowerCase().includes(q);
      const stages = c.recommended_stage ?? [];
      const matchesStage = stage === "all" || stages.includes(stage);
      return matchesSearch && matchesStage;
    });
  }, [published, search, stage]);;

const newFilterBlock =   const filteredMentorCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mentorPrograms.filter((c) => {
      const matchesSearch =
        !q || c.title.toLowerCase().includes(q) || (c.description ?? "").toLowerCase().includes(q);
      const stages = c.recommended_stage ?? [];
      const matchesStage = stage === "all" || stages.includes(stage);
      return matchesSearch && matchesStage;
    });
  }, [mentorPrograms, search, stage]);
  
  const filteredMilestones = useMemo(() => {
    const q = search.trim().toLowerCase();
    return milestones.filter((m) => {
      const matchesSearch = !q || m.stage_name.toLowerCase().includes(q) || (m.required_output_description ?? "").toLowerCase().includes(q);
      return matchesSearch;
    });
  }, [milestones, search]);;

if (content.includes(filterBlock)) {
  content = content.replace(filterBlock, newFilterBlock);
}

// Modify rendering
const renderSearch = <p className="text-xs text-muted-foreground">
                  {filtered.length} {filtered.length === 1 ? "programme" : "programmes"} match
                </p>;
const newRenderSearch = <p className="text-xs text-muted-foreground">
                  {filteredMentorCourses.length + filteredMilestones.length} matches
                </p>;
if (content.includes(renderSearch)) {
  content = content.replace(renderSearch, newRenderSearch);
}

const renderBlockStart = {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">;
const renderBlockEnd = </ScrollReveal>
          )};

const renderBlockFullRegex = /\{isLoading \? \([\s\S]*?<\/ScrollReveal>\n\s*\)}/m;

const newRenderBlock = {isLoading || milestonesLoading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[380px] rounded-3xl" />
              ))}
            </div>
          ) : filteredMentorCourses.length === 0 && filteredMilestones.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border py-24 text-center">
              <GraduationCap className="mx-auto mb-4 size-12 text-muted-foreground" />
              <p className="font-semibold text-navy">No programmes found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different search term or stage filter.
              </p>
            </div>
          ) : (
            <ScrollReveal>
              {filteredMilestones.length > 0 && (
                <div className="mb-12">
                  <h3 className="font-display text-2xl font-bold text-navy mb-6">Core Incubation Pathway</h3>
                  <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {filteredMilestones.sort((a,b) => a.stage_number - b.stage_number).map((m) => (
                      <Link
                        key={m.id}
                        to={user ? "/dashboard/incubation" : "/register"}
                        className="group flex flex-col overflow-hidden rounded-none border border-border bg-white shadow-sm transition-all hover:border-gold/40 hover:shadow-md"
                      >
                        <div className="h-40 w-full bg-gradient-to-br from-navy to-[#1e3a5f] flex items-center justify-center p-6 text-center">
                          <h4 className="font-display text-2xl font-bold text-white">Stage {m.stage_number}</h4>
                        </div>
                        <div className="flex flex-1 flex-col p-6">
                          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
                            <GraduationCap className="size-3.5" /> Core Stage
                          </div>
                          <h3 className="mb-2 font-display text-xl font-bold leading-tight text-navy">
                            {m.stage_name}
                          </h3>
                          <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                            {m.required_output_description}
                          </p>

                          <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy opacity-0 transition group-hover:opacity-100">
                            <BookOpen className="size-3.5 text-gold" /> {user ? "Continue Journey" : "Join Pathway"}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {filteredMentorCourses.length > 0 && (
                <div>
                  <h3 className="font-display text-2xl font-bold text-navy mb-6">General Courses & Mentor Masterclasses</h3>
                  <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {filteredMentorCourses.map((c) => (
                      <Link
                        key={c.id}
                        to={\/courses/\\}
                        className="group flex flex-col overflow-hidden rounded-none border border-border bg-white shadow-sm transition-all hover:border-gold/40 hover:shadow-md"
                      >
                        <AppImage
                          src={c.cover_image_url}
                          alt={c.title}
                          className="h-40 w-full object-cover"
                        />
                        <div className="flex flex-1 flex-col p-6">
                          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
                            <GraduationCap className="size-3.5" /> {c.module_count} modules · {c.lesson_count} lessons
                          </div>
                          <h3 className="mb-2 font-display text-xl font-bold leading-tight text-navy">
                            {c.title}
                          </h3>
                          {c.instructor_name && (
                            <p className="text-xs font-semibold text-gold mb-2">By Mentor: {c.instructor_name}</p>
                          )}
                          <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                            {c.description}
                          </p>

                          {(c.recommended_stage ?? []).length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                              {(c.recommended_stage ?? []).map((s) => {
                                const meta = STAGES.find((x) => x.value === s);
                                return (
                                  <span
                                    key={s}
                                    className="inline-flex items-center rounded-none bg-navy/5 px-2.5 py-0.5 text-[11px] font-semibold text-navy"
                                  >
                                    {meta?.label ?? s}
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy opacity-0 transition group-hover:opacity-100">
                            <Award className="size-3.5 text-gold" /> Verifiable certificate
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </ScrollReveal>
          )};

content = content.replace(renderBlockFullRegex, newRenderBlock);

fs.writeFileSync('src/pages/EducationHub.tsx', content);
console.log('Done rewriting EducationHub.tsx');
