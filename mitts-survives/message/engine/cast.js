// ---------- cast: flat, outline-free characters. One rig, five looks. Everything faces right; flip = -1 faces left. ----------
// Origin = ground under the feet, unit = body height s. LINT.push() records every figure's ground contact for the gravity check.
window.LINT = window.LINT || null;
const HANDW = {};
// a sneaker in one piece: rounded heel and toe, flat sole exactly on the ground (y = -ANK below the ankle), a lighter sole band inside the outline
function shoe(c, col, shade) { c.beginPath(); c.moveTo(-.045, .04); c.lineTo(.09, .04); c.quadraticCurveTo(.11, .04, .108, .02); c.quadraticCurveTo(.104, -.006, .06, -.016); c.lineTo(.03, -.03); c.quadraticCurveTo(-.045, -.042, -.05, .0); c.quadraticCurveTo(-.052, .04, -.045, .04); c.closePath(); fl(c, col);
  if (!shade) { c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-.06, .026, .18, .016); c.restore(); } }
const LOOKS = {
  mitts: { skin: '#f6f1e7', skin2: '#d6cfc0', top: '#66714f', top2: '#566045', leg: '#3f4f6b', leg2: '#323f58', shoe: '#23232b', hand: '#f2c230' },
  theo: { skin: '#eee3d0', skin2: '#cfc3ae', top: '#737982', top2: '#5d626a', leg: '#5a4a3c', leg2: '#493c31', shoe: '#2b2a2e', hand: '#eee3d0' },
  okafor: { skin: '#f6f1e7', skin2: '#d6cfc0', top: '#8d3a4c', top2: '#722e3d', leg: '#3a3a4a', leg2: '#2c2c38', shoe: '#2a2a30', hand: '#f6f1e7' },
  pell: { skin: '#e3bd98', skin2: '#c49a74', top: '#2f9a94', top2: '#237c77', leg: '#2f9a94', leg2: '#237c77', shoe: '#f2f2f2', hand: '#e3bd98' },
  marlow: { skin: '#ecd3b6', skin2: '#cfb091', top: '#3f5f7f', top2: '#33506c', leg: '#3f5f7f', leg2: '#33506c', shoe: '#3a2e28', hand: '#f4f2ea' },
  captain: { skin: '#e9c9a8', skin2: '#caa684', top: '#26324a', top2: '#1c263a', leg: '#26324a', leg2: '#1c263a', shoe: '#1d1d22', hand: '#e9c9a8' },
  granny: { skin: '#cfe0da', skin2: '#9fb8b2', top: '#b07adf', top2: '#8c58bd', leg: '#7a4ab0', leg2: '#643a94', shoe: '#9fc4d8', hand: '#cfe0da' },
  mum: { skin: '#cfe0da', skin2: '#9fb8b2', top: '#3aa68f', top2: '#2b8472', leg: '#5a3f7a', leg2: '#463060', shoe: '#7a3a5a', hand: '#cfe0da' },
  sailor: { skin: '#d9b48e', skin2: '#b8936e', top: '#3a4656', top2: '#2c3644', leg: '#2a3340', leg2: '#20283a', shoe: '#1d1d22', hand: '#d9b48e' },
  pale: { skin: '#aab6a0', skin2: '#8f9c86', top: '#58524e', top2: '#463f3b', leg: '#3a3a40', leg2: '#2c2c32', shoe: '#8f9886', hand: '#aab6a0' },
};
const PALE_CLOTH = [['#58524e', '#463f3b'], ['#4c566a', '#3b4455'], ['#6a5a4c', '#54473b'], ['#4a5a50', '#3a473f'], ['#6a4c58', '#553b46']];
// two-bone IK: returns the joint (knee/elbow) for a limb from (hx,hy) to (fx,fy); dir = +1 bends toward +x
function ik2(hx, hy, fx, fy, l1, l2, dir = 1) {
  let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const md = (l1 + l2) * .998; if (d > md) { dx *= md / d; dy *= md / d; d = md; fx = hx + dx; fy = hy + dy; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), mx = hx + dx * a / d, my = hy + dy * a / d;
  return [mx + dir * h * (-dy / d), my + dir * h * (dx / d), fx, fy];
}
function human(c, o) {
  const kind = o.kind || 'mitts', shade = kind === 'shade', K = shade ? 'pale' : kind;
  let L = Object.assign({}, LOOKS[K]);
  if (K === 'pale') { const cl = PALE_CLOTH[(o.seed || 0) % PALE_CLOTH.length]; L.top = cl[0]; L.top2 = cl[1]; }
  if (o.top) { L.top = o.top[0]; L.top2 = o.top[1]; } if (o.skinCol) { L.skin = o.skinCol[0]; L.skin2 = o.skinCol[1]; L.hand = o.skinCol[0]; }
  if (shade) for (const k in L) L[k] = '#0b0709';
  const { x, y, s } = o, t = o.t || 0, pose = o.pose || 'stand', tf = turnScale(o), flip = (o.flip || 1) * tf.sign;
  const moving = pose === 'walk' || pose === 'run' || pose === 'push';
  const ph = (o.ph != null ? o.ph : t * (pose === 'run' ? 11 : 7.2)) + (o.seed || 0) * 1.3;
  c.save(); c.translate(x, y); c.scale(s * flip * tf.k, s); if (shade) { c.shadowColor = 'rgba(235,225,245,.5)'; c.shadowBlur = 9; }
  if (o.alpha != null) c.globalAlpha *= clamp(o.alpha);
  if (window.LINT) window.LINT.push({ kind, x, y, s, pose, id: o.id, scr: (m => [m.e / SS, m.f / SS, Math.abs(m.d) / SS])(c.getTransform()), a: o.alpha, cam: window.CURCAM || null });
  // ---- body proportions (units of s; origin = ground under the feet; +x = facing direction) ----
  const TH = .2, SH = .2, LEG = TH + SH, ANK = -.04, UA = .17, FA = .16;
  // ---- pose: hip position, ankle targets, hand targets (relative to the shoulder, in the torso frame), lean ----
  const solve = (pose, ph, seatV, bedV) => {
    let lean = o.lean || 0, hipX = 0, hipY = ANK - LEG, headTilt = o.headTilt || 0, lying = false, sitting = false;
  let footF = [.04, ANK], footB = [-.04, ANK], handF = [.03, .31], handB = [-.03, .31], toeF = 0, toeB = 0;
    const moving = pose === 'walk' || pose === 'run' || pose === 'push';
  if (moving) {
    const run = pose === 'run', A = run ? .25 : .16, lift = run ? .2 : .09, sw = Math.sin(ph), cw = Math.cos(ph);
    // a foot swings forward (lifted, knee bent) while cos > 0 and is planted (moving back, leg straight) otherwise
    footF = [sw * A, ANK - Math.max(0, cw) * lift]; footB = [-sw * A, ANK - Math.max(0, -cw) * lift];
    toeF = cw > 0 ? -.3 * Math.sin(Math.max(0, sw) * 1.57) * cw + (sw < 0 ? .55 * -sw * cw : 0) : 0; toeB = cw < 0 ? .3 * Math.sin(Math.max(0, -sw) * 1.57) * cw + (sw > 0 ? -.55 * sw * cw : 0) : 0;
    headTilt += Math.sin(ph * 2 + .6) * (run ? .045 : .02);
    const stanceX = cw > 0 ? footB[0] : footF[0];                       // the planted foot carries the hip (inverted pendulum)
    hipY = ANK - Math.sqrt(Math.max(.01, LEG * LEG - stanceX * stanceX)) * (run ? .93 : .995);
    lean += run ? .16 : pose === 'push' ? .26 : .05;
    const al = Math.sin(ph - .28); lean += Math.cos(ph * 2) * (run ? .035 : .012);
    if (run) { hipY -= Math.max(0, Math.sin(ph * 2 - .5)) * .035; handF = [-al * .22 + .07, .15 - Math.max(0, -al) * .07]; handB = [al * .22 + .07, .15 - Math.max(0, al) * .07]; }
    else { handF = [-al * .15 + .03, .3 - Math.abs(al) * .025]; handB = [al * .15 + .03, .3 - Math.abs(al) * .025]; }
    if (pose === 'push') { handF = [.31, .1]; handB = [.29, .12]; }
  } else if (pose === 'sit') {
    sitting = true; const seat = seatV || 0; hipX = -.03;
    if (seat > .05) { hipY = -seat; footF = [.19, ANK]; footB = [.14, ANK]; }               // on a chair: thighs forward, shins down to the floor
    else if (bedV) { hipY = -.075; footF = [.40, -.06]; footB = [.37, -.05]; }             // in bed: legs out along the mattress
    else { hipY = -.075; footF = [.30, ANK]; footB = [.25, ANK]; }                          // on the ground: knees up
    lean += o.slump ? .22 : -.02; handF = [.2, .2]; handB = [.17, .22];
  } else if (pose === 'lie') { lying = true; handF = [.04, .31]; handB = [-.02, .31]; }
  else if (pose === 'crouch') { hipY = -.24; hipX = -.04; footF = [.12, ANK]; footB = [-.1, ANK]; lean += .42; handF = [.26, .2]; handB = [.22, .24]; }
  else if (pose === 'kneel') { hipY = -.215; hipX = -.02; footF = [.15, ANK]; footB = [-.19, ANK]; lean += .1; handF = [.22, .1]; handB = [.18, .14]; toeB = .9; }
  else if (pose === 'jump') { hipY = ANK - LEG + .02; footF = [.08, ANK + .1]; footB = [-.12, ANK + .06]; lean += .1; handF = [.12, -.22]; handB = [-.1, -.2]; }
  else if (pose === 'point') { handF = [.32, .03]; }
  else if (pose === 'hammer') { const k = Math.abs(Math.sin(t * 7.5)); handF = [.27 - k * .06, .15 - k * .32]; handB = [.1, .28]; lean += .04; }
  else if (pose === 'pump') { hipY = -.2; hipX = -.06; footF = [.1, ANK]; footB = [-.08, ANK]; lean += .32; const a = t * 5.5; handF = [.22 + Math.cos(a) * .06, .2 + Math.sin(a) * .06]; handB = [.2 + Math.cos(a) * .06, .22 + Math.sin(a) * .06]; }   // squatting at the pump
  else if (pose === 'pour') { lean += .12; handF = [.3, .02]; handB = [.12, .2]; }
  else if (pose === 'cover') { handF = [.17, -.15]; handB = [.13, -.12]; lean -= .08; headTilt -= .1; }
  else if (pose === 'shush') { handF = [.16, -.12]; lean += .03; }
  else if (pose === 'cough') { lean += .32; handF = [.17, -.08]; hipY += .01; }
    const sitK = sitting && !(seatV > .05) ? 1 : 0;
    return { lean, hipX, hipY, headTilt, lying, sitting, sitK, footF, footB, handF, handB, toeF, toeB };
  };
  let Q = solve(pose, ph, o.seat, o.bed);
  if (o.from && o.from !== pose && o.from !== 'off' && o.blend != null && o.blend < 1) { const A = solve(o.from, (o.fromPh != null ? o.fromPh : .3) + (o.seed || 0) * 1.3, o.fromSeat != null ? o.fromSeat : o.seat, o.fromBed != null ? o.fromBed : o.bed);
    if (!A.lying && !Q.lying) { const kk = eio(o.blend); Q = blendPose(A, Q, kk); if (/sit|crouch|pump/.test(o.from + pose)) Q.lean += .32 * Math.sin(Math.PI * kk); } }   // lean forward to get up / sit down
  let { lean, hipX, hipY, headTilt, lying, sitting, sitK, footF, footB, handF, handB, toeF, toeB } = Q; if (o.lean2) lean += o.lean2; if (o.legUp) footB = [-.17, ANK - .2 * o.legUp]; if (o.feet) { footF = o.feet[0]; footB = o.feet[1]; } if (o.hip) { hipX += o.hip[0]; hipY += o.hip[1]; }
  // alive when still: breathing, a slow weight shift and a little head drift; a small nod on stressed syllables while talking
  const sd = (o.seed || 0) + (K === 'mitts' ? 0 : K.length * 1.7);
  if (!moving && !lying && !shade && K !== 'pale') { const br = Math.sin(t * 2.1 + sd); lean += Math.sin(t * .9 + sd * 2) * .012; headTilt += Math.sin(t * .7 + sd * 3) * .02; handF = [handF[0], handF[1] + br * .006]; handB = [handB[0], handB[1] + br * .006]; }
  headTilt += (o.talk || 0) * .03;
  if (o.gest && !moving && !lying) { const k = eio(o.gest) * .85, a = Math.sin(t * 3.3 + sd), b = Math.sin(t * 5.1 + sd * 2); handF = [lerp(handF[0], .2 + a * .05, k), lerp(handF[1], .13 + b * .045, k)]; handB = [lerp(handB[0], .15 - b * .03, k * .7), lerp(handB[1], .2 + a * .035, k * .7)]; lean += (.03 + a * .015) * k; headTilt += b * .025 * k; }
  if (o.reach) { const bx = (o.reach[0] - x) / (s * flip), by = (o.reach[1] - y) / s, dx = bx - hipX, dy = by - hipY, cl = Math.cos(-lean), sl = Math.sin(-lean);
    const qx = dx * cl - dy * sl, qy = dx * sl + dy * cl; handF = [qx - 0, qy + .3]; handB = [qx - .025, qy + .32]; }
  if (o.reachB) { const bx = (o.reachB[0] - x) / (s * flip), by = (o.reachB[1] - y) / s, dx = bx - hipX, dy = by - hipY, cl = Math.cos(-lean), sl = Math.sin(-lean); handB = [dx * cl - dy * sl, dx * sl + dy * cl + .3]; }
  else if (o.handB) handB = o.handB;
  let bob = 0; if (!moving && !lying && !Q.sitting) hipY += (1 + Math.sin(t * 2.1 + sd)) * .0025;
  c.save();
  // lying: the standing body turned onto its back (face up), hip at the origin, the back resting on the surface
  if (lying) { c.translate(-(ANK - LEG), -.13); c.rotate(-Math.PI / 2); }
  const leg = (f, col, toe) => {
    const j = ik2(hipX, hipY, f[0], f[1], TH, SH, -1);                                       // knees bend forward
    const ex = j[2] + (j[0] - j[2]) * .12, ey = j[3] + (j[1] - j[3]) * .12;                  // the shin ends just above the ankle, inside the shoe
    c.beginPath(); c.moveTo(hipX, hipY); c.lineTo(j[0], j[1]); c.lineTo(ex, ey); c.lineCap = c.lineJoin = 'round'; c.lineWidth = .086; c.strokeStyle = col; c.stroke();
    c.save(); c.translate(j[2], j[3]); c.rotate(toe - sitK * .35); shoe(c, L.shoe, shade); c.restore();
  };
  const torsoFrame = fn => { c.save(); c.translate(hipX, hipY); c.rotate(lean); fn(); c.restore(); };
  const SHO = [0, -.3];
  let handPos = null;
  const arm = (h, col, front) => { // h = hand offset from the shoulder, in the torso frame; elbows bend backward
    const tgt = [SHO[0] + h[0], SHO[1] + h[1]], xl = o.stretch ? Math.max(1, Math.hypot(h[0], h[1]) / (UA + FA) * 1.004) : 1, j = ik2(SHO[0], SHO[1], tgt[0], tgt[1], UA * xl, FA * xl, 1);   // stretch: cartoon rubber arms
    if (o.armLine && front) { c.beginPath(); c.moveTo(SHO[0], SHO[1]); c.lineTo(j[0], j[1]); c.lineTo(j[2], j[3]); c.lineCap = c.lineJoin = 'round'; c.lineWidth = .074; c.strokeStyle = '#2f3524'; c.stroke(); }   // posters: a seam so the sleeve reads against the body
    c.beginPath(); c.moveTo(SHO[0], SHO[1]); c.lineTo(j[0], j[1]); c.lineTo(j[2], j[3]); c.lineCap = c.lineJoin = 'round'; c.lineWidth = .062; c.strokeStyle = (o.torn && front && K === 'okafor') ? L.skin : col; c.stroke();
    if (front) { handPos = [hipX + j[2] * Math.cos(lean) - j[3] * Math.sin(lean), hipY + j[2] * Math.sin(lean) + j[3] * Math.cos(lean)]; if (o.id) HANDW[o.id] = { x: x + handPos[0] * s * flip * tf.k, y: y + handPos[1] * s, ax: (j[2] - j[0]) * flip, ay: j[3] - j[1] }; }
    drawHand(j[2], j[3], front); return [j[2], j[3]];
  };
  const drawHand = (hx, hy, front) => {
    if (K === 'mitts') { c.fillStyle = L.hand; circ(c, hx, hy, .045); c.fill(); c.fillStyle = o.boy || (L.hand[1] === 'f' && L.hand !== YEL) ? L.hand : '#d9a920'; circ(c, hx + .024, hy - .028, .019); c.fill(); }
    else if (K === 'theo' && front && L.hand === YEL_T) { c.fillStyle = YEL; circ(c, hx, hy, .046); c.fill(); c.fillStyle = '#d9a920'; circ(c, hx + .024, hy - .028, .019); c.fill(); }
    else if (K === 'theo' && front) { c.fillStyle = '#f4f0e6'; circ(c, hx, hy, .046); c.fill(); c.fillStyle = 'rgba(196,66,63,.75)'; circ(c, hx + .006, hy + .004, .014); c.fill(); }
    else { c.fillStyle = L.hand; circ(c, hx, hy, .032); c.fill(); }
  };
  // back arm, back leg, torso, front leg, head, front arm
  torsoFrame(() => arm(handB, L.top2, false)); leg(footB, L.leg2, toeB);
  torsoFrame(() => {
    rr(c, -.115, -.34, .23, .36, .1); fl(c, L.top);
    c.save(); rr(c, -.115, -.34, .23, .36, .1); c.clip(); c.fillStyle = 'rgba(10,12,20,.2)'; c.fillRect(-.12, -.36, .09, .4); c.fillStyle = L.top2; c.fillRect(-.12, -.03, .25, .05);
    if (K === 'okafor') { c.fillStyle = '#e8d9b0'; for (let i = 0; i < 3; i++) { circ(c, .06, -.27 + i * .08, .012); c.fill(); } }
    if (K === 'pell') { rr(c, .04, -.25, .05, .07, .01); fl(c, '#fff'); c.fillStyle = '#2f3a50'; c.fillRect(.05, -.24, .03, .012); }
    if (K === 'theo') { c.fillStyle = L.top2; c.fillRect(.06, -.36, .06, .12); }
    if (K === 'captain') { c.fillStyle = '#e0b84a'; for (let i = 0; i < 3; i++) { circ(c, .07, -.27 + i * .08, .012); c.fill(); } c.fillStyle = '#e0b84a'; c.fillRect(-.12, -.06, .25, .012); }
    if (K === 'granny') { c.fillStyle = '#ff7fb0'; c.beginPath(); c.moveTo(-.13, -.36); c.lineTo(.13, -.36); c.lineTo(.13, -.17); c.quadraticCurveTo(0, -.09, -.13, -.17); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .012; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-.13, -.33 + i * .05); c.quadraticCurveTo(0, -.27 + i * .055, .13, -.33 + i * .05); c.stroke(); } }
    if (o.vest) { c.fillStyle = '#e8732a'; c.fillRect(-.12, -.31, .25, .26); c.fillStyle = '#c95a1c'; c.fillRect(-.12, -.2, .25, .025); c.fillStyle = '#f4f2ea'; c.fillRect(-.12, -.13, .25, .02); }
    if (o.apron) { c.fillStyle = '#ece6d6'; c.fillRect(-.04, -.24, .17, .3); c.fillStyle = '#ece6d6'; c.fillRect(-.06, -.3, .12, .012); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) { circ(c, .02 + (i * .023) % .09, -.15 + i * .035, .008); c.fill(); } }
    c.restore();
    if (K === 'mitts') { cap(c, .05, -.28, .05, -.2, .012, '#e8e1cf'); cap(c, .085, -.28, .085, -.22, .012, '#e8e1cf'); rr(c, -.01, -.14, .1, .06, .02); fl(c, L.top2); c.beginPath(); c.moveTo(-.1, -.3); c.quadraticCurveTo(-.14, -.4, -.03, -.38); c.quadraticCurveTo(-.01, -.33, -.05, -.28); c.closePath(); fl(c, L.top2); }
    if (o.pack) { rr(c, -.19, -.32, .09, .24, .03); fl(c, '#8a5a34'); rr(c, -.18, -.26, .07, .05, .015); fl(c, '#6a4326'); }
  });
  leg(footF, L.leg, toeF);
  torsoFrame(() => {
    c.save(); c.translate(.025, -.5); c.rotate(headTilt); if (o.headYaw != null) { const q = o.headYaw; c.scale(Math.abs(q) < .3 ? (q < 0 ? -.3 : .3) : q, 1); }
    const hr = .18, g = c.createRadialGradient(-.06, -.07, .02, 0, 0, hr * 1.1); g.addColorStop(0, shade ? '#0b0709' : mix(L.skin, '#ffffff', .6)); g.addColorStop(1, L.skin2); circ(c, 0, 0, hr); fl(c, g);
    if (K === 'mitts') { c.save(); circ(c, 0, 0, hr); c.clip(); c.fillStyle = '#d6403f'; c.fillRect(-.2, -.162, .45, .062); c.restore(); const fw = (Math.sin(t * 7 + sd) * .02 + Math.sin(t * 11.3 + sd) * .008) * (pose === 'run' ? 2.4 : moving ? 1.6 : 1); c.beginPath(); c.moveTo(-.075, -.162); c.quadraticCurveTo(-.22, -.19 + fw, -.33, -.13 + fw * 2); c.lineTo(-.315, -.085 + fw * 2); c.quadraticCurveTo(-.22, -.115 + fw, -.15, -.1); c.arc(0, 0, .18, Math.PI + .59, Math.PI + 1.12); c.closePath(); fl(c, '#d6403f'); }   // the tails start exactly at the band's edges: one continuous piece
    if (K === 'theo') { // dark hair: a cap over the crown and back, a side-swept fringe, two short locks flicking backward
      c.fillStyle = '#3a2f2a'; c.beginPath(); c.moveTo(-.176, .06); c.quadraticCurveTo(-.205, -.13, -.07, -.185); c.quadraticCurveTo(.06, -.215, .14, -.14);
      c.quadraticCurveTo(.175, -.1, .168, -.045); c.quadraticCurveTo(.13, -.09, .07, -.085); c.quadraticCurveTo(.02, -.08, -.04, -.11); c.quadraticCurveTo(-.1, -.06, -.105, .04); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-.14, -.15); c.quadraticCurveTo(-.22, -.17, -.25, -.11); c.quadraticCurveTo(-.2, -.13, -.16, -.11); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-.17, -.08); c.quadraticCurveTo(-.24, -.07, -.255, -.02); c.quadraticCurveTo(-.21, -.05, -.17, -.03); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.09)'; ell(c, .0, -.17, .08, .018, -.15); c.fill(); }
    if (K === 'theo' && window.THEOHAT && THEOHAT(o)) drawHat(c); if (K === 'mitts' && (o.hat || (!o.boy && o.id !== 'mm' && window.MHAT && MHAT()))) { c.save(); c.translate(0, -.012); drawHat(c); c.restore(); }
    if (K === 'marlow') { // yellow hard hat with a brim, grey sideburn, a smear of white paint on the cheek
      c.fillStyle = '#e8b830'; c.beginPath(); c.arc(0, -.06, .185, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); rr(c, -.2, -.085, .42, .04, .02); fl(c, '#d6a420'); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, -.04, -.17, .07, .016, -.2); c.fill();
      c.fillStyle = '#9a9aa0'; rr(c, -.165, -.05, .045, .1, .02); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; ell(c, .05, .06, .03, .012, .4); c.fill(); }
    if (K === 'captain') { // short grey hair at the back, white captain's cap with a black peak and a gold badge
      c.fillStyle = '#a9a8ae'; c.beginPath(); c.moveTo(-.18, .05); c.quadraticCurveTo(-.2, -.1, -.08, -.15); c.lineTo(-.02, -.1); c.quadraticCurveTo(-.1, -.05, -.12, .06); c.closePath(); c.fill();
      c.fillStyle = '#f4f2ea'; c.beginPath(); c.moveTo(-.19, -.1); c.quadraticCurveTo(-.2, -.25, .0, -.25); c.quadraticCurveTo(.2, -.25, .19, -.11); c.closePath(); c.fill();
      c.fillStyle = '#1c2230'; c.fillRect(-.19, -.125, .38, .035); c.beginPath(); c.moveTo(.08, -.095); c.quadraticCurveTo(.2, -.1, .26, -.06); c.lineTo(.1, -.07); c.closePath(); c.fill();
      c.fillStyle = '#e0b84a'; circ(c, .06, -.165, .025); c.fill(); }
    if (K === 'sailor') { // dark knitted beanie with a fold, seed-coloured
      const bc = ['#7a2f2f', '#2f4a6a', '#3a5a3a'][(o.seed || 0) % 3]; c.fillStyle = bc; c.beginPath(); c.arc(0, -.04, .185, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); rr(c, -.19, -.08, .38, .05, .02); fl(c, mix(bc, '#000000', .25)); }
    if (K === 'granny') { c.fillStyle = '#ffffff'; for (const [a, b, r] of [[-.13, -.02, .085], [-.16, -.1, .08], [-.1, -.17, .085], [-.01, -.2, .085], [.08, -.17, .07], [-.17, .06, .055], [-.05, -.27, .075]]) { circ(c, a, b, r); c.fill(); } c.strokeStyle = 'rgba(150,150,215,.4)'; c.lineWidth = .009; for (const [a, b] of [[-.13, -.03], [-.09, -.16], [.0, -.19], [-.05, -.27]]) { c.beginPath(); c.arc(a, b, .045, 2.6, 5.4); c.stroke(); } c.save(); c.translate(-.02, -.27); c.rotate(.5); cap(c, -.14, 0, .14, -.02, .013, '#ff5a7a'); circ(c, .15, -.02, .018); fl(c, '#ff5a7a'); c.restore(); }
    if (K === 'okafor') { circ(c, -.12, -.17, .075); fl(c, '#b9b8bf'); c.save(); circ(c, 0, 0, hr); c.clip(); c.fillStyle = '#c9c8d0'; c.fillRect(-.2, -.2, .4, .1); c.restore(); }
    if (K === 'pell') { // a glossy dark chin-length bob, side part, fringe swept across the forehead; headset over it
      c.fillStyle = '#231a22'; c.beginPath(); c.moveTo(.13, -.12); c.quadraticCurveTo(.05, -.215, -.08, -.19); c.quadraticCurveTo(-.215, -.14, -.205, .02); c.quadraticCurveTo(-.2, .12, -.15, .175);
      c.quadraticCurveTo(-.1, .2, -.055, .17); c.quadraticCurveTo(-.085, .09, -.06, .02); c.quadraticCurveTo(-.03, -.06, .04, -.085); c.quadraticCurveTo(.12, -.07, .175, -.035); c.quadraticCurveTo(.18, -.09, .13, -.12); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = .014; c.lineCap = 'round'; c.beginPath(); c.arc(-.05, -.02, .14, -2.4, -1.5); c.stroke(); c.beginPath(); c.moveTo(-.17, .03); c.quadraticCurveTo(-.17, .1, -.13, .15); c.stroke();
      c.strokeStyle = '#3a3f48'; c.lineWidth = .016; c.beginPath(); c.arc(-.02, .0, .19, -2.2, -.9); c.stroke(); rr(c, -.07, -.025, .06, .075, .02); fl(c, '#3a3f48'); cap(c, -.03, .04, .13, .12, .011, '#6a707a'); circ(c, .14, .12, .019); fl(c, '#2a2e36'); }
    if (K === 'mum') { c.fillStyle = '#7a4a2e'; c.beginPath(); c.moveTo(.15, -.1); c.quadraticCurveTo(.1, -.215, -.05, -.205); c.quadraticCurveTo(-.225, -.17, -.215, .03); c.quadraticCurveTo(-.225, .19, -.15, .235); c.quadraticCurveTo(-.05, .235, -.07, .15); c.quadraticCurveTo(-.1, .05, -.05, -.04); c.quadraticCurveTo(.04, -.075, .15, -.1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,220,170,.28)'; c.lineWidth = .014; c.beginPath(); c.arc(-.05, -.02, .145, -2.5, -1.4); c.stroke(); c.beginPath(); c.moveTo(-.175, .05); c.quadraticCurveTo(-.18, .13, -.13, .19); c.stroke(); rr(c, -.2, -.06, .05, .035, .01); fl(c, '#ff5a7a'); }
    if (o.cloth) { rr(c, -.03, -.13, .19, .07, .03); fl(c, '#e9f0f4'); c.fillStyle = 'rgba(120,170,200,.35)'; c.fillRect(0, -.08, .13, .01); }
    if (o.noFace) { c.restore(); return; }
    // face
    const f = o.face || {}, lk = f.look || [.5, 0], talk = o.talk || 0, sleepy = f.eye === 'shut' || (o.sleep && !talk);
    if (shade || K === 'pale') {
      if (!shade) { c.fillStyle = '#1b1c20'; ell(c, .085, .0, .03, .045); c.fill(); ell(c, -.005, .005, .026, .04); c.fill(); }
      if (shade && !o.sleep) { c.fillStyle = '#ffe9d0'; circ(c, .085, -.005, .024); c.fill(); circ(c, .0, -.005, .02); c.fill(); }
      if (f.red) { for (const [ex, r] of [[.085, .016], [-.005, .014]]) { circ(c, ex, 0, r * 2.2); c.fillStyle = `rgba(255,40,40,${.35 * f.red})`; c.fill(); circ(c, ex, 0, r); c.fillStyle = '#ff3a3a'; c.fill(); } }
      if (f.mouth === 'smile' && talk < .12) { c.beginPath(); c.arc(.1, .055, .05, .35, 2.5); c.lineWidth = .017; c.lineCap = 'round'; c.strokeStyle = '#26201f'; c.stroke(); } else { c.fillStyle = shade ? '#0b0709' : '#26201f'; ell(c, .11, .09, .03, .018 + talk * .03 + (f.mouth === 'o' ? .02 : 0)); c.fill(); }
    } else {
      if (K !== 'okafor' && !o.noBlush) { c.fillStyle = K === 'granny' ? 'rgba(255,120,160,.28)' : 'rgba(255,110,90,.26)'; ell(c, .068, .065, .036, .022); c.fill(); }
      const tl = f.tilt != null ? f.tilt : (f.brow || 0), ra = f.raise || 0;
      if (f.eye === 'empty') { c.fillStyle = '#fff'; ell(c, .1, .003, .034, .05); c.fill(); c.strokeStyle = 'rgba(40,200,195,.95)'; c.lineWidth = .011; c.stroke(); circ(c, .106, .003, .007); c.fillStyle = 'rgba(40,170,170,.8)'; c.fill(); }
      else if (sleepy) { c.strokeStyle = '#2a2a30'; c.lineWidth = .016; c.lineCap = 'round'; c.beginPath(); c.arc(.105, .0, .032, .2, Math.PI - .2); c.stroke(); }
      else if (f.eye === 'happy') { c.strokeStyle = '#2a2a30'; c.lineWidth = .019; c.lineCap = 'round'; c.beginPath(); c.arc(.105, .024, .036, Math.PI + .25, -.25); c.stroke(); }
      else if (f.eye === 'scared') { const bl = blinkAt(t, sd); ell(c, .1, -.002, .043, .06 * bl); fl(c, '#fff'); c.strokeStyle = '#2a2a30'; c.lineWidth = .009; c.stroke(); const jx = Math.sin(t * 41) * .0015; circ(c, .11 + lk[0] * .012 + jx, .002 + lk[1] * .016, .0165); fl(c, '#24242c'); circ(c, .115 + lk[0] * .012, -.005 + lk[1] * .016, .005); fl(c, '#fff'); }
      else { const ew = f.eye === 'wide' ? 1.34 : 1.12, blink = blinkAt(t, sd); c.fillStyle = '#24242c'; ell(c, .105 + lk[0] * .01, .005 + lk[1] * .01, .027 * ew, .042 * ew * blink); c.fill(); c.fillStyle = '#fff'; circ(c, .113 + lk[0] * .01, -.01 + lk[1] * .01, .011 * ew); c.fill();
        if (K === 'theo' && o.sick) { c.fillStyle = L.skin; c.fillRect(.07, -.052, .075, .043); cap(c, .068, -.008, .145, -.012, .012, '#2a2a30'); } }
      if (f.eye === 'half' && !sleepy) { c.fillStyle = L.skin; c.fillRect(.066, -.06, .083, .048); cap(c, .07, -.013, .145, -.015, .012, '#2a2a30'); }
      { const eh = f.eye === 'scared' ? .018 : 0; const by = -.07 - eh - ra * .028; c.beginPath(); c.moveTo(.062, by - tl * .011 + (tl < 0 ? .004 : 0)); c.quadraticCurveTo(.1, by - .016 + (tl > 0 ? .012 * tl : -.004), .146, by + tl * .024 - (tl < 0 ? .004 : 0)); c.lineCap = 'round'; c.lineWidth = .0175; c.strokeStyle = o.browCol || '#2a2a30'; c.stroke(); if (o.frost) { c.lineWidth = .026 * o.frost; c.strokeStyle = '#ffffff'; c.stroke(); for (let i = 0; i < 6; i++) { const ix = .066 + i * .0155, iy = by - .006 + tl * .012; c.beginPath(); c.moveTo(ix - .008, iy); c.lineTo(ix + .008, iy); c.lineTo(ix, iy + (.03 + .035 * Math.abs(Math.sin(i * 5.3 + 1))) * o.frost); c.closePath(); c.fillStyle = '#e2f7ff'; c.fill(); } } }
      if (f.tear) { const u = (t * .55 + sd) % 1; ell(c, .118, .06 + u * .09, .011, .017); c.fillStyle = `rgba(110,200,255,${1 - u * .5})`; c.fill(); ell(c, .11, .045, .024, .007); c.fillStyle = 'rgba(110,200,255,.85)'; c.fill(); }
      if (f.sweat) { const u = (t * .7 + sd) % 1; c.save(); c.translate(-.02, -.1 + u * .1); c.beginPath(); c.moveTo(0, -.032); c.quadraticCurveTo(.022, .004, 0, .014); c.quadraticCurveTo(-.022, .004, 0, -.032); c.fillStyle = `rgba(120,205,255,${.95 - u * .6})`; c.fill(); c.restore(); }
      if (K === 'granny') { c.strokeStyle = '#e8a020'; c.lineWidth = .012; circ(c, .105, .004, .058); c.stroke(); cap(c, .047, 0, -.1, -.02, .01, '#e8a020'); }
      if (K === 'okafor') { c.strokeStyle = '#3a3a44'; c.lineWidth = .014; circ(c, .105, .0, .06); c.stroke(); cap(c, .045, -.005, -.12, -.03, .012, '#3a3a44'); }
      c.strokeStyle = '#2a2a30'; c.lineWidth = .012; c.lineCap = 'round';
      const mth = (x, y, w, h, tongue, teeth) => { c.save(); c.beginPath(); c.moveTo(x - w, y - h * .35); c.quadraticCurveTo(x, y - h * .62, x + w, y - h * .45); c.quadraticCurveTo(x + w * .9, y + h, x, y + h); c.quadraticCurveTo(x - w * .95, y + h * .8, x - w, y - h * .35); c.closePath(); fl(c, '#3a1420'); c.clip(); if (tongue) { ell(c, x, y + h * .85, w * .8, h * .5); fl(c, '#ff6f7f'); } if (teeth) { c.fillStyle = '#fff'; c.fillRect(x - w, y - h * .7, w * 2, h * .42); } c.restore(); };
      if (f.mouth === 'scream') mth(.122, .092, .034, .04 + talk * .02, 1, 1);
      else if (f.mouth === 'big') mth(.122, .078, .038, .03 + talk * .02, 1, 1);
      else if (f.mouth === 'teeth' && talk < .06) { rr(c, .088, .072, .074, .032, .013); fl(c, '#fff'); c.lineWidth = .009; c.strokeStyle = '#2a2a30'; c.stroke(); for (const q of [.106, .125, .144]) { c.beginPath(); c.moveTo(q, .073); c.lineTo(q, .103); c.lineWidth = .005; c.stroke(); } }
      else if (f.mouth === 'wobble' && talk < .06) { c.beginPath(); for (let i = 0; i <= 8; i++) { const q = .092 + i * .0085, v = .088 + Math.sin(i * 1.7 + t * 14) * .006 - Math.abs(i - 4) * -.002; c[i ? 'lineTo' : 'moveTo'](q, v); } c.stroke(); }
      else if (talk > .05 || f.mouth === 'o') { c.fillStyle = '#2a2a30'; ell(c, .13, .085, .016 + talk * .006, .014 + talk * .026 + (f.mouth === 'o' ? .012 : 0)); c.fill(); }
      else if (f.mouth === 'open') { c.fillStyle = '#2a2a30'; ell(c, .13, .088, .022, .03); c.fill(); }
      else if (f.mouth === 'grin') { c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(.095, .075); c.quadraticCurveTo(.13, .13, .165, .068); c.closePath(); c.fill(); }
      else { c.lineWidth = .015; c.beginPath(); c.moveTo(.094, f.mouth === 'smile' ? .078 : .092); c.quadraticCurveTo(.13, .09 + (f.mouth === 'smile' ? .036 : f.mouth === 'frown' ? -.03 : 0), .166, f.mouth === 'smile' ? .066 : .086); c.stroke(); }
    }
    c.restore();
  });
  torsoFrame(() => { const hnd = arm(handF, L.top, true); if (o.prop) o.prop(c, hnd); });
  // Mrs. Okafor's cane: one piece, a hooked handle in her hand and the tip on the floor (across her lap when she sits)
  if (o.cane && K === 'okafor' && pose !== 'push' && pose !== 'pour' && handPos) {
    const [hx, hy] = handPos; c.beginPath(); c.lineCap = c.lineJoin = 'round'; c.lineWidth = .028; c.strokeStyle = '#6a4a30';
    if (sitting) { c.moveTo(hx - .3, hy + .03); c.lineTo(hx + .06, hy - .01); c.quadraticCurveTo(hx + .14, hy - .03, hx + .13, hy - .09); }
    else { const tip = [hx + .07, ANK + .035]; c.moveTo(tip[0], tip[1]); c.lineTo(hx + .005, hy - .005); c.quadraticCurveTo(hx - .015, hy - .085, hx + .045, hy - .085); c.quadraticCurveTo(hx + .1, hy - .08, hx + .09, hy - .03); }
    c.stroke(); if (o.scarf && !sitting) { const tx = hx + .07, ty = ANK + .01; ell(c, tx, ty, .022, .03); fl(c, '#7a3a8a'); poly(c, [[tx, ty - .02], [tx - .05, ty - .045], [tx - .045, ty - .005]], '#9a4aaa'); poly(c, [[tx, ty - .02], [tx + .05, ty - .05], [tx + .045, ty - .008]], '#9a4aaa'); }
    c.save(); c.translate(hx, hy); drawHand(0, 0, true); c.restore();
  }
  c.restore();
  c.restore();
  c.save(); c.translate(x, y); if (o.alpha != null) c.globalAlpha *= clamp(o.alpha); c.fillStyle = 'rgba(0,0,0,.13)'; ell(c, lying ? -.1 * s * flip : .025 * s * flip, 0, (lying ? .6 : sitting ? .32 : .17) * s, .009 * s); c.fill(); c.restore();
}
// ---------- Biscuit: small brown rescue dog, floppy ear, red collar + gold tag. Origin = ground under him, unit = s, faces +x ----------
function biscuit(c, o) {
  const { x, y, s } = o, t = o.t || 0, pose = o.pose || 'stand', tf = turnScale(o), flip = (o.flip || 1) * tf.sign;
  c.save(); c.translate(x, y); c.scale(s * flip * tf.k, s); if (o.alpha != null) c.globalAlpha *= clamp(o.alpha); if (window.LINT) window.LINT.push({ kind: 'biscuit', x, y, s, pose, id: 'B', scr: (m => [m.e / SS, m.f / SS, Math.abs(m.d) / SS])(c.getTransform()), a: o.alpha, cam: window.CURCAM || null });
  const B = '#b9794a', B2 = '#9a6038', BL = '#e6c79a', run = pose === 'run', walk = pose === 'walk' || run, sit = pose === 'sit', lie = pose === 'lie', growl = pose === 'growl';
  const ph = o.ph != null ? o.ph : t * (run ? 14 : 8), wag = Math.sin(t * (o.wag || (growl ? 0 : 12)));
  const earSw = o.ears != null ? o.ears : walk ? Math.cos(ph * 2) * (run ? .22 : .1) : Math.sin(t * 1.7) * .04, idle = !walk && !lie ? Math.sin(t * 1.2 + 2) * .05 : 0, breath = Math.sin(t * 3.1) * (walk ? 0 : .012);
  if (!o.air) { c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, .05, 0, sit ? .32 : lie ? .5 : .46, .045); c.fill(); }
  const legW = .095, paw = (px, py) => { ell(c, px + .025, py - .022, .05, .026); fl(c, B2); };
  const tail = (bx, by, up) => { c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx - .16, by - .02 - up * .1 + wag * .04, bx - .2 + wag * .05, by - up * .26 + wag * .03); c.lineWidth = .07; c.lineCap = 'round'; c.strokeStyle = B2; c.stroke(); };
  const head = (hx, hy, tilt = 0) => { // round head, snout, nose, eye, floppy ear, collar + tag
    c.save(); c.translate(hx, hy); c.rotate(tilt);
    circ(c, 0, 0, .19); fl(c, B); ell(c, .15, .05, .12, .085); fl(c, BL); circ(c, .26, .02, .036); fl(c, '#24242c');
    const bk = blinkAt(t, 5.3); c.fillStyle = '#24242c'; ell(c, .06, -.04, .028, (o.eye === 'wide' ? .05 : .04) * bk); c.fill(); if (bk > .6) { c.fillStyle = '#fff'; circ(c, .07, -.055, .011); c.fill(); }
    if (growl) { cap(c, .14, .1, .22, .095, .014, '#fff'); c.strokeStyle = '#3a2a24'; c.lineWidth = .012; c.beginPath(); c.moveTo(.12, .12); c.lineTo(.25, .11); c.stroke(); }
    else { c.strokeStyle = '#5a3a28'; c.lineWidth = .012; c.lineCap = 'round'; c.beginPath(); c.moveTo(.13, .11); c.quadraticCurveTo(.18, .14, .23, .11); c.stroke(); }
    c.save(); c.translate(-.07, -.15); c.rotate(earSw); c.translate(.07, .15); c.beginPath(); c.moveTo(-.07, -.15); c.quadraticCurveTo(-.2, -.15, -.19, .05); c.quadraticCurveTo(-.17, .14, -.1, .1); c.quadraticCurveTo(-.06, -.02, -.02, -.12); c.closePath(); fl(c, B2); c.restore();   // floppy ear (swings with the step)
    if (o.crown) { const cs = o.crownSlip || 0; c.save(); c.translate(-.03 + cs * .1, -.17 + cs * .1); c.rotate(-.18 + cs * .55); poly(c, [[-.13, .02], [-.13, -.07], [-.08, -.02], [-.03, -.11], [.02, -.02], [.07, -.1], [.11, -.02], [.13, -.07], [.13, .02]], '#f2c230'); c.fillStyle = '#d6403f'; circ(c, -.03, -.035, .018); c.fill(); c.fillStyle = '#3f8fd6'; circ(c, .07, -.035, .016); c.fill(); c.restore(); }
    c.restore();
  };
  // the collar sits on the neck: the neck is a thick stroke from the chest to the head, the collar band is exactly the neck's width and perpendicular to it,
  // so it can never stick out past the outline; the gold tag hangs at the throat side and is drawn after the head (text un-mirrored when flipped)
  let tagAt = null;
  const neck = (nx, ny, hx, hy) => { const dx = hx - nx, dy = hy - ny, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux, NW = .105;
    cap(c, nx, ny, hx, hy, NW * 2, B); const cx = nx + dx * .32, cy = ny + dy * .32;
    c.lineCap = 'butt'; c.lineWidth = .095; c.strokeStyle = '#d6403f'; c.beginPath(); c.moveTo(cx - px * NW, cy - py * NW); c.lineTo(cx + px * NW, cy + py * NW); c.stroke();
    c.lineWidth = .018; c.strokeStyle = '#a82a2a'; c.beginPath(); c.moveTo(cx - px * NW - ux * .028, cy - py * NW - uy * .028); c.lineTo(cx + px * NW - ux * .028, cy + py * NW - uy * .028); c.stroke(); c.lineCap = 'round';
    tagAt = [cx + px * (NW - .01) - ux * .02, cy + py * (NW - .01) + .055]; };
  const tag = () => { if (!tagAt) return; const [tx, ty] = tagAt; cap(c, tx, ty - .05, tx, ty - .03, .012, '#b8892a'); circ(c, tx, ty, .04); fl(c, '#e8b94a'); circ(c, tx, ty, .04); c.lineWidth = .01; c.strokeStyle = '#b8892a'; c.stroke();
    c.save(); c.translate(tx, ty + .004); c.scale(.01 * flip, .01); c.fillStyle = '#8a5a14'; c.font = '700 6px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B', 0, 0); c.restore(); };
  if (sit) { // rump on the ground, straight front legs, chest up
    tail(-.2, -.06, 0); ell(c, -.12, -.17, .18, .16); fl(c, B2);
    c.save(); c.translate(.0, -.32); c.rotate(-.75); ell(c, 0, 0, .28, .16); fl(c, B); c.restore();
    cap(c, .14, -.36, .15, ANKD, legW, B2); cap(c, .24, -.38, .25, ANKD, legW, B); paw(.14, 0); paw(.24, 0); ell(c, .02, -.03, .09, .035); fl(c, B2);
    neck(.09, -.43, .27, -.7); head(.27, -.7, idle); tag();
  } else if (lie) { // body low, front paws forward, head up
    tail(-.36, -.12, .1); ell(c, -.04, -.15, .4, .14); fl(c, B); ell(c, -.24, -.14, .15, .12); fl(c, B2);
    cap(c, .22, -.06, .5, -.035, legW, B2); cap(c, .28, -.05, .56, -.03, legW, B); paw(.52, 0); paw(.58, .005);
    neck(.22, -.15, .42, -.36); head(.42, -.36 + breath * .2, idle * .6); tag();
  } else {
    const bob = walk ? -Math.abs(Math.cos(ph)) * (run ? .035 : .015) : 0;
    c.translate(0, bob); tail(-.33, -.5, o.tailDown ? -.35 : walk ? .6 : .9);
    const legs = [[-.24, B2, 0], [.22, B2, Math.PI], [-.14, B, Math.PI], [.32, B, 0]];
    for (const [lx, col, k] of legs) { const sw = walk ? Math.sin(ph + k) * (run ? .16 : .09) : 0, lift = walk ? Math.max(0, Math.cos(ph + k)) * (run ? .08 : .045) : 0; cap(c, lx, -.36, lx + sw, ANKD - lift, legW, col); paw(lx + sw, -lift); }
    ell(c, -.01, -.43, .36, .17 * (1 + breath)); fl(c, B); ell(c, -.24, -.42, .14, .15); fl(c, B2); circ(c, .22, -.46, .17); fl(c, B);
    c.save(); ell(c, -.01, -.43, .36, .17); c.clip(); c.fillStyle = 'rgba(40,20,10,.12)'; c.fillRect(-.4, -.35, .8, .1); c.restore();
    const hx = growl ? .47 : .42, hy = (growl ? -.62 : -.72) + (walk ? Math.cos(ph * 2) * .012 : 0); neck(.2, -.44, hx, hy); head(hx, hy, (growl ? .15 : run ? .1 : 0) + idle); tag();
  }
  c.restore();
}
const ANKD = -.04;
// a hand-cart with jerrycans (pushed by 'push'); drawn with its handle at the person's hand
function cart(c, hand, s, n = 0, t = 0) {
  c.save(); c.translate(hand[0], hand[1]); c.scale(1, 1);
  cap(c, 0, 0, .12, .12, .02, '#5a5e64'); rr(c, .1, .1, .56, .05, .015); fl(c, '#6a5a4a'); cap(c, .16, .15, .16, .3 - .0, .02, '#4a4a50');
  circ(c, .22, .32, .08); fl(c, '#2b2b32'); circ(c, .22, .32, .035); fl(c, '#8a8e94'); circ(c, .58, .32, .08); fl(c, '#2b2b32'); circ(c, .58, .32, .035); fl(c, '#8a8e94');
  for (let i = 0; i < n; i++) { const jx = .14 + (i % 3) * .16, jy = .1 - Math.floor(i / 3) * .15; rr(c, jx, jy - .15, .13, .15, .02); fl(c, '#c8412d'); rr(c, jx + .03, jy - .18, .06, .035, .01); fl(c, '#8a2a1e'); }
  c.restore();
}
// Pale crowd / shadow dwellers. mode 'sleep' (slumped, sitting), 'stand', 'run', 'shade' (dark silhouette with glowing eyes)
function paleFig(c, o) { human(c, Object.assign({ kind: o.shade ? 'shade' : 'pale', pose: o.pose || 'stand', slump: o.pose === 'sit', headTilt: o.pose === 'sit' ? .5 : 0 }, o)); }

// ---------- motion helpers ----------
// pose blend: every joint target and angle interpolated (k already eased)
function blendPose(A, B, k) { const L2 = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  return { lean: lerp(A.lean, B.lean, k), hipX: lerp(A.hipX, B.hipX, k), hipY: lerp(A.hipY, B.hipY, k), headTilt: lerp(A.headTilt, B.headTilt, k), lying: B.lying, sitting: B.sitting, sitK: lerp(A.sitK, B.sitK, k),
    footF: L2(A.footF, B.footF), footB: L2(A.footB, B.footB), handF: L2(A.handF, B.handF), handB: L2(A.handB, B.handB), toeF: lerp(A.toeF, B.toeF, k), toeB: lerp(A.toeB, B.toeB, k) }; }
// blinks every 2.6-4.6 s (per character), 0.14 s long, sometimes a double blink; returns the eye-height factor
function blinkAt(t, sd) { const P = 2.6 + (Math.abs(Math.sin(sd * 12.9898) * 43758.5453) % 1) * 2, u = (t + sd * 1.7) % P, n = Math.floor((t + sd * 1.7) / P), dbl = (Math.abs(Math.sin(n * 7.1 + sd)) % 1) > .8;
  const one = v => v >= 0 && v < .14 ? 1 - .9 * Math.sin(v / .14 * Math.PI) : 1; return Math.min(one(u), dbl ? one(u - .22) : 1); }
// turning: o.turn 0..1 squeezes the figure through its profile (old facing for the first half)
function turnScale(o) { if (o.turn == null || o.turn >= 1) return { k: 1, sign: 1 }; const u = eio(o.turn); return { k: Math.max(.3, Math.abs(Math.cos(u * Math.PI))), sign: u < .5 ? -1 : 1 }; }
