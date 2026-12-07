// POST { game, action } -> { ok, ... } | { error }
// action: resign | abort | draw-offer | draw-accept | draw-decline | takeback-offer | takeback-accept | takeback-decline
//         | claim-disconnect
import { canAbort, disconnectEnding, DISCONNECT_MS, other, takeback } from "../_shared/rules.ts";
import { admin, caller, colorOf, endGame, json, loadGame, serve } from "../_shared/server.ts";

serve(async (req, body) => {
  const me = await caller(req);
  if (!me) return json({ error: "not_signed_in" }, 401);
  const db = admin();
  const g = await loadGame(db, body.game);
  if (!g) return json({ error: "not_found" }, 404);
  const color = colorOf(g, me.id);
  if (!color) return json({ error: "not_a_player" }, 403);
  if (g.status !== "active") return json({ error: "not_active" }, 409);
  const opp = other(color);
  // a field change guarded by ply, so an offer can't land on a position it wasn't made in
  const patch = async (p: Record<string, unknown>) => {
    const { data, error } = await db.from("games").update(p).eq("id", g.id).eq("ply", g.ply).eq("status", "active").select("id");
    if (error) throw error;
    return data?.length ? json({ ok: true }) : json({ error: "changed" }, 409);
  };

  switch (body.action) {
    case "resign":
      if (g.ply < 2) return json({ error: "use_abort" }, 409);
      return json({ ok: await endGame(db, g, { result: color === "w" ? "0-1" : "1-0", reason: "resignation" }) });

    case "abort":
      if (!canAbort(g)) return json({ error: "too_late" }, 409);
      return json({ ok: await endGame(db, g, { result: null, reason: "aborted" }) });

    case "draw-offer":
      if (g.draw_offer === opp) return json({ ok: await endGame(db, g, { result: "1/2-1/2", reason: "agreement" }) });
      return patch({ draw_offer: color });
    case "draw-accept":
      if (g.draw_offer !== opp) return json({ error: "no_offer" }, 409);
      return json({ ok: await endGame(db, g, { result: "1/2-1/2", reason: "agreement" }) });
    case "draw-decline":
      if (g.draw_offer !== opp) return json({ error: "no_offer" }, 409);
      return patch({ draw_offer: null });

    case "takeback-offer":
      if (g.rated) return json({ error: "rated" }, 409);
      if (!takeback(g, color)) return json({ error: "nothing_to_take_back" }, 409);
      return patch({ takeback_offer: color });
    case "takeback-accept": {
      if (g.takeback_offer !== opp) return json({ error: "no_offer" }, 409);
      const tb = takeback(g, opp);
      if (!tb) return patch({ takeback_offer: null });
      // the clocks keep their current values; the side to move after the takeback starts its time now
      const now = Date.now();
      const turn = g.fen.split(" ")[1];
      const used = g.ply >= 2 ? Math.max(0, now - Date.parse(g.last_move_at)) : 0;
      return patch({
        fen: tb.fen,
        moves: tb.moves,
        ply: tb.ply,
        white_ms: turn === "w" ? g.white_ms - used : g.white_ms,
        black_ms: turn === "b" ? g.black_ms - used : g.black_ms,
        last_move_at: new Date(now).toISOString(),
        takeback_offer: null,
        draw_offer: null,
      });
    }
    case "takeback-decline":
      if (g.takeback_offer !== opp) return json({ error: "no_offer" }, 409);
      return patch({ takeback_offer: null });

    case "claim-disconnect": {
      const oppId = color === "w" ? g.black_id : g.white_id;
      const { data } = await db.from("game_presence").select("user_id, seen_at").eq("game_id", g.id);
      const seen = (id: string | null) => {
        const r = (data ?? []).find((x: { user_id: string }) => x.user_id === id) as { seen_at: string } | undefined;
        return r ? Date.parse(r.seen_at) : Date.parse(g.created_at);
      };
      const now = Date.now();
      if (now - seen(me.id) > 20_000) return json({ error: "you_are_offline" }, 409);
      if (oppId && now - seen(oppId) < DISCONNECT_MS) return json({ error: "opponent_connected", wait: DISCONNECT_MS - (now - seen(oppId)) }, 409);
      const end = disconnectEnding(g, color);
      return json({ ok: await endGame(db, g, end), end });
    }
  }
  return json({ error: "unknown_action" }, 400);
});
