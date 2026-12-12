// v1.9.0 Plus: pure helpers shared by the paddle-webhook / play-verify edge functions and the Node tests
// (scripts/test-v190-unit.ts). Web Crypto only (Deno and Node both have it).

export interface SubRow {
  user_id: string;
  source: "paddle" | "play";
  plan: "monthly" | "yearly";
  status: "active" | "canceled" | "past_due" | "ended";
  current_period_end: string | null;
  external_id: string;
  customer_id: string | null;
  product_id: string | null;
  updated_at: string;
}

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

/** constant-time compare of two hex strings */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function hmacHex(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

/**
 * Paddle Billing webhook signature: header `Paddle-Signature: ts=<unix>;h1=<hex>[;h1=<hex>]`, h1 = HMAC-SHA256 of
 * `<ts>:<raw body>` with the notification destination's secret. Rejects a missing/bad signature and anything older
 * than 5 minutes (replays).
 */
export async function verifyPaddleSignature(header: string | null, rawBody: string, secret: string, nowMs = Date.now()): Promise<boolean> {
  if (!header || !secret) return false;
  const parts = header.split(";").map((p) => p.trim().split("="));
  const ts = parts.find(([k]) => k === "ts")?.[1];
  const sigs = parts.filter(([k]) => k === "h1").map(([, v]) => v ?? "");
  if (!ts || !/^\d+$/.test(ts) || !sigs.length) return false;
  if (Math.abs(nowMs / 1000 - Number(ts)) > 300) return false;
  const want = await hmacHex(secret, `${ts}:${rawBody}`);
  return sigs.some((s) => same(s.toLowerCase(), want));
}

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();

/** a Paddle subscription entity (subscription.* events) -> our row. null = not ours (no user id) */
export function paddleSubRow(d: Record<string, any>, nowMs = Date.now()): SubRow | null {
  const user = d?.custom_data?.user_id;
  if (typeof user !== "string" || !/^[0-9a-f-]{36}$/i.test(user) || typeof d.id !== "string") return null;
  const interval = d.billing_cycle?.interval ?? d.items?.[0]?.price?.billing_cycle?.interval;
  const plan = interval === "year" ? "yearly" : "monthly";
  const periodEnd = d.current_billing_period?.ends_at ? Date.parse(d.current_billing_period.ends_at) : null;
  let status: SubRow["status"];
  let end: number | null = periodEnd;
  switch (d.status) {
    case "active":
    case "trialing":
      if (d.scheduled_change?.action === "cancel") {
        status = "canceled"; // cancelling keeps Plus until the period ends
        end = d.scheduled_change.effective_at ? Date.parse(d.scheduled_change.effective_at) : periodEnd;
      } else {
        status = "active";
        end = periodEnd != null ? periodEnd + DAY : null; // a day's grace for the renewal event
      }
      break;
    case "past_due":
      status = "past_due"; // Paddle retries the payment: Plus stays for up to 7 days
      end = (periodEnd ?? nowMs) + 7 * DAY;
      break;
    default: // canceled (ended), paused
      status = "ended";
      end = d.canceled_at ? Date.parse(d.canceled_at) : nowMs;
  }
  return {
    user_id: user,
    source: "paddle",
    plan,
    status,
    current_period_end: end == null ? null : iso(end),
    external_id: d.id,
    customer_id: d.customer_id ?? null,
    product_id: d.items?.[0]?.price?.id ?? null,
    updated_at: iso(nowMs),
  };
}

/** adjustment.* events: an approved refund or chargeback ends Plus at once. Returns the subscription id or null */
export function paddleRefundEnds(d: Record<string, any>): string | null {
  const kind = d?.action;
  if (!["refund", "chargeback", "chargeback_warning"].includes(kind)) return null;
  if (kind !== "chargeback" && kind !== "chargeback_warning" && d.status !== "approved") return null;
  return typeof d.subscription_id === "string" ? d.subscription_id : null;
}

/** Google Play subscriptionsv2 resource -> our row (null if it isn't for this account / product) */
export function playSubRow(r: Record<string, any>, user: string, externalId: string, nowMs = Date.now()): SubRow | { error: string } {
  const owner = r?.externalAccountIdentifiers?.obfuscatedExternalAccountId;
  if (owner && owner !== user) return { error: "other_account" };
  const item = r?.lineItems?.[0];
  if (!item?.productId) return { error: "bad_purchase" };
  const exp = item.expiryTime ? Date.parse(item.expiryTime) : nowMs;
  const s = r.subscriptionState as string;
  let status: SubRow["status"];
  if (s === "SUBSCRIPTION_STATE_ACTIVE") status = "active";
  else if (s === "SUBSCRIPTION_STATE_IN_GRACE_PERIOD") status = "past_due";
  else if (s === "SUBSCRIPTION_STATE_CANCELED") status = exp > nowMs ? "canceled" : "ended"; // Plus until expiry
  else status = "ended"; // ON_HOLD, PAUSED, EXPIRED, PENDING, revoked (refunds)
  return {
    user_id: user,
    source: "play",
    plan: /year/i.test(item.productId) ? "yearly" : "monthly",
    status,
    current_period_end: iso(exp),
    external_id: externalId, // sha-256 of the purchase token (stable across renewals)
    customer_id: null,
    product_id: item.productId,
    updated_at: iso(nowMs),
  };
}
