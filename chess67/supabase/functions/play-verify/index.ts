// v1.9.0 Google Play subscriptions.
// 1. POST { token, product } from the Android app (signed in): checks the purchase with the Google Play Developer API
//    (purchases.subscriptionsv2), makes sure it was bought for THIS account (obfuscatedAccountId), acknowledges it and
//    writes `subscriptions`.
// 2. Real-time developer notifications (Pub/Sub push to .../play-verify?key=<PLAY_RTDN_KEY>): renewals, cancellations,
//    refunds and revocations re-check the token and update the row.
// Secrets: GOOGLE_PLAY_SERVICE_ACCOUNT (the service account JSON with "View financial data" + "Manage orders"),
// PLAY_RTDN_KEY (random string in the push URL).
import { admin, caller, json, serve } from "../_shared/server.ts";
import { playSubRow } from "../_shared/plus.ts";

const PACKAGE = "com.chess67.app";
const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases`;

const b64url = (b: ArrayBuffer | Uint8Array | string) =>
  btoa(typeof b === "string" ? b : String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

let cached: { token: string; until: number } | null = null;
/** OAuth access token for the service account (JWT bearer grant, RS256 signed here) */
async function googleToken(): Promise<string> {
  if (cached && cached.until > Date.now() + 60_000) return cached.token;
  const sa = JSON.parse(Deno.env.get("GOOGLE_PLAY_SERVICE_ACCOUNT") ?? "{}");
  if (!sa.private_key || !sa.client_email) throw new Error("no service account");
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/androidpublisher", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claims}`));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claims}.${b64url(sig)}` }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error("google token");
  cached = { token: j.access_token, until: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return cached.token;
}

const sha = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");

/** looks the token up with Google, writes the row; user = the caller (app) or the purchase's own account id (RTDN) */
async function check(token: string, user: string | null): Promise<Response> {
  const g = await googleToken();
  const r = await fetch(`${API}/subscriptionsv2/tokens/${encodeURIComponent(token)}`, { headers: { Authorization: `Bearer ${g}` } });
  if (!r.ok) return json({ error: "bad_purchase" }, 400);
  const sub = await r.json();
  const owner = user ?? sub?.externalAccountIdentifiers?.obfuscatedExternalAccountId;
  if (!owner || !/^[0-9a-f-]{36}$/i.test(owner)) return json({ error: "no_account" }, 400);
  const row = playSubRow(sub, owner, await sha(token));
  if ("error" in row) return json({ error: row.error }, 403);
  const db = admin();
  const { error } = await db.from("subscriptions").upsert(row, { onConflict: "source,external_id" });
  if (error) throw error;
  // unacknowledged purchases are refunded by Google after 3 days
  if (sub.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING" && row.status !== "ended") {
    await fetch(`${API}/subscriptions/${encodeURIComponent(row.product_id!)}/tokens/${encodeURIComponent(token)}:acknowledge`, {
      method: "POST",
      headers: { Authorization: `Bearer ${g}`, "Content-Type": "application/json" },
      body: "{}",
    });
  }
  return json({ ok: true, status: row.status, ends: row.current_period_end });
}

serve(async (req, body) => {
  // Pub/Sub push (RTDN)
  const key = new URL(req.url).searchParams.get("key");
  if (key !== null) {
    if (!Deno.env.get("PLAY_RTDN_KEY") || key !== Deno.env.get("PLAY_RTDN_KEY")) return json({ error: "forbidden" }, 403);
    const msg = (body.message ?? {}) as { data?: string };
    let n: { subscriptionNotification?: { purchaseToken?: string }; voidedPurchaseNotification?: { purchaseToken?: string } } = {};
    try {
      n = JSON.parse(atob(msg.data ?? ""));
    } catch {
      return json({ ok: true }); // test notifications etc.
    }
    const token = n.subscriptionNotification?.purchaseToken ?? n.voidedPurchaseNotification?.purchaseToken;
    if (!token) return json({ ok: true });
    if (n.voidedPurchaseNotification) {
      // refunded / charged back: Plus ends now
      await admin().from("subscriptions").update({ status: "ended", current_period_end: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("source", "play").eq("external_id", await sha(token));
      return json({ ok: true });
    }
    return check(token, null);
  }
  // the app
  const me = await caller(req);
  if (!me) return json({ error: "not_signed_in" }, 401);
  if (typeof body.token !== "string" || body.token.length > 1000) return json({ error: "bad_purchase" }, 400);
  return check(body.token, me.id);
});
