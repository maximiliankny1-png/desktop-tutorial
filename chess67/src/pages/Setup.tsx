// v1.8.2 quick setup on the first start of the desktop and Android apps, when nobody is signed in:
// Welcome -> Picture (optional) -> Name -> Email + password -> Done. Rules (when it shows, "Not now", offline) are in
// lib/setup.ts. The picture you upload stays on this device (like Settings > Profile); the account gets a built-in
// avatar, so there is nothing to moderate. Guest progress on this device joins the account on the first sign-in (sync).
import { useEffect, useRef, useState } from "react";
import { AVATARS, PlayerAvatar } from "../components/OnlineBits.tsx";
import { checkUsername, signUp } from "../lib/account.ts";
import { squareJpeg } from "../lib/image.ts";
import { passwordProblem, usernameProblem } from "../lib/usernames.ts";
import { nameIdeas, UNCONFIRMED_KEY } from "../lib/setup.ts";
import { playStore, settingsStore } from "../lib/store.ts";
import { setSkill } from "../lib/skill.ts";
import { SkillButtons } from "../components/SkillPick.tsx";
import { t } from "../lib/i18n.ts";
import { LEGAL } from "./Account.tsx";

type Step = "welcome" | "picture" | "name" | "skill" | "email" | "done";
const STEPS: Step[] = ["welcome", "picture", "name", "skill", "email", "done"];

export default function Setup(props: { offline?: boolean; onClose: (how: "done" | "notnow" | "signin" | "offline") => void }) {
  const [step, setStep] = useState<Step>("welcome");
  const [avatar, setAvatar] = useState(() => AVATARS[Math.floor(Math.random() * AVATARS.length)]);
  const [photo, setPhoto] = useState(settingsStore.get().avatarImage);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(true);
  const [check, setCheck] = useState<{ name: string; r: string; ideas: string[] } | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // the step's first field gets focus; on Android the field scrolls above the keyboard
  useEffect(() => {
    const f = root.current?.querySelector<HTMLInputElement>("input:not([type=checkbox]):not([type=file])");
    f?.focus({ preventScroll: true });
  }, [step]);
  const keepVisible = (e: React.FocusEvent<HTMLInputElement>) => {
    const el = e.target;
    setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 300);
  };

  // live username check (debounced), with 2-3 free suggestions when taken
  const local = name ? usernameProblem(name) : null;
  useEffect(() => {
    if (!name || local) return;
    let alive = true;
    const id = setTimeout(async () => {
      const r = await checkUsername(name);
      let ideas: string[] = [];
      if (r === "taken") {
        for (const idea of nameIdeas(name)) {
          if (ideas.length >= 3) break;
          if (!usernameProblem(idea) && (await checkUsername(idea)) === "ok") ideas.push(idea);
        }
        if (ideas.length > 3) ideas = ideas.slice(0, 3);
      }
      if (alive) setCheck({ name, r, ideas });
    }, 400);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [name, local]);
  const remote = check?.name === name ? check : null;
  const nameOk = !!name && !local && remote?.r === "ok";
  const nameMsg =
    local === "format"
      ? t("3-20 characters: letters, numbers and _")
      : local === "reserved"
        ? t("That name is reserved.")
        : local === "offensive" || remote?.r === "offensive" || remote?.r === "reserved" || remote?.r === "format"
          ? t("That username isn't allowed. Try another one.")
          : remote?.r === "offline"
            ? t("You're offline.")
            : null;
  // v1.8.3: the state shown inside the field: free, taken/invalid, or still checking
  const nameState: "ok" | "no" | "wait" | null = !name
    ? null
    : nameOk
      ? "ok"
      : nameMsg && remote?.r !== "offline"
        ? "no"
        : remote?.r === "taken"
          ? "no"
          : !local && !remote
            ? "wait"
            : null;
  const pwProblem = pw ? passwordProblem(pw, name) : null;
  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const ready = nameOk && emailOk && !!pw && !pwProblem && agree;

  if (props.offline)
    return (
      <div className="setup" ref={root}>
        <div className="setup-card col">
          <img className="setup-logo" src="/logo/app-icon-128.png" alt="" draggable={false} />
          <h1>{t("You're offline.")}</h1>
          <p className="muted">{t("Set up your account later. Chess 67 works offline too.")}</p>
          <button className="btn primary big wide" onClick={() => props.onClose("offline")}>
            {t("Open Chess 67")}
          </button>
        </div>
      </div>
    );

  const idx = STEPS.indexOf(step);
  const dots = (
    <div className="setup-dots" aria-label={t("Step {n} of {of}", { n: idx + 1, of: STEPS.length })}>
      {STEPS.map((s, i) => (
        <span key={s} className={i === idx ? "on" : i < idx ? "past" : ""} />
      ))}
    </div>
  );
  const back = (to: Step) => (
    <button type="button" className="btn ghost setup-back" onClick={() => setStep(to)}>
      {t("Back")}
    </button>
  );

  return (
    <div className="setup" ref={root} data-step={step}>
      <div className="setup-card col">
        {dots}
        {step === "welcome" && (
          <>
            <img className="setup-logo" src="/logo/app-icon-128.png" alt="" draggable={false} />
            <h1>{t("Welcome to Chess 67")}</h1>
            <p className="muted">{t("Create a free account to play friends online and keep your progress on all your devices.")}</p>
            <button className="btn primary big wide" onClick={() => setStep("picture")}>
              {t("Create account")}
            </button>
            <button className="btn big wide" onClick={() => props.onClose("signin")}>
              {t("I already have an account")}
            </button>
            <button className="btn ghost small setup-notnow" onClick={() => props.onClose("notnow")}>
              {t("Not now")}
            </button>
          </>
        )}
        {step === "picture" && (
          <>
            <h1>{t("Pick a picture")}</h1>
            <p className="muted">{t("Optional. Other players see one of the built-in pictures; an uploaded photo stays on this device.")}</p>
            <div className="setup-photo row">
              {photo ? <img className="me-photo" src={photo} alt="" /> : <PlayerAvatar id={avatar} size={72} />}
              <label className="btn">
                {photo ? t("Change picture") : t("Upload a picture")}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    try {
                      setPhoto(await squareJpeg(f, 256));
                    } catch {
                      setErr(t("That picture couldn't be read. Try a JPG or PNG."));
                    }
                  }}
                />
              </label>
            </div>
            <div className="avatar-grid setup-avatars" role="radiogroup" aria-label={t("Picture")}>
              {AVATARS.map((a) => (
                <button type="button" key={a} role="radio" aria-checked={a === avatar && !photo} className={a === avatar && !photo ? "on" : ""} onClick={() => (setAvatar(a), setPhoto(""))}>
                  <PlayerAvatar id={a} size={40} />
                </button>
              ))}
            </div>
            {err && <div className="form-error">{err}</div>}
            <button className="btn primary big wide" onClick={() => setStep("name")}>
              {t("Continue")}
            </button>
            <div className="row setup-nav">
              {back("welcome")}
              <button type="button" className="btn ghost" onClick={() => (setPhoto(""), setStep("name"))}>
                {t("Skip")}
              </button>
            </div>
          </>
        )}
        {step === "name" && (
          <form
            className="col"
            onSubmit={(e) => {
              e.preventDefault();
              if (nameOk) setStep("skill");
            }}
          >
            <h1>{t("Choose your name")}</h1>
            <p className="muted">{t("Your username on Chess 67. Friends find you by it.")}</p>
            <label className="col field">
              <span className="label">{t("Username")}</span>
              <span className="setup-name">
                <input
                  name="username"
                  type="text"
                  className={nameState === "ok" ? "good" : nameState === "no" ? "bad" : undefined}
                  aria-invalid={nameState === "no"}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={20}
                  value={name}
                  onFocus={keepVisible}
                  onChange={(e) => setName(e.target.value.trim())}
                />
                {nameState && (
                  <span className={`setup-state ${nameState}`} data-state={nameState} aria-hidden="true">
                    {nameState === "ok" ? "✓" : nameState === "no" ? "✗" : null}
                  </span>
                )}
              </span>
            </label>
            <span className={`small setup-name-msg ${nameMsg || remote?.r === "taken" ? "bad-ink" : nameOk ? "good-ink" : "faint"}`} role="status">
              {nameMsg ??
                (remote?.r === "taken"
                  ? remote.ideas.length
                    ? t("Taken, try:")
                    : t("That username is taken.")
                  : nameOk
                    ? t("Available")
                    : t("3-20 characters: letters, numbers and _"))}
            </span>
            {remote?.r === "taken" && remote.ideas.length > 0 && (
              <div className="row wrap setup-ideas" style={{ gap: 6 }}>
                {remote.ideas.map((i) => (
                  <button type="button" key={i} className="chip" onClick={() => setName(i)}>
                    {i}
                  </button>
                ))}
              </div>
            )}
            <button className="btn primary big wide" disabled={!nameOk}>
              {t("Continue")}
            </button>
            <div className="row setup-nav">{back("picture")}</div>
          </form>
        )}
        {step === "skill" && (
          <>
            <h1>{t("How well do you play chess?")}</h1>
            <p className="muted">{t("Sev starts at your level. You can change it later in Settings.")}</p>
            <SkillButtons value={playStore.get().skill} onPick={(elo) => (setSkill(elo), setStep("email"))} />
            <div className="row setup-nav">{back("name")}</div>
          </>
        )}
        {step === "email" && (
          <form
            className="col"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!ready || busy) return;
              setBusy(true);
              setErr(null);
              const r = await signUp(name, email, pw, avatar);
              setBusy(false);
              if (typeof r === "object") return setErr(r.error);
              if (photo) settingsStore.set({ avatarImage: photo });
              if (!settingsStore.get().displayName) settingsStore.set({ displayName: name });
              if (r === "confirm") localStorage.setItem(UNCONFIRMED_KEY, email.trim());
              setConfirm(r === "confirm");
              setStep("done");
            }}
          >
            <h1>{t("Email and password")}</h1>
            <label className="col field">
              <span className="label">{t("Email")}</span>
              <input name="email" type="email" autoComplete="email" inputMode="email" value={email} onFocus={keepVisible} onChange={(e) => setEmail(e.target.value)} />
              <span className="faint small">{t("Only for signing in and resetting your password. Other players never see it.")}</span>
            </label>
            <label className="col field">
              <span className="label">{t("Password")}</span>
              <input name="new-password" type="password" autoComplete="new-password" value={pw} onFocus={keepVisible} onChange={(e) => setPw(e.target.value)} />
              <span className={`small ${pwProblem ? "bad-ink" : "faint"}`}>
                {pwProblem === "common" ? t("That password is too common.") : pwProblem === "name" ? t("Don't use your username as the password.") : t("At least 8 characters.")}
              </span>
            </label>
            <label className="check-row">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>
                {t("I agree to the [Terms] and [Privacy policy]")
                  .split(/(\[[^\]]+\])/)
                  .map((part, i) =>
                    part.startsWith("[") ? (
                      <a key={i} href={i === 1 ? LEGAL.terms : LEGAL.privacy} target="_blank" rel="noreferrer">
                        {part.slice(1, -1)}
                      </a>
                    ) : (
                      part
                    ),
                  )}
              </span>
            </label>
            <span className="faint small">{t("You must be at least 14. Under 14, ask a parent first.")}</span>
            {err && (
              <div className="form-error" role="alert">
                {err}
              </div>
            )}
            <button className="btn primary big wide" disabled={!ready || busy}>
              {busy ? <span className="spinner" /> : t("Create account")}
            </button>
            <div className="row setup-nav">{back("skill")}</div>
          </form>
        )}
        {step === "done" && (
          <>
            <span className="setup-check" aria-hidden>
              ✓
            </span>
            <h1>{confirm ? t("Check your email to confirm your account") : t("Your account is ready")}</h1>
            {confirm && <p className="muted">{t("We sent a link to {email}. You can use Chess 67 right away and confirm later.", { email: email.trim() })}</p>}
            <button className="btn primary big wide" onClick={() => props.onClose("done")}>
              {t("Open Chess 67")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
