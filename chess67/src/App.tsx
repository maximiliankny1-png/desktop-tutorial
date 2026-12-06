import { refreshChessComRating } from "./lib/myRating.ts";
import { setMusicPage } from "./lib/music.ts";
import { useEffect, useRef, useState } from "react";
import { useIsMobile } from "./lib/mobile.ts";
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
import { loadOpenings } from "./lib/openings.ts";
import { subscribeToast } from "./lib/toast.ts";
import { ArtMedal, CountUp } from "./components/art/index.tsx";
import { activityStreak, progressStore, subscribeXp } from "./lib/progress.ts";
import InstallHint from "./components/InstallHint.tsx";
import { gamesStore, settingsStore } from "./lib/store.ts";
import { useFocusMode } from "./lib/focus.ts";
import { useTopChip } from "./lib/topbar.ts";
import { currentLanguage, t } from "./lib/i18n.ts";

/* ------------------------------------------------------------------ v1.6 navigation = chess pieces
   Home king, Learn pawn, Puzzles knight, Play queen, Review bishop, More rook. Always the cburnett set
   (whatever piece set the board uses), inverted in dark mode by CSS. */
export type Section = "home" | "learn" | "puzzles" | "play" | "review" | "more";
export const SECTIONS: { id: Section; label: string; piece: string; page: Page }[] = [
  { id: "home", label: t("Home"), piece: "wK", page: "home" },
  { id: "learn", label: t("Learn"), piece: "wP", page: "courses" },
  { id: "puzzles", label: t("Puzzles"), piece: "wN", page: "puzzles" },
  { id: "play", label: t("Play"), piece: "wQ", page: "play" },
  { id: "review", label: t("Review"), piece: "wB", page: "analysis" },
  { id: "more", label: t("More"), piece: "wR", page: "more" },
];
export function sectionOf(page: Page): Section {
  if (page === "courses" || page === "learn") return "learn";
  if (page === "analysis" || page === "library" || page === "import") return "review";
  if (page === "achievements" || page === "editor" || page === "coords" || page === "settings" || page === "more") return "more";
  return page as Section;
}
export const isReviewOpen = (n: NavState) => n.page === "analysis" && !!(n.params?.gameId || n.params?.pgn || n.params?.review);
/** Review opens the last game you played or imported, else My games */
export function openReview() {
  const g = gamesStore.get().games[0];
  if (g) navigate("analysis", { gameId: g.id });
  else navigate("library");
}
/** the tabs at the top of a section (desktop: in the top bar; phone: above the page) */
function sectionTabs(sec: Section, nav: NavState): { label: string; on: boolean; go: () => void }[] | null {
  if (sec === "learn")
    return [
      { label: t("Courses"), on: nav.page === "courses", go: () => navigate("courses") },
      { label: t("Openings"), on: nav.page === "learn", go: () => navigate("learn") },
    ];
  if (sec === "review")
    return [
      { label: t("Game review"), on: isReviewOpen(nav), go: openReview },
      { label: t("Analysis"), on: nav.page === "analysis" && !isReviewOpen(nav), go: () => navigate("analysis", {}) },
      { label: t("My games"), on: nav.page === "library", go: () => navigate("library") },
      { label: t("Import"), on: nav.page === "import", go: () => navigate("import") },
    ];
  // v1.7.4: the More page itself shows these as cards, so no tab bar there (the sub-pages keep it)
  if (sec === "more" && nav.page === "more") return null;
  if (sec === "more")
    return [
      { label: t("Achievements"), on: nav.page === "achievements", go: () => navigate("achievements") },
      { label: t("Board editor"), on: nav.page === "editor", go: () => navigate("editor") },
      { label: t("Coordinates"), on: nav.page === "coords", go: () => navigate("coords") },
      { label: t("Settings"), on: nav.page === "settings" && nav.params?.section !== "about", go: () => navigate("settings") },
      { label: t("About"), on: nav.page === "settings" && nav.params?.section === "about", go: () => navigate("settings", { section: "about" }) },
    ];
  return null;
}

export const PIECE_SRC = (p: string) => `/pieces/cburnett/${p}.svg`;

export function Flame() {
  return (
    <svg className="flame" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#f08a24" />
    </svg>
  );
}

/** your name: the one set in Settings > Profile, else "You" */
export function myName(): string {
  return settingsStore.get().displayName.trim() || t("You");
}

/** the user's avatar: their own picture (Settings > Profile), or a yellow circle with their initial */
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

function NavPieces(props: { cls: string; active: Section }) {
  // the newly active piece hops once when you switch section (not on the first paint)
  const prev = useRef<Section | null>(null);
  const hop = prev.current !== null && prev.current !== props.active;
  useEffect(() => {
    prev.current = props.active;
  }, [props.active]);
  return (
    <nav className={props.cls} aria-label="Chess 67">
      {SECTIONS.map((s) => {
        const on = s.id === props.active;
        return (
          <button
            key={s.id}
            className={on ? "on" : ""}
            aria-current={on ? "page" : undefined}
            onClick={() => (s.id === "review" ? openReview() : navigate(s.page))}
          >
            <img key={on && hop ? "hop" : "still"} className={on && hop ? "hop" : ""} src={PIECE_SRC(s.piece)} alt="" draggable={false} />
            <span>{s.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export default function App() {
  const nav = useNav();
  // lobby music: every page except Puzzles (and active games / lesson videos, which say so themselves)
  useEffect(() => setMusicPage(nav.page), [nav.page]);
  // chess.com rating (your rating vs Sev when linked): refreshed on every open and when the account or kind changes
  const ccUser = settingsStore.use().chessComUser;
  useEffect(() => void refreshChessComRating(), [ccUser]);
  const mobile = useIsMobile();
  const focus = useFocusMode();
  const topChip = useTopChip();
  const prog = progressStore.use();
  settingsStore.use();
  const [toast, setToast] = useState<{ msg: string; kind?: "achievement"; n: number } | null>(null);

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
      content = <Import />;
      break;
    case "library":
      content = <Library />;
      break;
    case "settings":
      content = <Settings key={nav.params?.key ?? "s"} section={nav.params?.section} />;
      break;
    case "more":
      content = <More />;
      break;
    default:
      content = <Home />;
  }

  const sec = sectionOf(nav.page);
  const tabs = sectionTabs(sec, nav);
  const streak = activityStreak();
  const reviewHeader = mobile && isReviewOpen(nav);

  const tabRow = tabs && (
    <div className="sec-tabs" role="tablist">
      {tabs.map((tb) => (
        <button key={tb.label} role="tab" aria-selected={tb.on} className={`chip${tb.on ? " on" : ""}`} onClick={tb.go}>
          {tb.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className={`app sec-${sec} page-${nav.page}${focus ? " focus" : ""}`}>
      {(!mobile || nav.page === "home") && (
        <header className="topbar">
          <button className="logo" onClick={() => navigate("home")} aria-label={t("Home")}>
            <img className="logo-app" src="/logo/app-icon-128.png" alt="" draggable={false} />
            <span>Chess 67</span>
          </button>
          {!mobile && tabRow}
          <div className="top-r">
            {topChip && !mobile ? (
              <span className="chip tnum">{topChip}</span>
            ) : (
              <>
                <span className="chip tnum">
                  <Flame />
                  {mobile ? streak : t("{count, plural, one {# day} other {# days}}", { count: streak })}
                </span>
                {!mobile && (
                  <span className="chip tnum">
                    {t("{xp} XP", { xp: " " })
                      .split(" ")
                      .map((part, i) => (i ? [<CountUp key="xp" id="top-xp" value={prog.xp} format={(n) => n.toLocaleString(currentLanguage())} />, part] : part))}
                  </span>
                )}
                <button className="me-btn" onClick={() => navigate("more")} aria-label={t("More")}>
                  <MeAvatar size={mobile ? 32 : 36} />
                </button>
              </>
            )}
          </div>
        </header>
      )}
      <main className="main">
        {mobile && tabs && !reviewHeader && <div className="sec-tabs-wrap">{tabRow}</div>}
        {content}
      </main>
      {mobile ? <NavPieces cls="tabbar" active={sec} /> : <NavPieces cls="dock" active={sec} />}
      <InstallHint />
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
