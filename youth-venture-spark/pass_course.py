import re

with open("src/pages/admin/CourseTargetingTab.tsx", "r") as f:
    content = f.read()

# Replace signature
old_sig = 'export function CourseTargetingTab({ courseId, onNext, onPrev }: { courseId: string, onNext?: () => void, onPrev?: () => void }) {'
new_sig = '''import { type CourseDetail } from "@/hooks/useCourses";

export function CourseTargetingTab({ course, onNext, onPrev }: { course: any, onNext?: () => void, onPrev?: () => void }) {
  const courseId = course.id;
'''

if 'course: any' not in content:
    content = content.replace(old_sig, new_sig)

# Add Math logic before the return statement
old_return = 'return ('
new_return = '''
  const listPrice = course.price_amount || 0;
  const globalPct = course.discount_percent || 0;
  const globalBase = course.pricing_type === "free" ? 0 : course.pricing_type === "discounted" ? Math.round(listPrice * (100 - globalPct)) / 100 : listPrice;

  return (
'''
if 'const listPrice' not in content:
    content = content.replace(old_return, new_return)

with open("src/pages/admin/CourseTargetingTab.tsx", "w") as f:
    f.write(content)

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()
content = content.replace('<CourseTargetingTab courseId={course.id} onNext={goToNext} onPrev={goToPrev} />', '<CourseTargetingTab course={course} onNext={goToNext} onPrev={goToPrev} />')
with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
