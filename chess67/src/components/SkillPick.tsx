// v1.8.4 the skill question: six big buttons, names only (never Elo numbers). Used by the quick setup, the Home card
// and Settings > Gameplay.
import { SKILLS } from "../lib/skill.ts";
import { t } from "../lib/i18n.ts";

export function SkillButtons(props: { value?: number; onPick: (elo: number) => void }) {
  return (
    <div className="skill-grid" role="radiogroup" aria-label={t("How well do you play chess?")}>
      {SKILLS.map((s) => (
        <button
          key={s.elo}
          type="button"
          role="radio"
          aria-checked={props.value === s.elo}
          className={`btn big skill-btn${props.value === s.elo ? " on" : ""}`}
          data-skill={s.elo}
          onClick={() => props.onPick(s.elo)}
        >
          {t(s.name)}
        </button>
      ))}
    </div>
  );
}
