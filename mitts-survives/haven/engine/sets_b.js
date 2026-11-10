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
// ===== STADIUM (outside): bus wall, sandbags, gate, floodlights; o.gate 0..1; o.tod day|dusk|night; Pell stands on the bus at x ~1800 =====
SETS.stadium = {
  cx: 1500, ground: x => (x > 1630 && x < 1960) ? 620 : 880, spots: { reveal: [1800, 640], shadows: [] },
  draw(c, t, cam, o) {
    const tod = o.tod || 'day', night = tod === 'night' ? 1 : tod === 'dusk' ? .45 : 0, G = 880;
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, mix('#bcc9c7', '#10152e', night)], [.65, mix('#dbe2dc', '#4a3a58', night)], [1, mix('#e6ebe4', '#d98a5e', night * .8)]]); });
    layer(c, cam, .25, () => skyBuildings(c, 66, -400, 4200, 780, 320, 360, mix('#a9b6b2', '#232b4a', night), mix('#9aa8a4', '#1c2440', night), night * .3, '#7fa87a'));
    layer(c, cam, 1, () => {
      // the stadium: a big curved concrete bowl with arches and floodlight towers
      const sx = 900; c.fillStyle = mix('#9aa19c', '#2e3350', night); c.beginPath(); c.moveTo(sx, G); c.lineTo(sx, 330); c.quadraticCurveTo(sx + 1100, 120, sx + 2300, 330); c.lineTo(sx + 2300, G); c.closePath(); c.fill();
      c.fillStyle = mix('#8b928d', '#272c46', night); for (let i = 0; i < 17; i++) { const ax = sx + 80 + i * 130; rr(c, ax, 470, 70, 330, 35); fl(c, mix('#6e7771', '#181c30', night)); } c.fillStyle = mix('#7d847f', '#222740', night); c.fillRect(sx, 420, 2300, 24);
      c.fillStyle = mix('#b3bab4', '#3c4262', night); c.fillRect(sx, 330, 2300, 12);
      floodTower(c, 1050, G, 740, true, t); floodTower(c, 3050, G, 760, true, t); floodTower(c, 2050, G - 20, 840, true, t);
      // ground
      c.fillStyle = mix('#8e918a', '#2d3036', night); c.fillRect(-900, G, 5000, 400); c.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 20; i++) c.fillRect(-900 + i * 270, G + 140 + (i % 3) * 70, 200, 6);
      for (let i = 0; i < 40; i++) weeds(c, -900 + i * 120 + (i * 37 % 60), G + 8, .8, i);
      // wall of buses + sandbags + razor wire (x 1250..2400) with a gate
      const gate = o.gate || 0;
      const bus = (bx, col) => { rr(c, bx, G - 260, 360, 240, 20); fl(c, col); c.fillStyle = '#aebcc4'; for (let i = 0; i < 5; i++) c.fillRect(bx + 20 + i * 68, G - 232, 52, 70); for (const wx of [60, 290]) { circ(c, bx + wx, G - 12, 42); fl(c, '#23242a'); circ(c, bx + wx, G - 12, 18); fl(c, '#8a8e94'); } c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(bx, G - 80, 360, 60); };
      bus(1250, '#c9a23a'); bus(1610, '#b8452f'); bus(2000, '#4a7a9a'); bus(2360, '#9a8a3a');
      for (let i = 0; i < 18; i++) { ell(c, 1240 + i * 80, G - 8, 52, 30); fl(c, '#b9a780'); c.fillStyle = 'rgba(0,0,0,.12)'; ell(c, 1240 + i * 80, G - 2, 52, 14); c.fill(); }
      // gate (between the two middle buses), slides up
      rr(c, 1500, G - 300 - gate * 280, 130, 280, 6); fl(c, '#6a727a'); for (let i = 0; i < 8; i++) cap(c, 1500, G - 300 - gate * 280 + i * 35, 1630, G - 300 - gate * 280 + i * 35, 5, '#4a5058');
      c.strokeStyle = '#8a9096'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 70; i++) { const x = 1240 + i * 18; c.arc(x, G - 292 + Math.sin(i) * 3, 12, 0, 6.3); } c.stroke();
      // Pell's lookout on top of the bus
      cap(c, 1700, G - 262, 1700, G - 300, 6, '#4a5058');
      if (night > .3) { glow(c, 1500, 470, 800, GL_WHITE, .25 * night); }
    });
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
      if (o.camp) { folk(c, 330, G - 14, 440, 2, t, 'sit', 1); folk(c, 1400, G - 14, 440, 4, t, 'sit', -1); folk(c, 860, G - 40, 400, 5, t, 'sit', 1); campfire(c, 860, G + 40, .85, t); }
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
      // lanterns + blinking light
      for (const lx of [220, 2300]) { rr(c, lx - 22, G - 360, 44, 74, 10); fl(c, '#ffd88a'); cap(c, lx, G - 360, lx, G - 440, 4, '#2a2a2e'); glow(c, lx, G - 330, 560, GL_AMBER, .35); }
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
      if (cd < .6) glow(c, 1880, 600, 500, GL_WHITE, .25 * (1 - cd / .6));   // the floodlight ring below the window
      cap(c, 1880, 640, 1880, 40, 12, '#3a4050'); for (let i = 0; i < 6; i++) cap(c, 1850, 100 + i * 80, 1910, 160 + i * 80, 4, '#3a4050'); circ(c, 1880, 30, 12); fl(c, Math.floor(t * 1.2) % 2 ? '#ff4a3a' : '#5a1a14'); glow(c, 1880, 30, 200, GL_RED, Math.floor(t * 1.2) % 2 ? .5 : .1);
      cap(c, 1500, 380, 2260, 380, 8, '#2a2f3e'); cap(c, 1880, 120, 1880, 640, 8, '#2a2f3e');
      c.fillStyle = '#20242f'; c.fillRect(-900, G, 4200, 300);
      // desk with radio gear
      rr(c, 200, G - 260, 1000, 40, 8); fl(c, '#4a3a2e'); cap(c, 260, G - 220, 260, G, 20, '#3a2e24'); cap(c, 1140, G - 220, 1140, G, 20, '#3a2e24');
      rr(c, 300, G - 420, 300, 160, 14); fl(c, '#3d4a5a'); for (let i = 0; i < 3; i++) { circ(c, 350 + i * 80, G - 340, 26); fl(c, '#d9dce0'); cap(c, 350 + i * 80, G - 340, 358 + i * 80, G - 356, 4, '#d6403f'); }
      rr(c, 660, G - 380, 240, 120, 10); fl(c, '#2e3744'); rr(c, 680, G - 360, 200, 50, 6); fl(c, '#0e2a1e'); c.fillStyle = '#5be89a'; for (let i = 0; i < 12; i++) c.fillRect(690 + i * 15, G - 350 + Math.abs(Math.sin(t * 5 + i)) * 24 * (1 - i / 14), 8, 24 - Math.abs(Math.sin(t * 5 + i)) * 24 * (1 - i / 14) + 2);
      glow(c, 780, G - 340, 340, 'rgba(90,255,160,A)', .25);
      cap(c, 960, G - 260, 1040, G - 330, 6, '#2a2a30'); // mic arm
      for (const mx of [100, 340]) { rr(c, mx, 140, 180, 230, 6); fl(c, '#d9cfa8'); cap(c, mx + 20, 190, mx + 150, 260, 3, '#c0392b'); cap(c, mx + 20, 300, mx + 160, 200, 3, '#3d7ab8'); }
      glow(c, 700, G - 300, 800, GL_TEAL, .1);
      // the door on the right, the stairwell light behind it
      rr(c, 2380, G - 470, 230, 470, 6); fl(c, '#d9b878'); glow(c, 2495, G - 240, 400, GL_AMBER, .3 * (1 - bo)); rr(c, 2560, G - 470, 50, 470, 4); fl(c, '#4a3a2e'); cap(c, 2360, G - 480, 2630, G - 480, 14, '#20242f'); cap(c, 2370, G - 480, 2370, G, 14, '#20242f'); cap(c, 2620, G - 480, 2620, G, 14, '#20242f');
      if (fk) { c.fillStyle = `rgba(0,0,0,${fk})`; c.fillRect(-900, -200, 4200, 1400); }
    });
  },
};
