import re

with open('src/components/events/EventListingCard.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

replacement = """export function formatEventDate(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "Date to be confirmed";
  const timeFormatter = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) {
    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}, ${timeFormatter.format(start)}`;
  }
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { day: "numeric", year: "numeric" })}, ${timeFormatter.format(start)}`;
  }
  return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}, ${timeFormatter.format(start)}`;
}

/**"""

content = re.sub(r'export function formatEventDate.*?/\*\*', replacement, content, flags=re.DOTALL)

with open('src/components/events/EventListingCard.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
