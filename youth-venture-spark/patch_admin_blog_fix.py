import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

if "TabsContent" not in content:
    content = content.replace('import { Skeleton } from "@/components/ui/skeleton";', 'import { Skeleton } from "@/components/ui/skeleton";\nimport { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";\nimport { SiteContentInner } from "./AdminSiteContent";')

# We want to replace `<AppShell ... >` to wrap all its children in <Tabs>
# The structure is:
# <AppShell title="..." subtitle="..." actions={...}>
#   <section>...</section>
#   <BlogPageCmsSection posts={posts as BlogPost[]} />
#   {/* Create / Edit Dialog */}
#   <Dialog>...</Dialog>
#   <AlertDialog>...</AlertDialog>
# </AppShell>

appshell_open = """<AppShell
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
        
        <TabsContent value="blog" className="mt-0">"""

content = re.sub(r'<AppShell[^>]*>.*?<section>', appshell_open + '\n        <section>', content, flags=re.DOTALL)

# Now we need to close TabsContent right before the end of the AppShell
appshell_close = """
        </TabsContent>

        <TabsContent value="site" className="mt-0">
          <SiteContentInner />
        </TabsContent>
      </Tabs>
    </AppShell>"""

content = re.sub(r'(?=\s*</AppShell>)', appshell_close, content)
content = content.replace(appshell_close + "\n    </AppShell>", appshell_close)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
