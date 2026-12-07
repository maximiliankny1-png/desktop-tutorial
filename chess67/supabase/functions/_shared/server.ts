// Edge function helpers (Deno only): CORS, JSON replies, the caller's user, the admin client, ending a game.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { rateGame, START, type Rating } from "./glicko2.ts";
import { tooShortToRate, type Ending } from "./rules.ts";

export const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
/** the secret key: set by us as C67_SECRET_KEY (new-style sb_secret_ key), else the platform's service_role key */
const SECRET = Deno.env.get("C67_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

/** full access, server side only */
export const admin = (): SupabaseClient => createClient(URL_, SECRET, { auth: { persistSession: false, autoRefreshToken: false } });
/** a plain (anon) client, for signing in on the user's behalf */
export const anon = (): SupabaseClient => createClient(URL_, ANON, { auth: { persistSession: false, autoRefreshToken: false } });

/** the signed-in caller (verified with the auth server), or null */
export async function caller(req: Request): Promise<{ id: string } | null> {
  const h = req.headers.get("Authorization") ?? "";
  const token = h.replace(/^Bearer\s+/i, "");
  if (!token || token.startsWith("sb_")) return null;
  const { data, error } = await admin().auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id };
}

/** wraps a handler: OPTIONS preflight, POST JSON body, errors as JSON */
export function serve(handler: (req: Request, body: Record<string, unknown>) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return json({ error: "method" }, 405);
    let body: Record<string, unknown> = {};
    try {
      body = await req.json();
    } catch {
      /* empty body */
    }
    try {
      return await handler(req, body);
    } catch (e) {
      console.error(e);
      return json({ error: "server" }, 500);
    }
  });
}

export interface DbGame {
  id: string;
  white_id: string | null;
  black_id: string | null;
  start_fen: string;
  fen: string;
  moves: string[];
  ply: number;
  white_ms: number;
  black_ms: number;
  inc_ms: number;
  last_move_at: string;
  created_at: string;
  status: "active" | "finished" | "aborted";
  rated: boolean;
  tclass: string;
  draw_offer: "w" | "b" | null;
  takeback_offer: "w" | "b" | null;
}

export async function loadGame(db: SupabaseClient, id: unknown): Promise<DbGame | null> {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from("games").select("*").eq("id", id).maybeSingle();
  return (data as DbGame) ?? null;
}

export const colorOf = (g: DbGame, user: string): "w" | "b" | null => (g.white_id === user ? "w" : g.black_id === user ? "b" : null);

/**
 * Ends the game once and, for rated games, writes both players' new Glicko-2 ratings in the same database
 * transaction (finish_game). Ratings are computed only here, on the server.
 */
export async function endGame(db: SupabaseClient, g: DbGame, end: Ending): Promise<boolean> {
  let w: (Rating & { diff: number }) | null = null;
  let b: (Rating & { diff: number }) | null = null;
  // too short (fewer than 5 moves each): not rated, finish_game marks it too_short
  if (g.rated && end.result && !tooShortToRate(g.ply)) {
    const { data } = await db.from("ratings").select("user_id, rating, rd, vol").eq("tclass", g.tclass).in("user_id", [g.white_id, g.black_id].filter(Boolean));
    const find = (id: string | null): Rating => {
      const r = (data ?? []).find((x: { user_id: string }) => x.user_id === id) as Rating | undefined;
      return r ? { rating: r.rating, rd: r.rd, vol: r.vol } : { ...START };
    };
    const before = { w: find(g.white_id), b: find(g.black_id) };
    const after = rateGame(before.w, before.b, end.result);
    w = { ...after.white, diff: Math.round(after.white.rating) - Math.round(before.w.rating) };
    b = { ...after.black, diff: Math.round(after.black.rating) - Math.round(before.b.rating) };
  }
  const { data, error } = await db.rpc("finish_game", { p_game: g.id, p_result: end.result, p_reason: end.reason, p_white: w, p_black: b });
  if (error) throw error;
  return data === true;
}
