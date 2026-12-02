// Thin, robust UCI wrapper around the Stockfish 18 (lite, single-threaded) WASM build.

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

const ENGINE_URL = "/engine/stockfish-18-lite-single.js";

export class Stockfish {
  private worker: Worker;
  private ready: Promise<void>;
  private current: Job | null = null;
  private pending: Job | null = null;
  private multipv = 1;
  private stopping = false;
  private listeners: ((line: string) => void)[] = [];
  private isReady = false;
  terminated = false;

  constructor() {
    this.worker = new Worker(ENGINE_URL);
    this.worker.onmessage = (e: MessageEvent) => this.onLine(String(e.data));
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
    if (!this.terminated) this.worker.postMessage(cmd);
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
    this.worker.terminate();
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
