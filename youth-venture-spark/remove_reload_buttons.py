import os

# Files that use ReloadButton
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
        with open(file_path, "r") as f:
            content = f.read()
            
        # Instead of parsing the exact JSX which varies, we can just replace the <ReloadButton ... /> with nothing!
        import re
        content = re.sub(r'<ReloadButton[^>]*/>', '', content)
        
        # Also remove imports to clean up
        content = re.sub(r'import\s+\{?\s*ReloadButton\s*\}?\s+from\s+[^;]+;', '', content)
        
        with open(file_path, "w") as f:
            f.write(content)
            
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
