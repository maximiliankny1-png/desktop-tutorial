import { useRef } from "react";
import { winPercent } from "../engines/stockfish.ts";
import { CLS_INFO, type GameReview } from "../lib/review.ts";

/** Win-probability area chart (White POV) over the mainline. */
export default function EvalGraph(props: { review: GameReview; currentIdx: number; onSelect: (idx: number) => void }) {
  const { review, currentIdx, onSelect } = props;
  const ref = useRef<SVGSVGElement>(null);
  const n = review.evals.length;
  const W = 600;
  const H = 100;
  if (n < 2) return null;
  const x = (i: number) => (i / (n - 1)) * W;
  const y = (cp: number) => H - (winPercent(cp) / 100) * H;
  let d = `M0,${H} `;
  review.evals.forEach((e, i) => (d += `L${x(i).toFixed(1)},${y(e.cp).toFixed(1)} `));
  d += `L${W},${H} Z`;

  const marks = review.moves
    .map((m, k) => ({ m, i: k + 1 }))
    .filter(({ m }) => m.cls === "blunder" || m.cls === "mistake" || m.cls === "miss" || m.cls === "brilliant" || m.cls === "great");

  const onClick = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1));
    onSelect(Math.max(0, Math.min(n - 1, i)));
  };

  return (
    <svg ref={ref} className="graph" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onClick={onClick}>
      <path d={d} fill="#f1f1f1" />
      <line x1={0} x2={W} y1={H / 2} y2={H / 2} stroke="#888" strokeWidth={0.6} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
      <line
        x1={x(currentIdx)}
        x2={x(currentIdx)}
        y1={0}
        y2={H}
        style={{ stroke: "var(--accent)" }}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
      {marks.map(({ m, i }) => (
        <circle
          key={i}
          cx={x(i)}
          cy={y(review.evals[i].cp)}
          r={3.2}
          fill={CLS_INFO[m.cls].color}
          stroke="#222"
          strokeWidth={0.8}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
