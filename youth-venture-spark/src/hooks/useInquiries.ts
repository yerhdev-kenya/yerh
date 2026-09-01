// @ts-nocheck
// @ts-nocheck
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type { Inquiry, InquiryInsert } from "@/lib/rows.platform";

export function useSendInquiry() {
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: Omit<InquiryInsert, "sender_id">) => {
      if (!user) throw new Error("Sign in required to send inquiries.");
      const { data, error } = await supabase
        .from("inquiries")
        .insert({ ...input, sender_id: user.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useMyInquiries() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["inquiries", "mine", user?.id],
    queryFn: async (): Promise<any[]> => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("inquiries")
        .select("*, ventures(business_name), marketplace_listings(title), sender:profiles!inquiries_sender_id_fkey(full_name, profile_photo_url)")
        .eq("recipient_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useUpdateInquiryStatus() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("inquiries")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inquiries", "mine", user?.id] }),
  });
}
