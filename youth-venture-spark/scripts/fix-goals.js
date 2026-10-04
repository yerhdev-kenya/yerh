import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log("Checking incubation_submissions...");
  const { data: subs, error } = await supabase.from("incubation_submissions").select("*");

  if (error) {
    console.error("Error fetching subs:", error);
    return;
  }

  console.log(`Found ${subs.length} submissions.`);

  let deletedCount = 0;
  for (const sub of subs) {
    if (!sub.venture_id || sub.venture_id === "unknown") {
      console.log(`Found orphaned submission: ${sub.id}`);
      const { error: delErr } = await supabase
        .from("incubation_submissions")
        .delete()
        .eq("id", sub.id);
      if (!delErr) deletedCount++;
    }
  }
  console.log(`Deleted ${deletedCount} orphaned submissions.`);
}

run();
