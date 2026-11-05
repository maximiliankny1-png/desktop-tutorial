// ---------- Dead City, Part 7: "Dawn" (finale) ----------
// clock: SUNRISE IN counts down to zero on "Sunrise."
const T_SUN = (() => { const w = TL.words.filter(w => /^sunrise\.?$/i.test(w.w) && w.s >= SC('dawn').start); return w.length ? w[0].s : SC('dawn').start + 3; })();
const CLOCK = t => t < T_SUN ? { label: 'SUNRISE IN', secs: Math.max(0, (2 * 3600 + 40 * 60) * (1 - t / T_SUN)) } : { label: 'SUNRISE', secs: 0 };
window.CLOCK_PULSE = t => Math.max(kf(t - L('talk', 3).start, [[0, 0], [.3, 1], [1.6, 0]]), kf(t - T_SUN, [[0, 0], [.3, 1], [2, 0]]));
const F = BS_F;
const hallway = (ctx, t, cam, o = {}) => { applyCam(ctx, cam, 1); ctx.fillStyle = '#5a4a3e'; ctx.fillRect(-2600, -1200, 6400, 3600); for (let i = -6; i < 9; i++) line(ctx, i * 300, -400, i * 300, 1400, 4, 'rgba(0,0,0,.2)'); ctx.fillStyle = '#3a2e26'; ctx.fillRect(-2600, 1320, 6400, 900); line(ctx, -2600, 1320, 3800, 1320, 6); const sh = o.shake || 0; rrect(ctx, 560 + sh, 620, 330, 700, 4); fillStroke(ctx, '#5a3a2a', 7); };
scene('recap', [[0, (ctx, lt, t, d) => { const cam = cam0(t, 720, 900, 1.5, 5); hallway(ctx, t, cam, { shake: Math.sin(t * 50) * 6 }); overlay(ctx, '#1a0a06', .2); prevStamp(ctx, lt); }, 'whip']]);
titleCard(7, 'DAWN');
// ===== BASEMENT (tip) =====
scene('basement', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 4); hallway(ctx, t, cam, { shake: Math.sin(t * 40) * 4 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'okafor', x: 300, y: 1320, s: 600, t, pose: { legs: STAND.legs, arms: { B: [.3, .3], F: [1.6, .2] } }, face: { eye: 'normal', mouth: lt < d - .3 ? 'talk' : 'flat', browAng: .3, look: [.8, 0] } }); trio(ctx, t, 520, 1320, 560, { mittsFace: { eye: 'wide', mouth: 'o', look: [-.8, 0] }, mitts: { flip: -1 }, theo: { flip: -1, x: 820 }, dog: { flip: -1, x: 700 } }); overlay(ctx, '#1a0a06', .15); }],
  [1, (ctx, lt, t, d) => {
    const cam = cam0(t, 340, 900, .95, 2); basement(ctx, t, cam, { lantern: lerp(-240, 1000, clamp(lt / d)), door: true }); applyCam(ctx, cam, 1);
    const k = clamp(lt / d), step = i => { const x = lerp(-300, 980, clamp(k * 1.2 - i * .15)); return [x, stairY(x)]; };
    const [ox, oy] = step(0), [mx, my] = step(1), [tx, ty] = step(2);
    person(ctx, { kind: 'okafor', x: ox, y: oy, s: 600, t, pose: walkPose(t * 4, .5), face: { mouth: 'flat', look: [.8, .3] } });
    person(ctx, { kind: 'mitts', x: mx - 60, y: my, s: 600, t, backpack: true, pose: walkPose(t * 4 + 1, .5), face: { eye: 'wide', look: [.8, .2] } });
    person(ctx, { kind: 'theo', x: tx - 120, y: ty, s: 630, t, pose: walkPose(t * 4 + 2, .5), face: { eye: 'normal', mouth: 'o' } });
  }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, lerp(1100, 1700, ease(clamp(lt / d))), 900, 1.15, 1); basement(ctx, t, cam, { glow: clamp(lt / .5), lantern: 900 }); }],
  [3, (ctx, lt, t, d) => {
    const cam = cam0(t, 100, 900, .85, 2); basement(ctx, t, cam, { lantern: 500 }); applyCam(ctx, cam, 1);
    const k = ease(clamp(lt / d)), sx = lerp(-20, -200, k), sy = F - 770; // the shelf slides across the landing, against the door
    barricadeShelf(ctx, sx, sy);
    person(ctx, { kind: 'theo', x: sx + 420, y: stairY(sx + 420), s: 630, flip: -1, t, lean: -.3, pose: { legs: { B: [-.4, -.05], F: [.25, -.05] }, arms: { B: { ik: [.5, -.4], bend: -1 }, F: { ik: [.55, -.35], bend: -1 } } }, face: { eye: 'normal', mouth: 'teeth', sweat: 1 } });
    person(ctx, { kind: 'mitts', x: 760, y: stairY(760), s: 600, t, backpack: true, flip: -1, face: { eye: 'wide', mouth: 'o' } });
  }, 'whip'],
]);
// ===== NIGHT IN THE BASEMENT =====
const sitters = (ctx, t, o = {}) => {
  person(ctx, { kind: 'okafor', x: 1200, y: F, s: 600, flip: -1, t, pose: SIT, face: Object.assign({ eye: 'normal', mouth: 'flat', look: [.8, -.2] }, o.ok || {}) });
  person(ctx, { kind: 'theo', x: 900, y: F, s: 630, flip: -1, t, pose: SIT, face: Object.assign({ eye: 'wide', mouth: 'flat', look: [.6, -.6] }, o.th || {}) });
  person(ctx, { kind: 'mitts', x: 320, y: F, s: 600, t, backpack: true, pose: SIT, face: Object.assign({ eye: 'wide', mouth: 'flat', look: [-.4, -.6] }, o.mi || {}) });
  biscuit(ctx, { x: 560, y: F, s: 600 * DOG_K, t, sit: 1, eye: 'wide', wag: 0, flip: -1 });
};
scene('night', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 900, 1.0, lt < .5 ? 8 : 2); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); sitters(ctx, t); applyCam(ctx, cam, .9); for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha = .5; circle(ctx, 200 + i * 160, -50 + ((t * 600 + i * 90) % 400), 6); ctx.fillStyle = '#d8d0c0'; ctx.fill(); ctx.restore(); } }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 900, 1.0, 1); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); for (let i = 0; i < 9; i++) { const k = ((t * .9 + i * .21) % 1); ctx.save(); ctx.globalAlpha = .55; ellipse(ctx, -600 + k * 2400, 60 + (i % 3) * 30, 40, 14); ctx.fillStyle = '#1a1612'; ctx.fill(); ctx.restore(); } sitters(ctx, t, { mi: { look: [0, -1] }, th: { look: [0, -1] } }); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, -350, 450, 1.4, 1); basement(ctx, t, cam, { lantern: 760 }); }],
  [3, (ctx, lt, t, d) => { const bangs = TL.words.filter(w => /^bang/i.test(w.w)).map(w => w.s); const hit = Math.max(0, ...bangs.map(s => kf(t - s, [[0, 0], [.03, 1], [.25, 0]]))); const cam = cam0(t, -350, 450, 1.4 + hit * .06, hit * 20); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); barricadeShelf(ctx, -200, F - 770, hit * 10); }],
  [4, (ctx, lt, t, d) => { const sh = Math.sin(t * 40) * 8; const cam = cam0(t, -250, 600, 1.15, 3); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); barricadeShelf(ctx, -200, F - 770, sh); }],
  [5, (ctx, lt, t, d) => { const cam = cam0(t, 420, 1100, 1.6, 1); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); sitters(ctx, t, { mi: { sweat: 1, mouth: 'wobble' } }); }, 'whip'],
]);
scene('talk', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 1150, 900, 1.6, 1); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); sitters(ctx, t, { ok: { mouth: lt < d - .3 ? 'talk' : 'smile', look: [.8, 0] } }); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 1000, 1000, 1.4, 1); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'okafor', x: 1200, y: F, s: 600, flip: -1, t, pose: { legs: SIT.legs, arms: { B: [.6, 1.4], F: { ik: [.35, -.25], bend: -1 } } }, face: { eye: 'normal', mouth: 'smile', look: [.8, 0] } }); person(ctx, { kind: 'mitts', x: 760, y: F, s: 600, t, backpack: true, pose: { legs: SIT.legs, arms: { B: [.3, .8], F: { ik: [.4, -.27], bend: -1 } } }, face: { eye: 'normal', mouth: 'smile', look: [.8, 0] } }); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 540, 900, 1.0, 1); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); sitters(ctx, t, { mi: { look: [-.2, -.9] } }); }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 320, 1000, 1.9, 0); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); sitters(ctx, t, { mi: { eye: 'normal', mouth: 'flat', look: [.6, -.3], sweat: 1 } }); }, 'whip'],
]);
// ===== HOLD THE DOOR =====
const doorFight = (ctx, t, cam, o = {}) => {
  basement(ctx, t, cam, { lantern: 700, gap: o.gap || 0 }); applyCam(ctx, cam, 1);
  if (o.arm) { const k = o.arm; ctx.save(); ctx.beginPath(); ctx.rect(-220, F - 1470, 600, 700); ctx.clip(); line(ctx, -220, F - 1150, -220 + 260 * k, F - 1100 + 60 * k, 52, INK); line(ctx, -220, F - 1150, -220 + 260 * k, F - 1100 + 60 * k, 38, '#AEB9A3'); circle(ctx, -220 + 280 * k, F - 1094 + 60 * k, 34); fillStroke(ctx, '#B9C4AE', 8); ctx.restore(); }
  const sh = o.shake || 0; barricadeShelf(ctx, -200, F - 770, sh);
  const push = o.push || 0;
  if (push) { // three of them leaning into the shelf on the steps
    const L0 = { legs: { B: [-.5, -.05], F: [.2, -.05] }, arms: { B: { ik: [.5, -.5], bend: -1 }, F: { ik: [.55, -.42], bend: -1 } } };
    person(ctx, { kind: 'theo', x: 260 + sh, y: stairY(260), s: 630, flip: -1, t, lean: -.45, pose: L0, face: { eye: 'shut', mouth: 'teeth', sweat: 1 } });
    person(ctx, { kind: 'mitts', x: 430 + sh, y: stairY(430), s: 600, flip: -1, t, backpack: true, lean: -.45, pose: L0, face: { eye: 'shut', mouth: 'teeth', sweat: 1 } });
    if (push > 1) person(ctx, { kind: 'okafor', x: 600 + sh, y: stairY(600), s: 600, flip: -1, t, lean: -.45, pose: L0, face: { eye: 'shut', mouth: 'teeth' } });
  }
};
scene('hold', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, -150, 600, 1.2, lt > .5 ? 8 : 1); doorFight(ctx, t, cam, { gap: clamp((lt - .5) / .4) }); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 0, 450, 1.6, 3); doorFight(ctx, t, cam, { gap: 1, arm: easeOut(clamp(lt / .7)), shake: Math.sin(t * 30) * 6 }); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 150, 700, 1.0, 5); doorFight(ctx, t, cam, { gap: 1, arm: 1, shake: Math.sin(t * 30) * 8, push: lt > d * .6 ? 2 : 1 }); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 300, 800, 1.3 + lt * .03, 4); doorFight(ctx, t, cam, { gap: lerp(1, .4, clamp(lt / d)), arm: 1 - clamp(lt / d), shake: Math.sin(t * 30) * 6, push: 2 }); }, 'whip'],
]);
// ===== DAWN =====
scene('dawn', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 850, 400, 2.0 - lt * .1, 1); basement(ctx, t, cam, { lantern: 700, dawn: clamp(lt / d) }); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 800, 1.0, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); barricadeShelf(ctx, -200, F - 770); sitters(ctx, t, { mi: { eye: 'wide', mouth: 'o', look: [.6, -.8] }, th: { eye: 'wide', mouth: 'o', look: [-.4, -.8] }, ok: { eye: 'normal', mouth: 'smile', look: [-.4, -.8] } }); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); okaforStreet(ctx, t, cam, { dawn: true }); applyCam(ctx, cam, 1); for (let i = 0; i < 7; i++) person(ctx, { kind: 'pale', seed: i, x: 300 + i * 220 + lt * 160, y: 1400 + (i % 2) * 60, s: ROAD(1400 + (i % 2) * 60), t, pose: walkPose(t * 2.4 + i, .4), face: { open: .2 } }); overlay(ctx, '#ffb070', .12, 'screen'); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 540, 800, 1.0 + lt * .03, 0); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); barricadeShelf(ctx, -200, F - 770); sitters(ctx, t, { mi: { eye: 'normal', mouth: 'o' }, th: { eye: 'normal', mouth: 'o' } }); }, 'whip'],
]);
mapScene((c, t) => { person(c, { kind: 'mitts', x: -30, y: 200, s: 260, t, shadow: false, face: { mouth: 'smile' } }); biscuit(c, { x: 50, y: 120, s: 80, t, shadow: false }); });
// ===== HOME =====
scene('home', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 420, 1000, 1.3, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); const k = ease(clamp(lt / .8)); person(ctx, { kind: 'mitts', x: 360, y: F, s: 600, t, backpack: true, pose: k > .5 ? SIT : crouchPose(k * 2), bob: Math.sin(t * 9) * .004, face: { eye: 'happy' === 'x' ? 'shut' : 'shut', mouth: 'smile', sweat: 1 } }); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 420, 900, 1.8, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'mitts', x: 360, y: F, s: 600, t, backpack: true, pose: SIT, face: { eye: 'shut', mouth: 'smile' } }); biscuit(ctx, { x: 560, y: F, s: 600 * DOG_K, flip: -1, t, tongue: true, wagSpeed: 24, headTilt: -.25 }); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 900, 900, 1.7, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'theo', x: 900, y: F, s: 630, flip: -1, t, pose: SIT, face: { eye: 'normal', mouth: lt < d - .3 ? 'talk' : 'smile', look: [.8, 0] } }); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 1150, 900, 1.7, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'okafor', x: 1200, y: F, s: 600, flip: -1, t, pose: SIT, face: { eye: 'normal', mouth: lt < d - .3 ? 'talk' : 'smile', look: [.8, 0] } }); }],
  [4, (ctx, lt, t, d) => { const cam = cam0(t, 850, 400, 1.5 - lt * .05, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); }],
  [5, (ctx, lt, t, d) => { const cam = cam0(t, 540, 900, 1.0 - lt * .02, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1, glow: .5 }); applyCam(ctx, cam, 1); sitters(ctx, t, { mi: { eye: 'normal', mouth: 'smile', look: [.6, 0] }, th: { eye: 'normal', mouth: 'smile' }, ok: { eye: 'normal', mouth: 'smile' } }); }],
  [6, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); okaforStreet(ctx, t, cam, { dawn: true }); applyCam(ctx, cam, 1); trio(ctx, t, 330, 1500, ROAD(1500), { mittsFace: { eye: 'normal', mouth: 'smile', look: [.6, -.4] } }); person(ctx, { kind: 'okafor', x: 160, y: 1500, s: ROAD(1500), t, face: { mouth: 'smile' } }); overlay(ctx, '#ffb070', .14, 'screen'); }],
  [7, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); okaforStreet(ctx, t, cam, { dawn: true }); overlay(ctx, '#000', clamp(lt / d) * .6); ctx.setTransform(1, 0, 0, 1, 0, 0); const k = backOut(clamp((lt - .1) / .4)); ctx.save(); ctx.translate(540, 760); ctx.scale(k, k); text(ctx, 'THE END', 0, 0, 150, '#fff', '#111', 20); ctx.restore(); }, 'fade'],
]);
scene('end', [[null, (ctx, lt, t, d) => { ytEndCard(ctx, t, lt, 7, (c, tt) => { const cam = cam0(tt, 540, 960, 1.0, 1); okaforStreet(c, tt, cam, { dawn: true }); }); }]]);
