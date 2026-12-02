import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/icons.tsx";
import Board from "../components/Board.tsx";
import { Seg, Switch, Modal } from "../components/common.tsx";
import { BOARD_THEMES, PIECE_SETS, settingsStore, useSettings } from "../lib/store.ts";
import { DEFAULT_SOUND_SET, SOUND_SETS, playSound, previewSoundSet } from "../lib/sound.ts";
import { MUSIC_TRACKS, musicCredit } from "../lib/music.ts";
import { copyText, downloadText, readClipboard, toast } from "../lib/toast.ts";
import { APP_VERSION, WEBSITE, canPromptInstall, isIOS, isNativeApp, isStandalone, onInstallAvailable, promptInstall } from "../lib/platform.ts";
import { backupFilename, backupJson, describeBackup, parseBackup, restoreBackup, type Backup } from "../lib/backup.ts";

const PREVIEW_FEN = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";

export default function Settings() {
  const s = useSettings();
  const set = settingsStore.set;
  const [confirmReset, setConfirmReset] = useState(false);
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

  return (
    <div className="page">
      <h1>Settings</h1>
      <div className="muted" style={{ marginBottom: 20 }}>
        Everything is stored locally on this device.
      </div>

      <div className="settings-layout">
        <div className="col" style={{ gap: 16 }}>
          <div className="card col" style={{ gap: 14 }}>
            <h2>Board</h2>
            <div className="theme-grid">
              {BOARD_THEMES.map((t) => (
                <div
                  key={t.id}
                  className={`theme-swatch ${s.boardTheme === t.id ? "on" : ""}`}
                  onClick={() => set({ boardTheme: t.id })}
                  style={{ "--light": t.light, "--dark": t.dark } as React.CSSProperties}
                >
                  <div className="mini" />
                  {t.name}
                </div>
              ))}
              <div
                className={`theme-swatch ${s.boardTheme === "custom" ? "on" : ""}`}
                onClick={() => set({ boardTheme: "custom" })}
                style={{ "--light": s.customLight, "--dark": s.customDark } as React.CSSProperties}
              >
                <div className="mini" />
                Custom
              </div>
            </div>
            {s.boardTheme === "custom" && (
              <div className="row" style={{ gap: 20 }}>
                <label className="row">
                  <input type="color" value={s.customLight} onChange={(e) => set({ customLight: e.target.value })} />
                  Light squares
                </label>
                <label className="row">
                  <input type="color" value={s.customDark} onChange={(e) => set({ customDark: e.target.value })} />
                  Dark squares
                </label>
              </div>
            )}
            <div className="col" style={{ gap: 8 }}>
              <span className="label">Pieces</span>
              <div className="piece-row" role="radiogroup" aria-label="Piece set">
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
              <Switch label="Show coordinates" checked={s.coordinates} onChange={(v) => set({ coordinates: v })} />
              <Switch label="Show legal moves" checked={s.showDests} onChange={(v) => set({ showDests: v })} />
              <Switch label="Highlight last move" checked={s.highlightLastMove} onChange={(v) => set({ highlightLastMove: v })} />
              <Switch label="Piece animation" checked={s.animation} onChange={(v) => set({ animation: v })} />
              <Switch label="Always promote to queen" checked={s.autoQueen} onChange={(v) => set({ autoQueen: v })} />
              <Switch label="Premoves in puzzles" checked={s.puzzlePremoves} onChange={(v) => set({ puzzlePremoves: v })} />
              <span className="faint small">
                Premoves: while the opponent thinks, play your next moves ahead; they turn red and play one per reply. Right-click, or tap an empty
                square, to clear them.
              </span>
            </div>
          </div>

          <div className="card col" style={{ gap: 12 }}>
            <h2>App theme</h2>
            <Seg
              value={s.appTheme ?? "dark"}
              options={[
                {
                  value: "light",
                  label: (
                    <span className="row" style={{ gap: 6 }}>
                      <Icon.sun /> Light
                    </span>
                  ),
                },
                {
                  value: "dark",
                  label: (
                    <span className="row" style={{ gap: 6 }}>
                      <Icon.moon /> Dark
                    </span>
                  ),
                },
              ]}
              onChange={(v) => set({ appTheme: v, themeChosen: true })}
            />
          </div>

          <div className="card col" style={{ gap: 12 }}>
            <h2>Sound</h2>
            <Switch label="Move sounds" checked={s.sound} onChange={(v) => set({ sound: v })} />
            <div className="row">
              <span style={{ width: 70 }} className="muted">
                Volume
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
              <span className="label">Move sound</span>
              <div className="sound-list" role="radiogroup" aria-label="Move sound">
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
                          {o.name}
                          {o.id === DEFAULT_SOUND_SET && <span className="faint small"> · default</span>}
                        </b>
                        <span className="faint small">{o.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="faint small">Tap a sound to hear it. Real recordings (CC0): wood, marble, plastic and a quiet UI tick.</span>
            </div>
            <div className="col" style={{ gap: 8 }}>
              <span className="label">Music</span>
              <Switch label="Music on the Home page" checked={s.music} onChange={(v) => set({ music: v })} />
              <div className="row">
                <span style={{ width: 70 }} className="muted">
                  Volume
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={s.musicVolume}
                  disabled={!s.music}
                  aria-label="Music volume"
                  onChange={(e) => set({ musicVolume: Number(e.target.value) })}
                />
              </div>
              <span className="faint small">Calm piano tracks by Kevin MacLeod. They play only on Home and fade out as soon as you open anything else.</span>
            </div>
          </div>

          <div className="card col" style={{ gap: 14 }}>
            <h2>Engine & bots</h2>
            <div className="col">
              <span className="label">Game review strength</span>
              <Seg
                value={s.reviewDepth}
                options={[
                  { value: 11, label: "Fast" },
                  { value: 14, label: "Normal" },
                  { value: 16, label: "Strong" },
                  { value: 22, label: "Deep" },
                ]}
                onChange={(v) => set({ reviewDepth: v })}
              />
              <span className="faint small">Stronger is more accurate but slower. Each position gets a fixed amount of engine work, so reviewing the same game twice gives the same result.</span>
            </div>
            <div className="col">
              <span className="label">Bot thinking speed (untimed games)</span>
              <Seg
                value={s.botSpeed}
                options={[
                  { value: "instant", label: "Instant" },
                  { value: "fast", label: "Fast" },
                  { value: "normal", label: "Natural" },
                  { value: "realistic", label: "Realistic" },
                ]}
                onChange={(v) => set({ botSpeed: v })}
              />
            </div>
          </div>

          <div className="card col" style={{ gap: 12 }} id="data">
            <h2>Data</h2>
            <div className="muted small">
              Your games, reviews, puzzle rating, course progress, achievements and settings are saved on this device only. Export them to a file and
              import it on your phone, PC, the website or the apps to carry your progress over.
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              <button className="btn primary" onClick={() => downloadText(backupFilename(), backupJson(), "application/json")}>
                <Icon.download /> Export my data
              </button>
              <button className="btn" onClick={() => fileRef.current?.click()}>
                <Icon.import /> Import my data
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
              <button className="btn small-btn" onClick={() => copyText(backupJson(), "Backup copied")}>
                <Icon.copy /> Copy as text
              </button>
              <button
                className="btn small-btn"
                onClick={() => {
                  setPasteText("");
                  setImportError(null);
                  setPasteOpen(true);
                }}
              >
                Paste backup text
              </button>
            </div>
            {importError && !pasteOpen && <div className="error">{importError}</div>}
          </div>

          {!isNativeApp && !isStandalone() && (isIOS || canPromptInstall()) && (
            <div className="card col" style={{ gap: 10 }}>
              <h2>Install</h2>
              {isIOS ? (
                <div className="muted small">
                  In Safari, tap <b style={{ color: "var(--text)" }}>Share</b>, then <b style={{ color: "var(--text)" }}>Add to Home Screen</b>. Chess 67 then
                  opens full screen like an app and works offline.
                </div>
              ) : (
                <div>
                  <button
                    className="btn primary"
                    onClick={async () => {
                      if (await promptInstall()) toast("Chess 67 installed");
                      setInstallTick((n) => n + 1);
                    }}
                  >
                    <Icon.download /> Install Chess 67
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="card col" style={{ gap: 10 }}>
            <h2>About</h2>
            <div className="muted small" style={{ lineHeight: 1.7 }}>
              <b style={{ color: "var(--text)" }}>Chess 67</b> v{APP_VERSION}, a personal chess trainer. Website:{" "}
              <a href={WEBSITE} target="_blank" rel="noreferrer">
                chess-67.pages.dev
              </a>
              <br />
              Engine: Stockfish 18 (lite WASM build by Nathan Rugg / Chess.com, GPLv3).
              <br />
              Human bots: Maia chess networks by the CSSLab, University of Toronto (GPLv3).
              <br />
              Puzzles & opening names: lichess.org open database (CC0).
              <br />
              Pieces (via lichess.org): Staunty, Maestro, Cardinal, Fresca and Tatiana by sadsnake1, California by Jerry S. (CC BY-NC-SA
              4.0); Classic by Colin M.L. Burnett and Merida by Armando Hernandez Marroquin (GPLv2+); Pirouetti by pirouetti (AGPLv3+);
              Chess 67 original set. Board: chessground (GPLv3).
              <br />
              Sounds: recordings from Freesound by Amatsuuu, JJTaynos, MattyCauldron, taure, IENBA, loganzsound and DesignDean (all CC0).
              <br />
              Type: Archivo by Omnibus-Type and DSEG7 by keshikan (SIL Open Font License 1.1).
              <br />
              Music:
              {MUSIC_TRACKS.map((t) => (
                <span key={t.file} className="credit-line">
                  {musicCredit(t.title)},{" "}
                  <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
                    http://creativecommons.org/licenses/by/4.0/
                  </a>
                </span>
              ))}
            </div>
            <div>
              <button className="btn danger" onClick={() => setConfirmReset(true)}>
                Reset all data
              </button>
            </div>
          </div>
        </div>

        <div className="card settings-preview">
          <span className="label">Preview</span>
          <div style={{ width: "100%", aspectRatio: "1", marginTop: 10 }}>
            <Board fen={PREVIEW_FEN} orientation="white" movable="both" lastMove={["d1", "h5"]} />
          </div>
        </div>
      </div>

      {pasteOpen && (
        <Modal onClose={() => setPasteOpen(false)} width={440}>
          <div className="col" style={{ gap: 12 }}>
            <h2>Paste backup text</h2>
            <textarea rows={6} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder='{"app":"chess67", ...}' />
            {importError && <div className="error">{importError}</div>}
            <div className="row">
              <button
                className="btn grow"
                onClick={async () => {
                  const t = await readClipboard();
                  if (t != null) setPasteText(t);
                  else toast(matchMedia("(pointer: coarse)").matches ? "Long-press the box and tap Paste" : "Press Ctrl+V in the box to paste");
                }}
              >
                <Icon.copy /> Paste
              </button>
              <button className="btn grow primary" disabled={!pasteText.trim()} onClick={() => tryImport(pasteText)}>
                Continue
              </button>
            </div>
          </div>
        </Modal>
      )}

      {pending && (
        <Modal onClose={() => setPending(null)} width={400}>
          <div className="col" style={{ gap: 14 }}>
            <h2>Replace data on this device?</h2>
            <div className="muted">
              The backup has {describeBackup(pending)}. It replaces everything Chess 67 has saved on this device. Export first if you want to keep it.
            </div>
            <div className="row">
              <button className="btn grow" onClick={() => setPending(null)}>
                Cancel
              </button>
              <button
                className="btn grow primary"
                onClick={() => {
                  restoreBackup(pending);
                  setPending(null);
                  toast("Data imported");
                  setTimeout(() => location.reload(), 600);
                }}
              >
                Import
              </button>
            </div>
          </div>
        </Modal>
      )}

      {confirmReset && (
        <Modal onClose={() => setConfirmReset(false)} width={380}>
          <div className="col" style={{ gap: 14 }}>
            <h2>Reset all data?</h2>
            <div className="muted">This deletes your saved games, reviews, puzzle rating and settings. This can't be undone.</div>
            <div className="row">
              <button className="btn grow" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button
                className="btn grow danger"
                onClick={() => {
                  Object.keys(localStorage)
                    .filter((k) => k.startsWith("c67:"))
                    .forEach((k) => localStorage.removeItem(k));
                  toast("All data reset");
                  setTimeout(() => location.reload(), 600);
                }}
              >
                Delete everything
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
