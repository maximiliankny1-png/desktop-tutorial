import type { ReactNode } from "react";
import { EllisFace } from "./Faces.tsx";
import ClsIcon from "./ClsIcon.tsx";
import { ellisMood, ellisSpeech } from "../lib/coach.ts";
import { CLS_INFO, type MoveReview } from "../lib/review.ts";

/**
 * Coach Ellis's speech bubble for the move you're on (Game Review only). Desktop: the right panel above the move
 * list (Reading Room: the notes column left of the board). Phone: under the move bar. Never over the board.
 */
export default function Coach(props: { mv: MoveReview; moveLabel: string; actions?: ReactNode; titleLabel: string; clsLabel: string }) {
  const { mv } = props;
  const { lines, better } = ellisSpeech(mv);
  return (
    <div className="coach" data-cls={mv.cls} aria-live="polite">
      <EllisFace mood={ellisMood(mv.cls)} />
      <div className="coach-body">
        <div className="coach-title">
          <span>{props.titleLabel}</span>
          <span aria-hidden>·</span>
          <span className="row" style={{ gap: 4, color: CLS_INFO[mv.cls].color }}>
            <ClsIcon cls={mv.cls} size={16} title="" />
            {props.clsLabel}
          </span>
          <span aria-hidden>·</span>
          <span className="tnum" dir="ltr">
            {props.moveLabel}
          </span>
        </div>
        {/* Coach Ellis speaks English for now (only the UI around him is translated) */}
        <div className="coach-bubble" dir="ltr" lang="en">
          <div className="coach-text" key={lines.join("|") + (better ?? "")}>
          {lines.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
          {better && <p className="better">{better}</p>}
          </div>
        </div>
        {props.actions && <div className="coach-actions">{props.actions}</div>}
      </div>
    </div>
  );
}
