import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Change the label to Site Content in the toNavItem mapper (which isn't there, I need to check where it maps)
# Let's check the map part
