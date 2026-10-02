import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

# Add logs to goToNext
if 'console.log("goToNext called", { nextTab });' not in content:
    content = content.replace(
        'const goToNext = () => {\n    if (nextTab) {', 
        'const goToNext = () => {\n    console.log("goToNext called", { nextTab });\n    if (nextTab) {'
    )

# Add logs to handleSaveAndContinue in PricingTab
if 'console.log("handleSaveAndContinue called");' not in content:
    content = content.replace(
        'const handleSaveAndContinue = async () => {\n      const ok = await save();',
        'const handleSaveAndContinue = async () => {\n      console.log("handleSaveAndContinue called");\n      const ok = await save();\n      console.log("save returned", ok);'
    )

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
