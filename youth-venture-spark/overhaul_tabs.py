import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

# 1. Update EDITOR_TABS
# Remove targeting, rename cohorts
content = re.sub(r'\{\s*id:\s*"targeting",\s*label:\s*"Visibility & Audience"\s*\},?\n\s*', '', content)
content = re.sub(r'\{\s*id:\s*"cohorts",\s*label:\s*"Cohorts"\s*\}', '{ id: "audience", label: "Audience & Cohorts" }', content)

# 2. Update Render Logic
content = re.sub(r'\{tab === "targeting"[^\}]+\}\n\s*', '', content)
content = re.sub(
    r'\{tab === "cohorts" && <CohortsTab[^>]+>\}\n', 
    '{tab === "audience" && <CourseTargetingTab courseId={course.id} />}\n', 
    content
)

# 3. Delete CohortsTab function
# It starts at unction CohortsTab and ends right before export default function AdminCourses() {
pattern = r'function CohortsTab\(\{.*?\}\)\s*\{.*?(?=export default function AdminCourses\(\) \{)'
content = re.sub(pattern, '', content, flags=re.DOTALL)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
