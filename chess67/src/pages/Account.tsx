// v1.8 Account: sign in / create an account / forgot password, then your profile (avatar, flag, ratings) and
// account settings (email, password, sign out, delete). Accounts are optional: guests keep everything on the device.
import { PlusBadge } from "../components/Plus.tsx";
import { useEffect, useState } from "react";
import { Modal, Seg } from "../components/common.tsx";
import { Marked } from "../components/Mark.tsx";
import { AVATARS, COUNTRY_CODES, Flag, PlayerAvatar, RatingTiles, countryName } from "../components/OnlineBits.tsx";
import {
  changeEmail,
  changePassword,
  checkUsername,
  clearCallback,
  deleteAccount,
  initAccount,
  refreshProfile,
  sendPasswordReset,
  signIn,
  signOut,
  setPendingCountry,
  signUp,
  updateProfile,
  useAccount,
} from "../lib/account.ts";
import { forgetOwner, signedOut, syncNow, useSync } from "../lib/sync.ts";
import { passwordProblem, usernameProblem } from "../lib/usernames.ts";
import { navigate } from "../lib/nav.ts";
import { ONLINE } from "../lib/supa.ts";
import { toast } from "../lib/toast.ts";
import { usePendingInvite } from "../lib/social.ts";
import { WEBSITE } from "../lib/platform.ts";
import { currentLanguage, t } from "../lib/i18n.ts";

export const LEGAL = { privacy: `${WEBSITE}/privacy/`, terms: `${WEBSITE}/terms/`, legal: `${WEBSITE}/legal/` };

export function LegalLinks() {
  return (
    <div className="row wrap legal-links" style={{ gap: 14 }}>
      <a
        href={`${WEBSITE}/plus`}
        onClick={(e) => {
          e.preventDefault();
          navigate("plus");
        }}
      >
        {/* i18n-ignore */ "Plus"}
      </a>
      <a href={LEGAL.privacy} target="_blank" rel="noreferrer">
        {t("Privacy policy")}
      </a>
      <a href={LEGAL.terms} target="_blank" rel="noreferrer">
        {t("Terms of use")}
      </a>
      <a href={LEGAL.legal} target="_blank" rel="noreferrer">
        {t("Legal notice")}
      </a>
    </div>
  );
}

/** v1.8.2: the country list (sign-up, quick setup, profile) */
export function CountrySelect(props: { value: string; onChange: (code: string) => void; disabled?: boolean }) {
  const countries = [...COUNTRY_CODES].sort((a, b) => countryName(a).localeCompare(countryName(b), currentLanguage()));
  return (
    <select name="country" value={props.value} disabled={props.disabled} onChange={(e) => props.onChange(e.target.value)}>
      <option value="">{t("None")}</option>
      {countries.map((c) => (
        <option key={c} value={c}>
          {countryName(c)}
        </option>
      ))}
    </select>
  );
}

const nameMsg = (p: string | null) =>
  p === "format"
    ? t("3-20 characters: letters, numbers and _")
    : p === "reserved"
      ? t("That name is reserved.")
      : p === "offensive"
        ? t("That username isn't allowed. Try another one.")
        : p === "taken"
          ? t("That username is taken.")
          : null;
const pwMsg = (p: string | null) =>
  p === "short" ? t("At least 8 characters.") : p === "common" ? t("That password is too common.") : p === "name" ? t("Don't use your username as the password.") : null;

export default function Account(props: { mode?: string }) {
  const acc = useAccount();
  useEffect(() => void initAccount(), []);
  if (!ONLINE)
    return (
      <div className="page">
        <h1>
          <span className="mark">{t("Account")}</span>
        </h1>
        <div className="card muted">{t("Online play isn't available in this build.")}</div>
      </div>
    );
  if (acc.callback === "recovery" && acc.user) return <NewPassword />;
  if (acc.loading && !acc.profile)
    return (
      <div className="page">
        <div className="spinner" style={{ margin: 40 }} />
      </div>
    );
  return acc.user ? <SignedIn /> : <SignedOut mode={props.mode} />;
}

function SignedOut(props: { mode?: string }) {
  const acc = useAccount();
  const invite = usePendingInvite();
  const [tab, setTab] = useState<"in" | "up" | "forgot">(props.mode === "signup" ? "up" : "in");
  return (
    <div className="page account-page">
      <h1>
        <Marked text={tab === "up" ? t("Create your [account]") : t("Play [online] with friends")} />
      </h1>
      <div className="muted" style={{ marginBottom: 16, maxWidth: 560 }}>
        {t("An account is optional. You need one for friends, online games and keeping your progress on all your devices. Without one, everything stays on this device.")}
      </div>
      {acc.callback === "confirmed" && <div className="card notice good">{t("Email confirmed. You can sign in now.")}</div>}
      {acc.callback === "error" && <div className="card notice bad">{t("That link has expired or was already used. Sign in, or ask for a new one.")}</div>}
      {invite && <div className="card notice">{t("Sign in or create an account to add {name} as a friend.", { name: invite })}</div>}
      <div className="card col account-card" style={{ gap: 16 }}>
        {tab !== "forgot" && (
          <Seg
            value={tab}
            options={[
              { value: "in" as const, label: t("Sign in") },
              { value: "up" as const, label: t("Create account") },
            ]}
            onChange={(v) => {
              clearCallback();
              setTab(v);
            }}
          />
        )}
        {tab === "in" && <SignInForm onForgot={() => setTab("forgot")} />}
        {tab === "up" && <SignUpForm />}
        {tab === "forgot" && <ForgotForm onBack={() => setTab("in")} />}
      </div>
      <LegalLinks />
    </div>
  );
}

function SignInForm(props: { onForgot: () => void }) {
  const [login, setLogin] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="col"
      style={{ gap: 12 }}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr(await signIn(login, pw));
        setBusy(false);
      }}
    >
      <label className="col field">
        <span className="label">{t("Username or email")}</span>
        <input name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} value={login} onChange={(e) => setLogin(e.target.value)} required />
      </label>
      <label className="col field">
        <span className="label">{t("Password")}</span>
        <input name="password" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
      </label>
      {err && <div className="form-error" role="alert">{err}</div>}
      <button className="btn primary big wide" disabled={busy || !login || !pw}>
        {busy ? <span className="spinner" /> : t("Sign in")}
      </button>
      <button type="button" className="btn ghost" onClick={props.onForgot}>
        {t("Forgot password?")}
      </button>
    </form>
  );
}

function SignUpForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [avatar, setAvatar] = useState(() => AVATARS[Math.floor(Math.random() * AVATARS.length)]);
  const [country, setCountry] = useState("");
  const [agree, setAgree] = useState(false);
  const [remote, setRemote] = useState<{ name: string; r: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const local = name ? usernameProblem(name) : null;
  useEffect(() => {
    if (!name || local) return;
    const id = setTimeout(async () => setRemote({ name, r: await checkUsername(name) }), 400);
    return () => clearTimeout(id);
  }, [name, local]);
  const nameProblem = local ?? (remote?.name === name && remote.r !== "ok" && remote.r !== "offline" ? remote.r : null);
  const pwProblem = pw ? passwordProblem(pw, name) : null;
  const ready = name && !nameProblem && /^\S+@\S+\.\S+$/.test(email) && pw && !pwProblem && agree;
  if (sent)
    return (
      <div className="col" style={{ gap: 12 }}>
        <h2>{t("Check your email")}</h2>
        <span>{t("We sent a link to {email}. Open it to confirm your account, then sign in here.", { email: sent })}</span>
        <span className="muted small">{t("No email after a few minutes? Look in your spam folder.")}</span>
      </div>
    );
  return (
    <form
      className="col"
      style={{ gap: 12 }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!ready) return;
        setBusy(true);
        setPendingCountry(country || null);
        const r = await signUp(name, email, pw, avatar);
        setBusy(false);
        if (r === "confirm") setSent(email);
        else if (typeof r === "object") setErr(r.error);
      }}
    >
      <label className="col field">
        <span className="label">{t("Username")}</span>
        <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={20} value={name} onChange={(e) => setName(e.target.value.trim())} required />
        <span className={`small ${nameProblem ? "bad-ink" : "faint"}`}>{nameMsg(nameProblem) ?? t("3-20 characters: letters, numbers and _")}</span>
      </label>
      <label className="col field">
        <span className="label">{t("Email")}</span>
        <input name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <span className="faint small">{t("Only for signing in and resetting your password. Other players never see it.")}</span>
      </label>
      <label className="col field">
        <span className="label">{t("Password")}</span>
        <input name="new-password" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        <span className={`small ${pwProblem ? "bad-ink" : "faint"}`}>{pwMsg(pwProblem) ?? t("At least 8 characters.")}</span>
      </label>
      <div className="col" style={{ gap: 6 }}>
        <span className="label">{t("Picture")}</span>
        <AvatarGrid value={avatar} onChange={setAvatar} />
      </div>
      <label className="col field">
        <span className="label">{t("Country (optional)")}</span>
        <CountrySelect value={country} onChange={setCountry} />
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
      {err && <div className="form-error" role="alert">{err}</div>}
      <button className="btn primary big wide" disabled={busy || !ready}>
        {busy ? <span className="spinner" /> : t("Create account")}
      </button>
    </form>
  );
}

function ForgotForm(props: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <form
      className="col"
      style={{ gap: 12 }}
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await sendPasswordReset(email);
        if (r) setErr(r);
        else setDone(true);
      }}
    >
      <h2>{t("Forgot password")}</h2>
      {done ? (
        <span>{t("If an account uses {email}, we sent it a link to choose a new password.", { email })}</span>
      ) : (
        <>
          <label className="col field">
            <span className="label">{t("Email")}</span>
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          {err && <div className="form-error">{err}</div>}
          <button className="btn primary wide">{t("Send reset link")}</button>
        </>
      )}
      <button type="button" className="btn ghost" onClick={props.onBack}>
        {t("Back to sign in")}
      </button>
    </form>
  );
}

function NewPassword() {
  const acc = useAccount();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const p = pw ? passwordProblem(pw, acc.profile?.username ?? "") : null;
  return (
    <div className="page account-page">
      <h1>
        <Marked text={t("Choose a [new password]")} />
      </h1>
      <form
        className="card col account-card"
        style={{ gap: 12 }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (p) return;
          const r = await changePassword(pw);
          if (r) return setErr(r);
          toast(t("Password changed"));
          clearCallback();
        }}
      >
        <label className="col field">
          <span className="label">{t("New password")}</span>
          <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          <span className={`small ${p ? "bad-ink" : "faint"}`}>{pwMsg(p) ?? t("At least 8 characters.")}</span>
        </label>
        {err && <div className="form-error">{err}</div>}
        <button className="btn primary wide" disabled={!pw || !!p}>
          {t("Save password")}
        </button>
      </form>
    </div>
  );
}

function AvatarGrid(props: { value: string; onChange: (v: string) => void }) {
  // v1.9.0: developer accounts (is_dev, set only in the database) also get the golden "DEV" king
  const dev = !!useAccount().profile?.is_dev;
  return (
    <div className="avatar-grid" role="radiogroup" aria-label={t("Picture")}>
      {(dev ? ["dev-king", ...AVATARS] : AVATARS).map((a) => (
        <button type="button" key={a} role="radio" aria-checked={a === props.value} className={a === props.value ? "on" : ""} onClick={() => props.onChange(a)}>
          <PlayerAvatar id={a} size={40} />
        </button>
      ))}
    </div>
  );
}

function SignedIn() {
  const acc = useAccount();
  // ratings and games change after every online game: read the profile again each time the page opens
  useEffect(() => void refreshProfile(), []);
  const sync = useSync();
  const p = acc.profile;
  const [edit, setEdit] = useState<null | "avatar" | "email" | "password" | "delete">(null);
  const [value, setValue] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const since = p ? new Date(p.created_at).toLocaleDateString(currentLanguage(), { year: "numeric", month: "long", day: "numeric" }) : "";
  const close = () => {
    setEdit(null);
    setValue("");
    setErr(null);
  };
  const syncText =
    sync.status === "syncing"
      ? t("Syncing...")
      : sync.status === "offline"
        ? t("Offline: changes sync when you're back online.")
        : sync.status === "error"
          ? t("Couldn't sync. Trying again soon.")
          : sync.last
            ? t("Progress synced {time}", { time: new Date(sync.last).toLocaleTimeString(currentLanguage(), { hour: "2-digit", minute: "2-digit" }) })
            : "";
  return (
    <div className="page account-page">
      <h1>
        <Marked text={t("Your [account]")} />
      </h1>
      {acc.callback === "confirmed" && <div className="card notice good">{t("Email confirmed. Welcome to Chess 67 online!")}</div>}
      {acc.callback === "email" && <div className="card notice good">{t("Your new email address is confirmed.")}</div>}
      <div className="account-grid">
        <div className="card col" style={{ gap: 14 }}>
          {p ? (
            <div className="row" style={{ gap: 14 }}>
              <button className="avatar-edit" onClick={() => setEdit("avatar")} aria-label={t("Change picture")}>
                <PlayerAvatar id={p.avatar} size={72} />
              </button>
              <div className="col grow" style={{ gap: 2, minWidth: 0 }}>
                <h2 className="row" style={{ gap: 8, margin: 0 }}>
                  <span className="ellipsis">{p.username}</span>
                  <Flag code={p.country} size={16} />
                  <PlusBadge plus={!!p.is_plus} size={18} />
                </h2>
                <span className="muted small">
                  {t("Member since {date}", { date: since })} · {t("{count, plural, one {# game} other {# games}}", { count: p.games ?? 0 })}
                </span>
              </div>
            </div>
          ) : acc.profileError ? (
            <div className="row profile-error" role="alert" style={{ gap: 12 }}>
              <span className="grow">{t("Couldn't load your profile")}</span>
              <button className="btn" onClick={() => void refreshProfile()}>
                {t("Retry")}
              </button>
            </div>
          ) : (
            <div className="row profile-skel" aria-busy="true" style={{ gap: 14 }}>
              <span className="skel skel-avatar" />
              <div className="col grow" style={{ gap: 8 }}>
                <span className="skel skel-line" style={{ width: "55%" }} />
                <span className="skel skel-line" style={{ width: "80%", height: 12 }} />
              </div>
            </div>
          )}
          <span className="label">{t("Online ratings")}</span>
          <RatingTiles ratings={p?.ratings ?? {}} />
          <span className="faint small">{t("Separate from your rating against Sev and your puzzle rating. \"?\" until 10 rated games.")}</span>
          <label className="col field">
            <span className="label">{t("Country (optional)")}</span>
            <CountrySelect
              disabled={!p}
              value={p?.country ?? ""}
              onChange={async (c) => {
                const err = await updateProfile({ country: c || null });
                if (err) toast(err);
              }}
            />
          </label>
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn primary grow" onClick={() => navigate("friends")}>
              {t("Friends")}
            </button>
            <button className="btn grow" onClick={() => navigate("online")}>
              {t("Play online")}
            </button>
          </div>
        </div>

        <div className="col" style={{ gap: 16 }}>
          <div className="card col" style={{ gap: 10 }}>
            <h2>{t("Sync")}</h2>
            <span className="muted small">{t("Lessons, puzzles, openings, achievements, games against Sev and settings follow your account to every device.")}</span>
            <div className="row" style={{ gap: 8 }}>
              <span className="grow small">{syncText}</span>
              <button className="btn" onClick={() => void syncNow(true)}>
                {t("Sync now")}
              </button>
            </div>
          </div>
          <div className="card col" style={{ gap: 10 }}>
            <h2>{t("Account")}</h2>
            <div className="row" style={{ gap: 8 }}>
              <span className="grow ellipsis">
                <span className="label">{t("Email")}</span>
                <br />
                {acc.user?.email}
                {acc.user?.newEmail && <span className="faint small"> → {acc.user.newEmail} ({t("waiting for confirmation")})</span>}
              </span>
              <button className="btn" onClick={() => setEdit("email")}>
                {t("Change")}
              </button>
            </div>
            <button className="btn" onClick={() => setEdit("password")}>
              {t("Change password")}
            </button>
            <button
              className="btn"
              onClick={async () => {
                // v1.8.4: the account gets the last changes, then this device goes back to a new player's state
                await Promise.race([syncNow(), new Promise((r) => setTimeout(r, 4000))]);
                await signOut();
                await signedOut();
                navigate("account");
                toast(t("Signed out. Your progress is saved in your account."));
              }}
            >
              {t("Sign out")}
            </button>
            <button className="btn danger" onClick={() => setEdit("delete")}>
              {t("Delete account")}
            </button>
            <LegalLinks />
          </div>
        </div>
      </div>

      {edit === "avatar" && (
        <Modal onClose={close} width={420}>
          <div className="col" style={{ gap: 12 }}>
            <h2>{t("Choose a picture")}</h2>
            <AvatarGrid
              value={p?.avatar ?? "N-y"}
              onChange={(a) => {
                void updateProfile({ avatar: a }).then((err) => err && toast(err));
                close();
              }}
            />
          </div>
        </Modal>
      )}
      {(edit === "email" || edit === "password") && (
        <Modal onClose={close} width={380}>
          <form
            className="col"
            style={{ gap: 12 }}
            onSubmit={async (e) => {
              e.preventDefault();
              if (edit === "password") {
                const pp = passwordProblem(value, p?.username ?? "");
                if (pp) return setErr(pwMsg(pp));
                const r = await changePassword(value);
                if (r) return setErr(r);
                toast(t("Password changed"));
              } else {
                const r = await changeEmail(value);
                if (r) return setErr(r);
                toast(t("Check {email} for a link to confirm the change.", { email: value }));
              }
              close();
            }}
          >
            <h2>{edit === "email" ? t("Change email") : t("Change password")}</h2>
            <input
              type={edit === "email" ? "email" : "password"}
              autoComplete={edit === "email" ? "email" : "new-password"}
              placeholder={edit === "email" ? t("New email") : t("New password")}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoFocus
            />
            {err && <div className="form-error">{err}</div>}
            <div className="row">
              <button type="button" className="btn grow" onClick={close}>
                {t("Cancel")}
              </button>
              <button className="btn grow primary" disabled={!value}>
                {t("Save")}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {edit === "delete" && (
        <Modal onClose={close} width={400}>
          <div className="col" style={{ gap: 12 }}>
            <h2>{t("Delete your account?")}</h2>
            <span className="muted">
              {t("This deletes your profile, friends, challenges, online ratings and synced progress for good. Finished games stay, shown as \"deleted player\". Your progress on this device stays.")}
            </span>
            <label className="col field">
              <span className="label">{t("Type your username to confirm")}</span>
              <input autoCapitalize="none" value={value} onChange={(e) => setValue(e.target.value)} />
            </label>
            {err && <div className="form-error">{err}</div>}
            <div className="row">
              <button className="btn grow" onClick={close}>
                {t("Cancel")}
              </button>
              <button
                className="btn grow danger"
                disabled={value.toLowerCase() !== (p?.username ?? "").toLowerCase()}
                onClick={async () => {
                  const r = await deleteAccount();
                  if (r) return setErr(r);
                  forgetOwner();
                  close();
                  navigate("account");
                  toast(t("Your account was deleted."));
                }}
              >
                {t("Delete account")}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
