import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('import { ViewGroupModal } from "./ViewGroupModal";', 'import { ViewGroupModal } from "./ViewGroupModal";\nimport { ErrorBoundary } from "@/components/ErrorBoundary";')

old_modal = '''      {viewGroup && (
        <ViewGroupModal group={viewGroup} onClose={() => setViewGroup(null)} />
      )}'''

new_modal = '''      {viewGroup && (
        <ErrorBoundary>
          <ViewGroupModal group={viewGroup} onClose={() => setViewGroup(null)} />
        </ErrorBoundary>
      )}'''

content = content.replace(old_modal, new_modal)

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
