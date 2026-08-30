import re

with open("src/pages/dashboard/MentorDashboard.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Try regex replacement for the nextActions requests object
pattern = r'(key:\s*"requests",\s*icon:\s*<Users className="size-5" />,\s*title:\s*`Respond to \$\{pending\.length\} pending request\$\{pending\.length === 1 \? "" : "s"\}`,\s*description:\s*"A founder is waiting to hear back from you.",\s*)to:\s*"/mentor",'
replacement = r'\1onClick: () => setShowPendingModal(true),'

content, count = re.subn(pattern, replacement, content)

with open("src/pages/dashboard/MentorDashboard.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print(f"Replaced {count} occurrences")
