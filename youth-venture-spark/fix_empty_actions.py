import os
import re

files = [
    "src/pages/admin/AdminApprovals.tsx",
    "src/pages/admin/AdminMarketplace.tsx",
    "src/pages/admin/AdminMentorship.tsx",
    "src/pages/dashboard/EntrepreneurDashboard.tsx",
    "src/pages/dashboard/EntrepreneurIncubation.tsx",
    "src/pages/marketplace/Marketplace.tsx",
    "src/pages/network/Network.tsx",
    "src/pages/projects/Projects.tsx"
]

for file_path in files:
    try:
        if not os.path.exists(file_path):
            continue
            
        with open(file_path, "r") as f:
            content = f.read()
            
        # Replace empty actions block: actions={\s*} with nothing
        content = re.sub(r'actions=\{\s*\}', '', content)
        
        # Also just in case there's something like actions={  } left over
        content = re.sub(r'actions=\{\s*null\s*\}', '', content)
        
        with open(file_path, "w") as f:
            f.write(content)
            
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
