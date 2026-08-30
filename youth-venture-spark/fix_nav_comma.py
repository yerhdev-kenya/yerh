import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace("  });\n},\n  });\n}", "  });\n}")

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
