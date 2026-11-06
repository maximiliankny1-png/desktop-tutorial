// ---------- Dead City, Part 1: "The Streets" ----------
const SERIES_LEN = 7;
const HUD_OFF = ['title', 'map', 'end'];
const SHOTS = [];
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const cam0 = (t, x = 540, y = 960, z = 1, a = 3) => { const h = handheld(t, a); return { x: x + h[0], y: y + h[1], z, r: Math.sin(t * .4) * .004 }; };
// sub-shots inside a scene start on a narration line: [lineIndex, draw(ctx, lt, t, dur), transition]
function scene(id, subs) {
  const S = TL.scenes.find(s => s.id === id);
  subs.forEach(([li, fn, tr], k) => {
    const start = k === 0 ? S.start : Math.max(S.start, S.lines[li].start - .12);
    const nx = subs[k + 1]; const end = nx ? Math.max(S.start, S.lines[nx[0]].start - .12) : S.start + S.dur;
    SHOTS.push({ start, end, tr: tr || (k === subs.length - 1 ? 'whip' : 'cut'), draw: (ctx, lt, t) => fn(ctx, lt, t, end - start) });
  });
}
const L = (id, i) => TL.scenes.find(s => s.id === id).lines[i];
// on-screen clock: "DARK IN" counts down; 20:00 exactly when they reach the far side
const RATE = 39 * 60 / TL.scenes.find(s => s.id === 'made').start;
const CLOCK = t => ({ label: 'DARK IN', secs: 59 * 60 - t * RATE });
window.CLOCK_PULSE = t => { const c = TL.scenes.find(s => s.id === 'clock'), m = TL.scenes.find(s => s.id === 'made'); return Math.max(kf(t - c.start, [[0, 0], [.3, 1], [1.6, 0]]), kf(t - m.start, [[0, 0], [.3, 1], [2, 0]])); };
const duskAt = t => clamp(t / TL.total) * .9;
// WORLD SCALE (keep everything in proportion): for a person s px tall on a ground line,
// a car is s*CAR_K, Biscuit s*DOG_K, the Pale are people (same s), a door ~1.15 s, a lamppost ~3 s.
// Things further back stand higher on screen and get smaller (ROAD(y) gives the person size at ground y).
const CAR_K = .004, DOG_K = .42;
const ROAD = y => PEOPLE_K * 330 * (y - 700) / 700;

// ---------- reusable setups ----------
function hillBG(ctx, t, cam, o = {}) {
  const dusk = o.dusk == null ? .05 : o.dusk;
  applyCam(ctx, cam, .05); citySky(ctx, dusk);
  applyCam(ctx, cam, .1); cloudBank(ctx, 260, t, '#9aa2a6', .6, 4); cloudBank(ctx, 420, t * .7, '#b3b9ba', .5, 7);
  applyCam(ctx, cam, .2); skyline(ctx, 1150, 21, { x0: 380, x1: 1900, col: '#a9afab', win: '#9ba29f', winDark: '#8d9592', lw: 0, vine: '#9db097', vine2: '#93a68e', hMin: 160, hVar: 330, wMin: 60, wVar: 90 });
  if (o.crowd) crowd(ctx, 60, 500, 1700, 1130, 1160, 14, 20, t, 3, '#7c827d');
  fog(ctx, 1080, 180, .7, '#d5d8d3');
  applyCam(ctx, cam, .55);
  path(ctx, [[-2400, 900], [-800, 800], [-350, 560], [-40, 480], [240, 560], [380, 800], [320, 1300], [-2400, 1300]]); fillStroke(ctx, '#6d6e6a', 6); // rock
  ellipse(ctx, 20, 960, 190, 330); ctx.fillStyle = '#121214'; ctx.fill(); line(ctx, -80, 900, 160, 900, 0);
  applyCam(ctx, cam, 1);
  grassHill(ctx, [[-2200, 1210], [-200, 1170], [700, 1185], [1100, 1260], [1700, 1500], [3400, 1900], [3400, 2600], [-2200, 2600]]);
  for (let i = 0; i < 9; i++) weeds(ctx, -200 + i * 150, 1180 + (i > 5 ? (i - 5) * 25 : 0), 1, i + 3);
}
function trio(ctx, t, x, y, s, o = {}) {
  const ph = (o.walk || 0) * t * 7;
  const wk = o.walk ? walkPose(ph, .9) : null, wk2 = o.walk ? walkPose(ph + 1.7, .9) : null;
  person(ctx, Object.assign({ kind: 'theo', x: x + s * .95, y, s: s * 1.05, t, pose: wk2 || STAND, face: o.theoFace || {} }, o.theo || {}));
  biscuit(ctx, Object.assign({ x: x + s * .45, y, s: s * .42, t, walk: o.walk ? 1 : 0, phase: ph * 1.3, tongue: !o.scared }, o.dog || {}));
  person(ctx, Object.assign({ kind: 'mitts', x, y, s, t, pose: wk || STAND, face: o.mittsFace || {}, backpack: true }, o.mitts || {}));
}
function streetCars(ctx, hz, list) { list.forEach(([x, dy, s, col, flip, seed]) => car(ctx, x, hz + dy, s, { col, flip, seed, flat: seed % 2 })); }
const CARS = [[-120, 300, 1.0, '#7c4a3a', 1, 1], [470, 360, 1.05, '#4c6278', -1, 2], [980, 320, 1.0, '#8a7a4a', 1, 3], [1500, 380, 1.1, '#5d6b4a', -1, 4]];

// ===== HOOK =====
scene('hook', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 560 + lt * 8, 1000 - lt * 10, 1.0 + lt * .025);
    hillBG(ctx, t, cam);
    applyCam(ctx, cam, 1);
    trio(ctx, t, 330, 1178, 470, { mittsFace: { eye: lt > 2.6 ? 'normal' : 'shut', mouth: 'smile', look: [.6, .1] }, mitts: { wind: .8 }, theoFace: { mouth: 'flat', look: [.6, .2] } });
    rain(ctx, t, .8);
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 760, 1060, 1.0 + ease(clamp(lt / d)) * .45, 2);
    applyCam(ctx, cam, .05); citySky(ctx, .1);
    applyCam(ctx, cam, .1); cloudBank(ctx, 300, t, '#a0a7aa', .6, 4);
    applyCam(ctx, cam, .4); skyline(ctx, 1080, 33, { col: '#a3a9a4', win: '#8f9893', winDark: '#7b8480', lw: 3, ink: '#55585a', hMin: 300, hVar: 500, wMin: 120 });
    applyCam(ctx, cam, .7);
    ctx.fillStyle = '#8c8f88'; ctx.fillRect(-1500, 1080, 4000, 400); // streets far below
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#9fa296'; ctx.fillRect(-1500, 1110 + i * 70, 4000, 22); }
    crowd(ctx, 120, -500, 1700, 1090, 1420, 40, 95, t, 8, '#5f6662', .9);
    fog(ctx, 1060, 140, .5);
    applyCam(ctx, cam, 1.2);
    path(ctx, [[-900, 1500], [300, 1440], [900, 1520], [1900, 1600], [1900, 3000], [-900, 3000]]); fillStroke(ctx, '#4f6b3a', 6);
    rain(ctx, t, .6);
  }, 'whip'],
]);

// ===== TITLE =====
scene('title', [[null, (ctx, lt, t, d) => {
  const cam = cam0(t, 540, 960, 1.05 + lt * .03, 2);
  applyCam(ctx, cam, .05); citySky(ctx, .55); overlay(ctx, '#15131c', .55);
  applyCam(ctx, cam, .3); skyline(ctx, 1250, 44, { col: '#2c2a33', lw: 0, windows: false, vine: '#26332a', vine2: '#202b23', hMin: 500, hVar: 700 });
  applyCam(ctx, cam, .6); crowd(ctx, 40, -300, 1400, 1250, 1500, 70, 120, t, 12, '#1d1c22', .9);
  applyCam(ctx, cam, 1); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const k1 = backOut(clamp((lt - .2) / .35)), k2 = backOut(clamp((lt - .45) / .35)), k0 = clamp((lt - .05) / .3);
  ctx.save(); ctx.globalAlpha = k0; text(ctx, 'DEAD CITY', 540, 640, 64, '#E8333A', '#111', 12); ctx.restore();
  ctx.save(); ctx.translate(540, 800); ctx.scale(k1, k1); text(ctx, 'PART 1', 0, 0, 120, '#fff', '#111', 18); ctx.restore();
  ctx.save(); ctx.translate(540, 950); ctx.scale(k2, k2); ctx.rotate(-.03); text(ctx, 'THE STREETS', 0, 0, 110, '#F7D23A', '#111', 18); ctx.restore();
}, 'whip']]);

// ===== HILL =====
scene('hill', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0 + lt * .02, 3);
    hillBG(ctx, t, cam, { crowd: true });
    applyCam(ctx, cam, 1);
    const wipe = kf(lt, [[.3, 0], [1.0, 1], [1.8, 0], [2.4, 0]]);
    person(ctx, { kind: 'mitts', x: 360, y: 2050, s: 1450, t, wind: .7, backpack: true, shadow: false,
      pose: { legs: STAND.legs, arms: { B: [.1, .3], F: wipe > .05 ? { ik: [.02 + wipe * .1, -.78 - wipe * .02], bend: -1 } : [.15, .35] } },
      face: { eye: lt > 2.2 ? 'normal' : 'squint', look: [.8, .2], mouth: 'flat', browAng: lt > 2.2 ? .15 : 0 } });
    rain(ctx, t, 1, 160);
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540 + lt * 15, 960, 1.15 - lt * .02, 2);
    streetBG(ctx, t, cam, { seed: 14, near: false, dusk: .12 });
    applyCam(ctx, cam, 1);
    [[230, 1260, 430, 1, 0], [560, 1300, 470, -1, 1], [860, 1240, 400, 1, 2]].forEach(([x, y, s, fl, sd], i) =>
      person(ctx, { kind: 'pale', seed: sd, x: x + fl * t * 8, y, s, flip: fl, t, pose: walkPose(t * 2.2 + i * 2, .45), face: { open: .3 + .3 * Math.sin(t * 2 + i) } }));
    fog(ctx, 1500, 400, .25); rain(ctx, t, .7);
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.35 - ease(clamp(lt / d)) * .35, 2);
    streetBG(ctx, t, cam, { seed: 15, near: false, dusk: .14, crowdFar: { n: 70, s0: 30, s1: 50 } });
    applyCam(ctx, cam, 1);
    crowd(ctx, 90, -400, 1500, 1120, 1600, 70, 200, t, 21, '#6a716c', .5);
    rain(ctx, t, .6);
  }, 'whip'],
]);

// ===== THEO =====
function theoClose(ctx, lt, t, d, face) {
  const cam = cam0(t, 540, 960, 1.02 + lt * .015, 2);
  hillBG(ctx, t, cam, { crowd: true });
  applyCam(ctx, cam, 1);
  person(ctx, { kind: 'theo', x: 650, y: 2080, s: 1500, flip: -1, t, shadow: false, pose: { legs: STAND.legs, arms: { B: [.1, .3], F: [.3, 1.2] } }, face });
  rain(ctx, t, .9);
}
scene('theo', [
  [0, (ctx, lt, t, d) => theoClose(ctx, lt, t, d, { mouth: lt < d - .3 ? 'talk' : 'flat', look: [.6, .3], browAng: -.1 })],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0 + lt * .03, 2);
    streetBG(ctx, t, cam, { seed: 16, near: false, dusk: .15 });
    applyCam(ctx, cam, 1);
    const turn = lt > d * .45;
    person(ctx, { kind: 'pale', seed: 3, x: 560, y: 1950, s: 1350, flip: turn ? -1 : 1, t, tilt: turn ? -.15 : .1, shadow: false, pose: { legs: STAND.legs, arms: { B: [.5, .4], F: [.6, .5] } }, face: { open: turn ? .8 : .2 } });
    // sound ripples coming in from the left
    for (let i = 0; i < 4; i++) { const r = ((lt * 220 + i * 90) % 360); ctx.beginPath(); ctx.arc(80, 900, r, -.7, .7); ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,255,255,${.7 * (1 - r / 360)})`; ctx.stroke(); }
    rain(ctx, t, .7);
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.0 + lt * .03, 2);
    hillBG(ctx, t, cam);
    applyCam(ctx, cam, 1);
    person(ctx, { kind: 'mitts', x: 260, y: 1240, s: 640, t, backpack: true, wind: .6, face: { eye: 'normal', look: [.9, 0], browAng: .3, mouth: 'frown' } });
    biscuit(ctx, { x: 470, y: 1240, s: 230, t, look: [-.6, 0], flip: -1, eye: 'wide', wag: .3 });
    person(ctx, { kind: 'theo', x: 800, y: 1240, s: 660, flip: -1, t, tilt: .12, face: { look: [.4, .8], mouth: 'wobble', sweat: clamp(lt / 1.5), browAng: -.25 } });
    rain(ctx, t, .8);
  }, 'whip'],
]);

// ===== CLOCK =====
scene('clock', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.05 + lt * .02, 2);
    const k = clamp(lt / d);
    streetBG(ctx, t, cam, { seed: 17, near: false, dusk: .35 + k * .2, sun: [700, 520 + k * 200, 85] });
    applyCam(ctx, cam, 1);
    trio(ctx, t, 140, 1250, ROAD(1250), { mittsFace: { look: [.6, -.5], mouth: 'o' } });
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.1 + lt * .04, 3);
    streetBG(ctx, t, cam, { seed: 18, near: true, dusk: .7 });
    overlay(ctx, '#0b0a12', .72);
    applyCam(ctx, cam, 1);
    [[300, 1300, 520, .4], [650, 1250, 470, 1.4], [880, 1320, 560, 2.3]].forEach(([x, y, s, ph], i) => {
      const lunge = i === 1 ? kf(lt, [[.6, 0], [1.0, 1, backOut]]) : 0;
      person(ctx, { kind: 'pale', seed: i + 2, x: x - lunge * 60, y, s: s * (1 + lunge * .1), flip: -1, t, alpha: .95, pose: { legs: STAND.legs, arms: { B: [1.2 + lunge * .4, .2], F: [1.3 + lunge * .5, .2] } }, face: { open: .5 + lunge * .5 } });
    });
    overlay(ctx, '#0b0a12', .35);
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0 + lt * .03, 2);
    streetBG(ctx, t, cam, { seed: 19, near: false, dusk: .45 });
    applyCam(ctx, cam, 1);
    const breath = Math.sin(lt * 2.4) * .012;
    person(ctx, { kind: 'mitts', x: 420, y: 2000, s: 1350 * (1 + breath), t, backpack: true, shadow: false, face: { eye: lt < d * .5 ? 'shut' : 'normal', look: [.6, -.3], mouth: lt < d * .5 ? 'o' : 'flat' } });
    // thought bubble with a little video player
    const k = backOut(clamp((lt - d * .45) / .4));
    if (k > 0) { ctx.save(); ctx.translate(800, 520); ctx.scale(k, k); circle(ctx, -140, 170, 18); fillStroke(ctx, '#fff', 5); circle(ctx, -100, 120, 28); fillStroke(ctx, '#fff', 5);
      rrect(ctx, -150, -110, 300, 200, 40); fillStroke(ctx, '#fff', 7); rrect(ctx, -110, -75, 220, 130, 14); fillStroke(ctx, '#E8333A', 6);
      path(ctx, [[-25, -40], [-25, 20], [35, -10]]); fillStroke(ctx, '#fff', 5); ctx.restore(); }
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.05, 2);
    streetBG(ctx, t, cam, { seed: 19, near: false, dusk: .5 });
    applyCam(ctx, cam, 1);
    const up = clamp(lt / .3);
    person(ctx, { kind: 'mitts', x: 330, y: 1250, s: 700, t, backpack: true, pose: { legs: STAND.legs, arms: { B: [.1, .3], F: [lerp(.1, 2.6, easeOut(up)), .2] } }, face: { eye: 'normal', look: [.6, -.4], mouth: 'smile', browUp: 1 } });
    biscuit(ctx, { x: 640, y: 1250, s: 240, t, flip: -1, look: [-.5, -.4] });
    const k = backOut(clamp((lt - .25) / .4));
    ctx.save(); ctx.translate(680, 660); ctx.rotate(.06); ctx.scale(k, k);
    rrect(ctx, -300, -120, 600, 240, 28); fillStroke(ctx, '#F7D23A', 9);
    text(ctx, 'RULE #1', 0, -50, 66, '#E8333A', '#111', 0); text(ctx, 'SHELTER BEFORE DARK', 0, 40, 46, '#111', '#111', 0);
    ctx.restore();
  }, 'whip'],
]);

// ===== OKAFOR =====
function sepia(ctx, label) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#a07a50'; ctx.globalAlpha = .55; ctx.fillRect(SX0, 0, SWD, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.lineWidth = 40; ctx.strokeStyle = '#efe6d2'; ctx.strokeRect(20, 20, W - 40, H - 40);
  if (label) { rrect(ctx, 80, 1520, 330, 90, 18); fillStroke(ctx, '#efe6d2', 6); text(ctx, label, 245, 1566, 52, '#4a3320', '#111', 0); }
  ctx.restore();
}
function porch(ctx, t) {
  ctx.fillStyle = '#c9c2b0'; ctx.fillRect(-2600, -2000, 6400, 4000);
  rrect(ctx, 60, 120, 960, 1130, 10); fillStroke(ctx, '#b98a64', 8); // house front
  for (let i = 0; i < 14; i++) line(ctx, 64, 160 + i * 76, 1016, 160 + i * 76, 4, 'rgba(60,40,30,.35)');
  rrect(ctx, 560, 420, 340, 830, 12); fillStroke(ctx, '#5b3a2a', 8); circle(ctx, 860, 850, 16); fillStroke(ctx, '#e0b13a', 4);
  rrect(ctx, 130, 380, 320, 300, 10); fillStroke(ctx, '#8fb4c9', 8); line(ctx, 290, 380, 290, 680, 6); line(ctx, 130, 530, 450, 530, 6);
  ctx.fillStyle = '#8a8478'; ctx.fillRect(-2600, 1250, 6400, 900); line(ctx, -2600, 1250, 3800, 1250, 6);
  for (let i = 0; i < 5; i++) weeds(ctx, 150 + i * 190, 1252, .9, i + 40);
}
scene('okafor', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0 + ease(clamp(lt / d)) * .2, 2);
    streetBG(ctx, t, cam, { seed: 19, near: false, dusk: .5 });
    applyCam(ctx, cam, 1);
    person(ctx, { kind: 'mitts', x: 420, y: 2000, s: 1350, t, backpack: true, shadow: false, face: { eye: lt > .4 ? 'wide' : 'normal', look: [.5, -.6], mouth: lt > .4 ? 'smile' : 'flat', browUp: 1 } });
    const k = backOut(clamp((lt - .35) / .35));
    if (k > 0) { ctx.save(); ctx.translate(790, 560); ctx.scale(k, k); ctx.rotate(Math.sin(t * 8) * .05);
      circle(ctx, 0, 0, 90); fillStroke(ctx, '#ffe36a', 8); rrect(ctx, -45, 80, 90, 60, 10); fillStroke(ctx, '#b0b4b8', 7);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(ctx, Math.cos(a) * 115, Math.sin(a) * 115, Math.cos(a) * 160, Math.sin(a) * 160, 10, '#ffe36a'); }
      ctx.restore(); }
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.02 + lt * .02, 2);
    applyCam(ctx, cam, 1); porch(ctx, t);
    const cross = clamp((lt - .5) / .3);
    person(ctx, { kind: 'okafor', x: 330, y: 1250, s: 700, t, pose: { legs: STAND.legs, arms: { B: [lerp(.1, 1.3, cross), lerp(.3, 2.2, cross)], F: [lerp(.1, 1.2, cross), lerp(.3, 2.3, cross)] } }, face: { eye: 'normal', look: [.5, 0], mouth: lt > 1.6 ? 'smile' : 'flat', browAng: .25 } });
    person(ctx, { kind: 'mitts', x: 760, y: 1250, s: 700, flip: -1, t, pose: { legs: STAND.legs, arms: { B: [.1, .3], F: [2.6 + Math.sin(t * 10) * .25, .3] } }, face: { mouth: 'smile', look: [.5, -.2] } });
    sepia(ctx, 'BEFORE');
    const tag = k => { const kk = backOut(clamp(k)); return kk; };
    [['70 YEARS OLD', 1.0, 230], ['TOUGH AS NAILS', 2.0, 350]].forEach(([s, at, y]) => { const k = tag((lt - at) / .3); if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(560, y); ctx.scale(k, k); ctx.rotate(-.04); rrect(ctx, -250, -45, 500, 90, 18); fillStroke(ctx, '#fff', 6); text(ctx, s, 0, 2, 50, '#111', '#111', 0); ctx.restore(); } });
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540 - lt * 25, 900, 1.15 - lt * .03, 2);
    applyCam(ctx, cam, 1);
    ctx.fillStyle = '#3a3330'; ctx.fillRect(-2800, -2000, 6800, 5000);
    for (let i = 0; i < 14; i++) line(ctx, -2800, 120 + i * 90, 4000, 120 + i * 90, 3, 'rgba(0,0,0,.25)');
    shelves(ctx, -60, 380, 1200, 880, t, clamp((lt - .2) / .4));
    ctx.fillStyle = '#2b2522'; ctx.fillRect(-2800, 1260, 6800, 900);
    const g = ctx.createRadialGradient(540, 300, 50, 540, 600, 1100); g.addColorStop(0, 'rgba(255,220,150,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-800, -400, 2800, 2600);
    sepia(ctx, 'BEFORE');
  }, 'whip'],
]);

// ===== MAP (rendered with /map-route) =====
const MAPF = []; for (let i = 1; i <= 255; i++) { const im = new Image(); im.src = `map/frames/f_${String(i).padStart(3, '0')}.jpg`; MAPF.push(im); }
window.READY = Promise.all(MAPF.map(im => im.decode().catch(() => 0)));
scene('map', [[null, (ctx, lt, t, d) => {
  const i = clamp(Math.floor(lt * 30), 0, MAPF.length - 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (SX0) { ctx.fillStyle = MAP_BG; ctx.fillRect(SX0, 0, SWD, H); } ctx.drawImage(MAPF[i], 0, 0, W, H);
  // tiny Mitts + Biscuit sticker riding the start of the route
  const k = backOut(clamp((lt - .1) / .4)) * (1 - clamp((lt - 3) / .4));
  if (k > 0) { ctx.save(); ctx.translate(560, 1180); ctx.scale(k, k); circle(ctx, 0, -140, 120); fillStroke(ctx, '#fff', 8);
    ctx.save(); circle(ctx, 0, -140, 112); ctx.clip(); person(ctx, { kind: 'mitts', x: -30, y: 60, s: 260, t, shadow: false, face: { mouth: 'smile' } }); biscuit(ctx, { x: 50, y: -20, s: 80, t, shadow: false }); ctx.restore();
    ctx.restore(); }
}, 'whip']]);

// ===== DESCEND =====
scene('descend', [
  [0, (ctx, lt, t, d) => {
    const p = clamp(lt / d);
    const cam = cam0(t, 400 + p * 400, 760 + p * 500, 1.0, 5);
    applyCam(ctx, cam, .05); citySky(ctx, .45);
    applyCam(ctx, cam, .25); skyline(ctx, 1300, 21, { col: '#a59b98', lw: 0, win: '#958b88', winDark: '#867c7a', vine: '#9a9a8e', vine2: '#909084', hMin: 300, hVar: 500 });
    fog(ctx, 1250, 200, .6, '#d6b8a2');
    applyCam(ctx, cam, 1);
    path(ctx, [[-900, 500], [1600, 1900], [1600, 3000], [-900, 3000]]); fillStroke(ctx, '#6a5a44', 7);
    const R = rng(4); for (let i = 0; i < 40; i++) { const mx = -300 + R() * 2000, my = 500 + (mx + 900) * .56 + 45 + R() * 1300; ellipse(ctx, mx, my, 40 + R() * 50, 12, Math.atan(.56)); ctx.fillStyle = R() < .5 ? '#5a4a36' : '#7a6a50'; ctx.fill(); } // mud patches only ON the slope
    // the slope surface: y = 500 + (x + 900) * .56 ; everyone sits/runs ON it
    const slopeY = x => 500 + (x + 900) * .56, ANG = Math.atan(.56);
    const xAt = k => lerp(-150, 1300, k);
    const S = 420;
    const slider = (k, kind, i) => {
      const x = xAt(clamp(k)), y = slopeY(x);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ANG); ctx.translate(0, -.045 * S); // lift by half a leg so legs rest ON the slope
      // sitting slide: legs straight out along the ground, leaning back, arms up for balance
      person(ctx, { kind, x: 0, y: 0, s: S, t, shadow: false, backpack: kind === 'mitts', lean: -.35, pose: { legs: { B: [1.5, 0], F: [1.45, 0] }, arms: { B: [2.5, .3], F: [2.3 + Math.sin(t * 9) * .2, .3] } }, face: { eye: 'wide', mouth: kind === 'mitts' ? 'o' : 'teeth' } });
      ctx.restore();
      { const fx = x + Math.cos(ANG) * S * .45; puff(ctx, fx, slopeY(fx) - 22, 42, t, '#7a6a50', i + 3, .9); } // spray sits on the ground at his feet
    };
    slider(p - .07, 'theo', 0); slider(p, 'mitts', 1);
    const bx = xAt(clamp(p - .14)); ctx.save(); ctx.translate(bx, slopeY(bx)); ctx.rotate(ANG);
    biscuit(ctx, { x: 0, y: 0, s: S * DOG_K, t, walk: 1, phase: t * 14, tongue: true, shadow: false }); ctx.restore();
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540 + lt * 20, 960, 1.0, 2);
    streetBG(ctx, t, cam, { seed: 23, dusk: .5 });
    applyCam(ctx, cam, 1);
    streetCars(ctx, 1050, [[-40, 170, ROAD(1220) * CAR_K, '#7c4a3a', 1, 1], [980, 230, ROAD(1280) * CAR_K, '#4c6278', -1, 2]]);
    lamppost(ctx, 700, 1150, 900, 30);
    trio(ctx, t, 140 + lt * 70, 1300, ROAD(1300), { walk: .9, mittsFace: { look: [.6, 0] } });
  }, 'whip'],
]);

// ===== JINGLE =====
function quietStreet(ctx, t, cam, dusk = .55, cars = true) { streetBG(ctx, t, cam, { seed: 25, dusk }); applyCam(ctx, cam, 1); if (cars) streetCars(ctx, 1050, [[-120, 160, ROAD(1210) * CAR_K, '#6a5a4a', 1, 5], [1250, 190, ROAD(1240) * CAR_K, '#4c6278', -1, 6]]); }
scene('jingle', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1080, 1.1, 2);
    quietStreet(ctx, t, cam, .55, false);
    biscuit(ctx, { x: 400 + lt * 60, y: 1300, s: 460, t, walk: 1, phase: t * 9, tongue: true });
    const jk = clamp((lt - .5) / .2) * clamp((d - lt) / .3);
    if (jk > 0) { ctx.save(); ctx.globalAlpha = jk; for (let i = 0; i < 3; i++) { const a = -1 + i * .5; line(ctx, 610 + lt * 60 + Math.cos(a) * 90, 1080 + Math.sin(a) * 90, 610 + lt * 60 + Math.cos(a) * 140, 1080 + Math.sin(a) * 140, 9, '#fff'); } ctx.restore(); }
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 2);
    quietStreet(ctx, t, cam, .55, false);
    overlay(ctx, '#000', .25);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const s = 2300 + lt * 120; biscuit(ctx, { x: 540 - .37 * s, y: 960 + .47 * s - .06 * s, s, t, shadow: false });
    sparkle(ctx, 640, 860, 70 * (.6 + .4 * Math.sin(t * 9)), 1); sparkle(ctx, 450, 1040, 40, .8);
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.05 + lt * .05, 2);
    quietStreet(ctx, t, cam);
    const turn = lt > .8;
    person(ctx, { kind: 'pale', seed: 1, x: 820, y: 1210, s: ROAD(1210), flip: turn ? -1 : 1, t, tilt: turn ? -.2 : .1, pose: STAND, face: { open: turn ? .7 : .2 } });
    trio(ctx, t, 90, 1330, ROAD(1330), { scared: true, mittsFace: { eye: 'wide', look: [.9, 0], mouth: 'o' } });
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 420, 1000, 1.25, 0);
    quietStreet(ctx, t, cam, .55, false);
    trio(ctx, t, 240, 1260, 470, { scared: true, mittsFace: { eye: 'wide', look: [.9, 0], mouth: 'wobble', sweat: 1 }, theoFace: { eye: 'wide', mouth: 'o' }, dog: { eye: 'wide', wag: 0, tongue: false } });
    const hb = Math.pow(Math.max(0, Math.sin(t * 7.4)), 8);
    overlay(ctx, '#3a0c10', .12 + hb * .25); overlay(ctx, '#7090b0', .12, 'color');
  }],
  [4, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1050, 1.0 + lt * .04, 2);
    quietStreet(ctx, t, cam, .55, false);
    const step = kf(lt, [[d * .55, 0], [d * .8, 1]]);
    person(ctx, { kind: 'pale', seed: 1, x: 930 - step * 90, y: 1400, s: 480, flip: -1, t, lean: .15, pose: { legs: { B: [-.2 + step * .3, -.1], F: [.25 - step * .2, -.1] }, arms: { B: [.9, .3], F: [1.0, .3] } }, face: { open: .3 } });
    for (let i = 0; i < 3; i++) { const a = lt * 6 + i * 2; ctx.save(); ctx.globalAlpha = .6 * (1 - ((a % 2) / 2)); line(ctx, 830 - (a % 2) * 40 - step * 90, 980 + i * 26, 790 - (a % 2) * 40 - step * 90, 972 + i * 26, 7, '#fff'); ctx.restore(); }
    trio(ctx, t, 150, 1400, 470, { scared: true, mittsFace: { eye: 'wide', look: [.9, -.2], mouth: 'wobble', sweat: 1 }, dog: { eye: 'wide', wag: 0, tongue: false } });
  }],
  [5, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.05, 2);
    quietStreet(ctx, t, cam);
    person(ctx, { kind: 'pale', seed: 1, x: 760 + lt * 90, y: 1230, s: ROAD(1230), t, pose: walkPose(t * 2.6, .5) });
    trio(ctx, t, 90, 1330, ROAD(1330), { mittsFace: { eye: 'shut', mouth: lt > .5 ? 'o' : 'wobble', sweat: 1 }, dog: { tongue: false } });
  }, 'whip'],
]);

// ===== MITTEN =====
scene('mitten', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1050, 1.05, 2);
    quietStreet(ctx, t, cam, .6, false);
    const p = clamp(lt / d);
    const off = p > .3;
    const tagWrapped = p > .72;
    biscuit(ctx, { x: 560, y: 1330, s: 640 * DOG_K, t, flip: -1, mitten: tagWrapped, look: [.6, -.5], tongue: tagWrapped });
    const reach = kf(p, [[.3, 0], [.5, 1], [.85, 1], [1, .2]]);
    person(ctx, { kind: 'mitts', x: 250, y: 1330, s: 640, t, backpack: true, mittenOff: off, pose: Object.assign(crouchPose(1), { arms: { B: [p < .3 ? 1.4 : .6, p < .3 ? 1.5 : 1.0], F: reach > .05 ? { ik: [lerp(.2, .52, reach), lerp(-.35, -.25, reach)], bend: -1 } : [p < .3 ? 1.2 : .7, p < .3 ? 1.2 : 1.0] } }),
      prop: off && !tagWrapped ? (c, hx, hy) => { c.save(); c.translate(hx + .03, hy); c.rotate(.4); c.beginPath(); c.moveTo(-.03, -.03); c.quadraticCurveTo(.06, -.04, .06, 0); c.quadraticCurveTo(.06, .035, -.03, .03); c.closePath(); fillStroke(c, '#F2C62E', .012); c.restore(); } : null,
      face: { eye: 'normal', look: [.8, .6], mouth: tagWrapped ? 'smile' : 'flat' } });
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1080, 1.15, 2);
    quietStreet(ctx, t, cam, .6, false);
    biscuit(ctx, { x: 420, y: 1330, s: 520, t, mitten: true, tongue: true, wagSpeed: 22, look: [.5, -.3] });
    const k = backOut(clamp((lt - .2) / .3));
    if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(820, 580); ctx.scale(k, k);
      circle(ctx, 0, 0, 90); fillStroke(ctx, '#fff', 8);
      ctx.beginPath(); ctx.moveTo(-15, 30); ctx.lineTo(-15, -40); ctx.lineTo(35, -55); ctx.lineTo(35, 15); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); circle(ctx, -28, 32, 16); ctx.fillStyle = INK; ctx.fill(); circle(ctx, 22, 17, 16); ctx.fill();
      line(ctx, -65, -65, 65, 65, 14, '#E8333A'); ctx.restore(); }
  }, 'whip'],
]);

// ===== ROAD =====
const ROWS = [[1150, -350, 520], [1340, -560, 700]];
function carRow(ctx, r) { const [y, x0, gap] = ROWS[r]; for (let i = 0; i < 6; i++) car(ctx, x0 + i * gap, y, ROAD(y) * CAR_K, { seed: i + r * 7, col: ['#7c4a3a', '#4c6278', '#8a7a4a', '#5d6b4a', '#6a5a6a'][(i + r) % 5], flip: (i + r) % 2 ? -1 : 1, flat: i % 2 }); }
function mainRoad(ctx, t, cam, o = {}) {
  streetBG(ctx, t, cam, { seed: 27, dusk: .62, near: o.near });
  applyCam(ctx, cam, 1);
  carRow(ctx, 0);
  if (o.pale) stillPale(ctx, t, 1, o.twitch == null ? -1 : o.twitch, o.dy || 0, o.turn);
  carRow(ctx, 1);
}
const STILL = [[60, 1215, 0], [330, 1255, 1], [610, 1205, 2], [880, 1265, 3], [1120, 1225, 4], [-180, 1260, 5]];
function stillPale(ctx, t, sx = 1, twitch = -1, dy = 0, turn) {
  STILL.forEach(([x, y, sd], i) => turn != null ? person(ctx, { kind: 'pale', seed: sd, x, y: y + dy, s: ROAD(y + dy), flip: turn ? -1 : (i % 2 ? -1 : 1), t, tilt: turn ? -.1 : .35, pose: { legs: STAND.legs, arms: { B: [.5, .2], F: [.6, .2] } }, face: { open: turn ? .8 : .1 } }) : person(ctx, { kind: 'pale', seed: sd, x: x * sx, y: y + dy, s: ROAD(y + dy), flip: i % 2 ? -1 : 1, t, tilt: .35 + Math.sin(t * 1.3 + i) * .06 + (i === twitch ? Math.sin(t * 60) * .15 : 0), pose: { legs: STAND.legs, arms: { B: [.3, .2], F: [.25, .2] } }, face: { open: .1 } }));
}
scene('road', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 400 + lt * 60, 1000, 1.0, 2); mainRoad(ctx, t, cam); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 1050, 1.1 - lt * .02, 2); mainRoad(ctx, t, cam, { pale: true }); }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1050, 1.0, 2); mainRoad(ctx, t, cam, { pale: true });
    // dotted path between them
    const k = clamp((lt - .2) / 1.2); ctx.save(); ctx.setLineDash([18, 22]); ctx.lineWidth = 10; ctx.strokeStyle = '#F7D23A'; ctx.lineCap = 'round';
    ctx.beginPath(); const pts = [[-60, 1500], [200, 1330], [470, 1450], [750, 1320], [1000, 1440], [1200, 1300]]; ctx.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const kk = clamp(k * (pts.length - 1) - (i - 1)); if (kk <= 0) break; ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], kk), lerp(pts[i - 1][1], pts[i][1], kk)); }
    ctx.stroke(); ctx.restore();
    // Mitts peeking over a car in the foreground
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    person(ctx, { kind: 'mitts', x: 250, y: 2000, s: 1100, t, backpack: true, shadow: false, face: { eye: 'wide', look: [.9, -.3], mouth: 'flat', sweat: .8 } });
    car(ctx, -500, 2050 + 125 * 4.4 * 0, 1100 * CAR_K, { col: '#5d6b4a', seed: 9 });
  }, 'whip'],
]);

// ===== CROSS =====
scene('cross', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.0, 1);
    mainRoad(ctx, t, cam);
    overlay(ctx, '#000', .15);
    applyCam(ctx, cam, 1);
    // giant figures: only their legs are in frame
    const st = kf(lt, [[0, 0], [d * .2, 1], [d * .55, 1], [d * .8, 2]]);
    const legsAt = k => { const f = k % 1; return { B: [-.15 + (k >= 1 ? .1 : 0) - f * .2, -.1], F: [.15 + f * .3, -.1 - Math.sin(f * Math.PI) * .6] }; };
    person(ctx, { kind: 'pale', seed: 2, x: 980, y: 1250, s: 2600, flip: -1, t, pose: { legs: STAND.legs, arms: STAND.arms } });
    person(ctx, { kind: 'mitts', x: 300 + st * 80, y: 1300, s: 2600, t, pose: { legs: legsAt(st), arms: STAND.arms } });
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 400 + lt * 70, 1050, 1.05, 1);
    mainRoad(ctx, t, cam, { pale: true });
    const ph = t * 3; const tip = { legs: walkPose(ph, .5).legs, arms: { B: [.9, 1.2], F: [1.0, 1.3] } };
    const x0 = 80 + lt * 120;
    person(ctx, { kind: 'theo', x: x0 + 420, y: 1420, s: ROAD(1420), t, pose: tip, face: { eye: 'wide', mouth: 'flat' } });
    biscuit(ctx, { x: x0 + 230, y: 1420, s: ROAD(1420) * DOG_K, t, walk: .5, phase: ph * 1.2, mitten: true, tongue: false });
    person(ctx, { kind: 'mitts', x: x0, y: 1420, s: ROAD(1420), t, backpack: true, pose: tip, face: { eye: 'wide', mouth: 'wobble' } });
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 1);
    mainRoad(ctx, t, cam);
    const tw = lt > .3 && lt < 1.2;
    const sh = tw ? shake(t, 30, 3) : [0, 0];
    ctx.translate(sh[0], sh[1]);
    person(ctx, { kind: 'pale', seed: 4, x: 520, y: 2000, s: 1500, flip: -1, t, shadow: false, tilt: tw ? Math.sin(t * 50) * .2 - .2 : .3, pose: { legs: STAND.legs, arms: { B: [.3 + (tw ? .5 : 0), .2], F: [.2 + (tw ? .8 : 0), .3] } }, face: { open: tw ? .9 : .1 } });
    if (tw) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; line(ctx, 470 + Math.cos(a) * 330, 700 + Math.sin(a) * 330, 470 + Math.cos(a) * 420, 700 + Math.sin(a) * 420, 12, '#fff'); }
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1050, 1.1, 2);
    mainRoad(ctx, t, cam);
    car(ctx, 640, 1440, ROAD(1440) * CAR_K, { col: '#4c6278', seed: 12, flip: -1 });
    const dive = easeOut(clamp(lt / .45));
    ctx.save(); ctx.translate(lerp(250, 420, dive), lerp(1250, 1500, dive)); ctx.rotate(dive * Math.PI / 2);
    person(ctx, { kind: 'mitts', x: 0, y: 0, s: ROAD(1500), t, backpack: true, shadow: false, pose: { legs: { B: [-.1, -.1], F: [.1, -.1] }, arms: { B: [2.8, .1], F: [2.9, .1] } }, face: { eye: dive > .9 ? 'shut' : 'wide', mouth: 'o' } });
    ctx.restore();
    if (lt > .45 && lt < 1.0) puff(ctx, 700, 1500, 70 * (1 + (lt - .45)), t, '#9b9d94', 5, 1 - (lt - .45) / .55);
  }, 'whip'],
]);

// ===== UNDER =====
function lowGround(ctx, t, cam) {
  applyCam(ctx, cam, .05); citySky(ctx, .7);
  applyCam(ctx, cam, .3); skyline(ctx, 900, 51, { col: '#8e7f7f', lw: 0, win: '#7a6e6e', winDark: '#6a5e5e', vine: '#857c74', vine2: '#7d746c', hMin: 300, hVar: 400 });
  fog(ctx, 900, 160, .5, '#c99a80');
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#5f625e'; ctx.fillRect(-2600, 900, 6400, 2000); line(ctx, -2600, 900, 3800, 900, 6);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-2600, 900, 6400, 30);
  for (let i = 0; i < 10; i++) weeds(ctx, -100 + i * 140, 905 + (i % 3) * 8, .8, i + 60);
}
function mittsFloorFace(ctx, t, x, headY, s, face) {
  person(ctx, { kind: 'mitts', x, y: headY + .8 * s, s, t, shadow: false, tilt: -.25, face });
  const top = headY + .17 * s;
  ctx.fillStyle = '#5f625e'; ctx.fillRect(-2600, top, 6400, 3000);
  ellipse(ctx, x + .03 * s, top, .2 * s, .025 * s); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  line(ctx, -2600, top, 3800, top, 4, 'rgba(0,0,0,.4)');
}
scene('under', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 1);
    lowGround(ctx, t, cam);
    car(ctx, 540, 900, 3.0, { col: '#4c6278', seed: 12, flip: -1 });
    overlay(ctx, '#000', .2);
    mittsFloorFace(ctx, t, 230, 1000, 900, { eye: 'wide', look: [.9, 0], mouth: 'wobble', sweat: 1 });
    const land = easeOut(clamp((lt - .5) / .3));
    person(ctx, { kind: 'pale', seed: 2, x: 700, y: lerp(800, 1160, land), s: 980, flip: -1, t, shadow: land > .9, pose: { legs: { B: [-.05, -.05], F: [.08, -.05] }, arms: STAND.arms } });
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 1);
    lowGround(ctx, t, cam);
    const hb = Math.pow(Math.max(0, Math.sin(t * 8.9)), 10);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 960); ctx.scale(1 + hb * .04, 1 + hb * .04); ctx.translate(-540, -960);
    mittsFloorFace(ctx, t, 380, 900, 2000, { eye: 'wide', look: [.9, -.3], mouth: 'wobble', sweat: 1 });
    overlay(ctx, '#5a0a10', .1 + hb * .3);
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 1);
    lowGround(ctx, t, cam);
    car(ctx, 540, 900, 3.0, { col: '#4c6278', seed: 12, flip: -1 });
    overlay(ctx, '#000', .2);
    mittsFloorFace(ctx, t, 230, 1000, 900, { eye: lt > d * .6 ? 'shut' : 'wide', look: [.9, 0], mouth: 'flat', sweat: 1 });
    person(ctx, { kind: 'pale', seed: 2, x: 700 + lt * 220, y: 1160, s: 980, t, pose: walkPose(t * 2.5, .45) });
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 400 + lt * 90, 1050, 1.0, 2);
    mainRoad(ctx, t, cam);
    car(ctx, 200, 1460, ROAD(1460) * CAR_K, { col: '#8a7a4a', seed: 14 }); car(ctx, 1150, 1460, ROAD(1460) * CAR_K, { col: '#7c4a3a', seed: 15, flip: -1 });
    const x = 100 + lt * 150, cr = Math.sin(t * 6);
    ctx.save(); ctx.translate(x, 1560); ctx.rotate(Math.PI / 2 * .93);
    person(ctx, { kind: 'mitts', x: 0, y: 0, s: ROAD(1560), t, backpack: true, shadow: false, pose: { legs: { B: [-.2 - cr * .25, -.5], F: [.2 + cr * .25, -.6] }, arms: { B: [2.2 + cr * .4, -.6], F: [2.2 - cr * .4, -.6] } }, face: { eye: 'normal', look: [.9, 0], mouth: 'flat', sweat: .8 } });
    ctx.restore();
  }, 'whip'],
]);

// ===== MADE =====
scene('made', [[null, (ctx, lt, t, d) => {
  const cam = cam0(t, 540, 1000, 1.05 + lt * .02, 2);
  streetBG(ctx, t, cam, { seed: 31, dusk: .8, sun: [760, 980, 80] });
  applyCam(ctx, cam, 1);
  trio(ctx, t, 260, 1400, 420, { mitts: { pose: crouchPose(.8) }, theo: { pose: crouchPose(.9) }, mittsFace: { eye: 'shut', mouth: 'smile' }, theoFace: { mouth: 'o', sweat: 1 }, dog: { sit: 1, tongue: true, mitten: true } });
  rrect(ctx, -2600, 1345, 6400, 750, 0); fillStroke(ctx, '#8b7f75', 7); // low wall in front of them
  for (let i = 0; i < 30; i++) line(ctx, -2600 + i * 220, 1345, -2600 + i * 220, 2095, 4, 'rgba(0,0,0,.25)');
}, 'whip']]);

// ===== ALARM =====
const ALARM_T = () => L('alarm', 1).start + .97 * (L('alarm', 1).end - L('alarm', 1).start);
const alarmOn = t => t > ALARM_T() && (Math.floor((t - ALARM_T()) * 4) % 2 === 0);
scene('alarm', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.05, 2);
    streetBG(ctx, t, cam, { seed: 31, dusk: .85 });
    applyCam(ctx, cam, 1);
    car(ctx, 960, 1330, 600 * CAR_K, { col: '#a33a2e', seed: 21, flip: -1 });
    person(ctx, { kind: 'theo', x: 330, y: 1330, s: 600, t, lean: .5, pose: { legs: { B: [-.35, -.05], F: [.1, -.05] }, arms: { B: [1.2, .4], F: { ik: [.46, -.56], bend: -1 } } }, face: { eye: 'shut', mouth: 'o', sweat: 1 }, bob: Math.sin(t * 9) * .004 });
  }],
  [1, (ctx, lt, t, d) => {
    const on = alarmOn(t);
    const sh = t > ALARM_T() ? shake(t, 18, 2) : [0, 0];
    const cam = cam0(t, 540 + sh[0], 1000 + sh[1], 1.15, 2);
    streetBG(ctx, t, cam, { seed: 31, dusk: .85 });
    applyCam(ctx, cam, 1);
    car(ctx, 760, 1330, 560 * CAR_K, { col: '#a33a2e', seed: 21, flip: -1, alarm: on ? 1 : 0 });
    person(ctx, { kind: 'theo', x: 150, y: 1330, s: 560, t, pose: { legs: STAND.legs, arms: { B: [2.6, .2], F: [2.4, .2] } }, face: { eye: 'wide', mouth: 'o' } });
    if (on) { overlay(ctx, '#ff3020', .18); ctx.setTransform(1, 0, 0, 1, 0, 0); burst(ctx, 820, 700, 150, 12, '#ffd23a', 5); }
  }],
  [2, (ctx, lt, t, d) => {
    const on = alarmOn(t);
    const cam = cam0(t, 540, 1050, 1.1 - lt * .03, 2);
    streetBG(ctx, t, cam, { seed: 27, dusk: .9, crowdFar: { n: 60, s0: 30, s1: 50, eyes: 1 } });
    applyCam(ctx, cam, 1);
    const turn = lt > .25;
    carRow(ctx, 0); stillPale(ctx, t, 1, -1, 60, turn); carRow(ctx, 1);
    if (on) overlay(ctx, '#ff3020', .12);
  }],
  [3, (ctx, lt, t, d) => {
    const on = alarmOn(t);
    const cam = cam0(t, 540, 1000, 1.0, 6);
    streetBG(ctx, t, cam, { seed: 27, dusk: .92 });
    applyCam(ctx, cam, 1);
    const R = rng(9); const list = [];
    for (let i = 0; i < 9; i++) list.push([R() * 1200 - 60, R(), Math.floor(R() * 5)]);
    list.sort((a, b) => a[1] - b[1]).forEach(([x, u, sd], i) => {
      const k = clamp(lt / d * (.7 + u * .5));
      const y = lerp(1190, 2150, k * k), s = ROAD(y);
      person(ctx, { kind: 'pale', seed: sd, x: lerp(x, 540 + (x - 540) * 1.4, k), y, s, flip: x > 540 ? 1 : -1, t, pose: walkPose(t * 11 + i, 1, 1), face: { open: 1 } });
    });
    if (on) overlay(ctx, '#ff3020', .14);
  }],
  [4, (ctx, lt, t, d) => {
    const on = alarmOn(t);
    const cam = cam0(t, 540, 960, 1.0, 8);
    streetBG(ctx, t, cam, { seed: 31, dusk: .92, crowdFar: { n: 80, s0: 40, s1: 70, eyes: 1 } });
    applyCam(ctx, cam, 1);
    biscuit(ctx, { x: 760, y: 1330, s: 280, t, growl: true, flip: -1, mitten: true });
    person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, bob: Math.sin(t * 40) * .003, face: { eye: lt > d * .6 ? 'wide' : 'spiral', look: [.3, -.2], mouth: 'wobble', sweat: 1 } });
    if (on) overlay(ctx, '#ff3020', .12);
  }, 'whip'],
]);

// ===== END: vote =====
scene('end', [[null, (ctx, lt, t, d) => {
  const cam = cam0(t, 540, 1000, 1.05, 2);
  streetBG(ctx, t, cam, { seed: 27, dusk: .95, crowdFar: { n: 90, s0: 40, s1: 70, eyes: 1 } });
  overlay(ctx, '#0d0c14', .55);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const k0 = backOut(clamp(lt / .4)), k1 = backOut(clamp((lt - .3) / .4)), k2 = backOut(clamp((lt - .5) / .4));
  ctx.save(); ctx.translate(540, 520); ctx.scale(k0, k0); text(ctx, 'YOU DECIDE', 0, 0, 120, '#fff', '#111', 18); ctx.restore();
  const btn = (x, lab, col, k) => { ctx.save(); ctx.translate(x, 860); ctx.scale(k, k); const p = 1 + Math.sin(t * 6 + x) * .03; ctx.scale(p, p); rrect(ctx, -200, -95, 400, 190, 40); fillStroke(ctx, col, 10, '#111'); text(ctx, lab, 0, 4, 90, '#fff', '#111', 12); ctx.restore(); };
  btn(300, TL.vote[0], '#E8333A', k1); btn(780, TL.vote[1], '#2f63c9', k2);
  text(ctx, 'or', 540, 865, 56, '#fff', '#111', 10);
  const k3 = clamp((lt - .8) / .4);
  ctx.save(); ctx.globalAlpha = k3; text(ctx, 'COMMENT BELOW', 540, 1080, 58, '#F7D23A', '#111', 12); text(ctx, `PART ${TL.part + 1} TOMORROW`, 540, 1180, 52, '#fff', '#111', 10); ctx.restore();
}]]);
