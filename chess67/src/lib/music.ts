// Lobby music (v1.4, everywhere since v1.7). Calm Kevin MacLeod tracks (CC BY 4.0, public/music/LICENSE.md) that
// play on every page except during an active game, in Puzzles and while a lesson video is open: they fade in over
// ~1 s after the first tap (browsers block autoplay) and fade out on switching, hiding the tab or backgrounding the app.
//
// Files are fetched only when music is about to play (not on the first visit) and the service worker keeps them
// in their own cache. Playback goes <audio> -> Web Audio gain, because iOS ignores HTMLMediaElement.volume.
import { settingsStore } from "./store.ts";
import { existingAudioContext, sharedAudioContext } from "./sound.ts";

export const MUSIC_TRACKS = [
  { file: "meditation-impromptu-02.mp3", title: "Meditation Impromptu 02" },
  { file: "dreamer.mp3", title: "Dreamer" },
  { file: "wallpaper.mp3", title: "Wallpaper" },
  { file: "easy-lemon.mp3", title: "Easy Lemon" },
] as const;

/** Exact credit line Kevin MacLeod asks for. */
export const musicCredit = (title: string) =>
  `"${title}" Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 4.0 License`;

const FADE = 1.0; // seconds

let audio: HTMLAudioElement | null = null;
let gain: GainNode | null = null;
let wired = false;
let page = "home";
let gameOn = false;
let videoOn = false;
/** music is allowed on this page right now */
const allowed = () => page !== "puzzles" && !gameOn && !videoOn;
let track = Math.floor(Math.random() * MUSIC_TRACKS.length);
const blobUrls = new Map<string, string>();
let pauseTimer: number | undefined;
let wantPlaying = false;
let loading: Promise<void> | null = null;

const wanted = () => {
  const s = settingsStore.get();
  return allowed() && s.music && s.musicVolume > 0 && document.visibilityState === "visible";
};

async function blobFor(file: string): Promise<string> {
  const hit = blobUrls.get(file);
  if (hit) return hit;
  const r = await fetch(`/music/${file}`);
  if (!r.ok) throw new Error(`music ${r.status}`);
  const url = URL.createObjectURL(await r.blob());
  blobUrls.set(file, url);
  return url;
}

function ensureGraph(): boolean {
  const c = sharedAudioContext();
  if (!c) return false;
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.addEventListener("ended", () => {
      if (![...blobUrls.values()].includes(audio!.src)) return; // the silent unlock clip
      track = (track + 1) % MUSIC_TRACKS.length;
      void startTrack();
    });
  }
  if (!wired) {
    try {
      const src = c.createMediaElementSource(audio);
      gain = c.createGain();
      gain.gain.value = 0;
      src.connect(gain).connect(c.destination);
      wired = true;
    } catch {
      return false;
    }
  }
  return true;
}

function rampTo(v: number, seconds = FADE) {
  const c = sharedAudioContext();
  if (!c || !gain) return;
  const t = c.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value, t);
  gain.gain.linearRampToValueAtTime(v, t + seconds);
}

async function startTrack() {
  if (!audio) return;
  const { file } = MUSIC_TRACKS[track];
  const url = await blobFor(file);
  if (!wanted()) return;
  if (audio.src !== url) audio.src = url;
  await audio.play();
}

/** Bring music up (fade in) if it should be playing. Must run inside a user gesture the first time. */
function up() {
  if (!wanted()) return;
  clearTimeout(pauseTimer);
  if (!ensureGraph()) return;
  wantPlaying = true;
  const target = settingsStore.get().musicVolume * 0.6; // music sits under the move sounds
  // already playing a real track (not the silent unlock clip): just bring the level up
  if (audio && !audio.paused && [...blobUrls.values()].includes(audio.src)) {
    rampTo(target);
    return;
  }
  // play() must start inside the gesture on iOS, so call it straight away when the file is already here
  loading ??= startTrack()
    .then(() => {
      if (wantPlaying && wanted()) rampTo(target);
    })
    .catch(() => {})
    .finally(() => {
      loading = null;
    });
}

/** Fade out, then pause (so nothing plays, or uses battery, off Home). */
function down(seconds = FADE) {
  wantPlaying = false;
  if (!audio || audio.paused) return;
  rampTo(0, seconds);
  clearTimeout(pauseTimer);
  pauseTimer = window.setTimeout(() => {
    if (!wantPlaying) audio?.pause();
  }, seconds * 1000 + 60);
}

/** 50 ms of silence as a WAV blob: played inside the first tap so iOS lets this element play later on its own */
function silentWav(): string {
  const n = 2205;
  const b = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (o: number, t: string) => [...t].forEach((ch, i) => b.setUint8(o + i, ch.charCodeAt(0)));
  str(0, "RIFF");
  b.setUint32(4, 36 + n * 2, true);
  str(8, "WAVEfmt ");
  b.setUint32(16, 16, true);
  b.setUint16(20, 1, true);
  b.setUint16(22, 1, true);
  b.setUint32(24, 44100, true);
  b.setUint32(28, 88200, true);
  b.setUint16(32, 2, true);
  b.setUint16(34, 16, true);
  str(36, "data");
  b.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
}

let elementUnlocked = false;
// first tap anywhere starts it (autoplay is blocked until the user interacts)
const gestureEvents = ["pointerup", "touchend", "keydown"] as const;
function onGesture() {
  if (!wanted()) return;
  if (!elementUnlocked && ensureGraph() && audio && audio.paused && !blobUrls.size) {
    elementUnlocked = true;
    audio.src = silentWav();
    void audio.play().catch(() => {
      elementUnlocked = false;
    });
  }
  up();
}
if (typeof window !== "undefined") gestureEvents.forEach((e) => window.addEventListener(e, onGesture, true));

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") down(0.25);
    else if (wanted()) up();
  });
  // Android app (Capacitor) also sends pause/resume when it goes to the background and back
  document.addEventListener("pause", () => down(0.2));
  window.addEventListener("pagehide", () => down(0.1));
  document.addEventListener("resume", () => {
    if (wanted()) up();
  });
}

settingsStore.subscribe(() => {
  if (!audio) return;
  if (wanted()) up();
  else down(0.4);
});

function refresh() {
  if (allowed()) {
    // only resumes straight away if a gesture already unlocked audio this session (never creates the context here)
    const c = existingAudioContext();
    if (c?.state === "running") up();
  } else down();
}

/** App: the page changed (Puzzles silences the music). */
export function setMusicPage(p: string) {
  page = p;
  refresh();
}

/** An active game (Play) or an open lesson video silences the music while it lasts. */
export function setMusicBlock(kind: "game" | "video", on: boolean) {
  if (kind === "game") gameOn = on;
  else videoOn = on;
  refresh();
}

/** for automated tests */
export function musicState() {
  return {
    onHome: allowed(),
    page,
    gameOn,
    playing: !!audio && !audio.paused && [...blobUrls.values()].includes(audio.src),
    gain: gain?.gain.value ?? 0,
    track: MUSIC_TRACKS[track].file,
    enabled: settingsStore.get().music,
  };
}
