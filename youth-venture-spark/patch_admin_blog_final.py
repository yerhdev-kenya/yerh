import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add imports
if "TabsContent" not in content:
    content = content.replace('import { Skeleton } from "@/components/ui/skeleton";', 'import { Skeleton } from "@/components/ui/skeleton";\nimport { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";\nimport { SiteContentInner } from "./AdminSiteContent";')

# We can replace the specific AppShell call by finding it.
appshell_start_idx = content.find("<AppShell")
appshell_inner_start = content.find("<section>", appshell_start_idx)

replacement_start = """<AppShell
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
"""
content = content[:appshell_start_idx] + replacement_start + content[appshell_inner_start:]

# Find the end of the AppShell for AdminBlogCms component.
# The component ends with:
#       </AlertDialog>
#     </AppShell>
#   );
# }

# We will just find:
end_marker = """      </AlertDialog>
    </AppShell>"""

end_replacement = """      </AlertDialog>
        </TabsContent>
        <TabsContent value="site" className="mt-0 pt-4">
          <SiteContentInner />
        </TabsContent>
      </Tabs>
    </AppShell>"""

content = content.replace(end_marker, end_replacement)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
