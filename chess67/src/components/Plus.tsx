// v1.9.0 Chess 67 Plus UI: the golden king (badge + top-bar entry), the dev avatar, the calm limit card, locked lines.
import { useEffect, useState, useSyncExternalStore } from "react";
import { navigate } from "../lib/nav.ts";
import { useAccount } from "../lib/account.ts";
import { ONLINE, supa } from "../lib/supa.ts";
import { FREE_PUZZLES, FREE_REVIEWS, PLUS_FEATURES, plusLive, priceLabel, usePlus } from "../lib/plus.ts";
import { localPrices } from "../lib/payments.ts";
import { t } from "../lib/i18n.ts";

/** the golden king: cburnett's king outline, filled gold (no background) */
export function GoldKing(props: { size?: number; title?: string }) {
  const s = props.size ?? 16;
  return (
    <svg className="gold-king" width={s} height={s} viewBox="0 0 45 45" role={props.title ? "img" : undefined} aria-hidden={props.title ? undefined : true} aria-label={props.title}>
      <g fill="none" fillRule="evenodd" stroke="#7a5a0c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
        <path strokeLinejoin="miter" d="M22.5 11.63V6M20 8h5" />
        <path fill="#f4c430" strokeLinecap="butt" strokeLinejoin="miter" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
        <path fill="#f4c430" d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10z" />
        <path stroke="#a87b12" d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" />
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ who has Plus (badge after the flag)
const known = new Map<string, boolean>();
let queue = new Set<string>();
let timer: number | undefined;
let version = 0;
const subs = new Set<() => void>();
function flush() {
  timer = undefined;
  const ids = [...queue];
  queue = new Set();
  if (!ids.length || !ONLINE) return;
  void supa()
    .then((db) => db.rpc("plus_ids", { p_ids: ids }))
    .then(({ data }) => {
      const yes = new Set((data as string[] | null) ?? []);
      ids.forEach((id) => known.set(id, yes.has(id)));
      version++;
      subs.forEach((f) => f());
    })
    .catch(() => {});
}
function ask(id: string) {
  if (known.has(id) || queue.has(id)) return;
  queue.add(id);
  timer ??= window.setTimeout(flush, 30);
}
/** forget cached badges (after a purchase / redeem, so the player's own badge shows) */
export function clearPlusBadges() {
  known.clear();
  version++;
  subs.forEach((f) => f());
}

/** the small golden king after a player's flag; `plus` when the caller already knows */
export function PlusBadge(props: { id?: string | null; plus?: boolean; size?: number }) {
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => version,
  );
  useEffect(() => {
    if (props.plus === undefined && props.id) ask(props.id);
  }, [props.id, props.plus]);
  const on = props.plus ?? (props.id ? known.get(props.id) : false);
  if (!on) return null;
  return (
    <span className="plus-badge" title={t("Chess 67 Plus")}>
      <GoldKing size={props.size ?? 15} title={t("Chess 67 Plus")} />
    </span>
  );
}

/** the developer avatar ("dev-king"): golden king on ink with a small DEV label on top */
export function DevKingAvatar(props: { size?: number }) {
  const size = props.size ?? 36;
  return (
    <span className="pl-avatar dev-avatar" style={{ width: size, height: size }} aria-label={t("Developer")}>
      <GoldKing size={Math.round(size * 0.72)} />
      {size >= 28 && <span className="dev-tag" style={{ fontSize: Math.max(7, Math.round(size * 0.2)) }}>{/* i18n-ignore */ "DEV"}</span>}
    </span>
  );
}

/** top bar: the golden king with "Plus" under it. Not a button shape: just the king, a subtle hover/press. */
export function PlusEntry() {
  const p = usePlus();
  return (
    <button className="plus-entry" onClick={() => navigate("plus")} aria-label={p.plus ? t("Your Plus") : t("Chess 67 Plus")} data-testid="plus-entry">
      <GoldKing size={24} />
      <span>{t("Plus")}</span>
    </button>
  );
}

/** the localised prices once (Paddle / Play), else euros */
export function usePrices() {
  const [local, setLocal] = useState<Partial<Record<"monthly" | "yearly", string>> | null>(null);
  useEffect(() => {
    let alive = true;
    void localPrices().then((p) => alive && setLocal(p));
    return () => {
      alive = false;
    };
  }, []);
  return { monthly: priceLabel("monthly", local?.monthly), yearly: priceLabel("yearly", local?.yearly) };
}

/**
 * The one calm card when a free limit is reached (or a Plus feature is opened): what Plus adds, the price, a button.
 * Shown between puzzles / reviews, never in the middle of one. Guests: "Create a free account to get Plus".
 */
export function PlusCard(props: { reason: "puzzles" | "reviews" | "feature"; title?: string; onClose?: () => void }) {
  const acc = useAccount();
  const p = usePlus();
  const price = usePrices();
  if (!plusLive(p)) return null;
  const head =
    props.title ??
    (props.reason === "puzzles"
      ? t("That's your {count} free puzzles for today", { count: FREE_PUZZLES })
      : props.reason === "reviews"
        ? t("That's your {count} free Game Reviews for today", { count: FREE_REVIEWS })
        : t("This is part of Chess 67 Plus"));
  return (
    <div className="card col plus-card" data-testid="plus-card">
      <div className="row" style={{ gap: 10 }}>
        <GoldKing size={30} />
        <h3 className="grow" style={{ margin: 0 }}>
          {head}
        </h3>
      </div>
      {props.reason !== "feature" && <span className="muted">{t("More tomorrow. Or get Plus and keep going.")}</span>}
      <ul className="plus-list">
        {PLUS_FEATURES.map((f) => (
          <li key={f}>{t(f)}</li>
        ))}
      </ul>
      <div className="plus-price tnum">
        {t("{price} a month or {yearly} a year", { price: price.monthly, yearly: price.yearly })}
      </div>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        {acc.user || !ONLINE ? (
          <button className="btn y" onClick={() => navigate("plus")}>
            {t("Get Plus")}
          </button>
        ) : (
          <button className="btn y" onClick={() => navigate("account", { mode: "signup" })}>
            {t("Create a free account to get Plus")}
          </button>
        )}
        {props.onClose && (
          <button className="btn ghost" onClick={props.onClose}>
            {t("Not now")}
          </button>
        )}
      </div>
    </div>
  );
}

/** a locked section (free players, PLUS_LIVE on): one short line about Plus + a small button */
export function PlusLock(props: { line: string }) {
  return (
    <div className="plus-lock row" data-testid="plus-lock">
      <GoldKing size={20} />
      <span className="grow">{props.line}</span>
      <button className="btn small" onClick={() => navigate("plus")}>
        {t("Get Plus")}
      </button>
    </div>
  );
}
