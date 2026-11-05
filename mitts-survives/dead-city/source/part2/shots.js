// ---------- Dead City, Part 2: "The Pharmacy" (RUN won) ----------
const SERIES_LEN = 7;
const HUD_OFF = ['title', 'map', 'end'];
const SHOTS = [];
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const cam0 = (t, x = 540, y = 960, z = 1, a = 3) => { const h = handheld(t, a); return { x: x + h[0], y: y + h[1], z, r: Math.sin(t * .4) * .004 }; };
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
// clock: Part 1 ended at DARK IN ~00:13:00; Part 2 counts down to ~00:03:00
const CLOCK = t => ({ label: 'DARK IN', secs: 13 * 60 - t * (10 * 60 / TL.total) });
window.CLOCK_PULSE = t => kf(t - SC('map').start - 8.5, [[0, 0], [.3, 1], [1.8, 0]]);
// WORLD SCALE: person s px tall -> car s*CAR_K, Biscuit s*DOG_K, the Pale = s; ROAD(y) on the street, ALLEY(y) in the deep alley
const CAR_K = .004, DOG_K = .42;
const ROAD = y => 330 * (y - 700) / 700;
const RUN = (ph, amp = 1) => walkPose(ph, amp, 1);
function streetCars(ctx, hz, list) { list.forEach(([x, dy, s, col, flip, seed]) => car(ctx, x, hz + dy, s, { col, flip, seed, flat: seed % 2 })); }

function runners(ctx, t, x, y, s, o = {}) {
  const ph = t * 11;
  person(ctx, Object.assign({ kind: 'theo', x: x + s * .7, y, s: s * 1.05, t, pose: RUN(ph + 1.7), lean: .25, face: { eye: 'wide', mouth: 'o' } }, o.theo || {}));
  person(ctx, Object.assign({ kind: 'mitts', x, y, s, t, pose: RUN(ph), lean: .25, backpack: true, wind: 1, face: { eye: 'wide', mouth: 'teeth' } }, o.mitts || {}));
  biscuit(ctx, Object.assign({ x: x + s * 1.45, y, s: s * DOG_K, t, walk: 1.4, phase: ph * 1.4, tongue: true }, o.dog || {}));
}
function stamp(ctx, lt, at, label) {
  const k = clamp((lt - at) / .25); if (k <= 0) return;
  const sc = lerp(2.2, 1, easeOut(k));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 390); ctx.rotate(-.1); ctx.scale(sc, sc); ctx.globalAlpha = k;
  rrect(ctx, -370, -110, 740, 220, 24); ctx.lineWidth = 16; ctx.strokeStyle = '#E8333A'; ctx.stroke();
  text(ctx, 'YOU VOTED', 0, -46, 54, '#E8333A', '#111', 0); text(ctx, label, 0, 40, 110, '#E8333A', '#111', 0);
  ctx.restore();
}

// ===== RECAP =====
scene('recap', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.0, 6);
    streetBG(ctx, t, cam, { seed: 27, dusk: .9 });
    applyCam(ctx, cam, 1);
    const on = Math.floor(t * 4) % 2 === 0;
    car(ctx, 900, 1300, ROAD(1300) * CAR_K, { col: '#a33a2e', seed: 21, flip: -1, alarm: on ? 1 : 0 });
    const R = rng(9); const list = [];
    for (let i = 0; i < 8; i++) list.push([R() * 900 - 60, R(), Math.floor(R() * 5)]);
    list.sort((a, b) => a[1] - b[1]).forEach(([x, u, sd], i) => {
      const k = clamp(lt / d * (.7 + u * .5)); const y = lerp(1190, 2050, k * k);
      person(ctx, { kind: 'pale', seed: sd, x: lerp(x, 540 + (x - 540) * 1.4, k), y, s: ROAD(y), flip: x > 540 ? -1 : 1, t, pose: RUN(t * 11 + i), face: { open: 1 } });
    });
    if (on) overlay(ctx, '#ff3020', .12);
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 8);
    streetBG(ctx, t, cam, { seed: 31, dusk: .9 });
    applyCam(ctx, cam, 1);
    person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, face: { eye: 'wide', look: [.6, -.2], mouth: 'teeth', sweat: 1 } });
    stamp(ctx, lt, .35, 'RUN');
  }, 'whip'],
]);

// ===== TITLE =====
scene('title', [[null, (ctx, lt, t, d) => {
  const cam = cam0(t, 540, 960, 1.05 + lt * .03, 2);
  applyCam(ctx, cam, .05); citySky(ctx, .8); overlay(ctx, '#15131c', .55);
  applyCam(ctx, cam, .3); skyline(ctx, 1250, 44, { col: '#2c2a33', lw: 0, windows: false, vine: '#26332a', vine2: '#202b23', hMin: 500, hVar: 700 });
  applyCam(ctx, cam, .6); crowd(ctx, 40, -300, 1400, 1250, 1500, 70, 120, t, 12, '#1d1c22', .9);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const k1 = backOut(clamp((lt - .2) / .35)), k2 = backOut(clamp((lt - .45) / .35)), k0 = clamp((lt - .05) / .3);
  ctx.save(); ctx.globalAlpha = k0; text(ctx, 'DEAD CITY', 540, 640, 64, '#E8333A', '#111', 12); ctx.restore();
  ctx.save(); ctx.translate(540, 800); ctx.scale(k1, k1); text(ctx, 'PART 2', 0, 0, 120, '#fff', '#111', 18); ctx.restore();
  ctx.save(); ctx.translate(540, 950); ctx.scale(k2, k2); ctx.rotate(-.03); text(ctx, 'THE PHARMACY', 0, 0, 104, '#F7D23A', '#111', 18); ctx.restore();
}, 'whip']]);

// ===== RUN =====
scene('run', [
  [0, (ctx, lt, t, d) => {
    const cx = 540 + lt * 520;
    const cam = cam0(t, cx, 1000, 1.0, 7);
    streetBG(ctx, t, cam, { seed: 33, dusk: .88 });
    applyCam(ctx, cam, 1);
    streetCars(ctx, 1050, [[200, 160, ROAD(1210) * CAR_K, '#6a5a4a', 1, 5], [1500, 170, ROAD(1220) * CAR_K, '#4c6278', -1, 6]]);
    for (let i = 0; i < 3; i++) person(ctx, { kind: 'pale', seed: i + 1, x: cx - 700 - i * 140 + lt * 40, y: 1330, s: ROAD(1330), t, pose: RUN(t * 11 + i * 2), lean: .3, face: { open: 1 } });
    runners(ctx, t, cx - 170, 1340, ROAD(1340));
  }],
  [1, (ctx, lt, t, d) => {
    const cx = 540 + lt * 520;
    const cam = cam0(t, cx, 1000, 1.0, 7);
    streetBG(ctx, t, cam, { seed: 33, dusk: .88 });
    applyCam(ctx, cam, 1);
    const s = 560, x = cx - 330, y = 1500;
    biscuit(ctx, { x: x + 640, y, s: s * DOG_K, t, walk: 1.4, phase: t * 15, tongue: true });
    person(ctx, { kind: 'mitts', x: x + 330, y, s, t, pose: Object.assign(RUN(t * 11), { arms: { B: { ik: [-.45, -.5], bend: 1 }, F: RUN(t * 11).arms.F } }), lean: .25, backpack: true, wind: 1, face: { eye: 'wide', look: [-.6, 0], mouth: 'teeth' } });
    person(ctx, { kind: 'theo', x, y, s: s * 1.05, t, pose: RUN(t * 11 + 1.7), lean: .3, face: { eye: 'wide', mouth: 'o', sweat: 1 } });
  }],
  [3, (ctx, lt, t, d) => {
    const cx = 540 + lt * 520;
    const cam = cam0(t, cx, 960, 1.0, 8);
    streetBG(ctx, t, cam, { seed: 33, dusk: .88 });
    applyCam(ctx, cam, 1);
    person(ctx, { kind: 'mitts', x: cx - 120, y: 2050, s: 1350, t, backpack: true, shadow: false, lean: .2, wind: 1.2, pose: { legs: STAND.legs, arms: { B: { ik: [-.5, -.45], bend: 1 }, F: RUN(t * 11).arms.F } }, bob: Math.abs(Math.sin(t * 11)) * -.01, face: { eye: 'normal', look: [.9, 0], mouth: 'teeth', browAng: .3, sweat: 1 } });
  }],
  [4, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 9);
    streetBG(ctx, t, cam, { seed: 35, dusk: .9 });
    applyCam(ctx, cam, 1);
    for (let i = 0; i < 5; i++) person(ctx, { kind: 'pale', seed: i, x: -300 + i * 330 + lt * 700, y: 1450 + (i % 2) * 40, s: 1400, t, pose: RUN(t * 11 + i * 1.3), face: { open: 1 } });
  }],
  [5, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 9);
    streetBG(ctx, t, cam, { seed: 35, dusk: .9 });
    applyCam(ctx, cam, 1);
    const k = clamp(lt / d);
    person(ctx, { kind: 'pale', seed: 3, x: 540, y: lerp(1500, 2300, k), s: lerp(560, 1300, k), t, pose: RUN(t * 12), lean: .35, face: { open: 1 } });
  }, 'whip'],
]);

// ===== ALLEY =====
scene('alley', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0 + lt * .05, 5);
    alleyDeep(ctx, t, cam, { deadEnd: false });
    applyCam(ctx, cam, 1);
    const k = clamp(lt / d);
    const yAt = u => lerp(1560, 1000, u);
    const dy = yAt(clamp(k + .25)); biscuit(ctx, { x: 560, y: dy, s: ALLEY(dy) * DOG_K, t, walk: 1.4, phase: t * 15 });
    const my = yAt(clamp(k)); person(ctx, { kind: 'mitts', x: 470, y: my, s: ALLEY(my), t, pose: RUN(t * 11), lean: .25, backpack: true, wind: 1, face: { eye: 'wide', mouth: 'teeth' } });
    const ty = yAt(clamp(k - .12)); person(ctx, { kind: 'theo', x: 640, y: ty, s: ALLEY(ty), t, pose: RUN(t * 11 + 1.7), lean: .25, face: { eye: 'wide', mouth: 'o' } });
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540 + lt * 60, 960, 1.0, 5);
    const F = 1360;
    alleySide(ctx, t, cam, { floor: F, glass: [[380, 18, .3], [470, 30, -.4], [560, 14, .9], [650, 34, .2]], bin: [-260, 560] });
    applyCam(ctx, cam, 1);
    const fall = easeIn(clamp((lt - .35) / .45));
    ctx.save(); ctx.translate(470, F); ctx.rotate(fall * 1.45);
    person(ctx, { kind: 'theo', x: 0, y: 0, s: 560, t, shadow: false, pose: { legs: { B: [-.3, -.2], F: [.4 - fall * .6, -.3] }, arms: { B: [1.4 + fall, .4], F: [1.8 + fall, .3] } }, face: { eye: fall > .3 ? 'shut' : 'wide', mouth: 'o' } });
    ctx.restore();
    if (fall > .95) puff(ctx, 760, F - 20, 60, t, '#8a8c86', 4, clamp(1 - (lt - .8) / .6));
    person(ctx, { kind: 'mitts', x: 900, y: F, s: 540, flip: -1, t, backpack: true, pose: RUN(t * 6, .4), face: { eye: 'wide', mouth: 'o' } });
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.05, 4);
    const F = 1360;
    alleySide(ctx, t, cam, { floor: F, glass: [[150, 18, .3], [260, 30, -.4]] });
    applyCam(ctx, cam, 1);
    const up = easeOut(clamp(lt / .9));
    // Theo pulled up by the hand; his free hand bleeding
    person(ctx, { kind: 'theo', x: 430, y: F, s: 580, t, lean: .35 * (1 - up), pose: { legs: { B: [lerp(.9, -.1, up), lerp(-1.6, -.05, up)], F: [lerp(1.2, .1, up), lerp(-1.8, -.05, up)] }, arms: { B: [.9, 1.6], F: { ik: [.5, -.5 - up * .05], bend: -1 } } }, face: { eye: 'normal', mouth: 'frown', browAng: -.25, sweat: 1 },
      prop: null });
    person(ctx, { kind: 'mitts', x: 780, y: F, s: 560, flip: -1, t, backpack: true, lean: -.15, pose: { legs: { B: [-.25, -.05], F: [.2, -.05] }, arms: { B: [.3, .4], F: { ik: [.48, -.52], bend: -1 } } }, face: { eye: 'normal', look: [.6, .4], mouth: 'flat' } });
    // drops of blood falling from Theo's back hand
    for (let i = 0; i < 3; i++) { const k = ((lt * 1.3 + i / 3) % 1); circle(ctx, 470 + 30, F - 300 + k * 290, 9 * (1 - k * .3)); ctx.fillStyle = '#b3282d'; ctx.fill(); }
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0 + ease(clamp(lt / d)) * .2, 2);
    alleyDeep(ctx, t, cam, { deadEnd: true });
    applyCam(ctx, cam, 1);
    const y = 1600; const s = ALLEY(y);
    person(ctx, { kind: 'theo', x: 700, y, s: s * 1.05, t, face: { eye: 'wide', mouth: 'o', look: [-.2, -.3] } });
    biscuit(ctx, { x: 560, y, s: s * DOG_K, t, eye: 'wide', wag: 0 });
    person(ctx, { kind: 'mitts', x: 300, y, s, t, backpack: true, face: { eye: 'wide', mouth: 'wobble', look: [.5, -.4] } });
  }, 'whip'],
]);

// ===== DOOR =====
scene('door', [
  [0, (ctx, lt, t, d) => {
    const pan = ease(clamp(lt / 1.2));
    const cam = cam0(t, lerp(300, 700, pan), 960, 1.0, 3);
    alleySide(ctx, t, cam, { floor: 1360, door: [760, 600] });
    applyCam(ctx, cam, 1);
    person(ctx, { kind: 'mitts', x: 420, y: 1360, s: 560, t, backpack: true, pose: { legs: STAND.legs, arms: { B: [.1, .3], F: [1.5, .1] } }, face: { eye: 'wide', look: [.8, -.2], mouth: 'smile' } });
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0 + lt * .04, 2);
    applyCam(ctx, cam, 1);
    bricks(ctx, -200, -200, 1500, 2400, '#6e4638', '#4a2e25', 140, 60);
    ctx.save(); ctx.translate(540, 760); ctx.rotate(.08 + Math.sin(t * 2) * .01); greenCross(ctx, 0, 0, 300, 0); ctx.restore();
    line(ctx, 380, 420, 420, 300, 8, '#4a4e52'); line(ctx, 700, 420, 660, 300, 8, '#4a4e52');
  }],
  [2, (ctx, lt, t, d) => {
    const slam = .85 * d;
    const sh = lt > slam && lt < slam + .4 ? shake(t, 26, 3) : [0, 0];
    const cam = cam0(t, 540 + sh[0], 960 + sh[1], 1.0, 3);
    pharmacyIn(ctx, t, cam, { night: .2 });
    applyCam(ctx, cam, 1);
    const k = clamp(lt / slam);
    person(ctx, { kind: 'theo', x: lerp(1000, 520, k), y: PH_F, s: 600, flip: -1, t, pose: RUN(t * 10, .7), lean: .3, face: { eye: 'wide', mouth: 'o' } });
    biscuit(ctx, { x: lerp(1080, 330, k), y: PH_F, s: 600 * DOG_K, flip: -1, t, walk: 1.2, phase: t * 14 });
    person(ctx, { kind: 'mitts', x: lerp(1150, 860, k), y: PH_F, s: 580, t, backpack: true, lean: -.2, pose: { legs: { B: [-.4, -.1], F: [.3, -.1] }, arms: { B: [1.6, .2], F: [1.7, .2] } }, face: { eye: lt > slam ? 'shut' : 'wide', mouth: 'teeth' } });
    if (lt > slam && lt < slam + .3) { ctx.setTransform(1, 0, 0, 1, 0, 0); burst(ctx, 1050, 700, 150, 12, '#ffd23a', 5); }
  }, 'whip'],
]);

// ===== PASS =====
const crouchTrio = (ctx, t, o = {}) => {
  const s = 600;
  person(ctx, Object.assign({ kind: 'theo', x: 470, y: PH_F, s: s * 1.05, t, pose: crouchPose(1), face: { eye: 'wide', mouth: 'flat', look: [-.2, -.9] } }, o.theo || {}));
  biscuit(ctx, Object.assign({ x: 300, y: PH_F, s: s * DOG_K, t, sit: 1, wag: 0, eye: 'wide', look: [0, -.8] }, o.dog || {}));
  person(ctx, Object.assign({ kind: 'mitts', x: 120, y: PH_F, s, t, backpack: true, pose: crouchPose(1), face: { eye: 'wide', mouth: 'flat', look: [.2, -.9], sweat: 1 } }, o.mitts || {}));
};
scene('pass', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); pharmacyIn(ctx, t, cam, { night: .25 }); crouchTrio(ctx, t); pharmacyDark(ctx, .35); }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 220, 760, 1.6, 1); pharmacyIn(ctx, t, cam, { night: .25, shadows: clamp(lt / .6) * clamp((d - lt) / .5 + .3) });
    crouchTrio(ctx, t); pharmacyDark(ctx, .3);
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 220, 760, 1.6, 0); pharmacyIn(ctx, t, cam, { night: .3 }); applyCam(ctx, cam, 1);
    // one silhouette stopped behind the glass
    ctx.save(); rrect(ctx, -40, 470, 460, 470, 6); ctx.clip();
    ctx.translate(lerp(520, 200, easeOut(clamp(lt / .6))), 1010); ctx.scale(330, 330); ctx.fillStyle = 'rgba(25,20,30,.88)'; ellipse(ctx, 0, -.45, .1, .17); ctx.fill(); circle(ctx, -.02, -.76, .16); ctx.fill(); ctx.restore();
    crouchTrio(ctx, t); pharmacyDark(ctx, .32);
  }],
  [4, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 0); applyCam(ctx, cam, 1);
    // close on the window: a Pale face pressed to the glass from outside
    ctx.fillStyle = '#7f9a96'; ctx.fillRect(-300, -300, 1700, 2600);
    const wx = 90, wy = 380, ww = 900, wh = 900;
    ctx.save(); rrect(ctx, wx, wy, ww, wh, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#9a7f7a'); g.addColorStop(1, '#c49a82'); ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
    const push = easeOut(clamp(lt / .8)), sn = Math.sin(t * 9) * .02;
    ctx.save(); ctx.translate(560, 1500); ctx.scale(1 + push * .06, 1);
    person(ctx, { kind: 'pale', seed: 2, x: 0, y: 400, s: 1300, flip: -1, t, shadow: false, tilt: -.25 + sn, lean: -.2, pose: { legs: STAND.legs, arms: { B: [1.6, .3], F: [1.7, .3] } }, face: { open: .3 + Math.abs(sn) * 8 } });
    ctx.restore();
    ellipse(ctx, 430, 760, 90 * push, 60 * push); ctx.fillStyle = 'rgba(230,235,240,.25)'; ctx.fill(); // breath fog on the glass
    ctx.fillStyle = 'rgba(120,110,90,.3)'; for (let i = 0; i < 12; i++) { ellipse(ctx, wx + 60 + (i * 97) % 800, wy + 80 + (i * 211) % 760, 50, 22); ctx.fill(); }
    ctx.restore();
    rrect(ctx, wx, wy, ww, wh, 10); fillStroke(ctx, null, 14); line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 12); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 12);
    pharmacyDark(ctx, .3);
  }],
  [5, (ctx, lt, t, d) => {
    const cam = cam0(t, 330, 1000, 1.9, 0); pharmacyIn(ctx, t, cam, { night: .3 });
    crouchTrio(ctx, t, { mitts: { face: { eye: 'wide', mouth: 'flat', look: [.9, -.2], sweat: 1 } } });
    const hb = Math.pow(Math.max(0, Math.sin(t * 7.4)), 8); pharmacyDark(ctx, .3 + hb * .12);
  }],
  [6, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); pharmacyIn(ctx, t, cam, { night: .35 }); crouchTrio(ctx, t, { mitts: { face: { eye: 'normal', mouth: 'o', look: [.4, -.9] } } }); pharmacyDark(ctx, .35); }, 'whip'],
]);

// ===== INSIDE =====
const bandaged = (c, hx, hy, ang) => { c.save(); c.translate(hx, hy); rrect(c, -.035, -.035, .07, .07, .02); fillStroke(c, '#f4f2ea', .01); line(c, -.03, -.01, .03, .01, .006, '#cfcbbf'); c.restore(); };
const bleeding = (c, hx, hy) => { circle(c, hx + .01, hy + .04, .014); c.fillStyle = '#b3282d'; c.fill(); };
scene('inside', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 2); pharmacyIn(ctx, t, cam, { night: .35 }); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'mitts', x: 200, y: PH_F, s: 600, t, backpack: true, pose: { legs: SIT.legs, arms: { B: [.3, .8], F: [.4, .8] } }, lean: -.1, face: { eye: 'shut', mouth: 'smile' } });
    biscuit(ctx, { x: 520, y: PH_F, s: 600 * DOG_K, t, sit: 1, tongue: true });
    person(ctx, { kind: 'theo', x: 760, y: PH_F, s: 630, t, flip: -1, lean: .1, face: { eye: 'shut', mouth: 'o', sweat: 1 } });
    pharmacyDark(ctx, .3);
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 600, 960, 1.15, 2); pharmacyIn(ctx, t, cam, { night: .4 }); applyCam(ctx, cam, 1);
    const sink = easeOut(clamp(lt / 1.0));
    person(ctx, { kind: 'theo', x: 620, y: PH_F, s: 640, t, flip: -1, lean: -.1 * sink, pose: sink > .5 ? { legs: SIT.legs, arms: { B: [1.0, 1.9], F: { ik: [.12, -.36], bend: -1 } } } : crouchPose(sink * 2), face: { eye: 'squint', mouth: 'teeth', sweat: 1 }, prop: bleeding });
    pharmacyDark(ctx, .3);
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 600, 900, 1.6, 1); pharmacyIn(ctx, t, cam, { night: .4 }); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'theo', x: 620, y: PH_F, s: 640, t, flip: -1, pose: { legs: SIT.legs, arms: { B: [1.0, 1.9], F: { ik: [.12, -.36], bend: -1 } } }, face: { eye: 'normal', mouth: lt < d - .3 ? 'talk' : 'smile', look: [.8, -.2] }, prop: bleeding });
    pharmacyDark(ctx, .3);
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 560, 980, 1.3, 1); pharmacyIn(ctx, t, cam, { night: .4 }); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'theo', x: 700, y: PH_F, s: 640, t, flip: -1, pose: { legs: SIT.legs, arms: { B: [1.0, 1.9], F: { ik: [.12, -.36], bend: -1 } } }, face: { eye: 'normal', mouth: 'frown', look: [.8, 0] }, prop: bleeding });
    person(ctx, { kind: 'mitts', x: 330, y: PH_F, s: 600, t, backpack: true, pose: crouchPose(1), face: { eye: 'normal', mouth: 'flat', browAng: .25, look: [.8, .3] } });
    pharmacyDark(ctx, .3);
  }, 'whip'],
]);

// ===== KIT (tip) =====
scene('kit', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540 + lt * 40, 1000, 1.0, 2); pharmacyIn(ctx, t, cam, { night: .45, shelvesX: [140, 560] }); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'mitts', x: 150 + lt * 90, y: PH_F, s: 600, t, backpack: true, pose: walkPose(t * 4, .5), face: { eye: 'normal', look: [.4, -.6], mouth: 'frown' } });
    pharmacyDark(ctx, .32);
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.1, 2); pharmacyIn(ctx, t, cam, { night: .45, shelvesX: [520], fallen: true }); applyCam(ctx, cam, 1);
    const lift = easeOut(clamp((lt - .6) / .5));
    person(ctx, { kind: 'mitts', x: 300, y: PH_F, s: 600, t, backpack: true, pose: Object.assign(crouchPose(1), { arms: { B: [.8, 1.0], F: { ik: [.35, lerp(-.15, -.55, lift)], bend: -1 } } }), face: { eye: 'wide', mouth: 'smile', look: [.8, lift > .5 ? -.4 : .5] },
      prop: (c, hx, hy) => firstAidKit(c, hx + .05, hy, .0011, 0) });
    if (lift < .1) firstAidKit(ctx, 520, PH_F - 30, .65);
    sparkle(ctx, 540 + lift * 20, 1000 - lift * 200, 60 * (.6 + .4 * Math.sin(t * 8)), clamp(lt / .3));
    pharmacyDark(ctx, .3);
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 560, 1000, 1.35, 1); pharmacyIn(ctx, t, cam, { night: .5 }); applyCam(ctx, cam, 1);
    const wrap = lt > d * .55;
    person(ctx, { kind: 'theo', x: 760, y: PH_F, s: 640, t, flip: -1, pose: { legs: SIT.legs, arms: { B: [1.0, 1.9], F: { ik: [.45, -.42], bend: -1 } } }, face: { eye: wrap ? 'normal' : 'squint', mouth: wrap ? 'flat' : 'teeth' }, prop: wrap ? bandaged : bleeding });
    person(ctx, { kind: 'mitts', x: 300, y: PH_F, s: 600, t, backpack: true, pose: Object.assign(crouchPose(1), { arms: { B: [.8, 1.0], F: { ik: [.6, -.5], bend: -1 } } }), face: { eye: 'normal', look: [.8, .5], mouth: 'flat' },
      prop: wrap ? null : (c, hx, hy) => waterBottle(c, hx, hy, 1, 2.2) });
    if (!wrap) for (let i = 0; i < 6; i++) { const k = ((lt * 2 + i / 6) % 1); circle(ctx, 300 + .6 * 600 + 25 + k * 8, PH_F - .5 * 600 + 20 + k * 90, 7); ctx.fillStyle = 'rgba(150,200,240,.9)'; ctx.fill(); }
    pharmacyDark(ctx, .28);
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 600, 900, 1.5, 1); pharmacyIn(ctx, t, cam, { night: .5 }); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'theo', x: 620, y: PH_F, s: 640, t, flip: -1, pose: { legs: SIT.legs, arms: { B: [1.0, 1.9], F: [2.4, .4] } }, face: { eye: 'normal', mouth: lt < d - .3 ? 'talk' : 'smile', look: [.8, -.2] }, prop: bandaged });
    pharmacyDark(ctx, .28);
  }, 'whip'],
]);

// ===== MAP (rendered with /map-route) =====
const MAPF = []; for (let i = 1; i <= 255; i++) { const im = new Image(); im.src = `map/frames/f_${String(i).padStart(3, '0')}.jpg`; MAPF.push(im); }
window.READY = Promise.all(MAPF.map(im => im.decode().catch(() => 0)));
scene('map', [[null, (ctx, lt, t, d) => {
  const i = clamp(Math.floor(lt * 30), 0, MAPF.length - 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(MAPF[i], 0, 0, W, H);
  const k = backOut(clamp((lt - .1) / .4)) * (1 - clamp((lt - 3) / .4));
  if (k > 0) { ctx.save(); ctx.translate(560, 1180); ctx.scale(k, k); circle(ctx, 0, -140, 120); fillStroke(ctx, '#fff', 8);
    ctx.save(); circle(ctx, 0, -140, 112); ctx.clip(); ctx.translate(0, -140); greenCross(ctx, 0, 0, 70, 0); ctx.restore(); ctx.restore(); }
}, 'whip']]);

// ===== COUNTER (cliffhanger) =====
const CTR_X = 330, CTR_W = 620, CTR_S = 600;
function counterScene(ctx, t, cam, o = {}) {
  pharmacyIn(ctx, t, cam, { night: .65, shelvesX: [560], door: false });
  applyCam(ctx, cam, 1);
  const top = counterFront(ctx, CTR_X, PH_F, CTR_W, CTR_S);
  if (o.rise != null) {
    // the pharmacist stands BEHIND the counter: drawn after it but clipped to above the counter top,
    // so its body is hidden and only its own two hands show, gripping the edge (no extra hands)
    const r = o.rise, s = CTR_S, x0 = 640, y0 = PH_F + lerp(.75 * s, 0, r), fl = o.turn === false ? 1 : -1;
    const tgt = sx => ({ ik: [(sx - x0) / s * fl, (top + 6 - y0) / s], bend: -1 });
    ctx.save(); ctx.beginPath(); ctx.rect(-3000, -3000, 9000, top + 3008); ctx.clip();
    person(ctx, { kind: 'pale', look: PHARMACIST, x: x0, y: y0, s, flip: fl, t, shadow: false, tilt: o.turn ? -.25 : 0, pose: { legs: STAND.legs, arms: { B: tgt(o.turn === false ? 700 : 600), F: tgt(o.turn === false ? 760 : 540) } }, face: { open: .4 + r * .5 } });
    ctx.restore();
  } else if (o.hand) paleHand(ctx, o.hand[0], top + 4, o.hand[1], o.lift || [0, 0, 0, 0]);
  return top;
}
const tapLift = t => { const taps = TL.words.filter(w => /^tap/i.test(w.w)).map(w => w.s); return [0, 1, 2, 3].map(i => Math.max(0, ...taps.map(s => kf(t - s - i * .03, [[-.12, 0], [-.05, 1], [.06, 0]])))); };
scene('counter', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1050, 1.2, 1); pharmacyIn(ctx, t, cam, { night: .6 }); applyCam(ctx, cam, 1);
    const wag = clamp(1 - lt / .8);
    biscuit(ctx, { x: 420, y: PH_F + 40, s: 520, t, wag, tongue: wag > .5, look: [.8, 0], eye: lt > .8 ? 'wide' : undefined });
    pharmacyDark(ctx, .4);
  }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 1000, 1.0, 1); counterScene(ctx, t, cam);
    biscuit(ctx, { x: 300, y: PH_F + 120, s: 640 * DOG_K, t, growl: true });
    person(ctx, { kind: 'mitts', x: 90, y: PH_F + 120, s: 640, t, backpack: true, face: { eye: 'wide', look: [.8, 0], mouth: 'flat' } });
    pharmacyDark(ctx, .45);
  }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 640, 960, 1.0 + ease(clamp(lt / d)) * .45, 1); counterScene(ctx, t, cam);
    pharmacyDark(ctx, .5 + Math.sin(t * 3.4) * .04);
  }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 640, 1000, 2.6, 0); counterScene(ctx, t, cam, { hand: [640, 120], lift: tapLift(t) });
    pharmacyDark(ctx, .45);
  }],
  [4, (ctx, lt, t, d) => {
    const r = easeOut(clamp((lt - .5) / 1.6));
    const cam = cam0(t, 600, 960, 1.05, 2); counterScene(ctx, t, cam, { rise: r, hand: [560, 120], turn: false });
    pharmacyDark(ctx, .42);
  }],
  [5, (ctx, lt, t, d) => {
    const cam = cam0(t, 640, 760, 1.9, 1); counterScene(ctx, t, cam, { rise: 1, hand: [560, 120], turn: false });
    // name badge on the white coat (chest of the pharmacist, who stands at x 640, faces left)
    applyCam(ctx, cam, 1); rrect(ctx, 650, 1000, 56, 34, 6); fillStroke(ctx, '#f4f2ea', 4); line(ctx, 660, 1012, 696, 1012, 4, '#4f8f5a'); line(ctx, 660, 1023, 688, 1023, 3, '#9a9890');
    pharmacyDark(ctx, .4);
  }],
  [6, (ctx, lt, t, d) => {
    const cam = cam0(t, 620, 820, 1.6 + lt * .04, 1); counterScene(ctx, t, cam, { rise: 1, hand: [560, 120], turn: lt > d * .5 ? true : false });
    pharmacyDark(ctx, .42);
  }],
  [7, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 8); pharmacyIn(ctx, t, cam, { night: .65 }); applyCam(ctx, cam, 1);
    biscuit(ctx, { x: 760, y: PH_F + 60, s: 300, t, growl: true, flip: -1 });
    person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, bob: Math.sin(t * 40) * .003, face: { eye: lt > d * .6 ? 'wide' : 'spiral', mouth: 'wobble', sweat: 1 } });
    pharmacyDark(ctx, .38);
  }, 'whip'],
]);

// ===== END: vote =====
scene('end', [[null, (ctx, lt, t, d) => {
  const cam = cam0(t, 540, 1000, 1.05, 2);
  counterScene(ctx, t, cam, { rise: 1, hand: [560, 120], turn: true });
  overlay(ctx, '#0d0c14', .6);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const k0 = backOut(clamp(lt / .4)), k1 = backOut(clamp((lt - .3) / .4)), k2 = backOut(clamp((lt - .5) / .4));
  ctx.save(); ctx.translate(540, 520); ctx.scale(k0, k0); text(ctx, 'YOU DECIDE', 0, 0, 120, '#fff', '#111', 18); ctx.restore();
  const btn = (x, lab, col, k) => { ctx.save(); ctx.translate(x, 860); ctx.scale(k, k); const p = 1 + Math.sin(t * 6 + x) * .03; ctx.scale(p, p); rrect(ctx, -180, -90, 360, 180, 40); fillStroke(ctx, col, 10, '#111'); text(ctx, lab, 0, 4, 74, '#fff', '#111', 12); ctx.restore(); };
  btn(300, TL.vote[0], '#E8333A', k1); btn(780, TL.vote[1], '#2f63c9', k2);
  text(ctx, 'or', 540, 865, 56, '#fff', '#111', 10);
  const k3 = clamp((lt - .8) / .4);
  ctx.save(); ctx.globalAlpha = k3; text(ctx, 'COMMENT BELOW', 540, 1080, 58, '#F7D23A', '#111', 12); text(ctx, `PART ${TL.part + 1} TOMORROW`, 540, 1180, 52, '#fff', '#111', 10); ctx.restore();
}]]);
