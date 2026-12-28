// ---------- v2: THE RING OF LIGHT rebuilt: sunset drive (her hands shaking on the wheel), the bus pulls into the field (facing left, door by the camp),
// they get off, set the lanterns and build the fire, eat beans from tins, Theo stares into the fire and reaches for the radio, the Pale ring closes in,
// the pile-in and the key, the Pale at the front backing from the headlights, the ones at the back walking up to knock, backing from the brake lights, dawn ----------
const CB_FRONT = 1650, CB_REAR = CB_FRONT + BUS_L * .8, CB_DOOR = CB_REAR - BUS_DOOR * .8, FIRE = 860;
function ringBusX(S, t) { const L1 = lineIdx(S, 1), a = L1.start + .2, b = L1.start + 3.6, k = clamp((t - a) / (b - a)); return CB_REAR + (1 - (1 - Math.pow(1 - k, 2.2))) * 3000; }
const CAMP_L = [[-260, 1], [80, 1.2], [300, .9], [1250, 1.1], [1800, .9], [-520, .8]];
function knockT(S) { return wordT(S, /knocks on the back door/, 'knocks', .6); }
SETS.camp = { cx: 900, ground: () => 880, wideX: 1700, wideY: 580, wideZ: .52, spots: { reveal: [500, 640], shadows: [[-900, 760], [4300, 760]] },
  draw(c, t, cam, o) {
    const G = 880, dawn = o.dawn || 0, dusk = o.dusk || 0, dim = o.dim || 0, S = SC[sceneAt(t)];
    layer(c, cam, 0, () => { if (dawn > 0) { skyFor(c, 'night'); c.globalAlpha = dawn; skyFor(c, 'dawn', 1500, 560); c.globalAlpha = 1; } else if (dusk > 0) { skyFor(c, 'night'); c.globalAlpha = dusk; skyFor(c, 'dusk', 1300, 640); c.globalAlpha = 1; } else skyFor(c, 'night'); });
    const nt = 1 - Math.max(dawn, dusk * .7);
    layer(c, cam, .12, () => { c.fillStyle = mix('#7d8a9a', '#141a24', nt); c.beginPath(); c.moveTo(-2500, 800); for (let x = -2500; x < 7000; x += 60) c.lineTo(x, 600 - (ridge(x, 2, .7) + 1) * 70); c.lineTo(7000, 800); c.fill(); });
    layer(c, cam, .3, () => { c.fillStyle = mix('#7d8a7a', '#141a20', nt); c.beginPath(); c.moveTo(-2500, 800); for (let x = -2500; x < 7000; x += 60) c.lineTo(x, 660 - (ridge(x, 5, 1) + 1) * 40); c.lineTo(7000, 800); c.fill();
      tiles(0, 420, visRange(cam, .3), (n, x) => { if (hash(n, 1) < .55) { const tx = x + hash(n, 2) * 300; cap(c, tx, 700, tx, 640, 10, mix('#4a3a2a', '#0c0a08', nt)); circ(c, tx, 615, 40 + hash(n, 3) * 24); fl(c, mix('#4f7a3a', '#0e1812', nt)); } }); });
    layer(c, cam, .55, () => { c.fillStyle = mix('#6f8a5a', '#121a16', nt); c.fillRect(-2600, 690, 9000, 400); cap(c, -2600, 760, 7000, 760, 30, mix('#5a5c60', '#121418', nt)); c.fillStyle = mix('#e9d9a0', '#2a2820', nt); for (let x = -2600; x < 7000; x += 300) c.fillRect(x, 756, 120, 6); });
    layer(c, cam, 1, () => {
      c.fillStyle = mix('#6f9a4a', '#16221a', nt); c.fillRect(-3200, G - 40, 9600, 700);
      tiles(0, 110, visRange(cam, 1), (n, x) => { weeds(c, x + hash(n) * 60, G + 20 + (Math.abs(n) % 5) * 40, .8, n); if (hash(n, 4) < .12) { circ(c, x + 40, G + 30 + hash(n, 5) * 160, 6); fl(c, mix('#f4f2ea', '#3a3a40', nt)); } });
      if (dawn > .3) { c.strokeStyle = `rgba(60,80,40,${.5 * dawn})`; c.lineWidth = 16; ell(c, 1400, G + 60, 2700, 100); c.stroke(); }
      // the ring of Pale: behind the light's edge, closing in as the lanterns die; the front ones back off from the headlights; the back ones come to knock
      const rk = o.ring || 0, sh = o.shrink || 0, hd = o.head || 0, kn = o.knock || 0, br = o.brake || 0;
      if (rk > 0) { const R = rng(12); for (let i = 0; i < 56; i++) { const back = i % 3 === 0; let x = -3400 + i * 175 + R() * 70, y = back ? G - 40 : G + 10, pose = 'stand', alpha = clamp(rk * 2 - i * .015) * (1 - dawn), ph = 0, flip = x < 1700 ? 1 : -1;
          const lo = -900 + 500 * sh, hi = 4300 - 450 * sh; if (back) { y = G - 105 + sh * 30; } else if (x > -900 && x < 4300) continue; if (!back) if (x < -900) x += (lo + 900) * .9; else x -= (4300 - hi) * .9;
          if (hd > 0 && x < 1650 && x > -2400) { const k = clamp(hd * 1.3 - R() * .3); x -= 420 * eio(k); pose = k > 0 && k < 1 ? 'walk' : k >= 1 ? 'cover' : 'stand'; ph = -k * 8; }
          c.save(); c.globalAlpha = alpha; if (o.brakeK > 0 && x > 3000) { x += 900 * eio(o.brakeK); alpha *= 1 - clamp(o.brakeK * 1.3); pose = o.brakeK < 1 ? 'walk' : pose; ph = -t * 6; } paleFig(c, { x, y, s: back ? 230 + sh * 50 : 500, pose, ph, shade: true, seed: i, t, flip, headTilt: .1 }); c.restore(); } }
      if (kn > 0) for (let i = 0; i < 3; i++) { const tk = knockT(S), arrive = clamp((t - (tk - 2.6) - i * .3) / 2.2), back = eio(clamp(br * 1.2 - i * .1)), x = lerp(4500 + i * 160, CB_REAR + 40 + i * 120, eio(arrive)) + back * 900, hit = t - tk;
        const tap = hit > -0.1 && hit < 1.4 && i === 0 ? Math.max(0, Math.sin(clamp((hit % .42) / .42) * Math.PI)) : 0;
        c.save(); c.globalAlpha = clamp(arrive * 3) * (1 - clamp((back - .5) * 2)) * (1 - dawn); paleFig(c, { x, y: G + 4 + i * 8, s: 500, pose: arrive < 1 || back > 0 ? 'walk' : 'stand', ph: (x - 4500) / 60, shade: true, seed: 70 + i, t, flip: -1, reach: i === 0 && arrive >= 1 && back <= 0 ? [CB_REAR + 6 + tap * 10, G - 430 + tap * 30] : null, headTilt: -.05 }); c.restore(); }
      // lanterns (switched on one by one as they set the ring) and Theo's fire (grows from a spark)
      CAMP_L.forEach(([lx, k], i) => { const set = clamp((t - (o.lampT || 0) - i * .6) / .4), on = set * clamp(1 - dim * (1 + i * .25)) * (1 - dawn); if (set <= 0 && !(o.lampT === 0)) return; cap(c, lx, G + 10, lx, G - 40, 6, '#3a3a40'); rr(c, lx - 22, G - 90, 44, 56, 8); fl(c, '#3a3a40'); rr(c, lx - 14, G - 82, 28, 40, 4); fl(c, mix('#5a5040', '#ffd977', on)); if (on > .05) glow(c, lx, G - 60, 420 * k * (.6 + .4 * on), GL_AMBER, .45 * on); });
      const fk = o.fireK != null ? o.fireK : 1; if (fk > 0) { campfire(c, FIRE, G + 10, .35 + .65 * fk, t); glow(c, FIRE, G - 60, 700 * fk, GL_AMBER, .35 * (1 - dawn) * fk); } else { cap(c, FIRE - 60, G + 6, FIRE + 60, G - 6, 22, '#5a3a24'); cap(c, FIRE - 55, G - 6, FIRE + 55, G + 8, 22, '#6a4429'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ell(c, FIRE + Math.cos(a) * 78, G + 20 + Math.sin(a) * 10, 18, 12); fl(c, '#6a6e72'); } }
      // the radio on a crate by Theo; tins and the sausage
      rr(c, 980, G - 70, 120, 70, 6); fl(c, mix('#8a6a4a', '#2a2018', nt)); rr(c, 1010, G - 150, 60, 82, 10); fl(c, '#454a54'); cap(c, 1060, G - 150, 1075, G - 210, 5, '#3a3e46'); rr(c, 1020, G - 138, 40, 22, 4); fl(c, o.radioOn ? '#5be89a' : '#0e2a1e'); circ(c, 1040, G - 98, 8); fl(c, '#d9dce0');
      if (o.radioOn) glow(c, 1040, G - 120, 160, 'rgba(90,255,160,A)', .3);
      // the bus, parked facing left (toward the road), its door by the camp
      const bx = o.busX != null ? o.busX : CB_REAR; c.save(); c.translate(bx, G - 30); c.scale(-.8, .8); yellowBus(c, 0, 0, { t, head: hd, brake: br, night: nt * .8, cans: 4, door: o.busDoor || 0, crowd: o.crowd || [], dist: -bx, fl: true }); c.restore();
    });
  } };
SETX.ring = (o, S, set, t) => {
  const L = i => lineIdx(S, i);
  if (set === 'camp') { o.busX = ringBusX(S, t); o.busDoor = t > L(1).start + 3.4 ? 1 - clamp((t - lastIn(S) - .4) / .4) : 0; o.crowd = busCrowd(S, t, ['O', 'M', 'T', 'B']);
    o.dusk = 1 - clamp((t - L(1).start) / 30); o.lampT = L(3).start + 1.2; o.fireK = clamp((t - L(3).start - 3.2) / 2.5); o.ring = clamp((t - after(S, /It's out there/, .5)) / 2.5);
    o.dim = clamp((t - after(S, /begin to dim/)) / 8) * .85; if (t > after(S, /ring of light shrinks/)) o.dim = Math.max(o.dim, .85 + clamp((t - after(S, /ring of light shrinks/)) / 3) * .15);
    o.shrink = clamp((t - after(S, /ring of light shrinks/)) / 4); o.head = t > wordT(S, /turns the key/, 'headlights') ? clamp((t - wordT(S, /turns the key/, 'headlights')) / .4) : 0;
    o.knock = t > knockT(S) - 3.2 ? 1 : 0; o.brakeK = clamp((t - after(S, /stands on the brake/) - .5) / 3); o.brake = t > after(S, /stands on the brake/) && t < after(S, /sun comes up/) ? 1 : 0; o.dawn = clamp((t - after(S, /sun comes up/)) / 3); if (o.dawn > 0) { o.brake = 0; o.ring = 1 - o.dawn; o.knock = 0; }
    o.radioOn = t > L(14).start && t < L(32).start; }
  if (set === 'road') { o.tod = 'dusk'; o.sunX = 600; o.sunY = 640; o.dist = (t - S.start) * 1500; o.variant = 'fields'; }
};
function lastIn(S) { const D = DOORS.ring(S); let m = 0; for (const id in D.ev) for (const e of D.ev[id]) if (e[1] === 'in') m = Math.max(m, e[0]); return m || 1e9; }
DOORS.ring = S => { const ev = {}, t1 = lineIdx(S, 1).start + 3.9; [['O', 0], ['T', .4], ['M', .8], ['B', 1.1]].forEach(([id, d]) => ev[id] = [[t1 + d, 'out']]);
  for (const id of ['O', 'M', 'T', 'B']) { const g = (S.chars[id] || []).find(g => g.moving && Math.abs(g.x1 - CB_DOOR) < 5 && g.t0 > t1 + 2); if (g) ev[id].push([g.t1, 'in']); } return { x: CB_DOOR, rise: 64, ev }; };
CHOREO.ring = (q, S, si, t) => {
  const L = i => lineIdx(S, i);
  if (['M', 'T', 'O'].includes(q.id) && q.pose === 'sit' && t > L(5).start && t < L(11).start) { const ph = (t * .6 + q.id.charCodeAt(0)) % 3, up = ph < .5 ? Math.sin(ph / .5 * Math.PI) : 0;
    q.reachTo = [q.x + q.flip * (.16 + .02 * up) * q.s, q.y - (.38 + .16 * up) * q.s]; q.reachB = [q.x + q.flip * .19 * q.s, q.y - .32 * q.s];
    q.after = (c, q2) => { const h = HANDW[q2.id]; if (!h) return; rr(c, h.x - 16, h.y - 4, 32, 40, 4); fl(c, '#b8bcc0'); c.fillStyle = '#c8412d'; c.fillRect(h.x - 16, h.y + 8, 32, 14); }; }
  if (q.id === 'T' && t > L(11).start && t < L(14).start) q.face = { look: [.4, .9], eye: 'half', mouth: 'flat' };
  if (q.id === 'T' && t > L(18).start && t < L(18).end + .3) { const k = eio(clamp((t - L(18).start) / 1.4)); q.reachTo = [lerp(q.x - 120, 1060, k), lerp(q.y - 380, 880 - 120, k) + (k >= 1 ? Math.sin(t * 30) * 3 : 0)]; }
  if (q.id === 'O' && t > L(0).start && t < L(1).start) q.shake = 1;
};
const _busOutside6 = busOutside;
busOutside = function (S, t) { if (S.id === 'ring') { const L1 = lineIdx(S, 1); if (t < L1.start) return { tod: 'dusk', variant: 'fields', dist: (t - S.start) * 1500, speed: 1, shakeHands: 1, sunX: 600, sunY: 640 };
  const kT = wordT(S, /turns the key/, 'turns'), hT = wordT(S, /turns the key/, 'headlights'); return { outside: 'camp', tod: 'night', speed: 0, dawn: clamp((t - after(S, /sun comes up/) + 1) / 3), brake: t > after(S, /stands on the brake/) && t < after(S, /sun comes up/) ? 1 : 0, key: t > kT - .3 && t < hT + .4 ? 1 : 0, dash: t > kT ? (t < hT ? (Math.sin(t * 40) > 0 ? .5 : .1) : 1) : 0 }; }
  return _busOutside6(S, t); };
FULLBOX.ring = (S, t) => setAt(S, t) === 'camp' && t > lineIdx(S, 5).start - .5 && t < lineIdx(S, 11).start;
// the key: Mrs. Okafor's hand goes to the ignition while the dash flickers
const _drawBusInt6 = drawBusInt;
drawBusInt = function (c, sh, t) { _drawBusInt6(c, sh, t); };

// the radio insert at the camp: Theo's hand reaches for the knob... and stops just short
const _drawInsert6 = drawInsert;
drawInsert = function (c, name, lt, t, o) { _drawInsert6(c, name, lt, t, o); const S = SC[sceneAt(t)]; if (name !== 'radio2' || S.id !== 'ring') return; const L = lineIdx(S, 18); if (t < L.start - .1 || t > L.end + .5) return;
  const k = eio(clamp((t - L.start) / 1.6)), hx = lerp(2100, 1150, k) + (k >= 1 ? Math.sin(t * 28) * 4 : 0), hy = lerp(760, 520, k);
  c.setTransform(SS, 0, 0, SS, 0, 0); cap(c, 2300, 900, hx + 60, hy + 40, 90, '#737982'); cap(c, hx + 70, hy + 46, hx, hy, 70, '#eee3d0'); for (let f = 0; f < 4; f++) cap(c, hx, hy - 10 + f * 16, hx - 50 + f * 4, hy - 20 + f * 18, 18, '#eee3d0'); circ(c, hx + 20, hy + 6, 10); fl(c, 'rgba(196,66,63,.75)'); };
// v3: at the campfire Mrs. Okafor puts her cane down: it lies on the grass beside her while she sits
{ const _ch = CHOREO.ring; CHOREO.ring = (q, S, si, t) => { _ch(q, S, si, t); if (q.id === 'O' && q.pose === 'sit') q.cane = false; }; }
{ const _b = BEFORE.ring; BEFORE.ring = (c, S, set, t, list) => { if (_b) _b(c, S, set, t, list); if (set !== 'camp') return; const q = list.find(p => p.id === 'O' && p.pose === 'sit'); if (!q) return;
  const s = q.s || SZ.O, x0 = q.x - (q.flip || 1) * .34 * s, G = q.y; c.save(); c.lineCap = 'round'; c.lineWidth = .028 * s; c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(x0, G + 4); c.lineTo(x0 + q.flip * .5 * s, G + 4); c.stroke();
  c.strokeStyle = '#6a4a30'; c.beginPath(); c.moveTo(x0, G - .014 * s); c.lineTo(x0 + q.flip * .46 * s, G - .014 * s); c.quadraticCurveTo(x0 + q.flip * .54 * s, G - .02 * s, x0 + q.flip * .53 * s, G - .08 * s); c.stroke(); c.restore(); }; }
