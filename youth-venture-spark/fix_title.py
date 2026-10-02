import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('<h2 className="text-xl font-bold text-navy">Groups & Cohorts</h2>', '<h2 className="text-xl font-bold text-navy">CLUBS/COHORTS/UNIVERSITIES/HUBS</h2>')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
