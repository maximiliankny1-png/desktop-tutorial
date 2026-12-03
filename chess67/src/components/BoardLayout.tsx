import { useEffect, useRef, useState, type ReactNode } from "react";
import { useIsMobile } from "../lib/mobile.ts";
import { useSettings } from "../lib/store.ts";
import { FocusLayout, crispBoardSize, useFocusLeaveOnUnmount, useFocusMode } from "./FocusLayout.tsx";

/**
 * Page layout: [evalbar] [board with player bars above/below] [side panel].
 * The board is sized to the largest square that fits.
 */
export default function BoardLayout(props: {
  top?: ReactNode;
  bottom?: ReactNode;
  board: ReactNode;
  evalBar?: ReactNode;
  panel: ReactNode;
  panelWidth?: number;
  /** phones: shown right under the board (e.g. Game Review's move navigation) */
  underBoard?: ReactNode;
  /** desktop: a notes column left of the board (Reading Room shows it; other themes hide it with CSS) */
  aside?: ReactNode;
  /** minimal move bar shown under the board in focus mode */
  moveBar?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(560);
  const panelWidth = props.panelWidth ?? 400;
  const hasBars = !!(props.top || props.bottom);
  const hasEval = !!props.evalBar;
  const mobile = useIsMobile();
  const focus = useFocusMode();
  const settings = useSettings(); // the theme can add the notes column (Reading Room): measure again
  useFocusLeaveOnUnmount();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (window.matchMedia("(max-width: 760px)").matches) {
        setSize(crispBoardSize(r.width - (hasEval ? 18 + 6 : 0) - 12));
        return;
      }
      const padding = 40;
      const gap = 20;
      const barH = hasBars ? 2 * (40 + 8) : 0;
      const evalW = hasEval ? 26 + 8 : 0;
      const pw = r.width < 1000 ? Math.min(panelWidth, 330) : panelWidth;
      const asideEl = el.querySelector(".board-aside") as HTMLElement | null;
      const asideW = asideEl && getComputedStyle(asideEl).display !== "none" ? asideEl.offsetWidth + gap : 0;
      const availH = r.height - padding - barH;
      const availW = r.width - padding - gap - pw - evalW - asideW;
      const s = crispBoardSize(Math.max(280, Math.min(availH, availW)));
      setSize(s);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasBars, hasEval, panelWidth, mobile, focus, !!props.aside, settings.uiTheme, settings.themeMatchDevice]);

  if (focus) return <FocusLayout board={props.board} top={props.top} bottom={props.bottom} moveBar={props.moveBar} />;

  if (mobile) {
    return (
      <div className="board-page mobile" ref={ref}>
        {props.top}
        <div className="row" style={{ alignItems: "stretch", gap: 6, height: size }}>
          {props.evalBar}
          <div style={{ width: size, height: size, position: "relative", flex: "none" }}>{props.board}</div>
        </div>
        {props.bottom}
        {props.underBoard}
        <div className="side-panel mobile">{props.panel}</div>
      </div>
    );
  }

  const narrow = (ref.current?.getBoundingClientRect().width ?? 1200) < 1000;
  const pw = narrow ? Math.min(panelWidth, 330) : panelWidth;

  return (
    <div className="board-page" ref={ref}>
      {props.aside && <aside className="board-aside">{props.aside}</aside>}
      <div className="col" style={{ gap: 8, width: size + (hasEval ? 34 : 0), flex: "none" }}>
        {props.top && <div style={{ marginLeft: hasEval ? 34 : 0 }}>{props.top}</div>}
        <div className="row" style={{ alignItems: "stretch", gap: 8, height: size }}>
          {props.evalBar}
          <div style={{ width: size, height: size, position: "relative", flex: "none" }}>{props.board}</div>
        </div>
        {props.bottom && <div style={{ marginLeft: hasEval ? 34 : 0 }}>{props.bottom}</div>}
      </div>
      <div className="side-panel" style={{ width: pw, height: size + (hasBars ? 96 : 0) }}>
        {props.panel}
      </div>
    </div>
  );
}
