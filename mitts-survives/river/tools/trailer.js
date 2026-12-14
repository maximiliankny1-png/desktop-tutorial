// Trailer overlay + framing (loaded by tools/trailer.html after the engine). Units: output px 1080x1920.
const OC = document.getElementById('o'), O = OC.getContext('2d'), EC = document.getElementById('c');
const OW = 1080, OH = 1920, LW = 1920, LH = 1080, K = 16 / 9;           // logical engine frame 1920x1080, device = logical * K
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => u * u * (3 - 2 * u);
let PLAN = null; const FR = {};
window.setPlan = p => { PLAN = p; let t = 0; p.segs.forEach((g, i) => g.i = i); for (const g of p.segs) { g.o0 = t; t += g.dur; g.o1 = t; } PLAN.total = t; return Math.round(t * p.fps); };

// ---- framing: where are the characters on screen?
function figsAt(te) { window.LINT = []; renderFrame(Math.round(te * FPS)); const L = window.LINT; window.LINT = null; const seen = {}, out = [];
  for (const q of L) { if (!q.scr || q.pose === 'off' || (q.a != null && q.a < .3)) continue; const key = (q.id || q.kind) + ':' + Math.round(q.scr[0] / 40); if (seen[key]) continue; seen[key] = 1;
    const [x, y, s] = q.scr; if (x < -100 || x > LW + 100 || y < 0) continue; out.push({ id: q.id, kind: q.kind, x, y, s }); } return out; }
function focusX(g, te) { const F = figsAt(te); let pick = F;
  if (g.focus && g.focus.length) { const m = F.filter(f => g.focus.includes(f.id)); if (m.length) pick = m; }
  const people = pick.filter(f => f.s > 60); if (people.length) pick = people;
  if (!pick.length) return LW / 2;
  const xs = pick.map(f => f.x), lo = Math.min(...xs), hi = Math.max(...xs), w = LH * 9 / 16 / (g.z || 1);
  if (hi - lo <= w * .72) return (lo + hi) / 2;
  // too spread for one vertical frame: the figure nearest the centre of the episode frame (the director's subject)
  return pick.reduce((p, f) => Math.abs(f.x - LW / 2) < Math.abs(p.x - LW / 2) ? f : p).x; }
function framing(g) { if (FR[g.i]) return FR[g.i];
  const z = g.z || 1; // crop window: 607.5/z x 1080/z logical px
  const w = LH * 9 / 16 / z, h = LH / z, half = w / 2;
  let a, b; if (g.cx != null) { a = b = g.cx * LW; } else { const P0 = g.pt0 != null ? g.pt0 : g.t0; a = focusX(g, P0 + .05); b = focusX(g, P0 + g.dur * (g.speed || 1) - .05); if (Math.abs(a - b) < 60) a = b = (a + b) / 2; }
  if (g.cx1 != null) b = g.cx1 * LW;
  const clampX = x => cl(x, half, LW - half); const cy = (g.cy != null ? g.cy : .5) * LH;
  return FR[g.i] = { a: clampX(a), b: clampX(b), w, h, y: cl(cy - h / 2, 0, LH - h) }; }

// ---- text helpers
function txt(str, x, y, font, fill, o = {}) { O.font = font; O.textAlign = o.align || 'center'; O.textBaseline = 'middle'; if (o.ls) O.letterSpacing = o.ls + 'px'; else O.letterSpacing = '0px';
  if (o.stroke) { O.lineJoin = 'round'; O.lineWidth = o.stroke; O.strokeStyle = o.sc || '#000'; O.strokeText(str, x, y); } O.fillStyle = fill; O.fillText(str, x, y); }
function wrap(words, font, maxW) { O.font = font; const lines = []; let cur = [];
  for (const w of words) { const test = [...cur, w].map(q => q.w).join(' '); if (cur.length && O.measureText(test).width > maxW) { lines.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) lines.push(cur); return lines; }

function captions(g, te) { if (!g.caps) return; const ch = g.caps.find((c, i) => te >= c.s - .05 && te < (g.caps[i + 1] ? Math.min(g.caps[i + 1].s - .05, c.e + .6) : c.e + .6)); if (!ch) return;
  const font = (ch.quote ? 'italic ' : '') + '700 66px Poppins', lines = wrap(ch.words, font, 900); const y0 = 1480 - (lines.length - 1) * 44;
  lines.forEach((ln, li) => { O.font = font; const parts = ln.map(q => q.w); const full = parts.join(' '); let x = OW / 2 - O.measureText(full).width / 2;
    for (const q of ln) { const wtxt = q.w + ' ', on = te >= q.s - .02; txt(q.w, x, y0 + li * 88, font, on ? (te < q.e + .05 ? '#ffd23f' : '#ffffff') : 'rgba(255,255,255,.55)', { align: 'left', stroke: 12, sc: 'rgba(0,0,0,.85)' }); x += O.measureText(wtxt).width; } }); }

function cardBG(p, tint) { O.fillStyle = '#050507'; O.fillRect(0, 0, OW, OH); const r = O.createRadialGradient(OW / 2, OH / 2, 100, OW / 2, OH / 2, 1100); r.addColorStop(0, tint || 'rgba(120,20,24,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); O.fillStyle = r; O.fillRect(0, 0, OW, OH); }
function fadeIO(l, d, fi = .12, fo = .12) { return Math.min(cl(l / fi), cl((d - l) / fo)); }

function drawCard(g, l) { cardBG(l, g.tint); const a = fadeIO(l, g.dur, .1, .14), k = .94 + .06 * sm(cl(l / .18));
  O.save(); O.globalAlpha = a; O.translate(OW / 2, OH / 2); O.scale(k, k); const n = g.lines.length, size = g.size || 150, lh = size * 1.02, y0 = -((n - 1) * lh) / 2 - (g.sub ? 40 : 0);
  g.lines.forEach((ln, i) => txt(ln, 0, y0 + i * lh, `${size}px Anton`, i === g.hl ? '#ffd23f' : '#f4efe6', { ls: 2 }));
  if (g.sub) { O.fillStyle = '#e8483f'; O.fillRect(-70, y0 + n * lh - lh / 2 + 22, 140, 6); txt(g.sub, 0, y0 + n * lh - lh / 2 + 80, '700 40px Poppins', '#cfc8bd', { ls: 8 }); }
  O.restore(); }
function drawTitle(g, l) { cardBG(l, 'rgba(40,70,110,.28)'); const k = 1.08 - .08 * sm(cl(l / .25)), a = cl((g.dur - l) / .3);
  O.save(); O.globalAlpha = a; O.translate(OW / 2, OH / 2 - 40); O.scale(k, k);
  txt('MITTS SURVIVES', 0, -170, '700 50px Poppins', '#cfc8bd', { ls: 22 }); txt('THE RIVER', 0, 20, '250px Anton', '#f4efe6', { ls: 4 });
  O.strokeStyle = '#4f8fd0'; O.lineWidth = 9; O.beginPath(); for (let x = -330; x <= 330; x += 6) { const y = 175 + Math.sin(x / 34 + l * 5) * 11; x === -330 ? O.moveTo(x, y) : O.lineTo(x, y); } O.stroke(); O.restore();
  if (l < .12) { O.fillStyle = `rgba(255,255,255,${.85 * (1 - l / .12)})`; O.fillRect(0, 0, OW, OH); } }
function drawCTA(g, l) { // a dark frozen frame behind, then the plug
  if (g.bg != null) { cropFrom(g.bg, { a: g.bgx * LW, b: g.bgx * LW, w: LH * 9 / 16, h: LH, y: 0 }, 0); O.fillStyle = 'rgba(4,4,8,.78)'; O.fillRect(0, 0, OW, OH); } else cardBG(l);
  const a = cl(l / .25); O.save(); O.globalAlpha = a;
  txt('FULL EPISODE', OW / 2, 760, '150px Anton', '#f4efe6', { ls: 3 }); txt('NOW ON YOUTUBE', OW / 2, 920, '112px Anton', '#e8483f', { ls: 3 });
  const k = .9 + .1 * sm(cl((l - .35) / .3)); O.translate(OW / 2, 1110); O.scale(k, k); O.globalAlpha = a * cl((l - .3) / .25);
  O.beginPath(); O.roundRect(-330, -58, 660, 116, 58); O.fillStyle = '#f4efe6'; O.fill(); txt('@mitts_survives', 0, 3, '700 54px Poppins', '#111'); O.restore();
  O.globalAlpha = cl((l - .7) / .3); txt(g.next || '', OW / 2, 1300, '700 38px Poppins', '#cfc8bd', { ls: 10 }); O.globalAlpha = 1; }

function cropFrom(te, fr, u) { renderFrame(Math.round(te * FPS)); const x = fr.a + (fr.b - fr.a) * sm(cl(u)) - fr.w / 2;
  O.drawImage(EC, x * K, fr.y * K, fr.w * K, fr.h * K, 0, 0, OW, OH); }

window.drawOut = n => { const t = n / PLAN.fps; const g = PLAN.segs.find(s => t >= s.o0 && t < s.o1) || PLAN.segs[PLAN.segs.length - 1]; const l = t - g.o0;
  O.setTransform(1, 0, 0, 1, 0, 0); O.globalAlpha = 1;
  if (g.kind === 'shot') { const te = g.t0 + l * (g.speed || 1), tp = g.pt0 != null ? g.pt0 + l * (g.speed || 1) : te; cropFrom(tp, framing(g), l / g.dur); captions(g, te);
    if (g.fadein && l < g.fadein) { O.fillStyle = `rgba(0,0,0,${1 - l / g.fadein})`; O.fillRect(0, 0, OW, OH); }
    if (g.fadeout && g.dur - l < g.fadeout) { O.fillStyle = `rgba(0,0,0,${1 - (g.dur - l) / g.fadeout})`; O.fillRect(0, 0, OW, OH); }
    if (g.flash && l < .14) { O.fillStyle = `rgba(255,255,255,${.75 * (1 - l / .14)})`; O.fillRect(0, 0, OW, OH); } }
  else if (g.kind === 'card') drawCard(g, l);
  else if (g.kind === 'title') drawTitle(g, l);
  else if (g.kind === 'cta') drawCTA(g, l);
  else { O.fillStyle = '#000'; O.fillRect(0, 0, OW, OH); }
  return OC.toDataURL('image/jpeg', .93); };
window.framingOf = i => { const g = PLAN.segs[i]; return framing(g); };
