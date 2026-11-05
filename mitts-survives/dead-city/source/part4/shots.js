// ---------- Dead City, Part 4: "The Signal" ----------
const NIGHT0 = 50 * 60; // Part 3 ended about 50 minutes into the night
const CLOCK = t => ({ label: 'NIGHT', secs: NIGHT0 + t * 25 });

// the far end of the bridge: Theo hanging from the dropped girder, Mitts lying flat reaching for him
const HANG_Y = BRIDGE_Y + 150 * (GAP1 - 820) / (GAP1 - GAP0 + 40);
function hangShot(ctx, t, cam, o = {}) {
  bridgeScene(ctx, t, cam, { drop: o.gone ? 0 : 150, girder: !o.gone }); applyCam(ctx, cam, 1);
  const pull = o.pull || 0, gx = lerp(980, 1180, pull), girderY = x => BRIDGE_Y + 150 * (x - (GAP0 - 20)) / (GAP1 - GAP0 + 40), gy = lerp(girderY(980), BRIDGE_Y, pull);
  // Theo hangs below his hands (rotated so his arms point up to the girder)
  if (!o.noTheo) {
    if (pull > .8) person(ctx, { kind: 'theo', x: gx, y: gy, s: 400, t, shadow: false, pose: crouchPose(1), face: { eye: 'wide', mouth: 'teeth', sweat: 1 } });
    else { // hanging: body below the beam, both arms stretched up to grip it (one behind the head, one in front)
      const s = 400, by = gy + 1.08 * s, shX = gx, shY = by - .6 * s, sw = Math.sin(t * 3) * 10;
      const arm = (hx, col) => { line(ctx, shX, shY, hx + sw, gy - 4, .052 * s + 12, INK); line(ctx, shX, shY, hx + sw, gy - 4, .052 * s, col); circle(ctx, hx + sw, gy - 6, .03 * s); fillStroke(ctx, '#E4DFD3', 6); };
      arm(gx - 40, '#62666C');
      person(ctx, { kind: 'theo', x: gx + sw * .5, y: by, s, t, shadow: false, noArms: true, pose: { legs: { B: [-.2 + Math.sin(t * 5) * .2, -.3], F: [.2 - Math.sin(t * 5) * .2, -.4] }, arms: STAND.arms }, tilt: -.25, face: { eye: 'wide', mouth: 'teeth', sweat: 1, look: [.3, -.8] } });
      arm(gx + 50, '#7D8288');
    }
  }
  // Mitts lying flat on the far deck, reaching over the edge
  ctx.save(); ctx.translate(1520, BRIDGE_Y - 24); ctx.rotate(-Math.PI / 2 * .97);
  person(ctx, { kind: 'mitts', x: 0, y: 0, s: 380, t, backpack: true, shadow: false, flip: -1, pose: { legs: { B: [-.1, -.1], F: [.1, -.1] }, arms: { B: [2.9, .1], F: [o.reach == null ? 2.9 : o.reach, .1] } }, face: { eye: 'wide', mouth: 'teeth', sweat: 1 } });
  ctx.restore();
  if (o.dog !== false) biscuit(ctx, { x: 1760, y: BRIDGE_Y, s: 380 * DOG_K, flip: -1, t, eye: 'wide' });
}
scene('recap', [[0, (ctx, lt, t, d) => { const cam = cam0(t, 640, 1100, 1.1, 2); bridgeScene(ctx, t, cam, { drop: 150 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 640, y: BRIDGE_Y + 150 * .53, s: 400, t, pose: crouchPose(1), face: { eye: 'wide', mouth: 'o', sweat: 1 } }); night(ctx, .12); prevStamp(ctx, lt); }, 'whip']]);
titleCard(4, 'THE SIGNAL');
scene('hang', [
  [0, (ctx, lt, t, d) => { const sh = lt < .5 ? shake(t, 24, 3) : [0, 0]; const cam = cam0(t, 1100 + sh[0], 1350 + sh[1], 1.0, 2); hangShot(ctx, t, cam, { reach: 2.0 }); night(ctx, .12); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 1250, 1300, 1.15, 2); hangShot(ctx, t, cam, { reach: lerp(2.0, 2.9, clamp(lt / .6)) }); night(ctx, .12); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 1080, 1250, 2.0, lt < 1 ? 5 : 2); hangShot(ctx, t, cam, { reach: 2.9 + Math.sin(t * 9) * .08, dog: false }); night(ctx, .12); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 1250, 1250, 1.2, 3); hangShot(ctx, t, cam, { pull: ease(clamp(lt / d)), reach: 2.9 }); night(ctx, .12); }],
  [4, (ctx, lt, t, d) => {
    const k = easeIn(clamp(lt / 1.2)); const sh = shake(t, 14 * (1 - k), 2);
    const cam = cam0(t, 700 + sh[0], 1200 + sh[1], .8, 2); bridgeScene(ctx, t, cam, { girder: false }); applyCam(ctx, cam, 1);
    if (k < 1) { ctx.save(); ctx.translate(GAP0 - 20, BRIDGE_Y + k * 500); ctx.rotate(.15 + k * .5); rrect(ctx, 0, 0, GAP1 - GAP0 + 40, 26, 4); fillStroke(ctx, '#6b4a36', 5); ctx.restore(); }
    if (k > .9) puff(ctx, 650, 1520, 120, t, '#c9d4e0', 7, clamp(1 - (lt - 1.1) / 1));
    trio(ctx, t, 1400, BRIDGE_Y, 380, { theo: { flip: -1, pose: crouchPose(.6), face: { eye: 'shut', mouth: 'o', sweat: 1 } }, dog: { flip: -1 }, mitts: { flip: -1, face: { look: [.8, .3], mouth: 'o' } } });
    night(ctx, .12);
  }],
  [5, (ctx, lt, t, d) => { const cam = cam0(t, 650, 1150, .7 + lt * .03, 1); bridgeScene(ctx, t, cam, { girder: false }); night(ctx, .2); }],
  [6, (ctx, lt, t, d) => { const cam = cam0(t, 1500, 1100, 1.4, 1); bridgeScene(ctx, t, cam, { girder: false }); applyCam(ctx, cam, 1); ctx.save(); ctx.translate(1420, BRIDGE_Y - 26); ctx.rotate(-Math.PI / 2 * .97); person(ctx, { kind: 'theo', x: 0, y: 0, s: 400, t, shadow: false, flip: -1, pose: { legs: { B: [-.1, -.1], F: [.1, -.1] }, arms: { B: [2.6, .3], F: [1.2, .8] } }, bob: Math.sin(t * 6) * .006, face: { eye: 'shut', mouth: 'o', sweat: 1 } }); ctx.restore(); person(ctx, { kind: 'mitts', x: 1720, y: BRIDGE_Y, s: 380, flip: -1, t, backpack: true, pose: crouchPose(.8), face: { eye: 'normal', mouth: 'flat', look: [.6, .5] } }); night(ctx, .12); }],
  [7, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 2); nightSky(ctx, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 620, y: 2080, s: 1500, flip: -1, t, shadow: false, face: { mouth: lt < d - .3 ? 'talk' : 'smile', look: [.8, 0], sweat: 1 } }); night(ctx, .15); }],
  [8, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 2); nightSky(ctx, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, tilt: Math.sin(t * 5) * .06, face: { eye: 'normal', mouth: 'flat', look: [.9, .2], sweat: 1 } }); night(ctx, .15); }, 'whip'],
]);
mapScene((c, t) => { car(c, 0, 50, .32, { col: '#e8e8e4', seed: 31 }); });

// ===== POLICE CAR + RADIO =====
const carX = 620;
function carShot(ctx, t, cam, o = {}) {
  nightStreet(ctx, t, cam, { seed: 51, near: true }); applyCam(ctx, cam, 1);
  policeCar(ctx, carX, 1330, ROAD(1330) * CAR_K * 1.15, { t, lights: false });
}
const static_ = (ctx, t, x, y) => { ctx.save(); ctx.globalAlpha = .7; for (let i = 0; i < 3; i++) { const r = 30 + ((t * 120 + i * 30) % 90); ctx.beginPath(); ctx.arc(x, y, r, -.9, .9); ctx.lineWidth = 6; ctx.strokeStyle = '#cfe3f5'; ctx.stroke(); } ctx.restore(); };
const handsetShot = (ctx, t, lt, o = {}) => { // close on the dashboard: the radio and its handset
  const cam = cam0(t, 540, 960, 1.0, 1); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#20232a'; ctx.fillRect(-2600, -400, 6400, 2800);
  rrect(ctx, -2600, 1080, 6400, 900, 30); fillStroke(ctx, '#2c2f36', 8); // dashboard
  rrect(ctx, 260, 760, 560, 260, 20); fillStroke(ctx, '#3a3d44', 8); rrect(ctx, 300, 800, 300, 90, 10); fillStroke(ctx, o.lit ? '#7ad08a' : '#3a5a40', 5); text(ctx, o.lit ? 'CH 9' : '', 450, 846, 54, '#10301a', '#111', 0);
  for (let i = 0; i < 3; i++) { circle(ctx, 660 + i * 50, 860, 18); fillStroke(ctx, '#5a5e64', 4); }
  ctx.beginPath(); ctx.moveTo(760, 980); ctx.bezierCurveTo(820, 1100, 700, 1150, 620, 1120); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  if (!o.taken) radioHandset(ctx, 600, 1100, 2400, -.4);
  if (o.lit) static_(ctx, t, 860, 860);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(450, 846, 10, 450, 846, 500); g.addColorStop(0, `rgba(120,230,150,${o.lit ? .35 : .1})`); g.addColorStop(1, 'rgba(120,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(-100, 300, 1100, 1100); ctx.restore();
};
scene('car', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540 + lt * 20, 1000, 1.0, 2); carShot(ctx, t, cam); applyCam(ctx, cam, 1); trio(ctx, t, -60 + lt * 60, 1420, ROAD(1420), { mittsFace: { look: [.8, -.2] } }); night(ctx, .15); }],
  [1, (ctx, lt, t, d) => { handsetShot(ctx, t, lt, { lit: true }); }],
  [2, (ctx, lt, t, d) => { handsetShot(ctx, t, lt, { lit: true }); }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 600, 980, 1.25, 2); carShot(ctx, t, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 300, y: 1430, s: ROAD(1430) * 1.25, t, backpack: true, face: { eye: 'wide', look: [.8, -.2], mouth: 'o' } }); static_(ctx, t, 760, 1100); night(ctx, .12); }, 'whip'],
]);
// ===== ARGUE (tip) =====
scene('argue', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 2); nightStreet(ctx, t, cam, { seed: 51, near: false }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 620, y: 2080, s: 1500, flip: -1, t, shadow: false, face: { mouth: lt < d - .3 ? 'talk' : 'frown', look: [.8, 0], browAng: -.25 } }); night(ctx, .12); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 600, 900, 1.6, 1); nightStreet(ctx, t, cam, { seed: 51, near: false }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 620, y: 1330, s: 640, t, flip: -1, pose: { legs: STAND.legs, arms: { B: [.8, 1.8], F: [.4, .5] } }, face: { eye: 'normal', mouth: 'frown', look: [.6, .7] }, prop: (c, hx, hy) => { circle(c, hx, hy + .03, .02); c.fillStyle = '#b3282d'; c.fill(); } }); night(ctx, .12); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 2); nightStreet(ctx, t, cam, { seed: 53 }); applyCam(ctx, cam, 1); trio(ctx, t, 180, 1500, ROAD(1500), { mittsFace: { look: [.8, -.4], mouth: 'flat' } }); night(ctx, .15); }],
  [3, (ctx, lt, t, d) => { handsetShot(ctx, t, lt, { lit: true, taken: lt > .6 }); if (lt > .3 && lt < .9) { const k = (lt - .3) / .6; ctx.save(); ctx.translate(lerp(560, 640, k), lerp(1300, 1100, k)); ctx.scale(2.2, 2.2); ctx.beginPath(); ctx.moveTo(-20, -30); ctx.quadraticCurveTo(60, -40, 60, 0); ctx.quadraticCurveTo(60, 35, -20, 30); ctx.closePath(); fillStroke(ctx, '#F2C62E', 6); ctx.restore(); } }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0 + lt * .03, 1); nightStreet(ctx, t, cam, { seed: 51, near: false }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 900, y: 1500, s: ROAD(1500) * 1.3, flip: -1, t, face: { eye: 'normal', mouth: 'frown', browAng: -.3 } }); person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, face: { eye: 'normal', look: [.8, .3], mouth: 'flat', browAng: .2 }, prop: (c, hx, hy) => radioHandset(c, hx + .02, hy, 1, .3), pose: { legs: STAND.legs, arms: { B: [.2, .3], F: { ik: [.25, -.55], bend: -1 } } } }); night(ctx, .12); }, 'whip'],
]);
// ===== TALK =====
scene('talk', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 600, 980, 1.35, 1); carShot(ctx, t, cam); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 330, y: 1430, s: ROAD(1430) * 1.25, t, backpack: true, pose: { legs: STAND.legs, arms: { B: [.2, .3], F: { ik: [.08, -.78], bend: -1 } } }, face: { eye: 'normal', look: [.9, 0], mouth: 'talk' }, prop: (c, hx, hy) => radioHandset(c, hx + .02, hy, 1, .3) }); night(ctx, .12); }],
  [1, (ctx, lt, t, d) => { handsetShot(ctx, t, lt, { lit: false, taken: true }); }],
  [3, (ctx, lt, t, d) => { handsetShot(ctx, t, lt, { lit: lt > .4, taken: true }); }],
  [4, (ctx, lt, t, d) => { handsetShot(ctx, t, lt, { lit: true, taken: true }); overlay(ctx, '#300808', .15); }],
  [5, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0 + lt * .05, 1); nightStreet(ctx, t, cam, { seed: 51, near: false }); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, face: { eye: 'wide', look: [.6, 0], mouth: 'o', sweat: 1 }, prop: (c, hx, hy) => radioHandset(c, hx + .02, hy, 1, .3), pose: { legs: STAND.legs, arms: { B: [.2, .3], F: { ik: [.1, -.75], bend: -1 } } } }); night(ctx, .12); }, 'whip'],
]);
// ===== CLIFF: lights on the roof =====
const roofs = (ctx, t, cam, on) => { nightSky(ctx, cam, { moon: false }); nightCity(ctx, cam, 1000, 57); applyCam(ctx, cam, 1); rrect(ctx, -2600, 700, 6400, 1300, 0); fillStroke(ctx, '#23262f', 6); for (let i = 0; i < 12; i++) { rrect(ctx, -2400 + i * 520, 820, 200, 220, 6); fillStroke(ctx, '#15171f', 5); } rooftopLights(ctx, t, 90, 700, 6, on); };
scene('cliff', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540 + lt * 200, 960, 1.0, 6); nightStreet(ctx, t, cam, { seed: 51 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 600, y: 1500, s: ROAD(1500) * 1.2, flip: lt > .3 ? -1 : 1, t, backpack: true, face: { eye: 'wide', mouth: 'o' } }); night(ctx, .12); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); roofs(ctx, t, cam, clamp(lt / .3) / 6); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0 - lt * .03, 1); roofs(ctx, t, cam, 1 / 6 + clamp(lt / d) * 5 / 6); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); roofs(ctx, t, cam, 1); applyCam(ctx, cam, 1); for (let i = 0; i < 6; i++) { const x = 90 + i * 210; ctx.save(); ctx.translate(x, 640); ctx.fillStyle = '#0c0d12'; ellipse(ctx, 0, 0, 30, 46); ctx.fill(); circle(ctx, 0, -60, 26); ctx.fill(); ctx.restore(); } }],
  [5, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 8); nightStreet(ctx, t, cam, { seed: 51, near: false }); applyCam(ctx, cam, 1); biscuit(ctx, { x: 760, y: 1300, s: 300, t, growl: true, flip: -1 }); person(ctx, { kind: 'mitts', x: 330, y: 2000, s: 1350, t, backpack: true, shadow: false, bob: Math.sin(t * 40) * .003, face: { eye: lt > d * .6 ? 'wide' : 'spiral', mouth: 'wobble', sweat: 1 } }); night(ctx, .12); }, 'whip'],
]);
scene('end', [[null, (ctx, lt, t, d) => { ytEndCard(ctx, t, lt, 4, (c, tt) => { const cam = cam0(tt, 540, 960, 1.0, 1); roofs(c, tt, cam, 1); }); }]]);
