// POST {} -> { ok }
// Deletes the caller's account (Google Play requires it): profile, friends, blocks, challenges, ratings, presence,
// synced progress. Live games are resigned (or aborted); finished games stay, with the player shown as
// "deleted player" (name and picture removed from the game, the link to the account set to null).
import { other } from "../_shared/rules.ts";
import { admin, caller, colorOf, endGame, json, loadGame, serve } from "../_shared/server.ts";

serve(async (req) => {
  const me = await caller(req);
  if (!me) return json({ error: "not_signed_in" }, 401);
  const db = admin();

  const { data: live } = await db.from("games").select("id").eq("status", "active").or(`white_id.eq.${me.id},black_id.eq.${me.id}`);
  for (const { id } of live ?? []) {
    const g = await loadGame(db, id);
    if (!g) continue;
    const c = colorOf(g, me.id)!;
    await endGame(db, g, g.ply < 2 ? { result: null, reason: "aborted" } : { result: other(c) === "w" ? "1-0" : "0-1", reason: "resignation" });
  }
  await db.from("games").update({ white_name: null, white_avatar: null }).eq("white_id", me.id);
  await db.from("games").update({ black_name: null, black_avatar: null }).eq("black_id", me.id);
  await db.from("game_chat").update({ user_id: null }).eq("user_id", me.id);

  // auth.users -> profiles cascades to everything personal; games keep their rows with the id set to null
  const { error } = await db.auth.admin.deleteUser(me.id);
  if (error) throw error;
  return json({ ok: true });
});
