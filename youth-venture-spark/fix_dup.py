import re

with open("src/pages/admin/CourseTargetingTab.tsx", "r") as f:
    content = f.read()

bad_block = '''                
  const listPrice = course.price_amount || 0;
  const globalPct = course.discount_percent || 0;
  const globalBase = course.pricing_type === "free" ? 0 : course.pricing_type === "discounted" ? Math.round(listPrice * (100 - globalPct)) / 100 : listPrice;

  return (
'''

content = content.replace(bad_block, '                return (')

with open("src/pages/admin/CourseTargetingTab.tsx", "w") as f:
    f.write(content)
