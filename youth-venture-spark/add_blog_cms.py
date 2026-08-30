import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add useUpsertSiteSetting, useSiteSetting imports
if "useSiteSetting" not in content:
    content = content.replace('import { useAuth } from "@/app/auth-context";', 'import { useAuth } from "@/app/auth-context";\nimport { useSiteSetting, useUpsertSiteSetting } from "@/hooks/useCms";')

# Define BlogPageCmsSection component
cms_section = """
function BlogPageCmsSection({ posts }: { posts: BlogPost[] }) {
  const setting = useSiteSetting("blog_page");
  const upsert = useUpsertSiteSetting();
  
  const initial = setting.data ?? {
    hero_title: "News & Insights",
    hero_subtitle: "Stay updated with the latest success stories, resources, and platform updates from the YERH community.",
    hero_video_url: "https://videos.pexels.com/video-files/3129671/3129671-hd_1920_1080_30fps.mp4",
    popular_title: "Popular Articles",
    popular_subtitle: "YERH has been using the collective knowledge and experience to empower youth.",
    popular_slugs: [] as string[]
  };

  const [title, setTitle] = useState(initial.hero_title);
  const [subtitle, setSubtitle] = useState(initial.hero_subtitle);
  const [videoUrl, setVideoUrl] = useState(initial.hero_video_url);
  const [popTitle, setPopTitle] = useState(initial.popular_title);
  const [popSubtitle, setPopSubtitle] = useState(initial.popular_subtitle);
  const [popSlugs, setPopSlugs] = useState<string[]>(initial.popular_slugs ?? []);

  // Sync state when data loads
  useEffect(() => {
    if (setting.data) {
      setTitle(setting.data.hero_title);
      setSubtitle(setting.data.hero_subtitle);
      setVideoUrl(setting.data.hero_video_url);
      setPopTitle(setting.data.popular_title);
      setPopSubtitle(setting.data.popular_subtitle);
      setPopSlugs(setting.data.popular_slugs ?? []);
    }
  }, [setting.data]);

  const save = async () => {
    try {
      await upsert.mutateAsync({
        key: "blog_page",
        value: {
          hero_title: title,
          hero_subtitle: subtitle,
          hero_video_url: videoUrl,
          popular_title: popTitle,
          popular_subtitle: popSubtitle,
          popular_slugs: popSlugs
        }
      });
      // toast success handled by mutation usually, or we can just rely on the UI updating
    } catch (e) {}
  };

  if (setting.isLoading) return <Skeleton className="h-64 rounded-xl mt-12" />;

  return (
    <section className="mt-16 border-t border-border pt-12">
      <SectionTitle 
        title="Page Content & Popular Articles" 
        subtitle="Manage the hero section background, titles, and select which articles appear in the top 'Popular' section." 
      />
      
      <div className="card-soft p-6 space-y-6 max-w-3xl">
        <div className="space-y-4">
          <h3 className="font-display font-bold text-navy text-lg border-b border-border pb-2">Hero Section</h3>
          <div>
            <Label>Headline</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} className="mt-1.5" />
          </div>
          <div>
            <Label>Subheadline</Label>
            <Textarea value={subtitle} onChange={e => setSubtitle(e.target.value)} rows={2} className="mt-1.5" />
          </div>
          <div>
            <Label>Background Video URL</Label>
            <Input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://..." className="mt-1.5" />
            <p className="text-xs text-muted-foreground mt-1.5">Direct link to an MP4 file. Will auto-play silently with low opacity.</p>
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <h3 className="font-display font-bold text-navy text-lg border-b border-border pb-2">Popular Articles Section</h3>
          <div>
            <Label>Section Title</Label>
            <Input value={popTitle} onChange={e => setPopTitle(e.target.value)} className="mt-1.5" />
          </div>
          <div>
            <Label>Section Subtitle</Label>
            <Textarea value={popSubtitle} onChange={e => setPopSubtitle(e.target.value)} rows={2} className="mt-1.5" />
          </div>
          
          <div>
            <Label>Select up to 4 Popular Articles (Overrides default latest posts)</Label>
            <p className="text-xs text-muted-foreground mb-3">The first one selected will be the large featured article.</p>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
              {posts.map(post => {
                const isSelected = popSlugs.includes(post.slug);
                return (
                  <div key={post.id} className={`flex items-center justify-between p-3 rounded-md border ${isSelected ? 'border-gold bg-gold/5' : 'border-border bg-surface'}`}>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm truncate text-navy">{post.title}</div>
                      <div className="text-xs text-muted-foreground">{post.category} • {post.is_published ? "Published" : "Draft"}</div>
                    </div>
                    <Button
                      size="sm"
                      variant={isSelected ? "outline" : "secondary"}
                      onClick={() => {
                        if (isSelected) {
                          setPopSlugs(prev => prev.filter(s => s !== post.slug));
                        } else if (popSlugs.length < 4) {
                          setPopSlugs(prev => [...prev, post.slug]);
                        }
                      }}
                      disabled={!isSelected && popSlugs.length >= 4}
                      className={isSelected ? "text-gold border-gold/30 hover:bg-gold/10" : ""}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Button onClick={save} disabled={upsert.isPending} className="bg-navy text-navy-foreground hover:bg-navy/90">
            {upsert.isPending ? "Saving..." : "Save Page Content"}
          </Button>
        </div>
      </div>
    </section>
  );
}
"""

content = content.replace('export default function AdminBlogCms() {', cms_section + '\nexport default function AdminBlogCms() {')

# Inject <BlogPageCmsSection posts={posts} /> at the end of the AppShell
content = content.replace('</section>\n\n        {/* Create / Edit Dialog */}', '</section>\n\n        <BlogPageCmsSection posts={posts} />\n\n        {/* Create / Edit Dialog */}')

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
