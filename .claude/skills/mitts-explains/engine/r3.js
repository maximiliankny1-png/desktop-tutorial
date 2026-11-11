// ---------- /mitts-explains kit: the "Ref 3" house style (11 Nov 2026; user: "make the skill do THIS exactly") ----------
// Load after lib.js, timeline.js, geo.js (LAND), mitts_vector.js, draw.js; then the episode's shots.js defines renderFrame(f).
// Worked example: mitts-survives/mitts-explains/ref3_whatif/ (the approved 11 s preview).
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const c = canvas.getContext('2d');
const SC = id => TL.scenes.find(s => s.id === id);
const S0 = id => SC(id).start, SE = id => SC(id).start + SC(id).dur;
const WT = (id, re, n = 0) => { const s = SC(id); const h = TL.words.filter(w => w.s >= s.start && w.s < s.start + s.dur && re.test(w.w)); return h.length ? h[Math.min(n, h.length - 1)].s : 1e9; };
const DUR = TL.total, TOTAL_FRAMES = Math.round(DUR * FPS);
const V2 = !!window.R3_V2, R3F = V2 ? 'Outfit' : 'Poppins';   // V2 (11 Nov, 1:1 Ref 3): Outfit type, outlined captions, contour-banded land
window.READY = Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px ${R3F}`)));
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
  if (V2) {
    const land = ice => { c.beginPath(); LANDS.forEach(L => { if (L.ice === ice) polyPath(L.p, lon0, lat0, r); }); };
    c.lineJoin = 'round'; land(false); c.lineWidth = r * .075; c.strokeStyle = 'rgba(80,180,255,.55)'; c.stroke();
    c.save(); land(false); c.clip(); c.fillStyle = '#DCCF2C'; c.fillRect(-r, -r, 2 * r, 2 * r);
    land(false); c.lineWidth = r * .2; c.strokeStyle = '#8ECB38'; c.stroke(); c.lineWidth = r * .085; c.strokeStyle = '#2FAE4A'; c.stroke(); c.restore();
    c.save(); land(true); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-r, -r, 2 * r, 2 * r); land(true); c.lineWidth = r * .07; c.strokeStyle = '#CFE8FF'; c.stroke(); c.restore();
  } else {
  // shallow-sea halo around coasts, then land
    LANDS.forEach(({ p }) => { if (polyPath(p, lon0, lat0, r)) { c.lineWidth = r * .045; c.strokeStyle = 'rgba(110,210,255,.55)'; c.lineJoin = 'round'; c.stroke(); } });
    c.beginPath(); LANDS.forEach(({ p, ice }) => { if (!ice) polyPath(p, lon0, lat0, r); }); c.fillStyle = '#35B44A'; c.fill();
    // highlands / deserts: soft yellow-green bands, clipped to the land
    c.save(); c.beginPath(); LANDS.forEach(({ p, ice }) => { if (!ice) polyPath(p, lon0, lat0, r); }); c.clip();
    HIGH.forEach(([lo, la, s]) => { const q = ortho(lo, la, lon0, lat0); if (q[2] <= 0) return; const rr = r * s * 2.2;
      glow(c, q[0] * r, q[1] * r, rr, 'rgba(160,215,60,.95)'); glow(c, q[0] * r, q[1] * r, rr * .6, 'rgba(240,225,70,.95)'); });
    c.restore();
    c.beginPath(); LANDS.forEach(({ p, ice }) => { if (ice) polyPath(p, lon0, lat0, r); }); c.fillStyle = '#EAF5FF'; c.fill();
}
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
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = `700 ${size}px ${R3F}`;
  const w = c.measureText(str).width + size * 1.15, h = size * 1.55; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = bg; c.fill();
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, 0, size * .05); c.restore();
}
function bubble(x, y, lines, k, tail = [-.25, 1]) {
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = `700 50px ${R3F}`;
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 80, h = lines.length * 60 + 50;
  c.beginPath(); c.moveTo(w * tail[0] - 26, h / 2 - 4); c.lineTo(w * tail[0], h / 2 + 46); c.lineTo(w * tail[0] + 26, h / 2 - 4); c.fillStyle = '#fff'; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, 44); c.fill();
  c.fillStyle = '#1A1470'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * 60 + 3));
  c.restore();
}
function gradText(str, x, y, size, stops, ext, extCol, weight = 800, k = 1, vertical = true) {
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = `${weight} ${size}px ${R3F}`; c.textAlign = 'center'; c.textBaseline = 'middle';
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
  c.font = `700 54px ${R3F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(label, 0, -r * .26);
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
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (V2) { c.font = '500 62px Outfit'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#0A0830'; c.strokeText(ch.txt, 540, y); c.fillStyle = '#fff'; c.fillText(ch.txt, 540, y); c.restore(); return; }
  c.font = '600 56px Poppins'; c.shadowColor = 'rgba(0,0,20,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 3; c.fillStyle = '#fff'; c.fillText(ch.txt, 540, y); c.restore();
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

// ================= V2 kit (11 Nov 2026, 1:1 Ref 3): circles, capsules and blobs only; flat fills; no boxes =================
const vis = (t, t0, t1, d = .3) => Math.min(pop(t, t0, d), 1 - fin(t, t1 - .25, .25));   // pop in at t0, shrink away by t1
const ramp = (u, d = .8) => u <= 0 ? 0 : (u < d ? u * u / (2 * d) : u - d / 2);          // integral of a 0->1 ramp over d seconds
const mixK = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
function cap(x1, y1, x2, y2, w, col) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
function sunDisc(x, y, r, k = 0) {   // k: 0 = yellow day Sun .. 1 = orange-red low Sun
  radial(x, y, r * 3.7, `rgba(255,${Math.round(lerp(220, 120, k))},80,.55)`); circle(c, x, y, r); c.fillStyle = mixK('#FFC93A', '#FF4A1E', k); c.fill(); circle(c, x, y, r * .74); c.fillStyle = mixK('#FFF6B0', '#FF8A3A', k); c.fill();
}
// space backdrop: navy-violet gradient, faint diagonal light streaks, a big glow behind the subject, specks, sparkles, a small far Sun
function space(t, gx = 540, gy = 960) {
  fillBg(['#0C0A44', '#1B1068', '#140C55', '#0B0B3A']);
  c.save(); c.globalAlpha = .045; c.fillStyle = '#9FB0FF'; c.translate(540, 960); c.rotate(-.5); [-760, -300, 150, 620].forEach((x, i) => c.fillRect(x, -1700, 100 + i * 45, 3400)); c.restore();
  radial(gx, gy, 900, 'rgba(120,40,220,.6)'); radial(gx, gy, 560, 'rgba(70,120,255,.35)');
  specks(t, 80, 11, .8);
  radial(150, 300, 170, 'rgba(255,150,40,.6)'); circle(c, 150, 300, 46); c.fillStyle = '#FFB431'; c.fill(); circle(c, 150, 300, 34); c.fillStyle = '#FFDA5A'; c.fill();
  [[880, 260], [960, 620], [120, 760], [930, 1260], [200, 1180], [990, 1700], [90, 1600]].forEach(([x, y], i) => star4(x, y, 16 + (i % 3) * 6, '#fff', .55 + .45 * Math.sin(t * 2 + i)));
}
// a latitude line on the globe (visible half only), e.g. the equator
function latLine(x, y, r, lon0, lat, col, lw, dash, lat0 = 18) {
  c.save(); c.translate(x, y); c.beginPath(); let pen = false;
  for (let lo = -180; lo <= 180; lo += 3) { const p = ortho(lo, lat, lon0, lat0); if (p[2] <= .01) { pen = false; continue; } pen ? c.lineTo(p[0] * r, p[1] * r) : c.moveTo(p[0] * r, p[1] * r); pen = true; }
  c.setLineDash(dash || []); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); c.restore();
}
// air: white streaks along latitudes, turning at the AIR's longitude (lonAir) over a globe turned to lonEarth
function airStreaks(x, y, r, lonAir, lonEarth, a) {
  if (a <= 0) return; c.save(); c.translate(x, y); c.lineCap = 'round';
  [-40, -20, 5, 25, 45].forEach((lat, i) => [0, 90, 180, 270].forEach((o, j) => { const base = lonAir + o + i * 37 + j * 11; let pen = false; c.beginPath();
    for (let k = 0; k <= 10; k++) { const p = ortho(base + k * 3, lat, lonEarth, 18); if (p[2] <= .08) { pen = false; continue; } pen ? c.lineTo(p[0] * r * 1.01, p[1] * r * 1.01) : c.moveTo(p[0] * r * 1.01, p[1] * r * 1.01); pen = true; }
    c.lineWidth = r * .028; c.strokeStyle = `rgba(255,255,255,${.75 * a})`; c.stroke(); }));
  c.restore();
}
// a hurricane seen from above (counterclockwise in the northern hemisphere: pass a decreasing rot)
function hurricane(x, y, r, rot, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); glow(c, 0, 0, r * 1.3, 'rgba(255,255,255,.35)'); circle(c, 0, 0, r * .95); c.fillStyle = 'rgba(235,245,255,.55)'; c.fill(); c.lineCap = 'round';
  for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const rho = r * (.14 + i / 40 * .86), an = rot + k * Math.PI / 2 + (rho / r) * 2.6; i ? c.lineTo(Math.cos(an) * rho, Math.sin(an) * rho) : c.moveTo(Math.cos(an) * rho, Math.sin(an) * rho); }
    c.lineWidth = r * .16; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); }
  circle(c, 0, 0, r * .17); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); circle(c, 0, 0, r * .1); c.fillStyle = '#1F5FD0'; c.fill(); c.restore();
}
// ---------- Mitts in the Ref 3 shape language (like the reference's Sun: a cream round head with a warm rim, big dark eyes, rosy cheeks) ----------
// origin = between the feet, s = height in px. o: {x, y, s, t, rot, arms: {L, R} (radians from straight down, + = outward/up) or
// hands: {L: [x, y], R: [x, y]} (unit coords), armsBehind, eyes: 'open'|'wide'|'shut'|'happy', mouth: 'smile'|'o'|'flat', look: [x, y], tailA, hold(hx, hy), noShadow}
function mittsR(o) {
  const s = o.s || 700, t = o.t || 0, look = o.look || [0, 0], INK = '#2A0A5E';
  c.save(); c.translate(o.x, o.y); c.rotate(o.rot || 0); c.scale(s, s);
  if (!o.noShadow) { ellipse(c, 0, 0, .21, .028); c.fillStyle = 'rgba(20,10,80,.18)'; c.fill(); }
  [-1, 1].forEach(sd => { cap(sd * .075, -.2, sd * .08, -.05, .09, sd < 0 ? '#2B44B8' : '#3558D8'); ellipse(c, sd * .095, -.03, .078, .042); c.fillStyle = '#1A1050'; c.fill(); });
  c.translate(0, Math.sin(t * 2.4) * .006);
  const SH = sd => [sd * .15, -.47];
  const hand = sd => { const k = sd < 0 ? 'L' : 'R'; if (o.hands && o.hands[k]) return o.hands[k]; const a = (o.arms && o.arms[k] != null) ? o.arms[k] : .25; return [SH(sd)[0] + sd * Math.sin(a) * .25, SH(sd)[1] + Math.cos(a) * .25]; };
  const arm = sd => { const [hx, hy] = hand(sd), [sx, sy] = SH(sd); cap(sx, sy, hx, hy, .088, sd < 0 ? '#5C7830' : '#6E8B3D'); };
  const mit = sd => { const [hx, hy] = hand(sd); circle(c, hx, hy, .068); c.fillStyle = '#FFC928'; c.fill(); circle(c, hx - sd * .048, hy - .036, .03); c.fill(); circle(c, hx - .02, hy - .022, .02); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); };
  if (o.armsBehind) { arm(-1); arm(1); mit(-1); mit(1); }
  // headband tails (behind the head), hood, body, pocket
  const ta = o.tailA == null ? 2.1 : o.tailA, kx = -.215, ky = -.86;
  [[.24, '#C81E40', .0], [.2, '#F0264E', .5]].forEach(([len, col, ph]) => { const a = ta + Math.sin(t * 6 + ph * 3) * .22 + ph * .35; cap(kx, ky, kx + Math.cos(a) * len, ky + Math.sin(a) * len, .052, col); });
  circle(c, 0, -.64, .25); c.fillStyle = '#55702E'; c.fill();
  rrect(c, -.185, -.57, .37, .44, .18); c.fillStyle = '#6E8B3D'; c.fill();
  c.save(); rrect(c, -.185, -.57, .37, .44, .18); c.clip(); circle(c, -.3, -.3, .26); c.fillStyle = '#5C7830'; c.fill(); c.restore();
  rrect(c, -.09, -.31, .18, .09, .045); c.fillStyle = '#5C7830'; c.fill();
  if (!o.armsBehind) { arm(-1); arm(1); mit(-1); mit(1); }
  // head: warm rim + cream face, red headband clipped to the head, knot
  const hx = 0, hy = -.745, hr = .23;
  circle(c, hx, hy, hr); c.fillStyle = '#FFD58A'; c.fill(); circle(c, hx, hy, hr * .9); const g = c.createRadialGradient(hx - .07, hy - .08, .02, hx, hy, hr); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#FFF1D0'); c.fillStyle = g; c.fill();
  c.save(); circle(c, hx, hy, hr); c.clip(); c.fillStyle = '#F0264E'; c.fillRect(-.3, hy - hr * .78, .6, hr * .42); c.fillStyle = '#C81E40'; c.fillRect(-.3, hy - hr * .42, .6, hr * .06); c.restore();
  circle(c, kx, ky, .045); c.fillStyle = '#C81E40'; c.fill();
  const bl = (() => { const p = (t + 1.3) % 3.7; return p < .12 ? Math.sin(p / .12 * Math.PI) : 0; })(), ey = hy + .035, e = o.eyes || 'open';
  [-1, 1].forEach(sd => { const ex = sd * .095 + look[0] * .022, eyy = ey + look[1] * .018;
    if (e === 'shut' || e === 'happy') { c.beginPath(); c.arc(ex, eyy + (e === 'happy' ? .02 : -.02), .045, e === 'happy' ? Math.PI * 1.15 : .15 * Math.PI, e === 'happy' ? Math.PI * 1.85 : .85 * Math.PI); c.lineWidth = .024; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); return; }
    const r = e === 'wide' ? .07 : .058; c.save(); c.translate(ex, eyy); c.scale(1, 1 - bl * .9); circle(c, 0, 0, r); c.fillStyle = INK; c.fill(); circle(c, -r * .32, -r * .36, r * .36); c.fillStyle = '#fff'; c.fill(); if (e === 'wide') { circle(c, r * .3, r * .3, r * .16); c.fill(); } c.restore();
    if (e === 'wide') cap(ex - .04, eyy - .105 - sd * .012, ex + .04, eyy - .105 + sd * .012, .022, INK);
    circle(c, sd * .165, hy + .1, .034); c.fillStyle = 'rgba(255,90,120,.4)'; c.fill(); });
  const m = o.mouth || 'smile', my = hy + .12;
  if (m === 'o') { ellipse(c, 0, my + .005, .034, .044); c.fillStyle = INK; c.fill(); }
  else if (m === 'flat') cap(-.035, my, .035, my, .022, INK);
  else { c.beginPath(); c.arc(0, my - .02, .06, .12 * Math.PI, .88 * Math.PI); c.closePath(); c.fillStyle = '#E0264E'; c.fill(); }
  if (o.hold) { const [qx, qy] = hand(1); o.hold(qx, qy); }
  c.restore();
}
// ---------- Biscuit, sitting, same shape language. Faces right; flip: -1 faces left. s = height in px. o: {x, y, s, t, flip, wag, wind (0..1: ear and tail stream back), tongue} ----------
function biscuitR(o) {
  const s = o.s || 300, t = o.t || 0, wag = o.wag == null ? .6 : o.wag, wd = o.wind || 0, INK = '#2A0A5E';
  c.save(); c.translate(o.x, o.y); c.scale(s * (o.flip || 1), s);
  ellipse(c, 0, 0, .4, .045); c.fillStyle = 'rgba(20,10,80,.18)'; c.fill();
  const ta = lerp(-1.9 + Math.sin(t * 11) * .4 * wag, -3.0 + Math.sin(t * 23) * .1, wd); cap(-.28, -.12, -.28 + Math.cos(ta) * .24, -.12 + Math.sin(ta) * .24, .085, '#A8591E');
  ellipse(c, -.04, -.27, .3, .27); c.fillStyle = '#D58A3C'; c.fill(); ellipse(c, .07, -.2, .15, .17); c.fillStyle = '#F7D9A8'; c.fill();
  ellipse(c, -.2, -.1, .17, .1); c.fillStyle = '#C0762E'; c.fill();
  cap(.1, -.25, .1, -.05, .1, '#D58A3C'); cap(.25, -.25, .25, -.05, .1, '#C97F34'); [.115, .265].forEach(x => { ellipse(c, x, -.025, .078, .038); c.fillStyle = '#F7D9A8'; c.fill(); });
  ellipse(c, .13, -.5, .17, .05); c.fillStyle = '#F0264E'; c.fill(); circle(c, .17, -.44, .042); c.fillStyle = '#FFC928'; c.fill();
  circle(c, .15, -.7, .24); c.fillStyle = '#D58A3C'; c.fill(); ellipse(c, .3, -.63, .15, .11); c.fillStyle = '#F7D9A8'; c.fill();
  if (o.tongue) { ellipse(c, .31, -.55, .04, .055); c.fillStyle = '#FF7A9A'; c.fill(); }
  ellipse(c, .41, -.675, .046, .036); c.fillStyle = INK; c.fill();
  [[.19, -.765, .05], [.335, -.775, .038]].forEach(([x, y, r]) => { circle(c, x, y, r); c.fillStyle = INK; c.fill(); circle(c, x - r * .3, y - r * .35, r * .36); c.fillStyle = '#fff'; c.fill(); });
  const ea = lerp(1.9 + Math.sin(t * 3) * .05, 3.0 + Math.sin(t * 19) * .12, wd); cap(.0, -.86, Math.cos(ea) * .26, -.86 + Math.sin(ea) * .26, .14, '#8A4A1E');
  c.restore();
}
// fat rounded foreground grass blades (reference: dark teal, bottom quarter of world scenes); wind bends them left
function blades(t, o = {}) {
  const cols = o.cols || ['#0B5B4B', '#064A45', '#0E6B52'], n = o.n || 17, wind = o.wind || 0, hm = o.h || 230;
  for (let i = 0; i < n; i++) { const R = rng(70 + i + (o.seed || 0)), x = -60 + i * (1200 / n) + R() * 30, h = hm * (.5 + R() * .5), w = 70 + R() * 40, sw = Math.sin(t * 1.6 + i) * 12 - wind * (70 + 30 * Math.sin(t * 9 + i)), y0 = o.y0 || 1940;
    c.beginPath(); c.moveTo(x - w / 2, y0); c.quadraticCurveTo(x - w * .35 + sw * .4, y0 - h * .6, x + sw - 9, y0 - h); c.quadraticCurveTo(x + sw, y0 - h - 16, x + sw + 9, y0 - h); c.quadraticCurveTo(x + w * .45 + sw * .4, y0 - h * .5, x + w / 2, y0); c.closePath(); c.fillStyle = cols[i % cols.length]; c.fill(); }
}
// ---------- the reference's beach: cyan sky, blue peaks, deep-blue sea with a light shore band, orange sand, teal bushes, a purple towel ----------
// a = Sun angle (pi = left horizon, 1.5pi = noon, 2pi = right horizon, more = below ground). The sky, light and stars follow the Sun.
const sunXY = a => ({ x: 540 + Math.cos(a) * 470, y: 1080 + Math.sin(a) * 860 });
function beach(t, a, o = {}) {
  const { x: sx, y: sy } = sunXY(a), alt = (1080 - sy) / 860, day = clamp(alt / .35), night = clamp(-alt / .12), dusk = 1 - day;
  fillBg([alt >= 0 ? mixK('#6A5AE8', '#12BDF5', day) : mixK('#6A5AE8', '#16105A', night), alt >= 0 ? mixK('#FF9A6A', '#8AF0FF', day) : mixK('#FF9A6A', '#3A2390', night)]);
  specks(t, 60, 21, night);
  if (night > 0) [[140, 220], [380, 150], [700, 260], [930, 180], [860, 430], [260, 470]].forEach(([x, y], i) => star4(x, y, 14 + (i % 2) * 8, '#fff', night * (.6 + .4 * Math.sin(t * 3 + i))));
  if (alt > -.25) sunDisc(sx, sy, 62, dusk);
  const shade = 1 - .5 * night - .16 * dusk;
  c.save(); c.filter = `brightness(${shade})`;
  c.beginPath(); c.moveTo(-60, 1070); c.quadraticCurveTo(130, 900, 215, 872); c.quadraticCurveTo(300, 900, 480, 1070); c.closePath(); c.fillStyle = '#2A8EF0'; c.fill();
  c.beginPath(); c.moveTo(300, 1075); c.quadraticCurveTo(540, 1010, 650, 800); c.quadraticCurveTo(695, 715, 745, 800); c.quadraticCurveTo(880, 1000, 1140, 1055); c.lineTo(1140, 1100); c.lineTo(300, 1100); c.closePath(); c.fillStyle = '#1E7FE6'; c.fill();
  c.beginPath(); c.moveTo(697, 742); c.quadraticCurveTo(770, 860, 930, 1050); c.lineTo(720, 1075); c.quadraticCurveTo(735, 900, 697, 742); c.closePath(); c.fillStyle = '#3DA2FF'; c.fill();
  c.fillStyle = '#1560D8'; c.fillRect(-10, 1052, 1100, 500);
  const shore = () => { c.moveTo(-60, 1440); c.bezierCurveTo(210, 1340, 110, 1225, 330, 1152); c.bezierCurveTo(440, 1112, 560, 1092, 720, 1086); c.lineTo(1140, 1076); };
  c.beginPath(); shore(); c.lineWidth = 56; c.lineCap = 'round'; c.strokeStyle = '#35A8FF'; c.stroke();
  c.beginPath(); shore(); c.lineTo(1140, 1940); c.lineTo(-60, 1940); c.closePath(); const sg = c.createLinearGradient(0, 1080, 0, 1920); sg.addColorStop(0, '#FFA42E'); sg.addColorStop(1, '#F5801E'); c.fillStyle = sg; c.fill();
  ellipse(c, 1015, 1090, 200, 100); c.fillStyle = '#0B5B4B'; c.fill(); ellipse(c, 850, 1104, 120, 52); c.fillStyle = '#0E6B52'; c.fill();
  if (o.towel) { ellipse(c, 540, 1672, 430, 78); c.fillStyle = '#8A3BE0'; c.fill(); ellipse(c, 540, 1664, 400, 64); c.fillStyle = '#9D52F0'; c.fill(); }
  if (o.mid) o.mid(shade);
  blades(t, { h: o.grass || 200 });
  c.restore();
  return { shade, night, day, sx, sy };
}
// ---------- a windy meadow (reference: the bee's grass with capsule flowers): cyan sky, a green rise, tall flowering grass ----------
function meadow(t, wind, o = {}) {
  fillBg(['#12BDF5', '#6FE8FF']);
  if (o.sky) o.sky();
  const gy = x => 1600 - 70 * Math.sin((x + 60) / 1200 * Math.PI);
  // tall grass with pink / white capsule petals, behind the rise
  for (let i = 0; i < 20; i++) { const R = rng(210 + i), x = -40 + i * 58 + R() * 24, h = 260 + R() * 260, bend = -wind * (.55 + .12 * Math.sin(t * 8 + i)) + Math.sin(t * 1.3 + i) * .05, y0 = gy(x) + 30;
    const tx = x + Math.sin(bend) * h, ty = y0 - Math.cos(bend) * h; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x, y0 - h * .55, tx, ty); c.lineWidth = 26; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#1FA83E' : '#27B845'; c.stroke();
    if (i % 3 !== 1) for (let k = 0; k < 4; k++) { const u = 1 - k * .13, px = lerp(x, tx, u * u), py = lerp(y0, ty, u), sd = k % 2 ? 1 : -1; cap(px, py, px + sd * 44 * Math.cos(bend) - 10, py - 26 + sd * 44 * Math.sin(bend), 20, (i + k) % 2 ? '#FF9AD5' : '#FFFFFF'); } }
  c.beginPath(); c.moveTo(-60, gy(-60)); for (let x = -60; x <= 1140; x += 60) c.lineTo(x, gy(x)); c.lineTo(1140, 1940); c.lineTo(-60, 1940); c.closePath(); const mg = c.createLinearGradient(0, 1500, 0, 1920); mg.addColorStop(0, '#2FC04A'); mg.addColorStop(1, '#0E7A3A'); c.fillStyle = mg; c.fill();
  if (o.mid) o.mid(gy);
  blades(t, { wind, cols: ['#0E5A3E', '#137A4A', '#0B4A38'], h: 210 });
}
function resetCtx() { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; }
window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
