import { useEffect, useState } from "react";
import { Chess } from "../lib/chess.ts";
import { Icon } from "../components/icons.tsx";
import { navigate } from "../lib/nav.ts";
import { saveGame, settingsStore, useSettings, gamesStore, type SavedGame } from "../lib/store.ts";
import { splitPgn, normalizePgn } from "../lib/tree.ts";
import { toast } from "../lib/toast.ts";
import { currentLanguage, t } from "../lib/i18n.ts";
import { connect, useLichess, userExists, userGames } from "../lib/lichess.ts";

type Source = "chess.com" | "lichess" | "file";

interface ImportedGame {
  key: string;
  pgn: string;
  white: string;
  black: string;
  whiteElo?: string;
  blackElo?: string;
  result: string;
  date: Date;
  timeClass?: string;
  timeControl?: string;
  userColor?: "w" | "b";
  url?: string;
  source: SavedGame["source"];
}

function hash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function resultFor(g: ImportedGame): "win" | "loss" | "draw" | null {
  if (!g.userColor) return null;
  if (g.result === "1/2-1/2") return "draw";
  if (g.result !== "1-0" && g.result !== "0-1") return null;
  return (g.result === "1-0") === (g.userColor === "w") ? "win" : "loss";
}

function timeClassIcon(tc?: string) {
  switch (tc) {
    case "bullet":
      return "Bullet";
    case "blitz":
      return "Blitz";
    case "rapid":
      return "Rapid";
    case "daily":
    case "correspondence":
      return "Daily";
    case "classical":
      return "Classical";
    default:
      return "Game";
  }
}

async function fetchJson(url: string) {
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (r.status === 404) throw new Error("User not found");
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return r.json();
}

export default function Import(props: { source?: string }) {
  const settings = useSettings();
  const lichess = useLichess();
  const connected = lichess.account?.username;
  const [source, setSource] = useState<Source>(props.source === "lichess" ? "lichess" : "chess.com");
  const [user, setUser] = useState(settings.chessComUser);
  const [games, setGames] = useState<ImportedGame[]>([]);
  const [archives, setArchives] = useState<string[]>([]);
  const [archiveIdx, setArchiveIdx] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");
  /** v1.9.3: the export needs the player's own Lichess token */
  const needsConnect = source === "lichess" && !lichess.token;

  useEffect(() => {
    setGames([]);
    setError(null);
    setArchives([]);
    setArchiveIdx(-1);
    setUser(source === "chess.com" ? settingsStore.get().chessComUser : source === "lichess" ? settingsStore.get().lichessUser || connected || "" : "");
  }, [source]);

  const loadChessComMonth = async (list: string[], idx: number, username: string, append: boolean) => {
    const data = await fetchJson(list[idx]);
    const out: ImportedGame[] = [];
    for (const g of data.games ?? []) {
      if (g.rules !== "chess" || !g.pgn) continue;
      const lower = username.toLowerCase();
      const userColor = g.white?.username?.toLowerCase() === lower ? "w" : g.black?.username?.toLowerCase() === lower ? "b" : undefined;
      const resultTag = /\[Result "([^"]+)"\]/.exec(g.pgn)?.[1] ?? "*";
      out.push({
        key: "cc-" + hash(g.url ?? g.pgn),
        pgn: g.pgn,
        white: g.white?.username ?? "White",
        black: g.black?.username ?? "Black",
        whiteElo: g.white?.rating ? String(g.white.rating) : undefined,
        blackElo: g.black?.rating ? String(g.black.rating) : undefined,
        result: resultTag,
        date: new Date((g.end_time ?? 0) * 1000),
        timeClass: g.time_class,
        timeControl: g.time_control,
        userColor,
        url: g.url,
        source: "chess.com",
      });
    }
    out.sort((a, b) => b.date.getTime() - a.date.getTime());
    setGames((prev) => (append ? [...prev, ...out] : out));
    setArchiveIdx(idx);
  };

  const fetchGames = async () => {
    const username = user.trim();
    if (!username) return;
    setLoading(true);
    setError(null);
    try {
      if (source === "chess.com") {
        settingsStore.set({ chessComUser: username });
        const data = await fetchJson(`https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}/games/archives`);
        const list: string[] = data.archives ?? [];
        if (!list.length) throw new Error("No games found for this user");
        setArchives(list);
        await loadChessComMonth(list, list.length - 1, username, false);
      } else if (source === "lichess") {
        settingsStore.set({ lichessUser: username });
        const list = await userGames(username).catch(async (e: Error) => {
          if (e.message === "rate_limited") throw new Error(t("Lichess asks us to slow down. Try again in a minute."));
          // the export answers 404 for an unknown name, but also when Lichess turns the request away: ask who it is
          if ((e.message === "http_404" || e.message === "Not found") && !(await userExists(username))) throw new Error(t("No Lichess player with that name."));
          throw new Error(t("Something went wrong. Try again."));
        });
        const out: ImportedGame[] = [];
        for (const g of list) {
          if (g.variant !== "standard" && g.variant !== "fromPosition" && g.variant !== "chess960") continue;
          const w = g.players?.white;
          const b = g.players?.black;
          const wn = w?.user?.name ?? (w?.aiLevel ? `Stockfish level ${w.aiLevel}` : "Anonymous");
          const bn = b?.user?.name ?? (b?.aiLevel ? `Stockfish level ${b.aiLevel}` : "Anonymous");
          const lower = username.toLowerCase();
          out.push({
            key: "li-" + g.id,
            pgn: g.pgn,
            white: wn,
            black: bn,
            whiteElo: w?.rating ? String(w.rating) : undefined,
            blackElo: b?.rating ? String(b.rating) : undefined,
            result: g.winner === "white" ? "1-0" : g.winner === "black" ? "0-1" : g.status === "started" ? "*" : "1/2-1/2",
            date: new Date(g.createdAt),
            timeClass: g.speed,
            timeControl: g.clock ? `${g.clock.initial / 60}+${g.clock.increment}` : undefined,
            userColor: wn.toLowerCase() === lower ? "w" : bn.toLowerCase() === lower ? "b" : undefined,
            url: `https://lichess.org/${g.id}`,
            source: "lichess",
          });
        }
        if (!out.length) throw new Error("No games found for this user");
        setGames(out);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setGames([]);
    } finally {
      setLoading(false);
    }
  };

  const loadOlder = async () => {
    if (archiveIdx <= 0) return;
    setLoading(true);
    try {
      await loadChessComMonth(archives, archiveIdx - 1, user.trim(), true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const onFile = async (file: File) => {
    const text = await file.text();
    const parts = splitPgn(text);
    const out: ImportedGame[] = [];
    parts.forEach((pgn, i) => {
      try {
        const c = new Chess();
        c.loadPgn(normalizePgn(pgn));
        const h = c.getHeaders() as Record<string, string>;
        out.push({
          key: "pgn-" + hash(pgn),
          pgn,
          white: h.White || "White",
          black: h.Black || "Black",
          whiteElo: h.WhiteElo,
          blackElo: h.BlackElo,
          result: h.Result || "*",
          date: h.Date ? new Date(h.Date.replace(/\./g, "-").replace(/\?\?/g, "01")) : new Date(),
          source: "pgn",
        });
      } catch {
        console.warn("skipping unreadable game", i);
      }
    });
    if (!out.length) setError("No readable games in that file");
    else setError(null);
    setGames(out);
  };

  const store = (g: ImportedGame): string => {
    const existing = gamesStore.get().games.find((x) => x.id === g.key);
    if (!existing) {
      saveGame({
        id: g.key,
        pgn: g.pgn,
        white: g.white,
        black: g.black,
        result: g.result,
        date: (isNaN(g.date.getTime()) ? new Date() : g.date).toISOString(),
        source: g.source,
        whiteElo: g.whiteElo,
        blackElo: g.blackElo,
        timeControl: g.timeControl,
        userColor: g.userColor,
      });
    }
    return g.key;
  };

  const shown = games.filter((g) => filter === "all" || g.timeClass === filter);
  const classes = [...new Set(games.map((g) => g.timeClass).filter(Boolean))] as string[];

  return (
    <div className="page">
      <h1>
            <span className="mark">{t("Import games")}</span>
          </h1>
      <div className="muted" style={{ marginBottom: 18 }}>
        {t("Pull your games from chess.com or Lichess and review them with Stockfish for free.")}
      </div>

      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={source === "chess.com" ? "on" : ""} onClick={() => setSource("chess.com")}>
          chess.com
        </button>
        <button className={source === "lichess" ? "on" : ""} onClick={() => setSource("lichess")} data-testid="from-lichess">
          {t("From Lichess")}
        </button>
        <button className={source === "file" ? "on" : ""} onClick={() => setSource("file")}>
          {t("PGN file")}
        </button>
      </div>

      {needsConnect ? (
        <div className="card col" style={{ gap: 12, maxWidth: 560 }}>
          <span>{t("Connect your Lichess account to import games")}</span>
          <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => void connect("import")} data-testid="lichess-connect">
            {t("Connect Lichess")}
          </button>
        </div>
      ) : source !== "file" ? (
        <form
          className="row"
          style={{ maxWidth: 560 }}
          onSubmit={(e) => {
            e.preventDefault();
            void fetchGames();
          }}
        >
          <input
            type="text"
            className="grow"
            placeholder={t("{0} username", { 0: source })}
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoFocus
            spellCheck={false}
          />
          <button className="btn primary" type="submit" disabled={loading || !user.trim()}>
            {loading ? <span className="spinner" /> : <Icon.download />} {t("Fetch games")}
          </button>
        </form>
      ) : (
        <div className="row" style={{ maxWidth: 560 }}>
          <label className="btn primary">
            <Icon.import /> {t("Choose .pgn file")}
            <input
              type="file"
              accept=".pgn,.txt"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onFile(f);
              }}
            />
          </label>
          <span className="muted small">{t("Or paste a PGN on the Analysis page → Load.")}</span>
        </div>
      )}

      {source === "lichess" && connected && connected.toLowerCase() !== user.trim().toLowerCase() && (
        <button className="btn ghost small" style={{ marginTop: 8 }} onClick={() => setUser(connected)}>
          {t("Use my account ({name})", { name: connected })}
        </button>
      )}

      {source === "chess.com" && !games.length && !error && (
        <div className="card muted" style={{ marginTop: 18, maxWidth: 560, lineHeight: 1.55 }}>
          <b style={{ color: "var(--text)" }}>{t("Tip:")}</b> {t("you can also copy a single game from chess.com (Share → PGN → Copy) and paste it in")} <b>{t("Analysis → Load")}</b>.
        </div>
      )}

      {error && !needsConnect && (
        <div className="error" style={{ marginTop: 14, maxWidth: 560 }}>
          {error}
        </div>
      )}

      {games.length > 0 && !needsConnect && (
        <div className="card" style={{ marginTop: 18, padding: 8 }}>
          <div className="row" style={{ padding: "6px 10px 10px", justifyContent: "space-between" }}>
            <span className="muted">
              {t("{count, plural, one {# game} other {# games}}", { count: shown.length })}
              {source === "chess.com" && archiveIdx >= 0 && t(" · since {0}", { 0: archives[archiveIdx].split("/").slice(-2).join("/") })}
            </span>
            {classes.length > 1 && (
              <div className="seg">
                {["all", ...classes].map((c) => (
                  <button key={c} className={filter === c ? "on" : ""} onClick={() => setFilter(c)}>
                    {c === "all" ? t("All") : c[0].toUpperCase() + c.slice(1)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="list">
            {shown.map((g) => {
              const res = resultFor(g);
              const opp = g.userColor === "w" ? g.black : g.userColor === "b" ? g.white : null;
              return (
                <div
                  key={g.key}
                  className="list-item game-row"
                  onClick={() => navigate("analysis", { gameId: store(g), review: true })}
                  title={t("Review this game")}
                >
                  <span className="src-tag" title={g.timeClass}>
                    {timeClassIcon(g.timeClass)}
                  </span>
                  <div className="players">
                    <span>
                      <span className="dot w" />
                      <b>{g.white}</b> <span className="faint">{g.whiteElo}</span>
                    </span>
                    <span>
                      <span className="dot b" />
                      <b>{g.black}</b> <span className="faint">{g.blackElo}</span>
                    </span>
                  </div>
                  <div className="col" style={{ alignItems: "flex-end", gap: 3 }}>
                    {res ? (
                      <span className={`pill ${res}`}>{res === "win" ? t("Won") : res === "loss" ? t("Lost") : t("Draw")}</span>
                    ) : (
                      <span className="pill">{g.result}</span>
                    )}
                    <span className="faint small tnum">
                      {g.source === "lichess" && g.timeControl ? <span dir="ltr">{g.timeControl} · </span> : null}
                      {isNaN(g.date.getTime()) ? "" : g.date.toLocaleDateString(currentLanguage())}
                    </span>
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    <button
                      className="btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        store(g);
                        toast(opp ? t("Saved game vs {0}", { 0: opp }) : t("Saved to My games"));
                      }}
                      title={t("Save to My games")}
                    >
                      {t("Save")}
                    </button>
                    <button
                      className="btn primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate("analysis", { gameId: store(g), review: true });
                      }}
                    >
                      {t("Review")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {source === "chess.com" && archiveIdx > 0 && (
            <div style={{ padding: 10, textAlign: "center" }}>
              <button className="btn" onClick={loadOlder} disabled={loading}>
                {loading ? <span className="spinner" /> : null} {t("Load older games")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
