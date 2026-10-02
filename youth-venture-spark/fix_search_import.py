import re

with open("src/pages/admin/AdminApprovalsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('import { CheckCircle } from "lucide-react";', 'import { CheckCircle, Search } from "lucide-react";')

with open("src/pages/admin/AdminApprovalsTab.tsx", "w") as f:
    f.write(content)
