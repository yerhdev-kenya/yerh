import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type { Banner, Announcement, SiteSetting } from "@/lib/rows";

export function useBanners(placement: Banner["placement"] = "homepage_hero") {
  return useQuery({
    queryKey: ["banners", placement],
    queryFn: async (): Promise<Banner[]> => {
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("placement", placement)
        .eq("is_active", true)
        .order("order_index");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useAnnouncements() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["announcements", user?.id],
    queryFn: async (): Promise<Announcement[]> => {
      // Get all active announcements
      const { data: allAnnouncements, error } = await supabase
        .from("announcements")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (!allAnnouncements) return [];

      const targetSpecific = allAnnouncements.filter(a => a.target_group_id);
      
      if (targetSpecific.length === 0 || !user) {
        return allAnnouncements.filter(a => !a.target_group_id);
      }

      // Fetch user groups to filter targeted announcements
      const { data: userGroups } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("user_id", user.id)
        .eq("status", "active");

      const userGroupIds = new Set(userGroups?.map(g => g.group_id) || []);

      return allAnnouncements.filter(a => {
        if (!a.target_group_id) return true; // Global
        return userGroupIds.has(a.target_group_id); // Specific to user's group
      });
    },
  });
}


export function useSiteSetting<T = any>(key: string, defaultValue?: T) {
  return useQuery({
    queryKey: ["site_settings", key],
    refetchInterval: 3000,
    queryFn: async (): Promise<T | null> => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", key)
        .maybeSingle();
      if (error) throw error;
      return ((data?.value as T) ?? defaultValue ?? null) as T | null;
    },
  });
}

export function useAdminCms() {
  return useQuery({
    queryKey: ["admin", "cms"],
    queryFn: async () => {
      const [{ data: banners }, { data: announcements }, { data: faqs }, { data: settings }] =
        await Promise.all([
          supabase.from("banners").select("*").order("order_index"),
          supabase.from("announcements").select("*").order("created_at", { ascending: false }),
          supabase.from("faqs").select("*").order("order_index"),
          supabase.from("site_settings").select("*"),
        ]);
      return {
        banners: banners ?? [],
        announcements: announcements ?? [],
        faqs: faqs ?? [],
        settings: settings ?? [],
      };
    },
  });
}

export function useUpsertSiteSetting() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: unknown }) => {
      const { error } = await supabase.from("site_settings").upsert({
        key,
        value: value as SiteSetting["value"],
        updated_by: user?.id,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useCreateBanner() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      title: string;
      subtitle: string;
      image_url?: string;
      link_url?: string;
      placement: Banner["placement"];
    }) => {
      const { error } = await supabase.from("banners").insert({ ...input, created_by: user?.id });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useToggleBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from("banners").update({ is_active }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useCreateAnnouncement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      title: string;
      body: string;
      audience: Announcement["audience"];
      scheduledAt?: Date;
      expiresAt?: Date;
      target_group_id?: string | null;
    }) => {
      const { scheduledAt, expiresAt, ...rest } = input;
      const created_at = scheduledAt ? scheduledAt.toISOString() : new Date().toISOString();
      const expires_at = expiresAt ? expiresAt.toISOString() : null;
      const { error } = await supabase
        .from("announcements")
        .insert({ ...rest, is_active: true, created_by: user?.id, created_at, expires_at });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useCreateFaq() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { question: string; answer: string; category: string }) => {
      const { error } = await supabase.from("faqs").insert(input);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useUpdateFaq() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<{ question: string; answer: string; category: string }>;
    }) => {
      const { error } = await supabase.from("faqs").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: any }) => {
      const { error } = await supabase.from("announcements").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("announcements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

export function useDeleteFaq() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("faqs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}

