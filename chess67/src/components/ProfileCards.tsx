import { useEffect, useState } from "react";
import { createStore, gamesStore, load, playStore, settingsStore } from "../lib/store.ts";
import { navigate } from "../lib/nav.ts";
import type { GameReview } from "../lib/review.ts";
import { t } from "../lib/i18n.ts";

/** Your rating from games against Sev, with history. */
export function MyEloCard() {
  const p = playStore.use();
  const hist = p.ratingHistory ?? [];
  const pts = [1000, ...hist.map((h) => h.r)];
  const min = Math.min(...pts) - 30;
  const max = Math.max(...pts) + 30;
  const w = 320;
  const h = 90;
  const d = pts.map((v, i) => `${i ? "L" : "M"}${((i / Math.max(1, pts.length - 1)) * w).toFixed(1)},${(h - ((v - min) / (max - min)) * h).toFixed(1)}`).join(" ");
  const last = hist.slice(-1)[0];
  const prev = hist.length > 1 ? hist[hist.length - 2].r : 1000;
  return (
    <div className="card col" style={{ gap: 10 }}>
      <div className="row">
        <div className="stat grow">
          <span className="v">{p.rating ?? 1000}</span>
          <span className="k">{t("My Elo (vs Sev)")}</span>
        </div>
        {last && (
          <span className={`pill ${last.r >= prev ? "win" : "loss"}`}>
            {last.r >= prev ? "+" : ""}
            {last.r - prev}
          </span>
        )}
      </div>
      {hist.length >= 1 ? (
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: 90 }} preserveAspectRatio="none">
          <path d={d + ` L${w},${h} L0,${h} Z`} fill="rgba(129,182,76,0.15)" />
          <path d={d} fill="none" stroke="var(--accent)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </svg>
      ) : (
        <div className="faint small">{t("Play rated games against Sev (normal start, any Elo) and your rating appears here.")}</div>
      )}
      <div className="faint small">
        {t("{count, plural, one {# rated game} other {# rated games}}", { count: p.ratingGames ?? 0 })} · {(p.ratingGames ?? 0) < 20 ? t("provisional") : t("established")}
      </div>
    </div>
  );
}

interface ChessComStats {
  user: string;
  fetchedAt: number;
  avatar?: string;
  name?: string;
  ratings: { label: string; value: number | null }[];
  tactics?: number | null;
  rush?: number | null;
}
const ccStore = createStore<{ data: ChessComStats | null }>("chesscom", { data: null });

async function fetchChessCom(user: string): Promise<ChessComStats> {
  const u = encodeURIComponent(user.toLowerCase());
  const [prof, stats] = await Promise.all([
    fetch(`https://api.chess.com/pub/player/${u}`).then((r) => {
      if (r.status === 404) throw new Error("chess.com user not found");
      if (!r.ok) throw new Error(`chess.com error ${r.status}`);
      return r.json();
    }),
    fetch(`https://api.chess.com/pub/player/${u}/stats`).then((r) => (r.ok ? r.json() : {})) as Promise<any>,
  ]);
  const r = (k: string) => stats?.[k]?.last?.rating ?? null;
  return {
    user,
    fetchedAt: Date.now(),
    avatar: prof.avatar,
    name: prof.name || prof.username,
    ratings: [
      { label: t("Rapid"), value: r("chess_rapid") },
      { label: t("Blitz"), value: r("chess_blitz") },
      { label: t("Bullet"), value: r("chess_bullet") },
      { label: t("Daily"), value: r("chess_daily") },
    ],
    tactics: stats?.tactics?.highest?.rating ?? null,
    rush: stats?.puzzle_rush?.best?.score ?? null,
  };
}

/** Link your chess.com account: ratings + game import. */
export function ChessComCard() {
  const s = settingsStore.use();
  const stored = ccStore.use().data;
  const data = stored && stored.user.toLowerCase() === s.chessComUser.trim().toLowerCase() ? stored : null;
  const [input, setInput] = useState(s.chessComUser);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const refresh = async (user: string) => {
    if (!user.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      const d = await fetchChessCom(user.trim());
      settingsStore.set({ chessComUser: user.trim() });
      ccStore.set({ data: d });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    // refresh stale data (older than 6 hours) when online
    // v1.8.4: only the card of the name this player typed (a card left by someone else never refills the field)
    if (data && data.user.toLowerCase() === s.chessComUser.trim().toLowerCase() && Date.now() - data.fetchedAt > 6 * 3600000) void refresh(data.user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="card col" style={{ gap: 10 }}>
      <div className="row">
        <h2 className="grow">chess.com</h2>
        {data && (
          <button className="btn ghost" onClick={() => void refresh(data.user)} disabled={busy}>
            {busy ? <span className="spinner" /> : t("Refresh")}
          </button>
        )}
      </div>
      {data ? (
        <>
          <div className="row">
            {data.avatar ? <img src={data.avatar} alt="" style={{ width: 40, height: 40, borderRadius: 6 }} /> : <img src="/avatars/you.svg" alt="" style={{ width: 40, height: 40, borderRadius: 9 }} />}
            <div className="col" style={{ gap: 0 }}>
              <b>{data.name}</b>
              <span className="faint small">@{data.user}</span>
            </div>
          </div>
          <div className="cc-ratings">
            {data.ratings.map((r) => (
              <div key={r.label} className="stat">
                <span className="v" style={{ fontSize: 22 }}>{r.value ?? "–"}</span>
                <span className="k">{r.label}</span>
              </div>
            ))}
          </div>
          <div className="faint small">
            {t("Puzzles best")} {data.tactics ?? "–"} {t("· Puzzle Rush best")} {data.rush ?? "–"}
          </div>
          <div className="row">
            <button className="btn primary grow" onClick={() => navigate("import")}>
              {t("Import & review my games")}
            </button>
            <button className="btn" onClick={() => ccStore.set({ data: null })}>
              {t("Unlink")}
            </button>
          </div>
        </>
      ) : (
        <form
          className="col"
          style={{ gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            void refresh(input);
          }}
        >
          <div className="muted small">{t("Link your username to see your ratings and import games for free review (public API, no login).")}</div>
          <div className="row">
            <input type="text" className="grow" placeholder={t("chess.com username")} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
            <button className="btn primary" type="submit" disabled={busy || !input.trim()}>
              {busy ? <span className="spinner" /> : t("Link")}
            </button>
          </div>
          {err && <div className="error">{err}</div>}
        </form>
      )}
    </div>
  );
}

/** What kind of mistakes do you make most? (from reviewed games where your colour is known) */
export function InsightsCard() {
  const { games } = gamesStore.use();
  const counts: Record<string, number> = {};
  const cls: Record<string, number> = { inaccuracy: 0, mistake: 0, miss: 0, blunder: 0 };
  let reviewed = 0;
  for (const g of games) {
    if (!g.userColor) continue;
    const r = load<{ review: GameReview } | null>("review:" + g.id, null);
    if (!r) continue;
    reviewed++;
    const fenTag = /\[FEN "([^"]+)"\]/.exec(g.pgn);
    const firstWhite = fenTag ? fenTag[1].split(" ")[1] === "w" : true;
    r.review.moves.forEach((m, i) => {
      const white = (i % 2 === 0) === firstWhite;
      if ((g.userColor === "w") !== white) return;
      if (m.cls in cls) cls[m.cls]++;
      if (!["inaccuracy", "mistake", "miss", "blunder"].includes(m.cls) || !m.explain) return;
      const kind = m.explain.startsWith("Hangs your")
        ? "Hanging pieces"
        : m.explain.startsWith("Allows a forced mate")
          ? "Missing the opponent's mate threats"
          : m.explain.startsWith("Misses a forced mate")
            ? "Missing your own mates"
            : m.explain.startsWith("Loses")
              ? "Losing pawns/material"
              : m.explain.includes("winning")
                ? "Missing tactics that win material"
                : m.cls === "miss"
                  ? "Not punishing mistakes"
                  : "Positional slips";
      counts[kind] = (counts[kind] ?? 0) + 1;
    });
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return (
    <div className="card col" style={{ gap: 10 }}>
      <h2>{t("My weaknesses")}</h2>
      {reviewed === 0 ? (
        <div className="faint small">{t("Review some of your games (bot games or imported ones) and this shows which mistakes you make most.")}</div>
      ) : (
        <>
          <div className="faint small">{t("From {count, plural, one {# reviewed game} other {# reviewed games}}", { count: reviewed })}</div>
          {top.slice(0, 4).map(([k, n], i) => (
            <div key={k} className="row">
              <span className="grow" style={{ fontWeight: i === 0 ? 800 : 500 }}>
                                {k}
              </span>
              <span className="pill">{n}</span>
            </div>
          ))}
          <div className="row small muted" style={{ gap: 12 }}>
            <span>?! {cls.inaccuracy}</span>
            <span>? {cls.mistake}</span>
            <span>✗ {cls.miss}</span>
            <span>?? {cls.blunder}</span>
          </div>
          {top[0] && (
            <button className="btn" onClick={() => navigate("courses")}>
              {top[0][0].startsWith("Missing") || top[0][0].startsWith("Hanging") ? t("Train tactics in Courses") : t("Open Courses")}
            </button>
          )}
        </>
      )}
    </div>
  );
}
