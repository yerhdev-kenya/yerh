import re

with open("src/pages/dashboard/MentorDashboard.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# session onClick
pattern = r'(title:\s*"Log a mentorship session",\s*description:\s*`You\'re supporting \$\{active\.length\} active mentee\$\{active\.length === 1 \? "" : "s"\} right now.`,\s*)to:\s*"/mentor",'
replacement = r'\1onClick: () => { if (active.length === 1) setWorkspaceMatch(active[0]); else document.getElementById("active-mentees")?.scrollIntoView({ behavior: "smooth" }); },'
content = re.sub(pattern, replacement, content)

# milestones onClick
pattern2 = r'(title:\s*`Validate \$\{pendingSubmissions\.length\} milestone submission\$\{pendingSubmissions\.length === 1 \? "" : "s"\}`,\s*description:\s*"Signing off the final milestone releases their incubation certificate.",\s*)to:\s*"/mentor",'
replacement2 = r'\1onClick: () => document.getElementById("milestones-section")?.scrollIntoView({ behavior: "smooth" }),'
content = re.sub(pattern2, replacement2, content)

# ids
content = content.replace(
    '<div>\n              <SectionTitle title="Founders you support" />',
    '<div id="active-mentees">\n              <SectionTitle title="Founders you support" />'
)
# If indentation was different:
content = re.sub(r'<div.*?>\s*<SectionTitle title="Founders you support" />', '<div id="active-mentees">\n                <SectionTitle title="Founders you support" />', content)

content = re.sub(r'<section className="mt-8">\s*<SectionTitle\s*title="Milestones to validate"', '<section id="milestones-section" className="mt-8">\n        <SectionTitle\n          title="Milestones to validate"', content)

with open("src/pages/dashboard/MentorDashboard.tsx", "w", encoding="utf-8") as f:
    f.write(content)
