// v1.9.1 Part C: shared game set-up controls: time control (presets + Custom: 30 s to 5 h per side, increment
// 0-60 s) and the start position (Standard / Chess960 / Custom position with a FEN, checked before it's used).
import { useState } from "react";
import { Seg } from "./common.tsx";
import { chess960Fen, cleanCastling, fenProblem, random960, type FenProblem } from "../lib/chess.ts";
import { poolOf } from "../lib/pools.ts";
import { t } from "../lib/i18n.ts";

export interface Tc {
  base: number; // seconds per side
  inc: number; // seconds per move
}
export const MIN_BASE = 30;
export const MAX_BASE = 5 * 3600;
export const MAX_INC = 60;
export const validTc = (tc: Tc) => Number.isInteger(tc.base) && Number.isInteger(tc.inc) && tc.base >= MIN_BASE && tc.base <= MAX_BASE && tc.inc >= 0 && tc.inc <= MAX_INC;

/** "5+3", "0:30+0" (under a minute), "90+30" */
export function tcName(tc: Tc): string {
  const b = tc.base % 60 === 0 ? String(tc.base / 60) : tc.base < 60 ? `0:${String(tc.base).padStart(2, "0")}` : `${Math.floor(tc.base / 60)}:${String(tc.base % 60).padStart(2, "0")}`;
  return `${b}+${tc.inc}`;
}

export const POOL_LABEL: Record<string, () => string> = {
  bullet: () => t("Bullet"),
  blitz: () => t("Blitz"),
  rapid: () => t("Rapid"),
  classical: () => t("Classical"),
  chess960: () => t("Chess960"),
};

/** presets plus "Custom". `allow` can narrow what's possible (e.g. Lichess's own limits) and explains why not. */
export function TimePick(props: { value: Tc; onChange: (tc: Tc) => void; presets: readonly { base: number; inc: number }[]; allow?: (tc: Tc) => string | null; customOnly?: boolean }) {
  const isPreset = props.presets.some((p) => p.base === props.value.base && p.inc === props.value.inc);
  const [custom, setCustom] = useState(!isPreset || !!props.customOnly);
  const [unit, setUnit] = useState<"min" | "sec">(props.value.base % 60 === 0 ? "min" : "sec");
  const [baseText, setBaseText] = useState(String(unit === "min" ? props.value.base / 60 : props.value.base));
  const [incText, setIncText] = useState(String(props.value.inc));
  const opts = [...props.presets.map((p) => ({ value: tcName(p), label: tcName(p).replace("+", " | ") })), { value: "custom", label: t("Custom") }];
  const apply = (b: string, i: string, u: "min" | "sec") => {
    const base = Math.round(Number(b) * (u === "min" ? 60 : 1));
    const inc = Math.round(Number(i));
    if (Number.isFinite(base) && Number.isFinite(inc)) props.onChange({ base, inc });
  };
  const bad = !validTc(props.value)
    ? t("Between 30 seconds and 5 hours per side, increment 0 to 60 seconds.")
    : (props.allow?.(props.value) ?? null);
  return (
    <div className="col tc-pick" style={{ gap: 8 }}>
      {!props.customOnly && <Seg
        value={custom ? "custom" : tcName(props.value)}
        options={opts}
        onChange={(v) => {
          if (v === "custom") {
            setCustom(true);
            setBaseText(String(unit === "min" ? props.value.base / 60 : props.value.base));
            setIncText(String(props.value.inc));
            return;
          }
          setCustom(false);
          const p = props.presets.find((x) => tcName(x) === v)!;
          props.onChange({ base: p.base, inc: p.inc });
        }}
      />}
      {custom && (
        <div className="row wrap tc-custom" style={{ gap: 8, alignItems: "flex-end" }}>
          <label className="col field" style={{ gap: 4 }}>
            <span className="label">{unit === "min" ? t("Minutes per side") : t("Seconds per side")}</span>
            <input
              type="number"
              inputMode="decimal"
              min={unit === "min" ? 0.5 : 30}
              max={unit === "min" ? 300 : 18000}
              step={unit === "min" ? 0.5 : 5}
              value={baseText}
              data-testid="tc-base"
              onChange={(e) => {
                setBaseText(e.target.value);
                apply(e.target.value, incText, unit);
              }}
            />
          </label>
          <Seg
            value={unit}
            options={[
              { value: "min" as const, label: t("min") },
              { value: "sec" as const, label: t("sec") },
            ]}
            onChange={(u) => {
              const v = u === "min" ? String(Math.round((props.value.base / 60) * 2) / 2) : String(props.value.base);
              setUnit(u);
              setBaseText(v);
              apply(v, incText, u);
            }}
          />
          <label className="col field" style={{ gap: 4 }}>
            <span className="label">{t("Increment (seconds)")}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={60}
              value={incText}
              data-testid="tc-inc"
              onChange={(e) => {
                setIncText(e.target.value);
                apply(baseText, e.target.value, unit);
              }}
            />
          </label>
        </div>
      )}
      {custom && (bad ? <span className="error small">{bad}</span> : <span className="muted small">{t("{tc} · {pool}", { tc: tcName(props.value), pool: POOL_LABEL[poolOf(props.value.base, props.value.inc)]() })}</span>)}
    </div>
  );
}

export type Variant = "standard" | "chess960" | "fromPosition";
export interface StartPos {
  variant: Variant;
  fen: string | null; // null = standard start
  n960?: number | null; // the chosen 960 number, null = random each time
}

export function problemText(p: FenProblem): string {
  switch (p) {
    case "kings":
      return t("Each side needs exactly one king.");
    case "pawns":
      return t("Pawns can't stand on the first or last rank.");
    case "check":
      return t("The side not to move is in check.");
    case "turn":
      return t("Say whose move it is: w or b.");
    case "pieces":
      return t("Too many pieces for one side.");
    default:
      return t("That isn't a valid FEN.");
  }
}

/** Standard / Chess960 / Custom position. `fromPosition` can be switched off (e.g. where it isn't allowed). */
export function VariantPick(props: { value: StartPos; onChange: (v: StartPos) => void; allowPosition?: boolean; onEditor?: () => void }) {
  const v = props.value;
  const [numText, setNumText] = useState(v.n960 != null ? String(v.n960) : "");
  const [fenText, setFenText] = useState(v.variant === "fromPosition" ? (v.fen ?? "") : "");
  const fenBad = v.variant === "fromPosition" ? (fenText.trim() ? fenProblem(fenText.trim()) : "format") : null;
  const opts = [
    { value: "standard" as Variant, label: t("Standard") },
    { value: "chess960" as Variant, label: t("Chess960") },
    ...(props.allowPosition === false ? [] : [{ value: "fromPosition" as Variant, label: t("Custom position") }]),
  ];
  const set960 = (txt: string) => {
    setNumText(txt);
    const n = txt.trim() === "" ? null : Math.round(Number(txt));
    if (n === null) props.onChange({ variant: "chess960", fen: null, n960: null });
    else if (Number.isFinite(n) && n >= 0 && n <= 959) props.onChange({ variant: "chess960", fen: chess960Fen(n), n960: n });
  };
  return (
    <div className="col variant-pick" style={{ gap: 8 }}>
      <Seg
        value={v.variant}
        options={opts}
        onChange={(x) => {
          if (x === "standard") props.onChange({ variant: "standard", fen: null });
          else if (x === "chess960") set960(numText);
          else props.onChange({ variant: "fromPosition", fen: fenText.trim() && !fenProblem(fenText.trim()) ? cleanCastling(fenText.trim()) : null });
        }}
      />
      {v.variant === "chess960" && (
        <div className="row wrap" style={{ gap: 8, alignItems: "flex-end" }}>
          <label className="col field" style={{ gap: 4 }}>
            <span className="label">{t("Start position number (0-959)")}</span>
            <input type="number" inputMode="numeric" min={0} max={959} placeholder={t("Random")} value={numText} data-testid="n960" onChange={(e) => set960(e.target.value)} />
          </label>
          <button className="btn" onClick={() => set960(String(random960()))}>
            {t("Pick one")}
          </button>
          {v.fen && <span className="muted small tnum">{v.fen.split("/")[7].split(" ")[0]}</span>}
        </div>
      )}
      {v.variant === "fromPosition" && (
        <div className="col" style={{ gap: 6 }}>
          <label className="col field" style={{ gap: 4 }}>
            <span className="label">{t("Paste a FEN")}</span>
            <input
              type="text"
              value={fenText}
              data-testid="fen-input"
              placeholder={/* i18n-ignore */ "8/8/8/4k3/8/8/4P3/4K3 w - - 0 1"}
              onChange={(e) => {
                const x = e.target.value;
                setFenText(x);
                const p = x.trim() ? fenProblem(x.trim()) : "format";
                props.onChange({ variant: "fromPosition", fen: p ? null : cleanCastling(x.trim()) });
              }}
            />
          </label>
          {fenText.trim() !== "" && fenBad && <span className="error small">{problemText(fenBad)}</span>}
          {props.onEditor && (
            <button className="btn" onClick={props.onEditor}>
              {t("Set it up on a board")}
            </button>
          )}
          <span className="muted small">{t("Custom positions are never rated.")}</span>
        </div>
      )}
    </div>
  );
}

/** the FEN to start from right now (a random 960 start is drawn here) */
export function startFenOf(v: StartPos): string | null {
  if (v.variant === "standard") return null;
  if (v.variant === "chess960") return v.fen ?? chess960Fen(random960());
  return v.fen;
}
