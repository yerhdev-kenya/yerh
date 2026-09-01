import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useSiteSetting, useUpsertSiteSetting } from "@/hooks/useCms";
import {
  DEFAULT_CONTACT,
  DEFAULT_SOCIALS,
  DEFAULT_PAGE_HERO_IMAGES,
  mergeSetting,
  type ContactChannels,
  type SocialLinks,
  type PageHeroImages,
} from "@/config/site-contact";
import { DEFAULT_ROLE_HERO_IMAGES } from "@/config/apply-content";
import type { ApplicationType } from "@/config/roles";
import type { Testimonial, TestimonialInsert, TestimonialUpdate } from "@/lib/rows";

/* -------------------------------------------------------------------------- */
/* Testimonials                                                               */
/* -------------------------------------------------------------------------- */

/** Published testimonials for the landing page. Readable by anonymous users. */
export function useTestimonials() {
  return useQuery({
    queryKey: ["testimonials", "published"],
    queryFn: async (): Promise<Testimonial[]> => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .eq("is_published", true)
        .order("order_index", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

/** Every testimonial including unpublished — admin/content_manager only. */
export function useAllTestimonials() {
  return useQuery({
    queryKey: ["testimonials", "all"],
    queryFn: async (): Promise<Testimonial[]> => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .order("order_index", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function useInvalidateTestimonials() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["testimonials"] });
}

export function useCreateTestimonial() {
  const invalidate = useInvalidateTestimonials();
  return useMutation({
    mutationFn: async (input: TestimonialInsert) => {
      const { data, error } = await supabase
        .from("testimonials")
        .insert(input as any)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useUpdateTestimonial() {
  const invalidate = useInvalidateTestimonials();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: TestimonialUpdate }) => {
      const { error } = await supabase
        .from("testimonials")
        .update(patch as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteTestimonial() {
  const invalidate = useInvalidateTestimonials();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("testimonials").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/* -------------------------------------------------------------------------- */
/* Contact + social channels                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Contact details and social URLs, merged over the built-in defaults. Safe to
 * call before the query resolves — it returns the defaults until then, so
 * headers and footers never flash an empty link.
 */
export function useSiteContact(): { contact: ContactChannels; socials: SocialLinks } {
  const { data: contactRaw } = useSiteSetting("contact_channels");
  const { data: socialsRaw } = useSiteSetting("social_links");
  return {
    contact: mergeSetting(DEFAULT_CONTACT, contactRaw),
    socials: mergeSetting(DEFAULT_SOCIALS, socialsRaw),
  };
}

export function useSaveSiteContact() {
  const upsert = useUpsertSiteSetting();
  return {
    saveContact: (value: ContactChannels) => upsert.mutateAsync({ key: "contact_channels", value }),
    saveSocials: (value: SocialLinks) => upsert.mutateAsync({ key: "social_links", value }),
    isPending: upsert.isPending,
  };
}

/* -------------------------------------------------------------------------- */
/* Role page hero images                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Background image for each "I am…" role page hero, merged over the built-in
 * defaults so a blank or missing entry falls back rather than rendering an
 * empty hero.
 */
export function useRoleHeroImages(): Record<ApplicationType, string> {
  const { data } = useSiteSetting("role_hero_images");
  return mergeSetting(DEFAULT_ROLE_HERO_IMAGES, data);
}

export function useSaveRoleHeroImages() {
  const upsert = useUpsertSiteSetting();
  return {
    save: (value: Record<ApplicationType, string>) =>
      upsert.mutateAsync({ key: "role_hero_images", value }),
    isPending: upsert.isPending,
  };
}

/* -------------------------------------------------------------------------- */
/* Public page hero images (Community, Education)                             */
/* -------------------------------------------------------------------------- */

export function usePageHeroImages(): PageHeroImages {
  const { data } = useSiteSetting("page_hero_images");
  return mergeSetting(DEFAULT_PAGE_HERO_IMAGES, data);
}

export function useSavePageHeroImages() {
  const upsert = useUpsertSiteSetting();
  return {
    save: (value: PageHeroImages) => upsert.mutateAsync({ key: "page_hero_images", value }),
    isPending: upsert.isPending,
  };
}
