// Part 14: "The Chimney". Loaded after part2.js .. part13.js.
const SHAFT_L = 380, SHAFT_R = 700, TOP_Y = -2400;
// the chimney in world coordinates (floor at 1640, opening at TOP_Y); cam = how far the camera has risen
function chimney(lt, cam, light = 0) {
  let s = `<g transform="translate(0 ${cam})">`;
  for (let k = 0; k < 3; k++) {
    const y0 = 1640 - (k + 1) * 1400;
    s += `<g transform="translate(0 ${y0})">${rockBlobs(141 + k, 40, -40, SHAFT_L, 0, 1400, ['#3A3530', '#4A443E', '#2E2A26'], 30, 100)}${rockBlobs(151 + k, 40, SHAFT_R, 1120, 0, 1400, ['#3A3530', '#4A443E', '#2E2A26'], 30, 100)}</g>`;
  }
  s += `<rect x="${SHAFT_L}" y="${TOP_Y}" width="${SHAFT_R - SHAFT_L}" height="${1640 - TOP_Y + 300}" fill="#15110E"/>`;
  for (let i = 0; i < 40; i++) s += `<ellipse cx="${SHAFT_L + 40 + 240 * hash(i + 50)}" cy="${1640 - 4000 * hash(i + 60)}" rx="${20 + 30 * hash(i)}" ry="${14 + 20 * hash(i + 1)}" fill="#201B17"/>`;
  let dl = `M${SHAFT_L} 1700`, dr = `M${SHAFT_R} 1700`;
  for (let y = 1640; y > TOP_Y; y -= 120) { dl += ` L${SHAFT_L + 18 * (hash(y) - .5)} ${y}`; dr += ` L${SHAFT_R + 18 * (hash(y + 1) - .5)} ${y}`; }
  s += `<path d="${dl}" stroke="${K}" stroke-width="9" fill="none"/><path d="${dr}" stroke="${K}" stroke-width="9" fill="none"/>`;
  s += `<rect x="0" y="1640" width="1080" height="400" fill="#3B2F25"/>`;
  s += `<ellipse cx="540" cy="${TOP_Y}" rx="200" ry="70" fill="#DDE3E6" opacity="${.5 + .5 * light}"/>`;
  s += `<path d="M380 ${TOP_Y} L700 ${TOP_Y} L760 ${TOP_Y + 1600} L320 ${TOP_Y + 1600}Z" fill="#E6ECEE" opacity="${.08 + .12 * light}" filter="url(#blur30)"/>`;
  return s + `</g>`;
}
// Biscuit's head poking out of Mitts's hoodie
function biscuitPeek(o) {
  const s = o.s || 1, x = o.x + (500 - 465) * s, y = o.y + (520 - 892) * s;
  return `<g transform="translate(${x} ${y}) scale(${s * .9})"><circle cx="0" cy="0" r="38" fill="${BF}" stroke="${K}" stroke-width="6"/><ellipse cx="32" cy="12" rx="20" ry="15" fill="#EBCB9E" stroke="${K}" stroke-width="5"/><ellipse cx="48" cy="6" rx="7" ry="6" fill="${K}"/><circle cx="12" cy="-10" r="6" fill="${K}"/><path d="M-12 -32 Q-40 -36 -40 -6 Q-38 12 -24 14 Q-22 -10 -12 -32Z" fill="${BD}" stroke="${K}" stroke-width="5"/></g>`;
}
function climber(x, y, lt, o = {}) {
  const sway = Math.sin(lt * 3) * 4;
  const M = { x: x + sway, y, s: .8, t: lt, dusty: true, eyes: o.eyes || 'wide', mouth: o.mouth || 'flat', tilt: o.tilt || -8 };
  let s = mittsB(M) + biscuitPeek(M);
  if (o.reachUp) s += thick(`M${x + 30} ${y - 380} L${x + 70} ${y - 560}`, 20, JK) + mitten(x + 70, y - 566, -80, .85);
  return s;
}
const lightOver = (cam, a) => greenDark(0, glowHole(540, TOP_Y + cam, 900, .4) + glowHole(540, 1300, 600, .5), a);

Object.assign(SCENE, {
  recap(lt, sc) {
    const cL = capWith(sc, 'grey light');
    const s = cL && lt > cL.start
      ? hush(() => SCENE.crack(6 + lt * .3, { caps: [{ text: 'grey light', start: 1, end: 2 }, { text: 'tail', start: 3, end: 4 }] }))
      : hush(() => SCENE.pull(6, { caps: [{ text: 'heaves', start: 3, end: 4 }], tip: '' }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title14: titleCard(14, 'THE CHIMNEY', lt => chimney(lt, 900, .3) + lightOver(900, .9) + dimA(.25)),
  shaft(lt, sc) {
    const up = ease(clamp(lt / 3.5)) * (1 - ease(clamp((lt - 5.5) / 2))), cam = up * 3200;
    let s = chimney(lt, cam, .4) + `<g transform="translate(0 ${cam})">` + strangerW(600, 1640, .95, { face: -1 }) + mittsB({ x: 450, y: 1640, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'o', tilt: -20 }) + dog({ x: 330, y: 1640, s: .7, t: lt, dusty: true, headTilt: -20 }) + `</g>`;
    return s + lightOver(cam, .9) + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  zip(lt, sc) {
    const z = ease(clamp((lt - .6) / .8));
    let s = chimney(lt, 0, .4) + strangerW(620, 1640, .95, { face: -1 });
    const M = { x: 450, y: 1640, s: .8, t: lt, dusty: true, eyes: 'dot', mouth: z > .9 ? 'smile' : 'flat' };
    s += mittsB(M) + (z > .5 ? biscuitPeek(M) : dog({ x: 330, y: 1640, s: .7, t: lt, dusty: true }));
    return zoomAt(470, 1300, 2.2, s + lightOver(0, .85)) + partTag() + battery(0, 1) + caption(sc, lt, 600);
  },
  climb(lt, sc) {
    const h = lt * 70, cam = Math.max(0, h * .9);
    let s = chimney(lt, cam, .5) + `<g transform="translate(0 ${cam})">` + strangerW(600, 1640 - 380 - h * 1.1, .95, { face: -1, reach: .5 }) + climber(470, 1640 - h, lt) + `</g>`;
    return s + lightOver(cam, .85) + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 900);
  },
  higher(lt, sc) {
    const h = 690 + lt * 120, cam = h * .9;
    let s = chimney(lt, cam, .6) + `<g transform="translate(0 ${cam})">` + strangerW(600, 1640 - 380 - h * 1.1, .95, { face: -1, reach: .5 }) + climber(470, 1640 - h, lt, { eyes: 'worried', mouth: 'frown' }) + `</g>`;
    return s + lightOver(cam, .8) + partTag() + battery(0, 1) + caption(sc, lt, 900);
  },
  smell(lt, sc) {
    const h = 1530 + lt * 90, cam = h * .9;
    let s = chimney(lt, cam, .8) + `<g transform="translate(0 ${cam})">` + strangerW(600, Math.max(TOP_Y + 200, 1640 - 380 - h * 1.1), .95, { face: -1, reach: .5 }) + climber(470, 1640 - h, lt, { eyes: 'wide', mouth: 'smile', tilt: -20 }) + `</g>`;
    for (let i = 0; i < 30; i++) { const p = (lt * .9 + hash(i)) % 1; s += `<path d="M${400 + 280 * hash(i + 2)} ${p * 1920} l-3 30" stroke="#DDE6EC" stroke-width="3" opacity=".6"/>`; }
    return s + lightOver(cam, .7) + partTag() + battery(0, 1) + caption(sc, lt, 900);
  },
  break(lt, sc) {
    const cB = capWith(sc, 'breaks'), cR = capWith(sc, 'reaches'), broke = cB && lt > cB.start;
    const h = 2240 - (broke ? 90 * ease(clamp((lt - cB.start) / .3)) : 0), cam = 2240 * .9;
    const shake = broke && lt - cB.start < .6 ? Math.sin(lt * 70) * 8 : 0;
    let s = `<g transform="translate(${shake} 0)">` + chimney(lt, cam, .9) + `<g transform="translate(0 ${cam})">`;
    if (!cR || lt < cR.start) s += strangerW(600, TOP_Y + 200 - 200 * clamp(lt / 1.5), .95, { face: -1 });
    s += climber(470, 1640 - h, lt, { reachUp: cR && lt > cR.start, eyes: broke ? 'wide' : 'dot', mouth: broke ? 'o' : 'flat', tilt: -15 });
    if (broke) for (let i = 0; i < 6; i++) { const p = clamp((lt - cB.start - i * .08) / 1.2); s += `<circle cx="${560 + 30 * hash(i)}" cy="${1640 - 2240 - 560 + p * p * 1600}" r="${8 + 6 * hash(i + 3)}" fill="#6E625A" stroke="${K}" stroke-width="3"/>`; }
    s += `</g></g>`;
    return s + lightOver(cam, .7) + partTag() + battery(0, 1) + caption(sc, lt, 900);
  },
});
