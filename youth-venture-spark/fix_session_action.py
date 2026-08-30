import re

with open("src/pages/dashboard/MentorDashboard.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Replace session action `to` with `onClick`
action_str = """      active.length > 0 && {
        key: "session",
        icon: <Calendar className="size-5" />,
        title: "Log a mentorship session",
        description: `You're supporting ${active.length} active mentee${active.length === 1 ? "" : "s"} right now.`,
        to: "/mentor",
      },"""
new_action_str = """      active.length > 0 && {
        key: "session",
        icon: <Calendar className="size-5" />,
        title: "Log a mentorship session",
        description: `You're supporting ${active.length} active mentee${active.length === 1 ? "" : "s"} right now.`,
        onClick: () => {
          if (active.length === 1) {
            setWorkspaceMatch(active[0]);
          } else {
            document.getElementById("active-mentees")?.scrollIntoView({ behavior: "smooth" });
          }
        },
      },"""

content = content.replace(action_str, new_action_str)

# Add id to active-mentees section
content = content.replace(
    '<div>\n                <SectionTitle title="Founders you support" />',
    '<div id="active-mentees">\n                <SectionTitle title="Founders you support" />'
)

# Also fix the milestones nextAction which currently points to "/mentor"
milestone_action_str = """      pendingSubmissions.length > 0 && {
        key: "milestones",
        icon: <ClipboardCheck className="size-5" />,
        title: `Validate ${pendingSubmissions.length} milestone submission${pendingSubmissions.length === 1 ? "" : "s"}`,
        description: "Signing off the final milestone releases their incubation certificate.",
        to: "/mentor",
      },"""
new_milestone_action_str = """      pendingSubmissions.length > 0 && {
        key: "milestones",
        icon: <ClipboardCheck className="size-5" />,
        title: `Validate ${pendingSubmissions.length} milestone submission${pendingSubmissions.length === 1 ? "" : "s"}`,
        description: "Signing off the final milestone releases their incubation certificate.",
        onClick: () => document.getElementById("milestones-section")?.scrollIntoView({ behavior: "smooth" }),
      },"""
content = content.replace(milestone_action_str, new_milestone_action_str)

# Add id to milestones section
content = content.replace(
    '<section className="mt-8">\n        <SectionTitle\n          title="Milestones to validate"',
    '<section id="milestones-section" className="mt-8">\n        <SectionTitle\n          title="Milestones to validate"'
)


with open("src/pages/dashboard/MentorDashboard.tsx", "w", encoding="utf-8") as f:
    f.write(content)

