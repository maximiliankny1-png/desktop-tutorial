// Warm wooden board sounds, synthesised (no audio files).
//
// A wooden piece set down on a wooden board is mostly: a very short contact
// transient (felt/wood on wood), the board's low "body" thump, and a couple of
// short-lived wooden resonances. We model that with a filtered noise burst plus
// a few exponentially decaying sine "modes" (modal synthesis), with a little
// random variation so repeated moves never sound identical.
import { settingsStore } from "./store.ts";

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let master: GainNode | null = null;

function ac(): AudioContext | null {
  if (!settingsStore.get().sound) return null;
  try {
    if (!ctx) {
      ctx = new AudioContext();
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
    if (ctx.state === "suspended") void ctx.resume();
    master!.gain.value = settingsStore.get().volume * 1.4;
    return ctx;
  } catch {
    return null;
  }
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
      knock(c, t, 1, 1);
      break;
    case "capture":
      clack(c, t, 1);
      knock(c, t + 0.028, 1.35, 0.92);
      break;
    case "castle":
      knock(c, t, 1.05, 0.96); // king
      knock(c, t + 0.085, 0.95, 1.04); // rook
      break;
    case "check":
      // a firm, slightly brighter placement with a second small tap
      knock(c, t, 1.25, 1.08);
      clack(c, t + 0.004, 0.45);
      knock(c, t + 0.11, 0.45, 1.25);
      break;
    case "promote":
      knock(c, t, 1.1, 1);
      bar(c, t + 0.06, 784, 0.18, 0.12);
      break;
    case "start":
      knock(c, t, 0.8, 1.05);
      knock(c, t + 0.12, 0.8, 1.15);
      break;
    case "end":
      // pieces being swept together: three settling knocks, then the board's low body
      knock(c, t, 1.2, 0.95);
      knock(c, t + 0.1, 0.9, 0.88);
      knock(c, t + 0.19, 0.7, 0.8);
      mode(c, t + 0.19, 110, 0.12, 0.45);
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
