import re

with open("src/components/layout/AppTopbar.tsx", "r") as f:
    content = f.read()

new_button = '''            {user && (
              <button
                onClick={async () => {
                  setIsRefreshing(true);
                  await queryClient.invalidateQueries();
                  setTimeout(() => setIsRefreshing(false), 800);
                }}
                title="Refresh data"
                className="hidden sm:flex items-center justify-center gap-2 px-3 py-1.5 h-9 rounded-md border border-input bg-white text-sm font-medium text-navy hover:bg-navy/5 hover:text-navy hover:border-navy/30 transition-all cursor-pointer shadow-sm disabled:opacity-70 disabled:cursor-wait"
                disabled={isRefreshing}
              >
                <RefreshCw className={size-4 } />
                {isRefreshing ? "Refreshing..." : "Refresh"}
              </button>
            )}'''

# We'll use a regex that matches from {user && ( ... down to )} covering the RefreshCw block
content = re.sub(
    r'\{user && \(\s*<button.*?setIsRefreshing\(true\).*?<RefreshCw.*?</button>\s*\)\}',
    new_button,
    content,
    flags=re.DOTALL
)

with open("src/components/layout/AppTopbar.tsx", "w") as f:
    f.write(content)
