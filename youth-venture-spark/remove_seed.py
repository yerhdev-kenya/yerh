import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Remove the handleSeedDummy function
content = re.sub(r'  const handleSeedDummy = async \(\) => \{.*?\n  };\n\n', '', content, flags=re.DOTALL)

# Remove the Seed button
seed_button = """          <Button
            size="sm"
            variant="secondary"
            onClick={handleSeedDummy}
            className="mr-2"
          >
            <Plus className="size-4 mr-2" /> Seed 3 Test Posts
          </Button>
"""
content = content.replace(seed_button, "")

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
