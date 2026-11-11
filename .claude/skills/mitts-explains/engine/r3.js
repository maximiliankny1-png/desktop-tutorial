// ---------- /mitts-explains kit: the "Ref 3" house style (11 Nov 2026; user: "make the skill do THIS exactly") ----------
// Load after lib.js, timeline.js, geo.js (LAND), mitts_vector.js, draw.js; then the episode's shots.js defines renderFrame(f).
// Worked example: mitts-survives/mitts-explains/ref3_whatif/ (the approved 11 s preview).
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const c = canvas.getContext('2d');
const SC = id => TL.scenes.find(s => s.id === id);
const S0 = id => SC(id).start, SE = id => SC(id).start + SC(id).dur;
const WT = (id, re, n = 0) => { const s = SC(id); const h = TL.words.filter(w => w.s >= s.start && w.s < s.start + s.dur && re.test(w.w)); return h.length ? h[Math.min(n, h.length - 1)].s : 1e9; };
const DUR = TL.total, TOTAL_FRAMES = Math.round(DUR * FPS);
window.READY = Promise.all(['500', '600', '800'].map(w => document.fonts.load(`${w} 40px Poppins`)));
const pop = (t, t0, d = .35) => backOut(clamp((t - t0) / d));
const fin = (t, t0, d = .3) => easeOut(clamp((t - t0) / d));

// ---------- backgrounds ----------
function fillBg(stops, x0 = 0, y0 = 0, x1 = 0, y1 = H) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function radial(x, y, r, col, a = 1) { c.save(); c.globalAlpha *= a; glow(c, x, y, r, col); c.restore(); }
function specks(t, n = 70, seed = 7, a = 1) {
  const R = rng(seed); c.save();
  for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, s = 1.5 + R() * 3, tw = .5 + .5 * Math.sin(t * (1 + R() * 2) + i);
    circle(c, x, y + Math.sin(t * .3 + i) * 4, s); c.fillStyle = `rgba(200,210,255,${(.25 + .5 * tw) * a})`; c.fill(); }
  c.restore();
}
function star4(x, y, r, col = '#fff', a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.beginPath(); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; c.quadraticCurveTo(0, 0, Math.cos(an) * r, Math.sin(an) * r); c.quadraticCurveTo(0, 0, Math.cos(an + Math.PI / 4) * r * .18, Math.sin(an + Math.PI / 4) * r * .18); } c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }

// ---------- the Earth (real Natural Earth coastlines, reference colours: green land, yellow highlands, white ice) ----------
const D2R = Math.PI / 180;
function ortho(lon, lat, lon0, lat0) {
  const l = (lon - lon0) * D2R, p = lat * D2R, p0 = lat0 * D2R;
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  let x = Math.cos(p) * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
  if (cosc < 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; }
  return [x, -y, cosc];
}
function polyPath(poly, lon0, lat0, r) {   // a lon/lat ring, clipped to the visible hemisphere (hidden stretches follow the limb)
  const P = poly.map(([lo, la]) => ortho(lo, la, lon0, lat0)); const vi = P.findIndex(q => q[2] > 0); if (vi < 0) return false;
  const Rr = P.slice(vi).concat(P.slice(0, vi)); let hidden = false, exitA = 0;
  const arcTo = (px, py) => { let a2 = Math.atan2(py, px), d = a2 - exitA; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; c.arc(0, 0, r, exitA, exitA + d, d < 0); };
  Rr.forEach(([px, py, cc], k) => { if (cc > 0) { if (hidden) { arcTo(px, py); hidden = false; } k ? c.lineTo(px * r, py * r) : c.moveTo(px * r, py * r); }
    else if (!hidden) { hidden = true; exitA = Math.atan2(py, px); c.lineTo(Math.cos(exitA) * r, Math.sin(exitA) * r); } });
  if (hidden) arcTo(Rr[0][0], Rr[0][1]);
  c.closePath(); return true;
}
const capRing = (lat) => Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]);
const HIGH = [[13, 23, .16], [45, 24, .1], [133, -25, .13], [105, 43, .1], [88, 33, .1], [-110, 38, .09], [-68, -20, .08], [22, -23, .08], [60, 45, .08], [-45, -10, .06]];
const LANDS = LAND.filter(p => !p.some(q => q[1] < -60)).map(p => ({ p, ice: p.reduce((a, q) => a + q[1], 0) / p.length > 62 }));
function earthR(x, y, r, lon0, o = {}) {
  const lat0 = o.lat0 != null ? o.lat0 : 18, sun = o.sun || [-.75, -.55];
  radial(x, y, r * 1.55, 'rgba(80,170,255,.45)');
  c.save(); c.translate(x, y);
  circle(c, 0, 0, r); const g = c.createRadialGradient(-r * .35, -r * .4, r * .05, 0, 0, r); g.addColorStop(0, '#3FA2FF'); g.addColorStop(1, '#1747C2'); c.fillStyle = g; c.fill();
  c.save(); circle(c, 0, 0, r); c.clip();
  // shallow-sea halo around coasts, then land
  LANDS.forEach(({ p }) => { if (polyPath(p, lon0, lat0, r)) { c.lineWidth = r * .045; c.strokeStyle = 'rgba(110,210,255,.55)'; c.lineJoin = 'round'; c.stroke(); } });
  c.beginPath(); LANDS.forEach(({ p, ice }) => { if (!ice) polyPath(p, lon0, lat0, r); }); c.fillStyle = '#35B44A'; c.fill();
  // highlands / deserts: soft yellow-green bands, clipped to the land
  c.save(); c.beginPath(); LANDS.forEach(({ p, ice }) => { if (!ice) polyPath(p, lon0, lat0, r); }); c.clip();
  HIGH.forEach(([lo, la, s]) => { const q = ortho(lo, la, lon0, lat0); if (q[2] <= 0) return; const rr = r * s * 2.2;
    glow(c, q[0] * r, q[1] * r, rr, 'rgba(160,215,60,.95)'); glow(c, q[0] * r, q[1] * r, rr * .6, 'rgba(240,225,70,.95)'); });
  c.restore();
  c.beginPath(); LANDS.forEach(({ p, ice }) => { if (ice) polyPath(p, lon0, lat0, r); }); c.fillStyle = '#EAF5FF'; c.fill();
  c.beginPath(); polyPath(capRing(72), lon0, lat0, r); c.fillStyle = 'rgba(236,246,255,.92)'; c.fill();
  c.beginPath(); polyPath(capRing(-68).reverse(), lon0, lat0, r); c.fillStyle = 'rgba(236,246,255,.92)'; c.fill();
  // night side, away from the Sun (the light stays fixed while the planet turns under it)
  const [sx, sy] = sun, n = Math.hypot(sx, sy), ux = sx / n, uy = sy / n;
  const ng = c.createLinearGradient(ux * r * .1, uy * r * .1, -ux * r, -uy * r); ng.addColorStop(0, 'rgba(10,8,60,0)'); ng.addColorStop(.35, 'rgba(10,8,60,.35)'); ng.addColorStop(1, 'rgba(10,8,60,.72)');
  c.fillStyle = ng; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
  circle(c, 0, 0, r); c.lineWidth = r * .025; c.strokeStyle = 'rgba(190,235,255,.55)'; c.stroke();
  ellipse(c, ux * r * .5, uy * r * .5, r * .22, r * .11, Math.atan2(uy, ux) + Math.PI / 2); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  c.restore();
}
// spin: degrees of longitude turned so far (integral of the spin rate)
// ---------- shared reference-style pieces ----------
function pill(x, y, str, bg, size = 44, k = 1, col = '#fff') {
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = `700 ${size}px Poppins`;
  const w = c.measureText(str).width + size * 1.15, h = size * 1.55; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = bg; c.fill();
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, 0, size * .05); c.restore();
}
function bubble(x, y, lines, k, tail = [-.25, 1]) {
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = '700 50px Poppins';
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 80, h = lines.length * 60 + 50;
  c.beginPath(); c.moveTo(w * tail[0] - 26, h / 2 - 4); c.lineTo(w * tail[0], h / 2 + 46); c.lineTo(w * tail[0] + 26, h / 2 - 4); c.fillStyle = '#fff'; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, 44); c.fill();
  c.fillStyle = '#1A1470'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * 60 + 3));
  c.restore();
}
function gradText(str, x, y, size, stops, ext, extCol, weight = 800, k = 1, vertical = true) {
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = `${weight} ${size}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = ext; i > 0; i--) { c.fillStyle = extCol; c.fillText(str, 0, i * size * .012); }
  const wdt = c.measureText(str).width; const g = vertical ? c.createLinearGradient(0, -size * .42, 0, size * .4) : c.createLinearGradient(-wdt / 2, 0, wdt / 2, 0);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillText(str, 0, 0); c.restore();
}

// semicircle gauge with a counting readout (reference: the temperature gauge). v: 0 (left) .. 1 (right)
function gauge(x, y, r, v, label) {  // v: 0 (left) .. 1 (right)
  c.save(); c.translate(x, y);
  const g = c.createLinearGradient(-r, 0, r, 0); ['#F0264E', '#FF8A1F', '#FFE24A', '#FFFFFF', '#8CC4FF', '#2F5BEA'].forEach((s, i) => g.addColorStop(i / 5, s));
  c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.arc(0, 0, r * .62, 0, Math.PI, true); c.closePath(); c.fillStyle = g; c.fill();
  c.beginPath(); c.arc(0, 0, r * .62, Math.PI, 0); c.closePath(); c.fillStyle = '#16106A'; c.fill();
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, l = i % 3 ? .08 : .14; c.beginPath(); c.moveTo(Math.cos(a) * r * (.97 - l), Math.sin(a) * r * (.97 - l)); c.lineTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); c.lineWidth = i % 3 ? 4 : 6; c.strokeStyle = 'rgba(20,20,80,.55)'; c.lineCap = 'round'; c.stroke(); }
  const a = Math.PI + v * Math.PI; c.save(); c.rotate(a); c.beginPath(); c.moveTo(r * 1.0, 0); c.lineTo(r * 1.18, -22); c.lineTo(r * 1.18, 22); c.closePath(); c.fillStyle = '#F01FB8'; c.fill(); c.restore();
  c.font = '700 54px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(label, 0, -r * .26);
  c.restore();
}

// ---------- captions: short sentence-case phrases (<= 3 words / 18 chars, break on punctuation and pauses), SemiBold, soft shadow ----------
const CH = (() => { const out = []; let cur = null;
  TL.words.forEach((w, i) => { const txt = w.w.trim(); const prev = TL.words[i - 1];
    const brk = !cur || cur.n >= 3 || cur.txt.length + txt.length > 18 || /[,.?!]$/.test(prev ? prev.w.trim() : '') || (prev && w.s - prev.e > .25);
    if (brk) { cur = { s: w.s, e: w.e, txt, n: 1 }; out.push(cur); } else { cur.txt += ' ' + txt; cur.e = w.e; cur.n++; } });
  out.forEach((ch, i) => ch.until = out[i + 1] ? out[i + 1].s : ch.e + .6); return out; })();
// from: no caption for phrases that start before this time (the title card carries the hook, like the reference)
function captions(t, from = 0, y = 1395) {
  const ch = CH.find(x => t >= x.s - .02 && t < x.until); if (!ch || ch.s < from) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = '600 56px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,20,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 3; c.fillStyle = '#fff'; c.fillText(ch.txt, 540, y); c.restore();
}

// ---------- transitions (the reference's smooth ones; never a plain cut) ----------
// zoomThrough: shot A scales up past the camera and fades while shot B fades in under it; the hero object glides from its
// place in A to its place in B and is drawn ONCE on top (so the eye stays on it). drawA(z, fade) must skip the hero when z > 1.
function zoomThrough(t, t0, d, o) {
  const k = ease(clamp((t - t0) / d)); o.b(k); c.save(); c.globalAlpha = 1 - k; o.a(1 + k * (o.zoom || 2.6), 1 - k); c.restore();
  if (o.hero) o.hero(lerp(o.from[0], o.to[0], k), lerp(o.from[1], o.to[1], k), lerp(o.from[2], o.to[2], k), k);
}
// insetGrow: a circle window pops up (backOut) at `at` showing the next shot zoomed in, holds, then grows to fill the frame.
// o: {t0 (pop), t1 (start growing), t2 (full), at: [x, y], r0, ring, under(), inside()}
function insetGrow(t, o) {
  o.under();
  const kp = backOut(clamp((t - o.t0) / (o.pop || .3))), kg = ease(clamp((t - o.t1) / (o.t2 - o.t1)));
  const cx = lerp(o.at[0], 540, kg), cy = lerp(o.at[1], 960, kg), r = (o.r0 || 210) * kp + kg * 1050;
  if (r <= 1) return;
  c.save(); circle(c, cx, cy, r); c.clip();
  c.save(); c.translate(cx, cy); const s = lerp(o.zoom || 1.25, 1, kg); c.scale(s, s); c.translate(-540, -960); o.inside(); c.restore();
  c.restore();
  if (kg < 1) { circle(c, cx, cy, r); c.lineWidth = 14 * (1 - kg); c.strokeStyle = o.ring || '#2A33E0'; c.stroke(); }
}
// wipe: a white line sweeps left -> right revealing shot B (before/after of the same thing, e.g. a colour change)
function wipe(t, t0, d, drawA, drawB) {
  const k = ease(clamp((t - t0) / d)), x = k * W; drawA();
  c.save(); c.beginPath(); c.rect(0, 0, x, H); c.clip(); drawB(); c.restore();
  if (k > 0 && k < 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - 5, 0, 10, H); c.restore(); }
}
// pan: one continuous vertical camera move from shot A (top) down to shot B (below), or up with dir = -1 (ocean -> ice)
function pan(t, t0, d, drawA, drawB, dir = 1) {
  const off = ease(clamp((t - t0) / d)) * H, reg = (y0, y1, ty, fn) => { c.save(); c.beginPath(); c.rect(0, y0, W, y1 - y0); c.clip(); c.translate(0, ty); fn(); c.restore(); };
  if (dir > 0) { reg(0, H - off, -off, drawA); reg(H - off, H, H - off, drawB); } else { reg(off, H, off, drawA); reg(0, off, off - H, drawB); }
}
function resetCtx() { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; }
window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
