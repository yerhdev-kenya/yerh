import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { toast } from "sonner";

export function useCourseTargeting(courseId: string) {
  const queryClient = useQueryClient();

  const getCourseGroups = useQuery({
    queryKey: ["course_groups", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_groups")
        .select("*, groups(name, type)")
        .eq("course_id", courseId);
      if (error) throw error;
      return data || [];
    },
    enabled: !!courseId,
  });

  const getCoursePricingRules = useQuery({
    queryKey: ["course_pricing_rules", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_pricing_rules")
        .select("*, groups(name, type)")
        .eq("course_id", courseId);
      if (error) throw error;
      return data || [];
    },
    enabled: !!courseId,
  });

  const toggleCourseGroup = useMutation({
    mutationFn: async ({ groupId, isLinked }: { groupId: string; isLinked: boolean }) => {
      if (isLinked) {
        const { error } = await supabase.from("course_groups").insert({ course_id: courseId, group_id: groupId });
        if (error) throw error;
      } else {
        const { error } = await supabase.from("course_groups").delete().eq("course_id", courseId).eq("group_id", groupId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course_groups", courseId] });
      toast.success("Course visibility updated");
    },
    onError: (err: any) => toast.error("Failed to update course groups", { description: err.message }),
  });

  const upsertPricingRule = useMutation({
    mutationFn: async ({ groupId, discount_percentage }: { groupId: string; discount_percentage: number }) => {
      // Check if it exists
      const { data: existing } = await supabase
        .from("course_pricing_rules")
        .select("id")
        .eq("course_id", courseId)
        .eq("group_id", groupId)
        .maybeSingle();
        
      if (existing) {
        const { error } = await supabase.from("course_pricing_rules").update({ discount_percentage }).eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("course_pricing_rules").insert({ course_id: courseId, group_id: groupId, discount_percentage });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course_pricing_rules", courseId] });
      toast.success("Pricing rule saved");
    },
    onError: (err: any) => toast.error("Failed to save pricing rule", { description: err.message }),
  });
  
  const deletePricingRule = useMutation({
    mutationFn: async (ruleId: string) => {
      const { error } = await supabase.from("course_pricing_rules").delete().eq("id", ruleId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course_pricing_rules", courseId] });
      toast.success("Pricing rule removed");
    },
  });

  return {
    getCourseGroups,
    getCoursePricingRules,
    toggleCourseGroup,
    upsertPricingRule,
    deletePricingRule
  };
}
