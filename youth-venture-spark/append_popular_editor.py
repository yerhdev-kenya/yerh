import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

popular_editor = """
function PopularArticlesEditor({ posts }: { posts: BlogPost[] }) {
  const setting = useSiteSetting("blog_page");
  const save = useSaveSiteSetting();
  
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (setting.data?.popular_slugs) {
      setSelectedSlugs(setting.data.popular_slugs);
    }
  }, [setting.data]);

  const toggleSlug = (slug: string) => {
    if (selectedSlugs.includes(slug)) {
      setSelectedSlugs(selectedSlugs.filter(s => s !== slug));
    } else {
      if (selectedSlugs.length >= 4) return; // Limit to 4
      setSelectedSlugs([...selectedSlugs, slug]);
    }
  };

  const handleSave = async () => {
    await save.mutateAsync({
      key: "blog_page",
      data: {
        ...(setting.data || {}),
        popular_slugs: selectedSlugs
      }
    });
    setIsEditing(false);
  };

  const selectedPosts = selectedSlugs.map(slug => posts.find(p => p.slug === slug)).filter(Boolean) as BlogPost[];
  const availablePosts = posts.filter(p => p.is_published && !selectedSlugs.includes(p.slug));

  return (
    <div className="card-soft border border-border/50 shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div>
          <h4 className="font-bold text-navy text-lg flex items-center gap-2">
            <Star className="size-5 text-gold fill-gold" />
            Featured Queue
          </h4>
          <p className="text-sm text-muted-foreground mt-1">
            Choose up to 4 published articles. The first one is the hero feature, the other 3 are secondary.
          </p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
            Manage Queue
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button onClick={() => setIsEditing(false)} variant="ghost" size="sm">Cancel</Button>
            <Button onClick={handleSave} disabled={save.isPending} size="sm" className="bg-navy text-white hover:bg-navy/90">
              {save.isPending ? <RefreshCw className="size-4 animate-spin mr-2" /> : <Check className="size-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        {selectedSlugs.length === 0 && !isEditing && (
          <div className="md:col-span-4 text-center py-8 text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
            No articles selected. The blog will automatically show the latest articles.
          </div>
        )}
        
        {selectedPosts.map((post, i) => (
          <div key={post.slug} className={`relative rounded-xl overflow-hidden border ${i === 0 ? 'border-gold shadow-md' : 'border-border/50 shadow-sm'} group`}>
            {i === 0 && <div className="absolute top-0 left-0 bg-gold text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 z-10 rounded-br-lg">Hero Feature</div>}
            <div className="aspect-[4/3] bg-muted relative">
              <img src={post.cover_image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
              {isEditing && (
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                  <Button size="sm" variant="destructive" onClick={() => toggleSlug(post.slug)}>Remove</Button>
                </div>
              )}
            </div>
            <div className="p-3 bg-white">
              <div className="text-xs font-bold text-navy uppercase tracking-wider mb-1 truncate">{post.category}</div>
              <div className="text-sm font-bold text-navy leading-tight line-clamp-2" title={post.title}>{post.title}</div>
            </div>
          </div>
        ))}
        
        {isEditing && selectedSlugs.length < 4 && (
          <div className="aspect-[4/3] rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground bg-muted/10">
            <Star className="size-6 mb-2 opacity-30" />
            <span className="text-xs font-medium">Select {4 - selectedSlugs.length} more</span>
          </div>
        )}
      </div>

      {isEditing && (
        <div className="pt-6 border-t border-border/50 mt-6">
          <h4 className="font-bold text-navy text-sm uppercase tracking-wider mb-4">Available Published Articles</h4>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {availablePosts.map(post => (
              <div key={post.slug} className="flex gap-3 items-center p-2 rounded-lg hover:bg-muted/30 border border-transparent hover:border-border cursor-pointer transition-colors" onClick={() => toggleSlug(post.slug)}>
                <img src={post.cover_image_url} alt="" className="size-12 rounded object-cover" />
                <div className="min-w-0 flex-grow">
                  <div className="text-xs font-bold text-gold uppercase tracking-wider">{post.category}</div>
                  <div className="text-sm font-medium text-navy truncate">{post.title}</div>
                </div>
                <div className="shrink-0 text-muted-foreground opacity-50 hover:opacity-100">
                  <Plus className="size-5" />
                </div>
              </div>
            ))}
            {availablePosts.length === 0 && (
              <div className="col-span-full text-center py-4 text-sm text-muted-foreground">No other published articles available.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
"""

if "function PopularArticlesEditor" not in content:
    content += "\n" + popular_editor

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
