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
      // ceiling: joists, a water pipe and a cable, a bare bulb (off) on its cord
      c.fillStyle = '#3a332d'; c.fillRect(-900, -500, 3900, 470); for (let k = 0; k < 22; k++) { rr(c, -880 + k * 180, -40, 60, 70, 4); fl(c, '#4a4038'); } cap(c, -900, 60, 3000, 60, 22, '#6a6e72'); cap(c, -900, 54, 3000, 54, 5, 'rgba(255,255,255,.15)');
      for (let k = 0; k < 8; k++) cap(c, -700 + k * 480, 50, -700 + k * 480, 72, 10, '#4a4e52'); c.beginPath(); c.moveTo(-900, 96); for (let x = -900; x < 3000; x += 160) c.quadraticCurveTo(x + 80, 120, x + 160, 96); c.lineWidth = 5; c.strokeStyle = '#1e1e22'; c.stroke();
      cap(c, 700, 30, 700, 220, 3, '#1e1e22'); rr(c, 686, 220, 28, 22, 4); fl(c, '#3a3a3e'); ell(c, 700, 262, 22, 28); fl(c, 'rgba(230,230,210,.55)');
      // the staircase up to the street door: seven solid steps with nosings, a stringer, a handrail and balusters
      const SX = 400, RUN = 62, RISE = 50, NS = 7, LAND = F - NS * RISE;
      c.fillStyle = '#211c18'; poly(c, [[SX, F], [SX - NS * RUN, LAND], [SX - NS * RUN, F]]); c.fill();
      for (let i = 0; i < 4; i++) { rr(c, SX - 330 + i * 70, F - 80 - (i % 2) * 40, 64, 80 + (i % 2) * 40, 4); fl(c, '#5a4632'); }   // boxes under the stairs
      for (let k = 0; k < NS; k++) { const x0 = SX - (k + 1) * RUN, top = F - (k + 1) * RISE; rr(c, x0, top, RUN + 8, RISE, 0); fl(c, k % 2 ? '#6c665f' : '#736d66'); c.fillStyle = '#8a837a'; c.fillRect(x0 - 4, top, RUN + 12, 9); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0, top + 9, RUN + 8, 6); }
      rr(c, -560, LAND, SX - NS * RUN + 560, 14, 2); fl(c, '#8a837a'); c.fillStyle = '#5e5852'; c.fillRect(-560, LAND + 14, SX - NS * RUN + 560, F - LAND - 14);                                  // landing
      cap(c, SX + 6, F - 8, SX - NS * RUN - 6, LAND - 8, 18, '#4a3a2e');                                                                                                                         // stringer
      for (let k = 0; k <= NS; k++) { const bx = SX - k * RUN - 20, by = F - k * RISE; cap(c, bx, by - 6, bx, by - 230, 7, '#3a2e24'); } cap(c, SX - 20, F - 236, SX - NS * RUN - 20, LAND - 236, 12, '#5a4632'); cap(c, SX - NS * RUN - 20, LAND - 236, -520, LAND - 236, 12, '#5a4632');
      // the heavy door on the landing: planks, iron straps, three bolts, a crossbar in its brackets, the daylight leaking underneath
      const DX = -330, DW = 230, DT = LAND - 560; rr(c, DX - 26, DT - 26, DW + 52, 586, 6); fl(c, '#3a2e24');
      rr(c, DX, DT, DW, 560, 4); fl(c, '#6a4a30'); for (let k = 1; k < 5; k++) cap(c, DX + k * DW / 5, DT + 6, DX + k * DW / 5, DT + 554, 3, '#4e3622');
      for (const yy of [DT + 70, DT + 270, DT + 470]) { rr(c, DX - 8, yy, DW + 8, 22, 4); fl(c, '#2e2e32'); circ(c, DX + 30, yy + 11, 5); fl(c, '#6a6a70'); circ(c, DX + DW - 30, yy + 11, 5); fl(c, '#6a6a70'); }
      for (const yy of [DT + 160, DT + 330, DT + 400]) { rr(c, DX + DW - 70, yy, 60, 18, 4); fl(c, '#c9a23a'); rr(c, DX + DW - 6, yy - 6, 30, 30, 4); fl(c, '#2e2e32'); }
      rr(c, DX - 40, DT + 230, DW + 80, 30, 4); fl(c, '#5a4632'); for (const bx of [DX - 50, DX + DW + 10]) { rr(c, bx, DT + 222, 40, 46, 4); fl(c, '#2e2e32'); }
      circ(c, DX + DW / 2, DT + 120, 9); fl(c, '#1a1a1e'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,220,150,${.5 * (o.dawn == null ? .8 : o.dawn)})`; c.fillRect(DX, LAND - 6, DW, 6); c.restore(); glow(c, DX + DW / 2, LAND, 220, GL_AMBER, .18 * (o.dawn == null ? .8 : o.dawn));
      // fuse box, calendar with crossed-off days, a coat on a hook
      rr(c, 520, 330, 120, 160, 6); fl(c, '#7a8088'); rr(c, 532, 342, 96, 136, 4); fl(c, '#6a7078'); cap(c, 580, 490, 580, 900, 6, '#2a2a2e');
      rr(c, 820, 360, 170, 210, 4); fl(c, '#e9e2d0'); rr(c, 820, 360, 170, 46, 4); fl(c, '#c94b3b'); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const cx2 = 836 + k * 26, cy2 = 424 + r * 36; cap(c, cx2, cy2, cx2 + 16, cy2 + 16, 3, '#6a3a30'); cap(c, cx2 + 16, cy2, cx2, cy2 + 16, 3, '#6a3a30'); }
      circ(c, 1290, 380, 8); fl(c, '#2e2e32'); c.beginPath(); c.moveTo(1290, 380); c.quadraticCurveTo(1230, 470, 1250, 620); c.lineTo(1340, 620); c.quadraticCurveTo(1350, 470, 1290, 380); fl(c, '#4a5a6a');
      // shelves of supplies
      rr(c, 1700, F - 640, 560, 640, 6); fl(c, '#6b4a30'); for (let r = 1; r < 4; r++) cap(c, 1700, F - 640 + r * 160, 2260, F - 640 + r * 160, 12, '#4a3220');
      const R = rng(6); for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) { const cx = 1720 + q * 66; rr(c, cx, F - 640 + r * 160 + 70, 50, 84, 8); fl(c, ['#c94b3b', '#e0b13a', '#4f86c6', '#6a8f4f'][(q + r + (R() < .3 ? 1 : 0)) % 4]); }
      for (let i = 0; i < 6; i++) { rr(c, 1000 + i * 54, F - 170, 46, 170, 10); fl(c, i % 2 ? '#7fb2c6' : '#9cc6d6'); rr(c, 1010 + i * 54, F - 190, 26, 24, 4); fl(c, '#5d8ea2'); }
      c.fillStyle = '#3e3834'; c.fillRect(-900, F, 3900, 400); cap(c, -900, F, 3000, F, 5, '#2e2a27');
      for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-900, F + 20 + i * 36 + i * i * 2, 3900, 3); }
      rr(c, 480, F + 6, 1300, 60, 20); fl(c, '#6a3a34'); c.strokeStyle = '#8a5a3a'; c.lineWidth = 4; rr(c, 500, F + 14, 1260, 44, 16); c.stroke();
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
  cx: 960, follow: true, ground: () => 880, spots: { shadows: [[1215, 740], [1775, 740], [2975, 740], [3615, 740]], reveal: [1775, 740] },
  draw(c, t, cam, o) {
    const tod = o.tod || 'day', amb = tod === 'dusk' ? .35 : tod === 'dawn' ? .22 : 0, school = o.variant === 'school';
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, mix('#bcc9c7', '#6a5a7a', amb)], [.6, mix('#d8e0dc', '#d98a5e', amb)], [1, mix('#e6ebe4', '#f0b070', amb)]]); glow(c, 1500, 330, 520, GL_WHITE, .5); });
    layer(c, cam, .18, () => skyBuildings(c, 11, -400, 3200, 760, 380, 420, mix('#b9c6c2', '#9d8a92', amb), mix('#aebbb7', '#8d7a84', amb), 0, '#9fb99a'));
    layer(c, cam, .4, () => skyBuildings(c, 23, -900, 6200, 840, 520, 520, mix('#a2b3ae', '#85727c', amb), mix('#93a5a0', '#76646e', amb), 0, '#7fa87a'));
    layer(c, cam, 1, () => {
      const G = 880;
      // near buildings (street level) with dark doorways = the Pale's shadows
      const R = rng(41);
      for (let b = 0; b < 12; b++) { const bx = -900 + b * 600 + (b % 2) * 40, bh = 840 + (b * 97 % 300); if (school && bx > -700 && bx < 1900) continue; c.fillStyle = mix('#7e8f8a', '#6d5d66', amb); c.fillRect(bx, G - bh, 540, bh + 40); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(bx, G - bh, 540, 18);
        for (let wy = G - bh + 60; wy < G - 700; wy += 90) for (let wx = bx + 40; wx < bx + 500; wx += 80) { c.fillStyle = R() < .3 ? '#41504d' : '#5d6e6a'; c.fillRect(wx, wy, 44, 58); }
        for (let i = 0; i < 6; i++) { ell(c, bx + R() * 540, G - bh + R() * 50, 24 + R() * 28, 12 + R() * 8); fl(c, '#5f9a46'); }
        // shopfront: dark doorway
        rr(c, bx + 160, G - 640, 230, 640, 4); fl(c, '#171a1c'); c.fillStyle = 'rgba(30,36,36,.9)'; c.fillRect(bx + 160, G - 640, 230, 640); c.fillStyle = '#3e4a4a'; c.fillRect(bx + 140, G - 656, 270, 18); c.fillRect(bx + 140, G - 640, 20, 640); c.fillRect(bx + 390, G - 640, 20, 640);
        if (b === 3) { // the old bakery: sign board, striped awning, display windows with loaves and a cake stand, a hanging pretzel
          c.fillStyle = mix('#e7d6b4', '#b9a08c', amb); c.fillRect(bx, G - 700, 540, 700); c.fillStyle = mix('#cdb995', '#9e8676', amb); for (let k = 0; k < 14; k++) c.fillRect(bx, G - 700 + k * 50, 540, 3);
          rr(c, bx + 20, G - 820, 500, 100, 10); fl(c, mix('#6e3a2c', '#5a3a3a', amb)); rr(c, bx + 32, G - 808, 476, 76, 6); fl(c, mix('#8a4b3a', '#6d4848', amb)); label(c, 'BAKERY', bx + 270, G - 770, 60, '#f2d9a0', 'center');
          for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? mix('#f4efe4', '#c9bdb4', amb) : mix('#c8412d', '#a0444a', amb); c.beginPath(); c.moveTo(bx - 10 + k * 62, G - 712); c.lineTo(bx + 52 + k * 62, G - 712); c.lineTo(bx + 58 + k * 62, G - 650); c.lineTo(bx - 4 + k * 62, G - 650); c.closePath(); c.fill(); c.beginPath(); c.arc(bx + 27 + k * 62, G - 650, 31, 0, Math.PI); c.fill(); }
          c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(bx - 10, G - 620, 560, 14);
          for (const wx of [bx + 18, bx + 412]) { rr(c, wx, G - 520, 112, 330, 6); fl(c, '#4a3a30'); rr(c, wx + 8, G - 512, 96, 314, 4); fl(c, mix('#3b4a4c', '#3a3a44', amb)); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(wx + 14, G - 506, 18, 300);
            c.fillStyle = '#6e5440'; c.fillRect(wx + 8, G - 330, 96, 8); c.fillRect(wx + 8, G - 430, 96, 8);
            for (let k = 0; k < 3; k++) { ell(c, wx + 28 + k * 28, G - 344, 14, 11); fl(c, ['#c98a3e', '#b0702e', '#d9a050'][k]); c.strokeStyle = 'rgba(90,50,20,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(wx + 22 + k * 28, G - 350); c.lineTo(wx + 32 + k * 28, G - 340); c.stroke(); }
            ell(c, wx + 56, G - 448, 34, 12); fl(c, '#d9a050'); rr(c, wx + 48, G - 430, 16, 6, 2); fl(c, '#8a8e94');
            rr(c, wx + 2, G - 190, 108, 190, 4); fl(c, '#6e3a2c'); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(wx + 2, G - 190, 108, 12); }
          cap(c, bx + 470, G - 640, bx + 560, G - 640, 6, '#3a3a3a'); cap(c, bx + 540, G - 640, bx + 540, G - 600, 3, '#3a3a3a');
          c.save(); c.translate(bx + 540, G - 560); c.lineWidth = 14; c.strokeStyle = '#c98a3e'; c.lineCap = 'round'; c.beginPath(); c.arc(-16, 0, 22, Math.PI * .2, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(16, 0, 22, Math.PI * 1.1, Math.PI * .8); c.stroke(); c.restore();
          for (let i = 0; i < 4; i++) { ell(c, bx + 40 + i * 150, G - 826, 30, 10); fl(c, '#5f9a46'); } cap(c, bx + 30, G - 720, bx + 60, G - 560, 5, '#4a7a3a'); }
        if (o.lurk !== false) { c.save(); c.beginPath(); c.rect(bx + 160, G - 640, 230, 640); c.clip(); paleFig(c, { x: bx + 275, y: G + 4, s: 500, pose: 'stand', shade: true, seed: b, flip: b % 2 ? 1 : -1, t: o.t || 0, id: 'lurk' }); c.restore(); } }
      c.fillStyle = '#a9aca4'; c.fillRect(-900, G, 6200, 70); c.fillStyle = '#8d908a'; c.fillRect(-900, G + 70, 6200, 16); c.fillStyle = '#5f6460'; c.fillRect(-900, G + 86, 6200, 400);
      c.fillStyle = 'rgba(230,220,170,.35)'; for (let i = -4; i < 30; i++) c.fillRect(i * 240, G + 250, 130, 12);
      const Rw = rng(9); for (let i = 0; i < 70; i++) weeds(c, -900 + Rw() * 6200, G + (Rw() < .5 ? 72 : 100 + Rw() * 260), .7 + Rw() * .6, i);
      c.strokeStyle = 'rgba(25,28,30,.5)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { let cx = -900 + Rw() * 6200, cy = G + 100 + Rw() * 320; c.beginPath(); c.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (Rw() - .3) * 70; cy += (Rw() - .5) * 30; c.lineTo(cx, cy); } c.stroke(); }
      for (const [cxx, col, f, sd] of [[420, '#8a4b3a', 1, 1], [1980, '#4a6a8a', -1, 2], [3300, '#8a7a3a', 1, 3], [4500, '#5a6a50', -1, 4]]) if ((!school || cxx > 3000) && !(tod === 'dawn' && cxx < 3000) && !(o.cars === false && cxx > 1000 && cxx < 3000)) wreck(c, cxx, G + 26, 410, col, f, sd);
      if (!school) { lamppost(c, 1475, G + 70, 560); lamppost(c, 3150, G + 70, 560); }
      if (school) { // an old two-storey school with its yard fence, and the merry-go-round off to the side, still in the light
        const sx0 = -700, sx1 = 1900; bricks(c, sx0, G - 520, sx1 - sx0, 520, mix('#a86a52', '#8a5a5a', amb), 'rgba(60,30,20,.35)', 70, 30, 9); c.fillStyle = '#6e4a3c'; c.fillRect(sx0, G - 540, sx1 - sx0, 24);
        for (let k = 0; k < 13; k++) for (let r = 0; r < 2; r++) { const wx = sx0 + 60 + k * 195, wy = G - 470 + r * 190; if (r === 1 && k === 6) continue; rr(c, wx, wy, 120, 130, 6); fl(c, '#5d6e74'); cap(c, wx + 60, wy, wx + 60, wy + 130, 5, '#e9e2d0'); cap(c, wx, wy + 65, wx + 120, wy + 65, 5, '#e9e2d0'); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(wx + 8, wy + 8, 24, 50); }
        rr(c, sx0 + 1230, G - 230, 160, 230, 4); fl(c, '#3a2a24'); rr(c, sx0 + 1190, G - 300, 240, 56, 6); fl(c, '#e9e2d0'); label(c, 'SCHOOL', sx0 + 1310, G - 271, 38, '#6e3a2c', 'center');
        for (let i = 0; i < 10; i++) { ell(c, sx0 + 100 + i * 250, G - 525, 40, 14); fl(c, '#5f9a46'); }
        // chain-link fence along the back of the yard
        c.strokeStyle = 'rgba(70,78,84,.55)'; c.lineWidth = 2; for (let fx = sx0; fx < sx1; fx += 28) { c.beginPath(); c.moveTo(fx, G - 40); c.lineTo(fx + 28, G - 220); c.moveTo(fx + 28, G - 40); c.lineTo(fx, G - 220); c.stroke(); }
        for (let fx = sx0; fx <= sx1; fx += 280) cap(c, fx, G - 30, fx, G - 230, 8, '#4a5056'); cap(c, sx0, G - 222, sx1, G - 222, 6, '#4a5056');
        // merry-go-round: a low disc on a centre post with four handle bars
        const mx = 1560; ell(c, mx, G + 4, 175, 16); fl(c, 'rgba(0,0,0,.2)'); cap(c, mx, G, mx, G - 40, 16, '#4a5056'); rr(c, mx - 170, G - 64, 340, 26, 12); fl(c, '#3d7ab8'); rr(c, mx - 170, G - 64, 340, 9, 5); fl(c, '#5a9ad0');
        for (const hx of [-120, -40, 40, 120]) { c.beginPath(); c.moveTo(mx + hx - 18, G - 64); c.lineTo(mx + hx - 18, G - 130); c.quadraticCurveTo(mx + hx, G - 150, mx + hx + 18, G - 130); c.lineTo(mx + hx + 18, G - 64); c.lineWidth = 7; c.strokeStyle = hx < 0 ? '#c8412d' : '#e0b13a'; c.stroke(); }
      }
      if (o.arrow) { // painted high on a clean stretch of wall, well above everyone's heads
        const ax = 2840, ay = G - 860; rr(c, ax - 300, ay - 140, 600, 330, 10); fl(c, mix('#8d9c97', '#76666e', amb)); c.fillStyle = 'rgba(0,0,0,.06)'; for (let k = 0; k < 6; k++) c.fillRect(ax - 300, ay - 140 + k * 55, 600, 3);
        c.save(); c.translate(ax, ay); c.rotate(-.03); poly(c, [[-200, -34], [70, -34], [70, -90], [200, 0], [70, 90], [70, 34], [-200, 34]], '#f2c230'); c.restore();
        label(c, 'HAVEN', ax - 30, ay + 140, 76, '#f2c230', 'center'); c.save(); c.translate(ax + 160, ay + 138); c.scale(1.3, 1.3); c.fillStyle = '#e8483f'; c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-40, -10, -20, -40, 0, -18); c.bezierCurveTo(20, -40, 40, -10, 0, 20); c.fill(); c.restore();
        for (let k = 0; k < 5; k++) cap(c, ax - 150 + k * 70, ay + 40, ax - 150 + k * 70, ay + 60 + (k % 3) * 22, 5, 'rgba(242,194,48,.7)'); }
      if (o.ruinX != null) { // a collapsed elevated highway: a deck high above the street on big columns, one span fallen as a ramp, the dark underneath
        const rx = o.ruinX, dk = G - 800, D = 150;
        c.fillStyle = '#0d0f11'; c.fillRect(rx + 140, dk + D, 2400, G - dk - D); vgrad(c, rx + 140, dk + D, 900, G - dk - D, [[0, 'rgba(40,44,46,.55)'], [1, 'rgba(10,12,14,0)']]);
        rr(c, rx + 260, dk, 2400, D, 6); fl(c, '#8e9289'); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(rx + 260, dk + D - 40, 2400, 40); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(rx + 260, dk, 2400, 12);
        for (let i = 0; i < 12; i++) cap(c, rx + 290 + i * 200, dk, rx + 290 + i * 200, dk - 50, 7, '#5a5e5a'); cap(c, rx + 260, dk - 46, rx + 2660, dk - 46, 8, '#5a5e5a');
        rr(c, rx + 520, dk - 120, 280, 70, 8); fl(c, '#2f7a4a'); label(c, 'I-90  EAST', rx + 660, dk - 85, 34, '#f4f2ea', 'center'); cap(c, rx + 560, dk - 50, rx + 560, dk, 6, '#4a4e4a'); cap(c, rx + 760, dk - 50, rx + 760, dk, 6, '#4a4e4a');
        poly(c, [[rx + 270, dk], [rx + 260, dk + D], [rx - 160, G + 40], [rx - 330, G + 40]], '#7d8178'); poly(c, [[rx - 330, G + 40], [rx - 160, G + 40], [rx - 190, G + 6], [rx - 380, G + 18]], '#6a6d66');
        for (let i = 0; i < 7; i++) cap(c, rx + 270 - i * 4, dk + D, rx + 250 - i * 60, dk + D + 80 + (i % 3) * 50, 5, '#3a3c3a');
        for (const px of [rx + 200, rx + 1000, rx + 1800]) { rr(c, px, dk + D, 130, G - dk - D, 6); fl(c, '#6f736c'); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px + 90, dk + D, 40, G - dk - D); rr(c, px - 30, dk + D - 4, 190, 40, 6); fl(c, '#7d8178'); }
        for (let i = 0; i < 8; i++) { ell(c, rx + 400 + i * 280, dk - 6, 46, 14); fl(c, '#5f9a46'); } for (let i = 0; i < 5; i++) cap(c, rx + 420 + i * 430, dk + D, rx + 430 + i * 430, dk + D + 120 + (i % 2) * 90, 6, '#4a7a3a'); }
    });
    if (tod === 'day') { layer(c, cam, 1, () => sunShafts(c, .1, 6, -300, 5600, 880)); }
  },
};
// ===== UNDERPASS: concrete tunnel, golden light shafts to hop between, a hundred sleepers in the shade =====
const UP_SHAFTS = [560, 1250, 1960, 2680, 3440];
// the tunnel runs x 0..4440; outside each mouth is daylight (the entrance street on the left, the far side on the right)
const UP_IN = 0, UP_OUT = 4440;
function tunnelMouth(c, x, G, side) { // concrete portal: a pillar and the deck edge; side -1 = entrance (outside on the left), +1 = exit
  rr(c, x - 70, 0, 140, G, 4); fl(c, '#5a5e60'); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(side < 0 ? x - 70 : x + 40, 0, 30, G);
  rr(c, x - 400, 40, 800, 120, 6); fl(c, '#6c706c'); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 400, 130, 800, 30);
}
function daylightOutside(c, x0, x1, G) {
  vgrad(c, x0, -300, x1 - x0, G + 300, [[0, '#cfdcd8'], [.75, '#e9eee6'], [1, '#f2f2e8']]); glow(c, (x0 + x1) / 2, 300, 700, GL_WHITE, .5);
  const R = rng(x0 | 0); for (let i = 0; i < 6; i++) { const bx = x0 + 60 + i * ((x1 - x0) / 6), bh = 260 + R() * 260; c.fillStyle = '#b9c6c2'; c.fillRect(bx, G - 120 - bh, (x1 - x0) / 6 - 30, bh + 120); }
  c.fillStyle = '#a9aca4'; c.fillRect(x0, G, x1 - x0, 400); for (let i = 0; i < 8; i++) weeds(c, x0 + 80 + i * (x1 - x0) / 8, G + 6, .8, i + (x0 | 0));
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,240,200,.25)'; c.fillRect(x0, G - 20, x1 - x0, 60); c.restore();
}
SETS.underpass = {
  cx: 960, follow: true, minX: 300, ground: () => 860, spots: { shadows: [[1000, 700], [2300, 700], [3100, 700]], reveal: [1700, 640] },
  draw(c, t, cam, o) {
    const dark = o.dark || 0, alert = o.alert || 0, G = 860;
    layer(c, cam, 0, () => { c.fillStyle = '#16191c'; c.fillRect(0, 0, W, H); });
    layer(c, cam, 1, () => {
      const BK = G - 110; vgrad(c, UP_IN, 0, UP_OUT - UP_IN, BK, [[0, '#2a2e31'], [1, '#3b4044']]); vgrad(c, UP_IN, BK, UP_OUT - UP_IN, 520, [[0, '#2c3033'], [.3, '#34383b'], [1, '#3a3e41']]); cap(c, UP_IN, BK, UP_OUT, BK, 4, '#202326');
      c.fillStyle = '#1d2023'; c.fillRect(UP_IN, 0, UP_OUT - UP_IN, 150); for (let i = 0; i < 8; i++) { c.fillStyle = '#23272a'; c.fillRect(300 + i * 560, 140, 90, BK - 140); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(300 + i * 560, 140, 14, BK - 140); }
      const R = rng(12); for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.beginPath(); let cx = 100 + R() * 4200, cy = 150; c.moveTo(cx, cy); for (let k = 0; k < 6; k++) { cx += (R() - .5) * 50; cy += 90; c.lineTo(cx, cy); } c.stroke(); }
      for (let i = 0; i < 12; i++) cap(c, 120 + i * 360, 150, 160 + i * 360, 230 + (i % 3) * 60, 5, '#111');
      // sleepers along the back wall, in the shade between the shafts
      const Rs = rng(77); for (let i = 0; i < 46; i++) { const sx = 250 + Rs() * 3950, near = UP_SHAFTS.some(u => Math.abs(sx - u) < 190); if (near) continue; paleFig(c, { x: sx, y: BK + 22 + Rs() * 16, s: 360, pose: alert > .5 && Rs() < alert ? 'stand' : 'sit', shade: true, seed: i, flip: Rs() < .5 ? -1 : 1, t, sleep: alert < .3, ph: 0 }); }
      for (const [cx2, col, f, sd] of [[800, '#5a6a50', 1, 5], [2300, '#6a5a50', -1, 6], [3900, '#4a5a6a', 1, 7]]) wreck(c, cx2, G + 60, 410, col, f, sd);
      if (dark < 1) { c.save(); c.globalCompositeOperation = 'screen'; for (const u of UP_SHAFTS) { const g = c.createLinearGradient(u, 140, u - 120, G); g.addColorStop(0, `rgba(255,222,150,${.5 * (1 - dark)})`); g.addColorStop(1, `rgba(255,222,150,${.22 * (1 - dark)})`); c.fillStyle = g; poly(c, [[u - 50, 140], [u + 50, 140], [u + 80, G], [u - 150, G]]); c.fill(); ell(c, u - 35, G + 8, 120, 16); c.fillStyle = `rgba(255,236,190,${.55 * (1 - dark)})`; c.fill(); } c.restore(); }
      if (dark > 0) { c.fillStyle = `rgba(6,8,12,${.55 * dark})`; c.fillRect(UP_IN, 0, UP_OUT - UP_IN, 1200); }
      // daylight spilling in at both mouths, then the outside itself and the portals
      const eg = c.createLinearGradient(UP_IN, 0, UP_IN + 600, 0); eg.addColorStop(0, 'rgba(255,250,225,.55)'); eg.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = eg; c.fillRect(UP_IN, 0, 600, 1200);
      const eg2 = c.createLinearGradient(UP_OUT, 0, UP_OUT - 700, 0); eg2.addColorStop(0, 'rgba(255,250,225,.6)'); eg2.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = eg2; c.fillRect(UP_OUT - 700, 0, 700, 1200);
      daylightOutside(c, -1800, UP_IN - 70, G); daylightOutside(c, UP_OUT + 70, 6600, G);
      tunnelMouth(c, UP_IN, G, -1); tunnelMouth(c, UP_OUT, G, 1);
    });
  },
};
const DEPOT_CRANK = [1770, 750, 40];
// ===== DEPOT: Pier Road fuel tanks by the water; o.sun 0..1 = how long the shadows are; o.crank (pump turning), o.clang (seconds since the tank was hit) =====
function fuelTank(c, tx, th, G, warm, n, seed) {
  const tw = 520, R = rng(seed);
  rr(c, tx - tw / 2, G - th, tw, th, 18); fl(c, mix('#a2abad', '#a58c8c', warm * .5));
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(tx - tw / 2 + 30, G - th, 60, th); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(tx + tw / 2 - 90, G - th, 90, th);
  for (let k = 1; k < 5; k++) cap(c, tx - tw / 2, G - th + k * th / 5, tx + tw / 2, G - th + k * th / 5, 4, 'rgba(0,0,0,.14)');
  for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(120,70,40,.18)'; rr(c, tx - 200 + R() * 360, G - th * .6 + R() * th * .5, 14, 50 + R() * 80, 6); c.fill(); }     // rust streaks
  ell(c, tx, G - th, tw / 2, 28); fl(c, '#b8c1c3'); for (let i = 0; i <= 10; i++) cap(c, tx - tw / 2 + 10 + i * 50, G - th - 4, tx - tw / 2 + 10 + i * 50, G - th - 40, 4, '#5a5e64'); cap(c, tx - tw / 2, G - th - 40, tx + tw / 2, G - th - 40, 5, '#5a5e64');
  const lx = tx + tw / 2 - 60; cap(c, lx, G, lx, G - th - 40, 6, '#4a4e54'); cap(c, lx + 36, G, lx + 36, G - th - 40, 6, '#4a4e54'); for (let y2 = G - 30; y2 > G - th - 30; y2 -= 34) cap(c, lx, y2, lx + 36, y2, 4, '#4a4e54');
  rr(c, tx - 150, G - th * .55, 300, 70, 8); fl(c, '#e9e4d2'); label(c, 'DIESEL  ' + n, tx, G - th * .55 + 36, 40, '#b8412d', 'center');
  rr(c, tx - tw / 2 + 40, G - 70, 70, 70, 6); fl(c, '#5a5e64'); circ(c, tx - tw / 2 + 75, G - 95, 26); c.lineWidth = 6; c.strokeStyle = '#c8412d'; c.stroke(); cap(c, tx - tw / 2 + 49, G - 95, tx - tw / 2 + 101, G - 95, 5, '#c8412d');
}
SETS.depot = {
  cx: 960, ground: () => 880, spots: { shadows: [[1180, 760], [2100, 760]], reveal: [1700, 740] },
  draw(c, t, cam, o) {
    const sun = o.sun || 0, warm = .25 + sun * .5, G = 880;
    layer(c, cam, 0, () => { vgrad(c, 0, 0, W, H, [[0, mix('#c3cfd0', '#5a4a72', warm * .6)], [.65, mix('#e2e6dc', '#e98a52', warm)], [1, mix('#eceee2', '#f6b46a', warm)]]); glow(c, 400 + sun * 160, 760 - sun * 80, 560, GL_AMBER, .35 + sun * .35); });
    layer(c, cam, .12, () => { // the sea behind the pier, two cranes, a moored hull
      vgrad(c, -600, 640, 3200, 300, [[0, mix('#8fb0b8', '#c08a7a', warm * .6)], [1, mix('#6f939c', '#8a6a6a', warm * .6)]]);
      c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 20; i++) c.fillRect(-600 + i * 170 + (i % 3) * 30, 680 + (i % 4) * 30, 70, 4);
      for (const cx of [1400, 2300]) { cap(c, cx, 700, cx, 300, 14, '#6a6e72'); cap(c, cx - 40, 700, cx, 360, 8, '#6a6e72'); cap(c, cx, 300, cx + 360, 330, 12, '#6a6e72'); cap(c, cx + 330, 330, cx + 330, 470, 3, '#3a3e42'); }
      rr(c, 1800, 650, 420, 60, 10); fl(c, '#5a4a4a'); rr(c, 1980, 600, 120, 54, 6); fl(c, '#d9d2c2');
    });
    layer(c, cam, .25, () => { // the city, and Haven: the stadium's floodlight towers far off on the left
      skyBuildings(c, 55, -300, 1600, 700, 260, 300, mix('#a9b6b2', '#8a7384', warm * .6), '#9aa8a4', 0, '#8fb08a');
      const hx = 2350; c.fillStyle = mix('#98a29e', '#806a7a', warm * .6); c.beginPath(); c.moveTo(hx - 200, 700); c.quadraticCurveTo(hx + 250, 470, hx + 700, 700); c.fill();
      for (const fx of [hx - 120, hx + 250, hx + 620]) { cap(c, fx, 700, fx, 380, 7, '#6a7074'); rr(c, fx - 26, 360, 52, 22, 4); fl(c, sun > .7 ? '#fffbe8' : '#c9cfd2'); }
      c.fillStyle = 'rgba(40,40,60,.35)'; c.font = '700 26px Poppins'; c.textAlign = 'center'; c.fillText('HAVEN', hx + 250, 450);
    });
    layer(c, cam, .6, () => { // chain fence at the back of the yard
      c.strokeStyle = 'rgba(70,74,80,.4)'; c.lineWidth = 2; for (let fx = -900; fx < 5600; fx += 30) { c.beginPath(); c.moveTo(fx, 800); c.lineTo(fx + 30, 640); c.moveTo(fx + 30, 800); c.lineTo(fx, 640); c.stroke(); } for (let fx = -900; fx < 5600; fx += 300) cap(c, fx, 810, fx, 630, 8, '#5a5e64');
    });
    layer(c, cam, 1, () => {
      c.fillStyle = '#8c8f88'; c.fillRect(-900, G, 6600, 500); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(-900 + i * 260, G); c.lineTo(-1100 + i * 260, G + 400); c.stroke(); }
      const Ro = rng(14); for (let i = 0; i < 18; i++) { ell(c, -800 + Ro() * 6200, G + 60 + Ro() * 260, 60 + Ro() * 90, 12 + Ro() * 10); fl(c, 'rgba(30,26,34,.25)'); }        // oil stains
      const tanks = [[700, 560], [1500, 640], [2400, 580], [3300, 620], [4100, 560], [4900, 600]];
      // pipes along the ground between the tanks
      cap(c, 300, G - 40, 5200, G - 40, 22, '#6a6e74'); cap(c, 300, G - 46, 5200, G - 46, 5, 'rgba(255,255,255,.18)'); for (const [tx] of tanks) { cap(c, tx - 200, G - 40, tx - 200, G - 110, 22, '#6a6e74'); circ(c, tx - 200, G - 40, 22); fl(c, '#5a5e64'); }
      tanks.forEach(([tx, th], i) => fuelTank(c, tx, th, G, warm, i + 1, i + 3));
      tanks.forEach(([tx, th]) => { const tw = 520, sl = 360 + sun * 1100; c.save(); c.globalAlpha = .55; poly(c, [[tx - tw / 2, G], [tx + tw / 2, G], [tx + tw / 2 + sl, G + 90], [tx - tw / 2 + sl, G + 90]], '#1a1a22'); c.restore(); });
      // the sleepers: curled up deep in the tank shadows, further back than the road, so smaller (heads lift one by one as the cart squeals)
      for (const sx of [1080, 2000, 2950, 3800, 4650]) for (let k = 0; k < 4; k++) { const id = sx / 10 + k, up = o.wake != null && (id * 7 % 10) / 10 < o.wake;
        paleFig(c, { x: sx + k * 64 + 20, y: G - 52 + (k % 2) * 6, s: 330, pose: 'sit', shade: true, seed: k + sx, sleep: !up, t, flip: o.turn ? 1 : k % 2 ? -1 : 1, headTilt: up ? -.1 : .55 }); }
      // pump station with a crank, and the drum with the red cap
      rr(c, 1760, G - 230, 240, 230, 10); fl(c, '#5d7186'); rr(c, 1790, G - 200, 110, 70, 6); fl(c, '#22282e'); label(c, 'FUEL', 1845, G - 166, 30, '#f2c230', 'center'); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(1760, G - 40, 240, 40);
      c.beginPath(); c.moveTo(2000, G - 120); c.quadraticCurveTo(2160, G - 150, 2250, G - 80); c.lineWidth = 12; c.strokeStyle = '#2b2b32'; c.stroke();                         // hose to the cart
      const [kx, ky, kr] = DEPOT_CRANK, ca = o.crank != null ? o.crank : .5; circ(c, kx, ky, 16); fl(c, '#3a3a40'); cap(c, kx, ky, kx + Math.cos(ca) * kr, ky + Math.sin(ca) * kr, 10, '#3a3a40'); circ(c, kx + Math.cos(ca) * kr, ky + Math.sin(ca) * kr, 11); fl(c, '#c8412d');
      if (o.oil > 0) { c.save(); c.globalCompositeOperation = 'screen'; ell(c, kx, ky, 26, 10); c.fillStyle = `rgba(255,220,120,${.35 * o.oil})`; c.fill(); c.restore(); }
      rr(c, 2100, G - 180, 90, 180, 14); fl(c, '#3d6a8a'); for (const yy of [G - 140, G - 60]) cap(c, 2100, yy, 2190, yy, 6, 'rgba(0,0,0,.2)'); rr(c, 2120, G - 196, 50, 20, 8); fl(c, '#d6403f');
      rr(c, 160, G - 330, 300, 90, 8); fl(c, '#e9e4d2'); label(c, 'PIER RD', 310, G - 300, 40, '#2a3a5a', 'center'); label(c, 'FUEL DEPOT', 310, G - 262, 28, '#b8412d', 'center'); cap(c, 200, G, 200, G - 240, 10, '#5a5e64'); cap(c, 420, G, 420, G - 240, 10, '#5a5e64');
      for (let i = 0; i < 12; i++) weeds(c, -900 + i * 520 + (i * 53 % 200), G + 6, .8, i);
      if (o.clang != null && o.clang > 0 && o.clang < 3) { for (let k = 0; k < 4; k++) { const r = 60 + ((o.clang * 380 + k * 110) % 520); c.strokeStyle = `rgba(255,250,230,${.7 * (1 - r / 600)})`; c.lineWidth = 10; c.beginPath(); c.arc(2400, G - 300, r, 0, Math.PI * 2); c.stroke(); } }
      if (sun > .55) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,150,80,${(sun - .55) * .35})`; c.fillRect(-900, 0, 6600, 1080); c.restore(); }
    });
  },
};
