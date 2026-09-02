import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";

const envFile = fs.readFileSync(".env", "utf-8");
const env: Record<string, string> = {};
envFile.split("\n").forEach((line) => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1]] = match[2].trim();
});

const supabase = createClient(env["VITE_SUPABASE_URL"], env["SUPABASE_SERVICE_ROLE_KEY"]);

async function run() {
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title")
    .ilike("title", "%Feiswal%");
  for (const c of courses || []) {
    console.log(`Deleting ${c.title}...`);
    const { error } = await supabase.from("courses").delete().eq("id", c.id);
    if (error) console.error("Error deleting", c.title, error);
    else console.log("Deleted", c.title);
  }
}
run();
