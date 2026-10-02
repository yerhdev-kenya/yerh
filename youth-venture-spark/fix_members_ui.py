import re

with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

# Map members to include profile data from allUsers
map_logic = '''  // Filter out users who are already in the group
  const memberUserIds = new Set(members?.map((m: any) => m.user_id) || []);
  
  // Enhance members with profile data from allUsers
  const enhancedMembers = members?.map((m: any) => ({
    ...m,
    profiles: allUsers?.find((u: any) => u.id === m.user_id) || m.profiles
  })) || [];'''

content = content.replace('  // Filter out users who are already in the group\n  const memberUserIds = new Set(members?.map((m: any) => m.user_id) || []);', map_logic)

content = content.replace('{members?.map((m: any) => (', '{enhancedMembers.map((m: any) => (')

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
