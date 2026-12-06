import { useEffect, useState } from "react";
import { isIOSSafari, isStandalone, isWeb } from "../lib/platform.ts";
import { load, save } from "../lib/store.ts";
import { Icon } from "./icons.tsx";
import { t } from "../lib/i18n.ts";

/** iOS share glyph (box with an arrow up), drawn to match Safari's button */
const ShareGlyph = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12M8 7l4-4 4 4" />
    <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" />
  </svg>
);

const KEY = "installHintSeen";

/**
 * One-time hint for iPhone/iPad Safari visitors: Safari has no install button, so tell them about
 * Share > Add to Home Screen. Shown once per device (also the Settings > Install card explains it).
 */
export default function InstallHint() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!isWeb || !isIOSSafari || isStandalone() || load(KEY, false)) return;
    const tt = setTimeout(() => {
      setShow(true);
      save(KEY, true);
    }, 3000);
    return () => clearTimeout(tt);
  }, []);
  if (!show) return null;
  return (
    <div className="install-hint" role="status">
      <img src="/icons/apple-touch-icon-v2.png" alt="" />
      <div className="grow">
        <b>{t("Install Chess 67")}</b>
        <div>
          {t("Tap")} <ShareGlyph /> <b>{t("Share")}</b>{t(", then")} <b>{t("Add to Home Screen")}</b>.
        </div>
      </div>
      <button className="btn icon ghost" aria-label={t("Dismiss")} onClick={() => setShow(false)}>
        <Icon.x />
      </button>
    </div>
  );
}
