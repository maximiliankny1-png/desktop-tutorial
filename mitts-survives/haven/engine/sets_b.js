// ---------- sets B: stadium (outside), field (inside, day/night), infirmary, generator room, radio room ----------
function floodTower(c, x, G, h, on, t) {
  cap(c, x, G, x, G - h, 16, '#3a4046'); cap(c, x - 60, G, x, G - h + 60, 8, '#3a4046'); cap(c, x + 60, G, x, G - h + 60, 8, '#3a4046');
  rr(c, x - 70, G - h - 40, 140, 60, 8); fl(c, '#4a5057'); for (let i = 0; i < 6; i++) { circ(c, x - 50 + (i % 3) * 50, G - h - 26 + Math.floor(i / 3) * 26, 11); fl(c, on ? '#fffbe8' : '#7a8086'); }
  if (on) { glow(c, x, G - h - 10, 380, GL_WHITE, .55); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(x, G - h, x, G); g.addColorStop(0, 'rgba(255,252,230,.28)'); g.addColorStop(1, 'rgba(255,252,230,0)'); c.fillStyle = g; poly(c, [[x - 60, G - h], [x + 60, G - h], [x + 360, G], [x - 360, G]]); c.fill(); c.restore(); }
}
function folk(c, x, y, s, seed, t, pose = 'stand', flip = 1) { // unvoiced residents
  seed = Math.abs(seed | 0);
  const P = [['#8a6a4a', '#3a4a6a'], ['#4a7a6a', '#5a4a3a'], ['#9a5a4a', '#3a3a4a'], ['#6a6a9a', '#4a3a3a'], ['#9a8a4a', '#2f3f4f']][seed % 5];
  LOOKS['folk' + seed] = LOOKS['folk' + seed] || { skin: ['#f1e6d4', '#d9b58e', '#b98a64', '#f6efe2'][seed % 4], skin2: '#c9b9a0', top: P[0], top2: mix(P[0], '#000000', .2), leg: P[1], leg2: mix(P[1], '#000000', .2), shoe: '#2d2d33', hand: ['#f1e6d4', '#d9b58e', '#b98a64', '#f6efe2'][seed % 4] };
  human(c, { kind: 'folk' + seed, x, y, s, t, pose, flip, seed, id: 'extra' });
}
function bunting(c, x0, x1, y, sag, t, n = 14) { c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + sag, x1, y); c.lineWidth = 3; c.strokeStyle = '#2a2a30'; c.stroke(); for (let i = 1; i < n; i++) { const f = i / n, px = lerp(x0, x1, f), py = y + sag * 2 * f * (1 - f); poly(c, [[px - 14, py], [px + 14, py], [px, py + 36 + Math.sin(t * 2 + i) * 2]], ['#d6403f', '#f2c230', '#3d7ab8', '#e9e0c8'][i % 4]); } }
// ===== STADIUM (outside): a big tiered stadium behind a wall of buses + containers. o.gate 0..1; o.tod day|dusk|night; o.lights 0..1 (towers on);
// o.lightsOut 0..1 (towers die right to left); o.horde (the Pale outside the ring of light), o.heads 0..1 (they look up), o.lone 0..1 (one Pale watching the radio mast, lips moving)
const STAD_TOWERS = [80, 1080, 2080, 3080], STAD_MAST = 560;
function stadiumBuilding(c, t, night, towerOn, o) {
  const B = 860, X0 = -320, X1 = 3420, nc = (a, b) => mix(a, b, night);
  // roof towers + radio mast behind the canopy
  STAD_TOWERS.forEach((fx, i) => { const on = towerOn(i); cap(c, fx, 300, fx, -150, 22, nc('#6b7378', '#151a2c')); for (let k = 0; k < 6; k++) cap(c, fx - 24, 280 - k * 70, fx + 24, 245 - k * 70, 5, nc('#6b7378', '#151a2c'));
    rr(c, fx - 110, -230, 220, 100, 10); fl(c, nc('#4a5057', '#11152a')); for (let k = 0; k < 12; k++) { circ(c, fx - 82 + (k % 6) * 33, -205 + Math.floor(k / 6) * 44, 13); fl(c, on ? '#fffbe8' : nc('#8a9096', '#2a3048')); }
    if (on) { glow(c, fx, -180, 520, GL_WHITE, .25 + night * .5); if (night > .3) { c.save(); c.globalCompositeOperation = 'screen'; poly(c, [[fx - 90, -140], [fx + 90, -140], [fx + 700, B + 200], [fx - 700, B + 200]]); fl(c, `rgba(255,252,225,${.06 * night})`); c.restore(); } } });
  cap(c, STAD_MAST, 300, STAD_MAST, -330, 12, nc('#7a8086', '#1c2236')); for (let k = 0; k < 9; k++) { cap(c, STAD_MAST - 22, 290 - k * 68, STAD_MAST + 22, 256 - k * 68, 4, nc('#7a8086', '#1c2236')); }
  ell(c, STAD_MAST + 40, -150, 34, 44, .5); fl(c, nc('#d9dcd8', '#3a4058')); const bl = Math.floor(t * 1.2) % 2; circ(c, STAD_MAST, -340, 12); fl(c, bl ? '#ff4a3a' : '#5a1a14'); if (bl) glow(c, STAD_MAST, -340, 160, GL_RED, .5);
  // the bowl: rounded ends, upper rim, glass + concrete fins, the podium with its gates
  c.fillStyle = nc('#a3aaa4', '#262c48'); c.beginPath(); c.moveTo(X0, B); c.lineTo(X0, 420); c.quadraticCurveTo(X0, 300, X0 + 160, 300); c.lineTo(X1 - 160, 300); c.quadraticCurveTo(X1, 300, X1, 420); c.lineTo(X1, B); c.closePath(); c.fill();
  c.fillStyle = nc('#8f9690', '#1f2440'); c.fillRect(X0 + 40, 300, X1 - X0 - 80, 34);
  const R = rng(17); for (let x = X0 + 60; x < X1 - 60; x += 74) { rr(c, x, 380, 46, 250, 4); fl(c, R() < night * .45 ? '#f0c27a' : nc('#5c6f78', '#141a30')); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 4, 384, 8, 240); }
  c.fillStyle = nc('#b6bcb5', '#2c3252'); c.fillRect(X0, 360, X1 - X0, 22); c.fillRect(X0, 628, X1 - X0, 24);
  rr(c, 900, 410, 1200, 92, 12); fl(c, nc('#e9e6dc', '#202640')); label(c, 'CITY  STADIUM', 1500, 458, 74, night > .5 ? '#f2b14a' : '#2a3a5a', 'center');
  c.fillStyle = nc('#9aa09a', '#232842'); c.fillRect(X0, 652, X1 - X0, B - 652);
  for (let i = 0; i < 11; i++) { const gx = X0 + 120 + i * 340; rr(c, gx, 690, 170, 170, [85, 85, 0, 0]); fl(c, nc('#3c4246', '#0b0e1a')); for (let k = 1; k < 6; k++) cap(c, gx + k * 28, 700 + (k === 3 ? 0 : 10), gx + k * 28, B, 4, nc('#6a7076', '#1e2234'));
    rr(c, gx + 40, 664, 90, 22, 4); fl(c, '#2f6fa8'); c.fillStyle = '#fff'; c.font = '700 14px Poppins'; c.textAlign = 'center'; c.fillText('GATE ' + (i + 1), gx + 85, 680); }
  // banners, ivy, stains
  [260, 760, 2240, 2740].forEach((bx, i) => { rr(c, bx, 395, 70, 220, 6); fl(c, mix(['#d6403f', '#2f9a94', '#f2c230', '#3d7ab8'][i], '#141830', night * .6)); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(bx + 10, 410, 50, 10); });
  for (let i = 0; i < 26; i++) { const vx = X0 + R() * (X1 - X0), vy = 640 + R() * 200; ell(c, vx, vy, 30 + R() * 50, 18 + R() * 26); fl(c, nc('#6a9a4c', '#18301f')); }
  for (let i = 0; i < 24; i++) { c.fillStyle = 'rgba(40,40,30,.12)'; c.fillRect(X0 + R() * (X1 - X0), 336, 10, 30 + R() * 120); }
  // the roof canopy with its white truss
  poly(c, [[X0 - 60, 300], [X1 + 60, 300], [X1 + 20, 262], [X0 - 20, 262]], nc('#4a5056', '#0f1324'));
  c.strokeStyle = nc('#e6e8e4', '#3a4060'); c.lineWidth = 6; c.beginPath(); for (let x = X0; x < X1; x += 120) { c.moveTo(x, 262); c.lineTo(x + 60, 196); c.lineTo(x + 120, 262); } c.stroke(); cap(c, X0 + 20, 196, X1 - 20, 196, 7, nc('#e6e8e4', '#3a4060'));
}
SETS.stadium = {
  cx: 1500, ground: x => (x > 1630 && x < 1960) ? 620 : 880, spots: { reveal: [1800, 640], shadows: [] },
  draw(c, t, cam, o) {
    const tod = o.tod || 'day', night = tod === 'night' ? 1 : tod === 'dusk' ? .45 : 0, G = 880, lo = o.lightsOut || 0, lights = o.lights != null ? o.lights : 1;
    const towerOn = i => lights > .5 && lo < .2 + (3 - i) * .22;
    const lit = [0, 1, 2, 3].filter(towerOn).length / 4;
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, mix('#bcc9c7', '#0c1128', night)], [.65, mix('#dbe2dc', '#2c2a4c', night)], [1, mix('#e6ebe4', '#8a5a5e', night * .6)]]);
      if (night > .5) { const R0 = rng(5); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,255,255,${.15 + R0() * .35})`; c.fillRect(R0() * W, R0() * 520, 3, 3); } } });
    layer(c, cam, .3, () => skyBuildings(c, 66, -900, 4600, 760, 300, 360, mix('#a9b6b2', '#1a2040', night), mix('#9aa8a4', '#151a34', night), night * .25 * lit, night > .3 ? null : '#7fa87a'));
    layer(c, cam, .75, () => stadiumBuilding(c, t, night, towerOn, o));
    layer(c, cam, 1, () => {
      // car park: asphalt, bay lines, cracks, weeds, a couple of dead cars
      c.fillStyle = mix('#8e918a', '#22252e', night); c.fillRect(-1600, G - 30, 7000, 900); c.fillStyle = mix('#7d8079', '#1c1f27', night); c.fillRect(-1600, G - 30, 7000, 30);
      c.fillStyle = `rgba(240,240,220,${.35 - night * .2})`; for (let i = -6; i < 26; i++) { c.save(); c.translate(i * 230, G + 200); c.transform(1, 0, -.6, 1, 0, 0); c.fillRect(0, 0, 10, 150); c.restore(); }
      const Rc = rng(31); c.strokeStyle = 'rgba(20,22,26,.35)'; c.lineWidth = 3; for (let i = 0; i < 30; i++) { let cx = -1500 + Rc() * 6800, cy = G + 30 + Rc() * 500; c.beginPath(); c.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (Rc() - .3) * 80; cy += (Rc() - .5) * 30; c.lineTo(cx, cy); } c.stroke(); }
      for (let i = 0; i < 46; i++) weeds(c, -1500 + i * 150 + (i * 37 % 60), G + 8 + (i % 4) * 60, .8, i);
      // the wall: stacked shipping containers on the flanks, a line of buses in the middle with the gate, sandbags and razor wire
      const cont = (x, y, w, col) => { rr(c, x, y - 130, w, 130, 4); fl(c, mix(col, '#10131f', night * .75)); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 4; for (let k = x + 16; k < x + w; k += 22) { c.beginPath(); c.moveTo(k, y - 124); c.lineTo(k, y - 6); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y - 130, w, 8); };
      [[-1100, '#b8452f'], [-680, '#2f6fa8'], [-260, '#4a7a5a'], [160, '#c9a23a'], [580, '#8a5a3a']].forEach(([x, col], i) => { cont(x, G, 400, col); if (i % 2 === 0) cont(x + 40, G - 130, 360, ['#4a7a5a', '#b8452f', '#2f6fa8'][i % 3]); });
      [[2730, '#2f6fa8'], [3150, '#b8452f'], [3570, '#c9a23a'], [3990, '#4a7a5a']].forEach(([x, col], i) => { cont(x, G, 400, col); if (i % 2 === 1) cont(x + 30, G - 130, 360, '#8a5a3a'); });
      const gate = o.gate || 0;
      const bus = (bx, col) => { rr(c, bx, G - 260, 360, 240, 20); fl(c, mix(col, '#151826', night * .7)); c.fillStyle = mix('#aebcc4', '#2a3048', night); for (let i = 0; i < 5; i++) c.fillRect(bx + 20 + i * 68, G - 232, 52, 70); for (const wx of [60, 290]) { circ(c, bx + wx, G - 12, 42); fl(c, '#23242a'); circ(c, bx + wx, G - 12, 18); fl(c, '#8a8e94'); } c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(bx, G - 80, 360, 60); };
      { const gx = 1500 + gate * 150; rr(c, gx, G - 300, 130, 280, 6); fl(c, '#6a727a'); for (let i = 0; i < 8; i++) cap(c, gx, G - 300 + i * 35, gx + 130, G - 300 + i * 35, 5, '#4a5058'); }   // the gate slides behind the red bus
      bus(990, '#4a7a9a'); bus(1250, '#c9a23a'); bus(1610, '#b8452f'); bus(2000, '#4a7a9a'); bus(2360, '#9a8a3a');
      for (let i = 0; i < 24; i++) { ell(c, 1000 + i * 75, G - 8, 50, 30); fl(c, mix('#b9a780', '#3a3628', night * .7)); c.fillStyle = 'rgba(0,0,0,.12)'; ell(c, 1000 + i * 75, G - 2, 50, 14); c.fill(); }
      c.strokeStyle = mix('#8a9096', '#4a5070', night); c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 100; i++) { const x = 990 + i * 18; c.moveTo(x + 12, G - 292); c.arc(x, G - 292 + Math.sin(i) * 3, 12, 0, 6.3); } c.stroke();
      cap(c, 1700, G - 262, 1700, G - 300, 6, '#4a5058');
      // a guard tower made of scaffolding on the right, with a spotlight
      for (const sx of [2780, 2900]) cap(c, sx, G - 130, sx, G - 520, 8, '#5a6068'); for (let k = 0; k < 4; k++) cap(c, 2780, G - 160 - k * 90, 2900, G - 220 - k * 90, 5, '#5a6068'); rr(c, 2750, G - 560, 180, 40, 6); fl(c, '#6a7078'); rr(c, 2900, G - 600, 40, 30, 6); fl(c, lights > .5 && lit > 0 ? '#fffbe8' : '#4a4e58');
      if (night > .3 && lit > 0) { // the ring of light on the ground in front of the wall
        c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, G - 20, 0, G + 150); g.addColorStop(0, `rgba(255,250,225,${.45 * lit})`); g.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = g; c.fillRect(-1600, G - 20, 7000, 170); c.restore(); }
    });
    if (o.horde) layer(c, cam, 1, () => { // the Pale, out past the edge of the light: rows further from the wall are nearer the camera and bigger
      const rows = [[1040, 300, 34], [1100, 360, 28], [1170, 430, 22]], R = rng(91);
      rows.forEach(([y, sz, n], r) => { for (let i = 0; i < n; i++) { const x = -1300 + i * (6400 / n) + R() * 120 + r * 70; if (o.lone && x > 300 && x < 1200 && r < 2) continue;
        const hl = o.heads ? clamp(o.heads * 3 - R() * 1.5) : 0; paleFig(c, { x, y, s: sz, pose: 'stand', shade: true, seed: i + r * 7, t, flip: R() < .5 ? 1 : -1, headTilt: -.35 * hl, sleep: false }); } }); });
    if (o.lone) layer(c, cam, 1, () => { const lx = 700; paleFig(c, { x: lx, y: 1080, s: 420, pose: 'stand', shade: true, seed: 3, t, flip: -1, headTilt: -.55, talk: .4 + .4 * Math.abs(Math.sin(t * 9)) * o.lone }); });
    if (night > .5 && lit < 1) { c.fillStyle = `rgba(4,5,12,${(1 - lit) * .62})`; c.fillRect(0, 0, W, H); }
  },
};
// ===== FIELD (inside the stadium): ONE continuous lawn, goalposts + washing lines, stands behind with the floodlight ring.
// o.night 0..1, o.crowd (still residents, only when the story needs them), o.camp (campfire circle), o.lightsOut 0..1, o.paint (the painted 401),
// o.girl 0..1 (a little girl in a paper crown runs past), o.kids 0..1 (kids chase a dog), o.edge (the Pale at the edge of the light), o.heads 0..1 (they look up)
function campfire(c, x, y, k, t) { // logs + flames + glow, k = size
  c.save(); c.translate(x, y); c.scale(k, k); cap(c, -60, 6, 60, -6, 22, '#5a3a24'); cap(c, -55, -6, 55, 8, 22, '#6a4429');
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ell(c, Math.cos(a) * 78, 10 + Math.sin(a) * 10, 18, 12); fl(c, '#6a6e72'); }
  for (const [fc, fs] of [['#e8661f', 1], ['#f6a03a', .72], ['#ffe08a', .42]]) { const f2 = Math.sin(t * 10 + fs * 5) * .08; c.save(); c.scale(fs * (1 + f2), fs * (1 - f2)); c.beginPath(); c.moveTo(-50, 0); c.bezierCurveTo(-60, -60, -20, -110, 0, -170); c.bezierCurveTo(14, -110, 62, -70, 50, 0); c.closePath(); fl(c, fc); c.restore(); }
  c.restore(); glow(c, x, y - 60 * k, 520 * k, GL_AMBER, .55);
}
SETS.field = {
  cx: 960, wideX: 1100, ground: () => 880, spots: { reveal: [1800, 700], shadows: [] },
  draw(c, t, cam, o) {
    const night = o.night != null ? o.night : (o.tod === 'night' ? 1 : 0), G = 880, lo = o.lightsOut || 0;
    const towerOn = i => night < .5 || lo < .25 + (3 - i) * .2;     // the far towers die first, toward the camera
    const lit = night < .5 ? 1 : [0, 1, 2, 3].filter(towerOn).length / 4;
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, mix('#bcc9c7', '#0d1228', night)], [1, mix('#e1e7dc', '#2a2f52', night)]]); });
    layer(c, cam, .35, () => { // the stands curving around, the floodlight towers on top
      c.fillStyle = mix('#9aa19c', '#232846', night); c.fillRect(-600, 300, 3800, 600); for (let r = 0; r < 7; r++) { c.fillStyle = mix(r % 2 ? '#8b928d' : '#a4aaa5', r % 2 ? '#1c2038' : '#262b4a', night); c.fillRect(-600, 300 + r * 80, 3800, 40); }
      const R = rng(4); for (let i = 0; i < 70; i++) { c.fillStyle = ['#c8412d', '#3d7ab8', '#e0b13a', '#6a8f4f'][i % 4]; c.globalAlpha = night ? .5 : .35; c.fillRect(-600 + R() * 3800, 330 + R() * 480, 30, 12); c.globalAlpha = 1; }
      if (o.paint) { c.save(); c.globalAlpha = .9; label(c, '401', 1330, 600, 150, '#f4f2ea', 'center'); c.restore(); folk(c, 1510, 880, 300, 3, t, 'point', -1); rr(c, 1470, 556, 80, 26, 12); fl(c, '#f2c230'); }
      [200, 1000, 1800, 2600].forEach((fx, i) => { const on = towerOn(i); cap(c, fx, 300, fx, 80, 14, mix('#3a4046', '#10131f', night)); rr(c, fx - 60, 40, 120, 50, 8); fl(c, on ? '#fffbe8' : '#3a3f4a');
        if (on) { glow(c, fx, 70, 420, GL_WHITE, night > .3 ? .6 : .22); if (night) { c.save(); c.globalCompositeOperation = 'screen'; poly(c, [[fx - 40, 80], [fx + 40, 80], [fx + 420, 900], [fx - 380, 900]]); fl(c, 'rgba(255,252,225,.07)'); c.restore(); } } });
    });
    layer(c, cam, .6, () => { // far side of the same lawn: the garden rows, and at night the other fires with their circles of people
      vgrad(c, -900, 740, 4600, 200, [[0, mix('#6f9a52', '#1c3326', night)], [1, mix('#5f8f46', '#1f3a2a', night)]]);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 40; k++) { ell(c, -600 + k * 100 + r * 40, 770 + r * 26, 20, 12); fl(c, mix(r % 2 ? '#7aa84e' : '#8ab84a', '#25402a', night)); }
      if (o.camp) for (const fx of [-300, 500, 1500, 2300, 3100]) { for (let k = 0; k < 6; k++) folk(c, fx - 150 + k * 60 + (k > 2 ? 60 : 0), 846, 230, (k + fx) % 7, t, 'sit', k > 2 ? -1 : 1); campfire(c, fx + 30, 850, .45, t); }
      if (o.crowd && !o.camp) { const R = rng(19); for (let i = 0; i < 16; i++) { const fx = -400 + i * 230 + R() * 60; folk(c, fx, 846, 270, i, t, R() < .3 ? 'sit' : 'stand', R() < .5 ? 1 : -1); } }
    });
    layer(c, cam, 1, () => {
      vgrad(c, -900, G - 40, 5200, 600, [[0, mix('#5f8f46', '#1f3a2a', night)], [1, mix('#4a7a38', '#17281f', night)]]); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 14; i++) c.fillRect(-900 + i * 380, G + 60, 200, 6);
      const Rg = rng(8); c.strokeStyle = mix('#7aaa58', '#2a4a34', night); c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 160; i++) { const gx = -900 + Rg() * 5200, gy = G - 30 + Rg() * 300; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 4, gy - 14); c.stroke(); }
      for (const gx of [650, 2450]) { cap(c, gx, G - 40, gx, G - 400, 12, '#e9e9e4'); cap(c, gx + 480, G - 40, gx + 480, G - 400, 12, '#e9e9e4'); cap(c, gx, G - 400, gx + 480, G - 400, 12, '#e9e9e4'); for (let k = 0; k < 6; k++) { rr(c, gx + 30 + k * 72, G - 390, 52, 80 + (k % 2) * 30, 4); fl(c, mix(['#e9e0c8', '#d6403f', '#3d7ab8', '#e9e0c8', '#f2c230', '#6a8f4f'][k], '#222a40', night * .6)); } cap(c, gx, G - 390, gx + 480, G - 386, 3, '#2a2a30'); }
      bunting(c, 300, 1400, G - 460, 30, t); bunting(c, 1500, 2600, G - 460, 36, t);
      if (o.camp) { folk(c, 90, G - 14, 440, 2, t, 'sit', 1); folk(c, 1400, G - 14, 440, 4, t, 'sit', -1); campfire(c, 860, G + 40, .85, t); }
      if (o.girl != null && o.girl > 0 && o.girl < 1) { const gx = lerp(200, 1700, o.girl); folk(c, gx, G, 300, 6, t, 'run', 1); c.save(); c.translate(gx + 8, G + 20 - 300 * 1.11); poly(c, [[-40, 6], [-40, -26], [-20, -8], [0, -34], [20, -8], [40, -26], [40, 6]], '#f2c230'); c.restore(); }
      if (o.kids != null && o.kids > 0 && o.kids < 1) { const kx = lerp(-100, 2300, o.kids); biscuit(c, { x: kx + 260, y: G, s: 170, t, pose: 'run', ph: kx / 25, flip: 1 }); folk(c, kx, G, 320, 1, t, 'run', 1); folk(c, kx - 170, G, 300, 4, t, 'run', 1); }
    });
    if (o.edge) { layer(c, cam, 1, () => { const n = o.heads ? 40 : 16; for (let i = 0; i < n; i++) { const row = Math.floor(i / 10); paleFig(c, { x: 3420 + (i % 10) * 105 + (row % 2) * 50 + (i * 31 % 40), y: G + 20 - row * 34, s: 500 - row * 50, pose: 'stand', shade: true, seed: i, t, flip: -1, headTilt: o.heads ? -.25 * clamp(o.heads * 3 - (i % 5) * .3) : 0 }); } }); }
    if (night > .5 && lit < 1) { c.fillStyle = `rgba(4,5,12,${(1 - lit) * .55})`; c.fillRect(0, 0, W, H); }
  },
};
// ===== INFIRMARY: clean white room, cots, curtain, window; the cot at x 1200..1620 has its top at y 800 =====
SETS.infirmary = {
  cx: 960, wideX: 1250, ground: (x, pose) => (x > 1180 && x < 1880 && (pose === 'lie' || pose === 'sit')) ? 762 : 880, spots: { reveal: [1400, 700], shadows: [] },
  seat: x => (x > 1030 && x < 1150) ? 128 : 0, bed: x => x > 1180 && x < 1880,
  draw(c, t, cam, o) {
    const G = 880, night = o.night || 0;
    layer(c, cam, 0, () => { c.fillStyle = mix('#e8efe9', '#7e8a92', night); c.fillRect(0, 0, W, H); });
    layer(c, cam, 1, () => {
      vgrad(c, -900, -200, 4200, G + 200, [[0, mix('#e9f0ea', '#8e9aa2', night)], [1, mix('#cfdcd4', '#74828a', night)]]); c.fillStyle = mix('#b8cbc0', '#657480', night); c.fillRect(-900, G - 280, 4200, 14); c.fillStyle = mix('#c9ddd0', '#6e7d88', night); c.fillRect(-900, G - 266, 4200, 266);
      c.fillStyle = mix('#a8b4ac', '#566068', night); c.fillRect(-900, G, 4200, 300); for (let i = 0; i < 18; i++) c.fillRect(-900 + i * 240, G, 3, 300);
      // window with daylight
      rr(c, 160, 160, 320, 360, 10); fl(c, mix('#cfe6f2', '#24304a', night)); cap(c, 320, 160, 320, 520, 8, '#e9efe9'); cap(c, 160, 340, 480, 340, 8, '#e9efe9'); glow(c, 320, 340, 520, GL_AMBER, .3 * (1 - night));
      // shelf with vials, cross sign
      c.fillStyle = '#8a9a92'; c.fillRect(620, 300, 380, 12); for (let i = 0; i < 9; i++) { rr(c, 640 + i * 38, 262, 18, 38, 4); fl(c, ['#7fb2c6', '#e0b13a', '#c94b3b'][i % 3]); } rr(c, 760, 120, 120, 120, 14); fl(c, '#e9efe9'); poly(c, [[800, 140], [840, 140], [840, 160], [860, 160], [860, 200], [840, 200], [840, 220], [800, 220], [800, 200], [780, 200], [780, 160], [800, 160]], '#d6403f');
      // cots: two empty and Theo's
      const cot = (x, ok, w = 700) => { rr(c, x, G - 90, w, 24, 8); fl(c, '#8a9aa2'); rr(c, x + 10, G - 120, w - 20, 34, 14); fl(c, ok ? '#f2f2f0' : '#e6ece8'); rr(c, x + 20, G - 138, 120, 28, 12); fl(c, '#ffffff'); cap(c, x + 14, G - 66, x + 14, G, 8, '#8a9aa2'); cap(c, x + w - 14, G - 66, x + w - 14, G, 8, '#8a9aa2'); };
      cot(-60, false); cot(1180, true); cot(2260, false);
      // the chair beside Theo's bed (seat at 128 px), the clipboard hanging on the foot of his bed
      rr(c, 1030, G - 140, 130, 16, 6); fl(c, '#7a6a5a'); cap(c, 1042, G - 128, 1042, G, 9, '#5a4a3e'); cap(c, 1148, G - 128, 1148, G, 9, '#5a4a3e'); cap(c, 1036, G - 140, 1028, G - 330, 11, '#5a4a3e'); rr(c, 1016, G - 330, 24, 120, 8); fl(c, '#7a6a5a');
      cap(c, 1866, G - 66, 1866, G - 230, 10, '#8a9aa2'); cap(c, 1866, G - 230, 1866, G - 236, 3, '#555'); rr(c, 1836, G - 228, 64, 92, 6); fl(c, '#8a5a34'); rr(c, 1842, G - 216, 52, 74, 3); fl(c, '#f4f2ea'); rr(c, 1856, G - 234, 24, 12, 3); fl(c, '#c0c4c8');
      for (let k = 0; k < 6; k++) cap(c, 1848, G - 206 + k * 11, 1884 - (k % 3) * 6, G - 206 + k * 11, 2, '#7a8088');
      cap(c, 1960, G, 1960, G - 440, 8, '#9aa6ae'); cap(c, 1930, G - 440, 2030, G - 440, 8, '#9aa6ae'); rr(c, 1980, G - 400, 36, 80, 12); fl(c, '#cfe6f2'); cap(c, 1998, G - 320, 1900, G - 150, 3, '#cfe6f2');
      // ceiling strip lights, wall clock, hand-washing poster, oxygen panel + monitor over Theo's bed, glass medicine cabinet, steel sink, trolley, skirting
      for (const lx of [-300, 500, 1300, 2100, 2900]) { rr(c, lx - 120, 18, 240, 26, 6); fl(c, '#d6dcd8'); rr(c, lx - 110, 40, 220, 10, 4); fl(c, mix('#fffbe8', '#9aa4ac', night)); glow(c, lx, 60, 420, GL_WHITE, .18 * (1 - night)); }
      circ(c, 1080, 150, 46); fl(c, '#f4f4f0'); circ(c, 1080, 150, 46); c.lineWidth = 6; c.strokeStyle = '#5a6a72'; c.stroke(); cap(c, 1080, 150, 1080, 118, 5, '#2b2f34'); cap(c, 1080, 150, 1104, 162, 5, '#2b2f34');
      rr(c, 1240, 140, 190, 250, 6); fl(c, '#f4f2ea'); rr(c, 1240, 140, 190, 40, 6); fl(c, '#3d7ab8'); label(c, 'WASH HANDS', 1335, 160, 20, '#fff', 'center'); for (let k = 0; k < 3; k++) { circ(c, 1290 + k * 45, 230, 16); fl(c, '#cfe6f2'); rr(c, 1272 + k * 45, 260, 36, 60, 8); fl(c, '#e9c7a8'); } label(c, '20 SEC', 1335, 360, 22, '#3d7ab8', 'center');
      rr(c, 1460, G - 470, 300, 70, 8); fl(c, '#dfe6e2'); for (let k = 0; k < 4; k++) { circ(c, 1500 + k * 70, G - 435, 16); fl(c, ['#4a8a5a', '#3d7ab8', '#e0b13a', '#d6403f'][k]); }
      rr(c, 1500, G - 640, 220, 140, 10); fl(c, '#2b2f34'); rr(c, 1512, G - 628, 196, 100, 6); fl(c, '#0e2a1e'); c.strokeStyle = '#5be89a'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 60; k++) { const ph = (k / 60 * 3 + t * .9) % 1, y = ph > .42 && ph < .46 ? -30 : ph > .46 && ph < .5 ? 22 : 0; const px = 1516 + k * 3.2, py = G - 580 + y; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); label(c, '72', 1690, G - 516, 18, '#5be89a', 'right'); cap(c, 1610, G - 500, 1610, G - 470, 6, '#5a6a72');
      rr(c, 2280, G - 700, 320, 330, 8); fl(c, '#e9efe9'); rr(c, 2296, G - 684, 140, 298, 4); fl(c, 'rgba(180,215,225,.6)'); rr(c, 2444, G - 684, 140, 298, 4); fl(c, 'rgba(180,215,225,.6)');
      for (let r = 0; r < 3; r++) { c.fillStyle = '#b8c4c0'; c.fillRect(2296, G - 590 + r * 100, 288, 6); for (let k = 0; k < 6; k++) { rr(c, 2306 + k * 46, G - 640 + r * 100, 24, 50, 5); fl(c, ['#e9e2d0', '#7fb2c6', '#c94b3b', '#e0b13a', '#ffffff', '#8aa86a'][(k + r) % 6]); } } cap(c, 2432, G - 560, 2432, G - 500, 5, '#8a9aa2'); cap(c, 2448, G - 560, 2448, G - 500, 5, '#8a9aa2');
      rr(c, 640, G - 330, 260, 30, 6); fl(c, '#c0c8cc'); rr(c, 660, G - 300, 220, 120, 4); fl(c, '#d6dcde'); cap(c, 760, G - 330, 760, G - 400, 7, '#9aa6ae'); cap(c, 760, G - 400, 800, G - 400, 7, '#9aa6ae'); circ(c, 740, G - 390, 12); fl(c, '#d6403f'); circ(c, 790, G - 390, 12); fl(c, '#3d7ab8');
      rr(c, 2080, G - 200, 160, 14, 5); fl(c, '#a8b4b8'); rr(c, 2090, G - 330, 140, 12, 5); fl(c, '#a8b4b8'); for (const tx of [2088, 2232]) cap(c, tx, G - 330, tx, G - 40, 6, '#8a9aa2'); circ(c, 2088, G - 26, 14); fl(c, '#3a3f44'); circ(c, 2232, G - 26, 14); fl(c, '#3a3f44');
      for (let k = 0; k < 4; k++) { ell(c, 2110 + k * 34, G - 346, 15, 12); fl(c, '#f4f2ea'); } rr(c, 2100, G - 230, 70, 30, 6); fl(c, '#cfd6da'); rr(c, 2180, G - 240, 44, 40, 4); fl(c, '#e9efe9'); poly(c, [[2194, G - 226], [2210, G - 226], [2210, G - 214], [2194, G - 214]], '#d6403f');
      c.fillStyle = mix('#9fb2a8', '#56626a', night); c.fillRect(-900, G - 24, 4200, 24);
      // curtain
      c.fillStyle = mix('#7fb2c6', '#3a4e5c', night); for (let i = 0; i < 10; i++) { rr(c, 2700 + i * 40, G - 640, 46, 620, 14); fl(c, i % 2 ? mix('#7fb2c6', '#3a4e5c', night) : mix('#8dc0d4', '#44586a', night)); }
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(-900, G - 30, 4200, 30);
    });
  },
};
// ===== GENERATOR ROOM: concrete, pipes, one huge diesel generator, fuel gauge, lanterns =====
SETS.gen = {
  cx: 960, ground: () => 880, spots: { reveal: [1500, 700], shadows: [] },
  draw(c, t, cam, o) {
    const G = 880, run = o.run != null ? o.run : .35, low = o.low != null ? o.low : 1;
    layer(c, cam, 0, () => { c.fillStyle = '#23262b'; c.fillRect(0, 0, W, H); });
    layer(c, cam, 1, () => {
      vgrad(c, -900, -200, 4400, G + 200, [[0, '#2f3338'], [1, '#41464c']]); c.fillStyle = '#383c42'; c.fillRect(-900, G, 4400, 300);
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(-300 + i * 460, 0, 16, G); } for (let i = 0; i < 7; i++) cap(c, -400 + i * 640, 120 + (i % 2) * 70, 520 + i * 640, 120 + (i % 2) * 70, 24, '#5a5f66');
      // generator
      const sh = Math.sin(t * 60) * 1.4 * run; c.save(); c.translate(sh, 0); rr(c, 1250, G - 520, 900, 520, 20); fl(c, '#4a6a8a'); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(1250, G - 120, 900, 120); for (let i = 0; i < 10; i++) rr(c, 1290 + i * 84, G - 480, 54, 360, 10), fl(c, '#3a5878'); rr(c, 1500, G - 600, 300, 100, 10); fl(c, '#d9a92a'); cap(c, 1900, G - 520, 1900, G - 760, 30, '#5a5f66'); rr(c, 1860, G - 790, 90, 40, 8); fl(c, '#3a3f44'); c.restore();
      for (let i = 0; i < 3; i++) { circ(c, 1360 + i * 50, G - 640, 22); fl(c, '#e9e9e4'); cap(c, 1360 + i * 50, G - 640, 1360 + i * 50 + 12, G - 650, 3, '#d6403f'); }
      // fuel gauge (big, readable) + drums
      circ(c, 760, G - 560, 110); fl(c, '#2b2f34'); circ(c, 760, G - 560, 94); fl(c, '#e9e9e4'); for (let k = 0; k <= 8; k++) { const a = Math.PI * (1.1 + k * .1); cap(c, 760 + Math.cos(a) * 78, G - 560 + Math.sin(a) * 78, 760 + Math.cos(a) * 92, G - 560 + Math.sin(a) * 92, 4, k < 2 ? '#d6403f' : '#2b2f34'); }
      const na = Math.PI * (1.1 + low * .0 + .02 + (low > .5 ? 0 : 0)); cap(c, 760, G - 560, 760 + Math.cos(na + (1 - low) * 0) * 74, G - 560 + Math.sin(na) * 74, 6, '#d6403f'); circ(c, 760, G - 560, 12); fl(c, '#2b2f34');
      for (let i = 0; i < 3; i++) { rr(c, 380 + i * 90, G - 190, 80, 190, 10); fl(c, ['#b43a2a', '#4a6a8a', '#6a8f4f'][i]); rr(c, 392 + i * 90, G - 204, 56, 18, 6); fl(c, '#2a2a30'); }
      // cage lamps, wall fan, fuel line, cables, control panel, hazard stripes, warning sign, extinguisher, tool shelf, oil stains
      for (const lx of [300, 1000, 1700, 2500]) { cap(c, lx, -200, lx, 60, 4, '#2a2a2e'); poly(c, [[lx - 46, 60], [lx + 46, 60], [lx + 30, 30], [lx - 30, 30]], '#3a3f44'); circ(c, lx, 70, 18); fl(c, '#ffe2a8'); for (let k = -2; k <= 2; k++) cap(c, lx + k * 12, 60, lx + k * 10, 88, 2, '#3a3f44'); glow(c, lx, 90, 360, GL_AMBER, .22); }
      circ(c, 60, G - 600, 110); fl(c, '#3a3f44'); circ(c, 60, G - 600, 96); fl(c, '#1c1f23'); c.save(); c.translate(60, G - 600); c.rotate(t * 9); for (let k = 0; k < 5; k++) { c.rotate(Math.PI * 2 / 5); ell(c, 0, -46, 20, 44); fl(c, '#5a5f66'); } c.restore(); circ(c, 60, G - 600, 16); fl(c, '#8a8e94'); for (let k = -3; k <= 3; k++) cap(c, 60 - 96, G - 600 + k * 26, 60 + 96, G - 600 + k * 26, 3, 'rgba(120,126,134,.6)');
      cap(c, 640, G - 160, 640, G - 280, 14, '#6a6e74'); cap(c, 640, G - 280, 1250, G - 280, 14, '#6a6e74'); for (const vx of [800, 1100]) { circ(c, vx, G - 280, 20); fl(c, '#b43a2a'); cap(c, vx - 22, G - 300, vx + 22, G - 300, 6, '#b43a2a'); }
      c.strokeStyle = '#141619'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(2150, G - 60); c.quadraticCurveTo(2240, G + 30, 2330, G - 20); c.lineTo(2330, G - 320); c.stroke(); c.beginPath(); c.moveTo(2150, G - 90); c.quadraticCurveTo(2280, G - 60, 2400, G - 320); c.stroke();
      rr(c, 2260, G - 620, 300, 320, 10); fl(c, '#5a6068'); rr(c, 2276, G - 604, 268, 288, 6); fl(c, '#3d434a');
      for (let k = 0; k < 4; k++) { rr(c, 2296 + k * 62, G - 580, 40, 70, 6); fl(c, '#1c1f23'); cap(c, 2316 + k * 62, G - 560, 2316 + k * 62, G - 530 + (k % 2) * 20 - 10, 8, '#d9dce0'); }
      for (let k = 0; k < 6; k++) { circ(c, 2310 + k * 42, G - 470, 11); fl(c, [run > .2 ? '#5be89a' : '#1f4a2e', '#ffb84a', '#5be89a', '#d6403f', '#5be89a', '#ffb84a'][k]); }
      rr(c, 2300, G - 440, 220, 100, 6); fl(c, '#0e2a1e'); c.fillStyle = '#5be89a'; c.font = '700 26px Poppins'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('OUT 48.2 kW', 2316, G - 410); c.fillText('FUEL ' + Math.round(4 + (1 - low) * 0) + '%', 2316, G - 370);
      for (let k = 0; k < 18; k++) { c.fillStyle = k % 2 ? '#f2c230' : '#1c1f23'; c.beginPath(); c.moveTo(1240 + k * 52, G + 6); c.lineTo(1280 + k * 52, G + 6); c.lineTo(1262 + k * 52, G + 40); c.lineTo(1222 + k * 52, G + 40); c.closePath(); c.fill(); }
      poly(c, [[1800, G - 330], [1870, G - 210], [1730, G - 210]], '#f2c230'); c.lineWidth = 6; c.strokeStyle = '#1c1f23'; c.stroke(); label(c, '!', 1800, G - 244, 54, '#1c1f23', 'center'); rr(c, 1720, G - 200, 160, 46, 4); fl(c, '#f2c230'); label(c, 'HIGH VOLTAGE', 1800, G - 177, 17, '#1c1f23', 'center');
      rr(c, 1166, G - 230, 46, 130, 16); fl(c, '#c8412d'); rr(c, 1172, G - 252, 34, 26, 6); fl(c, '#2b2f34'); cap(c, 1206, G - 240, 1230, G - 200, 5, '#2b2f34'); rr(c, 1150, G - 120, 80, 10, 3); fl(c, '#4a4e54');
      for (const sy of [G - 520, G - 380]) { c.fillStyle = '#4a4036'; c.fillRect(-380, sy, 360, 12); } for (let k = 0; k < 4; k++) { rr(c, -360 + k * 86, G - 600, 60, 80, 6); fl(c, ['#c8412d', '#4a6a8a', '#c8412d', '#6a8f4f'][k]); } cap(c, -330, G - 400, -250, G - 450, 8, '#8a8e94'); cap(c, -200, G - 400, -120, G - 430, 10, '#c0392b'); rr(c, -100, G - 440, 70, 40, 6); fl(c, '#d9a92a');
      for (const [ox, ow] of [[1500, 160], [1900, 110], [880, 90]]) { ell(c, ox, G + 70, ow, 18); fl(c, 'rgba(10,10,12,.35)'); }
      cap(c, -900, G - 100, 3500, G - 100, 8, '#2e3237');
      // lanterns + blinking light
      for (const lx of [220, 2720]) { rr(c, lx - 22, G - 360, 44, 74, 10); fl(c, '#ffd88a'); cap(c, lx, G - 360, lx, G - 440, 4, '#2a2a2e'); glow(c, lx, G - 330, 560, GL_AMBER, .35); }
      circ(c, 1180, G - 700, 12); fl(c, Math.floor(t * 2) % 2 ? '#ff4a3a' : '#5a1a14'); glow(c, 1180, G - 700, 120, GL_RED, Math.floor(t * 2) % 2 ? .6 : .1);
    });
  },
};
// ===== RADIO ROOM: top of the stadium, mast outside the window, glowing equipment, night =====
SETS.radioroom = {
  cx: 960, ground: () => 880, spots: { reveal: [1500, 600], shadows: [] },
  draw(c, t, cam, o) {
    const G = 880;
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, '#0b1024'], [1, '#232a4e']]); const R = rng(3); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.2 + R() * .5})`; c.fillRect(R() * W, R() * 640, 3, 3); } });
    layer(c, cam, .3, () => { skyBuildings(c, 91, -300, 3200, 960, 300, 380, '#1b2140', '#161b34', .2, null); });
    layer(c, cam, 1, () => {
      // window wall with the mast outside
      const cd = o.citydark || 0, bo = o.blackout || 0, fk = o.cough != null && o.cough > 0 && o.cough < 2.4 ? (Math.sin(o.cough * 40) > .2 ? .35 : 0) : 0;
      c.fillStyle = '#2a2f3e'; c.fillRect(-900, -200, 4200, 1400); rr(c, 1500, 120, 760, 520, 12); fl(c, '#0d1228'); const R = rng(7); for (let i = 0; i < 40; i++) { const lx = 1520 + R() * 720, ly = 420 + R() * 200, col = R() < .5 ? '#e9a95a' : '#9fb0d8'; if (R() < cd * 1.1) continue; c.fillStyle = col; c.fillRect(lx, ly, 5, 5); }
      c.save(); c.beginPath(); c.rect(1500, 120, 760, 520); c.clip();   // everything outside stays inside the window
      if (cd < .6) glow(c, 1880, 600, 500, GL_WHITE, .25 * (1 - cd / .6));   // the floodlight ring below the window
      const mx = 2080, mt = 230; poly(c, [[mx - 22, 640], [mx + 22, 640], [mx + 5, mt], [mx - 5, mt]], '#1d2235'); c.strokeStyle = '#2c3350'; c.lineWidth = 3; for (let k = 0; k < 9; k++) { const y0 = 640 - k * 45, w0 = 22 - k * 1.9, w1 = 22 - (k + 1) * 1.9; c.beginPath(); c.moveTo(mx - w0, y0); c.lineTo(mx + w1, y0 - 45); c.moveTo(mx + w0, y0); c.lineTo(mx - w1, y0 - 45); c.stroke(); }
      cap(c, mx - 30, 300, mx + 30, 300, 3, '#2c3350'); circ(c, mx + 34, 300, 9); fl(c, '#2c3350');
      const on = Math.floor(t * 1.2) % 2; circ(c, mx, mt - 6, 7); fl(c, on ? '#ff4a3a' : '#5a1a14'); glow(c, mx, mt - 6, 120, GL_RED, on ? .45 : .08);
      c.restore();
      // window frame: sill, mullions, a little condensation
      cap(c, 1500, 380, 2260, 380, 8, '#2a2f3e'); cap(c, 1880, 120, 1880, 640, 8, '#2a2f3e'); c.lineWidth = 16; c.strokeStyle = '#3a4152'; c.strokeRect(1500, 120, 760, 520); rr(c, 1480, 640, 800, 26, 6); fl(c, '#4a5266');
      c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(1510, 130, 360, 240);
      c.fillStyle = '#20242f'; c.fillRect(-900, G, 4200, 300);
      // desk with radio gear
      rr(c, 200, G - 260, 1000, 40, 8); fl(c, '#4a3a2e'); cap(c, 260, G - 220, 260, G, 20, '#3a2e24'); cap(c, 1140, G - 220, 1140, G, 20, '#3a2e24');
      rr(c, 300, G - 420, 300, 160, 14); fl(c, '#3d4a5a'); for (let i = 0; i < 3; i++) { circ(c, 350 + i * 80, G - 340, 26); fl(c, '#d9dce0'); cap(c, 350 + i * 80, G - 340, 358 + i * 80, G - 356, 4, '#d6403f'); }
      rr(c, 660, G - 380, 240, 120, 10); fl(c, '#2e3744'); rr(c, 680, G - 360, 200, 50, 6); fl(c, '#0e2a1e'); c.fillStyle = '#5be89a'; for (let i = 0; i < 12; i++) c.fillRect(690 + i * 15, G - 350 + Math.abs(Math.sin(t * 5 + i)) * 24 * (1 - i / 14), 8, 24 - Math.abs(Math.sin(t * 5 + i)) * 24 * (1 - i / 14) + 2);
      glow(c, 780, G - 340, 340, 'rgba(90,255,160,A)', .25);
      cap(c, 960, G - 260, 1040, G - 330, 6, '#2a2a30'); // mic arm
      for (const mx of [100, 340]) { rr(c, mx, 140, 180, 230, 6); fl(c, '#d9cfa8'); cap(c, mx + 20, 190, mx + 150, 260, 3, '#c0392b'); cap(c, mx + 20, 300, mx + 160, 200, 3, '#3d7ab8'); }
      glow(c, 700, G - 300, 800, GL_TEAL, .1);
      // shelf of spare sets, frequency whiteboard, desk lamp, mug + papers, battery bank, cable runs, filing cabinet, wall clock, a camp cot with a blanket
      c.fillStyle = '#4a3a2e'; c.fillRect(620, 380, 600, 14); for (let k = 0; k < 4; k++) { rr(c, 640 + k * 146, 300 + (k % 2) * 16, 124, 80 - (k % 2) * 16, 8); fl(c, ['#3d4a5a', '#5a5f66', '#2e3744', '#4a5a4a'][k]); circ(c, 670 + k * 146, 340 + (k % 2) * 8, 10); fl(c, '#d9dce0'); rr(c, 692 + k * 146, 320 + (k % 2) * 16, 54, 16, 3); fl(c, k % 2 ? '#3a2a14' : '#ffb84a'); }
      rr(c, 1240, 150, 220, 250, 6); fl(c, '#e9ece8'); c.lineWidth = 6; c.strokeStyle = '#8a8e94'; c.strokeRect(1240, 150, 220, 250); label(c, 'FREQ LOG', 1350, 180, 22, '#2b2f34', 'center');
      ['121.5  x', '146.0  x', '147.3  ?', '155.1  x', '162.4  x'].forEach((f, k) => label(c, f, 1262, 222 + k * 34, 22, k === 2 ? '#c0392b' : '#3d4a5a'));
      ell(c, 250, G - 262, 40, 10); fl(c, '#2a2a30'); cap(c, 250, G - 262, 280, G - 330, 6, '#2a2a30'); cap(c, 280, G - 330, 240, G - 360, 6, '#2a2a30'); poly(c, [[210, G - 372], [262, G - 360], [250, G - 330], [205, G - 342]], '#3d7a5a'); glow(c, 230, G - 300, 260, GL_AMBER, .35);
      rr(c, 1020, G - 300, 120, 40, 4); fl(c, '#f4f2ea'); rr(c, 1030, G - 312, 100, 40, 4); fl(c, '#e9e2d0'); rr(c, 960, G - 306, 40, 46, 8); fl(c, '#e9e2d0'); c.lineWidth = 6; c.strokeStyle = '#e9e2d0'; c.beginPath(); c.arc(1000, G - 284, 12, -1.2, 1.2); c.stroke();
      for (let k = 0; k < 4; k++) { rr(c, 330 + k * 150, G - 110, 120, 110, 8); fl(c, '#2b2f34'); rr(c, 344 + k * 150, G - 124, 20, 16, 3); fl(c, '#d6403f'); rr(c, 420 + k * 150, G - 124, 20, 16, 3); fl(c, '#2b2f34'); circ(c, 390 + k * 150, G - 60, 8); fl(c, k === 3 ? '#d6403f' : '#5be89a'); }
      c.strokeStyle = '#15181f'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(560, G - 420); c.lineTo(560, 60); c.lineTo(1500, 60); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(600, G - 420); c.lineTo(600, 78); c.lineTo(1500, 78); c.stroke(); for (let k = 0; k < 6; k++) cap(c, 640 + k * 150, 52, 640 + k * 150, 90, 4, '#4a5266');
      rr(c, 1260, G - 330, 180, 330, 6); fl(c, '#4a5266'); for (let k = 0; k < 3; k++) { rr(c, 1274, G - 316 + k * 106, 152, 94, 4); fl(c, '#5a6276'); rr(c, 1324, G - 280 + k * 106, 52, 12, 4); fl(c, '#c0c4c8'); }
      circ(c, 1100, 110, 40); fl(c, '#e9ece8'); c.lineWidth = 5; c.strokeStyle = '#4a5266'; c.stroke(); cap(c, 1100, 110, 1100, 84, 4, '#2b2f34'); cap(c, 1100, 110, 1080, 96, 4, '#2b2f34');
      rr(c, 2700, G - 130, 520, 30, 10); fl(c, '#6a6e74'); cap(c, 2720, G - 100, 2720, G, 8, '#4a4e54'); cap(c, 3200, G - 100, 3200, G, 8, '#4a4e54'); rr(c, 2710, G - 170, 500, 50, 18); fl(c, '#6a7a5a'); rr(c, 2720, G - 190, 110, 40, 14); fl(c, '#e9e2d0');
      // the door on the right, the stairwell light behind it
      rr(c, 2380, G - 470, 230, 470, 6); fl(c, '#d9b878'); glow(c, 2495, G - 240, 400, GL_AMBER, .3 * (1 - bo)); rr(c, 2560, G - 470, 50, 470, 4); fl(c, '#4a3a2e'); cap(c, 2360, G - 480, 2630, G - 480, 14, '#20242f'); cap(c, 2370, G - 480, 2370, G, 14, '#20242f'); cap(c, 2620, G - 480, 2620, G, 14, '#20242f');
      if (fk) { c.fillStyle = `rgba(0,0,0,${fk})`; c.fillRect(-900, -200, 4200, 1400); }
    });
  },
};
