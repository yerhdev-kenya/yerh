import re

with open("src/pages/admin/AdminSiteContent.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add export to the inner components or just create an exported SiteContentInner
if "export function SiteContentInner" not in content:
    replacement = """export function SiteContentInner() {
  return (
    <div className="space-y-12">
      <TestimonialsSection />
      <SuccessStoriesSection />
      <RoleHeroSection />
      <PageHeroSection />
      <ContactSection />
    </div>
  );
}

export default function AdminSiteContent() {"""
    content = content.replace("export default function AdminSiteContent() {", replacement)

with open("src/pages/admin/AdminSiteContent.tsx", "w", encoding="utf-8") as f:
    f.write(content)
