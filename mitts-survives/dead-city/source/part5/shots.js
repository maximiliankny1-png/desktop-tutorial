// ---------- Dead City, Part 5: "Theo's Secret" ----------
const NIGHT0 = 110 * 60;
const CLOCK = t => ({ label: 'NIGHT', secs: NIGHT0 + t * 40 });
const roofs = (ctx, t, cam, on) => { nightSky(ctx, cam, { moon: false }); nightCity(ctx, cam, 1000, 57); applyCam(ctx, cam, 1); rrect(ctx, -2600, 700, 6400, 1300, 0); fillStroke(ctx, '#23262f', 6); for (let i = 0; i < 12; i++) { rrect(ctx, -2400 + i * 520, 820, 200, 220, 6); fillStroke(ctx, '#15171f', 5); } rooftopLights(ctx, t, 90, 700, 6, on); };
scene('recap', [[0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); roofs(ctx, t, cam, 1); prevStamp(ctx, lt); }, 'whip']]);
titleCard(5, "THEO'S SECRET");
scene('lights', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); const on = lt < .6 ? 1 : (lt < 1.2 ? (Math.floor(t * 12) % 2) : 0); roofs(ctx, t, cam, on); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 2); nightStreet(ctx, t, cam, { seed: 51, near: false }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 620, y: 2080, s: 1500, flip: -1, t, shadow: false, face: { mouth: lt < d - .3 ? 'talk' : 'frown', look: [.8, -.2], browAng: -.3 } }); night(ctx, .12); }],
  [2, (ctx, lt, t, d) => { const cx = 540 + lt * 520; const cam = cam0(t, cx, 1000, 1.0, 7); nightStreet(ctx, t, cam, { seed: 61 }); applyCam(ctx, cam, 1); runners(ctx, t, cx - 170, 1340, ROAD(1340)); night(ctx, .12); }, 'whip'],
]);
// ===== BUS (tip) =====
const BUS_F = 1330;
scene('bus', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540 + lt * 30, 1000, 1.0, 2); nightStreet(ctx, t, cam, { seed: 63 }); applyCam(ctx, cam, 1); busOnSide(ctx, -200, 1260, 320); trio(ctx, t, 300 + lt * 60, 1460, ROAD(1460), { mittsFace: { look: [.6, -.3] } }); night(ctx, .15); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 400, 1050, 1.4, 2); nightStreet(ctx, t, cam, { seed: 63 }); applyCam(ctx, cam, 1); busOnSide(ctx, -200, 1260, 320); const k = clamp(lt / d); person(ctx, { kind: 'theo', x: lerp(800, 560, k), y: 1300, s: ROAD(1300) * .95, flip: -1, t, pose: crouchPose(1), face: { eye: 'normal', mouth: 'flat' } }); night(ctx, .15); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 200, y: BUS_F, s: 600, t, backpack: true, pose: SIT, lean: -.1, face: { eye: 'shut', mouth: 'o' } }); biscuit(ctx, { x: 520, y: BUS_F, s: 600 * DOG_K, t, sit: 1, tongue: true }); person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 630, flip: -1, t, pose: SIT, face: { eye: 'shut', mouth: 'flat', sweat: 1 } }); night(ctx, .2); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 300, 1050, 1.4, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 200, y: BUS_F, s: 600, t, backpack: true, pose: SIT, face: { eye: 'normal', mouth: 'flat', look: [.9, -.2] } }); biscuit(ctx, { x: 470, y: BUS_F - 20, s: 600 * DOG_K * .85, flip: -1, t, sit: 1, eye: 'shut', wag: .2 }); night(ctx, .2); }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 800, 1000, 1.5, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 630, flip: -1, t, pose: { legs: SIT.legs, arms: { B: [.8, 1.8], F: [.6, 1.6] } }, bob: Math.sin(t * 1.5) * .004, face: { eye: 'shut', mouth: 'flat' } }); night(ctx, .22); }, 'whip'],
]);
mapScene((c, t) => { rrect(c, -90, -50, 180, 100, 20); fillStroke(c, '#b0884a', 8); });
// ===== THE SECRET =====
const theoTalk = (ctx, t, lt, d, face) => { const cam = cam0(t, 700, 900, 1.6, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 640, flip: -1, t, pose: { legs: SIT.legs, arms: { B: [.8, 1.6], F: [.6, 1.4] } }, face: Object.assign({ mouth: lt < d - .3 ? 'talk' : 'frown', look: [.4, .5] }, face || {}) }); night(ctx, .22); };
scene('secret', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 200, y: BUS_F, s: 600, t, backpack: true, pose: SIT, face: { look: [.9, 0], mouth: 'flat' } }); biscuit(ctx, { x: 470, y: BUS_F - 20, s: 600 * DOG_K * .85, flip: -1, t, sit: 1, eye: 'shut', wag: 0 }); person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 630, flip: -1, t, pose: SIT, face: { look: [.3, .7], mouth: 'flat' } }); night(ctx, .25); }],
  [1, (ctx, lt, t, d) => theoTalk(ctx, t, lt, d)],
  [2, (ctx, lt, t, d) => { // flashback: twelve people going down into the cave (sepia)
    const cam = cam0(t, 540, 960, 1.0 + lt * .02, 1); applyCam(ctx, cam, 1);
    ctx.fillStyle = '#4a4440'; ctx.fillRect(-2600, -1200, 6400, 3600); ellipse(ctx, 540, 1000, 520, 680); ctx.fillStyle = '#0d0c0e'; ctx.fill();
    for (let i = 0; i < 12; i++) { const k = clamp(lt / d * 1.2 - i * .05), x = lerp(-900 + i * 120, 400 + (i % 4) * 90, k), y = lerp(1500, 1200, k); person(ctx, { kind: 'theo', look: i === 5 ? undefined : { torso: ['#6b6f63', '#8a4b3a', '#4c6278', '#7a6a4a'][i % 4], torso2: '#3a3a40', leg: ['#3a3a40', '#41506A', '#4A443E'][i % 3], leg2: '#2c2c32', shoe: '#2A2A30', hand: '#FBFBF7', hand2: '#e6e1d6' }, skin: i === 5 ? undefined : '#FBFBF7', backpack: i % 2 === 0, x, y, s: ROAD(y) * 1.4, t, pose: walkPose(t * 3 + i, .5), face: { mouth: 'flat' } }); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#a07a50'; ctx.globalAlpha = .55; ctx.fillRect(SX0, 0, SWD, H); ctx.restore();
  }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 3); applyCam(ctx, cam, 1); ctx.fillStyle = '#0d0c0e'; ctx.fillRect(-2600, -1200, 6400, 3600); for (let i = 0; i < 10; i++) { const k = clamp(lt / .4 - i * .06); if (k <= 0) continue; const x = -400 + i * 190, y = 900 + (i % 3) * 120; ctx.save(); ctx.globalAlpha = k; ctx.shadowColor = 'rgba(230,255,220,.9)'; ctx.shadowBlur = 25; for (const dx of [-24, 24]) { ellipse(ctx, x + dx, y, 16, 12); ctx.fillStyle = '#f4fff0'; ctx.fill(); } ctx.restore(); } }],
  [5, (ctx, lt, t, d) => theoTalk(ctx, t, lt, d, { eye: 'squint', sweat: 1 })],
  [6, (ctx, lt, t, d) => { const cam = cam0(t, 260, 900, 1.6, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 200, y: BUS_F, s: 600, t, backpack: true, pose: SIT, face: { look: [.9, .1], mouth: 'flat', browAng: .25 } }); night(ctx, .22); }],
  [7, (ctx, lt, t, d) => { // callback: Theo whispering in the cave (Part 8 of the cave series)
    const cam = cam0(t, 540, 960, 1.0, 1); applyCam(ctx, cam, 1); ctx.fillStyle = '#16140f'; ctx.fillRect(-2600, -1200, 6400, 3600);
    const g = ctx.createRadialGradient(560, 1100, 20, 560, 1100, 700); g.addColorStop(0, 'rgba(255,200,120,.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-200, 300, 1500, 1400);
    person(ctx, { kind: 'theo', x: 560, y: 1500, s: 760, t, flip: -1, face: { eye: 'normal', mouth: 'talk', look: [-.6, 0], talk: .4 } });
    lantern(ctx, 360, 1500, 1); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#a07a50'; ctx.globalAlpha = .5; ctx.fillRect(SX0, 0, SWD, H); ctx.restore();
  }],
  [8, (ctx, lt, t, d) => theoTalk(ctx, t, lt, d, { browAng: -.3 })],
  [9, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.15, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 300, y: BUS_F, s: 600, t, backpack: true, pose: SIT, tilt: lt > d * .5 ? Math.sin(t * 6) * .08 : 0, face: { look: [.9, 0], mouth: lt > d * .5 ? 'smile' : 'flat' } }); person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 630, flip: -1, t, pose: SIT, face: { look: [.8, 0], mouth: lt > d * .6 ? 'smile' : 'flat' } }); night(ctx, .22); }],
]);
// ===== SCRATCH =====
scene('scratch', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 200, y: BUS_F, s: 600, t, backpack: true, pose: SIT, face: { eye: 'wide', look: [.3, -.8], mouth: 'flat' } }); person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 630, flip: -1, t, pose: SIT, face: { eye: 'wide', look: [.3, -.8], mouth: 'o' } }); night(ctx, .25); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 1050, 1.25, 1); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); biscuit(ctx, { x: 420, y: BUS_F + 40, s: 480, t, growl: lt > .4, eye: lt > .2 ? 'wide' : 'shut' }); night(ctx, .22); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 2); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); for (let i = 0; i < 6; i++) { const k = ((lt * 1.3 + i * .37) % 1); if (k < .4) { ctx.save(); ctx.globalAlpha = 1 - k / .4; for (let j = 0; j < 3; j++) line(ctx, -200 + i * 300 + j * 18, 280 + (i % 2) * 100, -170 + i * 300 + j * 18, 330 + (i % 2) * 100, 6, '#d8dce8'); ctx.restore(); } } trio(ctx, t, 200, BUS_F, 600, { mitts: { pose: SIT, face: { eye: 'wide', mouth: 'wobble', sweat: 1 } }, theo: { pose: SIT, flip: -1, x: 820, face: { eye: 'wide', mouth: 'o' } }, dog: { growl: true, sit: 1 } }); night(ctx, .25); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 200, 900, 1.0, 1); busInside(ctx, t, cam, { windshield: true, faces: clamp(lt / (d * .8)) }); night(ctx, .2); }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0 - lt * .03, 2); busInside(ctx, t, cam, { windshield: true, faces: 1 }); applyCam(ctx, cam, 1); trio(ctx, t, 560, BUS_F, 520, { mitts: { pose: crouchPose(1), flip: -1, face: { eye: 'wide', mouth: 'wobble', sweat: 1 } }, theo: { pose: crouchPose(1), flip: -1, face: { eye: 'wide', mouth: 'o' } }, dog: { growl: true, flip: -1 } }); night(ctx, .2); }, 'whip'],
]);
// ===== CLIFF =====
scene('cliff', [
  [0, (ctx, lt, t, d) => {
    const sh = lt > .3 && lt < .7 ? shake(t, 20, 3) : [0, 0]; const cam = cam0(t, 700 + sh[0], 900 + sh[1], 1.5, 2); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1);
    person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 640, flip: -1, t, pose: SIT, face: { eye: 'wide', mouth: 'teeth', sweat: 1, look: [-.6, -.6] } });
    const k = easeOut(clamp((lt - .3) / .3)); if (k > 0) { line(ctx, 1150, 280, lerp(1150, 980, k), lerp(280, 560, k), 52, INK); line(ctx, 1150, 280, lerp(1150, 980, k), lerp(280, 560, k), 38, '#AEB9A3'); circle(ctx, lerp(1150, 980, k), lerp(280, 560, k), 34); fillStroke(ctx, '#B9C4AE', 8); }
    if (lt > .3 && lt < .6) { ctx.setTransform(1, 0, 0, 1, 0, 0); burst(ctx, 900, 380, 140, 12, '#cfe3f5', 5); }
    night(ctx, .2);
  }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 900, 820, 2.0, 4); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 820, y: BUS_F, s: 640, flip: -1, t, pose: { legs: SIT.legs, arms: { B: [.6, 1.4], F: { ik: [-.22, -.62], bend: 1 } } }, face: { eye: 'wide', mouth: 'teeth', sweat: 1, look: [-.8, -.6] } }); line(ctx, 1150, 280, 980, 560, 52, INK); line(ctx, 1150, 280, 980, 560, 38, '#AEB9A3'); circle(ctx, 960, 590, 36); fillStroke(ctx, '#B9C4AE', 8); night(ctx, .2); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 8); busInside(ctx, t, cam, {}); applyCam(ctx, cam, 1); biscuit(ctx, { x: 760, y: 1300, s: 300, t, growl: true, flip: -1 }); person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, bob: Math.sin(t * 40) * .003, face: { eye: lt > d * .6 ? 'wide' : 'spiral', mouth: 'wobble', sweat: 1 } }); night(ctx, .2); }, 'whip'],
]);
scene('end', [[null, (ctx, lt, t, d) => { ytEndCard(ctx, t, lt, 5, (c, tt) => { const cam = cam0(tt, 200, 900, 1.0, 1); busInside(c, tt, cam, { windshield: true, faces: 1 }); }); }]]);
