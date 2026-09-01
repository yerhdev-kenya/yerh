import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  Venture,
  VentureInsert,
  VentureUpdate,
  MarketplaceListing,
  MarketplaceListingInsert, MarketplaceListingUpdate,
} from "@/lib/rows";

export interface MarketplaceFilters {
  sector?: string;
  stage?: string;
  search?: string;
}

export function useVentures(filters: MarketplaceFilters = {}) {
  return useQuery({
    queryKey: ["ventures", filters],
    queryFn: async (): Promise<Venture[]> => {
      let query = supabase.from("ventures").select("*").eq("approval_status", "approved");
      if (filters.sector) query = query.eq("sector", filters.sector);
      if (filters.stage) query = query.eq("stage", filters.stage);
      if (filters.search) query = query.ilike("business_name", `%${filters.search}%`);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useVenture(id: string | undefined) {
  return useQuery({
    queryKey: ["ventures", id],
    queryFn: async (): Promise<
      (Venture & { marketplace_listings: MarketplaceListing[] }) | null
    > => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("ventures")
        .select("*, marketplace_listings(*)")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as unknown as Venture & { marketplace_listings: MarketplaceListing[] };
    },
    enabled: !!id,
  });
}

export function useMyVentures() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["ventures", "mine", user?.id],
    queryFn: async (): Promise<Venture[]> => {
      const { data, error } = await supabase
        .from("ventures")
        .select("*")
        .eq("owner_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useCreateVenture() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<VentureInsert, "owner_id">) => {
      if (!user) throw new Error("Sign in required.");
      const { data, error } = await supabase
        .from("ventures")
        .insert({ ...input, owner_id: user.id } as any)
        .select("*")
        .single();
      if (error) throw error;
<<<<<<< HEAD
      return data as unknown as Venture;
=======
      return data as any;
>>>>>>> origin/dev2
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ventures"] }),
  });
}

export function useUpdateVenture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: VentureUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("ventures")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ventures"] }),
  });
}

export function useMarketplaceListings(filters: MarketplaceFilters & { category?: string } = {}) {
  return useQuery({
    queryKey: ["marketplace_listings", filters],
    queryFn: async (): Promise<(MarketplaceListing & { ventures: Venture })[]> => {
      let query = supabase
        .from("marketplace_listings")
        .select("*, ventures(*)")
        .eq("approval_status", "approved");
      if (filters.category) query = query.eq("category", filters.category);
      if (filters.search) query = query.ilike("title", `%${filters.search}%`);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (MarketplaceListing & { ventures: Venture })[];
    },
  });
}

export function useMarketplaceListing(id: string | undefined) {
  return useQuery({
    queryKey: ["marketplace_listings", id],
    queryFn: async (): Promise<(MarketplaceListing & { ventures: Venture }) | null> => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select("*, ventures(*)")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as unknown as MarketplaceListing & { ventures: Venture };
    },
    enabled: !!id,
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: MarketplaceListingInsert) => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["marketplace_listings"] }),
  });
}


export function useUpdateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: MarketplaceListingUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["marketplace_listings"] });
      queryClient.invalidateQueries({ queryKey: ["marketplace_listing", id] });
    },
  });
}

/** Increments views_count via a read-modify-write; acceptable at this traffic scale. */
export function useTrackListingView() {
  return useMutation({
    mutationFn: async (listingId: string) => {
      const { data: listing } = await supabase
        .from("marketplace_listings")
        .select("views_count")
        .eq("id", listingId)
        .single();
      if (!listing) return;
      await supabase
        .from("marketplace_listings")
        .update({ views_count: listing.views_count + 1 })
        .eq("id", listingId);
    },
  });
}

export function useTrackListingClick() {
  return useMutation({
    mutationFn: async (listingId: string) => {
      const { data: listing } = await supabase
        .from("marketplace_listings")
        .select("clicks_count")
        .eq("id", listingId)
        .single();
      if (!listing) return;
      await supabase
        .from("marketplace_listings")
        .update({ clicks_count: listing.clicks_count + 1 })
        .eq("id", listingId);
    },
  });
}

export function useSendInquiry() {
  return useMutation({
    mutationFn: async (input: {
      listing_id: string;
      sender_name: string;
      sender_email: string;
      message: string;
    }) => {
      const { error } = await supabase.from("marketplace_inquiries").insert(input);
      if (error) throw error;
    },
  });
}

export function useListingInquiries(listingId: string | undefined) {
  return useQuery({
    queryKey: ["marketplace_inquiries", listingId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketplace_inquiries")
        .select("*")
        .eq("listing_id", listingId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!listingId,
  });
}




export function useVentureListings(ventureId: string | undefined) {
  return useQuery({
    queryKey: ["marketplace_listings", "by_venture", ventureId],
    queryFn: async (): Promise<MarketplaceListing[]> => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select("*, ventures(*)")
        .eq("venture_id", ventureId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as MarketplaceListing[];
    },
    enabled: !!ventureId,
  });
}



export function useDeleteListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("marketplace_listings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketplace_listings"] });
    },
  });
}

