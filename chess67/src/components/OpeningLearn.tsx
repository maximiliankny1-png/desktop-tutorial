// v1.7 Openings > Learn panel: the idea of the opening, its main line and a video (YouTube, loaded on tap).
import { useState } from "react";
import { guideFor } from "../lib/openingGuide.ts";
import { t } from "../lib/i18n.ts";

/** noIdea: the trainer already shows the opening's idea above the move prompt (v1.7.4: shown once) */
export default function OpeningLearn({ name, pgn, compact, noIdea }: { name: string; pgn: string; compact?: boolean; noIdea?: boolean }) {
  const g = guideFor(name, pgn);
  const [video, setVideo] = useState(false);
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(g.name + " chess opening explained")}`;
  return (
    <div className="opening-learn col" style={{ gap: 8 }}>
      <span className="label">{t("Learn")}</span>
      {!noIdea && <div style={{ fontWeight: 800 }}>{g.name}</div>}
      {noIdea ? null : g.idea ? <div className="muted" style={{ lineHeight: 1.5 }}>{g.idea}</div> : <div className="muted small">{t("No write-up for this opening yet: here's the line itself and a video search.")}</div>}
      <div className="col" style={{ gap: 2 }}>
        <span className="faint small">{g.generic ? t("This line") : t("Main line")}</span>
        <span className="ol-moves">{g.main}</span>
        {!g.generic && pgn !== g.main && !compact && (
          <>
            <span className="faint small" style={{ marginTop: 4 }}>{t("This line")}</span>
            <span className="ol-moves">{pgn}</span>
          </>
        )}
      </div>
      {g.video ? (
        video ? (
          <div className="ol-video">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${g.video.id}?rel=0&modestbranding=1`}
              title={g.name}
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        ) : (
          <button className="btn" style={{ alignSelf: "flex-start" }} onClick={() => setVideo(true)}>
            {t("Watch the video ({author})", { author: g.video.author })}
          </button>
        )
      ) : (
        <a className="btn" style={{ alignSelf: "flex-start" }} href={search} target="_blank" rel="noreferrer">
          {t("Find a video on YouTube")}
        </a>
      )}
    </div>
  );
}
