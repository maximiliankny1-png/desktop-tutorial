// v1.8 Online: the lobby (challenges, friends to challenge, a random opponent, recent games) and the live game.
// During a live game the engine, hints, eval bar, opening explorer, Sev's chat and Coach Ellis are off and hidden
// (this screen has none of them, and App.tsx locks the pages that do). Leaving the tab doesn't pause the clock.
import { useEffect, useRef, useState } from "react";
import { Chess } from "../lib/chess.ts";
import Board from "../components/Board.tsx";
import BoardLayout from "../components/BoardLayout.tsx";
import { FocusButton, MoveBar } from "../components/FocusLayout.tsx";
import { Modal, PlayerBar, Seg, Switch, formatClock } from "../components/common.tsx";
import { Icon } from "../components/icons.tsx";
import { Marked } from "../components/Mark.tsx";
import { ChallengeDialog, Flag, PlayerAvatar, PlayerCard, ReportDialog } from "../components/OnlineBits.tsx";
import { PlusBadge } from "../components/Plus.tsx";
import { useAccount } from "../lib/account.ts";
import { CHAT_PRESETS, clocks, myColor, opponentGone, reasonText, recentOnlineGames, replayGame, useLiveGame, type LiveGame } from "../lib/online.ts";
import {
  acceptChallenge,
  cancelChallenge,
  challenge,
  declineChallenge,
  queueJoin,
  queueLeave,
  RANDOM_OPPONENT,
  tcLabel,
  TIME_CONTROLS,
  useSocial,
  type Friend,
} from "../lib/social.ts";
import { navigate } from "../lib/nav.ts";
import { setMusicBlock } from "../lib/music.ts";
import { playSound, soundForMove } from "../lib/sound.ts";
import { serverNow } from "../lib/supa.ts";
import { stakesK } from "../lib/elo.ts";

/** +8 / −12 */
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `\u2212${-n}` : "0");
import { toast } from "../lib/toast.ts";
import { useIsMobile } from "../lib/mobile.ts";
import { t } from "../lib/i18n.ts";

/** shown instead of an online page when you're not signed in */
export function NeedAccount(props: { what: string; friends?: boolean }) {
  return (
    <div className="page">
      <h1>{props.friends ? <Marked text={t("[Friends]")} /> : <Marked text={t("Play [online]")} />}</h1>
      <div className="card col" style={{ gap: 12, maxWidth: 520 }}>
        <span>
          {props.friends
            ? t("Add friends, see who's online and send challenges. You need a free account for this.")
            : t("You need a free account for {what}. Everything else works without one.", { what: props.what })}
        </span>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn primary grow" onClick={() => navigate("account", { mode: "signup" })}>
            {t("Create account")}
          </button>
          <button className="btn grow" onClick={() => navigate("account")}>
            {t("Sign in")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Online(props: { gameId?: string }) {
  const acc = useAccount();
  if (!acc.user) return acc.loading ? <div className="spinner" style={{ margin: 40 }} /> : <NeedAccount what={t("online games")} />;
  return props.gameId ? <LiveGameView key={props.gameId} id={props.gameId} /> : <Lobby />;
}

const tcText = (base: number, inc: number) => tcLabel(base, inc).replace("+", " | ");

function Lobby() {
  const soc = useSocial();
  const [ch, setCh] = useState<Friend | null>(null);
  const [recent, setRecent] = useState<LiveGame[]>([]);
  const [tc, setTc] = useState("5+0");
  const [rated, setRated] = useState(true);
  const [searching, setSearching] = useState(false);
  const [card, setCard] = useState<string | null>(null);
  useEffect(() => void recentOnlineGames(10).then(setRecent), []);

  // the queue: one try every 3 s while searching
  useEffect(() => {
    if (!searching) return;
    let alive = true;
    const c = TIME_CONTROLS.find((x) => x.label === tc)!;
    const tryOnce = async () => {
      try {
        const g = await queueJoin(c.base, c.inc, rated);
        if (g && alive) {
          setSearching(false);
          navigate("online", { gameId: g });
        }
      } catch {
        if (alive) {
          setSearching(false);
          toast(t("Something went wrong. Try again."));
        }
      }
    };
    void tryOnce();
    const id = window.setInterval(() => void tryOnce(), 3000);
    return () => {
      alive = false;
      clearInterval(id);
      void queueLeave();
    };
  }, [searching, tc, rated]);

  const active = recent.find((g) => g.status === "active");
  const outgoing = soc.challenges.filter((c) => !c.incoming);
  const friends = soc.friends.filter((f) => f.status === "friend").sort((a, b) => Number(b.online) - Number(a.online));
  return (
    <div className="page online-page">
      <h1>
        <Marked text={t("Play [online]")} />
      </h1>
      {active && (
        <div className="card row notice" style={{ gap: 10 }}>
          <span className="grow">{t("You have a game in progress.")}</span>
          <button className="btn primary" onClick={() => navigate("online", { gameId: active.id })}>
            {t("Back to your game")}
          </button>
        </div>
      )}
      <div className="online-grid">
        <div className="col" style={{ gap: 16 }}>
          <ChallengeLists />
          <div className="card col" style={{ gap: 6 }}>
            <h2>{t("Challenge a friend")}</h2>
            {!friends.length && (
              <span className="muted">
                {t("No friends yet.")}{" "}
                <button className="link-btn" onClick={() => navigate("friends")}>
                  {t("Add friends")}
                </button>
              </span>
            )}
            {friends.map((f) => (
              <div key={f.id} className="friend-row">
                <span className="av-wrap">
                  <PlayerAvatar id={f.avatar} size={36} />
                  <span className={`dot ${f.online ? "on" : ""}`} aria-hidden />
                </span>
                <button className="grow name-btn" onClick={() => setCard(f.id)}>
                  <b>{f.username}</b> <Flag code={f.country} /> <PlusBadge id={f.id} /> {f.playing && <span className="pill playing">{t("Playing")}</span>}
                </button>
                <button className="btn primary small" disabled={outgoing.some((c) => c.to_id === f.id)} onClick={() => setCh(f)}>
                  {t("Challenge")}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="col" style={{ gap: 16 }}>
          {RANDOM_OPPONENT && (
            <div className="card col" style={{ gap: 12 }}>
              <h2>{t("Play a random opponent")}</h2>
              <Seg value={tc} options={TIME_CONTROLS.map((x) => ({ value: x.label, label: x.label.replace("+", " | ") }))} onChange={(v) => !searching && setTc(v)} />
              <Switch label={t("Rated")} checked={rated} onChange={(v) => !searching && setRated(v)} />
              {searching ? (
                <div className="col" style={{ gap: 8 }}>
                  <div className="row" style={{ gap: 10 }}>
                    <span className="spinner" />
                    <span className="grow">{t("Looking for an opponent near your rating...")}</span>
                  </div>
                  <span className="faint small">{t("Few players are online yet: inviting a friend is quicker.")}</span>
                  <button className="btn" onClick={() => setSearching(false)}>
                    {t("Stop looking")}
                  </button>
                </div>
              ) : (
                <button className="btn primary big wide" onClick={() => setSearching(true)}>
                  {t("Find opponent")}
                </button>
              )}
            </div>
          )}
          <div className="card col" style={{ gap: 6 }}>
            <h2>{t("Recent online games")}</h2>
            {!recent.filter((g) => g.status === "finished").length && <span className="muted">{t("No online games yet.")}</span>}
            {recent
              .filter((g) => g.status === "finished")
              .map((g) => {
                const c = myColor(g);
                const opp = c === "w" ? g.black_name : g.white_name;
                const won = g.result !== "1/2-1/2" && (g.result === "1-0") === (c === "w");
                const diff = c === "w" ? g.white_diff : g.black_diff;
                return (
                  <button key={g.id} className="friend-row game-row" onClick={() => navigate("analysis", { gameId: "online-" + g.id, review: true })}>
                    <span className={`pill ${g.result === "1/2-1/2" ? "draw" : won ? "win" : "loss"}`}>{g.result === "1/2-1/2" ? "½" : won ? t("Won") : t("Lost")}</span>
                    <span className="grow col" style={{ gap: 0, textAlign: "start" }}>
                      <b>{opp ?? t("deleted player")}</b>
                      <span className="muted small">
                        {tcText(g.base_ms / 1000, g.inc_ms / 1000)} · {reasonText(g.reason)}
                      </span>
                    </span>
                    {g.rated && diff != null && <span className={`tnum small ${diff >= 0 ? "good-ink" : "bad-ink"}`}>{diff >= 0 ? `+${diff}` : diff}</span>}
                  </button>
                );
              })}
          </div>
        </div>
      </div>
      {ch && <ChallengeDialog to={{ id: ch.id, username: ch.username }} onClose={() => setCh(null)} />}
      {card && <PlayerCard id={card} onClose={() => setCard(null)} />}
    </div>
  );
}

const MUTE_KEY = "c67-chat-muted";

function LiveGameView(props: { id: string }) {
  const live = useLiveGame(props.id);
  const g = live.game;
  const mobile = useIsMobile();
  const [viewIdx, setViewIdx] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [confirm, setConfirm] = useState<"resign" | "abort" | null>(null);
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === "1");
  const [card, setCard] = useState<string | null>(null);
  const [report, setReport] = useState(false);
  const [rematchSent, setRematchSent] = useState(false);
  const prevPly = useRef<number | null>(null);
  const prevStatus = useRef<string | null>(null);
  const color = myColor(g);

  // no lobby music during a live game
  useEffect(() => {
    setMusicBlock("game", !!g && g.status === "active");
  }, [g?.status]);
  useEffect(() => () => setMusicBlock("game", false), []);

  // sounds for every new move (yours and theirs); the end card when the game finishes
  useEffect(() => {
    if (!g) return;
    if (prevPly.current !== null && g.ply === prevPly.current + 1) {
      const before = new Chess(g.ply > 1 ? replayGame({ ...g, moves: g.moves.slice(0, -1) }).chess.fen() : g.start_fen);
      try {
        const u = g.moves[g.ply - 1];
        soundForMove(before.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }));
      } catch {
        /* ignore */
      }
    }
    if (prevStatus.current === "active" && g.status !== "active") {
      playSound("end");
      setShowResult(true);
      setViewIdx(null);
    }
    if (prevStatus.current === null && g.status === "active") playSound("start");
    prevPly.current = g.ply;
    prevStatus.current = g.status;
  }, [g?.ply, g?.status]);

  if (live.error)
    return (
      <div className="page">
        <div className="card col" style={{ gap: 12 }}>
          <span>{live.error}</span>
          <button className="btn" onClick={() => navigate("online")}>
            {t("Back")}
          </button>
        </div>
      </div>
    );
  if (!g) return <div className="spinner" style={{ margin: 40 }} />;

  const { san, fens } = replayGame(g);
  // v1.8.4 tests: what the live board shows (scripts/test-v184.mjs watches it for moves shown twice or rolled back)
  document.body.dataset.livePly = String(g.ply);
  document.body.dataset.liveFen = g.fen;
  const mine = color ?? "w";
  const opp = mine === "w" ? "b" : "w";
  const orientation = mine === "w" ? "white" : "black";
  const shownIdx = viewIdx ?? fens.length - 1;
  const fen = fens[shownIdx];
  const lastU = shownIdx > 0 ? g.moves[shownIdx - 1] : null;
  const active = g.status === "active";
  const myTurn = active && g.fen.split(" ")[1] === mine;
  const now = serverNow();
  const cl = clocks(g, now);
  const gone = opponentGone(live, now);
  const bullet = g.base_ms / 1000 + (40 * g.inc_ms) / 1000 < 180;
  const name = (c: "w" | "b") => (c === "w" ? g.white_name : g.black_name) ?? t("deleted player");
  const avatar = (c: "w" | "b") => (c === "w" ? g.white_avatar : g.black_avatar);
  const rating = (c: "w" | "b") => {
    const r = c === "w" ? g.white_rating : g.black_rating;
    const d = c === "w" ? g.white_diff : g.black_diff;
    if (!g.rated) return t("casual");
    return d != null && !active ? `${r} ${d >= 0 ? "+" : ""}${d}` : r ?? "";
  };
  const oppId = opp === "w" ? g.white_id : g.black_id;
  const clockEl = (c: "w" | "b") => {
    const ms = cl[c];
    const running = active && g.ply >= 2 && g.fen.split(" ")[1] === c;
    return (
      <div className={`clock ${running ? "active" : ""} ${ms < 20000 ? "low" : ""}`} aria-label={t("{0} clock {1}", { 0: c === "w" ? t("White") : t("Black"), 1: formatClock(ms) })}>
        {formatClock(ms)}
      </div>
    );
  };
  const bar = (c: "w" | "b") => (
    <PlayerBar
      name={name(c)}
      rating={rating(c)}
      color={c}
      fen={fen}
      startFen={g.start_fen}
      avatar={
        <button className="avatar-btn" onClick={() => (c === opp && oppId ? setCard(oppId) : undefined)} aria-label={name(c)}>
          <PlayerAvatar id={avatar(c)} size={30} deleted={!(c === "w" ? g.white_name : g.black_name)} />
        </button>
      }
      clock={clockEl(c)}
      extra={
        <>
          <Flag code={c === "w" ? g.white_country : g.black_country} />
          <PlusBadge id={c === "w" ? g.white_id : g.black_id} />
          {c === opp && gone !== null && active ? <span className="pill bad">{t("Disconnected")}</span> : null}
        </>
      }
    />
  );

  const board = (
    <Board
      fen={fen}
      orientation={orientation}
      movable={active && viewIdx === null && color ? orientation : null}
      lastMove={lastU ? [lastU.slice(0, 2), lastU.slice(2, 4)] : null}
      onMove={(from, to, promo) => {
        if (viewIdx !== null || !myTurn) return;
        void live.act.move(from + to + (promo ?? ""));
      }}
      premove={active && viewIdx === null && !!color}
      noAnimation={bullet}
    />
  );

  const act = async (a: Parameters<typeof live.act.action>[0]) => {
    const r = await live.act.action(a);
    if (r.error === "opponent_connected") toast(t("Your opponent is back."));
    else if (r.error && r.error !== "not_active") toast(t("Something went wrong. Try again."));
  };
  // v1.9.1 Part A: before a rated game starts, what it can do to your rating (FIDE Elo, the K the server stored)
  const myK = mine === "w" ? g.white_k : g.black_k;
  const myR = mine === "w" ? g.white_rating : g.black_rating;
  const oppR = mine === "w" ? g.black_rating : g.white_rating;
  const stakes = g.rated && active && g.ply < 10 && myK && myR != null && oppR != null ? stakesK(myK, myR, oppR) : null;
  const offerIn = g.draw_offer === opp;
  const offerOut = g.draw_offer === mine;
  const tbIn = g.takeback_offer === opp;
  const tbOut = g.takeback_offer === mine;
  const canAbort = active && g.ply < 2;
  const firstMoveLeft = active && g.ply < 2 ? Math.max(0, 30_000 - (now - Date.parse(g.ply === 0 ? g.created_at : g.last_move_at))) : null;

  const notices = (
    <>
      {active && firstMoveLeft !== null && (
        <div className="live-notice">
          {myTurn
            ? t("Make your first move: {s} s left, or the game is aborted.", { s: Math.ceil(firstMoveLeft / 1000) })
            : t("Waiting for the first move ({s} s)", { s: Math.ceil(firstMoveLeft / 1000) })}
        </div>
      )}
      {active && gone !== null && (
        <div className="live-notice bad">
          {gone > 0 ? (
            t("Opponent disconnected. You can claim the game in {s} s if they don't come back.", { s: Math.ceil(gone / 1000) })
          ) : (
            <div className="row wrap" style={{ gap: 8 }}>
              <span className="grow">{g.ply < 10 ? t("Opponent left. The game is short, so you can claim a draw.") : t("Opponent left. You can claim the win.")}</span>
              <button className="btn primary small" disabled={live.busy} onClick={() => void act("claim-disconnect")}>
                {g.ply < 10 ? t("Claim draw") : t("Claim win")}
              </button>
            </div>
          )}
        </div>
      )}
      {offerIn && (
        <div className="live-notice row wrap" style={{ gap: 8 }}>
          <span className="grow">{t("Your opponent offers a draw.")}</span>
          <button className="btn primary small" onClick={() => void act("draw-accept")}>
            {t("Accept")}
          </button>
          <button className="btn small" onClick={() => void act("draw-decline")}>
            {t("Decline")}
          </button>
        </div>
      )}
      {tbIn && (
        <div className="live-notice row wrap" style={{ gap: 8 }}>
          <span className="grow">{t("Your opponent asks for a takeback.")}</span>
          <button className="btn primary small" onClick={() => void act("takeback-accept")}>
            {t("Accept")}
          </button>
          <button className="btn small" onClick={() => void act("takeback-decline")}>
            {t("Decline")}
          </button>
        </div>
      )}
      {offerOut && <div className="live-notice faint">{t("Draw offered")}</div>}
      {tbOut && <div className="live-notice faint">{t("Takeback requested")}</div>}
    </>
  );

  const rematch = async () => {
    if (!oppId) return;
    const err = await challenge(oppId, g.base_ms / 1000, g.inc_ms / 1000, "random", g.rated, g.id, g.variant ?? "standard", g.variant && g.variant !== "standard" ? g.start_fen : null);
    if (err) return toast(err);
    setRematchSent(true);
    toast(t("Rematch offered. Colours are swapped."));
  };
  const reviewBtn = (
    <button className="btn primary big wide" onClick={() => navigate("analysis", { gameId: "online-" + g.id, review: true })}>
      <Icon.analysis /> {t("Game Review")}
    </button>
  );

  const buttons = active ? (
    <div className="row wrap" style={{ flex: "none", gap: 8 }}>
      {!g.rated && (
        <button className="btn grow" disabled={tbOut || g.ply === 0 || live.busy} onClick={() => void act("takeback-offer")}>
          <Icon.undo /> {t("Takeback")}
        </button>
      )}
      <button className="btn grow" disabled={offerOut || g.ply < 2 || live.busy} onClick={() => void act("draw-offer")}>
        {t("½ Draw")}
      </button>
      {canAbort ? (
        <button className="btn grow danger" onClick={() => setConfirm("abort")}>
          <Icon.x /> {t("Abort")}
        </button>
      ) : (
        <button className="btn grow danger" onClick={() => setConfirm("resign")}>
          <Icon.flag /> {t("Resign")}
        </button>
      )}
    </div>
  ) : (
    <div className="col result-card" style={{ flex: "none" }}>
      {g.status === "finished" && reviewBtn}
      <div className="row">
        {oppId && (
          <button className="btn grow" disabled={rematchSent} onClick={rematch}>
            <Icon.refresh /> {rematchSent ? t("Rematch offered") : t("Rematch")}
          </button>
        )}
        <button className="btn grow" onClick={() => navigate("online")}>
          {t("Back to lobby")}
        </button>
      </div>
    </div>
  );

  const moveNav = (
    <div className="controls">
      <button className="btn icon" title={t("First")} onClick={() => setViewIdx(0)}>
        <Icon.first />
      </button>
      <button className="btn icon" title={t("Back")} onClick={() => setViewIdx((v) => Math.max(0, (v ?? fens.length - 1) - 1))}>
        <Icon.prev />
      </button>
      <button className="btn icon" title={t("Forward")} onClick={() => setViewIdx((v) => (v === null || v + 1 >= fens.length - 1 ? null : v + 1))}>
        <Icon.next />
      </button>
      <button className="btn icon" title={t("Live")} onClick={() => setViewIdx(null)}>
        <Icon.last />
      </button>
      <FocusButton />
    </div>
  );

  const rows: JSX.Element[] = [];
  for (let i = 0; i < san.length; i += 2) {
    const mv = (j: number) =>
      san[j] ? (
        <span className={`move ${shownIdx === j + 1 ? "cur" : ""}`} onClick={() => setViewIdx(j + 1 === san.length ? null : j + 1)}>
          {san[j]}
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

  const chatBox = (
    <div className="chat live-chat">
      <div className="chat-head row">
        <b className="grow">{t("Chat")}</b>
        <button
          className="btn small ghost"
          onClick={() => {
            localStorage.setItem(MUTE_KEY, muted ? "0" : "1");
            setMuted(!muted);
          }}
        >
          {muted ? t("Unmute") : t("Mute")}
        </button>
      </div>
      {!muted &&
        live.chat.slice(-8).map((m) => (
          <div key={m.id} className={`chat-line ${m.user_id && m.user_id === (mine === "w" ? g.white_id : g.black_id) ? "me" : "sev"}`}>
            {CHAT_PRESETS[m.msg]?.() ?? ""}
          </div>
        ))}
      {!muted && color && (
        <div className="row wrap chat-presets" style={{ gap: 6 }}>
          {CHAT_PRESETS.map((p, i) => (
            <button key={i} className="chip" onClick={() => void live.act.chat(i)}>
              {p()}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const info = (
    <div className="card row" style={{ padding: 12, flex: "none" }}>
      <div className="grow col" style={{ gap: 2 }}>
        <span style={{ fontWeight: 700 }}>{t("vs {name}", { name: name(opp) })}</span>
        <span className="faint small">
          {tcText(g.base_ms / 1000, g.inc_ms / 1000)} · {g.rated ? t("Rated") : t("Casual")}
          {g.variant === "chess960" ? ` · ${t("Chess960")}` : g.variant === "fromPosition" ? ` · ${t("Custom position")}` : ""}
        </span>
        {stakes && (
          <span className="small stakes" data-testid="stakes">
            {t("Rating: win {win} · draw {draw} · loss {loss}", { win: signed(stakes.win), draw: signed(stakes.draw), loss: signed(stakes.loss) })}
          </span>
        )}
      </div>
      {oppId && (
        <button className="btn small ghost" onClick={() => setReport(true)}>
          {t("Report")}
        </button>
      )}
    </div>
  );

  const panel = (
    <>
      {!mobile && info}
      {!mobile && notices}
      <div className="moves-box">
        <div className="moves">
          {rows.length ? rows : <div className="faint" style={{ padding: 14 }}>{myTurn ? t("Your move.") : t("Waiting for your opponent...")}</div>}
          {!active && (
            <div className="result-card" style={{ padding: "10px 14px", fontWeight: 700, textAlign: "center" }}>
              {g.status === "aborted" ? t("Game aborted") : `${g.result} · ${reasonText(g.reason)}`}
            </div>
          )}
        </div>
      </div>
      {chatBox}
      {!mobile && moveNav}
      {!mobile && buttons}
      {mobile && info}
    </>
  );

  const won = g.result && g.result !== "1/2-1/2" && (g.result === "1-0") === (mine === "w");
  return (
    <>
      <BoardLayout
        top={bar(opp)}
        bottom={bar(mine)}
        board={board}
        panel={panel}
        underBoard={
          mobile ? (
            <div className="game-buttons col">
              {notices}
              {moveNav}
              {buttons}
            </div>
          ) : undefined
        }
        focusSide={
          active ? (
            <>
              <button className="btn" disabled={offerOut || g.ply < 2} onClick={() => void act("draw-offer")}>
                {t("½ Draw")}
              </button>
              <button className="btn danger" onClick={() => setConfirm(canAbort ? "abort" : "resign")}>
                {canAbort ? t("Abort") : t("Resign")}
              </button>
            </>
          ) : undefined
        }
        moveBar={
          <MoveBar
            onPrev={() => setViewIdx((v) => Math.max(0, (v ?? fens.length - 1) - 1))}
            onNext={() => setViewIdx((v) => (v === null || v + 1 >= fens.length - 1 ? null : v + 1))}
            onLast={() => setViewIdx(null)}
            label={!active ? `${g.result ?? ""} · ${reasonText(g.reason)}` : shownIdx > 0 ? `${Math.ceil(shownIdx / 2)}${shownIdx % 2 ? "." : "..."} ${san[shownIdx - 1]}` : t("Start")}
          />
        }
      />
      {showResult && !active && (
        <Modal onClose={() => setShowResult(false)} width={360}>
          <div className="result-banner">
            <div className={`state-icon ${won ? "good" : ""}`}>{g.result === "1/2-1/2" || !g.result ? <Icon.handshake /> : won ? <Icon.trophy /> : <Icon.flag />}</div>
            <div className="title">
              {g.status === "aborted" ? t("Game aborted") : g.result === "1/2-1/2" ? t("Draw") : won ? t("You won!") : t("{0} won", { 0: name(opp) })}
            </div>
            {g.status === "finished" && <div className="muted">{t("by {reason}", { reason: reasonText(g.reason) })}</div>}
            {g.rated && g.status === "finished" && g.too_short && <div className="muted" style={{ marginTop: 6 }}>{t("Too short to be rated")}</div>}
            {g.rated && g.status === "finished" && !g.too_short && (
              <div className="tnum" style={{ marginTop: 6 }}>
                {t("Rating {r}", { r: `${(mine === "w" ? g.white_rating : g.black_rating) ?? ""} → ${((mine === "w" ? g.white_rating : g.black_rating) ?? 0) + ((mine === "w" ? g.white_diff : g.black_diff) ?? 0)}` })}
              </div>
            )}
            <div className="col" style={{ width: "100%", marginTop: 14 }}>
              {g.status === "finished" && reviewBtn}
              <div className="row">
                {oppId && (
                  <button className="btn grow" disabled={rematchSent} onClick={rematch}>
                    {rematchSent ? t("Rematch offered") : t("Rematch")}
                  </button>
                )}
                <button className="btn grow" onClick={() => setShowResult(false)}>
                  {t("Close")}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
      {confirm && (
        <Modal onClose={() => setConfirm(null)} width={320}>
          <div className="col" style={{ gap: 14, textAlign: "center" }}>
            <h2>{confirm === "abort" ? t("Abort this game?") : t("Resign this game?")}</h2>
            <div className="row">
              <button className="btn grow" onClick={() => setConfirm(null)}>
                {t("Cancel")}
              </button>
              <button
                className="btn grow primary"
                onClick={() => {
                  const a = confirm;
                  setConfirm(null);
                  void act(a);
                }}
              >
                {confirm === "abort" ? t("Abort") : t("Resign")}
              </button>
            </div>
          </div>
        </Modal>
      )}
      {card && <PlayerCard id={card} gameId={g.id} onClose={() => setCard(null)} />}
      {report && oppId && <ReportDialog id={oppId} username={name(opp)} gameId={g.id} onClose={() => setReport(false)} />}
    </>
  );
}

/** v1.8.2: challenges you received (Accept / Decline) and sent (Cancel); on Online and on the Friends tab */
export function ChallengeLists() {
  const soc = useSocial();
  const incoming = soc.challenges.filter((c) => c.incoming);
  const outgoing = soc.challenges.filter((c) => !c.incoming);
  return (
    <>
    {incoming.length > 0 && (
      <div className="card col" style={{ gap: 8 }}>
        <h2>{t("Challenges for you")}</h2>
        {incoming.map((c) => (
          <div key={c.id} className="friend-row ch-in">
            <PlayerAvatar id={c.other_avatar} size={36} />
            <span className="grow col ch-who" style={{ gap: 0 }}>
              <b>
                {c.other_name} <PlusBadge id={c.from_id} />
              </b>
              <span className="muted small">
                {tcText(c.base_s, c.inc_s)} · {c.rated ? t("Rated") : t("Casual")}
                {c.variant === "chess960" ? ` · ${t("Chess960")}` : c.variant === "fromPosition" ? ` · ${t("Custom position")}` : ""}
                {c.rematch_of ? ` · ${t("Rematch")}` : ""}
              </span>
            </span>
            <span className="row ch-actions">
              <button className="btn primary small" onClick={async () => { const e = await acceptChallenge(c.id); if (e) toast(e); }}>
                {t("Accept")}
              </button>
              <button className="btn small" onClick={() => void declineChallenge(c.id)}>
                {t("Decline")}
              </button>
            </span>
          </div>
        ))}
      </div>
    )}
    {outgoing.length > 0 && (
      <div className="card col" style={{ gap: 8 }}>
        <h2>{t("Waiting for an answer")}</h2>
        {outgoing.map((c) => (
          <div key={c.id} className="friend-row">
            <PlayerAvatar id={c.other_avatar} size={36} />
            <span className="grow col" style={{ gap: 0 }}>
              <b>
                {c.other_name} <PlusBadge id={c.to_id} />
              </b>
              <span className="muted small">
                {tcText(c.base_s, c.inc_s)} · {c.rated ? t("Rated") : t("Casual")}
                {c.variant === "chess960" ? ` · ${t("Chess960")}` : c.variant === "fromPosition" ? ` · ${t("Custom position")}` : ""} · {t("expires {time}", { time: new Date(c.expires_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) })}
              </span>
            </span>
            <button className="btn small" onClick={() => void cancelChallenge(c.id)}>
              {t("Cancel")}
            </button>
          </div>
        ))}
      </div>
    )}
    </>
  );
}
