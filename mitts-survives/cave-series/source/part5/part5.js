// Part 5: "The Squeeze". Loaded after part2.js, part3.js and part4.js.
const hush = f => { const c = caption, t = tipBox; caption = () => ''; tipBox = () => ''; const s = f(); caption = c; tipBox = t; return s; };
const SLIT = { x: 640, top: 1508, floor: 1640 };

// the rock wall in cross-section: solid above, a low slit at the floor running off to the right
function wallBack(pan = 0) {
  let s = tunnelBg(pan);
  s += `<rect x="${SLIT.x}" y="${SLIT.top}" width="${1100 - SLIT.x}" height="${SLIT.floor - SLIT.top}" fill="#0E0B09"/>`;
  return s;
}
function wallFront() {
  let d = `M${SLIT.x + 40} -10 `;
  for (let y = 0; y <= SLIT.top; y += 90) d += `L${SLIT.x + 30 * hash(y) - 10} ${y} `;
  d += `L${SLIT.x} ${SLIT.top} L1100 ${SLIT.top} L1100 -10Z`;
  let s = `<path d="${d}" fill="#5E5044" stroke="${K}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<path d="M${SLIT.x + 80} 400 q120 60 260 0 M${SLIT.x + 60} 900 q160 40 300 -20 M${SLIT.x + 120} 1300 q100 30 220 0" stroke="#2A221C" stroke-width="8" fill="none"/>`;
  s += `<path d="M${SLIT.x} ${SLIT.top} H1100" stroke="${K}" stroke-width="8"/>`;
  return s;
}
function torch(x, y, a) {
  return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-30" y="-13" width="58" height="26" rx="6" fill="#3A3A40" stroke="${K}" stroke-width="5"/><rect x="24" y="-18" width="16" height="36" rx="4" fill="#5A5A62" stroke="${K}" stroke-width="5"/></g>`;
}
// Mitts lying prone, head to the right (feet at px, belly on the floor)
function prone(px, o = {}) {
  const s = .7, py = SLIT.floor - 64 + (o.dy || 0);
  return `<g transform="translate(${px} ${py}) rotate(90)">${mitts({ x: 0, y: 0, s, t: o.t || 0, dusty: true, eyes: o.eyes || 'wide', mouth: o.mouth || 'flat', tilt: -70 })}</g>`;
}
const headX = px => px + 530 * .7;

Object.assign(SCENE, {
  recap(lt, sc) {
    const cB = capWith(sc, 'Biscuit');
    let s = cB && lt > cB.start
      ? hush(() => SCENE.lapping(2 + (lt - cB.start) * .3, { caps: [{ text: 'Lapping', start: 0, end: .5 }, { text: 'Biscuit is', start: .5, end: 1 }] }))
      : hush(() => SCENE.drip(1 + lt, { caps: [], tip: '' }));
    s += `<rect width="1080" height="1920" fill="#3A2A18" opacity=".22"/>`;
    s += `<text x="540" y="470" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#F2C62E" letter-spacing="6" stroke="#000" stroke-width="8" paint-order="stroke">PREVIOUSLY</text>`;
    return s + caption(sc, lt, 900);
  },
  title5(lt) {
    const pop = ease(clamp(lt * 3)), z = 1 + lt * .02;
    let s = `<g transform="translate(540 960) scale(${z}) translate(-540 -960)">` + wallBack() + wallFront() + `</g>`;
    s += darkA(.92, 1, [300, 1950], [SLIT.x + 100, SLIT.floor - 60], 0);
    s += `<g transform="translate(540 820) scale(${.6 + .4 * pop}) translate(-540 -820)" opacity="${pop}">`;
    s += `<text x="540" y="640" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
    s += `<text x="540" y="800" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">PART 5</text>`;
    s += `<text x="540" y="930" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="96" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">THE SQUEEZE</text></g>`;
    return s;
  },
  check(lt, sc) {
    const cE = capWith(sc, 'close eye'), z = 1.7;
    const M = { x: 330, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: cE && lt > cE.start ? 'worried' : 'dot', mouth: lt > capWith(sc, 'Wagging').start ? 'smile' : 'flat' };
    let s = `<g transform="translate(470 1500) scale(${z}) translate(-470 -1500)">` + tunnelBg(600);
    s += dog({ x: 600, y: 1640, s: .78, t: lt, dusty: true, face: -1, tongue: lt > capWith(sc, 'Wagging').start, wagSpeed: 16, headTilt: Math.sin(lt * 2) * 6 });
    s += mitts(M) + darkA(.8, 1, lensPos(M), [700, 1540], 340) + `</g>`;
    return s + partTag() + battery(.07, 1) + caption(sc, lt, 820);
  },
  wall(lt, sc) {
    const cG = capWith(sc, 'gap'), walk = clamp(lt / 3), ph = lt * 6.5;
    const x = lerp(-80, 330, walk), u = cG ? ease(clamp((lt - cG.start) / .8)) : 0;
    const M = { x, y: 1640, s: .8, flash: true, walk: walk < 1 ? 1 : 0, phase: ph, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
    let s = wallBack(walk * 300) + dog({ x: x - 150, y: 1640, s: .78, walk: walk < 1 ? 1 : 0, phase: ph * 1.3, t: lt, dusty: true }) + mitts(M) + wallFront();
    s += darkA(.8, 1, lensPos(M), [lerp(SLIT.x + 60, SLIT.x + 120, u), lerp(900, SLIT.floor - 60, u)], 340);
    return s + partTag() + battery(.07, 1) + caption(sc, lt, 860);
  },
  air(lt, sc) {
    const z = 1.45;
    const M = { x: 330, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: 'wide', mouth: 'smile', wind: .4 };
    let s = `<g transform="translate(${SLIT.x} ${SLIT.floor - 80}) scale(${z}) translate(-${SLIT.x} -${SLIT.floor - 80})">` + wallBack(300);
    for (let i = 0; i < 18; i++) {
      const p = ((lt * .35 + hash(i)) % 1), y = SLIT.floor - 30 - 260 * hash(i + 7) * (1 - p) - 20 * Math.sin(p * 9 + i);
      s += `<circle cx="${lerp(150, 1100, p)}" cy="${y}" r="${3 + 3 * hash(i + 3)}" fill="#EDE3CC" opacity="${.55 * Math.sin(p * Math.PI)}"/>`;
    }
    s += dog({ x: 180, y: 1640, s: .78, t: lt, dusty: true, headTilt: -10 }) + mitts(M) + wallFront();
    s += darkA(.8, 1, lensPos(M), [SLIT.x + 160, SLIT.floor - 60], 340) + `</g>`;
    return s + partTag() + battery(.07, 1) + caption(sc, lt, 820);
  },
  through(lt, sc) {
    const cT = capWith(sc, 'turn'), dx = lerp(450, 1250, clamp((lt - .3) / 1.8));
    const crawl = cT && lt > cT.start + .3, u = crawl ? ease(clamp((lt - cT.start - .3) / 1.2)) : 0;
    let s = wallBack(300) + dog({ x: dx, y: 1640, s: .74, walk: dx < 1250 ? 1 : 0, phase: lt * 10, t: lt, dusty: true });
    let O, T;
    if (!crawl) {
      const M = { x: 330, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
      s += mitts(M); O = lensPos(M); T = [Math.min(dx, 1000), SLIT.floor - 60];
    } else {
      const px = lerp(80, 300, u);
      s += prone(px, { t: lt }) + torch(headX(px) + 70, SLIT.floor - 20, 0); O = [headX(px) + 110, SLIT.floor - 20]; T = [O[0] + 400, O[1] - 20];
    }
    s += wallFront() + darkA(.8, 1, O, T, 340);
    return s + partTag() + battery(.07, 1) + caption(sc, lt, 860);
  },
  stuck(lt, sc) {
    const cT = capWith(sc, 'Okay.'), panic = cT && lt > cT.start;
    const px = 410, wig = Math.sin(lt * (panic ? 14 : 6)) * (panic ? 3 : 1.5), z = panic ? 2.6 : 1.9;
    const hx = headX(px);
    let s = `<g transform="translate(${hx - 60} ${SLIT.floor - 70}) scale(${z}) translate(-${hx - 60} -${SLIT.floor - 70})">` + wallBack(300);
    s += prone(px + wig, { t: lt, eyes: panic ? (Math.floor(lt * 2.4) % 2 ? 'wide' : 'worried') : 'wide', mouth: panic ? 'o' : 'frown' });
    s += torch(hx + 70, SLIT.floor - 20, 0) + wallFront();
    s += darkA(.8, 1, [hx + 110, SLIT.floor - 20], [hx + 500, SLIT.floor - 40], 300) + `</g>`;
    return s + partTag() + battery(.07, 1) + caption(sc, lt, 760);
  },
  breathe(lt, sc) {
    const cA = capWith(sc, 'Arms'), u = cA ? clamp((lt - cA.start) / 3) : 0;
    const px = 410 + 90 * u - 6 * Math.abs(Math.sin(u * 12)), hx = headX(px), z = 1.9;
    let s = `<g transform="translate(${hx - 60} ${SLIT.floor - 70}) scale(${z}) translate(-${hx - 60} -${SLIT.floor - 70})">` + wallBack(300);
    s += prone(px, { t: lt, eyes: lt < (cA ? cA.start : 9) ? 'shut' : 'dot', mouth: 'flat' });
    s += torch(hx + 70, SLIT.floor - 20, 0) + wallFront();
    s += darkA(.8, 1, [hx + 110, SLIT.floor - 20], [hx + 500, SLIT.floor - 40], 300) + `</g>`;
    return s + partTag() + battery(.07, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 860);
  },
  roll(lt, sc) {
    const cS = capWith(sc, 'slips'), cR = capWith(sc, 'rolls'), cF = capWith(sc, 'flicker'), cP = capWith(sc, 'Six');
    const px = 500, hx = headX(px), z = 1.5;
    const r = cS ? clamp((lt - cS.start - .8) / 2.6) : 0, ang = r * 900;
    const tx = hx + 70 + r * 330, ty = SLIT.floor - 20 + r * 14;
    const a = ang * Math.PI / 180, O = [tx + Math.cos(a) * 40, ty + Math.sin(a) * 40], T = [O[0] + Math.cos(a) * 400, O[1] + Math.sin(a) * 400];
    const f = cF ? lt - cF.start : -1, on = f < 0 ? 1 : [1, 0, 1, .3, 1, 0, .6, 0, 1, 0][Math.floor(f * 7) % 10];
    let s = `<g transform="translate(${hx} ${SLIT.floor - 70}) scale(${z}) translate(-${hx} -${SLIT.floor - 70})">` + wallBack(300);
    s += prone(px, { t: lt, eyes: r > 0 ? 'wide' : 'dot', mouth: r > 0 ? 'o' : 'flat' });
    if (r > 0 && r < .4) s += thick(`M${hx - 20} ${SLIT.floor - 30} L${hx + 90 + r * 120} ${SLIT.floor - 22}`, 20, JK) + mitten(hx + 100 + r * 120, SLIT.floor - 22, 0, .75);
    s += torch(tx, ty, ang) + wallFront();
    s += darkA(.85, on, O, T, on ? 260 : 0) + `</g>`;
    const pct = cP && lt > cP.start ? .06 : .07, blink = cP && lt > cP.start && Math.floor(lt * 4) % 2;
    return s + partTag() + (blink ? '' : battery(pct, 1)) + caption(sc, lt, 860);
  },
});
