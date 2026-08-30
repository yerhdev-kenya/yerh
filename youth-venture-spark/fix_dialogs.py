import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

missing_dialogs = """      </Tabs>
      <PostEditorDialog post={editorTarget} onClose={() => setEditorTarget(null)} />
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteTarget?.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>"""

content = content.replace("      </Tabs>\n    </AppShell>", missing_dialogs)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
