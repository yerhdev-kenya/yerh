import { useMemo, useState } from "react";
import { SectionTitle, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAllNavItems,
  useCreateNavItem,
  useUpdateNavItem,
  useDeleteNavItem,
  useReorderNavItem,
  usePermissionNames,
} from "@/hooks/useNav";
import { NAV_ICON_NAMES, resolveNavIcon, type NavIconName } from "@/components/layout/nav-icons";
import type { NavGroup, NavItemRow } from "@/lib/rows";
import { ArrowUp, ArrowDown, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

const GROUPS: { value: NavGroup; label: string }[] = [
  { value: "entrepreneur", label: "Entrepreneur" },
  { value: "mentor", label: "Mentor" },
  { value: "complementor", label: "Complementor" },
  { value: "admin", label: "Admin" },
  { value: "content_manager", label: "Content Manager" },
];

const NONE = "__none__";

const EMPTY_NEW_ITEM = { path: "", label: "", icon: NAV_ICON_NAMES[0], permission: NONE };

export function NavigationEditor() {
  const { data: items = [], isLoading } = useAllNavItems();
  const { data: permissions = [] } = usePermissionNames();
  const createItem = useCreateNavItem();
  const updateItem = useUpdateNavItem();
  const deleteItem = useDeleteNavItem();
  const reorderItem = useReorderNavItem();

  const [group, setGroup] = useState<NavGroup>("entrepreneur");
  const [newItem, setNewItem] = useState(EMPTY_NEW_ITEM);

  const groupItems = useMemo(
    () => items.filter((i) => i.nav_group === group).sort((a, b) => a.order_index - b.order_index),
    [items, group],
  );

  const handleAdd = () => {
    if (!newItem.path.trim() || !newItem.label.trim()) {
      toast.error("Path and label are both required.");
      return;
    }
    const nextOrder = groupItems.length ? Math.max(...groupItems.map((i) => i.order_index)) + 1 : 0;
    createItem.mutate(
      {
        nav_group: group,
        path: newItem.path.trim(),
        label: newItem.label.trim(),
        icon: newItem.icon,
        permission: newItem.permission === NONE ? null : newItem.permission,
        order_index: nextOrder,
      },
      {
        onSuccess: () => {
          toast.success("Nav item added");
          setNewItem(EMPTY_NEW_ITEM);
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };

  const move = (item: NavItemRow, direction: "up" | "down") => {
    const idx = groupItems.findIndex((i) => i.id === item.id);
    const neighborIdx = direction === "up" ? idx - 1 : idx + 1;
    const neighbor = groupItems[neighborIdx];
    if (!neighbor) return;
    reorderItem.mutate({ a: item, b: neighbor }, { onError: (e) => toast.error(e.message) });
  };

  return (
    <div className="card-soft p-6">
      <SectionTitle
        title="Navigation"
        subtitle="What each sidebar shows, per role — add, reorder or retire an entry without a code change."
      />

      <div className="flex flex-wrap gap-1.5 mb-4">
        {GROUPS.map((g) => (
          <button
            key={g.value}
            onClick={() => setGroup(g.value)}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              group === g.value
                ? "border-gold bg-gold/15 text-navy"
                : "border-border text-muted-foreground hover:border-navy/30"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : groupItems.length === 0 ? (
        <EmptyHint>No nav items for this group yet.</EmptyHint>
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border">
          {groupItems.map((item, idx) => {
            const Icon = resolveNavIcon(item.icon);
            return (
              <div key={item.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => move(item, "up")}
                    disabled={idx === 0 || reorderItem.isPending}
                    className="text-muted-foreground hover:text-navy disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    onClick={() => move(item, "down")}
                    disabled={idx === groupItems.length - 1 || reorderItem.isPending}
                    className="text-muted-foreground hover:text-navy disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                </div>

                <Icon className="size-5 shrink-0 text-navy" />

                <Input
                  value={item.label}
                  onChange={(e) => updateItem.mutate({ id: item.id, label: e.target.value })}
                  className="h-8 w-40"
                />
                <Input
                  value={item.path}
                  onChange={(e) => updateItem.mutate({ id: item.id, path: e.target.value })}
                  className="h-8 w-44 font-mono text-xs"
                />

                <Select
                  value={item.icon}
                  onValueChange={(v) => updateItem.mutate({ id: item.id, icon: v })}
                >
                  <SelectTrigger className="h-8 w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NAV_ICON_NAMES.map((name) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={item.permission ?? NONE}
                  onValueChange={(v) =>
                    updateItem.mutate({ id: item.id, permission: v === NONE ? null : v })
                  }
                >
                  <SelectTrigger className="h-8 w-44">
                    <SelectValue placeholder="Always visible" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>Always visible</SelectItem>
                    {permissions.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="ml-auto flex items-center gap-3">
                  <Switch
                    checked={item.is_active}
                    onCheckedChange={(v) => updateItem.mutate({ id: item.id, is_active: v })}
                  />
                  <button
                    onClick={() => {
                      if (confirm(`Remove "${item.label}" from the ${group} nav?`)) {
                        deleteItem.mutate(item.id, { onError: (e) => toast.error(e.message) });
                      }
                    }}
                    className="text-muted-foreground hover:text-rose-500"
                    title="Delete"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-2 rounded-lg bg-surface p-3">
        <Input
          placeholder="Label"
          value={newItem.label}
          onChange={(e) => setNewItem((f) => ({ ...f, label: e.target.value }))}
          className="h-9 w-40"
        />
        <Input
          placeholder="/path"
          value={newItem.path}
          onChange={(e) => setNewItem((f) => ({ ...f, path: e.target.value }))}
          className="h-9 w-44 font-mono text-xs"
        />
        <Select
          value={newItem.icon}
          onValueChange={(v) => setNewItem((f) => ({ ...f, icon: v as NavIconName }))}
        >
          <SelectTrigger className="h-9 w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {NAV_ICON_NAMES.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={newItem.permission}
          onValueChange={(v) => setNewItem((f) => ({ ...f, permission: v }))}
        >
          <SelectTrigger className="h-9 w-44">
            <SelectValue placeholder="Always visible" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Always visible</SelectItem>
            {permissions.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button size="sm" onClick={handleAdd} disabled={createItem.isPending}>
          <Plus className="size-4" /> Add to {GROUPS.find((g) => g.value === group)?.label}
        </Button>
      </div>
    </div>
  );
}
