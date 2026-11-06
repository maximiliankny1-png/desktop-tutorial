// ---------- shared shot helpers for Dead City Parts 3+ (Parts 1-2 carry their own copies) ----------
const SERIES_LEN = 7;
const HUD_OFF = ['title', 'map', 'end'];
const SHOTS = [];
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const cam0 = (t, x = 540, y = 960, z = 1, a = 3) => { const h = handheld(t, a); return { x: x + h[0], y: y + h[1], z, r: Math.sin(t * .4) * .004 }; };
// sub-shots start on a narration line: [lineIndex, draw(ctx, lt, t, dur), transition]
function scene(id, subs) {
  const S = TL.scenes.find(s => s.id === id);
  subs.forEach(([li, fn, tr], k) => {
    const start = k === 0 ? S.start : Math.max(S.start, S.lines[li].start - .12);
    const nx = subs[k + 1]; const end = nx ? Math.max(S.start, S.lines[nx[0]].start - .12) : S.start + S.dur;
    SHOTS.push({ start, end, tr: tr || (k === subs.length - 1 ? 'whip' : 'cut'), draw: (ctx, lt, t) => fn(ctx, lt, t, end - start) });
  });
}
const SC = id => TL.scenes.find(s => s.id === id);
const L = (id, i) => SC(id).lines[i];
// WORLD SCALE: person s px tall -> car s*CAR_K, Biscuit s*DOG_K, the Pale = s; ROAD(y) = person size on the street at ground y
const CAR_K = .004, DOG_K = .42;
const ROAD = y => PEOPLE_K * 330 * (y - 700) / 700;
const RUN = (ph, amp = 1) => walkPose(ph, amp, 1);
function streetCars(ctx, hz, list) { list.forEach(([x, dy, s, col, flip, seed]) => car(ctx, x, hz + dy, s, { col, flip, seed, flat: seed % 2 })); }
function runners(ctx, t, x, y, s, o = {}) {
  const ph = t * 11;
  person(ctx, Object.assign({ kind: 'theo', x: x + s * .7, y, s: s * 1.05, t, pose: RUN(ph + 1.7), lean: .25, face: { eye: 'wide', mouth: 'o' } }, o.theo || {}));
  person(ctx, Object.assign({ kind: 'mitts', x, y, s, t, pose: RUN(ph), lean: .25, backpack: true, wind: 1, face: { eye: 'wide', mouth: 'teeth' } }, o.mitts || {}));
  if (o.dog !== false) biscuit(ctx, Object.assign({ x: x + s * 1.45, y, s: s * DOG_K, t, walk: 1.4, phase: ph * 1.4, tongue: true }, o.dog || {}));
}
function trio(ctx, t, x, y, s, o = {}) {
  person(ctx, Object.assign({ kind: 'theo', x: x + s * .95, y, s: s * 1.05, t, face: o.theoFace || {} }, o.theo || {}));
  biscuit(ctx, Object.assign({ x: x + s * .45, y, s: s * DOG_K, t, tongue: !o.scared }, o.dog || {}));
  person(ctx, Object.assign({ kind: 'mitts', x, y, s, t, backpack: true, face: o.mittsFace || {} }, o.mitts || {}));
}
// night grade: dark blue wash over a scene (keep characters readable)
function night(ctx, a = .5) { overlay(ctx, '#0a0f24', a); }
function titleCard(part, title) {
  scene('title', [[null, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.05 + lt * .03, 2);
    applyCam(ctx, cam, .05); citySky(ctx, .9); overlay(ctx, '#0e0d16', .62);
    applyCam(ctx, cam, .3); skyline(ctx, 1250, 44 + part, { x0: -2400, x1: 3400, col: '#24222b', lw: 0, windows: false, vine: '#1f2b23', vine2: '#1a241d', hMin: 500, hVar: 700 });
    applyCam(ctx, cam, .6); crowd(ctx, 60, -1500, 2600, 1250, 1500, 70, 120, t, 12 + part, '#17161c', .9);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const k1 = backOut(clamp((lt - .2) / .35)), k2 = backOut(clamp((lt - .45) / .35)), k0 = clamp((lt - .05) / .3);
    ctx.save(); ctx.globalAlpha = k0; text(ctx, 'DEAD CITY', 540, 640, 64, '#E8333A', '#111', 12); ctx.restore();
    ctx.save(); ctx.translate(540, 800); ctx.scale(k1, k1); text(ctx, `PART ${part}`, 0, 0, 120, '#fff', '#111', 18); ctx.restore();
    ctx.save(); ctx.translate(540, 950); ctx.scale(k2, k2); ctx.rotate(-.03); text(ctx, title, 0, 0, title.length > 11 ? 96 : 110, '#F7D23A', '#111', 18); ctx.restore();
  }, 'whip']]);
}
// "previously" stamp for recaps
function prevStamp(ctx, lt) {
  const k = clamp((lt - .2) / .3); if (k <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.translate(540, 450); ctx.rotate(-.05);
  rrect(ctx, -240, -50, 480, 100, 18); fillStroke(ctx, 'rgba(20,20,26,.85)', 6, '#111'); text(ctx, 'PREVIOUSLY', 0, 4, 54, '#F7D23A', '#111', 0); ctx.restore();
}
// map shot from /map-route frames (frames/f_001..255.jpg in this part's map folder)
const MAPF = []; for (let i = 1; i <= 255; i++) { const im = new Image(); im.src = `map/frames/f_${String(i).padStart(3, '0')}.jpg`; MAPF.push(im); }
window.READY = Promise.all(MAPF.map(im => im.decode().catch(() => 0)));
function mapScene(sticker) {
  scene('map', [[null, (ctx, lt, t, d) => {
    const i = clamp(Math.floor(lt * 30), 0, MAPF.length - 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0); if (SX0) { ctx.fillStyle = MAP_BG; ctx.fillRect(SX0, 0, SWD, H); } ctx.drawImage(MAPF[i], 0, 0, W, H);
    const k = backOut(clamp((lt - .1) / .4)) * (1 - clamp((lt - 3) / .4));
    if (k > 0 && sticker) { ctx.save(); ctx.translate(560, 1180); ctx.scale(k, k); circle(ctx, 0, -140, 120); fillStroke(ctx, '#fff', 8); ctx.save(); circle(ctx, 0, -140, 112); ctx.clip(); ctx.translate(0, -140); sticker(ctx, t); ctx.restore(); ctx.restore(); }
  }, 'whip']]);
}
// Biscuit's head poking out of Mitts's hoodie (person at x,y with size s, facing right)
function hoodieDog(ctx, x, y, s, t, flip = 1) {
  ctx.save(); ctx.translate(x + flip * s * .06, y - s * .5); ctx.scale(flip, 1);
  biscuitHead(ctx, 0, 0, s * .32, t); ctx.restore();
}
function biscuitHead(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(ctx, 0, 0, .25); fillStroke(ctx, '#D9944F', .03);
  ellipse(ctx, .2, .07, .14, .105); fillStroke(ctx, '#F2D5A8', .026); ellipse(ctx, .32, .02, .055, .042); ctx.fillStyle = INK; ctx.fill();
  ellipse(ctx, .08, -.07, .06, .072); fillStroke(ctx, '#fff', .022); circle(ctx, .1, -.07, .03); ctx.fillStyle = INK; ctx.fill();
  ctx.save(); ctx.translate(-.1, -.2); ctx.rotate(Math.sin(t * 6) * .06); ctx.beginPath(); ctx.moveTo(.05, 0); ctx.quadraticCurveTo(-.2, -.04, -.2, .2); ctx.quadraticCurveTo(-.18, .32, -.08, .3); ctx.quadraticCurveTo(-.08, .1, .05, 0); fillStroke(ctx, '#A8693A', .026); ctx.restore();
  ctx.restore();
}
