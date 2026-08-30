import re

with open("src/pages/events/MyEvents.tsx", "r", encoding="utf-8") as f:
    content = f.read()

appshell_replacement = """<AppShell
      title="Events & Bootcamps"
      subtitle="Discover and register for general bootcamps and events, or manage your existing bookings."
    >
      <div className="flex gap-6 border-b border-border mb-8">
        <Link to="/dashboard/events" className="pb-3 border-b-2 border-transparent text-muted-foreground hover:text-navy transition-colors">
          General Bootcamps & Events
        </Link>
        <Link to="/events/mine" className="pb-3 border-b-2 border-gold text-navy font-bold">
          My Events
        </Link>
      </div>

      <div>"""

content = re.sub(r'<AppShell[^>]*title="My Events".*?>\s*<div>', appshell_replacement, content, flags=re.DOTALL)

with open("src/pages/events/MyEvents.tsx", "w", encoding="utf-8") as f:
    f.write(content)
