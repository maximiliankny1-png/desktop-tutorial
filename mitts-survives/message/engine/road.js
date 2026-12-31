// ---------- THE ROAD TO THE SEA: episode logic on top of the Haven director ----------
// Loaded after director.js: overrides setOpts / extrasFor / drawSpecial / reachFor and adds the "elevated Lamplight" passes:
// lit characters (rim on the light side, soft shade on the far side, long cast shadows, motion blur when moving), atmosphere (dust, beams, embers),
// flashlight darkness for the blackout, bloom + grade. All passes work on the characters' bounding box or a quarter-res buffer to stay fast.
const SCI = id => SC.findIndex(s => s.id === id);
const after = (S, re, d = 0) => mark(S, re) + d;
function sickAt() { return false; }
function packAt() { return true; }
function tornAt() { return true; }
function crownAt(S, t) { const bi = SCI('bus'), si = SC.indexOf(S); if (si < bi) return false; if (si === bi && t < after(S, /puts it on Biscuit/, 2.5)) return false;
  if (S.id === 'ring' && t > after(S, /crown falls off/, 1.2)) return false; return true; }
// ---- Mitts carries Mrs. Okafor across the walkway
const CARRY = { on: null };
function carryWin(S) { if (S.id !== 'bridge') return null; return [after(S, /Mitts carries her/), after(S, /railcar's pump handle/)]; }
function carryFix(S, list, t) { const w = carryWin(S); if (!w || t < w[0] || t > w[1]) return; const m = list.find(q => q.id === 'M'), o = list.find(q => q.id === 'O'); if (!m || !o) return;
  o.x = m.x + 150 * m.flip; o.y = m.y - .3 * SZ.M; o.pose = 'sit'; o.seat = 0; o.flip = m.flip; o.from = null; o.turn = null; m.reachTo = [o.x - 20 * m.flip, o.y - 40]; list.splice(list.indexOf(o), 1); list.push(o); }
function reachFor(S, set, q, t) {
  if (q.reachTo) return q.reachTo;
  if (set === 'rail' && (q.id === 'M' || q.id === 'T')) { const a = Math.sin(railPump(S, t)) * .28, hx = RAIL_X + 560 + (q.id === 'M' ? -330 : 330) * Math.cos(a), hy = 880 - 340 + (q.id === 'M' ? -330 : 330) * Math.sin(a) + 40; return [hx, hy]; }
  if (set === 'bridge' && S.id === 'bridge' && q.id === 'O' && t > after(S, /drips the last/) && t < after(S, /drips the last/, 4)) return [BR_RAIL + 560, 880 - 360];
  return null;
}
function railPump(S, t) { return S.id === 'rails' ? t * (t - S.start < 14 ? 3.4 : 1.2) : t * 3.4; }
// ---- per-set options for this episode
function roadOpts(S, t, L) {
  const o = { t, speed: 1, tod: 'day', variant: 'fields' }, V = 1500;
  if (S.id === 'road') { o.variant = t < after(S, /city thins out/) ? 'city' : 'fields'; const tS = after(S, /highway stops/), k = t < tS ? 0 : clamp((t - tS) / 3);
    const d0 = (Math.min(t, tS) - S.start) * V, dd = k < 1 ? (t - tS) * V * (1 - k / 2) : 1.5 * V; o.dist = d0 + (t > tS ? dd : 0); o.speed = 1 - k; if (t > tS) o.jam = Math.max(0, 1.5 * V - (t > tS ? dd : 0)) + 40;
    const tR = after(S, /green road sign/); if (t > tR - 1 && t < tR + 8) o.sign = (t - tR + 1) * V; }
  else if (S.id === 'station') { o.dist = (t - S.start) * V; const tL = after(S, /Pale let go/), tE = after(S, /Pale pour out/); o.cling = [];
    for (let i = 0; i < 3; i++) { const k = clamp((t - tL - i * .8) / 1.4); if (t < tE + 1.5 + i * .5) continue; o.cling.push({ x: -60 - i * 110 - k * 1800, y: 880 - 120 + k * 180 - i * 40, s: 470, pose: k > 0 ? 'run' : 'push', shade: false, seed: i, t, flip: 1, alpha: 1 - clamp((k - .7) / .3), headTilt: .3 }); } }
  else if (S.id === 'ring') { o.dist = (t - S.start) * V; o.tod = 'dusk'; o.sunX = 600; o.sunY = 640; }
  else if (S.id === 'bridge') { o.dist = (t - S.start) * V; o.variant = 'mountain'; }
  return o;
}
function setOpts(sh, set, t) {
  const S = SC[sh.si], L = lineAt(S, t) || S.lines[sh.li] || {}, o = { t };
  if (set === 'radioroom') { o.citydark = 1; o.blackout = S.id === 'cold' ? .78 : 0; }
  if (set === 'gen') { const tR = after(S, /And roars/); o.run = t > tR ? 1 : 0; o.low = 1; }
  if (set === 'stadium') {
    if (S.id === 'cold') { o.tod = 'night'; o.horde = true; o.heads = 1; o.lightsOut = 1; }
    else if (S.id === 'dark') { o.tod = 'night'; o.horde = true; o.heads = 1; const tB = after(S, /floodlights blaze back/); o.lightsOut = 1 - clamp((t - tB - .3) / 3); o.lights = 1; }
    else if (S.id === 'bus') { o.tod = 'day'; const tG = after(S, /gate grinds open/); o.gate = eio(clamp((t - tG + .5) / 2.5));
      o.bus = { x: 1450 + Math.pow(Math.max(0, t - tG - .8), 2) * 260, tarp: 1 - clamp((t - after(S, /pulls a tarp/, 2.2)) / 1.2), head: t > tG }; o.win = t > after(S, /Marlow watches/) - .1 && t < after(S, /We will. We promise/); }
    else o.tod = 'day';
  }
  if (set === 'field') { o.night = 1; o.edge = true; o.heads = 0; }
  if (set === 'infirmary') o.night = 0;
  if (set === 'road') Object.assign(o, roadOpts(S, t, L));
  if (set === 'station') { o.hose = t > after(S, /siphons fuel/); o.cans = t < after(S, /siphons fuel/) ? 0 : t < after(S, /Four jerrycans/) ? 2 : Math.min(5, 3 + Math.floor((t - after(S, /Four jerrycans/)) / 1.1));
    o.faces = clamp((t - after(S, /Something is pressed/)) / 4); o.cloud = clamp((t - after(S, /the clouds come/) - .3) / 2.5); o.door = clamp((t - after(S, /door begins to open/, 2)) / 1.5); }
  if (set === 'camp') { const t0 = S.start; o.dusk = 1 - clamp((t - after(S, /rule is daylight/)) / 22); o.ring = clamp((t - after(S, /It's out there/, .5)) / 2.5); o.dim = clamp((t - after(S, /begin to dim/)) / 8) * .85;
    if (t > after(S, /ring of light shrinks/)) o.dim = Math.max(o.dim, .85 + clamp((t - after(S, /ring of light shrinks/)) / 3) * .15);
    o.head = t > after(S, /turns the key/, 1.6) ? 1 : 0; o.brake = t > after(S, /stands on the brake/) ? 1 : 0; o.dawn = clamp((t - after(S, /sun comes up/)) / 3); if (o.dawn > 0) { o.brake = 0; o.ring = 1 - o.dawn; } o.cans = 4; }
  if (set === 'bridge') { o.drop = t > after(S, /bolt snaps/) ? clamp((t - after(S, /bolt snaps/)) / .25) : 0; o.oil = t > after(S, /drips the last/); }
  if (set === 'rail') { const k = S.id === 'rails' ? clamp((t - S.start) / 1.5) : S.id === 'bridge' ? clamp((t - after(S, /Up, down/)) / 4) : 1; o.speed = k; o.dist = (t - S.start) * 900 * k;
    o.pump = railPump(S, t); o.forest = S.id === 'rails' ? 1 - clamp((t - after(S, /forest ends/)) / 3) : S.id === 'sea' ? 0 : 1; o.tod = S.id === 'sea' ? 'dusk' : 'day'; }
  if (set === 'sea') { o.dock = clamp((t - after(S, /hundreds of figures are standing/)) / 3); o.blink = t > after(S, /lights on the three ships blink/) ? 1 : 0; o.sunk = clamp((t - after(S, /last light of the sun/)) / 3.5); o.railcar = true; }
  if (set === 'busint') Object.assign(o, busOutside(S, t));
  return o;
}
function busOutside(S, t) { if (S.id === 'ring') return { outside: 'camp', tod: 'night', speed: 0, brake: t > after(S, /stands on the brake/) && t < after(S, /sun comes up/) ? 1 : 0 };
  const o = roadOpts(S, t, {}); return o; }
function extrasFor(sh, S, set, t) {
  const R = { behind: [], front: [] };
  if (S.id === 'station' && set === 'station') { const tP = after(S, /door begins to open/, 2.4); if (t > tP) for (let i = 0; i < 9; i++) { const k = clamp((t - tP - i * .35) / 3), x = lerp(STN_DOOR, STN_DOOR - 260 - i * 70, k); if (k <= 0) continue; R.behind.push({ x, y: 884 - (i % 2) * 10, s: 500, pose: 'run', ph: x / 60, shade: false, seed: i, flip: -1, t, alpha: clamp(k * 4) }); } }
  if (S.id === 'dark' && set === 'gen') { /* the Pale stay outside */ }
  if (S.id === 'who' && set === 'field') { }
  return R;
}
// ---- lighting per scene: where the light comes from, rim + shade colours, cast shadow (skew sx, length sl, strength sa)
const LIGHTS = {
  cold: { x: .6, y: -1, rim: 'rgba(200,220,255,.75)', shade: 'rgba(8,10,30,.45)', sa: 0 },
  dark: { x: .6, y: -1, rim: 'rgba(255,214,150,.6)', shade: 'rgba(10,12,30,.4)', sa: .25, sx: .2, sl: .12 },
  who: { x: 1, y: -.7, rim: 'rgba(235,242,255,.85)', shade: 'rgba(16,18,48,.45)', sa: .35, sx: -.9, sl: .25 },
  deal: { x: -.5, y: -1, rim: 'rgba(255,244,220,.55)', shade: 'rgba(40,46,70,.25)', sa: .25, sx: .3, sl: .12 },
  bus: { x: 1, y: -.6, rim: 'rgba(255,236,190,.8)', shade: 'rgba(40,40,80,.3)', sa: .38, sx: -.8, sl: .25 },
  station: { x: -1, y: -.8, rim: 'rgba(255,240,200,.8)', shade: 'rgba(40,40,80,.32)', sa: .38, sx: .7, sl: .22 },
  ring: { x: 1, y: -.2, rim: 'rgba(255,170,80,.9)', shade: 'rgba(14,10,40,.5)', sa: .3, sx: -.7, sl: .2 },
  bridge: { x: 1, y: -.7, rim: 'rgba(255,240,210,.85)', shade: 'rgba(40,50,90,.3)', sa: .38, sx: -.8, sl: .22 },
  rails: { x: 1, y: -.6, rim: 'rgba(255,230,180,.85)', shade: 'rgba(40,46,80,.3)', sa: .32, sx: -.7, sl: .2 },
  sea: { x: 1, y: -.25, rim: 'rgba(255,170,100,.95)', shade: 'rgba(50,20,60,.42)', sa: .42, sx: -1.5, sl: .35 },
};
const mkC = (w = W * SS, h = H * SS) => { const o = document.createElement('canvas'); o.width = w; o.height = h; return [o, o.getContext('2d')]; };
const [CCv, CCx] = mkC(), [CBv, CBx] = mkC(), [TMv, TMx] = mkC(), [DKv, DKx] = mkC(), [BLv, BLx] = mkC(W / 3, H / 3);
function charsBox(sh, t, cam) { const S = SC[sh.si]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false, moving = false;
  for (const id in S.chars) { const q = charState(sh.si, id, t); if (!q || q.pose === 'off') continue; any = true; if (q.moving || (q.blend != null && q.blend < 1) || q.turn != null) moving = true;
    const sx = (q.x - cam.x) * cam.z + 960, sy = (q.y - cam.y) * cam.z + 540, sz = q.s * cam.z; x0 = Math.min(x0, sx - sz * .75); x1 = Math.max(x1, sx + sz * .75); y0 = Math.min(y0, sy - sz * 1.25); y1 = Math.max(y1, sy + sz * .2); }
  if (S.id === 'station' && t > after(S, /door begins to open/)) { x0 = 0; x1 = W; y0 = 0; y1 = H; any = true; moving = true; }
  if (!any) return null; x0 = clamp(x0, 0, W); x1 = clamp(x1, 0, W); y0 = clamp(y0, 0, H); y1 = clamp(y1, 0, H); if (x1 - x0 < 4 || y1 - y0 < 4) return null;
  return { x: Math.floor(x0 * SS), y: Math.floor(y0 * SS), w: Math.ceil((x1 - x0) * SS), h: Math.ceil((y1 - y0) * SS), moving }; }
function drawCharsLit(c, sh, t, cam, set) {
  const S = SC[sh.si], LT = LIGHTS[S.id] || LIGHTS.bus, bb = charsBox(sh, t, cam);
  if (!bb) { drawChars(c, sh, t, cam); return; }
  const draw = (cx, tt) => { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(bb.x, bb.y, bb.w, bb.h); cx.setTransform(SS, 0, 0, SS, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; drawChars(cx, sh, tt, cam); };
  // motion blur: two samples 1/60 s apart, averaged additively (only while someone moves)
  if (bb.moving) { draw(CCx, t - 1 / 120); draw(CBx, t + 1 / 120); CCx.setTransform(1, 0, 0, 1, 0, 0); TMx.setTransform(1, 0, 0, 1, 0, 0); TMx.clearRect(bb.x, bb.y, bb.w, bb.h);
    TMx.globalCompositeOperation = 'lighter'; TMx.globalAlpha = .5; TMx.drawImage(CCv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); TMx.drawImage(CBv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); TMx.globalAlpha = 1; TMx.globalCompositeOperation = 'source-over';
    CCx.clearRect(bb.x, bb.y, bb.w, bb.h); CCx.drawImage(TMv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); }
  else draw(CCx, t);
  CCx.setTransform(1, 0, 0, 1, 0, 0);
  // long soft cast shadow on the ground, away from the light
  if (LT.sa) { TMx.setTransform(1, 0, 0, 1, 0, 0); TMx.globalCompositeOperation = 'source-over'; TMx.clearRect(bb.x, bb.y, bb.w, bb.h); TMx.drawImage(CCv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); TMx.globalCompositeOperation = 'source-in'; TMx.fillStyle = '#140c1a'; TMx.fillRect(bb.x, bb.y, bb.w, bb.h); TMx.globalCompositeOperation = 'source-over';
    const so = SETS[setAt(S, t)] || SETS.street, gy = ((so.ground(960, 'stand') - cam.y) * cam.z + 540) * SS, dx = LT.sx || 0, sl = LT.sl || .2;
    c.save(); c.setTransform(1, 0, dx, -sl, -dx * gy, (1 + sl) * gy); c.globalAlpha = LT.sa; c.filter = `blur(${3 * SS}px)`; c.beginPath(); c.rect(bb.x, bb.y, bb.w, Math.max(1, gy - bb.y)); c.clip(); c.drawImage(TMv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); c.restore(); }
  // rim light on the light side, a soft shade band on the far side (bounding box only)
  const band = (dx, dy, col, blur) => { TMx.setTransform(1, 0, 0, 1, 0, 0); TMx.globalCompositeOperation = 'source-over'; TMx.clearRect(bb.x, bb.y, bb.w, bb.h); TMx.drawImage(CCv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h);
    TMx.globalCompositeOperation = 'destination-out'; TMx.drawImage(CCv, bb.x, bb.y, bb.w, bb.h, bb.x + dx, bb.y + dy, bb.w, bb.h); TMx.globalCompositeOperation = 'source-in'; TMx.fillStyle = col; TMx.fillRect(bb.x, bb.y, bb.w, bb.h); TMx.globalCompositeOperation = 'source-over';
    CCx.save(); CCx.globalCompositeOperation = 'source-atop'; if (blur) CCx.filter = `blur(${blur}px)`; CCx.drawImage(TMv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); CCx.restore(); };
  const Ln = Math.hypot(LT.x, LT.y), ux = LT.x / Ln, uy = LT.y / Ln, k = cam.z * SS;
  band(ux * 16 * k, uy * 16 * k, LT.shade, 5 * k); band(-ux * 4.5 * k, -uy * 4.5 * k, LT.rim, 1);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(CCv, bb.x, bb.y, bb.w, bb.h, bb.x, bb.y, bb.w, bb.h); c.restore(); c.setTransform(SS, 0, 0, SS, 0, 0);
}
// ---- atmosphere: drifting dust (day), embers (fire), beams through windows, haze near the horizon
const DUST = Array.from({ length: 60 }, (_, i) => { const r = rng(i + 7); return { x: r() * 2400 - 200, y: r() * 1080, z: .5 + r() * 1.1, s: 1.5 + r() * 2.6, sp: .2 + r() } });
function atmosphere(c, sh, t, cam, set, o) {
  const S = SC[sh.si], night = (o.tod === 'night') || ['radioroom', 'camp'].includes(set) || (set === 'field') || (set === 'stadium' && o.tod === 'night') || (set === 'gen' && !o.run);
  c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); c.globalCompositeOperation = 'screen';
  if (!night) { for (const p of DUST) { const x = ((p.x - (cam.x - 960) * p.z * .3 + t * 16 * p.sp) % 2200 + 2200) % 2200 - 140, y = ((p.y + Math.sin(t * .8 + p.x) * 14 - t * 5 * p.sp) % 1080 + 1080) % 1080; c.fillStyle = `rgba(255,236,200,${.12 + .18 * Math.min(1, p.z)})`; circ(c, x, y, p.s * p.z); c.fill(); }
    if (['station', 'bridge', 'stadium', 'sea', 'road', 'rail'].includes(set)) { const off = -(cam.x - 960) * .2; for (let i = 0; i < 6; i++) { const x0 = 200 + i * 330 + off + Math.sin(t * .3 + i) * 12, w0 = 60 + (i * 37 % 60), g = c.createLinearGradient(x0 + 400, 0, x0 - 300, 1080); g.addColorStop(0, `rgba(255,214,160,${set === 'sea' ? .16 : .1})`); g.addColorStop(1, 'rgba(255,214,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x0 + 420, -20); c.lineTo(x0 + 420 + w0, -20); c.lineTo(x0 - 260 + w0 * 1.6, 1100); c.lineTo(x0 - 260, 1100); c.closePath(); c.fill(); } } }
  else if (set === 'camp' && !(o.dawn > .5)) { for (let i = 0; i < 26; i++) { const r = rng(i + 3), life = (t * (.3 + r() * .3) + r()) % 1, x = (860 - cam.x) * cam.z + 960 + (r() - .5) * 120 * cam.z + Math.sin(t * 2 + i) * 20, y = (820 - cam.y) * cam.z + 540 - life * 420 * cam.z; c.fillStyle = `rgba(255,${150 + r() * 80},60,${.8 * (1 - life)})`; circ(c, x, y, 2.5 + r() * 2.5); c.fill(); } }
  c.restore();
}
// ---- the blackout: everything dark except Pell's flashlight (and the moon through the radio-room window)
function torchOverlay(c, sh, t, cam, set) {
  const S = SC[sh.si]; let dark = 0;
  if (S.id === 'cold' && set === 'radioroom') dark = t < after(S, /flashlight clicks on/, .6) ? .96 : .9;
  if (S.id === 'dark' && set === 'gen') dark = t < after(S, /And roars/, .2) ? .9 : 0;
  if (!dark) return;
  const P = charState(sh.si, 'P', t), on = !(S.id === 'cold' && t < after(S, /flashlight clicks on/, .6));
  DKx.setTransform(1, 0, 0, 1, 0, 0); DKx.globalCompositeOperation = 'source-over'; DKx.clearRect(0, 0, DKv.width, DKv.height); DKx.fillStyle = `rgba(3,4,12,${dark})`; DKx.fillRect(0, 0, DKv.width, DKv.height);
  DKx.setTransform(SS, 0, 0, SS, 0, 0); DKx.globalCompositeOperation = 'destination-out';
  if (set === 'radioroom') { const g = DKx.createRadialGradient((1880 - cam.x) * cam.z + 960, (380 - cam.y) * cam.z + 540, 10, (1880 - cam.x) * cam.z + 960, (380 - cam.y) * cam.z + 540, 520 * cam.z); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); DKx.fillStyle = g; DKx.fillRect(0, 0, W, H); }
  if (on && P && P.pose !== 'off') { const sx = (P.x + 80 * P.flip - cam.x) * cam.z + 960, sy = (P.y - P.s * .62 - cam.y) * cam.z + 540;
    const L = lineAt(S, t), who = L && SPEAKER[L.w] && SPEAKER[L.w] !== 'P' ? charState(sh.si, SPEAKER[L.w], t) : charState(sh.si, 'M', t);
    let tx = who ? (who.x - cam.x) * cam.z + 960 : sx + 600, ty = who ? (who.y - who.s * .55 - cam.y) * cam.z + 540 : sy; tx += Math.sin(t * 3.1) * 30 + Math.sin(t * 7.3) * 8; ty += Math.sin(t * 2.3) * 22;
    const a = Math.atan2(ty - sy, tx - sx), d = Math.hypot(tx - sx, ty - sy) + 400, sp = .32; const g = DKx.createRadialGradient(sx, sy, 20, sx, sy, d); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.75, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); DKx.fillStyle = g;
    DKx.beginPath(); DKx.moveTo(sx, sy); DKx.arc(sx, sy, d, a - sp, a + sp); DKx.closePath(); DKx.fill();
    const g2 = DKx.createRadialGradient(tx, ty, 10, tx, ty, 360 * cam.z); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); DKx.fillStyle = g2; DKx.fillRect(0, 0, W, H);
    const g3 = DKx.createRadialGradient(sx, sy, 0, sx, sy, 240 * cam.z); g3.addColorStop(0, 'rgba(0,0,0,.7)'); g3.addColorStop(1, 'rgba(0,0,0,0)'); DKx.fillStyle = g3; DKx.fillRect(0, 0, W, H); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(DKv, 0, 0); c.restore();
  if (on && P) { c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); glow(c, (P.x + 80 * P.flip - cam.x) * cam.z + 960, (P.y - P.s * .62 - cam.y) * cam.z + 540, 90, GL_WHITE, .7); c.restore(); }
}
// ---- film finish: bloom from a third-res bright pass, warm/cool grade by time of day
function filmFinish(X, sh, t) {
  const S = SC[sh.si]; BLx.setTransform(1, 0, 0, 1, 0, 0); BLx.globalCompositeOperation = 'source-over'; BLx.filter = 'brightness(.55) contrast(2.4) blur(5px)'; BLx.clearRect(0, 0, BLv.width, BLv.height); BLx.drawImage(cv, 0, 0, BLv.width, BLv.height); BLx.filter = 'none';
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'screen'; X.globalAlpha = .3; X.imageSmoothingQuality = 'high'; X.drawImage(BLv, 0, 0, cv.width, cv.height); X.restore();
  const warm = { cold: 0, dark: .05, who: 0, deal: .1, bus: .2, road: .2, station: .18, ring: .25, bridge: .15, rails: .22, sea: .35 }[S.id] ?? .12;
  X.save(); X.setTransform(SS, 0, 0, SS, 0, 0); X.globalCompositeOperation = 'soft-light'; const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,170,100,${warm})`); g.addColorStop(1, `rgba(50,70,130,${.12 + (1 - warm) * .1})`); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
}
// ---- inside the bus
function drawBusInt(c, sh, t) {
  const S = SC[sh.si], L = lineAt(S, t) || S.lines[sh.li], o = Object.assign({ t }, busOutside(S, t)), who = sh.who;
  const p = who && BUS_IN[who] ? BUS_IN[who] : null; const cam = p ? { x: p[0] + 60, y: 880 - BUS_SEAT - (who === 'B' ? 250 : 380), z: who === 'B' ? 2.4 : 1.9 } : { x: 1000, y: 540, z: .95 };
  window.CURCAM = { x: cam.x, y: cam.y, z: cam.z, cam: 'busint', set: 'busint' };
  SETS.busint.draw(c, t, cam, o);
  layer(c, cam, 1, () => { const G = 880 - BUS_SEAT;
    for (const id of ['T', 'B', 'M', 'O']) { const [x, pose, flip] = BUS_IN[id], q = { id, x, y: id === 'T' ? G - 30 : G, s: id === 'B' ? SZ.B : SZ[id], pose, flip, seat: 0 };
      const talk = L && SPEAKER[L.w] === id ? talkAt(L, t) : 0, face = faceFor(S, L, q, t);
      if (id === 'B') { if (crownAt(S, t) || S.id !== 'ring') biscuit(c, { x, y: G, s: SZ.B, t, pose: S.id === 'ring' ? 'lie' : 'stand', flip: 1, crown: crownAt(S, t), wag: 10 }); continue; }
      human(c, { kind: KIND[id], id, x, y: q.y, s: q.s, t, pose: pose === 'lie' ? 'lie' : 'sit', flip, talk, face, pack: false, cane: id === 'O', torn: id === 'O', sleep: false, seat: id === 'T' ? 0 : 0, reach: id === 'O' ? [1840, 880 - 330 - 60] : null }); }
  });
  if (o.brake) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,40,30,.12)'; c.fillRect(0, 0, W, H); c.restore(); }
}
// ---- title + end card
function drawSpecial(c, sh, t) {
  const S = SC[sh.si], lt = t - S.start;
  if (sh.special === 'title') {
    SETS.road.draw(c, t, { x: 2750 + lt * 30, y: 150, z: .46 }, { tod: 'dusk', variant: 'mountain', dist: lt * 1200, speed: 1, head: 1, t, sunX: 1300, sunY: 560 }); c.fillStyle = 'rgba(8,10,22,.66)'; c.fillRect(0, 0, W, H); glow(c, 960, 600, 900, GL_AMBER, .3 * Math.min(1, lt / .5));
    c.save(); c.globalAlpha = clamp(lt / .3); label(c, 'MITTS SURVIVES', 960, 360, 54, '#e8483f', 'center'); c.restore();
    const k = bo((lt - .15) / .4); c.save(); c.translate(960, 540); c.scale(k, k); label(c, 'THE ROAD', 0, -60, 200, '#fff', 'center'); label(c, 'TO THE SEA', 0, 120, 140, '#f2c230', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - .8) / .4); rr(c, 760, 760, 400, 90, 45); fl(c, 'rgba(10,12,24,.8)'); label(c, '1,100 KM', 960, 807, 56, '#f2b14a', 'center'); c.restore(); return;
  }
  if (sh.special === 'end') {
    SETS.sea.draw(c, t, { x: 2300, y: 640, z: 1.1 }, { sunk: 1, dock: 1, blink: 1, t }); c.fillStyle = `rgba(0,0,0,${.75 - clamp(lt / 2.5) * .25})`; c.fillRect(0, 0, W, H);
    const a = clamp((lt - .3) / .5); c.save(); c.globalAlpha = a; label(c, 'TO BE CONTINUED', 960, 300, 110, '#e8483f', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 1.4) / .6); label(c, 'WHO IS WAITING AT THE SEA?', 960, 430, 64, '#fff', 'center'); label(c, 'NEXT: HARBOR STATION', 960, 520, 46, '#f2b14a', 'center'); c.restore();
    const k2 = bo((lt - 2.6) / .5); c.save(); c.translate(960, 640); c.scale(k2, k2); rr(c, -420, -60, 840, 120, 60); fl(c, '#e8483f'); label(c, 'SUBSCRIBE  ·  @mitts_survives', 0, 4, 46, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 3.6) / .6); label(c, 'NEW MITTS SURVIVES EVERY WEEK', 960, 780, 40, '#cfd6ec', 'center'); c.restore();
  }
}
// ---- new cards (cream rule cards, same look as The Haven)
Object.assign(CARDS, {
  bleed(c, p) { chip(c, 60, 50, 420, 64, '#e8483f', 'MITTS TIP · DIESEL', 28);
    rr(c, 120, 300, 820, 60, 30); fl(c, '#c9b88f'); const k = clamp(p / 4); for (let i = 0; i < 9; i++) { const bx = 160 + ((i * 97 + p * 260) % 760), on = i / 9 > k; if (on) { circ(c, bx, 330, 14); fl(c, '#f4f2ea'); } } rr(c, 120, 300, 820 * k, 60, 30); fl(c, '#d9a92a');
    circ(c, 960, 330, 40); fl(c, '#6a707a'); cap(c, 960, 330, 990, 290, 10, '#2a2a30'); label(c, 'BLEED SCREW', 960, 420, 28, INKC, 'center');
    label(c, 'AIR IN THE LINE = NO START', 60, 520, 48); label(c, 'OPEN · PUMP UNTIL NO BUBBLES · CLOSE', 60, 590, 34, '#6a5f4c'); },
  siphon(c, p) { chip(c, 60, 50, 440, 64, '#e8483f', 'MITTS TIP · SIPHON', 28);
    rr(c, 120, 360, 300, 260, 20); fl(c, '#8a8e94'); rr(c, 120, 360, 300, 80, 20); fl(c, '#c8412d'); c.fillStyle = INKC; c.font = '700 30px Poppins'; c.textAlign = 'center'; c.fillText('TANK', 270, 410);
    const k = clamp(p / 3); c.beginPath(); c.moveTo(300, 560); c.quadraticCurveTo(420, 200, 560, 300); c.quadraticCurveTo(700, 400, 760, 600); c.lineWidth = 16; c.strokeStyle = '#3f7a5a'; c.stroke();
    rr(c, 700, 580, 160, 120, 14); fl(c, '#c8412d'); for (let i = 0; i < 4; i++) { const d = (p * 1.5 + i * .25) % 1; circ(c, 760, 600 + d * 60, 7); fl(c, `rgba(217,169,42,${1 - d})`); }
    label(c, 'NEVER WITH YOUR MOUTH', 860, 300, 40, '#e8483f'); label(c, 'HOSE ALL THE WAY IN', 860, 380, 32, INKC); label(c, 'THUMB OVER THE TOP', 860, 440, 32, INKC); label(c, 'OUTLET BELOW THE TANK', 860, 500, 32, INKC); label(c, 'LET GRAVITY WORK', 860, 560, 32, '#2f9a94'); },
  ring(c, p) { chip(c, 60, 50, 420, 64, INKC, 'THE RING OF LIGHT', 28);
    const cx = 480, cy = 420; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; circ(c, cx + Math.cos(a) * 220, cy + Math.sin(a) * 150, 18); fl(c, '#f2b14a'); glow(c, cx + Math.cos(a) * 220, cy + Math.sin(a) * 150, 80, GL_AMBER, .5); }
    rr(c, cx - 90, cy - 30, 180, 60, 14); fl(c, '#e8b830'); circ(c, cx, cy + 4, 12); fl(c, '#e8483f');
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, px = cx + Math.cos(a) * 330, py = cy + Math.sin(a) * 230; cap(c, px, py + 4, px, py - 26, 10, '#2a2226'); circ(c, px, py - 38, 11); fl(c, '#2a2226'); }
    label(c, 'LANTERNS · TORCHES', 1040, 330, 44, INKC, 'center'); label(c, 'HEADLIGHTS · FIRE', 1040, 400, 44, INKC, 'center'); label(c, 'LIGHT = A WALL', 1040, 500, 50, '#e8483f', 'center'); },
  park(c, p) { chip(c, 60, 50, 420, 64, '#e8483f', 'MITTS TIP · PARKING', 28);
    cap(c, 60, 520, 1300, 520, 80, '#5a5c60'); for (let i = 0; i < 6; i++) c.fillStyle = '#e9d9a0', c.fillRect(100 + i * 220, 515, 120, 10);
    const k = eo(p / 2); c.save(); c.translate(lerp(300, 520, k), 440); rr(c, 0, 0, 360, 120, 20); fl(c, '#e8b830'); rr(c, 300, 40, 90, 80, 14); fl(c, '#e8b830'); circ(c, 80, 120, 30); fl(c, '#2a2a30'); circ(c, 280, 120, 30); fl(c, '#2a2a30'); c.restore();
    poly(c, [[1000, 380], [1180, 380], [1180, 330], [1280, 420], [1180, 510], [1180, 460], [1000, 460]], '#2f9a94');
    label(c, 'PARK FACING THE WAY OUT', 60, 650, 48); label(c, 'YOU NEVER WANT TO REVERSE IN A HURRY', 60, 700, 30, '#6a5f4c'); },
  route1(c, p) { chip(c, 60, 50, 330, 64, INKC, 'THE ROUTE', 30); chip(c, 1000, 50, 300, 64, '#e8483f', '1,100 KM', 34); routeMap(c, p, .01); },
  route2(c, p) { chip(c, 60, 50, 330, 64, INKC, 'THE ROUTE', 30); chip(c, 1000, 50, 300, 64, '#e8483f', '780 KM LEFT', 30); routeMap(c, p, .3); },
});
function routeMap(c, p, k0) { // Haven -> mountains -> the coast, a dotted line drawing itself up to the current point
  c.fillStyle = '#bfe0ea'; c.fillRect(1060, 130, 240, 560); c.beginPath(); c.moveTo(1060, 130); for (let i = 0; i <= 20; i++) c.lineTo(1060 + 30 * Math.sin(i * .9), 130 + i * 28); c.lineTo(60, 690); c.lineTo(60, 130); c.closePath(); fl(c, '#e3d6b6');
  for (let i = 0; i < 6; i++) poly(c, [[620 + i * 60, 420], [650 + i * 60, 340], [680 + i * 60, 420]], '#c9b88f');
  const pts = [[160, 560], [380, 500], [560, 420], [760, 380], [950, 300], [1060, 260]]; const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  c.setLineDash([18, 14]); c.lineWidth = 8; c.strokeStyle = '#9a8a6a'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.setLineDash([]);
  let rem = tot * lerp(k0 * .6, k0, clamp(p / 2.5)) + 1, last = pts[0]; c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = '#e8483f'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); last = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; c.lineTo(last[0], last[1]); rem -= seg[i - 1]; } c.stroke();
  circ(c, 160, 560, 24); fl(c, '#f2b14a'); label(c, 'HAVEN', 160, 610, 26, INKC, 'center'); circ(c, 1060, 260, 24); fl(c, '#2f9a94'); label(c, 'HARBOR', 1060, 220, 26, INKC, 'center'); rr(c, last[0] - 30, last[1] - 18, 60, 36, 10); fl(c, '#e8b830');
}
// ---- new inserts
const _drawInsertHaven = drawInsert;
drawInsert = function (c, name, lt, t, o) {
  if (!['valve', 'bleed', 'notebook', 'busfront', 'radio2', 'note'].includes(name)) return _drawInsertHaven(c, name, lt, t, o);
  c.setTransform(SS, 0, 0, SS, 0, 0); vgrad(c, 0, 0, W, H, [[0, '#2a2f3e'], [1, '#14171f']]);
  if (name === 'valve' || name === 'bleed') { // the fuel line: a snapped valve handle; then the bleed screw spitting fuel, bubbles turning into a clean stream
    vgrad(c, 0, 0, W, H, [[0, '#30343a'], [1, '#1c1f24']]); cap(c, -100, 520, 2100, 520, 90, '#5a5f66'); cap(c, -100, 500, 2100, 500, 20, '#6e747c');
    rr(c, 760, 420, 400, 200, 30); fl(c, '#4a6a8a'); circ(c, 960, 520, 70); fl(c, '#c0392b');
    if (name === 'valve') { c.save(); c.translate(960, 520); c.rotate(-.6); cap(c, 0, 0, 0, -120, 30, '#c0392b'); c.restore(); c.save(); c.translate(1160, 780); c.rotate(.9); cap(c, 0, 0, 0, -150, 30, '#c0392b'); cap(c, 0, -150, 30, -170, 10, '#c0392b'); c.restore(); for (let i = 0; i < 6; i++) cap(c, 960 + i * 8 - 20, 430 + (i % 2) * 10, 980 + i * 10, 400 + (i % 3) * 8, 3, '#e9e9e4'); }
    else { circ(c, 1300, 470, 34); fl(c, '#8a8e94'); cap(c, 1300, 470, 1330, 430, 10, '#2a2a30'); const k = clamp(lt / 3.2); for (let i = 0; i < 26; i++) { const d = (lt * 1.8 + i / 26) % 1, x = 1300 + d * 40, y = 500 + d * 380; if (i / 26 > k) { circ(c, x + Math.sin(i) * 6, y, 10); c.fillStyle = 'rgba(240,240,240,.8)'; c.fill(); } } cap(c, 1300, 500, 1340, 880, 18 * k + 4, `rgba(217,169,42,${.4 + .6 * k})`); }
    glow(c, 960, 520, 700, GL_WHITE, .14); return; }
  if (name === 'notebook') { c.translate(960, 560); c.rotate(-.05); rr(c, -520, -380, 1040, 760, 20); fl(c, '#3a5a8a'); rr(c, -500, -360, 1000, 720, 14); fl(c, '#f6f3ea'); cap(c, 0, -360, 0, 360, 6, '#c9c2b0');
    const R = rng(4); for (let i = 0; i < 26; i++) { const y = -320 + i * 26; cap(c, -470, y, -40 - R() * 140, y, 3, '#4a5a7a'); cap(c, 40, y, 470 - R() * 140, y, 3, '#4a5a7a'); }
    const k = clamp((lt - 1) / 2); if (SC[sceneAt(t)].id === 'rails' && k > 0) { c.fillStyle = '#f6f3ea'; c.fillRect(40, 120, 450, 220); c.save(); c.beginPath(); c.rect(40, 120, 450 * k, 230); c.clip(); label(c, 'THEO', 70, 170, 46, '#c0392b'); label(c, 'MITTS', 70, 225, 46, '#c0392b'); label(c, 'MRS. OKAFOR', 70, 280, 46, '#c0392b'); label(c, 'BISCUIT', 70, 335, 46, '#c0392b'); c.restore(); }
    else label(c, '401 NAMES', 260, 330, 40, '#2a3a5a', 'center'); glow(c, 0, 0, 900, GL_AMBER, .12); return; }
  if (name === 'busfront') { // Mrs. Okafor at the wheel: dashboard, big wheel, the road through the windscreen
    roadWorld(c, t, { x: 960, y: 640, z: .7 }, { tod: 'day', variant: 'city', dist: t * 1500, speed: 1 }); c.fillStyle = '#2a2a30'; c.fillRect(0, 760, W, 320); c.fillRect(0, 0, W, 70); c.fillRect(0, 0, 60, H); c.fillRect(W - 60, 0, 60, H); cap(c, 960, 70, 960, 760, 30, '#2a2a30');
    // dashboard: one moulding across the bottom with a raised instrument hood behind the wheel (nothing floats)
    c.beginPath(); c.moveTo(0, 790); c.quadraticCurveTo(960, 740, W, 780); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); fl(c, '#2c2c33'); cap(c, 0, 790, 960, 762, 10, '#3d3d46'); cap(c, 960, 762, W, 780, 10, '#3d3d46');
    c.beginPath(); c.moveTo(540, 790); c.quadraticCurveTo(560, 690, 760, 684); c.quadraticCurveTo(960, 690, 980, 790); c.closePath(); fl(c, '#202026'); c.beginPath(); c.moveTo(560, 770); c.quadraticCurveTo(580, 712, 760, 708); c.quadraticCurveTo(940, 712, 960, 770); c.closePath(); fl(c, '#0f0f13');
    for (const [gx, r, na] of [[680, 50, -2.2 + .8 + Math.sin(t * .8) * .1], [840, 40, -2.4 + 1.1]]) { circ(c, gx, 758, r + 6); fl(c, '#16161a'); circ(c, gx, 758, r); fl(c, '#e9e9e4'); for (let k = 0; k < 9; k++) { const a = -3.6 + k * .45; cap(c, gx + Math.cos(a) * r * .82, 758 + Math.sin(a) * r * .82, gx + Math.cos(a) * r * .95, 758 + Math.sin(a) * r * .95, 3, '#333'); } cap(c, gx, 758, gx + Math.cos(na) * r * .8, 758 + Math.sin(na) * r * .8, 5, '#d6403f'); circ(c, gx, 758, 5); fl(c, '#222'); }
    // centre stack: vents + radio set into the dash face
    rr(c, 1260, 800, 380, 200, 18); fl(c, '#24242a'); for (const vx of [1290, 1490]) { rr(c, vx, 820, 120, 60, 10); fl(c, '#121216'); for (let k = 0; k < 4; k++) cap(c, vx + 10, 832 + k * 12, vx + 110, 832 + k * 12, 3, '#2e2e36'); } rr(c, 1300, 900, 300, 70, 8); fl(c, '#121216'); circ(c, 1340, 935, 18); fl(c, '#3a3a42'); circ(c, 1560, 935, 18); fl(c, '#3a3a42'); rr(c, 1380, 918, 140, 34, 4); fl(c, '#1d3a2a');
    // the column, the wheel (turns a little), her hands ON the rim, turning with it
    const wr = Math.sin(t * 1.2) * .18; poly(c, [[720, H], [800, H], [790, 900], [730, 900]], '#1a1a1e');
    c.save(); c.translate(760, 900); c.rotate(wr); c.lineWidth = 40; c.strokeStyle = '#1a1a1e'; ell(c, 0, 0, 300, 300); c.stroke(); cap(c, -290, 0, 290, 0, 30, '#1a1a1e'); cap(c, 0, 0, 0, 290, 30, '#1a1a1e'); circ(c, 0, 0, 70); fl(c, '#222228'); circ(c, 0, 0, 30); fl(c, '#2e2e36'); c.restore();
    for (const a0 of [-2.55, -.59]) { const a = a0 + wr, hx = 760 + Math.cos(a) * 300, hy = 900 + Math.sin(a) * 300; cap(c, hx, hy, hx + (a0 < -1.5 ? -90 : 90), H + 40, 64, '#7a2a36'); circ(c, hx, hy, 50); fl(c, '#f6f1e7'); } return; }
  if (name === 'radio2') { // the old police walkie on a camping table, glowing; static rings
    vgrad(c, 0, 0, W, H, [[0, '#2a3040'], [1, '#1a1c26']]); vgrad(c, 0, 700, W, 380, [[0, '#6a5440'], [1, '#3a2e22']]); glow(c, 700, 300, 900, GL_AMBER, .35); c.save(); c.translate(960, 560); c.rotate(.06); cap(c, 60, -260, 100, -520, 22, '#3a3e46'); rr(c, -130, -270, 300, 520, 40); fl(c, '#454a54'); rr(c, -130, -270, 40, 520, 20); fl(c, '#5a606c'); rr(c, -80, -200, 200, 110, 14); fl(c, '#0e2a1e'); c.fillStyle = '#5be89a'; c.font = '700 44px Poppins'; c.textAlign = 'center'; c.fillText('CH 9', 20, -130);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { circ(c, -60 + k * 30, -30 + r * 34, 9); fl(c, '#1a1c20'); } circ(c, 120, -240, 14); fl(c, Math.floor(t * 3) % 2 ? '#ff5a4a' : '#5a1a14'); c.restore();
    for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(120,255,190,${.5 - i * .1})`; c.lineWidth = 7; c.beginPath(); c.arc(1080, 60, 50 + ((t * 90 + i * 45) % 180), -1.4, .3); c.stroke(); } glow(c, 980, 400, 700, 'rgba(90,255,160,A)', .16); return; }
  if (name === 'note') { vgrad(c, 0, 0, W, H, [[0, '#4a4a52'], [1, '#2a2a30']]); c.fillStyle = '#9aa6b0'; c.fillRect(260, 120, 1400, 840); c.strokeStyle = '#2a2a30'; c.lineWidth = 30; c.strokeRect(260, 120, 1400, 840); cap(c, 960, 120, 960, 960, 20, '#2a2a30');
    c.save(); c.translate(960, 560); c.rotate(-.05); rr(c, -440, -260, 880, 520, 10); fl(c, '#3a3226'); const k = clamp(lt / 2.2); c.save(); c.beginPath(); c.rect(-420, -240, 840 * k, 480); c.clip(); label(c, 'TURN THE', 0, -110, 110, '#f4f2ea', 'center'); label(c, 'RADIO OFF.', 0, 20, 110, '#f4f2ea', 'center'); label(c, 'PLEASE', 0, 150, 90, '#f4f2ea', 'center'); c.restore(); c.restore();
    for (const hx of [440, 1480]) { circ(c, hx, 600, 70); fl(c, '#f4f2ea'); } return; }
};

// the bus parked in the Haven car park (tarp pulled off, then it drives out), and Marlow at the east-stand window
const _stadiumDraw = SETS.stadium.draw;
SETS.stadium.draw = function (c, t, cam, o) { _stadiumDraw.call(this, c, t, cam, o);
  if (o.bus) layer(c, cam, 1, () => yellowBus(c, o.bus.x, 880, { t, dist: Math.max(0, o.bus.x - 1450), tarp: o.bus.tarp, head: o.bus.head ? 1 : 0, crowd: o.bus.x > 1460 ? [{ x: 1700, kind: 'O' }, { x: 1440, kind: 'M' }, { x: 1180, kind: 'B' }, { x: 380, kind: 'T' }] : [] }));
  if (o.win) layer(c, cam, 1, () => { const wx = 4150, wy = 420; rr(c, wx - 210, wy - 170, 420, 340, 10); fl(c, '#3a3e4a'); rr(c, wx - 190, wy - 150, 380, 300, 6); fl(c, '#9ab4c4');
    human(c, { kind: 'marlow', x: wx - 20, y: wy + 330, s: 520, t, flip: -1, face: { eye: 'normal', tilt: -.5, mouth: 'frown', look: [1, 0] }, reach: [wx - 120, wy - 20] });
    c.save(); c.translate(wx - 130, wy - 30); c.rotate(-.05); rr(c, -80, -60, 160, 110, 6); fl(c, '#3a3226'); c.fillStyle = '#f4f2ea'; c.font = '700 22px Poppins'; c.textAlign = 'center'; c.fillText('TURN THE', 0, -18); c.fillText('RADIO OFF.', 0, 10); c.fillStyle = '#e8b830'; c.fillText('PLEASE', 0, 38); c.restore();
    c.fillStyle = 'rgba(255,255,255,.18)'; poly(c, [[wx - 150, wy - 150], [wx - 90, wy - 150], [wx - 170, wy + 150], [wx - 190, wy + 150]]); c.fill(); c.strokeStyle = '#2a2e3a'; c.lineWidth = 12; rr(c, wx - 190, wy - 150, 380, 300, 6); c.stroke(); });
};
