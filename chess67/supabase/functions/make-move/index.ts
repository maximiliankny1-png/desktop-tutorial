// POST { game, move: "e2e4" } -> { ok, game } | { error }
// Checks turn and legality (chess.js), charges the time used by the SERVER clock, adds the increment, and ends the
// game on mate, stalemate, insufficient material, threefold repetition, the 50-move rule or a flag fall.
import { applyMove } from "../_shared/rules.ts";
import { admin, caller, colorOf, endGame, json, loadGame, serve } from "../_shared/server.ts";

serve(async (req, body) => {
  const me = await caller(req);
  if (!me) return json({ error: "not_signed_in" }, 401);
  const db = admin();
  for (let attempt = 0; attempt < 3; attempt++) {
    const g = await loadGame(db, body.game);
    if (!g) return json({ error: "not_found" }, 404);
    const color = colorOf(g, me.id);
    if (!color) return json({ error: "not_a_player" }, 403);
    const now = Date.now();
    const out = applyMove(g, body.move as string, color, now);
    if (!out.ok) {
      if (out.error === "timeout") {
        await endGame(db, g, out.end);
        return json({ error: "timeout", end: out.end });
      }
      return json({ error: out.error }, out.error === "illegal" || out.error === "bad_move" ? 400 : 409);
    }
    // optimistic lock on ply: two quick moves (or a move racing a timeout claim) can't both land
    const { data, error } = await db
      .from("games")
      .update({
        fen: out.fen,
        moves: out.moves,
        ply: out.ply,
        white_ms: out.white_ms,
        black_ms: out.black_ms,
        last_move_at: new Date(now).toISOString(),
        draw_offer: null,
        takeback_offer: null,
      })
      .eq("id", g.id)
      .eq("ply", g.ply)
      .eq("status", "active")
      .select("id");
    if (error) throw error;
    if (!data?.length) continue; // lost the race: read again
    if (out.end) {
      const fresh = await loadGame(db, g.id);
      if (fresh) await endGame(db, fresh, out.end);
    }
    return json({ ok: true, san: out.san, end: out.end });
  }
  return json({ error: "busy" }, 409);
});
