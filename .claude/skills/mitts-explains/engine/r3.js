// ---------- /mitts-explains kit: the "Ref 3" house style (11 Nov 2026; user: "make the skill do THIS exactly") ----------
// Load after lib.js, timeline.js, geo.js (WIDEF), mitts_vector.js, draw.js; then the episode's shots.js defines renderFrame(f).
// Worked example: mitts-survives/mitts-explains/ref3_whatif/ (the approved 11 s preview).
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const c = canvas.getContext('2d');
const SC = id => TL.scenes.find(s => s.id === id);
const S0 = id => SC(id).start, SE = id => SC(id).start + SC(id).dur;
const WT = (id, re, n = 0) => { const s = SC(id); const h = TL.words.filter(w => w.s >= s.start && w.s < s.start + s.dur && re.test(w.w)); return h.length ? h[Math.min(n, h.length - 1)].s : 1e9; };
const DUR = TL.total, TOTAL_FRAMES = Math.round(DUR * FPS);
const WIDEF = W > H, CW = W / 2, CH2 = H / 2, SXp = W / 1080, SYp = H / 1920;   // landscape support (11 Nov: the Sun episode is a 1920x1080 YouTube video)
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
  c.save(); c.translate(x, y); if (V2) earthHalo(r);
  circle(c, 0, 0, r); const g = c.createRadialGradient(-r * .35, -r * .4, r * .05, 0, 0, r); g.addColorStop(0, '#3FA2FF'); g.addColorStop(1, '#1747C2'); c.fillStyle = g; c.fill();
  c.save(); circle(c, 0, 0, r); c.clip();
  if (V2) {
    const land = ice => { c.beginPath(); LANDS.forEach(L => { if (L.ice === ice) polyPath(L.p, lon0, lat0, r); }); };
    earthSeaTex(r, lon0, lat0);
    c.lineJoin = 'round'; land(false); c.lineWidth = r * .075; c.strokeStyle = 'rgba(80,180,255,.55)'; c.stroke();
    c.save(); land(false); c.clip(); c.fillStyle = '#DCCF2C'; c.fillRect(-r, -r, 2 * r, 2 * r);
    land(false); c.lineWidth = r * .2; c.strokeStyle = '#8ECB38'; c.stroke(); c.lineWidth = r * .085; c.strokeStyle = '#2FAE4A'; c.stroke(); earthLandTex(r, lon0, lat0); c.restore();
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
  if (V2) earthClouds(r, lon0, lat0, o, ux, uy);
  const ng = c.createLinearGradient(ux * r * .1, uy * r * .1, -ux * r, -uy * r); ng.addColorStop(0, 'rgba(10,8,60,0)'); ng.addColorStop(.35, 'rgba(10,8,60,.35)'); ng.addColorStop(1, 'rgba(10,8,60,.72)');
  c.fillStyle = ng; c.fillRect(-r, -r, 2 * r, 2 * r);
  if (V2) earthLights(r, lon0, lat0, ux, uy);
  c.restore();
  if (V2) earthAtmo(r, ux, uy); else { circle(c, 0, 0, r); c.lineWidth = r * .025; c.strokeStyle = 'rgba(190,235,255,.55)'; c.stroke(); }
  ellipse(c, ux * r * .5, uy * r * .5, r * .22, r * .11, Math.atan2(uy, ux) + Math.PI / 2); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  c.restore();
}
// spin: degrees of longitude turned so far (integral of the spin rate)
// ---------- shared reference-style pieces ----------
function pill(x, y, str, bg, size = 44, k = 1, col = '#fff') {
  if (k <= .001) return; if (WIDEF) size *= 1.34; c.save(); c.translate(x, y); c.scale(k, k); c.font = `700 ${size}px ${R3F}`;
  const w = c.measureText(str).width + size * 1.15, h = size * 1.55; if (V2) { c.shadowColor = 'rgba(8,4,60,.4)'; c.shadowBlur = 22; c.shadowOffsetY = 8; }
  rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = bg; c.fill(); c.shadowColor = 'transparent';
  if (V2) { rrect(c, -w / 2 + 7, -h / 2 + 5, w - 14, h * .4, h * .2); c.fillStyle = 'rgba(255,255,255,.17)'; c.fill(); }
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, 0, size * .05); c.restore();
}
function bubble(x, y, lines, k, tail = [-.25, 1]) {
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = `700 50px ${R3F}`;
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 80, h = lines.length * 60 + 50;
  if (V2) { c.shadowColor = 'rgba(8,4,60,.35)'; c.shadowBlur = 22; c.shadowOffsetY = 8; }
  c.beginPath(); c.moveTo(w * tail[0] - 26, h / 2 - 4); c.lineTo(w * tail[0], h / 2 + 46); c.lineTo(w * tail[0] + 26, h / 2 - 4); c.fillStyle = '#fff'; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, 44); c.fill(); c.shadowColor = 'transparent';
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
  c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.arc(0, 0, r * .62, 0, Math.PI, true); c.closePath(); c.fillStyle = g; if (V2) { c.shadowColor = 'rgba(8,4,60,.4)'; c.shadowBlur = 24; c.shadowOffsetY = 8; } c.fill(); c.shadowColor = 'transparent';
  c.beginPath(); c.arc(0, 0, r * .62, Math.PI, 0); c.closePath(); c.fillStyle = '#16106A'; c.fill();
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, l = i % 3 ? .08 : .14; c.beginPath(); c.moveTo(Math.cos(a) * r * (.97 - l), Math.sin(a) * r * (.97 - l)); c.lineTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); c.lineWidth = i % 3 ? 4 : 6; c.strokeStyle = 'rgba(20,20,80,.55)'; c.lineCap = 'round'; c.stroke(); }
  const a = Math.PI + v * Math.PI; c.save(); c.rotate(a); c.beginPath(); c.moveTo(r * 1.0, 0); c.lineTo(r * 1.18, -22); c.lineTo(r * 1.18, 22); c.closePath(); c.fillStyle = '#F01FB8'; c.fill(); c.restore();
  if (V2) { c.beginPath(); c.arc(0, 0, r * .93, Math.PI * 1.07, Math.PI * 1.5); c.lineWidth = r * .035; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.38)'; c.stroke(); }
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
function captions(t, from = 0, y = WIDEF ? H - 92 : 1395) {
  const ch = CH.find(x => t >= x.s - .02 && t < x.until); if (!ch || ch.s < from) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (V2) { c.font = '500 62px Outfit'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#0A0830'; c.strokeText(ch.txt, CW, y); c.fillStyle = '#fff'; c.fillText(ch.txt, CW, y); c.restore(); return; }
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
  const cx = lerp(o.at[0], CW, kg), cy = lerp(o.at[1], CH2, kg), r = (o.r0 || 210) * kp + kg * (Math.hypot(W, H) / 2 + 20);
  if (r <= 1) return;
  c.save(); circle(c, cx, cy, r); c.clip();
  c.save(); c.translate(cx, cy); const s = lerp(o.zoom || 1.25, 1, kg); c.scale(s, s); c.translate(-CW, -CH2); o.inside(); c.restore();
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

// ================= V2 kit + the detail pass (11 Nov 2026) =================
// V2 = the 1:1 Ref 3 shape language: circles, capsules and blobs only; flat fills; no boxes.
// DETAIL PASS (user, 11 Nov: "add more detail to every frame so the graphic is stunning... way more texture and a sense of layering";
// reference: Kurzgesagt long-form, notes in ref/KURZGESAGT_NOTES.md):
//  LAYERS   every scene is a stack of depth layers: far = pale and hazy, near = dark and saturated, and dark plants at the frame
//           edges sit in front of everything. Layers slide against each other (driftX x depth), so the depth also reads in motion.
//  TEXTURE  no surface is one flat fill: speck patterns (texFill), tonal patches, ripples, mosaics of small blobs, banded shading.
//  LIGHT    one light direction per scene: a light side, a shadow side, a rim light, and a cast shadow that follows the Sun.
//  FINISH   postFx() adds bloom on the bright parts, a vignette and fine film grain. Call it once per frame, before the captions.
const vis = (t, t0, t1, d = .3) => Math.min(pop(t, t0, d), 1 - fin(t, t1 - .25, .25));   // pop in at t0, shrink away by t1
const ramp = (u, d = .8) => u <= 0 ? 0 : (u < d ? u * u / (2 * d) : u - d / 2);          // integral of a 0->1 ramp over d seconds
const hexA = h => Array.isArray(h) ? h : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixA = (a, b, k) => { const A = hexA(a), B = hexA(b); k = clamp(k); return A.map((v, i) => Math.round(lerp(v, B[i], k))); };
const rgbS = A => `rgb(${A.join(',')})`;
const mixK = (a, b, k) => rgbS(mixA(a, b, k));
function cap(x1, y1, x2, y2, w, col) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
const driftX = t => Math.sin(t * .21) * 30;    // slow camera sway; a layer moves by driftX x its depth factor

// ---------- textures: tileable speck and noise tiles, tinted on demand ----------
const R3TEX = {}, R3PAT = {};
function mkTex(name, w, h, fn) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h); R3TEX[name] = cv; }
mkTex('speck', 512, 512, (g, w, h) => { const R = rng(11); for (let i = 0; i < 1100; i++) { const x = R() * w, y = R() * h, r = .7 + R() * R() * 3.2; g.fillStyle = `rgba(255,255,255,${.3 + R() * .7})`; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } } });
mkTex('noise', 256, 256, (g, w, h) => { const im = g.createImageData(w, h), R = rng(5); for (let i = 0; i < w * h; i++) { const v = 128 + (R() - .5) * 170; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
function pat(name, col) {
  const k = name + (col || '');
  if (!R3PAT[k]) { let cv = R3TEX[name]; if (col) { cv = document.createElement('canvas'); cv.width = R3TEX[name].width; cv.height = R3TEX[name].height; const g = cv.getContext('2d'); g.drawImage(R3TEX[name], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height); } R3PAT[k] = c.createPattern(cv, 'repeat'); }
  return R3PAT[k];
}
// speck texture over the current clip region (set a clip first). col = speck colour, a = strength, sc = speck scale
function texFill(col, a = .2, sc = 1) { c.save(); c.globalAlpha *= a; c.scale(sc, sc); c.fillStyle = pat('speck', col); c.fillRect(-600 / sc, -600 / sc, (W + 1200) / sc, (H + 1200) / sc); c.restore(); }
// finishing pass: bloom (bright parts, blurred, screened back), vignette, film grain
const _blm = document.createElement('canvas'); _blm.width = W / 4; _blm.height = H / 4; const _blg = _blm.getContext('2d');
function postFx(t, o = {}) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none';
  const bl = o.bloom == null ? .4 : o.bloom;
  if (bl > 0) { _blg.filter = 'brightness(.62) contrast(2.6) blur(7px)'; _blg.drawImage(canvas, 0, 0, W / 4, H / 4); c.globalCompositeOperation = 'screen'; c.globalAlpha = bl; c.drawImage(_blm, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  const g = c.createRadialGradient(CW, H * .47, Math.min(W, H) * .48, CW, CH2, Math.hypot(W, H) * .56); g.addColorStop(0, 'rgba(10,5,50,0)'); g.addColorStop(1, `rgba(10,5,50,${o.vig == null ? .4 : o.vig})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const R = rng(3 + Math.floor(t * 15)); c.globalCompositeOperation = 'overlay'; c.globalAlpha = o.grain == null ? .1 : o.grain; c.translate(-Math.floor(R() * 256), -Math.floor(R() * 256)); c.fillStyle = pat('noise'); c.fillRect(0, 0, W + 256, H + 256);
  c.restore();
}

// ---------- sky pieces ----------
// the Sun: slow light rays, a glow, two faint halo rings, a two-tone disc with a highlight. k: 0 = yellow day Sun .. 1 = orange-red low Sun
function sunDisc(x, y, r, k = 0, o = {}) {
  const ry = o.rays == null ? 1 : o.rays;
  if (ry > 0) { c.save(); c.translate(x, y); c.rotate((o.t || 0) * .05); c.fillStyle = `rgba(255,255,255,${.05 * ry})`; for (let i = 0; i < 9; i++) { c.rotate(TAU / 9); c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 9, -r * .9); c.lineTo(r * 9, r * .9); c.closePath(); c.fill(); } c.restore(); }
  radial(x, y, r * 3.7, `rgba(255,${Math.round(lerp(220, 120, k))},80,.55)`);
  [1.9, 2.7].forEach((m, i) => { circle(c, x, y, r * m); c.lineWidth = 3; c.strokeStyle = `rgba(255,255,255,${.16 - i * .06})`; c.stroke(); });
  circle(c, x, y, r); c.fillStyle = mixK('#FFC93A', '#FF4A1E', k); c.fill(); circle(c, x, y, r * .74); c.fillStyle = mixK('#FFF6B0', '#FF8A3A', k); c.fill();
  ellipse(c, x - r * .25, y - r * .28, r * .22, r * .13, -.6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
}
// a two-tone cloud: a pale underside, a white body
function cloudR(x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); if (o.a != null) c.globalAlpha *= o.a;
  const P = [[-95, 6, 52], [-35, -30, 78], [45, -12, 62], [110, 14, 42]];
  c.fillStyle = o.under || '#BFE9FF'; P.forEach(([cx, cy, r]) => { circle(c, cx, cy + 16, r); c.fill(); }); rrect(c, -150, 26, 300, 44, 22); c.fill();
  c.fillStyle = o.col || '#FFFFFF'; P.forEach(([cx, cy, r]) => { circle(c, cx, cy, r); c.fill(); }); rrect(c, -150, 10, 300, 40, 20); c.fill();
  c.restore();
}
// star field in three depths (tiny, medium, glowing) plus a diagonal band of star dust; everything drifts, nearer stars faster
const R3STARS = (() => { const R = rng(77), L = [], XW = W + 320;
  for (let i = 0; i < 240; i++) L.push({ x: R() * XW, y: R() * H, r: .8 + R() * 1.2, d: .12, col: ['#FFFFFF', '#9FD8FF', '#C9B8FF'][i % 3], tw: R() * 6, a: .3 + R() * .5 });
  for (let i = 0; i < 70; i++) L.push({ x: R() * XW, y: R() * H, r: 1.9 + R() * 1.7, d: .28, col: ['#FFFFFF', '#6FE8FF', '#B79BFF', '#FF9AE0'][i % 4], tw: R() * 6, a: .55 + R() * .45 });
  for (let i = 0; i < 16; i++) L.push({ x: R() * XW, y: R() * H, r: 3.4 + R() * 2, d: .45, col: ['#FFFFFF', '#8FE0FF', '#C9A8FF'][i % 3], tw: R() * 6, a: 1, halo: 1 });
  return L; })();
const R3DUST = (() => { const R = rng(91), L = []; for (let i = 0; i < 320; i++) { const u = R(), n = (R() + R() + R() - 1.5) * 260; L.push([lerp(-150, W + 220, u) + n * .55, lerp(H * .86, H * .13, u) + n, .6 + R() * 1.3, .15 + R() * .4, i % 3]); } return L; })();
function starField(t, a = 1, yMax = H) {
  const dx = t * 5, base = c.globalAlpha * a;
  c.save();
  R3DUST.forEach(([x, y, r, al, k]) => { if (y > yMax) return; c.globalAlpha = base; circle(c, ((x - dx * .08) % (W + 420) + (W + 420)) % (W + 420) - 200, y, r); c.fillStyle = `rgba(${k === 0 ? '200,180,255' : k === 1 ? '150,220,255' : '255,200,240'},${al})`; c.fill(); });
  R3STARS.forEach(s => { if (s.y > yMax) return; const x = ((s.x - dx * s.d) % (W + 320) + (W + 320)) % (W + 320) - 160, al = s.a * (.65 + .35 * Math.sin(t * 2.2 + s.tw));
    if (s.halo) { c.globalAlpha = base * al * .5; glow(c, x, s.y, s.r * 6, s.col); }
    c.globalAlpha = base * al; circle(c, x, s.y, s.r); c.fillStyle = s.col; c.fill(); });
  c.restore();
}
// space backdrop, back to front: gradient, nebula clouds, scalloped cloud banks, star dust, stars, two far galaxies, light streaks,
// the glow behind the subject, the far Sun, sparkles
// painterly nebula clouds for space scenes: three cloud bodies of soft overlapping glows plus flat rim-lit puffs and a star cluster.
// seed picks the palette and the layout, so neighbouring scenes don't share one backdrop
const NEBPAL = [['255,70,190', '90,120,255', '60,220,255'], ['60,210,230', '90,90,255', '200,90,255'], ['255,120,90', '230,60,180', '120,90,255'], ['90,255,200', '60,150,255', '160,90,255']];
function nebulaR(t, seed = 0, a = 1) {
  const sd = Math.abs(Math.round(seed)), pal = NEBPAL[sd % NEBPAL.length], R = rng(8800 + sd * 13);
  c.save(); c.globalCompositeOperation = 'screen';
  for (let k = 0; k < 3; k++) { const side = k === 1 ? .5 : k ? .86 : .14, cx = W * (side + (R() - .5) * .16), cy = H * (.15 + R() * .7), col = pal[k];
    for (let i = 0; i < 10; i++) { const an = R() * TAU, d = R() * W * .15, r = W * (.05 + R() * .1); radial(cx + Math.cos(an) * d * 1.5 + Math.sin(t * .07 + i + k) * 14, cy + Math.sin(an) * d * .8, r, `rgba(${col},${(k === 1 ? .05 : .1 + R() * .08) * a})`); }
    if (k !== 1) for (let i = 0; i < 9; i++) { const an = R() * TAU, d = R() * W * .1, r = 30 + R() * 70; circle(c, cx + Math.cos(an) * d * 1.4 - t * .8, cy + Math.sin(an) * d * .8, r); c.fillStyle = `rgba(${col},${.05 * a})`; c.fill(); circle(c, cx + Math.cos(an) * d * 1.4 - t * .8 - r * .2, cy + Math.sin(an) * d * .8 - r * .25, r * .6); c.fillStyle = `rgba(255,255,255,${.025 * a})`; c.fill(); }
    if (k !== 1) for (let i = 0; i < 26; i++) { const an = R() * TAU, d = Math.pow(R(), 1.6) * W * .09; circle(c, cx + Math.cos(an) * d, cy + Math.sin(an) * d * .7 + 40, .8 + R() * 2.2); c.fillStyle = `rgba(255,255,255,${(.4 + .5 * Math.sin(t * 1.5 + i)) * a})`; c.fill(); } }
  c.restore();
}
function space(t, gx = CW, gy = CH2, o = {}) {
  fillBg(['#050420', '#0E0945', '#1A0D62', '#2C1070']);
  const dx = t * 5;
  [[180, 1500, 640, 'rgba(255,60,200,.15)'], [950, 420, 560, 'rgba(60,200,255,.11)'], [840, 1680, 520, 'rgba(140,80,255,.2)'], [80, 560, 430, 'rgba(120,60,255,.16)']].forEach(([x, y, r, col], i) => radial(x * SXp - dx * .06 + Math.sin(t * .1 + i) * 24, y * SYp, r, col));
  c.save(); c.fillStyle = 'rgba(150,110,255,.06)'; [[-40, 1820, 250], [190, 1900, 210], [380, 1930, 170], [1100, 60, 260], [900, -20, 200], [1130, 330, 150]].forEach(([x, y, r], i) => { circle(c, x * SXp + Math.sin(t * .15 + i) * 12, y * SYp, r); c.fill(); });
  c.fillStyle = 'rgba(255,90,220,.045)'; [[-60, 1700, 200], [120, 1780, 170], [1140, 190, 200], [1010, 110, 150]].forEach(([x, y, r], i) => { circle(c, x * SXp - Math.sin(t * .12 + i) * 14, y * SYp, r); c.fill(); }); c.restore();
  if (o.neb !== 0 && (WIDEF || o.neb)) nebulaR(t, o.seed || 0);
  starField(t);
  [[870, 1560, 46, -.5, '255,120,220'], [300, 120, 34, .4, '120,200,255']].forEach(([x, y, r, rot, col]) => { c.save(); c.translate(x * SXp - dx * .1, y * SYp); c.rotate(rot); c.scale(1, .42); glow(c, 0, 0, r * 1.6, `rgba(${col},.5)`); glow(c, 0, 0, r * .5, 'rgba(255,255,255,.8)'); c.restore(); });
  c.save(); c.globalAlpha *= .045; c.fillStyle = '#9FB0FF'; c.translate(CW, CH2); c.rotate(-.5); [-760, -300, 150, 620].forEach((x, i) => c.fillRect(x, -1700, 100 + i * 45, 3400)); c.restore();
  if (o.glow !== 0) { radial(gx, gy, 900, 'rgba(120,40,220,.4)'); radial(gx, gy, 560, 'rgba(70,120,255,.28)'); }
  if (o.sun !== 0) sunDisc(150 * SXp, 300 * SYp, 44, .3, { t, rays: .7 });
  [[880, 260], [960, 620], [120, 760], [930, 1260], [200, 1180], [990, 1700], [90, 1600]].forEach(([x, y], i) => star4(x * SXp, y * SYp, 16 + (i % 3) * 6, '#fff', .55 + .45 * Math.sin(t * 2 + i)));
  if (o.rocks !== 0) spaceRocks(t);
}

// dark rocks drifting in front of everything (bottom corners and one top-right), lit on the side that faces the far Sun
function spaceRock(x, y, s, rot, seed) {
  const lobes = [[0, 0, 60], [48, 10, 44], [-44, 14, 40], [10, -34, 42], [-10, 36, 38]], lx = Math.cos(-2.43 - rot), ly = Math.sin(-2.43 - rot), R = rng(seed);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(150,130,255,.5)'; lobes.forEach(([cx, cy, r]) => { circle(c, cx + lx * 5, cy + ly * 5, r); c.fill(); });
  c.fillStyle = '#100A46'; lobes.forEach(([cx, cy, r]) => { circle(c, cx, cy, r); c.fill(); });
  c.save(); c.beginPath(); lobes.forEach(([cx, cy, r]) => { c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, TAU); }); c.clip();
  circle(c, lx * 46, ly * 46, 70); c.fillStyle = 'rgba(70,56,170,.55)'; c.fill();
  for (let i = 0; i < 4; i++) { const cx = (R() - .5) * 110, cy = (R() - .5) * 80, r = 9 + R() * 12; circle(c, cx, cy, r); c.fillStyle = 'rgba(6,4,40,.6)'; c.fill(); c.beginPath(); c.arc(cx, cy, r, Math.atan2(-ly, -lx) - 1, Math.atan2(-ly, -lx) + 1); c.lineWidth = 3; c.strokeStyle = 'rgba(150,130,255,.45)'; c.stroke(); }
  texFill('#000000', .25, .6); c.restore(); c.restore();
}
function spaceRocks(t) { const dr = t * 9;
  (WIDEF ? [[90, 1000, 1.3, .3, 5], [300, 1070, .7, -.5, 6], [1820, 1010, 1.2, 1.1, 7], [1880, 820, .55, .2, 8], [1700, 60, .5, -.3, 9]] : [[70, 1790, 1.5, .3, 5], [230, 1900, .8, -.5, 6], [1010, 1820, 1.25, 1.1, 7], [1120, 1640, .6, .2, 8], [1040, 96, .5, -.3, 9]]).forEach(([x, y, s, r0, sd], i) => spaceRock(x - (dr * (.5 + s * .4)) % 60 + Math.sin(t * .3 + i) * 10, y + Math.cos(t * .25 + i) * 8, s, r0 + t * .05 * (i % 2 ? 1 : -1), 40 + sd));
}
// ---------- the Earth's detail layers (all defined in longitude / latitude, so they turn with the globe) ----------
function pip(p, lo, la) { let ins = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) ins = !ins; } return ins; }
const inLandQ = (lo, la) => LANDS.some(L => pip(L.p, lo, la));
// real-world biomes, roughly: deserts, rainforests, the great mountain ranges, boreal forest, tundra
function biome(lo, la, R) {
  const B = (a, b, x0, x1) => la >= a && la <= b && lo >= x0 && lo <= x1;
  if (la > 66 || (la > 58 && lo > -60 && lo < -15)) return '#F4FAFF';
  if (B(15, 33, -17, 36) || B(14, 32, 36, 60) || B(-30, -19, 116, 142) || B(36, 47, 86, 112) || B(-28, -17, 13, 25) || B(23, 36, -117, -101) || B(28, 40, 48, 70)) return R() < .5 ? '#F2B63A' : '#E89A2E';
  if (B(-13, 5, -76, -48) || B(-6, 6, 9, 29) || B(-9, 8, 95, 150)) return R() < .5 ? '#0E8A3A' : '#16A04A';
  if (B(27, 37, 76, 102) || (la > -48 && la < 8 && lo > -80 && lo < -66) || B(36, 56, -124, -108)) return R() < .5 ? '#B98A5A' : '#EDE6DA';
  if (la > 50) return R() < .5 ? '#1E8C5A' : '#27A06A';
  return ['#27A545', '#53BD3C', '#1E9A3F'][Math.floor(R() * 3)];
}
const R3GEO = (() => { const R = rng(4242), sea = [], land = [], clouds = []; let g = 0;
  while (sea.length < 150 && g++ < 5000) { const la = Math.asin(R() * 2 - 1) / D2R, lo = R() * 360 - 180; if (Math.abs(la) > 70 || inLandQ(lo, la)) continue; sea.push([lo, la, .03 + R() * .05, R() < .5 ? 0 : 1]); }
  g = 0;
  while (land.length < 430 && g++ < 12000) { const la = Math.asin(R() * 2 - 1) / D2R, lo = R() * 360 - 180; if (la < -58 || !inLandQ(lo, la)) continue; land.push([lo, la, .011 + R() * .02, biome(lo, la, R)]); }
  // clouds in belts: along the equator, along both mid-latitude storm tracks, a few in between
  for (let i = 0; i < 46; i++) { const band = i % 4, la0 = band === 0 ? (R() - .5) * 16 : band === 1 ? 38 + R() * 20 : band === 2 ? -(38 + R() * 20) : (R() - .5) * 60, lo0 = R() * 360 - 180, n = 4 + Math.floor(R() * 5), ang = (R() - .5) * .9, len = 2.2 + R() * 1.4, kx = 1 / Math.max(.3, Math.cos(la0 * D2R)), ps = [];
    for (let k = 0; k < n; k++) { const u = k - (n - 1) / 2; ps.push([lo0 + (u * len * Math.cos(ang) + (R() - .5) * 2) * kx, la0 + u * len * Math.sin(ang) + (R() - .5) * 2.4, (.032 + R() * .034) * (1 - Math.abs(u) / n * .9)]); }
    for (let k = 0; k < 2; k++) ps.push([lo0 + (R() - .5) * n * len * 1.5 * kx, la0 + (R() - .5) * 9, .014 + R() * .014]);
    clouds.push(ps); }
  return { sea, land, clouds }; })();
// big cities (lon, lat): their lights show on the night side
const R3CITIES = [[-74, 40.7], [-118.2, 34], [-87.6, 41.9], [-95.4, 29.8], [-79.4, 43.7], [-99.1, 19.4], [-80.2, 25.8], [-74.1, 4.7], [-77, -12], [-46.6, -23.5], [-43.2, -22.9], [-58.4, -34.6], [-70.7, -33.4], [-.1, 51.5], [2.3, 48.9], [-3.7, 40.4], [13.4, 52.5], [12.5, 41.9], [37.6, 55.8], [29, 41], [31.2, 30], [3.4, 6.5], [15.3, -4.3], [28, -26.2], [36.8, -1.3], [38.7, 9], [-7.6, 33.6], [46.7, 24.7], [51.4, 35.7], [55.3, 25.2], [67, 24.9], [72.9, 19.1], [77.2, 28.6], [77.6, 13], [88.4, 22.6], [90.4, 23.8], [100.5, 13.8], [103.8, 1.35], [106.8, -6.2], [106.7, 10.8], [114.2, 22.3], [121.5, 31.2], [116.4, 39.9], [106.5, 29.6], [127, 37.6], [139.7, 35.7], [135.5, 34.7], [121, 14.6], [151.2, -33.9], [145, -37.8], [115.9, -32], [174.8, -36.8], [-123.1, 49.3], [-122.3, 47.6], [-105, 39.7], [-84.4, 33.7], [-82.4, 23.1], [-66.9, 10.5], [-17.4, 14.7], [-.2, 5.6], [13.2, -8.8], [30.5, 50.5], [18.1, 59.3], [74.3, 31.5], [69.2, 41.3], [82.9, 55], [121.5, 25], [113.3, 23.1]];
function earthHalo(r) { const g = c.createRadialGradient(0, 0, r * .96, 0, 0, r * 1.2); g.addColorStop(0, 'rgba(120,220,255,.7)'); g.addColorStop(.35, 'rgba(90,170,255,.26)'); g.addColorStop(1, 'rgba(90,170,255,0)'); circle(c, 0, 0, r * 1.2); c.fillStyle = g; c.fill(); }
// a patch lying on the sphere: an ellipse squeezed toward the limb. s = angular size as a fraction of the radius
function onGlobe(lo, la, lon0, lat0, r, s, col, dx = 0, dy = 0) { const p = ortho(lo, la, lon0, lat0); if (p[2] <= .07) return; c.beginPath(); c.ellipse(p[0] * r + dx, p[1] * r + dy, Math.max(.6, s * r * p[2]), s * r, Math.atan2(p[1], p[0]), 0, TAU); c.fillStyle = col; c.fill(); }
function earthSeaTex(r, lon0, lat0) { const lod = r >= 240 ? 1 : r >= 120 ? 2 : 4; R3GEO.sea.forEach((q, i) => { if (i % lod === 0) onGlobe(q[0], q[1], lon0, lat0, r, q[2] * (lod > 1 ? 1.4 : 1), q[3] ? 'rgba(90,190,255,.2)' : 'rgba(10,40,150,.2)'); }); }
function earthLandTex(r, lon0, lat0) { const lod = r >= 240 ? 1 : r >= 120 ? 2 : 4; R3GEO.land.forEach((q, i) => { if (i % lod === 0) onGlobe(q[0], q[1], lon0, lat0, r, q[2] * (lod > 1 ? 1.5 : 1), q[3]); }); }
// clouds (o.cloudShift = how far the air has slipped against the ground, in degrees); their shadows fall away from the Sun
function earthClouds(r, lon0, lat0, o, ux, uy) {
  if (o.clouds === 0) return; const sh = o.cloudShift || 0, lod = r >= 240 ? 1 : r >= 120 ? 2 : 3;
  R3GEO.clouds.forEach((cl, i) => { if (i % lod === 0) cl.forEach(q => onGlobe(q[0] + sh, q[1], lon0, lat0, r, q[2], 'rgba(8,24,110,.2)', -ux * r * .028, -uy * r * .028)); });
  R3GEO.clouds.forEach((cl, i) => { if (i % lod) return; cl.forEach(q => onGlobe(q[0] + sh, q[1], lon0, lat0, r, q[2], 'rgba(255,255,255,.93)')); cl.forEach(q => onGlobe(q[0] + sh + .7, q[1] + 1, lon0, lat0, r, q[2] * .5, '#FFFFFF', ux * r * .008, uy * r * .008)); });
}
function earthLights(r, lon0, lat0, ux, uy) {
  if (r < 110) return;
  R3CITIES.forEach(([lo, la]) => { const p = ortho(lo, la, lon0, lat0); if (p[2] <= .12) return; const d = p[0] * ux + p[1] * uy; if (d > -.22) return; const a = clamp((-d - .22) / .25), x = p[0] * r, y = p[1] * r;
    radial(x, y, r * .035, `rgba(255,210,110,${.5 * a})`); circle(c, x, y, r * .007 + .8); c.fillStyle = `rgba(255,236,170,${a})`; c.fill(); });
}
// the limb: a thin air line all round, bright on the sunlit side, a neon rim on the night side
function earthAtmo(r, ux, uy) {
  const a = Math.atan2(uy, ux); c.lineCap = 'round';
  circle(c, 0, 0, r); c.lineWidth = r * .022; c.strokeStyle = 'rgba(150,225,255,.5)'; c.stroke();
  c.beginPath(); c.arc(0, 0, r, a - 1.2, a + 1.2); c.lineWidth = r * .03; c.strokeStyle = 'rgba(255,250,225,.85)'; c.stroke();
  c.beginPath(); c.arc(0, 0, r, a + Math.PI - 1.15, a + Math.PI + 1.15); c.lineWidth = r * .026; c.strokeStyle = 'rgba(255,80,225,.65)'; c.stroke();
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
    c.lineWidth = r * .022; c.strokeStyle = `rgba(255,255,255,${.6 * a})`; c.stroke(); }));
  c.restore();
}
// a hurricane seen from above (counterclockwise in the northern hemisphere: pass a decreasing rot). Layers: cast shadow, haze disc,
// the shaded underside of each band, the bands, their bright crests, thin outer feeder bands, puffs riding the flow, the eye
function hurricane(x, y, r, rot, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); const big = r > 60;
  if (big) { circle(c, r * .06, r * .08, r * .99); c.fillStyle = 'rgba(8,20,90,.26)'; c.fill(); }
  glow(c, 0, 0, r * 1.35, 'rgba(255,255,255,.3)'); circle(c, 0, 0, r * .96); c.fillStyle = 'rgba(214,232,255,.6)'; c.fill(); c.lineCap = 'round';
  const arm = (k, w, col, off = 0, r0 = .14, r1 = 1) => { c.beginPath(); for (let i = 0; i <= 44; i++) { const rho = r * (r0 + i / 44 * (r1 - r0)), an = rot + off + k * Math.PI / 2 + (rho / r) * 2.6; i ? c.lineTo(Math.cos(an) * rho, Math.sin(an) * rho) : c.moveTo(Math.cos(an) * rho, Math.sin(an) * rho); } c.lineWidth = r * w; c.strokeStyle = col; c.stroke(); };
  for (let k = 0; k < 4; k++) arm(k, .2, 'rgba(150,180,235,.55)', .07);
  for (let k = 0; k < 4; k++) arm(k, .16, 'rgba(255,255,255,.96)');
  if (big) { for (let k = 0; k < 4; k++) arm(k, .045, '#FFFFFF', -.05, .3, .92); for (let k = 0; k < 4; k++) arm(k, .04, 'rgba(255,255,255,.5)', .8, .6, 1.13);
    for (let i = 0; i < 26; i++) { const R = rng(900 + i), rho = r * (.32 + R() * .78), an = rot * (1.25 - rho / r * .4) + R() * TAU; circle(c, Math.cos(an) * rho, Math.sin(an) * rho, r * (.022 + R() * .036)); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); } }
  circle(c, 0, 0, r * .19); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); circle(c, 0, 0, r * .11); c.fillStyle = '#184FC0'; c.fill(); circle(c, -r * .02, -r * .02, r * .06); c.fillStyle = '#0E3FA8'; c.fill();
  c.restore();
}

// ---------- light on the ground ----------
// sun = { sx, alt } (from beach()): the shadow falls away from the Sun and grows long when it is low
function castShadow(x, y, w, sun) {
  if (!sun || sun.alt <= .03) return; const len = clamp(.42 / Math.max(.1, sun.alt), .5, 3.4), dir = Math.sign(x - sun.sx) || 1, k = clamp(Math.abs(x - sun.sx) / 420), off = dir * k * w * len * .55;
  c.save(); c.globalAlpha *= .2 * clamp(sun.alt * 6); ellipse(c, x + off, y + 4, w * (1 + k * len * .55), w * .17); c.fillStyle = '#3A1A6A'; c.fill(); c.restore();
}

// ---------- Mitts in the Ref 3 shape language (a cream round head with a warm rim like the reference's Sun, big dark eyes, rosy cheeks) ----------
// origin = between the feet, s = height in px. o: {x, y, s, t, rot, arms: {L, R} (radians from straight down, + = outward/up) or
// still: true stops the headband tails fluttering (lying asleep). hands: {L: [x, y], R: [x, y]} (unit coords), armsBehind, eyes: 'open'|'wide'|'shut'|'happy', mouth: 'smile'|'o'|'flat', look: [x, y], tailA, hold(hx, hy),
// noShadow, light: -1 (lit from the left, default) | 1, sun (from beach(): adds a cast shadow)}
function mittsR(o) {
  const s = o.s || 700, t = o.t || 0, look = o.look || [0, 0], INK = '#2A0A5E', L = o.light == null ? -1 : o.light;
  if (o.sun) castShadow(o.x, o.y, s * .2, o.sun);
  c.save(); c.translate(o.x, o.y); c.rotate(o.rot || 0); c.scale(s, s);
  if (!o.noShadow) { ellipse(c, 0, 0, .2, .026); c.fillStyle = 'rgba(40,10,90,.22)'; c.fill(); }
  [-1, 1].forEach(sd => { cap(sd * .075, -.2, sd * .08, -.05, .09, sd === L ? '#3D62E0' : '#2B44B8'); ellipse(c, sd * .095, -.03, .078, .042); c.fillStyle = '#1A1050'; c.fill(); ellipse(c, sd * .095, -.008, .08, .016); c.fillStyle = '#EDE8FF'; c.fill(); ellipse(c, sd * .095 + L * .03, -.05, .026, .011); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); });
  c.translate(0, Math.sin(t * 2.4) * .006);
  const SH = sd => [sd * .15, -.47];
  const hand = sd => { const k = sd < 0 ? 'L' : 'R'; if (o.hands && o.hands[k]) return o.hands[k]; const a = (o.arms && o.arms[k] != null) ? o.arms[k] : .25; return [SH(sd)[0] + sd * Math.sin(a) * .25, SH(sd)[1] + Math.cos(a) * .25]; };
  const arm = sd => { const [hx, hy] = hand(sd), [sx, sy] = SH(sd), d = Math.hypot(hx - sx, hy - sy) || 1, ux = (hx - sx) / d, uy = (hy - sy) / d;
    cap(sx, sy, hx, hy, .088, sd === L ? '#7A9A44' : '#5C7830'); cap(hx - ux * .1, hy - uy * .1, hx - ux * .07, hy - uy * .07, .1, '#E0562E'); };
  const mit = sd => { const [hx, hy] = hand(sd); circle(c, hx, hy, .068); c.fillStyle = '#FFC928'; c.fill(); circle(c, hx - sd * .048, hy - .036, .03); c.fill();
    c.save(); circle(c, hx, hy, .068); c.clip(); circle(c, hx - L * .055, hy + .045, .07); c.fillStyle = 'rgba(214,140,10,.5)'; c.fill(); c.restore();
    circle(c, hx + L * .022, hy - .024, .02); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); };
  if (o.armsBehind) { arm(-1); arm(1); mit(-1); mit(1); }
  const ta = o.tailA == null ? 2.1 : o.tailA, kx = -.215, ky = -.86;
  [[.24, '#C81E40', .0], [.2, '#F0264E', .5]].forEach(([len, col, ph]) => { const a = ta + (o.still ? 0 : Math.sin(t * 6 + ph * 3) * .22) + ph * .35; cap(kx, ky, kx + Math.cos(a) * len, ky + Math.sin(a) * len, .052, col); });
  // hood (with a rim of light), body with a light side, a shadow side and a ribbed hem, pocket, drawstrings
  const r0 = L < 0 ? Math.PI * .95 : -Math.PI * .45, r1 = L < 0 ? Math.PI * 1.45 : Math.PI * .05;
  circle(c, 0, -.64, .25); c.fillStyle = '#55702E'; c.fill(); c.beginPath(); c.arc(0, -.64, .24, r0, r1); c.lineWidth = .018; c.lineCap = 'round'; c.strokeStyle = '#8FB04E'; c.stroke();
  rrect(c, -.185, -.57, .37, .44, .18); c.fillStyle = '#6E8B3D'; c.fill();
  c.save(); rrect(c, -.185, -.57, .37, .44, .18); c.clip(); circle(c, -L * .3, -.3, .27); c.fillStyle = '#5C7830'; c.fill(); circle(c, L * .34, -.5, .2); c.fillStyle = 'rgba(165,205,95,.35)'; c.fill(); rrect(c, -.2, -.185, .4, .07, .03); c.fillStyle = '#55702E'; c.fill(); c.restore();
  rrect(c, -.09, -.31, .18, .09, .045); c.fillStyle = '#5C7830'; c.fill(); rrect(c, -.075, -.302, .15, .02, .01); c.fillStyle = 'rgba(30,40,10,.22)'; c.fill();
  [-1, 1].forEach(sd => { cap(sd * .035, -.5, sd * .05, -.41, .015, '#F3EBCF'); circle(c, sd * .05, -.4, .014); c.fillStyle = '#F3EBCF'; c.fill(); });
  if (!o.armsBehind) { arm(-1); arm(1); mit(-1); mit(1); }
  // head: warm rim + cream face lit from one side, a soft shadow crescent, the red headband with a highlight, knot
  const hx = 0, hy = -.745, hr = .23;
  circle(c, hx, hy, hr); c.fillStyle = '#FFD58A'; c.fill(); circle(c, hx, hy, hr * .9); const g = c.createRadialGradient(hx + L * .07, hy - .08, .02, hx, hy, hr); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#FFF1D0'); c.fillStyle = g; c.fill();
  c.save(); circle(c, hx, hy, hr * .9); c.clip(); c.beginPath(); c.rect(-1, -2, 2, 3); c.arc(hx + L * .075, hy - .03, hr * .93, 0, TAU, true); c.fillStyle = 'rgba(205,120,150,.2)'; c.fill('evenodd'); c.restore();
  c.save(); circle(c, hx, hy, hr); c.clip(); c.fillStyle = '#F0264E'; c.fillRect(-.3, hy - hr * .78, .6, hr * .42); c.fillStyle = '#FF5E7C'; c.fillRect(-.3, hy - hr * .78, .6, hr * .1); c.fillStyle = '#C81E40'; c.fillRect(-.3, hy - hr * .42, .6, hr * .06);
  circle(c, -L * .3, hy - hr * .55, .2); c.fillStyle = 'rgba(120,0,40,.2)'; c.fill(); c.restore();
  c.beginPath(); c.arc(hx, hy, hr * .97, r0, r1); c.lineWidth = .012; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
  circle(c, kx, ky, .045); c.fillStyle = '#C81E40'; c.fill(); circle(c, kx - .012, ky - .014, .014); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
  const bl = (() => { const p = (t + 1.3) % 3.7; return p < .12 ? Math.sin(p / .12 * Math.PI) : 0; })(), ey = hy + .035, e = o.eyes || 'open';
  [-1, 1].forEach(sd => { const ex = sd * .095 + look[0] * .022, eyy = ey + look[1] * .018;
    circle(c, sd * .165, hy + .1, .034); c.fillStyle = 'rgba(255,90,120,.4)'; c.fill();
    if (e === 'shut' || e === 'happy') { c.beginPath(); c.arc(ex, eyy + (e === 'happy' ? .02 : -.02), .045, e === 'happy' ? Math.PI * 1.15 : .15 * Math.PI, e === 'happy' ? Math.PI * 1.85 : .85 * Math.PI); c.lineWidth = .024; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); return; }
    const r = e === 'wide' ? .07 : .058; c.save(); c.translate(ex, eyy); c.scale(1, 1 - bl * .9); circle(c, 0, 0, r); c.fillStyle = INK; c.fill(); circle(c, 0, r * .25, r * .6); c.fillStyle = 'rgba(120,70,230,.55)'; c.fill(); circle(c, -r * .32, -r * .36, r * .36); c.fillStyle = '#fff'; c.fill(); circle(c, r * .3, r * .32, r * .15); c.fill(); c.restore();
    if (e === 'wide') cap(ex - .04, eyy - .105 - sd * .012, ex + .04, eyy - .105 + sd * .012, .022, INK);
    if (e === 'tired') {   // heavy lids + purple bags (ep6: the longer Mitts stays awake, the lower the lids: o.lid 0..1)
      const lid = .35 + .4 * (o.lid || 0); c.save(); c.beginPath(); c.rect(ex - .08, eyy - .08, .16, .16 * lid); c.clip(); circle(c, ex, eyy, r * 1.08); c.fillStyle = '#FFF1D0'; c.fill(); c.restore();
      cap(ex - r * .95, eyy - .08 + .16 * lid - .003, ex + r * .95, eyy - .08 + .16 * lid - .003, .014, INK);
      c.beginPath(); c.arc(ex, eyy + r * .55, r * 1.05, .2 * Math.PI, .8 * Math.PI); c.lineWidth = .02; c.lineCap = 'round'; c.strokeStyle = 'rgba(150,80,200,.55)'; c.stroke(); } });
  const m = o.mouth || 'smile', my = hy + .12;
  if (m === 'o') { ellipse(c, 0, my + .005, .034, .044); c.fillStyle = INK; c.fill(); ellipse(c, 0, my + .022, .02, .018); c.fillStyle = '#E0264E'; c.fill(); }
  else if (m === 'flat') cap(-.035, my, .035, my, .022, INK);
  else { c.beginPath(); c.arc(0, my - .02, .06, .12 * Math.PI, .88 * Math.PI); c.closePath(); c.fillStyle = '#E0264E'; c.fill(); ellipse(c, 0, my + .026, .028, .012); c.fillStyle = '#FF8AA0'; c.fill(); }
  if (o.hold) { const [qx, qy] = hand(1); o.hold(qx, qy); }
  c.restore();
}
// ---------- Biscuit, sitting, same shape language. Faces right; flip: -1 faces left. s = height in px.
// o: {x, y, s, t, flip, wag, wind (0..1: ear and tail stream back), tongue, sun (cast shadow)} ----------
function biscuitR(o) {
  const s = o.s || 300, t = o.t || 0, wag = o.wag == null ? .6 : o.wag, wd = o.wind || 0, INK = '#2A0A5E', fl = o.flip || 1;
  if (o.sun) castShadow(o.x, o.y, s * .36, o.sun);
  c.save(); c.translate(o.x, o.y); c.scale(s * fl, s);
  ellipse(c, 0, 0, .4, .045); c.fillStyle = 'rgba(40,10,90,.2)'; c.fill();
  const ta = lerp(-1.9 + Math.sin(t * 11) * .4 * wag, -3.0 + Math.sin(t * 23) * .1, wd), tx = -.28 + Math.cos(ta) * .24, ty = -.12 + Math.sin(ta) * .24; cap(-.28, -.12, tx, ty, .085, '#A8591E'); circle(c, tx, ty, .036); c.fillStyle = '#F7D9A8'; c.fill();
  ellipse(c, -.04, -.27, .3, .27); c.fillStyle = '#D58A3C'; c.fill();
  c.save(); ellipse(c, -.04, -.27, .3, .27); c.clip(); ellipse(c, -.22, -.44, .22, .17, -.4); c.fillStyle = '#B86E28'; c.fill(); ellipse(c, .2, -.5, .16, .1); c.fillStyle = 'rgba(255,200,130,.35)'; c.fill(); c.restore();
  ellipse(c, .07, -.2, .15, .17); c.fillStyle = '#F7D9A8'; c.fill();
  ellipse(c, -.2, -.1, .17, .1); c.fillStyle = '#C0762E'; c.fill();
  cap(.1, -.25, .1, -.05, .1, '#D58A3C'); cap(.25, -.25, .25, -.05, .1, '#C97F34'); [.115, .265].forEach(x => { ellipse(c, x, -.025, .078, .038); c.fillStyle = '#F7D9A8'; c.fill(); });
  ellipse(c, .13, -.5, .17, .05); c.fillStyle = '#F0264E'; c.fill(); ellipse(c, .13, -.515, .13, .016); c.fillStyle = '#FF6A86'; c.fill();
  circle(c, .17, -.44, .044); c.fillStyle = '#FFC928'; c.fill(); circle(c, .158, -.452, .014); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
  if (s >= 200) { c.save(); c.translate(.17, -.438); c.scale(.001 * fl, .001); c.font = '800 58px Outfit, Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9A5A00'; c.fillText('B', 0, 3); c.restore(); }
  circle(c, .15, -.7, .24); c.fillStyle = '#D58A3C'; c.fill();
  c.save(); circle(c, .15, -.7, .24); c.clip(); circle(c, -.06, -.62, .2); c.fillStyle = 'rgba(160,90,30,.3)'; c.fill(); c.restore();
  ellipse(c, .3, -.63, .15, .11); c.fillStyle = '#F7D9A8'; c.fill();
  if (o.tongue) { ellipse(c, .31, -.55, .04, .055); c.fillStyle = '#FF7A9A'; c.fill(); cap(.31, -.585, .31, -.54, .008, '#E0527A'); }
  ellipse(c, .41, -.675, .046, .036); c.fillStyle = INK; c.fill(); ellipse(c, .398, -.688, .014, .009); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
  circle(c, .25, -.655, .03); c.fillStyle = 'rgba(255,110,110,.3)'; c.fill();
  [[.19, -.765, .05], [.335, -.775, .038]].forEach(([x, y, r]) => { circle(c, x, y, r); c.fillStyle = INK; c.fill(); circle(c, x - r * .3, y - r * .35, r * .36); c.fillStyle = '#fff'; c.fill(); });
  const ea = lerp(1.9 + Math.sin(t * 3) * .05, 3.0 + Math.sin(t * 19) * .12, wd), ex = Math.cos(ea) * .26, ey = -.86 + Math.sin(ea) * .26; cap(.0, -.86, ex, ey, .14, '#8A4A1E'); cap(.01, -.845, ex * .86, -.86 + (ey + .86) * .86, .06, '#A8602A');
  c.restore();
}

// ---------- plants ----------
// fat rounded grass blades with a lit edge (reference: dark teal, bottom quarter of world scenes); wind bends them left
function blades(t, o = {}) {
  const cols = o.cols || ['#0B5B4B', '#064A45', '#0E6B52'], hi = o.hi || 'rgba(60,170,120,.5)', n = o.n || (WIDEF ? 28 : 17), wind = o.wind || 0, hm = o.h || 230, dr = driftX(t) * (o.depth == null ? 1.3 : o.depth);
  for (let i = 0; i < n; i++) { const R = rng(70 + i + (o.seed || 0)), x = -60 + i * ((W + 120) / n) + R() * 30 + dr, h = hm * (.5 + R() * .5), w = 70 + R() * 40, sw = Math.sin(t * 1.6 + i) * 12 - wind * (70 + 30 * Math.sin(t * 9 + i)), y0 = o.y0 || H + 20;
    c.beginPath(); c.moveTo(x - w / 2, y0); c.quadraticCurveTo(x - w * .35 + sw * .4, y0 - h * .6, x + sw - 9, y0 - h); c.quadraticCurveTo(x + sw, y0 - h - 16, x + sw + 9, y0 - h); c.quadraticCurveTo(x + w * .45 + sw * .4, y0 - h * .5, x + w / 2, y0); c.closePath(); c.fillStyle = cols[i % cols.length]; c.fill();
    if (i % 2 === 0) { c.beginPath(); c.moveTo(x - w * .26, y0 - 10); c.quadraticCurveTo(x - w * .2 + sw * .4, y0 - h * .6, x + sw - 5, y0 - h * .93); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = hi; c.stroke(); } }
}
// one broad leaf with a midrib; it points up, turned by ang
function leafR(x, y, len, wid, ang, col, rib) {
  c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wid, -len * .25, wid * .9, -len * .8, 0, -len); c.bezierCurveTo(-wid * .9, -len * .8, -wid, -len * .25, 0, 0); c.fillStyle = col; c.fill();
  if (rib) { c.beginPath(); c.moveTo(0, -len * .05); c.quadraticCurveTo(wid * .12, -len * .5, 0, -len * .92); c.lineWidth = Math.max(3, wid * .07); c.lineCap = 'round'; c.strokeStyle = rib; c.stroke(); }
  c.restore();
}
// the nearest layer: dark leaves in the bottom corners (and, with o.top, hanging fronds in the top corners). They frame the shot and
// slide the most when the camera sways
function fgLeaves(t, o = {}) {
  const w = o.wind || 0, dr = driftX(t) * 1.8, col = o.col || '#053B3A', rib = o.rib || '#0B5B4B';
  [[-30, H + 65, 300, 96, .46], [80, H + 75, 250, 84, .1], [-80, H + 10, 250, 84, .98], [W + 30, H + 65, 300, 96, -.46], [W - 80, H + 75, 250, 84, -.1], [W + 80, H + 10, 250, 84, -.98]].forEach(([x, y, len, wid, a], i) => leafR(x + dr, y, len, wid, a + Math.sin(t * 1.2 + i) * .035 - w * (.5 + .08 * Math.sin(t * 9 + i)), col, rib));
  if (o.top) [[-40, -40, 330, 62, 2.2], [-70, 70, 250, 56, 1.82], [70, -60, 240, 54, 2.62], [W + 40, -40, 330, 62, -2.2], [W + 70, 70, 250, 56, -1.82], [W - 70, -60, 240, 54, -2.62]].forEach(([x, y, len, wid, a], i) => leafR(x + dr * .8, y, len, wid, a + Math.sin(t * 1.1 + i * 2) * .04, col, rib));
}
// a palm: curved, ringed trunk, six fronds, coconuts
function palmR(x, y, s, t, o = {}) {
  const sw = Math.sin(t * 1.3 + x) * .04 + (o.bend || 0), tx = 60 + sw * 400, ty = -330;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -180, tx, ty); c.lineWidth = 34; c.lineCap = 'round'; c.strokeStyle = o.trunk || '#8A4A1E'; c.stroke();
  c.beginPath(); c.moveTo(8, 0); c.quadraticCurveTo(18, -180, tx + 8, ty); c.lineWidth = 10; c.strokeStyle = o.trunkHi || '#B06A2E'; c.stroke();
  for (let i = 1; i < 7; i++) { const u = i / 7, px = 2 * (1 - u) * u * 10 + u * u * tx, py = 2 * (1 - u) * u * -180 + u * u * ty; cap(px - 15, py, px + 15, py - 3, 5, 'rgba(90,40,10,.4)'); }
  c.translate(tx, ty); [-2.5, -1.9, -1.2, -.5, .1, .7].forEach((a, i) => { c.save(); c.rotate(a + sw * 2 + Math.sin(t * 2 + i) * .04); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(110, -70, 230, 10); c.quadraticCurveTo(120, -20, 0, 14); c.closePath(); c.fillStyle = (o.leaf || ['#0E7A4A', '#12915A'])[i % 2]; c.fill(); c.restore(); });
  [[-8, 12], [12, 16], [2, 26]].forEach(([cx, cy]) => { circle(c, cx, cy, 13); c.fillStyle = '#6B3A1F'; c.fill(); });
  c.restore();
}
// floating specks of dust / pollen in the light, and fireflies after dark
function airMotes(t, a = 1, col = '255,255,225') { for (let i = 0; i < 26; i++) { const R = rng(1200 + i), x = (R() * W + Math.sin(t * .4 + i) * 40 + t * 6) % W, y0 = (R() * H * .78 - t * (6 + R() * 10)) % (H * .78), y = (y0 < 0 ? y0 + H * .78 : y0) + H * .05; circle(c, x, y, 1.6 + R() * 2.6); c.fillStyle = `rgba(${col},${Math.max(0, .25 + .35 * Math.sin(t * 1.7 + i * 2)) * a})`; c.fill(); } }
function fireflies(t, a = 1) { if (a <= 0) return; for (let i = 0; i < 11; i++) { const R = rng(1300 + i), x = 90 + R() * (W - 180) + Math.sin(t * .7 + i) * 60, y = H * (WIDEF ? .6 : .65) + R() * H * (WIDEF ? .25 : .21) + Math.cos(t * .9 + i * 2) * 40, p = Math.max(0, Math.sin(t * 2.4 + i * 1.7)) * a; radial(x, y, 26, `rgba(215,255,120,${.5 * p})`); circle(c, x, y, 3.6); c.fillStyle = `rgba(240,255,170,${p})`; c.fill(); } }

// ---------- the beach (reference palette) with the detail pass ----------
// a = Sun angle (pi = left horizon, 1.5pi = noon, 2pi = right horizon, more = below ground). The sky, the light, the shadows and the
// stars all follow the Sun. o: {towel, mid(shade, sun), grass, top (hanging fronds in the top corners)}
// Layers, back to front: sky gradient, wisps, the Sun, far clouds, near clouds, birds, far hazy ridge, blue peaks with snow, horizon
// haze, sea (islet, wave dashes, Sun glitter), surf, sand (wet band, specks, patches, ripples, footprints, shells), bush hill with
// palms, towel, mid(), grass blades, corner leaves, night tint, motes / fireflies
const sunXY = a => WIDEF ? { x: CW + Math.cos(a) * 820, y: 600 + Math.sin(a) * 520 } : { x: 540 + Math.cos(a) * 470, y: 1080 + Math.sin(a) * 860 };
const shoreP = () => { c.moveTo(-60, 1440); c.bezierCurveTo(210, 1340, 110, 1225, 330, 1152); c.bezierCurveTo(440, 1112, 560, 1092, 720, 1086); c.lineTo(1140, 1076); };
function beach(t, a, o = {}) {
  if (WIDEF) return beachL(t, a, o);
  const { x: sx, y: sy } = sunXY(a), alt = (1080 - sy) / 860, day = clamp(alt / .35), night = clamp(-alt / .12), dusk = 1 - day, dr = driftX(t), sun = { sx, alt, day };
  const skyT = alt >= 0 ? mixA('#5B4FE0', '#0FB0F0', day) : mixA('#5B4FE0', '#120C4E', night), skyB = alt >= 0 ? mixA('#FF9A6A', '#A2F4FF', day) : mixA('#FF9A6A', '#3A2390', night);
  fillBg([rgbS(skyT), rgbS(mixA(skyT, skyB, .5)), rgbS(skyB)]);
  if (night > 0) { starField(t, night, 1040); [[140, 220], [380, 150], [700, 260], [930, 180], [860, 430], [260, 470]].forEach(([x, y], i) => star4(x, y, 14 + (i % 2) * 8, '#fff', night * (.6 + .4 * Math.sin(t * 3 + i)))); }
  [[260, 250, 620, -.1], [860, 720, 520, -.06]].forEach(([x, y, w, r], i) => { c.save(); c.translate(((x + t * 3 * (i + 1)) % 1700) - 300 - dr * .1, y); c.rotate(r); c.fillStyle = `rgba(255,255,255,${.13 * (1 - night)})`; ellipse(c, 0, 0, w, 24); c.fill(); ellipse(c, w * .3, 30, w * .6, 13); c.fill(); c.restore(); });
  if (alt > -.25) sunDisc(sx, sy, 62, dusk, { t, rays: day });
  const cc = rgbS(mixA('#FFFFFF', '#FFC3D8', dusk)), cu = rgbS(mixA('#BFE9FF', '#E79AC8', dusk)), ca = 1 - night * .7;
  const cl = (x0, y, s, sp, d) => cloudR(((x0 + t * sp) % 1560 + 1560) % 1560 - 240 - dr * d, y, s, { col: cc, under: cu, a: ca });
  cl(900, 962, .3, 5, .15); cl(380, 990, .24, 3.5, .15); cl(1300, 940, .27, 4.2, .15); cl(240, 400, .9, 15, .5); cl(1010, 620, .66, 10, .4);
  if (day > .3) for (let i = 0; i < 3; i++) { const bx = ((300 + i * 140 + t * 22) % 1300) - 100, by = 730 + i * 34 + Math.sin(t * 1.3 + i) * 10, f = Math.sin(t * 9 + i * 2) * 7; c.beginPath(); c.moveTo(bx - 13, by - f); c.quadraticCurveTo(bx - 5, by - 6, bx, by); c.quadraticCurveTo(bx + 5, by - 6, bx + 13, by - f); c.lineWidth = 3.5; c.lineCap = 'round'; c.strokeStyle = `rgba(20,40,120,${.5 * day})`; c.stroke(); }
  const shade = 1 - .42 * night - .16 * dusk, haze = mixA(skyB, '#7CC4F8', .45);
  c.save(); c.filter = `brightness(${shade})`;
  // far ridge: pale and hazy
  c.save(); c.translate(-dr * .3, 0); c.beginPath(); c.moveTo(-140, 1062); let pp = [-140, 1062];
  [[-40, 985], [90, 1012], [260, 955], [420, 1008], [600, 965], [800, 1004], [960, 946], [1220, 1004]].forEach(q => { c.quadraticCurveTo(pp[0], pp[1], (pp[0] + q[0]) / 2, (pp[1] + q[1]) / 2); pp = q; });
  c.lineTo(1220, 1062); c.closePath(); c.fillStyle = rgbS(haze); c.fill(); c.restore();
  // blue peaks: lit faces, ridge lines, snow caps, haze at the base
  c.save(); c.translate(-dr * .18, 0);
  c.beginPath(); c.moveTo(-60, 1070); c.quadraticCurveTo(130, 900, 215, 872); c.quadraticCurveTo(300, 900, 480, 1070); c.closePath(); c.fillStyle = '#2A8EF0'; c.fill();
  c.beginPath(); c.moveTo(215, 872); c.quadraticCurveTo(290, 900, 430, 1050); c.lineTo(255, 1066); c.quadraticCurveTo(245, 950, 215, 872); c.closePath(); c.fillStyle = '#4FAAFF'; c.fill();
  c.beginPath(); c.moveTo(300, 1075); c.quadraticCurveTo(540, 1010, 650, 800); c.quadraticCurveTo(695, 715, 745, 800); c.quadraticCurveTo(880, 1000, 1140, 1055); c.lineTo(1140, 1100); c.lineTo(300, 1100); c.closePath(); c.fillStyle = '#1E7FE6'; c.fill();
  c.beginPath(); c.moveTo(697, 742); c.quadraticCurveTo(770, 860, 930, 1050); c.lineTo(720, 1075); c.quadraticCurveTo(735, 900, 697, 742); c.closePath(); c.fillStyle = '#3DA2FF'; c.fill();
  [[640, 838, 540, 1004], [610, 930, 470, 1040], [560, 1000, 400, 1060]].forEach(([x1, y1, x2, y2]) => cap(x1, y1, x2, y2, 9, 'rgba(22,100,200,.6)'));
  [[742, 850, 800, 962], [780, 960, 860, 1040]].forEach(([x1, y1, x2, y2]) => cap(x1, y1, x2, y2, 8, 'rgba(120,195,255,.6)'));
  c.beginPath(); c.moveTo(652, 797); c.quadraticCurveTo(695, 712, 743, 797); c.quadraticCurveTo(728, 824, 712, 801); c.quadraticCurveTo(697, 828, 682, 803); c.quadraticCurveTo(667, 824, 652, 797); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.beginPath(); c.moveTo(699, 748); c.quadraticCurveTo(724, 768, 743, 797); c.quadraticCurveTo(728, 824, 714, 803); c.quadraticCurveTo(712, 770, 699, 748); c.closePath(); c.fillStyle = '#D2E8FF'; c.fill();
  c.beginPath(); c.moveTo(172, 894); c.quadraticCurveTo(200, 874, 215, 872); c.quadraticCurveTo(232, 875, 262, 898); c.quadraticCurveTo(246, 913, 233, 899); c.quadraticCurveTo(216, 916, 201, 900); c.quadraticCurveTo(187, 911, 172, 894); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.restore();
  const hz = c.createLinearGradient(0, 930, 0, 1056); hz.addColorStop(0, `rgba(${haze.join(',')},0)`); hz.addColorStop(1, `rgba(${haze.join(',')},.6)`); c.fillStyle = hz; c.fillRect(-10, 930, 1100, 126);
  // sea: lighter at the horizon, deeper toward us; a hazy islet with palms; wave dashes; the Sun's glitter path
  const seaG = c.createLinearGradient(0, 1052, 0, 1480); seaG.addColorStop(0, '#3BA4F5'); seaG.addColorStop(.22, '#1B6CE0'); seaG.addColorStop(1, '#1452CC'); c.fillStyle = seaG; c.fillRect(-10, 1052, 1100, 520);
  c.save(); c.translate(-dr * .12, 0); c.globalAlpha = .7; ellipse(c, 122, 1060, 92, 19); c.fillStyle = '#2C7FD8'; c.fill(); palmR(96, 1052, .16, t, { trunk: '#2A6CC0', trunkHi: '#3A80D0', leaf: ['#2A78D0', '#3488DA'] }); palmR(142, 1054, .13, t + 2, { trunk: '#2A6CC0', trunkHi: '#3A80D0', leaf: ['#2A78D0', '#3488DA'] }); c.restore();
  for (let i = 0; i < 16; i++) { const R = rng(500 + i), y = 1075 + R() * 330, w = 30 + (y - 1060) * .18 + R() * 30, x = ((R() * 900 + t * (8 + R() * 10)) % 900) - 60; cap(x, y, x + w, y, 4 + (y - 1060) * .012, `rgba(140,215,255,${.25 + .25 * Math.sin(t * 1.5 + i)})`); }
  if (alt > 0 && sx < 720) for (let i = 0; i < 6; i++) { const R = rng(560 + i), y = 1066 + i * 19 + R() * 6, w = 8 + i * 6 + R() * 10, j = Math.sin(t * 3 + i * 1.7) * 9 + (R() - .5) * 26; cap(sx - w + j, y, sx + w + j, y, 5, `rgba(255,246,190,${(.4 - i * .05) * day * (.6 + .4 * Math.sin(t * 4 + i))})`); }
  // surf: a light shallow band and white foam that breathe with the tide
  const tide = Math.sin(t * 1.1) * 8;
  c.beginPath(); shoreP(); c.lineWidth = 78 + tide; c.lineCap = 'round'; c.strokeStyle = '#35A8FF'; c.stroke();
  c.beginPath(); shoreP(); c.lineWidth = 34 + tide; c.strokeStyle = 'rgba(255,255,255,.92)'; c.stroke();
  // sand
  const sandP = () => { c.beginPath(); shoreP(); c.lineTo(1140, 1940); c.lineTo(-60, 1940); c.closePath(); };
  sandP(); const sg = c.createLinearGradient(0, 1080, 0, 1920); sg.addColorStop(0, '#FFAC38'); sg.addColorStop(1, '#F47E1C'); c.fillStyle = sg; c.fill();
  c.save(); sandP(); c.clip();
  c.beginPath(); shoreP(); c.lineWidth = 66; c.strokeStyle = 'rgba(212,108,18,.5)'; c.stroke();
  texFill('#B4550C', .2); texFill('#FFE9B8', .24, 1.6);
  for (let i = 0; i < 14; i++) { const R = rng(610 + i), y = 1190 + R() * 700, k = .4 + (y - 1080) / 840; ellipse(c, R() * 1080, y, (70 + R() * 120) * k, (10 + R() * 12) * k); c.fillStyle = i % 3 ? 'rgba(214,100,12,.2)' : 'rgba(255,216,134,.3)'; c.fill(); }
  for (let i = 0; i < 9; i++) { const R = rng(640 + i), y = 1220 + R() * 640, x = R() * 1080, w = 40 + R() * 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 9, x + w, y); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,224,156,.45)'; c.stroke(); }
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(20, 330, u), y = lerp(1470, 1600, u) + Math.sin(u * 3) * 12, sd = i % 2 ? 1 : -1; c.save(); c.translate(x, y + sd * 9); c.rotate(.4); ellipse(c, 0, 0, 14, 7.5); c.fillStyle = 'rgba(186,82,6,.36)'; c.fill(); c.restore(); }
  for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(1075, 985, u), y = lerp(1500, 1600, u), sd = i % 2 ? 1 : -1; c.fillStyle = 'rgba(186,82,6,.34)'; circle(c, x + sd * 7, y, 5.5); c.fill(); [-5, 0, 5].forEach(d => { circle(c, x + sd * 7 + d - 2, y - 8 - (d === 0 ? 2 : 0), 2.4); c.fill(); }); }
  // shells, pebbles and a starfish, sized by distance
  [[70, 1800, 0], [985, 1830, 1], [1020, 1440, 2], [150, 1300, 1], [640, 1235, 0], [880, 1325, 1], [420, 1262, 1], [760, 1880, 0], [1040, 1700, 1]].forEach(([x, y, kind], i) => { const k = .5 + (y - 1080) / 840 * .8; c.save(); c.translate(x, y); c.scale(k, k);
    if (kind === 0) { circle(c, 0, 0, 15); c.fillStyle = '#FFD3E2'; c.fill(); c.beginPath(); c.arc(0, 4, 15, Math.PI * 1.08, Math.PI * 1.92); c.lineTo(0, 12); c.closePath(); c.fillStyle = '#FFB3CD'; c.fill(); circle(c, -5, -6, 4); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
    else if (kind === 1) { ellipse(c, 0, 0, 17, 11); c.fillStyle = '#C5682A'; c.fill(); ellipse(c, -2, -3, 12, 6); c.fillStyle = '#E08A44'; c.fill(); }
    else { for (let j = 0; j < 5; j++) { const an = -Math.PI / 2 + j * TAU / 5; cap(0, 0, Math.cos(an) * 24, Math.sin(an) * 24, 14, '#FF6A5A'); } circle(c, 0, 0, 10); c.fillStyle = '#FF8A72'; c.fill(); for (let j = 0; j < 5; j++) { const an = -Math.PI / 2 + j * TAU / 5; circle(c, Math.cos(an) * 14, Math.sin(an) * 14, 2.6); c.fillStyle = '#FFD0B8'; c.fill(); } }
    c.restore(); });
  // dune grass tufts
  [[840, 1196, 0], [1005, 1280, 1], [262, 1322, 2], [706, 1172, 3], [1052, 1392, 4], [520, 1168, 5]].forEach(([x, y, i]) => { const k = .45 + (y - 1080) / 840 * 1.3; for (let j = -2; j <= 2; j++) { const sw = Math.sin(t * 1.7 + i + j) * 5; c.beginPath(); c.moveTo(x + j * 5 * k, y); c.quadraticCurveTo(x + j * 12 * k + sw * .5, y - 26 * k, x + j * 20 * k + sw, y - (46 - Math.abs(j) * 8) * k); c.lineWidth = 6 * k; c.lineCap = 'round'; c.strokeStyle = j % 2 ? '#3F7F2A' : '#5E9A2E'; c.stroke(); } });
  c.restore();
  // the bush hill on the right: palms behind, layered bushes with light tops, flowers
  c.save(); c.translate(-dr * .5, 0);
  palmR(948, 1040, .62, t); palmR(1058, 1010, .5, t + 1.4);
  ellipse(c, 1015, 1090, 200, 100); c.fillStyle = '#0B5B4B'; c.fill(); ellipse(c, 980, 1052, 120, 50); c.fillStyle = '#0F6E58'; c.fill(); ellipse(c, 1075, 1030, 80, 36); c.fillStyle = '#12806A'; c.fill();
  ellipse(c, 850, 1104, 120, 52); c.fillStyle = '#0E6B52'; c.fill(); ellipse(c, 826, 1084, 70, 26); c.fillStyle = '#138466'; c.fill();
  [[905, 1030, '#FF7AB8'], [960, 1064, '#FFD23A'], [1040, 1070, '#FF7AB8'], [820, 1092, '#FFD23A'], [1000, 1012, '#FFFFFF'], [872, 1120, '#FF7AB8']].forEach(([x, y, col]) => { circle(c, x, y, 7); c.fillStyle = col; c.fill(); circle(c, x, y, 2.6); c.fillStyle = '#FFF3B0'; c.fill(); });
  c.restore();
  if (o.towel) { ellipse(c, 548, 1684, 432, 76); c.fillStyle = 'rgba(190,84,6,.35)'; c.fill(); ellipse(c, 540, 1672, 430, 78); c.fillStyle = '#7A2ED0'; c.fill(); ellipse(c, 540, 1664, 400, 64); c.fillStyle = '#9D52F0'; c.fill();
    c.beginPath(); c.ellipse(540, 1664, 340, 50, 0, 0, TAU); c.lineWidth = 9; c.strokeStyle = '#C39BFF'; c.stroke(); c.beginPath(); c.ellipse(540, 1664, 280, 38, 0, 0, TAU); c.lineWidth = 4; c.strokeStyle = 'rgba(230,205,255,.6)'; c.stroke();
    c.save(); c.beginPath(); c.ellipse(540, 1664, 400, 64, 0, 0, TAU); c.clip(); texFill('#5A1AA8', .2); c.restore(); }
  if (o.mid) o.mid(shade, sun);
  blades(t, { h: o.grass || 200 });
  fgLeaves(t, { top: o.top });
  c.restore();
  // colour of the hour: warm at dusk, deep blue at night
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const warm = dusk * (1 - night) * (alt > -.05 ? 1 : 0); if (warm > 0) { const wg = c.createLinearGradient(0, 600, 0, 1500); wg.addColorStop(0, `rgba(255,120,60,${.16 * warm})`); wg.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = wg; c.fillRect(0, 0, W, H); }
  if (night > 0) { c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(104,104,226,${.44 * night})`; c.fillRect(0, 0, W, H); }
  c.restore();
  airMotes(t, day * .9); fireflies(t, night);
  return { shade, night, day, sx, sy, alt, sun };
}
// ---------- a windy meadow (reference: the bee's grass with capsule flowers) with the detail pass ----------
// Layers: sky, the Sun, o.sky(), wind-torn clouds at two depths, far hazy hills with tiny trees, a nearer ridge with trees, tall
// flowering grass, the rise (specks, patches, flowers, stones), o.mid(gy), grass blades, corner leaves. wind 0..1 bends everything left.
function meadow(t, wind, o = {}) {
  if (WIDEF) return meadowL(t, wind, o);
  const dr = driftX(t);
  fillBg(['#0FB0F0', '#58DCFF', '#B4F6FF']);
  sunDisc(170, 330, 58, 0, { t, rays: 1 });
  if (o.sky) o.sky();
  [[200, 430, .8, 900, .5], [760, 255, .6, 700, .4], [480, 650, .5, 520, .3], [1000, 770, .36, 380, .2]].forEach(([x0, y, s, sp, d]) => { c.save(); c.translate(1420 - ((x0 + t * (sp * wind + 12)) % 1800) - dr * d, y); c.transform(1, 0, -.35 * wind, 1, 0, 0); c.scale(1 + .5 * wind, 1); cloudR(0, 0, s, { a: .95 }); c.restore(); });
  const hill = (y0, amp, ph, col, dd, n, tc) => { c.save(); c.translate(-dr * dd, 0); const f = x => y0 - amp * Math.sin((x + ph) / 1300 * Math.PI) - amp * .35 * Math.sin((x + ph * 2.3) / 330);
    c.beginPath(); c.moveTo(-100, 1940); for (let x = -100; x <= 1180; x += 40) c.lineTo(x, f(x)); c.lineTo(1180, 1940); c.closePath(); c.fillStyle = col; c.fill();
    for (let i = 0; i < n; i++) { const R = rng(ph + i * 7), x = -60 + (i + R() * .6) * (1240 / n), s = (.5 + R() * .5) * tc.s; c.save(); c.translate(x, f(x) + 6); c.rotate(-wind * (.35 + .1 * Math.sin(t * 7 + i))); cap(0, 0, 0, -46 * s, 9 * s, tc.trunk); circle(c, 0, -70 * s, 34 * s); c.fillStyle = tc.leaf; c.fill(); circle(c, -9 * s, -80 * s, 16 * s); c.fillStyle = tc.hi; c.fill(); c.restore(); }
    c.restore(); };
  hill(1330, 70, 200, '#8FE3C8', .3, 9, { trunk: '#5FBF9F', leaf: '#6CCFAE', hi: '#8FE3C8', s: .8 });
  hill(1420, 60, 900, '#4FCB7A', .5, 7, { trunk: '#2E9A5A', leaf: '#35B062', hi: '#5CCB7C', s: 1.2 });
  const gy = x => 1600 - 70 * Math.sin((x + 60) / 1200 * Math.PI);
  for (let i = 0; i < 20; i++) { const R = rng(210 + i), x = -40 + i * 58 + R() * 24, h = 260 + R() * 260, bend = -wind * (.55 + .12 * Math.sin(t * 8 + i)) + Math.sin(t * 1.3 + i) * .05, y0 = gy(x) + 30;
    const tx = x + Math.sin(bend) * h, ty = y0 - Math.cos(bend) * h; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x, y0 - h * .55, tx, ty); c.lineWidth = 26; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#1FA83E' : '#27B845'; c.stroke();
    c.beginPath(); c.moveTo(x - 6, y0); c.quadraticCurveTo(x - 6, y0 - h * .55, tx - 4, ty + 10); c.lineWidth = 7; c.strokeStyle = 'rgba(140,235,120,.55)'; c.stroke();
    if (i % 3 !== 1) for (let k = 0; k < 4; k++) { const u = 1 - k * .13, px = lerp(x, tx, u * u), py = lerp(y0, ty, u), sd = k % 2 ? 1 : -1; cap(px, py, px + sd * 44 * Math.cos(bend) - 10, py - 26 + sd * 44 * Math.sin(bend), 20, (i + k) % 2 ? '#FF9AD5' : '#FFFFFF'); } }
  const riseP = () => { c.beginPath(); c.moveTo(-60, gy(-60)); for (let x = -60; x <= 1140; x += 60) c.lineTo(x, gy(x)); c.lineTo(1140, 1940); c.lineTo(-60, 1940); c.closePath(); };
  riseP(); const mg = c.createLinearGradient(0, 1500, 0, 1920); mg.addColorStop(0, '#35C650'); mg.addColorStop(1, '#0E7A3A'); c.fillStyle = mg; c.fill();
  c.save(); riseP(); c.clip(); c.beginPath(); c.moveTo(-60, gy(-60)); for (let x = -60; x <= 1140; x += 60) c.lineTo(x, gy(x)); c.lineWidth = 26; c.strokeStyle = 'rgba(150,240,120,.5)'; c.stroke();
  texFill('#0A5A2A', .22); texFill('#B8FF9A', .16, 1.5);
  for (let i = 0; i < 10; i++) { const R = rng(710 + i), y = 1600 + R() * 300; ellipse(c, R() * 1080, y, 90 + R() * 120, 12 + R() * 14); c.fillStyle = i % 2 ? 'rgba(8,90,40,.22)' : 'rgba(150,240,110,.2)'; c.fill(); }
  c.restore();
  [[120, 0], [330, 1], [470, 2], [650, 3], [720, 4], [60, 5]].forEach(([x, i]) => { const y = gy(x) + 22 + (i % 3) * 16, b = -wind * (.6 + .1 * Math.sin(t * 9 + i)); c.save(); c.translate(x, y); c.rotate(b); cap(0, 0, 0, -44, 7, '#12803A'); for (let k = 0; k < 5; k++) { const an = k * TAU / 5 + t * wind * 3; cap(0, -48, Math.cos(an) * 15, -48 + Math.sin(an) * 15, 11, i % 2 ? '#FF9AD5' : '#FFFFFF'); } circle(c, 0, -48, 6); c.fillStyle = '#FFD23A'; c.fill(); c.restore(); });
  [[250, 1.0], [560, .8], [900, 1.2]].forEach(([x, k]) => { const y = gy(x) + 56; ellipse(c, x, y, 34 * k, 20 * k); c.fillStyle = '#6E7A9A'; c.fill(); ellipse(c, x - 6 * k, y - 6 * k, 22 * k, 10 * k); c.fillStyle = '#9AA6C4'; c.fill(); ellipse(c, x + 4 * k, y + 16 * k, 36 * k, 7 * k); c.fillStyle = 'rgba(6,70,30,.3)'; c.fill(); });
  if (o.mid) o.mid(gy);
  blades(t, { wind, cols: ['#0E5A3E', '#137A4A', '#0B4A38'], hi: 'rgba(90,200,120,.5)', h: 210 });
  fgLeaves(t, { wind: wind * .5, col: '#063F2E', rib: '#0E6A44' });
  airMotes(t, .7);
}

// ---------- landscape (1920x1080) worlds: same layers as beach() / meadow(), laid out for a wide frame ----------
// beachL: horizon at y 560, characters stand at y ~960 (s ~ 560), towel centred at x 960
const shoreL = () => { c.moveTo(-60, 860); c.bezierCurveTo(240, 760, 420, 690, 760, 650); c.bezierCurveTo(1000, 625, 1300, 610, 1980, 604); };
function beachL(t, a, o = {}) {
  const { x: sx, y: sy } = sunXY(a), alt = (600 - sy) / 520, day = clamp(alt / .35), night = clamp(-alt / .12), dusk = 1 - day, dr = driftX(t), sun = { sx, alt, day };
  const skyT = alt >= 0 ? mixA('#5B4FE0', '#0FB0F0', day) : mixA('#5B4FE0', '#120C4E', night), skyB = alt >= 0 ? mixA('#FF9A6A', '#A2F4FF', day) : mixA('#FF9A6A', '#3A2390', night);
  fillBg([rgbS(skyT), rgbS(mixA(skyT, skyB, .5)), rgbS(skyB)]);
  if (night > 0) { starField(t, night, 560); [[240, 120], [620, 80], [1100, 150], [1500, 90], [1760, 260], [420, 300]].forEach(([x, y], i) => star4(x, y, 14 + (i % 2) * 8, '#fff', night * (.6 + .4 * Math.sin(t * 3 + i)))); }
  [[360, 150, 760, -.06], [1400, 330, 640, -.04]].forEach(([x, y, w, r], i) => { c.save(); c.translate(((x + t * 3 * (i + 1)) % 2400) - 300 - dr * .1, y); c.rotate(r); c.fillStyle = `rgba(255,255,255,${.13 * (1 - night)})`; ellipse(c, 0, 0, w, 22); c.fill(); ellipse(c, w * .3, 28, w * .6, 12); c.fill(); c.restore(); });
  if (alt > -.25) sunDisc(sx, sy, 56, dusk, { t, rays: day });
  const cc = rgbS(mixA('#FFFFFF', '#FFC3D8', dusk)), cu = rgbS(mixA('#BFE9FF', '#E79AC8', dusk)), ca = 1 - night * .7;
  const cl = (x0, y, s2, sp, d) => cloudR(((x0 + t * sp) % 2400 + 2400) % 2400 - 240 - dr * d, y, s2, { col: cc, under: cu, a: ca });
  cl(1500, 470, .28, 5, .15); cl(600, 490, .22, 3.5, .15); cl(2100, 455, .25, 4.2, .15); cl(300, 180, .8, 15, .5); cl(1300, 260, .62, 10, .4);
  if (day > .3) for (let i = 0; i < 4; i++) { const bx = ((500 + i * 160 + t * 26) % 2200) - 120, by = 330 + i * 26 + Math.sin(t * 1.3 + i) * 10, f = Math.sin(t * 9 + i * 2) * 7; c.beginPath(); c.moveTo(bx - 13, by - f); c.quadraticCurveTo(bx - 5, by - 6, bx, by); c.quadraticCurveTo(bx + 5, by - 6, bx + 13, by - f); c.lineWidth = 3.5; c.lineCap = 'round'; c.strokeStyle = `rgba(20,40,120,${.5 * day})`; c.stroke(); }
  const shade = 1 - .42 * night - .16 * dusk, haze = mixA(skyB, '#7CC4F8', .45);
  c.save(); c.filter = `brightness(${shade})`;
  c.save(); c.translate(-dr * .3, 0); c.beginPath(); c.moveTo(-140, 566); let pp = [-140, 566];
  [[-20, 505], [200, 528], [430, 482], [690, 524], [960, 492], [1240, 520], [1500, 470], [1760, 512], [2060, 488]].forEach(q => { c.quadraticCurveTo(pp[0], pp[1], (pp[0] + q[0]) / 2, (pp[1] + q[1]) / 2); pp = q; });
  c.lineTo(2060, 566); c.closePath(); c.fillStyle = rgbS(haze); c.fill(); c.restore();
  c.save(); c.translate(-dr * .18, 0);
  c.beginPath(); c.moveTo(80, 572); c.quadraticCurveTo(300, 400, 400, 372); c.quadraticCurveTo(500, 400, 760, 572); c.closePath(); c.fillStyle = '#2A8EF0'; c.fill();
  c.beginPath(); c.moveTo(400, 372); c.quadraticCurveTo(490, 400, 690, 556); c.lineTo(450, 568); c.quadraticCurveTo(440, 450, 400, 372); c.closePath(); c.fillStyle = '#4FAAFF'; c.fill();
  c.beginPath(); c.moveTo(900, 576); c.quadraticCurveTo(1130, 500, 1260, 290); c.quadraticCurveTo(1310, 210, 1360, 290); c.quadraticCurveTo(1520, 500, 1840, 566); c.lineTo(1840, 590); c.lineTo(900, 590); c.closePath(); c.fillStyle = '#1E7FE6'; c.fill();
  c.beginPath(); c.moveTo(1312, 234); c.quadraticCurveTo(1400, 360, 1600, 556); c.lineTo(1340, 574); c.quadraticCurveTo(1350, 400, 1312, 234); c.closePath(); c.fillStyle = '#3DA2FF'; c.fill();
  [[1250, 330, 1130, 500], [1222, 420, 1060, 540]].forEach(([x1, y1, x2, y2]) => cap(x1, y1, x2, y2, 8, 'rgba(22,100,200,.6)'));
  c.beginPath(); c.moveTo(1264, 287); c.quadraticCurveTo(1310, 202, 1358, 287); c.quadraticCurveTo(1343, 314, 1327, 291); c.quadraticCurveTo(1312, 318, 1297, 293); c.quadraticCurveTo(1282, 314, 1264, 287); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.beginPath(); c.moveTo(356, 394); c.quadraticCurveTo(386, 374, 400, 372); c.quadraticCurveTo(418, 375, 446, 398); c.quadraticCurveTo(430, 413, 417, 399); c.quadraticCurveTo(400, 416, 385, 400); c.quadraticCurveTo(371, 411, 356, 394); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.restore();
  const hz = c.createLinearGradient(0, 440, 0, 560); hz.addColorStop(0, `rgba(${haze.join(',')},0)`); hz.addColorStop(1, `rgba(${haze.join(',')},.6)`); c.fillStyle = hz; c.fillRect(-10, 440, W + 20, 120);
  const seaG = c.createLinearGradient(0, 556, 0, 860); seaG.addColorStop(0, '#3BA4F5'); seaG.addColorStop(.25, '#1B6CE0'); seaG.addColorStop(1, '#1452CC'); c.fillStyle = seaG; c.fillRect(-10, 556, W + 20, 340);
  c.save(); c.translate(-dr * .12, 0); c.globalAlpha = .7; ellipse(c, 200, 564, 92, 17); c.fillStyle = '#2C7FD8'; c.fill(); palmR(174, 556, .15, t, { trunk: '#2A6CC0', trunkHi: '#3A80D0', leaf: ['#2A78D0', '#3488DA'] }); palmR(220, 558, .12, t + 2, { trunk: '#2A6CC0', trunkHi: '#3A80D0', leaf: ['#2A78D0', '#3488DA'] }); c.restore();
  for (let i = 0; i < 20; i++) { const R = rng(500 + i), y = 575 + R() * 200, w = 40 + (y - 560) * .3 + R() * 40, x = ((R() * 1700 + t * (8 + R() * 10)) % 1800) - 60; cap(x, y, x + w, y, 4 + (y - 560) * .02, `rgba(140,215,255,${.25 + .25 * Math.sin(t * 1.5 + i)})`); }
  if (alt > 0) for (let i = 0; i < 6; i++) { const R = rng(560 + i), y = 566 + i * 14 + R() * 5, w = 10 + i * 8 + R() * 12, j = Math.sin(t * 3 + i * 1.7) * 9 + (R() - .5) * 26; cap(sx - w + j, y, sx + w + j, y, 5, `rgba(255,246,190,${(.4 - i * .05) * day * (.6 + .4 * Math.sin(t * 4 + i))})`); }
  const tide = Math.sin(t * 1.1) * 8;
  c.beginPath(); shoreL(); c.lineWidth = 70 + tide; c.lineCap = 'round'; c.strokeStyle = '#35A8FF'; c.stroke();
  c.beginPath(); shoreL(); c.lineWidth = 30 + tide; c.strokeStyle = 'rgba(255,255,255,.92)'; c.stroke();
  const sandP = () => { c.beginPath(); shoreL(); c.lineTo(1980, H + 40); c.lineTo(-60, H + 40); c.closePath(); };
  sandP(); const sg = c.createLinearGradient(0, 600, 0, H); sg.addColorStop(0, '#FFAC38'); sg.addColorStop(1, '#F47E1C'); c.fillStyle = sg; c.fill();
  c.save(); sandP(); c.clip();
  c.beginPath(); shoreL(); c.lineWidth = 60; c.strokeStyle = 'rgba(212,108,18,.5)'; c.stroke();
  texFill('#B4550C', .2); texFill('#FFE9B8', .24, 1.6);
  for (let i = 0; i < 18; i++) { const R = rng(610 + i), y = 680 + R() * 400, k = .4 + (y - 600) / 480; ellipse(c, R() * W, y, (80 + R() * 140) * k, (9 + R() * 10) * k); c.fillStyle = i % 3 ? 'rgba(214,100,12,.2)' : 'rgba(255,216,134,.3)'; c.fill(); }
  for (let i = 0; i < 12; i++) { const R = rng(640 + i), y = 700 + R() * 360, x = R() * W, w = 40 + R() * 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 8, x + w, y); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,224,156,.45)'; c.stroke(); }
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(20, 420, u), y = lerp(930, 1010, u) + Math.sin(u * 3) * 10, sd = i % 2 ? 1 : -1; c.save(); c.translate(x, y + sd * 9); c.rotate(.3); ellipse(c, 0, 0, 13, 7); c.fillStyle = 'rgba(186,82,6,.36)'; c.fill(); c.restore(); }
  [[120, 1040, 0], [1800, 1020, 1], [1700, 760, 2], [300, 790, 1], [1100, 700, 0], [1460, 740, 1], [700, 720, 1], [1560, 1050, 0]].forEach(([x, y, kind]) => { const k = .55 + (y - 600) / 480 * .7; c.save(); c.translate(x, y); c.scale(k, k);
    if (kind === 0) { circle(c, 0, 0, 15); c.fillStyle = '#FFD3E2'; c.fill(); c.beginPath(); c.arc(0, 4, 15, Math.PI * 1.08, Math.PI * 1.92); c.lineTo(0, 12); c.closePath(); c.fillStyle = '#FFB3CD'; c.fill(); circle(c, -5, -6, 4); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
    else if (kind === 1) { ellipse(c, 0, 0, 17, 11); c.fillStyle = '#C5682A'; c.fill(); ellipse(c, -2, -3, 12, 6); c.fillStyle = '#E08A44'; c.fill(); }
    else { for (let j = 0; j < 5; j++) { const an = -Math.PI / 2 + j * TAU / 5; cap(0, 0, Math.cos(an) * 24, Math.sin(an) * 24, 14, '#FF6A5A'); } circle(c, 0, 0, 10); c.fillStyle = '#FF8A72'; c.fill(); }
    c.restore(); });
  [[1250, 650, 0], [1640, 700, 1], [520, 700, 2], [960, 640, 3]].forEach(([x, y, i]) => { const k = .7 + (y - 600) / 480; for (let j = -2; j <= 2; j++) { const sw = Math.sin(t * 1.7 + i + j) * 5; c.beginPath(); c.moveTo(x + j * 5 * k, y); c.quadraticCurveTo(x + j * 12 * k + sw * .5, y - 26 * k, x + j * 20 * k + sw, y - (46 - Math.abs(j) * 8) * k); c.lineWidth = 6 * k; c.lineCap = 'round'; c.strokeStyle = j % 2 ? '#3F7F2A' : '#5E9A2E'; c.stroke(); } });
  c.restore();
  c.save(); c.translate(-dr * .5, 0);
  palmR(1690, 600, .58, t); palmR(1810, 580, .48, t + 1.4);
  ellipse(c, 1770, 640, 230, 96); c.fillStyle = '#0B5B4B'; c.fill(); ellipse(c, 1730, 604, 130, 46); c.fillStyle = '#0F6E58'; c.fill(); ellipse(c, 1850, 590, 90, 34); c.fillStyle = '#12806A'; c.fill();
  ellipse(c, 1560, 652, 120, 46); c.fillStyle = '#0E6B52'; c.fill(); ellipse(c, 1540, 634, 70, 24); c.fillStyle = '#138466'; c.fill();
  [[1640, 584, '#FF7AB8'], [1700, 616, '#FFD23A'], [1790, 620, '#FF7AB8'], [1540, 640, '#FFD23A'], [1760, 566, '#FFFFFF']].forEach(([x, y, col]) => { circle(c, x, y, 7); c.fillStyle = col; c.fill(); circle(c, x, y, 2.6); c.fillStyle = '#FFF3B0'; c.fill(); });
  c.restore();
  if (o.towel) { ellipse(c, 968, 982, 432, 66); c.fillStyle = 'rgba(190,84,6,.35)'; c.fill(); ellipse(c, 960, 970, 430, 70); c.fillStyle = '#7A2ED0'; c.fill(); ellipse(c, 960, 963, 400, 57); c.fillStyle = '#9D52F0'; c.fill();
    c.beginPath(); c.ellipse(960, 963, 340, 44, 0, 0, TAU); c.lineWidth = 9; c.strokeStyle = '#C39BFF'; c.stroke(); c.save(); c.beginPath(); c.ellipse(960, 963, 400, 57, 0, 0, TAU); c.clip(); texFill('#5A1AA8', .2); c.restore(); }
  if (o.mid) o.mid(shade, sun);
  blades(t, { h: o.grass || 150 });
  fgLeaves(t, { top: o.top });
  c.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const warm = dusk * (1 - night) * (alt > -.05 ? 1 : 0); if (warm > 0) { const wg = c.createLinearGradient(0, 200, 0, 800); wg.addColorStop(0, `rgba(255,120,60,${.16 * warm})`); wg.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = wg; c.fillRect(0, 0, W, H); }
  if (night > 0) { c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(104,104,226,${.44 * night})`; c.fillRect(0, 0, W, H); }
  c.restore();
  airMotes(t, day * .9); fireflies(t, night);
  return { shade, night, day, sx, sy, alt, sun };
}
// meadowL: a wide meadow; the rise peaks at y ~880 (gy(x) gives the ground height), tall flowering grass behind it
function meadowL(t, wind, o = {}) {
  const dr = driftX(t);
  fillBg(['#0FB0F0', '#58DCFF', '#B4F6FF']);
  sunDisc(260, 170, 56, 0, { t, rays: 1 });
  if (o.sky) o.sky();
  [[300, 230, .7, 900, .5], [1200, 140, .55, 700, .4], [800, 330, .45, 520, .3], [1700, 380, .32, 380, .2]].forEach(([x0, y, s2, sp, d]) => { c.save(); c.translate(W + 340 - ((x0 + t * (sp * wind + 12)) % (W + 700)) - dr * d, y); c.transform(1, 0, -.35 * wind, 1, 0, 0); c.scale(1 + .5 * wind, 1); cloudR(0, 0, s2, { a: .95 }); c.restore(); });
  const hill = (y0, amp, ph, col, dd, n, tc) => { c.save(); c.translate(-dr * dd, 0); const f = x => y0 - amp * Math.sin((x + ph) / 1900 * Math.PI) - amp * .35 * Math.sin((x + ph * 2.3) / 330);
    c.beginPath(); c.moveTo(-100, H + 40); for (let x = -100; x <= W + 100; x += 40) c.lineTo(x, f(x)); c.lineTo(W + 100, H + 40); c.closePath(); c.fillStyle = col; c.fill();
    for (let i = 0; i < n; i++) { const R = rng(ph + i * 7), x = -60 + (i + R() * .6) * ((W + 120) / n), s2 = (.5 + R() * .5) * tc.s; c.save(); c.translate(x, f(x) + 6); c.rotate(-wind * (.35 + .1 * Math.sin(t * 7 + i))); cap(0, 0, 0, -46 * s2, 9 * s2, tc.trunk); circle(c, 0, -70 * s2, 34 * s2); c.fillStyle = tc.leaf; c.fill(); circle(c, -9 * s2, -80 * s2, 16 * s2); c.fillStyle = tc.hi; c.fill(); c.restore(); }
    c.restore(); };
  hill(560, 60, 200, '#8FE3C8', .3, 14, { trunk: '#5FBF9F', leaf: '#6CCFAE', hi: '#8FE3C8', s: .7 });
  hill(650, 55, 900, '#4FCB7A', .5, 10, { trunk: '#2E9A5A', leaf: '#35B062', hi: '#5CCB7C', s: 1.0 });
  const gy = x => 820 - 60 * Math.sin((x + 60) / 2000 * Math.PI);
  for (let i = 0; i < 30; i++) { const R = rng(210 + i), x = -40 + i * 68 + R() * 24, h = 200 + R() * 200, bend = -wind * (.55 + .12 * Math.sin(t * 8 + i)) + Math.sin(t * 1.3 + i) * .05, y0 = gy(x) + 30;
    const tx = x + Math.sin(bend) * h, ty = y0 - Math.cos(bend) * h; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x, y0 - h * .55, tx, ty); c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#1FA83E' : '#27B845'; c.stroke();
    if (i % 3 !== 1) for (let k = 0; k < 4; k++) { const u = 1 - k * .13, px = lerp(x, tx, u * u), py = lerp(y0, ty, u), sd = k % 2 ? 1 : -1; cap(px, py, px + sd * 38 * Math.cos(bend) - 10, py - 22 + sd * 38 * Math.sin(bend), 17, (i + k) % 2 ? '#FF9AD5' : '#FFFFFF'); } }
  const riseP = () => { c.beginPath(); c.moveTo(-60, gy(-60)); for (let x = -60; x <= W + 60; x += 60) c.lineTo(x, gy(x)); c.lineTo(W + 60, H + 40); c.lineTo(-60, H + 40); c.closePath(); };
  riseP(); const mg = c.createLinearGradient(0, 760, 0, H); mg.addColorStop(0, '#35C650'); mg.addColorStop(1, '#0E7A3A'); c.fillStyle = mg; c.fill();
  c.save(); riseP(); c.clip(); c.beginPath(); c.moveTo(-60, gy(-60)); for (let x = -60; x <= W + 60; x += 60) c.lineTo(x, gy(x)); c.lineWidth = 24; c.strokeStyle = 'rgba(150,240,120,.5)'; c.stroke();
  texFill('#0A5A2A', .22); texFill('#B8FF9A', .16, 1.5);
  for (let i = 0; i < 12; i++) { const R = rng(710 + i), y = 830 + R() * 230; ellipse(c, R() * W, y, 100 + R() * 140, 11 + R() * 12); c.fillStyle = i % 2 ? 'rgba(8,90,40,.22)' : 'rgba(150,240,110,.2)'; c.fill(); }
  c.restore();
  if (o.mid) o.mid(gy);
  blades(t, { wind, cols: ['#0E5A3E', '#137A4A', '#0B4A38'], hi: 'rgba(90,200,120,.5)', h: 150 });
  fgLeaves(t, { wind: wind * .5, col: '#063F2E', rib: '#0E6A44' });
  airMotes(t, .7);
}
// ---------- a galaxy in the user's reference style (ref/R4_galaxy.webp, 11 Nov: "make smt like this") ----------
// flat and painterly, NOT a realistic spiral: loose concentric brush-stroke rings in a tilted ellipse, colours running from a
// white-hot core through pale cyan and blue to violet and magenta at the rim, wispy purple clouds outside, and round white
// star dots scattered over everything. It turns slowly (rot). x, y = centre, R = outer radius, tilt = squash (~.5).
// o: {a (alpha), here: [angle, radius 0..1] -> returns the screen point of that spot (e.g. our Sun), dots, wisps}
const GAL = (() => { const R = rng(9090), rings = [], dots = [], wisps = [];
  // rings sit in ~9 bands with clear dark gaps between them (user, 11 Nov: "ring spacing is too close"); each band has 2-3 long strokes
  const NB = 9; for (let b = 0; b < NB; b++) { const u0 = .2 + b / (NB - 1) * .8, n = 2 + (b % 2); for (let j = 0; j < n; j++) rings.push({ u: u0 + (R() - .5) * .06, a0: R() * TAU, len: 1.8 + R() * 4, w: .022 + R() * .045 * (.6 + u0), wob: R() * 6, amp: .015 + R() * .03, sh: R(), sk: (R() - .5) * .08, ox: (R() - .5) * .03 }); }
  rings.sort((A, B) => B.u - A.u);
  for (let i = 0; i < 280; i++) { const a = R() * TAU, u = Math.pow(R(), .6) * 1.3; dots.push([a, u, 2.6 + R() * 4, R()]); }
  for (let i = 0; i < 9; i++) wisps.push([R() * TAU, 1.02 + R() * .22, .25 + R() * .35, R()]);
  return { rings, dots, wisps }; })();
function galaxyR(x, y, R, tilt, rot, o = {}) {
  const a = o.a == null ? 1 : o.a, colAt = u => { const st = [[0, '#F6FFF4'], [.14, '#BFF6EC'], [.28, '#6FD4F2'], [.45, '#4C8CF0'], [.62, '#5B5BE8'], [.78, '#7A44E0'], [.92, '#9A3CD8'], [1.1, '#8A2FC0']];
    for (let i = 1; i < st.length; i++) if (u <= st[i][0]) return mixA(st[i - 1][1], st[i][1], (u - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return hexA('#8A2FC0'); };
  c.save(); c.globalAlpha *= a; c.translate(x, y);
  // outer wisps: soft purple cloud strokes beyond the disc
  if (o.wisps !== 0) GAL.wisps.forEach(([an, u, len, k]) => { u = 1.06 + (u - 1.02) * .6; c.save(); c.scale(1, tilt); c.beginPath(); const r0 = R * u; for (let s2 = 0; s2 <= 1; s2 += .05) { const t2 = an + rot * .8 + s2 * len * 2, rr = r0 * (1 + .06 * Math.sin(s2 * 9 + k * 5)); s2 ? c.lineTo(Math.cos(t2) * rr, Math.sin(t2) * rr) : c.moveTo(Math.cos(t2) * rr, Math.sin(t2) * rr); }
    c.lineWidth = R * (.05 + k * .06); c.lineCap = 'round'; c.strokeStyle = `rgba(150,60,200,${.18 + k * .12})`; c.stroke(); c.restore(); });
  // a soft disc glow under the rings
  c.save(); c.scale(1, tilt); const dg = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.04); dg.addColorStop(0, 'rgba(120,200,255,.55)'); dg.addColorStop(.35, 'rgba(70,110,230,.5)'); dg.addColorStop(.75, 'rgba(80,50,190,.45)'); dg.addColorStop(1, 'rgba(70,30,150,0)'); c.fillStyle = dg; circle(c, 0, 0, R * 1.04); c.fill(); c.restore();
  // the rings: brush strokes along ellipses, each a slightly wobbly arc in the colour of its radius
  GAL.rings.forEach(g => { const col = colAt(g.u), rr = R * g.u, sp = rot * (1.6 - g.u); c.save(); c.scale(1, tilt); c.translate(g.ox * R, 0); c.rotate(g.sk); c.beginPath();
    for (let s2 = 0; s2 <= 1.0001; s2 += .02) { const t2 = g.a0 + sp + s2 * g.len, r2 = rr * (1 + g.amp * Math.sin(t2 * 2 + g.wob) + g.amp * .5 * Math.sin(t2 * 5 + g.wob * 2)); s2 ? c.lineTo(Math.cos(t2) * r2, Math.sin(t2) * r2) : c.moveTo(Math.cos(t2) * r2, Math.sin(t2) * r2); }
    c.lineWidth = R * g.w; c.lineCap = 'round'; c.strokeStyle = `rgba(${col.join(',')},${.55 + g.sh * .4})`; c.stroke(); c.restore(); });
  // the core: a pale halo ellipse, then a white-hot centre with a little dome of light above it
  c.save(); c.scale(1, tilt); glow(c, 0, 0, R * .32, 'rgba(230,255,245,.8)'); ellipse(c, 0, 0, R * .2, R * .17); c.fillStyle = 'rgba(225,250,235,.75)'; c.fill(); ellipse(c, 0, 0, R * .12, R * .1); c.fillStyle = '#FFFFFF'; c.fill(); c.restore();
  c.beginPath(); c.ellipse(0, -R * .03 * tilt * 2, R * .075, R * .07, 0, Math.PI, 0); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); glow(c, 0, 0, R * .16, 'rgba(255,255,255,.6)');
  // star dots, scattered over the disc and a little beyond (the disc is flat: they follow the same squash)
  if (o.dots !== 0) GAL.dots.forEach(([an, u, r2, k]) => { const t2 = an + rot * (1.4 - Math.min(1, u)), px = Math.cos(t2) * R * u, py = Math.sin(t2) * R * u * tilt; circle(c, px, py, r2 * (R / 600)); c.fillStyle = `rgba(${k < .7 ? '235,250,255' : '200,230,255'},${.75 + .25 * Math.sin(k * 20)})`; c.fill(); });
  c.restore();
  if (o.here) { const [an, u] = o.here, t2 = an + rot * (1.6 - u); return [x + Math.cos(t2) * R * u, y + Math.sin(t2) * R * u * tilt]; }
}
// ---------- a bird in the V2 shape language (short_birds, 12 Nov): round glossy body, big eye, rounded beak, a wing made of
// capsule feathers that flaps around the shoulder. Faces right (flip -1 = left). s = body length in px.
// o: {wing: -1 (down) .. 1 (up), fold: 0..1 (upstroke: wing tucks in and the feathers part), col: [body, dark, belly], beak, glide, blink}
function birdR(x, y, s, t, o = {}) {
  const [B, D, L] = o.col || ['#2A9BF0', '#1A6AC8', '#BFE8FF'], fl = o.flip || 1, wg = o.wing == null ? Math.sin(t * 9) : o.wing, fold = o.fold || 0;
  c.save(); c.translate(x, y); c.scale(s / 100 * fl, s / 100);
  const wing = (back) => { c.save(); c.translate(-6, -14); c.rotate(-wg * .9 - .15); const n = 6, span = 70 * (1 - fold * .45);
    for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), a = -1.9 + u * 1.05, len = span * (.72 + .28 * Math.sin(u * Math.PI)), gap = fold * .14 * i;
      c.save(); c.rotate(a + gap); cap(0, 0, 0, -len, 15 - u * 3, back ? D : (i % 2 ? B : mixK(B, '#FFFFFF', .12))); c.restore(); }
    ellipse(c, -4, -10, 26, 16, -.6); c.fillStyle = back ? D : B; c.fill(); c.restore(); };
  if (!o.glide) wing(true);
  // tail
  [-.25, 0, .25].forEach((a, i) => { c.save(); c.translate(-38, 6); c.rotate(Math.PI + a * .6); cap(0, 0, 0, -30, 12, i === 1 ? D : B); c.restore(); });
  // body + belly + highlight
  ellipse(c, 0, 0, 44, 30); c.fillStyle = B; c.fill(); c.save(); ellipse(c, 0, 0, 44, 30); c.clip(); ellipse(c, 6, 14, 34, 18); c.fillStyle = L; c.fill(); ellipse(c, -10, 20, 40, 14); c.fillStyle = 'rgba(0,0,60,.15)'; c.fill(); c.restore();
  ellipse(c, -6, -14, 18, 7, -.3); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
  // head, beak, eye
  circle(c, 36, -16, 22); c.fillStyle = B; c.fill(); ellipse(c, 30, -26, 9, 5, -.4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
  c.beginPath(); c.moveTo(52, -22); c.quadraticCurveTo(76, -14, 54, -8); c.closePath(); c.fillStyle = o.beak || '#FFB020'; c.fill(); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = o.beak || '#FFB020'; c.stroke();
  const bl = o.blink || ((t * 1.3) % 3.3 < .1 ? 1 : 0); circle(c, 42, -20, 8); c.fillStyle = '#fff'; c.fill(); c.save(); c.translate(44, -20); c.scale(1, 1 - bl * .9); circle(c, 0, 0, 5.5); c.fillStyle = '#1A1050'; c.fill(); circle(c, -1.5, -2, 2); c.fillStyle = '#fff'; c.fill(); c.restore();
  wing(false);
  c.restore();
}
// ================= ART PASS (12 Nov): believable birds with feathers in layers, a deep sky world, a textured sea =================
const wrapN = (v, m) => ((v % m) + m) % m;
const mixH = (a, b, k) => '#' + mixA(a, b, k).map(v => v.toString(16).padStart(2, '0')).join('');   // like mixK but returns hex, so it can be mixed again
// one feather: a tapered vane with a rounded tip and a pale shaft; root at (x, y), pointing along ang (0 = up, + = clockwise)
function featherR(x, y, len, wid, ang, col, shaft) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wid * .9, -len * .2, wid, -len * .78, wid * .25, -len); c.quadraticCurveTo(0, -len * 1.05, -wid * .3, -len * .98); c.bezierCurveTo(-wid * .8, -len * .75, -wid * .6, -len * .2, 0, 0); c.fillStyle = col; c.fill();
  if (shaft) { c.beginPath(); c.moveTo(0, -len * .08); c.quadraticCurveTo(wid * .1, -len * .5, 0, -len * .92); c.lineWidth = Math.max(.8, wid * .11); c.lineCap = 'round'; c.strokeStyle = shaft; c.stroke(); }
  c.restore();
}
// a real wing from the side, hinged at the shoulder (0, 0) and spread upward: long primaries fanning to the tip, secondaries along the arm,
// a row of greater coverts over their roots and a smooth shoulder of lesser coverts. The caller flips it with scale(1, stroke).
// cols [flight feathers, greater coverts, shoulder]; o: fold 0..1 (the wrist tucks in), gap 0..1 (feathers twist open so air slips through)
function wingR(L, cols, o = {}) {
  const fold = o.fold || 0, gap = o.gap || 0, [F, G, S] = cols, sh = o.shaft === undefined ? 'rgba(255,255,255,.16)' : o.shaft;
  const wr = [lerp(.12, .0, fold) * L, lerp(-.46, -.34, fold) * L], tp = [lerp(-.22, -.56, fold) * L, lerp(-1, -.5, fold) * L];
  const P = u => u < .45 ? [wr[0] * u / .45, wr[1] * u / .45] : [lerp(wr[0], tp[0], (u - .45) / .55), lerp(wr[1], tp[1], (u - .45) / .55)];
  const A = u => { const k = clamp((u - .35) / .65); return lerp(-1.78, -.5 - fold * .75, k * k * (3 - 2 * k)); };
  const n = 12, wk = 1 - gap * .6;
  for (let i = 0; i < n; i++) { const u = i / (n - 1), p = P(u * .96), len = L * (.44 + .2 * Math.sin(clamp((u - .3) / .7) * Math.PI * .8)) * (1 - fold * .12);
    featherR(p[0], p[1], len, L * .115 * wk, A(u) + gap * .1, i % 2 ? F : mixK(F, '#FFFFFF', .13), sh); }
  for (let i = 0; i < 9; i++) { const u = i / 8, p = P(u * .9); featherR(p[0], p[1], L * .31, L * .1 * (1 - gap * .3), A(u) + .06, i % 2 ? G : mixK(G, '#FFFFFF', .12), null); }
  c.beginPath(); c.moveTo(0, 0); c.lineTo(wr[0], wr[1]); const m = P(.86); c.lineTo(m[0], m[1]); c.lineWidth = L * .1; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = S; c.stroke();
  for (let i = 0; i < 8; i++) { const p = P(.04 + i * .11), a = A(.04 + i * .11); featherR(p[0], p[1], L * .15, L * .075, a + .1, i % 2 ? S : mixK(S, '#FFFFFF', .14), null); }
  for (let i = 0; i < 0; i++) { const p = P(.08 + i * .11); circle(c, p[0] - L * .045, p[1] + L * .02, L * .05); c.fillStyle = mixK(S, '#000030', .14); c.fill(); }
  c.beginPath(); c.moveTo(L * .03, -L * .03); c.lineTo(wr[0] + L * .03, wr[1]); c.lineWidth = L * .022; c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke();
}
// a believable songbird in profile (a bluebird by default), still round and cute: teardrop body, coloured breast, pale belly, fanned tail,
// two-tone beak, big eye, wings built by wingR(). origin = body centre, s = body length in px.
// o: wing -1 (down) .. 1 (up), fold, gap, glide, perch (wings folded, legs down: feet at y + .5 s), tilt, flip, col {back, dark, breast, belly, beak}, look
function birdA(x, y, s, t, o = {}) {
  const C = Object.assign({ back: '#2F7FE8', dark: '#1B4FB8', breast: '#FF8A3C', belly: '#F6F1FF', beak: '#3A3350' }, o.col || {}), fl = o.flip || 1;
  const wg = o.wing == null ? Math.sin(t * 9) : o.wing, sg = v => (v < 0 ? -1 : 1) * Math.max(.07, Math.abs(v));
  c.save(); c.translate(x, y); c.rotate((o.tilt || 0) * fl); c.scale(s / 100 * fl, s / 100);
  const wingAt = (far) => { const v = sg(far ? wg * .92 + .05 : wg); c.save(); c.translate(far ? 12 : 4, far ? -13 : -9); c.rotate(-.12 * v); c.scale(1, v);
    wingR(far ? 60 : 66, far ? [mixH(C.dark, '#000030', .25), mixH(C.dark, '#000030', .15), C.dark] : [C.dark, mixH(C.back, C.dark, .45), C.back], { fold: o.fold, gap: o.gap, shaft: far ? null : undefined }); c.restore(); };
  if (!o.perch) wingAt(true);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * .11; featherR(-44, 3, 46 - Math.abs(i - 2) * 3, 8.5, -Math.PI / 2 + a - .05, i % 2 ? C.dark : mixK(C.dark, '#000030', .18), 'rgba(255,255,255,.22)'); }
  if (o.perch) { [[-8, 0], [6, 1]].forEach(([lx, i]) => { cap(lx, 22, lx + 2, 44, 4.5, '#5A4A6A'); [-9, 0, 9].forEach(d => cap(lx + 2, 45, lx + 5 + d, 50, 3.6, '#5A4A6A')); }); }
  else { cap(-16, 24, -30, 27, 5, '#5A4A6A'); cap(-10, 26, -24, 30, 5, '#4A3C5A'); }
  const bodyP = () => { c.beginPath(); c.moveTo(-56, 4); c.bezierCurveTo(-30, -27, 10, -37, 34, -27); c.bezierCurveTo(54, -16, 52, 14, 30, 25); c.bezierCurveTo(8, 37, -28, 27, -56, 4); c.closePath(); };
  bodyP(); c.fillStyle = C.back; c.fill();
  c.save(); bodyP(); c.clip(); ellipse(c, 26, 12, 36, 25, -.2); c.fillStyle = C.breast; c.fill(); ellipse(c, -6, 27, 40, 14, .12); c.fillStyle = C.belly; c.fill();
  for (let i = 0; i < 9; i++) { const R = rng(60 + i); circle(c, 8 + R() * 36, 2 + R() * 22, 3.2); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); }
  ellipse(c, -6, 36, 60, 10); c.fillStyle = 'rgba(20,0,70,.16)'; c.fill(); ellipse(c, -6, -26, 34, 7, -.1); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); c.restore();
  circle(c, 40, -24, 21); c.fillStyle = C.back; c.fill(); c.save(); circle(c, 40, -24, 21); c.clip(); ellipse(c, 48, -7, 20, 12, -.3); c.fillStyle = C.breast; c.fill(); ellipse(c, 34, -40, 14, 6, -.3); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); c.restore();
  const bk = o.beakLen || 1; c.beginPath(); c.moveTo(57, -31); c.quadraticCurveTo(60 + 16 * bk, -29, 60 + 22 * bk, -22); c.lineTo(58, -21); c.closePath(); c.fillStyle = C.beak; c.fill();
  c.beginPath(); c.moveTo(58, -22.5); c.lineTo(60 + 20 * bk, -21.5); c.quadraticCurveTo(60 + 8 * bk, -15, 56, -16); c.closePath(); c.fillStyle = mixK(C.beak, '#000020', .3); c.fill();
  const bl = o.blink != null ? o.blink : ((t * 1.3) % 3.3 < .1 ? 1 : 0), lk = o.look || [.3, 0];
  circle(c, 46, -27, 8); c.fillStyle = '#fff'; c.fill(); c.save(); c.translate(46 + lk[0] * 2, -27 + lk[1] * 2); c.scale(1, 1 - bl * .9); circle(c, 0, 0, 5.6); c.fillStyle = '#1A1050'; c.fill(); circle(c, -1.6, -2, 2); c.fillStyle = '#fff'; c.fill(); c.restore();
  if (o.perch) { c.save(); c.translate(6, -10); for (let i = 0; i < 5; i++) featherR(-4 - i * 3, i * 3, 50 - i * 4, 9, -1.82 + i * .05, i % 2 ? C.dark : mixK(C.dark, '#FFFFFF', .12), 'rgba(255,255,255,.25)'); ellipse(c, -8, 2, 22, 13, .25); c.fillStyle = C.back; c.fill(); for (let i = 0; i < 4; i++) { circle(c, -22 + i * 9, 6 + (i % 2) * 3, 4); c.fillStyle = mixK(C.back, C.dark, .4); c.fill(); } c.restore(); }
  else wingAt(false);
  c.restore();
}
// a hovering hummingbird (ruby-throated): upright body, long straight bill, wings sweeping forward and back in a blur (not up and down).
// origin = body centre, s = height in px. o: slow 0..1 (show the real sweep), flip
function hummerR(x, y, s, t, o = {}) {
  const fl = o.flip || 1; c.save(); c.translate(x, y); c.scale(s / 100 * fl, s / 100);
  const blade = (ang, a, col) => { c.save(); c.globalAlpha *= a; c.translate(8, -14); c.rotate(ang); c.beginPath(); c.moveTo(-5, 0); c.bezierCurveTo(-13, -30, -9, -62, 3, -74); c.bezierCurveTo(9, -56, 9, -24, 6, 0); c.closePath(); c.fillStyle = col; c.fill();
    for (let i = 0; i < 4; i++) cap(1, -14 - i * 13, -7 + i, -24 - i * 13, 1.6, 'rgba(255,255,255,.22)'); c.restore(); };
  const a0 = -2.0, a1 = .95, sw = o.slow ? Math.sin(t * 7) : Math.sin(t * 61.3), cur = lerp(a0, a1, (sw + 1) / 2);
  if (!o.slow) { c.save(); c.translate(8, -14); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 74, a0 - Math.PI / 2, a1 - Math.PI / 2); c.closePath(); const g = c.createRadialGradient(0, 0, 8, 0, 0, 74); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,.1)'); c.fillStyle = g; c.fill(); c.restore();
    [a0, a1, lerp(a0, a1, .5)].forEach((a, i) => blade(a + Math.sin(t * 23 + i) * .08, .3, '#3C4468')); }
  for (let i = 0; i < 5; i++) featherR(-20, 30, 34 - Math.abs(i - 2) * 3, 6.5, Math.PI + .62 + (i - 2) * .13, i % 2 ? '#2A3550' : '#0E7A58', 'rgba(255,255,255,.2)');
  cap(0, 24, 5, 31, 3, '#3A3350'); cap(5, 22, 10, 29, 3, '#3A3350');
  const bp = () => ellipse(c, 0, 0, 39, 21, -.99); bp(); c.fillStyle = '#17B878'; c.fill();
  c.save(); bp(); c.clip(); ellipse(c, 14, 8, 30, 15, -.99); c.fillStyle = '#F2F6F4'; c.fill(); ellipse(c, 22, 20, 30, 10, -.99); c.fillStyle = 'rgba(20,40,90,.14)'; c.fill();
  for (let i = 0; i < 12; i++) { const R = rng(300 + i); circle(c, -22 + R() * 26, -26 + R() * 44, 3.2); c.fillStyle = i % 2 ? 'rgba(160,255,190,.4)' : 'rgba(0,90,90,.25)'; c.fill(); } c.restore();
  circle(c, 24, -38, 17); c.fillStyle = '#17B878'; c.fill(); c.save(); circle(c, 24, -38, 17); c.clip(); ellipse(c, 31, -25, 15, 9, -.2); c.fillStyle = '#E0174E'; c.fill(); ellipse(c, 33, -27, 8, 3.5, -.2); c.fillStyle = 'rgba(255,170,200,.7)'; c.fill(); ellipse(c, 18, -50, 11, 5, -.4); c.fillStyle = 'rgba(190,255,210,.5)'; c.fill(); c.restore();
  c.beginPath(); c.moveTo(39, -43); c.lineTo(92, -39.5); c.lineTo(39, -36.5); c.closePath(); c.fillStyle = '#2A2440'; c.fill();
  circle(c, 30, -41, 6.6); c.fillStyle = '#fff'; c.fill(); circle(c, 31, -41, 4.8); c.fillStyle = '#1A1050'; c.fill(); circle(c, 29.6, -42.6, 1.7); c.fillStyle = '#fff'; c.fill(); circle(c, 21, -42, 2); c.fillStyle = '#fff'; c.fill();
  blade(cur, o.slow ? 1 : .8, '#4A5278');
  c.restore();
}
// a gliding albatross seen from just above and ahead: very long, narrow wings (aspect ratio ~15), dark above with a pale inner patch,
// primaries at the tip, a row of secondaries on the trailing edge, white body, long pink-yellow hooked bill. span in px, bank in radians
function albatrossR(x, y, span, bank, t, o = {}) {
  const K = Object.assign({ wing: '#2E3250', edge: '#4A5078', patch: '#F4F1FF', body: '#FBFAFF', bill: '#FFC9A8', tip: '#F29A6A', pouch: null }, o.col || {});
  c.save(); c.translate(x, y); c.rotate(bank); const u = span / 2, fx = Math.sin(t * 1.1) * .012;
  [-1, 1].forEach(sd => { c.save(); c.scale(sd * u, u);
    const wp = () => { c.beginPath(); c.moveTo(.04, -.04); c.quadraticCurveTo(.25, -.125, .46, -.092); c.quadraticCurveTo(.76, -.07, 1, .012 + fx); c.quadraticCurveTo(.76, .0, .46, -.012); c.quadraticCurveTo(.25, -.03, .04, .05); c.closePath(); };
    for (let i = 0; i < 13; i++) { const k = i / 12, px = lerp(.1, .86, k), py = k < .47 ? lerp(-.02, -.03, k / .47) : lerp(-.03, -.012, (k - .47) / .53); featherR(px, py, .05 - k * .015, .055, Math.PI - .25 - k * .5, i % 2 ? '#23263C' : '#30344E', null); }
    for (let i = 0; i < 5; i++) featherR(.86 + i * .012, -.022 + i * .004, .14 - i * .012, .03, 1.3 + i * .09, i % 2 ? '#1B1E32' : '#2A2D46', null);
    wp(); c.fillStyle = K.wing; c.fill();
    c.save(); wp(); c.clip(); c.beginPath(); c.moveTo(.04, -.05); c.quadraticCurveTo(.25, -.135, .46, -.1); c.quadraticCurveTo(.76, -.078, 1, .0); c.lineWidth = .035; c.strokeStyle = K.edge; c.stroke();
    ellipse(c, .1, -.03, .17, .05, -.2); c.fillStyle = K.patch; c.fill(); for (let i = 0; i < 9; i++) { circle(c, .3 + i * .07, -.07 + i * .006, .012); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); } c.restore();
    c.restore(); });
  c.save(); c.scale(u, u);
  featherR(-.01, .03, .1, .035, Math.PI + .25, '#3A3E5A', null); featherR(.01, .03, .1, .035, Math.PI - .15, '#2E3250', null);
  ellipse(c, 0, 0, .085, .062); c.fillStyle = K.body; c.fill(); if (K.pouch) { ellipse(c, .04, .03, .04, .032); c.fillStyle = K.pouch; c.fill(); } ellipse(c, .0, .03, .075, .03); c.fillStyle = 'rgba(60,70,150,.2)'; c.fill();
  circle(c, .055, -.03, .047); c.fillStyle = K.body; c.fill();
  c.beginPath(); c.moveTo(.09, -.05); c.quadraticCurveTo(.2, -.045, .215, -.012); c.quadraticCurveTo(.2, -.02, .09, -.012); c.closePath(); c.fillStyle = K.bill; c.fill(); circle(c, .207, -.022, .012); c.fillStyle = K.tip; c.fill();
  cap(.05, -.05, .085, -.047, .012, '#3A3E5A'); if (o.asleep) { c.beginPath(); c.arc(.072, -.04, .012, .15 * Math.PI, .85 * Math.PI); c.lineWidth = .006; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke(); } else { circle(c, .072, -.036, .0125); c.fillStyle = '#1A1050'; c.fill(); circle(c, .069, -.04, .0045); c.fillStyle = '#fff'; c.fill(); }
  c.restore(); c.restore();
}
// the night sky above the clouds (the "dream" backdrop for sleep / night topics instead of outer space): nebula, stars, a cratered Moon
// with a soft shadow side, a shooting star now and then, and three depths of moonlit cloud along the bottom. o: seed, moonX, moonY, moonR, moon: 0
function nightSkyW(t, o = {}) {
  const dr = driftX(t), seed = o.seed || 0, mx = o.moonX == null ? W * .13 : o.moonX, my = o.moonY == null ? H * .2 : o.moonY, mr = o.moonR || Math.min(W, H) * .085;
  fillBg(o.stops || ['#070528', '#150C56', '#2E1680', '#5A2A9A']); nebulaR(t, seed, .8); starField(t, 1, H * .82);
  if (o.moon !== 0) { radial(mx, my, mr * 4.5, 'rgba(180,190,255,.3)'); circle(c, mx, my, mr); c.fillStyle = '#F4F1FF'; c.fill(); c.save(); circle(c, mx, my, mr); c.clip();
    [[-.3, -.2, .28], [.25, .1, .2], [-.1, .45, .18], [.4, -.4, .12], [-.55, .3, .1]].forEach(([x, y, r]) => { circle(c, mx + x * mr, my + y * mr, r * mr); c.fillStyle = '#D6D0F4'; c.fill(); circle(c, mx + x * mr + mr * .03, my + y * mr + mr * .03, r * mr * .8); c.fillStyle = '#C6BEEC'; c.fill(); });
    circle(c, mx + mr * .6, my - mr * .2, mr * 1.05); c.fillStyle = 'rgba(40,24,120,.5)'; c.fill(); c.restore(); }
  const ss = (t * .13 + seed * .37) % 1; if (ss < .07) { const u = ss / .07, x = W * (.92 - u * .3), y = H * (.06 + u * .16), g = c.createLinearGradient(x, y, x + 180, y - 96); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); cap(x, y, x + 180, y - 96, 5, g); }
  const cl = (y, s, sp, d, cols, n, sd) => { for (let i = 0; i < n; i++) { const x = wrapN(i * (W + 500) / n + sd * 97 + t * sp - dr * d, W + 500) - 250; cumulus(x, y + ((i * 37 + sd * 11) % 50), s, sd * 10 + i, { under: cols[0], col: cols[1], hi: cols[2] }); } };
  cl(H * .86, 1, 3, .3, ['#33248E', '#4C3AB4', '#6E5CD6'], 7, 1 + seed); cl(H * .96, 1.5, 6, .8, ['#231A74', '#34269A', '#4E3CBE'], 5, 2 + seed); cl(H * 1.07, 2, 10, 1.5, ['#120C48', '#1C1466', '#2C2088'], 4, 3 + seed);
}
// inside the brain: a magenta-violet glow with three depths of neurons (pale far ones, mid ones at the sides with twinkling synapses,
// dark out-of-focus dendrites in the corners). The middle stays clear for the subject. o: cols [top, mid, bottom], glow
function neuroW(t, o = {}) {
  fillBg(o.cols || ['#22084E', '#4E1270', '#86287A']); radial(CW, CH2, H * .95, o.glow || 'rgba(255,120,200,.3)'); texFill('#FFB0E0', .08, 1.3); const dr = driftX(t);
  const neuron = (x, y, s, seed, col, a, blur) => { const R = rng(seed); c.save(); c.globalAlpha *= a; if (blur) c.filter = `blur(${blur}px)`; c.translate(x, y); c.rotate(Math.sin(t * .3 + seed) * .03); c.lineCap = 'round';
    const branch = (len, w, ang, depth) => { const ex = Math.cos(ang) * len, ey = Math.sin(ang) * len; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(ex * .5 + (R() - .5) * len * .4, ey * .5 + (R() - .5) * len * .4, ex, ey); c.lineWidth = w; c.strokeStyle = col; c.stroke();
      c.save(); c.translate(ex, ey); if (depth > 0) { for (let i = 0; i < 2; i++) branch(len * (.6 + R() * .2), w * .62, ang + (i ? 1 : -1) * (.3 + R() * .5), depth - 1); } else { circle(c, 0, 0, w * 1.3); c.fillStyle = col; c.fill(); if (!blur && a > .4) { const tw = .5 + .5 * Math.sin(t * 3 + R() * 20); glow(c, 0, 0, w * 5, `rgba(255,240,170,${.5 * tw})`); } } c.restore(); };
    const n = 5 + Math.floor(R() * 3); for (let i = 0; i < n; i++) branch(s * (1.3 + R() * .9), s * .22, i / n * TAU + R() * .5, 2);
    circle(c, 0, 0, s * .55); c.fillStyle = col; c.fill(); if (!blur) { circle(c, -s * .12, -s * .14, s * .22); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); }
    c.restore(); };
  for (let i = 0; i < 9; i++) { const R = rng(9100 + i); neuron(R() * W - dr * .3, R() * H, 26 + R() * 16, 9200 + i, '#B45AC8', .22); }
  [[.07, .3], [.16, .78], [.93, .26], [.85, .8], [.03, .62], [.97, .55]].forEach(([x, y], i) => neuron(W * x - dr * .8, H * y, 50 + (i % 3) * 12, 9300 + i, i % 2 ? '#FF7AC0' : '#E05AB0', .6));
  neuron(-30 - dr * 2, H + 20, 170, 9400, '#16042E', .85, 5); neuron(W + 40 - dr * 2, -30, 170, 9401, '#16042E', .85, 5);
}
// a three-tone cumulus: pale underside, white body, warm sunlit tops
function cumulus(x, y, s, seed = 1, o = {}) {
  const R = rng(900 + seed), n = 6 + Math.floor(R() * 3), P = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1); P.push([(u - .5) * 300, -Math.sin(u * Math.PI) * 46 - R() * 26, 44 + Math.sin(u * Math.PI) * 38 + R() * 16]); }
  c.save(); c.translate(x, y); c.scale(s, s); if (o.a != null) c.globalAlpha *= o.a;
  c.fillStyle = o.under || '#A9DDF8'; P.forEach(([px, py, r]) => { circle(c, px, py + 22, r); c.fill(); }); cap(-150, 34, 150, 34, 56, o.under || '#A9DDF8');
  c.fillStyle = o.col || '#EEF9FF'; P.forEach(([px, py, r]) => { circle(c, px, py, r); c.fill(); }); cap(-150, 14, 150, 14, 56, o.col || '#EEF9FF');
  c.fillStyle = o.hi || '#FFFFFF'; P.forEach(([px, py, r], i) => { if (i % 2 === 0) { circle(c, px - r * .22, py - r * .3, r * .5); c.fill(); } });
  c.restore();
}
// the open-sky world in depth: cirrus, a cloud bank on the horizon, three depths of cumulus, hazy ranges, tree-dotted hills, a textured meadow strip.
// o: gy (top of the ground), scroll (px the camera has flown, layers slide by depth), sunX, sunY, noBlades
function skyW(t, o = {}) {
  const dr = driftX(t), sc = o.scroll || 0, gy = o.gy || H * .885, sx = o.sunX == null ? W * .8 : o.sunX, sy = o.sunY || H * .15;
  fillBg(['#0A86E4', '#25BDF6', '#86E8FF', '#DDFBFF']);
  sunDisc(sx, sy, 58, 0, { t, rays: 1 });
  for (let i = 0; i < 8; i++) { const R = rng(1500 + i), x = wrapN(R() * (W + 700) - sc * .03 + t * 3, W + 700) - 350, y = H * (.04 + R() * .34), len = 220 + R() * 320; cap(x, y, x + len, y - 18 - R() * 22, 7 + R() * 9, 'rgba(255,255,255,.2)'); cap(x + 50, y + 18, x + len * .7, y + 4, 5, 'rgba(255,255,255,.13)'); }
  for (let i = 0; i < 7; i++) { const x = wrapN(i * 230 - sc * .05 + t * 2, W + 500) - 250; cumulus(x, gy - 150 - (i % 3) * 26, .62 + (i % 2) * .2, 40 + i, { a: .75, under: '#BFEAFB', col: '#EAFBFF', hi: '#FFFFFF' }); }
  [[.3, 1, .06, 6, .86], [.44, 2, .12, 9, .95], [.6, 3, .1, 7, .9], [.2, 4, .2, 14, 1], [.52, 5, .26, 18, 1], [.36, 6, .34, 24, 1]].forEach(([yy, sd, d, sp, a], i) => { const R = rng(1600 + sd), x = wrapN(R() * (W + 800) + t * sp - sc * d - dr * d, W + 800) - 400; cumulus(x, H * yy * (i < 3 ? 1 : 1.25) + 40, (.5 + d * 3.2) * (WIDEF ? 1.2 : 1), sd, { a }); });
  const ridge = (y0, amp, d, col, col2, seed) => { const off = sc * d + dr * d * 3 + seed * 517, f = x => y0 - amp * (.55 * Math.sin((x + off) / 310) + .3 * Math.sin((x + off) / 127 + 1) + .15 * Math.sin((x + off) / 53));
    const P = (sh) => { c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, f(x) + sh); c.lineTo(W + 20, H + 20); c.closePath(); };
    P(0); c.fillStyle = col; c.fill(); c.save(); P(0); c.clip(); P(amp * .5); c.fillStyle = col2; c.fill(); texFill('#FFFFFF', .1, 1.4); c.restore(); return [f, off]; };
  ridge(gy - 70, 120, .08, '#9AD8F4', '#86CBEE', 1); ridge(gy - 20, 90, .14, '#6FC0E6', '#5CB2DE', 2);
  const [hf, hoff] = ridge(gy + 10, 46, .3, '#5ED08A', '#45BD76', 3);
  for (let k = Math.floor((hoff - 60) / 120); k <= Math.floor((hoff + W + 60) / 120); k++) { const R = rng(5000 + k), x = k * 120 + R() * 70 - hoff, s2 = .7 + R() * .6, y = hf(x) + 6; cap(x, y, x, y - 40 * s2, 8 * s2, '#2E8A58'); circle(c, x, y - 62 * s2, 32 * s2); c.fillStyle = '#2FA862'; c.fill(); circle(c, x + 10 * s2, y - 50 * s2, 22 * s2); c.fillStyle = '#23905A'; c.fill(); circle(c, x - 9 * s2, y - 72 * s2, 15 * s2); c.fillStyle = '#62D488'; c.fill(); }
  const goff = sc * .55 + dr * 1.2, gf = x => gy + 60 - 26 * Math.sin((x + goff) / 380) - 10 * Math.sin((x + goff) / 97);
  const gp = () => { c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, gf(x)); c.lineTo(W + 20, H + 20); c.closePath(); };
  gp(); const mg = c.createLinearGradient(0, gy, 0, H); mg.addColorStop(0, '#3CCB56'); mg.addColorStop(1, '#0E7A3A'); c.fillStyle = mg; c.fill();
  c.save(); gp(); c.clip(); texFill('#0A5A2A', .22); texFill('#C8FF9A', .16, 1.5);
  for (let k = Math.floor((goff - 200) / 150); k <= Math.floor((goff + W + 200) / 150); k++) { const R = rng(7000 + k), x = k * 150 + R() * 90 - goff, y = gf(x) + 30 + R() * (H - gy - 60); ellipse(c, x, y, 70 + R() * 80, 10 + R() * 10); c.fillStyle = k % 2 ? 'rgba(8,90,40,.22)' : 'rgba(170,245,120,.22)'; c.fill();
    const fx = x + 50, fy = gf(fx) + 18 + R() * 40; cap(fx, fy, fx, fy - 30, 5, '#12803A'); for (let j = 0; j < 5; j++) { const an = j * TAU / 5; cap(fx, fy - 33, fx + Math.cos(an) * 10, fy - 33 + Math.sin(an) * 10, 8, k % 3 ? '#FFFFFF' : '#FF9AD5'); } circle(c, fx, fy - 33, 4.5); c.fillStyle = '#FFD23A'; c.fill(); }
  c.restore();
  if (!o.noBlades) blades(t, { h: o.bladeH || 150, cols: ['#0E5A3E', '#137A4A', '#0B4A38'], hi: 'rgba(90,200,120,.5)' });
  airMotes(t, .6);
}
// the open ocean in depth: a low Sun with a glitter path, a cloud bank, hazy islands, swell rows that grow toward the camera with foam,
// wind streaks, and a dark near swell in front. horizon at o.hy
function seaW(t, o = {}) {
  const hy = o.hy || H * .5, dr = driftX(t), sx = o.sunX == null ? W * .78 : o.sunX;
  fillBg(['#1487E0', '#3CC2F5', '#A6EEFF', '#FFF3D0'], 0, 0, 0, hy);
  sunDisc(sx, hy - 230, 54, .25, { t, rays: 1 });
  for (let i = 0; i < 6; i++) { const R = rng(1700 + i), x = wrapN(R() * (W + 700) + t * 4, W + 700) - 350, y = hy * (.08 + R() * .4); cap(x, y, x + 240 + R() * 300, y - 14, 8 + R() * 8, 'rgba(255,255,255,.2)'); }
  [[.3, 1, 10, .9, .9], [.52, 2, 16, 1.2, 1], [.72, 3, 6, .6, .85]].forEach(([yy, sd, sp, s2, a]) => { const R = rng(1800 + sd), x = wrapN(R() * (W + 800) + t * sp - dr * .3, W + 800) - 400; cumulus(x, hy * yy, s2, 20 + sd, { a }); });
  for (let i = 0; i < 6; i++) cumulus(wrapN(i * 260 + t * 2, W + 500) - 250, hy - 30 - (i % 2) * 18, .5 + (i % 3) * .12, 60 + i, { a: .7, under: '#C6ECFA', col: '#F0FCFF', hi: '#FFFFFF' });
  [[W * .14, 150, 44, '#8FCBEA'], [W * .3, 90, 26, '#A5D8F0']].forEach(([x, w, h, col]) => { c.beginPath(); c.ellipse(x - dr * .1, hy + 2, w, h, 0, Math.PI, TAU); c.fillStyle = col; c.fill(); });
  const sg = c.createLinearGradient(0, hy, 0, H); sg.addColorStop(0, '#6FD0F5'); sg.addColorStop(.12, '#2E9FEA'); sg.addColorStop(.55, '#1560C8'); sg.addColorStop(1, '#0B2F8E'); c.fillStyle = sg; c.fillRect(0, hy, W, H - hy);
  c.save(); c.beginPath(); c.rect(0, hy, W, H - hy); c.clip(); texFill('#0A2A80', .16, 1.3); texFill('#BFEFFF', .1, 2);
  for (let i = 0; i < 26; i++) { const R = rng(1900 + i), v = R(), y = hy + 6 + v * v * (H - hy) * .8, w = (10 + v * 90) * (.5 + .5 * Math.sin(t * (2 + R() * 3) + i)); ellipse(c, sx + (R() - .5) * (60 + v * 320), y, Math.abs(w), 2 + v * 7); c.fillStyle = `rgba(255,246,200,${.5 - v * .25})`; c.fill(); }
  const rows = 11; for (let r = 0; r < rows; r++) { const v = r / (rows - 1), y = hy + 16 + Math.pow(v, 1.7) * (H - hy) * .86, amp = 3 + v * 26, wl = 90 + v * 300, sp = (.25 + v * 1.1), ph = t * sp + r * 1.7, f = x => y + Math.sin((x + dr * v * 2) / wl + ph) * amp + Math.sin(x / (wl * .37) + ph * 1.6 + r) * amp * .3;
    c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, f(x)); c.lineTo(W + 20, H + 20); c.closePath(); c.fillStyle = `rgba(${Math.round(lerp(60, 8, v))},${Math.round(lerp(150, 44, v))},${Math.round(lerp(235, 150, v))},${.5})`; c.fill();
    c.beginPath(); for (let x = -20; x <= W + 20; x += 20) { const yy = f(x); x === -20 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.lineWidth = 3 + v * 12; c.lineCap = 'round'; c.strokeStyle = `rgba(150,225,255,${.75 - v * .2})`; c.stroke();
    for (let k = 0; k < 8; k++) { const R = rng(2100 + r * 9 + k), x = wrapN(R() * (W + 300) + t * 30 * sp, W + 300) - 150, cr = Math.sin(x / wl + ph); if (cr < .1) { const yy = f(x), fw = (26 + v * 150) * (.6 + R() * .5); cap(x - fw / 2, yy - 2, x + fw / 2, yy - 2, 3 + v * 11, 'rgba(255,255,255,.85)'); for (let j = 0; j < 3; j++) { circle(c, x - fw / 2 + R() * fw, yy + 6 + v * 16 + R() * 8, 2 + v * 5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); } } } }
  c.restore();
  for (let i = 0; i < 9; i++) { const R = rng(2300 + i), x = wrapN(R() * (W + 600) + t * (260 + R() * 200), W + 600) - 300, y = hy - 120 + R() * (H - hy) * .9; cap(x, y, x + 110 + R() * 120, y - 4, 3 + R() * 3, 'rgba(255,255,255,.22)'); }
  const fy = H - 130, ff = x => fy + Math.sin((x + dr * 3) / 260 + t * 1.3) * 34 + Math.sin(x / 90 + t * 2.1) * 8;
  c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, ff(x)); c.lineTo(W + 20, H + 20); c.closePath(); c.fillStyle = '#082472'; c.fill();
  c.beginPath(); for (let x = -20; x <= W + 20; x += 20) { const yy = ff(x); x === -20 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.lineWidth = 16; c.lineCap = 'round'; c.strokeStyle = 'rgba(235,250,255,.9)'; c.stroke();
  for (let i = 0; i < 12; i++) { const R = rng(2400 + i), x = R() * W, a = wrapN(t * (.6 + R() * .5) + R(), 1); circle(c, x + a * 40, ff(x) - 10 - Math.sin(a * Math.PI) * (30 + R() * 50), 4 + R() * 6); c.fillStyle = `rgba(255,255,255,${.7 * (1 - a)})`; c.fill(); }
}

function resetCtx() { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; }
window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
