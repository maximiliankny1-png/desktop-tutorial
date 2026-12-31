'use strict';
const INK = '#1a0b2e'; let K2 = 2, PW = 1280, PH = 720;
const mk = () => { const e = document.createElement('canvas'); e.width = PW * K2; e.height = PH * K2; const x = e.getContext('2d'); x.scale(K2, K2); x.lineJoin = x.lineCap = 'round'; return [e, x]; };
// draw fn on its own layer, then stamp its silhouette around it: ink line, halo colour, soft drop shadow
function sticker(c, fn, { ink = 7, halo = 0, col = '#fff', glowc = null, gb = 40 } = {}) {
  const [e, x] = mk(); fn(x); const sil = (color) => { const [q, y] = mk(); y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(e, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, q.width, q.height); return q; };
  const ringOf = (q, r) => { for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; c.drawImage(q, Math.cos(a) * r, Math.sin(a) * r, PW, PH); } };
  if (glowc) { c.save(); c.shadowColor = glowc; c.shadowBlur = gb * K2; const q = sil(glowc); c.drawImage(q, 0, 0, PW, PH); c.drawImage(q, 0, 0, PW, PH); c.restore(); }
  if (halo) ringOf(sil(col), ink + halo); if (ink) ringOf(sil(INK), ink); c.drawImage(e, 0, 0, PW, PH); }
const G = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
const R = (c, x, y, r, st) => { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
const bg = (c, st) => { c.fillStyle = G(c, 0, 0, 0, PH, st); c.fillRect(0, 0, PW, PH); };
const orb = (c, x, y, r, st) => { c.fillStyle = R(c, x, y, r, st); c.fillRect(x - r, y - r, 2 * r, 2 * r); };
function rays(c, x, y, n, col, a = .2, tw = 0) { c.save(); c.globalAlpha = a; c.fillStyle = col; for (let i = 0; i < n; i++) { const b = (i / n) * Math.PI * 2 + tw, w = Math.PI / n * .95; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * 3000, y + Math.sin(b) * 3000); c.lineTo(x + Math.cos(b + w) * 3000, y + Math.sin(b + w) * 3000); c.fill(); } c.restore(); }
function speed(c, x, y, n, col, r0, seed = 1) { const r = rng(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = r0 * (.9 + r() * .5), w = .006 + r() * .012; c.beginPath(); c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); c.lineTo(x + Math.cos(a - w) * 3000, y + Math.sin(a - w) * 3000); c.lineTo(x + Math.cos(a + w) * 3000, y + Math.sin(a + w) * 3000); c.fill(); } }
function flakes(c, n, seed, min, max, a = 1) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * PW, y = r() * PH, s = min + r() * r() * (max - min); c.fillStyle = `rgba(255,255,255,${a * (.5 + r() * .5)})`; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } }
function bokeh(c, n, seed, cols, y0, y1) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * PW, y = y0 + r() * (y1 - y0), s = 14 + r() * 34; c.globalAlpha = .25 + r() * .35; c.fillStyle = cols[Math.floor(r() * cols.length)]; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } c.globalAlpha = 1; }
// ---------------------------------------------------------------- the big faces (unit = head radius)
const SK = { mitts: ['#ffffff', '#e8d8f0'], theo: ['#fff4e2', '#e3c4b8'], okafor: ['#ffffff', '#e2d6ee'], granny: ['#dff3ee', '#86b0b4'], fake: ['#d7ebe6', '#7fa3aa'], pale: ['#cfe3dc', '#7b9c9c'] };
const HO = { mitts: ['#7f9a3c', '#4f6a22'], fake: ['#6f8a4c', '#35523a'], theo: ['#6f7f9c', '#46536e'], okafor: ['#c22a4c', '#821338'], granny: ['#a45cf0', '#6a2ab8'], pale: ['#ff5a5a', '#b02848'] };
// e: {open 0..1 mouth, smile, eye size, pup, look:[x,y], brow (- worried, + angry), raise, sweat, tears, blank}
function bust(c, kind, x, y, r, e = {}) {
  const sk = SK[kind], ho = HO[kind], L = e.look || [0, 0], fx = e.face == null ? .12 : e.face, lw = e.lw || .045;
  c.save(); c.translate(x, y); c.scale(r, r); c.rotate(e.rot || 0); if (e.flip) c.scale(-1, 1); c.lineJoin = c.lineCap = 'round';
  const line = (w = lw) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
  // shoulders and hood
  if (!e.noBody) { c.save(); c.rotate(-(e.rot || 0)); const bw = e.bw || 1.05;
    c.beginPath(); c.moveTo(-bw, 3.2); c.bezierCurveTo(-bw - .08, 1.7, -bw * .75, 1.02, -.42, .92); c.lineTo(.42, .92); c.bezierCurveTo(bw * .75, 1.02, bw + .08, 1.7, bw, 3.2); c.closePath(); c.fillStyle = G(c, -bw, 1, bw, 2.4, [ho[1], ho[0], ho[0], ho[1]]); c.fill(); line();
    if (kind === 'mitts' || kind === 'fake' || kind === 'theo') { c.beginPath(); c.moveTo(-.78, 1.02); c.bezierCurveTo(-.5, .62, .5, .62, .78, 1.02); c.bezierCurveTo(.5, 1.42, -.5, 1.42, -.78, 1.02); c.fillStyle = ho[1]; c.fill(); line(lw * .8);
      c.strokeStyle = '#fff6dc'; c.lineWidth = .05; for (const q of [-.24, .3]) { c.beginPath(); c.moveTo(q, 1.3); c.quadraticCurveTo(q - .03, 1.6, q + .02, 1.85); c.stroke(); } }
    if (kind === 'okafor') { c.fillStyle = '#ffe9b0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(.05, 1.35 + i * .34, .06, 0, 7); c.fill(); } }
    if (kind === 'granny') { c.beginPath(); c.moveTo(-.95, 1.3); c.bezierCurveTo(-.5, .8, .5, .8, .95, 1.3); c.lineTo(.62, 1.9); c.quadraticCurveTo(0, 2.3, -.62, 1.9); c.closePath(); c.fillStyle = '#ff7fc0'; c.fill(); line(lw * .8); }
    c.restore(); }
  // headband tails and hair behind the head
  if (kind === 'mitts' || kind === 'fake') { for (const [a, b] of [[-.52, -.12], [-.36, .2]]) { c.beginPath(); c.moveTo(-.86, -.4); c.bezierCurveTo(-1.25, a - .3, -1.45, a + .25, -1.95, b - .45); c.lineTo(-1.86, b - .1); c.bezierCurveTo(-1.45, a + .5, -1.2, a + .05, -.84, -.2); c.closePath(); c.fillStyle = '#e0123a'; c.fill(); line(); } }
  if (kind === 'okafor') { c.beginPath(); c.arc(-.45, -1.0, .42, 0, 7); c.fillStyle = '#c3bfd2'; c.fill(); line(); }
  if (kind === 'theo') { for (const [a, b] of [[-1.35, -.9], [-1.5, -.45], [-1.28, -.05]]) { c.beginPath(); c.moveTo(-.55, -.9); c.quadraticCurveTo(a * .9, b - .35, a, b); c.quadraticCurveTo(-1.0, b - .02, -.8, b + .35); c.closePath(); c.fillStyle = '#4a2c2a'; c.fill(); line(); } }
  // head
  c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fillStyle = R(c, -.25, -.35, 1.55, [sk[0], sk[0], sk[1]]); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.clip();
  c.beginPath(); c.arc(.28, -.22, 1.12, 0, 7); c.rect(-3, -3, 6, 6); c.fillStyle = e.shade || 'rgba(120,60,200,.2)'; c.fill('evenodd');
  if (e.rim) { c.beginPath(); c.arc(-.1, .02, 1.0, 0, 7); c.rect(3, -3, -6, 6); c.fillStyle = e.rim; c.fill('evenodd'); }
  if (kind === 'mitts' || kind === 'fake') { c.beginPath(); c.moveTo(-1.2, -.62); c.quadraticCurveTo(.1, -.36, 1.2, -.68); c.lineTo(1.2, -.96); c.quadraticCurveTo(.1, -.7, -1.2, -.98); c.closePath(); c.fillStyle = G(c, -1, 0, 1, 0, ['#c40f38', '#ff3b4e', '#ff5a5a', '#d6143c']); c.fill(); line(); }
  if (kind === 'theo') { c.beginPath(); c.moveTo(-1.2, .25); c.quadraticCurveTo(-.86, -.2, -.72, -.32); c.quadraticCurveTo(-.3, -.35, .0, -.62); c.quadraticCurveTo(.3, -.36, .78, -.42); c.quadraticCurveTo(.95, -.3, 1.3, -.1); c.lineTo(1.3, -1.4); c.lineTo(-1.3, -1.4); c.closePath(); c.fillStyle = G(c, 0, -1, 0, 0, ['#6a4038', '#43282a']); c.fill(); line(); c.strokeStyle = 'rgba(255,200,150,.35)'; c.lineWidth = .06; c.beginPath(); c.arc(.05, .1, .92, -2.0, -1.2); c.stroke(); }
  if (kind === 'okafor') { c.beginPath(); c.moveTo(-1.3, -.2); c.quadraticCurveTo(-.5, -.75, .2, -.72); c.quadraticCurveTo(.9, -.7, 1.3, -.3); c.lineTo(1.3, -1.4); c.lineTo(-1.3, -1.4); c.closePath(); c.fillStyle = '#d3cfe2'; c.fill(); line(); }
  c.restore(); c.beginPath(); c.arc(0, 0, 1, 0, 7); line();
  if (kind === 'mitts' || kind === 'fake') { c.beginPath(); c.ellipse(-.9, -.46, .15, .2, .3, 0, 7); c.fillStyle = '#ff3b4e'; c.fill(); line(); }
  if (kind === 'theo') { c.beginPath(); c.moveTo(-.2, -.98); c.quadraticCurveTo(-.1, -1.35, .25, -1.4); c.quadraticCurveTo(.12, -1.15, .3, -.95); c.closePath(); c.fillStyle = '#6a4038'; c.fill(); line(); }
  if (kind === 'granny') { const cur = [[-.98, .1, .28], [-1.05, -.35, .33], [-.8, -.78, .36], [-.32, -1.02, .38], [.22, -1.06, .36], [.68, -.84, .32], [.96, -.45, .26], [-.35, -1.4, .3]]; for (const [a, b, q] of cur) { c.beginPath(); c.arc(a, b, q, 0, 7); c.fillStyle = '#fff'; c.fill(); line(); } for (const [a, b, q] of cur) { c.beginPath(); c.arc(a, b, q - .02, 0, 7); c.fillStyle = '#fff'; c.fill(); } c.strokeStyle = 'rgba(130,110,220,.45)'; c.lineWidth = .035; for (const [a, b, q] of cur) { c.beginPath(); c.arc(a, b, q * .5, 2.4, 5.4); c.stroke(); } }
  // face
  const es = e.eye || .3, eyes = [[-.36 + fx, .02, .94], [.4 + fx, .02, 1]];
  if (kind === 'pale' || e.blank) { for (const [a, b, k] of eyes) { c.beginPath(); c.ellipse(a, b, es * .8 * k, es * 1.05, 0, 0, 7); c.fillStyle = e.blank ? '#0c0620' : '#1a1326'; c.fill(); if (e.blank) { c.save(); c.shadowColor = '#5ffff0'; c.shadowBlur = 40; c.beginPath(); c.arc(a + L[0] * .1, b + L[1] * .1, es * .3, 0, 7); c.fillStyle = '#8ffff4'; c.fill(); c.fill(); c.restore(); } } }
  else for (const [a, b, k] of eyes) { c.beginPath(); c.ellipse(a, b, es * .86 * k, es * 1.12, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); line(lw * .8); const pr = es * (e.pup || .5), px = a + L[0] * es * .42, py = b + L[1] * es * .5; c.beginPath(); c.ellipse(px, py, pr * .92, pr * 1.1, 0, 0, 7); c.fillStyle = '#1c1028'; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + pr * .32, py - pr * .4, pr * .36, 0, 7); c.fill(); c.beginPath(); c.arc(px - pr * .35, py + pr * .42, pr * .16, 0, 7); c.fill(); }
  if (kind === 'okafor' || kind === 'granny') { c.strokeStyle = kind === 'granny' ? '#ffb020' : '#2b1a3e'; c.lineWidth = .075; for (const [a, b] of eyes) { c.beginPath(); c.arc(a, b, es * 1.3, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(eyes[0][0] + es * 1.3, 0); c.lineTo(eyes[1][0] - es * 1.3, 0); c.stroke(); }
  if (kind !== 'pale') { const br = e.brow || 0, ra = e.raise || 0; c.strokeStyle = kind === 'theo' ? '#43282a' : INK; c.lineWidth = .11; for (const [i, [a, b]] of eyes.entries()) { const s = i ? 1 : -1, y0 = b - es * 1.12 - .13 - ra * .14; c.beginPath(); c.moveTo(a - s * .2, y0 + br * .13); c.quadraticCurveTo(a, y0 - .07, a + s * .23, y0 - br * .13); c.stroke(); } }
  c.fillStyle = kind === 'granny' || kind === 'fake' ? 'rgba(120,150,230,.35)' : 'rgba(255,70,110,.35)'; if (kind !== 'pale') { c.save(); c.beginPath(); c.arc(0, 0, .97, 0, 7); c.clip(); for (const a of [-.62, .7]) { c.beginPath(); c.ellipse(a + fx * .6, .42, .15, .1, 0, 0, 7); c.fill(); } c.restore(); }
  const mx_ = .05 + fx, my = e.my || .55, o = e.open || 0;
  if (e.creep) { c.beginPath(); c.moveTo(mx_ - .56, .36); c.quadraticCurveTo(mx_, .62, mx_ + .52, .34); c.quadraticCurveTo(mx_ + .3, .92, mx_, .9); c.quadraticCurveTo(mx_ - .35, .92, mx_ - .56, .36); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.strokeStyle = INK; c.lineWidth = .025; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(mx_ + i * .11, .3); c.lineTo(mx_ + i * .1, 1); c.stroke(); } c.beginPath(); c.moveTo(mx_ - .5, .56); c.quadraticCurveTo(mx_, .8, mx_ + .5, .54); c.stroke(); c.restore(); c.beginPath(); c.moveTo(mx_ - .56, .36); c.quadraticCurveTo(mx_, .62, mx_ + .52, .34); c.quadraticCurveTo(mx_ + .3, .92, mx_, .9); c.quadraticCurveTo(mx_ - .35, .92, mx_ - .56, .36); c.closePath(); line(); }
  else if (o > 0) { c.beginPath(); c.ellipse(mx_, my, .2 + o * .1, .09 + o * .25, 0, 0, 7); c.fillStyle = '#4a0a2a'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff5a7a'; c.beginPath(); c.ellipse(mx_, my + .1 + o * .22, .22, .15, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(mx_ - .3, my - .13 - o * .25, .6, .13); c.restore(); c.beginPath(); c.ellipse(mx_, my, .2 + o * .1, .09 + o * .25, 0, 0, 7); line(); }
  else if (kind === 'pale') { c.beginPath(); c.ellipse(mx_, my, .12, .07, 0, 0, 7); c.fillStyle = '#1a1326'; c.fill(); }
  else { c.beginPath(); c.moveTo(mx_ - .24, my + (e.smile > 0 ? -.03 : .05)); c.quadraticCurveTo(mx_, my + .22 * (e.smile || 0), mx_ + .24, my + (e.smile > 0 ? -.05 : .05)); line(.065); }
  if (e.teeth) { c.beginPath(); c.roundRect(mx_ - .3, my - .13, .6, .26, .1); c.fillStyle = '#fff'; c.fill(); line(); c.lineWidth = .025; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(mx_ + i * .1, my - .12); c.lineTo(mx_ + i * .1, my + .12); c.stroke(); } c.beginPath(); c.moveTo(mx_ - .3, my); c.lineTo(mx_ + .3, my); c.stroke(); }
  if (e.sweat) for (const [a, b, q] of [[.86, -.2, .13], [-.72, .2, .1]].slice(0, e.sweat)) { c.beginPath(); c.moveTo(a, b - q * 1.7); c.quadraticCurveTo(a + q * 1.3, b, a, b + q); c.quadraticCurveTo(a - q * 1.3, b, a, b - q * 1.7); c.fillStyle = '#6fe0ff'; c.fill(); line(lw * .7); }
  c.restore(); }
function mitten(c, x, y, r, rot, flip = 1, col = '#ffc81e') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r * flip, r); c.lineJoin = 'round'; const L = () => { c.lineWidth = .08; c.strokeStyle = INK; c.stroke(); };
  c.beginPath(); c.moveTo(.5, .2); c.quadraticCurveTo(.95, -.25, 1.18, -.12); c.quadraticCurveTo(1.38, .12, .62, .78); c.closePath(); c.fillStyle = G(c, .5, 0, 1.2, .6, [col, '#ff9a1a']); c.fill(); L();
  c.beginPath(); c.moveTo(-.62, .85); c.lineTo(-.66, -.35); c.bezierCurveTo(-.66, -1.35, .66, -1.35, .66, -.35); c.lineTo(.62, .85); c.closePath(); c.fillStyle = G(c, -.6, -1, .6, .8, ['#fff07a', col, '#ff9a1a']); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(190,80,0,.35)'; c.lineWidth = .05; for (let i = -4; i < 5; i++) for (let j = -8; j < 8; j++) { c.beginPath(); c.moveTo(i * .17 - .06, j * .16); c.lineTo(i * .17, j * .16 + .09); c.lineTo(i * .17 + .06, j * .16); c.stroke(); } c.restore(); L();
  c.beginPath(); c.roundRect(-.74, .78, 1.48, .46, .14); c.fillStyle = G(c, 0, .8, 0, 1.2, ['#ffe45a', '#ffb01a']); c.fill(); L(); c.strokeStyle = 'rgba(190,80,0,.45)'; c.lineWidth = .05; for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * .15, .86); c.lineTo(i * .15, 1.16); c.stroke(); } c.restore(); }
function sleeve(c, x0, y0, x1, y1, w, ho = HO.mitts) { for (const [ww, col] of [[w + 14, INK], [w, G(c, x0, y0, x1, y1, [ho[1], ho[0]])]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 10, x1, y1); c.lineWidth = ww; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); } }
function yarn(c, pts, w, col = '#ffd21e') { const p = () => { c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 4) c.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); else for (const q of pts.slice(1)) c.lineTo(...q); }; c.lineCap = 'round'; p(); c.lineWidth = w + 9; c.strokeStyle = INK; c.stroke(); p(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); p(); c.setLineDash([w * .7, w * .9]); c.lineWidth = w * .45; c.strokeStyle = '#ff9a1a'; c.stroke(); c.setLineDash([]); }
// headline: Anton, slanted, thick ink, extruded; the last line can be a colour block
function head(c, lines, x, y, size, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.transform(1, 0, o.skew ?? -.09, 1, 0, 0); c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; let yy = 0;
  lines.forEach((ln, i) => { const [t, col = ['#ffffff', '#ffe95a'], k = 1] = Array.isArray(ln) ? ln : [ln]; let sz = size * k; c.font = `${sz}px Anton`; const mw = c.measureText(t).width; if (o.max && mw > o.max) { sz *= o.max / mw; c.font = `${sz}px Anton`; } yy += sz * (i ? 1.06 : 0);
    for (let q = Math.round(sz * .1); q >= 0; q -= 1) { c.lineWidth = sz * .2; c.strokeStyle = INK; c.strokeText(t, q * .5, yy + q); } c.fillStyle = G(c, 0, yy - sz * .85, 0, yy, col); c.fillText(t, 0, yy); }); c.restore(); }
function alarm(c, x, y, s, t = 0, o = {}) { alarmClock(c, x, y, s, t, o); }
// =============================================================== pictures
const PIC = {};
// the YouTube thumbnail: Mitts, a mitten he never owned, and who is holding the other end
PIC.yt = { w: 1280, h: 720, draw(c) {
  bg(c, ['#2a0a8a', '#7a12c8', '#ff2f8e', '#ff9a3a']); rays(c, 1010, 330, 22, '#ffd84a', .22, .05);
  orb(c, 1010, 340, 520, ['rgba(255,250,190,1)', 'rgba(255,190,60,.75)', 'rgba(255,60,140,0)']);
  // the drain: a round black hole in a snowy wall with Grandma in it
  sticker(c, x => { x.beginPath(); x.arc(1010, 360, 262, 0, 7); x.fillStyle = '#5a3ae0'; x.fill(); x.beginPath(); x.arc(1010, 360, 226, 0, 7); x.fillStyle = R(x, 1010, 330, 240, ['#2a0a5a', '#0c0322']); x.fill(); x.strokeStyle = '#8f7aff'; x.lineWidth = 8; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; x.beginPath(); x.moveTo(1010 + Math.cos(a) * 228, 360 + Math.sin(a) * 228); x.lineTo(1010 + Math.cos(a) * 260, 360 + Math.sin(a) * 260); x.stroke(); } }, { ink: 8, halo: 6, col: '#ffe86a' });
  c.save(); c.beginPath(); c.arc(1010, 360, 224, 0, 7); c.clip(); sticker(c, x => bust(x, 'granny', 1018, 392, 136, { flip: 1, blank: 1, eye: .3, creep: 1, brow: -.6, raise: .4, look: [.4, 0], bw: 1.2, shade: 'rgba(40,20,140,.45)', rim: 'rgba(90,255,240,.6)' }), { ink: 4, glowc: 'rgba(80,255,240,.55)', gb: 26 }); c.restore();
  c.beginPath(); c.moveTo(-20, 640); c.quadraticCurveTo(500, 590, 800, 640); c.quadraticCurveTo(1100, 690, 1300, 640); c.lineTo(1300, 740); c.lineTo(-20, 740); c.closePath(); c.fillStyle = G(c, 0, 600, 0, 720, ['#ffffff', '#b8c8ff']); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  yarn(c, [[640, 590], [760, 690], [800, 500], [905, 560]], 17); sticker(c, x => { x.beginPath(); x.arc(915, 556, 27, 0, 7); x.fillStyle = '#bfe0da'; x.fill(); }, { ink: 6 });
  sticker(c, x => { bust(x, 'mitts', 320, 356, 205, { eye: .37, pup: .3, look: [.75, .35], brow: -1.1, raise: .7, open: 1, my: .62, sweat: 2, rot: -.05, rim: 'rgba(255,80,170,.55)' }); sleeve(x, 420, 740, 590, 600, 96); }, { ink: 6, halo: 9, col: '#fff', glowc: 'rgba(255,240,140,.9)', gb: 46 });
  sticker(c, x => mitten(x, 616, 520, 92, .32), { ink: 5, halo: 8, col: '#fff' });
  flakes(c, 40, 5, 2, 9); head(c, [["DON'T PULL IT!", ['#ffffff', '#ffe11a']]], 850, 156, 150, { rot: -.035, max: 800 }); } };
const V = { w: 1080, h: 1920 };
// 1 who is pulling: the mitten runs away, Mitts grabs for it
PIC.p1 = { ...V, draw(c) { bg(c, ['#00b4ff', '#2ae0ff', '#c8fbff', '#ffffff']); rays(c, 540, 1100, 26, '#ffffff', .35); speed(c, 540, 1150, 70, 'rgba(0,90,255,.35)', 760, 3);
  c.beginPath(); c.moveTo(-20, 1560); c.quadraticCurveTo(540, 1470, 1100, 1580); c.lineTo(1100, 1940); c.lineTo(-20, 1940); c.closePath(); c.fillStyle = G(c, 0, 1500, 0, 1920, ['#ffffff', '#9ecbff']); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  yarn(c, [[840, 1720], [950, 1800], [1010, 1640], [1120, 1760]], 24);
  sticker(c, x => { bust(x, 'mitts', 440, 1010, 330, { eye: .37, pup: .3, look: [.6, .9], brow: -1, raise: .8, open: 1, my: .62, sweat: 2, rot: .06 }); sleeve(x, 640, 2000, 830, 1330, 120); x.beginPath(); x.arc(842, 1290, 74, 0, 7); x.fillStyle = '#fff4e2'; x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke(); for (const [a, b] of [[800, 1215], [850, 1200], [900, 1225]]) { cap(x, a + 8, b + 50, a, b, 44, INK); cap(x, a + 8, b + 50, a, b, 25, '#fff4e2'); } }, { ink: 9, halo: 14 });
  sticker(c, x => mitten(x, 860, 1640, 160, 1.2), { ink: 8, halo: 13, glowc: 'rgba(255,210,30,.9)' }); flakes(c, 60, 7, 4, 16); head(c, [["WHO'S"], ['PULLING IT?', ['#ffe11a', '#ff8a00']]], 540, 330, 250, { rot: -.04, max: 960 }); } };
// 2 it's ticking
PIC.p2 = { ...V, draw(c) { bg(c, ['#ff0f5a', '#ff3a3a', '#ff9a1a', '#ffd83a']); rays(c, 540, 1330, 24, '#fff27a', .35); orb(c, 540, 1330, 700, ['rgba(255,255,220,1)', 'rgba(255,220,80,.6)', 'rgba(255,120,0,0)']);
  sticker(c, x => bust(x, 'theo', 285, 880, 225, { eye: .36, pup: .32, look: [.6, .9], brow: -1, raise: .8, open: .9, my: .6, sweat: 1, rot: -.08 }), { ink: 8, halo: 12 });
  sticker(c, x => bust(x, 'mitts', 800, 870, 225, { flip: 1, eye: .36, pup: .3, look: [.6, .9], brow: -1, raise: .7, teeth: 1, my: .55, sweat: 2, rot: .06 }), { ink: 8, halo: 12 });
  sticker(c, x => { x.save(); x.translate(540, 1890); x.scale(3.1, 3.1); poly(x, [[-150, 0], [150, 0], [140, -84], [-140, -84]], '#e8d9a8'); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); for (const [a, b] of [[-150, -190], [150, 190]]) { poly(x, [[a, -84], [b, -128], [b * 1.05, -98], [a * .95, -62]], '#fff0c4'); x.stroke(); } x.restore(); alarm(x, 540, 1600, 560, .2, { ring: 1 }); }, { ink: 9, halo: 14, glowc: 'rgba(255,255,160,1)' });
  for (let i = 0; i < 0; i++) { c.save(); c.translate(540, 1420); c.rotate(-1.15 + i * .46); c.beginPath(); c.roundRect(-13, -470, 26, 110, 13); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.restore(); }
  flakes(c, 40, 4, 3, 12); head(c, [["IT'S"], ['TICKING!', ['#ffffff', '#fff04a']]], 540, 320, 270, { rot: .035, max: 960 }); } };
// 3 the pipe
PIC.p3 = { ...V, draw(c) { bg(c, ['#14044a', '#2a0a9a', '#0a2ac8', '#00c8e8']); orb(c, 540, 1000, 900, ['rgba(0,255,230,.55)', 'rgba(60,40,255,.25)', 'rgba(0,0,0,0)']);
  for (let i = 5; i >= 0; i--) { c.beginPath(); c.arc(540, 1040, 330 + i * 170, 0, 7); c.lineWidth = 22; c.strokeStyle = `rgba(120,110,255,${.1 + i * .09})`; c.stroke(); }
  const heads = [[130, 880, 125, 3], [950, 860, 130, 1], [330, 760, 100, 2], [745, 750, 105, 4], [540, 720, 88, 0], [70, 1190, 150, 5], [1015, 1180, 155, 2]]; const cols = [['#ff4a6a', '#a01848'], ['#ffb01a', '#c06a00'], ['#3ae07a', '#0a8a4a'], ['#ff6ad8', '#a01a8a'], ['#3ab0ff', '#0a5ac0'], ['#b07aff', '#6a2ad0']];
  for (const [a, b, q, k] of heads.sort((u, v) => u[2] - v[2])) { HO.pale = cols[k]; sticker(c, x => bust(x, 'pale', a, b, q, { blank: 1, eye: .3, look: [(540 - a) / 700, .6], flip: a > 540 ? 1 : 0, shade: 'rgba(20,0,120,.5)', rim: 'rgba(90,255,240,.5)' }), { ink: 6, glowc: 'rgba(60,255,240,.5)', gb: 24 }); }
  sticker(c, x => { bust(x, 'mitts', 440, 1340, 275, { eye: .36, pup: .3, look: [-.8, -.3], brow: -1.1, raise: .7, teeth: 1, my: .55, sweat: 2, rim: 'rgba(60,255,240,.55)' }); }, { ink: 9, halo: 14 });
  sticker(c, x => { x.save(); biscuit(x, { x: 860, y: 1905, s: 390, t: 1, pose: 'sit', flip: -1, eye: 'wide' }); x.restore(); }, { ink: 9, halo: 12 });
  head(c, [["DON'T"], ['WAKE THEM', ['#8ffff4', '#00e0ff']]], 540, 320, 260, { rot: -.035, max: 960 }); } };
// 4 the stop sign sled
PIC.p4 = { ...V, draw(c) { bg(c, ['#ff5ab0', '#ff9a4a', '#ffe06a', '#ffffff']); rays(c, 200, 700, 26, '#ffffff', .28); c.save(); c.rotate(.0); for (const [x, h] of [[60, 760], [980, 860], [840, 620], [220, 560]]) snowPine(c, x, 1420, h, '#0a8a7a'); c.restore();
  c.beginPath(); c.moveTo(-20, 1290); c.lineTo(1100, 1690); c.lineTo(1100, 1940); c.lineTo(-20, 1940); c.closePath(); c.fillStyle = G(c, 0, 1300, 0, 1920, ['#ffffff', '#a8d4ff']); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  speed(c, 1500, 1900, 46, 'rgba(255,255,255,.75)', 900, 9);
  sticker(c, x => { bust(x, 'theo', 790, 930, 205, { eye: .36, pup: .32, look: [.7, .5], brow: -1, raise: .8, open: 1, my: .6, rot: -.12 }); bust(x, 'mitts', 350, 1000, 250, { eye: .37, pup: .3, look: [.8, .5], brow: -1.1, raise: .8, open: 1, my: .62, sweat: 2, rot: -.06 });
    x.save(); x.translate(540, 1580); x.rotate(.24); x.scale(1.06, 1.45); x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 520, Math.sin(a) * 190); } x.closePath(); x.fillStyle = G(x, -500, -150, 500, 150, ['#ff4a5a', '#e0103a']); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.save(); x.scale(.93, .9); x.lineWidth = 12; x.strokeStyle = '#fff'; x.stroke(); x.restore(); x.scale(1.5, .8); x.font = '230px Anton'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('STOP', 0, 88); x.restore(); }, { ink: 9, halo: 14 });
  const r = rng(4); for (let i = 0; i < 150; i++) { const a = r() * 1140 - 30; circ(c, a, 1800 + a * .06 - Math.max(0, 260 - a) * r() * 1.1 + r() * 150, 20 + r() * 46); c.fillStyle = r() < .3 ? '#dcecff' : '#fff'; c.fill(); }
  flakes(c, 60, 12, 4, 18); head(c, [["WE CAN'T"], ['STOP!', ['#ffffff', '#ffe11a'], 1.25]], 540, 320, 250, { rot: -.05, max: 960 }); } };
// 5 Juniper Lane: the snowman
PIC.p5 = { ...V, draw(c) { bg(c, ['#3a0a9a', '#a01ad8', '#ff4ab0', '#ffb06a']); orb(c, 540, 900, 900, ['rgba(255,220,140,.8)', 'rgba(255,80,180,.3)', 'rgba(0,0,0,0)']); c.save(); c.translate(0, 0); for (const [x, n] of [[40, 0], [1040, 3]]) { c.save(); c.translate(x, 1560); c.scale(1.35, 1.35); cottage(c, 0, 0, n, 1, {}); c.restore(); } c.restore();
  c.fillStyle = G(c, 0, 1540, 0, 1920, ['#fff', '#c8b0ff']); c.fillRect(0, 1550, 1080, 400); c.fillStyle = INK; c.fillRect(0, 1546, 1080, 9);
  sticker(c, x => { for (const [y, q] of [[1560, 250], [1130, 235]]) { x.beginPath(); x.arc(690, y, q, 0, 7); x.fillStyle = R(x, 620, y - 90, q * 1.6, ['#ffffff', '#f4eaff', '#a890f0']); x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); }
    for (const a of [600, 760]) { x.beginPath(); x.ellipse(a, 1085, 50, 62, 0, 0, 7); x.fillStyle = '#0c0620'; x.fill(); x.save(); x.shadowColor = '#5ffff0'; x.shadowBlur = 50; x.beginPath(); x.arc(a - 12, 1095, 19, 0, 7); x.fillStyle = '#8ffff4'; x.fill(); x.fill(); x.restore(); }
    poly(x, [[655, 1140], [700, 1175], [430, 1225]], '#ff8a1a'); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); for (let i = 0; i < 7; i++) { circ(x, 560 + i * 42, 1255 + Math.sin(i / 6 * Math.PI) * 42, 13); x.fillStyle = INK; x.fill(); }
    x.beginPath(); x.moveTo(480, 1340); x.quadraticCurveTo(690, 1440, 900, 1340); x.lineTo(910, 1410); x.quadraticCurveTo(690, 1510, 480, 1410); x.closePath(); x.fillStyle = '#ff2a4a'; x.fill(); x.stroke();
    rr(x, 490, 890, 400, 46, 20); x.fillStyle = '#2a1a5a'; x.fill(); x.stroke(); rr(x, 555, 640, 270, 260, 16); x.fill(); x.stroke(); x.fillStyle = '#ff2a4a'; x.fillRect(560, 830, 260, 52); }, { ink: 9, halo: 0, glowc: 'rgba(120,255,240,.6)' });
  sticker(c, x => bust(x, 'mitts', 245, 1480, 225, { eye: .37, pup: .28, look: [.9, -.6], brow: -1.1, raise: .8, teeth: 1, my: .55, sweat: 2, rot: -.05 }), { ink: 9, halo: 14 });
  flakes(c, 70, 21, 4, 16); head(c, [["DON'T LOOK"], ['AT HIM', ['#ffffff', '#8ffff4'], 1.15]], 540, 300, 230, { rot: -.035, max: 960 }); } };
// 6 the call: two of him, split picture
PIC.p6 = { ...V, draw(c) { bg(c, ['#ffb000', '#ff7a00', '#ff3a3a', '#c8105a']); rays(c, 300, 1500, 22, '#ffe95a', .3);
  c.save(); c.beginPath(); c.moveTo(1100, -20); c.lineTo(1100, 1500); c.lineTo(-20, 1130); c.lineTo(-20, -20); c.closePath(); c.save(); c.clip(); bg(c, ['#0a0a6a', '#1a2ae0', '#00b8ff', '#5affea']); rays(c, 700, 860, 22, '#8ffff4', .22); sticker(c, x => bust(x, 'fake', 640, 850, 265, { blank: 1, eye: .33, creep: 1, brow: .3, look: [-.4, .5], flip: 1, rot: .05, shade: 'rgba(10,10,120,.5)', rim: 'rgba(90,255,240,.7)' }), { ink: 9, halo: 0, glowc: 'rgba(90,255,240,.9)' }); c.restore(); c.restore();
  c.beginPath(); c.moveTo(-20, 1130); c.lineTo(1100, 1500); c.lineWidth = 34; c.strokeStyle = INK; c.stroke(); c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke();
  sticker(c, x => { bust(x, 'mitts', 370, 1500, 260, { eye: .37, pup: .28, look: [.6, -.9], brow: -1.1, raise: .8, open: 1, my: .62, sweat: 2, rot: -.06 }); }, { ink: 9, halo: 14 });
  sticker(c, x => { x.save(); x.translate(850, 1690); x.rotate(.16); rr(x, -95, -170, 190, 360, 34); x.fillStyle = '#ffd21e'; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); rr(x, 40, -330, 34, 175, 17); x.fillStyle = '#2a1a5a'; x.fill(); x.stroke(); for (let i = 0; i < 5; i++) { rr(x, -58, -120 + i * 34, 116, 16, 8); x.fillStyle = '#7a3a00'; x.fill(); } circ(x, -35, 100, 24); x.fillStyle = '#ff2a4a'; x.fill(); x.stroke(); x.restore(); }, { ink: 8, halo: 12 });
  head(c, [['THAT\u2019S'], ['MY VOICE', ['#ffffff', '#8ffff4']]], 540, 320, 260, { rot: -.035, max: 960 }); } };
// 7 the trailer: the snowmobile team against the clock, Okafor first
PIC.p7 = { ...V, draw(c) { bg(c, ['#12045a', '#4a0ac8', '#c81ae0', '#ff5a9a']); aurora(c, 3, 1); rays(c, 540, 1250, 26, '#ffd84a', .2); orb(c, 540, 1250, 760, ['rgba(255,240,150,.9)', 'rgba(255,90,180,.35)', 'rgba(0,0,0,0)']);
  sticker(c, x => bust(x, 'granny', 860, 930, 165, { flip: 1, eye: .27, pup: .55, look: [.3, .2], brow: .5, smile: .9 }), { ink: 8, halo: 10 });
  sticker(c, x => bust(x, 'theo', 225, 930, 170, { eye: .33, pup: .4, look: [.5, .2], brow: -.9, raise: .5, open: .7, my: .58, sweat: 1 }), { ink: 8, halo: 10 });
  sticker(c, x => bust(x, 'okafor', 815, 1400, 225, { flip: 1, eye: .29, pup: .55, look: [.3, .2], brow: 1.1, smile: -.6, my: .52 }), { ink: 9, halo: 12 });
  sticker(c, x => bust(x, 'mitts', 320, 1360, 250, { eye: .35, pup: .42, look: [.4, .2], brow: 1, raise: .1, teeth: 1, my: .55, sweat: 1, rot: -.04 }), { ink: 9, halo: 14 });
  sticker(c, x => { biscuit(x, { x: 590, y: 1908, s: 330, t: 1, pose: 'sit', flip: 1, eye: 'wide' }); }, { ink: 9, halo: 12 });
  flakes(c, 70, 31, 4, 16); head(c, [["NINE O'CLOCK"], ['THEY COME', ['#ffffff', '#ffe11a']]], 540, 330, 230, { rot: -.03, max: 970 }); } };
// ---- promos v2 (one familiar thing + one strange thing; simple titles)
PIC.p3 = { ...V, draw(c) { bg(c, ['#14044a', '#2a0a9a', '#0a2ac8', '#00c8e8']); orb(c, 540, 1150, 950, ['rgba(0,255,230,.6)', 'rgba(60,40,255,.25)', 'rgba(0,0,0,0)']); rays(c, 540, 1300, 24, '#8ffff4', .14);
  for (let i = 4; i >= 0; i--) { c.beginPath(); c.arc(540, 1200, 480 + i * 170, 0, 7); c.lineWidth = 22; c.strokeStyle = `rgba(120,110,255,${.12 + i * .08})`; c.stroke(); }
  sticker(c, x => bust(x, 'mitts', 255, 1190, 232, { eye: .37, pup: .28, look: [.8, .7], brow: -1.1, raise: .8, teeth: 1, my: .55, sweat: 2, rim: 'rgba(60,255,240,.55)' }), { ink: 8, halo: 12 });
  sticker(c, x => bust(x, 'theo', 840, 1130, 250, { eye: .36, pup: .28, look: [-.8, .7], brow: -1.1, raise: .8, open: .8, my: .58, sweat: 1, rim: 'rgba(60,255,240,.55)' }), { ink: 8, halo: 12 });
  sticker(c, x => biscuit(x, { x: 590, y: 1908, s: 560, t: 1, pose: 'sit', flip: 1, eye: 'wide' }), { ink: 11, halo: 16 });
  head(c, [["DON'T"], ['SNEEZE', ['#8ffff4', '#00e0ff']]], 540, 320, 280, { rot: -.035, max: 960 }); } };
PIC.p4 = { ...V, draw(c) { bg(c, ['#ff2f8e', '#ff6a5a', '#ffb03a', '#ffe06a']); rays(c, 540, 1050, 26, '#fff27a', .3); orb(c, 540, 1050, 800, ['rgba(255,255,255,.85)', 'rgba(255,230,120,.3)', 'rgba(0,0,0,0)']);
  sticker(c, x => { rr(x, 120, 690, 840, 980, 40); x.fillStyle = '#ff2a5a'; x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke(); rr(x, 190, 780, 700, 660, 26); x.fillStyle = G(x, 0, 780, 0, 1440, ['#1a2ab8', '#22b8ff']); x.fill(); x.stroke(); }, { ink: 9, halo: 14 });
  c.save(); rr(c, 195, 785, 690, 650, 24); c.clip(); HO.pale = ['#2f6bff', '#143a9a']; sticker(c, x => bust(x, 'pale', 540, 1100, 235, { blank: 1, eye: .3, look: [.1, .3], shade: 'rgba(0,60,190,.4)', rim: 'rgba(160,250,255,.9)' }), { ink: 9, halo: 0, glowc: 'rgba(130,240,255,.9)' });
  sticker(c, x => { rr(x, 345, 885, 390, 70, 26); x.fillStyle = '#ffd21e'; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); }, { ink: 0 });
  c.fillStyle = 'rgba(190,245,255,.95)'; c.strokeStyle = INK; c.lineWidth = 6; for (let i = 0; i < 9; i++) { const a = 215 + i * 82, h = 70 + (i * 53 % 90); c.beginPath(); c.moveTo(a - 34, 780); c.lineTo(a + 34, 780); c.lineTo(a, 780 + h); c.closePath(); c.fill(); c.stroke(); } c.restore();
  sticker(c, x => { rr(x, 70, 1420, 940, 110, 24); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke(); }, { ink: 6 });
  sticker(c, x => { for (const a of [430, 650]) { circ(x, a, 1690, 100); x.fillStyle = R(x, a - 30, 1660, 150, ['#fff6b0', '#ffd21e', '#ff9a00']); x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke(); circ(x, a, 1690, 70); x.lineWidth = 7; x.stroke(); x.fillStyle = INK; x.font = '100px Anton'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1', a, 1697); } }, { ink: 8, halo: 14 });
  flakes(c, 60, 12, 4, 15); head(c, [['STILL AT'], ['WORK?!', ['#ffffff', '#ffe11a']]], 540, 310, 270, { rot: -.035, max: 960 }); } };
PIC.p6 = { ...V, draw(c) { bg(c, ['#0a0a6a', '#1a2ae0', '#00a8ff', '#8affea']); rays(c, 540, 1150, 24, '#8ffff4', .2);
  const puff = (x, y, s) => { for (const [a, b, q] of [[0, 0, 1], [.9, -.3, .8], [.7, .6, .75], [1.7, .1, .6]]) { circ(c, x + a * s, y + b * s, q * s); c.fillStyle = 'rgba(255,255,255,.93)'; c.fill(); } };
  sticker(c, x => bust(x, 'okafor', 290, 1065, 272, { eye: .3, pup: .4, look: [.7, .4], brow: -.8, raise: .6, open: .6, my: .55 }), { ink: 9, halo: 12 }); puff(600, 1130, 62);
  sticker(c, x => bust(x, 'fake', 740, 1540, 300, { blank: 1, eye: .33, creep: 1, brow: .3, look: [-.4, .2], flip: 1, shade: 'rgba(10,10,120,.5)', rim: 'rgba(90,255,240,.8)' }), { ink: 10, halo: 0, glowc: 'rgba(90,255,240,.95)' });
  flakes(c, 80, 23, 4, 16); head(c, [['HE HAS'], ['NO BREATH', ['#ffffff', '#8ffff4']]], 540, 320, 260, { rot: -.035, max: 960 }); } };
PIC.p7 = { ...V, draw(c) { bg(c, ['#ff5a1a', '#ff9a1a', '#ffc83a', '#fff0a0']); rays(c, 540, 1150, 26, '#ffffff', .26); const r = rng(8); for (let i = 0; i < 16; i++) mitten(c, r() * 1080, 620 + r() * 1200, 60 + r() * 30, (r() - .5) * 1.2, r() > .5 ? 1 : -1);
  c.fillStyle = 'rgba(255,110,20,.35)'; c.fillRect(0, 0, 1080, 1920);
  sticker(c, x => bust(x, 'granny', 540, 1110, 330, { blank: 0, eye: .31, pup: .5, look: [0, .7], brow: .2, smile: .9, shade: 'rgba(40,60,160,.25)' }), { ink: 10, halo: 16 });
  sticker(c, x => { mitten(x, 540, 1690, 150, 0); x.lineCap = 'round'; for (const [a, b, d, e] of [[250, 1470, 700, 1640], [830, 1470, 380, 1640]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.lineWidth = 34; x.strokeStyle = INK; x.stroke(); x.lineWidth = 18; x.strokeStyle = '#ff3aa0'; x.stroke(); circ(x, a, b, 26); x.fillStyle = '#ff3aa0'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); } }, { ink: 9, halo: 14 });
  head(c, [['SHE NEVER'], ['STOPPED', ['#ffffff', '#ff4ad8']]], 540, 310, 270, { rot: -.035, max: 960 }); } };
window.poster = async (n, ss = 2) => { await document.fonts.load('100px Anton'); const p = PIC[n]; PW = p.w; PH = p.h; K2 = ss; window.LINT = null; const [e, c] = mk(); window.__T = 1; p.draw(c);
  const o = document.createElement('canvas'), k = p.w === 1280 ? 1.5 : 1; o.width = p.w * k; o.height = p.h * k; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(e, 0, 0, o.width, o.height); return o.toDataURL('image/png'); };
window.NAMES = Object.keys(PIC);
