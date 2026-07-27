import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "🔴 ERROR: Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables. The app is using dummy values and backend features will not work. Please add these variables to your Vercel project and local .env file."
  );
}

// Fallback to dummy strings to prevent hard crash of the UI
const finalUrl = supabaseUrl || "https://dummy-project.supabase.co";
const finalKey = supabaseAnonKey || "dummy-anon-key";

export const supabase = createClient(finalUrl, finalKey);
