// POST { game } -> { ended, end? }
// Called by a client when the opponent's clock reaches 0 (or a first move doesn't come): the server checks its own
// clock and ends the game only if time really ran out.
import { checkTimeout } from "../_shared/rules.ts";
import { admin, caller, colorOf, endGame, json, loadGame, serve } from "../_shared/server.ts";

serve(async (req, body) => {
  const me = await caller(req);
  if (!me) return json({ error: "not_signed_in" }, 401);
  const db = admin();
  const g = await loadGame(db, body.game);
  if (!g) return json({ error: "not_found" }, 404);
  if (!colorOf(g, me.id)) return json({ error: "not_a_player" }, 403);
  const end = checkTimeout(g, Date.now());
  if (!end) return json({ ended: false });
  const ended = await endGame(db, g, end);
  return json({ ended, end });
});
