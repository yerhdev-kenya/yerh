import re

with open("src/pages/dashboard/ComplementorDashboard.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Remove Approval status text block
pattern1 = r'<div className="text-muted-foreground mt-4 text-sm">\s*Approval status:\{\" \"\}\s*<strong className="text-navy capitalize">\s*\{profile\.approval_status\}\s*</strong>\s*</div>'
content = re.sub(pattern1, '', content)

# Remove EmptyHint for profile.approval_status
pattern2 = r'\{\s*profile\.approval_status !== "approved" && \(\s*<div className="mt-6">\s*<EmptyHint>.*?Your organization profile is currently.*?An administrator will review it shortly.*?Please contact support for details\..*?</EmptyHint>\s*</div>\s*\)\s*\}'
content = re.sub(pattern2, '', content, flags=re.DOTALL)

with open("src/pages/dashboard/ComplementorDashboard.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print("ComplementorDashboard fixed.")
