import { useEffect, useRef, useState, type ReactNode } from "react";
import { PHONE_QUERY, useIsMobile } from "../lib/mobile.ts";
import { useSettings } from "../lib/store.ts";
import { FocusLayout, crispBoardSize, useFocusLeaveOnUnmount, useFocusMode } from "./FocusLayout.tsx";

/**
 * Page layout: [evalbar] [board with player bars above/below] [side panel].
 * The board is sized to the largest square that fits.
 */
/** the side panel gives way to the board: about a third of the page, never under 360 px (330 on small windows) */
const panelFor = (page: number, wanted: number) => (page < 1000 ? Math.min(wanted, 330) : Math.max(360, Math.min(wanted, Math.round(page * 0.33))));

export default function BoardLayout(props: {
  top?: ReactNode;
  bottom?: ReactNode;
  board: ReactNode;
  evalBar?: ReactNode;
  /** v1.8 phones: a thin eval bar right under the board (the board keeps its full width) */
  thinEval?: ReactNode;
  panel: ReactNode;
  panelWidth?: number;
  /** phones: shown right under the board (e.g. Game Review's move navigation) */
  underBoard?: ReactNode;
  /** desktop: a notes column left of the board (Reading Room shows it; other themes hide it with CSS) */
  aside?: ReactNode;
  /** extra class on the side panel (Game Review: "rv3") */
  panelClass?: string;
  /** game actions kept beside the board in focus mode (Resign, Offer draw, Take back) */
  focusSide?: ReactNode;
  /** minimal move bar shown under the board in focus mode */
  moveBar?: ReactNode;
  /** v1.8.2 desktop: a row right under the board, as wide as the board and centred on it (Puzzles' buttons) */
  desktopUnder?: ReactNode;
  /** a dialog shown over the page (in every layout) */
  overlay?: ReactNode;
  /** v1.9.0: full-width content below the board page, scrolled with the page (Game Review on one page) */
  after?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(560);
  const [bleed, setBleed] = useState(0);
  const panelWidth = props.panelWidth ?? 400;
  const hasBars = !!(props.top || props.bottom);
  const hasEval = !!props.evalBar;
  const hasUnder = !!props.desktopUnder;
  const mobile = useIsMobile();
  const focus = useFocusMode();
  const settings = useSettings(); // measure again when the appearance changes
  useFocusLeaveOnUnmount();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      if (window.matchMedia(PHONE_QUERY).matches) {
        // v1.7: on phones the board runs edge to edge (no page padding, no frame)
        // pull the row to its scroll container's left edge and make it exactly as wide as that container (robust to padding/inset changes)
        const box = (el.closest(".main") as HTMLElement | null) ?? document.documentElement;
        const bl = box === document.documentElement ? 0 : box.getBoundingClientRect().left + box.clientLeft;
        // v1.7.4: Analysis / Game Review too (the eval bar is dropped on phones; the engine box and eval graph show the score)
        setBleed(r.left + (parseFloat(cs.paddingLeft) || 0) - bl);
        setSize(crispBoardSize(box.clientWidth));
        return;
      }
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const gap = parseFloat(cs.columnGap) || 20;
      const barH = hasBars ? 2 * (40 + 8) : 0;
      const evalW = hasEval ? 26 + 8 : 0;
      const pw = panelFor(r.width, panelWidth);
      const asideEl = el.querySelector(".board-aside") as HTMLElement | null;
      const asideW = asideEl && getComputedStyle(asideEl).display !== "none" ? asideEl.offsetWidth + gap : 0;
      const availH = r.height - padY - barH - (hasUnder ? 64 : 0);
      const availW = r.width - padX - gap - pw - evalW - asideW;
      const s = crispBoardSize(Math.max(280, Math.min(availH, availW)));
      setSize(s);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    const late = setTimeout(measure, 300); // styles can change after the first layout (fonts, safe-area CSS)
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      clearTimeout(late);
    };
  }, [hasBars, hasEval, hasUnder, panelWidth, mobile, focus, !!props.aside, settings.appearance]);

  if (focus)
    return (
      <>
        <FocusLayout board={props.board} top={props.top} bottom={props.bottom} moveBar={props.moveBar} side={props.focusSide} />
        {props.overlay}
      </>
    );

  if (mobile) {
    return (
      <div className="board-page mobile" ref={ref}>
        {props.top}
        <div className={`row board-row${bleed ? " bleed" : ""}`} style={{ alignItems: "stretch", gap: 6, height: size, marginLeft: bleed ? -bleed : undefined, marginRight: bleed ? "auto" : undefined }}>
          <div style={{ width: size, height: size, position: "relative", flex: "none" }}>{props.board}</div>
        </div>
        {props.thinEval && (
          <div className="thin-eval-row" style={{ width: size, marginLeft: bleed ? -bleed : undefined }}>
            {props.thinEval}
          </div>
        )}
        {props.bottom}
        {props.underBoard}
        <div className={`side-panel mobile ${props.panelClass ?? ""}`}>{props.panel}</div>
        {props.after && <div className="board-after">{props.after}</div>}
        {props.overlay}
      </div>
    );
  }

  const pw = panelFor(ref.current?.getBoundingClientRect().width ?? 1200, panelWidth);

  const page = (
    <div className="board-page" ref={ref}>
      {props.aside && <aside className="board-aside">{props.aside}</aside>}
      <div className="col" style={{ gap: 8, width: size + (hasEval ? 34 : 0), flex: "none" }}>
        {props.top && <div style={{ marginLeft: hasEval ? 34 : 0 }}>{props.top}</div>}
        <div className="row" style={{ alignItems: "stretch", gap: 8, height: size }}>
          {props.evalBar}
          <div style={{ width: size, height: size, position: "relative", flex: "none" }}>{props.board}</div>
        </div>
        {props.bottom && <div style={{ marginLeft: hasEval ? 34 : 0 }}>{props.bottom}</div>}
        {hasUnder && (
          <div className="board-under" style={{ width: size, marginLeft: hasEval ? 34 : 0 }}>
            {props.desktopUnder}
          </div>
        )}
      </div>
      <div className={`side-panel ${props.panelClass ?? ""}`} style={{ width: pw, height: size + (hasBars ? 96 : 0) + (hasUnder ? 64 : 0) }}>
        {props.panel}
      </div>
      {props.overlay}
    </div>
  );
  if (!props.after) return page;
  return (
    <>
      {page}
      <div className="board-after">{props.after}</div>
    </>
  );
}
