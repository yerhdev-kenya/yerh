import re

for filename in ["src/pages/events/Events.tsx", "src/pages/events/MyEvents.tsx"]:
    with open(filename, "r", encoding="utf-8") as f:
        content = f.read()
    
    content = content.replace('title="Events & Bootcamps"', 'title="Events"')
    
    with open(filename, "w", encoding="utf-8") as f:
        f.write(content)
