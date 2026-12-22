// ---------- v2: the world rolling past the bus, rebuilt to tile seamlessly (every tile is seeded by its own index, never by its screen slot) ----------
// o.dist = how far the bus has driven; o.variant 'city' | 'fields' | 'mountain'; o.cityEnd = the distance where the city gives way to fields (a spatial
// boundary that scrolls in, not a cut); o.tod day | dusk | night | dawn | grey; o.grey 0..1 overcast mix.
function visRange(cam, d) { const zd = 1 + (cam.z - 1) * d, cx = cam.x * d + 960 * (1 - d); return [cx - 1000 / zd, cx + 1000 / zd]; }
function tiles(off, span, r, fn) { const n0 = Math.floor((r[0] + off) / span) - 1, n1 = Math.ceil((r[1] + off) / span) + 1; for (let n = n0; n <= n1; n++) fn(n, n * span - off); }
const hash = (n, k = 0) => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ridge = (u, a, s) => Math.sin(u * .0011 * s + a) * .5 + Math.sin(u * .0023 * s + a * 2.1) * .3 + Math.sin(u * .0057 * s + a * 3.7) * .2;
function roadWorld(c, t, cam, o) {
  const tod = o.tod || 'day', dist = o.dist || 0, night = tod === 'night' ? 1 : tod === 'dusk' ? .35 : tod === 'dawn' ? .25 : 0, grey = o.grey || 0, G = 880;
  const isCity = u => o.variant === 'city' || (o.cityEnd != null && u < o.cityEnd), mtn = o.variant === 'mountain';
  const nc = (a, b) => mix(a, b, night), gc = col => col;
  layer(c, cam, 0, () => { skyFor(c, tod, o.sunX || 1500, o.sunY || (tod === 'dusk' ? 600 : 330)); if (grey > 0) { c.fillStyle = `rgba(110,118,130,${.55 * grey})`; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const x = ((i * 380 - t * 18) % 2600 + 2600) % 2600 - 400; ell(c, x, 120 + (i % 4) * 60, 300, 60); c.fillStyle = `rgba(80,86,98,${.6 * grey})`; c.fill(); } } });
  // far ridge (smooth, a function of the world position)
  layer(c, cam, .06, () => { const off = dist * .06, r = visRange(cam, .06);
    for (let k = 0; k < 2; k++) { c.fillStyle = gc(nc(k ? (mtn ? '#7d8f9a' : '#9db6a0') : (mtn ? '#a6b6be' : '#b6c8b4'), k ? '#26283e' : '#30304c')); c.beginPath(); c.moveTo(r[0] - 100, 1100);
      for (let x = r[0] - 100; x <= r[1] + 100; x += 30) { const u = x + off * (k ? 1.5 : 1); c.lineTo(x, (mtn ? 470 : 640) + k * (mtn ? 80 : 40) - (ridge(u, k * 2.3, mtn ? 1 : .6) + 1) * (mtn ? 200 : 70)); } c.lineTo(r[1] + 100, 1100); c.closePath(); c.fill(); }
    if (mtn) { c.fillStyle = 'rgba(255,255,255,.7)'; tiles(off, 900, r, (n, x) => { const hx = x + hash(n) * 400, hy = 470 - (ridge(hx + off, 0, 1) + 1) * 200; if (hash(n, 2) < .6) poly(c, [[hx - 50, hy + 40], [hx, hy], [hx + 55, hy + 46], [hx + 10, hy + 34]]); c.fill(); }); } });
  // far features: skyline in the city, farms / windmills in the fields, more ridges in the mountains
  layer(c, cam, .16, () => { const off = dist * .16, r = visRange(cam, .16);
    tiles(off, 160, r, (n, x) => { const u = n * 160 / .16;
      if (isCity(u)) { const h = 160 + hash(n) * 300, w = 110 + hash(n, 1) * 40; c.fillStyle = gc(nc('#a9b7b2', '#1e2238')); c.fillRect(x, 760 - h, w, h + 300); c.fillStyle = gc(nc('#97a6a2', '#181c30')); for (let wy = 780 - h; wy < 740; wy += 34) c.fillRect(x + 10, wy, w - 20, 10); if (hash(n, 3) < .3) { cap(c, x + w / 2, 760 - h, x + w / 2, 700 - h, 4, nc('#8a9894', '#1e2238')); } if (hash(n, 4) < .4) { ell(c, x + w * .5, 760 - h, w * .5, 16); fl(c, nc('#7fa87a', '#1c2c22')); } }
      else if (!mtn) { if (hash(n, 5) < .18) { const bx = x + 40; rr(c, bx, 700, 90, 60, 4); fl(c, gc(nc('#a25a42', '#2a1c1c'))); poly(c, [[bx - 8, 702], [bx + 45, 668], [bx + 98, 702]], gc(nc('#6a3a2c', '#1c1214'))); if (hash(n, 6) < .5) { rr(c, bx + 100, 660, 30, 100, 12); fl(c, gc(nc('#c8ccd0', '#2a2c38'))); } }
        else if (hash(n, 7) < .12) { const wx = x + 60; cap(c, wx, 760, wx, 620, 5, nc('#e8ece8', '#3a3c4c')); c.save(); c.translate(wx, 620); c.rotate(t * 1.4 + n); for (let k = 0; k < 3; k++) { c.rotate(Math.PI * 2 / 3); cap(c, 0, 0, 0, -60, 5, nc('#e8ece8', '#3a3c4c')); } c.restore(); }
        else if (hash(n, 8) < .5) { circ(c, x + 80, 735, 26 + hash(n, 9) * 16); fl(c, gc(nc('#6f9a5a', '#1a2a20'))); } } });
    c.fillStyle = gc(nc(mtn ? '#6f8a7a' : '#a3c08e', '#1a2a24')); c.fillRect(r[0] - 100, 755, r[1] - r[0] + 200, 400); });
  // mid: buildings with shopfronts in the city; hedges, trees, pylons with continuous wires in the fields; pines in the mountains
  layer(c, cam, .38, () => { const off = dist * .38, r = visRange(cam, .38);
    if (!isCity(1e12) || o.cityEnd != null) { // pylon wires: continuous catenaries between pylons every 1100 px
      tiles(off, 1100, r, (n, x) => { if (isCity(n * 1100 / .38) || mtn) return; const px = x + 500; pylon(c, px, 840, night); }); }
    tiles(off, 300, r, (n, x) => { const u = n * 300 / .38;
      if (isCity(u)) { const h = 260 + hash(n) * 260, w = 270, col = ['#c9b89a', '#a7b4b0', '#b8a28a', '#9fb0a8', '#c2a8a0'][Math.floor(hash(n, 1) * 5)]; c.fillStyle = gc(nc(col, '#20243a')); c.fillRect(x, 840 - h, w, h + 60);
        c.fillStyle = gc(nc('#5d6e6a', '#12162a')); for (let wy = 870 - h; wy < 700; wy += 64) for (let wx = x + 24; wx < x + w - 40; wx += 62) { c.fillRect(wx, wy, 34, 40); if (night > .3 && hash(n * 31 + wx, wy) < .1) { c.fillStyle = '#e9a95a'; c.fillRect(wx, wy, 34, 40); c.fillStyle = gc(nc('#5d6e6a', '#12162a')); } }
        rr(c, x + 10, 740, w - 20, 100, 4); fl(c, gc(nc('#4a5a5a', '#14182a'))); c.fillStyle = ['#c8412d', '#2f6fa8', '#3f7a4a', '#c9a23a'][n & 3]; c.fillRect(x + 6, 720, w - 12, 24); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 20, 750, 70, 80);
        if (hash(n, 2) < .6) { ell(c, x + hash(n, 3) * w, 840 - h, 60 + hash(n, 4) * 50, 20); fl(c, gc(nc('#6f9a5a', '#1c2c22'))); cap(c, x + 30, 840 - h, x + 50, 900 - h + 80, 6, nc('#5f8a46', '#1c2c22')); } }
      else if (mtn) { for (let k = 0; k < 2; k++) pine(c, x + 70 + k * 150 + hash(n, k) * 40, 830 - k * 14, 230 + hash(n, k + 3) * 140, gc(nc(k ? '#2a5236' : '#2f5a3a', '#12221a'))); if (hash(n, 9) < .25) { ell(c, x + 200, 838, 60, 30); fl(c, gc(nc('#8a8e86', '#2a2c34'))); } }
      else { const kind = hash(n, 1); if (kind < .55) { const tx = x + 80 + hash(n, 2) * 120, th = 90 + hash(n, 3) * 60; cap(c, tx, 840, tx, 840 - th, 16, gc(nc('#5a4030', '#1c140e'))); circ(c, tx, 830 - th - 30, 70 + hash(n, 4) * 30); fl(c, gc(nc('#5f9a46', '#1a2a1c'))); circ(c, tx + 44, 840 - th - 10, 52); fl(c, gc(nc('#4f8a3a', '#16241a'))); circ(c, tx - 40, 845 - th, 44); fl(c, gc(nc('#6aa44e', '#1c2c1e'))); }
        else if (kind < .8) { rr(c, x, 790, 300, 56, 26); fl(c, gc(nc('#5a8a42', '#16241a'))); for (let k = 0; k < 6; k++) { circ(c, x + 26 + k * 50, 792, 24); fl(c, gc(nc('#669a4a', '#18281c'))); } } } });
    c.fillStyle = gc(nc(mtn ? '#5a7a52' : '#8fb072', '#16221c')); c.fillRect(r[0] - 100, 838, r[1] - r[0] + 200, 300); });
  // near-mid: lamps, traffic lights, bus stops (city); fence posts, hay bales, bushes (fields); boulders (mountains)
  layer(c, cam, .7, () => { const off = dist * .7, r = visRange(cam, .7);
    tiles(off, 340, r, (n, x) => { const u = n * 340 / .7;
      if (isCity(u)) { if (n % 2 === 0) lamppost(c, x + 100, 880 - 150, 360); else if (hash(n) < .4) { cap(c, x + 120, 730, x + 120, 420, 10, nc('#3a3f44', '#14161c')); rr(c, x + 100, 400, 40, 100, 6); fl(c, '#2a2c30'); for (let k = 0; k < 3; k++) { circ(c, x + 120, 418 + k * 32, 11); fl(c, k === 0 ? (night ? '#5a1a14' : '#7a2a24') : '#1a1c1e'); } } else if (hash(n, 1) < .3) { rr(c, x + 40, 560, 220, 170, 6); c.strokeStyle = nc('#5a6068', '#20242c'); c.lineWidth = 8; c.stroke(); c.fillStyle = 'rgba(180,210,220,.25)'; c.fillRect(x + 44, 564, 212, 120); rr(c, x + 60, 680, 180, 18, 4); fl(c, '#6a5040'); } }
      else if (mtn) { if (hash(n) < .5) { ell(c, x + 150, 760, 70 + hash(n, 1) * 40, 44); fl(c, gc(nc('#8a8e86', '#24262e'))); ell(c, x + 130, 748, 40, 16); fl(c, 'rgba(255,255,255,.12)'); } }
      else { cap(c, x + 40, 760, x + 40, 690, 10, gc(nc('#8a6a4a', '#241a14'))); cap(c, x + 40, 702, x + 380, 702, 5, gc(nc('#a08060', '#2a2018'))); cap(c, x + 40, 732, x + 380, 732, 5, gc(nc('#a08060', '#2a2018')));
        if (hash(n) < .25) { ell(c, x + 200, 742, 60, 44); fl(c, gc(nc('#d9b860', '#3a3020'))); c.strokeStyle = 'rgba(120,90,40,.4)'; c.lineWidth = 4; ell(c, x + 200, 742, 40, 30); c.stroke(); } else if (hash(n, 2) < .5) { circ(c, x + 220, 745, 36); fl(c, gc(nc('#5f8a46', '#18281c'))); circ(c, x + 250, 752, 28); fl(c, gc(nc('#6a9a50', '#1a2a1e'))); }
        if (hash(n, 3) < .35) for (let k = 0; k < 5; k++) { circ(c, x + 60 + k * 40, 765 - (k % 2) * 6, 5); fl(c, ['#f2c230', '#e8483f', '#f4f2ea', '#c86ad8'][k % 4]); } } });
    c.fillStyle = gc(nc(isCity(dist + 1e3) ? '#8a8a84' : '#7d9a5e', '#1e2420')); c.fillRect(r[0] - 100, 756, r[1] - r[0] + 200, 30); });
  layer(c, cam, 1, () => { const r = visRange(cam, 1);
    const x0 = r[0] - 200, ww = r[1] - r[0] + 400, city = isCity(dist + 1200);
    c.fillStyle = gc(nc(city ? '#9a988e' : '#7d8a6a', '#1e2420')); c.fillRect(x0, G - 170, ww, 70);
    tiles(dist, 260, r, (n, x) => { if (city) { c.fillStyle = gc(nc('#b8b4a8', '#2a2a30')); c.fillRect(x, G - 170, 250, 8); } else { cap(c, x + 20, G - 104, x + 20, G - 150, 8, nc('#9a9ea4', '#2a2c34')); } });
    if (!city) cap(c, x0, G - 140, x0 + ww, G - 140, 12, nc('#c8ccd0', '#3a3c46'));
    c.fillStyle = gc(nc('#5a5c60', '#1c1d24')); c.fillRect(x0, G - 100, ww, 240); c.fillStyle = gc(nc('#66686c', '#202128')); c.fillRect(x0, G - 100, ww, 12);
    tiles(dist, 420, r, (n, x) => { c.fillStyle = nc('#e9d9a0', '#4a4630'); c.fillRect(x, G + 14, 220, 12); });
    tiles(dist, 700, r, (n, x) => { c.strokeStyle = 'rgba(20,20,26,.35)'; c.lineWidth = 3; let px = x + hash(n) * 500, py = G - 80 + hash(n, 1) * 200; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (hash(n, k + 2) - .3) * 70; py += (hash(n, k + 7) - .5) * 20; c.lineTo(px, py); } c.stroke(); if (hash(n, 9) < .4) { ell(c, x + hash(n, 10) * 600, G + 60 + hash(n, 11) * 60, 40, 10); fl(c, 'rgba(30,30,36,.25)'); } });
    c.fillStyle = gc(nc('#6a6c66', '#1e2020')); c.fillRect(x0, G + 140, ww, 16); c.fillStyle = gc(nc(city ? '#8a8a84' : '#6f9a4a', '#1c2a1e')); c.fillRect(x0, G + 156, ww, 1400);
    tiles(dist, 180, r, (n, x) => { if (!city || hash(n) < .5) weeds(c, x + hash(n, 1) * 150, G + 170 + hash(n, 2) * 120, 1.1, n); if (!city && hash(n, 3) < .2) { circ(c, x + 80, G + 200, 7); fl(c, ['#f2c230', '#f4f2ea', '#e8483f'][Math.abs(n) % 3]); } });
    if (o.cars !== false) tiles(dist, 1500, r, (n, x) => { if (hash(n, 4) < .55) wreck(c, x + 300, G - 70, 360, ['#8a4b3a', '#4a6a8a', '#8a7a3a', '#5a6a50', '#6a5a6a'][Math.floor(hash(n, 5) * 5)], hash(n, 6) < .5 ? 1 : -1, n + 20); });
    if (o.jam != null) { const jx = BUS_X + BUS_L + 260 + o.jam; for (let k = 0; k < 9; k++) { wreck(c, jx + k * 430, G - 60 + (k % 2) * 40, 420, ['#8a4b3a', '#4a6a8a', '#c9a23a', '#5a6a50', '#6a5a6a'][k % 5], k % 2 ? 1 : -1, k + 40); if (k % 3 === 1) wreck(c, jx + k * 430 + 140, G - 140, 380, '#7a7a80', 1, k + 60); } }
    if (o.sign) { const sx = 2900 - o.sign; cap(c, sx, G - 160, sx, G - 640, 14, '#7a7e84'); cap(c, sx + 360, G - 160, sx + 360, G - 640, 14, '#7a7e84'); c.save(); c.translate(sx + 180, G - 690); c.rotate(.12); rr(c, -230, -110, 460, 220, 16); fl(c, '#2f7a4a'); c.strokeStyle = '#f4f2ea'; c.lineWidth = 6; rr(c, -214, -94, 428, 188, 10); c.stroke(); c.fillStyle = '#f4f2ea'; c.font = '700 50px Poppins'; c.textAlign = 'center'; c.fillText('COAST', 0, -14); c.font = '700 64px Poppins'; c.fillText('1090 km', 0, 62); c.restore(); }
  });
  if (grey > 0) { c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); c.fillStyle = `rgba(60,66,82,${.3 * grey})`; c.fillRect(0, 0, W, H); c.restore(); }
  // foreground grass rushing past (soft, nearer than the road)
  if ((o.speed || 0) > .2 && !o.noFore) layer(c, cam, 1.35, () => { const r = visRange(cam, 1.35); c.save(); c.filter = 'blur(5px)'; tiles(dist * 1.35, 240, r, (n, x) => { for (let k = 0; k < 3; k++) { const gx = x + hash(n, k) * 200, gh = 50 + hash(n, k + 3) * 60; c.beginPath(); c.moveTo(gx - 8, 1300); c.quadraticCurveTo(gx - 4, 1300 - gh, gx + 6, 1300 - gh * 1.6); c.quadraticCurveTo(gx + 4, 1300 - gh, gx + 10, 1300); c.closePath(); fl(c, gc(nc(isCity(dist + 1200) ? '#5a6a50' : '#4f7a3a', '#101a12'))); } }); c.restore(); });
}
// pylons: wires drawn to the next pylon so they stay continuous
function pylon(c, x, y, night) { const col = mix('#8a8e94', '#2a2c34', night); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 50, y); c.lineTo(x - 10, y - 420); c.lineTo(x + 10, y - 420); c.lineTo(x + 50, y); c.moveTo(x - 90, y - 330); c.lineTo(x + 90, y - 330); c.moveTo(x - 70, y - 260); c.lineTo(x + 70, y - 260); c.moveTo(x - 40, y); c.lineTo(x + 30, y - 200); c.lineTo(x - 30, y - 200); c.lineTo(x + 40, y); c.stroke();
  c.lineWidth = 2; c.beginPath(); for (const [ax, ay] of [[-90, -330], [90, -330], [-70, -260], [70, -260]]) { c.moveTo(x + ax, y + ay); c.quadraticCurveTo(x + ax + 550, y + ay + 70, x + ax + 1100, y + ay); } c.stroke(); }

// ===================================================================== INSIDE THE BUS (rebuilt): seats face the front, everyone sits on a seat with legs down,
// Mrs. Okafor drives with both hands on a properly tilted wheel (no cane), detailed walls, windows set above the seat backs.
const BUSIN = { T: 360, B: 960, M: 1260, O: 1720 }, SEATX = [60, 360, 660, 960, 1260, 1560], WHEEL = [1835, 880 - 372];
SETS.busint = { cx: 1000, ground: () => 880, spots: { reveal: [1000, 520], shadows: [] },
  draw(c, t, cam, o) {
    const night = o.tod === 'night' ? 1 : o.tod === 'dusk' ? .4 : 0, G = 880, wall = mix('#e6dcc0', '#2a2a34', night), wall2 = mix('#cfc4a4', '#20202a', night), metal = mix('#b8bcc0', '#3a3c46', night);
    // the world through the glass
    if (o.outside === 'camp') { const dawn = o.dawn || 0; layer(c, cam, 0, () => { skyFor(c, 'night'); if (dawn > 0) { c.globalAlpha = dawn; skyFor(c, 'dawn', 1400, 520); c.globalAlpha = 1; } });
      layer(c, cam, .5, () => { c.fillStyle = mix('#141c18', '#5f7a4a', dawn); c.fillRect(-1000, 470, 4000, 900); for (let i = 0; i < 12; i++) { circ(c, -600 + i * 330, 470, 50); fl(c, mix('#0e1612', '#4f6a3a', dawn)); } if (dawn < .5) { const R = rng(8); for (let i = 0; i < 40; i++) { c.save(); c.globalAlpha = 1 - dawn * 2; eyesPair(c, -800 + R() * 3600, 500 + R() * 60, .7); c.restore(); } } }); }
    else roadWorld(c, t, { x: cam.x, y: cam.y + 240, z: cam.z * .8 }, Object.assign({}, o, { cars: (o.speed || 0) > 0, noFore: true }));
    layer(c, cam, 1, () => {
      // shell with window holes (evenodd) + windscreen hole
      c.beginPath(); c.rect(-900, -500, 3600, 2000); for (const sx of SEATX) c.rect(sx + 170, 250, -250, 270); c.moveTo(1900, 150); c.lineTo(2400, 150); c.lineTo(2400, 600); c.lineTo(1960, 600); c.closePath(); c.fillStyle = wall; c.fill('evenodd');
      c.fillStyle = wall2; c.fillRect(-900, -500, 3600, 640); c.fillStyle = mix('#f4efe0', '#30303a', night); c.fillRect(-900, 100, 3600, 40);   // ceiling + the curve
      for (let x = -800; x < 2600; x += 420) { rr(c, x, 108, 220, 22, 8); fl(c, night ? '#3a3a44' : '#fffbe8'); if (!night) glow(c, x + 110, 130, 220, GL_WHITE, .12); }
      cap(c, -900, 170, 1900, 170, 10, metal); for (const sx of SEATX) { c.fillStyle = mix(['#3a6a9a', '#c8412d', '#3f7a4a', '#c9a23a'][(sx / 300 | 0) & 3], '#18202c', night); rr(c, sx - 70, 190, 220, 44, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(sx - 56, 204, 120, 8); c.fillRect(sx - 56, 218, 80, 6); }
      // window frames: aluminium, a sliding upper pane, latches; panels and rivets between windows
      for (const sx of SEATX) { const wx = sx - 80; c.strokeStyle = metal; c.lineWidth = 14; c.strokeRect(wx, 250, 250, 270); cap(c, wx, 372, wx + 250, 372, 8, metal); rr(c, wx + 100, 364, 50, 14, 5); fl(c, mix('#7a7e84', '#2a2c34', night)); c.fillStyle = `rgba(255,255,255,${.1 - night * .07})`; poly(c, [[wx + 30, 256], [wx + 80, 256], [wx + 40, 514], [wx - 10, 514]]); c.fill();
        for (let k = 0; k < 4; k++) { circ(c, wx - 20, 280 + k * 70, 3); fl(c, 'rgba(0,0,0,.2)'); } }
      c.fillStyle = mix('#8a8270', '#18181e', night); c.fillRect(-900, 540, 3600, 14); c.fillStyle = mix('#d8ccac', '#24242c', night); c.fillRect(-900, 554, 3600, G - 554);
      c.fillStyle = mix('#a8a08a', '#1c1c22', night); for (let x = -880; x < 2600; x += 60) c.fillRect(x, G - 70, 40, 40); c.fillStyle = mix('#6a6458', '#16161c', night); c.fillRect(-900, G - 76, 3600, 8);   // heater vent
      c.fillStyle = mix('#4a4640', '#141418', night); c.fillRect(-900, G, 3600, 400); c.fillStyle = mix('#5a564e', '#1a1a20', night); for (let x = -880; x < 2600; x += 26) c.fillRect(x, G + 10, 12, 300);   // ribbed rubber floor
      // seats: back on the LEFT (behind the passenger), cushion, chrome grab bar, the frame down to the floor
      for (const sx of SEATX) { if (sx === 1560) continue; const seat = mix('#4f7a5a', '#1c2a22', night), seat2 = mix('#3f6a4a', '#16241c', night);
        rr(c, sx - 126, G - 470, 44, 300, 18); fl(c, seat2); rr(c, sx - 120, G - 462, 30, 280, 12); fl(c, seat); cap(c, sx - 126, G - 470, sx - 82, G - 470, 12, metal);
        rr(c, sx - 110, G - 214, 220, 40, 14); fl(c, seat); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(sx - 100, G - 210, 200, 6); cap(c, sx - 90, G - 176, sx - 90, G - 4, 10, metal); cap(c, sx + 90, G - 176, sx + 90, G - 4, 10, metal); cap(c, sx - 110, G - 6, sx + 110, G - 6, 8, metal);
        cap(c, sx - 104, G - 470, sx - 104, 180, 7, metal); }
      // back of the bus: the jerrycans and the bags; front: the dashboard, the windscreen pillar, the extinguisher
      for (let i = 0; i < 4; i++) { rr(c, -620 + i * 70, G - 120, 60, 120, 10); fl(c, mix('#c8412d', '#3a1a16', night)); rr(c, -606 + i * 70, G - 134, 30, 16, 5); fl(c, mix('#8a2a1e', '#2a1410', night)); } rr(c, -330, G - 110, 150, 110, 30); fl(c, mix('#6a5a3a', '#201c14', night)); rr(c, 1980, 600, 300, G - 600, 10); fl(c, mix('#3a3a40', '#141418', night));
      poly(c, [[1880, 140], [1920, 140], [1990, 600], [1955, 600]], mix('#2a2a30', '#101014', night)); { const d1 = mix('#2f3036', '#121216', night), d2 = mix('#3c3d44', '#18181c', night), d3 = mix('#24252a', '#0e0e12', night);
        // driver's seat: pedestal on the floor, cushion, tall back with a headrest (she sits ON it)
        const DX = 1720; rr(c, DX - 40, G - 180, 80, 180, 6); fl(c, d3); rr(c, DX - 80, G - 14, 160, 14, 4); fl(c, d1);
        rr(c, DX - 130, G - 520, 50, 340, 18); fl(c, mix('#3a3c44', '#14161a', night)); rr(c, DX - 124, G - 584, 40, 70, 12); fl(c, mix('#44464e', '#16181c', night)); cap(c, DX - 104, G - 520, DX - 104, G - 512, 8, metal);
        rr(c, DX - 112, G - 214, 224, 42, 14); fl(c, mix('#44464e', '#1a1c20', night)); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(DX - 100, G - 210, 200, 6);
        // dashboard: one solid moulding from the windscreen down, open leg-room under it, firewall + pedals
        poly(c, [[1800, G - 236], [1826, G - 300], [1960, G - 318], [2100, G - 330], [2100, G - 220], [1820, G - 220]], d1);
        cap(c, 1826, G - 302, 2100, G - 332, 8, d2); rr(c, 1960, G - 230, 140, 230, 6); fl(c, d3);
        for (const px of [1905, 1945]) { poly(c, [[px, G - 14], [px + 26, G - 14], [px + 30, G - 54], [px + 6, G - 54]], '#16161a'); cap(c, px + 18, G - 54, px + 40, G - 120, 6, '#16161a'); }
        // instrument binnacle sitting ON the dash top: hood + speedometer, fuel, temp set into it
        poly(c, [[1838, G - 300], [1846, G - 352], [2056, G - 368], [2066, G - 318]], d3); cap(c, 1846, G - 352, 2056, G - 368, 10, d2);
        for (let k = 0; k < 3; k++) { const gx = 1890 + k * 62, gy = G - 328 - k * 4, r = k === 0 ? 24 : 19; circ(c, gx, gy, r + 4); fl(c, '#101012'); circ(c, gx, gy, r); fl(c, night ? '#cfd8c8' : '#e9e9e4');
          const na = -2.4 + (k === 0 ? 1.4 + Math.sin(t * .7) * .12 : k === 1 ? .9 : 1.1); cap(c, gx, gy, gx + Math.cos(na) * r * .8, gy + Math.sin(na) * r * .8, 3.5, '#d6403f'); circ(c, gx, gy, 3); fl(c, '#222'); } }
      if (o.dash) glow(c, 1950, G - 330, 220, 'rgba(120,255,180,A)', .25 * o.dash);
      rr(c, 1500, G - 330, 36, 110, 14); fl(c, '#c8412d'); cap(c, 1960, G - 230, 1990, G - 120, 14, mix('#2a2a30', '#101014', night));
      if (o.brake) glow(c, -300, 400, 900, GL_RED, .45 * o.brake);
    });
  } };
function drawBusInt(c, sh, t) {
  const S = SC[sh.si], L = lineAt(S, t) || S.lines[sh.li], o = Object.assign({ t }, busOutside(S, t)), who = sh.who, G = 880;
  const hx = id => BUSIN[id], cam = who && BUSIN[who] != null ? { x: BUSIN[who] + 90, y: who === 'B' ? G - 330 : G - 460, z: who === 'B' ? 2.3 : 1.85 } : { x: 760, y: 520, z: .94 };
  window.CURCAM = { x: cam.x, y: cam.y, z: cam.z, cam: 'busint', set: 'busint' };
  SETS.busint.draw(c, t, cam, o);
  const shake = o.shakeHands ? o.shakeHands : 0, steer = Math.sin(t * .9) * .12 + Math.sin(t * 2.3) * .04, wa = -.42;
  const rim = (f) => [WHEEL[0] + Math.cos(wa) * 92 * f + Math.sin(t * 31) * 3 * shake, WHEEL[1] + Math.sin(wa) * 92 * f + Math.cos(t * 27) * 3 * shake];
  layer(c, cam, 1, () => {
    for (const id of ['T', 'B', 'M', 'O']) { const x = BUSIN[id], talk = L && SPEAKER[L.w] === id ? talkAt(L, t) : 0;
      if (id === 'B') { if (S.id === 'ring' && !crownAt(S, t) && false) continue; biscuit(c, { x, y: G - 200, s: SZ.B, t, pose: S.id === 'ring' ? 'lie' : 'sit', flip: 1, crown: crownAt(S, t), wag: 10 }); continue; }
      const q = { id, x, y: G, s: SZ[id], pose: 'sit', flip: 1 }, face = faceFor(S, L, q, t);
      const ho = id === 'O' ? { reach: o.key ? [1990, G - 300 + Math.sin(t * 9) * 3] : rim(-.55 + steer), reachB: rim(.45 + steer) } : id === 'M' && o.map ? { reach: [x + 150, G - 360], reachB: [x + 100, G - 350] } : {};
      human(c, Object.assign({ kind: KIND[id], id, x, y: G, s: SZ[id], t, pose: 'sit', seat: 200 / SZ[id], flip: 1, talk, face, pack: false, cane: false, torn: id === 'O' }, ho));
      if (id === 'M' && o.map) { c.save(); c.translate(x + 132, G - 386); c.rotate(-.12); rr(c, -70, -50, 150, 104, 4); fl(c, '#efe5cf'); c.strokeStyle = '#c9b88f'; c.lineWidth = 3; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(-70 + k * 50, -50); c.lineTo(-70 + k * 50, 54); c.stroke(); } cap(c, -50, 20, 40, -20, 5, '#e8483f'); c.restore(); circ(c, x + 150, G - 360, .045 * SZ.M); fl(c, LOOKS.mitts.hand); }
    }
    // the steering wheel over her hands: tilted rim, spokes, column down to the dash; then her hands on the rim
    c.save(); c.translate(WHEEL[0], WHEEL[1]); c.rotate(wa); c.lineWidth = 16; c.strokeStyle = '#1c1c22'; ell(c, 0, 0, 96, 24); c.stroke(); cap(c, -40, 0, 40, 0, 10, '#2a2a30'); circ(c, 0, 0, 16); fl(c, '#2a2a30'); c.restore(); cap(c, WHEEL[0] + 10, WHEEL[1] + 6, WHEEL[0] + 120, G - 300, 18, '#2a2a30');
    for (const f of [-.55 + steer, .45 + steer]) { const p = rim(f); circ(c, p[0], p[1], .036 * SZ.O); fl(c, LOOKS.okafor.hand); }
  });
  if (o.brake) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,40,30,.12)'; c.fillRect(0, 0, W, H); c.restore(); }
}
