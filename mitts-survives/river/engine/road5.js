// ---------- v2: MARROW CREEK rebuilt (the bus pulls in, the underground tanks, the siphon into the jerrycans, a detailed shop with faces only behind
// the glass, the door bursting, the escape into the bus) + the Pale clinging to the back of the bus under clouds, dropping off when the sun returns ----------
const STB = -1820, STB_DOOR = STB + BUS_DOOR, TANK = 1090, CANS0 = 1230;
function stArrive(S) { const L1 = lineIdx(S, 1); return [L1.start - 1.6, L1.start + 1.6]; }
function stBusX(S, t) { const [a, b] = stArrive(S); if (S.id !== 'station') return STB; const k = clamp((t - a) / (b - a)); return STB - (1 - (1 - Math.pow(1 - k, 2.2))) * 3200 + Math.max(0, t - after(S, /Pale pour out/) + .4) ** 2 * 900; }
function stCans(S, t) { const t6 = lineIdx(S, 6).start, t9 = lineIdx(S, 9).start; if (t < t6 + 2) return 0; if (t < t9) return clamp(Math.floor((t - t6 - 2) / 4) + 1, 1, 3); return Math.min(5, 3 + Math.floor((t - t9) / 1.2) + 1); }
SETS.station = { cx: 960, ground: () => 880, wideX: 600, wideY: 560, wideZ: .62, spots: { reveal: [1750, 560], shadows: [[1750, 700]] },
  draw(c, t, cam, o) {
    const G = 880, cl = o.cloud || 0, S = SC[sceneAt(t)];
    layer(c, cam, 0, () => { skyFor(c, 'day', 600, 260); if (cl > 0) { c.fillStyle = `rgba(70,76,92,${.5 * cl})`; c.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { ell(c, -200 + i * 360 + cl * 200, 160 + (i % 3) * 50, 320, 70); c.fillStyle = `rgba(60,64,78,${.7 * cl})`; c.fill(); } } });
    layer(c, cam, .18, () => { c.fillStyle = '#a9c49a'; c.beginPath(); c.moveTo(-2500, 820); for (let x = -2500; x < 6000; x += 100) c.lineTo(x, 640 - ridge(x, 1, .8) * 50); c.lineTo(6000, 820); c.fill();
      poly(c, [[300, 640], [360, 470], [420, 640]], '#e9e1c8'); c.fillStyle = '#e9e1c8'; c.fillRect(330, 560, 60, 120); cap(c, 360, 470, 360, 430, 6, '#5a5a60'); cap(c, 344, 446, 376, 446, 6, '#5a5a60'); c.fillStyle = '#c9b89a'; c.fillRect(250, 640, 220, 40); });
    layer(c, cam, .45, () => { // main street: shopfronts, a water tower, trees
      tiles(0, 330, visRange(cam, .45), (n, x) => { const h = 190 + hash(n, 1) * 140, col = ['#d9c7a6', '#b9c4b8', '#cdb0a0', '#c4b890', '#b0b8c8'][Math.abs(n) % 5]; c.fillStyle = col; c.fillRect(x, 800 - h, 300, h + 40); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, 800 - h, 300, 14);
        c.fillStyle = '#5d6e6a'; for (let wx = x + 30; wx < x + 270; wx += 80) c.fillRect(wx, 830 - h, 44, 50); rr(c, x + 20, 720, 260, 80, 4); fl(c, '#6a7a7a'); c.fillStyle = ['#c8412d', '#2f6fa8', '#3f7a4a', '#c9a23a'][Math.abs(n) & 3]; c.fillRect(x + 14, 700, 272, 22); if (hash(n, 4) < .5) { ell(c, x + 60, 800 - h, 70, 20); fl(c, '#6f9a5a'); } });
      cap(c, 2300, 800, 2300, 420, 10, '#7a7e84'); cap(c, 2420, 800, 2420, 420, 10, '#7a7e84'); rr(c, 2260, 330, 200, 110, 30); fl(c, '#9aa6ae'); label(c, 'MARROW', 2360, 392, 30, '#3a4a5a', 'center'); });
    layer(c, cam, 1, () => {
      c.fillStyle = '#9a968c'; c.fillRect(-3200, G - 30, 8000, 700); c.fillStyle = '#8a867c'; c.fillRect(-3200, G - 30, 8000, 24); c.fillStyle = 'rgba(30,30,36,.2)'; for (let i = 0; i < 16; i++) c.fillRect(-3000 + i * 460, G + 120, 300, 8);
      c.fillStyle = 'rgba(60,50,40,.18)'; for (const [ox, ow] of [[640, 120], [960, 90], [1150, 60], [-400, 140]]) { ell(c, ox, G + 40, ow, 16); c.fill(); }
      // the shop: brick base, big windows with shelves, posters, the glass door, sign, AC unit, gutter, bins, ice freezer, newspaper box
      const SX0 = 1380, SX1 = 2280; rr(c, SX0, G - 520, SX1 - SX0, 520, 6); fl(c, '#e2d6bb'); c.fillStyle = '#b8644a'; c.fillRect(SX0, G - 110, SX1 - SX0, 110); c.strokeStyle = 'rgba(80,30,20,.35)'; c.lineWidth = 2; for (let y = G - 110; y < G; y += 22) { c.beginPath(); c.moveTo(SX0, y); c.lineTo(SX1, y); c.stroke(); }
      c.fillStyle = '#c7413a'; c.fillRect(SX0 - 20, G - 580, SX1 - SX0 + 40, 70); c.fillStyle = '#fff'; c.font = '700 44px Poppins'; c.textAlign = 'center'; c.fillText('MARROW CREEK FUEL & FOOD', (SX0 + SX1) / 2, G - 530); cap(c, SX0 - 20, G - 506, SX1 + 20, G - 506, 8, '#8a8e94');
      rr(c, SX1 - 190, G - 640, 140, 60, 6); fl(c, '#a8acb0'); for (let k = 0; k < 5; k++) cap(c, SX1 - 180 + k * 26, G - 630, SX1 - 180 + k * 26, G - 590, 4, '#7a7e84');
      const winR = [[1440, G - 430, 260, 300], [2000, G - 430, 230, 300]], doorR = [STN_DOOR - 95, G - 470, 190, 470];
      for (const [wx, wy, ww, wh] of winR) { rr(c, wx, wy, ww, wh, 4); fl(c, '#1a1d22'); c.fillStyle = '#3a3a40'; for (let k = 1; k < 4; k++) c.fillRect(wx, wy + k * 75, ww, 6); const R2 = rng(wx); for (let k = 0; k < 18; k++) { c.fillStyle = ['#c8412d', '#e8b830', '#2f6fa8', '#5a9a4a', '#e9e1c8'][k % 5]; c.globalAlpha = .55; c.fillRect(wx + 10 + R2() * (ww - 40), wy + 30 + Math.floor(k / 6) * 75, 18, 40); c.globalAlpha = 1; } }
      rr(c, doorR[0], doorR[1], doorR[2], doorR[3], 2); fl(c, '#121418');
      // the faces: only ever inside the glass
      const fk = o.faces || 0; if (fk > 0) for (const [rx, ry, rw, rh] of [...winR, doorR]) { c.save(); c.beginPath(); c.rect(rx, ry, rw, rh); c.clip(); const R = rng(rx + 3); for (let i = 0; i < 6; i++) { const fx = rx + 30 + R() * (rw - 60), fy = ry + 70 + R() * 120, a = clamp(fk * 3 - i * .35 - R() * .3); if (a <= 0) continue; c.globalAlpha = a; human(c, { kind: 'pale', x: fx, y: fy + 340, s: 360, t, pose: 'stand', seed: i + rx, flip: R() < .5 ? 1 : -1, face: {} }); } c.restore(); }
      for (const [wx, wy, ww, wh] of winR) { c.save(); c.globalAlpha = .4; c.fillStyle = '#a8c8d8'; poly(c, [[wx + 10, wy], [wx + 60, wy], [wx + 20, wy + wh], [wx, wy + wh]]); c.fill(); c.restore(); c.strokeStyle = '#7a7e84'; c.lineWidth = 10; rr(c, wx, wy, ww, wh, 4); c.stroke(); }
      for (const [px, py, col, txt] of [[1460, G - 400, '#f2c230', 'MILK'], [2030, G - 400, '#e8483f', 'SALE']]) { rr(c, px, py, 90, 60, 4); fl(c, col); label(c, txt, px + 45, py + 38, 24, '#1c1c22', 'center'); }
      // the door: glass on a frame; cracks, then it bursts open (shards fly)
      const brk = o.door || 0, crack = o.crack || 0; c.save(); c.translate(doorR[0], doorR[1]); const sw = 1 - eio(brk) * .8; c.scale(sw, 1);
      c.fillStyle = 'rgba(160,190,210,.3)'; c.fillRect(0, 0, 190, 470); c.strokeStyle = '#7a7e84'; c.lineWidth = 12; c.strokeRect(0, 0, 190, 470); cap(c, 20, 250, 170, 250, 10, '#c0c4c8'); rr(c, 50, 120, 90, 40, 4); fl(c, brk > 0 ? '#3a3a40' : '#e8483f'); label(c, brk > 0 ? '' : 'OPEN', 95, 148, 22, '#fff', 'center');
      if (crack > 0) { c.strokeStyle = `rgba(255,255,255,${.8 * crack})`; c.lineWidth = 3; const R = rng(4); for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(95, 230); let px = 95, py = 230; for (let j = 0; j < 4; j++) { px += (R() - .5) * 90 * crack; py += (R() - .5) * 120 * crack; c.lineTo(px, py); } c.stroke(); } } c.restore();
      if (brk > 0 && brk < 1) { const R = rng(9); for (let k = 0; k < 26; k++) { const a = R() * Math.PI - Math.PI, sp = 300 + R() * 600, d = brk * .8; c.save(); c.translate(STN_DOOR + Math.cos(a) * sp * d - 200 * d, G - 250 + Math.sin(a) * sp * d * .5 + 900 * d * d); c.rotate(R() * 6 + brk * 8); poly(c, [[0, 0], [14 + R() * 10, 4], [4, 18]], 'rgba(200,225,240,.8)'); c.restore(); } }
      for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(200,225,240,.6)'; if (brk >= 1) poly(c, [[STN_DOOR - 260 + k * 40, G + 6], [STN_DOOR - 244 + k * 40, G + 2], [STN_DOOR - 250 + k * 40, G + 12]]), c.fill(); }
      rr(c, 2120, G - 170, 130, 170, 8); fl(c, '#e9ecef'); label(c, 'ICE', 2185, G - 110, 34, '#2f6fa8', 'center'); rr(c, 1680 - 260, G - 110, 60, 110, 6); fl(c, '#3f7a4a'); rr(c, 1680 - 190, G - 90, 60, 90, 6); fl(c, '#5a6068');
      // canopy on posts, three pumps with hoses and price boards
      for (const px of [380, 1240]) { cap(c, px, G, px, G - 620, 30, '#d9d6cf'); rr(c, px - 30, G - 60, 60, 60, 4); fl(c, '#c7413a'); } c.fillStyle = '#f4f2ea'; c.fillRect(240, G - 710, 1120, 100); c.fillStyle = '#c7413a'; c.fillRect(240, G - 625, 1120, 20); for (let k = 0; k < 6; k++) { rr(c, 300 + k * 180, G - 610, 120, 10, 4); fl(c, '#fffbe8'); }
      rr(c, 1270, G - 900, 170, 260, 10); fl(c, '#f4f2ea'); cap(c, 1355, G - 640, 1355, G - 300, 18, '#8a8e94'); label(c, 'DIESEL', 1355, G - 850, 28, '#1c1c22', 'center'); label(c, '1.79', 1355, G - 790, 44, '#c7413a', 'center'); label(c, 'PETROL', 1355, G - 730, 24, '#1c1c22', 'center'); label(c, '1.65', 1355, G - 680, 38, '#c7413a', 'center');
      for (const px of [560, 820]) { rr(c, px - 70, G - 340, 140, 340, 14); fl(c, '#c7413a'); rr(c, px - 50, G - 310, 100, 70, 8); fl(c, '#e9e1c8'); c.fillStyle = '#2a2a30'; c.font = '700 30px Poppins'; c.fillText('0.00', px, G - 265); rr(c, px - 40, G - 200, 80, 60, 6); fl(c, '#a82e28'); c.beginPath(); c.moveTo(px + 70, G - 220); c.quadraticCurveTo(px + 130, G - 120, px + 90, G - 40); c.lineWidth = 10; c.strokeStyle = '#2a2a30'; c.stroke(); rr(c, px + 70, G - 250, 30, 60, 6); fl(c, '#2a2a30'); }
      // the underground tanks: two round lids; one lifted off and leaning, the hose going down into the dark
      const open = clamp((t - lineIdx(S, 5).start) / .8);
      ell(c, TANK + 230, G + 34, 64, 15); fl(c, '#6a6a70'); ell(c, TANK + 230, G + 31, 48, 10); fl(c, '#56565c'); label(c, 'D', TANK + 230, G + 40, 18, '#3a3a40', 'center');
      ell(c, TANK, G + 34, 66, 16); fl(c, '#3a3a40'); ell(c, TANK, G + 34, 56, 12); fl(c, open > 0 ? '#0a0a0c' : '#56565c');
      if (open > 0) { c.save(); c.translate(TANK + 90 - (1 - open) * 90, G + 30 - open * 40); c.rotate(-1.2 * open); ell(c, 0, 0, 64, 15); fl(c, '#6a6a70'); c.restore(); }
      if (o.hose) { const m = o.mh || [TANK - 40, G - 160]; c.beginPath(); c.moveTo(TANK, G + 50); c.quadraticCurveTo(TANK + 10, G - 60, m[0], m[1]); c.quadraticCurveTo(m[0] + 120, m[1] - 40, CANS0 - 10, G - 100); c.lineWidth = 11; c.strokeStyle = '#3f7a5a'; c.stroke();
        if (o.flow) for (let i = 0; i < 8; i++) { const d = (t * 1.6 + i / 8) % 1, px = lerp(m[0], CANS0 - 10, d), py = lerp(m[1] - 20, G - 100, d) - Math.sin(d * Math.PI) * 30; circ(c, px, py, 4); fl(c, 'rgba(217,169,42,.9)'); } }
      // jerrycans: the one filling (level showing), the full ones lined up
      const n = o.cans || 0; for (let i = 0; i < n; i++) { if (o.grab && i === n - 1 && o.grab > 0) continue; const jx = CANS0 + i * 76, jy = G; rr(c, jx - 30, jy - 90, 62, 90, 10); fl(c, '#c8412d'); rr(c, jx - 14, jy - 104, 30, 16, 5); fl(c, '#8a2a1e'); if (i === n - 1 && o.flow) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(jx - 22, jy - 82, 10, 74); c.fillStyle = '#d9a92a'; c.fillRect(jx - 22, jy - 8 - 74 * ((t * .25) % 1), 10, 74 * ((t * .25) % 1)); } }
      for (let i = 0; i < 26; i++) weeds(c, -2900 + i * 330 + (i * 41 % 90), G - 20 + (i % 3) * 40, .8, i);
      // the bus: pulls in from the left and stops beside the pumps; door open while they're outside
      yellowBus(c, stBusX(S, t), G + 40, { t, cans: 0, door: o.busDoor || 0, dist: stBusX(S, t) * 1, crowd: o.crowd || [], head: o.head });
    });
    if (cl > 0) layer(c, cam, 1, () => { c.fillStyle = `rgba(30,34,52,${.45 * cl})`; const x0 = -3400, x1 = lerp(-3000, 4400, cl); c.fillRect(x0, -400, x1 - x0, 2000); });
  } };
DOORS.station = S => { const ev = {}, t1 = lineIdx(S, 1).start; [['O', 2.3], ['M', 2.7], ['T', 3.1], ['B', 3.4]].forEach(([id, d]) => ev[id] = [[t1 + d, 'out']]);
  for (const id of ['O', 'M', 'T']) { const g = (S.chars[id] || []).find(g => g.moving && Math.abs(g.x1 - STB_DOOR) < 5); if (g) ev[id].push([g.t1, 'in']); }
  const T = (S.chars.T || []).find(g => g.moving && Math.abs(g.x1 - STB_DOOR) < 5); if (T) ev.B.push([T.t1, 'in']);
  return { x: STB_DOOR, rise: 80, ev }; };
function carryT(S) { const g = (S.chars.T || []).find(g => g.moving && Math.abs(g.x1 - 930) < 5); return g ? g.t1 : 1e9; }
SETX.station = (o, S, set, t) => { if (set !== 'station') return; const t5 = lineIdx(S, 5).start, t6 = lineIdx(S, 6).start, t9 = lineIdx(S, 9).start;
  o.hose = t > t6 - .2 && t < lineIdx(S, 15).start; o.flow = t > t6 + 2 && t < t9 + 2.5; o.cans = stCans(S, t);
  o.crack = clamp((t - after(S, /door begins to open/)) / 1.2); o.door = clamp((t - burstT(S)) / .6);
  const tIn = lineIdx(S, 15).start; o.busDoor = t > lineIdx(S, 1).start + 1.8 ? 1 - clamp((t - (DOORS.station(S).ev.M[1] || [1e9])[0] - .5) / .4) : 0;
  o.grab = t > grabT(S) ? 1 : 0; o.crowd = busCrowd(S, t, ['O', 'M', 'T', 'B']); o.head = t > after(S, /Pale pour out/) - .5 ? 1 : 0; };
function grabT(S) { const g = (S.chars.M || []).find(g => g.moving && Math.abs(g.x1 - 1500) < 5); return g ? g.t1 + .1 : 1e9; }
CHOREO.station = (q, S, si, t) => {
  if (q.id === 'M' && q.pose === 'crouch') { q.reachTo = [TANK - 30, 880 - 150 + Math.sin(t * 2) * 6]; q.reachB = [TANK - 10, 880 - 60]; const sp = after(S, /mouthful of diesel/), w = wordT(S, /mouthful of diesel/, 'mouthful'); if (t > w && t < w + 2.2) q.face = { eye: 'shut', mouth: 'open', raise: .5 }; }
  if (q.id === 'M' && t > grabT(S) && t < (DOORS.station(S).ev.M[1] || [1e9])[0] + .6) q.after = (c, q2) => { const h = HANDW.M; if (!h) return; rr(c, h.x - 30, h.y + 4, 62, 86, 10); fl(c, '#c8412d'); rr(c, h.x - 14, h.y - 8, 30, 16, 5); fl(c, '#8a2a1e'); circ(c, h.x, h.y, .045 * q2.s); fl(c, LOOKS.mitts.hand); };
  if (q.id === 'T' && t > carryT(S)) { q.reachTo = [q.x + 120 * q.flip, q.y - 370]; q.reachB = [q.x + 60 * q.flip, q.y - 300]; q.after = (c, q2) => { biscuit(c, { x: q2.x + 70 * q2.flip, y: q2.y - 250, s: SZ.B, t, pose: 'sit', flip: q2.flip, crown: true, wag: 14, eye: 'wide', alpha: q2.alpha }); const h = HANDW.T; if (h) { circ(c, h.x, h.y, .046 * q2.s); fl(c, '#f4f0e6'); } }; }
  if (q.id === 'B' && t > carryT(S)) q.pose = 'off';
};
// ===================================================================== THE PALE ON THE BACK OF THE BUS (road set during the escape)
function clingers(c, S, t, o) {
  const G = 880, y0 = G - BUS_H, tS = wordT(S, /sun breaks through/, 'sun'), tL = after(S, /Pale let go/), bob = Math.sin(t * 9) * 2;
  const grips = [[-150, y0 + 310], [-150, y0 + 230], [-10, y0 + 470]];
  for (let i = 0; i < 3; i++) { const tg = Math.max(tL, tS + .8) + i * 1.1 + (i === 0 ? .4 : 0), fall = clamp((t - tg) / .7), gone = t - tg - .7;
    const sway = Math.sin(t * 3.1 + i * 2) * .08 + Math.sin(t * 7.3 + i) * .04, g = grips[i];
    if (t < tg) { // hanging on: hands on the ladder, feet on the bumper or dragging, body swinging with the bus
      const s = 480, fx = g[0] - 150 - i * 40, fy = i === 2 ? G - 150 : i === 0 ? G - 160 : G - 40, pose = i === 1 ? 'run' : 'stand';
      c.save(); c.translate(fx, fy + bob); c.rotate(-.18 - sway * (i + 1) * .6 - (i === 1 ? .35 : 0)); paleFig(c, { x: 0, y: 0, s, t, pose, ph: t * 14 + i, seed: i + 50, flip: 1, shade: false, reach: [g[0] - fx + 20, g[1] - fy], reachB: [g[0] - fx - 10, g[1] - fy + 60], headTilt: -.2 + sway }); c.restore();
    } else if (gone < 0) { // falling off: arc down to the road with a tumble
      const x = g[0] - 150 - i * 40 - fall * 260, y = lerp(G - 160, G + 60, fall * fall); c.save(); c.translate(x, y); c.rotate(-.4 - fall * 2.4); paleFig(c, { x: 0, y: 0, s: 480, t, pose: 'cover', seed: i + 50, flip: 1, shade: false }); c.restore();
    } else { // on the road, left behind (the road moves away at the bus's speed), curled up with hands over faces
      const x = g[0] - 410 - i * 40 - gone * 1500 * (o.speed || 1), y = G + 70; if (x < -2600) continue; c.save(); c.translate(x, y); paleFig(c, { x: 0, y: 0, s: 480, t, pose: 'cover', seed: i + 50, flip: 1, shade: false, lean2: .5 + Math.sin(t * 6 + i) * .05 }); c.restore(); } }
}
SETX.station = (base => (o, S, set, t, sh) => { base(o, S, set, t, sh); if (set === 'road') { const tS = wordT(S, /sun breaks through/, 'sun'); o.grey = 1 - clamp((t - tS) / 2.2); o.cling = []; o.after = (c, tt) => clingers(c, S, tt, o); o.speed = 1; } if (set === 'busint') { const tS = wordT(S, /sun breaks through/, 'sun'); o.grey = 1 - clamp((t - tS) / 2.2); } })(SETX.station);
const _busOutside = busOutside;
busOutside = function (S, t) { const o = _busOutside(S, t); if (S.id === 'station') { const tS = wordT(S, /sun breaks through/, 'sun'); o.grey = 1 - clamp((t - tS) / 2.2); } return o; };
FULLBOX.station = (S, t) => t > grabT(S) - .5 && setAt(S, t) === 'station' || t > carryT(S) - .3 && setAt(S, t) === 'station';
function burstT(S) { return lineIdx(S, 16).start + .7; }
const _extrasFor5 = extrasFor;
extrasFor = function (sh, S, set, t) { if (!(S.id === 'station' && set === 'station')) return _extrasFor5(sh, S, set, t); const R = { behind: [], front: [] }, tB = burstT(S) + .2;
  if (t > tB) for (let i = 0; i < 12; i++) { const d = t - tB - i * .22; if (d <= 0) continue; const x = STN_DOOR - 40 - d * 760 - (i % 3) * 30; if (x < -900) continue; R.behind.push({ x, y: 884 + (i % 3) * 10, s: 500, pose: 'run', ph: x / 60, shade: false, seed: i, flip: -1, t, alpha: clamp(d * 4) }); }
  return R; };
