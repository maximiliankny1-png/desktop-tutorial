// v1.9.1 Part B: while a game is running and you're on another page, a small bar at the top shows it (with the clocks
// for live games); tapping it goes back to the board. The live game keeps running in the background (lib/online.ts
// liveSession); a Sev game is saved and picked up again on return.
import { useSyncExternalStore } from "react";
import { navigate, type NavState } from "../lib/nav.ts";
import { activeLiveGame, activeSession, clocks, myColor, subscribeLive, subscribeSessions } from "../lib/online.ts";
import { lichessPlaying, subscribeLichess } from "../lib/lichess.ts";
import { load } from "../lib/store.ts";
import { formatClock } from "./common.tsx";
import { t } from "../lib/i18n.ts";

const both = (f: () => void) => {
  const a = subscribeLive(f);
  const b = subscribeSessions(f);
  return () => {
    a();
    b();
  };
};

/** the bar's live-game snapshot (changes every clock tick) */
function snap(): string {
  const s = activeSession();
  const g = s?.s.game;
  if (!g || g.status !== "active") return activeLiveGame() ?? "";
  const c = clocks(g);
  return `${g.id}|${g.ply}|${Math.ceil(c.w / 1000)}|${Math.ceil(c.b / 1000)}`;
}

export function GameBar(props: { nav: NavState }) {
  useSyncExternalStore(both, snap);
  const liveId = useSyncExternalStore(subscribeLive, activeLiveGame);
  const lichessId = useSyncExternalStore(subscribeLichess, lichessPlaying);
  const page = props.nav.page;

  if (liveId && !(page === "online" && props.nav.params?.gameId === liveId)) {
    const g = activeSession()?.s.game;
    const me = g ? myColor(g) : null;
    const opp = me === "w" ? "b" : "w";
    const c = g ? clocks(g) : null;
    const myTurn = !!g && !!me && g.fen.split(" ")[1] === me;
    const oppName = g ? ((opp === "w" ? g.white_name : g.black_name) ?? t("deleted player")) : "";
    return (
      <button className="game-bar" data-testid="game-bar" onClick={() => navigate("online", { gameId: liveId })}>
        <span className="gb-dot" aria-hidden />
        <span className="gb-text grow">
          <b>{t("Game in progress")}</b>
          {g && <span className="muted"> · {t("vs {name}", { name: oppName })}</span>}
        </span>
        {g && c && me && (
          <span className="gb-clocks tnum">
            <span className={`gb-clock${myTurn ? " on" : ""}`} aria-label={t("Your clock")}>
              {formatClock(c[me])}
            </span>
            <span className={`gb-clock${!myTurn ? " on" : ""}`} aria-label={t("Opponent's clock")}>
              {formatClock(c[opp])}
            </span>
          </span>
        )}
        {myTurn && <span className="pill gb-turn">{t("Your move")}</span>}
      </button>
    );
  }
  if (lichessId && page !== "lichess") {
    return (
      <button className="game-bar" data-testid="game-bar" onClick={() => navigate("lichess", { gameId: lichessId })}>
        <span className="gb-dot" aria-hidden />
        <span className="gb-text grow">
          <b>{t("Game in progress")}</b>
          <span className="muted"> · {/* i18n-ignore */ "Lichess"}</span>
        </span>
      </button>
    );
  }
  if (page !== "play") {
    const sev = load<{ moves: string[]; savedAt: number; elo: number } | null>("current", null);
    if (sev && sev.moves.length > 0 && Date.now() - sev.savedAt < 24 * 3600_000)
      return (
        <button className="game-bar" data-testid="game-bar" onClick={() => navigate("play", { resume: true })}>
          <span className="gb-dot sev" aria-hidden />
          <span className="gb-text grow">
            <b>{t("Game in progress")}</b>
            <span className="muted"> · {t("vs Sev")}</span>
          </span>
        </button>
      );
  }
  return null;
}
