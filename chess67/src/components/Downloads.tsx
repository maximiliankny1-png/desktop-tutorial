// v1.8.2 website only: More > Download the app. One card per system (version, size, a big download button), the
// visitor's own system highlighted, iPhone/iPad get "Add to Home Screen" steps instead, SHA-256 under "Details".
// Links come from /downloads.json (written at deploy time from the newest chess67-v* release).
import { useEffect, useState } from "react";
import { detectPlatform, formatSize, type AssetKind, type DownloadsJson, type Platform } from "../lib/downloads.ts";
import { isNativeApp } from "../lib/platform.ts";
import { t } from "../lib/i18n.ts";

const SHA = "SHA-256:"; // i18n-ignore
const RELEASES = "https://github.com/maximiliankny1-png/desktop-tutorial/releases";

export default function Downloads() {
  const [data, setData] = useState<DownloadsJson | null | "error">(null);
  const [details, setDetails] = useState(false);
  useEffect(() => {
    if (isNativeApp) return;
    fetch("/downloads.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setData)
      .catch(() => setData("error"));
  }, []);
  if (isNativeApp) return null; // the desktop and Android apps never show it
  const mine = detectPlatform(navigator.userAgent, navigator.maxTouchPoints || 0);
  const cards: { os: Platform; nm: string; kinds: { kind: AssetKind; ext: string }[]; note?: string }[] = [
    { os: "windows", nm: "Windows", kinds: [{ kind: "windows", ext: ".exe" }] },
    { os: "mac", nm: "macOS", kinds: [{ kind: "mac", ext: ".dmg" }], note: t("First time: right-click the app, then Open.") },
    {
      os: "linux",
      nm: "Linux",
      kinds: [
        { kind: "appimage", ext: "AppImage" },
        { kind: "deb", ext: ".deb" },
      ],
    },
    { os: "android", nm: "Android", kinds: [{ kind: "android", ext: "APK" }], note: t("Allow \"Install unknown apps\" for your browser when asked.") },
  ];
  // the visitor's own system first
  cards.sort((a, b) => Number(b.os === mine) - Number(a.os === mine));
  const d = data && data !== "error" ? data : null;
  return (
    <section className="downloads" id="download" aria-labelledby="dl-title">
      <h2 id="dl-title">{t("Download the app")}</h2>
      <p className="muted small">{t("Chess 67 is free. The apps work offline and use the full engine on your computer.")}</p>
      {mine === "ios" && (
        <div className="card dl-ios" data-os="ios">
          <b>{t("On iPhone and iPad, add the website to your Home Screen:")}</b>
          <ol>
            <li>{t("Open chess-67.pages.dev in Safari.")}</li>
            <li>{t("Tap Share (the square with the arrow).")}</li>
            <li>{t("Tap Add to Home Screen, then Add.")}</li>
          </ol>
        </div>
      )}
      {data === "error" && (
        <div className="card muted">
          <a href={RELEASES} target="_blank" rel="noreferrer">
            {t("All downloads are on GitHub")}
          </a>
        </div>
      )}
      <div className="dl-grid">
        {cards.map((c) => {
          const files = c.kinds.map((k) => ({ ...k, a: d?.assets[k.kind] })).filter((k) => k.a || !d);
          return (
            <div key={c.os} className={`card dl-card${c.os === mine ? " mine" : ""}`} data-os={c.os}>
              {c.os === mine && <span className="dl-rec">{c.os === "android" ? t("Recommended for your phone") : t("Recommended for your computer")}</span>}
              <h3>{c.nm}</h3>
              <span className="muted small tnum">{d ? t("Version {version}", { version: d.version }) : "…"}</span>
              {d && !files.length && <span className="muted small">{t("Not in this release yet")}</span>}
              {files.map((f) =>
                f.a ? (
                  <a key={f.kind} className="btn primary big wide dl-btn" href={f.a.url} rel="noreferrer" data-kind={f.kind}>
                    {t("Download {kind}", { kind: f.ext })} <span className="dl-size tnum">{formatSize(f.a.size)}</span>
                  </a>
                ) : (
                  <span key={f.kind} className="btn big wide dl-btn" aria-disabled>
                    …
                  </span>
                ),
              )}
              {c.note && <span className="faint small">{c.note}</span>}
              {details &&
                files.map(
                  (f) =>
                    f.a?.sha256 && (
                      <code key={f.kind} className="dl-sha">
                        {[f.ext, SHA, f.a.sha256].join(" ")}
                      </code>
                    ),
                )}
            </div>
          );
        })}
      </div>
      <button type="button" className="btn ghost small dl-details" aria-expanded={details} onClick={() => setDetails((x) => !x)}>
        {details ? t("Hide details") : t("Details (SHA-256 checksums)")}
      </button>
    </section>
  );
}
