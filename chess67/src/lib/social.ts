// v1.8 friends, presence, challenges and the random-opponent queue (signed in only).
// Online status: the app pings every 30 s while it's open; friends count as online for 70 s after a ping. The
// database decides who may see it (friends only, never someone you blocked or who blocked you).
import { useSyncExternalStore } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { onUserChange } from "./account.ts";
import { supa } from "./supa.ts";
import { navigate } from "./nav.ts";
import { t } from "./i18n.ts";

export interface Friend {
  id: string;
  username: string;
  avatar: string;
  country: string | null;
  status: "friend" | "incoming" | "outgoing";
  online: boolean;
  playing: string | null;
  since: string;
}
export interface Challenge {
  id: string;
  from_id: string;
  to_id: string;
  other_name: string;
  other_avatar: string;
  incoming: boolean;
  base_s: number;
  inc_s: number;
  color: "white" | "black" | "random";
  rated: boolean;
  rematch_of: string | null;
  created_at: string;
  expires_at: string;
  /** v1.9.1 */
  variant?: "standard" | "chess960" | "fromPosition";
  start_fen?: string | null;
}
export interface SocialState {
  me: string | null;
  friends: Friend[];
  challenges: Challenge[];
  /** a new incoming challenge to show as a toast */
  popup: Challenge | null;
  loaded: boolean;
}

/** feature flag: "Play a random opponent" (a simple queue; fine with few players, it just waits) */
export const RANDOM_OPPONENT = true;

/** the time controls you can play online (minutes + increment in seconds) */
export const TIME_CONTROLS = [
  { base: 60, inc: 0, label: "1+0" },
  { base: 180, inc: 0, label: "3+0" },
  { base: 180, inc: 2, label: "3+2" },
  { base: 300, inc: 0, label: "5+0" },
  { base: 600, inc: 0, label: "10+0" },
  { base: 900, inc: 10, label: "15+10" },
  { base: 1800, inc: 0, label: "30+0" },
] as const;
/** "5+3"; custom times under a minute or with seconds: "0:30+0", "2:30+1" */
export const tcLabel = (base: number, inc: number) =>
  `${base % 60 === 0 ? base / 60 : `${Math.floor(base / 60)}:${String(base % 60).padStart(2, "0")}`}+${inc}`;
export { poolOf as tclassOf } from "./pools.ts";

let st: SocialState = { me: null, friends: [], challenges: [], popup: null, loaded: false };
const subs = new Set<() => void>();
const set = (p: Partial<SocialState>) => {
  st = { ...st, ...p };
  subs.forEach((f) => f());
};
export const socialState = () => st;
export function useSocial(): SocialState {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => st,
  );
}
export const incomingCount = (s: SocialState) => s.challenges.filter((c) => c.incoming).length + s.friends.filter((f) => f.status === "incoming").length;

let channel: RealtimeChannel | null = null;
let pingTimer: number | undefined;
let pollTimer: number | undefined;
let reloadTimer: number | undefined;
let currentGame: string | null = null;

export async function loadFriends() {
  if (!st.me) return;
  const s = await supa();
  const { data } = await s.rpc("my_friends");
  if (data) set({ friends: data as Friend[] });
}
export async function loadChallenges() {
  if (!st.me) return;
  const s = await supa();
  const { data } = await s.rpc("my_challenges");
  if (!data) return;
  const list = data as Challenge[];
  const before = new Set(st.challenges.map((c) => c.id));
  const fresh = list.find((c) => c.incoming && !before.has(c.id));
  set({ challenges: list, loaded: true, popup: fresh && st.loaded ? fresh : st.popup && list.some((c) => c.id === st.popup!.id) ? st.popup : null });
}
const reloadSoon = () => {
  clearTimeout(reloadTimer);
  reloadTimer = window.setTimeout(() => {
    void loadFriends();
    void loadChallenges();
  }, 300);
};
export const dismissPopup = () => set({ popup: null });

async function ping() {
  if (!st.me || document.visibilityState === "hidden") return;
  const s = await supa();
  await s.rpc("ping", { p_game: currentGame });
}
/** the live game you're in (shown to friends as "Playing") */
export function setPlaying(gameId: string | null) {
  currentGame = gameId;
  void ping();
}

async function start(me: string) {
  set({ me, friends: [], challenges: [], popup: null, loaded: false });
  const s = await supa();
  await Promise.all([loadFriends(), loadChallenges()]);
  void ping();
  pingTimer = window.setInterval(() => void ping(), 30_000);
  pollTimer = window.setInterval(reloadSoon, 45_000); // online/offline changes of friends
  document.addEventListener("visibilitychange", onVisible);
  channel = s
    .channel(`social:${me}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "friendships", filter: `friend_id=eq.${me}` }, reloadSoon)
    .on("postgres_changes", { event: "*", schema: "public", table: "friendships", filter: `user_id=eq.${me}` }, reloadSoon)
    .on("postgres_changes", { event: "*", schema: "public", table: "challenges", filter: `to_id=eq.${me}` }, reloadSoon)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "challenges", filter: `from_id=eq.${me}` }, (p) => {
      const c = p.new as { status: string; game_id: string | null; to_id: string };
      // your challenge was accepted: straight to the board
      if (c.status === "accepted" && c.game_id) navigate("online", { gameId: c.game_id });
      reloadSoon();
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "presence" }, reloadSoon)
    .subscribe();
}
const onVisible = () => {
  if (document.visibilityState === "visible") {
    void ping();
    reloadSoon();
  }
};

async function stop() {
  clearInterval(pingTimer);
  clearInterval(pollTimer);
  document.removeEventListener("visibilitychange", onVisible);
  if (channel) (await supa()).removeChannel(channel);
  channel = null;
  set({ me: null, friends: [], challenges: [], popup: null, loaded: false });
}

onUserChange((id) => {
  void stop().then(() => {
    if (id) void start(id);
  });
});

// ---------------------------------------------------------------------------------------------- friends
export type RequestResult = "sent" | "accepted" | "already" | "not_found" | "self" | "blocked" | "error";
export async function addFriend(username: string): Promise<RequestResult> {
  const s = await supa();
  const { data, error } = await s.rpc("friend_request", { p_username: username.trim() });
  reloadSoon();
  return error ? "error" : (data as RequestResult);
}
export const requestMessage = (r: RequestResult, name: string) =>
  ({
    sent: t("Friend request sent to {name}.", { name }),
    accepted: t("You and {name} are now friends.", { name }),
    already: t("You've already asked {name}, or you're friends.", { name }),
    not_found: t("No player is called {name}.", { name }),
    self: t("That's you!"),
    blocked: t("You blocked {name}. Unblock them first.", { name }),
    error: t("Something went wrong. Try again."),
  })[r];

async function rpc(name: string, args: Record<string, unknown>) {
  const s = await supa();
  const { data, error } = await s.rpc(name, args);
  reloadSoon();
  if (error) throw new Error(error.message);
  return data;
}
export const respondFriend = (id: string, accept: boolean) => rpc("friend_respond", { p_user: id, p_accept: accept });
export const removeFriend = (id: string) => rpc("friend_remove", { p_user: id });
export const blockUser = (id: string) => rpc("block_user", { p_user: id });
export const unblockUser = (id: string) => rpc("unblock_user", { p_user: id });
export async function myBlocks(): Promise<{ id: string; username: string; avatar: string }[]> {
  const s = await supa();
  const { data } = await s.rpc("my_blocks");
  return (data as { id: string; username: string; avatar: string }[]) ?? [];
}
export const reportPlayer = (id: string, reason: "name" | "cheating" | "abuse" | "other", details: string, game?: string) =>
  rpc("report_player", { p_user: id, p_reason: reason, p_details: details || null, p_game: game ?? null });

// ---------------------------------------------------------------------------------------------- challenges
export async function challenge(
  to: string,
  base: number,
  inc: number,
  color: "white" | "black" | "random",
  rated: boolean,
  rematchOf?: string,
  variant: "standard" | "chess960" | "fromPosition" = "standard",
  fen: string | null = null,
): Promise<string | null> {
  const s = await supa();
  // v1.9.1: custom clocks, Chess960 and custom positions (never rated); the server checks the limits again
  // standard games send only the old parameters, so they also work against a server that isn't on v1.9.1 yet
  const args: Record<string, unknown> = { p_to: to, p_base: base, p_inc: inc, p_color: color, p_rated: variant === "fromPosition" ? false : rated, p_rematch: rematchOf ?? null };
  if (variant !== "standard") Object.assign(args, { p_variant: variant, p_fen: fen });
  const { error } = await s.rpc("create_challenge", args);
  reloadSoon();
  if (!error) return null;
  if (/open_challenge/.test(error.message)) return t("There's already an open challenge between you two.");
  if (/not_friends/.test(error.message)) return t("You can only challenge friends.");
  if (/unavailable/.test(error.message)) return t("This player can't be challenged right now.");
  if (/bad_position/.test(error.message)) return t("That position can't be played.");
  return t("Something went wrong. Try again.");
}
export async function acceptChallenge(id: string): Promise<string | null> {
  const s = await supa();
  const { data, error } = await s.rpc("accept_challenge", { p_id: id });
  reloadSoon();
  if (error || !data) return /expired/.test(error?.message ?? "") ? t("That challenge has expired.") : t("That challenge isn't open any more.");
  set({ popup: null });
  navigate("online", { gameId: data as string });
  return null;
}
export const declineChallenge = (id: string) => rpc("decline_challenge", { p_id: id }).then(() => set({ popup: st.popup?.id === id ? null : st.popup }));
export const cancelChallenge = (id: string) => rpc("cancel_challenge", { p_id: id });

// ---------------------------------------------------------------------------------------------- random opponent
/** one try at a match; poll it every few seconds while waiting. Returns the game id once matched. */
export async function queueJoin(base: number, inc: number, rated: boolean): Promise<string | null> {
  const s = await supa();
  const { data, error } = await s.rpc("queue_join", { p_base: base, p_inc: inc, p_rated: rated });
  if (error) throw new Error(error.message);
  return (data as string | null) ?? null;
}
export async function queueLeave() {
  const s = await supa();
  await s.rpc("queue_leave");
}

// ---------------------------------------------------------------------------------------------- invite links
/** https://chess-67.pages.dev/add/USERNAME: opens the app or the site and sends a friend request */
export const inviteLink = (username: string) => `https://chess-67.pages.dev/add/${encodeURIComponent(username)}`;
const PENDING = "c67-pending-invite";
export function readInvite(href: string): string | null {
  try {
    const m = new URL(href).pathname.match(/^\/add\/([A-Za-z0-9_]{3,20})\/?$/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}
/** remembered until you're signed in */
export function setPendingInvite(name: string | null) {
  if (name) localStorage.setItem(PENDING, name);
  else localStorage.removeItem(PENDING);
  invitesubs.forEach((f) => f());
}
export const pendingInvite = () => localStorage.getItem(PENDING);
const invitesubs = new Set<() => void>();
export function usePendingInvite(): string | null {
  return useSyncExternalStore(
    (f) => {
      invitesubs.add(f);
      return () => invitesubs.delete(f);
    },
    pendingInvite,
  );
}
