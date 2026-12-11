// v1.8.2 quick setup on the first start of the desktop and Android apps (never on the website, where guest mode stays
// as it is). Pure rules here (unit-tested in scripts/test-v182-unit.ts); the screens are pages/Setup.tsx.

export interface SetupState {
  /** finished (account created, or the user signed in) */
  done: boolean;
  /** how often the user said "Not now" (after 3 the setup only opens from More > Account) */
  skipped: number;
}

export const SETUP_KEY = "c67-setup";
export const MAX_SKIPS = 3;

export function readSetup(raw: string | null): SetupState {
  try {
    const v = JSON.parse(raw ?? "null") as Partial<SetupState> | null;
    return { done: !!v?.done, skipped: Math.max(0, Number(v?.skipped) || 0) };
  } catch {
    return { done: false, skipped: 0 };
  }
}

/** what to show on this start: the setup, the offline note, or nothing */
export function setupOnStart(p: { app: boolean; online: boolean; signedIn: boolean; state: SetupState }): "setup" | "offline" | null {
  if (!p.app || p.signedIn || p.state.done || p.state.skipped >= MAX_SKIPS) return null;
  // offline: a short note, then the app; the setup comes back on the next start (nothing is counted)
  return p.online ? "setup" : "offline";
}

/** "Not now" on the Welcome screen */
export const afterNotNow = (s: SetupState): SetupState => ({ ...s, skipped: s.skipped + 1 });
export const afterDone = (s: SetupState): SetupState => ({ ...s, done: true });

/** 2-3 free-name ideas for a taken username (each is checked with check_username before it is shown) */
export function nameIdeas(name: string, seed = Date.now()): string[] {
  const base = name.replace(/[^a-z0-9_]/gi, "").slice(0, 16) || "player";
  const n = (k: number) => String(((seed >> k) % 90) + 10);
  const out = [`${base}${n(1)}`, `${base}_${n(3)}`, `${base}${new Date(seed).getFullYear() % 100}`, `${base}_chess`, `the_${base}`.slice(0, 20)];
  return [...new Set(out.map((x) => x.slice(0, 20)).filter((x) => x.length >= 3 && x.toLowerCase() !== name.toLowerCase()))];
}

/** the email waiting for confirmation (banner "Confirm your email" with Resend) */
export const UNCONFIRMED_KEY = "c67-unconfirmed-email";
