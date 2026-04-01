import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

const supabaseUrl = env.supabase.url;
const supabaseAnonKey = env.supabase.anonKey;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("⚠️ Supabase env variables are missing");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);