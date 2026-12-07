// POST { login, password } -> { session: { access_token, refresh_token } } | { error }
// login = username OR email. For a username the email is looked up here, on the server, and never sent to the client.
// Wrong name and wrong password give the same answer ("wrong"), and both take about as long.
// Rate limit: 5 tries per minute per IP and per name.
import { admin, anon, json, serve } from "../_shared/server.ts";

serve(async (req, body) => {
  const login = typeof body.login === "string" ? body.login.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!login || !password || login.length > 320 || password.length > 200) return json({ error: "wrong" }, 400);
  const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "?").split(",")[0].trim();

  const db = admin();
  const { data: allowed, error: rlErr } = await db.rpc("signin_attempt", { p_ip: ip, p_login: login });
  if (rlErr) throw rlErr;
  if (!allowed) return json({ error: "rate" }, 429);

  let email = login;
  if (!login.includes("@")) {
    const { data } = await db.rpc("email_for_username", { p_name: login });
    // unknown name: still try a sign-in with an address that can't exist, so the timing matches a real attempt
    email = (data as string | null) ?? `nobody+${crypto.randomUUID()}@invalid.chess67`;
  }
  const { data, error } = await anon().auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    // "email not confirmed" only comes back after a correct password, so it reveals nothing to a stranger
    if (error?.code === "email_not_confirmed") return json({ error: "unconfirmed" }, 403);
    return json({ error: "wrong" }, 400);
  }
  return json({ session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } });
});
