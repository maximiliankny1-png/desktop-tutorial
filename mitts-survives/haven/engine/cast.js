// ---------- cast: flat, outline-free characters. One rig, five looks. Everything faces right; flip = -1 faces left. ----------
// Origin = ground under the feet, unit = body height s. LINT.push() records every figure's ground contact for the gravity check.
window.LINT = window.LINT || null;
const LOOKS = {
  mitts: { skin: '#f6f1e7', skin2: '#d6cfc0', top: '#66714f', top2: '#566045', leg: '#3f4f6b', leg2: '#323f58', shoe: '#23232b', hand: '#f2c230' },
  theo: { skin: '#eee3d0', skin2: '#cfc3ae', top: '#737982', top2: '#5d626a', leg: '#5a4a3c', leg2: '#493c31', shoe: '#2b2a2e', hand: '#eee3d0' },
  okafor: { skin: '#f6f1e7', skin2: '#d6cfc0', top: '#8d3a4c', top2: '#722e3d', leg: '#3a3a4a', leg2: '#2c2c38', shoe: '#2a2a30', hand: '#f6f1e7' },
  pell: { skin: '#e3bd98', skin2: '#c49a74', top: '#2f9a94', top2: '#237c77', leg: '#2f9a94', leg2: '#237c77', shoe: '#f2f2f2', hand: '#e3bd98' },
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
  if (shade) for (const k in L) L[k] = '#0b0709';
  const { x, y, s } = o, t = o.t || 0, pose = o.pose || 'stand', flip = o.flip || 1;
  const moving = pose === 'walk' || pose === 'run' || pose === 'push';
  const ph = (o.ph != null ? o.ph : t * (pose === 'run' ? 11 : 7.2)) + (o.seed || 0) * 1.3;
  c.save(); c.translate(x, y); c.scale(s * flip, s); if (shade) { c.shadowColor = 'rgba(235,225,245,.5)'; c.shadowBlur = 9; }
  if (window.LINT) window.LINT.push({ kind, x, y, s, pose, id: o.id, cam: window.CURCAM || null });
  // pose frame
  let lean = o.lean || 0, hipY = -.40, rot = 0, headTilt = o.headTilt || 0;
  let footB = [-.05, -.03], footF = [.05, -.03], bobY = 0;
  let handB = null, handF = null, sitting = false, lying = false;
  const A = pose === 'run' ? .30 : .17, lift = pose === 'run' ? .16 : .08;
  if (moving) {
    const sw = Math.sin(ph); footF = [sw * A, -.03 - Math.max(0, Math.cos(ph)) * lift]; footB = [-sw * A, -.03 - Math.max(0, -Math.cos(ph)) * lift];
    bobY = -Math.abs(Math.cos(ph)) * (pose === 'run' ? .03 : .014); lean = (pose === 'run' ? .2 : pose === 'push' ? .22 : .04) + lean;
    hipY = -.385; handF = [-sw * (pose === 'run' ? .22 : .12) + .04, pose === 'run' ? .2 : .27]; handB = [sw * (pose === 'run' ? .22 : .12) + .04, pose === 'run' ? .2 : .27];
    if (pose === 'push') { handF = [.3, .2]; handB = [.28, .22]; }
  } else if (pose === 'sit') {
    sitting = true; hipY = -.075; footF = [.40, -.04]; footB = [.34, -.02]; lean = lean + (o.slump ? .22 : .04); handF = [.2, .17]; handB = [.24, .19];
  } else if (pose === 'lie') { lying = true; rot = -Math.PI / 2; hipY = -.075; footF = [.03, -.04]; footB = [-.02, -.03]; handF = [.02, .3]; handB = [-.02, .3]; }
  else if (pose === 'crouch') { hipY = -.2; footF = [.12, -.03]; footB = [-.06, -.03]; lean = .35 + lean; handF = [.3, .15]; handB = [.26, .18]; }
  else if (pose === 'point') { handF = [.33, 0]; handB = [.0, .3]; }
  else if (pose === 'shush') { handF = [.145, -.13]; handB = [.0, .3]; lean = .03; }
  else if (pose === 'cough') { lean = .32; handF = [.15, -.1]; handB = [.1, .25]; hipY = -.37; }
  else { const br = Math.sin(t * 2.2) * .004; bobY = br; handF = [.02, .3]; handB = [-.03, .3]; }
  c.save();
  if (lying) { c.translate(0, -.1); c.rotate(rot); c.translate(0, .075); }
  c.translate(0, bobY);
  const hipX = sitting ? -.03 : 0;
  // ----- legs (two-bone IK, knees bend forward) -----
  const leg = (f, col, dirK) => { const j = ik2(hipX, hipY, f[0] + (sitting ? 0 : 0), f[1], .21, .21, sitting ? -1 : 1); c.beginPath(); c.moveTo(hipX, hipY); c.lineTo(j[0], j[1]); c.lineTo(j[2], j[3]); c.lineCap = c.lineJoin = 'round'; c.lineWidth = .085; c.strokeStyle = col; c.stroke();
    const ang = Math.atan2(j[3] - j[1], j[2] - j[0]); c.fillStyle = L.shoe; c.save(); c.translate(j[2], j[3] + .01); if (sitting || lying) c.rotate(-.5); ell(c, .035, 0, .065, .034); c.fill(); c.restore(); };
  // ----- torso frame -----
  const torsoFrame = fn => { c.save(); c.translate(hipX, hipY); c.rotate(lean); fn(); c.restore(); };
  const shoulder = [0, -.28];
  const arm = (h, col, front) => { // h = hand offset from the shoulder, in the torso frame
    const sh = [0, -.28], tgt = [sh[0] + h[0], sh[1] + h[1]];
    const j = ik2(sh[0], sh[1], tgt[0], tgt[1], .16, .16, -1);
    c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(j[0], j[1]); c.lineTo(j[2], j[3]); c.lineCap = c.lineJoin = 'round'; c.lineWidth = .06; c.strokeStyle = (o.torn && front && K === 'okafor') ? L.skin : col; c.stroke();
    if (K === 'mitts') { c.fillStyle = L.hand; circ(c, j[2], j[3], .044); c.fill(); c.fillStyle = '#d9a920'; circ(c, j[2] + .022, j[3] - .03, .019); c.fill(); }
    else if (K === 'theo' && front) { c.fillStyle = '#f4f0e6'; circ(c, j[2], j[3], .046); c.fill(); c.fillStyle = '#c4423f'; circ(c, j[2] + .006, j[3] + .004, .016); c.fill(); }
    else { c.fillStyle = L.hand; circ(c, j[2], j[3], .03); c.fill(); }
    if (front && o.cane && K === 'okafor') { c.save(); c.translate(j[2], j[3]); cap(c, 0, -.02, .04, .4, .026, '#6a4a30'); c.beginPath(); c.arc(-.02, -.02, .05, Math.PI * 1.1, Math.PI * 2.1); c.lineWidth = .026; c.strokeStyle = '#6a4a30'; c.stroke(); c.restore(); }
    return [j[2], j[3]];
  };
  // back arm + back leg
  torsoFrame(() => arm(handB || [0, .3], L.top2, false)); leg(footB, L.leg2);
  // torso
  torsoFrame(() => {
    rr(c, -.115, -.34, .23, .34, .1); fl(c, L.top);
    c.save(); rr(c, -.115, -.34, .23, .34, .1); c.clip(); c.fillStyle = 'rgba(10,12,20,.2)'; c.fillRect(-.12, -.36, .09, .4); c.fillStyle = L.top2; c.fillRect(-.12, -.04, .25, .05);
    if (K === 'okafor') { c.fillStyle = '#e8d9b0'; for (let i = 0; i < 3; i++) { circ(c, .06, -.27 + i * .08, .012); c.fill(); } }
    if (K === 'pell') { rr(c, .04, -.25, .05, .07, .01); fl(c, '#fff'); c.fillStyle = '#2f3a50'; c.fillRect(.05, -.24, .03, .012); }
    if (K === 'theo') { c.fillStyle = L.top2; c.fillRect(.06, -.36, .06, .12); }
    c.restore();
    if (K === 'mitts') { cap(c, .05, -.28, .05, -.2, .012, '#e8e1cf'); cap(c, .085, -.28, .085, -.22, .012, '#e8e1cf'); rr(c, -.01, -.14, .1, .06, .02); fl(c, L.top2); c.beginPath(); c.moveTo(-.1, -.3); c.quadraticCurveTo(-.14, -.4, -.03, -.38); c.quadraticCurveTo(-.01, -.33, -.05, -.28); c.closePath(); fl(c, L.top2); }
    if (o.pack) { rr(c, -.19, -.32, .09, .24, .03); fl(c, '#8a5a34'); rr(c, -.18, -.26, .07, .05, .015); fl(c, '#6a4326'); }
  });
  leg(footF, L.leg);
  // head
  torsoFrame(() => {
    c.save(); c.translate(.025, -.5); c.rotate(headTilt);
    const hr = .18, g = c.createRadialGradient(-.06, -.07, .02, 0, 0, hr * 1.1); g.addColorStop(0, shade ? '#0b0709' : mix(L.skin, '#ffffff', .6)); g.addColorStop(1, L.skin2); circ(c, 0, 0, hr); fl(c, g);
    if (K === 'mitts') { c.save(); circ(c, 0, 0, hr); c.clip(); c.fillStyle = '#d6403f'; c.fillRect(-.2, -.085, .45, .06); c.restore(); const fw = Math.sin(t * 7) * .02; c.beginPath(); c.moveTo(-.14, -.06); c.quadraticCurveTo(-.24, -.09 + fw, -.32, -.03 + fw * 2); c.lineTo(-.31, .01 + fw * 2); c.quadraticCurveTo(-.22, -.04 + fw, -.14, -.02); c.closePath(); fl(c, '#d6403f'); }
    if (K === 'theo') { c.fillStyle = '#3a2f2a'; c.beginPath(); c.moveTo(-.16, -.05); c.quadraticCurveTo(-.15, -.19, .02, -.19); c.quadraticCurveTo(.15, -.17, .14, -.1); c.quadraticCurveTo(.0, -.12, -.1, -.03); c.closePath(); c.fill(); }
    if (K === 'okafor') { circ(c, -.12, -.17, .075); fl(c, '#b9b8bf'); c.save(); circ(c, 0, 0, hr); c.clip(); c.fillStyle = '#c9c8d0'; c.fillRect(-.2, -.2, .4, .1); c.restore(); }
    if (K === 'pell') { c.fillStyle = '#1b1620'; c.beginPath(); c.moveTo(-.18, .12); c.lineTo(-.19, -.04); c.quadraticCurveTo(-.17, -.2, .0, -.2); c.quadraticCurveTo(.17, -.18, .16, -.02); c.quadraticCurveTo(.02, -.09, -.06, -.02); c.lineTo(-.05, .12); c.closePath(); c.fill(); cap(c, .02, -.03, .15, .12, .012, '#6a707a'); circ(c, .16, .12, .02); fl(c, '#3a3f48'); }
    // face
    const f = o.face || {}, lk = f.look || [.5, 0], talk = o.talk || 0, sleepy = f.eye === 'shut' || (o.sleep && !talk);
    if (shade || K === 'pale') {
      if (!shade) { c.fillStyle = '#1b1c20'; ell(c, .085, .0, .03, .045); c.fill(); ell(c, -.005, .005, .026, .04); c.fill(); }
      if (shade && !o.sleep) { c.fillStyle = '#ffe9d0'; circ(c, .085, -.005, .024); c.fill(); circ(c, .0, -.005, .02); c.fill(); }
      c.fillStyle = shade ? '#0b0709' : '#26201f'; ell(c, .11, .09, .03, .018 + talk * .03 + (f.mouth === 'o' ? .02 : 0)); c.fill();
    } else {
      if (sleepy) { c.strokeStyle = '#2a2a30'; c.lineWidth = .014; c.lineCap = 'round'; c.beginPath(); c.arc(.105, .0, .03, .2, Math.PI - .2); c.stroke(); }
      else { const ew = f.eye === 'wide' ? 1.25 : 1, blink = (Math.sin(t * 1.3 + (o.seed || 0)) > .985) ? .15 : 1; c.fillStyle = '#24242c'; ell(c, .105 + lk[0] * .008, .005 + lk[1] * .008, .027 * ew, .042 * ew * blink); c.fill(); c.fillStyle = '#fff'; circ(c, .113 + lk[0] * .008, -.01 + lk[1] * .008, .01 * ew); c.fill(); if (K === 'theo' && o.sick) { c.fillStyle = L.skin; c.fillRect(.07, -.05, .075, .045); cap(c, .068, -.005, .145, -.01, .012, '#2a2a30'); } }
      cap(c, .07, -.05 - (f.brow || 0) * .02, .14, -.065 + (f.brow || 0) * .03, .014, '#2a2a30');
      if (K === 'theo' && o.sick) { c.strokeStyle = 'rgba(90,70,80,.5)'; c.lineWidth = .01; c.beginPath(); c.arc(.1, .05, .035, .3, 2.8); c.stroke(); }
      if (K === 'okafor') { c.strokeStyle = '#3a3a44'; c.lineWidth = .014; circ(c, .105, .0, .06); c.stroke(); cap(c, .045, -.005, -.12, -.03, .012, '#3a3a44'); }
      c.strokeStyle = '#2a2a30'; c.lineWidth = .012; c.lineCap = 'round';
      if (talk > .05 || f.mouth === 'o') { c.fillStyle = '#2a2a30'; ell(c, .13, .085, .016 + talk * .006, .014 + talk * .026 + (f.mouth === 'o' ? .012 : 0)); c.fill(); }
      else { c.beginPath(); c.moveTo(.1, .09); c.quadraticCurveTo(.13, .09 + (f.mouth === 'smile' ? .022 : f.mouth === 'frown' ? -.02 : 0), .16, .08); c.stroke(); }
    }
    c.restore();
  });
  // front arm last (hand goes over the body); cart for 'push'
  if (pose === 'push') torsoFrame(() => {});
  torsoFrame(() => { const hnd = arm(handF || [.02, .3], L.top, true); if (o.prop) o.prop(c, hnd); });
  c.restore();
  if (!lying) { /* soft contact shadow */ }
  c.restore();
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, lying ? 0 : .02 * s * flip, 0, (lying ? .5 : .24) * s, .028 * s); c.fill(); c.restore();
}
function biscuit(c, o) {
  const { x, y, s } = o, t = o.t || 0, pose = o.pose || 'stand', flip = o.flip || 1;
  c.save(); c.translate(x, y); c.scale(s * flip, s); if (window.LINT) window.LINT.push({ kind: 'biscuit', x, y, s, pose, id: 'B', cam: window.CURCAM || null });
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, .5, .05); c.fill();
  const B = '#b9794a', B2 = '#96603a', run = pose === 'run', walk = pose === 'walk' || run, sit = pose === 'sit', lie = pose === 'lie', growl = pose === 'growl';
  const ph = t * (run ? 14 : 8) + (o.seed || 0), sw = walk ? Math.sin(ph) : 0;
  let by = -.55, hd = [.46, -.8], lowerBody = 0;
  if (sit) { by = -.42; lowerBody = .12; hd = [.4, -.88]; }
  if (lie) { by = -.22; hd = [.5, -.34]; }
  if (growl) { hd = [.52, -.66]; }
  const legs = [[-.28, B2, 0], [.3, B2, Math.PI], [-.14, B, Math.PI], [.42, B, 0]];
  if (!sit && !lie) for (const [lx, col, k] of legs) { const sx = walk ? Math.sin(ph + k) * (run ? .2 : .1) : 0; cap(c, lx, -.4, lx + sx, -.03 - (walk ? Math.max(0, Math.cos(ph + k)) * .06 : 0), .1, col); }
  if (sit) { cap(c, -.32, -.2, -.2, -.02, .12, B2); cap(c, .3, -.4, .32, -.03, .1, B); cap(c, .4, -.4, .42, -.03, .1, B2); }
  if (lie) { cap(c, -.2, -.16, .1, -.04, .1, B2); cap(c, .28, -.12, .55, -.05, .09, B); }
  const tw = Math.sin(t * (o.wag || (growl ? 0 : 14))) * .18, ty = sit || lie ? -.15 : -.6;
  c.beginPath(); c.moveTo(-.45, sit ? -.2 : ty); c.quadraticCurveTo(-.65, (sit ? -.1 : -.72) + tw, -.62 + tw, sit || lie ? -.3 : -.95); c.lineWidth = .075; c.lineCap = 'round'; c.strokeStyle = B2; c.stroke();
  c.save(); if (sit) { c.translate(-.1, by + .22); c.rotate(-.45); c.translate(.1, -(by + .22)); }
  ell(c, -.04, by, .46, .26); fl(c, B); c.save(); ell(c, -.04, by, .46, .26); c.clip(); c.fillStyle = 'rgba(40,20,10,.18)'; c.fillRect(-.5, by + .1, 1, .3); c.restore(); c.restore();
  const bob = growl ? Math.sin(t * 40) * .004 : 0;
  c.save(); c.translate(hd[0], hd[1] + bob); circ(c, 0, 0, .22); fl(c, B); ell(c, .16, .07, .14, .1); fl(c, '#e6c79a'); circ(c, .27, .05, .03); fl(c, '#24242c');
  c.fillStyle = '#24242c'; ell(c, .04, -.04, .033, o.eye === 'wide' ? .055 : .045); c.fill(); c.fillStyle = '#fff'; circ(c, .05, -.055, .012); c.fill();
  if (growl) { c.strokeStyle = '#fff'; c.lineWidth = .014; cap(c, .2, .12, .24, .09, .015, '#fff'); }
  c.beginPath(); c.moveTo(-.06, -.15); c.quadraticCurveTo(-.26, -.18, -.24, .06); c.quadraticCurveTo(-.16, .1, -.08, -.05); c.closePath(); fl(c, B2);
  c.save(); c.translate(-.19, .18); c.rotate(.15); rr(c, -.05, -.04, .1, .08, .03); fl(c, '#d6403f'); c.restore(); circ(c, -.19, .24, .028); fl(c, '#e8b94a'); c.restore();
  c.restore();
}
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
