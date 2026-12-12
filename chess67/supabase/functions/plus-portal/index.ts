// v1.9.0 "Manage subscription" for Paddle: POST {} (signed in) -> { url } of a Paddle customer portal session for the
// caller's own Paddle customer (from `subscriptions`, never from the client). Secrets: PADDLE_API_KEY, PADDLE_ENV.
import { admin, caller, json, serve } from "../_shared/server.ts";

serve(async (req) => {
  const me = await caller(req);
  if (!me) return json({ error: "not_signed_in" }, 401);
  const { data } = await admin()
    .from("subscriptions")
    .select("customer_id, external_id")
    .eq("user_id", me.id)
    .eq("source", "paddle")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data?.customer_id) return json({ error: "no_subscription" }, 404);
  const base = Deno.env.get("PADDLE_ENV") === "production" ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";
  const r = await fetch(`${base}/customers/${encodeURIComponent(data.customer_id)}/portal-sessions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("PADDLE_API_KEY") ?? ""}`, "Content-Type": "application/json" },
    body: JSON.stringify({ subscription_ids: [data.external_id] }),
  });
  const j = await r.json().catch(() => null);
  const url = j?.data?.urls?.general?.overview;
  if (!r.ok || !url) return json({ error: "paddle" }, 502);
  return json({ url });
});
