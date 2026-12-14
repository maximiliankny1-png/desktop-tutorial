// Board sounds.
//
// Moves, captures, castling, check, game start and game end play real recordings of
// pieces on a board (wood, felt, plastic or a UI tick; CC0, see public/sounds/LICENSE.md). The small
// modal-synthesis knock below is only a fallback for the moment before the files have
// loaded; puzzle feedback ("correct"/"wrong") uses a soft wooden-bar tone.
import { settingsStore } from "./store.ts";
import { tx } from "./i18n.ts";

// --------------------------------------------------------------- recorded samples
/** Move-sound sets (public/sounds/<id>/). Each has move1-3, capture, check and castle. */
export const SOUND_SETS = [
  { id: "1_deep_thud", name: tx("Deep thud"), desc: tx("Heavy, low wooden thud") },
  { id: "2_crisp_tock", name: tx("Crisp tock"), desc: tx("Short, close, clear") },
  { id: "3_roomy_tock", name: tx("Roomy tock"), desc: tx("Same pieces, a little room") },
  { id: "4_soft_felt", name: tx("Soft felt"), desc: tx("Quiet, felt-bottomed pieces") },
  { id: "14_felt_board", name: tx("Felt on wood"), desc: tx("Soft, a touch brighter") },
  { id: "15_felt_cloth", name: tx("Felt on cloth"), desc: tx("Muffled, roll-up board") },
  { id: "16_felt_heavy", name: tx("Heavy felt"), desc: tx("Weighted pieces, deeper") },
  { id: "5_bright_click", name: tx("Bright click"), desc: tx("Light and clicky") },
  { id: "6_small_wood", name: tx("Small wood"), desc: tx("A light travel set") },
  { id: "8_soft_plastic", name: tx("Soft plastic"), desc: tx("Dull club-set plastic") },
  { id: "9_minimal_click", name: tx("Minimal click"), desc: tx("A quiet UI tick") },
  // v1.9.3: synthesized (design/sounds/options/make_v193.py); v1.10.0 kept these two, each with its own game-end sound
  { id: "10_glass", name: tx("Glass"), desc: tx("A clear glass tap"), ownEnd: true },
  { id: "11_woodblock", name: tx("Woodblock"), desc: tx("Hollow and snappy"), ownEnd: true },
] as const;
export const DEFAULT_SOUND_SET = "4_soft_felt"; // v1.8.4 default

const SET_FILES = ["move1", "move2", "move3", "capture", "check", "castle"] as const;
type SetSample = (typeof SET_FILES)[number] | "end";
/** shared by every set, with a small level trim in dB */
const SHARED = { start: 0, end: -1.5 } as const;
type SharedSample = keyof typeof SHARED;
type Sample = SetSample | SharedSample;

const setBuffers: Record<string, Partial<Record<SetSample, AudioBuffer>>> = {};
const sharedBuffers: Partial<Record<SharedSample, AudioBuffer>> = {};
const setLoads = new Map<string, Promise<void>>();
let sharedLoading = false;

function loadFile(c: AudioContext, url: string): Promise<AudioBuffer> {
  return fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    .then((b) => c.decodeAudioData(b));
}

/** load one set once; resolves when its files are decoded (failed files keep the synthesised fallback) */
function loadSet(c: AudioContext, id: string): Promise<void> {
  let p = setLoads.get(id);
  if (!p) {
    const bufs = (setBuffers[id] ??= {});
    const files: SetSample[] = [...SET_FILES, ...(SOUND_SETS.some((s) => s.id === id && "ownEnd" in s) ? (["end"] as const) : [])];
    p = Promise.all(
      files.map((n) =>
        loadFile(c, `/sounds/${id}/${n}.mp3`)
          .then((b) => {
            bufs[n] = b;
          })
          .catch(() => {}),
      ),
    ).then(() => {});
    setLoads.set(id, p);
  }
  return p;
}

function currentSet(): string {
  const id = settingsStore.get().moveSound;
  return SOUND_SETS.some((s) => s.id === id) ? id : DEFAULT_SOUND_SET;
}

function loadSamples(c: AudioContext) {
  if (!sharedLoading) {
    sharedLoading = true;
    for (const n of Object.keys(SHARED) as SharedSample[])
      loadFile(c, `/sounds/${n}.mp3`)
        .then((b) => {
          sharedBuffers[n] = b;
        })
        .catch(() => {});
  }
  void loadSet(c, currentSet());
}

/** play a recorded sample; returns false if it isn't loaded yet */
function sample(c: AudioContext, name: Sample, t: number, gainDb = 0, rate = 1, setId = currentSet()): boolean {
  const own = name === "end" ? setBuffers[setId]?.end : undefined;
  const shared = !own && (name === "start" || name === "end");
  const buf = own ?? (shared ? sharedBuffers[name as SharedSample] : setBuffers[setId]?.[name as SetSample]);
  if (!buf) return false;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = c.createGain();
  g.gain.value = 10 ** (((shared ? SHARED[name as SharedSample] : 0) + gainDb) / 20);
  src.connect(g).connect(master!);
  src.start(t);
  return true;
}

let lastMove = -1;
/** one of the three move recordings (never the same one twice in a row), with tiny pitch variation */
function moveSample(c: AudioContext, t: number, setId?: string): boolean {
  let i = Math.floor(Math.random() * 3);
  if (i === lastMove) i = (i + 1) % 3;
  lastMove = i;
  return sample(c, (["move1", "move2", "move3"] as const)[i], t, 0, 1 + (Math.random() * 2 - 1) * 0.025, setId);
}

/** Settings: let the user hear a set (a move, then a capture) when they pick it. */
export async function previewSoundSet(id: string) {
  const c = ac();
  if (!c) return;
  await loadSet(c, id);
  const t = c.currentTime + 0.01;
  moveSample(c, t, id);
  sample(c, "capture", t + 0.42, 0, 1, id);
}

/** Tests/diagnostics: which samples of a set decoded. */
export async function soundSetStatus(id: string): Promise<Record<string, boolean>> {
  const c = ac();
  if (!c) return {};
  await loadSet(c, id);
  return Object.fromEntries(SET_FILES.map((n) => [n, !!setBuffers[id]?.[n]]));
}

// load a newly chosen set straight away
settingsStore.subscribe(() => {
  if (ctx) void loadSet(ctx, currentSet());
});

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let master: GainNode | null = null;

/** the AudioContext if a tap has already created it (never creates one: before a gesture it would start suspended) */
export function existingAudioContext(): AudioContext | null {
  return ctx;
}

/** The one AudioContext of the app (board sounds and Home music), created on demand whatever the sound setting. */
export function sharedAudioContext(): AudioContext | null {
  try {
    if (!ctx) {
      // older iPhones (iOS < 14.5) only have the prefixed constructor
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // gentle bus compression keeps knocks round, never harsh
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 3;
      comp.attack.value = 0.002;
      comp.release.value = 0.12;
      master = ctx.createGain();
      master.connect(comp).connect(ctx.destination);
    }
    // iOS: "suspended" until a tap, "interrupted" after a call / app switch
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

let samplesLoading = false;
function ac(): AudioContext | null {
  if (!settingsStore.get().sound) return null;
  const c = sharedAudioContext();
  if (!c) return null;
  if (!samplesLoading) {
    samplesLoading = true;
    loadSamples(c);
  }
  master!.gain.value = settingsStore.get().volume * 1.4;
  return c;
}

/**
 * Call from a user gesture (tap, click, key). iOS Safari keeps Web Audio silent until it is resumed
 * inside a gesture, and only "unlocks" once a sound has started there, so play one silent frame.
 * Returns true once audio is running (or sound is off), so the caller can stop listening.
 */
export function unlockAudio(): boolean {
  const st = settingsStore.get();
  const c = st.sound ? ac() : st.music ? sharedAudioContext() : null;
  if (!c) return st.sound || st.music; // both off: keep listening for when one is turned on
  try {
    const b = c.createBuffer(1, 1, c.sampleRate);
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(c.destination);
    s.start(0);
  } catch {
    /* ignore */
  }
  return c.state === "running";
}

/** for automated tests: AudioContext state and which samples of the current set have loaded */
export function audioState() {
  const id = currentSet();
  return { state: ctx?.state ?? "none", set: id, loaded: Object.keys(setBuffers[id] ?? {}), shared: Object.keys(sharedBuffers) };
}

// iOS suspends audio when the app goes to the background; wake it again on return
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && ctx && ctx.state !== "running") void ctx.resume().catch(() => {});
  });
}

const vary = (x: number, amt = 0.05) => x * (1 + (Math.random() * 2 - 1) * amt);

/** Short damped sine (one wooden resonance). */
function mode(c: AudioContext, t: number, freq: number, decay: number, gain: number) {
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(freq * 1.015, t);
  o.frequency.exponentialRampToValueAtTime(freq, t + 0.02); // tiny pitch settle, like a real impact
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay * 5);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + decay * 5 + 0.02);
}

/** Contact transient: band-limited noise, a few milliseconds long. */
function contact(c: AudioContext, t: number, centre: number, q: number, dur: number, gain: number) {
  const src = c.createBufferSource();
  src.buffer = noise!;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = centre;
  bp.Q.value = q;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 4200; // wood is warm: cut the hiss
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(lp).connect(g).connect(master!);
  src.start(t, Math.random() * 0.15);
  src.stop(t + dur + 0.01);
}

/** One piece placed on the board. weight 0.6 (light) .. 1.4 (heavy). */
function knock(c: AudioContext, t: number, weight = 1, pitch = 1) {
  const p = vary(pitch, 0.04);
  const w = vary(weight, 0.08);
  contact(c, t, 1800 * p, 1.2, 0.012, 0.55 * w);
  mode(c, t, 165 * p, 0.045, 0.55 * w); // board body thump
  mode(c, t, 420 * p, 0.03, 0.42 * w); // main wooden knock
  mode(c, t, 980 * p, 0.018, 0.2 * w);
  mode(c, t, 1730 * p, 0.01, 0.08 * w);
}

/** Hard wood-on-wood clack (piece striking piece) for captures. */
function clack(c: AudioContext, t: number, gain = 1) {
  const p = vary(1, 0.05);
  contact(c, t, 2600 * p, 2.2, 0.009, 0.7 * gain);
  mode(c, t, 1220 * p, 0.012, 0.32 * gain);
  mode(c, t, 2150 * p, 0.008, 0.18 * gain);
  mode(c, t, 640 * p, 0.02, 0.22 * gain);
}

/** Marimba-like wooden bar (fundamental + 4x overtone), for puzzle feedback. */
function bar(c: AudioContext, t: number, freq: number, gain = 0.35, decay = 0.18) {
  mode(c, t, freq, decay, gain);
  mode(c, t, freq * 3.93, decay * 0.25, gain * 0.25);
  contact(c, t, freq * 2, 1.5, 0.006, gain * 0.25);
}

export type SoundKind = "move" | "capture" | "check" | "castle" | "promote" | "end" | "start" | "correct" | "wrong" | "lowtime";

export function playSound(kind: SoundKind) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + 0.004;
  switch (kind) {
    case "move":
      if (!moveSample(c, t)) knock(c, t, 1, 1);
      break;
    case "capture":
      if (!sample(c, "capture", t)) {
        clack(c, t, 1);
        knock(c, t + 0.028, 1.35, 0.92);
      }
      break;
    case "castle":
      if (!sample(c, "castle", t)) {
        knock(c, t, 1.05, 0.96); // king
        knock(c, t + 0.085, 0.95, 1.04); // rook
      }
      break;
    case "check":
      if (!sample(c, "check", t)) {
        knock(c, t, 1.25, 1.08);
        clack(c, t + 0.004, 0.45);
        knock(c, t + 0.11, 0.45, 1.25);
      }
      break;
    case "promote":
      if (!moveSample(c, t)) knock(c, t, 1.1, 1);
      bar(c, t + 0.07, 784, 0.14, 0.12);
      break;
    case "start":
      if (!sample(c, "start", t)) {
        knock(c, t, 0.8, 1.05);
        knock(c, t + 0.12, 0.8, 1.15);
      }
      break;
    case "end":
      if (!sample(c, "end", t)) {
        knock(c, t, 1.2, 0.95);
        knock(c, t + 0.1, 0.9, 0.88);
        knock(c, t + 0.19, 0.7, 0.8);
        mode(c, t + 0.19, 110, 0.12, 0.45);
      }
      break;
    case "correct":
      bar(c, t, 523, 0.3);
      bar(c, t + 0.1, 784, 0.32, 0.22);
      break;
    case "wrong":
      bar(c, t, 196, 0.38, 0.12);
      bar(c, t + 0.07, 185, 0.3, 0.12);
      break;
    case "lowtime":
      clack(c, t, 0.6);
      break;
  }
}

/** Pick the right sound for a chess.js move result. */
export function soundForMove(m: { flags: string; san: string }) {
  if (m.san.includes("+") || m.san.includes("#")) return playSound("check");
  if (m.flags.includes("p")) return playSound("promote");
  if (m.flags.includes("k") || m.flags.includes("q")) return playSound("castle");
  if (m.flags.includes("c") || m.flags.includes("e")) return playSound("capture");
  playSound("move");
}

// Create the audio context and start loading the recordings on the first tap/click,
// so even the first move of a session plays the real sound.
if (typeof window !== "undefined") {
  const warm = () => void ac();
  window.addEventListener("pointerdown", warm, { once: true, capture: true });
  window.addEventListener("keydown", warm, { once: true, capture: true });
}
