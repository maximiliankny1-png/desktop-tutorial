// ---------- Dead City, Part 3: "The Bridge" ----------
// clock: DARK IN 00:03:00 runs out on "One", then NIGHT counts up
const T_NIGHT = (() => { const w = TL.words.filter(w => /^one/i.test(w.w)); return w.length ? w[0].e : SC('night').start + 3; })();
const CLOCK = t => t < T_NIGHT ? { label: 'DARK IN', secs: 180 * (1 - t / T_NIGHT) } : { label: 'NIGHT', secs: (t - T_NIGHT) * 20 };
window.CLOCK_PULSE = t => kf(t - T_NIGHT, [[-2.5, 0], [-2.2, 1], [.6, 1], [1.4, 0]]);

// the pharmacy from Part 2, with the pharmacist behind the counter (drawn after the counter, clipped above it)
const CTR_X = 330, CTR_W = 620, CTR_S = 600;
function pharm(ctx, t, cam, o = {}) {
  pharmacyIn(ctx, t, cam, { night: .7, shelvesX: [560], door: false });
  applyCam(ctx, cam, 1);
  const top = counterFront(ctx, CTR_X, PH_F, CTR_W, CTR_S);
  if (o.pale !== false) {
    const s = CTR_S, x0 = o.px || 640, y0 = PH_F;
    ctx.save(); if (!o.free) { ctx.beginPath(); ctx.rect(-3000, -3000, 9000, top + 3008); ctx.clip(); }
    const tgt = sx => ({ ik: [(sx - x0) / s * -1, (top + 6 - y0) / s], bend: -1 });
    person(ctx, Object.assign({ kind: 'pale', look: PHARMACIST, x: x0, y: y0, s, flip: -1, t, shadow: false, tilt: o.tilt || 0, pose: { legs: STAND.legs, arms: { B: tgt(600), F: tgt(540) } }, face: { open: .5 } }, o.paleO || {}));
    ctx.restore();
  }
  return top;
}
function rings(ctx, x, y, t, a = 1) { for (let i = 0; i < 4; i++) { const r = ((t * 200 + i * 80) % 320); ctx.beginPath(); ctx.arc(x, y, r, -.8, .8); ctx.lineWidth = 9; ctx.strokeStyle = `rgba(255,255,255,${.6 * a * (1 - r / 320)})`; ctx.stroke(); } }

// ===== RECAP =====
scene('recap', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 600, 960, 1.05 + lt * .03, 2); pharm(ctx, t, cam); pharmacyDark(ctx, .42); prevStamp(ctx, lt); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 620, 820, 1.7 + lt * .05, 1); pharm(ctx, t, cam, { tilt: -.2 }); pharmacyDark(ctx, .42); prevStamp(ctx, lt + 1); }, 'whip'],
]);
titleCard(3, 'THE BRIDGE');

// ===== SNEAK =====
const hidden = (ctx, t, o = {}) => { // the three of them crouched by the shelves on the left
  person(ctx, Object.assign({ kind: 'theo', x: 60, y: PH_F + 160, s: 640, t, pose: crouchPose(1), face: { eye: 'wide', mouth: 'flat' } }, o.theo || {}));
  biscuit(ctx, { x: -80, y: PH_F + 160, s: 640 * DOG_K, t, sit: 1, wag: 0, eye: 'wide' });
  person(ctx, Object.assign({ kind: 'mitts', x: -250, y: PH_F + 160, s: 620, t, backpack: true, pose: crouchPose(1), face: { eye: 'wide', mouth: 'flat', sweat: 1 } }, o.mitts || {}));
};
scene('sneak', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 640, 900, 1.25, 1); pharm(ctx, t, cam, { tilt: Math.sin(t * 2) * .15 }); applyCam(ctx, cam, 1); rings(ctx, 470, 760, t); pharmacyDark(ctx, .45); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 220, 1100, 1.0, 0); pharm(ctx, t, cam); applyCam(ctx, cam, 1); hidden(ctx, t); pharmacyDark(ctx, .42); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 640, 820, 1.8, 0); pharm(ctx, t, cam, { tilt: kf(lt, [[0, 0], [1, -.35], [2, .2]]) }); pharmacyDark(ctx, .45); }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 330, 1050, 1.0, 1); pharm(ctx, t, cam); applyCam(ctx, cam, 1);
    const k = clamp(lt / (d * .7)), wind = kf(k, [[0, 0], [.4, 1], [.6, -1]]);
    hidden(ctx, t, { mitts: { pose: Object.assign(crouchPose(1), { arms: { B: [.4, .8], F: [lerp(1.0, 2.9, Math.max(0, wind)) * (wind >= 0 ? 1 : 0) + (wind < 0 ? 1.6 : 0), .2] } }), face: { eye: 'normal', look: [.9, -.3], mouth: 'flat' } } });
    if (k > .6) { const u = (k - .6) / .4, bx = lerp(-150, 1250, u), by = lerp(1050, 900, u) - Math.sin(u * Math.PI) * 300; ctx.save(); ctx.translate(bx, by); ctx.rotate(t * 14); rrect(ctx, -14, -24, 28, 48, 8); fillStroke(ctx, '#e8923a', 5); rrect(ctx, -16, -32, 32, 12, 4); fillStroke(ctx, '#fff', 4); ctx.restore(); }
    pharmacyDark(ctx, .4);
  }],
  [4, (ctx, lt, t, d) => {
    const cam = cam0(t, 1000, 1150, 1.6, lt < .3 ? 8 : 1); pharmacyIn(ctx, t, cam, { night: .7, shelvesX: [800] }); applyCam(ctx, cam, 1);
    ctx.save(); ctx.translate(1000, PH_F - 14); ctx.rotate(1.4); rrect(ctx, -14, -24, 28, 48, 8); fillStroke(ctx, '#e8923a', 5); ctx.restore();
    for (let i = 0; i < 6; i++) { ellipse(ctx, 930 + i * 30, PH_F - 6, 10, 6); fillStroke(ctx, '#f4f2ea', 3); } // pills on the floor
    if (lt < .4) { ctx.setTransform(1, 0, 0, 1, 0, 0); burst(ctx, 560, 900, 120, 10, '#ffd23a', 4); }
    pharmacyDark(ctx, .4);
  }],
  [5, (ctx, lt, t, d) => {
    const cam = cam0(t, 640, 1000, 1.0, 6); pharmacyIn(ctx, t, cam, { night: .7, shelvesX: [560], door: false }); applyCam(ctx, cam, 1);
    const k = easeOut(clamp(lt / .8));
    counterFront(ctx, CTR_X, PH_F, CTR_W, CTR_S);
    person(ctx, { kind: 'pale', look: PHARMACIST, x: lerp(640, 1150, k), y: PH_F - Math.sin(k * Math.PI) * 300, s: 600, t, lean: .5, pose: RUN(t * 10), face: { open: 1 } });
    pharmacyDark(ctx, .42);
  }],
  [6, (ctx, lt, t, d) => {
    const cam = cam0(t, 400, 1000, 1.0, 2); pharmacyIn(ctx, t, cam, { night: .75, shelvesX: [700] }); applyCam(ctx, cam, 1);
    // back door on the left, open onto the dark street
    rrect(ctx, -250, PH_F - 690, 330, 690, 4); ctx.fillStyle = '#10131f'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    const k = clamp(lt / d), s = 600;
    person(ctx, { kind: 'theo', x: lerp(380, -60, k), y: PH_F, s: s * 1.05, flip: -1, t, pose: walkPose(t * 4, .5), lean: .2, face: { eye: 'wide', mouth: 'flat' } });
    biscuit(ctx, { x: lerp(560, 60, k), y: PH_F, s: s * DOG_K, flip: -1, t, walk: .8, phase: t * 6 });
    person(ctx, { kind: 'mitts', x: lerp(760, 220, k), y: PH_F, s, flip: -1, t, backpack: true, pose: walkPose(t * 4 + 1.7, .5), lean: .2, face: { eye: 'normal', mouth: 'flat', look: [.8, 0] } });
    pharmacyDark(ctx, .4);
  }, 'whip'],
]);

// ===== NIGHT FALLS =====
scene('night', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.05, 2); const k = clamp(lt / d); streetBG(ctx, t, cam, { seed: 41, dusk: .95, sun: [560, 900 + k * 250, 80], near: false }); applyCam(ctx, cam, 1); trio(ctx, t, 160, 1560, ROAD(1560), { mittsFace: { look: [.6, -.4], mouth: 'o' } }); overlay(ctx, '#140c20', .2 + k * .2); }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 1); streetBG(ctx, t, cam, { seed: 41, dusk: 1, near: false }); overlay(ctx, '#140c20', .45);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ws = TL.words.filter(w => w.s >= SC('night').start && /^(three|two|one)/i.test(w.w)); const cur = ws.filter(w => t >= w.s).pop();
    if (cur) { const k = backOut(clamp((t - cur.s) / .2)); ctx.save(); ctx.translate(540, 760); ctx.scale(k, k); text(ctx, { three: '3', two: '2', one: '1' }[cur.w.toLowerCase().replace(/[^a-z]/g, '')] || '', 0, 0, 380, '#fff', '#111', 26); ctx.restore(); }
  }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0 + lt * .03, 2); nightStreet(ctx, t, cam, { seed: 43 }); applyCam(ctx, cam, 1); trio(ctx, t, 160, 1500, ROAD(1500), { mittsFace: { eye: 'wide', mouth: 'o', look: [.4, -.6] } }); night(ctx, .2); }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 3); nightSky(ctx, cam); nightCity(ctx, cam, 1100, 75); applyCam(ctx, cam, 1);
    crowd(ctx, 70, -2000, 3000, 1150, 1700, 60, 220, t, 17, '#14161f', 1);
    for (let i = 0; i < 7; i++) { const x = -300 + i * 260, y = 1100 + (i % 3) * 140; ctx.save(); ctx.globalAlpha = .7; for (let k = 0; k < 3; k++) { const r = 40 + ((t * 90 + k * 40) % 120); ctx.beginPath(); ctx.arc(x, y - 120, r, -2.3, -.8); ctx.lineWidth = 6; ctx.strokeStyle = '#cfd8ff'; ctx.stroke(); } ctx.restore(); }
  }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 3); nightStreet(ctx, t, cam, { seed: 43, near: false }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 620, y: 2080, s: 1500, flip: -1, t, shadow: false, face: { mouth: lt < d - .3 ? 'talk' : 'frown', look: [.6, .1], browAng: -.2, sweat: 1 } }); night(ctx, .15); }],
  [5, (ctx, lt, t, d) => { const cx = 540 + lt * 520; const cam = cam0(t, cx, 1000, 1.0, 7); nightStreet(ctx, t, cam, { seed: 45 }); applyCam(ctx, cam, 1); runners(ctx, t, cx - 170, 1340, ROAD(1340)); night(ctx, .12); }, 'whip'],
]);

// ===== RIVER =====
scene('river', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, -500 + lt * 60, 1000, .75, 2); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1); trio(ctx, t, -950, BRIDGE_Y, 300, { mittsFace: { look: [.8, .2] } }); night(ctx, .15); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, lerp(-300, 400, ease(clamp(lt / d))), 950, .6, 1); bridgeScene(ctx, t, cam); night(ctx, .15); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 650, 1100, .7 + ease(clamp(lt / d)) * .3, 1); bridgeScene(ctx, t, cam, { girder: false }); night(ctx, .15); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, GAP0 - 100, 1300, 1.8, 1); bridgeScene(ctx, t, cam, { girder: false }); night(ctx, .15); }, 'whip'],
]);
mapScene((c, t) => { for (let i = -1; i <= 1; i++) line(c, i * 50, 40, i * 50 + 25, -30, 10, '#5a4a40'); line(c, -80, 40, 80, 40, 14, '#5a4a40'); line(c, -80, -30, 80, -30, 10, '#5a4a40'); });

// ===== BRIDGE =====
scene('bridge', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 650, 1100, .62, 1); bridgeScene(ctx, t, cam); night(ctx, .12); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, lerp(200, 1100, ease(clamp(lt / d))), BRIDGE_Y, 1.6, 1); bridgeScene(ctx, t, cam); night(ctx, .12); }],
  [2, (ctx, lt, t, d) => {
    const cam = cam0(t, 540, 960, 1.0, 1); nightSky(ctx, cam, { moon: false }); applyCam(ctx, cam, 1);
    river(ctx, t * .5, 1700);
    rrect(ctx, -2600, 1240, 6400, 180, 10); fillStroke(ctx, '#6b4a36', 8); // the girder, close up: barely wider than the shoe on it
    ctx.fillStyle = 'rgba(160,90,50,.45)'; for (let x = -2500; x < 3700; x += 160) { ellipse(ctx, x, 1330, 40, 14); ctx.fill(); }
    person(ctx, { kind: 'mitts', x: 380, y: 1240, s: 2600, t, shadow: false, pose: { legs: { B: [-.05, -.02], F: [.07, -.02] }, arms: STAND.arms } });
    night(ctx, .15);
  }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0 + lt * .05, 3); applyCam(ctx, cam, 1); river(ctx, t * 1.4, -400); for (const [x, y] of [[200, 600], [800, 1300], [400, 1700]]) { path(ctx, [[x - 120, y], [x - 40, y - 90], [x + 110, y - 60], [x + 160, y + 40]]); fillStroke(ctx, '#3c3f44', 6); } night(ctx, .25); }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 650, 1300, .9, 2); bridgeScene(ctx, t, cam); night(ctx, .2); }, 'whip'],
]);

// ===== CROSS (tip) =====
const onGirder = (ctx, t, x, o = {}) => person(ctx, Object.assign({ kind: 'mitts', x, y: BRIDGE_Y, s: 380, t, backpack: true, lean: Math.sin(t * 3) * .06, pose: { legs: walkPose(t * 3, .35).legs, arms: { B: [-1.3 + Math.sin(t * 3) * .2, .1], F: [1.4 - Math.sin(t * 3) * .2, .1] } }, face: { eye: 'normal', look: [.9, 0], mouth: 'flat', sweat: 1 } }, o));
scene('cross', [
  [0, (ctx, lt, t, d) => {
    const cam = cam0(t, 0, 1050, 1.1, 1); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'theo', x: -330, y: BRIDGE_Y, s: 400, t, face: { eye: 'wide', mouth: 'flat' } });
    const x = lerp(-120, 80, clamp(lt / d)); person(ctx, { kind: 'mitts', x, y: BRIDGE_Y, s: 380, t, backpack: true, pose: walkPose(t * 3, .4), face: { look: [.9, 0], mouth: 'flat' } }); hoodieDog(ctx, x, BRIDGE_Y, 380, t);
    night(ctx, .12);
  }],
  [1, (ctx, lt, t, d) => { const x = lerp(250, 520, clamp(lt / d)); const cam = cam0(t, x + 60, 1000, 1.3, 1); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1); onGirder(ctx, t, x); hoodieDog(ctx, x, BRIDGE_Y, 380, t); night(ctx, .12); }],
  [2, (ctx, lt, t, d) => { const x = lerp(520, 780, clamp(lt / d)); const cam = cam0(t, x + 40, 1050, 1.7, 2); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1); onGirder(ctx, t, x, { lean: Math.sin(t * 7) * .14 }); hoodieDog(ctx, x, BRIDGE_Y, 380, t); night(ctx, .12); }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 1000, 1050, 1.1, 1); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1);
    const turned = lt > d * .55, x = lerp(1100, 1330, clamp(lt / (d * .5)));
    person(ctx, { kind: 'mitts', x, y: BRIDGE_Y, s: 380, flip: turned ? -1 : 1, t, backpack: true, pose: turned ? STAND : walkPose(t * 4, .5), face: { mouth: 'smile', look: [.8, 0] } }); hoodieDog(ctx, x, BRIDGE_Y, 380, t, turned ? -1 : 1);
    night(ctx, .12);
  }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 540, 800, 1.0, 1); nightSky(ctx, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, face: { eye: 'normal', mouth: 'smile', look: [.4, .6] } }); hoodieDog(ctx, 330, 2000, 1350, t); night(ctx, .12); }, 'whip'],
]);

// ===== THEO =====
scene('theo', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 0, 1050, 1.2, 1); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 0, y: BRIDGE_Y, s: 400, t, bob: Math.sin(t * 40) * .003, face: { eye: 'wide', mouth: 'wobble', sweat: 1, look: [.8, .6] } }); night(ctx, .12); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 2); nightSky(ctx, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 500, y: 2080, s: 1500, t, shadow: false, bob: Math.sin(t * 40) * .002, face: { mouth: lt < d - .3 ? 'talk' : 'wobble', look: [.8, .3], browAng: -.3, sweat: 1 } }); night(ctx, .15); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, -700, 1000, .8, 2); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1); crowd(ctx, 40, -2400, -900, BRIDGE_Y - 10, BRIDGE_Y + 40, 220, 300, t, 23, '#14161f', 1); person(ctx, { kind: 'theo', x: 0, y: BRIDGE_Y, s: 400, t, face: { eye: 'wide', mouth: 'o', look: [-.8, 0] }, flip: -1 }); night(ctx, .12); }],
  [3, (ctx, lt, t, d) => {
    const k = clamp(lt / d), x = lerp(120, 640, k); const cam = cam0(t, x + 120, 1050, 1.15, 1); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'theo', x, y: BRIDGE_Y, s: 400, t, lean: Math.sin(t * 4) * .08, pose: { legs: walkPose(t * 2.5, .3).legs, arms: { B: [-1.3, .1], F: [1.4, .1] } }, face: { eye: 'wide', mouth: 'wobble', sweat: 1 } });
    person(ctx, { kind: 'mitts', x: 1330, y: BRIDGE_Y, s: 380, flip: -1, t, backpack: true, pose: { legs: STAND.legs, arms: { B: [.2, .3], F: [1.5, .1] } }, face: { look: [.8, 0], mouth: 'flat' } }); hoodieDog(ctx, 1330, BRIDGE_Y, 380, t, -1);
    night(ctx, .12);
  }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 1250, 1000, 1.9, 1); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 1330, y: BRIDGE_Y, s: 380, flip: -1, t, backpack: true, pose: { legs: STAND.legs, arms: { B: [.2, .3], F: [1.5, .1] } }, face: { look: [.9, 0], mouth: 'talk', browAng: .2 } }); hoodieDog(ctx, 1330, BRIDGE_Y, 380, t, -1); night(ctx, .12); }, 'whip'],
]);

// ===== CLIFFHANGER =====
const drop = t => kf(t - L('cliff', 2).start - .4 * (L('cliff', 2).end - L('cliff', 2).start), [[0, 0], [.25, 150, easeIn]]);
scene('cliff', [
  [0, (ctx, lt, t, d) => { const sh = shake(t, 10, 2); const cam = cam0(t, 700 + sh[0], 1050 + sh[1], 1.2, 1); bridgeScene(ctx, t, cam, { drop: Math.sin(t * 30) * 4 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 640, y: BRIDGE_Y, s: 400, t, pose: { legs: STAND.legs, arms: { B: [-1.3, .1], F: [1.4, .1] } }, face: { eye: 'wide', mouth: 'o', sweat: 1, look: [0, .8] } }); night(ctx, .12); }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, GAP1, BRIDGE_Y, 3.2, lt > .4 ? 6 : 0); bridgeScene(ctx, t, cam); applyCam(ctx, cam, 1);
    const k = clamp((lt - .4) / .5); circle(ctx, GAP1 - 6 + k * 90, BRIDGE_Y + 12 - k * 60 + k * k * 160, 10); fillStroke(ctx, '#9a9a9e', 4);
    if (lt > .4 && lt < .7) { ctx.setTransform(1, 0, 0, 1, 0, 0); burst(ctx, 540, 960, 120, 10, '#ffd23a', 6); }
    night(ctx, .12);
  }],
  [2, (ctx, lt, t, d) => {
    const dr = drop(t), sh = dr > 0 && dr < 150 ? shake(t, 30, 3) : [0, 0];
    const cam = cam0(t, 640 + sh[0], 1100 + sh[1], 1.1, 2); bridgeScene(ctx, t, cam, { drop: dr }); applyCam(ctx, cam, 1);
    const yy = BRIDGE_Y + dr * (640 - (GAP0 - 20)) / (GAP1 - GAP0 + 40);
    const kneel = clamp(dr / 150);
    person(ctx, { kind: 'theo', x: 640, y: yy, s: 400, t, lean: .3 * kneel, pose: kneel > .3 ? crouchPose(1) : { legs: STAND.legs, arms: { B: [-1.3, .1], F: [1.4, .1] } }, face: { eye: 'wide', mouth: 'o', sweat: 1 } });
    night(ctx, .12);
  }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 8); nightSky(ctx, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, bob: Math.sin(t * 40) * .003, face: { eye: lt > d * .6 ? 'wide' : 'spiral', mouth: 'wobble', sweat: 1 } }); hoodieDog(ctx, 330, 2000, 1350, t); night(ctx, .15); }, 'whip'],
]);

// ===== END: full story on YouTube =====
scene('end', [[null, (ctx, lt, t, d) => { ytEndCard(ctx, t, lt, 3, (c, tt) => { const cam = cam0(tt, 640, 1100, .8, 1); bridgeScene(c, tt, cam, { drop: 150 }); }); }]]);
