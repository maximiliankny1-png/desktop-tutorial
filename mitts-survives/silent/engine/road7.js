// ---------- v2: THE BRIDGE (detailed truss and gap, a separate little station on solid ground, unloading the bus, her hand on the bus, a proper
// carry, Theo with all the bags, the sag, boarding the railcar), THE RAILS (seamless forest -> golden fields, downhill speed, brake sparks, the
// notebook flipped to the last page), THE SEA (the railcar stops at the buffers, they climb down, no rails on the hill, detailed ships, the walkie) ----------
const BRB = -1900, BRB_DOOR = BRB + BUS_DOOR, PILE = 1120, BR_END = 2700, RC0 = 2820, RC1 = RC0 + 1120;
// ground: the railcar deck is raised (a step up at each end)
SETS.bridge.ground = x => { const up = sstep(RC0 - 30, RC0 + 30, x) * (1 - sstep(RC1 - 30, RC1 + 30, x)); return 880 - 110 * up; };
SETS.bridge.wideX = 1500; SETS.bridge.wideZ = .52;
SETS.bridge.draw = function (c, t, cam, o) {
  const G = 880, drop = o.drop || 0, S = SC[sceneAt(t)];
  layer(c, cam, 0, () => skyFor(c, 'day', 1300, 220));
  layer(c, cam, .08, () => { for (let k = 0; k < 2; k++) { c.fillStyle = k ? '#7d8f9a' : '#a2b2ba'; c.beginPath(); c.moveTo(-3000, 1000); for (let x = -3000; x < 7000; x += 40) c.lineTo(x, 470 + k * 80 - (ridge(x, k * 3, 1) + 1) * 180); c.lineTo(7000, 1000); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; tiles(0, 700, visRange(cam, .08), (n, x) => { const hx = x + hash(n) * 300, hy = 470 - (ridge(hx, 0, 1) + 1) * 180; poly(c, [[hx - 50, hy + 40], [hx, hy], [hx + 55, hy + 46], [hx + 10, hy + 34]]); c.fill(); }); });
  layer(c, cam, .4, () => { tiles(0, 140, visRange(cam, .4), (n, x) => pine(c, x + hash(n) * 60, 760 + (Math.abs(n) % 3) * 18, 190 + hash(n, 2) * 110, ['#2f5a3a', '#2a5236', '#36623e'][Math.abs(n) % 3])); c.fillStyle = '#3f6a46'; c.fillRect(-4000, 770, 12000, 300); });
  layer(c, cam, 1, () => {
    // the gorge: layered cliff walls, mist, the river far below (rippling, glinting)
    vgrad(c, BR_GAP0 - 700, G + 40, BR_GAP1 - BR_GAP0 + 1400, 1400, [[0, '#4e5e62'], [.6, '#2a3436'], [1, '#1a2224']]);
    const cliff = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
    cliff([[-3000, G + 40], [BR_GAP0 - 150, G + 40], [BR_GAP0 - 60, G + 300], [BR_GAP0 + 60, G + 520], [BR_GAP0 + 140, G + 1000], [-3000, G + 1000]], '#5e676a'); cliff([[BR_GAP1 + 150, G + 40], [6000, G + 40], [6000, G + 1000], [BR_GAP1 - 150, G + 1000], [BR_GAP1 - 70, G + 520], [BR_GAP1 + 60, G + 300]], '#5e676a');
    c.strokeStyle = 'rgba(30,36,40,.35)'; c.lineWidth = 6; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(-3000, G + 90 + k * 60); c.lineTo(BR_GAP0 - 80 + k * 18, G + 90 + k * 60); c.stroke(); c.beginPath(); c.moveTo(BR_GAP1 + 80 - k * 16, G + 90 + k * 60); c.lineTo(6000, G + 90 + k * 60); c.stroke(); }
    for (let k = 0; k < 6; k++) { pine(c, BR_GAP0 - 120 + k * 22, G + 150 + k * 60, 80, '#2a4a32'); pine(c, BR_GAP1 + 120 - k * 20, G + 160 + k * 58, 80, '#2a4a32'); }
    const ry = G + 560, rx0 = BR_GAP0 + 160, rx1 = BR_GAP1 - 160; c.fillStyle = '#7fa6b8'; c.beginPath(); c.moveTo(rx0, ry - 14); for (let x = rx0; x <= rx1; x += 20) c.lineTo(x, ry - 14 + Math.sin(x * .03 + t * 4) * 3); for (let x = rx1; x >= rx0; x -= 20) c.lineTo(x, ry + 16 + Math.sin(x * .025 - t * 3) * 3); c.closePath(); c.fill();
    for (let i = 0; i < 14; i++) { const x = rx0 + ((i * 97 + t * 60) % (rx1 - rx0)), a = .5 + .5 * Math.sin(t * 6 + i * 2); cap(c, x, ry + (i % 3) * 8 - 6, x + 26, ry + (i % 3) * 8 - 6, 3, `rgba(255,255,255,${.6 * a})`); }
    vgrad(c, BR_GAP0 - 200, G + 160, BR_GAP1 - BR_GAP0 + 400, 520, [[0, 'rgba(220,230,236,.0)'], [.6, 'rgba(220,230,236,.22)'], [1, 'rgba(220,230,236,.05)']]);
    // decks: concrete with a lane line, kerb, guard rail with posts; under-girders with rivets
    const deck = (x0, x1) => { c.fillStyle = '#6a6c70'; c.fillRect(x0, G, x1 - x0, 60); c.fillStyle = '#7a7c80'; c.fillRect(x0, G, x1 - x0, 10); c.fillStyle = '#e9d9a0'; for (let x = x0 + 40; x < x1 - 120; x += 300) c.fillRect(x, G + 24, 160, 8);
      c.fillStyle = '#4a4c52'; c.fillRect(x0, G + 60, x1 - x0, 90); for (let x = x0; x < x1; x += 120) { cap(c, x, G + 150, x + 60, G + 60, 8, '#3a3c42'); circ(c, x + 30, G + 80, 4); fl(c, '#8a8c90'); circ(c, x + 90, G + 80, 4); fl(c, '#8a8c90'); } };
    deck(-3000, BR_GAP0); deck(BR_GAP1, BR_END);
    // the torn ends: jagged concrete, bent rebar, cables hanging into the gorge, chunks on the cliff
    poly(c, [[BR_GAP0, G], [BR_GAP0 + 70, G + 30], [BR_GAP0 + 40, G + 80], [BR_GAP0 + 120, G + 120], [BR_GAP0 + 60, G + 150], [BR_GAP0, G + 150]], '#5a5c60'); poly(c, [[BR_GAP1, G], [BR_GAP1 - 60, G + 40], [BR_GAP1 - 20, G + 90], [BR_GAP1 - 110, G + 130], [BR_GAP1, G + 150]], '#5a5c60');
    for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(BR_GAP0 + 30, G + 20 + k * 16); c.quadraticCurveTo(BR_GAP0 + 120 + k * 10, G + 60 + k * 30, BR_GAP0 + 90 + k * 26, G + 140 + k * 40); c.lineWidth = 5; c.strokeStyle = '#4a3a30'; c.stroke(); c.beginPath(); c.moveTo(BR_GAP1 - 30, G + 20 + k * 16); c.quadraticCurveTo(BR_GAP1 - 110 - k * 8, G + 70 + k * 28, BR_GAP1 - 70 - k * 22, G + 150 + k * 36); c.stroke(); }
    for (let k = 0; k < 3; k++) { const sx = BR_GAP0 + 300 + k * 260, sw = Math.sin(t * 1.3 + k) * 8; c.beginPath(); c.moveTo(sx, G - 520); c.quadraticCurveTo(sx + sw, G - 100, sx + sw * 2, G + 260 + k * 90); c.lineWidth = 4; c.strokeStyle = '#3a3c42'; c.stroke(); }
    // truss over the near span and the short far span (rusty steel, rivets, cross-bracing, a name plate)
    for (const [x0, x1] of [[-3000, BR_GAP0 - 40], [BR_GAP1 + 40, BR_END - 40]]) { cap(c, x0, G - 520, x1, G - 520, 24, '#8a5a3e'); cap(c, x0, G - 470, x1, G - 470, 8, '#6a4430');
      for (let x = x0 - (((x0 % 260) + 260) % 260); x < x1; x += 260) { if (x < x0 - 1) continue; cap(c, x, G, x + 130, G - 520, 16, '#8a5a3e'); if (x + 260 <= x1) cap(c, x + 260, G, x + 130, G - 520, 16, '#8a5a3e'); cap(c, x, G, x, G - 520, 10, '#7a4e36'); for (let r = 0; r < 4; r++) { circ(c, x + 130, G - 520 + 6 + r * 4, 3); fl(c, '#c08a62'); } } }
    rr(c, 400, G - 590, 460, 54, 6); fl(c, '#2f6a44'); label(c, 'GREY GORGE BRIDGE', 630, G - 552, 30, '#f4f2ea', 'center');
    for (const lx of [-1200, 200, 1180]) lamppost(c, lx, G, 470);
    // the barrier before the gap
    for (const bx of [1150, 1290]) { cap(c, bx, G, bx, G - 90, 8, '#d6403f'); } rr(c, 1130, G - 110, 180, 34, 4); fl(c, '#f4f2ea'); for (let k = 0; k < 4; k++) poly(c, [[1140 + k * 44, G - 108], [1160 + k * 44, G - 108], [1146 + k * 44, G - 78], [1126 + k * 44, G - 78]], '#d6403f'); rr(c, 1160, G - 190, 120, 70, 6); fl(c, '#f2c230'); label(c, 'CLOSED', 1220, G - 147, 24, '#1c1c22', 'center');
    // the service walkway: steel grating with slots, toe-board, posts and a top rail; it sags after the bolt snaps
    const sag = x => drop * 26 * Math.sin(clamp((x - BR_GAP0) / (BR_GAP1 - BR_GAP0)) * Math.PI) + (drop > 0 && drop < 1 ? Math.sin(t * 40) * 3 * (1 - drop) : 0);
    for (let x = BR_GAP0 - 40; x < BR_GAP1 + 40; x += 40) { poly(c, [[x, G + sag(x)], [x + 40, G + sag(x + 40)], [x + 40, G + 18 + sag(x + 40)], [x, G + 18 + sag(x)]], '#7a7e84'); c.fillStyle = '#4a4e54'; c.fillRect(x + 8, G + 5 + sag(x + 20), 24, 6); }
    for (let x = BR_GAP0; x <= BR_GAP1; x += 100) { cap(c, x, G + sag(x), x - 40, G + 120 + sag(x), 6, '#5a5e64'); cap(c, x, G + sag(x) - 4, x, G - 230 + sag(x), 7, '#8a8e94'); circ(c, x, G + sag(x) + 8, 5); fl(c, x === BR_GAP0 + 500 && drop > 0 ? '#3a3c42' : '#b8bcc0'); }
    c.beginPath(); for (let x = BR_GAP0; x <= BR_GAP1; x += 20) x === BR_GAP0 ? c.moveTo(x, G - 230 + sag(x)) : c.lineTo(x, G - 230 + sag(x)); c.lineWidth = 9; c.strokeStyle = '#9a9ea4'; c.stroke(); c.beginPath(); for (let x = BR_GAP0; x <= BR_GAP1; x += 20) x === BR_GAP0 ? c.moveTo(x, G - 120 + sag(x)) : c.lineTo(x, G - 120 + sag(x)); c.lineWidth = 5; c.stroke();
    if (drop > 0 && drop < 1) { const k = drop; c.save(); c.translate(BR_GAP0 + 500 + k * 80, G + k * 600); c.rotate(k * 9); rr(c, -8, -14, 16, 28, 3); fl(c, '#b8bcc0'); c.restore(); }
    // solid ground past the far end of the bridge: gravel, the platform, the little station (brick, green trim, canopy, clock, bench, name board), signal, water tower
    c.fillStyle = '#8a7a62'; c.fillRect(BR_END - 20, G, 6000, 300); c.fillStyle = '#7a6a52'; for (let x = BR_END; x < 6000; x += 26) c.fillRect(x, G + 6 + (x % 3) * 4, 12, 5);
    cap(c, BR_END + 1500, G, BR_END + 1500, G - 560, 12, '#6a6e74'); rr(c, BR_END + 1460, G - 640, 80, 100, 10); fl(c, '#2a2c30'); circ(c, BR_END + 1500, G - 610, 16); fl(c, '#d6403f'); circ(c, BR_END + 1500, G - 570, 16); fl(c, '#3a3c40');
    const SX = 4160; rr(c, SX - 60, G - 120, 1100, 120, 4); fl(c, '#b8a88a'); c.fillStyle = '#e9e1c8'; c.fillRect(SX - 60, G - 124, 1100, 10);
    rr(c, SX, G - 560, 800, 440, 4); fl(c, '#a8553e'); c.strokeStyle = 'rgba(70,24,16,.35)'; c.lineWidth = 2; for (let y = G - 540; y < G - 120; y += 24) { c.beginPath(); c.moveTo(SX, y); c.lineTo(SX + 800, y); c.stroke(); }
    poly(c, [[SX - 40, G - 560], [SX + 840, G - 560], [SX + 760, G - 680], [SX + 40, G - 680]], '#2f5a44'); rr(c, SX + 330, G - 640, 140, 40, 4); fl(c, '#f4f2ea'); circ(c, SX + 400, G - 500, 40); fl(c, '#f4f2ea'); c.strokeStyle = '#1c1c22'; c.lineWidth = 4; c.stroke(); cap(c, SX + 400, G - 500, SX + 400, G - 528, 4, '#1c1c22'); cap(c, SX + 400, G - 500, SX + 418, G - 492, 4, '#1c1c22');
    rr(c, SX + 160, G - 760, 480, 70, 6); fl(c, '#2f5a44'); label(c, 'PINE HOLLOW', SX + 400, G - 712, 40, '#f4f2ea', 'center');
    for (const wx of [SX + 60, SX + 560]) { rr(c, wx, G - 430, 180, 160, 6); fl(c, '#e9e1c8'); rr(c, wx + 12, G - 418, 156, 136, 4); fl(c, '#3a4a50'); cap(c, wx + 90, G - 418, wx + 90, G - 282, 6, '#e9e1c8'); rr(c, wx - 6, G - 270, 192, 34, 4); fl(c, '#6a8a4a'); for (let k = 0; k < 5; k++) { circ(c, wx + 20 + k * 36, G - 274, 12); fl(c, ['#e8483f', '#f2c230', '#f4f2ea', '#d64a9a', '#e8483f'][k]); } }
    rr(c, SX + 330, G - 420, 140, 300, 4); fl(c, '#3a2a20'); circ(c, SX + 450, G - 270, 6); fl(c, '#d9a92a');
    rr(c, SX + 860, G - 170, 160, 20, 6); fl(c, '#6a4a32'); cap(c, SX + 880, G - 150, SX + 880, G - 120, 8, '#3a3a40'); cap(c, SX + 1000, G - 150, SX + 1000, G - 120, 8, '#3a3a40');
    const WT = SX + 1250; for (const lx of [-60, 60]) cap(c, WT + lx, G, WT + lx * .6, G - 380, 12, '#5a4030'); rr(c, WT - 110, G - 560, 220, 190, 20); fl(c, '#7a5a3a'); for (let k = 0; k < 4; k++) cap(c, WT - 110, G - 530 + k * 44, WT + 110, G - 530 + k * 44, 4, '#4a3020'); poly(c, [[WT - 130, G - 560], [WT + 130, G - 560], [WT, G - 640]], '#5a3a26');
    // the railcar + the line
    railcar(c, RC0, G, { t, oil: o.oil, pump: o.pump || 0, load: o.load || 0 });
    // the bus, abandoned at the near end (its door open while they unload)
    yellowBus(c, BRB, G, { t, cans: o.busCans != null ? o.busCans : 4, door: o.busDoor || 0 });
    // the pile of everything they took off the bus
    const pk = o.pile || 0; const items = [[0, '#c8412d', 62, 86], [70, '#c8412d', 62, 86], [150, '#6a5a3a', 120, 80], [280, '#3a6a9a', 90, 70], [380, '#e9e1c8', 70, 60]]; items.forEach(([dx, col, w, h], i) => { if (pk * items.length <= i) return; rr(c, PILE + dx, G - h, w, h, 10); fl(c, col); });
  });
};
// the railcar (redrawn): wheels, frame, the pump, a brake lever at the back, and what they loaded onto the deck
railcar = function (c, x, G, o = {}) {
  cap(c, x - 3000, G + 10, x + (o.railEnd != null ? o.railEnd : 4000), G + 10, 10, '#6a6a70'); for (let i = -30; i < 40; i++) { const sx = x + i * 130 + ((o.slide || 0) % 130); if (o.railEnd != null && sx > x + o.railEnd) break; c.fillStyle = '#5a4030'; c.fillRect(sx, G + 14, 70, 22); }
  rr(c, x, G - 110, 1120, 60, 10); fl(c, '#e8b830'); c.fillStyle = '#c99a1c'; c.fillRect(x, G - 60, 1120, 14); for (let k = 0; k < 8; k++) { circ(c, x + 60 + k * 140, G - 80, 6); fl(c, '#b08a1a'); }
  for (const wx of [150, 970]) { circ(c, x + wx, G - 30, 46); fl(c, '#2a2a30'); circ(c, x + wx, G - 30, 18); fl(c, '#8a8e94'); const a = (o.slide || 0) / -46; for (let k = 0; k < 4; k++) cap(c, x + wx + Math.cos(a + k * 1.57) * 18, G - 30 + Math.sin(a + k * 1.57) * 18, x + wx + Math.cos(a + k * 1.57) * 38, G - 30 + Math.sin(a + k * 1.57) * 38, 6, '#5a5e64'); }
  const bk = o.brake || 0; cap(c, x + 840, G - 110, x + 860 + bk * 70, G - 300, 12, '#3a3a42'); circ(c, x + 860 + bk * 70, G - 304, 14); fl(c, '#d6403f');
  if (o.load) { const L = o.load; if (L > .1) { rr(c, x + 780, G - 196, 62, 86, 10); fl(c, '#c8412d'); rr(c, x + 850, G - 196, 62, 86, 10); fl(c, '#c8412d'); } if (L > .4) { rr(c, x + 140, G - 180, 150, 70, 26); fl(c, '#6a5a3a'); rr(c, x + 300, G - 170, 90, 60, 14); fl(c, '#3a6a9a'); } if (L > .7) { rr(c, x + 930, G - 170, 50, 60, 8); fl(c, '#3a3a40'); rr(c, x + 938, G - 160, 34, 36, 4); fl(c, '#ffd977'); } }
  cap(c, x + 560, G - 110, x + 560, G - 330, 24, '#4a4a52'); const a = Math.sin((o.pump || 0)) * .28; c.save(); c.translate(x + 560, G - 340); c.rotate(a); cap(c, -330, 0, 330, 0, 18, '#3a3a42'); cap(c, -330, 0, -330, 50, 12, '#3a3a42'); cap(c, 330, 0, 330, 50, 12, '#3a3a42'); c.restore(); circ(c, x + 560, G - 340, 20); fl(c, '#8a8e94');
  if (o.sparks > 0) for (const wx of [150, 970]) for (let i = 0; i < 16; i++) { const d = ((o.t || 0) * 3 + i / 16) % 1, a2 = Math.PI + .2 + hash(i, wx) * .9; cap(c, x + wx - 40, G + 6, x + wx - 40 + Math.cos(a2) * 160 * d, G + 6 + Math.sin(a2) * 90 * d + d * d * 80, 3, `rgba(255,${170 + 60 * hash(i, 3) | 0},60,${o.sparks * (1 - d)})`); }
  if (o.sparks > 0) for (const wx of [150, 970]) glow(c, x + wx - 40, G + 4, 120, GL_AMBER, .6 * o.sparks);
};
// bridge choreography
SETX.bridge = (o, S, set, t) => { const L = i => lineIdx(S, i);
  if (set === 'bridge') { o.busDoor = t > L(15).start - .5 && t < L(17).end ? 1 : 0; o.pile = t < L(15).start ? 0 : t < L(23).start ? clamp((t - L(15).start) / 10) : 0; o.busCans = t > L(15).start + 2 ? 0 : 4;
    o.load = t > L(30).start + 1.5 ? clamp((t - L(30).start - 1.5) / 3) : 0; o.drop = t > after(S, /bolt snaps/) ? clamp((t - wordT(S, /bolt snaps/, 'snaps')) / .3) : 0; }
  if (set === 'rail') o.load = 1; };
const CARRY2 = S => [after(S, /Mitts carries her/), lineIdx(S, 29).end - .6];
carryFix = function () {};
CHOREO.bridge = (q, S, si, t) => { const L = i => lineIdx(S, i), set = setAt(S, t); if (set !== 'bridge') return;
  // Theo carries all the bags from the unloading on
  if (q.id === 'T' && t > L(15).start + 1 && t < L(30).start + 3) { q.reachTo = [q.x + 60 * q.flip, q.y - 330]; q.reachB = [q.x - 30 * q.flip, q.y - 320];
    q.after = (c, q2) => { const h = HANDW.T; if (!h) return; rr(c, h.x - 50, h.y - 10, 110, 70, 24); fl(c, '#6a5a3a'); cap(c, h.x - 20, h.y - 4, h.x + 20, h.y - 4, 6, '#4a3a2a'); rr(c, q2.x - 60 * q2.flip - 40, q2.y - 430, 80, 120, 16); fl(c, '#3a6a9a'); rr(c, q2.x - 70 * q2.flip - 20, q2.y - 300, 62, 80, 10); fl(c, '#c8412d'); circ(c, h.x, h.y, .046 * q2.s); fl(c, '#f4f0e6'); }; }
  // Mitts carries a box back from the bus during the unloading
  if (q.id === 'M' && t > L(16).start && t < L(17).end && q.moving) { q.reachTo = [q.x + 70 * q.flip, q.y - 360]; q.after = (c, q2) => { const h = HANDW.M; if (h) { rr(c, h.x - 40, h.y - 50, 90, 70, 8); fl(c, '#a07a4a'); circ(c, h.x, h.y, .045 * q2.s); fl(c, LOOKS.mitts.hand); } }; }
  // Mrs. Okafor's hand flat on the bus while she says goodbye
  if (q.id === 'O' && t > L(16).start + .5 && t < L(17).end + .3) { q.reachTo = [BRB + 2150, 880 - 380]; q.cane = true; }
  // the carry: her back on his arm, her knees over the other, her arm round his neck; he walks with her
  const [c0, c1] = CARRY2(S);
  if (q.id === 'O' && t > c0 && t < c1) { const M = _charState(si, 'M', t), k = eio(clamp((t - c0) / .6)) * (1 - eio(clamp((t - c1 + .6) / .6))), f = M.flip;
    q.x = lerp(q.x, M.x + .17 * SZ.M * f, k); q.y = lerp(q.y, M.y - .47 * SZ.M + .25 * SZ.O + Math.abs(Math.sin(M.ph || 0)) * 4, k); q.flip = f; q.pose = 'sit'; q.seat = .25; q.from = null; q.turn = null; q.cane = false; q.lean2 = -.38 * k;
    q.reachTo = [M.x + .02 * SZ.M * f, M.y - .86 * SZ.M]; q.carried = k; }
  if (q.id === 'M' && t > c0 && t < c1) { const k = eio(clamp((t - c0) / .6)) * (1 - eio(clamp((t - c1 + .6) / .6))); if (k > .3) { const f = q.flip, ox = q.x + .17 * SZ.M * f, oy = q.y - .47 * SZ.M;
    q.reachTo = [ox + .17 * SZ.O * f, oy + .02 * SZ.O]; q.reachB = [ox - .06 * SZ.O * f, oy - .18 * SZ.O]; } }
};
// draw order: Okafor in his arms is drawn after Mitts, then his mittens over her (they hold her)
BEFORE.bridge = (c, S, set, t, list) => { const O = list.find(q => q.id === 'O'), M = list.find(q => q.id === 'M'); if (O && M && O.carried) { list.splice(list.indexOf(O), 1); list.splice(list.indexOf(M) + 1, 0, O); O.after = (c2, q2) => { const g = [M.reachTo, M.reachB]; for (const p of g) if (p) { circ(c2, p[0], p[1], .045 * SZ.M); fl(c2, LOOKS.mitts.hand); } }; } };
FULLBOX.bridge = (S, t) => setAt(S, t) === 'bridge' && t > lineIdx(S, 15).start;
