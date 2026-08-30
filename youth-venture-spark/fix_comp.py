import re

with open("src/pages/dashboard/ComplementorDashboard.tsx", "r", encoding="utf-8") as f:
    content = f.read()

pattern = r'<div className="pt-4 mt-4 border-t border-border text-xs text-muted-foreground">\s*Approval status:\{\" \"\}\s*<span className="font-semibold capitalize text-navy">\s*\{profile\.approval_status\}\s*</span>\s*</div>'
content = re.sub(pattern, '', content)

with open("src/pages/dashboard/ComplementorDashboard.tsx", "w", encoding="utf-8") as f:
    f.write(content)
