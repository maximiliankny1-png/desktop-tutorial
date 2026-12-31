// Trailer overlay + framing (loaded by tools/trailer.html after the engine). Units: output px 1080x1920.
// Silent Night promos (23 Dec): same native 9:16 engine as The River promos, plus a Christmas effects layer:
//   push   slow push-in on every shot (Ken Burns), punch-zoom + shake on hit cuts, speed ramps (slow motion)
//   ghost  the Returned's voices: RGB split, flicker and a cold tint while they speak
//   snow   falling snow over everything (cards and title included), film grain, frost vignette
//   cards  calendar pages ("DEC 15 / 9 DAYS TO CHRISTMAS"), string-light cards, a snowy SILENT NIGHT title, a Christmas end card
const OC = document.getElementById('o'), O = OC.getContext('2d'), EC = document.getElementById('c');
const OW = 1080, OH = 1920, LW = 1920, LH = 1080, K = 16 / 9;           // logical engine frame 1920x1080, device = logical * K
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => u * u * (3 - 2 * u);
const thash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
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
  return pick.reduce((p, f) => Math.abs(f.x - LW / 2) < Math.abs(p.x - LW / 2) ? f : p).x; }
function framing(g) { if (FR[g.i]) return FR[g.i];
  const z = g.z || 1; const w = LH * 9 / 16 / z, h = LH / z, half = w / 2;
  let a, b; if (g.cx != null) { a = b = g.cx * LW; } else { const P0 = g.pt0 != null ? g.pt0 : g.t0; a = focusX(g, P0 + .05); b = focusX(g, P0 + g.dur * (g.speed || 1) - .05); if (Math.abs(a - b) < 60) a = b = (a + b) / 2; }
  if (g.cx1 != null) b = g.cx1 * LW;
  const clampX = x => cl(x, half, LW - half); const cy = (g.cy != null ? g.cy : .5) * LH;
  return FR[g.i] = { a: clampX(a), b: clampX(b), w, h, y: cl(cy - h / 2, 0, LH - h), cyc: cy }; }

// ---- text helpers
function txt(str, x, y, font, fill, o = {}) { O.font = font; O.textAlign = o.align || 'center'; O.textBaseline = 'middle'; O.letterSpacing = (o.ls || 0) + 'px';
  if (o.glow) { O.shadowColor = o.glow; O.shadowBlur = o.gb || 30; }
  if (o.stroke) { O.lineJoin = 'round'; O.lineWidth = o.stroke; O.strokeStyle = o.sc || '#000'; O.strokeText(str, x, y); } O.fillStyle = fill; O.fillText(str, x, y); O.shadowBlur = 0; }
function wrap(words, font, maxW) { O.font = font; const lines = []; let cur = [];
  for (const w of words) { const test = [...cur, w].map(q => q.w).join(' '); if (cur.length && O.measureText(test).width > maxW) { lines.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) lines.push(cur); return lines; }

function captions(g, te) { if (!g.caps) return; const ch = g.caps.find((c, i) => te >= c.s - .05 && te < (g.caps[i + 1] ? Math.min(g.caps[i + 1].s - .05, c.e + .6) : c.e + .6)); if (!ch) return;
  const font = (ch.quote ? 'italic ' : '') + '700 66px Poppins', lines = wrap(ch.words, font, 900); const y0 = 1480 - (lines.length - 1) * 44;
  const hi = g.ghost ? '#bfe6ff' : '#ffd23f';
  lines.forEach((ln, li) => { O.font = font; const full = ln.map(q => q.w).join(' '); let x = OW / 2 - O.measureText(full).width / 2;
    for (const q of ln) { const on = te >= q.s - .02; txt(q.w, x, y0 + li * 88, font, on ? (te < q.e + .05 ? hi : '#ffffff') : 'rgba(255,255,255,.55)', { align: 'left', stroke: 12, sc: 'rgba(0,0,0,.85)' }); x += O.measureText(q.w + ' ').width; } }); }

// ---- Christmas layer
function tSnow(t, dens = 1, big = 1) { const n = Math.round(90 * dens); O.save();
  for (let i = 0; i < n; i++) { const d = .35 + .65 * thash(i), sp = 70 + 160 * d, r = (2 + 5 * d) * big;
    const y = ((thash(i + 7) * (OH + 200) + t * sp) % (OH + 200)) - 100, x = (thash(i + 3) * OW + Math.sin(t * (.6 + d) + i) * 40 * d + OW) % OW;
    O.globalAlpha = .35 + .5 * d; O.fillStyle = '#fff'; O.beginPath(); O.arc(x, y, r, 0, 7); O.fill(); }
  O.restore(); }
let tGR = null; function tGrain(t, a = .07) { if (!tGR) { tGR = []; for (let k = 0; k < 4; k++) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), im = x.createImageData(256, 256);
      for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); tGR.push(c); } }
  const c = tGR[Math.floor(t * 24) % 4]; O.save(); O.globalAlpha = a; O.globalCompositeOperation = 'overlay'; const ox = -Math.floor(thash(Math.floor(t * 24)) * 256);
  for (let y = ox; y < OH; y += 256) for (let x = ox; x < OW; x += 256) O.drawImage(c, x, y); O.restore(); }
function tFrost(a) { if (a <= 0) return; O.save(); const r = O.createRadialGradient(OW / 2, OH / 2, OW * .45, OW / 2, OH / 2, OH * .62);
  r.addColorStop(0, 'rgba(200,225,255,0)'); r.addColorStop(1, `rgba(210,232,255,${.38 * a})`); O.fillStyle = r; O.fillRect(0, 0, OW, OH);
  const v = O.createRadialGradient(OW / 2, OH / 2, OW * .5, OW / 2, OH / 2, OH * .7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,4,12,${.45 * a})`); O.fillStyle = v; O.fillRect(0, 0, OW, OH); O.restore(); }
const tBULB = ['#ff4b4b', '#ffd23f', '#3fd27a', '#4fa3ff', '#ff8a3f'];
function tLights(t, y, sag = 60, n = 11, phase = 0) { O.save(); O.strokeStyle = '#1b1b1b'; O.lineWidth = 4; O.beginPath();
  const P = i => { const u = i / (n - 1); return [-20 + u * (OW + 40), y + Math.sin(u * Math.PI) * sag + Math.sin(t * 1.3 + phase) * 6]; };
  for (let i = 0; i < n; i++) { const [x, yy] = P(i); i ? O.lineTo(x, yy) : O.moveTo(x, yy); } O.stroke();
  for (let i = 0; i < n; i++) { const [x, yy] = P(i), c = tBULB[(i + phase) % 5], on = .55 + .45 * Math.sin(t * 3 + i * 1.7);
    O.shadowColor = c; O.shadowBlur = 40 * on; O.fillStyle = c; O.globalAlpha = .5 + .5 * on; O.beginPath(); O.ellipse(x, yy + 18, 10, 15, 0, 0, 7); O.fill(); }
  O.restore(); }

function cardBG(tint) { O.fillStyle = '#050507'; O.fillRect(0, 0, OW, OH); const r = O.createRadialGradient(OW / 2, OH / 2, 100, OW / 2, OH / 2, 1100); r.addColorStop(0, tint || 'rgba(120,20,24,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); O.fillStyle = r; O.fillRect(0, 0, OW, OH); }
function fadeIO(l, d, fi = .12, fo = .12) { return Math.min(cl(l / fi), cl((d - l) / fo)); }

function drawCard(g, l) { cardBG(g.tint || (g.style === 'lights' ? 'rgba(160,30,30,.28)' : 'rgba(60,90,140,.25)')); const a = fadeIO(l, g.dur, .1, .14), k = .94 + .06 * sm(cl(l / .18));
  if (g.style === 'lights') { O.globalAlpha = a; tLights(l, 330, 70, 11, g.i % 5); tLights(l, 1520, -60, 11, (g.i + 2) % 5); O.globalAlpha = 1; }
  O.save(); O.globalAlpha = a; O.translate(OW / 2, OH / 2); O.scale(k, k); const n = g.lines.length, size = g.size || 150, lh = size * 1.02, y0 = -((n - 1) * lh) / 2 - (g.sub ? 40 : 0);
  g.lines.forEach((ln, i) => txt(ln, 0, y0 + i * lh, `${size}px Anton`, i === g.hl ? '#ffd23f' : '#f4efe6', { ls: 2, glow: i === g.hl ? 'rgba(255,210,63,.6)' : null }));
  if (g.sub) { O.fillStyle = '#e8483f'; O.fillRect(-70, y0 + n * lh - lh / 2 + 22, 140, 6); txt(g.sub, 0, y0 + n * lh - lh / 2 + 80, '700 40px Poppins', '#cfc8bd', { ls: 8 }); }
  O.restore(); tSnow(l + g.i * 3, .7); }
function drawCal(g, l) { cardBG('rgba(60,90,140,.25)'); const a = fadeIO(l, g.dur, .1, .14); O.save(); O.globalAlpha = a; O.translate(OW / 2, OH / 2 - 60);
  const drop = (1 - sm(cl(l / .25))) * -120; O.translate(0, drop); O.rotate(-.03 + .03 * sm(cl(l / .3)));
  O.shadowColor = 'rgba(0,0,0,.6)'; O.shadowBlur = 50; O.fillStyle = '#f4efe6'; O.beginPath(); O.roundRect(-300, -330, 600, 640, 26); O.fill(); O.shadowBlur = 0;
  O.fillStyle = '#c8322c'; O.beginPath(); O.roundRect(-300, -330, 600, 170, [26, 26, 0, 0]); O.fill();
  for (const x of [-170, 170]) { O.fillStyle = '#2a2a2a'; O.beginPath(); O.roundRect(x - 14, -370, 28, 80, 12); O.fill(); }
  txt(g.month || 'DECEMBER', 0, -245, '84px Anton', '#fff', { ls: 10 });
  // the old day peels away to the new one
  const flip = cl((l - .45) / .35), d0 = g.from != null ? g.from : g.day;
  txt(String(flip < .5 ? d0 : g.day), 0, 40 - (flip < .5 ? flip * 60 : 0), '300px Anton', '#1d1d1f'); O.globalAlpha = a * (flip > 0 && flip < 1 ? 1 - Math.abs(flip - .5) * 2 : 0); O.fillStyle = '#f4efe6'; O.fillRect(-290, -150, 580, 300 * flip); O.globalAlpha = a;
  O.restore(); O.globalAlpha = a * cl((l - .6) / .3); txt(g.sub || '', OW / 2, OH / 2 + 380, '92px Anton', g.subc || '#ffd23f', { ls: 4, glow: 'rgba(255,210,63,.5)' }); O.globalAlpha = 1; tSnow(l + 11, .8); }
function drawTitle(g, l) { cardBG('rgba(40,70,120,.35)'); const k = 1.08 - .08 * sm(cl(l / .25)), a = cl((g.dur - l) / .3);
  O.globalAlpha = a; tLights(l, 360, 80, 12, 1); O.globalAlpha = 1;
  O.save(); O.globalAlpha = a; O.translate(OW / 2, OH / 2 - 40); O.scale(k, k);
  txt('MITTS SURVIVES', 0, -250, '700 50px Poppins', '#cfc8bd', { ls: 22 });
  txt('SILENT', 0, -70, '240px Anton', '#f4efe6', { ls: 6, glow: 'rgba(180,210,255,.55)', gb: 40 }); txt('NIGHT', 0, 170, '240px Anton', '#f4efe6', { ls: 6, glow: 'rgba(180,210,255,.55)', gb: 40 });
  // snow caps on the letters
  O.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const x = -330 + i * 82 + thash(i) * 20; O.beginPath(); O.ellipse(x, -178 + thash(i + 4) * 6, 34 + thash(i + 9) * 16, 12, 0, 0, 7); O.fill(); }
  txt('A MITTS SURVIVES CHRISTMAS', 0, 360, '700 40px Poppins', '#ffd23f', { ls: 10 }); O.restore();
  tSnow(l + 5, 1.3, 1.2);
  if (l < .12) { O.fillStyle = `rgba(255,255,255,${.85 * (1 - l / .12)})`; O.fillRect(0, 0, OW, OH); } }
function drawCTA(g, l) {
  if (g.bg != null) { cropFrom(g.bg, { a: g.bgx * LW, b: g.bgx * LW, w: LH * 9 / 16, h: LH, y: 0 }, 0); O.fillStyle = 'rgba(4,6,14,.76)'; O.fillRect(0, 0, OW, OH); } else cardBG();
  tLights(l, 300, 60, 11, 3);
  const a = cl(l / .25); O.save(); O.globalAlpha = a;
  txt('FULL EPISODE', OW / 2, 760, '150px Anton', '#f4efe6', { ls: 3 }); txt('NOW ON YOUTUBE', OW / 2, 920, '112px Anton', '#e8483f', { ls: 3, glow: 'rgba(232,72,63,.5)' });
  const k = .9 + .1 * sm(cl((l - .35) / .3)); O.translate(OW / 2, 1110); O.scale(k, k); O.globalAlpha = a * cl((l - .3) / .25);
  O.beginPath(); O.roundRect(-330, -58, 660, 116, 58); O.fillStyle = '#f4efe6'; O.fill(); txt('@mitts_survives', 0, 3, '700 54px Poppins', '#111'); O.restore();
  O.globalAlpha = cl((l - .7) / .3); txt(g.next || '', OW / 2, 1300, '700 38px Poppins', '#cfc8bd', { ls: 10 }); O.globalAlpha = 1; tSnow(l + 9, 1); }

// ---- the episode picture: push-in, punch on hits, shake, ghost split
function cropFrom(te, fr, u, g) { renderFrame(Math.round(te * FPS)); let w = fr.w, h = fr.h;
  const push = g && g.push != null ? g.push : 0; let zz = 1 + push * sm(cl(u));
  if (g && g.hit) zz *= 1 + .07 * (1 - sm(cl(u * g.dur / .35)));
  w /= zz; h /= zz; let x = fr.a + (fr.b - fr.a) * sm(cl(u)) - w / 2, y = cl(fr.cyc - h / 2, 0, LH - h);
  if (fr.y === 0 && fr.h >= LH) y = (LH - h) / 2;
  x = cl(x, 0, LW - w);
  let sx = 0, sy = 0; if (g && (g.hit || g.shake)) { const e = (g.shake || 1) * Math.max(0, 1 - u * g.dur / .45); sx = Math.sin(u * g.dur * 90) * 14 * e; sy = Math.cos(u * g.dur * 77) * 10 * e; }
  if (g && g.ghost) { const s = 10 + 6 * Math.sin(u * g.dur * 23);
    O.drawImage(EC, x * K, y * K, w * K, h * K, sx, sy, OW, OH);
    O.save(); O.globalCompositeOperation = 'screen'; O.globalAlpha = .35; O.drawImage(EC, x * K, y * K, w * K, h * K, sx - s, sy, OW, OH); O.globalAlpha = .3; O.drawImage(EC, x * K, y * K, w * K, h * K, sx + s, sy, OW, OH); O.restore();
    O.fillStyle = 'rgba(90,150,220,.16)'; O.fillRect(0, 0, OW, OH);
    if (thash(Math.floor(u * g.dur * 20)) > .82) { O.fillStyle = 'rgba(0,0,0,.35)'; O.fillRect(0, 0, OW, OH); }
    const by = thash(Math.floor(u * g.dur * 12) + 3) * OH; O.drawImage(OC, 0, by, OW, 40, 18, by, OW, 40); }
  else O.drawImage(EC, x * K, y * K, w * K, h * K, sx, sy, OW, OH); }

window.drawOut = n => { const t = n / PLAN.fps; const g = PLAN.segs.find(s => t >= s.o0 && t < s.o1) || PLAN.segs[PLAN.segs.length - 1]; const l = t - g.o0;
  O.setTransform(1, 0, 0, 1, 0, 0); O.globalAlpha = 1;
  if (g.kind === 'shot') { const te = g.t0 + l * (g.speed || 1), tp = g.pt0 != null ? g.pt0 + l * (g.speed || 1) : te; cropFrom(tp, framing(g), l / g.dur, g);
    tFrost(g.frost != null ? g.frost : .28); if (g.snow) tSnow(t, g.snow); captions(g, te);
    if (g.fadein && l < g.fadein) { O.fillStyle = `rgba(0,0,0,${1 - l / g.fadein})`; O.fillRect(0, 0, OW, OH); }
    if (g.fadeout && g.dur - l < g.fadeout) { O.fillStyle = `rgba(0,0,0,${1 - (g.dur - l) / g.fadeout})`; O.fillRect(0, 0, OW, OH); }
    if (g.flash && l < .14) { O.fillStyle = g.ghost ? `rgba(170,215,255,${.8 * (1 - l / .14)})` : `rgba(255,244,225,${.75 * (1 - l / .14)})`; O.fillRect(0, 0, OW, OH); } }
  else if (g.kind === 'card') drawCard(g, l);
  else if (g.kind === 'cal') drawCal(g, l);
  else if (g.kind === 'title') drawTitle(g, l);
  else if (g.kind === 'cta') drawCTA(g, l);
  else { O.fillStyle = '#000'; O.fillRect(0, 0, OW, OH); if (g.snow) tSnow(t, g.snow); }
  tGrain(t);
  return OC.toDataURL('image/jpeg', .93); };
window.framingOf = i => { const g = PLAN.segs[i]; return framing(g); };
