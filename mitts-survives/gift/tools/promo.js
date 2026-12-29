// Promo overlay for The Gift (28 Dec): native 9:16, no part labels, no logo or black before the hook.
//   hook line on screen from frame one; one-to-three-word captions that pop; whip / zoom / glitch / flash cuts; punch + shake on hits;
//   comic word bursts; a countdown clock; a colour grade per promo; the call to action sits on top of the last picture, so the clip loops.
const OC = document.getElementById('o'), O = OC.getContext('2d'), EC = document.getElementById('c');
const OW = 1080, OH = 1920, LW = 1920, LH = 1080, K = 16 / 9;           // logical engine frame 1920x1080, device = logical * K
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => u * u * (3 - 2 * u);
const thash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let PLAN = null; const FR = {};
window.setPlan = p => { PLAN = p; window.NOTEXT = p.titles === false; let t = 0; p.segs.forEach((g, i) => g.i = i); for (const g of p.segs) { g.o0 = t; t += g.dur; g.o1 = t; } PLAN.total = t; return Math.round(t * p.fps); };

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
  return pick.reduce((p, f) => Math.abs(f.x - LW / 2) < Math.abs(p.x - LW / 2) ? f : p).x; }
function framing(g) { if (FR[g.i]) return FR[g.i];
  const z = g.z || 1; const w = LH * 9 / 16 / z, h = LH / z, half = w / 2;
  let a, b; if (g.cx != null) { a = b = g.cx * LW; } else { const P0 = g.pt0 != null ? g.pt0 : g.t0; a = focusX(g, P0 + .05); b = focusX(g, P0 + g.dur * (g.speed || 1) - .05); if (Math.abs(a - b) < 60) a = b = (a + b) / 2; }
  if (g.cx1 != null) b = g.cx1 * LW;
  const clampX = x => cl(x, half, LW - half); const cy = (g.cy != null ? g.cy : .5) * LH;
  return FR[g.i] = { a: clampX(a), b: clampX(b), w, h, y: cl(cy - h / 2, 0, LH - h), cyc: cy }; }


function txt(str, x, y, font, fill, o = {}) { O.font = font; O.textAlign = o.align || 'center'; O.textBaseline = 'middle'; O.letterSpacing = (o.ls || 0) + 'px';
  if (o.glow) { O.shadowColor = o.glow; O.shadowBlur = o.gb || 30; }
  if (o.stroke) { O.lineJoin = 'round'; O.lineWidth = o.stroke; O.strokeStyle = o.sc || '#000'; O.strokeText(str, x, y); } O.fillStyle = fill; O.fillText(str, x, y); O.shadowBlur = 0; }
function wrap(words, font, maxW) { O.font = font; const lines = []; let cur = [];
  for (const w of words) { const test = [...cur, w].map(q => q.w).join(' '); if (cur.length && O.measureText(test).width > maxW) { lines.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) lines.push(cur); return lines; }

function tSnow(t, dens = 1, big = 1) { const n = Math.round(90 * dens); O.save();
  for (let i = 0; i < n; i++) { const d = .35 + .65 * thash(i), sp = 70 + 160 * d, r = (2 + 5 * d) * big;
    const y = ((thash(i + 7) * (OH + 200) + t * sp) % (OH + 200)) - 100, x = (thash(i + 3) * OW + Math.sin(t * (.6 + d) + i) * 40 * d + OW) % OW;
    O.globalAlpha = .35 + .5 * d; O.fillStyle = '#fff'; O.beginPath(); O.arc(x, y, r, 0, 7); O.fill(); }
  O.restore(); }

const back = u => { const s = 1.9; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
function captions(g, te, yb) { if (!g.caps) return; const ch = g.caps.find((c, i) => te >= c.s - .05 && te < (g.caps[i + 1] ? Math.min(g.caps[i + 1].s - .05, c.e + .5) : c.e + .5)); if (!ch) return;
  const size = 88, font = (ch.quote ? 'italic ' : '') + `700 ${size}px Poppins`, lines = wrap(ch.words, font, 940), k = .7 + .3 * back(cl((te - ch.s + .05) / .16)), y0 = yb - (lines.length - 1) * 54;
  O.save(); O.translate(OW / 2, y0); O.scale(k, k); lines.forEach((ln, li) => { O.font = font; const full = ln.map(q => q.w).join(' '); let x = -O.measureText(full).width / 2;
    for (const q of ln) { const on = te >= q.s - .03 && te < q.e + .06; O.font = font; const w = O.measureText(q.w).width; if (on) { O.fillStyle = PLAN.pill || '#ffd21e'; O.beginPath(); O.roundRect(x - 16, li * 108 - 56, w + 32, 112, 26); O.fill(); } txt(q.w, x, li * 108, font, on ? '#1a0b2e' : '#fff', { align: 'left', stroke: on ? 0 : 18, sc: '#1a0b2e' }); O.font = font; x += O.measureText(q.w + ' ').width; } }); O.restore(); }
// the hook line: Anton, slanted, thick ink, slams in on frame one
function headline(lines, y, size, a, k = 1) { O.save(); O.globalAlpha = a; O.translate(OW / 2, y); O.rotate(-.035); O.scale(k, k); O.transform(1, 0, -.08, 1, 0, 0); O.textAlign = 'center'; O.textBaseline = 'middle'; O.lineJoin = 'round'; O.letterSpacing = '0px';
  lines.forEach((ln, i) => { O.font = `${size}px Anton`; let sz = size; const mw = O.measureText(ln).width; if (mw > 960) { sz *= 960 / mw; O.font = `${sz}px Anton`; } const yy = i * size * 1.06; for (let q = 14; q >= 0; q -= 2) { O.lineWidth = sz * .2; O.strokeStyle = '#1a0b2e'; O.strokeText(ln, q * .5, yy + q); }
    const gr = O.createLinearGradient(0, yy - sz * .5, 0, yy + sz * .5); gr.addColorStop(0, '#fff'); gr.addColorStop(1, i === lines.length - 1 ? (PLAN.pill || '#ffd21e') : '#fff3c0'); O.fillStyle = gr; O.fillText(ln, 0, yy); }); O.restore(); }
function burst(b, l) { const u = (l - b.at) / (b.dur || .75); if (u < 0 || u > 1) return; const k = back(cl(u / .18)) * (1 + u * .08), a = cl((1 - u) / .2); O.save(); O.globalAlpha = a; O.translate(b.x || 540, b.y || 560); O.rotate(b.rot == null ? -.1 : b.rot); O.scale(k, k);
  for (const [r, c] of [[1.09, '#1a0b2e'], [1, b.col || '#ff2a5a']]) { O.beginPath(); for (let i = 0; i < 28; i++) { const q = i / 28 * 6.283, d = (i % 2 ? 1 : .76) * r * (1 + .08 * thash(i)); O[i ? 'lineTo' : 'moveTo'](Math.cos(q) * 400 * d, Math.sin(q) * 215 * d); } O.closePath(); O.fillStyle = c; O.fill(); }
  txt(b.t, 0, 6, `${b.size || 170}px Anton`, '#fff', { stroke: 26, sc: '#1a0b2e' }); O.restore(); }
function timer(t) { const T = PLAN.timer; if (!T) return; const u = cl(t / PLAN.total), left = Math.max(0, T[0] + (T[1] - T[0]) * u), s = Math.floor(left), str = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; O.save(); O.translate(OW / 2, 250); const p = 1 + .05 * Math.max(0, Math.sin(t * 6.283)); O.scale(p, p); O.beginPath(); O.roundRect(-190, -62, 380, 124, 62); O.fillStyle = '#1a0b2e'; O.fill(); O.beginPath(); O.roundRect(-180, -52, 360, 104, 52); O.fillStyle = '#ff1f4b'; O.fill(); txt(str, 0, 5, '92px Anton', '#fff', { ls: 4 }); O.restore(); }
function crop(te, fr, u, g) { renderFrame(Math.round(te * FPS)); let zz = 1 + (g.push || 0) * sm(cl(u)); const lt = u * g.dur; if (g.hit) zz *= 1 + .1 * (1 - sm(cl(lt / .3))); if (g.tr === 'zoom') zz *= 1 + .7 * Math.pow(1 - cl(lt / .2), 2);
  const w = fr.w / zz, h = fr.h / zz; let x = cl(fr.a + (fr.b - fr.a) * sm(cl(u)) - w / 2, 0, LW - w), y = Math.max(0, cl(fr.cyc - h / 2, 0, Math.max(0, LH - h))); const e = g.hit ? Math.max(0, 1 - lt / .4) : 0, sx = Math.sin(lt * 90) * 18 * e, sy = Math.cos(lt * 77) * 13 * e;
  const wide = (g.z || 1) < 1; if (wide) { const cw = LH * 9 / 16, bx = cl((fr.a + (fr.b - fr.a) * u) - cw / 2, 0, LW - cw); O.save(); O.filter = 'blur(36px)'; O.drawImage(EC, bx * K, 0, cw * K, LH * K, -80, -120, OW + 160, OH + 240); O.restore(); const ph = OW * LH / w, py = (OH - ph) / 2 - 20; if (!crop.q) { crop.q = document.createElement('canvas'); crop.q.width = OW; crop.q.height = OH; } const q = crop.q.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, OW, OH); q.drawImage(EC, x * K, 0, w * K, LH * K, 0, py, OW, ph); q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, py, 0, py + ph); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(.12, '#000'); m.addColorStop(.88, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, OW, OH); }
  const dr = (dx, dy, a = 1, k = 1) => { if (wide) { O.globalAlpha = a; O.drawImage(crop.q, dx - (k - 1) * OW / 2 + sx - 20 * e, dy - (k - 1) * OH / 2 + sy - 20 * e, OW * k + 40 * e, OH * k + 40 * e); O.globalAlpha = 1; return; } O.globalAlpha = a; O.drawImage(EC, x * K, y * K, w * K, h * K, dx - (k - 1) * OW / 2 + sx - 20 * e, dy - (k - 1) * OH / 2 + sy - 20 * e, OW * k + 40 * e, OH * k + 40 * e); O.globalAlpha = 1; };
  if (g.tr === 'whip' && lt < .2) { const v = Math.pow(1 - lt / .2, 2), d = (g.i % 2 ? 1 : -1) * v * OW * .9; for (let i = 0; i < 7; i++) dr(d * (1 + (i - 3) * .09), 0, 1 / (i + 1)); if (Math.abs(d) > 1) { for (let i = 0; i < 4; i++) dr(d - Math.sign(d) * OW * (1 + i * .04), 0, 1 / (i + 1)); } }
  else if (g.tr === 'zoom' && lt < .2) { const v = 1 - lt / .2; for (let i = 0; i < 5; i++) dr(0, 0, 1 / (i + 1), 1 + i * .06 * v); }
  else dr(0, 0);
  if (g.ghost || (g.tr === 'glitch' && lt < .3)) { const s = 12 + 8 * Math.sin(lt * 31); O.save(); O.globalCompositeOperation = 'screen'; dr(-s, 0, .4); dr(s, 0, .3); O.restore(); O.fillStyle = 'rgba(0,230,255,.12)'; O.fillRect(0, 0, OW, OH); for (let j = 0; j < 3; j++) { const by = thash(Math.floor(lt * 18) + j * 3) * OH; O.drawImage(OC, 0, by, OW, 50, (thash(Math.floor(lt * 18) + j) - .5) * 90, by, OW, 50); } } }
function cta(l, d) { const a = cl(l / .25), k = .8 + .2 * back(cl(l / .3)); const g = O.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, `rgba(20,5,50,${.85 * a})`); g.addColorStop(1, 'rgba(20,5,50,0)'); O.fillStyle = g; O.fillRect(0, 0, OW, 760); headline(['FULL EPISODE', 'ON YOUTUBE'], 250, 160, a, k); O.save(); O.globalAlpha = a; O.translate(OW / 2, 600); O.scale(k, k); O.beginPath(); O.roundRect(-330, -56, 660, 112, 56); O.fillStyle = '#ff1f4b'; O.fill(); O.lineWidth = 8; O.strokeStyle = '#1a0b2e'; O.stroke(); txt('@mitts_survives', 0, 4, '700 56px Poppins', '#fff'); O.restore(); }
function titleCard(g, l) { const b = O.createLinearGradient(0, 0, 0, OH); b.addColorStop(0, '#3a0ac8'); b.addColorStop(.55, '#ff2f8e'); b.addColorStop(1, '#ffb01a'); O.fillStyle = b; O.fillRect(0, 0, OW, OH); O.save(); O.translate(540, 900); O.rotate(l * .12); O.fillStyle = 'rgba(255,230,120,.2)'; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; O.beginPath(); O.moveTo(0, 0); O.lineTo(Math.cos(a) * 2200, Math.sin(a) * 2200); O.lineTo(Math.cos(a + .19) * 2200, Math.sin(a + .19) * 2200); O.fill(); } O.restore(); headline(['THE GIFT'], 860, 330, 1, .75 + .25 * back(cl(l / .22))); txt('MITTS SURVIVES', OW / 2, 1130, '700 62px Poppins', '#fff', { stroke: 16, sc: '#1a0b2e', ls: 10 }); tSnow(l + 4, 1.2, 1.2); }
window.drawOut = n => { const t = n / PLAN.fps, g = PLAN.segs.find(s => t >= s.o0 && t < s.o1) || PLAN.segs[PLAN.segs.length - 1], l = t - g.o0; O.setTransform(1, 0, 0, 1, 0, 0); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over';
  if (g.kind === 'title') titleCard(g, l);
  else { const te = g.t0 + l * (g.speed || 1), tp = g.pt0 != null ? g.pt0 + l * (g.psp || g.speed || 1) : te; crop(tp, framing(g), l / g.dur, g);
    O.save(); O.globalCompositeOperation = 'soft-light'; O.globalAlpha = .35; const gr = O.createLinearGradient(0, 0, 0, OH); (PLAN.grade || ['#ffb0e0', '#8a7bff']).forEach((c, i, A) => gr.addColorStop(i / (A.length - 1), c)); O.fillStyle = gr; O.fillRect(0, 0, OW, OH); O.restore();
    const v = O.createLinearGradient(0, 1180, 0, OH); v.addColorStop(0, 'rgba(20,5,50,0)'); v.addColorStop(1, 'rgba(40,10,110,.3)'); O.fillStyle = v; O.fillRect(0, 1180, OW, OH - 1180);
    if (g.tr === 'flash' && l < .16) { O.fillStyle = `rgba(255,255,255,${.9 * (1 - l / .16)})`; O.fillRect(0, 0, OW, OH); } else if (g.hit && l < .1) { O.fillStyle = `rgba(255,240,200,${.5 * (1 - l / .1)})`; O.fillRect(0, 0, OW, OH); }
    for (const b of g.bursts || []) burst(b, l); captions(g, te, 1470); }
  if (PLAN.titles === false) return OC.toDataURL('image/jpeg', .95);   // v2: captions only
  const HD = PLAN.hookDur || 3, C0 = PLAN.total - (PLAN.ctaDur || 2.6);
  if (t < HD) { const a = cl((HD - t) / .2); const s = O.createLinearGradient(0, 0, 0, 700); s.addColorStop(0, `rgba(20,5,50,${.6 * a})`); s.addColorStop(1, 'rgba(20,5,50,0)'); O.fillStyle = s; O.fillRect(0, 0, OW, 700); headline(PLAN.hook, 270, 185, a, 1.25 - .25 * back(cl((t + .06) / .2))); }
  else if (t < C0) { timer(t); const nt = PLAN.notes && PLAN.notes.find(q => t >= q[0] && t < q[1]); if (nt) headline(nt[2], 300, 130, Math.min(1, cl((nt[1] - t) / .2)), .8 + .2 * back(cl((t - nt[0]) / .2))); }
  if (t >= C0) cta(t - C0);
  return OC.toDataURL('image/jpeg', .95); };
window.framingOf = i => framing(PLAN.segs[i]);
