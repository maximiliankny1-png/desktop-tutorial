import { navigate, type Page } from "../lib/nav.ts";
import { Icon } from "../components/icons.tsx";
import { ACHIEVEMENTS, progressStore } from "../lib/progress.ts";
import { APP_VERSION } from "../lib/platform.ts";
import { t } from "../lib/i18n.ts";
import { useAccount } from "../lib/account.ts";
import { ONLINE } from "../lib/supa.ts";
import { useEffect } from "react";
import Downloads from "../components/Downloads.tsx";

/** v1.6 More (the rook): Achievements, Board editor, Coordinates, Settings, About */
export default function More(props: { section?: string }) {
  // v1.8.2: the About / footer link "Download the app" lands on the download section
  useEffect(() => {
    if (props.section === "download") setTimeout(() => document.getElementById("download")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }, [props.section]);
  const prog = progressStore.use();
  const earned = ACHIEVEMENTS.filter((a) => prog.unlocked[a.id]).length;
  const acc = useAccount();
  const rows: { label: string; sub: string; piece: string; go: () => void; page?: Page }[] = [
    { label: t("Achievements"), sub: t("{earned} of {total} earned", { earned, total: ACHIEVEMENTS.length }), piece: "wK", go: () => navigate("achievements") },
    { label: t("Board editor"), sub: t("Set up any position"), piece: "wQ", go: () => navigate("editor") },
    { label: t("Coordinates"), sub: t("Find squares fast"), piece: "wN", go: () => navigate("coords") },
    ...(ONLINE
      ? [{ label: t("Account"), sub: acc.profile ? acc.profile.username : t("Sign in for friends and online games"), piece: "wP", go: () => navigate("account") }]
      : []),
    { label: t("Settings"), sub: t("Board, sound, language, data"), piece: "wR", go: () => navigate("settings") },
    { label: t("About"), sub: t("v{APP_VERSION} · Stockfish 19 · Maia", { APP_VERSION }), piece: "wB", go: () => navigate("settings", { section: "about" }) },
  ];
  return (
    <div className="page more-page">
      <h1>
        <span className="mark">{t("More")}</span>
      </h1>
      <div className="more-list">
        {rows.map((r) => (
          <button key={r.label} className="more-row" onClick={r.go}>
            <img src={`/pieces/cburnett/${r.piece}.svg`} alt="" className="nav-piece" draggable={false} />
            <span className="t">
              <b>{r.label}</b>
              <span>{r.sub}</span>
            </span>
            <span className="chev" aria-hidden>
              <Icon.next />
            </span>
          </button>
        ))}
      </div>
      <Downloads />
    </div>
  );
}
