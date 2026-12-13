// v1.9.0 Play > Lichess: connect a Lichess account, quick seek (Rapid / Classical), challenge a Lichess user, incoming
// challenges, and the game itself on our board with Lichess's clocks. No engine, hints, Sev, analysis, review or
// explorer during the game (App.tsx locks them); afterwards the game can go to Game Review.
import { useEffect, useReducer, useRef, useState } from "react";
import Board from "../components/Board.tsx";
import BoardLayout from "../components/BoardLayout.tsx";
import { formatClock, Modal, PlayerBar } from "../components/common.tsx";
import { FocusButton, MoveBar } from "../components/FocusLayout.tsx";
import { Icon } from "../components/icons.tsx";
import { useIsMobile } from "../lib/mobile.ts";
import { Marked } from "../components/Mark.tsx";
import {
  acceptChallenge,
  cancelChallenge,
  cancelSeek,
  CHALLENGE_TCS,
  lichessClockOk,
  challengeUser,
  clockAt,
  connect,
  declineChallenge,
  disconnect,
  gameApi,
  lichessPgn,
  onLichessGameStart,
  replayMoves,
  SEEK_TCS,
  seek,
  setPlaying,
  SPEED_LABEL,
  speedOf,
  stream,
  useLichess,
  LICHESS,
} from "../lib/lichess.ts";
import { navigate } from "../lib/nav.ts";
import { saveGame } from "../lib/store.ts";
import { soundForMove, playSound } from "../lib/sound.ts";
import { toast } from "../lib/toast.ts";
import { Chess } from "../lib/chess.ts";
import { t } from "../lib/i18n.ts";
import { TimePick, VariantPick, type StartPos, type Tc } from "../components/GameSetup.tsx";

const errText = (e: string | null) =>
  !e
    ? null
    : e === "rate_limited"
      ? t("Lichess asks us to slow down. Try again in a minute.")
      : e === "time_control"
        ? t("Lichess doesn't allow that time control here.")
        : e === "no_such_user" || e === "http_404"
          ? t("No Lichess player with that name.")
          : e === "denied"
            ? t("You cancelled the connection.")
            : t("Something went wrong. Try again.");

export default function Lichess(props: { gameId?: string; fen?: string }) {
  const s = useLichess();
  const [game, setGame] = useState<string | null>(props.gameId ?? s.playing ?? null);
  useEffect(() => {
    const off = onLichessGameStart((id) => setGame(id));
    return () => void off();
  }, []);
  if (game && s.token) return <LichessGame id={game} onLeave={() => setGame(null)} />;
  return <Lobby fen={props.fen} />;
}

function Lobby(props: { fen?: string }) {
  const s = useLichess();
  const [user, setUser] = useState("");
  // v1.9.1: presets or a custom clock (within Lichess's limits), Chess960 or a custom position
  const [tc, setTc] = useState<Tc>({ base: 300, inc: 3 });
  const [start, setStart] = useState<StartPos>(props.fen ? { variant: "fromPosition", fen: props.fen } : { variant: "standard", fen: null });
  const [rated, setRated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(s.error);
  const a = s.account;
  const incoming = s.challenges.filter((c) => c.direction === "in");
  const outgoing = s.challenges.filter((c) => c.direction === "out");
  const tcText = (m: number, i: number) => `${m}+${i} · ${t(SPEED_LABEL[speedOf(m * 60, i)])}`;

  return (
    <div className="page lichess-page">
      <div className="col" style={{ gap: 16, maxWidth: 720 }}>
        <h1>
          <Marked text={t("Play on [Lichess]")} />
        </h1>
        {!s.token || !a ? (
          <div className="card col" style={{ gap: 12 }}>
            <span>{t("Connect your Lichess account to play Lichess's big pool of players from Chess 67, on our board.")}</span>
            <span className="small muted">{t("Your Lichess login stays on this device. Chess 67 never sees your password and never stores the connection on its server.")}</span>
            <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => void connect("lichess")} data-testid="lichess-connect" disabled={s.token != null && !s.checked}>
              {t("Connect Lichess")}
            </button>
            {errText(err) && <span className="small bad-ink">{errText(err)}</span>}
          </div>
        ) : (
          <>
            <div className="card row" style={{ gap: 14, flexWrap: "wrap" }}>
              <div className="col grow" style={{ gap: 4 }}>
                <b>
                  <a href={`${LICHESS}/@/${a.username}`} target="_blank" rel="noreferrer">
                    {a.username}
                  </a>
                </b>
                <span className="small muted tnum">
                  {(["blitz", "rapid", "classical"] as const)
                    .filter((k) => a.perfs[k])
                    .map((k) => `${t(SPEED_LABEL[k])} ${a.perfs[k]!.rating}${a.perfs[k]!.prov ? "?" : ""}`)
                    .join(" · ") || t("No rated games yet")}
                </span>
              </div>
              <button className="btn ghost small" onClick={() => void disconnect()}>
                {t("Disconnect")}
              </button>
            </div>

            <div className="card col" style={{ gap: 10 }}>
              <h2 style={{ margin: 0 }}>{t("Quick game")}</h2>
              <span className="small muted">{t("Lichess allows only Rapid and Classical games for quick pairing from other apps (Blitz in direct challenges).")}</span>
              <div className="tc-grid">
                {SEEK_TCS.map(([m, i]) => (
                  <button
                    key={`${m}+${i}`}
                    className="btn"
                    disabled={s.seeking || busy}
                    onClick={async () => {
                      setErr(null);
                      const e = await seek(m, i, rated);
                      if (e) setErr(e);
                    }}
                  >
                    {tcText(m, i)}
                  </button>
                ))}
              </div>
              <label className="row small" style={{ gap: 8 }}>
                <input type="checkbox" checked={rated} onChange={(e) => setRated(e.target.checked)} /> {t("Rated")}
              </label>
              {s.seeking && (
                <div className="row" style={{ gap: 10 }}>
                  <span className="spinner" /> <span className="grow">{t("Looking for an opponent on Lichess…")}</span>
                  <button className="btn small" onClick={cancelSeek}>
                    {t("Cancel")}
                  </button>
                </div>
              )}
            </div>

            <form
              className="card col"
              style={{ gap: 10 }}
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setErr(null);
                // a random 960 start is drawn by Lichess (so it can be rated); a chosen number or position is sent
                const fen = start.variant === "standard" ? null : start.variant === "chess960" ? start.fen : start.fen;
                const r = await challengeUser(user.trim(), tc.base / 60, tc.inc, rated, "random", start.variant, fen);
                setBusy(false);
                if (r) setErr(r);
                else {
                  toast(t("Challenge sent"));
                  setUser("");
                }
              }}
            >
              <h2 style={{ margin: 0 }}>{t("Challenge a Lichess player")}</h2>
              <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                <input className="grow" value={user} onChange={(e) => setUser(e.target.value)} placeholder={t("Lichess username")} autoCapitalize="none" spellCheck={false} />
                <button className="btn primary" type="submit" disabled={busy || !user.trim() || !lichessClockOk(tc.base, tc.inc) || (start.variant === "fromPosition" && !start.fen)}>
                  {t("Challenge")}
                </button>
              </div>
              <TimePick
                value={tc}
                onChange={setTc}
                presets={CHALLENGE_TCS.map(([m, i]) => ({ base: m * 60, inc: i }))}
                allow={(x) => (lichessClockOk(x.base, x.inc) ? null : t("Lichess doesn't allow that time control here."))}
              />
              <VariantPick value={start} onChange={setStart} />
              {start.variant !== "standard" && start.fen && <span className="small muted">{t("Games from a set position are casual on Lichess.")}</span>}
            </form>
            {errText(err) && <span className="small bad-ink">{errText(err)}</span>}

            {(incoming.length > 0 || outgoing.length > 0) && (
              <div className="card col" style={{ gap: 8 }}>
                <h2 style={{ margin: 0 }}>{t("Lichess challenges")}</h2>
                {incoming.map((c) => (
                  <div key={c.id} className="friend-row ch-in">
                    <span className="grow col" style={{ gap: 0 }}>
                      <b>
                        {c.user} {c.rating ? <span className="faint tnum">({c.rating})</span> : null}
                      </b>
                      <span className="muted small">
                        {c.timeControl.limit ? `${c.timeControl.limit / 60}+${c.timeControl.increment ?? 0}` : t(SPEED_LABEL[c.speed] ?? c.speed)} · {t(SPEED_LABEL[c.speed] ?? c.speed)} · {c.rated ? t("Rated") : t("Casual")}
                      </span>
                    </span>
                    <span className="row ch-actions">
                      <button
                        className="btn primary small"
                        onClick={async () => {
                          const e = await acceptChallenge(c.id);
                          if (e) setErr(e);
                        }}
                      >
                        {t("Accept")}
                      </button>
                      <button className="btn small" onClick={() => void declineChallenge(c.id)}>
                        {t("Decline")}
                      </button>
                    </span>
                  </div>
                ))}
                {outgoing.map((c) => (
                  <div key={c.id} className="friend-row">
                    <span className="grow">
                      <b>{c.user}</b> <span className="muted small">{t("Waiting for an answer")}</span>
                    </span>
                    <button className="btn small" onClick={() => void cancelChallenge(c.id)}>
                      {t("Cancel")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        <span className="small faint">
          {t("Lichess games are played on lichess.org through its official API. Fair play: no engine, hints or analysis until the game is over.")}
        </span>
      </div>
    </div>
  );
}

interface GState {
  white: { name: string; rating?: number; id?: string };
  black: { name: string; rating?: number; id?: string };
  initialFen: string;
  moves: string;
  wtime: number;
  btime: number;
  status: string;
  winner?: "white" | "black";
  wdraw?: boolean;
  bdraw?: boolean;
  receivedAt: number;
  createdAt: number;
  clock?: { initial: number; increment: number };
  rated: boolean;
}

function LichessGame(props: { id: string; onLeave: () => void }) {
  const s = useLichess();
  const [g, setG] = useState<GState | null>(null);
  const [chat, setChat] = useState<{ user: string; text: string }[]>([]);
  const [, tick] = useReducer((x: number) => x + 1, 0);
  const [resetKey, setResetKey] = useState(0);
  const saved = useRef(false);
  const me = s.account?.id?.toLowerCase();
  // v1.9.2: the same layout as our own online games (move navigation, focus / fullscreen mode)
  const mobile = useIsMobile();
  const [viewIdx, setViewIdx] = useState<number | null>(null); // ply shown; null = the live position
  const [confirm, setConfirm] = useState<"resign" | null>(null); // our dialog: window.confirm() would drop fullscreen

  useEffect(() => {
    const ac = new AbortController();
    setPlaying(props.id);
    void stream(
      `/api/board/game/stream/${props.id}`,
      (e) => {
        const now = Date.now();
        if (e.type === "gameFull") {
          const w = e.white as Record<string, any>;
          const b = e.black as Record<string, any>;
          const st = e.state as Record<string, any>;
          setG({
            white: { name: w?.name ?? w?.id ?? "?", rating: w?.rating, id: w?.id },
            black: { name: b?.name ?? b?.id ?? "?", rating: b?.rating, id: b?.id },
            initialFen: (e.initialFen as string) ?? "startpos",
            moves: st.moves ?? "",
            wtime: st.wtime,
            btime: st.btime,
            status: st.status,
            winner: st.winner,
            wdraw: st.wdraw,
            bdraw: st.bdraw,
            receivedAt: now,
            createdAt: (e.createdAt as number) ?? now,
            clock: e.clock as GState["clock"],
            rated: !!e.rated,
          });
        } else if (e.type === "gameState") {
          setG((old) => {
            if (!old) return old;
            const before = replayMoves(old.initialFen, old.moves);
            const after = replayMoves(old.initialFen, (e.moves as string) ?? "");
            if (after.san.length > before.san.length) {
              try {
                const c = new Chess(before.fen);
                const u = after.uci[after.uci.length - 1];
                soundForMove(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }));
              } catch {
                /* ignore */
              }
            }
            return { ...old, moves: (e.moves as string) ?? "", wtime: e.wtime as number, btime: e.btime as number, status: e.status as string, winner: e.winner as GState["winner"], wdraw: e.wdraw as boolean, bdraw: e.bdraw as boolean, receivedAt: now };
          });
        } else if (e.type === "chatLine" && e.room === "player") {
          setChat((c) => [...c.slice(-30), { user: e.username as string, text: e.text as string }]);
        }
      },
      ac.signal,
    ).catch(() => {});
    const tm = window.setInterval(tick, 200);
    return () => {
      ac.abort();
      clearInterval(tm);
    };
  }, [props.id]);

  const over = !!g && g.status !== "started" && g.status !== "created";
  useEffect(() => {
    if (!g || !over) return;
    setPlaying(null);
    if (saved.current) return;
    saved.current = true;
    playSound("end" as never);
    const result = g.winner === "white" ? "1-0" : g.winner === "black" ? "0-1" : g.status === "aborted" || g.status === "noStart" ? "*" : "1/2-1/2";
    if (result === "*") return;
    const color = g.white.id?.toLowerCase() === me ? "w" : "b";
    saveGame({
      id: "lichess-" + props.id,
      pgn: lichessPgn({ id: props.id, white: g.white.name, black: g.black.name, whiteRating: g.white.rating, blackRating: g.black.rating, initialFen: g.initialFen, moves: g.moves, result, createdAt: g.createdAt, clock: g.clock }),
      white: g.white.name,
      black: g.black.name,
      result,
      date: new Date(g.createdAt).toISOString(),
      source: "lichess",
      whiteElo: g.white.rating ? String(g.white.rating) : undefined,
      blackElo: g.black.rating ? String(g.black.rating) : undefined,
      timeControl: g.clock ? `${g.clock.initial / 60000}+${g.clock.increment / 1000}` : undefined,
      userColor: color,
      reason: g.status,
    });
  }, [over, g, me, props.id]);

  if (!g)
    return (
      <div className="page row">
        <span className="spinner" /> {t("Loading the game from Lichess…")}
      </div>
    );

  const mine: "w" | "b" = g.white.id?.toLowerCase() === me ? "w" : "b";
  const pos = replayMoves(g.initialFen, g.moves);
  const cl = clockAt(g, pos.san.length, pos.turn, g.receivedAt, Date.now());
  const orientation = mine === "w" ? "white" : "black";
  const opp = mine === "w" ? "b" : "w";
  const myTurn = !over && pos.turn === mine;
  const pl = (c: "w" | "b") => (c === "w" ? g.white : g.black);
  const clock = (c: "w" | "b") => (
    <div className={`clock ${!over && pos.turn === c && pos.san.length >= 2 ? "active" : ""} ${cl[c] < 20000 ? "low" : ""}`}>{formatClock(cl[c])}</div>
  );
  const bar = (c: "w" | "b") => <PlayerBar name={pl(c).name} rating={pl(c).rating ?? ""} color={c} fen={pos.fen} startFen={g.initialFen === "startpos" ? new Chess().fen() : g.initialFen} clock={clock(c)} />;
  const oppDraw = opp === "w" ? g.wdraw : g.bdraw;
  const resultText = over
    ? g.winner
      ? g.winner === (mine === "w" ? "white" : "black")
        ? t("You won")
        : t("You lost")
      : g.status === "aborted" || g.status === "noStart"
        ? t("Game aborted")
        : t("Draw")
    : null;

  const act = (p: Promise<unknown>) => p.catch((e: Error) => toast(errText(e.message) ?? ""));
  const plies = pos.san.length;
  const shownIdx = viewIdx === null ? plies : Math.min(viewIdx, plies);
  const atLive = shownIdx === plies;
  const show = (i: number) => setViewIdx(i >= plies ? null : Math.max(0, i));

  const moveNav = (
    <div className="controls">
      <button className="btn icon" title={t("First")} onClick={() => show(0)}>
        <Icon.first />
      </button>
      <button className="btn icon" title={t("Back")} onClick={() => show(shownIdx - 1)}>
        <Icon.prev />
      </button>
      <button className="btn icon" title={t("Forward")} onClick={() => show(shownIdx + 1)}>
        <Icon.next />
      </button>
      <button className="btn icon" title={t("Live")} onClick={() => setViewIdx(null)}>
        <Icon.last />
      </button>
      <FocusButton />
    </div>
  );

  const buttons = !over ? (
    <div className="row wrap" style={{ flex: "none", gap: 8 }}>
      {oppDraw ? (
        <>
          <button className="btn grow primary" onClick={() => act(gameApi.draw(props.id, true))}>
            {t("Accept draw")}
          </button>
          <button className="btn grow" onClick={() => act(gameApi.draw(props.id, false))}>
            {t("Decline")}
          </button>
        </>
      ) : (
        <button className="btn grow" disabled={plies < 2} onClick={() => act(gameApi.draw(props.id, true))}>
          {t("Offer draw")}
        </button>
      )}
      {plies < 2 ? (
        <button className="btn grow danger" onClick={() => act(gameApi.abort(props.id))}>
          <Icon.x /> {t("Abort")}
        </button>
      ) : (
        <button className="btn grow danger" onClick={() => setConfirm("resign")}>
          <Icon.flag /> {t("Resign")}
        </button>
      )}
    </div>
  ) : (
    <div className="row wrap" style={{ flex: "none", gap: 8 }}>
      <button className="btn grow y" onClick={() => navigate("analysis", { gameId: "lichess-" + props.id, review: true })}>
        {t("Review this game")}
      </button>
      <button className="btn grow" onClick={props.onLeave}>
        {t("Back to Lichess")}
      </button>
    </div>
  );

  const rows: JSX.Element[] = [];
  for (let i = 0; i < plies; i += 2) {
    const mv = (j: number) =>
      pos.san[j] ? (
        <span className={`move ${shownIdx === j + 1 ? "cur" : ""}`} onClick={() => show(j + 1)}>
          {pos.san[j]}
        </span>
      ) : (
        <span />
      );
    rows.push(
      <div className="mrow" key={i}>
        <span className="mno">{i / 2 + 1}.</span>
        {mv(i)}
        {mv(i + 1)}
      </div>,
    );
  }

  const info = (
    <div className="card col" style={{ gap: 6, padding: 12, flex: "none" }}>
      <b>{over ? resultText : myTurn ? t("Your move") : t("Waiting for {name}", { name: pl(opp).name })}</b>
      <span className="small muted">
        {t("On Lichess")} · {g.rated ? t("Rated") : t("Casual")} ·{" "}
        <a href={`${LICHESS}/${props.id}`} target="_blank" rel="noreferrer">
          {t("Open on lichess.org")}
        </a>
      </span>
    </div>
  );

  const panel = (
    <>
      {!mobile && info}
      <div className="moves-box">
        <div className="moves" dir="ltr">
          {rows.length ? rows : <div className="faint" style={{ padding: 14 }}>{myTurn ? t("Your move.") : t("Waiting for your opponent...")}</div>}
        </div>
      </div>
      {chat.length > 0 && (
        <div className="card col lichess-chat small" style={{ gap: 4, flex: "none" }} dir="ltr">
          {chat.map((c, i) => (
            <span key={i}>
              <b>{c.user}</b>: {c.text}
            </span>
          ))}
        </div>
      )}
      {!over && (
        <form
          className="row"
          style={{ gap: 6, flex: "none" }}
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget.elements.namedItem("msg") as HTMLInputElement;
            if (f.value.trim()) void act(gameApi.chat(props.id, f.value.trim()));
            f.value = "";
          }}
        >
          <input name="msg" className="grow" maxLength={140} placeholder={t("Message")} />
          <button className="btn small" type="submit">
            {t("Send")}
          </button>
        </form>
      )}
      {!mobile && moveNav}
      {!mobile && buttons}
      {mobile && info}
    </>
  );

  return (
    <BoardLayout
      top={bar(opp)}
      bottom={bar(mine)}
      board={
        <Board
          fen={atLive ? pos.fen : pos.fens[shownIdx]}
          orientation={orientation}
          movable={over || !atLive ? null : orientation}
          premove={atLive}
          resetKey={resetKey}
          lastMove={atLive ? pos.last : shownIdx > 0 ? pos.lasts[shownIdx - 1] : null}
          onMove={(from, to, promo) => {
            const u = from + to + (promo ?? "");
            setViewIdx(null);
            setG((old) => (old ? { ...old, moves: (old.moves ? old.moves + " " : "") + u } : old));
            gameApi.move(props.id, u).catch((e: Error) => {
              // refused: take the move back off the board (the stream's next state is the truth anyway)
              setG((old) => (old && old.moves.endsWith(u) ? { ...old, moves: old.moves.slice(0, -u.length).trim() } : old));
              setResetKey((k) => k + 1);
              toast(errText(e.message) ?? "");
            });
          }}
        />
      }
      panel={panel}
      underBoard={
        mobile ? (
          <div className="game-buttons col">
            {moveNav}
            {buttons}
          </div>
        ) : undefined
      }
      focusSide={
        !over ? (
          <>
            {oppDraw ? (
              <button className="btn primary" onClick={() => act(gameApi.draw(props.id, true))}>
                {t("Accept draw")}
              </button>
            ) : (
              <button className="btn" disabled={plies < 2} onClick={() => act(gameApi.draw(props.id, true))}>
                {t("½ Draw")}
              </button>
            )}
            <button className="btn danger" onClick={() => (plies < 2 ? void act(gameApi.abort(props.id)) : setConfirm("resign"))}>
              {plies < 2 ? t("Abort") : t("Resign")}
            </button>
          </>
        ) : undefined
      }
      moveBar={
        <MoveBar
          onPrev={() => show(shownIdx - 1)}
          onNext={() => show(shownIdx + 1)}
          onLast={() => setViewIdx(null)}
          label={over ? resultText : shownIdx > 0 ? `${Math.ceil(shownIdx / 2)}${shownIdx % 2 ? "." : "..."} ${pos.san[shownIdx - 1]}` : t("Start")}
        />
      }
      overlay={
        confirm && !over ? (
          <Modal onClose={() => setConfirm(null)} width={320}>
            <div className="col" style={{ gap: 14, textAlign: "center" }}>
              <h2>{t("Resign this game?")}</h2>
              <div className="row">
                <button className="btn grow" onClick={() => setConfirm(null)}>
                  {t("Cancel")}
                </button>
                <button
                  className="btn grow primary"
                  onClick={() => {
                    setConfirm(null);
                    void act(gameApi.resign(props.id));
                  }}
                >
                  {t("Resign")}
                </button>
              </div>
            </div>
          </Modal>
        ) : undefined
      }
    />
  );
}
