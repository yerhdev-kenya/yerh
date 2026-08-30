import re

with open("src/pages/dashboard/MentorDashboard.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add useState for modal
content = content.replace(
    'const pendingSubmissions = submissionQueue.filter((s) => s.status === "pending");',
    'const pendingSubmissions = submissionQueue.filter((s) => s.status === "pending");\n  const [showPendingModal, setShowPendingModal] = useState(false);'
)

# Replace 'to: "/mentor"' with 'onClick' for the requests action
action_str = """      pending.length > 0 && {
        key: "requests",
        icon: <Users className="size-5" />,
        title: `Respond to ${pending.length} pending request${pending.length === 1 ? "" : "s"}`,
        description: "A founder is waiting to hear back from you.",
        to: "/mentor",
      },"""
new_action_str = """      pending.length > 0 && {
        key: "requests",
        icon: <Users className="size-5" />,
        title: `Respond to ${pending.length} pending request${pending.length === 1 ? "" : "s"}`,
        description: "A founder is waiting to hear back from you.",
        onClick: () => setShowPendingModal(true),
      },"""
content = content.replace(action_str, new_action_str)

# Add Modal JSX just before </AppShell>
modal_str = """      <Dialog open={showPendingModal} onOpenChange={setShowPendingModal}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pending Requests</DialogTitle>
            <DialogDescription>
              Review founders who have requested you as a mentor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            {pending.map((r) => (
              <RequestRow
                key={r.id}
                match={r}
                activeCount={active.length}
                capacity={profile?.mentorship_capacity ?? 1}
              />
            ))}
          </div>
          <DialogFooter className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => {
              setShowPendingModal(false);
              document.getElementById("incoming-requests")?.scrollIntoView({ behavior: "smooth" });
            }}>
              See all incoming requests
            </Button>
            <Button variant="outline" onClick={() => setShowPendingModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>"""

content = content.replace("    </AppShell>", modal_str)

# Add ID to Incoming Requests section
content = content.replace(
    '<SectionTitle title="Incoming requests" />',
    '<div id="incoming-requests"><SectionTitle title="Incoming requests" /></div>'
)

with open("src/pages/dashboard/MentorDashboard.tsx", "w", encoding="utf-8") as f:
    f.write(content)
