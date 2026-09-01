import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";

// simple dotenv parser for the VITE_ vars
const envFile = fs.readFileSync(".env", "utf-8");
const env: Record<string, string> = {};
envFile.split("\n").forEach((line) => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1]] = match[2].trim();
});

const supabase = createClient(env["VITE_SUPABASE_URL"], env["VITE_SUPABASE_ANON_KEY"]);

async function run() {
  console.log("Checking courses...");
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title")
    .ilike("title", "%Feiswal%");
  console.log("Courses:", courses);

  console.log("Checking incubation programs...");
  const { data: programs } = await supabase
    .from("incubation_programs")
    .select("id, title")
    .ilike("title", "%Feiswal%");
  console.log("Incubation Programs:", programs);
}
run();
