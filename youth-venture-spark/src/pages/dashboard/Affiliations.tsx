import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/app/auth-context";
import { useGroups } from "@/hooks/useGroups";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  GraduationCap,
  Building2,
  Rocket,
  Loader2,
  PlusCircle,
  CheckCircle2,
  Clock,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function GroupCard({
  group,
  myMembership,
  onJoin,
  onCancel,
  disableJoin,
}: {
  group: any;
  myMembership: any;
  onJoin: (groupId: string, requireEmail: boolean, domainRule?: string) => void;
  onCancel?: (groupId: string) => void;
  disableJoin?: boolean;
}) {
  const isPending = myMembership?.status === "pending";
  const isActive = myMembership?.status === "active";

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle>{group.name}</CardTitle>
            <CardDescription className="line-clamp-2 min-h-10">
              {group.description || "No description provided."}
            </CardDescription>
          </div>
          <Badge variant="secondary" className="capitalize shrink-0">
            {group.group_categories?.name?.toLowerCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        {group.require_email_domain && (
          <div className="text-xs bg-blue-50 text-blue-800 p-2 rounded flex items-start gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Requires a valid <strong>{group.email_domain_rule}</strong> email for instant access.
            </span>
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t bg-slate-50 pt-4 mt-auto">
        {isActive ? (
          <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium w-full">
            <CheckCircle2 className="w-4 h-4" /> Active Member
          </div>
        ) : isPending ? (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2 text-amber-600 text-sm font-medium">
              <Clock className="w-4 h-4" /> Pending Approval
            </div>
            {onCancel && (
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-8 px-2"
                onClick={() => onCancel(group.id)}
              >
                Cancel
              </Button>
            )}
          </div>
        ) : (
          <Button
            className="w-full bg-navy hover:bg-navy/90 text-white"
            onClick={() => onJoin(group.id, group.require_email_domain, group.email_domain_rule)}
            disabled={disableJoin}
          >
            {disableJoin ? "University Limit Reached" : "Apply to Join"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default function Affiliations() {
  const { user } = useAuth();
  const { getGroups, getUserGroups, applyToGroup, addMember, cancelMembership, getCategories } =
    useGroups();

  const { data: allGroups = [], isLoading: isLoadingGroups } = getGroups;
  const { data: myGroups = [], isLoading: isLoadingMyGroups } = getUserGroups(user?.id);
  const { data: categories = [] } = getCategories;

  const [verifyOpen, setVerifyOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [institutionalEmail, setInstitutionalEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [domainRule, setDomainRule] = useState("");

  const openGroups = allGroups.filter((g) => g.is_open_for_applications);

  const getMembership = (groupId: string) => myGroups.find((mg: any) => mg.group_id === groupId);

  const getEffectiveParentMembership = (parentId: string) => {
    const direct = getMembership(parentId);
    if (direct?.status === "active") return direct;

    const hasActiveChild = myGroups.some((mg: any) => {
      const g = allGroups.find((g: any) => g.id === mg.group_id);
      return g?.parent_group_id === parentId && mg.status === "active";
    });

    if (hasActiveChild) return { status: "active" };
    return direct;
  };

  const handleCancel = (groupId: string) => {
    if (confirm("Are you sure you want to cancel this pending application?")) {
      cancelMembership.mutate({ groupId, userId: user!.id });
    }
  };

  const universityCategory = categories.find((c: any) => c.name.toLowerCase() === "university");

  const getActiveUniversityId = () => {
    if (!universityCategory) return null;
    for (const mg of myGroups) {
      const g = allGroups.find((g: any) => g.id === mg.group_id);
      if (g && g.category_id === universityCategory.id) return g.id;
      if (g?.parent_group_id) {
        const pg = allGroups.find((p: any) => p.id === g.parent_group_id);
        if (pg && pg.category_id === universityCategory.id) return pg.id;
      }
    }
    return null;
  };
  const activeUniId = getActiveUniversityId();

  const handleJoinClick = (groupId: string, requireEmail: boolean, rule?: string) => {
    if (requireEmail && rule) {
      setSelectedGroupId(groupId);
      setDomainRule(rule);
      setVerifyOpen(true);
      setOtpSent(false);
      setOtpCode("");
      setInstitutionalEmail("");
    } else {
      applyToGroup.mutate(
        { groupId, userId: user!.id },
        { onSuccess: () => toast.success("Application submitted and is pending review.") },
      );
    }
  };

  const handleSendOtp = async () => {
    if (!institutionalEmail) return toast.error("Enter your institutional email");
    if (!institutionalEmail.endsWith(domainRule)) {
      return toast.error("Email must end with " + domainRule);
    }

    setIsVerifying(true);
    setTimeout(() => {
      setOtpSent(true);
      setIsVerifying(false);
      toast.success("Verification code sent!");
    }, 1500);
  };

  const handleVerifyOtp = async () => {
    if (otpCode !== "123456") return toast.error("Invalid code. Use 123456 for testing.");

    if (selectedGroupId && user) {
      addMember.mutate(
        { groupId: selectedGroupId, userId: user.id },
        {
          onSuccess: () => {
            toast.success("Successfully verified and joined!");
            setVerifyOpen(false);
          },
        },
      );
    }
  };

  const handleSkipVerification = () => {
    if (selectedGroupId && user) {
      applyToGroup.mutate(
        { groupId: selectedGroupId, userId: user.id },
        {
          onSuccess: () => {
            toast.success("Application submitted for manual review.");
            setVerifyOpen(false);
          },
        },
      );
    }
  };

  if (isLoadingGroups || isLoadingMyGroups) {
    return (
      <AppShell title="My Affiliations">
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-navy" />
        </div>
      </AppShell>
    );
  }

  const parentGroups = openGroups
    .filter((g) => !g.parent_group_id)
    .sort((a, b) => {
      const memA = getMembership(a.id);
      const memB = getMembership(b.id);
      // If one has a membership (active or pending) and the other doesn't, prioritize the one with membership
      if (memA && !memB) return -1;
      if (!memA && memB) return 1;
      // Otherwise sort by most recently created
      return new Date(b.created_at!).getTime() - new Date(a.created_at!).getTime();
    });

  return (
    <AppShell title="My Affiliations" subtitle="Discover and join universities, hubs, and clubs.">
      <div className="space-y-10">
        {myGroups.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Your Active Memberships</h3>
            <div className="flex flex-wrap gap-3">
              {myGroups.map((mg: any) => {
                const effectiveStatus = !mg.groups?.parent_group_id
                  ? getEffectiveParentMembership(mg.group_id)?.status
                  : mg.status;
                return (
                  <div
                    key={mg.id}
                    className={`px-4 py-2 rounded-lg border ${effectiveStatus === "active" ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}`}
                  >
                    <div className="font-semibold text-sm">{mg.groups?.name}</div>
                    <div
                      className={`text-xs ${effectiveStatus === "active" ? "text-emerald-700" : "text-amber-700"}`}
                    >
                      {effectiveStatus === "active" ? "Active" : "Pending Review"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold mb-4 border-b pb-2">
            Available Institutions & Hubs
          </h3>
          {parentGroups.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No open institutions available right now.
            </p>
          ) : (
            <div className="space-y-8">
              {parentGroups.map((parent) => {
                const children = openGroups
                  .filter((g) => g.parent_group_id === parent.id)
                  .sort((a, b) => {
                    const memA = getMembership(a.id);
                    const memB = getMembership(b.id);
                    if (memA && !memB) return -1;
                    if (!memA && memB) return 1;
                    return new Date(b.created_at!).getTime() - new Date(a.created_at!).getTime();
                  });
                return (
                  <div key={parent.id} className="bg-white p-6 rounded-xl border shadow-sm">
                    <div className="mb-6">
                      <h4 className="text-xl font-bold text-navy flex items-center gap-2">
                        {parent.name}
                        {getEffectiveParentMembership(parent.id)?.status === "active" && (
                          <BadgeCheck className="w-5 h-5 text-blue-500" />
                        )}
                      </h4>
                      <p className="text-muted-foreground mt-1 text-sm">{parent.description}</p>

                      {!getEffectiveParentMembership(parent.id) && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-4"
                          disabled={
                            activeUniId !== null &&
                            parent.category_id === universityCategory?.id &&
                            activeUniId !== parent.id
                          }
                          onClick={() =>
                            handleJoinClick(
                              parent.id,
                              Boolean(parent.require_email_domain),
                              parent.email_domain_rule ?? undefined,
                            )
                          }
                        >
                          {activeUniId !== null &&
                          parent.category_id === universityCategory?.id &&
                          activeUniId !== parent.id
                            ? "University Limit Reached"
                            : `Join ${parent.name}`}
                        </Button>
                      )}
                      {getEffectiveParentMembership(parent.id)?.status === "pending" && (
                        <div className="flex items-center gap-4 mt-4">
                          <span className="text-amber-600 text-sm font-medium inline-flex items-center gap-1">
                            <Clock className="w-4 h-4" /> Pending Approval
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-8 px-2"
                            onClick={() => handleCancel(parent.id)}
                          >
                            Cancel Request
                          </Button>
                        </div>
                      )}
                    </div>

                    {children.length > 0 && (
                      <div className="ml-4 pl-4 border-l-2 border-slate-100">
                        <h5 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
                          Clubs & Cohorts
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {children.map((child) => (
                            <GroupCard
                              key={child.id}
                              group={child}
                              myMembership={getMembership(child.id)}
                              onJoin={handleJoinClick}
                              onCancel={handleCancel}
                              disableJoin={
                                activeUniId !== null &&
                                parent.category_id === universityCategory?.id &&
                                activeUniId !== parent.id
                              }
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Dialog open={verifyOpen} onOpenChange={setVerifyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Institutional Verification</DialogTitle>
            <DialogDescription>
              This group requires a verified email address ending in <strong>{domainRule}</strong>{" "}
              for instant approval.
            </DialogDescription>
          </DialogHeader>

          {!otpSent ? (
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Institutional Email</label>
                <Input
                  type="email"
                  placeholder={`e.g. name${domainRule}`}
                  value={institutionalEmail}
                  onChange={(e) => setInstitutionalEmail(e.target.value)}
                />
              </div>
              <Button
                className="w-full bg-navy text-white"
                onClick={handleSendOtp}
                disabled={isVerifying}
              >
                {isVerifying ? <Loader2 className="animate-spin w-4 h-4" /> : "Send Code"}
              </Button>
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={handleSkipVerification}>
                Skip & Request Manual Review
              </Button>
            </div>
          ) : (
            <div className="space-y-4 mt-4">
              <div className="bg-emerald-50 text-emerald-800 p-3 rounded text-sm mb-4">
                Code sent to {institutionalEmail}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Verification Code</label>
                <Input
                  type="text"
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                />
              </div>
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={handleVerifyOtp}
              >
                Verify & Join
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
