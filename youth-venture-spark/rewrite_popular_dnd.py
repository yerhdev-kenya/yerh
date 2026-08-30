import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add required imports
if "DndContext" not in content:
    content = content.replace(
        'import { Star, GripVertical, Check, RefreshCw } from "lucide-react";',
        'import { Star, GripVertical, Check, RefreshCw, Move } from "lucide-react";\nimport { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";\nimport { arrayMove, SortableContext, sortableKeyboardCoordinates, horizontalListSortingStrategy, useSortable } from "@dnd-kit/sortable";\nimport { CSS } from "@dnd-kit/utilities";'
    )

new_editor = """
function SortableArticleCard({ slug, post, i, isEditing, onRemove }: { slug: string, post: BlogPost, i: number, isEditing: boolean, onRemove: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slug, disabled: !isEditing });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`relative rounded-xl overflow-hidden border bg-white transition-all duration-300 ${isDragging ? 'shadow-2xl scale-105 border-gold ring-2 ring-gold/50' : i === 0 ? 'border-gold shadow-md scale-[1.02]' : 'border-border/50 shadow-sm hover:border-gold/50'} group`}
    >
      {i === 0 && <div className="absolute top-0 left-0 bg-gold text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 z-10 rounded-br-lg shadow-sm">Hero Feature</div>}
      
      {isEditing && (
        <div 
          {...attributes} 
          {...listeners} 
          className="absolute top-2 right-2 z-20 bg-black/50 text-white p-1.5 rounded cursor-grab active:cursor-grabbing hover:bg-black/80 backdrop-blur-sm"
        >
          <GripVertical className="size-4" />
        </div>
      )}

      <div className="aspect-[4/3] bg-muted relative">
        <img src={post.cover_image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
        {isEditing && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm z-10 pointer-events-none">
            <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); onRemove(); }} className="shadow-lg pointer-events-auto">
              <Trash2 className="size-4 mr-2" /> Remove
            </Button>
          </div>
        )}
      </div>
      <div className="p-3 bg-white h-full relative z-0">
        <div className="text-[10px] font-bold text-navy/60 uppercase tracking-wider mb-1 truncate">{post.category}</div>
        <div className="text-sm font-bold text-navy leading-tight line-clamp-2" title={post.title}>{post.title}</div>
      </div>
    </div>
  );
}

function PopularArticlesEditor({ posts }: { posts: BlogPost[] }) {
  const setting = useSiteSetting<any>("blog_page");
  const save = useUpsertSiteSetting();
  
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (setting.data?.popular_slugs) {
      setSelectedSlugs(setting.data.popular_slugs);
    }
  }, [setting.data]);

  const originalSlugs = setting.data?.popular_slugs || [];
  const isDirty = selectedSlugs.length !== originalSlugs.length || 
                  selectedSlugs.some((slug, i) => slug !== originalSlugs[i]);

  const toggleSlug = (slug: string) => {
    if (selectedSlugs.includes(slug)) {
      setSelectedSlugs(selectedSlugs.filter(s => s !== slug));
    } else {
      if (selectedSlugs.length >= 4) return;
      setSelectedSlugs([...selectedSlugs, slug]);
    }
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSelectedSlugs((items) => {
        const oldIndex = items.indexOf(active.id);
        const newIndex = items.indexOf(over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleSave = async () => {
    if (!isDirty) {
      setIsEditing(false);
      return;
    }
    
    await save.mutateAsync({
      key: "blog_page",
      value: {
        ...(setting.data || {}),
        popular_slugs: selectedSlugs
      }
    });
    
    setJustSaved(true);
    setTimeout(() => {
      setJustSaved(false);
      setIsEditing(false);
    }, 2000);
  };
  
  const handleCancel = () => {
    setSelectedSlugs(originalSlugs);
    setIsEditing(false);
  };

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
            Choose up to 4 published articles. Drag and drop to reorder. The first card becomes the Hero Feature.
          </p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)} variant="outline" size="sm" className="transition-all hover:border-gold hover:text-gold">
            <Pencil className="size-4 mr-2" />
            Edit Queue
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            {!justSaved && (
              <Button onClick={handleCancel} variant="ghost" size="sm">Cancel</Button>
            )}
            <Button 
              onClick={handleSave} 
              disabled={save.isPending || justSaved || !isDirty} 
              size="sm" 
              className={`transition-all duration-300 ${
                justSaved 
                  ? "bg-green-600 text-white hover:bg-green-600" 
                  : isDirty
                    ? "bg-navy text-white hover:bg-navy/90"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {save.isPending ? (
                <RefreshCw className="size-4 animate-spin mr-2" />
              ) : justSaved ? (
                <Check className="size-4 mr-2" />
              ) : (
                <Check className="size-4 mr-2" />
              )}
              {justSaved ? "Saved Successfully!" : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={selectedSlugs} strategy={horizontalListSortingStrategy}>
          <div className="grid md:grid-cols-4 gap-4">
            {selectedSlugs.length === 0 && !isEditing && (
              <div className="md:col-span-4 text-center py-8 text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
                No articles selected. The blog will automatically show the latest articles.
              </div>
            )}
            
            {selectedSlugs.map((slug, i) => {
              const post = posts.find(p => p.slug === slug);
              if (!post) return null;
              return (
                <SortableArticleCard 
                  key={slug} 
                  slug={slug} 
                  post={post} 
                  i={i} 
                  isEditing={isEditing} 
                  onRemove={() => toggleSlug(slug)} 
                />
              );
            })}
            
            {isEditing && selectedSlugs.length < 4 && (
              <div className="aspect-[4/3] rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground bg-muted/10 transition-colors hover:bg-muted/20 hover:border-gold/50 cursor-default">
                <Star className="size-6 mb-2 opacity-30" />
                <span className="text-xs font-medium">Select {4 - selectedSlugs.length} more</span>
              </div>
            )}
          </div>
        </SortableContext>
      </DndContext>

      {isEditing && (
        <div className="pt-6 border-t border-border/50 mt-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <h4 className="font-bold text-navy text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
            <Plus className="size-4 text-gold" />
            Available Published Articles
          </h4>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {availablePosts.map(post => (
              <div key={post.slug} className="flex gap-3 items-center p-2 rounded-lg hover:bg-muted/30 border border-transparent hover:border-gold/30 cursor-pointer transition-all duration-200 group" onClick={() => toggleSlug(post.slug)}>
                <img src={post.cover_image_url} alt="" className="size-14 rounded object-cover shadow-sm group-hover:scale-105 transition-transform" />
                <div className="min-w-0 flex-grow">
                  <div className="text-[10px] font-bold text-gold uppercase tracking-wider">{post.category}</div>
                  <div className="text-sm font-medium text-navy truncate group-hover:text-gold transition-colors">{post.title}</div>
                </div>
                <div className="shrink-0 text-muted-foreground opacity-30 group-hover:opacity-100 group-hover:text-gold transition-all bg-white rounded-full p-1 shadow-sm border border-transparent group-hover:border-gold/30">
                  <Plus className="size-4" />
                </div>
              </div>
            ))}
            {availablePosts.length === 0 && (
              <div className="col-span-full text-center py-8 text-sm text-muted-foreground bg-muted/10 rounded-lg border border-dashed border-border/50">
                No other published articles available to select.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
"""

content = re.sub(r'function PopularArticlesEditor\(\{ posts \}: \{ posts: BlogPost\[\] \}\) \{.*?\n\}\n', new_editor, content, flags=re.DOTALL)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
