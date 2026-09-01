const fs = require('fs');
let content = fs.readFileSync('src/pages/EducationHub.tsx', 'utf8');

const regex = /\{\/\* Results \*\/\}[\s\S]*?<\/ScrollReveal>\s*\)}/m;

const replacement = \{/* Results */}
          <div className="mt-10">
            {isLoading || milestonesLoading ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-72 rounded-2xl" />
                ))}
              </div>
            ) : filteredMentorCourses.length === 0 && filteredMilestones.length === 0 ? (
              <div className="py-16 text-center">
                <BookOpen className="mx-auto mb-4 size-10 text-muted-foreground/40" />
                <p className="text-muted-foreground">
                  Nothing matches that search yet. Try a broader term or another stage.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStage("all");
                  }}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy transition-colors hover:text-gold"
                >
                  <X className="size-3.5" /> Clear search
                </button>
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
            )}\;

content = content.replace(regex, replacement);
fs.writeFileSync('src/pages/EducationHub.tsx', content);
console.log('done');
