import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

# Replace the Date logic
old_date = '''          discount_ends_at:
            pricingType === "discounted" && discountEndsAt
              ? new Date(${discountEndsAt}T23:59:59Z).toISOString()
              : null,'''

new_date = '''          discount_ends_at:
            pricingType === "discounted" && discountEndsAt
              ? (function() {
                  const d = new Date(discountEndsAt);
                  if (isNaN(d.getTime())) return null;
                  d.setUTCHours(23, 59, 59, 999);
                  return d.toISOString();
                })()
              : null,'''

content = content.replace(old_date, new_date)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
