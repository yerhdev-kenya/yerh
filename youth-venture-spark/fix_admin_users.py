import re

with open("src/pages/admin/AdminUsers.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Fix the ternary bracket
content = content.replace('        </div>\n      </div>}\n    </AppShell>', '        </div>}\n      </div>\n    </AppShell>')

with open("src/pages/admin/AdminUsers.tsx", "w", encoding="utf-8") as f:
    f.write(content)
