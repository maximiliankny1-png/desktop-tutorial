// v1.9.0 Plus payments. Website + desktop apps: Paddle Billing (merchant of record, EU VAT), Paddle's checkout in a
// browser window. Nothing here grants Plus: the server does (paddle-webhook, play-verify), and the app re-reads
// `my_plus` afterwards.
// v1.9.1: the app launches without the Play Store (website, APK from the website, desktop apps), so the Android app
// pays through Paddle too: the checkout opens on the website in the phone's browser, exactly like the desktop apps.
// Google Play Billing (PlayBilling plugin, play-verify) stays in the code but is OFF (PLAY_BILLING).
import { callFn, ONLINE } from "./supa.ts";
import { accountState } from "./account.ts";
import { isAndroidApp, isTauri, WEBSITE } from "./platform.ts";
import { refreshPlus, plusState, type Plan } from "./plus.ts";
import { t } from "./i18n.ts";

const env = import.meta.env;
/** Paddle client-side token + price ids (public values; sandbox until the business side is ready) */
export const PADDLE = {
  token: env.VITE_PADDLE_CLIENT_TOKEN as string | undefined,
  sandbox: (env.VITE_PADDLE_ENV as string | undefined) !== "production",
  price: { monthly: env.VITE_PADDLE_PRICE_MONTHLY as string | undefined, yearly: env.VITE_PADDLE_PRICE_YEARLY as string | undefined },
};
/** Google Play subscription product ids (created in the Play Console) */
export const PLAY_PRODUCTS = { monthly: "plus_monthly", yearly: "plus_yearly" } as const;
const PACKAGE = "com.chess67.app";

/** Google Play Billing: off since v1.9.1 (no Play Store release); Android uses Paddle like everything else */
export const PLAY_BILLING = false;
const usePlay = () => isAndroidApp && PLAY_BILLING;

export const paymentsReady = () => (usePlay() ? true : !!(PADDLE.token && PADDLE.price.monthly && PADDLE.price.yearly));

// ------------------------------------------------------------------ Paddle (web)
type PaddleJs = {
  Environment: { set: (e: string) => void };
  Initialize: (o: { token: string; eventCallback?: (e: { name: string }) => void }) => void;
  Checkout: { open: (o: Record<string, unknown>) => void };
  PricePreview: (o: Record<string, unknown>) => Promise<{ data: { details: { lineItems: { price: { id: string }; formattedTotals: { total: string } }[] } } }>;
};
let paddle: Promise<PaddleJs> | null = null;
function loadPaddle(): Promise<PaddleJs> {
  paddle ??= new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    s.onload = () => {
      const P = (window as unknown as { Paddle: PaddleJs }).Paddle;
      if (PADDLE.sandbox) P.Environment.set("sandbox");
      P.Initialize({
        token: PADDLE.token!,
        eventCallback: (e) => {
          // the webhook writes the subscription a moment later: re-read a few times
          if (e.name === "checkout.completed") [2000, 6000, 15000].forEach((ms) => setTimeout(() => void refreshPlus(), ms));
        },
      });
      ok(P);
    };
    s.onerror = () => fail(new Error("paddle"));
    document.head.appendChild(s);
  });
  return paddle;
}

/** localised prices (Paddle on the web, Play on Android); null = show the euro defaults */
export async function localPrices(): Promise<Partial<Record<Plan, string>> | null> {
  try {
    if (usePlay()) {
      const r = await playBilling()?.products({ ids: Object.values(PLAY_PRODUCTS) });
      if (!r) return null;
      const by = Object.fromEntries(r.products.map((p) => [p.id, p.price]));
      return { monthly: by[PLAY_PRODUCTS.monthly], yearly: by[PLAY_PRODUCTS.yearly] };
    }
    if (isTauri || isAndroidApp || !paymentsReady()) return null;
    const P = await loadPaddle();
    const r = await P.PricePreview({ items: [{ priceId: PADDLE.price.monthly, quantity: 1 }, { priceId: PADDLE.price.yearly, quantity: 1 }] });
    const by = Object.fromEntries(r.data.details.lineItems.map((l) => [l.price.id, l.formattedTotals.total]));
    return { monthly: by[PADDLE.price.monthly!], yearly: by[PADDLE.price.yearly!] };
  } catch {
    return null;
  }
}

/** the checkout URL the desktop apps open in the system browser (the website runs Paddle's checkout there) */
export function checkoutUrl(plan: Plan, user: { id: string; email: string }): string {
  const q = new URLSearchParams({ plan, u: user.id, e: user.email });
  return `${WEBSITE}/?plus-checkout=1&${q}`;
}

function openExternal(url: string) {
  if (isAndroidApp) {
    // Capacitor: a _system target opens the phone's browser, not the app's WebView
    window.open(url, "_system");
    return;
  }
  const tauri = (window as unknown as { __TAURI__?: { opener?: { openUrl: (u: string) => Promise<void> } } }).__TAURI__;
  if (tauri?.opener) void tauri.opener.openUrl(url);
  else window.open(url, "_blank", "noopener");
}

/** start a purchase. Returns an error message or null (the Plus state updates by itself afterwards) */
export async function buyPlus(plan: Plan, waiver: boolean): Promise<string | null> {
  const u = accountState().user;
  if (!ONLINE || !u) return t("Create a free account to get Plus");
  if (!waiver) return t("Tick the box to start Plus straight away.");
  if (!paymentsReady()) return t("Payments aren't set up yet.");
  if (usePlay()) return buyOnPlay(plan, u.id);
  // the apps (desktop, and Android without the Play Store) open the website's Paddle checkout in the browser
  if (isTauri || isAndroidApp) {
    openExternal(checkoutUrl(plan, u));
    return null;
  }
  try {
    const P = await loadPaddle();
    P.Checkout.open({
      items: [{ priceId: PADDLE.price[plan], quantity: 1 }],
      customer: u.email ? { email: u.email } : undefined,
      customData: { user_id: u.id, waiver: true },
      settings: { displayMode: "overlay", theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light", allowLogout: false },
    });
    return null;
  } catch {
    return t("Something went wrong. Try again.");
  }
}

/** the website side of a desktop checkout: ?plus-checkout=1&plan=..&u=..&e=.. opens Paddle for that account */
export async function handleCheckoutLink(href: string): Promise<boolean> {
  const url = new URL(href);
  if (url.searchParams.get("plus-checkout") !== "1") return false;
  const plan = url.searchParams.get("plan") === "yearly" ? "yearly" : "monthly";
  const uid = url.searchParams.get("u") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(uid) || !paymentsReady()) return false;
  history.replaceState(null, "", "/");
  const P = await loadPaddle();
  P.Checkout.open({
    items: [{ priceId: PADDLE.price[plan], quantity: 1 }],
    customer: url.searchParams.get("e") ? { email: url.searchParams.get("e") } : undefined,
    customData: { user_id: uid, waiver: true },
    settings: { displayMode: "overlay", allowLogout: false, successUrl: `${WEBSITE}/?plus-done=1` },
  });
  return true;
}

/** "Manage subscription": Paddle's customer portal (a session link from our server) or Play's subscription page */
export async function manageSubscription(): Promise<string | null> {
  const sub = plusState().sub;
  if (!sub) return null;
  if (sub.source === "play") {
    const sku = sub.product_id ? `sku=${encodeURIComponent(sub.product_id)}&` : "";
    openExternal(`https://play.google.com/store/account/subscriptions?${sku}package=${PACKAGE}`);
    return null;
  }
  if (sub.source === "paddle") {
    const r = await callFn<{ url?: string }>("plus-portal", {});
    if (r.error || !r.url) return t("Something went wrong. Try again.");
    openExternal(r.url);
    return null;
  }
  return null;
}

// ------------------------------------------------------------------ Google Play (Android app)
type PlayPurchase = { token: string; orderId: string; products: string[]; acknowledged: boolean };
type PlayBillingPlugin = {
  products(o: { ids: string[] }): Promise<{ products: { id: string; price?: string }[] }>;
  buy(o: { productId: string; accountId: string }): Promise<{ purchases: PlayPurchase[] }>;
  restore(): Promise<{ purchases: PlayPurchase[] }>;
};
function playBilling(): PlayBillingPlugin | null {
  const cap = (window as unknown as { Capacitor?: { Plugins?: Record<string, unknown> } }).Capacitor;
  return (cap?.Plugins?.PlayBilling as PlayBillingPlugin) ?? null;
}

async function verify(purchases: PlayPurchase[]): Promise<string | null> {
  let err: string | null = null;
  for (const p of purchases) {
    const r = await callFn("play-verify", { token: p.token, product: p.products[0] });
    if (r.error) err = r.error === "other_account" ? t("This purchase belongs to another Chess 67 account.") : t("Something went wrong. Try again.");
  }
  await refreshPlus();
  return err;
}

async function buyOnPlay(plan: Plan, accountId: string): Promise<string | null> {
  const pb = playBilling();
  if (!pb) return t("Payments aren't set up yet.");
  try {
    await pb.products({ ids: Object.values(PLAY_PRODUCTS) });
    const r = await pb.buy({ productId: PLAY_PRODUCTS[plan], accountId });
    return await verify(r.purchases);
  } catch (e) {
    const code = (e as { code?: string; message?: string }).code ?? (e as Error).message;
    return code === "canceled" ? null : t("Something went wrong. Try again.");
  }
}

/** "Restore purchases" (Android): every active Play subscription on this Google account, checked by the server */
export async function restorePurchases(): Promise<string> {
  const pb = playBilling();
  if (!pb) return t("Nothing to restore.");
  try {
    const r = await pb.restore();
    if (!r.purchases.length) return t("Nothing to restore.");
    return (await verify(r.purchases)) ?? (plusState().plus ? t("Plus restored.") : t("Nothing to restore."));
  } catch {
    return t("Something went wrong. Try again.");
  }
}
