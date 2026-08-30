import re

with open("src/pages/dashboard/MentorDashboard.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Remove Profile status StatCard
pattern1 = r'<\s*StatCard\s*label="Profile status"\s*value=\{profile\.approval_status === "approved" \? "Approved" : profile\.approval_status\}\s*icon=\{<Users className="size-5" />\}\s*/>'
content = re.sub(pattern1, '', content)

# Remove EmptyHint for profile.approval_status
pattern2 = r'\{\s*profile\.approval_status !== "approved" && \(\s*<div className="mt-6">\s*<EmptyHint>.*?Your mentor profile is.*?Once an administrator.*?approves it, you\'ll appear in the public mentor directory and can be matched with.*?mentees\..*?</EmptyHint>\s*</div>\s*\)\s*\}'
content = re.sub(pattern2, '', content, flags=re.DOTALL)

with open("src/pages/dashboard/MentorDashboard.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print("MentorDashboard fixed.")
