import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Add them to .env.local — see .env.local.example.",
  );
}

export const supabase = createClient<Database>(
  supabaseUrl || "https://pbcpgbglqjdvsbonzily.supabase.co",
  supabaseAnonKey || "dummy-anon-key",
);
