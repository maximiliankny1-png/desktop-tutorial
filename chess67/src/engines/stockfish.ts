// Thin, robust UCI wrapper around Stockfish 19.
//
// Two strengths:
//   "full": the full NNUE network, for Analysis and Game Review. Desktop app: the native Stockfish 19 binary
//           (Tauri sidecar, src-tauri/src/lib.rs). Website + Android: the full-NNUE single-threaded WASM, fetched
//           in parts the first time it's needed (scripts/fetch-engine.mjs) and kept by the service worker.
//   "lite": the small-net WASM (1.8 MB), for in-game helpers (Play hints, Sev's commentary, practice).
// Commands sent before the engine is up are queued, so callers can use it straight away.
import { isTauri, isWeb } from "../lib/platform.ts";
import { settingsStore } from "../lib/store.ts";

/** the website on a phone (not the Android app, not desktop): the full engine is a 99 MB download there, so it's opt-in */
export function isPhoneWeb(): boolean {
  if (!isWeb || typeof matchMedia === "undefined") return false;
  return matchMedia("(pointer: coarse)").matches && /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent);
}
/** v1.7.4: the website on a phone uses the small net unless the user picked the full engine in Settings (never asks) */
/** the connection is Wi-Fi or wired: true / false where the browser says (Chrome on Android), null where it doesn't (Safari) */
export function onWifi(): boolean | null {
  const c = (navigator as Navigator & { connection?: { type?: string } }).connection;
  if (!c?.type || c.type === "unknown") return null;
  return c.type === "wifi" || c.type === "ethernet";
}
const fullAllowed = () => !isPhoneWeb() || settingsStore.get().phoneEngine === "full";

export interface EngineLine {
  multipv: number;
  depth: number;
  /** centipawns from the side-to-move's perspective (undefined when mate) */
  cp?: number;
  /** mate in N from side-to-move perspective (negative: getting mated) */
  mate?: number;
  pv: string[];
  nodes?: number;
}

export interface AnalysisResult {
  bestmove: string | null;
  lines: EngineLine[];
  depth: number;
}

export interface AnalyzeOptions {
  fen: string;
  moves?: string[];
  depth?: number;
  movetime?: number;
  nodes?: number;
  infinite?: boolean;
  multipv?: number;
  /** restrict the search to these moves (UCI searchmoves) */
  searchmoves?: string[];
}

interface Job {
  opts: AnalyzeOptions;
  onUpdate?: (lines: EngineLine[], depth: number) => void;
  resolve: (r: AnalysisResult) => void;
  lines: Map<number, EngineLine>;
  depth: number;
  started: boolean;
}

export type EngineKind = "full" | "lite";

const LITE_URL = "/engine/stockfish-19-lite-single.js";
const FULL_DIR = "/engine/sf19/";

interface Transport {
  post(cmd: string): void;
  terminate(): void;
}

type TauriCore = {
  invoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  Channel: new () => { onmessage: (m: string) => void };
};
const tauriCore = (): TauriCore | null => (window as unknown as { __TAURI__?: { core?: TauriCore } }).__TAURI__?.core ?? null;

let nativeOk: Promise<boolean> | null = null;
/** desktop app with the bundled native Stockfish */
export function nativeAvailable(): Promise<boolean> {
  if (!isTauri) return Promise.resolve(false);
  nativeOk ??= (tauriCore()?.invoke<boolean>("sf_available") ?? Promise.resolve(false)).catch(() => false);
  return nativeOk;
}

async function nativeTransport(onLine: (l: string) => void): Promise<Transport> {
  const core = tauriCore()!;
  const ch = new core.Channel();
  ch.onmessage = (m) => onLine(String(m));
  const id = await core.invoke<number>("sf_start", { onLine: ch });
  // invokes run concurrently: chain them so UCI commands keep their order
  let chain: Promise<unknown> = Promise.resolve();
  return {
    post: (cmd) => {
      chain = chain.then(() => core.invoke("sf_send", { id, cmd })).catch(() => {});
    },
    terminate: () => {
      chain = chain.then(() => core.invoke("sf_stop", { id })).catch(() => {});
    },
  };
}

/** download progress of the full engine (website/Android), for the UI */
export const engineDownload = { loaded: 0, total: 0, done: false, listeners: new Set<() => void>() };
const notify = () => engineDownload.listeners.forEach((f) => f());

// The website keeps the engine files in the same cache the service worker reads (sw-template.js ENGINE_CACHE):
// on the first visit the service worker isn't controlling the page yet, so the page caches them itself, and an
// offline review then finds the manifest, the four parts and the worker script.
const ENGINE_CACHE = "c67-engine-v19";
async function engineCache(): Promise<Cache | null> {
  if (!isWeb || typeof caches === "undefined") return null;
  return caches.open(ENGINE_CACHE).catch(() => null);
}
/** network first for the manifest (fresh), cache first for the hashed parts and the script; offline uses the cache */
async function engineFetch(path: string, fresh = false): Promise<Response> {
  const c = await engineCache();
  if (c && !fresh) {
    const hit = await c.match(path);
    if (hit) return hit;
  }
  try {
    const r = await fetch(path, fresh ? { cache: "no-cache" } : undefined);
    if (r.ok && r.status === 200 && c) await c.put(path, r.clone()).catch(() => {});
    if (r.ok) return r;
    throw new Error(`${path}: ${r.status}`);
  } catch (e) {
    const hit = c && (await c.match(path));
    if (hit) return hit;
    throw e;
  }
}

let fullWasm: Promise<{ js: string; wasm: string }> | null = null;
/**
 * The full-NNUE engine as blob: URLs: the worker script and the wasm joined from its parts (fetched once per page
 * load, cached for offline). The script reads the wasm's URL from its own location.hash, and a worker served by the
 * service worker loses the hash (its location is the response URL), so the worker starts from a blob of the script.
 */
function fullEngineUrls(): Promise<{ js: string; wasm: string }> {
  fullWasm ??= (async () => {
    const m = (await (await engineFetch(FULL_DIR + "manifest.json", true)).json()) as { size: number; parts: string[] };
    const js = URL.createObjectURL(new Blob([await (await engineFetch(FULL_DIR + "stockfish-19-single.js")).text()], { type: "text/javascript" }));
    engineDownload.total = m.size;
    notify();
    const bufs: ArrayBuffer[] = [];
    for (const part of m.parts) {
      const b = await (await engineFetch(FULL_DIR + part)).arrayBuffer();
      bufs.push(b);
      engineDownload.loaded += b.byteLength;
      notify();
    }
    engineDownload.done = true;
    notify();
    return { js, wasm: URL.createObjectURL(new Blob(bufs, { type: "application/wasm" })) };
  })();
  fullWasm.catch(() => (fullWasm = null));
  return fullWasm;
}

function workerTransport(url: string, onLine: (l: string) => void): Transport {
  const w = new Worker(url);
  w.onmessage = (e: MessageEvent) => onLine(String(e.data));
  return { post: (cmd) => w.postMessage(cmd), terminate: () => w.terminate() };
}

/** which engines were started on this page (for the browser tests and the About page) */
export const engineUse = { native: 0, full: 0, lite: 0 };

async function makeTransport(kind: EngineKind, onLine: (l: string) => void): Promise<{ t: Transport; native: boolean; kind: EngineKind }> {
  const r = await pickTransport(kind, onLine);
  engineUse[r.native ? "native" : r.kind]++;
  return r;
}

async function pickTransport(kind: EngineKind, onLine: (l: string) => void): Promise<{ t: Transport; native: boolean; kind: EngineKind }> {
  if (await nativeAvailable()) {
    try {
      return { t: await nativeTransport(onLine), native: true, kind: "full" };
    } catch {
      /* fall back to WASM */
    }
  }
  if (kind === "full" && fullAllowed()) {
    try {
      const { js, wasm } = await fullEngineUrls();
      return { t: workerTransport(`${js}#${encodeURIComponent(wasm)}`, onLine), native: false, kind: "full" };
    } catch {
      /* offline before the first download: the lite net still works */
    }
  }
  return { t: workerTransport(LITE_URL, onLine), native: false, kind: "lite" };
}

export class Stockfish {
  private transport: Transport | null = null;
  private queue: string[] = [];
  /** what actually runs: native binary or WASM, full or lite net (known once ready) */
  info: { native: boolean; kind: EngineKind } = { native: false, kind: "lite" };
  private ready: Promise<void>;
  private current: Job | null = null;
  private pending: Job | null = null;
  private multipv = 1;
  private chess960 = false;
  private stopping = false;
  private listeners: ((line: string) => void)[] = [];
  private isReady = false;
  terminated = false;

  constructor(kind: EngineKind = "full", opts: { threads?: number } = {}) {
    void makeTransport(kind, (l) => this.onLine(l)).then(({ t, native, kind: k }) => {
      this.info = { native, kind: k };
      if (this.terminated) {
        t.terminate();
        return;
      }
      this.transport = t;
      // native live analysis may use more threads; reviews stay single-threaded (reproducible)
      if (native && opts.threads && opts.threads > 1) this.queue.unshift(`setoption name Threads value ${opts.threads}`);
      for (const c of this.queue.splice(0)) t.post(c);
    });
    this.ready = new Promise<void>((resolve) => {
      const onUciOk = (line: string) => {
        if (line === "uciok") {
          this.send("setoption name Hash value 32");
          this.send("setoption name UCI_ShowWDL value false");
          this.send("isready");
        } else if (line === "readyok") {
          this.listeners = this.listeners.filter((l) => l !== onUciOk);
          this.isReady = true;
          resolve();
          this.startNext();
        }
      };
      this.listeners.push(onUciOk);
    });
    this.send("uci");
  }

  private send(cmd: string) {
    if (this.terminated) return;
    if (this.transport) this.transport.post(cmd);
    else this.queue.push(cmd);
  }

  private onLine(line: string) {
    for (const l of this.listeners) l(line);
    const job = this.current;
    if (!job) return;
    if (line.startsWith("info") && line.includes(" pv ")) {
      if (line.includes("lowerbound") || line.includes("upperbound")) return;
      const parsed = parseInfo(line);
      if (!parsed) return;
      job.lines.set(parsed.multipv, parsed);
      if (parsed.multipv === 1) job.depth = parsed.depth;
      if (!this.stopping && job.onUpdate) job.onUpdate(sortedLines(job.lines), job.depth);
    } else if (line.startsWith("bestmove")) {
      const bm = line.split(/\s+/)[1];
      const result: AnalysisResult = {
        bestmove: bm && bm !== "(none)" ? bm : null,
        lines: sortedLines(job.lines),
        depth: job.depth,
      };
      this.current = null;
      this.stopping = false;
      job.resolve(result);
      this.startNext();
    }
  }

  private startNext() {
    if (!this.isReady || this.current || !this.pending) return;
    const job = this.pending;
    this.pending = null;
    this.current = job;
    const o = job.opts;
    const mpv = Math.max(1, o.multipv ?? 1);
    if (mpv !== this.multipv) {
      this.send(`setoption name MultiPV value ${mpv}`);
      this.multipv = mpv;
    }
    // v1.9.1: Chess960 positions (castling named by rook file, Shredder-FEN) need UCI_Chess960; castling moves then
    // come back as "king takes rook" (e.g. b1h1), which lib/chess.ts understands
    const is960 = /^[A-Ha-h]+$/.test(o.fen.split(" ")[2] ?? "-");
    if (is960 !== this.chess960) {
      this.send(`setoption name UCI_Chess960 value ${is960}`);
      this.chess960 = is960;
    }
    const moves = o.moves && o.moves.length ? ` moves ${o.moves.join(" ")}` : "";
    this.send(`position fen ${o.fen}${moves}`);
    job.started = true;
    const sm = o.searchmoves && o.searchmoves.length ? ` searchmoves ${o.searchmoves.join(" ")}` : "";
    if (o.infinite) this.send(`go infinite${sm}`);
    else if (o.movetime) this.send(`go movetime ${o.movetime}${o.depth ? ` depth ${o.depth}` : ""}${sm}`);
    else if (o.nodes) this.send(`go nodes ${o.nodes}${sm}`);
    else this.send(`go depth ${o.depth ?? 16}${sm}`);
  }

  /**
   * Analyse a position. Any running or queued analysis is cancelled; a cancelled
   * job still resolves with whatever it had found so far.
   */
  analyze(opts: AnalyzeOptions, onUpdate?: (lines: EngineLine[], depth: number) => void): Promise<AnalysisResult> {
    return new Promise<AnalysisResult>((resolve) => {
      const job: Job = { opts, onUpdate, resolve, lines: new Map(), depth: 0, started: false };
      if (this.pending) {
        const old = this.pending;
        this.pending = null;
        old.resolve({ bestmove: null, lines: [], depth: 0 });
      }
      this.pending = job;
      if (this.current) {
        if (!this.stopping) {
          this.stopping = true;
          this.send("stop");
        }
      } else {
        this.startNext();
      }
    });
  }

  stop() {
    if (this.pending) {
      this.pending.resolve({ bestmove: null, lines: [], depth: 0 });
      this.pending = null;
    }
    if (this.current && !this.stopping) {
      this.stopping = true;
      this.send("stop");
    }
  }

  newGame() {
    this.send("ucinewgame");
  }

  /** Limit playing strength (Stockfish's own Elo model, 1320-3190). null = full strength. */
  setStrength(elo: number | null) {
    if (elo === null) this.send("setoption name UCI_LimitStrength value false");
    else {
      this.send("setoption name UCI_LimitStrength value true");
      this.send(`setoption name UCI_Elo value ${Math.max(1320, Math.min(3190, Math.round(elo)))}`);
    }
  }

  terminate() {
    this.stop();
    this.terminated = true;
    this.transport?.terminate();
  }

  whenReady() {
    return this.ready;
  }
}

function sortedLines(m: Map<number, EngineLine>): EngineLine[] {
  return [...m.values()].sort((a, b) => a.multipv - b.multipv);
}

function parseInfo(line: string): EngineLine | null {
  const t = line.split(/\s+/);
  const out: EngineLine = { multipv: 1, depth: 0, pv: [] };
  for (let i = 1; i < t.length; i++) {
    const k = t[i];
    if (k === "depth") out.depth = Number(t[++i]);
    else if (k === "multipv") out.multipv = Number(t[++i]);
    else if (k === "nodes") out.nodes = Number(t[++i]);
    else if (k === "score") {
      const kind = t[++i];
      const v = Number(t[++i]);
      if (kind === "cp") out.cp = v;
      else if (kind === "mate") out.mate = v;
    } else if (k === "pv") {
      out.pv = t.slice(i + 1);
      break;
    }
  }
  if (!out.pv.length) return null;
  return out;
}

// ------------------------------------------------------------- score helpers

/** Score of a line in centipawns from White's perspective (mate mapped to +-10000). */
export function whiteCp(line: Pick<EngineLine, "cp" | "mate">, whiteToMove: boolean): number {
  let v: number;
  if (line.mate !== undefined) v = line.mate > 0 ? 10000 - line.mate : line.mate < 0 ? -10000 - line.mate : -10000;
  else v = line.cp ?? 0;
  return whiteToMove ? v : -v;
}

/** Lichess win-percentage model: 0..100 for the given centipawn value (White POV in, White POV out). */
export function winPercent(cp: number): number {
  const c = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1);
}

export function formatScore(line: Pick<EngineLine, "cp" | "mate"> | undefined, whiteToMove: boolean): string {
  if (!line) return "";
  if (line.mate !== undefined) {
    const m = whiteToMove ? line.mate : -line.mate;
    if (m === 0) return whiteToMove ? "-M0" : "M0";
    return (m > 0 ? "M" : "-M") + Math.abs(m);
  }
  const cp = (whiteToMove ? 1 : -1) * (line.cp ?? 0);
  return (cp > 0 ? "+" : "") + (cp / 100).toFixed(2);
}
