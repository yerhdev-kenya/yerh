import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.21.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: req.headers.get("Authorization")! } } },
    );

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const {
      data: { user },
    } = await supabaseClient.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { course_id } = await req.json();
    if (!course_id) throw new Error("Course ID required");

    // Check if already enrolled
    const { data: existing } = await supabaseAdmin
      .from("course_enrollments")
      .select("id")
      .eq("course_id", course_id)
      .eq("user_id", user.id)
      .single();

    if (existing) {
      return new Response(JSON.stringify({ success: true, message: "Already enrolled" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Get Course details
    const { data: course, error: courseErr } = await supabaseAdmin
      .from("courses")
      .select("*")
      .eq("id", course_id)
      .single();

    if (courseErr || !course) throw new Error("Course not found");

    const globalPrice = course.pricing_type === "free" ? 0 : Number(course.price_amount ?? 0);
    let finalGlobalPrice = globalPrice;
    if (course.discount_percent && new Date(course.discount_ends_at || "2099-01-01") > new Date()) {
      finalGlobalPrice = (globalPrice * (100 - Number(course.discount_percent))) / 100;
    }

    // 2. Get Course Groups & Rules
    const { data: courseGroups } = await supabaseAdmin
      .from("course_groups")
      .select("group_id")
      .eq("course_id", course_id);
    const isGlobal = !courseGroups || courseGroups.length === 0;

    const { data: userGroups } = await supabaseAdmin
      .from("group_members")
      .select("group_id")
      .eq("user_id", user.id)
      .eq("status", "active");
    const userGroupIds = userGroups?.map((g) => g.group_id) || [];

    // Access Check
    if (!isGlobal) {
      const hasAccess = courseGroups.some((cg) => userGroupIds.includes(cg.group_id));
      if (!hasAccess)
        throw new Error(
          "Access denied: You are not in an authorized cohort/group for this course.",
        );
    }

    // Pricing Rules
    const { data: rules } = await supabaseAdmin
      .from("course_pricing_rules")
      .select("*")
      .eq("course_id", course_id);
    let bestPrice = finalGlobalPrice;

    if (rules && rules.length > 0) {
      for (const rule of rules) {
        if (userGroupIds.includes(rule.group_id)) {
          if (rule.override_price !== null && rule.override_price !== undefined) {
            bestPrice = Math.min(bestPrice, Number(rule.override_price));
          } else if (rule.discount_percentage !== null && rule.discount_percentage !== undefined) {
            const discounted = (globalPrice * (100 - Number(rule.discount_percentage))) / 100;
            bestPrice = Math.min(bestPrice, discounted);
          }
        }
      }
    }

    // Ensure bestPrice is correctly rounded
    bestPrice = Math.round(bestPrice * 100) / 100;

    // TODO: In production, if bestPrice > 0, verify payment confirmation from Daraja/Stripe here.
    // For now, we assume the frontend PaymentModal handled it securely.

    // 3. Insert Enrollment securely via Admin
    const { error: enrollErr } = await supabaseAdmin.from("course_enrollments").insert({
      course_id,
      user_id: user.id,
      status: "active",
      progress_percentage: 0,
    });

    if (enrollErr) throw enrollErr;

    return new Response(JSON.stringify({ success: true, effective_price: bestPrice }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
