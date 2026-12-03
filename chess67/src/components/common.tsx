import type { ReactNode } from "react";
import { useSettings } from "../lib/store.ts";
import { t } from "../lib/i18n.ts";

const START_COUNT: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };

/** Pieces captured *by* each colour, plus material balance (white - black). */
function countPieces(fen: string): Record<string, number> {
  const count: Record<string, number> = {};
  for (const ch of fen.split(" ")[0]) if (/[pnbrqkPNBRQK]/.test(ch)) count[ch] = (count[ch] ?? 0) + 1;
  return count;
}

/** @param startFen position the game started from (captures are counted relative to it) */
export function material(fen: string, startFen?: string) {
  const count = countPieces(fen);
  const start = startFen ? countPieces(startFen) : null;
  const startOf = (k: string) => (start ? (start[k] ?? 0) : START_COUNT[k.toLowerCase()]);
  const capturedByWhite: string[] = []; // black pieces missing
  const capturedByBlack: string[] = [];
  let diff = 0;
  for (const tt of ["q", "r", "b", "n", "p"]) {
    const blackMissing = Math.max(0, startOf(tt) - (count[tt] ?? 0));
    const whiteMissing = Math.max(0, startOf(tt.toUpperCase()) - (count[tt.toUpperCase()] ?? 0));
    for (let i = 0; i < blackMissing; i++) capturedByWhite.push(tt);
    for (let i = 0; i < whiteMissing; i++) capturedByBlack.push(tt);
    diff += ((count[tt.toUpperCase()] ?? 0) - (count[tt] ?? 0)) * VAL[tt];
  }
  return { capturedByWhite, capturedByBlack, diff };
}

export function PlayerBar(props: {
  name: string;
  rating?: string | number;
  color: "w" | "b";
  fen: string;
  startFen?: string;
  clock?: ReactNode;
  avatar?: ReactNode;
  extra?: ReactNode;
}) {
  const s = useSettings();
  const m = material(props.fen, props.startFen);
  const caps = props.color === "w" ? m.capturedByWhite : m.capturedByBlack;
  const adv = props.color === "w" ? m.diff : -m.diff;
  const capColor = props.color === "w" ? "b" : "w";
  return (
    <div className="player-bar">
      <div className="avatar">{props.avatar ?? props.name.slice(0, 1).toUpperCase()}</div>
      <div className="col" style={{ gap: 0, minWidth: 0 }}>
        <div className="row" style={{ gap: 0 }}>
          <span className="name">{props.name}</span>
          {props.rating !== undefined && props.rating !== "" && <span className="rating">({props.rating})</span>}
          {props.extra}
        </div>
        <div className="captured">
          {caps.map((p, i) => (
            <img
              key={i}
              src={`/pieces/${s.pieceSet}/${capColor}${p.toUpperCase()}.svg`}
              alt=""
              style={i > 0 && caps[i - 1] !== p ? { marginLeft: 9 } : undefined}
            />
          ))}
          {adv > 0 && <span className="adv">+{adv}</span>}
        </div>
      </div>
      {props.clock}
    </div>
  );
}

export function Switch(props: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="switch">
      <span className="col" style={{ gap: 1 }}>
        <span style={{ fontWeight: 600 }}>{props.label}</span>
        {props.hint && <span className="faint small">{props.hint}</span>}
      </span>
      <input type="checkbox" checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
      <span className="knob" />
    </label>
  );
}

export function Seg<T extends string | number>(props: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="seg">
      {props.options.map((o) => (
        <button key={String(o.value)} className={o.value === props.value ? "on" : ""} onClick={() => props.onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Modal(props: { children: ReactNode; onClose?: () => void; width?: number }) {
  return (
    <div className="modal-back" onClick={props.onClose}>
      <div className="modal" style={{ width: props.width }} onClick={(e) => e.stopPropagation()}>
        {props.children}
      </div>
    </div>
  );
}

export function formatClock(ms: number): string {
  const tt = Math.max(0, ms);
  const totalSec = tt / 1000;
  if (totalSec < 10) {
    const s = Math.floor(totalSec);
    const tenths = Math.floor((totalSec - s) * 10);
    return `0:0${s}.${tenths}`;
  }
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = Math.floor(totalSec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function resultPill(result: string, userColor?: "w" | "b") {
  if (result === "1/2-1/2") return <span className="pill draw">½–½</span>;
  if (result !== "1-0" && result !== "0-1") return <span className="pill">*</span>;
  if (!userColor) return <span className="pill">{result}</span>;
  const won = (result === "1-0") === (userColor === "w");
  return <span className={`pill ${won ? "win" : "loss"}`}>{won ? t("Won") : t("Lost")}</span>;
}
