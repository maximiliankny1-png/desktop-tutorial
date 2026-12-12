import type { ReactNode } from "react";
import { EllisFace } from "./Faces.tsx";
import ClsIcon from "./ClsIcon.tsx";
import { ellisMood, ellisSpeech } from "../lib/coach.ts";
import type { MoveReview } from "../lib/review.ts";

/**
 * Coach Ellis's speech bubble for the move you're on (Game Review only). Desktop: the right panel above the move
 * list (Reading Room: the notes column left of the board). Phone: under the move bar. Never over the board.
 */
export default function Coach(props: { mv: MoveReview; moveLabel: string; actions?: ReactNode; titleLabel: string; clsLabel: string; brief?: boolean; locked?: ReactNode }) {
  const { mv } = props;
  const full = ellisSpeech(mv);
  // v1.9.0: free reviews (PLUS_LIVE on) keep the classification and a one-line note; Plus gets the full explanation
  const lines = props.brief ? full.lines.slice(0, 1) : full.lines;
  const better = props.brief ? null : full.better;
  return (
    <div className="coach" data-cls={mv.cls} aria-live="polite">
      <EllisFace mood={ellisMood(mv.cls)} />
      <div className="coach-body">
        <div className="coach-title">
          <span className="sr-only">{props.titleLabel}</span>
          <span className="row" style={{ gap: 6 }}>
            <ClsIcon cls={mv.cls} size={22} title="" />
            {props.clsLabel}
          </span>
          <span aria-hidden className="coach-move">·</span>
          <span className="tnum coach-move" dir="ltr">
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
          {props.brief && props.locked}
        </div>
        {props.actions && <div className="coach-actions">{props.actions}</div>}
      </div>
    </div>
  );
}
