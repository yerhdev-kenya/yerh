import re

with open("src/pages/events/Events.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Replace the AppShell header in Events.tsx
appshell_replacement = """<AppShell
      title="Events & Bootcamps"
      subtitle="Discover and register for general bootcamps and events, or manage your existing bookings."
    >
      <div className="flex gap-6 border-b border-border mb-8">
        <Link to="/dashboard/events" className="pb-3 border-b-2 border-gold text-navy font-bold">
          General Bootcamps & Events
        </Link>
        <Link to="/events/mine" className="pb-3 border-b-2 border-transparent text-muted-foreground hover:text-navy transition-colors">
          My Events
        </Link>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 max-w-7xl mx-auto mb-20">"""

content = re.sub(r'<AppShell.*?<div className="grid lg:grid-cols-\[1fr_350px\] gap-8 max-w-7xl mx-auto mb-20">', appshell_replacement, content, flags=re.DOTALL)

with open("src/pages/events/Events.tsx", "w", encoding="utf-8") as f:
    f.write(content)
