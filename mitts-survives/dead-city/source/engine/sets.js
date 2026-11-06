// ---------- Dead City locations for Parts 3-7 (all drawn wide: x -2600..3800 so 16:9 renders have scenery) ----------
// Scale: person s px tall. Doors ~1.15 s, cars s*CAR_K, bus ~1.6 s tall, house storey ~1.8 s.

function nightSky(ctx, cam, o = {}) {
  applyCam(ctx, cam, .03);
  const g = ctx.createLinearGradient(0, -600, 0, 1300); g.addColorStop(0, '#141a33'); g.addColorStop(1, o.glow || '#3a3550');
  ctx.fillStyle = g; ctx.fillRect(-3000, -3000, 7080, 6000);
  const R = rng(5); ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 70; i++) { circle(ctx, -2400 + R() * 6000, -400 + R() * 1100, 2 + R() * 2.5); ctx.fill(); }
  if (o.moon !== false) { applyCam(ctx, cam, .06); const g2 = ctx.createRadialGradient(820, 240, 30, 820, 240, 300); g2.addColorStop(0, 'rgba(220,225,255,.35)'); g2.addColorStop(1, 'rgba(220,225,255,0)'); ctx.fillStyle = g2; ctx.fillRect(400, -200, 900, 900); circle(ctx, 820, 240, 70); ctx.fillStyle = '#e8e9f2'; ctx.fill(); circle(ctx, 800, 225, 14); ctx.fillStyle = 'rgba(160,165,190,.5)'; ctx.fill(); }
}
// dark city skyline layers at night (a few lit windows only for the "watchers" scenes)
function nightCity(ctx, cam, hz, seed = 70, o = {}) {
  applyCam(ctx, cam, .2); skyline(ctx, hz - 30, seed, { x0: -2600, x1: 3800, col: '#262a3c', lw: 0, win: '#2e3346', winDark: '#1c1f2c', vine: '#24302c', vine2: '#1f2a26', hMin: 400, hVar: 600 });
  fog(ctx, hz - 80, 200, .35, '#3a3f5a');
  applyCam(ctx, cam, .45); skyline(ctx, hz, seed + 3, { x0: -2600, x1: 3800, col: '#30354a', lw: 3, ink: '#14161f', win: '#2a2f42', winDark: '#171a26', vine: '#2c3a33', vine2: '#24302b', hMin: 260, hVar: 420, wMin: 150 });
}
function nightStreet(ctx, t, cam, o = {}) {
  nightSky(ctx, cam, o); const hz = o.horizon || 1050; nightCity(ctx, cam, hz, o.seed || 70);
  applyCam(ctx, cam, 1);
  if (o.near !== false) skyline(ctx, hz + 6, (o.seed || 70) + 9, { x0: -2600, x1: 3800, col: '#3a3f4f', ink: '#101218', win: '#262a38', winDark: '#15171f', vine: '#2d3d33', vine2: '#24322a', hMin: 700, hVar: 500, wMin: 260, wVar: 200, gap: 160 });
  street(ctx, hz, { seed: o.seed || 9, walk: '#4a4d55', road: '#2c2f36' });
}
// ---- the Grey River and the broken iron bridge (side view). Deck top at y = BRIDGE_Y. ----
const BRIDGE_Y = 1180, GAP0 = 120, GAP1 = 1180; // the girder spans GAP0..GAP1
function river(ctx, t, y0 = 1500) {
  ctx.fillStyle = '#16202e'; ctx.fillRect(-2600, y0, 6400, 1400);
  ctx.strokeStyle = 'rgba(160,190,220,.35)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const y = y0 + 30 + (i % 9) * 45, x = -2600 + ((i * 263 + t * (140 + (i % 4) * 40)) % 6400); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70 + (i % 3) * 30, y); ctx.stroke(); }
  for (const bx of [-900, 300, 700, 1700]) { path(ctx, [[bx, y0 + 40], [bx + 60, y0 - 30], [bx + 160, y0 - 10], [bx + 210, y0 + 50]]); fillStroke(ctx, '#3c3f44', 5); } // broken concrete
}
function truss(ctx, x0, x1, y) {
  rrect(ctx, x0, y, x1 - x0, 60, 4); fillStroke(ctx, '#5a4a40', 6); // deck
  ctx.fillStyle = 'rgba(120,70,40,.35)'; for (let x = x0 + 20; x < x1 - 20; x += 90) { ellipse(ctx, x, y + 30, 18, 10); ctx.fill(); }
  const top = y - 260; line(ctx, x0, top, x1, top, 18, '#4a3c34');
  for (let x = x0; x < x1 - 1; x += 240) { line(ctx, x, y, x, top, 14, '#4a3c34'); line(ctx, x, y, Math.min(x1, x + 240), top, 10, '#55463c'); }
}
function bridgeScene(ctx, t, cam, o = {}) {
  nightSky(ctx, cam, { glow: '#463c55' });
  applyCam(ctx, cam, .25); skyline(ctx, 1180, 81, { x0: -2600, x1: 3800, col: '#242838', lw: 0, win: '#2b3043', winDark: '#1b1e2a', vine: '#24302c', vine2: '#1f2a26', hMin: 300, hVar: 500 });
  fog(ctx, 1150, 150, .3, '#3a3f5a');
  applyCam(ctx, cam, 1);
  river(ctx, t, 1520);
  for (const px of [-700, 2200]) { rrect(ctx, px - 60, BRIDGE_Y + 60, 120, 600, 6); fillStroke(ctx, '#4a4a50', 6); } // piers
  truss(ctx, -2600, GAP0, BRIDGE_Y); truss(ctx, GAP1, 3800, BRIDGE_Y);
  // broken, jagged ends
  path(ctx, [[GAP0 - 10, BRIDGE_Y - 4], [GAP0 + 30, BRIDGE_Y + 20], [GAP0 - 5, BRIDGE_Y + 40], [GAP0 + 20, BRIDGE_Y + 64], [GAP0 - 20, BRIDGE_Y + 66]]); fillStroke(ctx, '#5a4a40', 5);
  path(ctx, [[GAP1 + 10, BRIDGE_Y - 4], [GAP1 - 25, BRIDGE_Y + 22], [GAP1 + 5, BRIDGE_Y + 40], [GAP1 - 15, BRIDGE_Y + 64], [GAP1 + 20, BRIDGE_Y + 66]]); fillStroke(ctx, '#5a4a40', 5);
  // the girder (an I-beam, seen side-on), with an optional drop on its far end
  if (o.girder !== false) {
    const drop = o.drop || 0, x0 = GAP0 - 20, x1 = GAP1 + 20;
    ctx.save(); ctx.translate(x0, BRIDGE_Y); ctx.rotate(Math.atan2(drop, x1 - x0));
    rrect(ctx, 0, 0, Math.hypot(x1 - x0, drop), 26, 4); fillStroke(ctx, '#6b4a36', 5);
    ctx.fillStyle = 'rgba(160,90,50,.45)'; for (let x = 30; x < x1 - x0; x += 70) { ellipse(ctx, x, 13, 14, 6); ctx.fill(); }
    ctx.restore();
  }
  // rubble on the decks sits ON the deck
  for (const [rx, r] of [[-380, 26], [-300, 18], [1500, 24], [1580, 16]]) { ellipse(ctx, rx, BRIDGE_Y - r * .6, r * 1.3, r * .7); fillStroke(ctx, '#5c5a58', 4); }
}
// ---- police car with a light bar, and its radio handset ----
function policeCar(ctx, x, y, s, o = {}) {
  car(ctx, x, y, s, { col: '#e8e8e4', flip: o.flip || 1, seed: 31, vines: o.vines });
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip || 1), s);
  rrect(ctx, -60, -205, 120, 18, 6); fillStroke(ctx, '#2a2a30', 5); // roof rack
  const on = o.lights ? (Math.floor((o.t || 0) * 3) % 2) : -1;
  rrect(ctx, -56, -222, 54, 18, 6); fillStroke(ctx, on === 0 ? '#ff4a4a' : '#7a2a2a', 4); rrect(ctx, 2, -222, 54, 18, 6); fillStroke(ctx, on === 1 ? '#4a7aff' : '#2a3a7a', 4);
  rrect(ctx, -200, -100, 190, 40, 4); ctx.fillStyle = '#1e2228'; ctx.fill(); rrect(ctx, 30, -100, 170, 40, 4); ctx.fill(); // dark door panels
  ctx.restore();
}
function radioHandset(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -.03, -.06, .06, .12, .02); fillStroke(ctx, '#2a2a30', .008);
  rrect(ctx, -.02, -.045, .04, .03, .006); ctx.fillStyle = '#5a5e64'; ctx.fill(); rrect(ctx, .03, -.02, .012, .04, .004); ctx.fillStyle = '#E8333A'; ctx.fill();
  ctx.restore();
}
function rooftopLights(ctx, t, x0, y, n, on) { for (let i = 0; i < n; i++) { const k = clamp(on * n - i); if (k <= 0) continue; const x = x0 + i * 210; const g = ctx.createRadialGradient(x, y, 4, x, y, 120); g.addColorStop(0, `rgba(255,250,220,${.9 * k})`); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - 120, y - 120, 240, 240); circle(ctx, x, y, 12); ctx.fillStyle = '#fffbe6'; ctx.fill(); } }
// ---- burned-out bus lying on its side (we see its roof), and its interior ----
function busOnSide(ctx, x, floor, s) {
  const w = 3.6 * s, h = 1.1 * s, top = floor - h;
  rrect(ctx, x, top, w, h, 40); fillStroke(ctx, '#b0884a', 7);
  ctx.save(); rrect(ctx, x, top, w, h, 40); ctx.clip(); const R = rng(9);
  for (let i = 0; i < 14; i++) { ellipse(ctx, x + R() * w, top + R() * h, 60 + R() * 120, 30 + R() * 60, R()); ctx.fillStyle = R() < .5 ? 'rgba(30,20,15,.55)' : 'rgba(80,50,30,.5)'; ctx.fill(); } // soot + rust
  ctx.fillStyle = '#1b1e24'; for (let i = 0; i < 8; i++) ctx.fillRect(x + 60 + i * (w - 120) / 8, top + 8, (w - 120) / 8 - 18, 40); // window row (now facing up)
  ctx.restore();
  rrect(ctx, x + w * .45, top + h * .4, 150, 110, 14); fillStroke(ctx, '#8a6a3a', 5); // emergency hatch
  for (const [wx, r] of [[x - 30, .35], [x + w + 30, .35]]) { ellipse(ctx, wx, floor - h * .5, 34, 110); fillStroke(ctx, '#2a2a2e', 6); }
}
function busInside(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, 1); const F = o.floor || 1340;
  ctx.fillStyle = '#2a2622'; ctx.fillRect(-2600, -1200, 6400, 3600); // dark shell
  // "ceiling": the windows of the upper side, cracked, night sky behind
  for (let i = -6; i < 9; i++) { const wx = i * 330; rrect(ctx, wx, 260, 280, 200, 10); fillStroke(ctx, o.dawn ? '#5a5070' : '#1a2140', 6); line(ctx, wx + 60, 280, wx + 200, 440, 3, 'rgba(200,210,240,.35)'); }
  // back wall = the bus floor, with seat frames sticking out sideways
  ctx.fillStyle = '#3a342e'; ctx.fillRect(-2600, 470, 6400, 520);
  for (let i = -6; i < 10; i++) { const sx = i * 330 + 60; rrect(ctx, sx, 560, 200, 70, 14); fillStroke(ctx, '#5a3a32', 5); rrect(ctx, sx + 150, 600, 50, 300, 10); fillStroke(ctx, '#5a3a32', 5); }
  // floor = the lower side's windows, glass underfoot
  ctx.fillStyle = '#1e2026'; ctx.fillRect(-2600, F, 6400, 900); line(ctx, -2600, F, 3800, F, 6);
  for (let i = -6; i < 10; i++) { rrect(ctx, i * 330 + 20, F + 20, 280, 70, 6); fillStroke(ctx, '#2a3040', 4); }
  if (o.windshield) { // the windshield at the left end, with faces
    rrect(ctx, -60, 380, 520, 820, 20); fillStroke(ctx, '#202638', 10);
    ctx.save(); rrect(ctx, -60, 380, 520, 820, 20); ctx.clip();
    if (o.faces) for (let i = 0; i < 9; i++) { const fx = -10 + (i % 3) * 170 + (i > 5 ? 40 : 0), fy = 470 + Math.floor(i / 3) * 250, k = clamp(o.faces * 9 - i); if (k > 0) { ctx.globalAlpha = k; circle(ctx, fx + 60, fy + 60, 70); fillStroke(ctx, '#9aa596', 6); ctx.save(); ctx.shadowColor = 'rgba(230,255,220,.9)'; ctx.shadowBlur = 20; ellipse(ctx, fx + 85, fy + 50, 18, 14); ctx.fillStyle = '#f4fff0'; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; } }
    line(ctx, -60, 620, 460, 900, 4, 'rgba(220,230,240,.5)'); line(ctx, 200, 380, 120, 1200, 4, 'rgba(220,230,240,.4)');
    ctx.restore();
  }
}
// ---- Mrs. Okafor's street: bakery, blue mailbox, cracked fountain, her boarded brick house ----
function okaforStreet(ctx, t, cam, o = {}) {
  if (o.dawn) { // morning: grey sky warming up, low sun, the usual misty city
    applyCam(ctx, cam, .05); citySky(ctx, .55); applyCam(ctx, cam, .08); paleSun(ctx, 300, 760, 90, .7);
    applyCam(ctx, cam, .25); skyline(ctx, 960, 92, { x0: -2600, x1: 3800, col: '#a49290', lw: 0, win: '#9a8a88', winDark: '#8a7c7c', vine: '#988f86', vine2: '#8f877f', hMin: 400, hVar: 600 });
    fog(ctx, 900, 220, .6, '#d4a88c');
  } else { nightSky(ctx, cam, { glow: '#3a3550' }); nightCity(ctx, cam, 1000, 92); }
  applyCam(ctx, cam, 1); const F = o.floor || 1320;
  // row of small houses / shops
  const houses = [[-2400, '#5a4a48'], [-1700, '#4a4a58'], [-1000, '#5a5048']];
  for (const [hx, col] of houses) { rrect(ctx, hx, F - 900, 640, 900, 6); fillStroke(ctx, col, 6); rrect(ctx, hx + 80, F - 700, 180, 200, 6); fillStroke(ctx, '#20232c', 5); rrect(ctx, hx + 380, F - 700, 180, 200, 6); fillStroke(ctx, '#20232c', 5); }
  // bakery
  rrect(ctx, -300, F - 900, 820, 900, 6); fillStroke(ctx, '#6a5a50', 6);
  rrect(ctx, -240, F - 830, 700, 110, 12); fillStroke(ctx, '#d9c9a0', 6); text(ctx, 'BAKERY', 110, F - 775, 72, '#7a3a2a', '#111', 0);
  rrect(ctx, -240, F - 660, 460, 330, 8); fillStroke(ctx, '#20232c', 6); rrect(ctx, 260, F - 660, 200, 660, 6); fillStroke(ctx, '#3a2a24', 6);
  // Mrs. Okafor's brick house (right)
  okaforHouse(ctx, 1150, F, o);
  // street + pavement
  ctx.fillStyle = '#4a4d55'; ctx.fillRect(-2600, F, 6400, 70); line(ctx, -2600, F, 3800, F, 6);
  ctx.fillStyle = '#2c2f36'; ctx.fillRect(-2600, F + 70, 6400, 900);
  // blue mailbox + cracked fountain, standing on the pavement
  rrect(ctx, 620, F - 260, 120, 230, 30); fillStroke(ctx, '#2f63c9', 6); rrect(ctx, 600, F - 290, 160, 50, 20); fillStroke(ctx, '#2a55ad', 6); line(ctx, 680, F - 30, 680, F, 14);
  ellipse(ctx, -1350, F - 20, 260, 40); fillStroke(ctx, '#7a7a76', 6); rrect(ctx, -1380, F - 220, 60, 200, 10); fillStroke(ctx, '#8a8a86', 5); ellipse(ctx, -1350, F - 230, 110, 26); fillStroke(ctx, '#8a8a86', 5); line(ctx, -1420, F - 30, -1300, F - 10, 4, '#3a3a38');
  for (let i = 0; i < 9; i++) weeds(ctx, -2300 + i * 560, F + 2, .9, i + 70);
  if (!o.dawn) night(ctx, .25);
}
const OK_DOOR = { x: 1530, w: 330 }; // the door of her house (screen x), floor F
function okaforHouse(ctx, x, F, o = {}) {
  bricks(ctx, x, F - 1100, 1300, 1100, '#7a4a3a', '#4e2e24', 90, 36); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(x, F - 1100, 1300, 1100);
  path(ctx, [[x - 60, F - 1100], [x + 650, F - 1450], [x + 1360, F - 1100]]); fillStroke(ctx, '#3a2e2e', 6); // roof
  for (const wx of [x + 90, x + 900]) { rrect(ctx, wx, F - 900, 280, 300, 6); fillStroke(ctx, '#20232c', 6); for (const [a, b] of [[0, 1], [1, 0]]) { ctx.save(); ctx.translate(wx + 140, F - 750); ctx.rotate(a ? .6 : -.6); rrect(ctx, -190, -24, 380, 48, 6); fillStroke(ctx, '#8a6a4a', 5); ctx.restore(); } } // boarded windows
  const dx = OK_DOOR.x, dw = OK_DOOR.w, dh = 700;
  rrect(ctx, dx - 16, F - dh - 16, dw + 32, dh + 16, 6); fillStroke(ctx, '#3a2a24', 6);
  rrect(ctx, dx, F - dh, dw, dh, 4); fillStroke(ctx, '#5a3a2a', 6);
  const slot = o.slot || 0; rrect(ctx, dx + 85, F - 470, 160, 50, 6); fillStroke(ctx, slot ? '#0e0d10' : '#a07a3a', 5);
  if (slot && o.eyes) { ctx.save(); rrect(ctx, dx + 85, F - 470, 160, 50, 6); ctx.clip(); for (const ex of [dx + 135, dx + 195]) { circle(ctx, ex, F - 445, 17); fillStroke(ctx, '#fff', 4); circle(ctx, ex + 3, F - 445, 7); ctx.fillStyle = INK; ctx.fill(); circle(ctx, ex, F - 445, 22); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); }
  circle(ctx, dx + dw - 50, F - 340, 13); fillStroke(ctx, '#c9a24a', 4);
  rrect(ctx, dx - 60, F - 22, dw + 120, 22, 4); fillStroke(ctx, '#6a6a66', 5); // doorstep
}
// ---- the basement: stone walls, steps, shelves of supplies, the heavy door, a small high window ----
const BS_F = 1340;
// ground height on the basement stairs: the landing (x < 210, the first step is level with it) at the top,
// then a 110 px drop at every step edge (x 210, 320, ... 760) down to the floor (x >= 760). Matches the drawn treads.
const stairY = x => x < 210 ? BS_F - 770 : x >= 760 ? BS_F : BS_F - 770 + (Math.floor((x - 210) / 110) + 1) * 110;
// the same, but with a short smooth drop over each edge, for walking up/down
const stairYs = x => { const u = (x - 210) / 110; if (u < 0) return BS_F - 770; const i = Math.min(6, Math.floor(u)), f = u - i; return BS_F - 770 + 110 * (i + 1) - 110 * (1 - ease(clamp(f / .35))); };
// the shelf barricade in front of the heavy door (door x -560..-220 on the landing) + three bolts across it
const SHELF_X = -540;
function barricade(ctx, shake = 0, bolts = 3) {
  const F = BS_F - 770; barricadeShelf(ctx, SHELF_X, F, shake);
  for (const bx of [SHELF_X - 110, -110]) for (const h of [500, 330, 160]) { rrect(ctx, bx + shake, F - h - 26, 46, 52, 6); fillStroke(ctx, '#3a3d42', 5); }
  [500, 330, 160].forEach((h, i) => { const k = clamp(bolts - i); if (k <= 0) return; const x1 = -70 + shake, x0 = lerp(x1, SHELF_X - 100 + shake, k); rrect(ctx, x0, F - h - 14, x1 - x0, 28, 10); fillStroke(ctx, '#7c8288', 6); });
}
function basement(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, 1); const F = BS_F;
  bricks(ctx, -2600, -1200, 6400, F + 1200, '#5a5450', '#3a3632', 120, 50);
  // small high window: grey at night, gold at dawn
  const dawn = o.dawn || 0; rrect(ctx, 700, 160, 300, 130, 8); fillStroke(ctx, mix('#2a3048', '#f2c46a', dawn), 8); line(ctx, 850, 160, 850, 290, 6);
  if (dawn > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; path(ctx, [[700, 290], [1000, 290], [700 - 300, F + 200], [400 - 300, F + 200]]); ctx.fillStyle = `rgba(255,200,110,${.32 * dawn})`; ctx.fill(); ctx.restore(); }
  // steps coming down on the left, ending at the heavy door at their top
  rrect(ctx, -2600, F - 770, 2700, 770, 0); fillStroke(ctx, '#6a645e', 5); // landing in front of the door
  for (let i = 0; i < 7; i++) { rrect(ctx, 100 + i * 110, F - 110 * (6 - i) - 110, 110, 110 * (7 - i), 0); fillStroke(ctx, '#6a645e', 4); }
  if (o.door !== false) { const dx = -560, dy = F - 770 - 700; rrect(ctx, dx, dy, 340, 700, 6); fillStroke(ctx, '#4a3a2e', 7); for (const hy of [dy + 120, dy + 580]) rrect(ctx, dx + 10, hy, 120, 30, 6), fillStroke(ctx, '#2a2a2e', 4); if (o.gap) { path(ctx, [[dx, dy + 60], [dx - 40 * o.gap, dy + 120], [dx - 40 * o.gap, dy + 640], [dx, dy + 700]]); ctx.fillStyle = '#0a0a0c'; ctx.fill(); } }
  shelves(ctx, 1150, F - 760, 900, 760, t, o.glow || 0);
  ctx.fillStyle = '#3a3430'; ctx.fillRect(-2600, F, 6400, 900); line(ctx, -2600, F, 3800, F, 6);
  // lantern light (warm) where Mrs. Okafor set it down
  if (o.lantern !== false) { const lx = o.lantern || 560; const g = ctx.createRadialGradient(lx, F - 90, 20, lx, F - 90, 900); g.addColorStop(0, 'rgba(255,200,120,.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(lx - 900, F - 990, 1800, 1300); ctx.restore(); lantern(ctx, lx, F, 1); }
}
function lantern(ctx, x, F, s) { ctx.save(); ctx.translate(x, F); ctx.scale(s, s); rrect(ctx, -34, -110, 68, 100, 14); fillStroke(ctx, '#ffd88a', 6); rrect(ctx, -40, -124, 80, 18, 6); fillStroke(ctx, '#3a3a3e', 5); rrect(ctx, -40, -14, 80, 14, 6); fillStroke(ctx, '#3a3a3e', 5); ctx.beginPath(); ctx.arc(0, -124, 26, Math.PI, 0); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
// a shelf pushed against the basement door (leaning on it)
function barricadeShelf(ctx, x, F, shake = 0) { ctx.save(); ctx.translate(x + shake, F); rrect(ctx, 0, -620, 360, 620, 6); fillStroke(ctx, '#6b4a30', 6); for (let r = 1; r < 4; r++) line(ctx, 10, -620 + r * 155, 350, -620 + r * 155, 10, '#4a3220'); for (let i = 0; i < 6; i++) { rrect(ctx, 20 + (i % 3) * 110, -620 + Math.floor(i / 3) * 155 + 60, 70, 90, 6); fillStroke(ctx, ['#c94b3b', '#e0b13a', '#4f86c6'][i % 3], 4); } ctx.restore(); }
