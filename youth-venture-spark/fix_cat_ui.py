import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

card_search = '<div key={c.id} onClick={() => setViewCat(c)} className="border border-border p-4 rounded-md flex flex-col justify-between cursor-pointer hover:border-navy hover:shadow-md hover:-translate-y-1 transition-all duration-200">'
card_replace = '<div key={c.id} onClick={() => setViewCat(c)} className="border border-border p-4 rounded-md flex flex-col justify-between cursor-pointer hover:border-navy hover:shadow-md hover:-translate-y-1 transition-all duration-200 bg-gradient-to-br from-white to-muted/20 relative overflow-hidden group">'

if card_search in content:
    content = content.replace(card_search, card_replace)
else:
    # Maybe it doesn't have the onClick or hover classes yet
    old_card = '<div key={c.id} onClick={() => setViewCat(c)} className="border border-border p-4 rounded-md flex flex-col justify-between">'
    content = content.replace(old_card, card_replace)

title_search = '<h4 className="font-bold text-navy uppercase">{c.name}</h4>'
title_replace = '<div className="flex items-center gap-2 mb-2"><Folder className="size-5 text-navy/70 group-hover:text-navy transition-colors fill-navy/10" /><h4 className="font-bold text-navy uppercase tracking-wider">{c.name}</h4></div>'

if title_search in content:
    content = content.replace(title_search, title_replace)

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)
