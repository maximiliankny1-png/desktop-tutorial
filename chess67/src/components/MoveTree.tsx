import { useEffect, useRef, type ReactNode } from "react";
import ClsIcon from "./ClsIcon.tsx";
import type { GameTree, TreeNode } from "../lib/tree.ts";
import { CLS_INFO, type MoveReview } from "../lib/review.ts";
import { t } from "../lib/i18n.ts";

function fmtClock(s?: number) {
  if (s === undefined) return null;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  if (m >= 60) return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export default function MoveTree(props: {
  tree: GameTree;
  current: TreeNode;
  onSelect: (n: TreeNode) => void;
  /** review results for mainline moves, keyed by node id */
  reviewByNode?: Map<string, MoveReview>;
  version: number;
}) {
  const { tree, current, onSelect, reviewByNode } = props;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current?.querySelector(".move.cur") as HTMLElement | null;
    if (el && ref.current) {
      const box = ref.current.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (r.top < box.top + 20 || r.bottom > box.bottom - 20) {
        ref.current.scrollTop += r.top - box.top - box.height / 2;
      }
    }
  }, [current, props.version]);

  const moveEl = (n: TreeNode, showClock = true) => {
    const rv = reviewByNode?.get(n.id);
    const info = rv ? CLS_INFO[rv.cls] : null;
    const showCls = info && rv && rv.cls !== "good";
    const colourSan = info && rv && !["best", "excellent", "good", "book"].includes(rv.cls);
    return (
      <span
        key={n.id}
        className={`move ${n === current ? "cur" : ""}`}
        onClick={() => onSelect(n)}
        title={info ? info.label : undefined}
      >
        {showCls && <ClsIcon cls={rv!.cls} size={16} title="" />}
        <span style={colourSan ? { color: info!.color } : undefined}>{n.san}</span>
        {showClock && n.clock !== undefined && <span className="clk">{fmtClock(n.clock)}</span>}
      </span>
    );
  };

  // inline rendering of a variation (sub-line)
  const renderVariation = (start: TreeNode, depth: number): ReactNode[] => {
    const out: ReactNode[] = [];
    let n: TreeNode | null = start;
    let first = true;
    while (n) {
      const white = n.ply % 2 === 1;
      const no = Math.floor((n.ply - 1) / 2) + 1;
      if (white) out.push(<span key={n.id + "no"} className="vno">{no}.</span>);
      else if (first) out.push(<span key={n.id + "no"} className="vno">{no}...</span>);
      out.push(moveEl(n, false));
      first = false;
      const parentNode: TreeNode = n;
      if (parentNode.children.length > 1) {
        for (const alt of parentNode.children.slice(1)) {
          out.push(
            <span key={alt.id + "v"} className="faint">
              {" ("}
              {renderVariation(alt, depth + 1)}
              {") "}
            </span>,
          );
        }
      }
      n = parentNode.children[0] ?? null;
      if (n && parentNode.children.length > 1) first = true;
    }
    return out;
  };

  // mainline as rows, variations as indented blocks
  const rows: ReactNode[] = [];
  const main = tree.mainline();
  let i = 1;
  const rootBlack = tree.root.ply % 2 === 1;
  if (rootBlack && main.length > 1) {
    // game starts with black to move
    const n = main[1];
    rows.push(
      <div className="mrow" key={n.id + "row"}>
        <span className="mno">{Math.floor((n.ply - 1) / 2) + 1}.</span>
        <span className="move faint">...</span>
        {moveEl(n)}
      </div>,
    );
    pushVariations(main[0], rows);
    i = 2;
  }
  function pushVariations(parent: TreeNode, into: ReactNode[]) {
    for (const alt of parent.children.slice(1)) {
      into.push(
        <div className="variation" key={alt.id + "var"}>
          {renderVariation(alt, 1)}
        </div>,
      );
    }
  }
  for (; i < main.length; i += 2) {
    const w = main[i];
    const b = main[i + 1];
    const no = Math.floor((w.ply - 1) / 2) + 1;
    const wHasVars = main[i - 1].children.length > 1;
    if (wHasVars && b) {
      rows.push(
        <div className="mrow" key={w.id + "row"}>
          <span className="mno">{no}.</span>
          {moveEl(w)}
          <span className="move faint">...</span>
        </div>,
      );
      pushVariations(main[i - 1], rows);
      rows.push(
        <div className="mrow" key={b.id + "row"}>
          <span className="mno">{no}.</span>
          <span className="move faint">...</span>
          {moveEl(b)}
        </div>,
      );
      pushVariations(w, rows);
    } else {
      rows.push(
        <div className="mrow" key={w.id + "row"}>
          <span className="mno">{no}.</span>
          {moveEl(w)}
          {b ? moveEl(b) : <span />}
        </div>,
      );
      if (wHasVars) pushVariations(main[i - 1], rows);
      if (b) pushVariations(w, rows);
    }
  }

  return (
    <div className="moves" ref={ref}>
      {rows.length ? rows : <div className="faint" style={{ padding: 14 }}>{t("Make a move on the board or load a game.")}</div>}
      {tree.headers.Result && tree.headers.Result !== "*" && main.length > 1 && (
        <div style={{ padding: "8px 14px", fontWeight: 700, textAlign: "center", color: "var(--muted)" }}>
          {tree.headers.Result}
          {tree.headers.Termination ? ` · ${tree.headers.Termination}` : ""}
        </div>
      )}
    </div>
  );
}
