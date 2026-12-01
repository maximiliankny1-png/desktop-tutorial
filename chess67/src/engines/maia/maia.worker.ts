/// <reference lib="webworker" />
import { createNet, evaluate, MAIA_LEVELS } from "./maia.ts";
import type { MaiaNet } from "./net.ts";

const nets = new Map<number, Promise<MaiaNet>>();

function getNet(level: number): Promise<MaiaNet> {
  const lvl = MAIA_LEVELS.includes(level) ? level : 1500;
  let p = nets.get(lvl);
  if (!p) {
    p = fetch(`/maia/maia-${lvl}.bin`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load Maia ${lvl}`);
        return r.arrayBuffer();
      })
      .then((buf) => createNet(new Uint8Array(buf)));
    nets.set(lvl, p);
    p.catch(() => nets.delete(lvl));
  }
  return p;
}

export interface MaiaRequest {
  id: number;
  level: number;
  startFen: string;
  moves: string[];
  preloadOnly?: boolean;
}

self.onmessage = async (e: MessageEvent<MaiaRequest>) => {
  const req = e.data;
  try {
    const net = await getNet(req.level);
    if (req.preloadOnly) {
      postMessage({ id: req.id, ok: true });
      return;
    }
    const res = evaluate(net, req.startFen, req.moves);
    postMessage({ id: req.id, ok: true, result: res });
  } catch (err) {
    postMessage({ id: req.id, ok: false, error: String(err) });
  }
};
