import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://bxkeegvzuzbkykluaxzp.supabase.co";
const supabaseAnonKey = "sb_publishable_uJKFw_pHailM3cSYpdvWuw_Le_gixt0";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkUsers() {
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .limit(10);
  console.log("Profiles:", profiles);

  const { data: enrollments } = await supabase.from("course_enrollments").select("*");
  console.log("Enrollments:", enrollments);

  const { data: qas } = await supabase.from("quiz_attempts").select("*");
  console.log("Quiz attempts:", qas);
}

checkUsers();
