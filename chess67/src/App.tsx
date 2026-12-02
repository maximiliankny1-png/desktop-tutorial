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
import { subscribeXp } from "./lib/progress.ts";
import { APP_VERSION } from "./lib/platform.ts";
import InstallHint from "./components/InstallHint.tsx";

export interface NavEntry {
  page: Page;
  label: string;
  icon: () => JSX.Element;
  /** section accent colour (CSS var) */
  sec: string;
}

export const NAV: NavEntry[] = [
  { page: "home", label: "Home", icon: Icon.home, sec: "var(--c-home)" },
  { page: "courses", label: "Courses", icon: Icon.book, sec: "var(--c-courses)" },
  { page: "puzzles", label: "Puzzles", icon: Icon.puzzle, sec: "var(--c-puzzles)" },
  { page: "play", label: "Play", icon: Icon.play, sec: "var(--c-play)" },
  { page: "learn", label: "Openings", icon: Icon.target, sec: "var(--c-openings)" },
  { page: "coords", label: "Board vision", icon: Icon.grid, sec: "var(--c-import)" },
  { page: "analysis", label: "Analysis", icon: Icon.analysis, sec: "var(--c-analysis)" },
  { page: "import", label: "Import games", icon: Icon.import, sec: "var(--c-import)" },
  { page: "library", label: "My games", icon: Icon.library, sec: "var(--c-library)" },
  { page: "achievements", label: "Achievements", icon: Icon.trophy, sec: "var(--c-courses)" },
  { page: "settings", label: "Settings", icon: Icon.settings, sec: "var(--c-settings)" },
];

const TABS: Page[] = ["home", "courses", "puzzles", "play", "analysis"];
const MORE: Page[] = ["learn", "coords", "import", "library", "achievements", "settings"];

export default function App() {
  const nav = useNav();
  const mobile = useIsMobile();
  const [toast, setToast] = useState<string | null>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    void loadOpenings();
    let t: number | undefined;
    const show = (msg: string) => {
      setToast(msg);
      clearTimeout(t);
      t = window.setTimeout(() => setToast(null), 2400);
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
          <img src="/favicon.svg" alt="" />
          <span>
            Chess <b>67</b>
          </span>
        </div>
        {NAV.map((n) => (
          <button
            key={n.page}
            className={`nav-item ${current === n ? "active" : ""}`}
            style={{ "--sec": n.sec } as React.CSSProperties}
            onClick={() => navigate(n.page)}
          >
            <n.icon />
            {n.label}
          </button>
        ))}
        <div className="spacer" />
        <div className="version">v{APP_VERSION} · Stockfish 18 · Maia</div>
      </nav>
      <main className="main">{content}</main>
      {mobile && more && (
        <>
          <div className="sheet-back" onClick={() => setMore(false)} />
          <div className="sheet" role="dialog" aria-label="More">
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
                <span>{p === "analysis" ? "Analyse" : n.label}</span>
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
            <span>More</span>
          </button>
        </nav>
      )}
      <InstallHint />
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
