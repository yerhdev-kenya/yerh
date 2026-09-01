import { createClient } from "@supabase/supabase-js";
const url = "https://bxkeegvzuzbkykluaxzp.supabase.co";
const key = "sb_publishable_uJKFw_pHailM3cSYpdvWuw_Le_gixt0";
const supabase = createClient(url, key);
async function run() {
  const { data: existing } = await supabase
    .from("nav_items")
    .select("id")
    .eq("path", "/dashboard/incubation")
    .limit(1);
  if (existing && existing.length > 0) {
    console.log("Already exists");
    return;
  }
  const { error } = await supabase.from("nav_items").insert({
    nav_group: "entrepreneur",
    path: "/dashboard/incubation",
    label: "Incubation Pathway",
    icon: "Rocket",
    order_index: 15,
    is_active: true,
  });
  console.log("Inserted nav item:", error);
}
run();
