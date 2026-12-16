import { useState } from "react";
import { useGroups } from "@/hooks/useGroups";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Loader2, Pencil, Folder, Layers, Search } from "lucide-react";

export function AdminGroupCategoriesTab() {
  const { getCategories, createCategory, deleteCategory, updateCategory } = useGroups();
  const { data: categories, isLoading } = getCategories;
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCat, setNewCat] = useState({ name: "", description: "" });
  const [editCat, setEditCat] = useState<any>(null);
  const [viewCat, setViewCat] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: groups } = useGroups().getGroups;
  const filteredCategories =
    categories?.filter(
      (c: any) =>
        !searchQuery ||
        c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const handleCreate = async () => {
    await createCategory.mutateAsync(newCat);
    setIsCreateOpen(false);
    setNewCat({ name: "", description: "" });
  };

  const handleEdit = () => {
    updateCategory.mutate(
      { id: editCat.id, updates: { name: editCat.name, description: editCat.description } },
      { onSuccess: () => setEditCat(null) },
    );
  };

  const handleDelete = (id: string) => {
    if (
      confirm("Are you sure you want to delete this category? Make sure no groups belong to it!")
    ) {
      deleteCategory.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-navy">Group Categories</h2>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-navy text-white hover:bg-navy/90"
          >
            Create Category
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map((c: any) => (
              <div
                key={c.id}
                onClick={() => setViewCat(c)}
                className="bg-white border border-border/60 p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:border-navy hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 relative group"
              >
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-navy hover:bg-navy/5 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditCat(c);
                    }}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(c.id);
                    }}
                    disabled={deleteCategory.isPending}
                  >
                    {deleteCategory.isPending ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </Button>
                </div>

                <div className="relative mb-5 mt-4">
                  <Folder className="size-16 text-navy fill-gold transition-transform group-hover:scale-110 duration-300 drop-shadow-sm" />
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-white mt-1.5 drop-shadow-md">
                    {groups?.filter((g: any) => g.category_id === c.id).length || 0}
                  </span>
                </div>

                <h4 className="font-bold text-navy uppercase tracking-widest text-sm mb-1.5">
                  {c.name}
                </h4>
                <p className="text-xs text-muted-foreground line-clamp-2 max-w-[200px] mb-6 min-h-[32px]">
                  {c.description || "No description"}
                </p>

                <div className="text-[11px] font-bold text-navy flex items-center gap-1 group-hover:text-gold transition-colors mt-auto tracking-wider uppercase">
                  View Groups &rarr;
                </div>
              </div>
            ))}
          </div>
          {filteredCategories.length === 0 && (
            <div className="text-center text-muted-foreground py-8 border border-dashed border-border rounded-md">
              No categories found. Create one to get started.
            </div>
          )}
        </div>
      )}

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Category</DialogTitle>
            <DialogDescription>
              Define a new type of group (e.g. Cohort, Club, University).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                placeholder="e.g. Cohort"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Input
                value={newCat.description}
                onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!newCat.name || createCategory.isPending}>
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!editCat} onOpenChange={(open) => !open && setEditCat(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          {editCat && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={editCat.name}
                  onChange={(e) => setEditCat({ ...editCat, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Input
                  value={editCat.description || ""}
                  onChange={(e) => setEditCat({ ...editCat, description: e.target.value })}
                />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditCat(null)}>
              Cancel
            </Button>
            <Button onClick={handleEdit} disabled={!editCat?.name || updateCategory.isPending}>
              {updateCategory.isPending ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!viewCat} onOpenChange={(open) => !open && setViewCat(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Folder className="size-6 text-navy fill-navy/10" />
              {viewCat?.name} Category
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">
              Groups inside this category
            </h3>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {groups?.filter((g: any) => g.category_id === viewCat?.id).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md bg-muted/30">
                  No groups have been created in this category yet.
                </div>
              ) : (
                groups
                  ?.filter((g: any) => g.category_id === viewCat?.id)
                  .map((g: any) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between p-3 border rounded-md bg-white hover:border-navy transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-navy/10 p-2 rounded-md">
                          <Layers className="size-4 text-navy" />
                        </div>
                        <div>
                          <div className="font-bold text-navy">{g.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {g.description || "No description provided"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
