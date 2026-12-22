// ---------- HARBOR STATION: sets (hill at night, lookout hut, Saltmarsh, harbour office, dock, breakwater, ship deck) ----------
// Same conventions as sets A/B/C: ground y 880, a person ~520 tall, Biscuit ~236. All sets are drawn wide (x -3000..7000) so no camera runs off them.
const HG = 880;
// ---- palettes
function skyH(c, tod, o = {}) {
  const P = { night: [[0, '#05081a'], [.55, '#111a3c'], [1, '#262b52']], dusknight: [[0, '#070a20'], [.55, '#1c1d44'], [.85, '#4a2f58'], [1, '#8a4a52']],
    predawn: [[0, '#1a2440'], [.6, '#3a4a66'], [1, '#6a7484']], dawn: [[0, '#3a4a72'], [.5, '#a98a9a'], [.8, '#f0b08a'], [1, '#f8d2a0']],
    sunrise: [[0, '#5a7aa6'], [.5, '#e9b48c'], [.8, '#ffcf8a'], [1, '#ffe7b0']] }[tod] || [[0, '#000'], [1, '#000']];
  vgrad(c, -400, -200, W + 800, H + 400, P.map(([k, col]) => [k, col]));
  if (tod === 'night' || tod === 'dusknight') { const R = rng(9); for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(255,255,255,${.12 + R() * .55})`; const s = R() < .1 ? 3.5 : 2; c.fillRect(R() * W, R() * 620, s, s); }
    if (o.moon !== false) { const mx = o.moonX || 1500, my = o.moonY || 200; glow(c, mx, my, 260, 'rgba(200,215,255,A)', .35); circ(c, mx, my, 46); fl(c, '#eef0e6'); circ(c, mx + 16, my - 8, 40); fl(c, P[0] ? 'rgba(0,0,0,0)' : '#000'); } }
  if (tod === 'sunrise' || tod === 'dawn') { const sx = o.sunX || 960, sy = o.sunY || 760; glow(c, sx, sy, 900, 'rgba(255,190,110,A)', tod === 'sunrise' ? .8 : .45); if (tod === 'sunrise') { circ(c, sx, sy, 84); fl(c, '#fff0b8'); } }
  const R = rng(tod.length + 3); for (let i = 0; i < 7; i++) { ell(c, R() * W, 80 + R() * 300, 180 + R() * 300, 16 + R() * 14); c.fillStyle = tod === 'night' ? 'rgba(60,70,120,.22)' : tod === 'predawn' ? 'rgba(160,170,190,.18)' : 'rgba(255,200,170,.22)'; c.fill(); }
}
const SEAC = { night: ['#0c1430', '#050914'], dusknight: ['#1c1a38', '#070914'], predawn: ['#3a4658', '#1c2430'], dawn: ['#6a6a86', '#2a3448'], sunrise: ['#c9a08a', '#3a4a66'] };
function seaBand(c, x0, x1, y0, h, tod, t, glint = 'rgba(255,240,210,A)', amt = .3) {
  const C = SEAC[tod] || SEAC.night; vgrad(c, x0, y0, x1 - x0, h, [[0, C[0]], [1, C[1]]]);
  for (let i = 0; i < 70; i++) { const R = rng(i + 3), y = y0 + 8 + R() * h * .9, x = x0 + ((R() * (x1 - x0) + t * (14 + R() * 20)) % (x1 - x0)), w = 30 + R() * 90 * (1 - (y - y0) / h * .4); cap(c, x, y, x + w, y, 2.5, glint.replace('A', amt * (.4 + R() * .6))); }
}
// morse: is the light on at time t for this message (unit = dot length, s)
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
function morseSeq(text) { const seq = []; for (const word of text.split(' ')) { for (const ch of word) { for (const s of MORSE[ch] || '') { seq.push([1, s === '.' ? 1 : 3]); seq.push([0, 1]); } seq.push([0, 2]); } seq.push([0, 4]); } return seq; }
const MSG_SEQ = morseSeq('DONT COME TO DOCK BOAT END OF BREAKWATER FIRST LIGHT NO RADIO'), MSG_LEN = MSG_SEQ.reduce((a, q) => a + q[1], 0);
function morseOn(seq, len, t, unit = .22) { let u = ((t / unit) % len + len) % len; for (const [on, d] of seq) { if (u < d) return on; u -= d; } return 0; }
// ---- the grey ships (side view, bow to the right). k = scale; mast light on/off
function greyShip(c, x, y, k, o = {}) {
  c.save(); c.translate(x, y); c.scale(k, k); const night = o.night || 0, hull = mix('#5c6672', '#161a26', night), top = mix('#c9cdd0', '#2a2e3a', night);
  poly(c, [[-330, -40], [360, -40], [300, 70], [-300, 70]], hull); c.fillStyle = mix('#9a3a2e', '#2a1414', night); c.fillRect(-300, 52, 600, 18);
  rr(c, -250, -120, 150, 82, 6); fl(c, top); rr(c, -230, -180, 100, 62, 6); fl(c, top); cap(c, -180, -180, -180, -300, 6, hull);
  if (o.cut) { cap(c, -180, -180, -180, -235, 6, hull); } else cap(c, -180, -180, -180, -300, 6, hull);
  for (let i = 0; i < 4; i++) { rr(c, -40 + i * 80, -90, 60, 50, 4); fl(c, mix('#7a6a5a', '#20202a', night)); }
  c.fillStyle = night > .5 ? '#20242c' : '#3a4048'; for (let w = 0; w < 4; w++) c.fillRect(-240 + w * 34, -100, 18, 14);
  const on = o.light != null ? o.light : 1; circ(c, -180, -306, 10); fl(c, on > .5 ? '#fff4c8' : '#2a2a30'); if (on > .5) glow(c, -180, -306, 120, 'rgba(255,240,200,A)', .7);
  c.restore();
}
// ---- people-sized Pale, in rows, used on the dock / hill / breakwater
function paleRow(c, list, t) { for (const p of list) { c.save(); c.globalAlpha = p.alpha != null ? p.alpha : 1; paleFig(c, Object.assign({ t, s: 500, flip: 1, pose: 'stand', seed: 0 }, p)); c.restore(); } }
function fogLayer(c, y, h, a, t, col = '200,210,225') { for (let i = 0; i < 8; i++) { const R = rng(i + 40), x = ((R() * 5200 + t * (12 + R() * 14)) % 5200) - 2600 + (c.__fx || 0); ell(c, x, y + R() * h, 700 + R() * 600, 60 + R() * 60); c.fillStyle = `rgba(${col},${a * (.4 + R() * .6)})`; c.fill(); } }

// ===================================================================== HILL (night, above the harbour, the lookout hut)
const HUT_X = -900, HUT_W = 640, HUT_DOOR = -880;
const hillY = x => HG + 20 + (x > 800 ? Math.pow(Math.min(1, (x - 800) / 900), 1.6) * 520 : 0);   // hut front spans HUT_X - 340 .. HUT_X + 300, door centred on HUT_DOOR, window on the sea side
SETS.hill = {
  cx: 400, ground: x => HG, wideX: 300, wideY: 560, wideZ: .62, spots: { reveal: [1000, 540, .68], shadows: [[1500, 640]] },
  draw(c, t, cam, o) {
    const G = HG, dusk = o.dusk || 0;
    layer(c, cam, 0, () => { skyH(c, dusk > .5 ? 'dusknight' : 'night', { moonX: 1500, moonY: 190 }); });
    layer(c, cam, .6, () => { c.translate(-1320, -120);
      seaBand(c, -1500, 6000, 640, 600, 'night', t, 'rgba(220,230,255,A)', .25);
      const lit = o.blink ? morseOn(MSG_SEQ, MSG_LEN, t) : 1;
      [[2250, 1.0], [2800, 1.25], [3350, .95]].forEach(([sx, k], i) => greyShip(c, sx, 800, k * .8, { night: 1, light: i === 1 ? lit : (o.blink ? morseOn(MSG_SEQ, MSG_LEN, t - .1) : 1) }));
      // the breakwater with its dead beacon, the dock (with the Pale, faces turned up toward the hill)
      c.fillStyle = '#1a1e2a'; poly(c, [[3300, 910], [4300, 820], [4320, 832], [3300, 930]]); c.fill(); rr(c, 4280, 770, 26, 56, 4); fl(c, '#2a3a2e');
      c.fillStyle = '#141824'; c.fillRect(1700, 900, 1600, 44); for (let i = 0; i < 12; i++) cap(c, 1720 + i * 135, 944, 1720 + i * 135, 1000, 10, '#0c0e18');
      const nd = o.dock != null ? o.dock : 1; if (nd > 0) { const R = rng(6); for (let i = 0; i < 150; i++) { const fx = 1720 + R() * 1560, fy = 926 + R() * 16, k = .8 + (fy - 926) / 40; c.save(); c.globalAlpha = clamp(nd * 2 - R() * .8); cap(c, fx, fy, fx, fy - 30 * k, 11 * k, '#2a2a36'); circ(c, fx + 2, fy - 42 * k, 12 * k); fl(c, '#9aa2a8'); c.fillStyle = '#ffffff'; c.fillRect(fx - 4, fy - 50 * k, 3, 3); c.fillRect(fx + 3, fy - 50 * k, 3, 3); c.restore(); } }
      c.fillStyle = '#10141c'; c.beginPath(); c.moveTo(-1500, 1100); c.lineTo(-1500, 650); c.quadraticCurveTo(600, 600, 1300, 760); c.lineTo(1700, 930); c.lineTo(1700, 1100); c.fill();
      skyBuildings(c, 15, -1400, 1500, 720, 60, 80, '#1c1c28', '#12121a', 0, null);
    });
    layer(c, cam, 1, () => {
      c.fillStyle = '#18241a'; c.beginPath(); c.moveTo(-3000, 1700); c.lineTo(-3000, G - 30); c.quadraticCurveTo(-1000, G - 50, 800, G - 6); for (let x = 800; x <= 3600; x += 60) c.lineTo(x, hillY(x) - 26); c.lineTo(3600, 1700); c.fill();
      // the gravel path from the hut down the hill toward the town
      c.fillStyle = 'rgba(120,120,130,.35)'; c.beginPath(); c.moveTo(-700, G + 4); for (let x = -700; x <= 3600; x += 60) c.lineTo(x, hillY(x) - 14); for (let x = 3600; x >= -700; x -= 60) c.lineTo(x, hillY(x) + 26); c.closePath(); c.fill();
      const R = rng(12); for (let i = 0; i < 90; i++) { const x = -700 + R() * 4200; circ(c, x, hillY(x) - 8 + R() * 30, 3 + R() * 3); fl(c, 'rgba(160,160,170,.4)'); }
      // the railway buffer from the last episode, at the end of the line
      cap(c, -300, G + 20, 300, G + 20, 10, '#3a3a40'); rr(c, 280, G - 120, 60, 130, 6); fl(c, '#6a2a26'); cap(c, 260, G - 90, 360, G - 90, 16, '#1a1a20');
      // the lookout hut: whitewashed block, flat concrete roof, door, a big window facing the sea, a little mast with a dead lamp
      const hx0 = HUT_X - 340, hx1 = HUT_X + 300, top = G - 640;
      c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, HUT_X, G + 6, 400, 22); c.fill();
      rr(c, hx0, top, hx1 - hx0, 640, 6); fl(c, '#b9bcc0'); c.fillStyle = 'rgba(20,24,40,.35)'; c.fillRect(hx0, top, 120, 640);
      rr(c, hx0 - 30, top - 50, hx1 - hx0 + 60, 56, 6); fl(c, '#8a8e94'); cap(c, HUT_X + 200, top - 50, HUT_X + 200, top - 260, 8, '#5a5e64'); circ(c, HUT_X + 200, top - 268, 14); fl(c, '#3a3e46');
      label(c, 'COASTGUARD', HUT_X - 20, top + 70, 40, '#5a5e64', 'center');
      const dOpen = o.door || 0; rr(c, HUT_DOOR - 90, G - 440, 180, 440, 6); fl(c, '#1a1c22'); c.save(); c.translate(HUT_DOOR - 90, 0); c.scale(1 - .8 * dOpen, 1); rr(c, 0, G - 440, 180, 440, 6); fl(c, '#3f5f7f'); circ(c, 150, G - 220, 10); fl(c, '#c9b48a'); c.restore();
      const wl = o.lamp || 0; rr(c, HUT_X + 60, G - 520, 220, 200, 6); fl(c, wl ? '#fff6d2' : (o.candle ? '#c9883a' : '#20283a')); if (o.candle && !wl) glow(c, HUT_X + 170, G - 420, 260, GL_AMBER, .35); if (wl) glow(c, HUT_X + 170, G - 420, 400, GL_WHITE, .9);
      c.strokeStyle = '#6a6e74'; c.lineWidth = 10; c.strokeRect(HUT_X + 60, G - 520, 220, 200); cap(c, HUT_X + 170, G - 520, HUT_X + 170, G - 320, 6, '#6a6e74');
      for (let i = 0; i < 60; i++) { const x = -2900 + i * 100 + (i * 37 % 50); weeds(c, x, hillY(x) + (i % 4) * 24 - 10, 1, i); }
      if (o.beam) { c.save(); c.globalCompositeOperation = 'screen'; const bx = HUT_X + 280, by = G - 420, g = c.createLinearGradient(bx, 0, bx + 3400, 0); g.addColorStop(0, `rgba(255,255,235,${.7 * o.beam})`); g.addColorStop(1, 'rgba(255,255,235,0)'); c.fillStyle = g; poly(c, [[bx, by - 60], [bx + 3600, by - 520], [bx + 3600, by + 120], [bx, by + 60]]); c.fill(); c.restore(); glow(c, bx, by, 300, GL_WHITE, .9 * o.beam); }
    });
    if (o.fog) layer(c, cam, 1.2, () => fogLayer(c, 700, 300, .16 * o.fog, t, '150,160,190'));
  }
};

// ===================================================================== HUT (inside the coastguard lookout)
const HUT_BED = [-800, -180], HUT_LAMP = 1860, HUT_STOOL = 1990, HUT_DESK = [560, 960], HUT_CANDLE = [760, HG - 318];
SETS.hut = {
  cx: 1000, ground: x => HG, wideX: 1050, wideY: 560, wideZ: .62, spots: { reveal: [1700, 520, 1.1], shadows: [[1640, 520]] },
  seat: x => (x > HUT_BED[0] && x < HUT_BED[1]) ? 150 : (Math.abs(x - HUT_STOOL) < 60 ? 150 : 0), bed: x => x > HUT_BED[0] && x < HUT_BED[1],
  draw(c, t, cam, o) {
    const G = HG, dark = o.dark || 0;
    layer(c, cam, 1, () => {
      // walls: tongue-and-groove planks below, painted plaster above, a dado rail
      c.fillStyle = '#5a6a6e'; c.fillRect(-3000, 0, 6000, G); c.fillStyle = '#7a8a8c'; c.fillRect(-3000, 0, 6000, G - 330);
      c.fillStyle = '#4c5a5e'; c.fillRect(-3000, G - 330, 6000, 330); for (let x = -3000; x < 3000; x += 46) cap(c, x, G - 330, x, G, 2, 'rgba(0,0,0,.22)'); cap(c, -3000, G - 334, 3000, G - 334, 12, '#3a464a');
      c.fillStyle = '#6a5a48'; c.fillRect(-3000, G, 6000, 300); for (let x = -3000; x < 3000; x += 160) cap(c, x, G, x + 40, G + 300, 2, 'rgba(0,0,0,.2)');
      c.fillStyle = '#3e4c50'; c.fillRect(-3000, 0, 6000, 70); for (let x = -2800; x < 3000; x += 420) { c.fillStyle = '#34403f'; c.fillRect(x, 0, 30, 70); }
      // door (left) with the bolt
      const D = 210, dOpen = o.door || 0; rr(c, D - 100, G - 470, 200, 470, 4); fl(c, '#22282c'); c.save(); c.translate(D - 100, 0); c.scale(1 - .8 * dOpen, 1); rr(c, 0, G - 470, 200, 470, 4); fl(c, '#3f5f7f'); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(20, G - 440, 160, 190); c.fillRect(20, G - 220, 160, 190); circ(c, 168, G - 240, 10); fl(c, '#c9b48a'); c.restore();
      const bolt = o.bolt || 0; rr(c, D + 70, G - 300, 60, 22, 4); fl(c, '#8a8e94'); cap(c, D + 70 - 40 * (1 - bolt), G - 289, D + 130 - 40 * (1 - bolt), G - 289, 10, '#c0c4c8');
      // life ring
      c.lineWidth = 34; c.strokeStyle = '#e8483f'; circ(c, 430, G - 520, 70); c.stroke(); c.strokeStyle = '#f4f2ea'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(430, G - 520, 70, k * Math.PI / 2 - .25, k * Math.PI / 2 + .25); c.stroke(); } cap(c, 430, G - 600, 430, G - 640, 6, '#3a3a40');
      // desk with the logbook, a pencil, the candle stub on a saucer
      rr(c, HUT_DESK[0], G - 300, HUT_DESK[1] - HUT_DESK[0], 28, 6); fl(c, '#7a5a3a'); c.fillStyle = '#5e4630'; c.fillRect(HUT_DESK[0] + 20, G - 272, 30, 272); c.fillRect(HUT_DESK[1] - 50, G - 272, 30, 272); rr(c, HUT_DESK[1] - 230, G - 272, 180, 120, 4); fl(c, '#6a4e34');
      if (!o.bookOut) { rr(c, 600, G - 322, 140, 22, 3); fl(c, '#2f4a6a'); c.fillStyle = '#e9e1c8'; c.fillRect(604, G - 318, 132, 6); }
      cap(c, 870, G - 306, 930, G - 312, 5, '#e8b830');
      ell(c, HUT_CANDLE[0], G - 302, 40, 8); fl(c, '#d8d2c2'); rr(c, HUT_CANDLE[0] - 12, G - 350, 24, 48, 4); fl(c, '#efe8d6'); const lit = o.candle || 0;
      if (lit) { const fk = 1 + Math.sin(t * 13) * .08 + Math.sin(t * 7.3) * .05; ell(c, HUT_CANDLE[0], G - 368, 9 * fk, 20 * fk); fl(c, '#ffd27a'); ell(c, HUT_CANDLE[0], G - 362, 4, 9); fl(c, '#fff6d2'); }
      cap(c, HUT_CANDLE[0], G - 350, HUT_CANDLE[0], G - 357, 3, '#2a2a30');
      // binoculars on a hook
      cap(c, 1030, G - 560, 1030, G - 540, 6, '#3a3a40'); if (!o.binocOut) { rr(c, 990, G - 540, 36, 70, 12); fl(c, '#22242a'); rr(c, 1036, G - 540, 36, 70, 12); fl(c, '#22242a'); cap(c, 1030, G - 550, 1030, G - 470, 6, '#5a3a2a'); }
      // the harbour map, pinned with rusty tacks
      c.save(); c.translate(1260, G - 520); c.rotate(-.02); rr(c, -120, -90, 240, 180, 4); fl(c, '#e3d6b6'); c.fillStyle = '#9ac4d0'; c.fillRect(-110, -10, 220, 90); c.fillStyle = '#b8a878'; c.fillRect(-110, -80, 220, 72);
      cap(c, -10, -6, 90, 40, 8, '#7a6a5a'); circ(c, 92, 42, 6); fl(c, '#3a9a4a'); for (const [px, py] of [[-110, -84], [110, -84], [-110, 84], [110, 84]]) { circ(c, px, py, 5); fl(c, '#8a4a2a'); } c.restore();
      // window over the bunk: night sea, the three ships far out (mast lights blinking Morse), glass streak
      const wx0 = 1460, wx1 = 2120, wy0 = G - 740, wy1 = G - 380;
      c.save(); c.beginPath(); c.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); c.clip();
      vgrad(c, wx0, wy0, wx1 - wx0, wy1 - wy0, [[0, '#060a1c'], [.55, '#141c3c'], [.56, '#0c1430'], [1, '#050914']]);
      const R = rng(3); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,255,255,${.2 + R() * .5})`; c.fillRect(wx0 + R() * 660, wy0 + R() * 180, 2, 2); }
      for (let i = 0; i < 14; i++) { const R2 = rng(i + 30), y = wy0 + 210 + R2() * 140, x = wx0 + ((R2() * 660 + t * 10) % 660); cap(c, x, y, x + 30, y, 2, 'rgba(200,210,240,.3)'); }
      const on = o.blink ? morseOn(MSG_SEQ, MSG_LEN, t) : 1; [[1640, .32], [1800, .38], [1960, .3]].forEach(([sx, k], i) => greyShip(c, sx, wy0 + 200, k, { night: 1, light: i === 1 ? on : (o.blink ? morseOn(MSG_SEQ, MSG_LEN, t - .1) : 1) }));
      if (o.reply) { const r = o.reply; glow(c, 1800, wy0 + 102, 80, 'rgba(255,240,200,A)', r); }
      if (o.pale) for (const p of o.pale) { c.save(); c.globalAlpha = p.a; paleFig(c, { x: p.x, y: wy1 + 290, s: 520, t, pose: 'walk', ph: p.x / 60, flip: p.f || -1, seed: p.seed || 0 }); c.restore(); }
      if (o.hand) { const hx = lerp(wx1 - 60, wx0 + 80, o.hand); c.fillStyle = '#aab6a0'; ell(c, hx, wy0 + 260, 40, 26, -.2); c.fill(); for (let k = 0; k < 4; k++) cap(c, hx - 20 + k * 14, wy0 + 245, hx - 26 + k * 14, wy0 + 200, 14, '#aab6a0'); }
      c.fillStyle = 'rgba(255,255,255,.06)'; poly(c, [[wx0 + 120, wy0], [wx0 + 200, wy0], [wx0 + 60, wy1], [wx0 - 20, wy1]]); c.fill(); c.restore();
      c.strokeStyle = '#d8d8d0'; c.lineWidth = 16; c.strokeRect(wx0, wy0, wx1 - wx0, wy1 - wy0); cap(c, (wx0 + wx1) / 2, wy0, (wx0 + wx1) / 2, wy1, 10, '#d8d8d0'); rr(c, wx0 - 20, wy1, wx1 - wx0 + 40, 22, 4); fl(c, '#c8c8c0');
      // bunk: steel frame, grey blanket, a thin pillow
      rr(c, HUT_BED[0], G - 150, HUT_BED[1] - HUT_BED[0], 26, 6); fl(c, '#5a6066'); cap(c, HUT_BED[0] + 10, G - 130, HUT_BED[0] + 10, G, 12, '#4a5056'); cap(c, HUT_BED[1] - 10, G - 130, HUT_BED[1] - 10, G, 12, '#4a5056');
      rr(c, HUT_BED[0], G - 176, HUT_BED[1] - HUT_BED[0], 32, 14); fl(c, '#6a7480'); rr(c, HUT_BED[1] - 100, G - 200, 90, 34, 14); fl(c, '#d8d4c8');
      // the signal lamp on its tripod, aimed at the window; shutters on the front open/close (o.shutter 0..1); and the stool
      const lx = o.lampX || HUT_LAMP; cap(c, lx, G - 330, lx - 90, G, 9, '#3a3e44'); cap(c, lx, G - 330, lx + 90, G, 9, '#3a3e44'); cap(c, lx, G - 330, lx, G, 9, '#3a3e44');
      const ld = o.lampDir != null ? o.lampDir : 1; c.save(); c.translate(lx, G - 400); c.scale(ld, 1); rr(c, -80, -70, 150, 140, 18); fl(c, '#4a5058'); rr(c, -100, -40, 30, 80, 6); fl(c, '#3a3e44'); rr(c, 70, -76, 30, 152, 6); fl(c, '#2a2e34');
      const sh = o.shutter || 0; for (let k = 0; k < 5; k++) { const yy = -64 + k * 30; c.fillStyle = sh > .5 ? '#fff6d2' : '#1c1e22'; c.fillRect(74, yy, 22, 22); c.save(); c.translate(85, yy + 11); c.scale(1, 1 - sh * .85); c.fillStyle = '#5a6068'; c.fillRect(-12, -12, 24, 24); c.restore(); }
      cap(c, -20, -70, -40, -150, 8, '#2a2e34'); circ(c, -40, -156, 12); fl(c, '#c0392b'); c.restore();
      if (o.shutter > .5 && (o.lampDir == null || o.lampDir > .5)) { glow(c, lx + 100, G - 400, 260, GL_WHITE, .8); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(lx + 100, 0, wx1 + 200, 0); g.addColorStop(0, 'rgba(255,255,235,.55)'); g.addColorStop(1, 'rgba(255,255,235,0)'); c.fillStyle = g; poly(c, [[lx + 100, G - 470], [wx1 + 300, G - 560], [wx1 + 300, G - 260], [lx + 100, G - 330]]); c.fill(); c.restore(); }
      rr(c, HUT_STOOL - 50, G - 150, 100, 20, 6); fl(c, '#7a5a3a'); cap(c, HUT_STOOL - 40, G - 134, HUT_STOOL - 50, G, 8, '#5e4630'); cap(c, HUT_STOOL + 40, G - 134, HUT_STOOL + 50, G, 8, '#5e4630');
      // shelf with a kettle, tins and old coffee jar; a coat hook with an oilskin
      rr(c, -400, G - 620, 360, 16, 3); fl(c, '#6a5a48'); rr(c, -380, G - 690, 70, 70, 8); fl(c, '#8a8e94'); cap(c, -310, G - 670, -290, G - 660, 8, '#8a8e94'); rr(c, -280, G - 680, 50, 60, 6); fl(c, '#7a4a2a'); label(c, 'COFFEE', -255, G - 650, 12, '#e9e1c8', 'center'); rr(c, -200, G - 670, 44, 50, 4); fl(c, '#4a6a4a'); rr(c, -140, G - 670, 44, 50, 4); fl(c, '#6a4a4a');
      cap(c, -1000, G - 560, -1000, G - 540, 8, '#3a3a40'); poly(c, [[-1050, G - 540], [-950, G - 540], [-920, G - 270], [-1080, G - 270]], '#d8a82a');
    });
    // candle / lamp light pools + darkness when the candle is out
    layer(c, cam, 1, () => {
      const lit = o.candle || 0; if (lit) { glow(c, HUT_CANDLE[0], G - 360, 900, 'rgba(255,170,80,A)', .5 * lit); }
      if (dark > 0) { c.fillStyle = `rgba(4,6,16,${dark * .5})`; c.fillRect(-3000, -200, 6000, 1600); const wx0 = 1460, wx1 = 2120; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(60,80,140,${dark * .25})`; c.fillRect(wx0, G - 740, wx1 - wx0, 360); c.restore(); }
    });
  }
};

// ===================================================================== TOWN (Saltmarsh before dawn: cottages with blue doors, cobbles, fog; the harbour opens at the bottom of the hill)
const TOWN_BAKERY = 4480, TOWN_DRAIN = 4560, TOWN_SHOP = 2900, TOWN_BOAT = 2100, TOWN_POTS = 1700, TOWN_OPEN = 5700;
function cottage(c, x, w, h, seed, o = {}) {
  const R = rng(seed), wall = ['#8a8478', '#9a9286', '#7c7a74', '#a09a8c'][seed % 4], G = HG - 40, top = G - h;
  c.fillStyle = wall; c.fillRect(x, top, w, h); c.fillStyle = 'rgba(20,24,40,.25)'; c.fillRect(x, top, 40, h);
  for (let r = 0; r < h / 40; r++) for (let k = 0; k < w / 70; k++) if (R() < .35) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x + k * 70 + (r % 2) * 35, top + r * 40, 64, 34); }
  poly(c, [[x - 30, top], [x + w + 30, top], [x + w - 40, top - 170], [x + 40, top - 170]], ['#4a4446', '#3a3a44', '#504640'][seed % 3]); rr(c, x + w * .7, top - 230, 60, 90, 4); fl(c, '#6a5a50');
  const dx = x + (o.doorX != null ? o.doorX : w * .3); rr(c, dx - 60, G - 330, 120, 330, 4); fl(c, o.doorCol || ['#2f6a9a', '#3a7ab0', '#2a5a86'][seed % 3]); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(dx - 44, G - 310, 88, 4); circ(c, dx + 40, G - 160, 6); fl(c, '#c9b48a');
  for (const wx of [x + w * .62, x + w * .62 + 0]) { rr(c, wx, G - 330, 130, 140, 4); fl(c, '#1c2030'); c.strokeStyle = '#e9e5da'; c.lineWidth = 8; c.strokeRect(wx, G - 330, 130, 140); cap(c, wx + 65, G - 330, wx + 65, G - 190, 5, '#e9e5da'); }
  rr(c, x + w * .2, top + 40, 110, 110, 4); fl(c, '#1c2030'); c.strokeStyle = '#e9e5da'; c.lineWidth = 7; c.strokeRect(x + w * .2, top + 40, 110, 110);
  if (o.vine) for (let i = 0; i < 6; i++) { ell(c, x + R() * w, top + R() * 60, 26, 14); fl(c, '#3f6a3a'); }
}
function lobsterPots(c, x, G) { for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) { const px = x + k * 110 + r * 55, py = G - 90 - r * 86; rr(c, px, py, 100, 84, 30); fl(c, '#4a3a2c'); c.strokeStyle = 'rgba(200,190,160,.5)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(px + i * 20, py); c.lineTo(px + i * 20, py + 84); c.stroke(); } c.beginPath(); c.moveTo(px, py + 42); c.lineTo(px + 100, py + 42); c.stroke(); } }
function rowboatUp(c, x, G) { c.beginPath(); c.moveTo(x - 300, G - 20); c.lineTo(x + 300, G - 20); c.quadraticCurveTo(x + 290, G - 120, x + 200, G - 130); c.lineTo(x - 230, G - 130); c.quadraticCurveTo(x - 300, G - 110, x - 300, G - 20); c.closePath(); fl(c, '#c8412d');
  for (let k = 1; k < 4; k++) cap(c, x - 290, G - 20 - k * 28, x + 292, G - 20 - k * 28, 3, 'rgba(0,0,0,.2)'); cap(c, x - 230, G - 132, x + 200, G - 132, 10, '#5a3a2a'); cap(c, x - 310, G - 18, x + 310, G - 18, 12, '#f4f2ea'); cap(c, x - 200, G - 18, x - 210, G + 20, 12, '#5a4a3a'); cap(c, x + 200, G - 18, x + 210, G + 20, 12, '#5a4a3a'); }
SETS.town = {
  cx: 1000, ground: x => HG, follow: true, wideY: 560, wideZ: .7, spots: { reveal: [6900, 560, .72], shadows: [[7000, 640]] },
  draw(c, t, cam, o) {
    const G = HG;
    layer(c, cam, 0, () => skyH(c, 'predawn'));
    layer(c, cam, .25, () => { c.fillStyle = '#4a5468'; c.beginPath(); c.moveTo(-3000, 800); for (let x = -3000; x < 9000; x += 260) c.lineTo(x, 520 - ((Math.sin(x * .002) + 1) * 90)); c.lineTo(9000, 800); c.fill(); });
    layer(c, cam, .5, () => { skyBuildings(c, 22, -2400, 5200, 760, 120, 160, '#56606e', '#3e4652', 0, '#4a6a52'); });
    layer(c, cam, 1, () => {
      // the harbour view at the bottom of the street (x > TOWN_OPEN): sea wall, dock with the Pale in rows, the breakwater, the ships
      c.save(); c.beginPath(); c.rect(TOWN_OPEN, -400, 6000, 1600); c.clip();
      vgrad(c, TOWN_OPEN, -400, 6000, 1100, [[0, '#2a3450'], [.7, '#5a6476'], [1, '#7a8088']]);
      seaBand(c, TOWN_OPEN, TOWN_OPEN + 6000, 520, 400, 'predawn', t, 'rgba(220,226,240,A)', .25);
      greyShip(c, 7300, 540, .42, { night: .6, light: 1 }); greyShip(c, 7900, 548, .5, { night: .6, light: 1 }); greyShip(c, 8500, 540, .4, { night: .6, light: 1 });
      c.fillStyle = '#2a2e36'; poly(c, [[7900, 640], [9800, 600], [9800, 620], [7900, 664]]); c.fill(); rr(c, 9600, 560, 20, 46, 4); fl(c, '#2a3a2e');
      c.fillStyle = '#3a3e46'; c.fillRect(TOWN_OPEN, 690, 2400, 240); c.fillStyle = '#2a2e36'; c.fillRect(TOWN_OPEN, 690, 2400, 12);
      const nd = o.dock || 0; if (nd > 0) { const R = rng(8); for (let i = 0; i < 130; i++) { const fx = TOWN_OPEN + 300 + R() * 2000, fy = 700 + R() * 40, k = .34 + (fy - 700) / 400; c.save(); c.globalAlpha = clamp(nd * 2 - R() * .8); paleFig(c, { x: fx, y: fy, s: 520 * k, t, seed: i, flip: 1, pose: 'stand' }); c.restore(); } }
      for (let i = 0; i < 9; i++) { const bx = TOWN_OPEN + 260 + i * 240; rr(c, bx, 690, 30, 30, 8); fl(c, '#1c1e24'); }
      for (let i = 0; i < 4; i++) { rr(c, TOWN_OPEN + 500 + i * 520, 700, 120, 60, 4); fl(c, '#4a6a8a'); }
      fogLayer(c, 560, 200, .22, t); c.restore();
      // sea wall railing at the bottom of the hill
      for (let x = TOWN_OPEN; x < TOWN_OPEN + 3000; x += 120) cap(c, x, G - 10, x, G - 150, 8, '#5a6066'); cap(c, TOWN_OPEN, G - 150, TOWN_OPEN + 3000, G - 150, 8, '#5a6066');
      // the street: cottages (blue doors), lobster pots, an upturned boat in a garden, the fish shop, the bakery, a drain
      const xs = [-1400, -720, -40, 640, 1320, 2380, 3060, 3740, 4420, 5060]; xs.forEach((x, i) => { if (i === 5) return; cottage(c, x, 640, 520 + (i % 3) * 60, i + 3, { vine: i % 2 === 0, doorCol: x === 4420 ? '#6a4a3a' : null, doorX: x === 4420 ? 60 : null }); });
      // fish shop (wide window, the sign with a letter missing)
      { const x = TOWN_SHOP - 360, w = 720; cottage(c, x, w, 560, 11, { doorX: 120 }); rr(c, x + 240, HG - 380, 440, 220, 6); fl(c, '#1a1e28'); c.strokeStyle = '#e9e5da'; c.lineWidth = 10; c.strokeRect(x + 240, HG - 380, 440, 220); rr(c, x + 60, HG - 560, 600, 110, 8); fl(c, '#2a6a8a'); label(c, 'FRESH FISH DA LY', x + 360, HG - 505, 52, '#f4f2ea', 'center'); }
      // bakery (where the Pale woman waits), its sign
      { rr(c, 4440, HG - 640, 600, 90, 8); fl(c, '#8a5a3a'); label(c, 'BAKERY', 4740, HG - 595, 50, '#f4e2b8', 'center'); }
      lobsterPots(c, TOWN_POTS - 160, HG - 40); lobsterPots(c, -980, HG - 40);
      // front garden wall + the upturned rowing boat
      c.fillStyle = '#6a6458'; c.fillRect(TOWN_BOAT - 320, HG - 130, 640, 90); rowboatUp(c, TOWN_BOAT, HG - 130);
      // cobbled street
      c.fillStyle = '#4a4c52'; c.fillRect(-3000, HG - 40, 12000, 700); const R = rng(4); for (let i = 0; i < 520; i++) { const x = -3000 + R() * 9000, y = HG - 30 + R() * 300; ell(c, x, y, 20 + R() * 14, 9 + R() * 5); c.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '0,0,0'},.07)`; c.fill(); }
      c.fillStyle = '#3a3c42'; c.fillRect(-3000, HG - 44, 12000, 10);
      rr(c, TOWN_DRAIN - 60, HG + 20, 120, 40, 6); fl(c, '#16181c'); for (let k = 0; k < 6; k++) cap(c, TOWN_DRAIN - 50 + k * 20, HG + 24, TOWN_DRAIN - 50 + k * 20, HG + 56, 4, '#3a3c42');
      // lamp posts (dead), washing line between two houses
      for (const lx of [300, 1900, 3500, 5200]) lamppost(c, lx, HG - 40, 560);
      c.beginPath(); c.moveTo(3740 + 40, HG - 500); c.quadraticCurveTo(4100, HG - 450, 4400, HG - 500); c.lineWidth = 3; c.strokeStyle = '#2a2a30'; c.stroke(); for (const [cx, col] of [[3900, '#c9c0b0'], [4020, '#7a8aa0'], [4180, '#c8a0a0']]) { poly(c, [[cx - 40, HG - 478], [cx + 40, HG - 474], [cx + 36, HG - 400], [cx - 36, HG - 404]], col); }
      // the bottle (resting at the kerb unless the scene rolls it)
      if (o.bottle) { const b = o.bottle; c.save(); c.translate(b.x, HG + 10); c.rotate(b.a || 0); rr(c, -34, -12, 68, 24, 10); fl(c, 'rgba(90,150,110,.85)'); rr(c, 30, -6, 22, 12, 4); fl(c, 'rgba(90,150,110,.85)'); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-26, -9, 40, 4); c.restore(); }
    });
    layer(c, cam, 1.15, () => fogLayer(c, 700, 250, .2, t));
  }
};

// ===================================================================== HARBOUR OFFICE (inside)
const OFF_RADIO = 900, OFF_LOG = 1080, OFF_MIC = 770, OFF_SWITCH = 380, OFF_WIN = [1280, 1940];
SETS.office = {
  cx: 900, ground: x => HG, wideX: 800, wideY: 560, wideZ: .66, spots: { reveal: [1600, 480, 1.1], shadows: [[1600, 480]] },
  draw(c, t, cam, o) {
    const G = HG;
    layer(c, cam, 1, () => {
      c.fillStyle = '#6a6e66'; c.fillRect(-3000, 0, 6000, G); bricks(c, -3000, G - 260, 6000, 260, '#7a4a3a', 'rgba(0,0,0,.25)', 90, 40, 3);
      cap(c, -3000, G - 264, 3000, G - 264, 12, '#4a4e48'); c.fillStyle = '#3a3a3e'; c.fillRect(-3000, G, 6000, 300); for (let x = -3000; x < 3000; x += 120) { c.fillStyle = (x / 120) % 2 ? '#34343a' : '#3e3e44'; c.fillRect(x, G, 120, 300); }
      c.fillStyle = '#4e524c'; c.fillRect(-3000, 0, 6000, 60);
      // back door (left), open
      rr(c, -400, G - 470, 200, 470, 4); fl(c, '#a8b0b8'); c.fillStyle = 'rgba(160,175,200,.25)'; c.fillRect(-380, G - 450, 160, 450); poly(c, [[-200, G - 470], [-140, G - 500], [-140, G + 20], [-200, G]], '#5a4a3a');
      // coat hooks with yellow oilskins, a tide chart, a notice board
      for (let i = 0; i < 3; i++) { cap(c, -40 + i * 90, G - 560, -40 + i * 90, G - 540, 8, '#3a3a40'); poly(c, [[-80 + i * 90, G - 540], [0 + i * 90, G - 540], [20 + i * 90, G - 280], [-100 + i * 90, G - 280]], i === 1 ? '#c8412d' : '#d8a82a'); }
      rr(c, 540, G - 640, 220, 260, 4); fl(c, '#e9e5da'); label(c, 'TIDES', 650, G - 610, 24, '#2a3a5a', 'center'); c.beginPath(); for (let x = 0; x <= 200; x += 5) c.lineTo(550 + x, G - 520 + Math.sin(x * .06) * 50); c.lineWidth = 4; c.strokeStyle = '#3a7ab0'; c.stroke();
      // switch box on the wall, the cable running up and out through the window frame
      rr(c, OFF_SWITCH - 80, G - 560, 160, 200, 8); fl(c, '#8a8e86'); rr(c, OFF_SWITCH - 70, G - 600, 140, 30, 4); fl(c, '#e9e5da'); label(c, 'FISH MARKET SPEAKER', OFF_SWITCH, G - 585, 13, '#2a2a30', 'center');
      const lv = o.lever || 0; c.save(); c.translate(OFF_SWITCH, G - 460); c.rotate(-.7 + lv * 1.4); cap(c, 0, 0, 0, -90, 16, '#2a2a30'); circ(c, 0, -96, 18); fl(c, '#c0392b'); c.restore(); circ(c, OFF_SWITCH, G - 460, 16); fl(c, '#4a4e48');
      c.beginPath(); c.moveTo(OFF_SWITCH, G - 560); c.lineTo(OFF_SWITCH, G - 700); c.lineTo(OFF_WIN[0] + 20, G - 700); c.lineWidth = 8; c.strokeStyle = '#1c1c20'; c.stroke();
      // desk: the big radio (dials glowing green), the microphone, the logbook open at the last page, a mug, a chair
      rr(c, 640, G - 300, 640, 30, 6); fl(c, '#6a4e34'); c.fillStyle = '#54402c'; c.fillRect(660, G - 270, 34, 270); c.fillRect(1226, G - 270, 34, 270);
      rr(c, OFF_RADIO - 120, G - 480, 260, 180, 10); fl(c, '#3a3e36'); rr(c, OFF_RADIO - 100, G - 460, 120, 60, 6); fl(c, o.radioOn !== false ? '#2a6a3a' : '#1a2a1e'); if (o.radioOn !== false) glow(c, OFF_RADIO - 40, G - 430, 160, 'rgba(90,255,160,A)', .35);
      for (const [kx, ky] of [[OFF_RADIO + 60, G - 430], [OFF_RADIO + 110, G - 430], [OFF_RADIO - 60, G - 350], [OFF_RADIO + 20, G - 350]]) { circ(c, kx, ky, 18); fl(c, '#22241e'); circ(c, kx, ky, 6); fl(c, '#9aa090'); }
      cap(c, OFF_RADIO - 100, G - 480, OFF_RADIO - 150, G - 700, 6, '#2a2a2e');
      if (!o.micOff) { rr(c, OFF_MIC - 20, G - 318, 40, 18, 4); fl(c, '#2a2a30'); cap(c, OFF_MIC, G - 318, OFF_MIC, G - 400, 8, '#2a2a30'); rr(c, OFF_MIC - 18, G - 440, 36, 54, 14); fl(c, '#4a4e56'); }
      c.save(); c.translate(OFF_LOG, G - 306); c.rotate(.03); rr(c, -80, -14, 160, 16, 2); fl(c, '#f0ead8'); cap(c, 0, -14, 0, 0, 2, '#b0a890'); c.restore();
      rr(c, 1180, G - 344, 40, 44, 6); fl(c, '#c8412d');
      rr(c, 780, G - 200, 160, 20, 6); fl(c, '#3a3e44'); cap(c, 860, G - 180, 860, G - 40, 10, '#2a2e34'); cap(c, 790, G, 930, G, 10, '#2a2e34'); rr(c, 790, G - 400, 20, 210, 6); fl(c, '#3a3e44');
      // window onto the dock: the rows of Pale facing the sea, the loudspeaker horn on its pole at the far end of the fish market
      const wy0 = G - 700, wy1 = G - 340; c.save(); c.beginPath(); c.rect(OFF_WIN[0], wy0, OFF_WIN[1] - OFF_WIN[0], wy1 - wy0); c.clip();
      vgrad(c, OFF_WIN[0], wy0, 700, 360, [[0, '#3a4a66'], [1, '#6a7484']]); seaBand(c, OFF_WIN[0], OFF_WIN[1], wy0 + 160, 200, 'predawn', t, 'rgba(220,226,240,A)', .2);
      c.fillStyle = '#3a3e46'; c.fillRect(OFF_WIN[0], wy0 + 230, 700, 140);
      cap(c, OFF_WIN[0] + 90, wy0 + 240, OFF_WIN[0] + 90, wy0 + 60, 6, '#1c1e24'); poly(c, [[OFF_WIN[0] + 90, wy0 + 60], [OFF_WIN[0] + 150, wy0 + 40], [OFF_WIN[0] + 150, wy0 + 90]], '#2a2e34');
      if (o.hornOn) for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${.35 - i * .1})`; c.lineWidth = 3; c.beginPath(); c.arc(OFF_WIN[0] + 150, wy0 + 65, 20 + ((t * 60 + i * 20) % 60), -.8, .8); c.stroke(); }
      const R = rng(5); for (let i = 0; i < 46; i++) { const px = OFF_WIN[0] + 140 + R() * 560, py = wy0 + 250 + R() * 60, k = .26 + (py - wy0 - 250) / 300; const turn = o.turn ? (px < OFF_WIN[0] + 300 + o.turn * 500 ? -1 : 1) : 1; paleFig(c, { x: px, y: py + 70, s: 520 * k, t, seed: i, flip: o.turn ? -1 : 1, pose: o.shuffle ? 'walk' : 'stand', ph: t * 3 + i }); }
      c.fillStyle = 'rgba(200,210,220,.18)'; c.fillRect(OFF_WIN[0], wy0, 700, 360); c.fillStyle = 'rgba(255,255,255,.08)'; poly(c, [[OFF_WIN[0] + 140, wy0], [OFF_WIN[0] + 220, wy0], [OFF_WIN[0] + 80, wy1], [OFF_WIN[0], wy1]]); c.fill(); c.restore();
      c.strokeStyle = '#4e524c'; c.lineWidth = 16; c.strokeRect(OFF_WIN[0], wy0, OFF_WIN[1] - OFF_WIN[0], wy1 - wy0); cap(c, (OFF_WIN[0] + OFF_WIN[1]) / 2, wy0, (OFF_WIN[0] + OFF_WIN[1]) / 2, wy1, 10, '#4e524c'); rr(c, OFF_WIN[0] - 20, wy1, OFF_WIN[1] - OFF_WIN[0] + 40, 22, 4); fl(c, '#8a8e86');
      // ceiling lamp (dead), filing cabinet
      cap(c, 900, 60, 900, 160, 4, '#2a2a30'); ell(c, 900, 170, 80, 26); fl(c, '#3a4a3a'); rr(c, 2020, G - 420, 180, 420, 6); fl(c, '#6a7068'); for (let k = 0; k < 3; k++) { rr(c, 2040, G - 400 + k * 135, 140, 110, 4); fl(c, '#7a8078'); rr(c, 2085, G - 360 + k * 135, 50, 12, 4); fl(c, '#3a3e3a'); }
    });
    layer(c, cam, 1, () => { glow(c, OFF_RADIO - 40, G - 430, 700, 'rgba(90,255,160,A)', .12); c.fillStyle = 'rgba(10,16,30,.28)'; c.fillRect(-3000, -200, 6000, 1600); });
  }
};

// ===================================================================== DOCK (fish market + horn at the far left, the office, crates, crane, bollards, the breakwater gate at the right)
const DOCK_HORN = -2400, DOCK_OFFICE = [-1900, -1150], DOCK_DOOR = -1500, DOCK_CRANE = 1350, DOCK_GATE = 2950;
function crates(c, x, G, n, seed) { const R = rng(seed); for (let k = 0; k < n; k++) { const h = 2 + Math.floor(R() * 3); for (let r = 0; r < h; r++) { const cx = x + k * 150, cy = G - 90 - r * 88; rr(c, cx, cy, 140, 84, 6); fl(c, ['#4a7ab0', '#c8412d', '#3a8a6a', '#d8a82a'][(k + r + seed) % 4]); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(cx, cy + 60, 140, 24); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(cx + 10, cy + 8, 120, 6); rr(c, cx + 50, cy + 26, 40, 14, 6); fl(c, 'rgba(0,0,0,.35)'); } } }
function bollard(c, x, G) { rr(c, x - 44, G - 110, 88, 110, 16); fl(c, '#22242a'); rr(c, x - 60, G - 130, 120, 34, 14); fl(c, '#2e3038'); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x - 30, G - 104, 10, 90); }
SETS.dock = {
  cx: 300, ground: x => HG, wideX: 300, wideY: 520, wideZ: .55, spots: { reveal: [300, 520, .55], shadows: [[300, 640]] },
  draw(c, t, cam, o) {
    const G = HG;
    layer(c, cam, 0, () => skyH(c, o.night ? 'night' : 'predawn'));
    layer(c, cam, .3, () => { seaBand(c, -3000, 7000, 600, 400, o.night ? 'night' : 'predawn', t, 'rgba(220,226,240,A)', .25); greyShip(c, 1200, 600, .5, { night: .5 }); greyShip(c, 1800, 610, .62, { night: .5 }); greyShip(c, 2400, 600, .46, { night: .5 }); });
    layer(c, cam, 1, () => {
      // harbour water behind the quay edge
      seaBand(c, -3400, 5000, G - 300, 300, o.night ? 'night' : 'predawn', t, 'rgba(220,226,240,A)', .2);
      // the quay surface
      c.fillStyle = '#4a4c52'; c.fillRect(-3400, G - 120, 8400, 800); c.fillStyle = '#3a3c42'; c.fillRect(-3400, G - 130, 8400, 16); for (let x = -3400; x < 5000; x += 220) cap(c, x, G - 114, x - 60, G + 300, 2, 'rgba(0,0,0,.18)');
      c.fillStyle = 'rgba(160,180,200,.12)'; for (let i = 0; i < 30; i++) { const R = rng(i + 70); ell(c, -3000 + R() * 7800, G + 60 + R() * 160, 60 + R() * 120, 10 + R() * 8); c.fill(); }
      // fish market: open shed on posts, a long counter, the loudspeaker horn on a pole
      c.fillStyle = '#3a4048'; poly(c, [[-3300, G - 620], [-1950, G - 620], [-2000, G - 700], [-3250, G - 700]], '#5a3a34'); for (let x = -3250; x <= -2000; x += 250) cap(c, x, G - 620, x, G - 120, 16, '#2a2e34');
      rr(c, -3200, G - 260, 1100, 40, 6); fl(c, '#8a8e86'); for (let x = -3180; x < -2120; x += 120) { c.fillStyle = '#6a6e66'; c.fillRect(x, G - 220, 20, 100); }
      cap(c, DOCK_HORN, G - 120, DOCK_HORN, G - 760, 12, '#2a2e34'); c.save(); c.translate(DOCK_HORN, G - 760); poly(c, [[0, -20], [90, -60], [90, 40], [0, 20]], '#5a6068'); rr(c, -24, -26, 30, 52, 6); fl(c, '#3a3e46'); c.restore();
      if (o.hornOn) for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(255,255,255,${.5 - i * .1})`; c.lineWidth = 6; c.beginPath(); c.arc(DOCK_HORN + 90, G - 770, 40 + ((t * 120 + i * 40) % 160), -.9, .9); c.stroke(); }
      c.beginPath(); c.moveTo(DOCK_HORN, G - 700); c.quadraticCurveTo(-2100, G - 640, DOCK_OFFICE[0] + 40, G - 600); c.lineWidth = 6; c.strokeStyle = '#1c1c20'; c.stroke();
      // the harbour office: squat brick, tall radio mast, two signs over the door
      dockOffice(c, G);
      // the crane, bollards with ropes
      cap(c, DOCK_CRANE, G - 120, DOCK_CRANE, G - 900, 40, '#c8862a'); cap(c, DOCK_CRANE, G - 880, DOCK_CRANE + 700, G - 1000, 26, '#c8862a'); cap(c, DOCK_CRANE + 680, G - 990, DOCK_CRANE + 680, G - 640, 4, '#2a2a30'); rr(c, DOCK_CRANE - 100, G - 300, 200, 180, 10); fl(c, '#d89a3a');
      for (let k = 0; k < 8; k++) cap(c, DOCK_CRANE - 18, G - 160 - k * 90, DOCK_CRANE + 18, G - 220 - k * 90, 5, '#a86a1e');
      for (const bx of [-900, -100, 700, 1700, 2300]) bollard(c, bx, G - 120);
      // breakwater gate: little iron gate between two stone piers, the stone arm leading off into the fog
      rr(c, DOCK_GATE - 140, G - 380, 60, 380, 6); fl(c, '#6a6a70'); rr(c, DOCK_GATE + 80, G - 380, 60, 380, 6); fl(c, '#6a6a70');
      const go = o.gate || 0; c.save(); c.translate(DOCK_GATE - 80, 0); c.scale(1 - go * .85, 1); for (let k = 0; k < 8; k++) cap(c, 10 + k * 20, G - 340, 10 + k * 20, G - 20, 5, '#2a2e34'); cap(c, 0, G - 340, 160, G - 340, 7, '#2a2e34'); cap(c, 0, G - 180, 160, G - 180, 6, '#2a2e34'); c.restore();
      c.fillStyle = '#5a5c60'; c.fillRect(DOCK_GATE + 140, G - 140, 3000, 40); c.fillStyle = '#4a4c50'; c.fillRect(DOCK_GATE + 140, G - 100, 3000, 900);
    });
    // the front row of crates (between the characters' path and the Pale) is drawn in AFTER (harbor.js), so it overlaps the Pale's legs
    layer(c, cam, 1.15, () => fogLayer(c, 640, 260, .18, t));
  }
};
function dockOffice(c, G) {
      bricks(c, DOCK_OFFICE[0], G - 620, DOCK_OFFICE[1] - DOCK_OFFICE[0], 580, '#7a4a3a', 'rgba(0,0,0,.25)', 80, 36, 9); rr(c, DOCK_OFFICE[0] - 30, G - 660, DOCK_OFFICE[1] - DOCK_OFFICE[0] + 60, 50, 6); fl(c, '#4a4e48');
      for (let k = 0; k < 6; k++) cap(c, DOCK_OFFICE[0] + 380, G - 660 - k * 120, DOCK_OFFICE[0] + 380, G - 780 - k * 120, 10 - k, '#3a3e46'); for (let k = 0; k < 5; k++) { cap(c, DOCK_OFFICE[0] + 340, G - 720 - k * 120, DOCK_OFFICE[0] + 420, G - 780 - k * 120, 4, '#3a3e46'); }
      rr(c, DOCK_DOOR - 90, G - 440, 180, 400, 4); fl(c, '#1a1e24'); rr(c, DOCK_DOOR - 240, G - 590, 480, 64, 6); fl(c, '#e9e5da'); label(c, 'HARBOUR MASTER', DOCK_DOOR, G - 558, 40, '#2a3a5a', 'center');
      c.save(); c.translate(DOCK_DOOR, G - 494); c.rotate(-.015); rr(c, -200, -26, 400, 52, 6); fl(c, '#2a2e34'); label(c, 'HARBOR STATION', 0, 2, 32, '#f2c230', 'center'); c.restore();
      rr(c, DOCK_OFFICE[1] - 220, G - 520, 160, 140, 4); fl(c, '#3a4a66'); c.strokeStyle = '#4e524c'; c.lineWidth = 10; c.strokeRect(DOCK_OFFICE[1] - 220, G - 520, 160, 140);
}
function dockFrontCrates(c) { crates(c, -650, HG - 60, 3, 1); crates(c, 150, HG - 60, 4, 2); crates(c, 1000, HG - 60, 2, 3); crates(c, 1900, HG - 60, 2, 4); }

// ===================================================================== BREAKWATER (stone arm, waves, beacon, ladder; the motor boat comes in)
const PIER_END = 2560, PIER_LADDER = 2680, PIER_BOLLARD = 2120, PIER_SEA = HG + 150;
SETS.pier = {
  cx: 1000, ground: x => HG, wideX: 1000, wideY: 560, wideZ: .55, spots: { reveal: [2400, 520, .7], shadows: [[2300, 560]] },
  seat: x => Math.abs(x - PIER_BOLLARD) < 70 ? 120 : 0,
  draw(c, t, cam, o) {
    const G = HG, dawn = o.dawn || 0;
    layer(c, cam, 0, () => { skyH(c, dawn > .5 ? 'dawn' : 'predawn', { sunX: 1700, sunY: 820 }); if (dawn > 0 && dawn < 1) { c.globalAlpha = dawn < .5 ? dawn * 2 : (1 - dawn) * 2; c.globalAlpha = Math.max(0, Math.min(1, c.globalAlpha)) * .6; vgrad(c, 0, 0, W, H, [[0, 'rgba(120,120,160,1)'], [1, 'rgba(240,170,140,1)']]); c.globalAlpha = 1; } });
    layer(c, cam, .25, () => { seaBand(c, -3000, 7000, 640, 400, dawn > .5 ? 'dawn' : 'predawn', t, 'rgba(255,220,200,A)', .3); [[1300, .5], [1800, .62], [2400, .48]].forEach(([x, k]) => greyShip(c, x, 640, k, { night: .4 - dawn * .3 })); });
    layer(c, cam, 1, () => {
      // sea both sides (the near side is below the path), slapping
      seaBand(c, -3000, 7000, G - 220, 240, dawn > .5 ? 'dawn' : 'predawn', t, 'rgba(255,230,210,A)', .25);
      // the stone path: big square blocks with weed
      c.fillStyle = '#6a6c70'; c.fillRect(-3200, G - 40, PIER_END + 3200, 60); for (let x = -3200; x < PIER_END; x += 180) { c.fillStyle = (x / 180) % 2 ? '#5e6064' : '#727478'; c.fillRect(x, G - 40, 176, 60); c.fillStyle = '#3a5a3a'; ell(c, x + 90, G + 20, 70, 10); c.fill(); }
      c.fillStyle = '#4a4c50'; c.fillRect(-3200, G + 20, PIER_END + 3200, 400); for (let x = -3200; x < PIER_END; x += 180) { c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, G + 20, 4, 400); }
      c.fillStyle = '#2f4a34'; for (let x = -3200; x < PIER_END; x += 60) ell(c, x + 30, G + 120 + Math.sin(x) * 8, 34, 24); c.fill();
      // beacon tower at the end (dead green lamp), the iron ladder down to the water, a stone bollard
      rr(c, PIER_END - 200, G - 620, 150, 580, 10); fl(c, '#d8d8d0'); c.fillStyle = '#3a8a4a'; for (let k = 0; k < 3; k++) c.fillRect(PIER_END - 200, G - 560 + k * 180, 150, 50); rr(c, PIER_END - 220, G - 680, 190, 70, 10); fl(c, '#3a3e46'); circ(c, PIER_END - 125, G - 700, 26); fl(c, '#1e3a24');
      for (let k = 0; k < 12; k++) cap(c, PIER_LADDER - 40, G - 30 + k * 24, PIER_LADDER + 40, G - 30 + k * 24, 6, '#3a3e46'); cap(c, PIER_LADDER - 40, G - 90, PIER_LADDER - 40, G + 280, 8, '#2a2e34'); cap(c, PIER_LADDER + 40, G - 90, PIER_LADDER + 40, G + 280, 8, '#2a2e34');
      rr(c, PIER_BOLLARD - 60, G - 120, 120, 120, 14); fl(c, '#5a5c60'); rr(c, PIER_BOLLARD - 70, G - 128, 140, 22, 10); fl(c, '#6a6c70');
      // far near-side sea (in front of the path base)
      seaBand(c, -3000, 7000, G + 140, 300, dawn > .5 ? 'dawn' : 'predawn', t, 'rgba(255,230,210,A)', .3);
      // waves bursting over the path: o.waves = [{x, k}] (k 0..1 progress)
      for (const wv of (o.waves || [])) { const k = wv.k; if (k <= 0 || k >= 1) continue; const h = Math.sin(k * Math.PI) * 520, w = 380 + k * 300; c.save(); c.globalAlpha = 1 - clamp((k - .6) / .4);
        c.fillStyle = '#e9f0f4'; c.beginPath(); c.moveTo(wv.x - w, G + 40); for (let i = 0; i <= 12; i++) { const a = i / 12, xx = wv.x - w + a * w * 2, yy = G - h * Math.sin(a * Math.PI) * (.8 + .2 * Math.sin(i * 2.7 + t * 6)); c.lineTo(xx, yy); } c.lineTo(wv.x + w, G + 40); c.closePath(); c.fill();
        c.fillStyle = 'rgba(200,220,235,.7)'; for (let i = 0; i < 26; i++) { const R = rng(i + wv.x), a = R(); circ(c, wv.x - w + a * w * 2, G - h * Math.sin(a * Math.PI) - R() * 160 * k, 8 + R() * 18); c.fill(); } c.restore(); }
    });
    layer(c, cam, 1.15, () => fogLayer(c, 640, 300, .24 * (1 - dawn * .5), t));
  }
};
// the grey motor boat (side view, bow to the right), sitting low in the water; o.people = [{kind, x, sit}] drawn inside the hull
function motorBoat(c, x, y, o = {}) {
  c.save(); c.translate(x, y); const t = o.t || 0, bob = Math.sin(t * 1.6) * 6; c.translate(0, bob);
  for (const p of (o.behind || [])) p(c);
  poly(c, [[-420, -110], [420, -110], [470, -150], [380, 20], [-400, 20]], '#6a7480'); c.fillStyle = '#4a5460'; c.fillRect(-400, -10, 790, 30); c.fillStyle = '#e8483f'; c.fillRect(-410, -96, 860, 12);
  rr(c, -380, -200, 80, 90, 8); fl(c, '#3a3e46'); label(c, 'CORMORANT 2', 20, -60, 30, '#e9e5da', 'center');
  for (const p of (o.front || [])) p(c);
  if (o.wake) for (let i = 0; i < 10; i++) { const R = rng(i + 3); ell(c, -440 - i * 60 - R() * 40, 20, 40 + i * 10, 8); c.fillStyle = `rgba(240,245,250,${.5 - i * .045})`; c.fill(); }
  c.restore();
}

// ===================================================================== DECK (the Cormorant: rail, lifeboat, cargo hatch, funnel, white bridge with a cut mast)
const DECK_HATCH = [1380, 1760], DECK_BRIDGE = 2300, DECK_CHAIR = 180, DECK_LADDER = -600;
SETS.deck = {
  cx: 900, ground: x => HG, wideX: 900, wideY: 520, wideZ: .55, spots: { reveal: [1500, 420, .5], shadows: [[1560, 640]] },
  seat: x => Math.abs(x - DECK_CHAIR) < 90 ? 150 : 0,
  draw(c, t, cam, o) {
    const G = HG, night = o.night || 0;
    if (o.river) riverBG(c, t, cam, o); else {
    layer(c, cam, 0, () => { skyH(c, night ? 'night' : 'sunrise', { sunX: 960, sunY: lerp(820, 700, o.sun || 0), moonX: 700, moonY: 220 }); });
    layer(c, cam, .2, () => { seaBand(c, -3000, 7000, 700, 400, night ? 'night' : 'sunrise', t, night ? 'rgba(220,230,255,A)' : 'rgba(255,220,160,A)', .4);
      if (!night) { c.fillStyle = 'rgba(255,214,150,.35)'; c.fillRect(860, 702, 200, 300); }
      c.fillStyle = night ? '#0c1020' : '#7a7a8a'; c.beginPath(); c.moveTo(-3000, 700); c.lineTo(-1200, 680); c.quadraticCurveTo(-600, 660, -200, 700); c.fill(); }); }
    layer(c, cam, 1, () => {
      const hull = mix('#6a7480', '#1c2230', night), deck = mix('#7a6a58', '#1e1a22', night), rail = mix('#e9e5da', '#3a3e4a', night);
      // bulwark + railing along the back of the deck
      c.fillStyle = hull; c.fillRect(-3200, G - 330, 8400, 120); for (let x = -3200; x < 5200; x += 140) cap(c, x, G - 330, x, G - 470, 6, rail); cap(c, -3200, G - 470, 5200, G - 470, 9, rail); cap(c, -3200, G - 400, 5200, G - 400, 5, rail);
      // the deck planking
      c.fillStyle = deck; c.fillRect(-3200, G - 210, 8400, 900); for (let y = G - 200; y < G + 600; y += 40) cap(c, -3200, y, 5200, y, 2, 'rgba(0,0,0,.12)');
      // rope ladder over the rail at the left, coiled ropes
      for (let k = 0; k < 6; k++) cap(c, DECK_LADDER - 40, G - 470 + k * 50, DECK_LADDER + 40, G - 470 + k * 50, 6, '#c9b48a'); cap(c, DECK_LADDER - 40, G - 480, DECK_LADDER - 40, G - 200, 5, '#a8946a'); cap(c, DECK_LADDER + 40, G - 480, DECK_LADDER + 40, G - 200, 5, '#a8946a');
      for (const rx of [-200, 2050]) { for (let k = 0; k < 4; k++) { ell(c, rx, G - 30 - k * 14, 90 - k * 8, 26); c.lineWidth = 12; c.strokeStyle = mix('#c9b48a', '#3a3428', night); c.stroke(); } }
      // lifeboat on davits
      cap(c, 300, G - 330, 330, G - 760, 14, rail); cap(c, 820, G - 330, 790, G - 760, 14, rail); poly(c, [[260, G - 640], [860, G - 640], [820, G - 540], [300, G - 540]], mix('#e8732a', '#3a2418', night)); rr(c, 300, G - 680, 520, 44, 10); fl(c, mix('#f4f2ea', '#3a3e4a', night));
      // the cargo hatch (raised steel lid with dogs), the funnel
      rr(c, DECK_HATCH[0], G - 120, DECK_HATCH[1] - DECK_HATCH[0], 120, 6); fl(c, mix('#4a5a6a', '#141a24', night)); for (let x = DECK_HATCH[0] + 40; x < DECK_HATCH[1]; x += 70) cap(c, x, G - 118, x, G - 4, 3, 'rgba(0,0,0,.25)');
      for (const dx of [DECK_HATCH[0] + 20, DECK_HATCH[1] - 20]) { rr(c, dx - 14, G - 140, 28, 30, 6); fl(c, '#2a2e34'); }
      if (o.knock) { const k = o.knock; for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${k * (.4 - i * .1)})`; c.lineWidth = 3; c.beginPath(); c.arc((DECK_HATCH[0] + DECK_HATCH[1]) / 2, G - 60, 50 + i * 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
      rr(c, 1950, G - 900, 220, 690, 20); fl(c, mix('#2a2e34', '#0c0e14', night)); c.fillStyle = mix('#c0392b', '#3a1414', night); c.fillRect(1950, G - 860, 220, 70);
      // the white bridge at the back: three decks of windows, the radio mast cut clean through
      const bx = DECK_BRIDGE; rr(c, bx, G - 980, 1100, 770, 10); fl(c, mix('#e9e5da', '#2a2e3a', night)); rr(c, bx + 60, G - 1180, 800, 220, 10); fl(c, mix('#f4f2ea', '#2e323e', night));
      for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { rr(c, bx + 60 + k * 140, G - 920 + r * 200, 100, 80, 6); fl(c, night ? '#141a28' : '#3a4a5a'); }
      for (let k = 0; k < 5; k++) { rr(c, bx + 100 + k * 150, G - 1140, 120, 90, 6); fl(c, night ? (o.bridgeLight && k === 1 ? '#ffe2a0' : '#141a28') : '#4a5a6a'); }
      if (night && o.bridgeLight) { glow(c, bx + 310, G - 1095, 300, GL_AMBER, .7 * o.bridgeLight); }
      cap(c, bx + 700, G - 1180, bx + 700, G - 1380, 12, rail); cap(c, bx + 690, G - 1382, bx + 712, G - 1392, 12, rail); poly(c, [[bx + 900, G - 1180], [bx + 1080, G - 1200], [bx + 1090, G - 1188], [bx + 910, G - 1168]], rail);
      label(c, 'CORMORANT', bx + 540, G - 260, 70, mix('#2a3a5a', '#4a4e5a', night), 'center');
      // the deckchair (with blankets at night)
      const dc = o.chairX != null ? o.chairX : DECK_CHAIR; poly(c, [[dc - 90, G - 150], [dc + 90, G - 150], [dc + 70, G - 130], [dc - 70, G - 130]], mix('#3a6a9a', '#141e2e', night)); cap(c, dc - 80, G - 140, dc - 110, G, 7, '#6a5a48'); cap(c, dc + 80, G - 140, dc + 110, G, 7, '#6a5a48'); poly(c, [[dc - 90, G - 150], [dc - 70, G - 150], [dc - 150, G - 420], [dc - 170, G - 420]], mix('#3a6a9a', '#141e2e', night));
    });
    if (typeof DECK_FG === 'function') DECK_FG(c, t, cam, o);
    if (night) layer(c, cam, 1, () => { c.fillStyle = 'rgba(4,6,20,.35)'; c.fillRect(-3400, -600, 9400, 2400); });
  }
};
