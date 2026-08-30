import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add missing imports for useSiteSetting
if "useSiteSetting" not in content:
    content = content.replace(
        'import { Textarea } from "@/components/ui/textarea";',
        'import { Textarea } from "@/components/ui/textarea";\nimport { useSiteSetting, useSaveSiteSetting } from "@/hooks/useCms";\nimport { Star, GripVertical, Check, RefreshCw } from "lucide-react";'
    )

# Recreate the Blog tab content
new_blog_tab = """        <TabsContent value="blog" className="mt-0 space-y-12">
          {/* POPULAR ARTICLES EDITOR */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold font-display text-navy">Featured & Popular</h3>
                <p className="text-sm text-muted-foreground mt-1">Select the top articles to showcase on the Blog hero section.</p>
              </div>
            </div>
            <PopularArticlesEditor posts={posts} />
          </section>

          {/* ALL ARTICLES LIST */}
          <section>
            <SectionTitle
              title="All Articles"
              subtitle={`${posts.length} total · ${publishedCount} published · ${posts.length - publishedCount} draft`}
            />

            {isLoading ? (
              <Skeleton className="h-64 rounded-xl" />
            ) : posts.length === 0 ? (
              <EmptyHint>No articles yet — write the first one.</EmptyHint>
            ) : (
              <div className="card-soft overflow-hidden border border-border/50 shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground border-b border-border/50">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold">Article</th>
                      <th className="px-6 py-4 text-left font-semibold">Category</th>
                      <th className="px-6 py-4 text-left font-semibold">Status</th>
                      <th className="px-6 py-4 text-left font-semibold">Date</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {posts.map((p) => (
                      <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <AppImage
                              src={p.cover_image_url}
                              alt=""
                              className="size-14 shrink-0 rounded-lg shadow-sm object-cover"
                            />
                            <div className="min-w-0">
                              <div className="truncate font-bold text-navy text-base">{p.title}</div>
                              <div className="truncate text-xs text-muted-foreground mt-1 font-medium">
                                /blog/{p.slug} · {p.profiles?.full_name ?? "YERH Team"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-surface border border-border rounded-md text-xs font-bold text-navy uppercase tracking-wider">
                            {p.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Pill tone={p.is_published ? "success" : "warning"}>
                            {p.is_published ? "Published" : "Draft"}
                          </Pill>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground text-xs font-medium">
                          {new Date(p.published_at ?? p.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-navy hover:bg-navy/10 hover:text-navy"
                            onClick={() => openEdit(p)}
                          >
                            <Edit2 className="size-4 mr-2" /> Edit
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </TabsContent>"""

# We need to replace the existing <TabsContent value="blog"> down to </TabsContent>
content = re.sub(r'<TabsContent value="blog".*?<section>.*?</section>.*?<TabsContent value="site"', new_blog_tab + '\n        <TabsContent value="site"', content, flags=re.DOTALL)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
