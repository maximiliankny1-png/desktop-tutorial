import type { MaiaResult } from "./maia.ts";
import { MAIA_LEVELS } from "./maia.ts";

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL("./maia.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e) => {
      const { id, ok, result, error } = e.data;
      const w = waiting.get(id);
      if (!w) return;
      waiting.delete(id);
      if (ok) w.resolve(result);
      else w.reject(new Error(error));
    };
  }
  return worker;
}

export function nearestMaiaLevel(elo: number): number {
  let best = MAIA_LEVELS[0];
  for (const l of MAIA_LEVELS) if (Math.abs(l - elo) < Math.abs(best - elo)) best = l;
  return best;
}

export function maiaEvaluate(level: number, startFen: string, moves: string[]): Promise<MaiaResult> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    getWorker().postMessage({ id, level, startFen, moves });
  });
}

export function maiaPreload(level: number): Promise<void> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    getWorker().postMessage({ id, level, startFen: "", moves: [], preloadOnly: true });
  });
}
