import { MeAvatar } from "../App.tsx";
import { useEffect, useRef, useState } from "react";
import { isPhoneWeb, onWifi } from "../engines/stockfish.ts";
import { Icon } from "../components/icons.tsx";
import Board from "../components/Board.tsx";
import { Seg, Switch, Modal } from "../components/common.tsx";
import { APPEARANCES, BOARD_THEMES, PIECE_SETS, settingsStore, useSettings } from "../lib/store.ts";
import { DEFAULT_SOUND_SET, SOUND_SETS, playSound, previewSoundSet } from "../lib/sound.ts";
import { MUSIC_TRACKS, musicCredit } from "../lib/music.ts";
import { copyText, downloadText, readClipboard, toast } from "../lib/toast.ts";
import { APP_VERSION, WEBSITE, canPromptInstall, isIOS, isNativeApp, isStandalone, onInstallAvailable, promptInstall } from "../lib/platform.ts";
import { backupFilename, backupJson, describeBackup, parseBackup, restoreBackup, type Backup } from "../lib/backup.ts";
import { LANGUAGES, t } from "../lib/i18n.ts";
import { useAccount } from "../lib/account.ts";
import { ONLINE } from "../lib/supa.ts";
import { navigate } from "../lib/nav.ts";
import { LegalLinks } from "./Account.tsx";
import { PlayerAvatar } from "../components/OnlineBits.tsx";

const PREVIEW_FEN = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";

/** A picture file -> a centred square JPEG data URL (small enough for localStorage). */
function squareJpeg(file: File, size: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      if (!g || !side) return reject(new Error("no image"));
      g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    img.src = url;
  });
}

export default function Settings(props: { section?: string }) {
  const s = useSettings();
  const acc = useAccount();
  const set = settingsStore.set;
  const [confirmReset, setConfirmReset] = useState(false);
  const [pending, setPending] = useState<Backup | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [, setInstallTick] = useState(0);
  useEffect(() => onInstallAvailable(() => setInstallTick((n) => n + 1)), []);
  // More > About opens Settings at its About card
  useEffect(() => {
    if (props.section) document.getElementById(props.section)?.scrollIntoView({ block: "start" });
  }, [props.section]);

  const tryImport = (text: string) => {
    try {
      setPending(parseBackup(text));
      setImportError(null);
      setPasteOpen(false);
    } catch (e) {
      setImportError((e as Error).message);
    }
  };

  return (
    <div className="page">
      <h1>
        <span className="mark">{t("Settings")}</span>
      </h1>
      <div className="muted" style={{ marginBottom: 20 }}>
        {t("Everything is stored locally on this device.")}
      </div>

      <div className="settings-layout">
        <div className="col" style={{ gap: 16 }}>
          {ONLINE && (
            <div className="card col" style={{ gap: 10 }} id="account">
              <h2>{t("Account")}</h2>
              {acc.user ? (
                <div className="row" style={{ gap: 12 }}>
                  <PlayerAvatar id={acc.profile?.avatar} size={44} />
                  <span className="grow col" style={{ gap: 0, minWidth: 0 }}>
                    <b className="ellipsis">{acc.profile?.username}</b>
                    <span className="faint small">{t("Signed in: your progress syncs to your account.")}</span>
                  </span>
                  <button className="btn" onClick={() => navigate("account")}>
                    {t("Manage")}
                  </button>
                </div>
              ) : (
                <>
                  <span className="muted small">{t("Optional: an account adds friends, online games and sync between your devices.")}</span>
                  <div className="row" style={{ gap: 8 }}>
                    <button className="btn primary grow" onClick={() => navigate("account", { mode: "signup" })}>
                      {t("Create account")}
                    </button>
                    <button className="btn grow" onClick={() => navigate("account")}>
                      {t("Sign in")}
                    </button>
                  </div>
                </>
              )}
              <LegalLinks />
            </div>
          )}
          <div className="card col" style={{ gap: 14 }} id="profile">
            <h2>{t("Profile")}</h2>
            <div className="profile-row">
              <MeAvatar size={72} />
              <div className="col grow" style={{ gap: 8, minWidth: 200 }}>
                <label className="col" style={{ gap: 4 }}>
                  <span className="label">{t("Your name")}</span>
                  <input
                    type="text"
                    maxLength={24}
                    placeholder={t("You")}
                    value={s.displayName}
                    onChange={(e) => set({ displayName: e.target.value })}
                  />
                </label>
                <div className="row wrap" style={{ gap: 8 }}>
                  <label className="btn">
                    {s.avatarImage ? t("Change picture") : t("Upload a picture")}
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
                          toast(t("That picture couldn't be read. Try a JPG or PNG."));
                        }
                      }}
                    />
                  </label>
                  {s.avatarImage && (
                    <button className="btn" onClick={() => set({ avatarImage: "" })}>
                      {t("Remove picture")}
                    </button>
                  )}
                </div>
                <span className="faint small">{t("Shown on your player bar and at the top. Stays on this device (and in your data export).")}</span>
              </div>
            </div>
          </div>
          <div className="card col" style={{ gap: 14 }}>
            <h2>{t("Board")}</h2>
            <div className="theme-grid">
              {BOARD_THEMES.map((tt) => (
                <div
                  key={tt.id}
                  className={`theme-swatch ${s.boardTheme === tt.id ? "on" : ""}`}
                  onClick={() => set({ boardTheme: tt.id })}
                  style={{ "--light": tt.light, "--dark": tt.dark } as React.CSSProperties}
                >
                  <div className="mini" />
                  {t(tt.name)}
                </div>
              ))}
              <div
                className={`theme-swatch ${s.boardTheme === "custom" ? "on" : ""}`}
                onClick={() => set({ boardTheme: "custom" })}
                style={{ "--light": s.customLight, "--dark": s.customDark } as React.CSSProperties}
              >
                <div className="mini" />
                {t("Custom")}
              </div>
            </div>
            {s.boardTheme === "custom" && (
              <div className="row" style={{ gap: 20 }}>
                <label className="row">
                  <input type="color" value={s.customLight} onChange={(e) => set({ customLight: e.target.value })} />
                  {t("Light squares")}
                </label>
                <label className="row">
                  <input type="color" value={s.customDark} onChange={(e) => set({ customDark: e.target.value })} />
                  {t("Dark squares")}
                </label>
              </div>
            )}
            <div className="col" style={{ gap: 8 }}>
              <span className="label">{t("Pieces")}</span>
              <div className="piece-row" role="radiogroup" aria-label={t("Piece set")}>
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
            </div>
            <div className="col" style={{ gap: 0 }}>
              <Switch label={t("Show coordinates")} checked={s.coordinates} onChange={(v) => set({ coordinates: v })} />
              <Switch label={t("Show legal moves")} checked={s.showDests} onChange={(v) => set({ showDests: v })} />
              <Switch label={t("Highlight last move")} checked={s.highlightLastMove} onChange={(v) => set({ highlightLastMove: v })} />
              <Switch label={t("Piece animation")} checked={s.animation} onChange={(v) => set({ animation: v })} />
              <Switch label={t("Always promote to queen")} checked={s.autoQueen} onChange={(v) => set({ autoQueen: v })} />
              <Switch label={t("Premoves in puzzles")} checked={s.puzzlePremoves} onChange={(v) => set({ puzzlePremoves: v })} />
              <span className="faint small">
                {t("Premoves: while the opponent thinks, play your next moves ahead; they turn red and play one per reply. Right-click, or tap an empty square, to clear them.")}
              </span>
            </div>
          </div>

          <div className="card col" style={{ gap: 12 }}>
            <h2>{t("Appearance")}</h2>
            <div className="seg" role="radiogroup" aria-label={t("Appearance")}>
              {APPEARANCES.map((o) => (
                <button key={o.id} role="radio" aria-checked={s.appearance === o.id} className={s.appearance === o.id ? "on" : ""} onClick={() => set({ appearance: o.id })}>
                  {t(o.name)}
                </button>
              ))}
            </div>
          </div>

          <div className="card col" style={{ gap: 12 }}>
            <h2>{t("Language")}</h2>
            <select
              className="lang-select"
              aria-label={t("Language")}
              value={s.language || "auto"}
              onChange={(e) => {
                set({ language: e.target.value });
                // the interface is built in the chosen language when the app starts
                setTimeout(() => location.reload(), 60);
              }}
            >
              <option value="auto">{t("Match device")}</option>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} lang={l.code} dir={l.rtl ? "rtl" : "ltr"}>
                  {l.name}
                </option>
              ))}
            </select>
            <span className="faint small">
              {t("The interface only: courses, videos, opening names and notation stay as they are. The app reloads to switch.")}
            </span>
          </div>

          <div className="card col" style={{ gap: 12 }}>
            <h2>{t("Sound")}</h2>
            <Switch label={t("Move sounds")} checked={s.sound} onChange={(v) => set({ sound: v })} />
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
              <div className="sound-list" role="radiogroup" aria-label={t("Move sound")}>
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
                      <span className="col grow" style={{ gap: 0, minWidth: 0 }}>
                        <b>
                          {t(o.name)}
                          {o.id === DEFAULT_SOUND_SET && <span className="faint small"> {t("· default")}</span>}
                        </b>
                        <span className="faint small">{t(o.desc)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="faint small">{t("Tap a sound to hear it. Real recordings (CC0): wood, marble, plastic and a quiet UI tick.")}</span>
            </div>
            <div className="col" style={{ gap: 8 }}>
              <span className="label">{t("Music")}</span>
              <Switch label={t("Lobby music (off in games and puzzles)")} checked={s.music} onChange={(v) => set({ music: v })} />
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
              <span className="faint small">{t("Calm piano tracks by Kevin MacLeod. They play only on Home and fade out as soon as you open anything else.")}</span>
            </div>
          </div>

          <div className="card col" style={{ gap: 14 }}>
            <h2>{t("Engine & bots")}</h2>
            <div className="col">
              <span className="label">{t("Game review strength")}</span>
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
              <span className="faint small">{t("Stronger is more accurate but slower. Each position gets a fixed amount of engine work, so reviewing the same game twice gives the same result.")}</span>
            </div>
            {/* v1.7.4: phones use the small net by default; the 99 MB download is offered only on Wi-Fi (or if already chosen) */}
            {isPhoneWeb() && (onWifi() !== false || s.phoneEngine === "full") && (
              <div className="col">
                <span className="label">{t("Engine on this phone")}</span>
                <Seg
                  value={s.phoneEngine === "full" ? "full" : "lite"}
                  options={[
                    { value: "full", label: t("Full (99 MB)") },
                    { value: "lite", label: t("Small built-in") },
                  ]}
                  onChange={(v) => set({ phoneEngine: v })}
                />
                <span className="faint small">{t("The full engine gives the best reviews. Download it on Wi-Fi only.")}</span>
              </div>
            )}
            <div className="col">
              <span className="label">{t("Bot thinking speed (untimed games)")}</span>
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
                  <span className="faint small">{t("Your chess.com rating counts as your rating against Sev (refreshed every time the app opens).")}</span>
                </>
              ) : (
                <span className="faint small">{t("From your rated games against Sev. Link chess.com (Review > Import) to use your chess.com rating instead.")}</span>
              )}
            </div>
          </div>

          <div className="card col" style={{ gap: 12 }} id="data">
            <h2>{t("Data")}</h2>
            <div className="muted small">
              {t("Your games, reviews, puzzle rating, course progress, achievements and settings are saved on this device only. Export them to a file and import it on your phone, PC, the website or the apps to carry your progress over.")}
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              <button className="btn primary" onClick={() => downloadText(backupFilename(), backupJson(), "application/json")}>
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
              <button className="btn small-btn" onClick={() => copyText(backupJson(), t("Backup copied to clipboard"))}>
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
            {importError && !pasteOpen && <div className="error">{importError}</div>}
          </div>

          {!isNativeApp && !isStandalone() && (isIOS || canPromptInstall()) && (
            <div className="card col" style={{ gap: 10 }}>
              <h2>{t("Install")}</h2>
              {isIOS ? (
                <div className="muted small">
                  {t("In Safari, tap")} <b style={{ color: "var(--text)" }}>{t("Share")}</b>{t(", then")} <b style={{ color: "var(--text)" }}>{t("Add to Home Screen")}</b>{t(". Chess 67 then opens full screen like an app and works offline.")}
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
            </div>
          )}

          <div className="card col" style={{ gap: 10 }} id="about">
            <h2>{t("About")}</h2>
            <div className="muted small" style={{ lineHeight: 1.7 }}>
              <b style={{ color: "var(--text)" }}>Chess 67</b> {t("v{APP_VERSION}, a personal chess trainer. Website:", { APP_VERSION })}
              <a href={WEBSITE} target="_blank" rel="noreferrer">
                {/* i18n-ignore */ "chess-67.pages.dev"}
              </a>
              <br />
              {t("Engine: Stockfish 19 by the Stockfish developers, GPLv3 (source: github.com/official-stockfish/Stockfish). Desktop app: the native build with its full network; website and Android: the WebAssembly build (stockfish.js by Nathan Rugg / Chess.com).")}
              <br />
              {t("Human bots: Maia chess networks by the CSSLab, University of Toronto (GPLv3).")}
              <br />
              {t("Puzzles & opening names: lichess.org open database (CC0).")}
              <br />
              {t("Pieces (via lichess.org, unmodified):")} {PIECE_SETS.filter((p) => p.id !== "chess67").map((p) => `${p.name} (${p.credit})`).join("; ")}. {t("Chess 67 original set. Board: chessground (GPLv3).")}
              <br />
              {t("Sounds: recordings from Freesound by Amatsuuu, JJTaynos, MattyCauldron, taure, IENBA, loganzsound and DesignDean (all CC0).")}
              <br />
              {t("Type: Figtree by Erik Kennedy and Source Sans 3 by Adobe (SIL Open Font License 1.1).")}
              <br />
              {t("Sev and Coach Ellis: original cartoon portraits drawn for Chess 67 in the spirit of Open Peeps by Pablo Stanley (CC0).")}
              <br />
              {t("Music:")}
              {MUSIC_TRACKS.map((tt) => (
                <span key={tt.file} className="credit-line">
                  {musicCredit(tt.title)},{" "}
                  <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
                    {/* i18n-ignore */ "http://creativecommons.org/licenses/by/4.0/"}
                  </a>
                </span>
              ))}
            </div>
            <LegalLinks />
            <div>
              <button className="btn danger" onClick={() => setConfirmReset(true)}>
                {t("Reset all data")}
              </button>
            </div>
          </div>
        </div>

        <div className="card settings-preview">
          <span className="label">{t("Preview")}</span>
          <div style={{ width: "100%", aspectRatio: "1", marginTop: 10 }}>
            <Board fen={PREVIEW_FEN} orientation="white" movable="both" lastMove={["d1", "h5"]} />
          </div>
        </div>
      </div>

      {pasteOpen && (
        <Modal onClose={() => setPasteOpen(false)} width={440}>
          <div className="col" style={{ gap: 12 }}>
            <h2>{t("Paste backup text")}</h2>
            <textarea rows={6} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder={/* i18n-ignore */ '{"app":"chess67", ...}'} />
            {importError && <div className="error">{importError}</div>}
            <div className="row">
              <button
                className="btn grow"
                onClick={async () => {
                  const tt = await readClipboard();
                  if (tt != null) setPasteText(tt);
                  else toast(matchMedia("(pointer: coarse)").matches ? t("Long-press the box and tap Paste") : t("Press Ctrl+V in the box to paste"));
                }}
              >
                <Icon.copy /> {t("Paste")}
              </button>
              <button className="btn grow primary" disabled={!pasteText.trim()} onClick={() => tryImport(pasteText)}>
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
              {t("The backup has {describeBackup}. It replaces everything Chess 67 has saved on this device. Export first if you want to keep it.", { describeBackup: describeBackup(pending) })}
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

      {confirmReset && (
        <Modal onClose={() => setConfirmReset(false)} width={380}>
          <div className="col" style={{ gap: 14 }}>
            <h2>{t("Reset all data?")}</h2>
            <div className="muted">{t("This deletes your saved games, reviews, puzzle rating and settings. This can't be undone.")}</div>
            <div className="row">
              <button className="btn grow" onClick={() => setConfirmReset(false)}>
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
