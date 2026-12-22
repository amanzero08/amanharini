export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  }
  return { url, key };
}

export function getSupabaseServerFetch(): typeof fetch | undefined {
  const publicUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const internalUrl = process.env.SUPABASE_INTERNAL_URL;
  if (!publicUrl || !internalUrl || publicUrl === internalUrl) return undefined;

  const publicOrigin = new URL(publicUrl).origin;
  const internalOrigin = new URL(internalUrl).origin;

  return (input, init) => {
    if (typeof input === "string" && input.startsWith(publicOrigin)) {
      return fetch(internalOrigin + input.slice(publicOrigin.length), init);
    }
    if (input instanceof URL && input.origin === publicOrigin) {
      return fetch(internalOrigin + input.pathname + input.search, init);
    }
    if (input instanceof Request && input.url.startsWith(publicOrigin)) {
      return fetch(new Request(internalOrigin + input.url.slice(publicOrigin.length), input), init);
    }
    return fetch(input, init);
  };
}
