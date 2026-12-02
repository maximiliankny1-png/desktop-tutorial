import { useState } from "react";
import { Icon } from "../components/icons.tsx";
import Board from "../components/Board.tsx";
import { Seg, Switch, Modal } from "../components/common.tsx";
import { BOARD_THEMES, PIECE_SETS, settingsStore, useSettings } from "../lib/store.ts";
import { DEFAULT_SOUND_SET, SOUND_SETS, playSound, previewSoundSet } from "../lib/sound.ts";
import { toast } from "../lib/toast.ts";

const PREVIEW_FEN = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";

export default function Settings() {
  const s = useSettings();
  const set = settingsStore.set;
  const [confirmReset, setConfirmReset] = useState(false);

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
              <span className="faint small">Tap a sound to hear it. Real recordings of wooden pieces (CC0).</span>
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

          <div className="card col" style={{ gap: 10 }}>
            <h2>About</h2>
            <div className="muted small" style={{ lineHeight: 1.7 }}>
              <b style={{ color: "var(--text)" }}>Chess 67</b> v1.2.2, a personal chess trainer.
              <br />
              Engine: Stockfish 18 (lite WASM build by Nathan Rugg / Chess.com, GPLv3).
              <br />
              Human bots: Maia chess networks by the CSSLab, University of Toronto (GPLv3).
              <br />
              Puzzles & opening names: lichess.org open database (CC0).
              <br />
              Pieces: Staunty and Maestro by sadsnake1 (CC BY-NC-SA 4.0), Classic by Colin M.L. Burnett (GPLv2+), via lichess.org; Chess 67
              original set. Board: chessground (GPLv3).
              <br />
              Sounds: real wooden-piece recordings from Freesound by Amatsuuu, JJTaynos, MattyCauldron and taure (all CC0).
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
