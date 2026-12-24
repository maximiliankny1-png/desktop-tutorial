import { refreshChessComRating } from "./lib/myRating.ts";
import { setMusicPage } from "./lib/music.ts";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useIsMobile, useIsRail } from "./lib/mobile.ts";
import { navigate, useNav, type NavState, type Page } from "./lib/nav.ts";
import Home from "./pages/Home.tsx";
import Play from "./pages/Play.tsx";
import Puzzles from "./pages/Puzzles.tsx";
import Analysis from "./pages/Analysis.tsx";
import Import from "./pages/Import.tsx";
import Library from "./pages/Library.tsx";
import Settings from "./pages/Settings.tsx";
import Learn from "./pages/Learn.tsx";
import Editor from "./pages/Editor.tsx";
import Courses from "./pages/Courses.tsx";
import Coords from "./pages/Coords.tsx";
import Achievements from "./pages/Achievements.tsx";
import More from "./pages/More.tsx";
import Online from "./pages/Online.tsx";
import Friends from "./pages/Friends.tsx";
import Account from "./pages/Account.tsx";
import PlusPage from "./pages/Plus.tsx";
import LichessPage from "./pages/Lichess.tsx";
import { lichessPlaying, subscribeLichess } from "./lib/lichess.ts";
import { PlusEntry } from "./components/Plus.tsx";
import { AdPopup } from "./components/Ads.tsx";
import { PlayerAvatar } from "./components/OnlineBits.tsx";
import { Modal } from "./components/common.tsx";
import { resendConfirmation, useAccount } from "./lib/account.ts";
import Setup from "./pages/Setup.tsx";
import { afterDone, afterNotNow, readSetup, setupOnStart, SETUP_KEY, UNCONFIRMED_KEY } from "./lib/setup.ts";
import { hasStoredSession } from "./lib/supa.ts";
import { isNativeApp } from "./lib/platform.ts";
import { acceptChallenge, addFriend, declineChallenge, dismissPopup, incomingCount, requestMessage, setPendingInvite, tcLabel, usePendingInvite, useSocial } from "./lib/social.ts";
import { activeLiveGame, subscribeLive } from "./lib/online.ts";
import { GameBar } from "./components/GameBar.tsx";
import { UpdateModal } from "./components/UpdateModal.tsx";
import { ONLINE } from "./lib/supa.ts";
import { toast } from "./lib/toast.ts";
import { loadOpenings } from "./lib/openings.ts";
import { subscribeToast } from "./lib/toast.ts";
import { ArtMedal, CountUp } from "./components/art/index.tsx";
import { activityStreak, progressStore, subscribeXp } from "./lib/progress.ts";
import InstallHint from "./components/InstallHint.tsx";
import { gamesStore, settingsStore } from "./lib/store.ts";
import { useFocusMode } from "./lib/focus.ts";
import { useTopChip } from "./lib/topbar.ts";
import { currentLanguage, t } from "./lib/i18n.ts";

/* ------------------------------------------------------------------ navigation = chess pieces
   Home king, Learn pawn, Puzzles knight, Play queen, Review bishop, More rook. Always the cburnett set
   (whatever piece set the board uses), inverted in dark mode by CSS. v1.11: outlined pieces, solid where you are;
   desktop = a sidebar with the section's own pages under it, phone = the tab bar. */
export type Section = "home" | "learn" | "puzzles" | "play" | "review" | "friends" | "more";
/** v1.8.2: a 7th tab, Friends (two pawns, public/icons/nav-friends.svg), in builds with online play */
export const SECTIONS: { id: Section; label: string; piece: string; page: Page }[] = [
  { id: "home", label: t("Home"), piece: "wK", page: "home" },
  { id: "learn", label: t("Learn"), piece: "wP", page: "courses" },
  { id: "puzzles", label: t("Puzzles"), piece: "wN", page: "puzzles" },
  { id: "play", label: t("Play"), piece: "wQ", page: "play" },
  { id: "review", label: t("Review"), piece: "wB", page: "analysis" },
  ...(ONLINE ? [{ id: "friends" as const, label: t("Friends"), piece: "friends", page: "friends" as Page }] : []),
  { id: "more", label: t("More"), piece: "wR", page: "more" },
];
export function sectionOf(page: Page): Section {
  if (page === "courses" || page === "learn") return "learn";
  if (page === "analysis" || page === "library" || page === "import") return "review";
  if (page === "achievements" || page === "editor" || page === "coords" || page === "settings" || page === "more" || page === "account") return "more";
  if (page === "friends") return ONLINE ? "friends" : "play";
  if (page === "online" || page === "lichess") return "play";
  if (page === "plus") return "more";
  return page as Section;
}
export const rememberReview = (id: string) => void (sessionReview = id);
export const isReviewOpen = (n: NavState) => n.page === "analysis" && !!(n.params?.gameId || n.params?.pgn || n.params?.review);
/** v1.9.3: nothing from an earlier run is restored. Game review opens what was opened or played since the app (or
 * page) started, kept in memory only; else My games, where saved games can be reviewed again. */
const startedAt = Date.now();
let sessionReview: string | null = null;
export function openReview() {
  const games = gamesStore.get().games;
  const g = games.find((x) => x.id === sessionReview) ?? (games[0] && Date.parse(games[0].date) >= startedAt ? games[0] : undefined);
  if (g) navigate("analysis", { gameId: g.id });
  else navigate("library");
}
/** a section's own pages */
function sectionTabs(sec: Section, nav: NavState): Tab[] | null {
  if (sec === "learn")
    return [
      { label: t("Courses"), on: nav.page === "courses", go: () => navigate("courses") },
      { label: t("Openings"), on: nav.page === "learn", go: () => navigate("learn") },
    ];
  // v1.8: Play = Sev + online games (v1.8.2: Friends has its own tab)
  if (sec === "play" && ONLINE)
    return [
      { label: t("Play Sev"), on: nav.page === "play", go: () => navigate("play") },
      { label: t("Online"), on: nav.page === "online", go: () => navigate("online") },
      { label: t("Lichess"), on: nav.page === "lichess", go: () => navigate("lichess") },
    ];
  if (sec === "review")
    return [
      { label: t("Game review"), on: isReviewOpen(nav), go: openReview },
      { label: t("Analysis"), on: nav.page === "analysis" && !isReviewOpen(nav), go: () => navigate("analysis", {}) },
      { label: t("My games"), on: nav.page === "library", go: () => navigate("library") },
      { label: t("Import"), on: nav.page === "import", go: () => navigate("import") },
    ];
  // v1.7.4: the More page itself shows these as cards, so no tab bar there (the sub-pages keep it)
  if (sec === "more" && (nav.page === "more" || nav.page === "plus")) return null;
  if (sec === "more")
    return [
      { label: t("Achievements"), on: nav.page === "achievements", go: () => navigate("achievements") },
      { label: t("Board editor"), on: nav.page === "editor", go: () => navigate("editor") },
      { label: t("Coordinates"), on: nav.page === "coords", go: () => navigate("coords") },
      ...(ONLINE ? [{ label: t("Account"), on: nav.page === "account", go: () => navigate("account") }] : []),
      { label: t("Settings"), on: nav.page === "settings" && nav.params?.section !== "about", go: () => navigate("settings") },
      { label: t("About"), on: nav.page === "settings" && nav.params?.section === "about", go: () => navigate("settings", { section: "about" }) },
    ];
  return null;
}

/** v1.11: an outlined piece, or the same piece solid (the page you're on) */
export const PIECE_SRC = (p: string, solid = false) =>
  p === "friends" ? `/icons/nav-friends${solid ? "-on" : ""}.svg` : `/pieces/cburnett/${solid ? "b" + p[1] : p}.svg`;

/** the app icon, small */
export function Logo() {
  return <img className="logo-app" src="/logo/app-icon-128.png" alt="" draggable={false} />;
}

export function Flame() {
  return (
    <svg className="flame" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="currentColor" />
    </svg>
  );
}

/** your name: the one set in Settings > Profile, else "You" */
export function myName(): string {
  return settingsStore.get().displayName.trim() || t("You");
}

/** the user's avatar: their own picture (Settings > Profile), or a circle with their initial */
export function MeAvatar(props: { size?: number }) {
  const s = settingsStore.use();
  const name = (s.displayName || s.chessComUser || s.lichessUser || t("You")).trim();
  if (s.avatarImage)
    return <img className="me-avatar me-photo" src={s.avatarImage} alt="" style={{ width: props.size ?? 36, height: props.size ?? 36 }} aria-hidden draggable={false} />;
  return (
    <span className="me-avatar" style={{ width: props.size ?? 36, height: props.size ?? 36, fontSize: Math.round((props.size ?? 36) * 0.44) }} aria-hidden>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

type Tab = { label: string; on: boolean; go: () => void };

/** the section's own pages: under its sidebar item (desktop) or in a row above the page (narrow windows, phones) */
function SectionTabs(props: { tabs: Tab[]; now?: ReactNode }) {
  return (
    <div className="sec-tabs" role="tablist">
      {props.tabs.map((tb) => (
        <button key={tb.label} role="tab" aria-selected={tb.on} className={`chip${tb.on ? " on" : ""}`} onClick={tb.go}>
          {tb.label}
        </button>
      ))}
      {props.now && <span className="side-now tnum">{props.now}</span>}
    </div>
  );
}

function NavPieces(props: { cls: string; active: Section; badge?: number; tabs?: Tab[] | null; now?: ReactNode }) {
  // the newly active piece hops once when you switch section (not on the first paint)
  const prev = useRef<Section | null>(null);
  const hop = prev.current !== null && prev.current !== props.active;
  useEffect(() => {
    prev.current = props.active;
  }, [props.active]);
  // desktop: one square slides to the section you're in
  const nav = useRef<HTMLElement>(null);
  const [mark, setMark] = useState<number | null>(null);
  const names = props.cls === "tabbar";
  useLayoutEffect(() => {
    const el = nav.current;
    if (!el) return;
    const place = () => {
      const on = el.querySelector<HTMLElement>(":scope > button.on");
      if (!on) return;
      if (!names) return setMark(on.offsetTop);
      const word = on.querySelector("span")!;
      el.style.setProperty("--mark-x", `${on.offsetLeft + word.offsetLeft}px`);
      el.style.setProperty("--mark-w", `${word.offsetWidth}`);
    };
    if (!names) return place();
    // phones: the tabs are names only, as large as the seven of them fit in this language (two lines before tiny type)
    const fit = () => {
      const over = () => el.scrollWidth > el.clientWidth;
      const size = (px: number, wrap: boolean) => {
        el.style.setProperty("--tab-fs", `${px}px`);
        el.classList.toggle("wrap", wrap);
        el.classList.toggle("tight", px < 11); // 320 px phones in the longest languages
      };
      let px = el.clientWidth >= 600 ? 16 : 14;
      size(px, false);
      while (over() && px > 12) size((px -= 0.5), false);
      if (over()) for (size(px, true); over() && px > 9.5; ) size((px -= 0.5), true);
      place();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [props.active, !!props.tabs, names]);
  return (
    <nav ref={nav} className={props.cls} aria-label="Chess 67" style={{ ["--nav-n" as string]: SECTIONS.length }}>
      {props.cls === "dock" && mark !== null && <i className="dock-mark" style={{ transform: `translateY(${mark}px)` }} aria-hidden />}
      {names && <i className="tab-mark" aria-hidden />}
      {SECTIONS.map((s) => {
        const on = s.id === props.active;
        return (
          <Fragment key={s.id}>
            <button
              className={on ? "on" : ""}
              aria-current={on ? "page" : undefined}
              aria-label={s.label}
              title={props.cls === "dock" ? s.label : undefined}
              data-sec={s.id}
              onClick={() => (s.id === "review" ? openReview() : navigate(s.page))}
            >
              {!names && <img key={on && hop ? "hop" : "still"} className={on && hop ? "hop" : ""} src={PIECE_SRC(s.piece, on)} alt="" draggable={false} />}
              <span>{s.label}</span>
              {s.id === (ONLINE ? "friends" : "play") && !!props.badge && (
                <span className="nav-badge" aria-label={t("{count, plural, one {# new challenge or request} other {# new challenges or requests}}", { count: props.badge })}>
                  {props.badge}
                </span>
              )}
            </button>
            {on && props.tabs && (
              <div className="side-tabs">
                <SectionTabs tabs={props.tabs} now={props.now} />
              </div>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}

/** v1.8: during a live game the engine pages are locked (engine, eval, explorer, Sev's chat, Coach Ellis) */
// v1.9.1: also Puzzles (and Learn exams, in Courses), so nobody gets help mid-game; Settings, Friends, chat stay open
const LOCKED_DURING_LIVE: Page[] = ["analysis", "learn", "play", "editor", "puzzles"];
function LiveLock(props: { gameId: string; lichess?: boolean }) {
  return (
    <div className="page">
      <div className="card col live-lock" style={{ gap: 12, maxWidth: 520 }}>
        <h2>{t("Finish your game first")}</h2>
        <span className="muted">{t("The engine, hints, the opening explorer and Sev are off until your online game is over.")}</span>
        <button className="btn primary" onClick={() => (props.lichess ? navigate("lichess") : navigate("online", { gameId: props.gameId }))}>
          {t("Back to your game")}
        </button>
      </div>
    </div>
  );
}

/** a challenge arrives: the toast with Accept / Decline (plus the badge on Play) */
function ChallengePopup() {
  const soc = useSocial();
  const c = soc.popup;
  if (!c) return null;
  return (
    <div className="toast challenge-toast" role="alert">
      <PlayerAvatar id={c.other_avatar} size={36} />
      <span className="grow col" style={{ gap: 0 }}>
        <b>{c.rematch_of ? t("{name} wants a rematch", { name: c.other_name }) : t("{name} challenges you", { name: c.other_name })}</b>
        <span className="small">
          {tcLabel(c.base_s, c.inc_s).replace("+", " | ")} · {c.rated ? t("Rated") : t("Casual")}
        </span>
      </span>
      <button
        className="btn primary small"
        onClick={async () => {
          const e = await acceptChallenge(c.id);
          if (e) toast(e);
        }}
      >
        {t("Accept")}
      </button>
      <button className="btn small" onClick={() => void declineChallenge(c.id)}>
        {t("Decline")}
      </button>
      <button className="btn small ghost icon" aria-label={t("Close")} onClick={dismissPopup}>
        ×
      </button>
    </div>
  );
}

/** v1.8.2: after the quick setup, until the email is confirmed (signing in needs a confirmed email) */
function ConfirmBanner() {
  const acc = useAccount();
  const [email, setEmail] = useState(() => localStorage.getItem(UNCONFIRMED_KEY));
  const [sent, setSent] = useState(false); // one resend per start (the server limits it anyway)
  useEffect(() => {
    if (acc.user && email) {
      localStorage.removeItem(UNCONFIRMED_KEY);
      setEmail(null);
    }
  }, [acc.user, email]);
  if (!email || acc.user) return null;
  return (
    <div className="confirm-banner" role="status">
      <span className="grow">{t("Confirm your email: open the link we sent to {email}.", { email })}</span>
      <button
        className="btn small"
        disabled={sent}
        onClick={async () => {
          const e = await resendConfirmation(email);
          if (e) return toast(e);
          setSent(true);
          toast(t("Email sent again"));
        }}
      >
        {t("Resend email")}
      </button>
      <button className="btn small ghost" onClick={() => navigate("account")}>
        {t("Sign in")}
      </button>
    </div>
  );
}

/** v1.8.2: the quick setup on the first start of the desktop / Android app (lib/setup.ts decides) */
function useFirstStart() {
  const [show, setShow] = useState(() =>
    ONLINE ? setupOnStart({ app: isNativeApp || localStorage.getItem("c67-test-app") === "1", online: navigator.onLine, signedIn: hasStoredSession(), state: readSetup(localStorage.getItem(SETUP_KEY)) }) : null,
  );
  const close = (how: "done" | "notnow" | "signin" | "offline") => {
    const st = readSetup(localStorage.getItem(SETUP_KEY));
    if (how === "notnow") localStorage.setItem(SETUP_KEY, JSON.stringify(afterNotNow(st)));
    if (how === "done") localStorage.setItem(SETUP_KEY, JSON.stringify(afterDone(st)));
    setShow(null);
    navigate(how === "signin" ? "account" : "home");
  };
  return { show, close };
}

/** an invite link (chess-67.pages.dev/add/NAME) was opened: ask once you're signed in */
function InvitePrompt() {
  const acc = useAccount();
  const name = usePendingInvite();
  if (!name || !acc.user || acc.profile?.username?.toLowerCase() === name.toLowerCase()) return null;
  return (
    <Modal onClose={() => setPendingInvite(null)} width={340}>
      <div className="col" style={{ gap: 12, textAlign: "center" }}>
        <h2>{t("Add {name} as a friend?", { name })}</h2>
        <div className="row">
          <button className="btn grow" onClick={() => setPendingInvite(null)}>
            {t("Not now")}
          </button>
          <button
            className="btn grow primary"
            onClick={async () => {
              setPendingInvite(null);
              toast(requestMessage(await addFriend(name), name));
              navigate("friends");
            }}
          >
            {t("Add friend")}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default function App() {
  const nav = useNav();
  const soc = useSocial();
  const liveId = useSyncExternalStore(subscribeLive, activeLiveGame);
  // v1.9.0: a Lichess game locks the same pages (fair play)
  const lichessId = useSyncExternalStore(subscribeLichess, lichessPlaying);
  // lobby music: every page except Puzzles (and active games / lesson videos, which say so themselves)
  useEffect(() => setMusicPage(nav.page), [nav.page]);
  // chess.com rating (your rating vs Sev when linked): refreshed on every open and when the account or kind changes
  const ccUser = settingsStore.use().chessComUser;
  useEffect(() => void refreshChessComRating(), [ccUser]);
  const mobile = useIsMobile();
  const rail = useIsRail();
  const focus = useFocusMode();
  const topChip = useTopChip();
  const prog = progressStore.use();
  settingsStore.use();
  const [toast, setToast] = useState<{ msg: string; kind?: "achievement"; n: number } | null>(null);
  const first = useFirstStart();

  useEffect(() => {
    void loadOpenings();
    // v1.7.4: a queue, so several achievements unlocked at once show one toast each, one after another.
    // A plain toast shows straight away; an achievement it interrupts comes back right after it.
    let tt: number | undefined;
    let n = 0;
    type Item = { msg: string; kind?: "achievement" };
    const queue: Item[] = [];
    let current: Item | null = null;
    const next = () => {
      clearTimeout(tt);
      current = queue.shift() ?? null;
      if (!current) return setToast(null);
      setToast({ ...current, n: ++n });
      tt = window.setTimeout(next, current.kind === "achievement" ? 2800 : 2400);
    };
    const show = (msg: string, kind?: "achievement") => {
      if (kind === "achievement") {
        queue.push({ msg, kind });
        if (!current) next();
        return;
      }
      if (current?.kind === "achievement") queue.unshift(current);
      queue.unshift({ msg });
      next();
    };
    const a = subscribeToast(show);
    const b = subscribeXp(show);
    return () => {
      a();
      b();
    };
  }, []);

  // each page opens at the top instead of inheriting the previous page's scroll position
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll("main, .main, .content").forEach((e) => (e.scrollTop = 0));
  }, [nav.page]);

  let content: JSX.Element;
  switch (nav.page) {
    case "play":
      content = <Play key={nav.params?.key ?? "p"} params={nav.params} />;
      break;
    case "puzzles":
      content = <Puzzles key={nav.params?.key ?? "z"} mode={nav.params?.tab} />;
      break;
    case "analysis":
      content = <Analysis key={nav.params?.key ?? "a"} params={nav.params} />;
      break;
    case "courses":
      content = <Courses key={nav.params?.key ?? "c"} lessonId={nav.params?.lesson} />;
      break;
    case "editor":
      content = <Editor key={nav.params?.key ?? "e"} initialFen={nav.params?.fen} />;
      break;
    case "learn":
      content = <Learn />;
      break;
    case "coords":
      content = <Coords />;
      break;
    case "achievements":
      content = <Achievements />;
      break;
    case "import":
      content = <Import source={nav.params?.tab} />;
      break;
    case "library":
      content = <Library />;
      break;
    case "settings":
      content = <Settings key={nav.params?.key ?? "s"} section={nav.params?.section} />;
      break;
    case "more":
      content = <More section={nav.params?.section} />;
      break;
    case "online":
      content = <Online key={nav.params?.gameId ?? "lobby"} gameId={nav.params?.gameId} />;
      break;
    case "friends":
      content = <Friends key={nav.params?.key ?? "f"} fen={nav.params?.fen} />;
      break;
    case "account":
      content = <Account key={nav.params?.key ?? "acc"} mode={nav.params?.mode} />;
      break;
    case "plus":
      content = <PlusPage />;
      break;
    case "lichess":
      content = <LichessPage key={nav.params?.gameId ?? "lobby"} gameId={nav.params?.gameId} fen={nav.params?.fen} />;
      break;
    default:
      content = <Home />;
  }

  if (first.show)
    return (
      <>
        <Setup offline={first.show === "offline"} onClose={first.close} />
        <UpdateModal />
      </>
    );

  // a live game is on: no engine, explorer or Sev until it's over (Game Review of an online game included)
  if (liveId && LOCKED_DURING_LIVE.includes(nav.page)) content = <LiveLock gameId={liveId} />;
  else if (lichessId && LOCKED_DURING_LIVE.includes(nav.page)) content = <LiveLock gameId={lichessId} lichess />;
  const sec = sectionOf(nav.page);
  const tabs = sectionTabs(sec, nav);
  const streak = activityStreak();
  const reviewHeader = mobile && isReviewOpen(nav);

  return (
    <div className={`app sec-${sec} page-${nav.page}${focus ? " focus" : ""}`}>
      {mobile
        ? nav.page === "home" && (
            <header className="topbar">
              <button className="logo" onClick={() => navigate("home")} aria-label={t("Home")}>
                <Logo />
                <span>Chess 67</span>
              </button>
              <div className="top-r">
                <PlusEntry />
                <span className="chip tnum">
                  <Flame />
                  {streak}
                </span>
                <button className="me-btn" onClick={() => navigate("more")} aria-label={t("More")}>
                  <MeAvatar size={32} />
                </button>
              </div>
            </header>
          )
        : (
            <aside className="side">
              <button className="logo" onClick={() => navigate("home")} aria-label={t("Home")}>
                <Logo />
                <span>Chess 67</span>
              </button>
              <NavPieces cls="dock" active={sec} badge={incomingCount(soc)} tabs={rail ? null : tabs} now={topChip} />
              <div className="side-foot">
                <PlusEntry />
                <button className="side-me" onClick={() => navigate(ONLINE ? "account" : "settings")} aria-label={myName()}>
                  <MeAvatar size={36} />
                  <span className="side-me-t">
                    <b>{myName()}</b>
                    <span className="tnum">
                      {t("{count, plural, one {# day} other {# days}}", { count: streak })}
                      <i aria-hidden />
                      {t("{xp} XP", { xp: "|" })
                        .split("|")
                        .map((part, i) => (i ? [<CountUp key="xp" id="top-xp" value={prog.xp} format={(n) => n.toLocaleString(currentLanguage())} />, part] : part))}
                    </span>
                  </span>
                </button>
              </div>
            </aside>
          )}
      <main className={`main${rail && !mobile && tabs ? " has-tabs" : ""}`}>
        {(mobile ? !reviewHeader : rail) && tabs && (
          <div className="sec-tabs-wrap">
            <SectionTabs tabs={tabs} />
          </div>
        )}
        {ONLINE && <ConfirmBanner />}
        <GameBar nav={nav} />
        {content}
      </main>
      {mobile && <NavPieces cls="tabbar" active={sec} badge={incomingCount(soc)} />}
      <ChallengePopup />
      <InvitePrompt />
      <InstallHint />
      <UpdateModal />
      <AdPopup page={nav.page} />
      {toast &&
        (toast.kind === "achievement" ? (
          <div key={toast.n} className="toast achievement" role="status">
            <span className="toast-badge">
              <ArtMedal size={30} />
            </span>
            <span>{toast.msg}</span>
          </div>
        ) : (
          <div className="toast" role="status">
            {toast.msg}
          </div>
        ))}
    </div>
  );
}
