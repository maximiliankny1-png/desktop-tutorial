// v1.9.0 ad spaces for free players (built, switched off). Calm, fixed places only, never ad breaks:
//  - desktop/website: one panel in the side column (Home's right column, the Review/Analysis side panel);
//  - phones: one small banner at the END of Home and the Learn list (in the page flow, never fixed, never over the board).
// Never during a game, a puzzle, a lesson or an exam; Plus players see none; nothing while PLUS_LIVE is off.
// For now the spaces show our own posters. A real network plugs in behind ADS_LIVE (off) + a consent banner:
// AdSense on the website (VITE_ADSENSE_CLIENT / VITE_ADSENSE_SLOT_*), AdMob on Android (native plugin, not added yet),
// never third-party ads in the desktop apps.
import { useEffect, useMemo, useRef, useState } from "react";
import { navigate, type Page } from "../lib/nav.ts";
import { plusLive, usePlus } from "../lib/plus.ts";
import { adsShown, CALM_PAGES, popupAllowed } from "../lib/plusRules.ts";
import { isWeb } from "../lib/platform.ts";
import { activeLiveGame } from "../lib/online.ts";
import { GoldKing, PlusCard } from "./Plus.tsx";
import { Modal } from "./common.tsx";
import { t } from "../lib/i18n.ts";

type Poster = { id: string; title: string; line: string; go: () => void; cta: string };
const POSTERS = (): Poster[] => [
  { id: "plus", title: t("Chess 67 Plus"), line: t("Unlimited puzzles and reviews, no ads."), go: () => navigate("plus"), cta: t("See Plus") },
  { id: "daily", title: t("Today's puzzle"), line: t("One new puzzle every day, free."), go: () => navigate("puzzles", { tab: "daily" }), cta: t("Solve it") },
  { id: "course", title: t("Your next lesson"), line: t("Ten minutes a day adds up."), go: () => navigate("courses"), cta: t("Continue") },
  { id: "invite", title: t("Invite a friend"), line: t("Play your friends online for free."), go: () => navigate("friends"), cta: t("Add friends") },
];

/** consent for a real ad network (EU): stored once the banner exists; until then always false */
export const adConsent = () => localStorage.getItem("c67-ad-consent") === "yes";
const ADSENSE = import.meta.env.VITE_ADSENSE_CLIENT as string | undefined;

/** a real network slot (website + AdSense only; ADS_LIVE on and consent given), else null */
function NetworkSlot(props: { slot: "side" | "banner" }) {
  const ref = useRef<HTMLModElement>(null);
  const id = import.meta.env[props.slot === "side" ? "VITE_ADSENSE_SLOT_SIDE" : "VITE_ADSENSE_SLOT_BANNER"] as string | undefined;
  useEffect(() => {
    if (!ADSENSE || !id) return;
    if (!document.querySelector("script[data-c67-adsense]")) {
      const s = document.createElement("script");
      s.async = true;
      s.dataset.c67Adsense = "1";
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}`;
      document.head.appendChild(s);
    }
    try {
      ((window as unknown as { adsbygoogle: unknown[] }).adsbygoogle ||= []).push({});
    } catch {
      /* blocked */
    }
  }, [id]);
  if (!ADSENSE || !id) return null;
  return <ins ref={ref} className="adsbygoogle" style={{ display: "block" }} data-ad-client={ADSENSE} data-ad-slot={id} data-ad-format={props.slot === "side" ? "rectangle" : "horizontal"} />;
}

/** one ad space: our own poster (or, later, a network slot) */
export function AdSlot(props: { kind: "side" | "banner" }) {
  const p = usePlus();
  const poster = useMemo(() => {
    const list = POSTERS();
    return list[Math.floor(Date.now() / 3_600_000) % list.length]; // changes every hour, not on every render
  }, []);
  if (!adsShown({ live: plusLive(p), plus: p.plus }) || activeLiveGame()) return null;
  const network = p.adsLive && isWeb && adConsent();
  return (
    <aside className={`ad-slot ad-${props.kind}`} aria-label={t("Advertisement")} data-testid={`ad-${props.kind}`}>
      <span className="ad-label">{network ? t("Advertisement") : t("From Chess 67")}</span>
      {network ? (
        <NetworkSlot slot={props.kind} />
      ) : (
        <button className="ad-poster" onClick={poster.go}>
          {poster.id === "plus" && <GoldKing size={props.kind === "side" ? 34 : 24} />}
          <span className="col grow" style={{ gap: 2, minWidth: 0 }}>
            <b>{poster.title}</b>
            <span className="small muted">{poster.line}</span>
          </span>
          <span className="btn small">{poster.cta}</span>
        </button>
      )}
    </aside>
  );
}

// ------------------------------------------------------------------ the one pop-up: our own Plus card
const LAUNCHES = "c67-launches";
const SNOOZE = "c67-plus-popup-until";
let shownThisLaunch = false;
const launches = (() => {
  try {
    const n = Number(localStorage.getItem(LAUNCHES) ?? "0") + 1;
    localStorage.setItem(LAUNCHES, String(n));
    return n;
  } catch {
    return 1;
  }
})();
export function AdPopup(props: { page: Page }) {
  const p = usePlus();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const tm = window.setTimeout(() => {
      const until = Number(localStorage.getItem(SNOOZE) ?? "0");
      if (popupAllowed({ launches, shown: shownThisLaunch, until, now: Date.now(), page: props.page, live: plusLive(p), plus: p.plus, inGame: !!activeLiveGame() })) {
        shownThisLaunch = true;
        setOpen(true);
      }
    }, 20_000);
    return () => clearTimeout(tm);
  }, [props.page, p]);
  if (!open || !(CALM_PAGES as string[]).includes(props.page)) return null;
  const close = () => setOpen(false);
  return (
    <Modal onClose={close} width={440}>
      <div className="col plus-popup" role="dialog" aria-label={t("Chess 67 Plus")} style={{ gap: 8 }}>
        <button className="btn ghost icon plus-popup-x" aria-label={t("Close")} onClick={close}>
          ×
        </button>
        <PlusCard reason="feature" title={t("Get more from Chess 67")} />
        <button
          className="btn ghost small"
          onClick={() => {
            localStorage.setItem(SNOOZE, String(Date.now() + 7 * 86_400_000));
            close();
          }}
        >
          {t("Don't show again for 7 days")}
        </button>
      </div>
    </Modal>
  );
}
