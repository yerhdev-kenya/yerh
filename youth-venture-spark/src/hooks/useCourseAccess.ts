import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";

export function useCourseAccess(
  courseId: string | undefined,
  listPrice: number,
  baseEffectivePrice: number,
) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["course_access", courseId, user?.id],
    enabled: !!courseId,
    queryFn: async () => {
      if (!courseId) return { hasAccess: false, effectivePrice: baseEffectivePrice };

      // 1. Get course groups (Targeting)
      const { data: courseGroups } = await supabase
        .from("course_groups")
        .select("group_id")
        .eq("course_id", courseId);

      const isGlobal = !courseGroups || courseGroups.length === 0;

      if (!user?.id) {
        return { hasAccess: isGlobal, effectivePrice: baseEffectivePrice };
      }

      // 2. Get user groups
      const { data: userGroups } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("user_id", user.id)
        .eq("status", "active");

      const userGroupIds = userGroups?.map((g) => g.group_id) || [];

      let hasAccess = true;
      if (!isGlobal) {
        hasAccess = courseGroups.some((cg) => userGroupIds.includes(cg.group_id));
      }

      // 3. Get Pricing Rules
      const { data: pricingRules } = await supabase
        .from("course_pricing_rules")
        .select("*")
        .eq("course_id", courseId);

      let bestPrice = baseEffectivePrice;

      if (pricingRules && pricingRules.length > 0) {
        for (const rule of pricingRules) {
          if (userGroupIds.includes(rule.group_id)) {
            // Apply rule
            if (rule.override_price !== null && rule.override_price !== undefined) {
              bestPrice = Math.min(bestPrice, Number(rule.override_price));
            } else if (
              rule.discount_percentage !== null &&
              rule.discount_percentage !== undefined
            ) {
              const discounted = (listPrice * (100 - Number(rule.discount_percentage))) / 100;
              bestPrice = Math.min(bestPrice, discounted);
            }
          }
        }
      }

      return {
        hasAccess,
        effectivePrice: Math.round(bestPrice * 100) / 100,
      };
    },
  });
}
