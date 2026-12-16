import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle, DynamicActionButton, DocumentUploadField } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2, ArrowLeft, Save, Mail, MailX, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import { useAuth } from "@/app/auth-context";

export default function AdminOpportunityEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [createAnnouncement, setCreateAnnouncement] = useState(false);
  const [initialOppState, setInitialOppState] = useState<{
    status: string;
    send_broadcast_email: boolean;
  } | null>(null);

  const [formData, setFormData] = useState<any>({
    title: "",
    slug: "",
    summary: "",
    description_md: "",
    category: "",
    organizer_name: "YERH",
    cover_image_url: "",
    opportunity_type: "external",
    capture_mode: "none",
    status: "draft",
    is_featured: false,
    send_broadcast_email: false,
    external_url: "",
    deadline_at: "",
    is_rolling: false,
  });

  const { isLoading } = useQuery({
    queryKey: ["admin_opportunity", id],
    queryFn: async () => {
      if (isNew) return null;
      const { data, error } = await (supabase
        .from("opportunities" as any)
        .select("*")
        .eq("id", id)
        .single() as any);
      if (error) throw error;

      // format date for local input
      const formatted = { ...data, send_broadcast_email: Boolean(data?.send_broadcast_email) };
      if (formatted.deadline_at) {
        formatted.deadline_at = new Date(formatted.deadline_at).toISOString().slice(0, 16);
      }
      setFormData(formatted);
      setInitialOppState({
        status: formatted.status ?? "draft",
        send_broadcast_email: Boolean(formatted.send_broadcast_email),
      });
      return data;
    },
    enabled: !isNew,
  });

  const willSendBroadcastNow =
    formData.status === "published" &&
    Boolean(formData.send_broadcast_email) &&
    (isNew || initialOppState?.status !== "published" || !initialOppState?.send_broadcast_email);

  const saveMutation = useMutation({
    mutationFn: async (dataToSave: any) => {
      const payload = { ...dataToSave };
      if (!payload.deadline_at) payload.deadline_at = null;
      else payload.deadline_at = new Date(payload.deadline_at).toISOString();

      payload.description = payload.description_md || "";

      // Always mark opportunities created/updated via Admin CMS as approved
      payload.approval_status = "approved";
      // Login-only application model: never gate with an email-typing dialog
      payload.capture_mode = "none";
      payload.send_broadcast_email = Boolean(payload.send_broadcast_email);
      delete payload.broadcast_email_sent_at;

      if (payload.status === "published") {
        if (!payload.published_at) payload.published_at = new Date().toISOString();
        if (!payload.deadline_at && !payload.is_rolling) {
          payload.is_rolling = true;
        }
        if (payload.opportunity_type === "external" && !payload.external_url) {
          payload.external_url = "#";
        }
      } else if (payload.status === "closed" && !payload.closed_at) {
        payload.closed_at = new Date().toISOString();
      }

      if (isNew) {
        if (!payload.slug) payload.slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const { error } = await (supabase.from("opportunities" as any).insert([payload]) as any);
        if (error) {
          if (error.message?.includes("row-level security")) {
            throw new Error(
              "Permission denied. Your account may not have the required admin role to create opportunities.",
            );
          }
          throw error;
        }
      } else {
        const { error } = await (supabase
          .from("opportunities" as any)
          .update(payload)
          .eq("id", id as string) as any);
        if (error) {
          if (error.message?.includes("row-level security")) {
            throw new Error(
              "Permission denied. Your account may not have the required admin role to edit opportunities.",
            );
          }
          throw error;
        }
      }

      if (createAnnouncement) {
        try {
          const expiresObj = new Date();
          if (payload.deadline_at) {
            expiresObj.setTime(new Date(payload.deadline_at).getTime());
          } else {
            expiresObj.setDate(expiresObj.getDate() + 7);
          }

          const { data: existing } = await supabase
            .from("announcements")
            .select("id")
            .eq("title", payload.title)
            .maybeSingle();

          if (existing) {
            await supabase
              .from("announcements")
              .update({
                body: payload.summary || payload.title,
                is_active: payload.status === "published",
                expires_at: expiresObj.toISOString(),
              })
              .eq("id", existing.id);
          } else if (payload.status === "published") {
            await supabase.from("announcements").insert({
              title: payload.title,
              body: payload.summary || payload.title,
              audience: "all",
              created_by: user?.id,
              is_active: true,
              expires_at: expiresObj.toISOString(),
            });
          }
        } catch (annErr) {
          console.warn("Announcement creation note:", annErr);
        }
      }

      return { willBroadcast: willSendBroadcastNow };
    },
    onSuccess: (result) => {
      toast.success(
        isNew
          ? result?.willBroadcast
            ? "Opportunity created and broadcast email queued!"
            : "Opportunity created (no bulk emails sent)."
          : result?.willBroadcast
            ? "Opportunity updated and broadcast email queued!"
            : "Opportunity updated (no bulk emails sent).",
      );
      queryClient.invalidateQueries({ queryKey: ["admin_opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });

      navigate("/admin/opportunities");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save opportunity. Please check the fields.");
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev: any) => {
      const next = { ...prev, [name]: val };
      if (name === "title" && isNew) {
        const autoSlug = (val as string)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        if (
          !prev.slug ||
          prev.slug ===
            prev.title
              ?.toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")
        ) {
          next.slug = autoSlug;
        }
      }
      return next;
    });
  };

  return (
    <AppShell>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin/opportunities")}>
          <ArrowLeft className="size-5" />
        </Button>
        <div>
          <SectionTitle title={isNew ? "Create Opportunity" : "Edit Opportunity"} />
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
          <div className="card-soft p-6 space-y-6">
            <h3 className="font-display text-xl text-navy border-b border-border pb-2">
              Basic Info
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label>Title *</Label>
                <Input name="title" value={formData.title} onChange={handleChange} required />
              </div>

              <div className="space-y-2">
                <Label>Slug (URL) *</Label>
                <Input
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  placeholder="e.g. 2026-fellowship"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Organizer Name *</Label>
                <Input
                  name="organizer_name"
                  value={formData.organizer_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Category</Label>
                <Input
                  name="category"
                  list="opportunity-category-suggestions"
                  value={formData.category || ""}
                  onChange={handleChange}
                  placeholder="e.g. Grant, Fellowship, Hackathon, Accelerator, Competition..."
                />
                <datalist id="opportunity-category-suggestions">
                  <option value="Grant" />
                  <option value="Fellowship" />
                  <option value="Hackathon" />
                  <option value="Competition" />
                  <option value="Accelerator" />
                  <option value="Incubation" />
                  <option value="Summit & Event" />
                  <option value="Scholarship" />
                  <option value="Internship" />
                </datalist>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Summary (160 chars) *</Label>
                <Textarea
                  name="summary"
                  value={formData.summary || ""}
                  onChange={handleChange}
                  rows={2}
                  required
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Full Description (Markdown) *</Label>
                <div
                  data-color-mode="light"
                  className="border border-border rounded-md overflow-hidden"
                >
                  <MDEditor
                    value={formData.description_md || ""}
                    onChange={(val) =>
                      setFormData((prev: any) => ({ ...prev, description_md: val || "" }))
                    }
                    height={400}
                    preview="edit"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card-soft p-6 space-y-6">
            <h3 className="font-display text-xl text-navy border-b border-border pb-2">
              Details & Rules
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Deadline</Label>
                <Input
                  name="deadline_at"
                  type="datetime-local"
                  value={formData.deadline_at || ""}
                  onChange={handleChange}
                  disabled={formData.is_rolling}
                />
              </div>

              <div className="flex items-center gap-2 pt-8">
                <input
                  type="checkbox"
                  id="is_rolling"
                  name="is_rolling"
                  checked={formData.is_rolling}
                  onChange={handleChange}
                  className="rounded"
                />
                <Label htmlFor="is_rolling">Rolling Basis (No deadline)</Label>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>External URL / Application Link</Label>
                <Input
                  name="external_url"
                  value={formData.external_url || ""}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="draft">Draft (Private / Not visible publicly)</option>
                  <option value="published">Published (Live in public directory)</option>
                  <option value="closed">Closed (Applications ended)</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>Application Flow</Label>
                <div className="rounded-md border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-xs text-emerald-900">
                  <span className="font-semibold">Signed-in 1-Click Apply:</span> Anyone can read
                  details; users only need to be signed in to apply (card clicks &amp; apply clicks
                  are tracked automatically).
                </div>
              </div>

              <div className="flex items-center gap-2 pt-8">
                <input
                  type="checkbox"
                  id="is_featured"
                  name="is_featured"
                  checked={formData.is_featured}
                  onChange={handleChange}
                  className="rounded"
                />
                <Label htmlFor="is_featured">Feature on Directory</Label>
              </div>

              <div className="md:col-span-2 rounded-xl border border-border bg-slate-50/80 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Label
                        htmlFor="send_broadcast_email"
                        className="text-sm font-semibold text-navy cursor-pointer flex items-center gap-1.5"
                      >
                        {formData.send_broadcast_email ? (
                          <Mail className="size-4 text-amber-600" />
                        ) : (
                          <MailX className="size-4 text-slate-500" />
                        )}
                        Broadcast Email to All Users
                      </Label>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          formData.send_broadcast_email
                            ? formData.status === "published" && !willSendBroadcastNow
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-900"
                            : "bg-slate-200/80 text-slate-700"
                        }`}
                      >
                        {!formData.send_broadcast_email
                          ? "OFF · No bulk emails"
                          : willSendBroadcastNow
                            ? "ON · Will email all users"
                            : formData.status !== "published"
                              ? "ON · Armed for publish"
                              : "ON · Already sent"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Keep OFF by default to stay within your Brevo free tier limit (300
                      emails/day). In-app dashboard notifications still show automatically when
                      published.
                    </p>
                  </div>
                  <Switch
                    id="send_broadcast_email"
                    checked={Boolean(formData.send_broadcast_email)}
                    onCheckedChange={(checked) =>
                      setFormData((prev: any) => ({ ...prev, send_broadcast_email: checked }))
                    }
                  />
                </div>

                {willSendBroadcastNow && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                    <AlertTriangle className="size-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>
                      Saving will queue a broadcast email for every opted-in user on the platform.
                      Only enable this when you have enough daily Brevo email quota.
                    </span>
                  </div>
                )}

                {formData.broadcast_email_sent_at && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>
                      Last broadcast email queued on{" "}
                      {new Date(formData.broadcast_email_sent_at).toLocaleString()}.
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2 pt-4">
                <DocumentUploadField
                  label="Cover Image"
                  scope="cms"
                  acceptType="image"
                  value={formData.cover_image_url}
                  onChange={(path) =>
                    setFormData((prev: any) => ({ ...prev, cover_image_url: path }))
                  }
                  hint="Upload an image (PNG, JPG) or provide a URL directly below."
                />
                <Input
                  name="cover_image_url"
                  value={formData.cover_image_url || ""}
                  onChange={handleChange}
                  placeholder="Or enter image URL https://..."
                  className="mt-2"
                />
                {formData.cover_image_url && (
                  <div className="mt-4 rounded-md overflow-hidden border border-border w-64 h-36 bg-muted relative">
                    <img
                      src={formData.cover_image_url}
                      alt="Cover preview"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="createAnnouncement"
                checked={createAnnouncement}
                onChange={(e) => setCreateAnnouncement(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="createAnnouncement" className="cursor-pointer">
                Also create a 3-day public announcement
              </Label>
            </div>
            <div className="flex justify-end gap-4">
              <Button variant="outline" onClick={() => navigate("/admin/opportunities")}>
                Cancel
              </Button>
              <DynamicActionButton
                onClick={() => saveMutation.mutate(formData)}
                disabled={saveMutation.isPending || !formData.title?.trim()}
              >
                {saveMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin mr-2" />
                ) : (
                  <Save className="size-4 mr-2" />
                )}
                {isNew ? "Create Opportunity" : "Save Changes"}
              </DynamicActionButton>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
