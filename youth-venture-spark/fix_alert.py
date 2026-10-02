import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

# Add alert to goToNext
old_goToNext = '''  const goToNext = () => {
    if (nextTab) {
      setTab(nextTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };'''

new_goToNext = '''  const goToNext = () => {
    if (nextTab) {
      setTab(nextTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      alert("nextTab is null!");
    }
  };'''

content = content.replace(old_goToNext, new_goToNext)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
