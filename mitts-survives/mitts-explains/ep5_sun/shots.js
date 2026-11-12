// Mitts Explains Ep 5: "How does the Sun actually make all of its energy?" (~10 min, V2 + detail pass, kit: engine/r3.js)
// Facts checked: core ~15 million C, ~150 g/cm3 (~13x lead), ~250 billion atm; pp chain ~99% of the Sun's energy; 0.7% mass defect;
// ~600 Mt H -> He per second, ~4 Mt -> energy; radiative zone to ~0.7 R, photon escape 10k-170k years; granules ~1000 km, ~10 min;
// photosphere ~5,500 C; corona >1 million C; 8 min 20 s to Earth; solar wind ~1.5 Mt/s; < 1 billionth reaches Earth.
const Wd = (id, re, n) => { const v = WT(id, re, n); if (v > 1e8) console.error('no word', id, String(re)); return v; };
const LT = (id, i) => { const s = SC(id); return s.lines[Math.min(i, s.lines.length - 1)].start; };   // start of line i
const LE = (id, i) => { const s = SC(id); return s.lines[Math.min(i, s.lines.length - 1)].end; };
const num = v => Math.round(v).toLocaleString('en');
const easeIO = ease;
// landscape stage (YouTube 1920x1080): the diagram board (portrait units) is drawn at STK, centred; screen() draws in real frame pixels
const STK = WIDEF ? .76 : 1, STX = WIDEF ? 960 - 540 * STK : 0, STY = WIDEF ? 30 - 150 * STK : 0;
const SXs = x => STX + x * STK, SYs = y => STY + y * STK;
function clipScreen(x0, w) { screen(() => { c.beginPath(); c.rect(x0, -10, w, H + 20); }); c.clip(); }
function screenLine(x) { screen(() => { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - 5, 0, 10, H); }); }
function screen(fn) { c.save(); c.scale(1 / STK, 1 / STK); c.translate(-STX, -STY); fn(); c.restore(); }
const spaceS = (t, gx = 540, gy = 960, o = {}) => screen(() => space(t, SXs(gx), SYs(gy), Object.assign({ sun: 0, seed: gy / 10 + (o.seed || 0) }, o)));   // no second little Sun in the corner: the Sun is the subject
// world placement for beach / meadow characters (portrait design -> landscape frame)
const WPx = x => WIDEF ? 960 + (x - 540) * 1.3 : x, WPy = y => WIDEF ? 960 + (y - 1668) * .78 : y, WPs = v => WIDEF ? v * .78 : v;

// ================= the Sun =================
// granules on a sphere (lon, lat, size, tone), sunspot groups, prominence anchors
const SUNG = (() => { const R = rng(808), g = []; for (let i = 0; i < 900; i++) { const la = Math.asin(R() * 2 - 1) / D2R, lo = R() * 360 - 180; g.push([lo, la, .028 + R() * .03, R()]); } return g; })();
const SPOTS = [[-30, 14, .07], [-22, 11, .04], [-38, 18, .035], [40, -12, .06], [48, -16, .035], [110, 20, .05], [170, -8, .055], [-120, -18, .045]];
// k: colour shift 0 = our Sun, 1 = red giant, -1 = white dwarf. o: {cut 0..1, spots, prom, rot (deg), corona, face}
function sunR(x, y, r, t, o = {}) {
  const k = o.k || 0, lon0 = (o.rot != null ? o.rot : t * 3), cut = o.cut || 0;
  const C = (a, rg, wd) => k > 0 ? mixK(a, rg, k) : k < 0 ? mixK(a, wd, -k) : a;
  // corona: soft petals and glow, slowly turning
  if (o.corona !== 0) {
    radial(x, y, r * 2.9, k < 0 ? 'rgba(170,200,255,.35)' : `rgba(255,${Math.round(lerp(150, 80, Math.max(0, k)))},60,.42)`);
    if (r > 36) { const cc = k < 0 ? '200,225,255' : k > 0 ? '255,140,90' : '255,205,130'; c.save(); c.translate(x, y); c.globalCompositeOperation = 'screen';
      for (let i = 0; i < 20; i++) { const R = rng(130 + i), a = i / 20 * TAU + R() * .25 + t * .01 * (i % 2 ? 1 : -1), len = r * (1.8 + R() * 1.7) * (1 + .05 * Math.sin(t * .6 + i)), w = r * (.1 + R() * .2);
        c.save(); c.rotate(a); const g = c.createLinearGradient(r * .8, 0, len, 0); g.addColorStop(0, `rgba(${cc},.2)`); g.addColorStop(1, `rgba(${cc},0)`); c.beginPath(); c.moveTo(r * .8, -w); c.quadraticCurveTo(len * .6, -w * .45, len, 0); c.quadraticCurveTo(len * .6, w * .45, r * .8, w); c.closePath(); c.fillStyle = g; c.fill(); c.restore(); }
      if (r > 90) for (let i = 0; i < 70; i++) { const R = rng(260 + i), a = R() * TAU + t * .006, l0 = r * (1.03 + R() * .1), l1 = r * (1.25 + R() * .7); cap(Math.cos(a) * l0, Math.sin(a) * l0, Math.cos(a) * l1, Math.sin(a) * l1, Math.max(1.5, r * .007), `rgba(${cc},${.06 + R() * .1})`); }
      c.restore(); }
    c.save(); c.translate(x, y); c.rotate(t * .02);
    for (let i = 0; i < 14; i++) { const R = rng(30 + i), a = i / 14 * TAU + R() * .3, len = r * (1.35 + R() * .7 + .08 * Math.sin(t * .8 + i)); c.save(); c.rotate(a); ellipse(c, r * .55 + len * .4, 0, len * .55, r * (.1 + R() * .12)); c.fillStyle = k < 0 ? 'rgba(200,220,255,.08)' : 'rgba(255,190,110,.09)'; c.fill(); c.restore(); }
    c.restore();
    radial(x, y, r * 1.6, k < 0 ? 'rgba(220,235,255,.6)' : 'rgba(255,215,120,.55)');
  }
  c.save(); c.translate(x, y);
  // disc with limb darkening
  circle(c, 0, 0, r); const g = c.createRadialGradient(-r * .12, -r * .14, r * .05, 0, 0, r);
  g.addColorStop(0, C('#FFF8D2', '#FFC9A0', '#FFFFFF')); g.addColorStop(.55, C('#FFCF4A', '#FF7A3A', '#E8F0FF')); g.addColorStop(.88, C('#FF9A26', '#E0401E', '#B8CCFF')); g.addColorStop(1, C('#F2601A', '#A82014', '#8AA6FF'));
  c.fillStyle = g; c.fill();
  c.save(); circle(c, 0, 0, r); c.clip();
  // granulation mosaic (turns with the Sun)
  const lod = r > 300 ? 1 : r > 120 ? 2 : 4;
  for (let i = 0; i < SUNG.length; i += lod) { const [lo, la, s, tone] = SUNG[i], p = ortho(lo + lon0, la, 0, 0); if (p[2] <= .05) continue;
    c.beginPath(); c.ellipse(p[0] * r, p[1] * r, Math.max(.8, s * r * p[2] * (lod > 1 ? 1.3 : 1)), s * r * (lod > 1 ? 1.3 : 1), Math.atan2(p[1], p[0]), 0, TAU);
    c.fillStyle = tone < .5 ? `rgba(255,250,210,${.22 + tone * .2})` : `rgba(210,80,10,${.1 + (tone - .5) * .22})`; c.fill(); }
  if (r > 100) texFill('#8A2A00', .14, r > 400 ? 1 : .7);
  // sunspots: dark umbra in a lighter penumbra
  if (o.spots) SPOTS.forEach(([lo, la, s]) => { const p = ortho(lo + lon0, la, 0, 0); if (p[2] <= .1) return; const a = Math.atan2(p[1], p[0]);
    c.beginPath(); c.ellipse(p[0] * r, p[1] * r, s * r * p[2] * 1.5, s * r * 1.5, a, 0, TAU); c.fillStyle = 'rgba(150,50,10,.6)'; c.fill();
    c.beginPath(); c.ellipse(p[0] * r, p[1] * r, s * r * p[2] * .8, s * r * .8, a, 0, TAU); c.fillStyle = 'rgba(60,10,10,.85)'; c.fill(); });
  c.restore();
  // active regions (bright plage patches) and a reddish chromosphere haze with spicules on the limb
  if (r > 60 && k >= 0) { c.save(); circle(c, 0, 0, r); c.clip(); [[-40, 22, .16], [32, -14, .13], [120, 16, .12], [-150, -10, .14], [190, 30, .1]].forEach(([lo, la, s2]) => { const p = ortho(lo + lon0, la, 0, 0); if (p[2] <= .1) return; c.beginPath(); c.ellipse(p[0] * r, p[1] * r, s2 * r * p[2], s2 * r * .6, Math.atan2(p[1], p[0]), 0, TAU); c.fillStyle = 'rgba(255,250,220,.22)'; c.fill(); }); c.restore();
    if (r > 120) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 160; i++) { const R = rng(4000 + i), a = R() * TAU + t * .01, h = r * (.02 + R() * .035) * (1 + .3 * Math.sin(t * 2 + i)); cap(Math.cos(a) * r * .99, Math.sin(a) * r * .99, Math.cos(a) * (r + h), Math.sin(a) * (r + h), Math.max(1.5, r * .006), k > 0 ? 'rgba(255,120,90,.5)' : 'rgba(255,110,70,.55)'); } c.restore();
      circle(c, 0, 0, r * 1.012); c.lineWidth = r * .02; c.strokeStyle = 'rgba(255,90,60,.35)'; c.stroke(); } }
  // bright rim + highlight
  circle(c, 0, 0, r * .995); c.lineWidth = r * .02; c.strokeStyle = k < 0 ? 'rgba(255,255,255,.6)' : 'rgba(255,240,170,.55)'; c.stroke();
  ellipse(c, -r * .35, -r * .4, r * .22, r * .12, -.6); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  // prominences: glowing loops standing on the limb
  if (o.prom) [[-2.3, .12], [-.6, .09], [1.9, .14], [3.0, .07]].forEach(([a, h], i) => { const hh = h * (1 + .15 * Math.sin(t * .9 + i)), a0 = a - .07, a1 = a + .07;
    c.beginPath(); c.moveTo(Math.cos(a0) * r, Math.sin(a0) * r); c.bezierCurveTo(Math.cos(a0) * r * (1 + hh * 2.2), Math.sin(a0) * r * (1 + hh * 2.2), Math.cos(a1) * r * (1 + hh * 2.2), Math.sin(a1) * r * (1 + hh * 2.2), Math.cos(a1) * r, Math.sin(a1) * r);
    c.lineWidth = r * .028; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,90,40,.85)'; c.shadowColor = '#FF5A20'; c.shadowBlur = r * .08; c.stroke(); c.shadowBlur = 0; c.lineWidth = r * .01; c.strokeStyle = 'rgba(255,220,150,.8)'; c.stroke(); });
  // cutaway: a wedge opening at the top-right shows the layers, to scale (core 0-0.25 R, radiative 0.25-0.7 R, convection 0.7-1 R)
  if (cut > 0) { const a0 = -Math.PI / 2, a1 = a0 + Math.PI / 2 * easeOut(clamp(cut)), wedge = rr => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rr, a0, a1); c.closePath(); };
    wedge(r); c.fillStyle = '#C8401A'; c.fill();
    // convection cells: rolling loops
    c.save(); wedge(r); c.clip(); for (let i = 0; i < 7; i++) { const a = a0 + (i + .5) / 7 * Math.PI / 2, cx = Math.cos(a) * r * .85, cy = Math.sin(a) * r * .85; c.save(); c.translate(cx, cy); c.rotate(t * (i % 2 ? 1 : -1)); c.beginPath(); c.arc(0, 0, r * .085, .3, TAU - .3); c.lineWidth = r * .02; c.strokeStyle = 'rgba(255,190,90,.6)'; c.stroke(); c.restore(); } c.restore();
    wedge(r * .7); c.fillStyle = '#FF8A2A'; c.fill();
    c.save(); wedge(r * .7); c.clip(); const R = rng(9); for (let i = 0; i < 70; i++) { const a = a0 + R() * Math.PI / 2, d = r * (.27 + R() * .41); circle(c, Math.cos(a) * d, Math.sin(a) * d, r * .007 + 1); c.fillStyle = 'rgba(255,240,190,.55)'; c.fill(); } c.restore();
    wedge(r * .25); const cg = c.createRadialGradient(0, 0, 0, 0, 0, r * .25); cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(.6, '#FFF3A0'); cg.addColorStop(1, '#FFC23A'); c.fillStyle = cg; c.fill();
    glow(c, 0, 0, r * .3, 'rgba(255,255,220,.6)');
    [r * .25, r * .7].forEach(rr => { c.beginPath(); c.arc(0, 0, rr, a0, a1); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); }); }
  c.restore();
}
// cutaway label anchors (screen coords) for a Sun drawn at x, y, r
const cutPt = (x, y, r, frac, a = -Math.PI / 4) => [x + Math.cos(a) * r * frac, y + Math.sin(a) * r * frac];
function leader(x1, y1, x2, y2, k = 1) { if (k <= 0) return; const xe = lerp(x1, x2, k), ye = lerp(y1, y2, k); cap(x1, y1, xe, ye, 5, 'rgba(255,255,255,.85)'); circle(c, x1, y1, 9); c.fillStyle = '#fff'; c.fill(); circle(c, x1, y1, 4); c.fillStyle = '#F01FB8'; c.fill(); }

// ================= particles =================
function ballR(x, y, r, col, hi, sh, sign) {
  circle(c, x + r * .1, y + r * .16, r * 1.02); c.fillStyle = 'rgba(30,0,40,.28)'; c.fill();
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); g.addColorStop(0, mixK(col, '#FFFFFF', .5)); g.addColorStop(.5, col); g.addColorStop(1, mixK(col, '#1A0040', .45));
  circle(c, x, y, r); c.fillStyle = g; c.fill();
  c.save(); circle(c, x, y, r); c.clip(); circle(c, x + r * .42, y + r * .52, r * .8); c.fillStyle = sh; c.fill(); c.beginPath(); c.arc(x, y, r * .88, .25, 1.45); c.lineWidth = r * .1; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,210,160,.4)'; c.stroke(); c.restore();
  ellipse(c, x - r * .32, y - r * .38, r * .34, r * .19, -.6); c.fillStyle = hi; c.fill(); circle(c, x - r * .58, y - r * .08, r * .07); c.fillStyle = hi; c.fill();
  if (sign) { const s = r * .42, w = r * .17; cap(x - s, y, x + s, y, w, 'rgba(255,255,255,.95)'); if (sign === '+') cap(x, y - s, x, y + s, w, 'rgba(255,255,255,.95)'); }
}
const proton = (x, y, r = 34) => ballR(x, y, r, '#F0264E', 'rgba(255,200,210,.75)', 'rgba(150,0,40,.35)', '+');
const neutron = (x, y, r = 34) => ballR(x, y, r, '#5B6FD8', 'rgba(210,220,255,.75)', 'rgba(20,20,110,.35)', null);
const positron = (x, y, r = 16) => { glow(c, x, y, r * 2.4, 'rgba(120,255,240,.45)'); ballR(x, y, r, '#2FD8C8', 'rgba(220,255,250,.8)', 'rgba(0,90,100,.35)', '+'); };
const electron = (x, y, r = 14) => { glow(c, x, y, r * 2.2, 'rgba(120,200,255,.4)'); ballR(x, y, r, '#3A9AF5', 'rgba(220,240,255,.8)', 'rgba(0,40,120,.35)', '-'); };
function neutrino(x, y, dx, dy, a = 1) { c.save(); c.globalAlpha *= a; const L = Math.hypot(dx, dy) || 1; const g = c.createLinearGradient(x, y, x - dx / L * 120, y - dy / L * 120); g.addColorStop(0, 'rgba(230,200,255,.9)'); g.addColorStop(1, 'rgba(230,200,255,0)'); cap(x, y, x - dx / L * 120, y - dy / L * 120, 8, g); glow(c, x, y, 26, 'rgba(220,180,255,.7)'); circle(c, x, y, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); }
// a gamma ray / photon: a glowing wavy streak. col: '255,240,140'
function photonWave(x1, y1, x2, y2, t, col = '255,240,150', amp = 14, wl = 34, w = 7, a = 1) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const ux = (x2 - x1) / L, uy = (y2 - y1) / L; c.save(); c.globalAlpha *= a; c.beginPath();
  for (let s = 0; s <= L; s += 4) { const off = Math.sin(s / wl * TAU - t * 18) * amp * Math.min(1, s / 40, (L - s) / 40 + .2); const px = x1 + ux * s - uy * off, py = y1 + uy * s + ux * off; s ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w * 3; c.strokeStyle = `rgba(${col},.25)`; c.stroke(); c.lineWidth = w; c.strokeStyle = `rgba(${col},1)`; c.stroke(); c.lineWidth = w * .35; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke();
  glow(c, x2, y2, 40, `rgba(${col},.8)`); c.restore();
}
// nuclei: arrangements of protons (p) and neutrons (n) in a cluster
function nucleus(x, y, parts, r = 30) {
  const pos = { 1: [[0, 0]], 2: [[-.5, 0], [.5, 0]], 3: [[-.5, .3], [.5, .3], [0, -.55]], 4: [[-.5, .4], [.5, .4], [-.5, -.45], [.5, -.45]] }[parts.length];
  glow(c, x, y, r * 2.6, 'rgba(255,240,200,.35)');
  parts.map((p, i) => [p, pos[i]]).sort((A, B) => A[1][1] - B[1][1]).forEach(([p, [dx, dy]]) => (p === 'p' ? proton : neutron)(x + dx * r * 1.25, y + dy * r * 1.25, r));
}

// ================= backgrounds =================
// the inside of the core: hot plasma, layers of glowing blobs and drifting particles (far = small, faint; near = big, soft)
const PLB = (() => { const R = rng(55), L = []; for (let i = 0; i < 44; i++) L.push([R() * 1300 - 110, R() * 2100 - 90, 110 + R() * 260, R(), R() * 6]); return L; })();
const PLP = (() => { const R = rng(56), L = []; for (let i = 0; i < 90; i++) L.push([R() * 1200, R() * 1950, R() < .55 ? 'p' : R() < .5 ? 'n' : 'e', .3 + R() * .7, R() * 6]); return L; })();
function plasmaBg(t, o = {}) { screen(() => plasmaBg0(t, o)); }
function plasmaBg0(t, o = {}) {
  const hot = o.hot == null ? 1 : o.hot, dr = driftX(t);
  fillBg([mixK('#5A0A2A', '#3A0A60', 1 - hot), mixK('#B8261A', '#6A1AA0', 1 - hot), mixK('#F06A1A', '#B04AC8', 1 - hot)]);
  PLB.forEach(([x, y, r, tone, ph], i) => { const xx = ((x * SXp + t * (8 + tone * 14) - dr * .3) % (W + 320) + (W + 320)) % (W + 320) - 160, yy = y * SYp + Math.sin(t * .5 + ph) * 30;
    radial(xx, yy, r * (1 + .1 * Math.sin(t + ph)), tone < .5 ? `rgba(255,${Math.round(180 + tone * 120)},90,${.14 * hot + .05})` : `rgba(255,70,40,${.12})`); });
  c.save(); c.globalAlpha = .9; texFill('#FFD27A', .12, 1.4); texFill('#3A0010', .14, .8); c.restore();
  c.save(); c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const R = rng(4100 + i), y0 = R() * H, amp = 40 + R() * 90, ph = R() * 6, sp = 6 + R() * 10; c.beginPath();
    for (let x = -60; x <= W + 60; x += 30) { const yy = y0 + Math.sin(x / (180 + R() * 0) + t * .4 + ph) * amp + Math.sin(x / 70 + t * .9 + ph) * 12; x === -60 ? c.moveTo(x - (t * sp) % 60, yy) : c.lineTo(x - (t * sp) % 60, yy); }
    c.lineWidth = 3 + (i % 3) * 3; c.strokeStyle = `rgba(255,${200 + (i % 3) * 20},${120 + (i % 2) * 60},${.07 + (i % 4) * .025})`; c.stroke(); } c.restore();
  // far particles (tiny, pale)
  PLP.forEach(([x, y, kind, d, ph]) => { if (d > .65) return; const xx = ((x * SXp + Math.sin(t * .7 + ph) * 40 + t * 20 * d - dr * d) % (W + 160) + (W + 160)) % (W + 160) - 80, yy = y * SYp + Math.cos(t * .6 + ph) * 34, r = 6 + d * 10;
    c.save(); c.globalAlpha = .35 + d * .3; circle(c, xx, yy, r); c.fillStyle = kind === 'p' ? '#FF7A8A' : kind === 'n' ? '#9AA8FF' : '#9FE0FF'; c.fill(); c.restore(); });
  if (o.near !== 0) PLP.forEach(([x, y, kind, d, ph], i) => { if (d <= .9 || i % 2) return; const xx = ((x * SXp + t * 60 * d - dr * 1.6) % (W + 220) + (W + 220)) % (W + 220) - 110, yy = ((y * .9 + 120) % 1950) * SYp;
    if (yy > H * .22 && yy < H * .82 && xx > W * .11 && xx < W * .89) return; c.save(); c.globalAlpha = .5; c.filter = 'blur(6px)'; ballR(xx, yy, 60, kind === 'p' ? '#F0264E' : '#5B6FD8', 'rgba(255,220,230,.5)', 'rgba(60,0,40,.3)', null); c.restore(); });
}
// the radiative zone: denser, darker orange field of many particles, three depths
function denseBg(t, o = {}) { screen(() => denseBg0(t, o)); }
function denseBg0(t, o = {}) {
  fillBg(['#7A1A10', '#B23A12', '#E0661A']);
  c.save(); texFill('#FFD27A', .14, 1.2); c.restore();
  const R = rng(77); const dr = driftX(t);
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < (WIDEF ? 90 : 70); i++) { const x = (R() * (W + 100) + t * (4 + layer * 6) - dr * (.3 + layer * .5)) % (W + 100) - 50, y = R() * (H + 40), r = 4 + layer * 5 + R() * 4;
    c.save(); c.globalAlpha = .25 + layer * .2; circle(c, x, y, r); c.fillStyle = R() < .5 ? '#FFB07A' : '#FFE0A0'; c.fill(); c.restore(); }
}
// a looping progress bar made of a pill (used as an inline "years" counter backdrop)
function counterPill(x, y, label, value, col, k = 1) { if (k <= .001) return; pill(x, y - 70, label, '#2A33E0', 40, k); pill(x, y + 4, value, col, 60, k); }

// ================= SCENES =================
// ---------- hook: the title card ----------
function shades(x, y, s, rot) {   // Mitts's round sunglasses
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  cap(-70, -6, 70, -6, 14, '#2A0A5E'); [-62, 62].forEach(dx => { circle(c, dx, 20, 56); c.fillStyle = '#2A0A5E'; c.fill(); circle(c, dx, 20, 46); const g = c.createLinearGradient(0, -26, 0, 66); g.addColorStop(0, '#7A4BFF'); g.addColorStop(1, '#F01FB8'); c.fillStyle = g; c.fill(); ellipse(c, dx - 16, 2, 16, 9, -.5); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); });
  c.restore();
}
function shotTitle(t, z = 1, fade = 1) {
  spaceS(t, 540, 640, { sun: 0, glow: 0, rocks: 0 });
  radial(540, 640, 760, 'rgba(255,120,40,.45)'); radial(540, 640, 420, 'rgba(255,200,90,.4)');
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  const fl = Math.sin(t * 2) * 6;
  gradText('How it shines', 540, 330 + fl, 104, ['#3BE4FF', '#57F5A8'], 9, '#1E3FC8', 800, pop(t, .1), false);
  c.restore();
  if (z <= 1.0001) sunR(540, 640, 180, t, { prom: 1 });
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  gradText('SUN', 540, 900 - fl * .5, 300, ['#FFE84A', '#FF8A2A', '#F02AC8'], 18, '#5A1AA8', 800, pop(t, .25));
  c.restore();
  // Mitts's mitten pops in with his sunglasses
  const k = backOut(clamp((t - .6) / .5)), MX = WIDEF ? 1260 : 790, MY = WIDEF ? 1160 : 1500; c.save(); c.globalAlpha = fade; c.translate(lerp(MX + 460, MX, k) + (z - 1) * 300, lerp(MY + 400, MY, k) + (z - 1) * 500); c.rotate(-.35);
  c.save(); c.rotate(.6); rrect(c, 20, 90, 520, 300, 150); c.fillStyle = '#5C7830'; c.fill(); rrect(c, 20, 90, 520, 90, 45); c.fillStyle = '#6E8B3D'; c.fill(); c.restore();
  shades(-10, -120, 1.25, .1);
  circle(c, 0, 40, 130); c.fillStyle = '#FFC928'; c.fill(); c.save(); circle(c, 0, 40, 130); c.clip(); circle(c, 60, 110, 120); c.fillStyle = 'rgba(214,140,10,.45)'; c.fill(); c.restore();
  circle(c, -95, -30, 50); c.fillStyle = '#FFC928'; c.fill(); ellipse(c, -40, 0, 30, 18, -.6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
  rrect(c, -150, 150, 300, 70, 30); c.fillStyle = '#E0562E'; c.fill(); for (let i = -4; i <= 4; i++) { rrect(c, i * 32 - 6, 158, 12, 54, 6); c.fillStyle = '#B8401E'; c.fill(); }
  c.restore();
}

// ---------- intro: a morning on the beach ----------
const INTRO_SUN = Math.PI * 1.32;
function shotIntro(t) {
  const s0 = S0('intro'), q = LT('intro', 1), shock = fin(t, q, .4);
  screen(() => beach(t, INTRO_SUN + (t - s0) * .004, { towel: true, top: true, mid: (sh, sun) => {
    mittsR({ x: WPx(470), y: WPy(1668), s: WPs(720), t, sun, light: -1, arms: { L: .3 + shock * .5, R: .4 }, eyes: shock > .5 ? 'wide' : 'happy', mouth: shock > .5 ? 'o' : 'smile', look: [-.6, -.9] });
    biscuitR({ x: WPx(860), y: WPy(1668), s: WPs(290), t, sun, flip: -1, wag: 1, tongue: true });
  } }));
  bubble(470, 640, ['?'], vis(t, q + .4, SE('intro') + .5), [-.1, 1]);
}

// ---------- big: how big and how powerful ----------
const SB = [540, 930, 360];
function shotBig(t, sunOn = true) {
  spaceS(t, SB[0], SB[1]);
  const [x, y, r] = SB, e = SE('big'), l0 = LT('big', 0), l1 = LT('big', 1), l2 = LT('big', 2), l3 = LT('big', 3);
  if (sunOn) sunR(x, y, r, t, { prom: 1, spots: 1 });
  // energy: the Sun's one second beats all of human history
  const k0 = vis(t, l0 + .3, l1);
  pill(540, 215, 'Every second', '#2A33E0', 46, k0);
  if (k0 > .001) { c.save(); c.translate(540, 470); c.scale(k0, k0); gauge(0, 0, 160, clamp((t - l0 - .3) / 1.4) * 1.05, '∞'); c.restore(); }
  pill(260, 1210, 'Sun: 1 second', '#FF8F1F', 40, vis(t, l0 + 1.2, l1)); pill(800, 1260, 'Humanity: all of history', '#5B2BE8', 36, vis(t, l0 + 2.2, l1));
  // 1.3 million Earths pour in
  const k1 = vis(t, l1, l2), pr = clamp((t - l1 - .3) / 3);
  if (k1 > .001) { for (let i = 0; i < 90; i++) { const R = rng(400 + i), u = clamp(pr * 1.6 - R() * .6), a = R() * TAU, d = lerp(r * 1.9, r * R() * .9, easeIn(u));
      if (u <= 0 || u >= 1) continue; c.save(); c.globalAlpha = k1 * (1 - u * .4); earthR(x + Math.cos(a) * d, y + Math.sin(a) * d, 11, R() * 360, { clouds: 0 }); c.restore(); }
    pill(540, 230, '≈ 1,300,000 Earths', '#2A33E0', 50, k1); }
  // 99.86% of the mass: a ring gauge around the Sun
  const k2 = vis(t, l2, l3); if (k2 > .001) { c.save(); c.globalAlpha = k2; c.beginPath(); c.arc(x, y, r + 70, -Math.PI / 2, -Math.PI / 2 + TAU * .9986 * fin(t, l2 + .2, 1.2)); c.lineWidth = 34; c.lineCap = 'round'; c.strokeStyle = '#FFC42E'; c.stroke(); c.restore(); pill(540, 230, '99.86% of all the mass', '#F01FB8', 46, k2); }
  // 109 Earths across: a row of Earths, to scale
  const k3 = vis(t, l3, e + 1); if (k3 > .001) { const n = Math.floor(109 * clamp((t - l3 - .2) / 1.6)), er = r / 109; for (let i = 0; i < n; i++) { const ex = x - r + er + i * er * 2; earthR(ex, y, er, i * 7, { clouds: 0 }); }
    pill(540, 230, '109 Earths wide', '#2A33E0', 50, k3); leader(x + r - er, y, x + r + 40, y + 200, fin(t, l3 + 1, .4)); pill(x + r - 10, y + 250, 'Earth', '#18A8E8', 40, pop(t, l3 + 1.2)); }
}

// ---------- notfire: not fire, but plasma ----------
function coalBall(x, y, r, t, burn) {
  radial(x, y, r * 1.8, `rgba(255,110,30,${.45 * burn})`);
  circle(c, x, y, r); c.fillStyle = '#2A2230'; c.fill(); c.save(); circle(c, x, y, r); c.clip();
  for (let i = 0; i < 70; i++) { const R = rng(600 + i), a = R() * TAU, d = r * Math.sqrt(R()); ellipse(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.08 + R() * .1), r * (.06 + R() * .08), R() * 3); c.fillStyle = i % 3 ? '#3D3446' : '#16121C'; c.fill(); }
  for (let i = 0; i < 26; i++) { const R = rng(700 + i), a = R() * TAU, d = r * Math.sqrt(R()) * .95, L = r * (.06 + R() * .1), b = burn * (.5 + .5 * Math.sin(t * 5 + i)); cap(x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * d + L * Math.cos(a + 1.3), y + Math.sin(a) * d + L * Math.sin(a + 1.3), 7, `rgba(255,${Math.round(120 + 100 * b)},40,${.3 + .7 * b})`); }
  texFill('#000000', .2, .6); c.restore();
  // flames round the top
  for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + .5) / 9 * Math.PI, h = r * (.25 + .12 * Math.sin(t * 7 + i * 2)) * burn, bx = x + Math.cos(a) * r * .96, by = y + Math.sin(a) * r * .96;
    c.save(); c.translate(bx, by); c.rotate(a + Math.PI / 2); c.beginPath(); c.moveTo(-r * .09, 0); c.quadraticCurveTo(-r * .06, -h * .7, 0, -h); c.quadraticCurveTo(r * .06, -h * .7, r * .09, 0); c.closePath(); c.fillStyle = 'rgba(255,140,40,.85)'; c.fill();
    c.beginPath(); c.moveTo(-r * .045, 0); c.quadraticCurveTo(-r * .03, -h * .45, 0, -h * .6); c.quadraticCurveTo(r * .03, -h * .45, r * .045, 0); c.closePath(); c.fillStyle = 'rgba(255,236,150,.9)'; c.fill(); c.restore(); }
}
function stateIcon(x, y, kind, t, k) {
  if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k);
  circle(c, 0, 0, 110); c.fillStyle = 'rgba(20,10,70,.55)'; c.fill(); circle(c, 0, 0, 110); c.lineWidth = 6; c.strokeStyle = 'rgba(160,140,255,.5)'; c.stroke();
  if (kind === 0) { [[-30, 20, 44, '#8A93B8'], [26, 26, 38, '#6E779C'], [0, -24, 40, '#A3ACD0']].forEach(([dx, dy, r, col]) => { circle(c, dx, dy, r); c.fillStyle = col; c.fill(); }); }
  if (kind === 1) { c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(30, -30, 58, 0, 58, 26); c.arc(0, 26, 58, 0, Math.PI); c.bezierCurveTo(-58, 0, -30, -30, 0, -70); c.fillStyle = '#3BA4F5'; c.fill(); ellipse(c, -20, 14, 12, 20, -.3); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); }
  if (kind === 2) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t, d = 40 + 10 * Math.sin(t * 2 + i); circle(c, Math.cos(a) * d, Math.sin(a) * d, 12); c.fillStyle = 'rgba(200,230,255,.85)'; c.fill(); } }
  if (kind === 3) { glow(c, 0, 0, 90, 'rgba(255,170,60,.8)'); circle(c, 0, 0, 44); c.fillStyle = '#FFE08A'; c.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 2; cap(Math.cos(a) * 56, Math.sin(a) * 56, Math.cos(a) * 80, Math.sin(a) * 80, 8, 'rgba(255,240,180,.9)'); } }
  c.restore();
}
function shotNotFire(t) {
  spaceS(t, 540, 860);
  const l0 = LT('notfire', 0), l1 = LT('notfire', 1), l2 = LT('notfire', 2), l3 = LT('notfire', 3), e = SE('notfire');
  const [x, y, r] = [540, 860, 330];
  if (t < l2) { // the coal Sun: wipe in, burn out, then the real Sun wipes back
    const coalK = clamp((t - l0 - .3) / .5), back = clamp((t - l1) / .5);
    const coal = () => coalBall(x, y, r, t, 1 - clamp((t - l0 - 1.8) / 2.6) * .85);
    const real = () => sunR(x, y, r, t, { prom: 1 });
    if (back > 0) { coal(); c.save(); clipScreen(0, W * back); spaceS(t, x, y); real(); c.restore(); if (back < 1) screenLine(W * back); }
    else if (coalK > 0) { real(); c.save(); clipScreen(0, W * coalK); spaceS(t, x, y); coal(); c.restore(); if (coalK < 1) screenLine(W * coalK); }
    else real();
    const yrs = Math.round(5000 * clamp((t - l0 - 1.8) / 2.6));
    pill(540, 215, 'A Sun made of coal', '#5B2BE8', 46, vis(t, l0 + .4, l1));
    if (t < l1) { const kg = vis(t, l0 + .8, l1); if (kg > .001) { c.save(); c.translate(540, 1300); c.scale(kg, kg); pill(0, 0, `${num(yrs)} years… gone`, '#FF8F1F', 50, 1); c.restore(); } }
    pill(540, 215, 'The real Sun', '#2A33E0', 46, vis(t, l1 + .2, l2)); pill(540, 1300, '4,600,000,000 years', '#FF8F1F', 54, vis(t, l1 + .5, l2));
  } else if (t < l3) { // hydrogen atoms torn apart: electrons fly off their protons
    sunR(x, y, r, t, { prom: 1 }); screen(() => { c.fillStyle = `rgba(20,8,60,${.55 * fin(t, l2, .4)})`; c.fillRect(0, 0, W, H); });
    const R = rng(31); for (let i = 0; i < 9; i++) { const ax = 170 + (i % 3) * 370 + R() * 40, ay = 560 + Math.floor(i / 3) * 300 + R() * 40, tear = clamp((t - l2 - .8 - i * .12) / .8);
      const ea = t * 3 + i, ed = 70 + tear * 600, ex = ax + Math.cos(ea * (1 - tear * .9) + i) * ed, ey = ay + Math.sin(ea * (1 - tear * .9) + i) * ed;
      if (tear < 1) { c.beginPath(); c.ellipse(ax, ay, 70, 70, 0, 0, TAU); c.setLineDash([8, 10]); c.lineWidth = 3; c.strokeStyle = `rgba(160,220,255,${.5 * (1 - tear)})`; c.stroke(); c.setLineDash([]); }
      proton(ax, ay, 30); electron(ex, ey, 13); }
    pill(300, 330, 'Hydrogen ~73%', '#F0264E', 44, vis(t, l2 + 2.2, l3 + .3)); pill(780, 330, 'Helium ~25%', '#5B2BE8', 44, vis(t, l2 + 2.7, l3 + .3)); pill(540, 215, 'Plasma', '#FF8F1F', 50, vis(t, Wd('notfire', /plasma/), l3 + .3));
  } else { // the four states of matter
    sunR(x, y, r, t, { prom: 1 }); screen(() => { c.fillStyle = 'rgba(20,8,60,.6)'; c.fillRect(0, 0, W, H); });
    ['Solid', 'Liquid', 'Gas', 'Plasma'].forEach((nm, i) => { const k = pop(t, l3 + .3 + i * .55), px = 160 + i * 253, py = 860 + (i % 2) * 70; stateIcon(px, py, i, t, k); pill(px, py + 160, nm, i === 3 ? '#FF8F1F' : '#2A33E0', 38, k); });
    pill(540, 215, '4th state of matter', '#F01FB8', 46, vis(t, l3 + .2, e + .5));
  }
}

// ---------- history: how we found out (ART PASS 12 Nov: a hilltop observatory at dusk; the hill opens to show the rock layers) ----------
function ammonite(x, y, r) { c.save(); c.translate(x, y); c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 5.2 * Math.PI; a += .15) { const rr = r * Math.pow(a / (5.2 * Math.PI), 1.3); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.lineWidth = r * .2; c.strokeStyle = '#F2D2A0'; c.stroke();
  for (let i = 0; i < 12; i++) { const a = 3.2 * Math.PI + i / 12 * TAU, r0 = r * Math.pow(a / (5.2 * Math.PI), 1.3); cap(Math.cos(a) * r0 * .86, Math.sin(a) * r0 * .86, Math.cos(a) * r0 * 1.08, Math.sin(a) * r0 * 1.08, r * .05, '#B88A5A'); } c.restore(); }
function trilobite(x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); ellipse(c, 0, 0, 60, 36); c.fillStyle = '#EAD2A4'; c.fill(); ellipse(c, 38, 0, 26, 34); c.fillStyle = '#F2DDB4'; c.fill(); for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-44 + i * 11, 0, 5, 30 - Math.abs(i - 3) * 2, 0, 0, TAU); c.fillStyle = 'rgba(120,70,40,.3)'; c.fill(); } cap(-56, 0, 30, 0, 9, 'rgba(120,70,40,.28)'); circle(c, 44, -16, 5); circle(c, 44, 16, 5); c.fillStyle = '#7A4A2A'; c.fill(); c.restore(); }
function fishBone(x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); cap(-70, 0, 60, 0, 8, '#F2E6CC'); for (let i = 0; i < 8; i++) { const h = 30 - Math.abs(i - 3) * 5; cap(-52 + i * 14, 0, -60 + i * 14, -h, 5, '#F2E6CC'); cap(-52 + i * 14, 0, -60 + i * 14, h, 5, '#F2E6CC'); } ellipse(c, 78, 0, 26, 20); c.fillStyle = '#F2E6CC'; c.fill(); circle(c, 84, -5, 5); c.fillStyle = '#6E3A26'; c.fill(); cap(-70, 0, -98, -24, 7, '#F2E6CC'); cap(-70, 0, -98, 24, 7, '#F2E6CC'); c.restore(); }
function shotHistory(t) { screen(() => history0(t)); }
function history0(t) {
  const l = i => LT('history', i), e = SE('history'), dr = driftX(t);
  const kc = ease(clamp((t - l(2) + .1) / .9)) * (1 - ease(clamp((t - l(3) + .6) / .9))), pan = 430 * kc;
  fillBg(['#120C52', '#35208E', '#A8408C', '#FF9A5A'], 0, 0, 0, 780); nebulaR(t, 2, .5); starField(t, .8 * (1 - kc * .5), 460);
  c.save(); c.translate(0, -pan);
  for (let i = 0; i < 5; i++) { const x = wrapN(i * 460 + t * 5, 2300) - 200, y = 470 + (i % 3) * 60; cap(x, y, x + 300, y, 26, 'rgba(255,170,150,.28)'); cap(x + 60, y + 24, x + 230, y + 24, 16, 'rgba(255,200,170,.2)'); }
  const shrink = t < l(1) ? 1 : 1 - .32 * fin(t, l(1) + .4, 2.5) * (1 - fin(t, l(2) - .4, .5));
  if (shrink < .995) { c.save(); c.setLineDash([4, 22]); c.lineCap = 'round'; circle(c, 960, 350, 214); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); c.restore(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3, ph = (t * .8 + i * .1) % 1; chevron(960 + Math.cos(a) * (250 - ph * 40), 350 + Math.sin(a) * (250 - ph * 40), a + Math.PI, 20, '#FFFFFF', Math.sin(ph * Math.PI) * .8); } }
  sunR(960, 350, 205 * shrink, t, { prom: 1, k: .12 });
  const band = (y0, amp, wl, col, d, tex) => { const f = x => y0 - amp * Math.sin((x + d * dr * 6 + y0) / wl) - amp * .4 * Math.sin((x + y0 * 3) / (wl * .37)); c.beginPath(); c.moveTo(-20, 1700); for (let x = -20; x <= 1940; x += 20) c.lineTo(x, f(x)); c.lineTo(1940, 1700); c.closePath(); c.fillStyle = col; c.fill(); if (tex) { c.save(); c.clip(); texFill(tex, .16, 1.3); c.restore(); } return f; };
  band(650, 46, 330, '#7A4AB8', .2, '#FFFFFF'); band(700, 36, 240, '#5A34A0', .4, '#FFFFFF');
  for (let i = 0; i < 9; i++) { const x = 60 + i * 150 + (i % 2) * 40; if (x > 1320 && x < 1680) continue; cap(x, 706, x, 676, 9, '#33206E'); circle(c, x, 660, 26); c.fillStyle = '#3F2A84'; c.fill(); circle(c, x - 7, 652, 12); c.fillStyle = '#5A3FA8'; c.fill(); }
  // the observatory: a round dome with a slit, a brass telescope, a lit window
  c.save(); c.translate(1500, 716); cap(-80, 0, 80, 0, 120, '#C9BFF0'); cap(-80, 22, 80, 22, 76, '#A89CE0'); c.beginPath(); c.arc(0, -52, 112, Math.PI, TAU); c.closePath(); c.fillStyle = '#F4F1FF'; c.fill();
  c.save(); c.beginPath(); c.arc(0, -52, 112, Math.PI, TAU); c.closePath(); c.clip(); circle(c, 50, -30, 120); c.fillStyle = 'rgba(120,90,200,.3)'; c.fill(); cap(-20, -52, -74, -170, 46, '#2A1A6A'); texFill('#5A3FA8', .1); c.restore();
  cap(-28, -82, -120, -238, 38, '#E8A21E'); cap(-34, -86, -110, -214, 10, 'rgba(255,240,170,.6)'); cap(-112, -224, -126, -248, 48, '#FFC93A'); circle(c, -127, -250, 16); c.fillStyle = '#BFF2FF'; c.fill();
  radial(40, 0, 90, 'rgba(255,220,120,.5)'); circle(c, 40, 0, 24); c.fillStyle = '#FFE08A'; c.fill(); circle(c, -50, 4, 18); c.fillStyle = '#FFE08A'; c.fill(); c.restore();
  // the ground: rock layers with fossils under a grass skin that peels away
  const gf = x => 760 + 20 * Math.sin((x + 200) / 420);
  const LAY = ['#C97A3C', '#A85A2E', '#8E4A30', '#733C30', '#5C3236', '#47294A', '#35215A'];
  LAY.forEach((col, i) => { c.beginPath(); c.moveTo(-20, 1700); for (let x = -20; x <= 1940; x += 30) c.lineTo(x, gf(x) + 40 + i * 104 + Math.sin(x / (170 + i * 30) + i * 2) * 20); c.lineTo(1940, 1700); c.closePath(); c.fillStyle = col; c.fill(); });
  c.save(); c.beginPath(); c.rect(-20, 780, 1960, 920); c.clip(); texFill('#2A1408', .22, 1.2); texFill('#FFD8A0', .1, 2);
  for (let i = 0; i < 46; i++) { const R = rng(5200 + i); ellipse(c, R() * 1920, 830 + R() * 660, 10 + R() * 26, 6 + R() * 10, R()); c.fillStyle = i % 2 ? 'rgba(30,10,20,.25)' : 'rgba(255,210,160,.2)'; c.fill(); } c.restore();
  ammonite(330, 990, 64); fishBone(760, 925, .9, -.12); trilobite(1250, 1010, 1, .3); ammonite(1640, 1180, 50); trilobite(520, 1240, 1.2, -.2); fishBone(1120, 1300, 1.1, .1); ammonite(900, 1160, 40); cap(1500, 930, 1580, 944, 16, '#F2E6CC'); [[1496, 924], [1496, 940], [1584, 938], [1584, 954]].forEach(([bx, by]) => { circle(c, bx, by, 13); c.fillStyle = '#F2E6CC'; c.fill(); });
  const gp = () => { c.beginPath(); c.moveTo(-20, 1700); for (let x = -20; x <= 1940; x += 30) c.lineTo(x, gf(x)); c.lineTo(1940, 1700); c.closePath(); };
  c.save(); c.globalAlpha = 1 - kc; gp(); const gg = c.createLinearGradient(0, 760, 0, 1100); gg.addColorStop(0, '#2E8A6A'); gg.addColorStop(1, '#0E3F4A'); c.fillStyle = gg; c.fill(); c.clip(); texFill('#06302E', .25); texFill('#9AF0B0', .12, 1.5); c.restore();
  c.beginPath(); for (let x = -20; x <= 1940; x += 30) { x === -20 ? c.moveTo(x, gf(x) + 8) : c.lineTo(x, gf(x) + 8); } c.lineWidth = 34; c.lineCap = 'round'; c.strokeStyle = '#3CA878'; c.stroke(); c.lineWidth = 9; c.strokeStyle = 'rgba(255,200,150,.45)'; c.stroke();
  mittsR({ x: 1180, y: gf(1180) + 6, s: 250, t, eyes: t >= l(3) ? 'happy' : 'wide', mouth: t >= l(1) && t < l(2) ? 'o' : 'smile', look: [-.7, -1], arms: { L: t >= l(3) ? 2.4 : .3, R: .3 }, light: -1 }); biscuitR({ x: 1300, y: gf(1300) + 8, s: 110, t, wag: 1 });
  if (kc > .01) [['younger', 880, '#FF8F1F'], ['older', 1180, '#5B2BE8'], ['much older', 1400, '#2A33E0']].forEach(([s2, y, col], i) => pill(170, y, s2, col, 30, kc * pop(t, l(2) + .7 + i * .35)));
  c.restore();
  blades(t, { h: 120, cols: ['#0B2A4A', '#10345A', '#0A2440'], hi: 'rgba(120,160,255,.35)' });
  pill(960, 64, 'How does it keep shining?', '#2A33E0', 38, vis(t, l(0) + .3, l(1)));
  pill(960, 64, '1800s: is it shrinking?', '#5B2BE8', 38, vis(t, l(1) + .2, l(2))); pill(960, 640, '~ tens of millions of years', '#FF8F1F', 36, vis(t, Wd('history', /tens/), l(2)));
  pill(960, 64, 'Rocks and fossils', '#2A33E0', 38, vis(t, l(2) + .1, l(3))); pill(960, 160, 'Earth: 4.5 billion years old', '#FF8F1F', 36, vis(t, Wd('history', /older/) - .6, l(3)));
  // Eddington's idea floats up as a thought; Bethe's medal lands in the same place
  const ki = vis(t, l(3) + .2, l(4)); pill(960, 64, '1920 · Arthur Eddington', '#5B2BE8', 38, ki);
  if (ki > .001) { [[1090, 560, 14], [1010, 500, 22], [900, 440, 30]].forEach(([x, y, r], i) => { circle(c, x, y, r * pop(t, l(3) + .3 + i * .12) * ki); c.fillStyle = '#fff'; c.fill(); });
    c.save(); c.translate(520, 380); c.scale(ki, ki); [[-150, 30, 120], [0, -30, 170], [170, 20, 130], [0, 60, 150]].forEach(([x, y, r]) => { circle(c, x, y + 10, r); c.fillStyle = 'rgba(190,180,255,.9)'; c.fill(); }); [[-150, 30, 120], [0, -30, 170], [170, 20, 130], [0, 60, 150]].forEach(([x, y, r]) => { circle(c, x, y, r); c.fillStyle = '#fff'; c.fill(); });
    [0, 1, 2, 3].forEach(i => { const k = pop(t, Wd('history', /fusing/) - .4 + i * .15); if (k > .01) { c.save(); c.translate(-170 + (i % 2) * 74, -10 + Math.floor(i / 2) * 74); c.scale(k, k); proton(0, 0, 32); c.restore(); } });
    const ka = fin(t, Wd('history', /into/), .3); if (ka > 0) { c.globalAlpha = ka; cap(-30, 26, 40, 26, 12, '#2A33E0'); chevron(64, 26, 0, 24, '#2A33E0', 1); c.globalAlpha = 1; const k = pop(t, Wd('history', /helium/)); c.save(); c.translate(170, 26); c.scale(k, k); nucleus(0, 0, ['p', 'n', 'n', 'p'], 30); c.restore(); }
    c.restore(); pill(390, 560, 'hydrogen', '#F0264E', 30, ki * pop(t, Wd('history', /hydrogen/))); pill(700, 560, 'helium', '#5B2BE8', 30, ki * pop(t, Wd('history', /helium/))); }
  const kb = vis(t, l(4) + .2, e + .4); pill(960, 64, '1938 · Hans Bethe', '#5B2BE8', 38, kb);
  if (kb > .001) { const km = pop(t, Wd('history', /Nobel/) - .3) * kb, sw = Math.sin(t * 2) * .06; if (km > .001) { c.save(); c.translate(520, 250); c.rotate(sw); c.scale(km, km); cap(-50, -130, -14, 60, 44, '#F01FB8'); cap(50, -130, 14, 60, 44, '#2A33E0'); radial(0, 170, 300, 'rgba(255,220,120,.45)');
      circle(c, 0, 170, 130); const g = c.createRadialGradient(-40, 120, 10, 0, 170, 130); g.addColorStop(0, '#FFF6B8'); g.addColorStop(1, '#E09A1A'); c.fillStyle = g; c.fill(); circle(c, 0, 170, 102); c.lineWidth = 8; c.strokeStyle = 'rgba(150,90,10,.45)'; c.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; circle(c, Math.cos(a) * 116, 170 + Math.sin(a) * 116, 4); c.fillStyle = 'rgba(150,90,10,.4)'; c.fill(); }
      c.font = '800 48px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8A5A00'; c.fillText('Nobel', 0, 156); c.font = '700 34px Outfit'; c.fillText('Prize', 0, 200); ellipse(c, -50, 100, 40, 14, -.5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.restore(); }
    pill(520, 600, 'worked out the steps', '#2A33E0', 32, kb * pop(t, Wd('history', /worked/))); }
}

// ---------- gravity: squeeze in, push out ----------
const SG = [540, 1010, 380];
function chevron(x, y, ang, s, col, a) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(-s * .6, -s * .7); c.lineTo(s * .3, 0); c.lineTo(-s * .6, s * .7); c.lineWidth = s * .42; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 18; c.stroke(); c.restore(); }
function shotGravity(t) {
  spaceS(t, SG[0], SG[1]);
  const l = i => LT('gravity', i), e = SE('gravity');
  // wobble: collapse (gravity wins) and blow apart (heat wins), then settle
  const w5 = t >= l(5) && t < l(6) ? Math.sin(clamp((t - l(5)) / (l(6) - l(5))) * Math.PI * 2) * .1 : 0, th = t >= l(6) ? .03 * Math.sin((t - l(6)) * 4) * Math.exp(-(t - l(6)) * .5) : 0;
  const r = SG[2] * (1 + w5 + th), cutK = fin(t, l(2) - .3, 1);
  sunR(SG[0], SG[1], r, t, { prom: 1, cut: cutK });
  const inA = t < l(2) ? fin(t, l(0) + .3, .5) : (t >= l(4) ? 1 : .35), outA = t >= l(4) ? 1 : 0;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .13, ph = ((t * .9 + i * .37) % 1); chevron(SG[0] + Math.cos(a) * r * (1.32 - ph * .2), SG[1] + Math.sin(a) * r * (1.32 - ph * .2), a + Math.PI, 30, '#B07BFF', inA * Math.sin(ph * Math.PI)); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ph = ((t * .9 + i * .29) % 1); chevron(SG[0] + Math.cos(a) * r * (.4 + ph * .45), SG[1] + Math.sin(a) * r * (.4 + ph * .45), a, 26, '#FFB030', outA * Math.sin(ph * Math.PI)); }
  pill(540, 215, 'Gravity', '#5B2BE8', 52, vis(t, l(0) + .2, l(2)));
  // core numbers (the cutaway is open from line 2)
  const [cx, cy] = cutPt(SG[0], SG[1], r, .14);
  leader(cx, cy, 860, 420, fin(t, l(2) + .4, .4)); pill(860, 380, 'Core', '#FF8F1F', 46, vis(t, l(2) + .6, l(4)));
  const kp = vis(t, l(2) + .3, l(3)); if (kp > .001) { c.save(); c.translate(320, 470); c.scale(kp, kp); gauge(0, 0, 150, clamp((t - l(2) - .3) / 2) * .95, '250 bn'); c.restore(); pill(320, 610, '× air pressure', '#2A33E0', 36, kp); }
  const kd = vis(t, l(3), l(4)); if (kd > .001) { pill(300, 400, '13× denser than lead', '#5B2BE8', 40, kd); c.save(); c.translate(300, 620); c.scale(kd, kd); gauge(0, 0, 140, clamp((t - Wd('gravity', /fifteen/)) / 1.2) * .98, `${num(15 * clamp((t - Wd('gravity', /fifteen/)) / 1.2))}M °C`); c.restore(); }
  pill(540, 215, 'Gravity in · heat out', '#2A33E0', 46, vis(t, l(4), l(5)));
  pill(300, 1560, 'Collapse!', '#5B2BE8', 44, vis(t, l(5) + .2, l(5) + 2.4)); pill(780, 1560, 'Boom!', '#F0264E', 44, vis(t, Wd('gravity', /heat/, 1), l(6)));
  pill(540, 215, 'A built-in thermostat', '#2A33E0', 46, vis(t, l(6), e + .4));
}

// ---------- repel + tunnel: the Coulomb wall ----------
// fast protons streaking through the core
function racers(t, a = 1) { for (let i = 0; i < 9; i++) { const R = rng(90 + i), sp = 420 + R() * 380, ang = R() * TAU, x = ((R() * 1400 + Math.cos(ang) * t * sp) % 1500 + 1500) % 1500 - 210, y = ((R() * 2200 + Math.sin(ang) * t * sp) % 2200 + 2200) % 2200 - 140;
  c.save(); c.globalAlpha *= a; cap(x, y, x - Math.cos(ang) * 120, y - Math.sin(ang) * 120, 20, 'rgba(255,200,200,.25)'); proton(x, y, 26); c.restore(); } }
// the barrier: a glowing hill drawn as a smooth bump; a ball tries to climb it
const BAR = { x: 540, y: 1160, w: 300, h: 420 };
const barY = x => BAR.y - BAR.h * Math.exp(-Math.pow((x - BAR.x) / (BAR.w * .45), 2));
function barrier(a = 1) { c.save(); c.globalAlpha *= a; const XL = -STX / STK - 40, XR = (W - STX) / STK + 40; c.beginPath(); c.moveTo(XL, BAR.y); for (let x = XL; x <= XR; x += 8) c.lineTo(x, barY(x)); c.lineTo(XR, BAR.y + 260); c.lineTo(XL, BAR.y + 260); c.closePath();
  const g = c.createLinearGradient(0, BAR.y - BAR.h, 0, BAR.y); g.addColorStop(0, 'rgba(240,31,184,.85)'); g.addColorStop(1, 'rgba(120,40,220,.35)'); c.fillStyle = g; c.fill();
  c.beginPath(); for (let x = XL; x <= XR; x += 8) x === XL ? c.moveTo(x, barY(x)) : c.lineTo(x, barY(x)); c.lineWidth = 10; c.strokeStyle = '#FF7AE0'; c.shadowColor = '#FF5AD0'; c.shadowBlur = 30; c.stroke(); c.restore(); }
function shotRepel(t) {
  plasmaBg(t);
  const l = i => LT('repel', i), e = SE('repel');
  racers(t, (1 - fin(t, l(1), .5)) * fin(t, S0('repel'), .4));
  pill(540, 215, 'Protons', '#F0264E', 50, vis(t, l(0) + .4, l(1)));
  if (t >= l(1) - .2 && t < l(3)) { // two protons approach and bounce away, force rings pulsing
    const u = clamp((t - l(1)) / (l(3) - l(1))), cyc = (u * 2) % 1, d = cyc < .5 ? lerp(380, 120, easeOut(cyc * 2)) : lerp(120, 420, easeIn((cyc - .5) * 2)), bend = cyc < .5 ? 0 : (cyc - .5) * 2 * 160;
    [-1, 1].forEach(sd => { const px = 540 + sd * d, py = 900 - sd * bend; const pr = Math.max(0, 1 - (d - 120) / 260); for (let k = 0; k < 3; k++) { circle(c, px, py, 60 + k * 26 + pr * 20); c.lineWidth = 5; c.strokeStyle = `rgba(255,110,220,${(.5 - k * .14) * (.3 + pr)})`; c.stroke(); } proton(px, py, 52); });
    pill(540, 215, 'Like charges repel', '#F01FB8', 46, vis(t, l(2), l(3)));
  }
  if (t >= l(3) - .2 && t < l(4)) { // magnets, held in mittens: north to north
    const u = clamp((t - l(3)) / (l(4) - l(3))), push = Math.sin(u * Math.PI * 3) * .5 + .5, gap = 150 + 90 * (1 - push);
    [-1, 1].forEach(sd => { c.save(); c.translate(540 + sd * gap, 900); c.scale(sd, 1);
      c.beginPath(); c.arc(130, 0, 110, Math.PI * .5, Math.PI * 1.5); c.lineWidth = 80; c.strokeStyle = '#F0264E'; c.lineCap = 'butt'; c.stroke();
      cap(130, -110, 40, -110, 80, '#E8E4FF'); cap(130, 110, 40, 110, 80, '#E8E4FF'); cap(130, -110, 150, -110, 80, '#F0264E'); cap(130, 110, 150, 110, 80, '#F0264E');
      c.font = '800 44px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2A0A5E'; c.save(); c.scale(sd, 1); c.fillText('N', sd * 40, -110); c.fillText('S', sd * 40, 110); c.restore();
      circle(c, 250, 0, 70); c.fillStyle = '#FFC928'; c.fill(); circle(c, 225, -48, 30); c.fill(); circle(c, 238, -20, 16); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.restore(); });
    for (let k = 0; k < 4; k++) { const ph = (t * 1.6 + k / 4) % 1; c.save(); c.globalAlpha = (1 - ph) * .7; c.beginPath(); c.ellipse(540, 790, 40 + ph * 120, 20 + ph * 40, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = '#FF7AE0'; c.stroke(); c.restore(); }
    bubble(540, 520, ['Nope.'], vis(t, l(3) + 1.2, l(4)), [0, 1]);
  }
  if (t >= l(4) - .2) { // the wall: a proton rolls up the barrier and back down
    barrier(fin(t, l(4) - .2, .4)); const u = ((t - l(4)) / 2.2) % 1, xb = 120 + 330 * Math.sin(u * Math.PI);
    proton(xb, barY(xb) - 44, 40); pill(540, 215, 'Not fast enough', '#F0264E', 48, vis(t, l(4) + .4, e + .5));
  }
}
function shotTunnel(t) {
  plasmaBg(t);
  const l = i => LT('tunnel', i), e = SE('tunnel');
  if (t < l(3)) { barrier(1);
    const k = fin(t, l(1), .6), u = clamp((t - l(2) - .6) / 1.4); // proton becomes a fuzzy wave, then shows up on the far side
    const x = t < l(2) + .6 ? 120 + 330 * Math.sin(((t - l(0)) / 2.2 % 1) * Math.PI) * (1 - k) + 150 * k : lerp(270, 820, easeIO(u));
    const y = barY(x) - 44, through = u > 0 && u < 1;
    if (k > 0) for (let i = 0; i < 4; i++) { const ph = (t * 1.2 + i / 4) % 1; c.save(); c.globalAlpha = k * (1 - ph) * .6; circle(c, x, y, 50 + ph * 110); c.lineWidth = 6; c.strokeStyle = '#FFB0C0'; c.stroke(); c.restore(); }
    c.save(); c.globalAlpha = through ? .35 + .65 * Math.abs(u - .5) * 2 : 1; proton(x, through ? lerp(barY(270) - 44, barY(820) - 44, u) + Math.sin(u * Math.PI) * 60 : y, 40); c.restore();
    if (t > l(2) + .6) { proton(900, barY(900) - 44, 40); }
    pill(540, 215, 'Quantum physics', '#5B2BE8', 50, vis(t, l(0) + .2, l(1)));
    pill(540, 215, 'Particles act like waves', '#2A33E0', 44, vis(t, l(1) + .2, l(2)));
    pill(540, 215, 'Quantum tunnelling', '#F01FB8', 50, vis(t, Wd('tunnel', /tunnelling/), l(3) + .3));
  } else { // the strong force snaps them together; then a field of stars
    const kz = fin(t, l(3), .5), snap = fin(t, l(3) + .8, .35), d = lerp(140, 44, snap);
    if (t < l(4)) { radial(540, 900, 300 * snap, 'rgba(255,240,160,.6)'); proton(540 - d, 900, 52); proton(540 + d, 900, 52); if (snap > 0) { cap(540 - d + 40, 900, 540 + d - 40, 900, 30 * snap, 'rgba(255,240,160,.9)'); }
      pill(540, 215, 'Strong nuclear force', '#FF8F1F', 46, vis(t, l(3) + .6, l(4))); }
    else { const ks = fin(t, l(4), .6); c.save(); c.globalAlpha = ks; fillBg(['#050420', '#120A4E', '#2C1070']); screen(() => starField(t)); c.restore();
      for (let i = 0; i < 9; i++) { const R = rng(140 + i), x = 120 + R() * 840, y = 300 + R() * 1000, on = fin(t, l(4) + .3 + i * .15, .3) * ks; if (on > 0) sunR(x, y, 18 + R() * 30, t, { k: R() < .3 ? -.6 : R() < .5 ? .6 : 0, corona: 1, rot: 0 }); }
      pill(540, 215, 'No tunnelling, no starlight', '#2A33E0', 44, vis(t, l(4) + .4, e + .5)); }
  }
}

// ---------- step1: proton + proton -> deuterium (a proton turns into a neutron) ----------
function shotStep1(t) {
  plasmaBg(t);
  const l = i => LT('step1', i), e = SE('step1');
  if (t < l(2)) { const u = fin(t, l(1) + .4, .6), flip = clamp((t - l(1) - 1.4) / .5), d = lerp(160, 44, u);
    proton(540 - d, 900, 52); if (flip < 1) proton(540 + d, 900, 52); if (flip > 0) { c.save(); c.globalAlpha = flip; neutron(540 + d, 900, 52); c.restore(); }
    if (flip > 0) { const f = clamp((t - l(1) - 1.6) / 2.2); positron(540 + d + f * 380, 900 - f * 520, 18); neutrino(540 + d + f * 520, 900 + f * 420, 1, .8, 1); }
    pill(540, 215, 'Proton → neutron', '#5B2BE8', 48, vis(t, l(1) + 1.2, l(2)));
    pill(820, 300, 'positron', '#18A8E8', 38, vis(t, l(1) + 2.3, l(2))); pill(820, 1340, 'neutrino', '#9A6BFF', 38, vis(t, l(1) + 2.6, l(2)));
    pill(540, 215, 'Almost never works', '#F0264E', 48, vis(t, l(0) + .2, l(1)));
  } else if (t < l(3)) { // waiting: a lonely proton and a clock that runs for billions of years
    proton(540, 900, 70); const g = clamp((t - l(2) - .3) / 2.4);
    c.save(); c.translate(540, 560); gauge(0, 0, 170, g * .95, `${(g * 9).toFixed(1)} bn yrs`); c.restore();
    pill(540, 215, 'Average wait', '#2A33E0', 46, pop(t, l(2) + .2)); bubble(720, 760, ['…'], pop(t, l(2) + 1.2), [-.3, 1]);
  } else if (t < l(4)) { // an unimaginable crowd of protons
    const z = 1 - .7 * fin(t, l(3), 2.5); for (let i = 0; i < 260; i++) { const R = rng(1000 + i), x = 540 + (R() - .5) * 1900 * z * (1 + R()), y = 900 + (R() - .5) * 2600 * z * (1 + R()), r = 40 * z + 6; if (x < -60 || x > 1140 || y < -60 || y > 1980) continue; proton(x, y, r); }
    proton(540, 900, 70 * z + 12); pill(540, 215, 'Unimaginably many protons', '#F0264E', 46, pop(t, l(3) + .2));
  } else if (t < l(5)) { // a compost heap makes about as much heat per cubic metre as the core
    screen(() => meadow(t, 0, { mid: gy => { const hx = WIDEF ? 700 : 360, hy = gy(hx) + 60; const hk = WIDEF ? .8 : 1; c.save(); c.translate(hx, hy); c.scale(hk, hk); c.translate(-hx, -hy); c.beginPath(); c.ellipse(hx, hy, 230, 140, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#6B3A1F'; c.fill(); c.save(); c.beginPath(); c.ellipse(hx, hy, 230, 140, 0, Math.PI, 0); c.clip(); texFill('#2A1408', .3, 1); [[-120, -40, '#7FB04A'], [40, -90, '#E89A2E'], [120, -30, '#C8401A'], [-30, -20, '#5E9A2E']].forEach(([dx, dy, col]) => { ellipse(c, hx + dx, hy + dy, 46, 22, .4); c.fillStyle = col; c.fill(); }); c.restore();
      for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI) * .6; circle(c, hx - 60 + i * 60 + Math.sin(t + i) * 20, hy - 160 - ph * 200, 30 + ph * 30); c.fillStyle = '#fff'; c.fill(); c.restore(); } c.restore();
      const mx = WIDEF ? 1180 : 780; mittsR({ x: mx, y: gy(mx) + 60, s: WPs(560), t, light: -1, eyes: 'wide', mouth: 'o', look: [-1, 0] }); } }));
    pill(540, 215, 'Same heat per m³', '#2A33E0', 46, pop(t, l(4) + .4)); pill(540, 330, '≈ 280 watts', '#FF8F1F', 44, pop(t, l(4) + 1.2));
    c.save(); c.translate(820, 640); const k = pop(t, l(4) + 2); c.scale(k, k); radial(0, 0, 150, 'rgba(255,220,120,.8)'); circle(c, 0, 0, 80); c.fillStyle = '#FFF3A0'; c.fill(); c.restore(); pill(820, 790, 'Sun core', '#FF8F1F', 36, pop(t, l(4) + 2.2));
  } else { spaceS(t, 540, 960); sunR(540, 960, 400, t, { cut: 1, prom: 1 }); const [cx, cy] = cutPt(540, 960, 400, .12); leader(cx, cy, 820, 470, fin(t, l(5) + .3, .4)); pill(820, 430, 'The core: enormous', '#FF8F1F', 42, pop(t, l(5) + .5)); }
}

// ---------- chain: deuterium -> helium-3 -> helium-4 ----------
function shotChain(t) {
  plasmaBg(t);
  const l = i => LT('chain', i), e = SE('chain');
  if (t < l(1)) { nucleus(540, 900, ['p', 'n'], 46); pill(540, 215, 'Deuterium', '#2A33E0', 52, pop(t, l(0) + .4)); pill(540, 1180, '"heavy hydrogen"', '#5B2BE8', 40, pop(t, l(0) + 1.4)); }
  else if (t < l(2)) { const u = fin(t, l(1) + .2, .8), hit = clamp((t - l(1) - 1) / 1.6); if (hit <= 0) { nucleus(540, 900, ['p', 'n'], 46); proton(lerp(1000, 640, u), lerp(500, 820, u), 46); }
    else { nucleus(540, 900, ['p', 'n', 'p'], 46); photonWave(600, 860, 600 + hit * 420, 860 - hit * 520, t, '255,236,120', 16, 40, 8); }
    pill(540, 215, 'Helium-3', '#2A33E0', 52, pop(t, l(1) + 1.1)); pill(860, 300, 'gamma ray', '#FF8F1F', 40, pop(t, l(1) + 1.6)); }
  else if (t < l(3)) { const u = fin(t, l(2) + .2, 1), hit = clamp((t - l(2) - 1.3) / 1.4);
    if (hit <= 0) { nucleus(lerp(160, 410, u), 900, ['p', 'n', 'p'], 40); nucleus(lerp(920, 670, u), 900, ['p', 'n', 'p'], 40); }
    else { nucleus(540, 900, ['p', 'n', 'n', 'p'], 44); proton(540 - hit * 420, 900 - hit * 330, 40); proton(540 + hit * 420, 900 + hit * 330, 40); radial(540, 900, 260 * (1 - hit), 'rgba(255,240,170,.8)'); }
    pill(540, 215, 'Helium-4', '#2A33E0', 52, pop(t, l(2) + 1.5)); }
  else { // summary: 4 protons -> 1 helium nucleus
    const k = fin(t, l(3), .4); [0, 1, 2, 3].forEach(i => { c.save(); const kk = pop(t, l(3) + i * .15); c.translate(130 + i * 90, 900); c.scale(kk, kk); proton(0, 0, 38); c.restore(); });
    if (pop(t, l(3) + .9) > 0) { cap(520, 900, 610, 900, 12, '#fff'); c.beginPath(); c.moveTo(640, 900); c.lineTo(606, 876); c.lineTo(606, 924); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.save(); const kk = pop(t, l(3) + 1.1); c.translate(800, 900); c.scale(kk, kk); nucleus(0, 0, ['p', 'n', 'n', 'p'], 40); c.restore(); }
    pill(540, 215, 'Proton–proton chain', '#F01FB8', 48, pop(t, Wd('chain', /chain/) - .2));
    if (t >= l(4)) { pill(540, 1180, '≈ 99% of the Sun\'s energy', '#FF8F1F', 46, pop(t, l(4) + .6)); }
  }
}

// ---------- emc2: the missing mass ----------
function balance(t, tilt, kL, kR) {   // a round-pan balance: a capsule beam on a post
  c.save(); c.translate(540, 1000); radial(0, -120, 520, 'rgba(255,220,140,.18)');
  cap(0, 300, 0, -40, 40, '#B9B2F0'); ellipse(c, 0, 310, 160, 36); c.fillStyle = '#8A7FD8'; c.fill(); circle(c, 0, -40, 30); c.fillStyle = '#EDEAFF'; c.fill();
  c.rotate(tilt); cap(-360, -40, 360, -40, 26, '#EDEAFF');
  [[-360, kL], [360, kR]].forEach(([px, draw]) => { c.save(); c.translate(px, -40); c.rotate(-tilt); cap(0, 0, -80, 140, 6, 'rgba(255,255,255,.7)'); cap(0, 0, 80, 140, 6, 'rgba(255,255,255,.7)');
    c.beginPath(); c.ellipse(0, 150, 150, 60, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#B9B2F0'; c.fill(); ellipse(c, 0, 150, 150, 18); c.fillStyle = '#EDEAFF'; c.fill(); draw(); c.restore(); });
  c.restore();
}
function whale(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 1.4) * .05);
  ellipse(c, 0, 0, 160, 60); c.fillStyle = '#3A6AD8'; c.fill(); ellipse(c, 10, 22, 120, 30); c.fillStyle = '#A8C8FF'; c.fill();
  c.beginPath(); c.moveTo(-150, -6); c.quadraticCurveTo(-210, -40 + Math.sin(t * 3) * 12, -240, -70 + Math.sin(t * 3) * 14); c.quadraticCurveTo(-210, -10, -240, 50 + Math.sin(t * 3) * 10); c.quadraticCurveTo(-200, 20, -150, 10); c.closePath(); c.fillStyle = '#3A6AD8'; c.fill();
  circle(c, 110, -16, 9); c.fillStyle = '#1A1470'; c.fill(); circle(c, 107, -19, 3); c.fillStyle = '#fff'; c.fill(); c.restore(); }
function shotEmc2(t) {
  spaceS(t, 540, 900);
  const l = i => LT('emc2', i), e = SE('emc2');
  if (t < l(3)) { const w = fin(t, l(1) + 1.2, 1.2), tilt = -.08 * w;
    balance(t, tilt, () => [[-50, 40], [50, 40], [-50, -40], [50, -40]].forEach(([dx, dy]) => proton(dx, 110 + dy * .9, 34)), () => nucleus(0, 100, ['p', 'n', 'n', 'p'], 30));
    pill(540, 215, 'Now weigh them', '#2A33E0', 46, vis(t, l(1), l(2))); pill(800, 560, '0.7% lighter', '#F01FB8', 46, vis(t, l(1) + 2.4, l(2) + .4));
    if (t >= l(2)) { const k = pop(t, l(2) + .2); gradText('E = mc²', 540, 520, 180, ['#FFE84A', '#FF8A2A', '#F02AC8'], 14, '#5A1AA8', 800, k); pill(540, 215, 'Missing mass → energy', '#2A33E0', 46, k); radial(760, 820, 200 * fin(t, l(2) + .4, .6), 'rgba(255,240,170,.6)'); } }
  else if (t < l(4)) { const g = clamp((t - l(3) - .2) / 1.6); gradText('E = mc²', 540, 520, 180, ['#FFE84A', '#FF8A2A', '#F02AC8'], 14, '#5A1AA8', 800, 1);
    c.save(); c.translate(540, 980); gauge(0, 0, 190, g * .9, `${num(300000 * g)} km/s`); c.restore(); pill(540, 1180, 'c = the speed of light', '#2A33E0', 44, pop(t, l(3) + .4)); pill(540, 1280, 'squared!', '#F01FB8', 44, pop(t, l(3) + 1.6)); }
  else { const kSun = fin(t, l(4), .5); sunR(540, 760, 280, t, { prom: 1 });
    const mt = 600 * clamp((t - l(4) - .3) / 2); pill(540, 215, 'Every second', '#2A33E0', 46, pop(t, l(4) + .2)); pill(540, 1120, `${num(mt)} million tonnes of H`, '#F0264E', 42, vis(t, l(4) + .4, l(5) + .2));
    if (t >= l(5)) { pill(540, 1120, '≈ 4 million tonnes → energy', '#FF8F1F', 42, pop(t, l(5) + .2)); radial(540, 760, 520 * (1 + .1 * Math.sin(t * 4)), 'rgba(255,240,180,.25)'); }
    if (t >= l(6)) for (let i = 0; i < 7; i++) { const u = clamp((t - l(6) - .2 - i * .2) / 3.2); if (u <= 0) continue; whale(lerp(-260, 1340, (u + i * .13) % 1.2), 1280 + (i % 3) * 140 - Math.sin(u * 6 + i) * 30, .55 + (i % 2) * .15, t + i); }
    if (t >= l(6)) pill(540, 215, 'Tens of thousands of blue whales', '#2A33E0', 40, pop(t, l(6) + .3)); }
}

// ---------- neutrino: straight out, through everything ----------
function superK(t, flash) {   // a giant round-ended tank of water deep underground, walls lined with golden light sensors
  fillBg(['#3A2A1E', '#2A1E16', '#1A120E']); screen(() => {
  for (let i = 0; i < 7; i++) { const y0 = (120 + i * 260) * SYp; c.beginPath(); c.moveTo(-20, y0); for (let x = -20; x <= W + 60; x += 60) c.lineTo(x, y0 + Math.sin(x / 160 + i) * 20); c.lineTo(W + 60, H + 40); c.lineTo(-20, H + 40); c.closePath(); c.fillStyle = ['#5A3A26', '#4A3020', '#6A4630', '#3E281C', '#563828', '#46301F', '#38241A'][i]; c.fill(); }
  texFill('#000000', .25, 1.1); texFill('#C89A70', .12, 1.6); });
  rrect(c, 140, 380, 800, 1120, 400); c.fillStyle = '#0A2A6A'; c.fill();
  c.save(); rrect(c, 140, 380, 800, 1120, 400); c.clip(); const g = c.createLinearGradient(0, 380, 0, 1500); g.addColorStop(0, '#1A4AA8'); g.addColorStop(1, '#06184A'); c.fillStyle = g; c.fillRect(140, 380, 800, 1120);
  for (let yy = 430; yy < 1480; yy += 52) for (let xx = 170; xx < 930; xx += 52) { const ed = Math.min(xx - 140, 940 - xx, yy - 380, 1500 - yy); if (ed > 90) continue; circle(c, xx, yy, 20); c.fillStyle = '#C8902A'; c.fill(); circle(c, xx - 5, yy - 5, 8); c.fillStyle = 'rgba(255,230,150,.7)'; c.fill(); }
  if (flash > 0) { c.save(); c.globalAlpha = flash; c.beginPath(); c.ellipse(560, 900, 210, 120, -.3, 0, TAU); c.lineWidth = 24; c.strokeStyle = 'rgba(120,220,255,.9)'; c.shadowColor = '#7FE0FF'; c.shadowBlur = 40; c.stroke(); c.restore(); }
  c.restore(); rrect(c, 140, 380, 800, 1120, 400); c.lineWidth = 16; c.strokeStyle = '#8A9AB8'; c.stroke();
}
function shotNeutrino(t) {
  const l = i => LT('neutrino', i), e = SE('neutrino');
  if (t < l(2)) { spaceS(t, 540, 960, { sun: 0 }); sunR(-60, 900, 420, t, { prom: 1 }); earthR(900, 900, 90, -20 - t * 4);
    const k = fin(t, l(0) + .3, .5); for (let i = 0; i < 16; i++) { const R = rng(70 + i), ph = ((t * .4 + R()) % 1), y = 520 + R() * 760; neutrino(lerp(360, 1180, ph), y + (R() - .5) * 40, 1, 0, k); }
    pill(540, 215, 'Neutrinos', '#9A6BFF', 52, vis(t, l(0) + .4, l(2)));
    const tm = clamp((t - l(1) - .8) / 3); pill(900, 1110, `${Math.floor(tm * 8)} min ${String(Math.round((tm * 8 % 1) * 60)).padStart(2, '0')} s`, '#FF8F1F', 40, vis(t, l(1) + .8, l(2)));
  } else if (t < l(3)) { // ...through Mitts on the beach
    screen(() => beach(t, Math.PI * 1.4, { towel: true, top: true, mid: (sh, sun) => { mittsR({ x: WPx(540), y: WPy(1668), s: WPs(760), t, sun, light: -1, eyes: 'open', mouth: 'flat', look: [-.6, -.2] }); biscuitR({ x: WPx(880), y: WPy(1668), s: WPs(280), t, sun, flip: -1 }); } }));
    for (let i = 0; i < 30; i++) { const R = rng(170 + i), ph = ((t * .9 + R()) % 1), y = 700 + R() * 900; neutrino(lerp(-120, 1200, ph), y, 1, .05, .8); }
    pill(540, 215, '60,000,000,000', '#9A6BFF', 54, pop(t, l(2) + .4)); pill(540, 320, 'per cm² · per second', '#2A33E0', 40, pop(t, l(2) + 1.2));
    bubble(380, 760, ['I don\'t feel', 'a thing.'], pop(t, l(2) + 2.4), [.2, 1]);
  } else { const fl = t >= l(4) ? Math.max(0, Math.sin((t - l(4)) * 2.2)) * fin(t, l(4) + .8, .2) : 0; superK(t, fl);
    for (let i = 0; i < 10; i++) { const R = rng(270 + i), ph = ((t * .5 + R()) % 1); neutrino(lerp(-80, 1160, ph), 300 + R() * 1400, 1, .3, .7); }
    pill(540, 215, 'Super-Kamiokande, Japan', '#2A33E0', 42, pop(t, l(3) + .4)); pill(540, 1620, '50,000 tonnes of water', '#18A8E8', 40, vis(t, l(3) + 1.6, l(4)));
    pill(540, 1620, 'A flash of light!', '#F01FB8', 44, pop(t, l(4) + 1)); }
}

// ---------- walk: the photon's random walk ----------
const WALK = (() => { const R = rng(2024), P = [[540, 960]]; for (let i = 0; i < 300; i++) { const [x, y] = P[P.length - 1], a = R() * TAU, d = 40 + R() * 70; P.push([clamp(x + Math.cos(a) * d + (540 - x) * .02, 120, 960), clamp(y + Math.sin(a) * d - 3 + (900 - y) * .02, 360, 1300)]); } return P; })();
function shotWalk(t) {
  const l = i => LT('walk', i), e = SE('walk');
  if (t < l(1)) { spaceS(t, 540, 960); sunR(540, 960, 400, t, { cut: 1, prom: 1 }); const [cx, cy] = cutPt(540, 960, 400, .47); leader(cx, cy, 860, 420, fin(t, l(0) + 1, .4)); pill(860, 380, 'Radiative zone', '#FF8F1F', 44, pop(t, l(0) + 1.2));
    photonWave(540, 960, ...cutPt(540, 960, 400, .23), t, '200,150,255', 10, 26, 6); return; }
  denseBg(t);
  const n = Math.min(WALK.length - 1, Math.floor(clamp((t - l(1)) / (e - l(1) - .6)) * 300)), u = n / 300;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); WALK.slice(0, n + 1).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); c.restore();
  const col = rgbS(mixA('#B48CFF', '#FFE070', u)).replace('rgb(', '').replace(')', ''), [x1, y1] = WALK[Math.max(0, n - 1)], [x2, y2] = WALK[n];
  for (let i = 0; i < Math.min(n, 30); i++) { const [ax, ay] = WALK[n - i]; circle(c, ax, ay, 8); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); }
  photonWave(x1, y1, x2, y2, t, col, 9, 20, 6); radial(x2, y2, 90, `rgba(${col},.7)`);
  pill(540, 215, 'Absorbed. Re-emitted. Again.', '#2A33E0', 42, vis(t, l(2) + .2, l(4)));
  if (t >= l(3) && t < l(4)) { cap(140, 1500, 940, 1500, 6, 'rgba(255,255,255,.8)'); photonWave(140, 1500, lerp(140, 940, ((t - l(3)) * 1.2) % 1), 1500, t, '255,240,170', 8, 22, 5); pill(540, 1600, 'Straight line: ~1 second', '#FF8F1F', 40, pop(t, l(3) + .3)); }
  pill(540, 215, 'Gamma rays → gentler light', '#F01FB8', 40, vis(t, l(4) + .2, l(5)));
  if (t >= l(5)) { const g = clamp((t - l(5) - .4) / 2.4); c.save(); c.translate(540, 1560); gauge(0, 0, 170, g * .95, `${num(10000 + 160000 * g)} yrs`); c.restore(); pill(540, 215, '10,000 – 170,000 years', '#FF8F1F', 44, pop(t, l(5) + .4)); }
}

// ---------- convect: the Sun boils ----------
const GRAN = (() => { const R = rng(31337), P = []; for (let y = -60; y < Math.max(H, 1920) + 120; y += 120) for (let x = -60; x < Math.max(W, 1080) + 120; x += 120) P.push([x + (R() - .5) * 70 + ((y / 120) % 2) * 60, y + (R() - .5) * 70, 58 + R() * 22, R() * 6]); return P; })();
function granules(t, a = 1) { screen(() => granules0(t, a)); }
function granules0(t, a = 1) {
  fillBg(['#8A2A08', '#A63A0C', '#8A2A08']);
  GRAN.forEach(([x, y, r, ph]) => { const b = .5 + .5 * Math.sin(t * .6 + ph), rr = r * (.92 + .08 * Math.sin(t * .8 + ph * 2));
    c.beginPath(); for (let k = 0; k < 8; k++) { const an = k / 8 * TAU, w = rr * (1 + .12 * Math.sin(ph * 3 + k * 1.7 + t * .3)); k ? c.lineTo(x + Math.cos(an) * w, y + Math.sin(an) * w) : c.moveTo(x + Math.cos(an) * w, y + Math.sin(an) * w); } c.closePath();
    const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgb(255,${Math.round(225 + 25 * b)},${Math.round(120 + 60 * b)})`); g.addColorStop(1, '#F07A1E'); c.fillStyle = g; c.fill(); });
  texFill('#5A1A00', .18, 1);
}
function shotConvect(t) {
  const l = i => LT('convect', i), e = SE('convect');
  if (t < l(3)) { // a slice through the outer Sun: the convection zone's rolling cells under the surface
    spaceS(t, 540, 400, { sun: 0, rocks: 0 }); const cx = 540, cy = 2700, R0 = 2000, rz = R0 * .7;
    c.beginPath(); c.arc(cx, cy, R0, 0, TAU); c.fillStyle = '#E0601A'; c.fill(); radial(cx, cy - R0, 500, 'rgba(255,200,90,.4)');
    c.beginPath(); c.arc(cx, cy, rz, 0, TAU); c.fillStyle = '#FF9A2E'; c.fill(); c.save(); c.beginPath(); c.arc(cx, cy, rz, 0, TAU); c.clip(); texFill('#FFE0A0', .2, 1.2); c.restore();
    c.save(); c.beginPath(); c.arc(cx, cy, R0, 0, TAU); c.arc(cx, cy, rz, 0, TAU, true); c.clip(); texFill('#5A1000', .2, 1);
    for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * .11, rc = (R0 + rz) / 2, x = cx + Math.cos(a) * rc, y = cy + Math.sin(a) * rc, dir = i % 2 ? 1 : -1, rr = (R0 - rz) * .42;
      for (let k = 0; k < 6; k++) { const an = t * .9 * dir + k / 6 * TAU, bx = x + Math.cos(an) * rr * .7, by = y + Math.sin(an) * rr * .7, hot = .5 + .5 * Math.sin(an + (dir > 0 ? 0 : Math.PI) - a);
        circle(c, bx, by, rr * .22); c.fillStyle = `rgba(255,${Math.round(150 + 90 * hot)},${Math.round(60 + 80 * hot)},.85)`; c.fill(); }
      c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, rr * .7, 0, TAU * .8); c.lineWidth = 8; c.strokeStyle = 'rgba(255,240,200,.45)'; c.stroke(); c.restore(); }
    c.restore();
    c.beginPath(); c.arc(cx, cy, R0, Math.PI * 1.2, Math.PI * 1.8); c.lineWidth = 14; c.strokeStyle = '#FFD86A'; c.stroke();
    pill(540, 215, 'Convection zone', '#FF8F1F', 50, pop(t, l(0) + .3)); pill(540, 330, 'outer 30%', '#2A33E0', 40, pop(t, l(0) + 1.2));
    bubble(780, 1500, ['It\'s boiling!'], vis(t, l(1) + 1.6, l(3)), [-.2, -1]);
    pill(540, 215, 'Rise · cool · sink', '#2A33E0', 46, vis(t, l(2) + .2, l(3)));
  } else { granules(t); pill(540, 215, 'Granules', '#FF8F1F', 50, pop(t, l(3) + .3)); pill(540, 330, '~1,000 km wide · ~10 min', '#2A33E0', 40, pop(t, l(3) + 2));
    if (t >= l(4)) { const k = pop(t, l(4) + .4); c.save(); c.translate(800, 1640); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 200, 130, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#5B2BE8'; c.fill(); ellipse(c, 0, 0, 200, 46); c.fillStyle = '#F4F1FF'; c.fill();
      for (let i = 0; i < 16; i++) { const R = rng(500 + i); ellipse(c, (R() - .5) * 320, (R() - .5) * 60 - Math.abs(Math.sin(t * 6 + i)) * 10, 14, 7, R() * 3); c.fillStyle = '#FFFFFF'; c.fill(); }
      cap(-200, 0, -250, -20, 22, '#3A1A9A'); cap(200, 0, 250, -20, 22, '#3A1A9A'); c.restore(); pill(800, 1460, 'Boiling rice', '#5B2BE8', 38, k); } }
}

// ---------- surface: the photosphere, then 8 minutes to Earth ----------
function shotSurface(t) {
  const l = i => LT('surface', i), e = SE('surface');
  if (t < l(3)) { spaceS(t, 540, 1700, { sun: 0 }); sunR(540, 1880, 980, t, { prom: 1, spots: 1, rot: t * 2 });
    const esc = fin(t, l(2), .5); for (let i = 0; i < 9; i++) { const R = rng(910 + i), ph = ((t * .5 + R()) % 1), x0 = 140 + R() * 800; photonWave(x0, 960 + (1 - Math.abs(x0 - 540) / 540) * -60 + 40, x0 + (x0 - 540) * .3 * ph, 900 - ph * 760, t, '255,240,170', 8, 26, 5, esc * (1 - ph)); }
    pill(540, 215, 'Photosphere', '#FF8F1F', 52, pop(t, l(0) + .4));
    const kg = vis(t, l(1), l(2) + .2); if (kg > .001) { c.save(); c.translate(540, 520); c.scale(kg, kg); gauge(0, 0, 170, .35, '5,500 °C'); c.restore(); pill(540, 700, 'core: 15,000,000 °C', '#5B2BE8', 38, kg); }
    pill(540, 215, 'Light escapes!', '#F01FB8', 48, vis(t, l(2) + .3, l(3)));
  } else { spaceS(t, 540, 960, { sun: 0 }); sunR(-90, 960, 360, t, { prom: 1 }); earthR(930, 960, 70, -30 - t * 5);
    const tt = clamp((t - l(3) - .4) / Math.max(1, (l(4) - l(3)) - .8)), bx = lerp(280, 860, tt);
    const g = c.createLinearGradient(280, 0, bx, 0); g.addColorStop(0, 'rgba(255,230,140,0)'); g.addColorStop(1, 'rgba(255,240,180,.9)'); if (tt > 0) cap(280, 960, bx, 960, 26, g); photonWave(Math.max(280, bx - 120), 960, bx, 960, t, '255,240,170', 10, 30, 6, tt > 0 && tt < 1 ? 1 : 0);
    const secs = tt * 500; pill(540, 760, `${Math.floor(secs / 60)} min ${String(Math.floor(secs % 60)).padStart(2, '0')} s`, '#FF8F1F', 54, vis(t, l(3) + .3, e + .5)); pill(540, 1180, '150,000,000 km', '#2A33E0', 44, vis(t, l(3) + .8, e + .5));
    if (t >= l(4)) bubble(900, 760, ['Old news!'], pop(t, l(4) + 1), [.1, 1]); }
}

// ---------- spectrum: infrared, visible, ultraviolet ----------
const RAIN = ['#FF2A4A', '#FF8A1F', '#FFE24A', '#4CD964', '#2AA8FF', '#5B5BFF', '#B04AFF'];
function shotSpectrum(t) {
  spaceS(t, 540, 960, { sun: 0 });
  const l = i => LT('spectrum', i), e = SE('spectrum');
  if (t < l(2)) { // white light into a prism fans out; above it, how much energy sunlight carries at each wavelength
    sunR(90, 900, 150, t, {}); const k = fin(t, l(0) + .3, .6); cap(200, 960, 400, 1050, 26 * k, 'rgba(255,255,255,.95)');
    c.beginPath(); c.moveTo(420, 930); c.lineTo(560, 1170); c.lineTo(280, 1170); c.closePath(); c.fillStyle = 'rgba(200,230,255,.5)'; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineJoin = 'round'; c.stroke();
    RAIN.forEach((col, i) => { const a = .05 + i * .06; c.save(); c.globalAlpha = k; c.beginPath(); c.moveTo(500, 1080); c.lineTo(500 + Math.cos(a) * 600 * k, 1080 + Math.sin(a) * 600 * k); c.lineTo(500 + Math.cos(a + .06) * 600 * k, 1080 + Math.sin(a + .06) * 600 * k); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); });
    // Planck curve for a 5,772 K surface, 200-2,500 nm; the visible band (380-750 nm) filled with its colours
    const kc = fin(t, l(0) + .8, 1.2), X0 = 150, X1 = 930, BY = 700, HT = 330, lam = u => 200 + u * 2300, B = L => { const m = L * 1e-9; return 1 / (Math.pow(m, 5) * (Math.exp(1.4388e-2 / (m * 5772)) - 1)); }, BMAX = B(502);
    const px = u => lerp(X0, X1, u), py = u => BY - B(lam(u)) / BMAX * HT, N = 120;
    if (kc > 0) { c.save(); c.globalAlpha = kc; cap(X0, BY, X1, BY, 4, 'rgba(255,255,255,.4)');
      const vg = c.createLinearGradient(px((380 - 200) / 2300), 0, px((750 - 200) / 2300), 0); [...RAIN].reverse().forEach((col, i) => vg.addColorStop(i / 6, col));
      c.beginPath(); c.moveTo(px((380 - 200) / 2300), BY); for (let i = 0; i <= N; i++) { const u = i / N, L = lam(u); if (L >= 380 && L <= 750) c.lineTo(px(u), py(u)); } c.lineTo(px((750 - 200) / 2300), BY); c.closePath(); c.fillStyle = vg; c.globalAlpha = kc * .8; c.fill(); c.globalAlpha = kc;
      c.beginPath(); for (let i = 0; i <= N * kc; i++) { const u = i / N; i ? c.lineTo(px(u), py(u)) : c.moveTo(px(u), py(u)); } c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#FFFFFF'; c.stroke(); c.restore(); }
    pill(250, BY + 50, 'Ultraviolet', '#9A4BFF', 36, pop(t, Wd('spectrum', /ultraviolet/))); pill(780, BY - 60, 'Infrared', '#F0264E', 38, pop(t, Wd('spectrum', /infrared/)));
    pill(540, 215, 'Sunlight', '#2A33E0', 50, vis(t, l(0) + .3, l(1)));
    if (t >= l(1)) { pill(400, 300, 'Mostly visible light', '#2A33E0', 44, pop(t, l(1) + .3)); }
  } else { // a white Sun, a yellow-looking Sun
    const half = fin(t, l(2) + 1, .6); sunR(540, 900, 320, t, { k: -.85, prom: 0 }); if (half > 0) { c.save(); c.beginPath(); c.rect(540, -600, 1400 * half, 3200); c.clip(); sunR(540, 900, 320, t, {}); c.restore(); cap(540, 520, 540, 1280, 8 * half, 'rgba(255,255,255,.9)'); }
    pill(330, 215, 'In space', '#2A33E0', 44, pop(t, l(2) + .3)); pill(760, 215, 'Through our air', '#FF8F1F', 44, pop(t, l(2) + 1.2));
    if (t >= l(3)) { const k = pop(t, l(3) + .3); c.save(); c.translate(540, 1620); c.scale(k, k); ellipse(c, 0, 0, 200, 120); c.fillStyle = '#FFFFFF'; c.fill(); circle(c, 0, 0, 90); c.fillStyle = '#3A9AF5'; c.fill(); circle(c, 0, 0, 48); c.fillStyle = '#1A1050'; c.fill(); circle(c, -26, -28, 20); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  }
}

// ---------- magnetic: loops, sunspots, flares, corona, solar wind, auroras ----------
function magLoop(x1, x2, base, h, t, twist, col = '255,120,60') { c.save(); c.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const o = (k - 1) * 18 * twist * Math.sin(t * 2 + k), hh = h * (1 - k * .12); c.beginPath(); c.moveTo(x1 + o, base); c.bezierCurveTo(x1 + o, base - hh, x2 - o, base - hh, x2 - o, base); c.lineWidth = 10 - k * 2; c.strokeStyle = `rgba(${col},${.8 - k * .2})`; c.shadowColor = `rgb(${col})`; c.shadowBlur = 24; c.stroke(); }
  c.restore(); }
function shotMagnetic(t) {
  const l = i => LT('magnetic', i), e = SE('magnetic');
  if (t < l(4)) { spaceS(t, 540, 1500, { sun: 0 }); sunR(540, 2020, 1150, t, { spots: 1, rot: 10 + t * 2, prom: 0 });
    const tw = fin(t, l(0) + .6, 1.5); [[160, 420, 380], [520, 760, 520], [820, 990, 300]].forEach(([a, b, h], i) => magLoop(a, b, 900 + Math.abs(540 - (a + b) / 2) * .25, h * (.7 + .3 * tw), t + i, tw));
    pill(540, 215, 'Magnetic fields', '#F01FB8', 50, vis(t, l(0) + .3, l(1)));
    if (t >= l(1) && t < l(3)) { pill(540, 215, 'Sunspots', '#2A33E0', 50, pop(t, l(1) + .3)); earthR(800, 1180, 40, 0, { clouds: 0 }); pill(800, 1100, 'Earth, to scale', '#18A8E8', 34, pop(t, Wd('magnetic', /bigger/))); pill(540, 330, '~11-year cycle', '#5B2BE8', 40, pop(t, Wd('magnetic', /eleven/))); }
    if (t >= l(3)) { const f = clamp((t - Wd('magnetic', /snap/)) / .7); if (f > 0) { radial(640, 700, 700 * f, `rgba(255,255,220,${.8 * (1 - f * .6)})`); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = 60 + f * 500; circle(c, 640 + Math.cos(a) * d, 700 + Math.sin(a) * d * .7, 14 * (1 - f) + 4); c.fillStyle = '#FFE8A0'; c.fill(); } }
      pill(540, 215, 'Solar flare', '#F0264E', 52, pop(t, l(3) + .6)); pill(540, 330, '= billions of nuclear bombs', '#FF8F1F', 38, pop(t, l(3) + 2)); }
  } else if (t < l(6)) { spaceS(t, 540, 960, { sun: 0 }); radial(540, 960, 900, 'rgba(160,200,255,.35)'); sunR(540, 960, 300, t, { prom: 1, spots: 1 });
    c.save(); c.translate(540, 960); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * .02, len = 420 + 120 * Math.sin(t + i); c.save(); c.rotate(a); ellipse(c, 300 + len * .3, 0, len * .5, 26); c.fillStyle = 'rgba(200,225,255,.12)'; c.fill(); c.restore(); } c.restore();
    const k = vis(t, l(4) + .3, l(5)); if (k > .001) { c.save(); c.translate(540, 470); c.scale(k, k); gauge(0, 0, 170, .2 + .75 * fin(t, l(4) + .8, 1.4), fin(t, l(4) + .8, 1.4) > .5 ? '1,000,000 °C+' : '5,500 °C'); c.restore(); pill(540, 215, 'The corona', '#2A33E0', 50, k); pill(540, 1360 - 60, 'Why so hot? Still a mystery', '#5B2BE8', 38, pop(t, Wd('magnetic', /Scientists/))); }
    if (t >= l(5)) { for (let i = 0; i < 40; i++) { const R = rng(830 + i), a = R() * TAU, ph = ((t * .35 + R()) % 1), d = 320 + ph * 700; circle(c, 540 + Math.cos(a) * d, 960 + Math.sin(a) * d, 5 + R() * 4); c.fillStyle = `rgba(255,220,150,${1 - ph})`; c.fill(); }
      pill(540, 215, 'Solar wind', '#FF8F1F', 50, pop(t, l(5) + .3)); pill(540, 1300, '> 1,000,000 tonnes per second', '#2A33E0', 38, pop(t, l(5) + 1.4)); }
  } else { // Earth's magnetic field and the auroras
    spaceS(t, 540, 960); const [x, y, r] = [600, 960, 230];
    for (let i = 0; i < 26; i++) { const R = rng(930 + i), ph = ((t * .45 + R()) % 1), yy = 300 + R() * 1320, xx = lerp(-60, 1140, ph); const dy = yy - y, near = Math.abs(dy) < 520 && xx > x - 560 && xx < x + 100; circle(c, xx, near ? y + Math.sign(dy || 1) * Math.max(Math.abs(dy), 560 - (x - xx) * .4) : yy, 6); c.fillStyle = `rgba(255,220,150,${.8 * Math.sin(ph * Math.PI)})`; c.fill(); }
    c.save(); c.lineWidth = 5; for (let k = 1; k <= 4; k++) { const L = r * (1.3 + k * .5); c.beginPath(); for (let a = -Math.PI * .45; a <= Math.PI * .45; a += .04) { const rr = L * Math.cos(a) * Math.cos(a); c.lineTo(x - rr * Math.cos(a) * (1 - .25), y - rr * Math.sin(a)); } c.strokeStyle = `rgba(120,200,255,${.5 - k * .07})`; c.stroke(); c.beginPath(); for (let a = -Math.PI * .45; a <= Math.PI * .45; a += .04) { const rr = L * Math.cos(a) * Math.cos(a) * 1.8; c.lineTo(x + rr * Math.cos(a), y - rr * Math.sin(a)); } c.stroke(); } c.restore();
    earthR(x, y, r, -60 - t * 3, { lat0: 20 });
    [-1, 1].forEach(sd => { for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = .55 + .3 * Math.sin(t * 3 + i); c.beginPath(); c.ellipse(x, y + sd * r * .82, r * (.42 - i * .06), r * .1, 0, 0, TAU); c.lineWidth = 16 - i * 4; c.strokeStyle = i === 1 ? '#FF5AD0' : '#5BFF9A'; c.shadowColor = '#5BFF9A'; c.shadowBlur = 30; c.stroke(); c.restore(); } });
    pill(540, 215, 'Our magnetic shield', '#2A33E0', 46, pop(t, l(6) + .4)); pill(600, 1300, 'Auroras', '#4CD964', 46, pop(t, Wd('magnetic', /auroras/)));
  }
}

// ---------- earth: what the energy does here ----------
function sunflower(x, y, s, t, a = 0) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 1.2 + x) * .03);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -150, 0, -300); c.lineWidth = 16; c.lineCap = 'round'; c.strokeStyle = '#1F8A3A'; c.stroke(); leafR(0, -120, 90, 40, .9, '#27A545', '#1A7A34'); leafR(0, -170, 80, 36, -.9, '#27A545', '#1A7A34');
  c.translate(0, -310); c.rotate(a); for (let i = 0; i < 14; i++) { c.save(); c.rotate(i / 14 * TAU); ellipse(c, 0, -58, 18, 36); c.fillStyle = i % 2 ? '#FFC928' : '#FFD84A'; c.fill(); c.restore(); } circle(c, 0, 0, 40); c.fillStyle = '#6B3A1F'; c.fill(); texFill('#2A1408', .3, .5); c.restore(); }
function shotEarth(t) {
  const l = i => LT('earth', i), e = SE('earth');
  if (t < l(2)) { spaceS(t, 540, 1000, { sun: 0 }); sunR(-160, 420, 420, t, { prom: 1 }); earthR(640, 1000, 300, -40 - t * 4, { sun: [-.85, -.5] });
    const k = fin(t, l(0) + .3, .6); c.save(); c.globalAlpha = .18 * k; c.beginPath(); c.moveTo(150, 330); c.lineTo(340, 690); c.lineTo(340, 1310); c.lineTo(120, 760); c.closePath(); c.fillStyle = '#FFF2C0'; c.fill(); c.restore();
    pill(540, 215, 'Less than 1 billionth', '#2A33E0', 46, vis(t, l(0) + .6, l(1))); if (t >= l(1)) { pill(540, 215, '1.5 hours of sunlight', '#FF8F1F', 46, pop(t, l(1) + .3)); pill(540, 330, '= humanity\'s energy for a year', '#2A33E0', 38, pop(t, l(1) + 1.6)); }
  } else if (t < l(3)) { spaceS(t, 540, 960, { sun: 0 }); sunR(-160, 420, 420, t, {}); earthR(600, 1000, 360, -80 - t * 6, { sun: [-.85, -.5] }); [[400, 820], [720, 1180], [560, 1060]].forEach(([hx, hy], i) => hurricane(hx, hy, 46, -t * 2 - i, pop(t, l(2) + .4 + i * .4)));
    pill(540, 215, 'Weather', '#2A33E0', 50, pop(t, l(2) + .3)); pill(300, 1460, 'Wind', '#18A8E8', 40, pop(t, Wd('earth', /winds/))); pill(540, 1460, 'Rain', '#2A33E0', 40, pop(t, Wd('earth', /rain/))); pill(800, 1460, 'Currents', '#5B2BE8', 40, pop(t, Wd('earth', /currents/)));
  } else if (t < l(4)) { screen(() => meadow(t, 0, { mid: gy => { (WIDEF ? [[300, .8], [520, .65], [1480, .85], [1700, .7]] : [[180, 1.0], [330, .8], [890, 1.1]]).forEach(([fx, s], i) => sunflower(fx, gy(fx) + 40, s, t, t * .1 + i)); const fx = WIDEF ? 1000 : 620;
      mittsR({ x: fx, y: gy(fx) + 50, s: WPs(620), t, light: -1, arms: { L: .3, R: 2.2 }, eyes: fin(t, Wd('earth', /bite/), .3) > .5 ? 'happy' : 'open', mouth: 'smile', hold: (hx, hy) => { circle(c, hx + .02, hy - .07, .07); c.fillStyle = '#F0264E'; c.fill(); cap(hx + .02, hy - .14, hx + .03, hy - .17, .015, '#6B3A1F'); ellipse(c, hx + .05, hy - .16, .03, .014, -.5); c.fillStyle = '#27A545'; c.fill(); circle(c, hx - .01, hy - .09, .018); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); } }); } }));
    pill(540, 215, 'Food = stored sunlight', '#FF8F1F', 46, pop(t, Wd('earth', /stored/)));
  } else { // ancient plants, buried, turned into coal and oil
    screen(() => { fillBg(['#12BDF5', '#6FE8FF']); const g0 = WIDEF ? 330 : 520, LH = WIDEF ? 150 : 260;
    c.fillStyle = '#35C650'; c.fillRect(0, g0 - 30, W, 60);
    ['#8A5A3A', '#6E4A30', '#3A2A26', '#5A3A2A', '#2A1E1A'].forEach((col, i) => { c.beginPath(); c.moveTo(-20, g0 + i * LH); for (let x = -20; x <= W + 60; x += 60) c.lineTo(x, g0 + i * LH + Math.sin(x / 150 + i) * 18); c.lineTo(W + 60, H + 40); c.lineTo(-20, H + 40); c.closePath(); c.fillStyle = col; c.fill(); });
    c.save(); c.beginPath(); c.rect(0, g0, W, H); c.clip(); texFill('#000000', .2, 1.2); c.restore();
    (WIDEF ? [[420, 640], [1300, 700], [880, 560]] : [[260, 1180], [760, 1240]]).forEach(([fx, fy], i) => { c.save(); c.translate(fx, fy); c.rotate(i % 2 ? .4 : -.3); cap(0, 60, 0, -160, 10, '#C8B08A'); for (let k = 0; k < 7; k++) { leafR(0, -k * 26 + 40, 70 - k * 6, 18, 1.2, 'rgba(210,190,150,.8)'); leafR(0, -k * 26 + 40, 70 - k * 6, 18, -1.2, 'rgba(210,190,150,.8)'); } c.restore(); });
    for (let i = 0; i < 16; i++) { const R = rng(1500 + i), x = 140 + R() * (W - 280), y = (WIDEF ? 860 : 1540) + R() * (WIDEF ? 150 : 300); c.beginPath(); c.moveTo(x, y - 30); c.bezierCurveTo(x + 18, y - 8, x + 22, y + 10, x, y + 18); c.bezierCurveTo(x - 22, y + 10, x - 18, y - 8, x, y - 30); c.fillStyle = '#121018'; c.fill(); }
    meadowSkyline(t, g0); });
    pill(540, 215, 'Coal and oil', '#2A33E0', 50, pop(t, l(4) + .4)); pill(300, 1100, 'Ancient ferns', '#4CD964', 38, pop(t, l(4) + 1.4)); pill(760, 1300, 'Oil', '#5B2BE8', 38, pop(t, l(4) + 2.2));
  }
}
function meadowSkyline(t, g0) { sunDisc(WIDEF ? 260 : 160, WIDEF ? 120 : 230, 60, 0, { t }); cloudR(WIDEF ? 1400 : 720, WIDEF ? 130 : 220, .7); (WIDEF ? [[1500, .8], [1700, 1.0], [260, .9], [420, .7]] : [[700, .9], [880, 1.1], [160, 1.0]]).forEach(([x, s]) => { cap(x, g0 - 20, x, g0 - 120 * s, 18 * s, '#8A4A1E'); circle(c, x, g0 - 170 * s, 80 * s); c.fillStyle = '#1FA83E'; c.fill(); circle(c, x - 22 * s, g0 - 190 * s, 40 * s); c.fillStyle = '#27B845'; c.fill(); }); blades(t, { y0: g0 + 30, h: 90, n: WIDEF ? 30 : 20 }); }

// ---------- fusion: copying the Sun ----------
function labHall(t) {   // a reactor hall: round arches, hanging lamps with light cones, pipes with round valves, a glossy floor
  fillBg(['#070730', '#12105A', '#2A1E86']); const dr = driftX(t);
  for (let i = 0; i < 7; i++) { const x = -100 + i * 340 - dr * .3; c.beginPath(); c.ellipse(x, 640, 150, 420, 0, Math.PI, TAU); c.lineTo(x + 150, 700); c.lineTo(x - 150, 700); c.closePath(); c.fillStyle = i % 2 ? 'rgba(90,80,220,.16)' : 'rgba(70,60,200,.22)'; c.fill(); c.beginPath(); c.ellipse(x, 640, 110, 360, 0, Math.PI, TAU); c.fillStyle = 'rgba(8,6,50,.5)'; c.fill(); }
  [[250, '#4A3FC0'], [330, '#3A2FA8']].forEach(([y, col], i) => { cap(-40, y, 1960, y, 26 - i * 8, col); for (let k = 0; k < 6; k++) { const x = 160 + k * 340 + i * 150 - dr * .4; circle(c, x, y, 26 - i * 6); c.fillStyle = '#6A5AD8'; c.fill(); circle(c, x, y, 11 - i * 3); c.fillStyle = '#F01FB8'; c.fill(); } });
  for (let i = 0; i < 5; i++) { const x = 200 + i * 380 - dr * .6; cap(x, -20, x, 90, 8, '#2A2290'); c.beginPath(); c.moveTo(x - 30, 110); c.lineTo(x - 300, 1080); c.lineTo(x + 300, 1080); c.lineTo(x + 30, 110); c.closePath(); const g = c.createLinearGradient(0, 110, 0, 900); g.addColorStop(0, 'rgba(160,200,255,.14)'); g.addColorStop(1, 'rgba(160,200,255,0)'); c.fillStyle = g; c.fill(); c.beginPath(); c.ellipse(x, 100, 46, 30, 0, Math.PI, TAU); c.fillStyle = '#8A7FE8'; c.fill(); ellipse(c, x, 102, 40, 10); c.fillStyle = '#E8F4FF'; c.fill(); }
  const fg = c.createLinearGradient(0, 700, 0, 1080); fg.addColorStop(0, '#2E2496'); fg.addColorStop(1, '#0C0A48'); c.fillStyle = fg; c.fillRect(0, 700, W, 400); c.save(); c.beginPath(); c.rect(0, 700, W, 400); c.clip(); texFill('#000030', .2); for (let i = 0; i < 14; i++) { const R = rng(6100 + i); ellipse(c, R() * 1920, 720 + R() * 340, 120 + R() * 200, 5 + R() * 6); c.fillStyle = i % 2 ? 'rgba(150,140,255,.12)' : 'rgba(0,0,40,.2)'; c.fill(); } c.restore();
}
// a tokamak, seen from above the rim: the doughnut vessel, D-shaped magnet coils all round it, the central solenoid, ports with pipes, and the twisting plasma ring
function tokamak(x, y, s, t, on) { c.save(); c.translate(x, y); c.scale(s, s);
  radial(0, 150, 620, `rgba(255,90,220,${.22 * on})`); ellipse(c, 0, 210, 520, 90); c.fillStyle = 'rgba(4,2,40,.5)'; c.fill();
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI, px = Math.cos(a) * 400; cap(px, 60, px, 200, 30, '#2A2290'); cap(px - 6, 70, px - 6, 190, 8, 'rgba(160,150,255,.4)'); }
  const coil = a => { const px = Math.cos(a) * 330, py = Math.sin(a) * 124 - 6, d = Math.sin(a); ellipse(c, px, py + 8, 40, 92); c.fillStyle = '#2E2590'; c.fill(); ellipse(c, px, py, 38, 88); c.fillStyle = d > 0 ? '#A99FF4' : '#7A6FDC'; c.fill(); ellipse(c, px, py, 20, 62); c.fillStyle = d > 0 ? '#6A5AD8' : '#4A3FC0'; c.fill(); ellipse(c, px - 12, py - 40, 6, 26, .1); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); };
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .17; if (Math.sin(a) < 0) coil(a); }
  ellipse(c, 0, 44, 430, 160); c.fillStyle = '#2E2590'; c.fill(); ellipse(c, 0, 0, 430, 176); const vg = c.createLinearGradient(0, -176, 0, 176); vg.addColorStop(0, '#8D82EE'); vg.addColorStop(1, '#5548C8'); c.fillStyle = vg; c.fill();
  c.save(); ellipse(c, 0, 0, 430, 176); c.clip(); texFill('#1A1070', .16); ellipse(c, -120, -110, 240, 40, -.12); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); c.restore();
  ellipse(c, 0, -6, 330, 128); c.fillStyle = '#0E0A46'; c.fill();
  if (on > 0) { c.save(); c.globalAlpha = on; c.beginPath(); c.ellipse(0, -6, 262, 96, 0, 0, TAU); c.lineWidth = 58; c.strokeStyle = 'rgba(255,90,210,.55)'; c.shadowColor = '#FF5AD0'; c.shadowBlur = 60; c.stroke(); c.shadowBlur = 0; c.lineWidth = 30; c.strokeStyle = 'rgba(255,170,235,.9)'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#FFF0FF'; c.stroke();
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + t * 1.6, tw = Math.sin(a * 6 - t * 5) * 13; circle(c, Math.cos(a) * (262 + tw), -6 + Math.sin(a) * (96 + tw * .5), 4); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); } c.restore(); }
  ellipse(c, 0, -2, 124, 46); c.fillStyle = '#3A2FA8'; c.fill(); cap(0, -8, 0, -120, 150, '#6A5AD8'); cap(-40, -14, -40, -124, 30, 'rgba(255,255,255,.2)'); ellipse(c, 0, -150, 76, 26); c.fillStyle = '#A99FF4'; c.fill(); for (let i = 0; i < 4; i++) cap(-66, -40 - i * 28, 66, -40 - i * 28, 6, 'rgba(26,16,112,.35)');
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .17; if (Math.sin(a) >= 0) coil(a); }
  [[-250, 150], [0, 176], [250, 150]].forEach(([px, py], i) => { circle(c, px, py, 34); c.fillStyle = '#2E2590'; c.fill(); circle(c, px, py, 24); c.fillStyle = on > .3 ? '#FFB8F0' : '#8D82EE'; c.fill(); circle(c, px - 7, py - 8, 7); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); });
  c.restore(); }
function nifChamber(x, y, r, t, k, fl) {   // the laser lab's round target chamber with a window cut into it: 192 beams meet on a peppercorn-sized fuel capsule
  radial(x, y, r * 2, 'rgba(90,160,255,.3)'); circle(c, x, y + r * .08, r * 1.02); c.fillStyle = 'rgba(4,2,40,.5)'; c.fill(); circle(c, x, y, r); const g = c.createRadialGradient(x - r * .4, y - r * .45, r * .1, x, y, r); g.addColorStop(0, '#C9D8FF'); g.addColorStop(.6, '#6F86E0'); g.addColorStop(1, '#2C3AA0'); c.fillStyle = g; c.fill();
  c.save(); circle(c, x, y, r); c.clip(); texFill('#101A70', .16); for (let ring = 1; ring <= 3; ring++) for (let i = 0; i < ring * 7; i++) { const a = i / (ring * 7) * TAU + ring, d = r * (.5 + ring * .14), s2 = r * .06 * (1.1 - ring * .12); ellipse(c, x + Math.cos(a) * d, y + Math.sin(a) * d, s2, s2 * (1.1 - ring * .2), a + Math.PI / 2); c.fillStyle = '#26308E'; c.fill(); } c.restore();
  circle(c, x, y, r * .47); c.fillStyle = '#C9D8FF'; c.fill(); circle(c, x, y, r * .42); c.fillStyle = '#0A0A40'; c.fill();
  c.save(); circle(c, x, y, r * .42); c.clip(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1, d0 = r * .46, d1 = lerp(r * .46, r * .05, k); cap(x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a) * d1, y + Math.sin(a) * d1, 7, 'rgba(120,225,255,.85)'); } c.restore();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1; cap(x + Math.cos(a) * r * 2.6, y + Math.sin(a) * r * 2.6, x + Math.cos(a) * lerp(r * 2.6, r * 1.02, clamp(k * 2)), y + Math.sin(a) * lerp(r * 2.6, r * 1.02, clamp(k * 2)), 12, 'rgba(120,225,255,.5)'); }
  cap(x, y - 12, x, y + 12, 26, '#FFD86A'); circle(c, x, y, 7); c.fillStyle = '#fff'; c.fill(); ellipse(c, x - r * .4, y - r * .5, r * .3, r * .1, -.6); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
  if (fl > 0) { radial(x, y, r * 2.4 * fl, `rgba(255,250,220,${fl})`); circle(c, x, y, r * .3 * fl); c.fillStyle = `rgba(255,255,255,${fl})`; c.fill(); } }
function shotFusion(t) {
  screen(() => labHall(t));
  const l = i => LT('fusion', i), e = SE('fusion');
  if (t < l(3)) { tokamak(540, 1060, 1.5, t, fin(t, l(0) + .8, .8)); pill(540, 215, 'Fusion reactor', '#2A33E0', 50, pop(t, l(0) + .3));
    const kg = vis(t, l(1) + .6, l(3)); if (kg > .001) { const g = clamp((t - Wd('fusion', /hotter/) + .3) / 2); c.save(); c.translate(-190, 560); c.scale(kg * 1.2, kg * 1.2); gauge(0, 0, 170, g * .97, `${num(150 * g)}M °C`); c.restore(); }
    pill(1270, 520, 'Sun\'s core: 15M °C', '#FF8F1F', 46, pop(t, l(2) + .3)); pill(1270, 630, 'no star-sized gravity here', '#5B2BE8', 44, vis(t, Wd('fusion', /gravity/), l(2))); }
  else if (t < l(4)) { const u = fin(t, l(3) + .3, .9), fl = fin(t, l(3) + 1.2, .3) * (1 - fin(t, l(3) + 1.6, 1.2)); nifChamber(540, 930, 400, t, u, fl); pill(540, 215, '2022 · California', '#2A33E0', 46, pop(t, l(3) + .3)); pill(-240, 760, '192 lasers', '#2A9BF0', 48, pop(t, l(3) + .8)); pill(1330, 760, 'More energy out than in!', '#F01FB8', 46, pop(t, Wd('fusion', /energy/) - .4)); }
  else { tokamak(540, 1060, 1.5, t, .7 + .3 * Math.sin(t * 3)); pill(540, 215, 'Power plants?', '#2A33E0', 50, pop(t, l(4) + .3)); bubble(1180, 600, ['Soon™'], pop(t, Wd('fusion', /years/) - .3), [-.6, 1]); }
}

// ---------- future: brighter, a red giant, a white dwarf ----------
const PLAN = [[.39, '#B0A8A0', 7], [.72, '#E8C890', 11], [1, '#3A9AF5', 12]];   // Mercury, Venus, Earth: orbit (AU), colour, size (not to scale)
function shotFuture(t) {
  spaceS(t, 540, 960, { sun: 0 });
  const l = i => LT('future', i), e = SE('future'), cx = 540, cy = 960, AU = WIDEF ? 640 : 380, SK = WIDEF ? 1.7 : 1;
  const grow = fin(t, l(3) + .6, 3), shrink = fin(t, l(4) + .5, 1.6), age = clamp((t - l(0)) / (l(3) - l(0)));
  const rSun = t < l(3) ? (40 + age * 6) * SK : lerp(lerp(46 * SK, AU * .95, easeIO(grow)), 14 * SK, easeIO(shrink)), kk = t < l(3) ? 0 : shrink > 0 ? -shrink : grow;
  PLAN.forEach(([au, col, s], i) => { c.beginPath(); c.ellipse(cx, cy, au * AU, au * AU * .3, 0, 0, TAU); c.lineWidth = 3; c.strokeStyle = 'rgba(160,150,255,.3)'; c.stroke(); });
  if (shrink > 0) { c.save(); c.globalCompositeOperation = 'screen'; [['120,230,255', 1], ['255,110,220', .72], ['150,120,255', .46]].forEach(([col, f], i) => { const rr = AU * (.25 + shrink * .9) * f; c.beginPath(); c.ellipse(cx, cy, rr, rr * .62, .2 * i, 0, TAU); c.lineWidth = 46 - i * 8; c.strokeStyle = `rgba(${col},${.16 * shrink})`; c.shadowColor = `rgb(${col})`; c.shadowBlur = 50; c.stroke(); for (let j = 0; j < 14; j++) { const a = j / 14 * TAU + i + t * .03; radial(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .62, 70, `rgba(${col},${.12 * shrink})`); } }); c.restore(); }
  sunR(cx, cy, rSun, t, { k: kk, prom: rSun > 80 ? 1 : 0 });
  PLAN.forEach(([au, col, s], i) => { const a = t * (.6 / au) + i * 2, px = cx + Math.cos(a) * au * AU, py = cy + Math.sin(a) * au * AU * .3; if (au * AU < rSun * .95) return; if (i === 2) earthR(px, py, 18 * SK, t * 20, { clouds: 0 }); else { circle(c, px, py, s * SK); c.fillStyle = col; c.fill(); } });
  pill(540, 215, '4.6 billion years old', '#2A33E0', 46, vis(t, l(0) + .3, l(1))); pill(540, 330, 'about halfway', '#FF8F1F', 40, vis(t, l(0) + 1.6, l(1)));
  const kb = vis(t, l(1) + .2, l(3)); if (kb > .001) { c.save(); c.translate(540, 560); c.scale(kb, kb); gauge(0, 0, 160, .3 + .5 * clamp((t - l(1)) / 2.5), `+${Math.round(10 * clamp((t - l(1)) / 2.5))}% / bn yrs`); c.restore(); }
  if (t >= l(2) && t < l(3)) { pill(540, 215, 'In ~1 billion years', '#2A33E0', 44, pop(t, l(2) + .3)); bubble(760, 760, ['Hot hot hot!'], pop(t, l(2) + 1.6), [-.3, 1]); }
  if (t >= l(3) && t < l(4)) pill(540, 215, 'Red giant', '#F0264E', 52, pop(t, l(3) + 1.2));
  if (t >= l(4)) { pill(540, 215, 'White dwarf', '#2A33E0', 52, pop(t, l(4) + 1.4)); pill(540, 1300, 'Cooling for trillions of years', '#5B2BE8', 38, pop(t, l(4) + 2.4)); }
}

// ---------- stars: a galaxy of fusion reactors ----------
// the Milky Way, drawn with the kit's galaxyR() in the user's reference style; our Sun sits about half way out
const SUN_IN_MW = [.9, .55];   // [angle, radius 0..1] in galaxyR's disc
function milkyWay(cx, cy, scale, tilt, rot, a = 1) { return galaxyR(cx, cy, 760 * scale, tilt, rot, { a, here: SUN_IN_MW }); }
function shotStars(t) {
  const l = i => LT('stars', i), e = SE('stars');
  if (t < l(2)) { screen(() => {
      fillBg(['#03021A', '#0A0638', '#1A0A4E']); starField(t);
      radial(W * .5, H * .52, W * .6, 'rgba(70,40,170,.25)');
      const k = ease(clamp((t - S0('stars')) / 3)), sc = (WIDEF ? 1.05 : .8) * lerp(.85, 1, k), [sx, sy] = milkyWay(W * .5, H * .52, sc, .41, t * .012, fin(t, S0('stars'), .8));
      // foreground: a few big soft stars drifting in front of the galaxy
      for (let i = 0; i < 9; i++) { const R = rng(4200 + i), x = ((R() * (W + 300) - t * (14 + R() * 20)) % (W + 300) + W + 300) % (W + 300) - 150, y = R() * H; c.save(); c.filter = 'blur(3px)'; c.globalAlpha = .55; glow(c, x, y, 26 + R() * 30, 'rgba(200,210,255,.6)'); c.restore(); }
      // "You are here": a pulsing marker on the Sun's real place, with a leader line
      const km = fin(t, l(1) + .3, .4); if (km > 0) { const pr = (t * 1.2) % 1; circle(c, sx, sy, 10 + pr * 40); c.lineWidth = 4; c.strokeStyle = `rgba(255,220,120,${(1 - pr) * km})`; c.stroke(); circle(c, sx, sy, 8 * km); c.fillStyle = '#FFE08A'; c.fill();
        const lx = sx + 120, ly = sy - 120; cap(sx, sy, lerp(sx, lx, km), lerp(sy, ly, km), 4, 'rgba(255,255,255,.85)'); }
    });
    pill(540, 215, 'The Milky Way', '#2A33E0', 50, pop(t, l(0) + .3)); pill(540, 1340 - 40, 'Hundreds of billions of stars', '#FF8F1F', 40, pop(t, l(0) + 1.4));
    if (t >= l(1)) { const kk = pop(t, l(1) + .5); screen(() => { const k2 = ease(clamp((t - S0('stars')) / 3)), [sx, sy] = milkyWay(W * .5, H * .52, (WIDEF ? 1.05 : .8) * lerp(.85, 1, k2), .41, t * .012, 0); pill(sx + 230, sy - 150, 'You are here', '#FF8F1F', 34 / STK, kk * STK); }); }
  } else { screen(() => { fillBg(['#03021A', '#0A0638', '#1A0A4E']); starField(t); milkyWay(W * .5, H * .58, WIDEF ? 1.0 : .85, .41, t * .012, .35); });
    const kb = pop(t, l(2) + .2), kr = pop(t, l(3) + .2); if (kb > .01) { c.save(); c.translate(320, 760); c.scale(kb, kb); sunR(0, 0, 210, t, { k: -.9, prom: 1 }); c.restore(); pill(320, 1060, 'Big star', '#2A33E0', 42, kb); pill(320, 1150, 'a few million years', '#18A8E8', 36, kb); }
    if (kr > .01) { c.save(); c.translate(820, 820); c.scale(kr, kr); sunR(0, 0, 70, t, { k: .9 }); c.restore(); pill(820, 1060, 'Red dwarf', '#F0264E', 42, kr); pill(820, 1150, 'trillions of years', '#FF8F1F', 36, kr); } }
}

// ---------- end: sunshine on your face ----------
function sunscreen(x, y, s, sq) { c.save(); c.translate(x, y); c.scale(s, s); cap(0, 70, 0, -70, 110 - sq * 20, '#FF8F1F'); cap(0, -50, 0, -66, 110 - sq * 20, '#FFC928'); cap(0, -110, 0, -150, 36, '#FFFFFF'); circle(c, 0, 0, 30); c.fillStyle = '#FFE24A'; c.fill(); ellipse(c, -28, 10, 10, 40); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.restore(); }
function shotEnd(t) {
  const l = i => LT('end', i), e = SE('end'), a = Math.PI * (1.72 + .02 * clamp((t - S0('end')) / 8));
  screen(() => beach(t, a, { towel: true, top: true, mid: (sh, sun) => {
    const sq = fin(t, l(2) + .6, .3) * (1 - fin(t, l(2) + 1.2, .3)), lotion = fin(t, l(2) + .7, .3);
    mittsR({ x: WPx(460), y: WPy(1668), s: WPs(740), t, sun, light: 1, arms: { L: .3, R: t >= l(2) ? 2.4 : .4 }, eyes: t >= l(2) ? 'open' : 'shut', mouth: t >= l(2) ? 'flat' : 'smile', look: [.2, -.2],
      hold: t >= l(2) ? (hx, hy) => sunscreen(hx, hy - .1, .0013, sq) : null });
    if (lotion > 0) { circle(c, WPx(460), WPy(1668) - WPs(740) * .66, 22 * lotion * WPs(1)); c.fillStyle = '#FFFFFF'; c.fill(); }
    if (t < l(2)) shades(WPx(460), WPy(1668) - WPs(740) * .71, .62 * WPs(1), 0);
    biscuitR({ x: WPx(880), y: WPy(1668), s: WPs(290), t, sun, flip: -1, wag: 1, tongue: true }); } }));
  if (t >= l(1) && t < l(2)) { const { x: sx, y: sy } = sunXY(a), u = clamp((t - l(1) - .3) / 3); const tx = lerp(sx, 470, u), ty = lerp(sy, 1180, u); photonWave(lerp(sx, 470, Math.max(0, u - .2)), lerp(sy, 1180, Math.max(0, u - .2)), tx, ty, t, '255,240,170', 10, 30, 6, u < 1 ? 1 : 0); }
  pill(540, 215, 'Born in the core', '#FF8F1F', 46, vis(t, l(0) + 1.2, l(1)));
}

// ================= compositor =================
// scene list: [id, draw(t), sub-shot cut lines (a branch change inside the scene at those line starts), transition INTO this scene]
// ---------- ART PASS 12 Nov: the particle scenes sat tiny in the wide frame. zoomed() scales a scene's stage about its action;
// top and bottom pills (titles, captions' neighbours) keep their place and size ----------
let PZ = null;
const _pill0 = pill;
pill = function (x, y, str, bg, size = 44, k = 1, col = '#fff') { if (PZ && (y < 430 || y >= 1180)) _pill0(540 + (x - 540) / PZ.z, PZ.cy + (y - PZ.cy) / PZ.z, str, bg, size / PZ.z, k, col); else _pill0(x, y, str, bg, size, k, col); };
const zoomed = (fn, z, cy = 980) => function (t) { const old = PZ; c.save(); c.translate(540, cy); c.scale(z, z); c.translate(-540, -cy); PZ = { z, cy }; try { return fn.apply(null, arguments); } finally { PZ = old; c.restore(); } };
shotRepel = zoomed(shotRepel, 1.65); shotTunnel = zoomed(shotTunnel, 1.3, 1040); shotStep1 = zoomed(shotStep1, 1.3); shotChain = zoomed(shotChain, 1.6); shotEmc2 = zoomed(shotEmc2, 1.2, 1000); shotFuture = zoomed(shotFuture, 1.25, 960);
const SCN = [
  ['hook', t => shotTitle(t), [], null], ['intro', shotIntro, [], 'iris'], ['big', t => shotBig(t), [], 'sunzoom'], ['notfire', shotNotFire, [2, 3], 'push'],
  ['history', shotHistory, [], 'push'], ['gravity', shotGravity, [], 'push'], ['repel', shotRepel, [3, 4], 'push'], ['tunnel', shotTunnel, [3], 'fade'],
  ['step1', shotStep1, [2, 3, 4, 5], 'push'], ['chain', shotChain, [1, 2, 3], 'fade'], ['emc2', shotEmc2, [3, 4], 'push'], ['neutrino', shotNeutrino, [2, 3], 'push'],
  ['walk', shotWalk, [1], 'push'], ['convect', shotConvect, [3], 'pan'], ['surface', shotSurface, [3], 'push'], ['spectrum', shotSpectrum, [2], 'push'],
  ['magnetic', shotMagnetic, [4, 6], 'push'], ['earth', shotEarth, [2, 3, 4], 'push'], ['fusion', shotFusion, [3, 4], 'iris'], ['future', shotFuture, [], 'push'],
  ['stars', shotStars, [2], 'push'], ['end', shotEnd, [], 'iris']];
const TD = .5;   // push / fade length
const onStage = fn => t => { c.save(); c.translate(STX, STY); c.scale(STK, STK); fn(t); c.restore(); };
SCN.forEach(sc => { sc[1] = onStage(sc[1]); });
function push(t, t0, A, B, fade) {   // A pushes in past the camera and fades, B settles in from slightly smaller
  const k = ease(clamp((t - t0) / TD));
  if (fade) { A(); c.save(); c.globalAlpha = k; B(); c.restore(); return; }
  c.save(); c.translate(CW, CH2); const sb = lerp(.86, 1, k); c.scale(sb, sb); c.translate(-CW, -CH2); B(); c.restore();
  c.save(); c.globalAlpha = 1 - k; c.translate(CW, CH2); const sa = 1 + k * 1.4; c.scale(sa, sa); c.translate(-CW, -CH2); A(); c.restore();
}
function renderFrame(f) {
  const t = f / FPS; resetCtx();
  let i = SCN.findIndex(s => t < S0(s[0]) + SC(s[0]).dur); if (i < 0) i = SCN.length - 1;
  const [id, draw, subs, tr] = SCN[i], s0 = S0(id), nxt = SCN[i + 1];
  // a transition INTO the next scene that starts before this scene ends (iris pops early)
  if (nxt && nxt[3] === 'iris' && t >= S0(nxt[0]) - .6) { const n0 = S0(nxt[0]); insetGrow(t, { t0: n0 - .6, t1: n0 - .3, t2: n0 + .38, at: [SXs(540), SYs(820)], under: () => draw(Math.min(t, n0 + .3)), inside: () => nxt[1](t) }); }
  else if (tr && t < s0 + .4 && tr === 'iris') { const prev = SCN[i - 1]; insetGrow(t, { t0: s0 - .6, t1: s0 - .3, t2: s0 + .38, at: [SXs(540), SYs(820)], under: () => prev[1](Math.min(t, s0 + .3)), inside: () => draw(t) }); }
  else if (tr && t < s0 + TD && tr !== 'iris') { const prev = SCN[i - 1], A = () => prev[1](t), B = () => draw(t);
    if (tr === 'pan') pan(t, s0, TD + .3, A, B, -1);
    else if (tr === 'sunzoom') { const { x: sx, y: sy } = sunXY(INTRO_SUN + (t - S0('intro')) * .004), k = ease(clamp((t - s0) / TD));
      onStage(tt => shotBig(tt, false))(t); c.save(); c.globalAlpha = 1 - k; c.translate(sx, sy); const z = 1 + k * 5; c.scale(z, z); c.translate(-sx, -sy); prev[1](t); c.restore();
      sunR(lerp(sx, SXs(SB[0]), k), lerp(sy, SYs(SB[1]), k), lerp(WIDEF ? 56 : 62, SB[2] * STK, k), t, { prom: k > .5 ? 1 : 0, spots: 1 }); }
    else push(t, s0, A, B, tr === 'fade'); }
  else { // a sub-shot change inside the scene: the frozen last frame of the old shot pushes away
    const cut = subs.map(j => LT(id, j)).filter(tc => t >= tc && t < tc + TD).pop();
    if (cut != null) push(t, cut, () => draw(cut - 1 / FPS), () => draw(t), false); else draw(t); }
  resetCtx(); if (!BRIGHT.includes(sceneId(t))) fgBokeh(t, sceneId(t));
  postFx(t, { bloom: bloomAt(t) }); captions(t, S0('intro'));
}
const sceneId = t => (TL.scenes.find(s => t >= s.start && t < s.start + s.dur) || TL.scenes[TL.scenes.length - 1]).id;
const HOTS = ['repel', 'tunnel', 'step1', 'chain', 'walk', 'convect'];
function fgBokeh(t, id) {   // big blurred particles nearest the camera; plasma scenes get embers, space scenes get cool dust
  const hot = HOTS.includes(id); c.save();
  for (let i = 0; i < 12; i++) { const R = rng(4300 + i), r = 18 + R() * 46, sp = 18 + R() * 30, x = ((R() * (W + 400) - t * sp) % (W + 400) + W + 400) % (W + 400) - 200, y = ((R() * (H + 300) + Math.sin(t * .3 + i) * 40 - t * sp * .25) % (H + 300) + H + 300) % (H + 300) - 150;
    if (x > W * .2 && x < W * .8 && y > H * .2 && y < H * .8) continue;   // keep the centre (the subject) clear
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hot ? 'rgba(255,200,120,.28)' : 'rgba(190,200,255,.2)'); g.addColorStop(.7, hot ? 'rgba(255,150,80,.12)' : 'rgba(150,160,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.restore();
}
const BRIGHT = ['intro', 'end'], BLv = id => BRIGHT.includes(id) ? .14 : .3;
const bloomAt = t => { let v = BLv(TL.scenes[0].id); for (let i = 1; i < TL.scenes.length; i++) v = lerp(v, BLv(TL.scenes[i].id), ease(clamp((t - TL.scenes[i].start + .3) / .6))); return v; };
