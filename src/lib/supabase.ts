import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey || url.includes("YOUR-PROJECT-ID")) {
  console.warn("Supabase is not configured yet. Fill frontend/.env (see .env.example).");
}

// The anon key is public by design. Row Level Security protects the data.
export const supabase = createClient(url ?? "https://placeholder.supabase.co", anonKey ?? "placeholder", {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
