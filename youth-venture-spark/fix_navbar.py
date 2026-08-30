import re

with open("src/components/layout/Navbar.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace('{ label: "How it works", href: "/#how" }', '{ label: "How it works", href: "/how-it-works" }')

with open("src/components/layout/Navbar.tsx", "w", encoding="utf-8") as f:
    f.write(content)
