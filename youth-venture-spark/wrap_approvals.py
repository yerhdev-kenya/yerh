import re

with open("src/pages/admin/AdminUsers.tsx", "r") as f:
    content = f.read()

# Make sure ErrorBoundary is imported
if "import { ErrorBoundary }" not in content:
    content = content.replace('import { AdminApprovalsTab } from "./AdminApprovalsTab";', 'import { AdminApprovalsTab } from "./AdminApprovalsTab";\nimport { ErrorBoundary } from "@/components/ErrorBoundary";')

# Wrap AdminApprovalsTab
content = content.replace('<AdminApprovalsTab />', '<ErrorBoundary><AdminApprovalsTab /></ErrorBoundary>')

with open("src/pages/admin/AdminUsers.tsx", "w") as f:
    f.write(content)
