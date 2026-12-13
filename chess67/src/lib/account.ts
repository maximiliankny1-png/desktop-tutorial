// v1.8 accounts (optional: guest mode stays the default and keeps everything on the device).
// Sign up: username + email + password (the database checks the username again). Sign in: username OR email via the
// `sign-in` edge function (the email behind a username never reaches the device). Email links go to
// https://chess-67.pages.dev/auth/callback; the Android app opens them itself (App Links), the desktop app via the website.
import { useSyncExternalStore } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AUTH_KEY, callFn, hasStoredSession, ONLINE, supa } from "./supa.ts";
import { WEBSITE } from "./platform.ts";
import { t } from "./i18n.ts";

export interface Profile {
  id: string;
  username: string;
  avatar: string;
  country: string | null;
  created_at: string;
  games: number;
  ratings: Partial<Record<"bullet" | "blitz" | "rapid" | "classical" | "chess960", { rating: number; rd: number; games: number }>>;
  relation?: "self" | "friend" | "outgoing" | "incoming" | "blocked" | "none";
  /** v1.9.0: set only by the server (subscriptions / the database) */
  is_plus?: boolean;
  is_dev?: boolean;
}

export interface AccountState {
  /** checking the stored session */
  loading: boolean;
  user: { id: string; email: string; newEmail?: string } | null;
  profile: Profile | null;
  /** v1.8.3: the last profile load failed (shows "Couldn't load your profile" + Retry; profile edits stay off) */
  profileError?: boolean;
  /** set after an email link: what it was for */
  callback?: "confirmed" | "recovery" | "email" | "error";
}

const CACHE = "c67-account"; // the last known profile, for offline starts (not part of Export my data)
let state: AccountState = { loading: hasStoredSession(), user: null, profile: readCache() };
const subs = new Set<() => void>();
function set(p: Partial<AccountState>) {
  state = { ...state, ...p };
  subs.forEach((f) => f());
}
export const accountState = () => state;
export function useAccount(): AccountState {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
  );
}
export function onAccount(f: () => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}
function readCache(): Profile | null {
  try {
    return hasStoredSession() ? (JSON.parse(localStorage.getItem(CACHE) || "null") as Profile | null) : null;
  } catch {
    return null;
  }
}

export const CALLBACK_URL = `${WEBSITE}/auth/callback`;

/** listeners that start/stop sync and friends when the account changes (registered by sync.ts / social.ts) */
const signedInHooks = new Set<(userId: string | null) => void>();
export function onUserChange(f: (userId: string | null) => void) {
  signedInHooks.add(f);
}
let lastUser: string | null = null;
function userChanged(id: string | null) {
  if (id === lastUser) return;
  lastUser = id;
  signedInHooks.forEach((f) => f(id));
}

let started = false;
let attached: Promise<SupabaseClient> | null = null;
/** the client, with the auth listener attached once (before any sign-in, so the screens follow every change) */
function client(): Promise<SupabaseClient> {
  attached ??= supa().then((s) => {
    s.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") set({ callback: "recovery" });
      const u = session?.user;
      if (!u) {
        set({ user: null, profile: null, loading: false });
        try {
          localStorage.removeItem(CACHE);
        } catch {
          /* ignore */
        }
        userChanged(null);
        return;
      }
      set({ user: { id: u.id, email: u.email ?? "", newEmail: u.new_email ?? undefined }, loading: false });
      userChanged(u.id);
      // outside the auth callback (the library holds a lock while it runs)
      setTimeout(() => void refreshProfile(), 0);
    });
    return s;
  });
  return attached;
}

/** boot: restore a stored session (only then is the Supabase library loaded), handle an email link */
export async function initAccount() {
  if (!ONLINE || started) return;
  started = true;
  const link = readAuthLink(location.href);
  if (!hasStoredSession() && !link) return set({ loading: false });
  const s = await client();
  if (link) await handleAuthLink(link);
  const { data } = await s.auth.getSession();
  if (!data.session) set({ loading: false });
}

/** tokens or an error in an email link (#access_token=...&type=signup|recovery|email_change) */
export function readAuthLink(href: string): URLSearchParams | null {
  try {
    const u = new URL(href);
    if (!u.pathname.startsWith("/auth/callback")) return null;
    const p = new URLSearchParams(u.hash.slice(1) || u.search.slice(1));
    return p.get("access_token") || p.get("error_description") || p.get("error") ? p : new URLSearchParams("type=none");
  } catch {
    return null;
  }
}

export async function handleAuthLink(p: URLSearchParams) {
  if (typeof history !== "undefined" && location.pathname.startsWith("/auth/callback")) history.replaceState(null, "", "/");
  if (p.get("error") || p.get("error_description")) return set({ callback: "error" });
  const at = p.get("access_token");
  const rt = p.get("refresh_token");
  if (!at || !rt) return;
  const s = await client();
  await s.auth.setSession({ access_token: at, refresh_token: rt });
  const type = p.get("type");
  set({ callback: type === "recovery" ? "recovery" : type === "email_change" ? "email" : "confirmed" });
}
export const clearCallback = () => set({ callback: undefined });

/** v1.8.2: a country picked while creating the account (no session yet with email confirmation): saved after sign-in */
const PENDING_COUNTRY = "c67-pending-country";
export function setPendingCountry(code: string | null) {
  try {
    if (code) localStorage.setItem(PENDING_COUNTRY, code.toUpperCase());
    else localStorage.removeItem(PENDING_COUNTRY);
  } catch {
    /* ignore */
  }
}

/** v1.8.3: loads the signed-in profile. Errors are logged and set `profileError` (they used to be ignored, so a failing
 *  get_profile left the profile null for good: on production the RPC had no EXECUTE grant). */
export async function refreshProfile(): Promise<Profile | null> {
  if (!state.user) return null;
  const s = await client();
  let r = await s.rpc("get_profile", { p_id: state.user.id });
  if (r.error || !r.data) {
    if (r.error) console.error("[c67] get_profile failed:", r.error.code, r.error.message);
    await s.auth.refreshSession().catch(() => {});
    r = await s.rpc("get_profile", { p_id: state.user.id });
  }
  const { data, error } = r;
  if (error || !data) {
    if (error) console.error("[c67] get_profile failed:", error.code, error.message);
    else console.error("[c67] get_profile returned no profile for the signed-in user");
    if (!state.profile) set({ profileError: true });
    return null;
  }
  const pending = localStorage.getItem(PENDING_COUNTRY);
  if (pending) {
    localStorage.removeItem(PENDING_COUNTRY);
    if (!(data as Profile).country) {
      set({ profile: data as Profile, profileError: false });
      await updateProfile({ country: pending });
      return state.profile;
    }
  }
  set({ profile: data as Profile, profileError: false });
  try {
    localStorage.setItem(CACHE, JSON.stringify(data));
  } catch {
    /* ignore */
  }
  return data as Profile;
}

export async function getProfile(by: { id?: string; username?: string }): Promise<Profile | null> {
  const s = await client();
  const { data } = await s.rpc("get_profile", { p_id: by.id ?? null, p_username: by.username ?? null });
  return (data as Profile) ?? null;
}

// ---------------------------------------------------------------------------------------------- sign up / in / out
export async function checkUsername(name: string): Promise<"ok" | "format" | "reserved" | "offensive" | "taken" | "offline"> {
  try {
    const s = await client();
    const { data, error } = await s.rpc("check_username", { p_name: name });
    return error ? "offline" : (data as "ok");
  } catch {
    return "offline";
  }
}

/** -> "confirm" (check your email) | "done" (signed in) | an error message */
export async function signUp(username: string, email: string, password: string, avatar: string): Promise<"confirm" | "done" | { error: string }> {
  const s = await client();
  const { data, error } = await s.auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: CALLBACK_URL, data: { username, avatar, terms: "yes" } },
  });
  if (error) {
    const msg = error.message || "";
    if (/database error|username/i.test(msg)) {
      const why = await checkUsername(username);
      return { error: why === "taken" ? t("That username is taken.") : t("That username isn't allowed. Try another one.") };
    }
    if (/password/i.test(msg)) return { error: t("Choose a stronger password (at least 8 characters).") };
    if (/rate|too many/i.test(msg)) return { error: t("Too many tries. Wait a minute and try again.") };
    if (/email/i.test(msg)) return { error: t("Check the email address.") };
    return { error: navigator.onLine ? t("Something went wrong. Try again.") : t("You're offline.") };
  }
  return data.session ? "done" : "confirm";
}

/** username or email + password -> null (signed in) or an error message */
export async function signIn(login: string, password: string): Promise<string | null> {
  const r = await callFn<{ session?: { access_token: string; refresh_token: string } }>("sign-in", { login: login.trim(), password });
  if (r.session) {
    const s = await client();
    const { error } = await s.auth.setSession(r.session);
    return error ? t("Something went wrong. Try again.") : null;
  }
  if (r.error === "rate") return t("Too many tries. Wait a minute and try again.");
  if (r.error === "unconfirmed") return t("Confirm your email first: open the link we sent you.");
  if (r.error === "offline") return t("You're offline.");
  if (r.error === "wrong") return t("Wrong username or password");
  return t("Something went wrong. Try again.");
}

/** v1.8.2: send the confirmation email again -> null or an error message */
export async function resendConfirmation(email: string): Promise<string | null> {
  try {
    const s = await client();
    const { error } = await s.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: CALLBACK_URL } });
    if (!error) return null;
    return /rate|seconds/i.test(error.message) ? t("Too many tries. Wait a minute and try again.") : t("Something went wrong. Try again.");
  } catch {
    return t("You're offline.");
  }
}

export async function signOut() {
  const s = await client();
  await s.auth.signOut({ scope: "local" });
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    /* ignore */
  }
}

export async function sendPasswordReset(email: string): Promise<string | null> {
  const s = await client();
  const { error } = await s.auth.resetPasswordForEmail(email.trim(), { redirectTo: CALLBACK_URL });
  if (error && /rate|seconds/i.test(error.message)) return t("Too many tries. Wait a minute and try again.");
  return null; // never says whether the address has an account
}

export async function changePassword(pw: string): Promise<string | null> {
  const s = await client();
  const { error } = await s.auth.updateUser({ password: pw });
  if (!error) return null;
  if (/different|same/i.test(error.message)) return t("That's your current password.");
  if (/reauth|recent/i.test(error.message)) return t("Sign out and in again, then change it.");
  return t("Choose a stronger password (at least 8 characters).");
}

export async function changeEmail(email: string): Promise<string | null> {
  const s = await client();
  const { error } = await s.auth.updateUser({ email: email.trim() }, { emailRedirectTo: CALLBACK_URL });
  return error ? (/rate/i.test(error.message) ? t("Too many tries. Wait a minute and try again.") : t("Check the email address.")) : null;
}

/** v1.8.2: shows the change at once, checks the row really changed (an expired session or a failed request used to
 *  fail silently, then the old value came back), retries once with a fresh session; -> null or an error message */
export async function updateProfile(patch: { avatar?: string; country?: string | null }): Promise<string | null> {
  if (!state.user || !state.profile) return t("Something went wrong. Try again.");
  if (patch.country) patch = { ...patch, country: patch.country.toUpperCase() };
  const before = state.profile;
  if (before) set({ profile: { ...before, ...patch } });
  const s = await client();
  const write = () => s.from("profiles").update(patch).eq("id", state.user!.id).select("id");
  let r = await write();
  if (r.error || !r.data?.length) {
    if (r.error) console.error("[c67] profile update failed:", r.error.code, r.error.message);
    await s.auth.refreshSession().catch(() => {});
    r = await write();
  }
  if (r.error || !r.data?.length) {
    if (r.error) console.error("[c67] profile update failed:", r.error.code, r.error.message);
    else console.error("[c67] profile update changed no row");
    if (before) set({ profile: before });
    return navigator.onLine ? t("Something went wrong. Try again.") : t("You're offline.");
  }
  if (state.profile) {
    try {
      localStorage.setItem(CACHE, JSON.stringify(state.profile));
    } catch {
      /* ignore */
    }
  }
  return null;
}

export async function deleteAccount(): Promise<string | null> {
  const r = await callFn("delete-account", {});
  if (!r || r.error) return t("Something went wrong. Try again.");
  await signOut().catch(() => {});
  return null;
}

/** the ten games with "?" (Glicko-2 settles after about ten rated games per time class) */
export function ratingLabel(r?: { rating: number; games: number }): string {
  if (!r) return "1200?";
  return `${Math.round(r.rating)}${r.games < 10 ? "?" : ""}`;
}
