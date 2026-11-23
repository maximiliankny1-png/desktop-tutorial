// ---------- sets C (The Road to the Sea): the yellow bus, road (driving), bus interior, petrol station, night camp, broken bridge, railcar, the sea ----------
// Same conventions as sets A/B: ground y 880, a person is ~520 tall, Biscuit ~236. Driving sets keep the bus still in the world and scroll the world past it.
const BUS_L = 2180, BUS_H = 800, BUS_X = 0;   // rear bumper at BUS_X, front at BUS_X + BUS_L, facing right
function skyFor(c, tod, sunX = 1500, sunY = 360) {
  const S = { day: [['#9cc3d6', 0], ['#d8e4dc', .6], ['#eee8d2', 1]], dusk: [['#3b2a52', 0], ['#b8584a', .5], ['#f2a35a', .8], ['#f7c77a', 1]],
    night: [['#070a1c', 0], ['#141b3e', .6], ['#2a2c52', 1]], dawn: [['#4a5a86', 0], ['#c98a86', .55], ['#f3c79a', 1]], grey: [['#9aa6ad', 0], ['#c6cbc6', .7], ['#d8d9d0', 1]] }[tod] || [];
  vgrad(c, 0, 0, W, H, S.map(([col, o]) => [o, col]));
  if (tod === 'night') { const R = rng(4); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${.15 + R() * .5})`; c.fillRect(R() * W, R() * 600, R() < .1 ? 4 : 2.5, R() < .1 ? 4 : 2.5); } }
  if (tod === 'day' || tod === 'grey') { glow(c, sunX, sunY, 520, GL_WHITE, tod === 'day' ? .55 : .25); }
  if (tod === 'dusk' || tod === 'dawn') { glow(c, sunX, sunY, 700, 'rgba(255,190,110,A)', .7); circ(c, sunX, sunY, 70); fl(c, tod === 'dusk' ? '#ffd27a' : '#ffe2a8'); }
  const R = rng(tod.length); for (let i = 0; i < 6; i++) { ell(c, R() * W, 90 + R() * 260, 160 + R() * 260, 18 + R() * 16); c.fillStyle = tod === 'night' ? 'rgba(60,70,110,.25)' : tod === 'day' ? 'rgba(255,255,255,.35)' : 'rgba(255,200,160,.22)'; c.fill(); }
}
// the yellow bus (side view, facing right). o: dist (wheels), head 0..1, brake 0..1, tarp 0..1, crowd [{x, kind}] heads in the windows, night 0..1
function yellowBus(c, x, G, o = {}) {
  const sc = o.k || 1; if (sc !== 1) { c.save(); c.translate(x, G); c.scale(sc, sc); const r = yellowBus(c, 0, 0, Object.assign({}, o, { k: 1 })); c.restore(); return r; }
  const L = BUS_L, Hh = BUS_H, y0 = G - Hh, night = o.night || 0, Y = mix('#f2b830', '#6a5a3a', night * .7), Y2 = mix('#d4951c', '#4a3e2a', night * .7), Kc = '#24242a';
  c.save(); c.translate(x, 0);
  c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, L / 2, G + 6, L * .52, 26); c.fill();
  // body: long box with a short bonnet at the front
  rr(c, 0, y0 + 40, L - 330, Hh - 150, 46); fl(c, Y); rr(c, L - 360, y0 + 330, 360, Hh - 440, 40); fl(c, Y);
  poly(c, [[L - 360, y0 + 40], [L - 300, y0 + 40], [L - 230, y0 + 330], [L - 360, y0 + 330]], Y);
  c.fillStyle = Y2; c.fillRect(0, y0 + Hh - 250, L, 26); c.fillRect(0, y0 + Hh - 175, L - 20, 18); c.fillStyle = Kc; c.fillRect(0, y0 + Hh - 214, L - 10, 12); c.fillRect(0, y0 + 300, L - 360, 10);
  // roof highlight + rust patches + painted flowers
  c.fillStyle = 'rgba(255,255,255,.22)'; rr(c, 30, y0 + 46, L - 420, 18, 9); c.fill();
  const R = rng(9); for (let i = 0; i < 7; i++) { ell(c, 80 + R() * (L - 500), y0 + 340 + R() * 260, 26 + R() * 40, 14 + R() * 18, R()); c.fillStyle = `rgba(150,72,30,${.35 + R() * .3})`; c.fill(); }
  for (const [fx, fy, col] of [[300, y0 + 460, '#e8483f'], [520, y0 + 500, '#3f8fd6'], [760, y0 + 455, '#f4f2ea'], [1080, y0 + 495, '#d64a9a']]) { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ell(c, fx + Math.cos(a) * 26, fy + Math.sin(a) * 26, 18, 12, a); fl(c, col); } circ(c, fx, fy, 14); fl(c, '#f2c230'); cap(c, fx, fy + 30, fx - 8, fy + 110, 6, '#3f7a2e'); }
  // windows (dark glass with a sky streak), with heads inside
  const wins = []; for (let i = 0; i < 6; i++) wins.push([90 + i * 250, y0 + 120, 200, 160]); wins.push([L - 330, y0 + 110, 120, 180]);
  for (const [wx, wy, ww, wh] of wins) { rr(c, wx, wy, ww, wh, 16); fl(c, mix('#2d3d4e', '#0c1220', night)); }
  for (const q of (o.crowd || [])) busHead(c, q.x, y0 + 290, q.kind, o.t || 0, night);
  for (const [wx, wy, ww, wh] of wins) { c.save(); rr(c, wx, wy, ww, wh, 16); c.clip(); c.fillStyle = `rgba(255,255,255,${.14 - night * .1})`; poly(c, [[wx + ww * .15, wy], [wx + ww * .45, wy], [wx + ww * .2, wy + wh], [wx - ww * .1, wy + wh]]); c.fill(); c.restore(); c.strokeStyle = Y2; c.lineWidth = 10; rr(c, wx, wy, ww, wh, 16); c.stroke(); }
  // door at the front, bumper, lights
  rr(c, L - 470, y0 + 330, 100, Hh - 440, 10); fl(c, mix('#c98a18', '#3a3020', night)); c.fillStyle = mix('#2d3d4e', '#0c1220', night); c.fillRect(L - 458, y0 + 345, 76, 150);
  rr(c, L - 30, G - 210, 60, 50, 12); fl(c, '#3a3a40'); rr(c, -24, G - 210, 50, 50, 12); fl(c, '#3a3a40');
  circ(c, L - 40, y0 + 420, 26); fl(c, o.head ? '#fff6d8' : '#cfd2c8'); circ(c, 18, y0 + 420, 24); fl(c, o.brake ? '#ff3a2e' : '#8a2a24');
  // jerrycans strapped to the back ladder
  const nC = o.cans != null ? o.cans : 6; if (nC) { cap(c, -10, y0 + 230, -150, y0 + 230, 10, '#4a4a52'); cap(c, -10, y0 + 470, -150, y0 + 470, 10, '#4a4a52'); cap(c, -150, y0 + 220, -150, y0 + 480, 10, '#4a4a52'); }
  for (let i = 0; i < nC; i++) { const jx = -80 + (i % 2) * 64 - 64, jy = y0 + 236 + Math.floor(i / 2) * 78; rr(c, jx, jy, 58, 70, 10); fl(c, '#c8412d'); rr(c, jx + 14, jy - 12, 28, 14, 5); fl(c, '#8a2a1e'); if (i >= 4) break; }
  // wheels: tyre, hub with spokes turning with the distance
  for (const wx of [330, L - 520]) { circ(c, wx, G - 104, 110); fl(c, Y2); circ(c, wx, G - 104, 100); fl(c, '#1d1d22'); circ(c, wx, G - 104, 46); fl(c, '#8a8e94'); const a = (o.dist || 0) / 100; for (let k = 0; k < 5; k++) cap(c, wx, G - 104, wx + Math.cos(a + k * 1.257) * 40, G - 104 + Math.sin(a + k * 1.257) * 40, 8, '#5a5e64'); }
  if (o.tarp > 0) { c.save(); c.globalAlpha = o.tarp; const sag = 40; c.beginPath(); c.moveTo(-40, G); c.lineTo(-60, y0 + 30); c.quadraticCurveTo(L / 2, y0 - 40 + sag, L + 60, y0 + 30); c.lineTo(L + 40, G); c.closePath(); fl(c, '#56604e'); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 6; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * L / 8, y0 + 20); c.quadraticCurveTo(i * L / 8 + 30, G - 300, i * L / 8 - 20, G); c.stroke(); } c.restore(); }
  c.restore();
  if (o.head) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(x + L, 0, x + L + 1900, 0); g.addColorStop(0, `rgba(255,246,210,${.55 * o.head})`); g.addColorStop(1, 'rgba(255,246,210,0)'); c.fillStyle = g; poly(c, [[x + L - 30, y0 + 400], [x + L + 1900, y0 + 120], [x + L + 1900, G + 260], [x + L - 30, y0 + 445]]); c.fill(); glow(c, x + L - 40, y0 + 420, 160, GL_WHITE, .8 * o.head); c.restore(); }
  if (o.brake) { glow(c, x + 18, y0 + 420, 420 * o.brake, GL_RED, .55 * o.brake); glow(c, x - 120, G - 60, 900 * o.brake, GL_RED, .28 * o.brake); }
}
function busHead(c, x, y, kind, t, night) { // a little head seen through a bus window
  const d = night ? .55 : 1; c.save(); c.translate(x, y); c.globalAlpha = .55 + .45 * d;
  if (kind === 'B') { circ(c, 0, -10, 46); fl(c, '#b9794a'); ell(c, 38, 2, 30, 20); fl(c, '#e6c79a'); circ(c, 64, -4, 9); fl(c, '#24242c'); ell(c, -34, 0, 18, 34, .3); fl(c, '#9a6038'); poly(c, [[-30, -48], [-30, -72], [-16, -56], [-4, -78], [8, -56], [22, -72], [24, -48]], '#f2c230'); }
  else { circ(c, 0, 0, 62); fl(c, kind === 'T' ? '#eee3d0' : '#f2ece0'); c.fillStyle = '#24242c'; ell(c, 30, -2, 7, 11); c.fill();
    if (kind === 'M') { c.save(); circ(c, 0, 0, 62); c.clip(); c.fillStyle = '#d6403f'; c.fillRect(-70, -32, 140, 18); c.restore(); }
    if (kind === 'O') { circ(c, -40, -42, 22); fl(c, '#b9b8bf'); c.strokeStyle = '#3a3a44'; c.lineWidth = 4; circ(c, 30, -2, 17); c.stroke(); }
    if (kind === 'T') { c.fillStyle = '#3a2f2a'; c.beginPath(); c.arc(-6, -10, 60, Math.PI * 1.05, Math.PI * 1.85); c.closePath(); c.fill(); } }
  c.restore();
}
// the world rolling past: far hills / city / mountains, mid trees / pylons, near verge. dist = how far the bus has driven (px)
function roadWorld(c, t, cam, o) {
  const tod = o.tod || 'day', v = o.variant || 'fields', dist = o.dist || 0, night = tod === 'night' ? 1 : tod === 'dusk' ? .35 : 0, G = 880;
  layer(c, cam, 0, () => skyFor(c, tod, o.sunX || 1500, o.sunY || (tod === 'dusk' ? 600 : 330)));
  const wrapX = (x, span) => ((x % span) + span) % span;
  layer(c, cam, .1, () => { // far: city, rolling hills, or mountains
    const off = -dist * .1;
    if (v === 'city') skyBuildings(c, 11, -2000 + wrapX(off, 2000) - 2000, 6000, 760, 260, 360, mix('#a7b4b0', '#2a2a48', night), mix('#97a5a1', '#22223c', night), 0, '#8fb48a');
    else if (v === 'mountain') { const R = rng(7); for (let k = 0; k < 2; k++) { c.fillStyle = k ? mix('#7d8f9a', '#30304c', night) : mix('#9fb0b8', '#3a3a58', night); c.beginPath(); c.moveTo(-3000, 900); for (let x = -3000; x < 7000; x += 260) c.lineTo(x + wrapX(off * (k ? 1.4 : 1), 260), 520 + k * 90 - ((Math.sin(x * .004 + k) + 1) * 150 + R() * 70)); c.lineTo(7000, 900); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let x = -2600; x < 6000; x += 1040) { const px = x + wrapX(off, 1040); poly(c, [[px - 60, 300], [px, 250], [px + 70, 310], [px + 20, 300]]); c.fill(); } }
    else { c.fillStyle = mix('#a9c49a', '#2a3a3a', night); c.beginPath(); c.moveTo(-3000, 900); for (let x = -3000; x < 7000; x += 200) c.lineTo(x + wrapX(off, 200), 700 - Math.sin((x + 3000) * .0025) * 60); c.lineTo(7000, 900); c.closePath(); c.fill(); }
  });
  layer(c, cam, .35, () => { // mid: trees, pylons, the odd farmhouse
    const off = -dist * .35, span = 900;
    for (let i = -6; i < 12; i++) { const bx = i * span + wrapX(off, span), R = rng(i + 99);
      if (v === 'mountain') { for (let k = 0; k < 5; k++) pine(c, bx + k * 170, 830 - (k % 2) * 20, 210 + R() * 120, mix('#2f5a3a', '#14261e', night)); }
      else if (v === 'city') { c.fillStyle = mix('#8a9894', '#22283a', night); c.fillRect(bx, 560, 300, 400); for (let wy = 600; wy < 800; wy += 60) for (let wx = bx + 30; wx < bx + 270; wx += 60) { c.fillStyle = mix('#5d6e6a', '#161a2a', night); c.fillRect(wx, wy, 30, 36); } ell(c, bx + 150, 560, 160, 30); fl(c, mix('#6f9a5a', '#20302a', night)); }
      else { if (i % 3 === 0) pylon(c, bx + 400, 840, night); for (let k = 0; k < 3; k++) { const tx = bx + 120 + k * 260; cap(c, tx, 840, tx, 760, 16, mix('#5a4030', '#20180f', night)); circ(c, tx, 730, 70 + R() * 30); fl(c, mix('#5f9a46', '#1c2c20', night)); circ(c, tx + 40, 750, 50); fl(c, mix('#4f8a3a', '#18261c', night)); } }
    }
  });
  layer(c, cam, 1, () => {
    // road: far shoulder, two lanes, near shoulder, verge
    c.fillStyle = mix('#7d8a6a', '#1e2420', night); c.fillRect(-3000, G - 160, 9000, 60);
    c.fillStyle = mix('#5a5c60', '#1c1d24', night); c.fillRect(-3000, G - 100, 9000, 240);
    c.fillStyle = mix('#6a6c70', '#202128', night); c.fillRect(-3000, G - 100, 9000, 14);
    c.fillStyle = mix('#e9d9a0', '#4a4630', night); for (let i = -8; i < 20; i++) c.fillRect(-3000 + i * 420 + wrapX(-dist, 420), G + 10, 220, 12);
    const R2 = rng(3); c.strokeStyle = 'rgba(20,20,26,.35)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { let x = -3000 + wrapX(-dist + R2() * 9000, 9000), y = G - 80 + R2() * 210; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (R2() - .3) * 70; y += (R2() - .5) * 20; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = mix('#6f9a4a', '#1c2a1e', night); c.fillRect(-3000, G + 140, 9000, 1400); const R3 = rng(5); for (let i = 0; i < 40; i++) weeds(c, -3000 + wrapX(-dist + R3() * 9000, 9000), G + 170 + R3() * 500, 1.2, i);
    // dead cars on the far lane, rolling past
    if (o.cars !== false) for (let i = -3; i < 8; i++) { const cx = i * 1500 + wrapX(-dist, 1500) + 300, R = rng(i * 7 + 3); if (R() < .55) wreck(c, cx, G - 70, 360, ['#8a4b3a', '#4a6a8a', '#8a7a3a', '#5a6a50', '#6a5a6a'][(i + 9) % 5], R() < .5 ? 1 : -1, i + 20); }
    // the jam: a wall of cars ahead of the bus, getting closer as it stops
    if (o.jam != null) { const jx = BUS_X + BUS_L + 260 + o.jam; for (let k = 0; k < 9; k++) { wreck(c, jx + k * 430, G - 60 + (k % 2) * 40, 420, ['#8a4b3a', '#4a6a8a', '#c9a23a', '#5a6a50', '#6a5a6a'][k % 5], k % 2 ? 1 : -1, k + 40); if (k % 3 === 1) wreck(c, jx + k * 430 + 140, G - 140, 380, '#7a7a80', 1, k + 60); } }
    // road sign (route card moments)
    if (o.sign) { const sx = 2900 + wrapX(-dist * 0, 1) - o.sign; cap(c, sx, G - 160, sx, G - 640, 14, '#7a7e84'); cap(c, sx + 360, G - 160, sx + 360, G - 640, 14, '#7a7e84'); c.save(); c.translate(sx + 180, G - 690); c.rotate(.12); rr(c, -230, -110, 460, 220, 16); fl(c, '#2f7a4a'); c.strokeStyle = '#f4f2ea'; c.lineWidth = 6; rr(c, -214, -94, 428, 188, 10); c.stroke(); c.fillStyle = '#f4f2ea'; c.font = '700 50px Poppins'; c.textAlign = 'center'; c.fillText('COAST', 0, -14); c.font = '700 64px Poppins'; c.fillText('1090', 0, 62); c.restore(); }
  });
}
function pine(c, x, y, h, col) { poly(c, [[x, y - h], [x + h * .28, y - h * .35], [x + h * .12, y - h * .38], [x + h * .36, y], [x - h * .36, y], [x - h * .12, y - h * .38], [x - h * .28, y - h * .35]], col); cap(c, x, y, x, y + 20, 14, '#3a2a20'); }
function pylon(c, x, y, night) { const col = mix('#8a8e94', '#2a2c34', night); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 50, y); c.lineTo(x - 10, y - 420); c.lineTo(x + 10, y - 420); c.lineTo(x + 50, y); c.moveTo(x - 90, y - 330); c.lineTo(x + 90, y - 330); c.moveTo(x - 70, y - 260); c.lineTo(x + 70, y - 260); c.moveTo(x - 40, y); c.lineTo(x + 30, y - 200); c.lineTo(x - 30, y - 200); c.lineTo(x + 40, y); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 90, y - 330); c.quadraticCurveTo(x - 500, y - 260, x - 900, y - 330); c.moveTo(x + 90, y - 330); c.quadraticCurveTo(x + 500, y - 260, x + 900, y - 330); c.stroke(); }
SETS.road = {
  cx: BUS_X + BUS_L / 2, ground: () => 880, wideX: BUS_X + BUS_L / 2 + 200, wideY: 600, wideZ: .56, spots: { reveal: [2400, 600], shadows: [] },
  draw(c, t, cam, o) {
    roadWorld(c, t, cam, o);
    layer(c, cam, 1, () => { const bob = Math.sin(t * 9) * 2 * (o.speed || 0); c.save(); c.translate(0, bob); yellowBus(c, BUS_X, 880, { dist: o.dist, head: o.head, brake: o.brake, t, night: o.tod === 'night' ? 1 : o.tod === 'dusk' ? .3 : 0, cans: o.cans, crowd: [{ x: 1700, kind: 'O' }, { x: 1440, kind: 'M' }, { x: 1180, kind: 'B' }, { x: 380, kind: 'T' }] }); c.restore();
      for (const q of (o.cling || [])) paleFig(c, q); });
  }
};
// inside the bus: aisle view, windows with the world sliding past, the cast in their seats
const BUS_IN = { O: [1700, 'sit', 1], M: [1300, 'sit', 1], T: [430, 'lie', 1], B: [930, 'stand', 1] }, BUS_SEAT = 200;
SETS.busint = {
  cx: 1000, ground: x => 880 - BUS_SEAT, spots: { reveal: [1000, 520], shadows: [] },
  draw(c, t, cam, o) {
    const night = o.tod === 'night' ? 1 : o.tod === 'dusk' ? .4 : 0, G = 880;
    // the world through the windows (drawn first; the shell below has holes where the windows are)
    if (o.outside === 'camp') { layer(c, cam, 0, () => skyFor(c, 'night')); layer(c, cam, .5, () => { c.fillStyle = '#141c18'; c.fillRect(-1000, 420, 4000, 900); const R = rng(8); for (let i = 0; i < 40; i++) eyesPair(c, -800 + R() * 3600, 440 + R() * 60, .7); }); }
    else roadWorld(c, t, { x: cam.x, y: cam.y + 260, z: cam.z * .8 }, Object.assign({}, o, { cars: (o.speed || 0) > 0 }));
    layer(c, cam, 1, () => {
      // shell: ceiling, wall panels between windows, floor, seats
      c.beginPath(); c.rect(-700, -400, 3400, 1800); for (let i = 0; i < 7; i++) c.rect(-80 + i * 300 + 250, 150, -250, 300); c.rect(2180, 120, -300, 420); c.fillStyle = mix('#e9e1c8', '#2a2a34', night); c.fill('evenodd');
      for (let i = 0; i < 7; i++) { c.strokeStyle = mix('#8a8270', '#18181e', night); c.lineWidth = 12; c.strokeRect(-80 + i * 300, 150, 250, 300); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(-80 + i * 300 + 20, 160, 30, 280); }
      c.strokeStyle = mix('#8a8270', '#18181e', night); c.lineWidth = 16; c.strokeRect(1880, 120, 300, 420);
      c.fillStyle = mix('#cfc4a4', '#202028', night); c.fillRect(-700, 40, 3400, 50); for (let i = 0; i < 7; i++) { c.fillStyle = mix('#3a6a9a', '#14202c', night); c.fillRect(-60 + i * 300, 52, 180, 26); }   // luggage rack + ads
      for (let i = 0; i < 7; i++) { c.fillStyle = mix('#cfc4a4', '#22222a', night); c.fillRect(-80 + i * 300, 430, 250, 22); cap(c, -80 + i * 300 + 125, 150, -80 + i * 300 + 125, 160, 4, '#9a9a9a'); }
      cap(c, -600, 120, 2600, 120, 10, mix('#b8b8b8', '#4a4a52', night)); for (let i = 0; i < 8; i++) cap(c, -60 + i * 300, 120, -60 + i * 300, G, 8, mix('#c8c8c8', '#4a4a52', night));
      c.fillStyle = mix('#5a5650', '#1a1a20', night); c.fillRect(-600, G, 3200, 300); c.fillStyle = mix('#6e6a62', '#202026', night); for (let i = -2; i < 12; i++) c.fillRect(i * 220, G + 20, 120, 8);
      for (let i = 0; i < 6; i++) { const sx = -40 + i * 300; rr(c, sx, G - BUS_SEAT - 20, 220, 40, 12); fl(c, mix('#4f7a5a', '#1c2a22', night)); rr(c, sx + 200, G - BUS_SEAT - 230, 34, 250, 14); fl(c, mix('#457050', '#18241e', night)); rr(c, sx + 20, G - BUS_SEAT + 20, 16, BUS_SEAT - 20, 4); fl(c, '#6a6a70'); }
      // the driver's corner: dashboard, big steering wheel, the windscreen
      rr(c, 1800, G - 330, 420, 80, 16); fl(c, mix('#3a3a40', '#141418', night)); c.save(); c.translate(1900, G - 330); c.rotate(-.55); c.lineWidth = 22; c.strokeStyle = '#2a2a30'; ell(c, 0, 0, 120, 120); c.stroke(); cap(c, 0, 0, 0, 120, 14, '#2a2a30'); c.restore();
      if (o.brake) glow(c, -300, 400, 900, GL_RED, .45 * o.brake);
    });
  }
};
function eyesPair(c, x, y, s = 1) { c.fillStyle = '#ffe9d0'; circ(c, x - 7 * s, y, 3.5 * s); c.fill(); circ(c, x + 7 * s, y, 3.5 * s); c.fill(); glow(c, x, y, 26 * s, 'rgba(255,240,220,A)', .25); }
// ===== PETROL STATION (Marrow Creek): canopy and pumps, the shop with a glass door at x 1750, the bus parked on the left =====
const STN_DOOR = 1750, STN_CAP = 1120;
SETS.station = {
  cx: 960, ground: () => 880, spots: { reveal: [1750, 560], shadows: [[1750, 700]] },
  draw(c, t, cam, o) {
    const G = 880, cl = o.cloud || 0;
    layer(c, cam, 0, () => { skyFor(c, 'day', 600, 260); if (cl > 0) { c.fillStyle = `rgba(60,66,80,${.35 * cl})`; c.fillRect(0, 0, W, H); } });
    layer(c, cam, .2, () => { c.fillStyle = '#a9c49a'; c.beginPath(); c.moveTo(-2000, 800); for (let x = -2000; x < 6000; x += 300) c.lineTo(x, 640 - Math.sin(x * .002) * 50); c.lineTo(6000, 800); c.fill(); poly(c, [[300, 640], [360, 470], [420, 640]], '#e9e1c8'); c.fillStyle = '#e9e1c8'; c.fillRect(330, 560, 60, 120); cap(c, 360, 470, 360, 430, 6, '#5a5a60'); cap(c, 344, 446, 376, 446, 6, '#5a5a60'); });
    layer(c, cam, .5, () => { skyBuildings(c, 77, -1500, 5000, 800, 160, 140, '#b9b2a2', '#8a8476', 0, '#7fa87a'); });
    layer(c, cam, 1, () => {
      c.fillStyle = '#9a968c'; c.fillRect(-2000, G - 30, 7000, 700); c.fillStyle = '#8a867c'; c.fillRect(-2000, G - 30, 7000, 24); c.fillStyle = 'rgba(30,30,36,.25)'; for (let i = 0; i < 12; i++) c.fillRect(-1500 + i * 460, G + 120, 300, 8);
      // the shop: low building, sign, glass door with faces
      rr(c, 1380, G - 520, 900, 520, 6); fl(c, '#e2d6bb'); c.fillStyle = '#c7413a'; c.fillRect(1360, G - 560, 940, 60); c.fillStyle = '#fff'; c.font = '700 44px Poppins'; c.textAlign = 'center'; c.fillText('MARROW CREEK FUEL & FOOD', 1830, G - 515);
      c.fillStyle = '#1a1d22'; c.fillRect(1440, G - 420, 220, 260); c.fillRect(2000, G - 420, 220, 260); const dOpen = o.door || 0; c.fillRect(STN_DOOR - 90, G - 460, 180, 460);
      const fk = o.faces || 0; if (fk > 0) { const R = rng(5); for (let i = 0; i < 12; i++) { const fx = [STN_DOOR - 50, STN_DOOR + 40, 1490, 1560, 1620, 2060, 2140, 2190, STN_DOOR, 1520, 2100, STN_DOOR - 10][i], fy = G - 330 + (i % 3) * 30 - (i > 8 ? 60 : 0); if (R() * 1.2 > fk + .1 - i * .05) continue; c.save(); c.globalAlpha = clamp(fk * 3 - i * .2); circ(c, fx, fy, 40); fl(c, '#9aa592'); c.fillStyle = '#1b1c20'; ell(c, fx + 12, fy - 4, 6, 9); c.fill(); ell(c, fx - 12, fy - 4, 6, 9); c.fill(); c.restore(); } }
      c.save(); c.globalAlpha = .45; c.fillStyle = '#a8c8d8'; poly(c, [[1450, G - 410], [1500, G - 410], [1460, G - 170], [1440, G - 170]]); c.fill(); poly(c, [[2010, G - 410], [2060, G - 410], [2020, G - 170], [2000, G - 170]]); c.fill(); c.restore();
      // the door: a glass panel swinging open (darker gap)
      c.save(); c.translate(STN_DOOR - 90, G - 460); c.scale(1 - dOpen * .8, 1); c.fillStyle = 'rgba(160,190,210,.35)'; c.fillRect(0, 0, 180, 460); c.strokeStyle = '#7a7e84'; c.lineWidth = 10; c.strokeRect(0, 0, 180, 460); c.restore();
      // canopy on four posts, two pumps
      for (const px of [380, 1180]) cap(c, px, G, px, G - 620, 30, '#d9d6cf'); c.fillStyle = '#f4f2ea'; c.fillRect(260, G - 700, 1040, 90); c.fillStyle = '#c7413a'; c.fillRect(260, G - 625, 1040, 18);
      for (const px of [620, 940]) { rr(c, px - 70, G - 330, 140, 330, 14); fl(c, '#c7413a'); rr(c, px - 50, G - 300, 100, 70, 8); fl(c, '#e9e1c8'); c.fillStyle = '#2a2a30'; c.font = '700 30px Poppins'; c.fillText('0.00', px, G - 255); cap(c, px + 70, G - 220, px + 110, G - 120, 10, '#2a2a30'); }
      // the underground tank cap + the siphon hose and bucket
      ell(c, STN_CAP, G + 30, 60, 16); fl(c, '#6a6a70'); ell(c, STN_CAP, G + 26, 44, 10); fl(c, '#3a3a40');
      if (o.hose) { c.beginPath(); c.moveTo(STN_CAP, G + 26); c.quadraticCurveTo(STN_CAP - 120, G - 60, STN_CAP - 220, G + 10); c.lineWidth = 10; c.strokeStyle = '#3f7a5a'; c.stroke(); rr(c, STN_CAP - 270, G - 40, 90, 80, 10); fl(c, '#8a8e94'); }
      for (let i = 0; i < Math.min(6, o.cans || 0); i++) { const jx = STN_CAP - 440 - (i % 3) * 80, jy = G - (Math.floor(i / 3) * 90); rr(c, jx, jy - 90, 64, 90, 10); fl(c, '#c8412d'); rr(c, jx + 16, jy - 104, 30, 16, 5); fl(c, '#8a2a1e'); }
      for (let i = 0; i < 20; i++) weeds(c, -1500 + i * 330 + (i * 41 % 90), G - 20 + (i % 3) * 40, .8, i);
      // the bus, parked in the sun on the left
      yellowBus(c, -2300, G + 60, { t, cans: o.busCans != null ? o.busCans : 0 });
    });
    if (cl > 0) layer(c, cam, 1, () => { c.fillStyle = `rgba(30,34,52,${.5 * cl})`; const x0 = lerp(-2800, -2600, cl), x1 = lerp(-2400, 4400, cl); c.fillRect(x0, -200, x1 - x0, 1600); });
  }
};
// ===== NIGHT CAMP: open field, the bus parked facing the road on the right, the ring of lanterns, the fire, the ring of Pale =====
const CAMP_BUS = 1650, CAMP_LANTERNS = [[-260, 1], [80, 1.2], [300, .9], [980, 1.1], [1560, .9], [-520, .8]];
SETS.camp = {
  cx: 900, ground: () => 880, wideX: 2000, wideY: 580, wideZ: .6, spots: { reveal: [500, 640], shadows: [[-700, 760], [2000, 760]] },
  draw(c, t, cam, o) {
    const G = 880, dawn = o.dawn || 0, dusk = o.dusk || 0, dim = o.dim || 0;
    layer(c, cam, 0, () => { if (dawn > 0) { skyFor(c, 'night'); c.globalAlpha = dawn; skyFor(c, 'dawn', 1500, 560); c.globalAlpha = 1; } else if (dusk > 0) { skyFor(c, 'night'); c.globalAlpha = dusk; skyFor(c, 'dusk', 1500, 620); c.globalAlpha = 1; } else skyFor(c, 'night'); });
    const nt = 1 - Math.max(dawn, dusk * .7);
    layer(c, cam, .2, () => { c.fillStyle = mix('#7d8a7a', '#141a20', nt); c.beginPath(); c.moveTo(-2000, 760); for (let x = -2000; x < 6000; x += 240) c.lineTo(x, 640 - Math.sin(x * .0021) * 70); c.lineTo(6000, 760); c.fill(); });
    layer(c, cam, .5, () => { c.fillStyle = mix('#6f8a5a', '#121a16', nt); c.fillRect(-2000, 700, 6000, 400); const R = rng(4); for (let i = 0; i < 14; i++) { const tx = -1400 + i * 340; cap(c, tx, 740, tx, 680, 10, mix('#4a3a2a', '#100c0a', nt)); circ(c, tx, 660, 40 + R() * 20); fl(c, mix('#4f7a3a', '#0e1812', nt)); } });
    layer(c, cam, 1, () => {
      c.fillStyle = mix('#6f9a4a', '#16221a', nt); c.fillRect(-3000, G - 40, 8000, 700);
      for (let i = 0; i < 60; i++) weeds(c, -2400 + i * 110 + (i * 37 % 60), G + 20 + (i % 5) * 40, .8, i);
      if (dawn > .3) { c.strokeStyle = `rgba(60,80,40,${.5 * dawn})`; c.lineWidth = 16; ell(c, 700, G + 60, 1700, 90); c.stroke(); }   // the flattened ring in the grass
      // the ring of Pale out in the dark (eyes + silhouettes), beyond the lantern light
      const rk = o.ring || 0; if (rk > 0) { const R = rng(12); for (let i = 0; i < 44; i++) { const back = i % 3 === 0, x = -2300 + i * 130 + R() * 60, y = back ? G - 40 : G + 10; if (x > -700 && x < 2500) continue; c.save(); c.globalAlpha = clamp(rk * 2 - i * .02) * (1 - dawn); paleFig(c, { x, y, s: back ? 330 : 500, pose: 'stand', shade: true, seed: i, t, flip: x < 700 ? 1 : -1, headTilt: .1 }); c.restore(); } }
      // lanterns and the fire
      CAMP_LANTERNS.forEach(([lx, k], i) => { const on = clamp(1 - dim * (1 + i * .25)) * (1 - dawn); cap(c, lx, G + 10, lx, G - 40, 6, '#3a3a40'); rr(c, lx - 22, G - 90, 44, 56, 8); fl(c, '#3a3a40'); rr(c, lx - 14, G - 82, 28, 40, 4); fl(c, mix('#5a5040', '#ffd977', on)); if (on > .05) glow(c, lx, G - 60, 420 * k * (.6 + .4 * on), GL_AMBER, .45 * on); });
      if (o.fire !== false) { campfire(c, 860, G + 10, 1, t); glow(c, 860, G - 60, 700, GL_AMBER, .35 * (1 - dawn)); }
      yellowBus(c, CAMP_BUS, G - 40, { k: .8, t, head: o.head, brake: o.brake, night: nt, cans: o.cans != null ? o.cans : 4 });
    });
  }
};
// ===== THE BRIDGE: a steel bridge over a gorge, the middle gone, a service walkway bolted along the front edge; railway station + railcar on the far side =====
const BR_GAP0 = 1350, BR_GAP1 = 2350, BR_RAIL = 2750;
SETS.bridge = {
  cx: 1300, ground: x => 880, wideX: 1600, wideY: 560, wideZ: .58, spots: { reveal: [1850, 700], shadows: [] },
  draw(c, t, cam, o) {
    const G = 880, drop = o.drop || 0;
    layer(c, cam, 0, () => { skyFor(c, 'day', 1300, 220); });
    layer(c, cam, .1, () => { const R = rng(7); for (let k = 0; k < 2; k++) { c.fillStyle = k ? '#7d8f9a' : '#9fb0b8'; c.beginPath(); c.moveTo(-2000, 1000); for (let x = -2000; x < 6000; x += 300) c.lineTo(x, 480 + k * 90 - ((Math.sin(x * .004 + k) + 1) * 140 + R() * 60)); c.lineTo(6000, 1000); c.closePath(); c.fill(); } c.fillStyle = 'rgba(255,255,255,.8)'; for (let x = -1500; x < 5000; x += 1100) { poly(c, [[x - 60, 280], [x, 230], [x + 70, 290], [x + 20, 280]]); c.fill(); } });
    layer(c, cam, .45, () => { for (let i = 0; i < 40; i++) pine(c, -1600 + i * 170, 760 + (i % 3) * 20, 200 + (i * 37 % 90), '#2f5a3a'); });
    layer(c, cam, 1, () => {
      // the gorge under the deck: cliffs, depth haze, the silver river far below
      vgrad(c, BR_GAP0 - 500, G + 40, BR_GAP1 - BR_GAP0 + 1000, 1400, [[0, '#4a5a5e'], [.6, '#2a3436'], [1, '#1a2224']]);
      c.fillStyle = '#5a6468'; poly(c, [[-3000, G + 40], [BR_GAP0 - 200, G + 40], [BR_GAP0 + 100, G + 900], [-3000, G + 900]]); c.fill(); poly(c, [[BR_GAP1 + 200, G + 40], [6000, G + 40], [6000, G + 900], [BR_GAP1 - 100, G + 900]]); c.fill();
      vgrad(c, BR_GAP0 - 200, G + 150, BR_GAP1 - BR_GAP0 + 400, 600, [[0, 'rgba(10,16,20,.55)'], [1, 'rgba(10,16,20,.15)']]); cap(c, BR_GAP0 + 250, G + 560, BR_GAP1 - 250, G + 540, 16, '#c8d8e0'); glow(c, (BR_GAP0 + BR_GAP1) / 2, G + 550, 300, GL_WHITE, .3);
      // deck both sides, with the torn ends hanging
      const deck = (x0, x1) => { c.fillStyle = '#6a6c70'; c.fillRect(x0, G, x1 - x0, 60); c.fillStyle = '#4a4c52'; c.fillRect(x0, G + 60, x1 - x0, 90); for (let x = x0; x < x1; x += 120) { cap(c, x, G + 150, x + 60, G + 60, 8, '#3a3c42'); } };
      deck(-3000, BR_GAP0); deck(BR_GAP1, 6000);
      poly(c, [[BR_GAP0, G], [BR_GAP0 + 160, G + 120], [BR_GAP0 + 90, G + 260], [BR_GAP0, G + 150]], '#5a5c60'); poly(c, [[BR_GAP1, G], [BR_GAP1 - 140, G + 140], [BR_GAP1 - 60, G + 300], [BR_GAP1, G + 150]], '#5a5c60');
      for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(BR_GAP0 + 20, G + 40 + k * 18); c.quadraticCurveTo(BR_GAP0 + 160, G + 300 + k * 40, BR_GAP0 + 60 + k * 30, G + 520 + k * 30); c.lineWidth = 5; c.strokeStyle = '#3a3c42'; c.stroke(); }
      // truss: girders above both deck ends
      for (const [x0, x1] of [[-3000, BR_GAP0 - 40], [BR_GAP1 + 40, 6000]]) { cap(c, x0, G - 520, x1, G - 520, 22, '#8a5a3e'); for (let x = x0 - (x0 % 260); x < x1; x += 260) { cap(c, x, G, x + 130, G - 520, 14, '#8a5a3e'); cap(c, x + 260, G, x + 130, G - 520, 14, '#8a5a3e'); } }
      // the service walkway across the gap (sags a hand's width after the bolt snaps)
      const sag = x => drop * 22 * Math.sin(clamp((x - BR_GAP0) / (BR_GAP1 - BR_GAP0)) * Math.PI);
      c.beginPath(); for (let x = BR_GAP0 - 40; x <= BR_GAP1 + 40; x += 20) x === BR_GAP0 - 40 ? c.moveTo(x, G + sag(x)) : c.lineTo(x, G + sag(x)); c.lineWidth = 16; c.strokeStyle = '#7a7e84'; c.stroke();
      for (let x = BR_GAP0; x <= BR_GAP1; x += 70) { cap(c, x, G + sag(x), x, G + 40 + sag(x), 4, '#5a5e64'); cap(c, x, G + sag(x) - 4, x, G - 230 + sag(x), 6, '#8a8e94'); } c.beginPath(); for (let x = BR_GAP0; x <= BR_GAP1; x += 20) x === BR_GAP0 ? c.moveTo(x, G - 230 + sag(x)) : c.lineTo(x, G - 230 + sag(x)); c.lineWidth = 8; c.strokeStyle = '#8a8e94'; c.stroke();
      // far side: little station + rails + the yellow railcar
      rr(c, 3150, G - 460, 640, 460, 6); fl(c, '#c9b48a'); poly(c, [[3110, G - 460], [3830, G - 460], [3730, G - 580], [3210, G - 580]], '#8a3a2e'); c.fillStyle = '#2a2a30'; c.fillRect(3420, G - 280, 120, 280); c.fillStyle = '#e9e1c8'; c.fillRect(3240, G - 400, 120, 90); c.fillRect(3600, G - 400, 120, 90);
      railcar(c, BR_RAIL, G, { t, oil: o.oil, pump: o.pump || 0 });
      // the bus, abandoned at the near end
      if (o.bus !== false) yellowBus(c, -2600, G, { t, cans: 0 });
    });
  }
};
function railcar(c, x, G, o = {}) { // flat yellow hand-pump railcar on rails; deck top at G - 110; pump handle seesaws around x + 560
  cap(c, x - 3000, G + 10, x + 4000, G + 10, 10, '#6a6a70'); for (let i = -30; i < 40; i++) { c.fillStyle = '#5a4030'; c.fillRect(x + i * 130 + ((o.slide || 0) % 130), G + 14, 70, 22); }
  rr(c, x, G - 110, 1120, 60, 10); fl(c, '#e8b830'); c.fillStyle = '#c99a1c'; c.fillRect(x, G - 60, 1120, 14);
  for (const wx of [150, 970]) { circ(c, x + wx, G - 30, 42); fl(c, '#2a2a30'); circ(c, x + wx, G - 30, 16); fl(c, '#8a8e94'); }
  cap(c, x + 560, G - 110, x + 560, G - 330, 24, '#4a4a52'); const a = Math.sin((o.pump || 0)) * .28; c.save(); c.translate(x + 560, G - 340); c.rotate(a); cap(c, -330, 0, 330, 0, 18, '#3a3a42'); cap(c, -330, 0, -330, 50, 12, '#3a3a42'); cap(c, 330, 0, 330, 50, 12, '#3a3a42'); c.restore(); circ(c, x + 560, G - 340, 20); fl(c, '#8a8e94');
}
const RAIL_X = 300;   // the railcar in the rail set: deck spans RAIL_X .. RAIL_X + 1120
SETS.rail = {
  cx: 860, ground: x => (x > RAIL_X - 40 && x < RAIL_X + 1160) ? 880 - 110 : 880, wideX: 860, wideY: 560, wideZ: .8, spots: { reveal: [860, 560], shadows: [] },
  draw(c, t, cam, o) {
    const G = 880, dist = o.dist || 0, sea = o.sea || 0, tod = o.tod || 'day';
    const wrapX = (x, span) => ((x % span) + span) % span;
    layer(c, cam, 0, () => skyFor(c, tod, 1400, tod === 'dusk' ? 560 : 300));
    layer(c, cam, .12, () => { c.fillStyle = mix('#9fb0b8', '#8a7a8a', sea); c.beginPath(); c.moveTo(-3000, 900); for (let x = -3000; x < 7000; x += 300) c.lineTo(x + wrapX(-dist * .12, 300), 560 - (Math.sin(x * .003) + 1) * (120 * (1 - sea))); c.lineTo(7000, 900); c.fill(); });
    layer(c, cam, .4, () => { const off = wrapX(-dist * .4, 170); const k = o.forest != null ? o.forest : 1; for (let i = -12; i < 40; i++) { const R = rng(i + 50); if (R() > k) { if (i % 4 === 0) cap(c, i * 170 + off, 840, i * 170 + off, 600, 10, '#6a5a4a'); continue; } pine(c, i * 170 + off, 840 - (i % 3) * 16, 220 + R() * 120, '#2f5a3a'); } if (k < 1) { c.fillStyle = 'rgba(240,210,120,.55)'; c.fillRect(-3000, 760, 9000, 90); } });
    layer(c, cam, 1, () => { c.fillStyle = mix('#6f9a4a', '#c9a84a', (1 - (o.forest != null ? o.forest : 1)) * .6); c.fillRect(-3000, G - 20, 8000, 700); for (let i = -10; i < 30; i++) weeds(c, i * 260 + wrapX(-dist, 260), G + 40 + (i % 3) * 50, .8, i); railcar(c, RAIL_X, G, { t, pump: o.pump || 0, slide: -dist }); });
    if (o.speed > .2) layer(c, cam, 1.5, () => { c.save(); c.filter = 'blur(6px)'; const off = wrapX(-dist * 1.5, 900); for (let i = -4; i < 8; i++) { cap(c, i * 900 + off, 1300, i * 900 + off + 20, 900, 12, '#5a4a3a'); cap(c, i * 900 + off - 200, 940, i * 900 + off + 240, 930, 4, '#3a3a40'); } c.restore(); });
  }
};
// ===== THE SEA: a grassy hill at sunset, the railway buffer, the harbour far below with three grey ships and the figures on the dock =====
SETS.sea = {
  cx: 960, ground: x => 880, spots: { reveal: [2200, 700, 1.35], shadows: [[2350, 780]] },
  draw(c, t, cam, o) {
    const G = 880, sk = o.sunk || 0, dock = o.dock || 0, blink = o.blink || 0;
    layer(c, cam, 0, () => { skyFor(c, 'dusk', 1500, lerp(560, 760, sk)); if (sk > 0) { c.fillStyle = `rgba(10,8,24,${sk * .55})`; c.fillRect(0, 0, W, H); } });
    layer(c, cam, .6, () => { c.translate(-620, -120); // the sea and the harbour (parallax .6: visible from the hill, centred in the reveal shot)
      vgrad(c, -1500, 640, 6000, 600, [[0, mix('#e9a46a', '#3a3050', sk)], [.2, mix('#7a6a8a', '#1c1a30', sk)], [1, mix('#3a4a6a', '#0c0e1c', sk)]]);
      for (let i = 0; i < 40; i++) { const y = 660 + (i % 10) * 26, x = -1400 + ((i * 397 + t * 30 * (i % 3 + 1)) % 6000); cap(c, x, y, x + 80 + (i % 4) * 30, y, 3, `rgba(255,220,170,${.35 * (1 - sk)})`); }
      c.fillStyle = mix('#6a6a74', '#1c1c26', sk); c.fillRect(1900, 760, 1400, 40); for (let i = 0; i < 10; i++) cap(c, 1920 + i * 140, 800, 1920 + i * 140, 860, 10, mix('#4a4a54', '#141420', sk));
      [[1950, 1.3], [2350, 1.5], [2800, 1.25]].forEach(([sx, k]) => { c.save(); c.translate(sx, 760); c.scale(k, k); poly(c, [[-200, -20], [230, -20], [180, 60], [-170, 60]], mix('#5a6470', '#1a1e2a', sk)); c.fillStyle = mix('#c0392b', '#3a1a1a', sk); c.fillRect(-170, 40, 350, 14); rr(c, -110, -100, 200, 82, 6); fl(c, mix('#9aa2aa', '#2a2e3a', sk)); rr(c, -60, -150, 110, 52, 6); fl(c, mix('#b0b8c0', '#30343e', sk)); rr(c, 40, -140, 34, 60, 4); fl(c, mix('#c8412d', '#3a1a1a', sk)); cap(c, -10, -150, -10, -230, 7, '#3a3a44'); c.strokeStyle = 'rgba(40,40,50,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -230); c.lineTo(-190, -20); c.moveTo(-10, -230); c.lineTo(220, -20); c.stroke();
        const on = blink > 0 ? (Math.floor(t * 2.2) % 2 ? 1 : .2) : .8; circ(c, -10, -226, 9); fl(c, on > .5 ? '#ff5a4a' : '#5a1a14'); if (on > .5) glow(c, -10, -226, 90, GL_RED, .6); c.fillStyle = '#ffd977'; for (let w = 0; w < 4; w++) c.fillRect(-70 + w * 36, -56, 14, 14); c.restore(); });
      if (dock > 0) { const R = rng(6); for (let i = 0; i < 90; i++) { const fx = 1910 + R() * 1380, fy = 790 + R() * 10; c.save(); c.globalAlpha = clamp(dock * 2 - R() * .8); cap(c, fx, fy, fx, fy - 34, 10, '#16121a'); circ(c, fx, fy - 44, 11); fl(c, '#16121a'); if (dock > .6) { c.fillStyle = '#ffe9d0'; c.fillRect(fx - 5, fy - 47, 3, 3); c.fillRect(fx + 2, fy - 47, 3, 3); } c.restore(); } }
      c.fillStyle = mix('#8a9a7a', '#1c2420', sk); c.beginPath(); c.moveTo(-1500, 900); c.lineTo(-1500, 650); c.quadraticCurveTo(600, 600, 1500, 700); c.lineTo(1900, 790); c.lineTo(1900, 900); c.fill();   // the coast road and the town on the left
      skyBuildings(c, 15, -1400, 1700, 720, 60, 80, mix('#b8a898', '#2a2630', sk), mix('#8a7a6a', '#1a1620', sk), 0, null);
    });
    layer(c, cam, 1, () => { // the hill: long grass, the railway buffer and the end of the line
      c.fillStyle = mix('#7aa04a', '#1e2a1c', sk); c.beginPath(); c.moveTo(-2500, 1400); c.lineTo(-2500, G - 40); c.quadraticCurveTo(400, G - 90, 2000, G + 20); c.quadraticCurveTo(2600, G + 70, 3400, G + 400); c.lineTo(3400, 1400); c.fill();
      cap(c, -2400, G + 20, 200, G + 20, 10, '#6a6a70'); for (let i = 0; i < 18; i++) { c.fillStyle = '#5a4030'; c.fillRect(-2400 + i * 140, G + 24, 70, 20); } rr(c, 180, G - 120, 60, 130, 6); fl(c, '#c7413a'); cap(c, 160, G - 90, 260, G - 90, 16, '#2a2a30');
      if (o.railcar) railcar(c, -1100, G, { t });
      for (let i = 0; i < 50; i++) weeds(c, -2300 + i * 100 + (i * 37 % 50), G + (i % 4) * 30 + 10, 1, i);
      glow(c, 1500, lerp(560, 760, sk), 1400, 'rgba(255,170,90,A)', .25 * (1 - sk));
    });
  }
};
