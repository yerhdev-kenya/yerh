import re

with open("src/components/admin/LivePreview.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    '<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">',
    '<div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-2 border-b border-border px-4 py-2.5">'
)
content = content.replace(
    '<div className="flex items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border">',
    '<div className="flex flex-wrap items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border">'
)
content = content.replace(
    '<div className="flex items-center gap-2">',
    '<div className="flex flex-wrap items-center gap-2">'
)

with open("src/components/admin/LivePreview.tsx", "w", encoding="utf-8") as f:
    f.write(content)
