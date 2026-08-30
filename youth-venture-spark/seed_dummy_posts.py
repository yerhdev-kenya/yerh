import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

seed_function = """
  const handleSeedDummy = async () => {
    if (!user) return;
    try {
      const dummyPosts = [
        {
          title: "The Future of African Innovation",
          slug: "future-of-african-innovation-" + Math.floor(Math.random() * 1000),
          category: "Insights",
          excerpt: "Exploring the untapped potential of tech startups across the continent.",
          body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
          cover_image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800",
          is_published: true,
          author_id: user.id
        },
        {
          title: "Scaling Your Venture in 2026",
          slug: "scaling-your-venture-" + Math.floor(Math.random() * 1000),
          category: "Resources",
          excerpt: "Key strategies for early-stage founders looking to scale efficiently.",
          body: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
          cover_image_url: "https://images.unsplash.com/photo-1556761175-5973dc0f32b7?auto=format&fit=crop&q=80&w=800",
          is_published: true,
          author_id: user.id
        },
        {
          title: "Spotlight: YERH Success Stories",
          slug: "yerh-success-stories-" + Math.floor(Math.random() * 1000),
          category: "News",
          excerpt: "Meet the founders who raised $1M after joining our accelerator.",
          body: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
          cover_image_url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=800",
          is_published: true,
          author_id: user.id
        }
      ];
      const { error } = await supabase.from("blog_posts").insert(dummyPosts);
      if (error) throw error;
      toast.success("Added 3 dummy posts!");
      window.location.reload();
    } catch (err: any) {
      toast.error("Failed to seed", { description: err.message });
    }
  };

  const confirmDelete = async () => {
"""

content = content.replace('  const confirmDelete = async () => {', seed_function)

# Add the button next to "New post"
button_ui = """
          <Button
            size="sm"
            variant="secondary"
            onClick={handleSeedDummy}
            className="mr-2"
          >
            <Plus className="size-4 mr-2" /> Seed 3 Test Posts
          </Button>
          <Button
            size="sm"
"""

content = content.replace('          <Button\n            size="sm"\n            className="bg-navy', button_ui + '            className="bg-navy')

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
