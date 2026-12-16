import { createClient } from "@supabase/supabase-js";

const env = import.meta.env;
const supabaseUrl = env.VITE_SUPABASE_URL as string | undefined;
const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.local and fill both values.",
  );
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
