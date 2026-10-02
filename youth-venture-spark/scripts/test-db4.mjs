import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { count: ml } = await supabase
    .from("marketplace_listings")
    .select("*", { count: "exact", head: true });
  console.log("Marketplace listings:", ml);
}
run();
