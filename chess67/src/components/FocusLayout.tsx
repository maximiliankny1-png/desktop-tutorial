import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { enterFocus, exitFocus, useFocusMode } from "../lib/focus.ts";
import { Icon } from "./icons.tsx";
import { t } from "../lib/i18n.ts";

/** Largest board edge (CSS px) for the space, rounded so every square is a whole number of device pixels. */
export function crispBoardSize(px: number): number {
  const dpr = window.devicePixelRatio || 1;
  // + a hair, so chessground's own floor(width * dpr / 8) lands on the same size despite float error (no gap at the edge)
  return Math.max(8, (Math.floor((px * dpr + 0.01) / 8) * 8) / dpr + 0.02); // > 1/64 px: layout rounding
}

/** The button that opens focus mode; goes in each board page's controls. */
export function FocusButton({ className = "btn icon" }: { className?: string }) {
  return (
    <button className={`${className} focus-btn`} title={t("Focus mode: board only (Esc leaves)")} aria-label={t("Focus mode")} onClick={() => void enterFocus()}>
      <Icon.focus />
    </button>
  );
}

/**
 * Board-only layout over the whole screen: [top player/clock] [board] [bottom player/clock] [move bar].
 * The board is the largest square that fits.
 */
/** Focus mode: players, board, a minimal move bar and (v1.7) the game actions on the side (`side`: Resign, Offer draw, Take back). */
export function FocusLayout(props: { board: ReactNode; top?: ReactNode; bottom?: ReactNode; moveBar?: ReactNode; side?: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(320);
  const [wide, setWide] = useState(true);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const cs = getComputedStyle(el);
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const gap = 8;
      let used = [topRef, botRef, barRef].reduce((n, r) => n + (r.current ? r.current.offsetHeight + gap : 0), 0);
      // the actions sit beside the board when there's room across, otherwise in a row under it
      const across = w - h > 120;
      setWide(across);
      let ww = w;
      if (sideRef.current) {
        if (across) ww -= sideRef.current.offsetWidth + 16;
        else used += sideRef.current.offsetHeight + gap;
      }
      setSize(crispBoardSize(Math.min(ww, h - used)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const r of [topRef, botRef, barRef, sideRef]) if (r.current) ro.observe(r.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="focus-layer" ref={wrap} role="dialog" aria-label={t("Focus mode")}>
      <button className="focus-exit" onClick={() => void exitFocus()} title={t("Leave focus mode (Esc)")} aria-label={t("Leave focus mode")}>
        <Icon.unfocus />
      </button>
      <div className={`focus-row${wide ? " wide" : ""}`}>
      <div className="focus-stack" style={{ width: size }}>
        {props.top && <div ref={topRef}>{props.top}</div>}
        <div className="focus-board" style={{ width: size, height: size }}>
          {props.board}
        </div>
        {props.bottom && <div ref={botRef}>{props.bottom}</div>}
        {props.moveBar && (
          <div ref={barRef} className="focus-movebar">
            {props.moveBar}
          </div>
        )}
        {props.side && !wide && (
          <div ref={sideRef} className="focus-side">
            {props.side}
          </div>
        )}
      </div>
      {props.side && wide && (
        <div ref={sideRef} className="focus-side">
          {props.side}
        </div>
      )}
      </div>
    </div>
  );
}

/** For pages without BoardLayout (openings trainer, lesson practice): focus layout while focus mode is on. */
export function useFocusLeaveOnUnmount() {
  useEffect(() => () => void exitFocus(), []);
}

export { useFocusMode };

/** Minimal move bar: back / current move / forward (and first/last when given). */
export function MoveBar(props: { label?: ReactNode; onFirst?: () => void; onPrev?: () => void; onNext?: () => void; onLast?: () => void; extra?: ReactNode }) {
  return (
    <div className="movebar">
      {props.onFirst && (
        <button className="btn icon" onClick={props.onFirst} aria-label={t("First move")}>
          <Icon.first />
        </button>
      )}
      {props.onPrev && (
        <button className="btn icon" onClick={props.onPrev} aria-label={t("Previous move")}>
          <Icon.prev />
        </button>
      )}
      <div className="movebar-label">{props.label}</div>
      {props.onNext && (
        <button className="btn icon" onClick={props.onNext} aria-label={t("Next move")}>
          <Icon.next />
        </button>
      )}
      {props.onLast && (
        <button className="btn icon" onClick={props.onLast} aria-label={t("Last move")}>
          <Icon.last />
        </button>
      )}
      {props.extra}
    </div>
  );
}
