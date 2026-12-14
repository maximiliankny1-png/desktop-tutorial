// ---------- THE RIVER: sets (ship interior "hull", the wheelhouse, Greyford lock) + river / coast backgrounds for the deck ----------
// Same conventions: ground y HG = 880, a person ~520 tall. Every set is drawn x -3000..5000 so no camera runs off it.
const HULL_LADDER = -200, HULL_DOOR = 1560, HULL_PORT = [1560, HG - 430];
const WH_WHEEL = 960, WH_CHART = 330, WH_HORN = 1470, WH_RADIO = 1760, WH_DOOR = -160;
const LK_WHEEL = 2300, LK_HOUSE = 1700, LK_GATE = 2900, LK_SIGN = 1100, LK_SHIPY = HG - 90;
const CAB_DOOR = -1100, CAPT_DOOR = 2440;
function rivets(c, x0, x1, y, step, col = 'rgba(0,0,0,.28)') { for (let x = x0; x < x1; x += step) { circ(c, x, y, 4); fl(c, col); } }
function pipe(c, x0, x1, y, w, col, hi) { cap(c, x0, y, x1, y, w, col); cap(c, x0, y - w * .22, x1, y - w * .22, w * .22, hi); for (let x = x0 + 120; x < x1; x += 420) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y - w * .7, 16, w * 1.4); } }
// a pale figure for distant use (s small), with optional sway
function paleSmall(c, x, y, s, t, seed, o = {}) { paleFig(c, Object.assign({ x, y, s, t, seed, flip: o.flip || 1, pose: o.pose || 'stand', headTilt: o.tilt || 0, ph: o.ph, face: { eye: 'normal', mouth: 'flat', look: [0, 0] } }, o)); }

// ===================================================================== HULL: corridor two decks down, red bulbs, the hold door
SETS.hull = {
  cx: 700, ground: x => HG, wideX: 700, wideY: 540, wideZ: .78, spots: { reveal: [700, 520, .8], shadows: [[1200, 600]] },
  draw(c, t, cam, o) {
    const G = HG;
    layer(c, cam, 1, () => {
      vgrad(c, -3200, -700, 8400, G + 700, [[0, '#1d1a20'], [.5, '#2b2529'], [1, '#3a3034']]);
      // wall panels, seams, rivets
      for (let x = -3200; x < 5200; x += 280) { cap(c, x, -700, x, G - 4, 4, 'rgba(0,0,0,.35)'); cap(c, x + 4, -700, x + 4, G - 4, 2, 'rgba(255,255,255,.04)'); rivets(c, x + 20, x + 270, G - 640, 50); rivets(c, x + 20, x + 270, G - 40, 50); }
      cap(c, -3200, G - 620, 5200, G - 620, 5, 'rgba(0,0,0,.3)'); c.fillStyle = 'rgba(120,40,30,.18)'; c.fillRect(-3200, G - 240, 8400, 200);
      // rust streaks
      const R = rng(5); for (let i = 0; i < 40; i++) { const x = -3000 + R() * 8000, y = G - 600 + R() * 300; c.fillStyle = `rgba(140,70,40,${.1 + R() * .12})`; c.fillRect(x, y, 6 + R() * 8, 80 + R() * 200); }
      // ceiling + pipes
      c.fillStyle = '#141216'; c.fillRect(-3200, -700, 8400, 520 - 700 + G - 880 + 700 - 520); pipe(c, -3200, 5200, G - 960, 46, '#4a4448', 'rgba(255,255,255,.12)'); pipe(c, -3200, 5200, G - 900, 30, '#5a3a32', 'rgba(255,200,180,.12)'); pipe(c, -3200, 5200, G - 852, 22, '#3a4a4a', 'rgba(200,255,255,.1)');
      // a valve wheel on the pipe, a fire extinguisher, life jackets, a sign
      circ(c, 420, G - 900, 34); c.lineWidth = 8; c.strokeStyle = '#a83a2e'; c.stroke(); cap(c, 386, G - 900, 454, G - 900, 6, '#a83a2e'); cap(c, 420, G - 934, 420, G - 866, 6, '#a83a2e');
      rr(c, 650, G - 300, 56, 150, 20); fl(c, '#b8302a'); rr(c, 662, G - 330, 32, 34, 8); fl(c, '#2a2a2e'); cap(c, 700, G - 320, 740, G - 280, 6, '#2a2a2e');
      for (const lx of [-900, -760]) { cap(c, lx, G - 600, lx, G - 570, 6, '#6a6a6a'); rr(c, lx - 60, G - 575, 120, 170, 24); fl(c, '#e0702a'); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(lx - 58, G - 520, 116, 14); c.fillRect(lx - 58, G - 470, 116, 14); }
      rr(c, 1000, G - 640, 330, 96, 8); fl(c, '#d8c040'); for (let i = 0; i < 8; i++) poly(c, [[1000 + i * 41, G - 640], [1020 + i * 41, G - 640], [1000 + i * 41, G - 620]], '#1d1d22'); label(c, 'HOLD 2', 1165, G - 598, 30, '#1d1d22', 'center'); label(c, 'NO ENTRY', 1165, G - 566, 22, '#1d1d22', 'center');
      // red caged bulbs
      for (let x = -2600; x < 5000; x += 640) { cap(c, x, G - 830, x, G - 790, 6, '#2a2a2e'); circ(c, x, G - 770, 22); fl(c, '#ff5040'); c.lineWidth = 3; c.strokeStyle = '#2a2a2e'; c.stroke(); cap(c, x - 22, G - 770, x + 22, G - 770, 3, '#2a2a2e'); glow(c, x, G - 760, 460, GL_RED, .32); }
      // the ladder down from the deck above (hole in the ceiling)
      for (const lx of [HULL_LADDER, 2700]) { c.fillStyle = '#060608'; c.fillRect(lx - 90, -700, 180, G - 980 + 700); c.fillStyle = 'rgba(255,80,60,.12)'; c.fillRect(lx - 90, G - 1000, 180, 30);
      for (const rx of [lx - 62, lx + 62]) { cap(c, rx, -600, rx, G - 4, 12, '#6a6266'); cap(c, rx - 3, -600, rx - 3, G - 4, 3, 'rgba(255,255,255,.18)'); }
      for (let y = G - 60; y > -600; y -= 74) cap(c, lx - 62, y, lx + 62, y, 9, '#8a8286'); }
      // the watertight door with its porthole, the chain and the padlock
      const dx = HULL_DOOR; rr(c, dx - 190, G - 640, 380, 640, 40); fl(c, '#4a4448'); rr(c, dx - 160, G - 610, 320, 600, 34); fl(c, mix('#5a5458', '#4a1e1a', o.redDoor || 0));
      for (const yy of [G - 560, G - 90]) { rr(c, dx + 120, yy, 40, 50, 8); fl(c, '#2e2a2e'); }
      cap(c, dx - 150, G - 300, dx + 40, G - 300, 18, '#3a3438'); circ(c, dx + 40, G - 300, 22); fl(c, '#2e2a2e');
      for (let k = 0; k < 7; k++) { const cx = dx - 140 + k * 26; ell(c, cx, G - 300, 14, 24, .4); c.lineWidth = 7; c.strokeStyle = '#8a8a90'; c.stroke(); }
      if (!o.lockGone) { rr(c, dx - 40, G - 280, 70, 80, 10); fl(c, '#b89a3a'); c.lineWidth = 10; c.strokeStyle = '#8a8a90'; c.beginPath(); c.arc(dx - 5, G - 282, 24, Math.PI, 0); c.stroke(); circ(c, dx - 5, G - 238, 8); fl(c, '#4a3a1a'); }
      const [px, py] = HULL_PORT; circ(c, px, py, 70); fl(c, '#6a6266'); circ(c, px, py, 52); fl(c, '#0b0c12');
      if (o.faces) { c.save(); circ(c, px, py, 52); c.clip(); for (let i = 0; i < 5; i++) { circ(c, px - 30 + i * 16, py + 10 + (i % 2) * 8, 9); fl(c, `rgba(220,225,230,${.25 * o.faces})`); } c.restore(); }
      c.save(); circ(c, px, py, 52); c.clip(); poly(c, [[px - 60, py - 10], [px - 10, py - 60], [px + 6, py - 60], [px - 60, py + 6]], 'rgba(255,255,255,.18)'); c.restore();
      if (o.knock) { for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,220,210,${o.knock * (.4 - i * .1)})`; c.lineWidth = 4; c.beginPath(); c.arc(dx, G - 300, 90 + i * 40, Math.PI * .75, Math.PI * 1.25); c.stroke(); c.beginPath(); c.arc(dx, G - 300, 90 + i * 40, -Math.PI * .25, Math.PI * .25); c.stroke(); } }
      // floor grating
      vgrad(c, -3200, G - 6, 8400, 400, [[0, '#2a2428'], [1, '#141014']]); for (let x = -3200; x < 5200; x += 36) cap(c, x, G, x - 40, G + 400, 3, 'rgba(0,0,0,.4)'); cap(c, -3200, G - 4, 5200, G - 4, 6, '#5a5054');
      // a puddle reflecting the red light
      ell(c, 900, G + 70, 220, 18); fl(c, 'rgba(255,90,70,.12)');
    });
  }
};

// ===================================================================== WHEELHOUSE (the bridge of the Cormorant, river mouth through the windows)
SETS.wheel = {
  cx: 960, ground: x => HG, wideX: 900, wideY: 560, wideZ: .82, spots: { reveal: [900, 520, .82], shadows: [[960, 600]] },
  draw(c, t, cam, o) {
    const G = HG, dusk = o.dusk || 0;
    layer(c, cam, 1, () => {
      vgrad(c, -3200, -700, 8400, G + 700, [[0, '#d9d4c6'], [1, '#bdb6a6']]);
      // windows: the view outside (river mouth, coast, drowned roofs), mullions
      const wy0 = G - 900, wy1 = G - 420; c.save(); c.beginPath(); for (let x = -700; x < 2700; x += 400) c.rect(x, wy0, 360, wy1 - wy0); c.clip();
      vgrad(c, -800, wy0, 3600, wy1 - wy0, dusk ? [[0, '#4a4070'], [.6, '#e08a5a'], [1, '#f2c08a']] : [[0, '#8ab0cc'], [1, '#e8e0cc']]);
      c.fillStyle = dusk ? '#5a4a58' : '#8a8f88'; c.beginPath(); c.moveTo(-800, wy0 + 260); for (let x = -800; x <= 2800; x += 100) c.lineTo(x, wy0 + 240 - Math.sin(x * .004) * 40 - (x > 1600 ? 80 : 0)); c.lineTo(2800, wy1); c.lineTo(-800, wy1); c.fill();
      vgrad(c, -800, wy0 + 290, 3600, 300, [[0, dusk ? '#7a5a4a' : '#8a7458'], [1, dusk ? '#4a3a34' : '#6a5a44']]);
      for (let i = 0; i < 9; i++) { const R = rng(i + 70), rx = -600 + i * 380 + R() * 60, rw = 80 + R() * 60; poly(c, [[rx, wy0 + 300], [rx + rw / 2, wy0 + 250 - R() * 20], [rx + rw, wy0 + 300]], dusk ? '#3a2a2e' : '#6a4a3e'); }
      c.restore();
      for (let x = -700; x < 2800; x += 400) { rr(c, x - 40, wy0 - 20, 40, wy1 - wy0 + 40, 4); fl(c, '#e9e5da'); } cap(c, -3200, wy0 - 10, 5200, wy0 - 10, 20, '#e9e5da'); cap(c, -3200, wy1 + 10, 5200, wy1 + 10, 20, '#e9e5da');
      // the console under the windows
      rr(c, -400, G - 400, 2900, 400, 10); fl(c, '#3a4048'); c.fillStyle = '#4a525c'; c.fillRect(-400, G - 400, 2900, 30);
      for (let i = 0; i < 14; i++) { const R = rng(i + 90); circ(c, -300 + i * 190, G - 330, 14); fl(c, R() > .5 ? '#8ad0a0' : '#2a2e34'); rr(c, -340 + i * 190, G - 280, 80, 40, 6); fl(c, '#2a2e34'); }
      // chart table with the river map, the flare box
      rr(c, WH_CHART - 260, G - 320, 520, 40, 8); fl(c, '#7a5a3e'); cap(c, WH_CHART - 230, G - 290, WH_CHART - 230, G, 18, '#5a4230'); cap(c, WH_CHART + 230, G - 290, WH_CHART + 230, G, 18, '#5a4230');
      poly(c, [[WH_CHART - 230, G - 322], [WH_CHART + 220, G - 322], [WH_CHART + 200, G - 336], [WH_CHART - 210, G - 336]], '#efe5cf'); cap(c, WH_CHART - 180, G - 328, WH_CHART + 140, G - 330, 4, '#6a8aa8');
      rr(c, 650, G - 450, 120, 50, 6); fl(c, o.boxOpen ? '#8a8e94' : '#e0702a'); label(c, 'FLARES', 710, G - 418, 18, '#1d1d22', 'center'); if (o.boxOpen) { poly(c, [[650, G - 450], [770, G - 450], [776, G - 500], [656, G - 500]], '#c85a20'); }
      // the ship's wheel on its pedestal (almost as tall as Mitts)
      const wx = WH_WHEEL, wy = G - 330, a = o.wheelA || Math.sin(t * .3) * .08; rr(c, wx - 40, wy, 80, G - wy, 10); fl(c, '#6a4a30');
      c.save(); c.translate(wx, wy); c.rotate(a); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; cap(c, 0, 0, Math.cos(an) * 205, Math.sin(an) * 205, 14, '#8a5a34'); circ(c, Math.cos(an) * 205, Math.sin(an) * 205, 12); fl(c, '#a06a3e'); }
      circ(c, 0, 0, 165); c.lineWidth = 22; c.strokeStyle = '#7a4e2e'; c.stroke(); circ(c, 0, 0, 34); fl(c, '#c9a04a'); c.restore();
      // brass compass binnacle
      rr(c, 1190, G - 300, 70, 300, 14); fl(c, '#b8903a'); ell(c, 1225, G - 320, 70, 50); fl(c, '#d8b050'); ell(c, 1225, G - 340, 50, 30); fl(c, 'rgba(220,240,255,.6)');
      // the horn handle (big brass lever on the console)
      const hk = o.horn || 0; cap(c, WH_HORN, G - 400, WH_HORN + 20 - 40 * hk, G - 520 + 60 * hk, 16, '#c9a04a'); circ(c, WH_HORN + 20 - 40 * hk, G - 520 + 60 * hk, 22); fl(c, '#e0b860'); rr(c, WH_HORN - 40, G - 410, 80, 24, 8); fl(c, '#8a6a2a');
      if (hk > .5) for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,240,200,${.35 - i * .1})`; c.lineWidth = 5; c.beginPath(); c.arc(WH_HORN, G - 980, 80 + i * 50 + (t * 120 % 50), .3, Math.PI - .3); c.stroke(); }
      // the radio on the shelf, taped up
      rr(c, WH_RADIO - 220, G - 560, 440, 20, 4); fl(c, '#8a6a48'); rr(c, WH_RADIO - 150, G - 660, 300, 100, 10); fl(c, '#3a3e46'); rr(c, WH_RADIO - 130, G - 640, 120, 40, 6); fl(c, '#1a2a22'); circ(c, WH_RADIO + 70, G - 612, 26); fl(c, '#22262c');
      for (let i = 0; i < 6; i++) cap(c, WH_RADIO + 40, G - 630 + i * 6, WH_RADIO + 100, G - 600 + i * 4, 8, 'rgba(230,220,180,.85)');
      // the door the crew comes in by (left), clock, coats
      rr(c, WH_DOOR - 150, G - 620, 260, 620, 10); fl(c, '#2a2e34'); rr(c, WH_DOOR - 130, G - 600, 220, 600, 8); fl(c, '#e8d8b0'); circ(c, -400, G - 760, 50); fl(c, '#f4f2ea'); cap(c, -400, G - 760, -400, G - 795, 5, '#1d1d22'); cap(c, -400, G - 760, -378, G - 752, 5, '#1d1d22');
      // floor (wood planks)
      vgrad(c, -3200, G - 6, 8400, 400, [[0, '#8a6a4a'], [1, '#5a4430']]); for (let y = G + 20; y < G + 400; y += 36) cap(c, -3200, y, 5200, y, 2, 'rgba(0,0,0,.15)');
      if (dusk) { c.fillStyle = 'rgba(60,30,60,.25)'; c.fillRect(-3200, -700, 8400, 2000); }
    });
  }
};

// ===================================================================== GREYFORD LOCK (dusk): near wall walkway, the wheel, the control house, gates, far wall, the town on the hill
function shipSide(c, x, y, night, o = {}) { // the Cormorant from the side, bow to the right. x = middle, y = waterline
  c.save(); c.translate(x, y); const hull = mix('#5c6672', '#1c2230', night), top = mix('#e9e5da', '#2a2e3a', night);
  poly(c, [[-1300, -330], [1150, -330], [1420, -420], [1260, 60], [-1250, 60]], hull); c.fillStyle = mix('#9a3a2e', '#2a1414', night); c.fillRect(-1250, 20, 2500, 40);
  for (let i = 0; i < 14; i++) { circ(c, -1100 + i * 170, -200, 16); fl(c, mix('#2a3040', '#0c0e16', night)); }
  label(c, 'CORMORANT', 900, -240, 60, mix('#e9e5da', '#4a4e5a', night), 'center');
  for (let x2 = -1280; x2 < 1180; x2 += 90) cap(c, x2, -330, x2, -440, 5, top); cap(c, -1290, -440, 1190, -440, 7, top);
  rr(c, -1200, -880, 640, 550, 10); fl(c, top); rr(c, -1150, -1040, 480, 170, 10); fl(c, top); for (let k = 0; k < 4; k++) { rr(c, -1120 + k * 110, -1010, 80, 70, 6); fl(c, o.lit && k === 1 ? '#ffe2a0' : night > .5 ? '#141a28' : '#3a4a5a'); }
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { rr(c, -1150 + k * 140, -820 + r * 180, 90, 70, 6); fl(c, night > .5 ? '#141a28' : '#3a4a5a'); }
  cap(c, -900, -1040, -900, -1220, 10, top); rr(c, -400, -760, 160, 430, 16); fl(c, mix('#2a2e34', '#0c0e14', night)); c.fillStyle = mix('#c0392b', '#3a1414', night); c.fillRect(-400, -720, 160, 60);
  c.restore();
}
function townHill(c, t, o) { // the town on the hill behind the far wall (layer coordinates)
  const dusk = o.dusk != null ? o.dusk : .6; c.fillStyle = mix('#7a6a7a', '#2a2438', dusk); c.beginPath(); c.moveTo(1100, 700); c.quadraticCurveTo(2200, 160, 3400, 110); c.lineTo(5200, 80); c.lineTo(5200, 720); c.fill();
  const R = rng(31); const houses = [];
  for (let row = 0; row < 6; row++) for (let i = 0; i < 9; i++) { const hx0 = 1500 + i * 360 + row * 160 + R() * 60, base = 660 - row * 90 - Math.max(0, (hx0 - 1500)) * .05; if (hx0 > 5000) continue; houses.push([hx0, base, 150 + R() * 70, 120 + R() * 60, R()]); }
  houses.sort((a, b) => a[1] - b[1]);
  for (const [hx0, base, w, h, r] of houses) { c.fillStyle = mix(r > .5 ? '#8a7a7e' : '#9a8a78', '#2e2a3a', dusk); c.fillRect(hx0, base - h, w, h); poly(c, [[hx0 - 14, base - h], [hx0 + w / 2, base - h - 60], [hx0 + w + 14, base - h]], mix('#6a4a44', '#241e2a', dusk));
    for (let k = 0; k < 2; k++) { c.fillStyle = '#16141c'; c.fillRect(hx0 + 20 + k * (w - 70), base - h + 26, 30, 38); }
    const di = Math.floor(r * 1000) % 7; const open = o.doors ? o.doors[di] : 0; c.fillStyle = open ? '#050407' : mix('#5a4030', '#1a1418', dusk); c.fillRect(hx0 + w / 2 - 18, base - 60, 36, 60); if (open) { poly(c, [[hx0 + w / 2 + 18, base - 60], [hx0 + w / 2 + 40, base - 66], [hx0 + w / 2 + 40, base + 4], [hx0 + w / 2 + 18, base]], mix('#5a4030', '#1a1418', dusk)); } }
  // the streets zig-zagging down the hill
  c.strokeStyle = mix('#a89a8a', '#3a3444', dusk); c.lineWidth = 18; c.beginPath(); c.moveTo(3900, 180); c.lineTo(2600, 330); c.lineTo(3500, 460); c.lineTo(2300, 600); c.lineTo(2600, 690); c.stroke();
  // church tower
  c.fillStyle = mix('#7a6a6a', '#262230', dusk); c.fillRect(3460, -40, 110, 200); poly(c, [[3450, -40], [3515, -170], [3580, -40]], mix('#5a4a50', '#1e1a26', dusk));
}
const LK_STREET = [[3900, 180], [2600, 330], [3500, 460], [2300, 600], [2600, 690]];
function streetAt(k) { const P = LK_STREET; let tot = 0; const d = []; for (let i = 1; i < P.length; i++) { d.push(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); tot += d[i - 1]; } let r = clamp(k) * tot;
  for (let i = 1; i < P.length; i++) { if (r <= d[i - 1]) { const f = r / d[i - 1]; return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f), Math.sign(P[i][0] - P[i - 1][0])]; } r -= d[i - 1]; } return [...P[P.length - 1], 1]; }
SETS.lock = {
  cx: 1500, ground: x => HG, wideX: 1500, wideY: 470, wideZ: .62, spots: { reveal: [1800, 420, .55], shadows: [[2150, 600]] },
  draw(c, t, cam, o) {
    const G = HG, dusk = o.dusk != null ? o.dusk : .55;
    layer(c, cam, 0, () => { vgrad(c, -400, -200, W + 800, H + 400, [[0, mix('#4a5a8a', '#1a1c3a', dusk)], [.55, mix('#e89a6a', '#5a3a5a', dusk)], [1, mix('#ffd08a', '#a05a4a', dusk)]]);
      glow(c, 400, 700, 700, 'rgba(255,170,100,A)', .5 * (1 - dusk * .7)); circ(c, 400, 720, 70); fl(c, `rgba(255,220,150,${1 - dusk})`);
      const R = rng(4); for (let i = 0; i < 6; i++) { ell(c, R() * W, 80 + R() * 260, 200 + R() * 260, 16 + R() * 12); c.fillStyle = 'rgba(255,190,170,.2)'; c.fill(); } });
    layer(c, cam, .35, () => townHill(c, t, o));
    // Pale running down the streets of the town (layer .35)
    if (o.townPale) layer(c, cam, .35, () => { for (const p of o.townPale) { const [px, py, dir] = streetAt(p.k); paleSmall(c, px, py, 96, t, p.seed, { pose: 'run', flip: dir, ph: t * 12 + p.seed }); } });
    layer(c, cam, .62, () => { // the far wall, its wheel, the far sailors + their boat
      const fy = 640; vgrad(c, -3600, fy - 10, 9000, 160, [[0, mix('#a49a8e', '#4a4652', dusk)], [1, mix('#7a7268', '#2e2a36', dusk)]]); c.fillStyle = mix('#c4baae', '#5a5664', dusk); c.fillRect(-3600, fy - 18, 9000, 14);
      for (let x = -3600; x < 5400; x += 120) cap(c, x, fy - 18, x, fy - 70, 4, mix('#6a5a4a', '#2a2630', dusk)); cap(c, -3600, fy - 70, 5400, fy - 70, 5, mix('#6a5a4a', '#2a2630', dusk));
      const fw = 2350; rr(c, fw - 12, fy - 140, 24, 130, 6); fl(c, '#2a2a30'); c.save(); c.translate(fw, fy - 150); c.rotate(o.wheelA || 0); circ(c, 0, 0, 62); c.lineWidth = 9; c.strokeStyle = '#3a3a42'; c.stroke(); for (let i = 0; i < 6; i++) cap(c, 0, 0, Math.cos(i) * 62, Math.sin(i) * 62, 5, '#3a3a42'); c.restore();
      for (const s of o.farSailors || []) human(c, { kind: 'sailor', x: s.x, y: fy - 16, s: 230, t, pose: s.pose || 'stand', flip: s.flip || -1, seed: s.seed, ph: s.ph, vest: true, reach: s.reach, face: { eye: 'normal', mouth: 'flat', look: [0, 0] } });
      if (o.farBoat != null) { const bx = o.farBoat; poly(c, [[bx - 120, fy + 60], [bx + 120, fy + 60], [bx + 90, fy + 100], [bx - 90, fy + 100]], '#8a5a3a'); }
    });
    layer(c, cam, .8, () => { // the lock water between the walls
      vgrad(c, -3800, 560, 9800, 340, [[0, mix('#8a7a72', '#2a2838', dusk)], [1, mix('#5a4e48', '#16141e', dusk)]]);
      for (let i = 0; i < 40; i++) { const R = rng(i + 8), y = 590 + R() * 280, x = -3600 + ((R() * 9000 + t * 18) % 9000); cap(c, x, y, x + 60 + R() * 80, y, 3, `rgba(255,220,190,${.12 + R() * .15})`); }
    });
    layer(c, cam, .8, () => { // the gates: closed = a steel wall across the chamber; opening = the leaves swing into the walls
      const k = o.gate || 0, gw = lerp(360, 50, eio(k)), gx = LK_GATE * .8 + 192 * 1;
      for (const side of [-1, 1]) { const x0 = side < 0 ? gx - 180 : gx + 180 - gw / 2; rr(c, x0, 520, gw / 2, 360, 6); fl(c, mix('#4a3a34', '#1a1618', dusk)); for (let y = 540; y < 870; y += 60) cap(c, x0 + 6, y, x0 + gw / 2 - 6, y, 5, 'rgba(0,0,0,.3)'); }
      rr(c, gx - 200, 500, 400, 22, 6); fl(c, mix('#6a5a4a', '#24202a', dusk));
    });
    // the ship (between the walls)
    if (o.shipX != null) layer(c, cam, .9, () => { c.save(); c.translate(0, Math.sin(t * 1.2) * 4); shipSide(c, o.shipX, LK_SHIPY - 40, dusk > .7 ? .5 : 0, { lit: o.shipLit });
      if (o.plank) { cap(c, o.shipX + 400, LK_SHIPY - 460, o.shipX + 640, LK_SHIPY + 20, 22, '#8a6a48'); }
      if (o.ladder) { const lx = o.shipX + o.ladder; for (const rx of [lx - 30, lx + 30]) cap(c, rx, LK_SHIPY - 440, rx, LK_SHIPY + 60, 6, '#c9b48a'); for (let y = LK_SHIPY - 420; y < LK_SHIPY + 60; y += 46) cap(c, lx - 30, y, lx + 30, y, 6, '#c9b48a'); }
      for (const s of o.shipSailors || []) human(c, { kind: 'sailor', x: o.shipX + s.dx, y: LK_SHIPY - 330, s: 420, t, pose: 'stand', flip: s.flip || 1, seed: s.seed, vest: true, reach: s.reach, face: { eye: 'wide', mouth: 'open', look: [0, .3] } });
      c.restore(); });
    layer(c, cam, 1, () => { // the near wall: the walkway, railing, sign, wheel, control house
      vgrad(c, -3600, G - 70, 9000, 110, [[0, mix('#c8beb0', '#6a6470', dusk)], [1, mix('#b0a696', '#58525e', dusk)]]); vgrad(c, -3600, G + 40, 9000, 500, [[0, mix('#8a8276', '#3a3644', dusk)], [1, mix('#5a544a', '#1e1c26', dusk)]]);
      for (let x = -3600; x < 5400; x += 400) { cap(c, x, G + 44, x, G + 540, 3, 'rgba(0,0,0,.2)'); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i++) { const R = rng(x + i); circ(c, x + R() * 380, G - 40 + R() * 70, 4 + R() * 4); c.fill(); } }
      for (const bx of [-1400, 200, 1700, 3400]) { rr(c, bx - 30, G - 40, 60, 50, 10); fl(c, '#2e2a30'); }
      // railing along the water side (behind the characters)
      for (let x = -3600; x < 5400; x += 200) cap(c, x, G - 66, x, G - 250, 7, mix('#7a4a34', '#2a1e22', dusk)); cap(c, -3600, G - 250, 5400, G - 250, 8, mix('#8a5a3e', '#30222a', dusk)); cap(c, -3600, G - 160, 5400, G - 160, 6, mix('#8a5a3e', '#30222a', dusk));
      // the sign on the railing
      rr(c, LK_SIGN - 150, G - 360, 300, 150, 10); fl(c, mix('#f2ead8', '#8a8690', dusk)); rr(c, LK_SIGN - 150, G - 360, 300, 46, 10); fl(c, '#2a4a7a'); label(c, 'GREYFORD LOCK', LK_SIGN, G - 336, 26, '#fff', 'center'); label(c, 'NO SWIMMING', LK_SIGN, G - 270, 30, '#b8302a', 'center');
      cap(c, LK_SIGN - 100, G - 214, LK_SIGN - 100, G - 250, 6, '#5a5a5a'); cap(c, LK_SIGN + 100, G - 214, LK_SIGN + 100, G - 250, 6, '#5a5a5a');
      // the control house
      const hx = LK_HOUSE; c.fillStyle = mix('#9a5a44', '#3a2228', dusk); c.fillRect(hx - 260, G - 560, 520, 560); for (let y = G - 540; y < G; y += 28) for (let x = hx - 260 + ((y / 28) % 2) * 30; x < hx + 260; x += 60) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x, y, 56, 3); }
      poly(c, [[hx - 300, G - 560], [hx, G - 720], [hx + 300, G - 560]], mix('#4a3a3e', '#1c1820', dusk)); rr(c, hx - 200, G - 420, 190, 150, 6); fl(c, '#2a2a30'); rr(c, hx - 190, G - 410, 170, 130, 4); fl(c, mix('#6a7480', '#1c2028', dusk));
      c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(hx - 180, G - 400, 40, 110); rr(c, hx + 60, G - 330, 130, 330, 6); fl(c, mix('#3a4a5a', '#141a22', dusk)); circ(c, hx + 166, G - 170, 8); fl(c, '#c9a04a');
      // the big wheel and its gear box
      const wx = LK_WHEEL, wy = G - 270; rr(c, wx - 110, G - 150, 220, 150, 10); fl(c, '#2e2c30'); circ(c, wx - 40, G - 90, 34); fl(c, '#3e3a3e'); circ(c, wx + 46, G - 96, 24); fl(c, '#3e3a3e');
      if (o.oil) { c.fillStyle = `rgba(200,170,60,${.55 * o.oil})`; ell(c, wx, G - 70, 90 * o.oil, 16); c.fill(); for (let i = 0; i < 4; i++) cap(c, wx - 60 + i * 40, G - 150, wx - 60 + i * 40, G - 150 + 70 * o.oil, 6, `rgba(200,170,60,${.6 * o.oil})`); }
      rr(c, wx - 24, wy, 48, G - 150 - wy, 6); fl(c, '#2a2a30');
      c.save(); c.translate(wx, wy); c.rotate(o.wheelA || 0); circ(c, 0, 0, 190); c.lineWidth = 24; c.strokeStyle = '#3a3a42'; c.stroke(); c.lineWidth = 6; c.strokeStyle = 'rgba(160,90,50,.6)'; c.stroke();
      for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; cap(c, 0, 0, Math.cos(an) * 182, Math.sin(an) * 182, 14, '#3a3a42'); cap(c, Math.cos(an) * 190, Math.sin(an) * 190, Math.cos(an) * 236, Math.sin(an) * 236, 13, '#4a4a52'); }
      circ(c, 0, 0, 40); fl(c, '#5a5a62'); c.restore();
      if (o.screech) for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,240,220,${o.screech * (.5 - i * .14)})`; c.lineWidth = 5; c.beginPath(); c.arc(wx, wy, 260 + i * 50, -1, -.2); c.stroke(); c.beginPath(); c.arc(wx, wy, 260 + i * 50, Math.PI + .2, Math.PI + 1); c.stroke(); }
    });
    if (dusk > .6) layer(c, cam, 1, () => { c.fillStyle = `rgba(10,10,40,${(dusk - .6) * .6})`; c.fillRect(-3600, -900, 9000, 2400); });
  }
};

// ===================================================================== deck backgrounds: the coast (cliffs), the river (banks, drowned town, the Pale, the fallen bridge), fog
const SKYP = { day: [[0, '#7aa0c8'], [.7, '#c8d8e0'], [1, '#e8e4d8']], dusk: [[0, '#3a4a7a'], [.55, '#d88a6a'], [1, '#f6c48a']], fognight: [[0, '#0a0e1a'], [1, '#2a3040']], dawngrey: [[0, '#6a7488'], [.6, '#a8a6b0'], [1, '#d8c8b8']] };
function riverWater(c, y0, h, tod, t, flow) { const C = { day: ['#8a7458', '#5a4a38'], dusk: ['#8a6a5a', '#3a2e30'], fognight: ['#1a1e28', '#0a0c12'], dawngrey: ['#7a6e66', '#3e3a3a'] }[tod] || ['#8a7458', '#5a4a38'];
  vgrad(c, -3600, y0, 9800, h, [[0, C[0]], [1, C[1]]]); for (let i = 0; i < 60; i++) { const R = rng(i + 13), y = y0 + 6 + R() * h * .9, x = -3600 + ((R() * 9800 + t * (40 + flow)) % 9800); cap(c, x, y, x + 50 + R() * 90, y, 3, `rgba(255,240,220,${.08 + R() * .12})`); } }
function bankTile(c, i, x, y, tod, kind) { // one 600-px tile of riverbank in layer coordinates
  const R = rng(i * 7 + 3), dark = tod === 'fognight' ? 1 : tod === 'dusk' ? .45 : tod === 'dawngrey' ? .25 : 0;
  const ground = mix('#6a7a4a', '#10141a', dark), tree = mix('#4a6a3a', '#0c1016', dark), tree2 = mix('#3a5a32', '#0a0e14', dark);
  c.fillStyle = ground; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30 - R() * 10); c.lineTo(x + 600, y - 30 - R() * 10); c.lineTo(x + 600, y); c.fill();
  if (kind === 'cliff') { c.fillStyle = mix('#8a8a8e', '#1a1c22', dark); c.beginPath(); c.moveTo(x - 2, y); const h1 = 260 + R() * 160, h2 = 260 + R() * 160; c.lineTo(x - 2, y - h1); c.lineTo(x + 200, y - h1 - 40 * R()); c.lineTo(x + 420, y - h2); c.lineTo(x + 602, y - h2 + 20); c.lineTo(x + 602, y); c.fill();
    c.fillStyle = mix('#6a6a70', '#121418', dark); for (let k = 0; k < 4; k++) c.fillRect(x + R() * 560, y - 220 * R() - 40, 8, 80 + R() * 80); c.fillStyle = tree2; c.fillRect(x - 2, y - Math.min(h1, h2) - 8, 604, 22); return; }
  for (let k = 0; k < 5; k++) { const tx = x + 40 + k * 120 + R() * 40, th = 120 + R() * 110; cap(c, tx, y - 30, tx, y - th * .5, 10, mix('#4a3a2a', '#0a0a0e', dark)); circ(c, tx, y - th * .7, 50 + R() * 30); fl(c, k % 2 ? tree : tree2); circ(c, tx + 30, y - th * .55, 40 + R() * 20); fl(c, tree2); }
}
function drownedHouse(c, x, y, R, tod, waterY) { const dark = tod === 'dusk' ? .4 : tod === 'fognight' ? 1 : 0, w = 220 + R() * 80, h = 260 + R() * 80;
  c.fillStyle = mix(R() > .5 ? '#b8a890' : '#a89888', '#1a1c24', dark); c.fillRect(x, y - h, w, h); poly(c, [[x - 20, y - h], [x + w / 2, y - h - 110], [x + w + 20, y - h]], mix('#7a4a3e', '#16141c', dark));
  for (let k = 0; k < 2; k++) { c.fillStyle = '#1a1c22'; c.fillRect(x + 30 + k * (w - 100), y - h + 50, 40, 50); c.fillRect(x + 30 + k * (w - 100), y - h + 150, 40, 50); } }
function riverBG(c, t, cam, o) { // called between the sea and the ship. o.river: {tod, dist, town:[a,b], bridge, sway, fog}
  const r = o.river, tod = r.tod || 'day', d = r.dist || 0;
  layer(c, cam, 0, () => { vgrad(c, -400, -200, W + 800, H + 400, SKYP[tod] || SKYP.day); if (tod === 'dusk') { glow(c, 1500, 640, 800, 'rgba(255,170,100,A)', .55); circ(c, 1500, 660, 70); fl(c, '#ffd8a0'); }
    if (tod === 'fognight') { const R = rng(3); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.05 + R() * .15})`; c.fillRect(R() * W, R() * 400, 2, 2); } } });
  layer(c, cam, .18, () => { const off = d * .4, y = 640; riverWater(c, y - 8, 500, tod, t, 0); const i0 = Math.floor((-3600 - off) / 600) - 1;
    const m = r.mouthAt; for (let i = i0; i < i0 + 18; i++) { const x = i * 600 + off;
      if (m != null && x > m - 100 && x < m + 700) { // the river mouth: a gap in the cliffs, low green hills far away, brown water running inland
        c.fillStyle = mix('#8a9a7a', '#2a2e34', tod === 'dusk' ? .4 : 0); c.beginPath(); c.moveTo(x, y - 6); for (let k = 0; k <= 6; k++) c.lineTo(x + k * 100, y - 40 - 26 * Math.sin((x + k * 100) * .004) ** 2); c.lineTo(x + 600, y - 6); c.fill();
        c.fillStyle = 'rgba(120,96,64,.55)'; c.fillRect(x, y - 8, 600, 12); continue; }
      bankTile(c, i, x, y, tod, r.coast ? 'cliff' : 'trees'); } });
  layer(c, cam, .3, () => { // drowned town, the Pale in the shallows, the fallen bridge (positions in "river metres")
    const off = d * .7, wy = 590, R0 = rng(77);
    if (r.town) { const [a, b] = r.town; for (let i = 0; i < 14; i++) { const R = rng(i + 50), hx0 = a + i * ((b - a) / 14) + off; if (hx0 < cam.x * .3 + 960 * .7 - 2400 || hx0 > cam.x * .3 + 960 * .7 + 2400) continue;
        if (i === 6) { c.fillStyle = mix('#9a8e82', '#20222a', tod === 'dusk' ? .4 : 0); c.fillRect(hx0, wy - 520, 140, 520); poly(c, [[hx0 - 10, wy - 520], [hx0 + 70, wy - 700], [hx0 + 150, wy - 520]], '#5a4a4e'); circ(c, hx0 + 70, wy - 420, 30); fl(c, '#e8e0cc'); continue; }
        if (i === 9) { rr(c, hx0, wy - 150, 420, 150, 18); fl(c, '#d8a830'); for (let k = 0; k < 6; k++) { rr(c, hx0 + 20 + k * 66, wy - 130, 50, 50, 6); fl(c, '#2a3a4a'); } cap(c, hx0 + 420, wy - 120, hx0 + 450, wy - 140, 8, '#1d1d22'); rr(c, hx0 + 440, wy - 160, 26, 40, 4); fl(c, '#1d1d22'); continue; }
        drownedHouse(c, hx0, wy + 40, R, tod, wy); }
      // the Pale standing in the water (waist deep), swaying with the knocks
      for (let i = 0; i < 16; i++) { const R = rng(i + 140), px = a + 300 + i * ((b - a - 600) / 16) + R() * 80 + off, py = wy + 40 + R() * 40, sw = (r.sway || 0) * Math.sin(t * 2.1 + i * .3) * .14;
        if (px < cam.x * .3 + 672 - 2400 || px > cam.x * .3 + 672 + 2400) continue;
        const PS = 180, k = PS / 300; c.save(); c.beginPath(); c.rect(px - 120, py - 460 * k, 240, (460 - 78) * k); c.clip(); c.translate(px, py); c.rotate(sw); paleSmall(c, 0, 0, PS, t, i + 3, { flip: r.lookHold ? 1 : (i % 2 ? 1 : -1), tilt: 0 }); c.restore();
        c.fillStyle = 'rgba(255,240,220,.3)'; ell(c, px, py - 78 * k, 52 * k, 5); c.fill(); c.fillStyle = 'rgba(255,240,220,.15)'; ell(c, px, py - 74 * k, 80 * k, 4); c.fill(); } }
    if (r.bridge != null) { const bx = r.bridge + off; c.fillStyle = mix('#9a9690', '#2a2a30', tod === 'dusk' ? .4 : 0);
      for (const sx of [-1, 1]) { c.fillRect(bx + sx * 520 - 60, wy - 420, 120, 460); poly(c, [[bx + sx * 1400, wy - 430], [bx + sx * 520, wy - 430], [bx + sx * 380, wy - 360 + (sx > 0 ? 40 : -20)], [bx + sx * 380, wy - 320], [bx + sx * 1400, wy - 330]], null); c.fill(); }
      poly(c, [[bx - 380, wy - 330], [bx - 240, wy - 80], [bx - 100, wy - 40], [bx - 260, wy - 300]], mix('#8a8680', '#222228', .3)); poly(c, [[bx + 380, wy - 360], [bx + 200, wy - 60], [bx + 80, wy - 30], [bx + 260, wy - 330]], mix('#8a8680', '#222228', .3));
      for (let k = -1400; k < 1400; k += 70) if (Math.abs(k) > 400) cap(c, bx + k, wy - 430, bx + k, wy - 480, 5, '#6a6660'); }
  });
  if (r.near) layer(c, cam, .55, () => { const off = d * 1.0, wy = 760; for (let i = -3; i < 6; i++) { const R = rng(i + 400), x = i * 1400 + (off % 1400); c.fillStyle = 'rgba(40,30,20,.35)'; cap(c, x, wy, x + 300, wy - 30, 16, 'rgba(60,40,30,.5)'); } });
  if (r.fog) layer(c, cam, .4, () => { for (let i = 0; i < 10; i++) { const R = rng(i + 40), x = ((R() * 5600 + t * (10 + R() * 14)) % 5600) - 2800 + cam.x * .4; ell(c, x, 560 + R() * 260, 800 + R() * 700, 90 + R() * 70); c.fillStyle = `rgba(150,160,180,${r.fog * (.25 + R() * .25)})`; c.fill(); } });
}
