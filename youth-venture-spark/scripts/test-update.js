import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data, error } = await supabase
    .from("incubation_submissions")
    .select("id, submission_file_url, venture_id")
    .eq("status", "complete");
  if (error) console.error(error);
  console.log(JSON.stringify(data, null, 2));
}
run();
