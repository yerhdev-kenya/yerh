import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Make sure Tabs are imported
if "TabsContent" not in content:
    content = content.replace('import { Skeleton } from "@/components/ui/skeleton";', 'import { Skeleton } from "@/components/ui/skeleton";\nimport { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";\nimport { SiteContentInner } from "./AdminSiteContent";')

# Now wrap the AppShell contents in Tabs
appshell_start = content.find("<AppShell")
appshell_end = content.find("</AppShell>")

# I will replace the inside of AppShell.
# Let's find what's inside:
#     <AppShell title="..." subtitle="..." actions={...}>
#       <section> ... </section>
#       <BlogPageCmsSection posts={posts as BlogPost[]} />
#       <Dialog ...> ... </Dialog>
#     </AppShell>

# We can just inject Tabs right after actions
replacement_appshell = """<AppShell
      title="Admin · Content Manager"
      subtitle="Manage all your site's articles, news, testimonials, and static content from one place."
      actions={
        <div className="flex gap-2">
          <Link to="/blog">
            <Button size="sm" variant="outline">
              <ExternalLink className="size-4" /> View blog
            </Button>
          </Link>
          <Button
            size="sm"
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={openCreate}
          >
            <Plus className="size-4" /> New post
          </Button>
        </div>
      }
    >
      <Tabs defaultValue="blog" className="w-full">
        <TabsList className="mb-6 w-full justify-start border-b border-border bg-transparent p-0 rounded-none h-auto">
          <TabsTrigger value="blog" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base">Blog & News</TabsTrigger>
          <TabsTrigger value="site" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base">Site Content</TabsTrigger>
        </TabsList>
        <TabsContent value="blog" className="mt-0">
          <section>
            <SectionTitle
              title="All articles"
              subtitle={`${posts.length} total · ${publishedCount} published · ${posts.length - publishedCount} draft${
                posts.length - publishedCount === 1 ? "" : "s"
              }`}
            />
"""

content = re.sub(r'<AppShell[^>]*>.*?<section>.*?<SectionTitle[^>]*subtitle=\{`\$\{posts\.length\} total.*?/>', replacement_appshell, content, flags=re.DOTALL)

# Now we need to close TabsContent and add the SiteContent tab right before </AppShell>
content = re.sub(r'(?=\s*</AppShell>)', '\n        </TabsContent>\n        <TabsContent value="site" className="mt-0 pt-4">\n          <SiteContentInner />\n        </TabsContent>\n      </Tabs>\n', content)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
