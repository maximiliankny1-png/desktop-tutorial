// ---------- SILENT NIGHT: winter helpers + new sets (snowfield, shop = Ridley's gas station, wall = top of Haven's wall at night) ----------
// Conventions as before: ground y HG = 880, a person ~520 tall, every set drawn x -3000..6000 so no camera runs off it.
const SNOW = '#eef3f8', SNOW2 = '#d6e0ec', SNOWSH = '#b9c7da';
function snowCap(c, x0, x1, y, th = 14, col = SNOW) { // a soft white cap on a horizontal surface (left/right ends rounded)
  rr(c, x0 - th * .3, y - th, x1 - x0 + th * .6, th + 3, th * .6); fl(c, col); }
function snowBank(c, x0, x1, y, h, seed, col = SNOW) { // rolling snow surface from y (top) down
  const R = rng(seed); c.beginPath(); c.moveTo(x0, y + h); c.lineTo(x0, y); for (let x = x0; x <= x1; x += 80) c.lineTo(x, y - Math.sin(x * .004 + seed) * 10 - R() * 6); c.lineTo(x1, y + h); c.closePath(); fl(c, col); }
function bareTree(c, x, y, h, col, seed, snow = 1) { // a winter tree: trunk + forked branches, snow along the tops
  const R = rng(seed); cap(c, x, y, x, y - h * .55, h * .05, col);
  const br = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; cap(c, x0, y0, x1, y1, w, col); if (snow) cap(c, x0, y0 - w * .4, x1, y1 - w * .4, w * .45, `rgba(240,245,250,${.8 * snow})`);
    if (d > 0) { br(x1, y1, a - .45 - R() * .2, l * .68, w * .62, d - 1); br(x1, y1, a + .4 + R() * .2, l * .66, w * .6, d - 1); } };
  br(x, y - h * .5, -Math.PI / 2 - .5, h * .3, h * .03, 3); br(x, y - h * .5, -Math.PI / 2 + .45, h * .32, h * .03, 3); br(x, y - h * .55, -Math.PI / 2, h * .34, h * .032, 3); }
function snowPine(c, x, y, h, col, snow = 1) { pine(c, x, y, h, col); if (snow <= 0) return; c.save(); c.globalAlpha = snow; const sc = [[.97, .14], [.62, .26], [.36, .34]];
  for (const [fy, fw] of sc) { poly(c, [[x, y - h * fy], [x + h * fw, y - h * (fy - .2)], [x + h * fw * .55, y - h * (fy - .17)], [x, y - h * (fy - .06)], [x - h * fw * .55, y - h * (fy - .17)], [x - h * fw, y - h * (fy - .2)]], SNOW); } c.restore(); }
function fencePost(c, x, y, h, col = '#5a4a3e') { rr(c, x - 7, y - h, 14, h, 3); fl(c, col); snowCap(c, x - 9, x + 9, y - h, 10); }
function buriedCar(c, x, y, col, seed) { const R = rng(seed); // just the roof and the top of the windows sticking out of a drift
  rr(c, x - 150, y - 110, 300, 90, 34); fl(c, col); rr(c, x - 120, y - 100, 110, 50, 12); fl(c, '#3a4656'); rr(c, x + 10, y - 100, 110, 50, 12); fl(c, '#3a4656');
  snowBank(c, x - 260, x + 260, y - 40 - R() * 10, 60, seed, SNOW); ell(c, x, y - 112, 150, 22); fl(c, SNOW); }
function lightString(c, x0, y0, x1, y1, sag, t, n, on = 1, seed = 0) { // a string of Christmas bulbs (red, green, gold, blue), slowly twinkling
  c.strokeStyle = '#1e2a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke();
  const COL = ['#ff4a3a', '#46d46a', '#ffc83a', '#4aa8ff']; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(lerp(x0, (x0 + x1) / 2, u), lerp((x0 + x1) / 2, x1, u), u), y = lerp(lerp(y0, (y0 + y1) / 2 + sag * 2, u), lerp((y0 + y1) / 2 + sag * 2, y1, u), u) + 8;
    const col = COL[(i + seed) % 4], tw = on * (.75 + .25 * Math.sin(t * 2.2 + i * 1.7 + seed)); ell(c, x, y, 6, 9); fl(c, on > .05 ? col : '#3a3a3e'); if (tw > .05) glow(c, x, y, 34, col === '#ff4a3a' ? 'rgba(255,80,60,A)' : col === '#46d46a' ? 'rgba(80,230,110,A)' : col === '#ffc83a' ? 'rgba(255,210,90,A)' : 'rgba(90,170,255,A)', .55 * tw); } }

// ===================================================================== SNOWFIELD: the buried road to Haven
const SF_SIGN = 3350, SF_BAUBLE = 1950, SF_SHIP = -1700;
SETS.snowfield = {
  cx: 900, ground: x => HG, wideX: 900, wideY: 540, wideZ: .6, spots: { reveal: [900, 520, .6], shadows: [[1200, 600]] },
  draw(c, t, cam, o) {
    const G = HG, dusk = o.dusk || 0, sky = (a, b) => mix(a, b, dusk);
    layer(c, cam, 0, () => { vgrad(c, -400, -200, W + 800, H + 400, [[0, sky('#9aa4b4', '#6a6a82')], [.6, sky('#c4ccd6', '#a49aa6')], [1, sky('#dde2e8', '#c8b8b8')]]); });
    layer(c, cam, .08, () => { const r = visRange(cam, .08); c.fillStyle = sky('#cdd5df', '#a8a4b4'); c.beginPath(); c.moveTo(r[0] - 200, 1200); for (let x = r[0] - 200; x <= r[1] + 200; x += 40) c.lineTo(x, 560 - 70 * Math.sin(x * .0016) ** 2 - 30 * Math.sin(x * .005)); c.lineTo(r[1] + 200, 1200); c.fill();
      tiles(0, 70, r, (n, x) => { if (hash(n, 4) < .55) snowPine(c, x + hash(n) * 40, 600 + hash(n, 2) * 10, 70 + hash(n, 3) * 40, sky('#7a8a92', '#6a6a7a'), .8); }); });
    layer(c, cam, .22, () => { const r = visRange(cam, .22); c.fillStyle = sky('#e2e8ef', '#c8c0c8'); c.fillRect(r[0] - 200, 640, r[1] - r[0] + 400, 600);
      // the frozen river and the Cormorant far behind, at the start of the road
      if (r[0] < SF_SHIP * .22 + 900) { const sx = SF_SHIP * .22 + 400; c.fillStyle = '#c8d4e0'; c.fillRect(sx - 900, 668, 1500, 26); c.save(); c.translate(sx, 676); c.scale(.32, .32); shipSide(c, 0, 0, 0); c.restore(); snowCap(c, sx - 280, sx + 300, 640, 8); }
      tiles(0, 260, r, (n, x) => { if (hash(n, 8) < .5) bareTree(c, x + hash(n) * 120, 668, 110 + hash(n, 1) * 70, sky('#5a5652', '#4a4450'), n, .8); }); });
    layer(c, cam, .5, () => { const r = visRange(cam, .5); c.fillStyle = sky('#eaeef3', '#d6ccd2'); c.fillRect(r[0] - 200, 730, r[1] - r[0] + 400, 600);
      // field fences half buried, a couple of car roofs, a leaning power line
      tiles(0, 120, r, (n, x) => { fencePost(c, x, 790, 70 + hash(n) * 10); }); cap(c, r[0] - 200, 752, r[1] + 200, 752, 3, 'rgba(90,80,70,.6)');
      tiles(0, 900, r, (n, x) => { if (hash(n, 6) < .45) buriedCar(c, x + 300, 800, ['#6a7a8a', '#8a4a3a', '#5a6a5a', '#7a6a8a'][Math.abs(n) % 4], n); if (hash(n, 9) < .5) { cap(c, x + 600, 800, x + 620, 520, 10, '#4a4038'); cap(c, x + 560, 540, x + 680, 540, 7, '#4a4038'); } }); });
    layer(c, cam, 1, () => { // the road: smooth snow, a darker rut, drifts at the edges, signposts
      vgrad(c, -3200, G - 30, 9400, 700, [[0, SNOW], [.4, SNOW2], [1, SNOWSH]]); snowBank(c, -3200, 6200, G - 40, 50, 3, '#f4f7fa');
      c.fillStyle = 'rgba(150,165,185,.35)'; c.fillRect(-3200, G + 40, 9400, 14); c.fillRect(-3200, G + 110, 9400, 10);
      for (let x = -3000; x < 6000; x += 1500) { cap(c, x, G - 10, x, G - 230, 10, '#6a6a6a'); rr(c, x - 60, G - 300, 120, 80, 8); fl(c, '#c8b040'); snowCap(c, x - 62, x + 62, G - 300, 12); }
      if (o.prints) bareFootprints(c, 1250, 5200, G + 70, o.prints);
      if (o.bauble) { circ(c, SF_BAUBLE, G + 40, 16); fl(c, '#d02a2a'); circ(c, SF_BAUBLE - 5, G + 35, 5); fl(c, 'rgba(255,255,255,.7)'); rr(c, SF_BAUBLE - 5, G + 20, 10, 8, 2); fl(c, '#c8b040'); snowBank(c, SF_BAUBLE - 40, SF_BAUBLE + 40, G + 48, 20, 5); }
      // Ridley's sign: a wooden reindeer with one antler + the board
      { const x = SF_SIGN; cap(c, x - 160, G, x - 160, G - 330, 16, '#5a4030'); cap(c, x + 160, G, x + 160, G - 330, 16, '#5a4030'); rr(c, x - 230, G - 430, 460, 130, 10); fl(c, '#8a2a24'); rr(c, x - 214, G - 418, 428, 106, 8); fl(c, '#f2e6c8');
        label(c, "RIDLEY'S", x, G - 390, 36, '#8a2a24', 'center'); label(c, 'CHRISTMAS TREES & GAS', x, G - 352, 22, '#2a4a3a', 'center'); label(c, 'OPEN EVERY DAY', x, G - 324, 18, '#5a4a3e', 'center'); snowCap(c, x - 232, x + 232, G - 430, 16);
        const rx = x + 330; rr(c, rx - 70, G - 210, 140, 80, 30); fl(c, '#9a6a44'); for (const lx of [-50, -20, 30, 55]) cap(c, rx + lx, G - 150, rx + lx, G - 20, 12, '#8a5a38'); cap(c, rx + 60, G - 190, rx + 100, G - 270, 22, '#9a6a44'); ell(c, rx + 118, G - 282, 40, 26, .3); fl(c, '#9a6a44'); circ(c, rx + 150, G - 278, 9); fl(c, '#c8302a');
        cap(c, rx + 100, G - 300, rx + 90, G - 360, 6, '#6a4a30'); cap(c, rx + 92, G - 340, rx + 70, G - 362, 5, '#6a4a30'); cap(c, rx + 95, G - 330, rx + 118, G - 352, 5, '#6a4a30'); snowCap(c, rx - 70, rx + 70, G - 210, 12); }
      // the little road off between the pines (towards Ridley's)
      for (let i = 0; i < 6; i++) { const x = SF_SIGN + 500 + i * 160; snowPine(c, x, G - 20, 520 + hash(i) * 120, '#2e4a3a', 1); } });
  } };
function bareFootprints(c, x0, x1, y, k) { const n = Math.floor((x1 - x0) / 46); for (let i = 0; i < n; i++) { const R = rng(i + 900), f = i / n; if (f > k) break; const x = x0 + i * 46 + (R() - .5) * 20, yy = y + (R() - .5) * 70 + (i % 2) * 18;
  ell(c, x, yy, 15, 6, 0); c.fillStyle = 'rgba(120,135,160,.55)'; c.fill(); for (let tdx = 0; tdx < 4; tdx++) { circ(c, x + 14 + tdx * 3, yy - 6 + tdx * 3, 2.6); c.fill(); } } }

// ===================================================================== SHOP: Ridley's Christmas Trees & Gas (forecourt + the shop as a cutaway)
const SH_DOOR = 1450, SH_COUNTER = [2450, 2850], SH_RADIO = 2760, SH_BOX = 2440, SH_SHELF = 2060, SH_BISC = 1870;
SETS.shop = {
  cx: 1200, ground: x => HG, wideX: 1100, wideY: 540, wideZ: .6, spots: { reveal: [1100, 520, .6], shadows: [[1200, 600]] },
  draw(c, t, cam, o) {
    const G = HG;
    layer(c, cam, 0, () => { vgrad(c, -400, -200, W + 800, H + 400, [[0, '#8e98a8'], [.7, '#c2c8d0'], [1, '#d8dce2']]); });
    layer(c, cam, .25, () => { const r = visRange(cam, .25); c.fillStyle = '#dfe5ec'; c.fillRect(r[0] - 200, 650, r[1] - r[0] + 400, 600); tiles(0, 90, r, (n, x) => { snowPine(c, x + hash(n) * 50, 690, 220 + hash(n, 2) * 90, '#3e5446', .9); }); });
    layer(c, cam, .55, () => { const r = visRange(cam, .55); tiles(0, 150, r, (n, x) => { snowPine(c, x + hash(n, 3) * 60, 800, 560 + hash(n, 4) * 220, '#2c4636', 1); }); }); // the wild Christmas-tree field, three times too tall
    layer(c, cam, 1, () => {
      vgrad(c, -3200, G - 20, 9400, 700, [[0, SNOW], [1, SNOWSH]]);
      // forecourt canopy + pumps
      for (const px of [-900, 200]) cap(c, px, G, px, G - 760, 26, '#c8ccd2'); rr(c, -1300, G - 830, 1900, 90, 10); fl(c, '#c03a2e'); c.fillStyle = '#f2f2f2'; c.fillRect(-1300, G - 770, 1900, 14); snowCap(c, -1300, 600, G - 830, 30);
      label(c, "RIDLEY'S", -350, G - 795, 44, '#fff', 'center'); lightString(c, -1300, G - 740, 600, G - 740, 30, t, 22, o.lightsOn || 0, 1);
      for (const px of [-650, -150]) { rr(c, px - 60, G - 300, 120, 300, 14); fl(c, '#d8d0b8'); rr(c, px - 40, G - 270, 80, 70, 8); fl(c, '#3a4048'); rr(c, px + 60, G - 220, 20, 120, 6); fl(c, '#2a2a2e'); snowCap(c, px - 62, px + 62, G - 300, 12); snowBank(c, px - 90, px + 90, G - 20, 30, px); }
      // the shop: back wall, roof with the plastic Santa, the front cut away so we see in
      const x0 = SH_DOOR, x1 = 3300, top = G - 720; vgrad(c, x0, top, x1 - x0, G - top, [[0, '#6a5a4e'], [1, '#4a3e36']]);
      for (let x = x0 + 40; x < x1; x += 60) cap(c, x, top + 10, x, G, 2, 'rgba(0,0,0,.12)');
      // window in the back wall (snowy light), tinsel, a wreath
      rr(c, 2950, G - 560, 280, 200, 8); fl(c, '#c8d4e2'); cap(c, 3090, G - 560, 3090, G - 360, 6, '#3a3028'); c.save(); c.globalCompositeOperation = 'screen'; poly(c, [[2950, G - 560], [3230, G - 560], [3000, G], [2600, G]], 'rgba(220,230,255,.1)'); c.restore();
      for (let i = 0; i < 8; i++) { const ax = x0 + 80 + i * 220; c.strokeStyle = i % 2 ? '#c8b040' : '#b8302a'; c.lineWidth = 8; c.beginPath(); c.moveTo(ax, G - 640); c.quadraticCurveTo(ax + 110, G - 590, ax + 220, G - 640); c.stroke(); }
      circ(c, 2600, G - 520, 54); c.lineWidth = 22; c.strokeStyle = '#2a5a3a'; c.stroke(); circ(c, 2600, G - 470, 10); fl(c, '#c8302a');
      // shelves: candles (left), dog biscuits (low)
      for (const sy of [G - 420, G - 270]) { rr(c, 1700, sy, 520, 16, 3); fl(c, '#7a5a40'); } for (let i = 0; i < 7; i++) { rr(c, 1720 + i * 70, G - 470, 40, 50, 4); fl(c, '#d8cdb0'); } for (let i = 0; i < 5; i++) { if (o.candlesTaken && i > 1) continue; rr(c, 1730 + i * 90, G - 320, 60, 50, 6); fl(c, '#e8e0c8'); cap(c, 1760 + i * 90, G - 320, 1760 + i * 90, G - 334, 3, '#2a2a2a'); }
      rr(c, 1790, G - 100, 140, 100, 8); fl(c, '#b8862a'); label(c, 'DOG', 1860, G - 62, 26, '#fff', 'center'); if (!o.biscTaken) { rr(c, SH_BISC - 26, G - 128, 52, 22, 10); fl(c, '#c89a58'); }
      // the box of lights on the floor in front of the counter
      if (!o.boxTaken) { rr(c, SH_BOX - 70, G - 90, 140, 90, 6); fl(c, '#a87a4a'); rr(c, SH_BOX - 74, G - 96, 148, 16, 4); fl(c, '#8a6038'); label(c, 'XMAS LIGHTS', SH_BOX, G - 50, 18, '#3a2a1a', 'center'); if (o.boxOpen) for (let i = 0; i < 5; i++) { ell(c, SH_BOX - 50 + i * 25, G - 98, 7, 10); fl(c, ['#ff4a3a', '#46d46a', '#ffc83a', '#4aa8ff'][i % 4]); } }
      // roof + plastic Santa
      rr(c, x0 - 40, top - 40, x1 - x0 + 80, 50, 6); fl(c, '#5a3a30'); snowCap(c, x0 - 40, x1 + 40, top - 40, 34);
      { const sx = 2100, sy = top - 74; rr(c, sx - 60, sy - 160, 120, 150, 40); fl(c, '#e8a0a0'); circ(c, sx, sy - 200, 44); fl(c, '#f2d8c8'); ell(c, sx, sy - 172, 40, 30); fl(c, '#f4f0ea'); poly(c, [[sx - 46, sy - 220], [sx + 46, sy - 220], [sx + 20, sy - 280], [sx + 40, sy - 290]], '#e8a0a0'); circ(c, sx + 40, sy - 290, 12); fl(c, '#fff'); snowCap(c, sx - 46, sx + 30, sy - 222, 12); rr(c, sx - 62, sy - 70, 124, 18, 4); fl(c, '#2a2a2e'); }
      // the door frame (left edge of the cutaway)
      rr(c, x0 - 30, top, 60, G - top, 4); fl(c, '#3a2e26'); rr(c, x0 - 40, top, 30, G - top, 4); fl(c, '#c8b8a0'); snowBank(c, x0 - 140, x0 + 10, G - 30, 40, 2);
      // dust in the light
      c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 20; i++) { const R = rng(i + 30), x = 1600 + R() * 1500, y = G - 600 + ((R() * 500 + t * 10) % 520); circ(c, x, y, 2); fl(c, 'rgba(255,240,210,.35)'); } c.restore();
    });
  },
  front(c, t, cam, o) { layer(c, cam, 1, () => { const G = HG; // the counter is in front of people standing behind it
      const [a, b] = SH_COUNTER; rr(c, a, G - 330, b - a, 330, 8); fl(c, '#8a6a4a'); rr(c, a - 10, G - 340, b - a + 20, 26, 6); fl(c, '#6a4a32'); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(a + 20, G - 300, b - a - 40, 6);
      // the wind-up radio on the counter
      const rx = SH_RADIO; rr(c, rx - 90, G - 470, 180, 130, 16); fl(c, '#3a4a5a'); circ(c, rx - 30, G - 405, 40); fl(c, '#22282e'); rr(c, rx + 20, G - 440, 50, 26, 4); fl(c, o.radioOn ? '#a8e0a0' : '#2a3a2e'); cap(c, rx + 92, G - 420, rx + 118, G - 420 + Math.sin(o.crank || 0) * 30, 8, '#8a8a90'); cap(c, rx + 40, G - 470, rx + 70, G - 540, 4, '#8a8a90'); }); } };

// ===================================================================== WALL: the top of Haven's wall at night; the Returned below in the snow
const WL_EDGE = 2350, WL_GATE = 2760, WL_STAIRS = -900;
function wallCrowd(o) { if (wallCrowd._c) return wallCrowd._c; const out = []; // rows of the Returned, back (small) to front (bigger), in layer .45 coordinates
  for (let r = 0; r < 6; r++) for (let i = 0; i < 26; i++) { const R = rng(r * 40 + i + 7), y = 720 + r * 34, s = 120 + r * 26; out.push({ x: -1800 + i * 240 + (r % 2) * 110 + R() * 60, y, s, seed: r * 31 + i, sitDelay: R() * 6 + r * .5 }); }
  return (wallCrowd._c = out.sort((a, b) => a.y - b.y)); }
function snowHat(c, x, y, s, flip = 1) { ell(c, x + .02 * s * flip, y - .9 * s, .085 * s, .03 * s); fl(c, SNOW); ell(c, x - .02 * s * flip, y - .64 * s, .1 * s, .022 * s); fl(c, 'rgba(240,245,250,.9)'); }
SETS.wall = {
  cx: 900, ground: x => HG, wideX: 1100, wideY: 520, wideZ: .55, spots: { reveal: [1100, 520, .55], shadows: [[1200, 600]] },
  draw(c, t, cam, o) {
    const G = HG, flood = o.flood != null ? o.flood : 1, d = o.day != null ? o.day : 0, nm = (n, dy) => mix(n, dy, d);
    layer(c, cam, 0, () => { vgrad(c, -400, -200, W + 800, H + 400, [[0, nm('#070a18', d > .6 ? '#8ab0d8' : '#6a6a8a')], [.6, nm('#141a30', d > .6 ? '#d0dcea' : '#c89a9a')], [1, nm('#2a2e44', d > .6 ? '#eef0f2' : '#e8c0a0')]]); if (d < .5) { const R = rng(9); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${(.1 + R() * .3) * (1 - d * 2)})`; c.fillRect(R() * W, R() * 420, 2, 2); } } });
    layer(c, cam, .12, () => { const r = visRange(cam, .12); c.fillStyle = nm('#2a3048', '#9aa6ba'); c.beginPath(); c.moveTo(r[0] - 200, 1200); for (let x = r[0] - 200; x <= r[1] + 200; x += 40) c.lineTo(x, 520 - 50 * Math.sin(x * .002) ** 2); c.lineTo(r[1] + 200, 1200); c.fill();
      tiles(0, 60, r, (n, x) => { if (hash(n) < .7) snowPine(c, x, 560 + hash(n, 1) * 14, 60 + hash(n, 2) * 40, '#141a28', .5); }); });
    layer(c, cam, .45, () => { // the snowy slope outside the wall, lit by the floodlights; the Returned in rows
      const r = visRange(cam, .45); vgrad(c, r[0] - 300, 640, r[1] - r[0] + 600, 700, [[0, nm('#3a4258', '#c8d2e2')], [.3, nm('#8a96ae', '#e8eef4')], [1, nm('#c8d2e2', '#f4f7fa')]]);
      c.save(); c.globalCompositeOperation = 'screen'; for (const fx of [-600, 900, 2400]) glow(c, fx, 860, 900, 'rgba(230,235,255,A)', .35 * flood); c.restore();
      if (o.hollows) for (const p of wallCrowd(o)) { ell(c, p.x, p.y - 4, p.s * .22, p.s * .05); c.fillStyle = 'rgba(90,100,130,.4)'; c.fill(); }
      if (o.crowd) for (const p of wallCrowd(o)) { const sit = clamp((o.sitK || 0) * 7 - p.sitDelay), up = o.lookUp != null ? o.lookUp : 1;
        paleFig(c, { x: p.x, y: p.y, s: p.s, t, pose: sit > .5 ? 'sit' : 'stand', seed: p.seed, flip: p.x < 1200 ? 1 : -1, headTilt: sit > .5 ? 0 : 0, face: { eye: 'normal', mouth: o.sing && (Math.sin(t * 2 + p.seed) > -.2) ? 'open' : 'flat', look: [0, -.6 * up] } });
        snowHat(c, p.x, p.y - (sit > .5 ? p.s * .3 : 0), p.s, p.x < 1200 ? 1 : -1); }
      // the gate below (seen from above, to the right of the wall's corner) with its lamp, and Tomas in front of it
      const gx = WL_GATE * .45 + 960 * .55 - 120; rr(c, gx - 220, 520, 440, 360, 10); fl(c, '#3a3e4a'); rr(c, gx - 190, 560, 380, 320, 6); fl(c, '#4a5060'); cap(c, gx, 560, gx, 880, 8, '#2a2e38'); for (let y = 600; y < 880; y += 60) cap(c, gx - 190, y, gx + 190, y, 4, '#3a3e4a');
      snowCap(c, gx - 224, gx + 224, 520, 18); circ(c, gx + 260, 540, 18); fl(c, '#ffe8b0'); glow(c, gx + 260, 540, 260, GL_AMBER, .5);
      if (o.tomas) { const sit = o.tomasSit || 0; paleFig(c, { x: gx - 60, y: 900, s: 330, t, pose: sit > .5 ? 'sit' : 'stand', seed: 7, flip: -1, top: ['#d8702a', '#b85a20'], reach: o.knock > .05 ? [gx - 200, 760 - o.knock * 40] : null, face: { eye: 'normal', mouth: o.tomasTalk ? 'open' : 'flat', look: [0, -.8] } });
        const s = 330, hx = gx - 60 - .1 * s, hy = 900 - (sit > .5 ? .3 * s : 0) - .57 * s; c.fillStyle = '#a8442a'; ell(c, hx - .02 * s, hy + .185 * s, .085 * s, .05 * s, .35); c.fill(); snowHat(c, gx - 60, 900 - (sit > .5 ? .3 * s : 0), s, -1);
        if (o.knock > .05) for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,240,230,${o.knock * (.5 - i * .14)})`; c.lineWidth = 5; c.beginPath(); c.arc(gx - 200, 760, 30 + i * 24, Math.PI * .5, Math.PI * 1.5); c.stroke(); } }
      if (o.hat) { rr(c, gx - 40, 870, 80, 36, 14); fl(c, '#8a3a2a'); rr(c, gx - 44, 896, 88, 12, 6); fl(c, '#6a2a1e'); } });
    layer(c, cam, 1, () => { // the walkway on top of the wall: far parapet behind the people, floodlight masts, lights, the stairs down at the left
      c.fillStyle = nm('#4a4e5a', '#8a909c'); c.fillRect(-3200, G - 190, WL_EDGE + 3200, 190); c.fillStyle = nm('#3a3e48', '#7a808c'); c.fillRect(-3200, G - 196, WL_EDGE + 3200, 12); snowCap(c, -3200, WL_EDGE, G - 196, 22);
      for (let x = -3000; x < WL_EDGE; x += 300) cap(c, x, G - 186, x, G, 2, 'rgba(0,0,0,.18)');
      lightString(c, -3200, G - 230, -1200, G - 230, 14, t, 24, o.lights != null ? o.lights : 1, 0); lightString(c, -1200, G - 230, 800, G - 230, 14, t, 24, o.lights != null ? o.lights : 1, 2); lightString(c, 800, G - 230, WL_EDGE, G - 230, 14, t, 18, o.lights != null ? o.lights : 1, 1);
      for (const fx of [-1500, 600]) { cap(c, fx, G - 190, fx, G - 980, 18, '#5a5e68'); rr(c, fx - 90, G - 1040, 180, 70, 10); fl(c, '#2a2e36'); for (let k = 0; k < 3; k++) { rr(c, fx - 74 + k * 54, G - 1030, 42, 50, 6); fl(c, flood > .1 ? '#fff8e0' : '#3a3e48'); } if (flood > .1) glow(c, fx, G - 1000, 320, GL_WHITE, .5 * flood); }
      // the wall's corner and the drop to the gate
      c.fillStyle = '#3a3e48'; c.fillRect(WL_EDGE, G - 196, 60, 1200); snowCap(c, WL_EDGE - 10, WL_EDGE + 70, G - 196, 20);
      // walkway floor (snowy) and the stairs going down at the left
      vgrad(c, -3200, G - 4, WL_EDGE + 3260, 260, [[0, nm(SNOW2, SNOW)], [1, nm('#9aa6ba', SNOWSH)]]); snowBank(c, -3200, WL_EDGE + 60, G - 8, 20, 7, SNOW);
      for (let i = 0; i < 6; i++) { rr(c, WL_STAIRS - 300 - i * 70, G + 10 + i * 30, 300, 30, 2); fl(c, '#5a5e6a'); snowCap(c, WL_STAIRS - 300 - i * 70, WL_STAIRS - i * 70, G + 10 + i * 30, 8); }
      // Haven behind: the glow of the field and the tree top over the inner edge (left, far)
      c.save(); c.globalCompositeOperation = 'screen'; glow(c, -2200, G - 200, 900, 'rgba(255,190,110,A)', .2 * (o.fieldGlow != null ? o.fieldGlow : 1)); c.restore(); });
  } };

// ===================================================================== ICEDOWN: the Cormorant frozen in the river, the gangplank down to the ice
const ID_SHIPX = 1800, ID_K = 1.3, ID_DECK = 880 - 330 * 1.3, ID_PLANK = [1150, 550];
SETS.icedown = {
  cx: 700, wideX: 900, wideY: 470, wideZ: .5, spots: { reveal: [900, 470, .5], shadows: [[700, 600]] },
  ground: x => x >= ID_PLANK[0] ? ID_DECK : x > ID_PLANK[1] ? lerp(880, ID_DECK, (x - ID_PLANK[1]) / (ID_PLANK[0] - ID_PLANK[1])) : 880,
  draw(c, t, cam, o) {
    const G = 880;
    layer(c, cam, 0, () => { vgrad(c, -400, -200, W + 800, H + 400, [[0, '#9aa4b4'], [.6, '#c6cdd7'], [1, '#e0e4ea']]); });
    layer(c, cam, .15, () => { const r = visRange(cam, .15); c.fillStyle = '#d2dae4'; c.beginPath(); c.moveTo(r[0] - 200, 1200); for (let x = r[0] - 200; x <= r[1] + 200; x += 40) c.lineTo(x, 600 - 40 * Math.sin(x * .003) ** 2); c.lineTo(r[1] + 200, 1200); c.fill();
      tiles(0, 80, r, (n, x) => { if (hash(n, 2) < .6) snowPine(c, x, 640, 90 + hash(n) * 60, '#5a6a72', .8); }); });
    layer(c, cam, .4, () => { const r = visRange(cam, .4); c.fillStyle = '#e6ecf2'; c.fillRect(r[0] - 200, 700, r[1] - r[0] + 400, 600); tiles(0, 300, r, (n, x) => { if (hash(n, 5) < .5) bareTree(c, x + hash(n) * 100, 712, 160 + hash(n, 1) * 80, '#5a5450', n, .8); }); });
    layer(c, cam, 1, () => { // the frozen river surface (cracked plates, pressure ridges), the ship, the plank
      vgrad(c, -3200, 760, 9400, 700, [[0, '#dfe8f0'], [.3, '#c8d6e4'], [1, '#a8b8cc']]); const R = rng(11);
      for (let i = 0; i < 40; i++) { const x = -3000 + R() * 8800, y = 800 + R() * 260; c.strokeStyle = 'rgba(120,140,170,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60 + R() * 120, y + (R() - .5) * 30); c.lineTo(x + 140 + R() * 160, y + (R() - .5) * 40); c.stroke(); }
      c.save(); c.translate(ID_SHIPX, G - 6); c.scale(ID_K, ID_K); shipSide(c, 0, 0, 0); c.restore();
      snowCap(c, ID_SHIPX - 1300 * ID_K, ID_SHIPX + 1150 * ID_K, ID_DECK - 2, 12); snowCap(c, ID_SHIPX - 1290 * ID_K, ID_SHIPX + 1190 * ID_K, G - 6 - 440 * ID_K, 8);
      snowCap(c, ID_SHIPX - 1200 * ID_K, ID_SHIPX - 560 * ID_K, G - 6 - 880 * ID_K, 20); snowCap(c, ID_SHIPX - 1150 * ID_K, ID_SHIPX - 670 * ID_K, G - 6 - 1040 * ID_K, 18);
      snowBank(c, ID_SHIPX - 1400 * ID_K, ID_SHIPX + 1450 * ID_K, G - 20, 40, 4, '#eef3f8'); // ice packed against the hull
      if (o.crew) o.crew(c, t);
      // the gangplank: two rails and slats
      const [a, b] = ID_PLANK; c.save(); c.lineCap = 'round'; cap(c, a + 30, ID_DECK, b - 20, G - 4, 26, '#7a6a5a'); for (let k = 0; k <= 12; k++) { const u = k / 12; cap(c, lerp(a, b, u) - 10, lerp(ID_DECK, G - 4, u) - 2, lerp(a, b, u) + 22, lerp(ID_DECK, G - 4, u) - 10, 6, '#5a4a3e'); } cap(c, a + 30, ID_DECK - 90, b - 10, G - 94, 6, '#5a4a3e'); c.restore();
      if (o.crack) { const k = o.crack; c.strokeStyle = `rgba(70,90,120,${.7 * k})`; c.lineWidth = 3; const cx = o.crackX || -300; c.beginPath(); for (let i = 0; i < 6; i++) { const a2 = i * 1.05 + .3; c.moveTo(cx, G + 30); c.lineTo(cx + Math.cos(a2) * 160 * k, G + 30 + Math.sin(a2) * 36 * k); } c.stroke(); }
    });
  } };
