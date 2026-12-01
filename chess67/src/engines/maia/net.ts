// Minimal, dependency-free implementation of the Leela Chess Zero network
// architecture used by the Maia models (CSSLab, https://maiachess.com).
//
// Maia nets are lc0 "SE_WITH_HEADFORMAT" networks: 112 input planes,
// 6 residual blocks x 64 filters with squeeze-excitation, a convolutional
// policy head (80 x 8 x 8) and a WDL value head. Weights come in lc0's
// protobuf format (.pb.gz) with 16-bit linear quantisation.

// ---------------------------------------------------------------- protobuf

type PbField = { field: number; wire: number; value: number | Uint8Array };

function readVarint(buf: Uint8Array, pos: { p: number }): number {
  let result = 0;
  let shift = 0;
  for (;;) {
    const b = buf[pos.p++];
    result += (b & 0x7f) * Math.pow(2, shift);
    if (!(b & 0x80)) return result;
    shift += 7;
  }
}

function parseMessage(buf: Uint8Array): PbField[] {
  const out: PbField[] = [];
  const pos = { p: 0 };
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  while (pos.p < buf.length) {
    const key = readVarint(buf, pos);
    const field = Math.floor(key / 8);
    const wire = key & 7;
    if (wire === 0) {
      out.push({ field, wire, value: readVarint(buf, pos) });
    } else if (wire === 5) {
      out.push({ field, wire, value: dv.getFloat32(pos.p, true) });
      pos.p += 4;
    } else if (wire === 1) {
      out.push({ field, wire, value: dv.getFloat64(pos.p, true) });
      pos.p += 8;
    } else if (wire === 2) {
      const len = readVarint(buf, pos);
      out.push({ field, wire, value: buf.subarray(pos.p, pos.p + len) });
      pos.p += len;
    } else {
      throw new Error(`Unsupported protobuf wire type ${wire}`);
    }
  }
  return out;
}

function sub(fields: PbField[], n: number): Uint8Array | undefined {
  const f = fields.find((x) => x.field === n);
  return f ? (f.value as Uint8Array) : undefined;
}

function subAll(fields: PbField[], n: number): Uint8Array[] {
  return fields.filter((x) => x.field === n).map((x) => x.value as Uint8Array);
}

function decodeLayer(buf: Uint8Array | undefined): Float32Array | null {
  if (!buf) return null;
  const f = parseMessage(buf);
  let min = 0;
  let max = 0;
  let params: Uint8Array | undefined;
  for (const x of f) {
    if (x.field === 1) min = x.value as number;
    else if (x.field === 2) max = x.value as number;
    else if (x.field === 3) params = x.value as Uint8Array;
  }
  if (!params || params.length === 0) return null;
  const n = params.length >> 1;
  const out = new Float32Array(n);
  const range = max - min;
  for (let i = 0; i < n; i++) {
    const u = params[2 * i] | (params[2 * i + 1] << 8);
    out[i] = (u / 65535) * range + min;
  }
  return out;
}

// --------------------------------------------------------------- layers

/** Convolution with batch-norm folded into per-channel scale & shift. */
interface ConvLayer {
  inC: number;
  outC: number;
  k: number; // kernel size (1 or 3)
  w: Float32Array; // [out][in][k*k]
  scale: Float32Array; // per output channel
  shift: Float32Array; // per output channel
}

function decodeConv(buf: Uint8Array, inC: number, k: number): ConvLayer {
  const f = parseMessage(buf);
  const w = decodeLayer(sub(f, 1));
  if (!w) throw new Error("conv block without weights");
  const biases = decodeLayer(sub(f, 2));
  const means = decodeLayer(sub(f, 3));
  const vars = decodeLayer(sub(f, 4));
  const gammas = decodeLayer(sub(f, 5));
  const betas = decodeLayer(sub(f, 6));
  const outC = w.length / (inC * k * k);
  if (!Number.isInteger(outC)) throw new Error("bad conv shape");
  const scale = new Float32Array(outC);
  const shift = new Float32Array(outC);
  for (let o = 0; o < outC; o++) {
    const b = biases ? biases[o] : 0;
    if (means && vars) {
      const inv = 1 / Math.sqrt(vars[o] + 1e-5);
      const g = gammas ? gammas[o] : 1;
      const beta = betas ? betas[o] : 0;
      // y = g * ((x + b) - mean) * inv + beta
      scale[o] = g * inv;
      shift[o] = g * (b - means[o]) * inv + beta;
    } else {
      scale[o] = 1;
      shift[o] = b;
    }
  }
  return { inC, outC, k, w, scale, shift };
}

interface SELayer {
  hidden: number;
  w1: Float32Array; // [hidden][C]
  b1: Float32Array;
  w2: Float32Array; // [2C][hidden]
  b2: Float32Array;
}

interface ResBlock {
  conv1: ConvLayer;
  conv2: ConvLayer;
  se: SELayer | null;
}

export interface MaiaWeights {
  filters: number;
  input: ConvLayer;
  blocks: ResBlock[];
  policy1: ConvLayer;
  policy: ConvLayer; // -> 80 planes
  value: ConvLayer; // 1x1 -> 32 planes
  ip1ValW: Float32Array;
  ip1ValB: Float32Array;
  ip2ValW: Float32Array;
  ip2ValB: Float32Array;
}

export function loadWeights(raw: Uint8Array): MaiaWeights {
  const net = parseMessage(raw);
  const wbuf = sub(net, 10);
  if (!wbuf) throw new Error("No weights in network file");
  const w = parseMessage(wbuf);

  const inputBuf = sub(w, 1)!;
  const input = decodeConv(inputBuf, 112, 3);
  const C = input.outC;

  const blocks: ResBlock[] = subAll(w, 2).map((rb) => {
    const f = parseMessage(rb);
    const conv1 = decodeConv(sub(f, 1)!, C, 3);
    const conv2 = decodeConv(sub(f, 2)!, C, 3);
    let se: SELayer | null = null;
    const seBuf = sub(f, 3);
    if (seBuf) {
      const sf = parseMessage(seBuf);
      const w1 = decodeLayer(sub(sf, 1))!;
      const b1 = decodeLayer(sub(sf, 2))!;
      const w2 = decodeLayer(sub(sf, 3))!;
      const b2 = decodeLayer(sub(sf, 4))!;
      se = { hidden: b1.length, w1, b1, w2, b2 };
    }
    return { conv1, conv2, se };
  });

  const policy1Buf = sub(w, 11);
  if (!policy1Buf) throw new Error("Only convolutional-policy networks are supported");
  const policy1 = decodeConv(policy1Buf, C, 3);
  const policy = decodeConv(sub(w, 3)!, C, 3);
  const value = decodeConv(sub(w, 6)!, C, 1);

  return {
    filters: C,
    input,
    blocks,
    policy1,
    policy,
    value,
    ip1ValW: decodeLayer(sub(w, 7))!,
    ip1ValB: decodeLayer(sub(w, 8))!,
    ip2ValW: decodeLayer(sub(w, 9))!,
    ip2ValB: decodeLayer(sub(w, 10))!,
  };
}

// --------------------------------------------------------------- forward

// For each of the 9 kernel taps, the valid (out, in) square pairs on an 8x8 board.
const TAPS: { outs: Int32Array; ins: Int32Array }[] = (() => {
  const taps = [];
  for (let ky = 0; ky < 3; ky++) {
    for (let kx = 0; kx < 3; kx++) {
      const outs: number[] = [];
      const ins: number[] = [];
      for (let y = 0; y < 8; y++) {
        const iy = y + ky - 1;
        if (iy < 0 || iy > 7) continue;
        for (let x = 0; x < 8; x++) {
          const ix = x + kx - 1;
          if (ix < 0 || ix > 7) continue;
          outs.push(y * 8 + x);
          ins.push(iy * 8 + ix);
        }
      }
      taps.push({ outs: Int32Array.from(outs), ins: Int32Array.from(ins) });
    }
  }
  return taps;
})();

/**
 * im2col for a 3x3 kernel: col[(c*9+k)*64 + sq] = input[c][neighbour(sq,k)] (0 when off-board).
 * Channels that are entirely zero are flagged so they can be skipped.
 */
function im2col(input: Float32Array, C: number, col: Float32Array, active: Uint8Array) {
  col.fill(0);
  for (let c = 0; c < C; c++) {
    const base = c * 64;
    let any = 0;
    for (let s = 0; s < 64; s++) if (input[base + s] !== 0) { any = 1; break; }
    active[c] = any;
    if (!any) continue;
    for (let k = 0; k < 9; k++) {
      const t = TAPS[k];
      const dst = (c * 9 + k) * 64;
      const outs = t.outs;
      const ins = t.ins;
      for (let j = 0; j < outs.length; j++) col[dst + outs[j]] = input[base + ins[j]];
    }
  }
}

function conv(layer: ConvLayer, input: Float32Array, out: Float32Array, relu: boolean, scratch: Scratch) {
  const { inC, outC, k, w, scale, shift } = layer;
  const kk = k * k;
  const acc = scratch.acc;
  if (k === 3) {
    const col = scratch.col;
    const active = scratch.active;
    im2col(input, inC, col, active);
    for (let o = 0; o < outC; o++) {
      acc.fill(0);
      const wBase = o * inC * 9;
      for (let c = 0; c < inC; c++) {
        if (!active[c]) continue;
        for (let t = 0; t < 9; t++) {
          const wv = w[wBase + c * 9 + t];
          if (wv === 0) continue;
          const cb = (c * 9 + t) * 64;
          for (let s = 0; s < 64; s++) acc[s] += wv * col[cb + s];
        }
      }
      const sc = scale[o];
      const sh = shift[o];
      const ob = o * 64;
      for (let s = 0; s < 64; s++) {
        const v = acc[s] * sc + sh;
        out[ob + s] = relu && v < 0 ? 0 : v;
      }
    }
  } else {
    // 1x1
    for (let o = 0; o < outC; o++) {
      acc.fill(0);
      for (let c = 0; c < inC; c++) {
        const wv = w[o * inC * kk + c];
        if (wv === 0) continue;
        const ib = c * 64;
        for (let s = 0; s < 64; s++) acc[s] += wv * input[ib + s];
      }
      const sc = scale[o];
      const sh = shift[o];
      const ob = o * 64;
      for (let s = 0; s < 64; s++) {
        const v = acc[s] * sc + sh;
        out[ob + s] = relu && v < 0 ? 0 : v;
      }
    }
  }
}

interface Scratch {
  acc: Float32Array;
  col: Float32Array;
  active: Uint8Array;
}

export interface NetOutput {
  /** 80*64 raw policy logits, index = plane*64 + fromSquare (side-to-move frame). */
  policy: Float32Array;
  /** win / draw / loss probabilities for the side to move. */
  wdl: [number, number, number];
}

export class MaiaNet {
  readonly w: MaiaWeights;
  private scratch: Scratch;
  private bufA: Float32Array;
  private bufB: Float32Array;
  private bufC: Float32Array;

  constructor(weights: MaiaWeights) {
    this.w = weights;
    const C = weights.filters;
    this.scratch = {
      acc: new Float32Array(64),
      col: new Float32Array(112 * 9 * 64),
      active: new Uint8Array(112),
    };
    this.bufA = new Float32Array(C * 64);
    this.bufB = new Float32Array(C * 64);
    this.bufC = new Float32Array(C * 64);
  }

  forward(planes: Float32Array): NetOutput {
    const W = this.w;
    const C = W.filters;
    const s = this.scratch;
    let x = this.bufA;
    let t = this.bufB;
    const r = this.bufC;

    conv(W.input, planes, x, true, s);

    for (const blk of W.blocks) {
      conv(blk.conv1, x, t, true, s);
      conv(blk.conv2, t, r, false, s);
      if (blk.se) {
        const se = blk.se;
        const pooled = new Float32Array(C);
        for (let c = 0; c < C; c++) {
          let sum = 0;
          const b = c * 64;
          for (let q = 0; q < 64; q++) sum += r[b + q];
          pooled[c] = sum / 64;
        }
        const hidden = new Float32Array(se.hidden);
        for (let h = 0; h < se.hidden; h++) {
          let v = se.b1[h];
          const wb = h * C;
          for (let c = 0; c < C; c++) v += se.w1[wb + c] * pooled[c];
          hidden[h] = v > 0 ? v : 0;
        }
        for (let c = 0; c < C; c++) {
          let g = se.b2[c];
          let bt = se.b2[C + c];
          const gb = c * se.hidden;
          const bb = (C + c) * se.hidden;
          for (let h = 0; h < se.hidden; h++) {
            g += se.w2[gb + h] * hidden[h];
            bt += se.w2[bb + h] * hidden[h];
          }
          const gamma = 1 / (1 + Math.exp(-g));
          const b = c * 64;
          for (let q = 0; q < 64; q++) {
            const v = gamma * r[b + q] + bt + x[b + q];
            t[b + q] = v > 0 ? v : 0;
          }
        }
      } else {
        for (let i = 0; i < C * 64; i++) {
          const v = r[i] + x[i];
          t[i] = v > 0 ? v : 0;
        }
      }
      const tmp = x;
      x = t;
      t = tmp;
    }

    // policy head
    conv(W.policy1, x, t, true, s);
    const policy = new Float32Array(W.policy.outC * 64);
    conv(W.policy, t, policy, false, s);

    // value head
    const v = new Float32Array(W.value.outC * 64);
    conv(W.value, x, v, true, s);
    const nHidden = W.ip1ValB.length;
    const nIn = v.length;
    const hid = new Float32Array(nHidden);
    for (let h = 0; h < nHidden; h++) {
      let a = W.ip1ValB[h];
      const wb = h * nIn;
      for (let i = 0; i < nIn; i++) a += W.ip1ValW[wb + i] * v[i];
      hid[h] = a > 0 ? a : 0;
    }
    const nOut = W.ip2ValB.length;
    const logits = new Float32Array(nOut);
    for (let o = 0; o < nOut; o++) {
      let a = W.ip2ValB[o];
      for (let h = 0; h < nHidden; h++) a += W.ip2ValW[o * nHidden + h] * hid[h];
      logits[o] = a;
    }
    let wdl: [number, number, number];
    if (nOut === 3) {
      const m = Math.max(logits[0], logits[1], logits[2]);
      const e = [Math.exp(logits[0] - m), Math.exp(logits[1] - m), Math.exp(logits[2] - m)];
      const z = e[0] + e[1] + e[2];
      wdl = [e[0] / z, e[1] / z, e[2] / z];
    } else {
      const q = Math.tanh(logits[0]);
      wdl = [(1 + q) / 2, 0, (1 - q) / 2];
    }
    return { policy, wdl };
  }
}
