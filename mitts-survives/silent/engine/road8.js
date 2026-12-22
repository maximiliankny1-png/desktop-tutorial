// ---------- v2: THE RAILS (seamless, detailed; forest thinning into golden fields as a place you ride into; downhill with the world tilting and the
// speed building; Theo's brake with sparks; the fallen branch) + the notebook flipped page by page to the last page + THE SEA (the railcar stops at the
// buffers on the hilltop, they climb down; no rails on the hill; detailed ships; the walkie; the Pale on the dock) ----------
function railSpeed(S, t) { // px/s of the world going past
  if (S.id === 'bridge') return 900 * clamp((t - after(S, /Up, down/)) / 4);
  if (S.id === 'sea') { const t0 = S.start, t1 = lineIdx(S, 1).start + .6; return t > t1 ? 0 : 900 * (1 - sstep(t0, t1, t)); }
  if (S.id !== 'rails') return 900;
  const L = i => lineIdx(S, i), tb = wordT(S, /brake lever/, 'brake'); let v = 900 * clamp((t - S.start) / 1.5) + 500 * sstep(S.start + 2, S.start + 6, t) * (1 - sstep(L(1).start, L(1).start + 3, t));
  v += 1500 * sstep(L(12).start, L(13).end, t) * (1 - sstep(tb, tb + 3, t)); return v; }
const RDIST = {}; function railDist(S, t) { const k = S.id; let a = RDIST[k]; if (!a) { a = RDIST[k] = []; let d = 0; for (let tt = S.start; tt <= S.start + S.dur + .1; tt += .05) { a.push(d); d += railSpeed(S, tt) * .05; } } const i = (t - S.start) / .05, i0 = clamp(Math.floor(i), 0, a.length - 2); return lerp(a[i0], a[i0 + 1], clamp(i - i0)); }
const SEA_STOP = 1240;   // the buffer stop, in front of the railcar's nose, when it has stopped
SETS.rail.ground = x => { const up = sstep(RAIL_X - 60, RAIL_X + 10, x) * (1 - sstep(RAIL_X + 1110, RAIL_X + 1180, x)); return 880 - 110 * up; };
SETS.rail.draw = function (c, t, cam, o) {
  const G = 880, dist = o.dist || 0, tod = o.tod || 'day', dusk = tod === 'dusk' ? 1 : 0, fe = o.forestEnd != null ? o.forestEnd : 1e12, gold = u => sstep(fe - 600, fe + 1600, u), dk = (a, b) => mix(a, b, dusk * .55);
  layer(c, cam, 0, () => skyFor(c, tod, 1400, tod === 'dusk' ? 600 : 300));
  layer(c, cam, .06, () => { const off = dist * .06, r = visRange(cam, .06); for (let k = 0; k < 2; k++) { c.fillStyle = k ? dk('#7d8f9a', '#6a4a5a') : dk('#a6b6be', '#8a6070'); c.beginPath(); c.moveTo(r[0] - 100, 1100); for (let x = r[0] - 100; x <= r[1] + 100; x += 30) { const u = x + off * (k ? 1.5 : 1), m = 1 - gold(u / .06 * .06 + dist * 0); c.lineTo(x, 560 + k * 60 - (ridge(u, k * 3, 1) + 1) * (60 + 120 * clamp(1 - gold((x + off) / .06)))); } c.lineTo(r[1] + 100, 1100); c.closePath(); c.fill(); }
    if (o.seaGlimpse) { c.fillStyle = dk('#6a8aa8', '#c07a6a'); c.fillRect(r[0] - 100, 640, r[1] - r[0] + 200, 40); for (let i = 0; i < 12; i++) cap(c, r[0] + i * 200 + ((t * 20) % 200), 650 + (i % 3) * 10, r[0] + i * 200 + 60 + ((t * 20) % 200), 650 + (i % 3) * 10, 3, 'rgba(255,230,190,.5)'); } });
  layer(c, cam, .2, () => { const off = dist * .2, r = visRange(cam, .2); c.fillStyle = dk('#8fae7a', '#7a6a4a'); c.fillRect(r[0] - 100, 700, r[1] - r[0] + 200, 400);
    tiles(off, 90, r, (n, x) => { const u = (n * 90) / .2, g = gold(u); if (hash(n) > .35 + g * .5) { if (g < .5) pine(c, x + hash(n, 1) * 40, 720, 120 + hash(n, 2) * 70, dk(mix('#3a6a46', '#5a7a4a', g), '#2a3a2a')); else { circ(c, x + 30, 700, 30 + hash(n, 3) * 14); fl(c, dk('#6f9a5a', '#5a5a3a')); } }
      c.fillStyle = dk(mix('#7fa86a', '#d9b860', g), '#9a7a4a'); c.fillRect(x, 715, 92, 400); if (g > .5 && hash(n, 5) < .3) { rr(c, x + 20, 690, 50, 26, 4); fl(c, dk('#d9b860', '#9a7a4a')); } }); });
  layer(c, cam, .45, () => { const off = dist * .45, r = visRange(cam, .45); tiles(off, 150, r, (n, x) => { const u = (n * 150) / .45, g = gold(u);
      if (hash(n, 7) > g * 1.1 - .05) { if (g < .4 || hash(n, 8) < .3) pine(c, x + 30 + hash(n) * 70, 820 - (Math.abs(n) % 3) * 14, 210 + hash(n, 2) * 120, dk(mix('#2f5a3a', '#4a6a3a', g), '#1e2a1e')); else { const tx = x + 60; cap(c, tx, 820, tx, 720, 14, dk('#5a4030', '#2a1c14')); circ(c, tx, 690, 60); fl(c, dk('#5f9a46', '#4a5a2a')); circ(c, tx + 36, 712, 44); fl(c, dk('#6aa44e', '#4a5a2a')); } }
      c.fillStyle = dk(mix('#4f7a42', '#c9a84a', g), '#7a5a3a'); c.fillRect(x, 818, 152, 300); if (g > .6) for (let k = 0; k < 5; k++) cap(c, x + 10 + k * 30, 818, x + 14 + k * 30, 790 - hash(n, k) * 16, 4, dk('#e0c060', '#a08040')); }); });
  // telegraph poles along the line, wires continuous pole to pole
  layer(c, cam, .8, () => { const off = dist * .8, r = visRange(cam, .8); tiles(off, 700, r, (n, x) => { cap(c, x, 900, x, 420, 12, dk('#6a5040', '#3a281c')); cap(c, x - 60, 450, x + 60, 450, 8, dk('#6a5040', '#3a281c')); for (const dx of [-50, 50]) { circ(c, x + dx, 444, 6); fl(c, '#d9dce0'); } c.strokeStyle = dk('#3a3a40', '#2a2028'); c.lineWidth = 2; c.beginPath(); for (const dx of [-50, 50]) { c.moveTo(x + dx, 446); c.quadraticCurveTo(x + dx + 350, 486, x + dx + 700, 446); } c.stroke(); }); });
  layer(c, cam, 1, () => { const r = visRange(cam, 1);
    // embankment: grass with flowers, ballast under the track
    tiles(dist, 200, r, (n, x) => { const g = gold(n * 200); c.fillStyle = dk(mix('#6f9a4a', '#c9a84a', g), '#8a6a3a'); c.fillRect(x - 1, G - 30, 202, 760); if (hash(n, 2) < .5) weeds(c, x + hash(n) * 160, G + 60 + hash(n, 1) * 120, .9, n); if (hash(n, 3) < .35) for (let k = 0; k < 3; k++) { circ(c, x + 30 + k * 40, G + 140 + k * 20, 6); fl(c, ['#f2c230', '#f4f2ea', '#e8483f', '#c86ad8'][(Math.abs(n) + k) % 4]); } });
    const rEnd = o.bufferX != null ? o.bufferX : r[1] + 400; c.fillStyle = dk('#8a8478', '#5a4a40'); poly(c, [[r[0] - 200, G - 6], [rEnd, G - 6], [rEnd + 40, G + 50], [r[0] - 200, G + 50]]); c.fill();
    tiles(dist, 130, r, (n, x) => { if (x > rEnd - 70) return; c.fillStyle = dk('#5a4030', '#3a2a20'); c.fillRect(x, G + 14, 70, 22); }); cap(c, r[0] - 200, G + 10, rEnd, G + 10, 10, dk('#7a7a80', '#5a4a50'));
    if (o.bufferX != null) { const bx = o.bufferX; rr(c, bx, G - 120, 70, 140, 6); fl(c, '#c7413a'); cap(c, bx - 20, G - 90, bx + 70, G - 90, 18, '#2a2a30'); rr(c, bx + 10, G - 150, 50, 30, 4); fl(c, '#f4f2ea'); label(c, 'END', bx + 35, G - 128, 18, '#c7413a', 'center'); }
    if (o.branch != null) { const bx = o.branch; cap(c, bx, G + 4, bx + 240, G - 20, 22, '#5a3a24'); cap(c, bx + 80, G - 6, bx + 130, G - 70, 10, '#5a3a24'); ell(c, bx + 140, G - 80, 40, 24); fl(c, '#4f7a3a'); }
    railcar(c, RAIL_X, G - (o.bump || 0), { t, pump: o.pump || 0, slide: -dist, railEnd: -9999, load: 1, brake: o.brake || 0, sparks: o.sparks || 0 }); });
  if ((o.speedV || 0) > 1200) layer(c, cam, 1.4, () => { const r = visRange(cam, 1.4), a = clamp((o.speedV - 1200) / 1200); c.save(); c.globalAlpha = a; c.filter = 'blur(6px)'; tiles(dist * 1.4, 520, r, (n, x) => { cap(c, x, 1300, x + 10, 960, 14, '#4a3a2a'); }); c.restore(); });
};
SETX.rails = (o, S, set, t) => { if (set !== 'rail') return; const L = i => lineIdx(S, i), tb = wordT(S, /brake lever/, 'brake');
  o.dist = railDist(S, t); o.speedV = railSpeed(S, t); o.forestEnd = railDist(S, after(S, /forest ends/)) + 1500; o.brake = sstep(tb - .3, tb + .2, t) * (1 - sstep(L(15).start, L(15).start + .6, t)); o.sparks = t > tb && t < L(15).start + .4 ? 1 - clamp((t - tb - 3.5) / 2) : 0;
  const tbr = L(18).start; o.branch = t > L(17).start - .5 && t < tbr + 2 ? RAIL_X + 1300 + (railDist(S, tbr + .6) - o.dist) : null; o.bump = t > tbr + .5 && t < tbr + 1.1 ? Math.sin((t - tbr - .5) / .6 * Math.PI) * 22 : 0;
  o.pump = railPump(S, t); };
SETX.sea = (o, S, set, t) => { if (set === 'rail') { o.dist = railDist(S, t); o.speedV = railSpeed(S, t); o.forestEnd = -1e9; o.tod = 'dusk'; o.seaGlimpse = 1; const dEnd = railDist(S, S.start + S.dur); o.bufferX = RAIL_X + SEA_STOP + (dEnd - o.dist); o.pump = 0; } };
SETX.bridge = (base => (o, S, set, t, sh) => { base(o, S, set, t, sh); if (set === 'rail') { o.dist = railDist(S, t); o.speedV = railSpeed(S, t); o.pump = railPump(S, t); } })(SETX.bridge);
function rollAt(S, t) { if (S.id !== 'rails') return 0; const L = i => lineIdx(S, i), tb = wordT(S, /brake lever/, 'brake'); return -.07 * sstep(L(12).start, L(12).start + 2, t) * (1 - sstep(tb + 1, tb + 4, t)); }
const _drawShot8 = drawShot; drawShot = function (c, sh, t) { const S = SC[sh.si]; window.ROLL = setAt(S, t) === 'rail' && !sh.insert ? rollAt(S, t) : 0; _drawShot8(c, sh, t); window.ROLL = 0; };
CHOREO.rails = (q, S, si, t) => { const tb = wordT(S, /brake lever/, 'brake'), L15 = lineIdx(S, 15).start; if (q.id === 'T' && t > tb - .6 && t < L15 + .5) { const k = sstep(tb - .6, tb, t); q.noPump = true; q.reachTo = [RAIL_X + 860 + k * 70, 880 - 304]; q.reachB = [RAIL_X + 870 + k * 70, 880 - 280]; q.lean2 = -.22 * k; } if (q.id === 'M' && t > tb - .6 && t < L15 + .5) { q.noPump = true; q.reachTo = [q.x + 80, q.y - 420]; } };
// sea: the railcar arrives at the buffers; they step down; the walkie
CHOREO.sea = (q, S, si, t) => { const L = i => lineIdx(S, i); if (q.id === 'M' && setAt(S, t) === 'sea' && (lineAt(S, t) === L(11) || lineAt(S, t) === L(14))) { q.reachTo = [q.x + .14 * q.s * q.flip, q.y - .86 * q.s]; q.after = (c, q2) => { const h = HANDW.M; if (!h) return; c.save(); c.translate(h.x, h.y); c.scale(q2.flip, 1); rr(c, -14, -70, 32, 84, 8); fl(c, '#454a54'); cap(c, 8, -70, 12, -120, 4, '#3a3e46'); rr(c, -8, -60, 20, 16, 3); fl(c, '#5be89a'); c.restore(); circ(c, h.x, h.y, .045 * q2.s); fl(c, LOOKS.mitts.hand); }; } };
// the notebook: pages turning, his mitten running down the names, then the last page and their four names
const _drawInsert8 = drawInsert;
drawInsert = function (c, name, lt, t, o) { const S = SC[sceneAt(t)]; if (name !== 'notebook' || S.id !== 'rails') return _drawInsert8(c, name, lt, t, o);
  c.setTransform(SS, 0, 0, SS, 0, 0); vgrad(c, 0, 0, W, H, [[0, '#3a3a2e'], [1, '#22221a']]); const L5 = lineIdx(S, 5), L6 = lineIdx(S, 6), last = t >= L6.start - .06;
  c.save(); c.translate(960, 560); c.rotate(-.04); rr(c, -540, -390, 1080, 780, 20); fl(c, '#3a5a8a'); rr(c, -510, -370, 1020, 740, 14); fl(c, '#f6f3ea'); cap(c, 0, -370, 0, 370, 6, '#c9c2b0');
  const page = (x0, sgn, seed, rows) => { const R = rng(seed); for (let i = 0; i < rows; i++) { const y = -320 + i * 27; cap(c, x0 + sgn * 30, y, x0 + sgn * (30 + 90 + R() * 260), y, 3, '#4a5a7a'); label(c, String(seed * 20 + i + 1), x0 + sgn * 470 - (sgn < 0 ? 0 : 40), y + 8, 16, '#8a8a9a'); } };
  if (!last) { const flips = Math.floor((t - L5.start) / .55), f = ((t - L5.start) / .55) % 1; page(-500, 1, flips + 1, 26); page(0, 1, flips + 2, 26);
    if (t > L5.start + .8) { const k = eio(clamp(f / .8)), w = 500 * Math.cos(k * Math.PI); c.save(); c.fillStyle = k < .5 ? '#f6f3ea' : '#ece6d6'; c.beginPath(); c.moveTo(0, -370); c.lineTo(w, -360 + Math.sin(k * Math.PI) * 30); c.lineTo(w, 360 - Math.sin(k * Math.PI) * 30); c.lineTo(0, 370); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; c.stroke(); c.restore(); }
    const fy = -320 + ((t - L5.start) * 160) % 680; circ(c, 160, fy, 34); fl(c, LOOKS.mitts.hand); circ(c, 182, fy - 20, 14); fl(c, '#d9a920'); }
  else { page(-500, 1, 19, 26); page(0, 1, 20, 6); const k = clamp((t - wordT(S, /on the last page/, 'theo') + .1) / 2.4);
    c.save(); c.beginPath(); c.rect(20, 0, 480 * k + 20, 300); c.clip(); label(c, 'THEO', 60, 50, 44, '#c0392b'); label(c, 'MITTS', 60, 110, 44, '#c0392b'); label(c, 'MRS. OKAFOR', 60, 170, 44, '#c0392b'); label(c, 'BISCUIT', 60, 230, 44, '#c0392b'); c.restore(); }
  c.restore(); glow(c, 960, 560, 900, GL_AMBER, .1); };
// THE SEA: no railway on the hill; a detailed harbour; the dock lined with the Pale
SETS.sea.draw = function (c, t, cam, o) {
  const G = 880, sk = o.sunk || 0, dock = o.dock || 0, blink = o.blink || 0, sm = (a, b) => mix(a, b, sk);
  layer(c, cam, 0, () => { skyFor(c, 'dusk', 1500, lerp(560, 760, sk)); if (sk > 0) { c.fillStyle = `rgba(10,8,24,${sk * .55})`; c.fillRect(0, 0, W, H); } });
  layer(c, cam, .6, () => { c.translate(-620, -120);
    vgrad(c, -1500, 640, 6000, 640, [[0, sm('#e9a46a', '#3a3050')], [.2, sm('#7a6a8a', '#1c1a30')], [1, sm('#3a4a6a', '#0c0e1c')]]);
    for (let i = 0; i < 60; i++) { const y = 660 + (i % 12) * 22, x = -1400 + ((i * 397 + t * 26 * (i % 3 + 1)) % 6000); cap(c, x, y, x + 60 + (i % 4) * 30, y, 3, `rgba(255,220,170,${.35 * (1 - sk)})`); }
    // the harbour: quay, warehouses, cranes, a lighthouse on the breakwater
    c.fillStyle = sm('#6a6a74', '#1c1c26'); c.fillRect(1860, 760, 1480, 44); for (let i = 0; i < 12; i++) cap(c, 1880 + i * 124, 804, 1880 + i * 124, 870, 10, sm('#4a4a54', '#141420'));
    for (let i = 0; i < 4; i++) { rr(c, 2000 + i * 330, 660, 260, 100, 4); fl(c, sm(['#8a6a5a', '#6a7a8a', '#8a7a5a', '#7a6a7a'][i], '#22202a')); poly(c, [[1990 + i * 330, 662], [2130 + i * 330, 620], [2270 + i * 330, 662]], sm('#5a4a4a', '#1a1820')); }
    for (const cx of [2150, 2900]) { cap(c, cx, 760, cx, 520, 10, sm('#c88a3a', '#3a2a1a')); cap(c, cx, 530, cx + 180, 500, 8, sm('#c88a3a', '#3a2a1a')); cap(c, cx + 170, 502, cx + 170, 600, 2, '#2a2a30'); }
    cap(c, 3340, 790, 3700, 790, 24, sm('#7a7a80', '#20202a')); rr(c, 3660, 640, 50, 150, 10); fl(c, sm('#f4f2ea', '#3a3a44')); c.fillStyle = sm('#c7413a', '#3a1a1a'); c.fillRect(3660, 680, 50, 24); c.fillRect(3660, 730, 50, 24); circ(c, 3685, 630, 18); fl(c, sk > .3 ? '#ffe9a0' : '#f4f2ea'); if (sk > .3) glow(c, 3685, 630, 200, GL_AMBER, .5 * sk);
    // three ships: hull + waterline, superstructure with portholes and windows, funnel with a stripe, masts with rigging and a light, lifeboats, flags
    [[1960, 1.25], [2420, 1.45], [2880, 1.2]].forEach(([sx, k], si) => { c.save(); c.translate(sx, 760); c.scale(k, k); const hull = sm('#4e5864', '#161a24');
      ell(c, 0, 62, 220, 10); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill(); poly(c, [[-210, -24], [240, -24], [196, 56], [-176, 56]], hull); c.fillStyle = sm('#c0392b', '#3a1a1a'); c.fillRect(-180, 40, 372, 12); c.fillStyle = sm('#e9e1c8', '#2a2a30'); c.fillRect(-206, -24, 444, 6);
      for (let p = 0; p < 9; p++) { circ(c, -150 + p * 40, 10, 5); fl(c, sk > .3 ? '#ffd977' : sm('#2a2e3a', '#0e1018')); }
      rr(c, -120, -100, 210, 76, 6); fl(c, sm('#d8dcdf', '#2a2e3a')); for (let w = 0; w < 6; w++) { c.fillStyle = sk > .2 && (w + si) % 3 ? '#ffd977' : sm('#3a4a5a', '#141824'); c.fillRect(-104 + w * 32, -84, 20, 16); }
      rr(c, -70, -150, 120, 52, 6); fl(c, sm('#e8ecef', '#30343e')); c.fillStyle = sm('#3a4a5a', '#141824'); c.fillRect(-60, -138, 100, 14);
      rr(c, 70, -160, 40, 70, 4); fl(c, sm('#2a2e36', '#14161c')); c.fillStyle = sm('#c8412d', '#3a1a1a'); c.fillRect(70, -146, 40, 14);
      for (const lb of [-100, 40]) { rr(c, lb, -36, 54, 14, 7); fl(c, sm('#f28a3a', '#3a2a1a')); }
      cap(c, -10, -150, -10, -250, 6, sm('#3a3a44', '#1a1a22')); cap(c, 160, -24, 160, -170, 4, sm('#3a3a44', '#1a1a22')); c.strokeStyle = 'rgba(40,40,50,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, -250); c.lineTo(-200, -24); c.moveTo(-10, -250); c.lineTo(160, -170); c.lineTo(236, -24); c.stroke();
      poly(c, [[-10, -248], [26, -240], [-10, -232]], sm('#2f6fa8', '#1a2a3a'));
      const on = blink > 0 ? (Math.floor(t * 2.2) % 2 ? 1 : .2) : .8; circ(c, -10, -254, 8); fl(c, on > .5 ? '#ff5a4a' : '#5a1a14'); if (on > .5) glow(c, -10, -254, 90, GL_RED, .6);
      c.globalAlpha = .25; ell(c, 0, 90, 200, 16); fl(c, sm('#9a8a9a', '#20202a')); c.globalAlpha = 1; c.restore(); });
    // the Pale on the quay: small dark figures in rows, swaying a little, eyes catching the last light
    if (dock > 0) { const R = rng(6); for (let i = 0; i < 70; i++) { const fx = 1880 + R() * 1440, row = i % 3, fy = 772 + row * 10, sc = 46 + row * 6; c.save(); c.globalAlpha = clamp(dock * 2.2 - R() * .9);
      paleFig(c, { x: fx, y: fy, s: sc, pose: 'stand', shade: true, seed: i, t, flip: R() < .5 ? 1 : -1, headTilt: -.15 + Math.sin(t * 1.3 + i) * .04 }); c.restore(); } }
    c.fillStyle = sm('#8a9a7a', '#1c2420'); c.beginPath(); c.moveTo(-1500, 900); c.lineTo(-1500, 650); c.quadraticCurveTo(600, 600, 1500, 700); c.lineTo(1860, 790); c.lineTo(1860, 900); c.fill();
    skyBuildings(c, 15, -1400, 1700, 720, 60, 80, sm('#b8a898', '#2a2630'), sm('#8a7a6a', '#1a1620'), sk * .4, null);
  });
  layer(c, cam, 1, () => { // the hilltop: long grass, a fence post or two, wildflowers (no railway here)
    c.fillStyle = sm('#7aa04a', '#1e2a1c'); c.beginPath(); c.moveTo(-2500, 1400); c.lineTo(-2500, G - 40); c.quadraticCurveTo(400, G - 90, 2000, G + 20); c.quadraticCurveTo(2600, G + 70, 3400, G + 400); c.lineTo(3400, 1400); c.fill();
    for (let i = 0; i < 70; i++) weeds(c, -2300 + i * 80 + (i * 37 % 50), G + (i % 4) * 30 + 10, 1, i); for (let i = 0; i < 30; i++) { circ(c, -2200 + i * 170 + (i * 53 % 90), G + 40 + (i % 5) * 26, 6); fl(c, sm(['#f2c230', '#f4f2ea', '#e8483f'][i % 3], '#3a3a40')); }
    for (const fx of [-1600, -1200, -800]) { cap(c, fx, G - 20, fx, G - 130, 10, sm('#8a6a4a', '#241a14')); } cap(c, -1600, G - 110, -800, G - 100, 4, sm('#a08060', '#2a2018'));
    glow(c, 1500, lerp(560, 760, sk), 1400, 'rgba(255,170,90,A)', .25 * (1 - sk)); });
};
