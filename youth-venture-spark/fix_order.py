import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

old_tabs = '''const EDITOR_TABS = [
  { id: "details", label: "Details" },
  { id: "pricing", label: "Pricing" },
  { id: "curriculum", label: "Curriculum" },
  { id: "materials", label: "Materials" },
  { id: "assessment", label: "Assessment" },
  { id: "publish", label: "Publish" },
  { id: "audience", label: "Audience & Cohorts" },
];'''

new_tabs = '''const EDITOR_TABS = [
  { id: "details", label: "Details" },
  { id: "pricing", label: "Pricing" },
  { id: "audience", label: "Audience & Cohorts" },
  { id: "curriculum", label: "Curriculum" },
  { id: "materials", label: "Materials" },
  { id: "assessment", label: "Assessment" },
  { id: "publish", label: "Publish" },
];'''

content = content.replace(old_tabs, new_tabs)

# Fix PricingTab Next button
content = content.replace('Save &amp; Continue to Curriculum', 'Save &amp; Continue to Audience &amp; Cohorts')

# Fix PublishTab Next button (remove the next button since it's the last step!)
# Or change to "Finish"
content = content.replace('Save & Continue to Cohorts', 'Finish Setup')
# Wait, PublishTab's onNext was passed. If onNext exists, it renders the button.
# Let's just fix the label for now.

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
