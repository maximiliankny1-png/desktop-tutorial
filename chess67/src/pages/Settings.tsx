import { MeAvatar } from "../App.tsx";
import React, { useEffect, useRef, useState } from "react";
import { isPhoneWeb, onWifi } from "../engines/stockfish.ts";
import { Icon } from "../components/icons.tsx";
import Board from "../components/Board.tsx";
import { Seg, Switch, Modal } from "../components/common.tsx";
import { SkillButtons } from "../components/SkillPick.tsx";
import { setSkill } from "../lib/skill.ts";
import {
  APPEARANCES,
  BOARD_THEMES,
  PIECE_SETS,
  playStore,
  settingsStore,
  useSettings,
} from "../lib/store.ts";
import {
  DEFAULT_SOUND_SET,
  SOUND_SETS,
  playSound,
  previewSoundSet,
} from "../lib/sound.ts";
import { MUSIC_TRACKS, musicCredit } from "../lib/music.ts";
import { copyText, downloadText, readClipboard, toast } from "../lib/toast.ts";
import {
  APP_VERSION,
  WEBSITE,
  canPromptInstall,
  isIOS,
  isNativeApp,
  isStandalone,
  onInstallAvailable,
  promptInstall,
} from "../lib/platform.ts";
import {
  backupFilename,
  backupJson,
  describeBackup,
  parseBackup,
  restoreBackup,
  type Backup,
} from "../lib/backup.ts";
import { LANGUAGES, t } from "../lib/i18n.ts";
import { useAccount } from "../lib/account.ts";
import { ONLINE } from "../lib/supa.ts";
import { navigate } from "../lib/nav.ts";
import { LegalLinks } from "./Account.tsx";
import { squareJpeg } from "../lib/image.ts";
import { PlayerAvatar } from "../components/OnlineBits.tsx";
import { PHONE_QUERY, useIsMobile } from "../lib/mobile.ts";
import {
  UI_SCALES,
  chooseUiScale,
  chooseWindowMode,
  hasWindowMode,
  onWindowModeChange,
} from "../lib/windowMode.ts";

const PREVIEW_FEN =
  "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";


// v1.8.1: Settings in categories. Desktop / wide: the category list on the left, the chosen category on the right
// (remembered). Phone: the list, then a category page with a back button. The search box filters cards by name
// (card titles + every setting's label) across all categories.
type CatId =
  | "account"
  | "custom"
  | "display"
  | "audio"
  | "gameplay"
  | "engine"
  | "data"
  | "about";
const CAT_KEY = "c67-settings-cat";
/** More > About / Data / Account open Settings at that category */
const SECTION_CAT: Record<string, CatId> = {
  account: "account",
  profile: "account",
  custom: "custom",
  display: "display",
  audio: "audio",
  gameplay: "gameplay",
  engine: "engine",
  data: "data",
  about: "about",
};

const P = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const CatIcon: Record<CatId, () => React.ReactElement> = {
  account: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  ),
  custom: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 12h18M12 3v18" />
      <path
        d="M3 3h9v9H3zM12 12h9v9h-9z"
        fill="currentColor"
        stroke="none"
        opacity=".35"
      />
    </svg>
  ),
  display: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <rect x="2.5" y="4" width="19" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  ),
  audio: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4z" />
      <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  ),
  gameplay: () => <Icon.target />,
  engine: () => <Icon.engine />,
  data: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  about: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.01" />
    </svg>
  ),
};

type Card = {
  id: string;
  cat: CatId;
  title: string;
  terms: string[];
  el: React.ReactNode;
  hidden?: boolean;
};

export default function Settings(props: { section?: string }) {
  const s = useSettings();
  const play = playStore.use();
  const acc = useAccount();
  const set = settingsStore.set;
  const [confirmReset, setConfirmReset] = useState(false);
  // a new language is only applied once confirmed, asked in the current one
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [, setInstallTick] = useState(0);
  useEffect(() => onInstallAvailable(() => setInstallTick((n) => n + 1)), []);

  const tryImport = (text: string) => {
    try {
      setPending(parseBackup(text));
      setImportError(null);
      setPasteOpen(false);
    } catch (e) {
      setImportError((e as Error).message);
    }
  };

  const mobile = useIsMobile();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CatId | null>(() => {
    if (props.section && SECTION_CAT[props.section])
      return SECTION_CAT[props.section];
    if (matchMedia(PHONE_QUERY).matches) return null; // phones start on the list
    return (
      (localStorage.getItem(CAT_KEY) as CatId | null) ??
      (ONLINE ? "account" : "custom")
    );
  });
  useEffect(() => {
    if (props.section && SECTION_CAT[props.section])
      setCat(SECTION_CAT[props.section]);
  }, [props.section]);
  const openCat = (c: CatId | null) => {
    setCat(c);
    setQuery("");
    if (c) localStorage.setItem(CAT_KEY, c);
    (document.querySelector(".main") ?? document.scrollingElement)?.scrollTo(
      0,
      0,
    );
  };
  const [, setWinTick] = useState(0);
  useEffect(() => {
    const off = onWindowModeChange(() => setWinTick((n) => n + 1));
    return () => void off();
  }, []);

  const CATS: { id: CatId; name: string; sub: string }[] = [
    { id: "account", name: t("Account"), sub: t("Sign-in, profile, password") },
    {
      id: "custom",
      name: t("Customisation"),
      sub: t("Theme, board, pieces, language"),
    },
    {
      id: "display",
      name: t("Display"),
      sub: hasWindowMode() ? t("Window mode, size, motion") : t("Motion"),
    },
    { id: "audio", name: t("Audio"), sub: t("Move sounds, music, volume") },
    { id: "gameplay", name: t("Gameplay"), sub: t("Premoves, promotion, Sev") },
    {
      id: "engine",
      name: t("Engine and analysis"),
      sub: t("Review strength, engine lines"),
    },
    {
      id: "data",
      name: t("Data and privacy"),
      sub: t("Export, import, reset, privacy"),
    },
    { id: "about", name: t("About"), sub: t("Version, credits") },
  ];

  const cards: Card[] = (
    [
      // ------------------------------------------------------------ Account
      {
        id: "account",
        cat: "account",
        title: t("Account"),
        terms: [
          t("Sign in"),
          t("Create account"),
          t("Manage"),
          t("Password"),
          t("Delete account"),
          t("Email"),
        ],
        hidden: !ONLINE,
        el: (
          <>
            {acc.user ? (
              <div className="row" style={{ gap: 12 }}>
                <PlayerAvatar id={acc.profile?.avatar} size={44} />
                <span className="grow col" style={{ gap: 0, minWidth: 0 }}>
                  <b className="ellipsis">{acc.profile?.username}</b>
                  <span className="faint small">
                    {t("Signed in: your progress syncs to your account.")}
                  </span>
                </span>
                <button className="btn" onClick={() => navigate("account")}>
                  {t("Manage")}
                </button>
              </div>
            ) : (
              <>
                <span className="muted small">
                  {t(
                    "Optional: an account adds friends, online games and sync between your devices.",
                  )}
                </span>
                <div className="row" style={{ gap: 8 }}>
                  <button
                    className="btn primary grow"
                    onClick={() => navigate("account", { mode: "signup" })}
                  >
                    {t("Create account")}
                  </button>
                  <button
                    className="btn grow"
                    onClick={() => navigate("account")}
                  >
                    {t("Sign in")}
                  </button>
                </div>
              </>
            )}
            <LegalLinks />
            {acc.user && (
              <span className="faint small">
                {t(
                  "Email, password and deleting your account are under Manage.",
                )}
              </span>
            )}
          </>
        ),
      },
      {
        id: "profile",
        cat: "account",
        title: t("Profile"),
        terms: [t("Your name"), t("Upload a picture"), t("Change picture")],
        el: (
          <>
            <div className="profile-row">
              <MeAvatar size={72} />
              <div className="col grow" style={{ gap: 8, minWidth: 200 }}>
                <label className="col" style={{ gap: 4 }}>
                  <span className="label">{t("Your name")}</span>
                  <NameInput
                    type="text"
                    maxLength={24}
                    placeholder={t("You")}
                    value={s.displayName}
                    onSave={(v) => set({ displayName: v })}
                  />
                </label>
                <div className="row wrap" style={{ gap: 8 }}>
                  <label className="btn">
                    {s.avatarImage
                      ? t("Change picture")
                      : t("Upload a picture")}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (!f) return;
                        try {
                          set({ avatarImage: await squareJpeg(f, 256) });
                        } catch {
                          toast(
                            t(
                              "That picture couldn't be read. Try a JPG or PNG.",
                            ),
                          );
                        }
                      }}
                    />
                  </label>
                  {s.avatarImage && (
                    <button
                      className="btn"
                      onClick={() => set({ avatarImage: "" })}
                    >
                      {t("Remove picture")}
                    </button>
                  )}
                </div>
                <span className="faint small">
                  {t(
                    "Shown on your player bar and at the top. Stays on this device (and in your data export).",
                  )}
                </span>
              </div>
            </div>
          </>
        ),
      },
      // ------------------------------------------------------------ Customisation
      {
        id: "appearance",
        cat: "custom",
        title: t("Appearance"),
        terms: [t("Theme"), t("Light"), t("Dark"), t("Match device")],
        el: (
          <div className="seg" role="radiogroup" aria-label={t("Appearance")}>
            {APPEARANCES.map((o) => (
              <button
                key={o.id}
                role="radio"
                aria-checked={s.appearance === o.id}
                className={s.appearance === o.id ? "on" : ""}
                onClick={() => set({ appearance: o.id })}
              >
                {t(o.name)}
              </button>
            ))}
          </div>
        ),
      },
      {
        id: "board",
        cat: "custom",
        title: t("Board"),
        terms: [t("Custom"), t("Light squares"), t("Dark squares")],
        el: (
          <>
            <div className="theme-grid">
              {BOARD_THEMES.map((tt) => (
                <div
                  key={tt.id}
                  className={`theme-swatch ${s.boardTheme === tt.id ? "on" : ""}`}
                  onClick={() => set({ boardTheme: tt.id })}
                  style={
                    {
                      "--light": tt.light,
                      "--dark": tt.dark,
                    } as React.CSSProperties
                  }
                >
                  <div className="mini" />
                  {t(tt.name)}
                </div>
              ))}
              <div
                className={`theme-swatch ${s.boardTheme === "custom" ? "on" : ""}`}
                onClick={() => set({ boardTheme: "custom" })}
                style={
                  {
                    "--light": s.customLight,
                    "--dark": s.customDark,
                  } as React.CSSProperties
                }
              >
                <div className="mini" />
                {t("Custom")}
              </div>
            </div>
            {s.boardTheme === "custom" && (
              <div className="row" style={{ gap: 20 }}>
                <label className="row">
                  <input
                    type="color"
                    value={s.customLight}
                    onChange={(e) => set({ customLight: e.target.value })}
                  />
                  {t("Light squares")}
                </label>
                <label className="row">
                  <input
                    type="color"
                    value={s.customDark}
                    onChange={(e) => set({ customDark: e.target.value })}
                  />
                  {t("Dark squares")}
                </label>
              </div>
            )}
          </>
        ),
      },
      {
        id: "pieces",
        cat: "custom",
        title: t("Pieces"),
        terms: [t("Piece set")],
        el: (
          <div
            className="piece-row"
            role="radiogroup"
            aria-label={t("Piece set")}
          >
            {PIECE_SETS.map((p) => (
              <button
                key={p.id}
                role="radio"
                aria-checked={s.pieceSet === p.id}
                className={`piece-opt ${s.pieceSet === p.id ? "on" : ""}`}
                onClick={() => set({ pieceSet: p.id })}
              >
                <span className="imgs">
                  <img src={`/pieces/${p.id}/wN.svg`} alt="" />
                  <img src={`/pieces/${p.id}/bQ.svg`} alt="" />
                </span>
                {p.name}
              </button>
            ))}
          </div>
        ),
      },
      {
        id: "board-display",
        cat: "custom",
        title: t("On the board"),
        terms: [
          t("Show coordinates"),
          t("Show legal moves"),
          t("Highlight last move"),
          t("Piece animation"),
        ],
        el: (
          <div className="col" style={{ gap: 0 }}>
            <Switch
              label={t("Show coordinates")}
              checked={s.coordinates}
              onChange={(v) => set({ coordinates: v })}
            />
            <Switch
              label={t("Show legal moves")}
              checked={s.showDests}
              onChange={(v) => set({ showDests: v })}
            />
            <Switch
              label={t("Highlight last move")}
              checked={s.highlightLastMove}
              onChange={(v) => set({ highlightLastMove: v })}
            />
            <Switch
              label={t("Piece animation")}
              checked={s.animation}
              onChange={(v) => set({ animation: v })}
            />
          </div>
        ),
      },
      {
        id: "language",
        cat: "custom",
        title: t("Language"),
        terms: [],
        el: (
          <>
            <select
              className="lang-select"
              aria-label={t("Language")}
              value={s.language || "auto"}
              onChange={(e) => setPendingLanguage(e.target.value)}
            >
              <option value="auto">{t("Match device")}</option>
              {LANGUAGES.map((l) => (
                <option
                  key={l.code}
                  value={l.code}
                  lang={l.code}
                  dir={l.rtl ? "rtl" : "ltr"}
                >
                  {l.name}
                </option>
              ))}
            </select>
            <span className="faint small">
              {t(
                "The interface only: courses, videos, opening names and notation stay as they are. The app reloads to switch.",
              )}
            </span>
          </>
        ),
      },
      // ------------------------------------------------------------ Display / Video
      {
        id: "window",
        cat: "display",
        title: t("Window mode"),
        terms: [
          t("Windowed"),
          t("Windowed fullscreen"),
          t("Fullscreen"),
          "F11",
        ],
        hidden: !hasWindowMode(),
        el: (
          <>
            <div
              className="seg"
              role="radiogroup"
              aria-label={t("Window mode")}
            >
              {(
                [
                  ["windowed", t("Windowed")],
                  ["borderless", t("Windowed fullscreen")],
                  ["fullscreen", t("Fullscreen")],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={(s.windowMode ?? "windowed") === m}
                  className={(s.windowMode ?? "windowed") === m ? "on" : ""}
                  onClick={() => void chooseWindowMode(m)}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="faint small">
              {(s.windowMode ?? "windowed") === "borderless"
                ? t(
                    "Covers the whole screen without a border; Alt+Tab switches instantly.",
                  )
                : (s.windowMode ?? "windowed") === "fullscreen"
                  ? t("Real fullscreen.")
                  : t(
                      "A normal window you can resize; its size and position are remembered.",
                    )}{" "}
              {t(
                "F11 switches between fullscreen and a window.",
              )}
            </span>
          </>
        ),
      },
      {
        id: "scale",
        cat: "display",
        title: t("Interface size"),
        terms: ["zoom"],
        hidden: !hasWindowMode(),
        el: (
          <Seg
            value={s.uiScale ?? 1}
            options={UI_SCALES.map((v) => ({
              value: v,
              label: `${Math.round(v * 100)}%`,
            }))}
            onChange={(v) => chooseUiScale(v)}
          />
        ),
      },
      {
        id: "motion",
        cat: "display",
        title: t("Motion"),
        terms: [t("Reduce motion"), t("Piece animation")],
        el: (
          <>
            <Switch
              label={t("Reduce motion")}
              hint={t(
                "No interface animations. Piece animation has its own switch under Customisation.",
              )}
              checked={!!s.reduceMotion}
              onChange={(v) => set({ reduceMotion: v })}
            />
          </>
        ),
      },
      // ------------------------------------------------------------ Audio
      {
        id: "sound",
        cat: "audio",
        title: t("Move sounds"),
        terms: [t("Sound"), t("Volume"), t("Move sound")],
        el: (
          <>
            <Switch
              label={t("Move sounds")}
              checked={s.sound}
              onChange={(v) => set({ sound: v })}
            />
            <div className="row">
              <span style={{ width: 70 }} className="muted">
                {t("Volume")}
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={s.volume}
                onChange={(e) => set({ volume: Number(e.target.value) })}
                onPointerUp={() => playSound("move")}
              />
            </div>
            <div className="col" style={{ gap: 8 }}>
              <span className="label">{t("Move sound")}</span>
              <div
                className="sound-list"
                role="radiogroup"
                aria-label={t("Move sound")}
              >
                {SOUND_SETS.map((o) => {
                  const on = (s.moveSound || DEFAULT_SOUND_SET) === o.id;
                  return (
                    <button
                      key={o.id}
                      role="radio"
                      aria-checked={on}
                      className={`sound-opt ${on ? "on" : ""}`}
                      disabled={!s.sound}
                      onClick={() => {
                        set({ moveSound: o.id });
                        void previewSoundSet(o.id);
                      }}
                    >
                      <span className="radio" aria-hidden />
                      <span
                        className="col grow"
                        style={{ gap: 0, minWidth: 0 }}
                      >
                        <b>
                          {t(o.name)}
                          {o.id === DEFAULT_SOUND_SET && (
                            <span className="faint small">
                              {" "}
                              {t("· default")}
                            </span>
                          )}
                        </b>
                        <span className="faint small">{t(o.desc)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="faint small">
                {t(
                  "Tap a sound to hear it. Real recordings (CC0): wood, felt, plastic and a quiet UI tick.",
                )}
              </span>
            </div>
          </>
        ),
      },
      {
        id: "music",
        cat: "audio",
        title: t("Music"),
        terms: [t("Lobby music (off in games and puzzles)"), t("Music volume")],
        el: (
          <>
            <span className="label">{t("Music")}</span>
            <Switch
              label={t("Lobby music (off in games and puzzles)")}
              checked={s.music}
              onChange={(v) => set({ music: v })}
            />
            <div className="row">
              <span style={{ width: 70 }} className="muted">
                {t("Volume")}
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={s.musicVolume}
                disabled={!s.music}
                aria-label={t("Music volume")}
                onChange={(e) => set({ musicVolume: Number(e.target.value) })}
              />
            </div>
            <span className="faint small">
              {t(
                "Calm piano tracks by Kevin MacLeod. They play only on Home and fade out as soon as you open anything else.",
              )}
            </span>
          </>
        ),
      },
      // ------------------------------------------------------------ Gameplay
      {
        id: "moves",
        cat: "gameplay",
        title: t("Moves"),
        terms: [t("Always promote to queen"), t("Premoves in puzzles")],
        el: (
          <div className="col" style={{ gap: 0 }}>
            <Switch
              label={t("Always promote to queen")}
              checked={s.autoQueen}
              onChange={(v) => set({ autoQueen: v })}
            />
            <Switch
              label={t("Premoves in puzzles")}
              checked={s.puzzlePremoves}
              onChange={(v) => set({ puzzlePremoves: v })}
            />
            <span className="faint small">
              {t(
                "Premoves: while the opponent thinks, play your next moves ahead; they turn red and play one per reply. Right-click, or tap an empty square, to clear them.",
              )}
            </span>
          </div>
        ),
      },
      {
        id: "sev",
        cat: "gameplay",
        title: t("Sev"),
        terms: [
          t("Bot thinking speed (untimed games)"),
          t("My rating vs Sev"),
          "chess.com",
          t("How well do you play chess?"),
        ],
        el: (
          <>
            <div className="col">
              <span className="label">{t("How well do you play chess?")}</span>
              <SkillButtons value={play.skill} onPick={setSkill} />
            </div>
            <div className="col">
              <span className="label">
                {t("Bot thinking speed (untimed games)")}
              </span>
              <Seg
                value={s.botSpeed}
                options={[
                  { value: "instant", label: t("Instant") },
                  { value: "fast", label: t("Fast") },
                  { value: "normal", label: t("Natural") },
                  { value: "realistic", label: t("Realistic") },
                ]}
                onChange={(v) => set({ botSpeed: v })}
              />
            </div>
            <div className="col">
              <span className="label">{t("My rating vs Sev")}</span>
              {s.chessComUser ? (
                <>
                  <Seg
                    value={s.chessComRating ?? "rapid"}
                    options={[
                      { value: "rapid", label: t("Rapid") },
                      { value: "blitz", label: t("Blitz") },
                      { value: "bullet", label: t("Bullet") },
                    ]}
                    onChange={(v) => set({ chessComRating: v })}
                  />
                  <span className="faint small">
                    {t(
                      "Your chess.com rating counts as your rating against Sev (refreshed every time the app opens).",
                    )}
                  </span>
                </>
              ) : (
                <span className="faint small">
                  {t(
                    "From your rated games against Sev. Link chess.com (Review > Import) to use your chess.com rating instead.",
                  )}
                </span>
              )}
            </div>
          </>
        ),
      },
      // ------------------------------------------------------------ Engine and analysis
      {
        id: "review",
        cat: "engine",
        title: t("Game review strength"),
        terms: ["Stockfish"],
        el: (
          <div className="col">
            <Seg
              value={s.reviewDepth}
              options={[
                { value: 11, label: t("Fast") },
                { value: 14, label: t("Normal") },
                { value: 16, label: t("Strong") },
                { value: 22, label: t("Deep") },
              ]}
              onChange={(v) => set({ reviewDepth: v })}
            />
            <span className="faint small">
              {t(
                "Stronger is more accurate but slower. Each position gets a fixed amount of engine work, so reviewing the same game twice gives the same result.",
              )}
            </span>
          </div>
        ),
      },
      {
        id: "lines",
        cat: "engine",
        title: t("Engine lines"),
        terms: [t("Analysis")],
        el: (
          <>
            <Seg
              value={s.analysisLines}
              options={[1, 2, 3, 4, 5].map((n) => ({
                value: n,
                label: String(n),
              }))}
              onChange={(v) => set({ analysisLines: v })}
            />
            <span className="faint small">
              {t("How many best moves the engine shows in Analysis.")}
            </span>
          </>
        ),
      },
      {
        id: "phone-engine",
        cat: "engine",
        title: t("Engine on this phone"),
        terms: [t("Full (99 MB)"), t("Small built-in")],
        // v1.7.4: phones use the small net by default; the 99 MB download is offered only on Wi-Fi (or if already chosen)
        hidden: !(
          isPhoneWeb() &&
          (onWifi() !== false || s.phoneEngine === "full")
        ),
        el: (
          <div className="col">
            <div className="col">
              <Seg
                value={s.phoneEngine === "full" ? "full" : "lite"}
                options={[
                  { value: "full", label: t("Full (99 MB)") },
                  { value: "lite", label: t("Small built-in") },
                ]}
                onChange={(v) => set({ phoneEngine: v })}
              />
              <span className="faint small">
                {t(
                  "The full engine gives the best reviews. Download it on Wi-Fi only.",
                )}
              </span>
            </div>
          </div>
        ),
      },
      // ------------------------------------------------------------ Data and privacy
      {
        id: "data",
        cat: "data",
        title: t("Your data"),
        terms: [
          t("Export my data"),
          t("Import my data"),
          t("Copy as text"),
          t("Paste backup text"),
        ],
        el: (
          <>
            <div className="muted small">
              {t(
                "Your games, reviews, puzzle rating, course progress, achievements and settings are saved on this device only. Export them to a file and import it on your phone, PC, the website or the apps to carry your progress over.",
              )}
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              <button
                className="btn primary"
                onClick={() =>
                  downloadText(
                    backupFilename(),
                    backupJson(),
                    "application/json",
                  )
                }
              >
                <Icon.download /> {t("Export my data")}
              </button>
              <button className="btn" onClick={() => fileRef.current?.click()}>
                <Icon.import /> {t("Import my data")}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) tryImport(await f.text());
                }}
              />
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              <button
                className="btn small-btn"
                onClick={() =>
                  copyText(backupJson(), t("Backup copied to clipboard"))
                }
              >
                <Icon.copy /> {t("Copy as text")}
              </button>
              <button
                className="btn small-btn"
                onClick={() => {
                  setPasteText("");
                  setImportError(null);
                  setPasteOpen(true);
                }}
              >
                {t("Paste backup text")}
              </button>
            </div>
            {importError && !pasteOpen && (
              <div className="error">{importError}</div>
            )}
          </>
        ),
      },
      {
        id: "privacy",
        cat: "data",
        title: t("Privacy"),
        terms: [
          t("Privacy policy"),
          t("Terms of use"),
          t("Legal notice"),
          t("Sync"),
        ],
        el: (
          <>
            <span className="muted small">
              {acc.user
                ? t("Signed in: your progress syncs to your account.")
                : t("Everything is stored locally on this device.")}
            </span>
            <LegalLinks />
          </>
        ),
      },
      {
        id: "reset",
        cat: "data",
        title: t("Reset all data"),
        terms: [t("Delete everything")],
        el: (
          <div>
            <button
              className="btn danger"
              onClick={() => setConfirmReset(true)}
            >
              {t("Reset all data")}
            </button>
          </div>
        ),
      },
      // ------------------------------------------------------------ About
      {
        id: "about",
        cat: "about",
        title: t("About"),
        terms: ["Stockfish", "Maia", APP_VERSION],
        el: (
          <>
            <div className="muted small" style={{ lineHeight: 1.7 }}>
              <b style={{ color: "var(--text)" }}>Chess 67</b>{" "}
              {t("v{APP_VERSION}, a personal chess trainer. Website:", {
                APP_VERSION,
              })}
              <a href={WEBSITE} target="_blank" rel="noreferrer">
                {/* i18n-ignore */ "chess-67.pages.dev"}
              </a>
              {!isNativeApp && (
                <>
                  {" · "}
                  <button className="link-btn" onClick={() => navigate("more", { section: "download" })}>
                    {t("Download the app")}
                  </button>
                </>
              )}
              <br />
              {t(
                "Engine: Stockfish 19 by the Stockfish developers, GPLv3 (source: github.com/official-stockfish/Stockfish). Desktop app: the native build with its full network; website and Android: the WebAssembly build (stockfish.js by Nathan Rugg / Chess.com).",
              )}
              <br />
              {t(
                "Human bots: Maia chess networks by the CSSLab, University of Toronto (GPLv3, source: github.com/CSSLab/maia-chess).",
              )}
              <br />
              {t("Play on Lichess uses the free Lichess API. Thanks to")}{" "}
              <a href="https://lichess.org" target="_blank" rel="noreferrer">
                {/* i18n-ignore */ "lichess.org"}
              </a>
              {t(", a free and open-source chess server. Chess 67 is not affiliated with Lichess.")}
              <br />
              {t("Puzzles & opening names: lichess.org open database (CC0).")}
              <br />
              {t("Pieces (via lichess.org):")}{" "}
              {PIECE_SETS.filter((p) => p.credit !== "original Chess 67 design")
                .map((p) => `${p.name} (${p.credit})`)
                .join("; ")}
              . {t("Chess 67, Walnut, Slate and Punch are our own sets. Board: chessground (GPLv3).")}
              <br />
              {t(
                "Sounds: recordings from Freesound by Amatsuuu, JJTaynos, MattyCauldron, taure, IENBA and DesignDean (all CC0); Glass and Woodblock are synthesized by Chess 67.",
              )}
              <br />
              {t(
                "Type: Sofia Sans by Lettersoup and Source Sans 3 by Adobe (SIL Open Font License 1.1).",
              )}
              <br />
              {t(
                "Sev and Coach Ellis: original cartoon portraits drawn for Chess 67 in the spirit of Open Peeps by Pablo Stanley (CC0).",
              )}
              <br />
              {t("Music:")}
              {MUSIC_TRACKS.map((tt) => (
                <span key={tt.file} className="credit-line">
                  {musicCredit(tt.title)},{" "}
                  <a
                    href="http://creativecommons.org/licenses/by/4.0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {
                      /* i18n-ignore */ "http://creativecommons.org/licenses/by/4.0/"
                    }
                  </a>
                </span>
              ))}
              <br />
              {t("All licences: LICENSES.md in the source code.")}
            </div>
          </>
        ),
      },
      {
        id: "install",
        cat: "about",
        title: t("Install"),
        terms: [t("Install Chess 67"), t("Add to Home Screen")],
        hidden: !(
          !isNativeApp &&
          !isStandalone() &&
          (isIOS || canPromptInstall())
        ),
        el: (
          <>
            {isIOS ? (
              <div className="muted small">
                {t("In Safari, tap")}{" "}
                <b style={{ color: "var(--text)" }}>{t("Share")}</b>
                {t(", then")}{" "}
                <b style={{ color: "var(--text)" }}>
                  {t("Add to Home Screen")}
                </b>
                {t(
                  ". Chess 67 then opens full screen like an app and works offline.",
                )}
              </div>
            ) : (
              <div>
                <button
                  className="btn primary"
                  onClick={async () => {
                    if (await promptInstall()) toast(t("Chess 67 installed"));
                    setInstallTick((n) => n + 1);
                  }}
                >
                  <Icon.download /> {t("Install Chess 67")}
                </button>
              </div>
            )}
          </>
        ),
      },
    ] as Card[]
  ).filter((c) => !c.hidden);

  const q = query.trim().toLowerCase();
  const found = q
    ? cards.filter((c) =>
        [c.title, ...c.terms].some((x) => x.toLowerCase().includes(q)),
      )
    : null;
  const catName = (c: CatId) => CATS.find((x) => x.id === c)!.name;
  const shownCats = CATS.filter((c) => cards.some((x) => x.cat === c.id));
  const current = cat && shownCats.some((c) => c.id === cat) ? cat : null;
  const renderCard = (c: Card) => (
    <div key={c.id} className="card col set-card" style={{ gap: 12 }} id={c.id}>
      <h2>{c.title}</h2>
      {c.el}
    </div>
  );
  const preview = (
    <div className="card settings-preview">
      <span className="label">{t("Preview")}</span>
      <div style={{ width: "100%", aspectRatio: "1", marginTop: 10 }}>
        <Board
          fen={PREVIEW_FEN}
          orientation="white"
          movable="both"
          lastMove={["d1", "h5"]}
        />
      </div>
    </div>
  );
  const search = (
    <label className="set-search">
      <Icon.search />
      <input
        type="search"
        value={query}
        placeholder={t("Search settings")}
        aria-label={t("Search settings")}
        onChange={(e) => setQuery(e.target.value)}
      />
    </label>
  );
  const results = found && (
    <div className="col" style={{ gap: 16 }}>
      {!found.length && (
        <div className="card muted">
          {t('No settings match "{q}".', { q: query.trim() })}
        </div>
      )}
      {shownCats
        .filter((c) => found.some((x) => x.cat === c.id))
        .map((c) => (
          <div key={c.id} className="col" style={{ gap: 10 }}>
            <span className="label">{c.name}</span>
            {found.filter((x) => x.cat === c.id).map(renderCard)}
          </div>
        ))}
    </div>
  );
  const catList = (
    <nav className="set-cats" aria-label={t("Settings")}>
      {shownCats.map((c) => {
        const Ico = CatIcon[c.id];
        return (
          <button
            key={c.id}
            className={`set-cat${!mobile && current === c.id && !q ? " on" : ""}`}
            aria-current={!mobile && current === c.id ? "page" : undefined}
            onClick={() => openCat(c.id)}
          >
            <span className="set-cat-ico">
              <Ico />
            </span>
            <span
              className="col grow"
              style={{ gap: 0, minWidth: 0, textAlign: "start" }}
            >
              <b>{c.name}</b>
              {mobile && <span className="faint small ellipsis">{c.sub}</span>}
            </span>
            {mobile && (
              <span className="set-cat-go" aria-hidden>
                <Icon.next />
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="page settings-page">
      {mobile && current && !q ? (
        <div className="set-back-row">
          <button
            className="btn set-back"
            onClick={() => openCat(null)}
            aria-label={t("Back to Settings")}
          >
            <Icon.prev /> {t("Settings")}
          </button>
        </div>
      ) : null}
      <h1>
        <span className="mark">
          {mobile && current && !q ? catName(current) : t("Settings")}
        </span>
      </h1>

      {mobile ? (
        <div className="col" style={{ gap: 16 }}>
          {!current && search}
          {q ? (
            results
          ) : current ? (
            <>
              {current === "custom" && preview}
              {cards.filter((c) => c.cat === current).map(renderCard)}
            </>
          ) : (
            catList
          )}
        </div>
      ) : (
        <div className="set-layout">
          <div className="col set-side" style={{ gap: 12 }}>
            {search}
            {catList}
          </div>
          <div
            className={`set-main${current === "custom" && !q ? " with-preview" : ""}`}
          >
            {q ? (
              results
            ) : (
              <>
                <div className="col" style={{ gap: 16, minWidth: 0 }}>
                  {cards.filter((c) => c.cat === current).map(renderCard)}
                </div>
                {current === "custom" && preview}
              </>
            )}
          </div>
        </div>
      )}

      {pasteOpen && (
        <Modal onClose={() => setPasteOpen(false)} width={440}>
          <div className="col" style={{ gap: 12 }}>
            <h2>{t("Paste backup text")}</h2>
            <textarea
              rows={6}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={/* i18n-ignore */ '{"app":"chess67", ...}'}
            />
            {importError && <div className="error">{importError}</div>}
            <div className="row">
              <button
                className="btn grow"
                onClick={async () => {
                  const tt = await readClipboard();
                  if (tt != null) setPasteText(tt);
                  else
                    toast(
                      matchMedia("(pointer: coarse)").matches
                        ? t("Long-press the box and tap Paste")
                        : t("Press Ctrl+V in the box to paste"),
                    );
                }}
              >
                <Icon.copy /> {t("Paste")}
              </button>
              <button
                className="btn grow primary"
                disabled={!pasteText.trim()}
                onClick={() => tryImport(pasteText)}
              >
                {t("Continue")}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {pending && (
        <Modal onClose={() => setPending(null)} width={400}>
          <div className="col" style={{ gap: 14 }}>
            <h2>{t("Replace data on this device?")}</h2>
            <div className="muted">
              {t(
                "The backup has {describeBackup}. It replaces everything Chess 67 has saved on this device. Export first if you want to keep it.",
                { describeBackup: describeBackup(pending) },
              )}
            </div>
            <div className="row">
              <button className="btn grow" onClick={() => setPending(null)}>
                {t("Cancel")}
              </button>
              <button
                className="btn grow primary"
                onClick={() => {
                  restoreBackup(pending);
                  setPending(null);
                  toast(t("Data imported"));
                  setTimeout(() => location.reload(), 600);
                }}
              >
                {t("Import")}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {pendingLanguage && (
        <Modal onClose={() => setPendingLanguage(null)} width={380}>
          <div className="col" style={{ gap: 14 }}>
            <h2>
              {t("Change the language to {language}?", {
                language: LANGUAGES.find((l) => l.code === pendingLanguage)?.name ?? t("Match device"),
              })}
            </h2>
            <div className="row">
              <button className="btn grow" onClick={() => setPendingLanguage(null)}>
                {t("Cancel")}
              </button>
              <button
                className="btn grow primary"
                onClick={() => {
                  set({ language: pendingLanguage });
                  setPendingLanguage(null);
                  // the interface is built in the chosen language when the app starts
                  setTimeout(() => location.reload(), 60);
                }}
              >
                {t("Change")}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {confirmReset && (
        <Modal onClose={() => setConfirmReset(false)} width={380}>
          <div className="col" style={{ gap: 14 }}>
            <h2>{t("Reset all data?")}</h2>
            <div className="muted">
              {t(
                "This deletes your saved games, reviews, puzzle rating and settings. This can't be undone.",
              )}
            </div>
            <div className="row">
              <button
                className="btn grow"
                onClick={() => setConfirmReset(false)}
              >
                {t("Cancel")}
              </button>
              <button
                className="btn grow danger"
                onClick={() => {
                  Object.keys(localStorage)
                    .filter((k) => k.startsWith("c67:"))
                    .forEach((k) => localStorage.removeItem(k));
                  toast(t("All data reset"));
                  setTimeout(() => location.reload(), 600);
                }}
              >
                {t("Delete everything")}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/** v1.8.2: the name saves 300 ms after typing stops, on blur and when the page closes (nothing is lost) */
function NameInput(props: { value: string; onSave: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const { value, onSave, ...rest } = props;
  const [v, setV] = useState(value);
  const latest = useRef(v);
  const timer = useRef<number | undefined>(undefined);
  const flush = () => {
    clearTimeout(timer.current);
    if (latest.current !== settingsStore.get().displayName) onSave(latest.current);
  };
  useEffect(() => {
    if (document.activeElement?.getAttribute("name") !== "displayName") setV(value);
  }, [value]);
  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <input
      {...rest}
      name="displayName"
      value={v}
      onChange={(e) => {
        setV(e.target.value);
        latest.current = e.target.value;
        clearTimeout(timer.current);
        timer.current = window.setTimeout(flush, 300);
      }}
      onBlur={flush}
    />
  );
}
