// ---------- Mitts Survives: "Lamplight" style test (10 s preview) ----------
// Flat shapes, NO outlines, one warm key light + cold ambient, soft glows, grain. Info cards for rules.
// Transitions: zoom-through-window, light-switch blackout -> iris, spin-tunnel -> iris wipe, slam cut, knock cut.
const W = 1080, H = 1920, FPS = 30, DUR = 10;
const cv = document.getElementById('c'), X = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const bo = t => { t = clamp(t); const c1 = 1.8, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); };
const fl = (c, col) => { c.fillStyle = col; c.fill(); };
const cap = (c, x1, y1, x2, y2, w, col) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function glow(c, x, y, r, col, a) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
const GL_AMBER = 'rgba(255,190,100,A)', GL_RED = 'rgba(255,60,50,A)', GL_TEAL = 'rgba(120,230,220,A)';

// ======================= characters: flat, no outlines =======================
const JEANS = '#3f4f6b', JEANS2 = '#323f58', HOOD = '#66714f', HOOD2 = '#566045', SKIN = '#f6f1e7', BAND = '#d6403f', MITT = '#f2c230';
function mitts(c, o) { // faces right; origin = feet; s = height
  const { x, y, s } = o, ph = o.walk == null ? 0 : o.walk, moving = o.walk != null;
  c.save(); c.translate(x, y); c.scale(s * (o.flip || 1), s);
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, .24, .03); c.fill();
  const sw = moving ? Math.sin(ph) : 0, lift = k => moving ? Math.max(0, Math.sin(ph + k)) * .07 : 0;
  const leg = (k, col) => { const a = moving ? Math.sin(ph + k) : (k ? -.03 : .04); cap(c, 0, -.4, a * .17, -.045 - lift(k), .08, col); c.fillStyle = '#23232b'; ell(c, a * .17 + .035, -.025 - lift(k), .065, .032); c.fill(); };
  const sh = [0, -.68];
  const arm = (k, col, tgt) => { let hx2, hy2; if (tgt) { hx2 = tgt[0]; hy2 = tgt[1]; } else { const a = moving ? Math.sin(ph + k) : (k ? .04 : -.02); hx2 = a * .15 + .01; hy2 = -.42; } cap(c, sh[0], sh[1], hx2, hy2, .06, col); c.fillStyle = MITT; circ(c, hx2, hy2, .042); c.fill(); c.fillStyle = '#d9a920'; circ(c, hx2 + .02, hy2 - .03, .018); c.fill(); };
  arm(Math.PI, HOOD2, null); leg(Math.PI, JEANS2);
  rr(c, -.115, -.74, .23, .36, .1); fl(c, HOOD);
  c.save(); rr(c, -.115, -.74, .23, .36, .1); c.clip(); c.fillStyle = 'rgba(15,20,10,.2)'; c.fillRect(-.12, -.75, .09, .4); c.fillStyle = HOOD2; c.fillRect(-.12, -.42, .25, .05); c.restore();
  cap(c, .05, -.68, .05, -.6, .012, '#e8e1cf'); cap(c, .085, -.68, .085, -.62, .012, '#e8e1cf');
  rr(c, -.01, -.54, .1, .06, .02); fl(c, HOOD2);
  leg(0, JEANS); if (!o.arm) arm(0, HOOD, null);
  // head
  const hxc = .025, hyc = -.88, hr = .18;
  const g = c.createRadialGradient(hxc - .06, hyc - .07, .02, hxc, hyc, hr * 1.1); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#d6cfc0'); circ(c, hxc, hyc, hr); fl(c, g);
  c.save(); circ(c, hxc, hyc, hr); c.clip(); c.fillStyle = BAND; c.fillRect(-.2, hyc - .085, .45, .06); c.restore();
  const fw = Math.sin((o.t || 0) * 7) * .02; c.beginPath(); c.moveTo(-.12, hyc - .06); c.quadraticCurveTo(-.22, hyc - .09 + fw, -.3, hyc - .03 + fw * 2); c.lineTo(-.29, hyc + .01 + fw * 2); c.quadraticCurveTo(-.2, hyc - .04 + fw, -.12, hyc - .02); c.closePath(); fl(c, BAND);
  const ly = (o.look || [0, 0]);
  const ew = o.eye === 'wide' ? 1.25 : 1;
  c.fillStyle = '#24242c'; ell(c, .105 + ly[0] * .01, hyc + .005 + ly[1] * .01, .027 * ew, .042 * ew); c.fill();
  c.fillStyle = '#fff'; circ(c, .113 + ly[0] * .01, hyc - .012 + ly[1] * .01, .01 * ew); c.fill();
  cap(c, .07, hyc - .05 - (o.brow || 0) * .02, .14, hyc - .065 + (o.brow || 0) * .03, .014, '#2a2a30');
  c.strokeStyle = '#2a2a30'; c.lineWidth = .012; c.lineCap = 'round';
  if (o.mouth === 'o') { c.fillStyle = '#2a2a30'; ell(c, .13, hyc + .085, .016, .022); c.fill(); }
  else { c.beginPath(); c.moveTo(.1, hyc + .09); c.quadraticCurveTo(.13, hyc + .09 + (o.mouth === 'smile' ? .02 : 0), .16, hyc + .08); c.stroke(); }
  if (o.arm) arm(0, HOOD, o.arm);
  c.restore();
}
function biscuit(c, o) {
  const { x, y, s } = o, t = o.t || 0; c.save(); c.translate(x, y); c.scale(s * (o.flip || 1), s);
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, .5, .05); c.fill();
  const B = '#b9794a', B2 = '#96603a';
  for (const [lx, col] of [[-.28, B2], [.3, B2]]) cap(c, lx, -.4, lx, -.03, .1, col);
  const tw = Math.sin(t * (o.wag || 14)) * .18; c.beginPath(); c.moveTo(-.45, -.6); c.quadraticCurveTo(-.65, -.72 + tw, -.62 + tw, -.95); c.lineWidth = .075; c.lineCap = 'round'; c.strokeStyle = B2; c.stroke();
  ell(c, -.04, -.55, .46, .26); fl(c, B); c.save(); ell(c, -.04, -.55, .46, .26); c.clip(); c.fillStyle = 'rgba(40,20,10,.18)'; c.fillRect(-.5, -.45, 1, .3); c.restore();
  for (const [lx, col] of [[-.14, B], [.42, B]]) cap(c, lx, -.4, lx, -.03, .1, col);
  circ(c, .46, -.8, .22); fl(c, B); ell(c, .62, -.73, .14, .1); fl(c, '#e6c79a'); circ(c, .73, -.75, .03); fl(c, '#24242c');
  c.fillStyle = '#24242c'; ell(c, .5, -.84, .033, .045); c.fill(); c.fillStyle = '#fff'; circ(c, .51, -.855, .012); c.fill();
  c.beginPath(); c.moveTo(.4, -.95); c.quadraticCurveTo(.2, -.98, .22, -.74); c.quadraticCurveTo(.3, -.7, .38, -.85); c.closePath(); fl(c, B2);
  c.save(); c.translate(.27, -.62); c.rotate(.15); rr(c, -.05, -.04, .1, .08, .03); fl(c, BAND); c.restore(); circ(c, .27, -.56, .028); fl(c, '#e8b94a');
  c.restore();
}
function pale(c, x, y, s, t, ph = 0) { // dark silhouette with glowing eyes
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t * 2 + ph);
  c.fillStyle = '#0d0507'; cap(c, 0, -.45, -.05 + sw * .05, 0, .09, '#0d0507'); cap(c, 0, -.45, .06 - sw * .05, 0, .09, '#0d0507');
  rr(c, -.09, -.78, .18, .38, .08); fl(c, '#0d0507'); cap(c, -.07, -.74, -.1, -.4 + sw * .04, .06, '#0d0507'); cap(c, .07, -.74, .12, -.42 - sw * .04, .06, '#0d0507');
  circ(c, 0, -.9, .13); fl(c, '#0d0507');
  c.fillStyle = '#ffe9d0'; circ(c, -.045, -.91, .022); c.fill(); circ(c, .045, -.91, .022); c.fill(); c.restore();
  glow(c, x, y - s * .91, s * .35, 'rgba(255,230,200,A)', .35);
}

// ======================= SHOT 1 (0-2.6): hook, burning skyline, zoom through one lit window =======================
function shotSky(c, lt, t) {
  const tilt = eio(lt / 2.0), oy = lerp(560, 0, tilt);
  const z = Math.exp(Math.log(34) * ei((lt - 1.5) / 1.1));
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#12183a'); g.addColorStop(.5, '#44304f'); g.addColorStop(.82, '#c2693c'); g.addColorStop(1, '#e8994e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const R0 = rng(5); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.15 + R0() * .35})`; c.fillRect(R0() * W, R0() * 700, 3, 3); }
  const layer = (d, fn) => { c.save(); c.translate(540, 960 + oy * d); const sc = 1 + (z - 1) * d; c.scale(sc, sc); c.translate(-540, 0); fn(); c.restore(); };
  // far haze buildings
  layer(.25, () => { const R = rng(11); for (let i = 0; i < 17; i++) { const bx = -300 + i * 150, bh = 500 + R() * 800; c.fillStyle = mix('#4b4670', '#c2693c', .25); c.fillRect(bx, 350 - bh, 120, bh + 500); } });
  // mid buildings with warm windows
  layer(.55, () => { const R = rng(21); for (let i = 0; i < 10; i++) { const bx = -300 + i * 200 + R() * 40, bw = 150 + R() * 50, bh = 700 + R() * 900; c.fillStyle = '#242a47'; c.fillRect(bx, 330 - bh, bw, bh + 700); for (let wy = 330 - bh + 30; wy < 330; wy += 44) for (let wx = bx + 14; wx < bx + bw - 20; wx += 34) { if (R() < .38) { c.fillStyle = R() < .8 ? '#e9a95a' : '#f6d089'; c.fillRect(wx, wy, 16, 22); } } } });
  // main tower (d = 1: the focus window stays locked to screen centre while zooming)
  layer(1, () => {
    c.fillStyle = '#161a31'; c.fillRect(366, -2600, 348, 3000);
    c.fillStyle = '#1d2240'; c.fillRect(366, -2600, 34, 3000); // lit side edge
    const R = rng(77);
    for (let j = -30; j <= 6; j++) for (let k = -3; k <= 3; k++) {
      if (j === 0 && k === 0) continue; const wx = 522 + k * 48, wy = -24 + j * 64, r = R();
      if (r < .46) { c.fillStyle = r < .38 ? '#e7a758' : '#f6d089'; c.fillRect(wx, wy, 36, 48); }
      else if (r < .52) { c.fillStyle = 'rgba(255,170,90,.35)'; c.fillRect(wx, wy, 36, 48); }
    }
    // THE window: amber with a tiny Mitts silhouette
    c.fillStyle = '#f4b860'; c.fillRect(522, -24, 36, 48); glow(c, 540, 0, 120, GL_AMBER, .5);
    c.fillStyle = '#6b3a22'; c.fillRect(522, 20, 36, 4); c.fillStyle = '#2a1914'; circ(c, 537, -4, 7); c.fill(); c.fillRect(530, 3, 14, 18); c.fillStyle = BAND; c.fillRect(530, -8, 14, 3);
  });
  // burning rubble in front (faster parallax so it drops out of frame as we climb)
  c.save(); c.globalAlpha = 1 - clamp((lt - 1.2) / .45);
  layer(1.25, () => {
    const R = rng(3); c.fillStyle = '#0c0d1c'; for (let i = 0; i < 12; i++) { const bx = -300 + i * 150, bh = 80 + R() * 210; c.fillRect(bx, 130 - bh + 40, 130, bh + 400); }
    for (const fx of [310, 580, 920, 20]) { const fl2 = Math.sin(lt * 9 + fx) * .08; c.save(); c.translate(fx, 110); c.scale(1 + fl2, 1 - fl2); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-80, -40, -40, -130, 0, -190); c.bezierCurveTo(30, -120, 85, -60, 0, 0); fl(c, '#f08a2c'); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-42, -20, -20, -75, 0, -105); c.bezierCurveTo(16, -66, 46, -30, 0, 0); fl(c, '#ffd166'); c.restore(); glow(c, fx, 30, 420, GL_AMBER, .28); }
    for (let i = 0; i < 6; i++) { const u = (lt * .25 + i / 6) % 1; c.fillStyle = `rgba(20,18,26,${.45 * (1 - u)})`; circ(c, 100 + i * 150 + Math.sin(i + lt) * 20, 20 - u * 520, 60 + u * 110); c.fill(); }
  });
  c.restore();
  if (z > 6) { c.fillStyle = '#f4b860'; c.globalAlpha = clamp((z - 6) / 24); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}

// ======================= SHOT 2 (2.6-4.0): the room, switch, blackout =======================
function shotRoom(c, lt, t) {
  const push = 1 + lt * .05; c.save(); c.translate(540, 1000); c.scale(push, push); c.translate(-540, -1000);
  let g = c.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#e9c48e'); g.addColorStop(1, '#d09a62'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, 1500);
  c.fillStyle = '#b57e4e'; c.fillRect(-100, 1040, W + 200, 360); c.fillStyle = '#c99060'; c.fillRect(-100, 1030, W + 200, 14);
  g = c.createLinearGradient(0, 1400, 0, 1920); g.addColorStop(0, '#74492f'); g.addColorStop(1, '#4a2c1c'); c.fillStyle = g; c.fillRect(-100, 1400, W + 200, 600);
  for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-100, 1440 + i * 56 + i * i * 3, W + 200, 3); }
  // window with cold night
  rr(c, 90, 330, 330, 560, 8); fl(c, '#2a3358'); const R = rng(8); for (let i = 0; i < 30; i++) { c.fillStyle = R() < .5 ? '#e9a95a' : '#9fb0d8'; c.fillRect(100 + R() * 310, 600 + R() * 280, 5, 5); } c.fillStyle = 'rgba(190,120,60,.5)'; c.fillRect(100, 840, 310, 40);
  c.fillStyle = '#c99060'; c.fillRect(90, 320, 330, 20); c.fillRect(90, 880, 330, 22); c.fillRect(250, 330, 12, 560);
  c.fillStyle = '#8a3e3a'; rr(c, 40, 300, 90, 640, 20); fl(c, '#8a3e3a'); rr(c, 390, 300, 70, 640, 20); fl(c, '#7a3330');
  // shelf + books
  c.fillStyle = '#7a4c30'; c.fillRect(640, 560, 400, 16); const R2 = rng(4); let bx = 660; for (let i = 0; i < 10; i++) { const bw = 20 + R2() * 18, bh = 70 + R2() * 50; c.fillStyle = ['#b04a3c', '#4f7a8a', '#e0b13a', '#5d6f4a'][i % 4]; c.fillRect(bx, 560 - bh, bw, bh); bx += bw + 4; }
  // lamp
  cap(c, 940, 1030, 940, 1330, 14, '#4a3226'); c.beginPath(); c.moveTo(880, 960); c.lineTo(1000, 960); c.lineTo(1030, 1060); c.lineTo(850, 1060); c.closePath(); fl(c, '#f6d089');
  // switch
  const off = lt > 1.14; rr(c, 760, 700, 56, 90, 8); fl(c, '#efe3c8'); rr(c, 776, off ? 748 : 718, 24, 34, 5); fl(c, '#b9a98a');
  // light
  glow(c, 940, 1010, 760, GL_AMBER, off ? .0 : .5); glow(c, 540, 700, 900, GL_AMBER, off ? 0 : .22);
  // Mitts walks in, reaches for the switch
  const wk = clamp((lt - .05) / .85), mx = lerp(60, 600, eo(wk));
  const reach = eo((lt - .92) / .18);
  const arm = reach > 0 ? [lerp(.01, 160 / 620 + .02, reach), lerp(-.42, -(1480 - 745) / 620 + .0, reach)] : null;
  mitts(c, { x: mx, y: 1480, s: 620, t: lt, walk: wk < 1 ? lt * 9 : null, arm, mouth: 'flat', look: [1, -.2], brow: 0 });
  c.restore();
  // lights out: dim then black (the switch click is at lt 1.12)
  const dim = lt < 1.14 ? 0 : eo((lt - 1.14) / .22);
  c.fillStyle = `rgba(6,8,18,${dim})`; c.fillRect(0, 0, W, H);
  if (lt < .22) { c.fillStyle = `rgba(244,184,96,${1 - lt / .22})`; c.fillRect(0, 0, W, H); } // amber bridge from the window zoom
}

// ======================= SHOT 3 (4.0-5.6): dark corridor, iris-open flashlight =======================
function shotDark(c, lt, t) {
  const sh = lt > .88 && lt < 1.0 ? (Math.random() - .5) * 8 : 0; c.save(); c.translate(sh, 0);
  c.fillStyle = '#0d1226'; c.fillRect(-20, -20, W + 40, H + 40);
  c.fillStyle = '#1a2140'; c.fillRect(-20, 300, W + 40, 1100); c.fillStyle = '#121830'; c.fillRect(-20, 1420, W + 40, 600);
  for (const dx of [80, 720]) { rr(c, dx, 560, 250, 860, 6); fl(c, '#252c4e'); rr(c, dx + 24, 590, 202, 800, 4); fl(c, '#1c2342'); circ(c, dx + 200, 1000, 10); fl(c, '#6a6a7a'); }
  cap(c, -20, 1420, W + 20, 1420, 6, '#2a3256');
  biscuit(c, { x: 700, y: 1560, s: 280, t: lt, wag: 3 });
  mitts(c, { x: 400, y: 1560, s: 560, t: lt, arm: [.15, -.84], mouth: 'flat', eye: 'wide', look: [.6, -.3], brow: .7 });
  const R = (lt < .1 ? 0 : lt < .38 ? bo((lt - .1) / .28) : 1) * 560, fk = (lt > .88 && lt < .96) ? .45 : 1;
  const cx = 560, cy = 1300, rad = R * fk * 1.1;
  c.save(); glow(c, cx, cy, rad * 1.1, GL_AMBER, .22 * fk); c.restore();
  if (rad < 1100) { const g = c.createRadialGradient(cx, cy, rad * .45, cx, cy, rad); g.addColorStop(0, 'rgba(3,4,10,0)'); g.addColorStop(1, 'rgba(3,4,10,1)'); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); c.fillStyle = 'rgba(3,4,10,1)'; c.beginPath(); c.rect(-20, -20, W + 40, H + 40); c.moveTo(cx + rad, cy); c.arc(cx, cy, rad, 0, 7, true); c.fill(); }
  const Rd = rng(9); for (let i = 0; i < 18; i++) { const px = cx - 300 + Rd() * 600, py = cy - 400 + ((Rd() * 800 + lt * 30 * (1 + Rd())) % 800); c.fillStyle = `rgba(255,230,180,${.25 * clamp(rad / 400)})`; circ(c, px, py, 2 + Rd() * 3); c.fill(); }
  c.restore();
}

// ======================= SHOT 4 (5.6-7.2): spin-tunnel -> iris wipe -> RULE card =======================
function shotCard(c, lt, t) {
  // tunnel
  c.fillStyle = '#0a1224'; c.fillRect(0, 0, W, H);
  const spin = lt * 4.2, zin = 1 + ei((lt - .12) / .3) * 2.2;
  for (let i = 14; i >= 0; i--) { const u = ((i / 15) + lt * 1.5) % 1, sz = (50 + Math.pow(u, 2.3) * 2100) * zin, a = .5 + .5 * u;
    c.save(); c.translate(540, 900); c.rotate(spin + i * .32 - u * 1.4); rr(c, -sz / 2, -sz / 2, sz, sz, sz * .16); c.lineWidth = Math.max(3, sz * .05); c.strokeStyle = i % 2 ? `rgba(232,72,63,${a})` : `rgba(80,120,190,${a * .8})`; c.stroke(); c.restore(); }
  glow(c, 540, 900, 600, GL_RED, .35 * (1 - clamp((lt - .3) / .15)));
  // iris wipe to the card
  const wr = eo((lt - .3) / .32) * 1500;
  if (wr > 0) {
    c.save(); c.beginPath(); c.arc(540, 900, wr, 0, 7); c.clip();
    c.fillStyle = '#efe5cf'; c.fillRect(0, 0, W, H); const R = rng(2); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(120,90,50,${R() * .06})`; c.fillRect(R() * W, R() * H, 2, 2); }
    const slide = bo((lt - .42) / .32), oy = (1 - slide) * 160;
    c.translate(0, oy);
    // header chips
    rr(c, 90, 330, 250, 78, 39); fl(c, '#1d2240'); c.fillStyle = '#fff'; c.font = '700 34px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RULE', 190, 371); c.fillStyle = '#ff6a5c'; c.fillText('01', 288, 371);
    rr(c, 690, 330, 300, 78, 39); fl(c, '#e9d8b4'); c.fillStyle = '#1d2240'; c.fillText('30 FLOORS', 840, 371);
    // building section: 5 x 7 rooms
    const rx = 140, ry = 470, rw = 160, rh = 82, gap = 8, ox = 225, oy2 = ry + 6 * (rh + gap) + rh / 2;
    const Rg = eo((lt - .62) / .95) * 1250;
    for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) {
      const x0 = rx + q * (rw + gap), y0 = ry + r * (rh + gap), d = Math.hypot(x0 + rw / 2 - ox, y0 + rh / 2 - oy2), k = clamp((Rg - d) / 140);
      rr(c, x0, y0, rw, rh, 14); fl(c, mix('#e1d2b0', '#ec5b4f', k));
      if (k > .6 && (r * 5 + q) % 3 === 0) { c.fillStyle = '#2a1414'; circ(c, x0 + rw / 2, y0 + rh / 2 + 4, 14); c.fill(); c.fillStyle = '#ffe9d0'; circ(c, x0 + rw / 2 - 5, y0 + rh / 2, 3); c.fill(); circ(c, x0 + rw / 2 + 5, y0 + rh / 2, 3); c.fill(); }
    }
    c.lineWidth = 6; for (let i = 0; i < 3; i++) { const rr2 = Rg - i * 170; if (rr2 > 0) { c.strokeStyle = `rgba(232,72,63,${.55 * (1 - rr2 / 1300)})`; c.beginPath(); c.arc(ox, oy2, rr2, 0, 7); c.stroke(); } }
    c.fillStyle = '#1d2240'; circ(c, ox, oy2, 24); c.fill(); c.fillStyle = '#ff6a5c'; circ(c, ox, oy2, 10 + Math.sin(lt * 14) * 3); c.fill();
    c.restore();
  }
}

// ======================= SHOT 5 (7.2-8.8): red hallway, Pale at the far end =======================
function shotHall(c, lt, t) {
  const slam = lt < .16 ? 1 + (1 - lt / .16) * .3 : 1 + (lt - .16) * .06, shk = lt < .3 ? (Math.random() - .5) * 18 * (1 - lt / .3) : 0;
  c.save(); c.translate(540 + shk, 800 + shk * .6); c.scale(slam, slam); c.translate(-540, -800);
  const VPx = 540, VPy = 800; c.fillStyle = '#1a0508'; c.fillRect(-300, -300, W + 600, H + 600);
  const poly = (pts, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); fl(c, col); };
  poly([[-200, -200], [440, 700], [440, 900], [-200, 2300]], '#4a1218'); poly([[1280, -200], [640, 700], [640, 900], [1280, 2300]], '#3a0e13');
  poly([[-200, -200], [1280, -200], [640, 700], [440, 700]], '#2a080c'); poly([[-200, 2300], [1280, 2300], [640, 900], [440, 900]], '#2d0a0e');
  poly([[250, 2300], [830, 2300], [590, 900], [490, 900]], '#8a1f26');
  c.fillStyle = '#12040a'; c.fillRect(440, 700, 200, 200);
  // doors along the walls
  for (const u of [.18, .42, .62, .78]) { const ya = lerp(2300, 900, u), yb = lerp(-200, 700, u), xl = lerp(-200, 440, u), xr = lerp(1280, 640, u), dh = (ya - yb), dw = dh * .1;
    poly([[xl, yb + dh * .26], [xl + dw, yb + dh * .26 + dw * .2], [xl + dw, ya - dh * .02 - dw * .2], [xl, ya - dh * .02]], '#2a090d');
    poly([[xr, yb + dh * .26], [xr - dw, yb + dh * .26 + dw * .2], [xr - dw, ya - dh * .02 - dw * .2], [xr, ya - dh * .02]], '#240709'); }
  // ceiling lights
  for (const u of [.15, .4, .6, .75]) { const y = lerp(-200, 700, u) + (lerp(2300, 900, u) - lerp(-200, 700, u)) * .02, w = lerp(300, 80, u), on = Math.sin(lt * 31 + u * 9) > -.6 ? 1 : .35; rr(c, 540 - w / 2, y - 6, w, 14, 4); fl(c, `rgba(255,110,100,${.9 * on})`); glow(c, 540, y + 20, w * 2, GL_RED, .5 * on); }
  // the Pale, creeping closer
  const adv = lt * .22; [[-46, 0], [-16, .4], [18, .15], [48, .55], [0, .8]].forEach(([dx, dd], i) => { const u = clamp(.02 + adv - dd * .03 + .03), sc = lerp(150, 760, Math.min(1, u * u * 4)), y = lerp(880, 1250, Math.min(1, u * 2.6)); pale(c, 540 + dx * (sc / 80) * .55, y, sc, lt, i); });
  glow(c, 540, 830, 520, GL_RED, .4);
  c.restore();
  const g = c.createRadialGradient(540, 960, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(20,0,4,0)'); g.addColorStop(1, 'rgba(20,0,4,.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (lt < .12) { c.fillStyle = `rgba(255,255,255,${.75 * (1 - lt / .12)})`; c.fillRect(0, 0, W, H); } // slam flash
}

// ======================= SHOT 6 (8.8-10.0): the door, three knocks =======================
function shotDoor(c, lt, t) {
  const knocks = [.12, .5, .88]; let hit = 0; for (const k of knocks) hit = Math.max(hit, Math.exp(-(lt - k) * 14) * (lt > k ? 1 : 0));
  c.save(); c.translate(540, 900); c.scale(1 + hit * .02, 1 + hit * .02); c.translate(-540 + hit * 14 * (Math.sin(lt * 90)), -900);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#34111a'); g.addColorStop(1, '#14070b'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200);
  rr(c, 210, 290, 660, 1240, 10); fl(c, '#2a1612'); rr(c, 240, 320, 600, 1210, 6); fl(c, '#6d4027');
  c.fillStyle = 'rgba(20,8,4,.22)'; c.fillRect(540, 320, 300, 1210);
  for (const [x, y, w, h] of [[290, 410, 220, 360], [570, 410, 220, 360], [290, 840, 220, 560], [570, 840, 220, 560]]) { rr(c, x, y, w, h, 10); fl(c, '#5a331d'); rr(c, x + 14, y + 14, w - 28, h - 28, 6); fl(c, '#6d4027'); }
  rr(c, 440, 350, 200, 56, 10); fl(c, '#d9ad4a'); c.fillStyle = '#4a2f10'; c.font = '700 40px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('3004', 540, 380);
  circ(c, 540, 600, 24); fl(c, '#2a1a12'); circ(c, 540, 600, 14); fl(c, '#7aa6b8'); circ(c, 534, 594, 4); fl(c, '#fff');
  // chain
  for (let i = 0; i < 6; i++) { ell(c, 704 + i * 20, 1000 + Math.sin(i * 1.7) * 2, 14, 8, 0); c.lineWidth = 6; c.strokeStyle = '#d9ad4a'; c.stroke(); } rr(c, 690, 980, 30, 48, 6); fl(c, '#8a8a92'); circ(c, 790, 1010, 14); fl(c, '#8a8a92');
  circ(c, 760, 1180, 22); fl(c, '#d9ad4a'); circ(c, 760, 1180, 9); fl(c, '#3a2410');
  // warm light under the door
  glow(c, 540, 1530, 520, GL_AMBER, .8); c.fillStyle = 'rgba(255,200,120,.8)'; c.fillRect(250, 1522, 580, 8);
  c.fillStyle = '#0c0508'; c.fillRect(-100, 1530, W + 200, 600);
  c.restore();
  if (hit > .5) { c.fillStyle = `rgba(255,70,60,${(hit - .5) * .25})`; c.fillRect(0, 0, W, H); }
  // follow chip
  const k = bo((lt - .55) / .3); c.save(); c.translate(540, 1720); c.scale(k, k); rr(c, -300, -46, 600, 92, 46); fl(c, '#e8483f'); c.fillStyle = '#fff'; c.font = '700 40px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PART 2 · FOLLOW', 0, 3); c.restore();
}

// ======================= HUD + captions =======================
function hud(c, t) {
  rr(c, 270, 96, 540, 62, 31); fl(c, '#e8483f'); c.fillStyle = '#fff'; c.font = '700 28px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MITTS SURVIVES · PART 1', 540, 128);
  rr(c, 330, 176, 420, 54, 27); fl(c, 'rgba(14,16,28,.78)'); c.fillStyle = (Math.floor(t * 2) % 2) ? '#ff5a4a' : '#7a2a24'; circ(c, 372, 203, 9); c.fill();
  c.fillStyle = '#fff'; c.font = '700 26px Poppins'; c.textAlign = 'left'; c.fillText(`DAY 1204 · 9:${41 + Math.floor(t / 2)} PM`, 395, 205);
}
const CAPS = [
  [.3, 1.2, 'if the lights', 'lights', '#f2b14a', '#1b1b24'], [1.2, 2.6, 'die while', 'die', '#e8483f', '#fff'],
  [2.7, 4.0, 'mitts has one rule', 'rule', '#f2b14a', '#1b1b24'],
  [4.15, 5.5, 'stay silent', 'silent', '#5fd4c8', '#0f2a2a'],
  [5.8, 6.7, 'sound travels', 'travels', '#f2b14a', '#1b1b24'], [6.7, 7.2, '30 floors', 'floors', '#e8483f', '#fff'],
  [7.4, 8.15, 'they hear', 'hear', '#e8483f', '#fff'], [8.15, 8.8, 'everything', 'everything', '#e8483f', '#fff'],
  [8.95, 10.01, 'would you open|the door?', 'open', '#e8483f', '#fff'],
];
function caption(c, t) {
  const cp = CAPS.find(q => t >= q[0] && t < q[1]); if (!cp) return;
  const k = bo((t - cp[0]) / .16), lines = cp[2].split('|'), size = 84;
  c.save(); c.translate(540, 1190 + (1 - clamp(k)) * 18); c.scale(.8 + .2 * clamp(k), .8 + .2 * clamp(k)); c.font = `700 ${size}px Poppins`; c.textBaseline = 'middle';
  lines.forEach((ln, li) => {
    const words = ln.split(' '), ws = words.map(w => c.measureText(w + ' ').width), tot = ws.reduce((a, b) => a + b, 0) - c.measureText(' ').width; let x = -tot / 2; const y = li * 104;
    words.forEach((w, i) => { const wd = c.measureText(w).width, key = w.replace(/[?,.]/g, '') === cp[3];
      if (key) { x += 18; rr(c, x - 18, y - 56, wd + 36, 112, 30); c.fillStyle = cp[4]; c.fill(); }
      c.textAlign = 'left'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = key ? 0 : 22; c.shadowOffsetY = key ? 0 : 6; c.fillStyle = key ? cp[5] : '#fff'; c.fillText(w, x, y + 4); c.shadowColor = 'transparent'; x += ws[i] + (key ? 18 : 0); });
  });
  c.restore();
}

// ======================= compositor =======================
const grain = document.createElement('canvas'); grain.width = grain.height = 256; (() => { const g = grain.getContext('2d'), id = g.createImageData(256, 256), R = rng(5); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 150; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); })();
const SH = [[0, 2.6, shotSky], [2.6, 4.0, shotRoom], [4.0, 5.6, shotDark], [5.6, 7.2, shotCard], [7.2, 8.8, shotHall], [8.8, 10, shotDoor]];
function renderFrame(f) {
  const t = Math.min(f / FPS, DUR - 1e-3), s = SH.find(q => t >= q[0] && t < q[1]) || SH[SH.length - 1];
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.shadowColor = 'transparent';
  s[2](X, t - s[0], t);
  X.setTransform(1, 0, 0, 1, 0, 0);
  const v = X.createRadialGradient(540, 960, 520, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,6,16,.42)'); X.fillStyle = v; X.fillRect(0, 0, W, H);
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .07; X.translate((f * 37) % 256, (f * 91) % 256); X.fillStyle = X.createPattern(grain, 'repeat'); X.fillRect(-256, -256, W + 512, H + 512); X.restore();
  hud(X, t); caption(X, t);
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = DUR * FPS; window.grab = (q = .93) => cv.toDataURL('image/jpeg', q);
window.READY = document.fonts.load('700 40px Poppins');
