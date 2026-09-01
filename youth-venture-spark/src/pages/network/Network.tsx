import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { useAuth } from "@/app/auth-context";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, GraduationCap, MessageSquare, Rocket } from "lucide-react";
import { GeneralDiscussion } from "./GeneralDiscussion";
import { MarketplaceChat } from "./MarketplaceChat";
import { MentorshipCircle } from "./MentorshipCircle";

export default function Network() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Role Checks
  const isEntrepreneur = user?.role === "youth_entrepreneur";
  const isMentor = user?.role === "mentor";
  const isInvestor =
    user?.role === "complementor" && (user?.profile as any)?.complementor_type === "investor";
  const isPartner =
    user?.role === "complementor" && (user?.profile as any)?.complementor_type === "partner";
  const isGuest = user?.role === "guest_public";

  // Tab permissions
  const canSeeGeneral = isEntrepreneur || isGuest;
  const canSeeMarketplace = isEntrepreneur || isInvestor || isPartner;
  const canSeeMentorship = isEntrepreneur || isMentor;

  // Determine Default Tab
  const defaultTab = canSeeGeneral ? "general" : canSeeMentorship ? "mentorship" : "marketplace";
  const [activeTab, setActiveTab] = useState(defaultTab);

  // Re-sync if they somehow load a blocked tab
  useEffect(() => {
    if (activeTab === "general" && !canSeeGeneral) setActiveTab(defaultTab);
    if (activeTab === "marketplace" && !canSeeMarketplace) setActiveTab(defaultTab);
    if (activeTab === "mentorship" && !canSeeMentorship) setActiveTab(defaultTab);
  }, [activeTab, canSeeGeneral, canSeeMarketplace, canSeeMentorship, defaultTab]);

  const visibleTabsCount = [canSeeGeneral, canSeeMarketplace, canSeeMentorship].filter(
    Boolean,
  ).length;

  const PageContent = (
    <div className="w-full flex-1 flex flex-col h-full">
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full flex-1 flex flex-col h-full"
      >
        {visibleTabsCount > 1 && (
          <TabsList className="bg-surface/50 border border-border/50 p-1 rounded-none h-auto flex flex-wrap lg:flex-nowrap justify-start mb-6 w-full lg:w-fit mt-2">
            {canSeeGeneral && (
              <TabsTrigger
                value="general"
                className="rounded-none px-6 py-2.5 text-sm font-bold uppercase tracking-wider data-[state=active]:bg-navy data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
              >
                <MessageSquare className="w-4 h-4 mr-2 opacity-70" /> General Discussion
              </TabsTrigger>
            )}
            {canSeeMarketplace && (
              <TabsTrigger
                value="marketplace"
                className="rounded-none px-6 py-2.5 text-sm font-bold uppercase tracking-wider data-[state=active]:bg-navy data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
              >
                <Building2 className="w-4 h-4 mr-2 opacity-70" /> Marketplace Chat
              </TabsTrigger>
            )}
            {canSeeMentorship && (
              <TabsTrigger
                value="mentorship"
                className="rounded-none px-6 py-2.5 text-sm font-bold uppercase tracking-wider data-[state=active]:bg-navy data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
              >
                <Rocket className="w-4 h-4 mr-2 opacity-70" /> Incubation Cohort
              </TabsTrigger>
            )}
          </TabsList>
        )}

        <div className="flex-1 w-full h-full">
          {canSeeGeneral && (
            <TabsContent value="general" className="mt-0 h-full">
              <GeneralDiscussion />
            </TabsContent>
          )}
          {canSeeMarketplace && (
            <TabsContent value="marketplace" className="mt-0 h-full">
              <MarketplaceChat />
            </TabsContent>
          )}
          {canSeeMentorship && (
            <TabsContent value="mentorship" className="mt-0 h-full">
              <MentorshipCircle />
            </TabsContent>
          )}
        </div>
      </Tabs>
    </div>
  );

  // Layout Switcher based on Auth
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <PublicNav />
        <div className="flex-1 mx-auto max-w-7xl w-full px-4 py-6 lg:px-8 mt-16">{PageContent}</div>
        <PublicFooter />
      </div>
    );
  }

  return <AppShell>{PageContent}</AppShell>;
}
