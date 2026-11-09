// ---------- sets A: basement, street (day), underpass, depot ----------
// A set = { ground(x,pose) -> y of the surface a character at x stands/sits/lies on, draw(c,t,cam,o), spots:{shadows:[[x,y]],reveal:[x,y]}, cx: default camera x }
const SETS = {};
function bricks(c, x, y, w, h, col, mortar, bw = 90, bh = 40, seed = 1) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = col; c.fillRect(x, y, w, h);
  c.strokeStyle = mortar; c.lineWidth = 2; const R = rng(seed);
  for (let r = 0, yy = y; yy < y + h; r++, yy += bh) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); for (let xx = x + (r % 2) * bw / 2; xx < x + w; xx += bw) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + bh); c.stroke(); if (R() < .16) { c.fillStyle = R() < .5 ? 'rgba(0,0,0,.12)' : 'rgba(255,230,200,.07)'; c.fillRect(xx + 2, yy + 2, bw - 4, bh - 4); } } }
  c.restore();
}
function weeds(c, x, y, s, seed = 1) {
  const R = rng(seed); c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 6; i++) { const a = (R() - .5) * 1.4, l = 24 + R() * 34; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.sin(a) * l * .3, -l * .6, Math.sin(a) * l, -l); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = R() < .5 ? '#5f9a46' : '#4a8036'; c.stroke(); }
  c.restore();
}
function wreck(c, x, y, s, col, flip = 1, seed = 1) { // car, roof ~0.8 of a person (s = person height)
  const k = s * .0052, R = rng(seed); c.save(); c.translate(x, y); c.scale(k * flip, k);
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, 230, 14); c.fill();
  poly(c, [[-220, -50], [-220, -105], [-150, -118], [-95, -190], [60, -190], [120, -122], [215, -108], [220, -50]], col);
  poly(c, [[-80, -122], [-50, -178], [50, -178], [90, -122]], '#aebcc4'); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-60, -170, 16, 44);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-220, -70, 440, 20);
  for (const wx of [-125, 128]) { circ(c, wx, -26, 36); fl(c, '#23242a'); circ(c, wx, -26, 15); fl(c, '#8a8e94'); }
  c.fillStyle = '#5f9a46'; for (let i = 0; i < 8; i++) { ell(c, -80 + R() * 160, -188 + R() * 6, 22 + R() * 20, 10); c.fill(); }
  c.restore();
}
function lamppost(c, x, y, h) { cap(c, x, y, x, y - h, 12, '#3a3f44'); c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + 10, y - h - 50, x + 70, y - h - 40); c.lineWidth = 10; c.strokeStyle = '#3a3f44'; c.stroke(); ell(c, x + 76, y - h - 36, 22, 9); fl(c, '#8d949a'); }
function skyBuildings(c, seed, x0, x1, base, hMin, hVar, col, win, winLit = 0, vine = '#5f9a46') {
  const R = rng(seed); let x = x0;
  while (x < x1) { const bw = 120 + R() * 150, bh = hMin + R() * hVar; c.fillStyle = col; c.fillRect(x, base - bh, bw, bh + 700);
    for (let wy = base - bh + 26; wy < base - 20; wy += 46) for (let wx = x + 16; wx < x + bw - 24; wx += 36) { const r = R(); c.fillStyle = r < winLit ? '#e9b868' : win; c.fillRect(wx, wy, 18, 26); }
    if (vine) for (let i = 0; i < 3; i++) { ell(c, x + R() * bw, base - bh + R() * 40, 18 + R() * 30, 10 + R() * 8); fl(c, vine); }
    x += bw + 6 + R() * 22; }
}
function sunShafts(c, a, n = 5, x0 = 0, x1 = 1920, H0 = 1080) { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const bx = x0 + (x1 - x0) * (i + .5) / n, g = c.createLinearGradient(bx, 0, bx - 220, H0); g.addColorStop(0, `rgba(255,238,190,${a})`); g.addColorStop(1, 'rgba(255,238,190,0)'); c.fillStyle = g; poly(c, [[bx - 60, 0], [bx + 90, 0], [bx - 130, H0], [bx - 330, H0]]); c.fill(); } c.restore(); }

// ===== BASEMENT =====
SETS.basement = {
  cx: 960, ground: () => 900, spots: { reveal: [1560, 760] },
  draw(c, t, cam, o) {
    layer(c, cam, 1, () => {
      const F = 900; bricks(c, -900, -500, 3900, F + 500, '#5e5852', '#3c3834', 110, 46, 3);
      vgrad(c, -900, -500, 3900, 1500, [[0, 'rgba(0,0,0,.35)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]);
      // small high window with morning light
      const dw = o.dawn == null ? .8 : o.dawn; rr(c, 1380, 120, 300, 130, 8); fl(c, mix('#2a3048', '#f6d58a', dw)); cap(c, 1530, 120, 1530, 250, 6, '#3a3430');
      c.save(); c.globalCompositeOperation = 'screen'; poly(c, [[1380, 250], [1680, 250], [1330, F], [830, F]]); fl(c, `rgba(255,214,140,${.22 * dw})`); c.restore();
      // stairs up on the left to the heavy door
      for (let i = 0; i < 7; i++) { rr(c, -160 + i * 62, F - 62 * (i + 1), 62 * (7 - i) + 70, 62 * (i + 1), 0); fl(c, i % 2 ? '#6c665f' : '#736d66'); }
      rr(c, -300, F - 560, 200, 500, 6); fl(c, '#4a3a2e'); cap(c, -280, F - 420, -130, F - 420, 10, '#2a2a2e'); cap(c, -280, F - 200, -130, F - 200, 10, '#2a2a2e');
      // shelves of supplies
      rr(c, 1700, F - 640, 560, 640, 6); fl(c, '#6b4a30'); for (let r = 1; r < 4; r++) cap(c, 1700, F - 640 + r * 160, 2260, F - 640 + r * 160, 12, '#4a3220');
      const R = rng(6); for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) { const cx = 1720 + q * 66; rr(c, cx, F - 640 + r * 160 + 70, 50, 84, 8); fl(c, ['#c94b3b', '#e0b13a', '#4f86c6', '#6a8f4f'][(q + r + (R() < .3 ? 1 : 0)) % 4]); }
      for (let i = 0; i < 6; i++) { rr(c, 1000 + i * 54, F - 170, 46, 170, 10); fl(c, i % 2 ? '#7fb2c6' : '#9cc6d6'); rr(c, 1010 + i * 54, F - 190, 26, 24, 4); fl(c, '#5d8ea2'); }
      c.fillStyle = '#3e3834'; c.fillRect(-900, F, 3900, 400); cap(c, -900, F, 3000, F, 5, '#2e2a27');
      for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-900, F + 20 + i * 36 + i * i * 2, 3900, 3); }
      // blankets
      rr(c, 560, F - 22, 330, 24, 12); fl(c, '#7a8c68'); rr(c, 1380, F - 20, 330, 22, 11); fl(c, '#8a6a58');
      // lantern
      const lx = 1160; c.save(); cap(c, lx, F, lx, F - 20, 4, '#3a3a3e'); rr(c, lx - 24, F - 104, 48, 84, 10); fl(c, '#ffd88a'); rr(c, lx - 30, F - 116, 60, 14, 5); fl(c, '#3a3a3e'); c.restore();
      glow(c, lx, F - 70, 900, GL_AMBER, .4);
    });
  },
};
// ===== STREET (day): parallax city, wrecked cars, shadows to hide in; o.variant 'school' adds a playground, o.ruinX a collapsed highway =====
SETS.street = {
  cx: 960, ground: () => 880, spots: { shadows: [[1215, 740], [1775, 740], [2975, 740], [3615, 740]], reveal: [1775, 740] },
  draw(c, t, cam, o) {
    const tod = o.tod || 'day', amb = tod === 'dusk' ? .35 : 0;
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, mix('#bcc9c7', '#6a5a7a', amb)], [.6, mix('#d8e0dc', '#d98a5e', amb)], [1, mix('#e6ebe4', '#f0b070', amb)]]); glow(c, 1500, 330, 520, GL_WHITE, .5); });
    layer(c, cam, .18, () => skyBuildings(c, 11, -400, 3200, 760, 380, 420, mix('#b9c6c2', '#9d8a92', amb), mix('#aebbb7', '#8d7a84', amb), 0, '#9fb99a'));
    layer(c, cam, .4, () => skyBuildings(c, 23, -900, 6200, 840, 520, 520, mix('#a2b3ae', '#85727c', amb), mix('#93a5a0', '#76646e', amb), 0, '#7fa87a'));
    layer(c, cam, 1, () => {
      const G = 880;
      // near buildings (street level) with dark doorways = the Pale's shadows
      const R = rng(41);
      for (let b = 0; b < 12; b++) { const bx = -900 + b * 600 + (b % 2) * 40, bh = 560 + (b * 97 % 260); c.fillStyle = mix('#7e8f8a', '#6d5d66', amb); c.fillRect(bx, G - bh, 540, bh + 40); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(bx, G - bh, 540, 18);
        for (let wy = G - bh + 60; wy < G - 230; wy += 90) for (let wx = bx + 40; wx < bx + 500; wx += 80) { c.fillStyle = R() < .3 ? '#41504d' : '#5d6e6a'; c.fillRect(wx, wy, 44, 58); }
        for (let i = 0; i < 6; i++) { ell(c, bx + R() * 540, G - bh + R() * 50, 24 + R() * 28, 12 + R() * 8); fl(c, '#5f9a46'); }
        // shopfront: dark doorway
        rr(c, bx + 190, G - 250, 170, 250, 4); fl(c, '#171a1c'); c.fillStyle = 'rgba(30,36,36,.9)'; c.fillRect(bx + 190, G - 250, 170, 250); c.fillStyle = '#3e4a4a'; c.fillRect(bx + 170, G - 262, 210, 16);
        if (o.lurk !== false) { c.save(); c.beginPath(); c.rect(bx + 190, G - 250, 170, 250); c.clip(); paleFig(c, { x: bx + 275, y: G + 4, s: 400, pose: 'stand', shade: true, seed: b, flip: b % 2 ? 1 : -1, t: o.t || 0, id: 'lurk' }); c.restore(); } }
      c.fillStyle = '#a9aca4'; c.fillRect(-900, G, 6200, 70); c.fillStyle = '#8d908a'; c.fillRect(-900, G + 70, 6200, 16); c.fillStyle = '#5f6460'; c.fillRect(-900, G + 86, 6200, 400);
      c.fillStyle = 'rgba(230,220,170,.35)'; for (let i = -4; i < 30; i++) c.fillRect(i * 240, G + 250, 130, 12);
      const Rw = rng(9); for (let i = 0; i < 70; i++) weeds(c, -900 + Rw() * 6200, G + (Rw() < .5 ? 72 : 100 + Rw() * 260), .7 + Rw() * .6, i);
      c.strokeStyle = 'rgba(25,28,30,.5)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { let cx = -900 + Rw() * 6200, cy = G + 100 + Rw() * 320; c.beginPath(); c.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (Rw() - .3) * 70; cy += (Rw() - .5) * 30; c.lineTo(cx, cy); } c.stroke(); }
      for (const [cxx, col, f, sd] of [[420, '#8a4b3a', 1, 1], [1980, '#4a6a8a', -1, 2], [3300, '#8a7a3a', 1, 3], [4500, '#5a6a50', -1, 4]]) wreck(c, cxx, G + 26, 410, col, f, sd);
      lamppost(c, 1250, G + 70, 560); lamppost(c, 3150, G + 70, 560);
      if (o.variant === 'school') { // playground
        const px = 500; cap(c, px, G + 30, px + 700, G + 30, 8, '#4a5056'); for (let i = 0; i < 12; i++) cap(c, px + i * 62, G + 30, px + i * 62, G - 100, 6, '#4a5056');
        circ(c, 1100, G - 20, 150); fl(c, '#7a8a86'); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .3; poly(c, [[1100, G - 20], [1100 + Math.cos(a) * 150, G - 20 + Math.sin(a) * 40], [1100 + Math.cos(a + 1) * 150, G - 20 + Math.sin(a + 1) * 40]], k % 2 ? '#c8412d' : '#3d7ab8'); }
        cap(c, 1100, G - 20, 1100, G - 120, 12, '#4a5056');
        cap(c, 1500, G + 40, 1560, G - 280, 14, '#6a4a30'); cap(c, 1760, G + 40, 1700, G - 280, 14, '#6a4a30'); cap(c, 1540, G - 280, 1720, G - 280, 14, '#6a4a30'); cap(c, 1590, G - 280, 1590, G - 90, 4, '#222'); cap(c, 1660, G - 280, 1660, G - 90, 4, '#222'); rr(c, 1570, G - 96, 40, 12, 3); fl(c, '#c8412d'); rr(c, 1640, G - 96, 40, 12, 3); fl(c, '#3d7ab8');
      }
      if (o.ruinX != null) { const rx = o.ruinX; poly(c, [[rx, 120], [rx + 1300, 70], [rx + 1300, 330], [rx, 360]], '#8e9289'); poly(c, [[rx - 40, 330], [rx + 80, 330], [rx + 60, G + 40], [rx - 80, G + 40]], '#7a7d76'); poly(c, [[rx + 1000, 300], [rx + 1300, 300], [rx + 1300, G + 40], [rx + 1000, G + 40]], '#6a6d66');
        c.fillStyle = '#171a1c'; c.fillRect(rx - 80, 360, 1380, G - 330); glow(c, rx + 700, 600, 600, 'rgba(0,0,0,A)', .0); for (let i = 0; i < 9; i++) cap(c, rx + 20 + i * 130, 150, rx + 20 + i * 130 + 30, 40, 8, '#4a4a46'); }
    });
    if (tod === 'day') { layer(c, cam, 1, () => sunShafts(c, .1, 6, -300, 5600, 880)); }
  },
};
// ===== UNDERPASS: concrete tunnel, golden light shafts to hop between, a hundred sleepers in the shade =====
const UP_SHAFTS = [560, 1250, 1960, 2680, 3440];
SETS.underpass = {
  cx: 960, ground: () => 860, spots: { shadows: [[1000, 700], [2300, 700], [3100, 700]], reveal: [1700, 640] },
  draw(c, t, cam, o) {
    const dark = o.dark || 0, alert = o.alert || 0;
    layer(c, cam, 0, () => { c.fillStyle = '#16191c'; c.fillRect(0, 0, W, H); });
    layer(c, cam, 1, () => {
      const G = 860; vgrad(c, -400, 0, 5600, G, [[0, '#2a2e31'], [1, '#3b4044']]); c.fillStyle = '#34383b'; c.fillRect(-400, G, 5600, 400);
      c.fillStyle = '#1d2023'; c.fillRect(-400, 0, 5600, 150); for (let i = 0; i < 9; i++) { c.fillStyle = '#23272a'; c.fillRect(300 + i * 560, 140, 90, G - 140); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(300 + i * 560, 140, 14, G - 140); }
      const R = rng(12); for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.beginPath(); let cx = R() * 5000, cy = 150; c.moveTo(cx, cy); for (let k = 0; k < 6; k++) { cx += (R() - .5) * 50; cy += 90; c.lineTo(cx, cy); } c.stroke(); }
      for (let i = 0; i < 14; i++) cap(c, 120 + i * 360, 150, 160 + i * 360, 230 + (i % 3) * 60, 5, '#111');
      // sleepers along the back wall, in the shade between the shafts
      const Rs = rng(77); for (let i = 0; i < 46; i++) { const sx = 200 + Rs() * 4000, near = UP_SHAFTS.some(u => Math.abs(sx - u) < 190); if (near) continue; paleFig(c, { x: sx, y: G + 10 + Rs() * 20, s: 500, pose: alert > .5 && Rs() < alert ? 'stand' : 'sit', shade: true, seed: i, flip: Rs() < .5 ? -1 : 1, t, sleep: alert < .3, ph: 0 }); }
      for (const [cx2, col, f, sd] of [[800, '#5a6a50', 1, 5], [2300, '#6a5a50', -1, 6], [3900, '#4a5a6a', 1, 7]]) wreck(c, cx2, G + 60, 410, col, f, sd);
      // golden pillars of light
      if (dark < 1) { c.save(); c.globalCompositeOperation = 'screen'; for (const u of UP_SHAFTS) { const g = c.createLinearGradient(u, 140, u - 120, G); g.addColorStop(0, `rgba(255,222,150,${.5 * (1 - dark)})`); g.addColorStop(1, `rgba(255,222,150,${.22 * (1 - dark)})`); c.fillStyle = g; poly(c, [[u - 50, 140], [u + 50, 140], [u + 80, G], [u - 150, G]]); c.fill(); ell(c, u - 35, G + 8, 120, 16); c.fillStyle = `rgba(255,236,190,${.55 * (1 - dark)})`; c.fill(); } c.restore(); }
      // bright exits at both ends
      const eg = c.createLinearGradient(-400, 0, 300, 0); eg.addColorStop(0, 'rgba(255,250,225,.9)'); eg.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = eg; c.fillRect(-400, 0, 700, 1080);
      const eg2 = c.createLinearGradient(4700, 0, 4100, 0); eg2.addColorStop(0, 'rgba(255,250,225,.95)'); eg2.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = eg2; c.fillRect(4100, 0, 1100, 1080);
      if (dark > 0) { c.fillStyle = `rgba(6,8,12,${.55 * dark})`; c.fillRect(-400, 0, 5600, 1080); }
    });
  },
};
// ===== DEPOT: Pier Road fuel tanks; o.sun 0..1 = how long the shadows are =====
SETS.depot = {
  cx: 960, ground: () => 880, spots: { shadows: [[1250, 760], [2150, 760]], reveal: [1700, 740] },
  draw(c, t, cam, o) {
    const sun = o.sun || 0, warm = .25 + sun * .5;
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, mix('#c3cfd0', '#5a4a72', warm * .6)], [.65, mix('#e2e6dc', '#e98a52', warm)], [1, mix('#eceee2', '#f6b46a', warm)]]); glow(c, 400 + sun * 160, 760 - sun * 80, 560, GL_AMBER, .35 + sun * .35); });
    layer(c, cam, .3, () => skyBuildings(c, 55, -300, 3400, 700, 300, 360, mix('#a9b6b2', '#8a7384', warm * .6), '#9aa8a4', 0, '#8fb08a'));
    layer(c, cam, 1, () => {
      const G = 880; c.fillStyle = '#8c8f88'; c.fillRect(-900, G, 6000, 500);
      c.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 20; i++) c.fillRect(-900 + i * 330, G + 120 + (i % 3) * 80, 260, 6);
      const tanks = [[700, 560], [1500, 640], [2400, 580], [3300, 620], [4100, 560]];
      for (const [tx, th] of tanks) { const tw = 520; rr(c, tx - tw / 2, G - th, tw, th, 18); fl(c, mix('#9aa4a6', '#a58c8c', warm * .5)); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(tx - tw / 2 + 30, G - th, 60, th); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(tx + tw / 2 - 90, G - th, 90, th); ell(c, tx, G - th, tw / 2, 28); fl(c, '#b2bcbe'); for (let k = 1; k < 5; k++) cap(c, tx - tw / 2, G - th + k * th / 5, tx + tw / 2, G - th + k * th / 5, 4, 'rgba(0,0,0,.14)'); cap(c, tx + tw / 2 - 40, G, tx + tw / 2 - 40, G - th - 90, 8, '#5a5e64');
        // long shadow on the ground, reaching further as the sun sinks
        const sl = 360 + sun * 1100; c.save(); c.globalAlpha = .55; poly(c, [[tx - tw / 2, G], [tx + tw / 2, G], [tx + tw / 2 + sl, G + 90], [tx - tw / 2 + sl, G + 90]], '#1a1a22'); c.restore(); }
      for (const sx of [1250, 2150, 3050]) for (let k = 0; k < 3; k++) paleFig(c, { x: sx + k * 90 + 20, y: G + 30 + k * 10, s: 500, pose: 'sit', shade: true, seed: k + sx, sleep: true, t, flip: k % 2 ? -1 : 1 });
      // pump station + red-cap drum
      rr(c, 1640, G - 200, 230, 200, 10); fl(c, '#6a7a8a'); rr(c, 1680, G - 150, 80, 60, 6); fl(c, '#22282e'); cap(c, 1800, G - 100, 1860, G - 40, 10, '#3a3a40'); circ(c, 1860, G - 40, 14); fl(c, '#3a3a40'); rr(c, 1560, G - 170, 80, 170, 12); fl(c, '#b43a2a'); rr(c, 1572, G - 182, 56, 18, 6); fl(c, '#8a251a');
      for (let i = 0; i < 9; i++) weeds(c, -900 + i * 700 + (i * 53 % 200), G + 6, .8, i);
      if (sun > .55) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,150,80,${(sun - .55) * .35})`; c.fillRect(-900, 0, 6000, 1080); c.restore(); }
    });
  },
};
