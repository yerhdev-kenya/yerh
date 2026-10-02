import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle, Pill, EmptyHint, DynamicActionButton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Edit2, Trash2, Eye, EyeOff, Loader2, Building2, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function AdminOpportunitiesList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deletingOpp, setDeletingOpp] = useState<any | null>(null);

  const { data: opportunities, isLoading } = useQuery({
    queryKey: ["admin_opportunities"],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("opportunities" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);
      if (error) throw error;
      return data as any[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("opportunities").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Opportunity deleted.");
      queryClient.invalidateQueries({ queryKey: ["admin_opportunities"] });
      setDeletingOpp(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete opportunity.");
      setDeletingOpp(null);
    }
  });

  const togglePublishMutation = useMutation({
    mutationFn: async ({ id, currentStatus }: { id: string; currentStatus: string }) => {
      const newStatus = currentStatus === "published" ? "draft" : "published";
      const updates: any = { status: newStatus };
      if (newStatus === "published") {
        updates.published_at = new Date().toISOString();
      }
      const { error } = await supabase.from("opportunities").update(updates).eq("id", id);
      if (error) throw error;
      return newStatus;
    },
    onSuccess: (newStatus) => {
      toast.success(newStatus === "published" ? "Opportunity published to the public directory!" : "Opportunity reverted to draft.");
      queryClient.invalidateQueries({ queryKey: ["admin_opportunities"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Cannot publish. Ensure title and deadline (or rolling basis) are set.");
    }
  });

  return (
    <AppShell>
      <div className="flex items-center justify-between mb-8">
        <div>
          <SectionTitle title="Opportunities CMS" />
        </div>
        <Link to="/admin/opportunities/new">
          <DynamicActionButton className="px-4 py-2 font-bold h-10">
            <Plus className="size-4 mr-2" />
            New Opportunity
          </DynamicActionButton>
        </Link>
      </div>

      <div className="card-soft p-5">
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        ) : !opportunities?.length ? (
          <EmptyHint>
            <div className="flex flex-col items-center">
              <Building2 className="size-8 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-navy">No opportunities found</h3>
              <p className="text-sm text-muted-foreground mt-2 text-center max-w-sm">Create your first opportunity to feature it on the public directory.</p>
            </div>
          </EmptyHint>
        ) : (
          <div className="divide-y divide-border/60">
            {opportunities.map((opp) => (
              <div key={opp.id} className="py-4 flex flex-col md:flex-row gap-4 justify-between group">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-display font-semibold text-navy text-lg">{opp.title}</h3>
                    {opp.status === "published" ? (
                      <Pill tone="success" className="text-[10px]">Published</Pill>
                    ) : opp.status === "closed" ? (
                      <Pill tone="warning" className="text-[10px]">Closed</Pill>
                    ) : (
                      <Pill tone="default" className="text-[10px]">Draft</Pill>
                    )}
                    {opp.is_featured && <Pill tone="gold" className="text-[10px]">Featured</Pill>}
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mt-2">
                    <span className="flex items-center gap-1">
                      <Building2 className="size-3.5" />
                      {opp.organizer_name}
                    </span>
                    {(opp.deadline_at || opp.is_rolling) && (
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3.5" />
                        {opp.is_rolling ? "Rolling" : `Due ${new Date(opp.deadline_at).toLocaleDateString()}`}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => togglePublishMutation.mutate({ id: opp.id, currentStatus: opp.status })}
                    className="h-9 px-3 text-xs"
                    disabled={togglePublishMutation.isPending}
                  >
                    {opp.status === "published" ? (
                      <>
                        <EyeOff className="size-4 text-amber-600 mr-2" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="size-4 text-emerald-600 mr-2" /> Publish
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/admin/opportunities/${opp.id}`)}
                    className="h-9 px-3 text-xs"
                  >
                    <Edit2 className="size-4 mr-2" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeletingOpp(opp)}
                    className="h-9 px-3 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={!!deletingOpp} onOpenChange={(open) => !open && setDeletingOpp(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Opportunity?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deletingOpp?.title}&rdquo;? This will permanently remove it and all related interests and campaign data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deletingOpp.id)}
              className="bg-rose-600 text-white hover:bg-rose-700"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
