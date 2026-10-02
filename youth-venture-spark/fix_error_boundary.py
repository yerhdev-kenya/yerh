import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('{viewGroup && <ViewGroupModal group={viewGroup} onClose={() => setViewGroup(null)} />}', '{viewGroup && <ErrorBoundary><ViewGroupModal group={viewGroup} onClose={() => setViewGroup(null)} /></ErrorBoundary>}')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
