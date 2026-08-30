import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

drag_end_new = """  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = selectedSlugs.indexOf(active.id);
      const newIndex = selectedSlugs.indexOf(over.id);
      const newOrder = arrayMove(selectedSlugs, oldIndex, newIndex);
      setSelectedSlugs(newOrder);
      
      // Auto-save on drag
      await save.mutateAsync({
        key: "blog_page",
        value: {
          ...(setting.data || {}),
          popular_slugs: newOrder
        }
      });
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    }
  };"""

content = re.sub(
    r'  const handleDragEnd = \(event: any\) => \{.*?\n      \}\);\n    \}\n  \};',
    drag_end_new,
    content,
    flags=re.DOTALL
)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
