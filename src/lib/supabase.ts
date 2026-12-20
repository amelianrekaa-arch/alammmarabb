import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/** Mengembalikan null bila Supabase belum dikonfigurasi → aplikasi berjalan di mode demo (data di browser). */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = !url || !key || url.includes("YOUR_PROJECT")
    ? null
    : createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}
