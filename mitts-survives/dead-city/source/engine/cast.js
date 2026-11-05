// ---------- Dead City cast: side-profile cartoon rig in the stick-figure engine style ----------
// Every figure faces right (flip -1 faces left). Origin = ground between the feet; unit 1 ~ full height (s px).
const SKIN = { mitts: '#FBFBF7', theo: '#E4DFD3', pale: '#B9C4AE', okafor: '#FBFBF7' };
const LOOK = {
  mitts: { torso: '#5C6650', torso2: '#46503C', leg: '#41506A', leg2: '#334058', shoe: '#2A2A30', hand: '#F2C62E', hand2: '#D9A91E' },
  theo: { torso: '#7D8288', torso2: '#62666C', leg: '#4A443E', leg2: '#3A352F', shoe: '#2A2A30', hand: '#E4DFD3', hand2: '#cfc9bb' },
  okafor: { torso: '#9B3D4F', torso2: '#7a2f3e', leg: '#3B3B4A', leg2: '#2c2c38', shoe: '#2A2A30', hand: '#FBFBF7', hand2: '#e6e1d6' },
};
const PALE_CLOTHES = [['#6B6F63', '#575a50'], ['#5D5568', '#4a4354'], ['#6E5F52', '#5a4c41'], ['#4f5f6e', '#3f4c58'], ['#7a6a5a', '#62554a']];
function paleLook(seed) { const c = PALE_CLOTHES[seed % PALE_CLOTHES.length]; return { torso: c[0], torso2: c[1], leg: '#3a3a40', leg2: '#2c2c32', shoe: '#8f9886', hand: '#AEB9A3', hand2: '#97a28d' }; }

function limb(ctx, pts, w, col, ow = .016) {
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = w + ow * 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
}
function seg2(ox, oy, a1, a2, l1, l2) {
  const kx = ox + Math.sin(a1) * l1, ky = oy + Math.cos(a1) * l1;
  const b = a1 + a2; return [[ox, oy], [kx, ky], [kx + Math.sin(b) * l2, ky + Math.cos(b) * l2], b];
}
// walk cycles (angles: a1 from vertical, + = forward; a2 = knee/elbow bend)
function walkPose(ph, amp = 1, run = 0) {
  const s = Math.sin(ph), c = Math.cos(ph);
  const A = (.42 + run * .35) * amp;
  return {
    legs: { B: [-s * A, -Math.max(0, -c) * (.9 + run * .6) * amp - .05], F: [s * A, -Math.max(0, c) * (.9 + run * .6) * amp - .05] },
    arms: { B: [s * (.5 + run * .5) * amp + .1, .5 + run * .9], F: [-s * (.5 + run * .5) * amp + .1, .5 + run * .9] },
    bob: -Math.abs(c) * .015 * amp,
  };
}
const STAND = { legs: { B: [-.08, -.04], F: [.1, -.04] }, arms: { B: [.12, .25], F: [.05, .3] } };
function crouchPose(k = 1) { return { legs: { B: [.75 * k - .1, -1.7 * k], F: [1.05 * k, -1.85 * k] }, arms: { B: [.6 * k + .1, .9], F: [.9 * k + .1, 1.1] } }; }

function person(ctx, o) {
  const kind = o.kind || 'mitts';
  const L = o.look || (kind === 'pale' ? paleLook(o.seed || 0) : LOOK[kind]);
  const skin = o.skin || SKIN[kind];
  const s = o.s || 400, flip = o.flip || 1, t = o.t || 0;
  const pose = o.pose || STAND;
  const legs = pose.legs, arms = pose.arms;
  const L1 = .17, L2 = .17, A1 = .155, A2 = .145;
  // hip height from the lower-reaching leg so the feet stay on the ground
  const reach = k => L1 * Math.cos(legs[k][0]) + L2 * Math.cos(legs[k][0] + legs[k][1]);
  const hipH = Math.max(reach('B'), reach('F'));
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); ellipse(ctx, .02 * flip, 0, .2, .032); ctx.fillStyle = 'rgba(20,20,25,.25)'; ctx.fill(); ctx.restore(); }
  ctx.scale(s * flip, s);
  if (o.rot) { ctx.translate(0, -.12); ctx.rotate(o.rot); ctx.translate(0, hipH - .06); }
  ctx.translate(0, (pose.bob || 0) + (o.bob || 0));
  const hipY = -hipH, hipX = 0;
  const lean = (o.lean || 0) + (kind === 'pale' ? .22 : 0);
  // ---- back limbs ----
  const shoulder = () => [hipX + Math.sin(lean) * .26, hipY - Math.cos(lean) * .26];
  const [shX, shY] = shoulder();
  const armPts = k => { const a = arms[k]; if (a.ik) { const [a1, a2] = ik(1, shX, shY, a.ik[0], a.ik[1], A1, A2, a.bend || -1); return seg2(shX, shY, a1, a2, A1, A2); } return seg2(shX, shY, a[0], a[1], A1, A2); };
  const legPts = k => seg2(hipX, hipY, legs[k][0], legs[k][1], L1, L2);
  const drawLeg = (k, col) => {
    const p = legPts(k), b = p[3];
    // the leg stops at the ankle, inside the shoe, so its round end never pokes out under the sole
    const ankle = [p[2][0] - Math.sin(b) * .045, p[2][1] - Math.cos(b) * .045];
    limb(ctx, [p[0], p[1], ankle], .062, col);
    // foot angle: flat on the ground; toes up when the leg points forward (sitting, sliding);
    // toes trailing down when a leg swings back in the air (running)
    const onGround = p[2][1] > -.035;
    const rot = b > 1.1 ? -b * .9 : onGround ? 0 : (b > 0 ? -b * .45 : -b * .4);
    ctx.save(); ctx.translate(p[2][0], p[2][1]); ctx.rotate(rot);
    if (kind === 'pale') { // bare grey foot, big enough to cover the ankle
      ctx.beginPath(); ctx.moveTo(-.05, .006); ctx.lineTo(-.05, -.04); ctx.quadraticCurveTo(-.05, -.065, -.02, -.065); ctx.quadraticCurveTo(.06, -.05, .085, -.012); ctx.quadraticCurveTo(.09, .006, .07, .006); ctx.closePath(); fillStroke(ctx, L.shoe, .014);
    } else { // low sneaker: rounded toe, light sole
      ctx.beginPath(); ctx.moveTo(-.05, .006); ctx.lineTo(-.05, -.038); ctx.quadraticCurveTo(-.05, -.062, -.022, -.062); ctx.lineTo(.005, -.058); ctx.quadraticCurveTo(.088, -.05, .094, -.01); ctx.quadraticCurveTo(.096, .006, .078, .006); ctx.closePath(); fillStroke(ctx, L.shoe, .014);
      rrect(ctx, -.05, -.006, .146, .02, .01); fillStroke(ctx, '#cfd0d2', .01);
    }
    ctx.restore();
  };
  const drawArm = (k, col, front) => {
    const p = armPts(k); limb(ctx, p.slice(0, 3), .052, col);
    const [hx, hy] = p[2];
    if (o.prop && front) o.prop(ctx, hx, hy, p[3]);
    const bare = kind !== 'mitts' || (front && o.mittenOff);
    if (bare) { circle(ctx, hx, hy, .026); fillStroke(ctx, kind === 'mitts' ? SKIN.mitts : L.hand, .013); if (kind === 'pale') { for (let i = -1; i <= 1; i++) line(ctx, hx, hy, hx + Math.sin(p[3]) * .05 + i * .012, hy + Math.cos(p[3]) * .05, .01, INK); } }
    else {
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-p[3] + Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(-.01, -.03); ctx.quadraticCurveTo(.06, -.04, .06, 0); ctx.quadraticCurveTo(.06, .035, -.01, .03); ctx.closePath(); fillStroke(ctx, L.hand, .013);
      ctx.beginPath(); ctx.moveTo(.01, -.028); ctx.quadraticCurveTo(.02, -.06, .04, -.045); ctx.lineTo(.035, -.025); fillStroke(ctx, L.hand, .011);
      rrect(ctx, -.03, -.03, .025, .06, .008); fillStroke(ctx, L.hand2, .011);
      ctx.restore();
    }
  };
  if (!o.noArms) drawArm('B', L.torso2, false);
  drawLeg('B', L.leg2);
  // ---- torso (bean, leaning) ----
  ctx.save(); ctx.translate(hipX, hipY); ctx.rotate(lean);
  const tw = .2, tTop = -.31, tBot = .03;
  const torso = () => { ctx.beginPath(); ctx.roundRect(-tw / 2, tTop, tw, tBot - tTop, [.08, .1, .07, .07]); };
  torso(); ctx.fillStyle = L.torso; ctx.fill();
  ctx.save(); torso(); ctx.clip();
  ctx.fillStyle = 'rgba(20,10,30,.16)'; ctx.fillRect(-tw / 2, tTop, tw * .32, 1);
  if (kind === 'mitts') {
    line(ctx, .045, tTop + .04, .045, tBot, .008, L.torso2); // zip
    rrect(ctx, .01, -.12, .09, .07, .02); fillStroke(ctx, L.torso2, .008); // pocket
    line(ctx, .06, tTop + .03, .065, tTop + .11, .007, '#E6E2D4');
    ctx.fillStyle = L.torso2; ctx.fillRect(-tw / 2, tBot - .035, tw, .04); // hem band
  }
  if (kind === 'okafor') { ctx.fillStyle = '#e8d9b0'; for (let i = 0; i < 3; i++) { circle(ctx, .07, tTop + .07 + i * .07, .012); ctx.fill(); } }
  ctx.restore();
  torso(); fillStroke(ctx, null, .016);
  if (kind === 'mitts') { // hood on the back of the neck
    ctx.beginPath(); ctx.moveTo(-.1, tTop + .06); ctx.quadraticCurveTo(-.13, tTop - .05, -.03, tTop - .04); ctx.quadraticCurveTo(-.01, tTop + .01, -.05, tTop + .07); ctx.closePath(); fillStroke(ctx, L.torso2, .013);
  }
  if (o.backpack) { rrect(ctx, -.17, tTop + .03, .08, .2, .03); fillStroke(ctx, '#8a5a34', .014); line(ctx, -.15, tTop + .1, -.1, tTop + .1, .01, '#5e3d22'); }
  ctx.restore();
  drawLeg('F', L.leg);
  if (!o.noArms) drawArm('F', L.torso, true);
  // ---- head ----
  const hr = .2;
  const nx = shX + Math.sin(lean) * .02, ny = shY - .03;
  const hx = nx + .015 + (kind === 'pale' ? .05 : 0), hy = ny - hr + .03;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate((o.tilt || 0) + (kind === 'pale' ? .18 : 0)); ctx.translate(-hx, -hy);
  if (kind === 'okafor') { circle(ctx, hx - .15, hy - .13, .075); fillStroke(ctx, '#bdbdbd', .014); } // bun
  circle(ctx, hx, hy, hr); ctx.fillStyle = skin; ctx.fill();
  ctx.save(); circle(ctx, hx, hy, hr); ctx.clip();
  ctx.beginPath(); ctx.arc(hx, hy, hr + .02, 0, TAU); ctx.arc(hx + .05, hy - .04, hr, 0, TAU, true); ctx.fillStyle = 'rgba(40,30,50,.13)'; ctx.fill('evenodd');
  if (kind === 'pale') { ctx.fillStyle = 'rgba(90,110,80,.35)'; ellipse(ctx, hx - .08, hy - .08, .07, .05, .4); ctx.fill(); ellipse(ctx, hx - .02, hy + .12, .05, .03); ctx.fill(); }
  if (kind === 'okafor') { ctx.fillStyle = '#c9c9c9'; ctx.beginPath(); ctx.arc(hx, hy, hr + .01, Math.PI * 1.02, Math.PI * 1.85); ctx.lineTo(hx - .02, hy - .06); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // headband (Mitts): band + knot at the back + fluttering tails
  if (kind === 'mitts' && o.headband !== false) {
    const fl = Math.sin(t * 13) * (o.wind == null ? .4 : o.wind);
    ctx.save(); circle(ctx, hx, hy, hr); ctx.clip();
    ctx.beginPath(); ctx.moveTo(hx - .25, hy - .1); ctx.quadraticCurveTo(hx, hy - .145, hx + .25, hy - .14); ctx.lineTo(hx + .25, hy - .085); ctx.quadraticCurveTo(hx, hy - .09, hx - .25, hy - .045); ctx.closePath();
    fillStroke(ctx, '#E8333A', .012); ctx.restore();
    const kx = hx - hr * .93, ky = hy - .075;
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(fl * .5);
    ctx.beginPath(); ctx.moveTo(0, -.01); ctx.quadraticCurveTo(-.07, -.02, -.12, .03 + fl * .02); ctx.lineTo(-.09, .045); ctx.quadraticCurveTo(-.05, .02, 0, .015); ctx.closePath(); fillStroke(ctx, '#E8333A', .011);
    ctx.rotate(.5 - fl * .4);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-.06, .02, -.1, .07); ctx.lineTo(-.07, .08); ctx.quadraticCurveTo(-.04, .04, 0, .02); ctx.closePath(); fillStroke(ctx, '#E8333A', .011);
    ctx.restore();
    circle(ctx, kx, ky, .025); fillStroke(ctx, '#C22E33', .011);
  }
  circle(ctx, hx, hy, hr); fillStroke(ctx, null, .018);
  if (kind === 'theo') { for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(hx - .1 + i * .04, hy - hr + .01); ctx.quadraticCurveTo(hx - .12 + i * .04, hy - hr - .05, hx - .16 + i * .045, hy - hr - .02); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke(); } }
  drawSideFace(ctx, hx, hy, hr, kind, o.face || {}, t);
  ctx.restore();
  ctx.restore();
}

function drawSideFace(ctx, hx, hy, hr, kind, f, t) {
  const ex = hx + .085, ey = hy - .01;
  const look = f.look || [.4, 0];
  const eye = f.eye || (kind === 'pale' ? 'blank' : 'normal');
  ctx.lineCap = 'round';
  if (eye === 'shut') { ctx.beginPath(); ctx.arc(ex, ey - .01, .04, .3, Math.PI - .3); ctx.lineWidth = .016; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (eye === 'squint') { ctx.beginPath(); ctx.moveTo(ex - .04, ey - .03); ctx.lineTo(ex + .03, ey); ctx.lineTo(ex - .04, ey + .03); ctx.lineWidth = .016; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (eye === 'spiral') { ctx.beginPath(); for (let a = 0; a < 14; a += .3) { const r = .004 + a * .0035; const px = ex + Math.cos(a + t * 9) * r, py = ey + Math.sin(a + t * 9) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.lineWidth = .011; ctx.strokeStyle = INK; ctx.stroke(); }
  else {
    const wide = eye === 'wide', blank = eye === 'blank';
    const rx = wide ? .062 : .052, ry = (wide ? .074 : .064) * (1 - (f.blink || 0) * .9);
    if (blank) { ctx.save(); ctx.shadowColor = 'rgba(230,255,220,.9)'; ctx.shadowBlur = 25; ellipse(ctx, ex, ey, rx * .9, ry * .75); ctx.fillStyle = '#f4fff0'; ctx.fill(); ctx.restore(); ellipse(ctx, ex, ey, rx * .9, ry * .75); fillStroke(ctx, null, .014); }
    else {
      ellipse(ctx, ex, ey, rx, ry); fillStroke(ctx, '#fff', .014);
      ctx.save(); ellipse(ctx, ex, ey, rx, ry); ctx.clip();
      const pr = wide ? .019 : .026, px = ex + look[0] * rx * .5, py = ey + look[1] * ry * .5;
      circle(ctx, px, py, pr); ctx.fillStyle = INK; ctx.fill(); circle(ctx, px + pr * .35, py - pr * .4, pr * .38); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.restore();
    }
    if (kind === 'theo') { ctx.beginPath(); ctx.arc(ex - .005, ey + .03, .05, .4, Math.PI - .6); ctx.lineWidth = .008; ctx.strokeStyle = 'rgba(80,70,90,.6)'; ctx.stroke(); }
    if (kind === 'okafor') { circle(ctx, ex + .005, ey, .075); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke(); line(ctx, ex - .07, ey - .01, hx - .12, ey - .02, .01); }
  }
  // brow
  if (kind !== 'pale' && f.brow !== false) {
    const ba = f.browAng || 0, by = ey - .095 - (f.browUp || 0) * .03;
    ctx.save(); ctx.translate(ex + .005, by); ctx.rotate(ba);
    ctx.beginPath(); ctx.moveTo(-.04, .006); ctx.quadraticCurveTo(0, -.012, .04, .004); ctx.lineWidth = .016; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  // mouth
  const mx = hx + .115, my = hy + .095, m = f.mouth || (kind === 'pale' ? 'pale' : 'flat');
  ctx.lineWidth = .015; ctx.strokeStyle = INK;
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(mx - .045, my - .012); ctx.quadraticCurveTo(mx, my + .055, mx + .055, my - .02); ctx.closePath(); fillStroke(ctx, '#8B2E3A', .013); ctx.save(); ctx.clip(); ellipse(ctx, mx + .01, my + .03, .03, .015); ctx.fillStyle = '#F08A9A'; ctx.fill(); ctx.restore(); }
  else if (m === 'flat') { line(ctx, mx - .03, my, mx + .04, my - .004, .015); }
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(mx + .005, my + .035, .04, Math.PI + .6, -.5); ctx.stroke(); }
  else if (m === 'o' || m === 'talk') { const k = m === 'talk' ? .35 + .65 * Math.abs(Math.sin(t * 15)) * (f.talk == null ? 1 : f.talk) : 1; ellipse(ctx, mx + .01, my + .005, .022, .03 * k); fillStroke(ctx, '#8B2E3A', .013); }
  else if (m === 'wobble') { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const x = mx - .04 + i * .01; const y = my + Math.sin(i * 1.6 + t * 20) * .007; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  else if (m === 'teeth') { rrect(ctx, mx - .035, my - .022, .08, .045, .012); fillStroke(ctx, '#fff', .012); line(ctx, mx - .035, my, mx + .045, my, .007); for (let i = 0; i < 3; i++) line(ctx, mx - .015 + i * .02, my - .022, mx - .015 + i * .02, my + .022, .007); }
  else if (m === 'pale') {
    const open = f.open == null ? .4 : f.open;
    ctx.beginPath(); ctx.moveTo(mx - .045, my - .01); ctx.lineTo(mx + .05, my - .015); ctx.lineTo(mx + .04, my + .02 + open * .04); ctx.lineTo(mx - .04, my + .015 + open * .03); ctx.closePath(); fillStroke(ctx, '#2a1a1e', .012);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(mx - .03 + i * .03, my - .012); ctx.lineTo(mx - .02 + i * .03, my + .008); ctx.lineTo(mx - .01 + i * .03, my - .013); ctx.fillStyle = '#e8e6d8'; ctx.fill(); }
  }
  if (f.sweat) sweat(ctx, hx - .06, hy - .17, .045, f.sweat);
}

// ---------- Biscuit ----------
function biscuit(ctx, o) {
  const s = o.s || 200, flip = o.flip || 1, t = o.t || 0;
  const BF = '#D9944F', BD = '#A8693A', CR = '#F2D5A8';
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); ellipse(ctx, .05 * flip, 0, .55, .06); ctx.fillStyle = 'rgba(20,20,25,.25)'; ctx.fill(); ctx.restore(); }
  ctx.scale(s * flip, s);
  const ph = o.phase || 0, walk = o.walk || 0, sit = o.sit || 0;
  const bob = -Math.abs(Math.cos(ph)) * .03 * walk;
  ctx.translate(0, bob);
  const wag = o.growl ? -.5 : Math.sin(t * (o.wagSpeed || 16)) * .45 * (o.wag == null ? 1 : o.wag);
  // tail
  ctx.save(); if (sit) { ctx.translate(-.36, -.08); ctx.rotate(wag * .5 - 1.3); } else { ctx.translate(-.4, -.5); ctx.rotate(wag - .3 + (o.growl ? .9 : 0)); }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-.2, -.05, -.18, -.3); ctx.lineCap = 'round'; ctx.lineWidth = .11; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = .065; ctx.strokeStyle = BF; ctx.stroke(); ctx.restore();
  const leg = (x, a, col) => { ctx.save(); ctx.translate(x, -.3); ctx.rotate(a); rrect(ctx, -.055, -.02, .11, .33, .05); fillStroke(ctx, col, .03); ctx.restore(); };
  const a = Math.sin(ph) * .5 * walk;
  const fleg = (x, col) => { rrect(ctx, x - .05, -.5, .1, .5, .045); fillStroke(ctx, col, .03); ellipse(ctx, x + .025, -.012, .07, .035); fillStroke(ctx, col, .025); };
  if (sit) {
    fleg(.3, BD); // far front leg
    ctx.save(); ctx.translate(.02, -.36); ctx.rotate(-.75); ellipse(ctx, 0, 0, .33, .19); fillStroke(ctx, BF, .03); ellipse(ctx, .04, .1, .2, .06); ctx.fillStyle = CR; ctx.fill(); ctx.restore(); // upright body
    ellipse(ctx, -.17, -.16, .21, .16); fillStroke(ctx, BF, .03); // haunch on the ground
    ellipse(ctx, -.02, -.025, .1, .045); fillStroke(ctx, BD, .025); // back paw
    fleg(.18, BF); // near front leg
  } else {
    leg(-.28, -a, BD); leg(.26, a, BD);
    ctx.save(); ellipse(ctx, 0, -.42, .42, .21); fillStroke(ctx, BF, .03); ellipse(ctx, .05, -.33, .25, .08); ctx.fillStyle = CR; ctx.fill(); ctx.restore();
    leg(-.16, a, BF); leg(.38, -a, BF);
  }
  if (sit) ctx.translate(-.12, -.2); // head + collar sit higher and further back on an upright dog
  // head
  const hx = .45, hy = -.72;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0); ctx.translate(-hx, -hy);
  // collar + tag
  ctx.beginPath(); ctx.moveTo(.25, -.66); ctx.quadraticCurveTo(.33, -.5, .46, -.5); ctx.lineWidth = .085; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .05; ctx.strokeStyle = '#E8333A'; ctx.stroke();
  const tagSw = o.walk ? Math.sin(ph * 2) * .15 : Math.sin(t * 5) * .05;
  ctx.save(); ctx.translate(.37, -.47); ctx.rotate(tagSw);
  if (o.mitten) { // the tag wrapped in a little yellow mitten
    ctx.beginPath(); ctx.moveTo(-.07, .0); ctx.quadraticCurveTo(-.08, .14, 0, .15); ctx.quadraticCurveTo(.08, .14, .07, 0); ctx.closePath(); fillStroke(ctx, '#F2C62E', .022);
    rrect(ctx, -.075, -.02, .15, .045, .015); fillStroke(ctx, '#D9A91E', .018);
  } else {
    circle(ctx, 0, .06, .055); fillStroke(ctx, '#F7CC2E', .02);
    ctx.font = '700 .07px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7a5a10'; ctx.fillText('B', 0, .063);
  }
  ctx.restore();
  circle(ctx, hx, hy, .25); fillStroke(ctx, BF, .03);
  ellipse(ctx, hx + .2, hy + .07, .14, .105); fillStroke(ctx, CR, .026);
  ellipse(ctx, hx + .32, hy + .02, .055, .042); ctx.fillStyle = INK; ctx.fill();
  // eye
  const ex = hx + .08, ey = hy - .07;
  if (o.eye === 'shut') { ctx.beginPath(); ctx.arc(ex, ey, .04, .3, Math.PI - .3); ctx.lineWidth = .025; ctx.strokeStyle = INK; ctx.stroke(); }
  else {
    const wide = o.eye === 'wide' || o.growl; const rx = wide ? .07 : .06, ry = wide ? .085 : .072;
    ellipse(ctx, ex, ey, rx, ry); fillStroke(ctx, '#fff', .022);
    const lk = o.look || [.4, 0]; const pr = wide ? .025 : .033;
    circle(ctx, ex + lk[0] * rx * .45, ey + lk[1] * ry * .45, pr); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, ex + lk[0] * rx * .45 + .012, ey + lk[1] * ry * .45 - .014, pr * .4); ctx.fillStyle = '#fff'; ctx.fill();
  }
  if (o.growl) {
    line(ctx, ex - .06, ey - .12, ex + .07, ey - .07, .03);
    ctx.beginPath(); ctx.moveTo(hx + .1, hy + .14); ctx.quadraticCurveTo(hx + .2, hy + .19, hx + .32, hy + .12); ctx.lineWidth = .022; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(hx + .14 + i * .055, hy + .145); ctx.lineTo(hx + .165 + i * .055, hy + .2); ctx.lineTo(hx + .19 + i * .055, hy + .14); fillStroke(ctx, '#fff', .01); }
  } else {
    ctx.beginPath(); ctx.moveTo(hx + .13, hy + .15); ctx.quadraticCurveTo(hx + .2, hy + .21, hx + .29, hy + .14); ctx.lineWidth = .022; ctx.strokeStyle = INK; ctx.stroke();
    if (o.tongue) { ctx.beginPath(); ctx.moveTo(hx + .17, hy + .17); ctx.quadraticCurveTo(hx + .2, hy + .3, hx + .25, hy + .17); fillStroke(ctx, '#F08A9A', .016); }
  }
  // floppy ear
  ctx.save(); ctx.translate(hx - .1, hy - .2); ctx.rotate(o.growl ? -.7 : Math.sin(t * 6) * .06 * (1 + walk * 2));
  ctx.beginPath(); ctx.moveTo(.05, 0); ctx.quadraticCurveTo(-.2, -.04, -.2, .2); ctx.quadraticCurveTo(-.18, .32, -.08, .3); ctx.quadraticCurveTo(-.08, .1, .05, 0); fillStroke(ctx, BD, .026);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}
