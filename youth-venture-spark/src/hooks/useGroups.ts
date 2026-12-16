import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { toast } from "sonner";

export const useGroupMembers = (groupIds: string | string[] | undefined) =>
  useQuery({
    queryKey: ["group_members", groupIds],
    queryFn: async () => {
      if (!groupIds || (Array.isArray(groupIds) && groupIds.length === 0)) return [];

      const query = supabase.from("group_members").select("*").eq("status", "active");

      if (Array.isArray(groupIds)) {
        query.in("group_id", groupIds);
      } else {
        query.eq("group_id", groupIds);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
  });

export const useGroups = () => {
  const queryClient = useQueryClient();

  const getGroups = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("groups")
        .select("*, group_categories(name)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const getOpenGroups = useQuery({
    queryKey: ["groups", "open"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("groups")
        .select("*, group_categories(name)")
        .eq("is_open_for_applications", true)
        .order("name", { ascending: true });

      if (error) throw error;
      return data;
    },
  });

  const getUserGroups = (userId: string | undefined) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useQuery({
      queryKey: ["user_groups", userId],
      queryFn: async () => {
        if (!userId) return [];
        const { data, error } = await supabase
          .from("group_members")
          .select("*, groups(*)")
          .eq("user_id", userId);

        if (error) throw error;
        return data;
      },
      enabled: !!userId,
    });

  const getPendingApprovals = useQuery({
    queryKey: ["group_members", "pending"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("group_members")
        .select("*, groups(*), profiles:user_id(*)")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const getCategories = useQuery({
    queryKey: ["group_categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("group_categories").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  const createCategory = useMutation({
    mutationFn: async (catData: { name: string; description?: string }) => {
      const { data, error } = await supabase
        .from("group_categories")
        .insert(catData)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group_categories"] });
      toast.success("Category created successfully.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const updateCategory = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase
        .from("group_categories")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group_categories"] });
      toast.success("Category updated.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("group_categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group_categories"] });
      toast.success("Category deleted.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const deleteGroup = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("groups").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group deleted.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const createGroup = useMutation({
    mutationFn: async (groupData: {
      name: string;
      category_id: string;
      description?: string;
      is_open_for_applications?: boolean;
      parent_group_id?: string;
    }) => {
      const { data, error } = await supabase.from("groups").insert(groupData).select().single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group created successfully.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const updateGroup = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase
        .from("groups")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group updated.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const applyToGroup = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      const { data, error } = await supabase
        .from("group_members")
        .insert({ group_id: groupId, user_id: userId, status: "pending" })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_groups"] });
      queryClient.invalidateQueries({ queryKey: ["group_members"] });
      toast.success("Application submitted.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const cancelMembership = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      const { error } = await supabase
        .from("group_members")
        .delete()
        .eq("group_id", groupId)
        .eq("user_id", userId)
        .eq("status", "pending");
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group_members"] });
      toast.success("Application cancelled.");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const addMember = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      const { data, error } = await supabase
        .from("group_members")
        .insert({ group_id: groupId, user_id: userId, status: "active" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_groups"] });
      queryClient.invalidateQueries({ queryKey: ["group_members"] });
      toast.success("User added to group.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const removeMember = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      const { error } = await supabase
        .from("group_members")
        .delete()
        .eq("group_id", groupId)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_groups"] });
      queryClient.invalidateQueries({ queryKey: ["group_members"] });
      toast.success("User removed from group.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const approveMember = useMutation({
    mutationFn: async ({
      id,
      userId,
      email,
      applicantName,
      groupName,
    }: {
      id: string;
      userId: string;
      email: string;
      applicantName: string;
      groupName: string;
    }) => {
      const { data: member } = await supabase
        .from("group_members")
        .select("*")
        .eq("id", id)
        .single();
      const { data, error } = await supabase
        .from("group_members")
        .update({ status: "active" })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      if (member) {
        const { data: group } = await supabase
          .from("groups")
          .select("parent_group_id, whatsapp_link")
          .eq("id", member.group_id)
          .single();
        if (group?.parent_group_id) {
          await supabase
            .from("group_members")
            .upsert(
              { group_id: group.parent_group_id, user_id: member.user_id, status: "active" },
              { onConflict: "group_id,user_id" },
            );
        }
        if (email && userId) {
          const bodyText = `Hi ${applicantName},

Congratulations! Your application to join ${groupName} has been approved.

${
  group?.whatsapp_link
    ? `Please join our official WhatsApp group here to stay connected with the community: ${group.whatsapp_link}

`
    : ""
}We look forward to seeing you inside!

Best,
YERH Team`;
          try {
            await supabase.from("email_outbox").insert({
              user_id: userId,
              recipient_email: email,
              subject: `Application Approved: ${groupName}`,
              body_text: bodyText,
              status: "pending",
            });
          } catch (err) {
            console.error(err);
          }
        }
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group_members"] });
      toast.success("Membership approved!");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const rejectMember = useMutation({
    mutationFn: async ({
      id,
      userId,
      email,
      applicantName,
      groupName,
      reason,
      customMessage,
    }: {
      id: string;
      userId: string;
      email: string;
      applicantName: string;
      groupName: string;
      reason: string;
      customMessage: string;
    }) => {
      const { error: delError } = await supabase
        .from("group_members")
        .delete()
        .eq("id", id)
        .eq("status", "pending");
      if (delError) throw delError;

      const bodyText = `Hi ${applicantName},

Your application to join ${groupName} was not approved at this time.

Reason: ${reason}

${
  customMessage
    ? `Additional note: ${customMessage}

`
    : ""
}If you have any questions, feel free to contact us.

Best,
YERH Team`;

      if (email && userId) {
        const { error: emailError } = await supabase.from("email_outbox").insert({
          user_id: userId,
          recipient_email: email,
          subject: `Update on your application to ${groupName}`,
          body_text: bodyText,
          status: "pending",
        });
        if (emailError) console.error("Failed to queue email:", emailError);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group_members"] });
      toast.success("Application rejected and applicant notified.");
    },
    onError: (error: any) => toast.error(error.message),
  });

  return {
    getGroups,
    getOpenGroups,
    getUserGroups,

    getPendingApprovals,
    createGroup,
    updateGroup,
    applyToGroup,
    approveMember,
    cancelMembership,
    rejectMember,
    addMember,
    removeMember,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    deleteGroup,
  };
};
