// ---------- Mitts in the reference art style (ART BIBLE): flat tonal vector, no outlines, front view ----------
// vMitts(ctx, {x, y, s, t, pose, face, diagram}) : origin = between the feet, s = full height in px.
// face: {eyes: 'dot'|'open'|'wide'|'tired'|'shut', brows: 0 (neutral) .. 1 (worried) or -1 (angry), mouth: 'smile'|'flat'|'o'|'talk'|'worried'|'teeth', look: [x, y]}
// pose arms: {L: [shoulderAngle, elbowBend], R: [...]} angles in radians from straight down (+ = outward/up)
const VM = {
  skin: '#F6C9A8', skin2: '#E3A882', skin3: '#C27E5C', hair: '#3B2418', hair2: '#55331F',
  band: '#E8333A', band2: '#B5222A', hood: '#5C6650', hood2: '#46503C', hood3: '#79856B',
  jeans: '#41506A', jeans2: '#334058', shoe: '#2A2A34', sole: '#E9E4D6', mit: '#F2C62E', mit2: '#D9A91E',
  iris: '#3A1E3A', mouth: '#7A1E3A', tongue: '#F48FA6', brow: '#3B2418', bag: '#C46BD8',
};
const DIAG = { body: '#7448E0', body2: '#5A2FC4', body3: '#9A72F5', rim: '#FF5AEB' };
function vfill(ctx, col) { ctx.fillStyle = col; ctx.fill(); }
function capsule(ctx, x1, y1, x2, y2, w1, w2) {  // tapered rounded limb
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
  ctx.beginPath(); ctx.moveTo(x1 + nx * w1, y1 + ny * w1); ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
  ctx.arc(x2, y2, w2, a + Math.PI / 2, a - Math.PI / 2, true); ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
  ctx.arc(x1, y1, w1, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath();
}
const VSTAND = { L: [.18, .1], R: [.18, .1] };
function vMitts(ctx, o) {
  const s = o.s || 600, t = o.t || 0, f = o.face || {}, pose = o.pose || VSTAND, D = o.diagram;
  const C = k => D ? ({ skin: DIAG.body3, skin2: DIAG.body, skin3: DIAG.body2, hair: DIAG.body2, hair2: DIAG.body, band: DIAG.body3, band2: DIAG.body, hood: DIAG.body, hood2: DIAG.body2, hood3: DIAG.body3, jeans: DIAG.body2, jeans2: DIAG.body2, shoe: DIAG.body2, sole: DIAG.body3, mit: DIAG.body3, mit2: DIAG.body }[k] || VM[k]) : VM[k];
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  const bob = Math.sin(t * 2.2) * .004;
  // soft ground shadow
  const MO = o.mitOnly;
  if (!MO) { ellipse(ctx, 0, 0, .2, .025); vfill(ctx, 'rgba(60,40,60,.14)'); }
  const drawBody = (rim) => {
    const fillOr = c => rim ? rim : c;
    // legs
    if (!MO) [[-1, 'jeans2'], [1, 'jeans']].forEach(([sd, k]) => { capsule(ctx, sd * .065, -.37, sd * .072, -.05, .058, .048); vfill(ctx, fillOr(C(k))); });
    // shoes
    if (!MO) [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * .08, -.03, .075, .04, 0, Math.PI, 0); ctx.lineTo(sd * .08 + .075, -.005); ctx.lineTo(sd * .08 - .075, -.005); ctx.closePath(); vfill(ctx, fillOr(C('shoe'))); if (!rim) { rrect(ctx, sd * .08 - .077, -.018, .154, .018, .009); vfill(ctx, C('sole')); } });
    ctx.save(); ctx.translate(0, bob);
    // arms (behind torso edges)
    const arm = (sd, a, b) => {
      const sx = sd * .175, sy = -.68, l1 = .17, l2 = .16;
      const ex = sx + sd * Math.sin(a) * l1, ey = sy + Math.cos(a) * l1, a2 = a + b;
      const hx = ex + sd * Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
      if (!MO) { capsule(ctx, sx, sy, ex, ey, .045, .036); vfill(ctx, fillOr(C(sd < 0 ? 'hood2' : 'hood')));
      capsule(ctx, ex, ey, hx, hy, .036, .03); vfill(ctx, fillOr(C(sd < 0 ? 'hood2' : 'hood'))); }
      // mitten: blob + thumb blob
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-sd * a2);
      // knitted mitten: ribbed cuff at the wrist, a rounded palm (darker on the far side) and a separate thumb
      ctx.save(); ctx.translate(sd * .042, .03); ctx.rotate(sd * -.55); rrect(ctx, -.017, -.03, .034, .062, .017); vfill(ctx, fillOr(C('mit2'))); ctx.restore();
      rrect(ctx, -.042, .006, .084, .088, .04); vfill(ctx, fillOr(C('mit')));
      if (!rim) { ctx.save(); rrect(ctx, -.042, .006, .084, .088, .04); ctx.clip(); ctx.fillStyle = C('mit2'); ctx.fillRect(sd < 0 ? .012 : -.06, 0, .05, .1); ctx.restore();
        ellipse(ctx, -sd * .016, .03, .009, .016); vfill(ctx, 'rgba(255,255,255,.45)');
        rrect(ctx, -.047, -.016, .094, .028, .012); vfill(ctx, '#C9472F'); for (let r = -2; r <= 2; r++) { rrect(ctx, r * .017 - .003, -.013, .006, .022, .003); vfill(ctx, '#A8382A'); } }
      ctx.restore();
      if (o.prop && sd === 1 && !MO) o.prop(ctx, hx, hy, a2);
      return [hx, hy];
    };
    const hL = arm(-1, ...pose.L), hR = arm(1, ...pose.R);
    o._hands = { L: hL, R: hR };
    if (MO) { ctx.restore(); return; }
    // torso: rounded trapezoid hoodie
    ctx.beginPath(); ctx.moveTo(-.2, -.66); ctx.quadraticCurveTo(-.205, -.73, -.13, -.745); ctx.lineTo(.13, -.745); ctx.quadraticCurveTo(.205, -.73, .2, -.66);
    ctx.lineTo(.165, -.38); ctx.quadraticCurveTo(.16, -.34, .12, -.34); ctx.lineTo(-.12, -.34); ctx.quadraticCurveTo(-.16, -.34, -.165, -.38); ctx.closePath();
    vfill(ctx, fillOr(C('hood')));
    if (!rim) {
      // shade side panel, hood collar, zip, drawstrings, pocket, waistband
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(-.25, -.8); ctx.lineTo(-.12, -.8); ctx.quadraticCurveTo(-.15, -.55, -.11, -.3); ctx.lineTo(-.25, -.3); ctx.closePath(); vfill(ctx, C('hood2'));
      rrect(ctx, -.2, -.375, .4, .04, .02); vfill(ctx, C('hood2'));
      ctx.beginPath(); ctx.moveTo(-.095, -.47); ctx.lineTo(.095, -.47); ctx.lineTo(.12, -.38); ctx.lineTo(-.12, -.38); ctx.closePath(); vfill(ctx, C('hood2'));
      rrect(ctx, -.006, -.73, .012, .35, .006); vfill(ctx, C('hood3'));
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, -.735, .11, .045, 0, 0, Math.PI); vfill(ctx, C('hood2'));
      [-1, 1].forEach(sd => { rrect(ctx, sd * .035 - .007, -.72, .014, .09, .007); vfill(ctx, C('hood3')); circle(ctx, sd * .035, -.627, .011); vfill(ctx, C('hood3')); });
    }
    ctx.restore();
  };
  // diagram mode: glowing magenta rim (the only outline in Ref A): draw the silhouette fat in rim colour first
  if (D && !MO) { ctx.save(); ctx.shadowColor = DIAG.rim; ctx.shadowBlur = 18 / s * s; ctx.lineJoin = 'round'; const sc = 1.0; drawRim(ctx, drawBody, bob); ctx.restore(); }
  drawBody(null);
  if (MO) { ctx.restore(); return o; }
  // neck + head
  ctx.save(); ctx.translate(0, bob);
  rrect(ctx, -.045, -.8, .09, .08, .03); vfill(ctx, C('skin2'));
  const hx = 0, hy = -.93, rx = .165, ry = .185;
  // headband tails behind the head, fluttering down-left
  const fl = Math.sin(t * 9) * .08;
  [[0, 1], [1, .8]].forEach(([k, len]) => { ctx.save(); ctx.translate(-rx + .02, hy - .07); ctx.rotate(.75 + k * .4 + fl * (k ? -1 : 1)); rrect(ctx, -.017, 0, .034, .14 * len, .017); vfill(ctx, C(k ? 'band2' : 'band')); ctx.restore(); });
  // ears
  [-1, 1].forEach(sd => { ellipse(ctx, sd * rx * .98, hy + .01, .04, .05); vfill(ctx, C('skin2')); ellipse(ctx, sd * rx * 1.0, hy + .012, .018, .027); vfill(ctx, C('skin3')); });
  // head (egg) + shade crescent
  ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, TAU); vfill(ctx, C('skin'));
  ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, TAU); ctx.clip();
  ctx.beginPath(); ctx.ellipse(hx, hy, rx, ry, 0, 0, TAU); ctx.ellipse(hx + .03, hy + .035, rx * .97, ry * .98, 0, 0, TAU, true); vfill(ctx, C('skin2'));
  // hair cap (short, a few spiky clumps)
  ctx.beginPath(); ctx.moveTo(-rx - .01, hy - .05); ctx.quadraticCurveTo(-rx, hy - ry - .03, 0, hy - ry - .01); ctx.quadraticCurveTo(rx, hy - ry - .03, rx + .01, hy - .05); ctx.lineTo(rx + .01, hy - .11); ctx.lineTo(-rx - .01, hy - .11); ctx.closePath(); vfill(ctx, C('hair'));
  ctx.restore();
  // soft rounded hair volume (Ref A: one solid shape with a few ROUNDED clumps, no spikes) + a sheen swoop
  ctx.beginPath(); [[-.12, .05, .05], [-.06, .03, .058], [0, .022, .06], [.06, .03, .058], [.12, .05, .05]].forEach(([x, dy, r]) => { ctx.moveTo(hx + x + r, hy - ry + .05 + dy); ctx.arc(hx + x, hy - ry + .05 + dy, r, 0, TAU); }); vfill(ctx, C('hair'));
  ctx.beginPath(); ctx.moveTo(hx - .11, hy - ry + .05); ctx.quadraticCurveTo(hx - .03, hy - ry - .01, hx + .07, hy - ry + .03); ctx.quadraticCurveTo(hx - .02, hy - ry + .02, hx - .11, hy - ry + .07); ctx.closePath(); vfill(ctx, C('hair2'));
  // headband across the forehead + two flapping tails on his left
  ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, rx + .004, ry + .004, 0, 0, TAU); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-.2, hy - .085); ctx.quadraticCurveTo(0, hy - .115, .2, hy - .085); ctx.lineTo(.2, hy - .035); ctx.quadraticCurveTo(0, hy - .065, -.2, hy - .035); ctx.closePath(); vfill(ctx, C('band'));
  ctx.beginPath(); ctx.moveTo(-.2, hy - .05); ctx.quadraticCurveTo(0, hy - .08, .2, hy - .05); ctx.lineTo(.2, hy - .035); ctx.quadraticCurveTo(0, hy - .065, -.2, hy - .035); ctx.closePath(); vfill(ctx, C('band2'));
  ctx.restore();
  if (!D) drawFace(ctx, hx, hy, f, t); else drawFaceDiag(ctx, hx, hy, f, t);
  ctx.restore();
  ctx.restore();
  return o;
}
function drawRim(ctx, drawBody, bob) {
  // fake an outer glow by drawing the silhouette slightly larger in rim colour
  ctx.save(); ctx.globalAlpha = .9; const k = 1.025; ctx.scale(k, k); ctx.translate(0, .003); drawBody(DIAG.rim);
  ctx.translate(0, bob); ctx.beginPath(); ctx.ellipse(0, -.93, .17, .19, 0, 0, TAU); vfill(ctx, DIAG.rim); ctx.restore();
}
function blinkV(t) { const p = (t + .7) % 3.9; return p < .13 ? Math.sin(p / .13 * Math.PI) : 0; }
function drawFace(ctx, hx, hy, f, t) {
  const eyes = f.eyes || 'open', bl = f.blink == null ? blinkV(t) : f.blink, look = f.look || [0, 0], worry = f.brows || 0;
  const ey = hy + .005, ex = .062;
  [-1, 1].forEach(sd => {
    const x = hx + sd * ex;
    if (eyes === 'dot') { ellipse(ctx, x, ey, .024, .026 * (1 - bl * .9)); vfill(ctx, VM.iris); }
    else if (eyes === 'shut') { ctx.beginPath(); ctx.ellipse(x, ey, .03, .012, 0, 0, Math.PI); vfill(ctx, VM.iris); }
    else {
      const w = eyes === 'wide' ? .047 : .043, h = (eyes === 'wide' ? .036 : eyes === 'tired' ? .022 : .03) * (1 - bl * .92);
      if (eyes === 'tired') { ctx.beginPath(); ctx.ellipse(x, ey + .016, w * 1.02, .016, 0, 0, Math.PI); vfill(ctx, VM.bag); }
      ellipse(ctx, x, ey, w, h); vfill(ctx, '#FFFFFF');
      ctx.save(); ellipse(ctx, x, ey, w, h); ctx.clip();
      circle(ctx, x + look[0] * .014, ey + look[1] * .01 + .004, .021); vfill(ctx, VM.iris);
      // upper lid (skin) cutting across for mood
      const lid = eyes === 'tired' ? .55 : worry > 0 ? .25 : 0;
      if (lid) { ctx.beginPath(); ctx.rect(x - w, ey - h, w * 2, h * 2 * lid); vfill(ctx, VM.skin2); }
      ctx.restore();
    }
    // brows: thick rounded bars, tilt with worry
    ctx.save(); ctx.translate(x, ey - .052 - Math.abs(worry) * .006); ctx.rotate(sd * worry * .28);
    rrect(ctx, -.034, -.009, .068, .018, .009); vfill(ctx, VM.brow); ctx.restore();
  });
  // nose blob
  ellipse(ctx, hx, hy + .045, .022, .018); vfill(ctx, VM.skin2);
  // mouth
  const m = f.mouth || 'smile', my = hy + .1;
  if (m === 'talk' || m === 'o' || m === 'worried' || m === 'teeth') {
    const open = m === 'talk' ? .3 + .7 * Math.abs(Math.sin(t * 14)) : m === 'o' ? 1 : .7;
    const w = m === 'o' ? .028 : .05, h = .012 + .022 * open;
    rrect(ctx, hx - w, my - h / 2, w * 2, h, Math.min(w, h / 2)); vfill(ctx, VM.mouth);
    if (m === 'teeth' || m === 'worried') { rrect(ctx, hx - w * .8, my - h / 2 + .003, w * 1.6, .01, .005); vfill(ctx, '#FFF4F0'); }
    ctx.save(); rrect(ctx, hx - w, my - h / 2, w * 2, h, Math.min(w, h / 2)); ctx.clip(); ellipse(ctx, hx, my + h / 2, w * .7, h * .45); vfill(ctx, VM.tongue); ctx.restore();
  } else if (m === 'smile') {
    ctx.beginPath(); ctx.moveTo(hx - .045, my - .008); ctx.quadraticCurveTo(hx, my + .045, hx + .045, my - .008); ctx.quadraticCurveTo(hx, my + .012, hx - .045, my - .008); vfill(ctx, VM.mouth);
  } else { rrect(ctx, hx - .035, my - .006, .07, .012, .006); vfill(ctx, VM.mouth); }
}
function drawFaceDiag(ctx, hx, hy, f, t) {
  [-1, 1].forEach(sd => { ellipse(ctx, hx + sd * .062, hy + .005, .03, .018); vfill(ctx, DIAG.body2); rrect(ctx, hx + sd * .062 - .032, hy - .05, .064, .016, .008); vfill(ctx, DIAG.body2); });
  rrect(ctx, hx - .03, hy + .095, .06, .012, .006); vfill(ctx, DIAG.body2);
}
// Ref A organ marker: red ring + black centre + thin black outer ring
function organDot(ctx, x, y, r, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, r * 1.25); vfill(ctx, '#111'); circle(ctx, 0, 0, r); vfill(ctx, '#E0201C'); circle(ctx, 0, 0, r * .55); vfill(ctx, '#111'); ctx.restore(); }
