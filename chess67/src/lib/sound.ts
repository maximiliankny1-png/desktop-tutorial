// Synthesised board sounds (no audio files needed).
import { settingsStore } from "./store.ts";

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (!settingsStore.get().sound) return null;
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function knock(c: AudioContext, t: number, freq: number, dur: number, gain: number) {
  const vol = settingsStore.get().volume;
  // noise burst through a band-pass: wooden "tock"
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
  const src = c.createBufferSource();
  src.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = 3.5;
  const g = c.createGain();
  g.gain.value = gain * vol;
  src.connect(bp).connect(g).connect(c.destination);
  src.start(t);

  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq / 2.2, t);
  osc.frequency.exponentialRampToValueAtTime(freq / 4, t + dur);
  const og = c.createGain();
  og.gain.setValueAtTime(gain * 0.5 * vol, t);
  og.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(og).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur);
}

function tone(c: AudioContext, t: number, freq: number, dur: number, gain: number, type: OscillatorType = "sine") {
  const vol = settingsStore.get().volume;
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain * vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export type SoundKind = "move" | "capture" | "check" | "castle" | "promote" | "end" | "start" | "correct" | "wrong" | "lowtime";

export function playSound(kind: SoundKind) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + 0.005;
  switch (kind) {
    case "move":
      knock(c, t, 1800, 0.07, 0.9);
      break;
    case "capture":
      knock(c, t, 1300, 0.09, 1.1);
      knock(c, t + 0.035, 2200, 0.06, 0.6);
      break;
    case "castle":
      knock(c, t, 1800, 0.07, 0.8);
      knock(c, t + 0.09, 1700, 0.07, 0.8);
      break;
    case "check":
      knock(c, t, 1600, 0.07, 0.9);
      tone(c, t + 0.02, 880, 0.18, 0.12, "triangle");
      break;
    case "promote":
      knock(c, t, 1800, 0.07, 0.8);
      tone(c, t + 0.03, 1046, 0.2, 0.1, "triangle");
      break;
    case "start":
      tone(c, t, 523, 0.15, 0.12);
      tone(c, t + 0.12, 784, 0.25, 0.12);
      break;
    case "end":
      tone(c, t, 784, 0.18, 0.12);
      tone(c, t + 0.15, 659, 0.18, 0.12);
      tone(c, t + 0.3, 523, 0.4, 0.12);
      break;
    case "correct":
      tone(c, t, 880, 0.12, 0.1, "triangle");
      tone(c, t + 0.09, 1318, 0.22, 0.1, "triangle");
      break;
    case "wrong":
      tone(c, t, 220, 0.25, 0.14, "sawtooth");
      break;
    case "lowtime":
      tone(c, t, 1200, 0.08, 0.08, "square");
      break;
  }
}

/** Pick the right sound for a chess.js move result. */
export function soundForMove(m: { flags: string; san: string }) {
  if (m.san.includes("#")) return playSound("check");
  if (m.san.includes("+")) return playSound("check");
  if (m.flags.includes("p")) return playSound("promote");
  if (m.flags.includes("k") || m.flags.includes("q")) return playSound("castle");
  if (m.flags.includes("c") || m.flags.includes("e")) return playSound("capture");
  playSound("move");
}
