import { useMyInquiries, useUpdateInquiryStatus } from "@/hooks/useInquiries";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Archive, MailOpen, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InquiriesInbox() {
  const { data: inquiries, isLoading } = useMyInquiries();
  const updateStatus = useUpdateInquiryStatus();

  return (
    <AppShell
      title="Inquiries"
      subtitle="Messages and inquiries from investors and customers interested in your ventures."
    >
      <div className="space-y-4 max-w-4xl">
        {isLoading && (
          <>
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </>
        )}

        {!isLoading && inquiries?.length === 0 && (
          <EmptyHint>
            <MessageSquare className="mx-auto mb-2 size-6 text-muted-foreground" />
            You haven't received any inquiries yet.
          </EmptyHint>
        )}

        {!isLoading &&
          inquiries?.map((inquiry) => (
            <div
              key={inquiry.id}
              className={`card-soft p-5 transition-all ${inquiry.status === "pending" ? "border-l-4 border-l-gold" : "opacity-80"}`}
            >
              <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-navy/5 text-navy overflow-hidden border border-border">
                    {inquiry.sender?.profile_photo_url ? (
                      <img
                        src={inquiry.sender.profile_photo_url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="size-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-navy text-lg flex items-center gap-2">
                      {inquiry.sender?.full_name ?? "Unknown Sender"}
                      <Pill tone={inquiry.status === "pending" ? "warning" : "default"}>
                        {inquiry.status}
                      </Pill>
                    </h3>
                    <div className="text-sm text-muted-foreground mt-0.5">
                      Inquiring about{" "}
                      <span className="font-medium text-navy">
                        {inquiry.marketplace_listings?.title
                          ? `${inquiry.marketplace_listings.title}${inquiry.ventures?.business_name ? ` (${inquiry.ventures.business_name})` : ""}`
                          : (inquiry.ventures?.business_name ?? "your venture")}
                      </span>{" "}
                      • {new Date(inquiry.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0">
                  {inquiry.status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus.mutate({ id: inquiry.id, status: "replied" })}
                      disabled={updateStatus.isPending}
                      className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                    >
                      <MailOpen className="size-4 mr-2" /> Mark Replied
                    </Button>
                  )}
                  {inquiry.status !== "archived" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus.mutate({ id: inquiry.id, status: "archived" })}
                      disabled={updateStatus.isPending}
                      className="text-muted-foreground hover:text-navy"
                    >
                      <Archive className="size-4 mr-2" /> Archive
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-5 bg-surface rounded-lg p-4 border border-border/50 text-sm whitespace-pre-wrap text-navy">
                {inquiry.message}
              </div>

              {inquiry.contact_details && (
                <div className="mt-3 text-sm flex gap-2 items-center text-muted-foreground">
                  <span className="font-semibold text-navy">Contact provided:</span>
                  {inquiry.contact_details}
                </div>
              )}
            </div>
          ))}
      </div>
    </AppShell>
  );
}
