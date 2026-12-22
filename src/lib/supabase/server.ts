import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseEnv, getSupabaseServerFetch } from "./env";

export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseEnv();
  const serverFetch = getSupabaseServerFetch();

  return createServerClient(url, key, {
    ...(serverFetch ? { global: { fetch: serverFetch } } : {}),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot mutate cookies directly; proxy.ts handles refresh.
        }
      },
    },
  });
}

export async function requireVerifiedUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { supabase, user: data.user };
}

export async function ensureProfileAndSettings(supabase: SupabaseClient, userId: string) {
  await supabase.from("profiles").upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });
  await supabase.from("user_settings").upsert({ user_id: userId, ai_enabled: false }, { onConflict: "user_id", ignoreDuplicates: true });
}
