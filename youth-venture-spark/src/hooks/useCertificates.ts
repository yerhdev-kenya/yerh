import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type { Certificate, CertificateVerification, CertificateTemplate } from "@/lib/rows";

export function useMyCertificates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["certificates", "mine", user?.id],
    queryFn: async (): Promise<Certificate[]> => {
      const { data, error } = await supabase
        .from("certificates")
        .select("*")
        .order("issued_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Certificate[];
    },
    enabled: !!user,
  });
}

export function useCertificate(id: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["certificates", id],
    queryFn: async (): Promise<Certificate | null> => {
      if (!id) return null;
      const { data, error } = await supabase.from("certificates").select("*").eq("id", id).single();
      if (error) throw error;
      return data as unknown as Certificate;
    },
    enabled: !!id && !!user,
  });
}

export function useIssueCourseCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: string) => {
      const { data, error } = await supabase.rpc("issue_course_certificate", {
        p_course_id: courseId,
      });
      if (error) throw error;
      return data as any;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["certificates"] }),
  });
}

export function useIssueEventCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      const { data, error } = await supabase.rpc("issue_event_certificate", {
        p_event_id: eventId,
      });
      if (error) throw error;
      return data as any;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["certificates"] }),
  });
}

/** Public verification lookup — works for signed-out visitors by design. */
export function useCertificateVerification(certificateNumber: string | undefined) {
  return useQuery({
    queryKey: ["certificate_verifications", certificateNumber],
    queryFn: async (): Promise<CertificateVerification | null> => {
      if (!certificateNumber) return null;
      const { data, error } = await supabase
        .from("certificate_verifications")
        .select("*")
        .eq("certificate_number", certificateNumber)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as CertificateVerification | null;
    },
    enabled: !!certificateNumber,
  });
}

export interface CertificateWithDetails extends Certificate {
  credentialTitle: string;
  recipientName: string;
  template: CertificateTemplate | undefined;
}

/** Certificates joined with their credential title (course/event/program name) and signatory template. */
export function useMyCertificatesWithDetails() {
  const { user } = useAuth();
  const certificatesQuery = useMyCertificates();
  const templatesQuery = useCertificateTemplates();

  return useQuery({
    queryKey: [
      "certificates",
      "mine",
      "details",
      user?.id,
      certificatesQuery.data?.map((c) => c.id),
    ],
    queryFn: async (): Promise<CertificateWithDetails[]> => {
      const certs = certificatesQuery.data ?? [];
      const courseIds = certs
        .filter((c) => c.certificate_type === "course")
        .map((c) => c.reference_id);
      const eventIds = certs
        .filter((c) => c.certificate_type === "bootcamp")
        .map((c) => c.reference_id);
      const programIds = certs
        .filter((c) => c.certificate_type === "incubation")
        .map((c) => c.reference_id);

      const [{ data: courses }, { data: events }, { data: programs }] = await Promise.all([
        courseIds.length
          ? supabase.from("courses").select("id, title").in("id", courseIds)
          : Promise.resolve({ data: [] }),
        eventIds.length
          ? supabase.from("events").select("id, title").in("id", eventIds)
          : Promise.resolve({ data: [] }),
        programIds.length
          ? supabase.from("incubation_programs").select("id, title").in("id", programIds)
          : Promise.resolve({ data: [] }),
      ]);

      const titleMap = new Map<string, string>();
      for (const c of courses ?? []) titleMap.set(c.id, c.title);
      for (const e of events ?? []) titleMap.set(e.id, e.title);
      for (const p of programs ?? []) titleMap.set(p.id, p.title);

      return certs.map((c) => ({
        ...c,
        credentialTitle: titleMap.get(c.reference_id) ?? "YERH Credential",
        recipientName: user?.profile.full_name ?? user?.email ?? "YERH Member",
        template: templatesQuery.data?.find((t) => t.certificate_type === c.certificate_type),
      }));
    },
    enabled: !!user && certificatesQuery.isSuccess && templatesQuery.isSuccess,
  });
}

export function useCertificateTemplates() {
  return useQuery({
    queryKey: ["certificate_templates"],
    queryFn: async (): Promise<CertificateTemplate[]> => {
      const { data, error } = await supabase.from("certificate_templates").select("*");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useUpdateCertificateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      certificate_type,
      ...patch
    }: Partial<CertificateTemplate> & { certificate_type: string }) => {
      const { error } = await supabase
        .from("certificate_templates")
        .update(patch)
        .eq("certificate_type", certificate_type);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["certificate_templates"] }),
  });
}
