import { useEffect, useState } from "react";
import { useIsMobile } from "./lib/mobile.ts";
import { Icon } from "./components/icons.tsx";
import { navigate, useNav, type Page } from "./lib/nav.ts";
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
import { loadOpenings } from "./lib/openings.ts";
import { subscribeToast } from "./lib/toast.ts";
import { ArtMedal } from "./components/art/index.tsx";
import { subscribeXp } from "./lib/progress.ts";
import { APP_VERSION } from "./lib/platform.ts";
import InstallHint from "./components/InstallHint.tsx";
import { playStore } from "./lib/store.ts";
import { dailyStreak } from "./lib/progress.ts";
import { t } from "./lib/i18n.ts";

export interface NavEntry {
  page: Page;
  label: string;
  icon: () => JSX.Element;
  /** section accent colour (CSS var) */
  sec: string;
}

export const NAV: NavEntry[] = [
  { page: "home", label: t("Home"), icon: Icon.home, sec: "var(--c-home)" },
  { page: "courses", label: t("Courses"), icon: Icon.book, sec: "var(--c-courses)" },
  { page: "puzzles", label: t("Puzzles"), icon: Icon.puzzle, sec: "var(--c-puzzles)" },
  { page: "play", label: t("Play Sev"), icon: Icon.play, sec: "var(--c-play)" },
  { page: "learn", label: t("Openings"), icon: Icon.target, sec: "var(--c-openings)" },
  { page: "coords", label: t("Board vision"), icon: Icon.grid, sec: "var(--c-import)" },
  { page: "analysis", label: t("Game review"), icon: Icon.analysis, sec: "var(--c-analysis)" },
  { page: "import", label: t("Import games"), icon: Icon.import, sec: "var(--c-import)" },
  { page: "library", label: t("My games"), icon: Icon.library, sec: "var(--c-library)" },
  { page: "achievements", label: t("Achievements"), icon: Icon.trophy, sec: "var(--c-courses)" },
  { page: "settings", label: t("Settings"), icon: Icon.settings, sec: "var(--c-settings)" },
];

const TABS: Page[] = ["home", "play", "courses", "puzzles", "analysis"];
const MORE: Page[] = ["learn", "coords", "import", "library", "achievements", "settings"];
/** desktop sidebar: these first, the rest behind "More" */
const SIDE: Page[] = ["home", "play", "courses", "puzzles", "learn", "analysis"];
const SIDE_MORE: Page[] = ["coords", "import", "library", "achievements", "settings"];
const TAB_LABEL: Partial<Record<Page, string>> = { home: t("Home"), play: t("Play"), courses: t("Learn"), puzzles: t("Puzzles"), analysis: t("Review") };

/** Chapel's small rose window beside the app name */
function Rose() {
  return (
    <svg className="rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="3" />
      {[0, 45, 90, 135].map((a) => (
        <path key={a} d="M12 2v20" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  );
}

export default function App() {
  const nav = useNav();
  const mobile = useIsMobile();
  const [toast, setToast] = useState<{ msg: string; kind?: "achievement"; n: number } | null>(null);
  const [more, setMore] = useState(false);
  const [sideMore, setSideMore] = useState(false);
  const play = playStore.use();

  useEffect(() => {
    void loadOpenings();
    let tt: number | undefined;
    let n = 0;
    const show = (msg: string, kind?: "achievement") => {
      setToast({ msg, kind, n: ++n });
      clearTimeout(tt);
      tt = window.setTimeout(() => setToast(null), 2400);
    };
    const a = subscribeToast(show);
    const b = subscribeXp(show);
    return () => {
      a();
      b();
    };
  }, []);

  useEffect(() => setMore(false), [nav]);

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
      content = <Settings />;
      break;
    default:
      content = <Home />;
  }

  const current = NAV.find((n) => n.page === nav.page || (nav.page === "editor" && n.page === "analysis"));
  const moreActive = MORE.includes(nav.page);

  return (
    <div className="app" style={{ "--sec": current?.sec ?? "var(--accent)" } as React.CSSProperties}>
      <nav className="sidebar">
        <div className="logo">
          <Rose />
          <img src="/favicon.svg" alt="" />
          <span>
            Chess <b>67</b>
          </span>
        </div>
        {[...SIDE, "more" as const, ...(sideMore || SIDE_MORE.includes(nav.page) ? SIDE_MORE : [])].map((p) => {
          if (p === "more")
            return (
              <button key="more" className="nav-item" aria-expanded={sideMore || SIDE_MORE.includes(nav.page)} onClick={() => setSideMore((m) => !m)}>
                <Icon.more />
                {t("More")}
              </button>
            );
          const n = NAV.find((x) => x.page === p)!;
          return (
            <button
              key={n.page}
              className={`nav-item ${current === n ? "active" : ""} ${SIDE_MORE.includes(p) ? "sub" : ""}`}
              style={{ "--sec": n.sec } as React.CSSProperties}
              onClick={() => navigate(n.page)}
            >
              <n.icon />
              {n.label}
            </button>
          );
        })}
        <div className="spacer" />
        <div className="nav-me">
          <b>{play.rating ?? 1000}</b>
          <span>
            {t("Your rating")}{dailyStreak() ? t(" · {count, plural, one {#-day streak} other {#-day streak}}", { count: dailyStreak() }) : ""}
          </span>
        </div>
        <div className="version">{t("v{APP_VERSION} · Stockfish 19 · Maia", { APP_VERSION })}</div>
      </nav>
      <main className="main">{content}</main>
      {mobile && more && (
        <>
          <div className="sheet-back" onClick={() => setMore(false)} />
          <div className="sheet" role="dialog" aria-label={t("More")}>
            <div className="grab" />
            {MORE.map((p) => {
              const n = NAV.find((x) => x.page === p)!;
              return (
                <button key={p} className="sheet-item" style={{ "--sec": n.sec } as React.CSSProperties} onClick={() => navigate(p)}>
                  <span className="sec-icon">
                    <n.icon />
                  </span>
                  {n.label}
                </button>
              );
            })}
          </div>
        </>
      )}
      {mobile && (
        <nav className="bottom-nav">
          {TABS.map((p) => {
            const n = NAV.find((x) => x.page === p)!;
            const on = !more && (nav.page === p || (p === "analysis" && nav.page === "editor"));
            return (
              <button key={p} className={on ? "on" : ""} style={{ "--sec": n.sec } as React.CSSProperties} onClick={() => navigate(p)}>
                <n.icon />
                <span>{TAB_LABEL[p] ?? n.label}</span>
              </button>
            );
          })}
          <button
            className={more || moreActive ? "on" : ""}
            style={{ "--sec": "var(--accent)" } as React.CSSProperties}
            onClick={() => setMore((m) => !m)}
            aria-expanded={more}
          >
            <Icon.more />
            <span>{t("More")}</span>
          </button>
        </nav>
      )}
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
