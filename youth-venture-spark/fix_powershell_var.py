import re

with open("src/components/layout/AppTopbar.tsx", "r") as f:
    content = f.read()

bad_refresh = '<RefreshCw className={size-4 } />'
good_refresh = '<RefreshCw className={`size-4 ${isRefreshing ? "animate-spin text-navy" : ""}`} />'

content = content.replace(bad_refresh, good_refresh)

with open("src/components/layout/AppTopbar.tsx", "w") as f:
    f.write(content)
