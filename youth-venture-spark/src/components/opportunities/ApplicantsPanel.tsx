import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EmptyHint } from "@/components/shared";
import { Star, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  useOpportunityApplications,
  useUpdateApplicationStatus,
  useRevealApplicantContact,
  type OpportunityApplicationWithParties,
} from "@/hooks/useComplementors";
import type { Opportunity, OpportunityApplication } from "@/lib/rows";

export function statusToneClass(status: string) {
  switch (status) {
    case "shortlisted":
      return "bg-blue-100 text-blue-700";
    case "awarded":
      return "bg-emerald-100 text-emerald-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "under_review":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

/** COM-005: reveals the applicant's phone once they've shared it — gated server-side. */
export function ContactCell({ app }: { app: OpportunityApplicationWithParties }) {
  const reveal = useRevealApplicantContact();
  const [phone, setPhone] = useState<string | null>(null);

  if (!app.contact_shared_at) {
    return <span className="text-xs text-muted-foreground">Not shared</span>;
  }
  if (phone) {
    return <span className="text-sm font-medium text-navy">{phone}</span>;
  }
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 text-xs text-navy hover:bg-navy/5"
      disabled={reveal.isPending}
      onClick={() =>
        reveal.mutate(app.id, {
          onSuccess: (value) => setPhone(value || "—"),
          onError: (err) =>
            toast.error(err instanceof Error ? err.message : "Could not reveal contact."),
        })
      }
    >
      {reveal.isPending ? "Revealing..." : "Reveal contact"}
    </Button>
  );
}

/** Applicant pipeline for a single opportunity, loaded only when its card is expanded. */
export function ApplicantsPanel({ opportunity }: { opportunity: Opportunity }) {
  const { data: applications, isLoading } = useOpportunityApplications(opportunity.id);
  const updateStatus = useUpdateApplicationStatus();

  const apps = applications ?? [];

  function setStatus(id: string, status: OpportunityApplication["status"]) {
    updateStatus.mutate(
      { id, status },
      {
        onSuccess: () => toast.success("Application updated."),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update this application."),
      },
    );
  }

  if (isLoading) return <p className="text-sm text-muted-foreground py-4">Loading applicants...</p>;
  if (apps.length === 0) return <EmptyHint>No applications yet for this opportunity.</EmptyHint>;

  return (
    <div className="bg-white rounded-xl border border-border overflow-x-auto mt-4">
      <table className="w-full text-sm text-left">
        <thead className="bg-surface text-navy font-semibold border-b border-border">
          <tr>
            <th className="px-4 py-3">Venture</th>
            <th className="px-4 py-3">Applicant</th>
            <th className="px-4 py-3">Contact</th>
            <th className="px-4 py-3">Applied</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {apps.map((app) => (
            <tr key={app.id} className="hover:bg-navy/5 transition-colors">
              <td className="px-4 py-3 font-medium text-navy whitespace-nowrap">
                <Link
                  to={`/dashboard/marketplace/venture/${app.venture_id}`}
                  className="hover:text-gold transition-colors"
                >
                  {app.ventures?.business_name ?? "—"}
                </Link>
              </td>
              <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                {app.applicant?.full_name ?? "—"}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <ContactCell app={app} />
              </td>
              <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                {new Date(app.applied_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium capitalize ${statusToneClass(
                    app.status,
                  )}`}
                >
                  {app.status.replace(/_/g, " ")}
                </span>
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  disabled={updateStatus.isPending}
                  onClick={() => setStatus(app.id, "shortlisted")}
                >
                  <Star className="size-4 mr-1" /> Shortlist
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                  disabled={updateStatus.isPending}
                  onClick={() => setStatus(app.id, "awarded")}
                >
                  <CheckCircle2 className="size-4 mr-1" /> Accept
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                  disabled={updateStatus.isPending}
                  onClick={() => setStatus(app.id, "rejected")}
                >
                  <XCircle className="size-4 mr-1" /> Reject
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
