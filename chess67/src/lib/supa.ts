// v1.8 online features: the Supabase client. Loaded only when needed (an account exists on this device, or the
// account screens open), so guests never download it. URL + publishable key come from .env.production (public).
import type { SupabaseClient } from "@supabase/supabase-js";

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** this build has a Supabase project (online features shown) */
export const ONLINE = !!(URL_ && KEY);
/** where the session lives (outside the "c67:" keys, so Export my data never contains it) */
export const AUTH_KEY = "c67-auth";
export const hasStoredSession = () => {
  try {
    return !!localStorage.getItem(AUTH_KEY);
  } catch {
    return false;
  }
};

let client: Promise<SupabaseClient> | null = null;
export function supa(): Promise<SupabaseClient> {
  if (!ONLINE) return Promise.reject(new Error("online features are not configured"));
  client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(URL_!, KEY!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: "implicit", storageKey: AUTH_KEY },
      realtime: { params: { eventsPerSecond: 10 } },
    }),
  );
  return client;
}

/** calls an edge function; returns its JSON (errors included: { error: "..." }) */
export async function callFn<T = Record<string, unknown>>(name: string, body: Record<string, unknown>): Promise<T & { error?: string }> {
  const s = await supa();
  const { data, error } = await s.functions.invoke(name, { body });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    const j = await ctx?.json?.().catch(() => null);
    return (j ?? { error: navigator.onLine ? "server" : "offline" }) as T & { error?: string };
  }
  return data as T & { error?: string };
}

/** server time minus this device's time, in ms (live-game clocks count from the server's timestamps) */
let offset = 0;
export const serverNow = () => Date.now() + offset;
export async function measureServerTime() {
  if (!ONLINE) return;
  try {
    const t0 = Date.now();
    const r = await fetch(`${URL_}/auth/v1/health`, { headers: { apikey: KEY! }, cache: "no-store" });
    const t1 = Date.now();
    const d = Date.parse(r.headers.get("date") ?? "");
    if (!isNaN(d)) offset = d + 500 - (t0 + t1) / 2; // the Date header has 1 s resolution: aim at its middle
  } catch {
    /* offline */
  }
}
