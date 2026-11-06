// ---------- Dead City, Part 7: "Dawn" (finale) ----------
// clock: SUNRISE IN counts down to zero on "Sunrise."
const T_SUN = (() => { const w = TL.words.filter(w => /^sunrise\.?$/i.test(w.w) && w.s >= SC('dawn').start); return w.length ? w[0].s : SC('dawn').start + 3; })();
const CLOCK = t => t < T_SUN ? { label: 'SUNRISE IN', secs: Math.max(0, (2 * 3600 + 40 * 60) * (1 - t / T_SUN)) } : { label: 'SUNRISE', secs: 0 };
window.CLOCK_PULSE = t => Math.max(kf(t - L('talk', 3).start, [[0, 0], [.3, 1], [1.6, 0]]), kf(t - T_SUN, [[0, 0], [.3, 1], [2, 0]]));
const F = BS_F;
// arms of someone (facing left at x,y, size s) pushing on the back of the person in front (at fx,fy, size fs)
const chainArms = (x, y, s, fx, fy, fs) => { const bx = fx + .1 * fs, by = fy - .55 * fs, u = (x - bx) / s, v = (by - y) / s; return { B: { ik: [u - .03, v + .03], bend: -1 }, F: { ik: [u, v], bend: -1 } }; };
const k0 = (lt, d) => ease(clamp((lt - .6) / (d - 1)));
const hallway = (ctx, t, cam, o = {}) => { applyCam(ctx, cam, 1); ctx.fillStyle = '#5a4a3e'; ctx.fillRect(-2600, -1200, 6400, 3600); for (let i = -6; i < 9; i++) line(ctx, i * 300, -400, i * 300, 1400, 4, 'rgba(0,0,0,.2)'); ctx.fillStyle = '#3a2e26'; ctx.fillRect(-2600, 1320, 6400, 900); line(ctx, -2600, 1320, 3800, 1320, 6); const sh = o.shake || 0; rrect(ctx, 560 + sh, 620, 330, 700, 4); fillStroke(ctx, '#5a3a2a', 7); };
scene('recap', [[0, (ctx, lt, t, d) => { const cam = cam0(t, 720, 900, 1.5, 5); hallway(ctx, t, cam, { shake: Math.sin(t * 50) * 6 }); overlay(ctx, '#1a0a06', .2); prevStamp(ctx, lt); }, 'whip']]);
titleCard(7, 'DAWN');
// ===== BASEMENT (tip) =====
scene('basement', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 4); hallway(ctx, t, cam, { shake: Math.sin(t * 40) * 4 }); applyCam(ctx, cam, 1); person(ctx, { kind: 'okafor', x: 300, y: 1320, s: 600, t, pose: { legs: STAND.legs, arms: { B: [.3, .3], F: [1.6, .2] } }, face: { eye: 'normal', mouth: lt < d - .3 ? 'talk' : 'flat', browAng: .3, look: [.8, 0] } }); trio(ctx, t, 520, 1320, 560, { mittsFace: { eye: 'wide', mouth: 'o', look: [-.8, 0] }, mitts: { flip: -1 }, theo: { flip: -1, x: 820 }, dog: { flip: -1, x: 700 } }); overlay(ctx, '#1a0a06', .15); }],
  [1, (ctx, lt, t, d) => { // down the steps, one after another, every foot on a tread
    const k = clamp(lt / d), at = i => Math.min(1180, lerp(-420, 1180, k * 1.25 - i * .17));
    const fx = clamp(at(1.5), -200, 900), cam = cam0(t, fx + 60, stairYs(fx) - 420, .85, 2); basement(ctx, t, cam, { lantern: lerp(-240, 1000, clamp(lt / d)), door: true }); applyCam(ctx, cam, 1);
    const walker = (kind, i, s, o = {}) => { const x = at(i), y = stairYs(x), onStep = x > 180 && x < 800; person(ctx, Object.assign({ kind, x, y, s, t, pose: walkPose(x / 70 + i, onStep ? .35 : .5), lean: onStep ? .08 : 0 }, o)); };
    walker('theo', 3, 630, { face: { eye: 'normal', mouth: 'o', look: [.6, .4] } });
    { const x = at(2), y = stairYs(x); biscuit(ctx, { x, y, s: 600 * DOG_K, t, walk: 1.2, phase: x / 40, tongue: true }); }
    walker('mitts', 1, 600, { backpack: true, face: { eye: 'wide', look: [.8, .3] } });
    walker('okafor', 0, 600, { face: { mouth: 'flat', look: [.8, .3] } });
  }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, lerp(1100, 1700, ease(clamp(lt / d))), 900, 1.15, 1); basement(ctx, t, cam, { glow: clamp(lt / .5), lantern: 900 }); }],
  [3, (ctx, lt, t, d) => { // back up on the landing: the door slams, the shelf is shoved across in front of it
    const cam = cam0(t, lerp(20, -150, k0(lt, d)), 300, .9, 2); basement(ctx, t, cam, { lantern: 500 }); applyCam(ctx, cam, 1);
    const k = ease(clamp((lt - .6) / (d - 1))), sx = lerp(-330, SHELF_X, k), L = BS_F - 770;
    barricadeShelf(ctx, sx, L);
    const legs = k > 0 && k < 1 ? walkPose(t * 7, .3).legs : { B: [-.15, -.05], F: [.12, -.15] };
    const tx = sx + 360 + .2 * 630, ty = stairYs(tx), mx = tx + 200, my = stairYs(mx);
    person(ctx, { kind: 'mitts', x: mx, y: my, s: 600, flip: -1, t, backpack: true, lean: .3, pose: { legs, arms: chainArms(mx, my, 600, tx, ty, 630) }, face: { eye: 'shut', mouth: 'teeth', sweat: 1 } });
    person(ctx, { kind: 'theo', x: tx, y: ty, s: 630, flip: -1, t, lean: .32, pose: { legs, arms: { B: { ik: [.2, -.62], bend: -1 }, F: { ik: [.22, -.68], bend: -1 } } }, face: { eye: 'normal', mouth: 'teeth', sweat: 1 } });
  }],
  [4, (ctx, lt, t, d) => { // Mrs. Okafor slides three bolts across the shelf, into the wall brackets
    const cam = cam0(t, -230, 330, 1.0, 1); basement(ctx, t, cam, { lantern: 500 }); applyCam(ctx, cam, 1);
    const b = clamp(lt / (d * .8)) * 3, L = BS_F - 770, cur = Math.min(2, Math.floor(b)), h = [500, 330, 160][cur];
    barricade(ctx, 0, b);
    person(ctx, { kind: 'mitts', x: 140, y: L, s: 600, flip: -1, t, backpack: true, face: { eye: 'wide', mouth: 'o' } });
    person(ctx, { kind: 'okafor', x: 20, y: L, s: 600, flip: -1, t, lean: .1, pose: { legs: STAND.legs, arms: { B: [.2, .3], F: { ik: [.15, -h / 600], bend: -1 } } }, face: { eye: 'normal', mouth: 'teeth' } });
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
  [3, (ctx, lt, t, d) => { const bangs = TL.words.filter(w => /^bang/i.test(w.w)).map(w => w.s); const hit = Math.max(0, ...bangs.map(s => kf(t - s, [[0, 0], [.03, 1], [.25, 0]]))); const cam = cam0(t, -350, 450, 1.4 + hit * .06, hit * 20); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); barricade(ctx, hit * 10); }],
  [4, (ctx, lt, t, d) => { const sh = Math.sin(t * 40) * 8; const cam = cam0(t, -250, 600, 1.15, 3); basement(ctx, t, cam, { lantern: 760 }); applyCam(ctx, cam, 1); barricade(ctx, sh); }],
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
  const L = BS_F - 770;
  if (o.arm) { const k = o.arm, x0 = -560; ctx.save(); ctx.beginPath(); ctx.rect(x0 - 600, L - 700, 600, 700); ctx.clip(); line(ctx, x0, L - 380, x0 - 260 * k, L - 330 + 60 * k, 52, INK); line(ctx, x0, L - 380, x0 - 260 * k, L - 330 + 60 * k, 38, '#AEB9A3'); circle(ctx, x0 - 280 * k, L - 324 + 60 * k, 34); fillStroke(ctx, '#B9C4AE', 8); ctx.restore(); }
  const sh = o.shake || 0; barricade(ctx, sh);
  const push = o.push || 0;
  if (push) { // a human chain on the landing, all leaning into the shelf: Theo at it, Mitts at his back, Mrs. Okafor behind
    const P = (kind, x, s, arms, face, extra = {}) => person(ctx, Object.assign({ kind, x: x + sh, y: L, s, flip: -1, t, lean: .3, pose: { legs: { B: [-.2, -.05], F: [.14, -.2] }, arms }, face }, extra));
    const ty = L, my = L, oy = stairY(400);
    if (push > 1) P('okafor', 400, 600, chainArms(400, oy, 600, 190, my, 600), { eye: 'shut', mouth: 'teeth' }, { y: oy });
    P('mitts', 190, 600, chainArms(190, my, 600, -60, ty, 630), { eye: 'shut', mouth: 'teeth', sweat: 1 }, { backpack: true });
    P('theo', -60, 630, { B: { ik: [.2, -.62], bend: -1 }, F: { ik: [.22, -.68], bend: -1 } }, { eye: 'shut', mouth: 'teeth', sweat: 1 });
  }
};
scene('hold', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, -150, 600, 1.2, lt > .5 ? 8 : 1); doorFight(ctx, t, cam, { gap: clamp((lt - .5) / .4) }); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, -700, 450, 1.6, 3); doorFight(ctx, t, cam, { gap: 1, arm: easeOut(clamp(lt / .7)), shake: Math.sin(t * 30) * 6 }); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, -40, 330, .95, 5); doorFight(ctx, t, cam, { gap: 1, arm: 1, shake: Math.sin(t * 30) * 8, push: lt > d * .6 ? 2 : 1 }); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 70, 300, 1.1 + lt * .03, 4); doorFight(ctx, t, cam, { gap: lerp(1, .4, clamp(lt / d)), arm: 1 - clamp(lt / d), shake: Math.sin(t * 30) * 6, push: 2 }); }, 'whip'],
]);
// ===== DAWN =====
scene('dawn', [
  [0, (ctx, lt, t, d) => { const cam = cam0(t, 850, 400, 2.0 - lt * .1, 1); basement(ctx, t, cam, { lantern: 700, dawn: clamp(lt / d) }); }],
  [1, (ctx, lt, t, d) => { const cam = cam0(t, 540, 800, 1.0, 1); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); barricade(ctx); sitters(ctx, t, { mi: { eye: 'wide', mouth: 'o', look: [.6, -.8] }, th: { eye: 'wide', mouth: 'o', look: [-.4, -.8] }, ok: { eye: 'normal', mouth: 'smile', look: [-.4, -.8] } }); }],
  [2, (ctx, lt, t, d) => { const cam = cam0(t, 540, 960, 1.0, 1); okaforStreet(ctx, t, cam, { dawn: true }); applyCam(ctx, cam, 1); for (let i = 0; i < 7; i++) person(ctx, { kind: 'pale', seed: i, x: 300 + i * 220 + lt * 160, y: 1400 + (i % 2) * 60, s: ROAD(1400 + (i % 2) * 60), t, pose: walkPose(t * 2.4 + i, .4), face: { open: .2 } }); overlay(ctx, '#ffb070', .12, 'screen'); }],
  [3, (ctx, lt, t, d) => { const cam = cam0(t, 540, 800, 1.0 + lt * .03, 0); basement(ctx, t, cam, { lantern: 700, dawn: 1 }); applyCam(ctx, cam, 1); barricade(ctx); sitters(ctx, t, { mi: { eye: 'normal', mouth: 'o' }, th: { eye: 'normal', mouth: 'o' } }); }, 'whip'],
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
