// v1.9.0 Paddle Billing webhook (notification destination URL: <project>/functions/v1/paddle-webhook).
// Verifies the Paddle-Signature (secret PADDLE_WEBHOOK_SECRET), then writes `subscriptions` with the service role.
// Events: subscription.created / updated / activated / canceled / past_due / paused / resumed, adjustment.created /
// updated (approved refunds and chargebacks end Plus at once). Idempotent: one row per Paddle subscription id.
import { createClient } from "@supabase/supabase-js";
import { paddleRefundEnds, paddleSubRow, verifyPaddleSignature } from "../_shared/plus.ts";

const db = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("C67_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method", { status: 405 });
  const raw = await req.text();
  const ok = await verifyPaddleSignature(req.headers.get("Paddle-Signature"), raw, Deno.env.get("PADDLE_WEBHOOK_SECRET") ?? "");
  if (!ok) return new Response("bad signature", { status: 401 });
  let ev: { event_type?: string; occurred_at?: string; data?: Record<string, unknown> };
  try {
    ev = JSON.parse(raw);
  } catch {
    return new Response("bad json", { status: 400 });
  }
  const type = ev.event_type ?? "";
  const d = (ev.data ?? {}) as Record<string, any>;
  const admin = db();
  if (type.startsWith("subscription.")) {
    const row = paddleSubRow(d);
    if (!row) return new Response("ignored (no user)", { status: 200 });
    // events can arrive out of order: never let an older event overwrite a newer one
    const occurred = ev.occurred_at ?? row.updated_at;
    const { data: cur } = await admin.from("subscriptions").select("updated_at").eq("source", "paddle").eq("external_id", row.external_id).maybeSingle();
    if (cur && Date.parse(cur.updated_at) > Date.parse(occurred)) return new Response("stale", { status: 200 });
    const { error } = await admin.from("subscriptions").upsert({ ...row, updated_at: occurred }, { onConflict: "source,external_id" });
    if (error) {
      console.error(error);
      return new Response("db", { status: 500 }); // Paddle retries
    }
    return new Response("ok");
  }
  if (type.startsWith("adjustment.")) {
    const sub = paddleRefundEnds(d);
    if (sub) {
      const { error } = await admin
        .from("subscriptions")
        .update({ status: "ended", current_period_end: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("source", "paddle")
        .eq("external_id", sub);
      if (error) return new Response("db", { status: 500 });
    }
    return new Response("ok");
  }
  return new Response("ignored");
});
