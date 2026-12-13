import { Chess, type Move } from "./chess.ts";

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export interface TreeNode {
  id: string;
  ply: number;
  fen: string;
  san?: string;
  uci?: string;
  /** chess.js move flags of the move leading here */
  flags?: string;
  children: TreeNode[];
  parent: TreeNode | null;
  comment?: string;
  /** clock time remaining after this move, in seconds (from PGN %clk) */
  clock?: number;
}

let counter = 0;
const nid = () => "n" + (++counter).toString(36);

export function moveToUci(m: Pick<Move, "from" | "to" | "promotion">): string {
  return m.from + m.to + (m.promotion ?? "");
}

export class GameTree {
  root: TreeNode;
  headers: Record<string, string> = {};

  constructor(fen: string = START_FEN) {
    const ply = plyFromFen(fen);
    this.root = { id: nid(), ply, fen, children: [], parent: null };
  }

  get startFen() {
    return this.root.fen;
  }

  /** Play a move (SAN or {from,to,promotion}) from a node; reuses an existing child if present. */
  play(node: TreeNode, move: string | { from: string; to: string; promotion?: string }): TreeNode | null {
    const chess = new Chess(node.fen);
    let m: Move;
    try {
      m = chess.move(move);
    } catch {
      return null;
    }
    const uci = moveToUci(m);
    const existing = node.children.find((c) => c.uci === uci);
    if (existing) return existing;
    const child: TreeNode = {
      id: nid(),
      ply: node.ply + 1,
      fen: chess.fen(),
      san: m.san,
      uci,
      flags: m.flags,
      children: [],
      parent: node,
    };
    node.children.push(child);
    return child;
  }

  mainline(): TreeNode[] {
    const out: TreeNode[] = [this.root];
    let n = this.root;
    while (n.children.length) {
      n = n.children[0];
      out.push(n);
    }
    return out;
  }

  /** Nodes from root to node (inclusive). */
  path(node: TreeNode): TreeNode[] {
    const out: TreeNode[] = [];
    let n: TreeNode | null = node;
    while (n) {
      out.unshift(n);
      n = n.parent;
    }
    return out;
  }

  movesTo(node: TreeNode): string[] {
    return this.path(node).slice(1).map((n) => n.uci!);
  }

  find(id: string): TreeNode | null {
    const stack = [this.root];
    while (stack.length) {
      const n = stack.pop()!;
      if (n.id === id) return n;
      stack.push(...n.children);
    }
    return null;
  }

  isMainline(node: TreeNode): boolean {
    let n: TreeNode | null = node;
    while (n && n.parent) {
      if (n.parent.children[0] !== n) return false;
      n = n.parent;
    }
    return true;
  }

  promote(node: TreeNode) {
    let n: TreeNode | null = node;
    while (n && n.parent) {
      const p: TreeNode = n.parent;
      const i = p.children.indexOf(n);
      if (i > 0) {
        p.children.splice(i, 1);
        p.children.unshift(n);
      }
      n = p;
    }
  }

  deleteNode(node: TreeNode) {
    if (!node.parent) return;
    node.parent.children = node.parent.children.filter((c) => c !== node);
  }

  /**
   * Export as PGN. `annotate` can add a NAG symbol (e.g. "?", "!!") and/or a comment per node.
   */
  toPgn(annotate?: (n: TreeNode) => { sym?: string; comment?: string } | null): string {
    const h: Record<string, string> = { Event: "Chess 67", Site: "Chess 67", Date: today(), White: "?", Black: "?", Result: "*", ...this.headers };
    if (this.root.fen !== START_FEN) {
      h["SetUp"] = "1";
      h["FEN"] = this.root.fen;
    }
    const head = Object.entries(h)
      .map(([k, v]) => `[${k} "${v.replace(/"/g, "'")}"]`)
      .join("\n");
    const parts: string[] = [];
    const writeLine = (start: TreeNode, forceNumber: boolean) => {
      let n: TreeNode = start;
      let force = forceNumber;
      for (;;) {
        if (!n.children.length) break;
        const main = n.children[0];
        const ann = annotate?.(main);
        parts.push(moveText(main, force) + (ann?.sym ?? ""));
        const comment = [main.comment, ann?.comment].filter(Boolean).join(" ");
        if (comment) parts.push(`{ ${comment.replace(/[{}]/g, "")} }`);
        force = false;
        for (const variation of n.children.slice(1)) {
          parts.push("(");
          parts.push(moveText(variation, true));
          if (variation.comment) parts.push(`{ ${variation.comment.replace(/[{}]/g, "")} }`);
          writeLine(variation, false);
          parts.push(")");
          force = true;
        }
        n = main;
      }
    };
    writeLine(this.root, true);
    parts.push(h.Result);
    return head + "\n\n" + wrap(parts.join(" ").replace(/\( /g, "(").replace(/ \)/g, ")"));
  }

  static fromPgn(pgn: string): GameTree {
    const chess = new Chess();
    const cleaned = normalizePgn(pgn);
    chess.loadPgn(cleaned);
    const headers = chess.getHeaders() as Record<string, string>;
    const startFen = headers["FEN"] || START_FEN;
    const tree = new GameTree(startFen);
    tree.headers = Object.fromEntries(Object.entries(headers).filter(([, v]) => v != null)) as Record<string, string>;
    const comments = new Map(chess.getComments().map((c) => [c.fen, c.comment]));
    let node = tree.root;
    for (const m of chess.history({ verbose: true })) {
      const next = tree.play(node, { from: m.from, to: m.to, promotion: m.promotion });
      if (!next) break;
      const c = comments.get(next.fen);
      if (c) {
        const clk = /\[%clk\s+(\d+):(\d+):(\d+(?:\.\d+)?)\]/.exec(c);
        if (clk) next.clock = Number(clk[1]) * 3600 + Number(clk[2]) * 60 + Number(clk[3]);
        const text = c.replace(/\[%[^\]]*\]/g, "").trim();
        if (text) next.comment = text;
      }
      node = next;
    }
    return tree;
  }

  static fromFen(fen: string): GameTree {
    new Chess(fen); // validates, throws if invalid
    return new GameTree(fen);
  }
}

function moveText(n: TreeNode, forceNumber: boolean): string {
  const moveNo = Math.floor((n.ply - 1) / 2) + 1;
  const white = n.ply % 2 === 1;
  if (white) return `${moveNo}. ${n.san}`;
  return forceNumber ? `${moveNo}... ${n.san}` : n.san!;
}

function wrap(s: string, width = 80): string {
  const words = s.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (line.length + w.length + 1 > width) {
      lines.push(line);
      line = w;
    } else line = line ? line + " " + w : w;
  }
  if (line) lines.push(line);
  return lines.join("\n");
}

function plyFromFen(fen: string): number {
  const p = fen.split(" ");
  const full = Number(p[5] || 1);
  return (full - 1) * 2 + (p[1] === "b" ? 1 : 0);
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

/** Remove variations (RAVs) and odd characters chess.js chokes on; keep comments. */
export function normalizePgn(pgn: string): string {
  let s = pgn.replace(/\r\n?/g, "\n").replace(/^﻿/, "").trim();
  // strip nested variations (outside of comments)
  let out = "";
  let depth = 0;
  let inComment = false;
  let inHeader = false;
  for (const ch of s) {
    if (!inComment && ch === "[" && depth === 0) inHeader = true;
    if (inHeader) {
      out += ch;
      if (ch === "]") inHeader = false;
      continue;
    }
    if (ch === "{" && depth === 0) inComment = true;
    if (inComment) {
      out += ch;
      if (ch === "}") inComment = false;
      continue;
    }
    if (ch === "(") {
      depth++;
      continue;
    }
    if (ch === ")") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth === 0) out += ch;
  }
  // remove NAGs ($1) which some exporters use
  out = out.replace(/\$\d+/g, "");
  return out;
}

/** Split a multi-game PGN file into individual games. */
export function splitPgn(text: string): string[] {
  const t = text.replace(/\r\n?/g, "\n").trim();
  const games: string[] = [];
  const parts = t.split(/\n\s*\n(?=\[Event )/);
  for (const p of parts) if (p.trim()) games.push(p.trim());
  return games.length ? games : [t];
}
