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
import { loadOpenings } from "./lib/openings.ts";
import { subscribeToast } from "./lib/toast.ts";

const NAV: { page: Page; label: string; icon: () => JSX.Element }[] = [
  { page: "home", label: "Home", icon: Icon.home },
  { page: "courses", label: "Courses", icon: Icon.book },
  { page: "puzzles", label: "Puzzles", icon: Icon.puzzle },
  { page: "play", label: "Play", icon: Icon.play },
  { page: "learn", label: "Openings", icon: Icon.target },
  { page: "analysis", label: "Analysis", icon: Icon.analysis },
  { page: "import", label: "Import games", icon: Icon.import },
  { page: "library", label: "My games", icon: Icon.library },
  { page: "settings", label: "Settings", icon: Icon.settings },
];

export default function App() {
  const nav = useNav();
  const mobile = useIsMobile();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    void loadOpenings();
    return subscribeToast((msg) => {
      setToast(msg);
      const t = setTimeout(() => setToast(null), 2200);
      return () => clearTimeout(t);
    });
  }, []);

  let content: JSX.Element;
  switch (nav.page) {
    case "play":
      content = <Play key={nav.params?.key ?? "p"} params={nav.params} />;
      break;
    case "puzzles":
      content = <Puzzles />;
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

  return (
    <div className="app">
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
            className={`nav-item ${nav.page === n.page || (nav.page === "editor" && n.page === "analysis") ? "active" : ""}`}
            onClick={() => navigate(n.page)}
          >
            <n.icon />
            {n.label}
          </button>
        ))}
        <div className="spacer" />
        <div className="version">v1.0 · Stockfish 18 · Maia</div>
      </nav>
      <main className="main">
        {mobile && nav.page !== "home" && nav.page !== "courses" && nav.page !== "play" && nav.page !== "puzzles" && nav.page !== "analysis" && (
          <div className="mobile-back">
            <button className="btn ghost" onClick={() => navigate("home")}>
              <Icon.prev /> Home
            </button>
          </div>
        )}
        {content}
      </main>
      {mobile && (
        <nav className="bottom-nav">
          {(["home", "courses", "play", "puzzles", "analysis"] as Page[]).map((p) => {
            const n = NAV.find((x) => x.page === p)!;
            return (
              <button key={p} className={nav.page === p ? "on" : ""} onClick={() => navigate(p)}>
                <n.icon />
                <span>{p === "analysis" ? "Analyse" : n.label}</span>
              </button>
            );
          })}
        </nav>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
