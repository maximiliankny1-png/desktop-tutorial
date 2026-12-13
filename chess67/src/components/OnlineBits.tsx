// v1.8 online UI pieces: built-in avatars, country flags, the player card (profile + actions), the challenge dialog.
import { useEffect, useState } from "react";
import { Modal, Seg, Switch } from "./common.tsx";
import { getProfile, ratingLabel, useAccount, type Profile } from "../lib/account.ts";
import { addFriend, blockUser, challenge, removeFriend, reportPlayer, requestMessage, respondFriend, TIME_CONTROLS, unblockUser } from "../lib/social.ts";
import { toast } from "../lib/toast.ts";
import { currentLanguage, t } from "../lib/i18n.ts";
import { DevKingAvatar, PlusBadge } from "./Plus.tsx";
import { POOL_LABEL, TimePick, VariantPick, startFenOf, validTc, type StartPos, type Tc } from "./GameSetup.tsx";

/** built-in avatars (no photo uploads, so nothing to moderate): a chess piece on a coloured circle, "N-y" */
export const AVATAR_PIECES = ["K", "Q", "R", "B", "N", "P"] as const;
export const AVATAR_COLORS: Record<string, string> = { y: "#ffd23f", g: "#2f9e63", b: "#4f7fd9", r: "#e0654a", p: "#8b6fd1", k: "#2b2b33" };
export const AVATARS = AVATAR_PIECES.flatMap((p) => Object.keys(AVATAR_COLORS).map((c) => `${p}-${c}`));

export function PlayerAvatar(props: { id?: string | null; size?: number; deleted?: boolean }) {
  const size = props.size ?? 36;
  if (props.id === "dev-king" && !props.deleted) return <DevKingAvatar size={size} />; // v1.9.0: developer accounts only (checked in the database)
  const [p, c] = (props.id && /^[KQRBNP]-[ygbrpk]$/.test(props.id) ? props.id : "N-y").split("-");
  if (props.deleted) return <span className="pl-avatar deleted" style={{ width: size, height: size }} aria-hidden />;
  // white pieces, except on yellow (black piece for contrast)
  const piece = c === "y" ? `b${p}` : `w${p}`;
  return (
    <span className="pl-avatar" style={{ width: size, height: size, background: AVATAR_COLORS[c] }} aria-hidden>
      <img src={`/pieces/cburnett/${piece}.svg`} alt="" draggable={false} />
    </span>
  );
}

/** country flag (flag-icons, MIT; public/flags/) with the country's name for screen readers */
export function Flag(props: { code?: string | null; size?: number }) {
  if (!props.code) return null;
  const h = props.size ?? 14;
  return <img className="flag" src={`/flags/${props.code.toLowerCase()}.svg`} alt={countryName(props.code)} title={countryName(props.code)} style={{ height: h, width: (h * 4) / 3 }} />;
}

let names: Intl.DisplayNames | null = null;
export function countryName(code: string): string {
  try {
    names ??= new Intl.DisplayNames([currentLanguage(), "en"], { type: "region" });
    return names.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}
/** every ISO country with a flag file, sorted by name in the interface language */
export const COUNTRY_CODES =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");

export const TCLASS_LABEL = POOL_LABEL;

/** the online ratings (bullet, blitz, rapid; classical and Chess960 once played) (with "?" for the first 10 rated games in a class) */
export function RatingTiles(props: { ratings: Profile["ratings"] }) {
  return (
    <div className="rating-tiles">
      {(["bullet", "blitz", "rapid", "classical", "chess960"] as const).filter((c) => ["bullet", "blitz", "rapid"].includes(c) || props.ratings?.[c]).map((c) => (
        <div key={c} className="rating-tile">
          <span className="label">{TCLASS_LABEL[c]()}</span>
          <b className="tnum">{ratingLabel(props.ratings?.[c])}</b>
        </div>
      ))}
    </div>
  );
}

/** a player's card: avatar, flag, ratings, games, member since; add / challenge / remove / block / report */
export function PlayerCard(props: { id?: string; username?: string; onClose: () => void; gameId?: string }) {
  const acc = useAccount();
  const [p, setP] = useState<Profile | null | undefined>(undefined);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirm, setConfirm] = useState<"remove" | "block" | null>(null);
  const reload = () => void getProfile({ id: props.id, username: props.username }).then(setP);
  useEffect(reload, [props.id, props.username]);
  if (p === undefined)
    return (
      <Modal onClose={props.onClose} width={380}>
        <div className="spinner" style={{ margin: 30 }} />
      </Modal>
    );
  if (p === null)
    return (
      <Modal onClose={props.onClose} width={380}>
        <div className="col" style={{ gap: 12, textAlign: "center" }}>
          <h2>{t("Player not found")}</h2>
          <button className="btn" onClick={props.onClose}>
            {t("Close")}
          </button>
        </div>
      </Modal>
    );
  const since = new Date(p.created_at).toLocaleDateString(currentLanguage(), { year: "numeric", month: "long" });
  const run = async (f: () => Promise<unknown>, msg?: string) => {
    try {
      await f();
      if (msg) toast(msg);
    } catch {
      toast(t("Something went wrong. Try again."));
    }
    reload();
  };
  return (
    <>
      <Modal onClose={props.onClose} width={400}>
        <div className="col player-card" style={{ gap: 14 }}>
          <div className="row" style={{ gap: 14 }}>
            <PlayerAvatar id={p.avatar} size={64} />
            <div className="col grow" style={{ gap: 2, minWidth: 0 }}>
              <h2 className="row" style={{ gap: 8, margin: 0 }}>
                <span className="ellipsis">{p.username}</span>
                <Flag code={p.country} size={16} />
                <PlusBadge id={p.id} plus={(p as { is_plus?: boolean }).is_plus} size={18} />
              </h2>
              <span className="muted small">
                {t("Member since {date}", { date: since })} · {t("{count, plural, one {# game} other {# games}}", { count: p.games })}
              </span>
            </div>
          </div>
          <RatingTiles ratings={p.ratings} />
          {p.relation !== "self" && acc.user && (
            <div className="col" style={{ gap: 8 }}>
              {p.relation === "friend" && (
                <button className="btn primary wide" onClick={() => setChallengeOpen(true)}>
                  {t("Challenge")}
                </button>
              )}
              {p.relation === "none" && (
                <button className="btn primary wide" onClick={() => run(async () => toast(requestMessage(await addFriend(p.username), p.username)))}>
                  {t("Add friend")}
                </button>
              )}
              {p.relation === "incoming" && (
                <button className="btn primary wide" onClick={() => run(() => respondFriend(p.id, true), t("You and {name} are now friends.", { name: p.username }))}>
                  {t("Accept friend request")}
                </button>
              )}
              {p.relation === "outgoing" && <span className="muted small">{t("Friend request sent")}</span>}
              {p.relation === "blocked" ? (
                <button className="btn" onClick={() => run(() => unblockUser(p.id), t("Unblocked"))}>
                  {t("Unblock")}
                </button>
              ) : (
                <div className="row" style={{ gap: 8 }}>
                  {(p.relation === "friend" || p.relation === "outgoing") && (
                    <button className="btn grow" onClick={() => setConfirm("remove")}>
                      {p.relation === "friend" ? t("Remove friend") : t("Cancel request")}
                    </button>
                  )}
                  <button className="btn grow" onClick={() => setConfirm("block")}>
                    {t("Block")}
                  </button>
                  <button className="btn grow" onClick={() => setReportOpen(true)}>
                    {t("Report")}
                  </button>
                </div>
              )}
            </div>
          )}
          <button className="btn ghost" onClick={props.onClose}>
            {t("Close")}
          </button>
        </div>
      </Modal>
      {challengeOpen && <ChallengeDialog to={{ id: p.id, username: p.username }} onClose={() => setChallengeOpen(false)} />}
      {reportOpen && <ReportDialog id={p.id} username={p.username} gameId={props.gameId} onClose={() => setReportOpen(false)} />}
      {confirm && (
        <Modal onClose={() => setConfirm(null)} width={340}>
          <div className="col" style={{ gap: 12, textAlign: "center" }}>
            <h2>{confirm === "block" ? t("Block {name}?", { name: p.username }) : t("Remove {name}?", { name: p.username })}</h2>
            <span className="muted">
              {confirm === "block"
                ? t("They can't send you requests or challenges and won't see when you're online. You stop being friends.")
                : t("You can add each other again later.")}
            </span>
            <div className="row">
              <button className="btn grow" onClick={() => setConfirm(null)}>
                {t("Cancel")}
              </button>
              <button
                className="btn grow danger"
                onClick={() => {
                  const what = confirm;
                  setConfirm(null);
                  void run(() => (what === "block" ? blockUser(p.id) : removeFriend(p.id)), what === "block" ? t("Blocked") : undefined);
                }}
              >
                {confirm === "block" ? t("Block") : t("Remove")}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export function ReportDialog(props: { id: string; username: string; gameId?: string; onClose: () => void }) {
  const [reason, setReason] = useState<"name" | "cheating" | "abuse" | "other">("abuse");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal onClose={props.onClose} width={380}>
      <div className="col" style={{ gap: 12 }}>
        <h2>{t("Report {name}", { name: props.username })}</h2>
        <div className="col" style={{ gap: 6 }}>
          {(
            [
              ["abuse", t("Rude or abusive")],
              ["cheating", t("Cheating (engine use)")],
              ["name", t("Offensive username")],
              ["other", t("Something else")],
            ] as const
          ).map(([v, label]) => (
            <label key={v} className="radio-row">
              <input type="radio" name="reason" checked={reason === v} onChange={() => setReason(v)} />
              {label}
            </label>
          ))}
        </div>
        <textarea rows={3} maxLength={500} placeholder={t("What happened? (optional)")} value={details} onChange={(e) => setDetails(e.target.value)} />
        <div className="row">
          <button className="btn grow" onClick={props.onClose}>
            {t("Cancel")}
          </button>
          <button
            className="btn grow primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await reportPlayer(props.id, reason, details, props.gameId);
                toast(t("Thanks. Your report was sent."));
                props.onClose();
              } catch {
                toast(t("Something went wrong. Try again."));
                setBusy(false);
              }
            }}
          >
            {t("Send report")}
          </button>
        </div>
      </div>
    </Modal>
  );
}

const PREF_KEY = "c67-challenge-prefs";
/** time control (presets or custom), start position (standard, Chess960, custom), colour and rated/casual; the
 * friend has 10 minutes to accept */
export function ChallengeDialog(props: { to: { id: string; username: string }; onClose: () => void; rematchOf?: string; fen?: string }) {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(PREF_KEY) || "{}");
    } catch {
      return {};
    }
  })();
  const old = typeof saved.tc === "string" ? TIME_CONTROLS.find((x) => x.label === saved.tc) : null;
  const [tc, setTc] = useState<Tc>(saved.tcv && validTc(saved.tcv) ? saved.tcv : old ? { base: old.base, inc: old.inc } : { base: 300, inc: 0 });
  const [start, setStart] = useState<StartPos>(props.fen ? { variant: "fromPosition", fen: props.fen } : saved.start?.variant === "chess960" ? { variant: "chess960", fen: saved.start.fen ?? null, n960: saved.start.n960 ?? null } : { variant: "standard", fen: null });
  const [color, setColor] = useState<"white" | "black" | "random">(saved.color ?? "random");
  const [rated, setRated] = useState<boolean>(saved.rated ?? true);
  const [busy, setBusy] = useState(false);
  const custom = start.variant === "fromPosition";
  const ok = validTc(tc) && (!custom || !!start.fen);
  const send = async () => {
    if (!ok) return;
    setBusy(true);
    localStorage.setItem(PREF_KEY, JSON.stringify({ tcv: tc, color, rated, start: start.variant === "chess960" ? start : { variant: "standard" } }));
    const err = await challenge(props.to.id, tc.base, tc.inc, color, rated && !custom, props.rematchOf, start.variant, startFenOf(start));
    setBusy(false);
    if (err) return toast(err);
    toast(t("Challenge sent to {name}. It's open for 10 minutes.", { name: props.to.username }));
    props.onClose();
  };
  return (
    <Modal onClose={props.onClose} width={420}>
      <div className="col" style={{ gap: 14 }}>
        <h2>{t("Challenge {name}", { name: props.to.username })}</h2>
        <div className="col">
          <span className="label">{t("Time control")}</span>
          <TimePick value={tc} onChange={setTc} presets={TIME_CONTROLS} />
        </div>
        {!props.rematchOf && (
          <div className="col">
            <span className="label">{t("Start position")}</span>
            <VariantPick value={start} onChange={setStart} />
          </div>
        )}
        {!props.rematchOf && (
          <div className="col">
            <span className="label">{t("You play")}</span>
            <Seg
              value={color}
              options={[
                { value: "white" as const, label: t("White") },
                { value: "random" as const, label: t("Random") },
                { value: "black" as const, label: t("Black") },
              ]}
              onChange={setColor}
            />
          </div>
        )}
        {custom ? (
          <span className="muted small">{t("Casual: no rating change, takebacks allowed")}</span>
        ) : (
          <Switch
            label={t("Rated")}
            hint={rated ? (start.variant === "chess960" ? t("Counts for your Chess960 rating. No takebacks.") : t("Counts for your online rating. No takebacks.")) : t("Casual: no rating change, takebacks allowed")}
            checked={rated}
            onChange={setRated}
          />
        )}
        <div className="row">
          <button className="btn grow" onClick={props.onClose}>
            {t("Cancel")}
          </button>
          <button className="btn grow primary" disabled={busy || !ok} onClick={send}>
            {t("Send challenge")}
          </button>
        </div>
      </div>
    </Modal>
  );
}
