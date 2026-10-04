import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";

export const useGroupAnalytics = (groupId: string, memberUserIds: string[]) => {
  return useQuery({
    queryKey: ["group_analytics", groupId],
    enabled: memberUserIds.length > 0,
    queryFn: async () => {
      if (memberUserIds.length === 0) return { enrollments: [], completed: 0, active: 0, totalEnrolled: 0 };
      
      const { data: enrollments, error } = await supabase
        .from("course_enrollments")
        .select("id, status, progress_percentage, course_id, courses(title)")
        .in("user_id", memberUserIds);
        
      if (error) throw error;
      
      const completed = enrollments?.filter(e => e.status === "completed").length || 0;
      const active = enrollments?.filter(e => e.status === "active").length || 0;
      
      return {
        enrollments: enrollments || [],
        completed,
        active,
        totalEnrolled: enrollments?.length || 0
      };
    }
  });
};
