// v1.9.0 the Plus section (opened by the golden king in the top bar): status or plans, then "Redeem code" at the bottom.
import { useEffect, useState } from "react";
import { Marked } from "../components/Mark.tsx";
import { GoldKing, clearPlusBadges, usePrices } from "../components/Plus.tsx";
import { useAccount } from "../lib/account.ts";
import { navigate } from "../lib/nav.ts";
import { ONLINE, supa } from "../lib/supa.ts";
import { PLUS_FEATURES, plusLive, refreshPlus, usePlus, type Plan } from "../lib/plus.ts";
import { buyPlus, manageSubscription, PLAY_BILLING, restorePurchases } from "../lib/payments.ts";
import { isAndroidApp, WEBSITE } from "../lib/platform.ts";
import { toast } from "../lib/toast.ts";
import { LEGAL } from "./Account.tsx";
import { currentLanguage, t } from "../lib/i18n.ts";

/** redeem_promo answers -> what the player reads */
export function redeemMessage(r: { status: string; ends?: string | null; forever?: boolean }): string {
  switch (r.status) {
    case "ok":
      return r.forever || !r.ends
        ? t("Code redeemed: you have Plus for good.")
        : t("Code redeemed: Plus until {date}.", { date: new Date(r.ends).toLocaleDateString(currentLanguage(), { year: "numeric", month: "long", day: "numeric" }) });
    case "used":
      return t("You've already used this code.");
    case "expired":
      return t("This code has expired.");
    case "full":
      return t("This code has been used up.");
    case "rate":
      return t("Too many tries. Wait a few minutes.");
    case "guest":
      return t("Sign in to redeem a code.");
    default:
      return t("That code doesn't work. Check it and try again.");
  }
}

function Redeem() {
  const acc = useAccount();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!ONLINE) return null;
  const go = async () => {
    if (!acc.user) return navigate("account");
    setBusy(true);
    try {
      const db = await supa();
      const { data, error } = await db.rpc("redeem_promo", { p_code: code.trim() });
      const r = error ? { status: navigator.onLine ? "invalid" : "offline" } : (data as { status: string; ends?: string; forever?: boolean });
      setMsg({ ok: r.status === "ok", text: r.status === "offline" ? t("You're offline.") : redeemMessage(r) });
      if (r.status === "ok") {
        setCode("");
        await refreshPlus();
        clearPlusBadges();
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      className="plus-redeem"
      onSubmit={(e) => {
        e.preventDefault();
        if (code.trim()) void go();
      }}
    >
      <label htmlFor="plus-code" className="small">
        {t("Have a code?")}
      </label>
      <div className="row" style={{ gap: 8 }}>
        <input id="plus-code" className="grow" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("Enter code")} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={64} />
        <button className="btn" type="submit" disabled={busy || !code.trim()}>
          {t("Redeem code")}
        </button>
      </div>
      {msg && (
        <span className={`small ${msg.ok ? "good-ink" : "bad-ink"}`} role="status" data-testid="redeem-msg">
          {msg.text}
        </span>
      )}
    </form>
  );
}

export default function PlusPage() {
  const acc = useAccount();
  const p = usePlus();
  const price = usePrices();
  const live = plusLive(p);
  const [plan, setPlan] = useState<Plan>("yearly");
  const [waiver, setWaiver] = useState(false);
  const [busy, setBusy] = useState(false);
  // v1.9.2: the public address chess-67.pages.dev/plus (boot.tsx); leaving the page gives the plain address back
  useEffect(() => () => void (location.pathname.startsWith("/plus") && history.replaceState(null, "", "/")), []);
  const date = (iso: string) => new Date(iso).toLocaleDateString(currentLanguage(), { year: "numeric", month: "long", day: "numeric" });

  const buy = async () => {
    setBusy(true);
    const e = await buyPlus(plan, waiver);
    setBusy(false);
    if (e) toast(e);
  };

  let body: JSX.Element;
  if (p.plus) {
    const s = p.sub;
    body = (
      <div className="card col plus-status" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 10 }}>
          <GoldKing size={34} />
          <h2 style={{ margin: 0 }}>{t("You have Plus")}</h2>
        </div>
        <span className="muted">
          {!s || !s.current_period_end
            ? t("Plus for good. Thank you!")
            : s.status === "canceled"
              ? t("Cancelled. Plus stays until {date}.", { date: date(s.current_period_end) })
              : s.source === "promo"
                ? t("From a code. Plus until {date}.", { date: date(s.current_period_end) })
                : t("Renews on {date}.", { date: date(s.current_period_end) })}
        </span>
        {s && (s.source === "paddle" || s.source === "play") && (
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <button className="btn" onClick={async () => { const e = await manageSubscription(); if (e) toast(e); }}>
              {t("Manage subscription")}
            </button>
          </div>
        )}
      </div>
    );
  } else if (!live) {
    body = (
      <div className="card col" style={{ gap: 10 }} data-testid="plus-off">
        <h2 style={{ margin: 0 }}>{t("Everything is free right now")}</h2>
        <span className="muted">{t("Chess 67 Plus isn't on sale yet. Until it is, everything below is free for everyone.")}</span>
        <div className="plus-plans" data-testid="plus-prices">
          {(["yearly", "monthly"] as Plan[]).map((pl) => (
            <div key={pl} className="plus-plan">
              <b>{pl === "yearly" ? t("Yearly") : t("Monthly")}</b>
              <span className="tnum plus-plan-price" dir="ltr">{pl === "yearly" ? price.yearly : price.monthly}</span>
              <span className="small muted">{pl === "yearly" ? t("per year") : t("per month")}</span>
            </div>
          ))}
        </div>
        <span className="small muted">{t("Renews automatically until you cancel. Cancel any time: Plus stays until the end of the period.")}</span>
        <button className="btn big" disabled style={{ alignSelf: "flex-start" }}>
          {t("Coming soon")}
        </button>
      </div>
    );
  } else {
    body = (
      <div className="card col plus-buy" style={{ gap: 14 }}>
        <div className="plus-plans" role="radiogroup" aria-label={t("Plan")}>
          {(["yearly", "monthly"] as Plan[]).map((pl) => (
            <button key={pl} type="button" role="radio" aria-checked={plan === pl} className={`plus-plan${plan === pl ? " on" : ""}`} onClick={() => setPlan(pl)}>
              <b>{pl === "yearly" ? t("Yearly") : t("Monthly")}</b>
              <span className="tnum plus-plan-price">{pl === "yearly" ? price.yearly : price.monthly}</span>
              <span className="small muted">{pl === "yearly" ? t("per year") : t("per month")}</span>
              {pl === "yearly" && <span className="pill plus-save">{t("Save 44%")}</span>}
            </button>
          ))}
        </div>
        {acc.user ? (
          <>
            <label className="plus-waiver row">
              <input type="checkbox" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
              <span className="small">{t("Start Plus straight away. I understand that I lose my 14-day right of withdrawal once it starts.")}</span>
            </label>
            <button className="btn y big" disabled={busy || !waiver} onClick={buy} data-testid="plus-buy">
              {t("Get Plus")}
            </button>
            <span className="small muted">
              {t("Renews automatically until you cancel. Cancel any time: Plus stays until the end of the period.")}{" "}
              <a href={`${WEBSITE}/terms/#plus`} target="_blank" rel="noreferrer">
                {t("Terms")}
              </a>
            </span>
          </>
        ) : (
          <button className="btn y big" onClick={() => navigate("account", { mode: "signup" })}>
            {t("Create a free account to get Plus")}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="page plus-page">
      <div className="col" style={{ gap: 16, maxWidth: 620 }}>
        <div className="row plus-head" style={{ gap: 14 }}>
          <GoldKing size={52} />
          <h1>
            <Marked text={t("Chess 67 [Plus]")} />
          </h1>
        </div>
        {body}
        <div className="card col" style={{ gap: 8 }}>
          <h3 style={{ margin: 0 }}>{t("What Plus adds")}</h3>
          <ul className="plus-list">
            {PLUS_FEATURES.map((f) => (
              <li key={f}>{t(f)}</li>
            ))}
          </ul>
          <span className="small muted">{t("Always free: every lesson video and its practice, Sev, friends and online play, the openings explorer, the daily puzzle, 25 puzzles and 2 Game Reviews a day.")}</span>
        </div>
        {isAndroidApp && PLAY_BILLING && acc.user && (
          <button className="btn ghost small" style={{ alignSelf: "flex-start" }} onClick={async () => toast(await restorePurchases())}>
            {t("Restore purchases")}
          </button>
        )}
        <Redeem />
        <div className="row wrap legal-links small" style={{ gap: 14 }} data-testid="plus-legal">
          {(
            [
              [t("Terms of use"), LEGAL.terms],
              [t("Privacy policy"), LEGAL.privacy],
              [t("Refunds and withdrawal"), `${WEBSITE}/terms/#refunds`],
              [t("Legal notice"), LEGAL.legal],
            ] as const
          ).map(([label, href]) => (
            <a key={href} href={href} target="_blank" rel="noreferrer">
              {label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
