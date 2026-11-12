// ================= the Sun =================
// granules on a sphere (lon, lat, size, tone), sunspot groups, prominence anchors
const SUNG = (() => { const R = rng(808), g = []; for (let i = 0; i < 900; i++) { const la = Math.asin(R() * 2 - 1) / D2R, lo = R() * 360 - 180; g.push([lo, la, .028 + R() * .03, R()]); } return g; })();
const SPOTS = [[-30, 14, .07], [-22, 11, .04], [-38, 18, .035], [40, -12, .06], [48, -16, .035], [110, 20, .05], [170, -8, .055], [-120, -18, .045]];
// k: colour shift 0 = our Sun, 1 = red giant, -1 = white dwarf. o: {cut 0..1, spots, prom, rot (deg), corona, face}
function sunR(x, y, r, t, o = {}) {
  const k = o.k || 0, lon0 = (o.rot != null ? o.rot : t * 3), cut = o.cut || 0;
  const C = (a, rg, wd) => k > 0 ? mixK(a, rg, k) : k < 0 ? mixK(a, wd, -k) : a;
  // corona: soft petals and glow, slowly turning
  if (o.corona !== 0) {
    radial(x, y, r * 2.9, k < 0 ? 'rgba(170,200,255,.35)' : `rgba(255,${Math.round(lerp(150, 80, Math.max(0, k)))},60,.42)`);
    c.save(); c.translate(x, y); c.rotate(t * .02);
    for (let i = 0; i < 14; i++) { const R = rng(30 + i), a = i / 14 * TAU + R() * .3, len = r * (1.35 + R() * .7 + .08 * Math.sin(t * .8 + i)); c.save(); c.rotate(a); ellipse(c, r * .55 + len * .4, 0, len * .55, r * (.1 + R() * .12)); c.fillStyle = k < 0 ? 'rgba(200,220,255,.08)' : 'rgba(255,190,110,.09)'; c.fill(); c.restore(); }
    c.restore();
    radial(x, y, r * 1.6, k < 0 ? 'rgba(220,235,255,.6)' : 'rgba(255,215,120,.55)');
  }
  c.save(); c.translate(x, y);
  // disc with limb darkening
  circle(c, 0, 0, r); const g = c.createRadialGradient(-r * .12, -r * .14, r * .05, 0, 0, r);
  g.addColorStop(0, C('#FFF8D2', '#FFC9A0', '#FFFFFF')); g.addColorStop(.55, C('#FFCF4A', '#FF7A3A', '#E8F0FF')); g.addColorStop(.88, C('#FF9A26', '#E0401E', '#B8CCFF')); g.addColorStop(1, C('#F2601A', '#A82014', '#8AA6FF'));
  c.fillStyle = g; c.fill();
  c.save(); circle(c, 0, 0, r); c.clip();
  // granulation mosaic (turns with the Sun)
  const lod = r > 300 ? 1 : r > 120 ? 2 : 4;
  for (let i = 0; i < SUNG.length; i += lod) { const [lo, la, s, tone] = SUNG[i], p = ortho(lo + lon0, la, 0, 0); if (p[2] <= .05) continue;
    c.beginPath(); c.ellipse(p[0] * r, p[1] * r, Math.max(.8, s * r * p[2] * (lod > 1 ? 1.3 : 1)), s * r * (lod > 1 ? 1.3 : 1), Math.atan2(p[1], p[0]), 0, TAU);
    c.fillStyle = tone < .5 ? `rgba(255,250,210,${.22 + tone * .2})` : `rgba(210,80,10,${.1 + (tone - .5) * .22})`; c.fill(); }
  if (r > 100) texFill('#8A2A00', .14, r > 400 ? 1 : .7);
  // sunspots: dark umbra in a lighter penumbra
  if (o.spots) SPOTS.forEach(([lo, la, s]) => { const p = ortho(lo + lon0, la, 0, 0); if (p[2] <= .1) return; const a = Math.atan2(p[1], p[0]);
    c.beginPath(); c.ellipse(p[0] * r, p[1] * r, s * r * p[2] * 1.5, s * r * 1.5, a, 0, TAU); c.fillStyle = 'rgba(150,50,10,.6)'; c.fill();
    c.beginPath(); c.ellipse(p[0] * r, p[1] * r, s * r * p[2] * .8, s * r * .8, a, 0, TAU); c.fillStyle = 'rgba(60,10,10,.85)'; c.fill(); });
  c.restore();
  // active regions (bright plage patches) and a reddish chromosphere haze with spicules on the limb
  if (r > 60 && k >= 0) { c.save(); circle(c, 0, 0, r); c.clip(); [[-40, 22, .16], [32, -14, .13], [120, 16, .12], [-150, -10, .14], [190, 30, .1]].forEach(([lo, la, s2]) => { const p = ortho(lo + lon0, la, 0, 0); if (p[2] <= .1) return; c.beginPath(); c.ellipse(p[0] * r, p[1] * r, s2 * r * p[2], s2 * r * .6, Math.atan2(p[1], p[0]), 0, TAU); c.fillStyle = 'rgba(255,250,220,.22)'; c.fill(); }); c.restore();
    if (r > 120) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 160; i++) { const R = rng(4000 + i), a = R() * TAU + t * .01, h = r * (.02 + R() * .035) * (1 + .3 * Math.sin(t * 2 + i)); cap(Math.cos(a) * r * .99, Math.sin(a) * r * .99, Math.cos(a) * (r + h), Math.sin(a) * (r + h), Math.max(1.5, r * .006), k > 0 ? 'rgba(255,120,90,.5)' : 'rgba(255,110,70,.55)'); } c.restore();
      circle(c, 0, 0, r * 1.012); c.lineWidth = r * .02; c.strokeStyle = 'rgba(255,90,60,.35)'; c.stroke(); } }
  // bright rim + highlight
  circle(c, 0, 0, r * .995); c.lineWidth = r * .02; c.strokeStyle = k < 0 ? 'rgba(255,255,255,.6)' : 'rgba(255,240,170,.55)'; c.stroke();
  ellipse(c, -r * .35, -r * .4, r * .22, r * .12, -.6); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  // prominences: glowing loops standing on the limb
  if (o.prom) [[-2.3, .12], [-.6, .09], [1.9, .14], [3.0, .07]].forEach(([a, h], i) => { const hh = h * (1 + .15 * Math.sin(t * .9 + i)), a0 = a - .07, a1 = a + .07;
    c.beginPath(); c.moveTo(Math.cos(a0) * r, Math.sin(a0) * r); c.bezierCurveTo(Math.cos(a0) * r * (1 + hh * 2.2), Math.sin(a0) * r * (1 + hh * 2.2), Math.cos(a1) * r * (1 + hh * 2.2), Math.sin(a1) * r * (1 + hh * 2.2), Math.cos(a1) * r, Math.sin(a1) * r);
    c.lineWidth = r * .028; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,90,40,.85)'; c.shadowColor = '#FF5A20'; c.shadowBlur = r * .08; c.stroke(); c.shadowBlur = 0; c.lineWidth = r * .01; c.strokeStyle = 'rgba(255,220,150,.8)'; c.stroke(); });
  // cutaway: a wedge opening at the top-right shows the layers, to scale (core 0-0.25 R, radiative 0.25-0.7 R, convection 0.7-1 R)
  if (cut > 0) { const a0 = -Math.PI / 2, a1 = a0 + Math.PI / 2 * easeOut(clamp(cut)), wedge = rr => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rr, a0, a1); c.closePath(); };
    wedge(r); c.fillStyle = '#C8401A'; c.fill();
    // convection cells: rolling loops
    c.save(); wedge(r); c.clip(); for (let i = 0; i < 7; i++) { const a = a0 + (i + .5) / 7 * Math.PI / 2, cx = Math.cos(a) * r * .85, cy = Math.sin(a) * r * .85; c.save(); c.translate(cx, cy); c.rotate(t * (i % 2 ? 1 : -1)); c.beginPath(); c.arc(0, 0, r * .085, .3, TAU - .3); c.lineWidth = r * .02; c.strokeStyle = 'rgba(255,190,90,.6)'; c.stroke(); c.restore(); } c.restore();
    wedge(r * .7); c.fillStyle = '#FF8A2A'; c.fill();
    c.save(); wedge(r * .7); c.clip(); const R = rng(9); for (let i = 0; i < 70; i++) { const a = a0 + R() * Math.PI / 2, d = r * (.27 + R() * .41); circle(c, Math.cos(a) * d, Math.sin(a) * d, r * .007 + 1); c.fillStyle = 'rgba(255,240,190,.55)'; c.fill(); } c.restore();
    wedge(r * .25); const cg = c.createRadialGradient(0, 0, 0, 0, 0, r * .25); cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(.6, '#FFF3A0'); cg.addColorStop(1, '#FFC23A'); c.fillStyle = cg; c.fill();
    glow(c, 0, 0, r * .3, 'rgba(255,255,220,.6)');
    [r * .25, r * .7].forEach(rr => { c.beginPath(); c.arc(0, 0, rr, a0, a1); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); }); }
  c.restore();
}
// cutaway label anchors (screen coords) for a Sun drawn at x, y, r
const HOTS = ['repel', 'tunnel', 'step1', 'chain', 'walk', 'convect'];
function fgBokeh(t, id) {   // big blurred particles nearest the camera; plasma scenes get embers, space scenes get cool dust
  const hot = HOTS.includes(id); c.save();
  for (let i = 0; i < 12; i++) { const R = rng(4300 + i), r = 18 + R() * 46, sp = 18 + R() * 30, x = ((R() * (W + 400) - t * sp) % (W + 400) + W + 400) % (W + 400) - 200, y = ((R() * (H + 300) + Math.sin(t * .3 + i) * 40 - t * sp * .25) % (H + 300) + H + 300) % (H + 300) - 150;
    if (x > W * .2 && x < W * .8 && y > H * .2 && y < H * .8) continue;   // keep the centre (the subject) clear
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hot ? 'rgba(255,200,120,.28)' : 'rgba(190,200,255,.2)'); g.addColorStop(.7, hot ? 'rgba(255,150,80,.12)' : 'rgba(150,160,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.restore();
}
