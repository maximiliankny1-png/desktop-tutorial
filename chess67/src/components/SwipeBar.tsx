import { useRef } from "react";
import { t } from "../lib/i18n.ts";

/**
 * A strip with one tick per move: drag (or swipe) across it to scrub through the game, tap to jump.
 * Ticks take their move's classification colour when the game has been reviewed.
 */
export default function SwipeBar(props: {
  /** number of moves (positions after the start) */
  count: number;
  /** current position: 0 = start, count = after the last move, -1 = off the main line */
  index: number;
  onIndex: (i: number) => void;
  colors?: (string | undefined)[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const { count, index } = props;

  const idxAt = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    const tt = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    return Math.round(tt * count);
  };
  const set = (i: number) => {
    if (i !== props.index) props.onIndex(i);
  };

  if (count < 1) return null;
  const pct = (i: number) => `${(i / count) * 100}%`;
  return (
    <div
      ref={ref}
      className="swipebar"
      role="slider"
      aria-label={t("Scrub through the moves")}
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={Math.max(0, index)}
      tabIndex={0}
      onPointerDown={(e) => {
        dragging.current = true;
        ref.current?.setPointerCapture(e.pointerId);
        set(idxAt(e.clientX));
      }}
      onPointerMove={(e) => {
        if (dragging.current) set(idxAt(e.clientX));
      }}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") set(Math.max(0, index - 1));
        else if (e.key === "ArrowRight") set(Math.min(count, index + 1));
        else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="swipebar-track">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="swipebar-tick" style={{ left: pct(i + 1), background: props.colors?.[i] }} />
        ))}
        {index >= 0 && <span className="swipebar-fill" style={{ width: pct(index) }} />}
        {index >= 0 && <span className="swipebar-thumb" style={{ left: pct(index) }} />}
      </div>
    </div>
  );
}
