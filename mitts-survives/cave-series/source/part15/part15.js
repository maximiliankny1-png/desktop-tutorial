// Part 15: "Daylight" (series finale). Loaded after part2.js .. part14.js.
const HOLE = [300, 1690];
function outside(lt, o = {}) {
  let s = hill(lt);
  s += `<ellipse cx="${HOLE[0]}" cy="${HOLE[1]}" rx="110" ry="30" fill="#120E0C" stroke="${K}" stroke-width="6"/>`;
  if (o.chars) s += o.chars;
  s += rain(lt, 2000, '#DDE6EC', .7);
  return s;
}
// the city below, with pale shapes moving in the streets
function cityBelow(lt, zoom) {
  let s = bgCity(0, zoom);
  for (let i = 0; i < 9; i++) {
    const x = 120 + ((i * 113 + lt * (12 + 6 * (i % 3))) % 840), y = 1380 + 140 * hash(i + 3);
    const sc = .14 + .05 * hash(i), b = Math.sin(lt * 3 + i) * 3;
    s += `<g transform="translate(${x} ${y + b}) scale(${sc})" opacity="${.5 + .3 * clamp(lt - 1)}"><path d="M0 -300 L2 -150 L-30 0 M2 -150 L30 0 M0 -290 L-50 -200 M0 -290 L48 -210" stroke="#2A2A2A" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="4" cy="-380" r="72" fill="#D9D5CC" stroke="#2A2A2A" stroke-width="10"/></g>`;
  }
  return s;
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const s = hush(() => SCENE.break(5.8 + lt * .4, { caps: [{ text: 'reaches', start: 1, end: 2 }, { text: 'breaks', start: 4.5, end: 5 }] }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title15: titleCard(15, 'DAYLIGHT', lt => outside(lt) + dimA(.15)),
  catch(lt, sc) {
    const cP = capWith(sc, 'Theo pulls'), up = cP ? ease(clamp((lt - cP.start) / 2.5)) : 0;
    const cam = 2240 * .9 + up * 300, h = 2150 + up * 350;
    let s = chimney(lt, cam, 1) + `<g transform="translate(0 ${cam})">`;
    s += `<g transform="translate(560 ${TOP_Y + 60}) scale(1 -1)">${strangerW(0, 0, .95, { face: -1 })}</g>`;
    s += thick(`M560 ${TOP_Y + 200} L540 ${1640 - h - 560}`, 13, K, 0) + climber(470, 1640 - h, lt, { reachUp: true, eyes: 'wide', mouth: up > .5 ? 'smile' : 'o', tilt: -15 }) + `</g>`;
    return s + lightOver(cam, .45) + partTag() + battery(0, 1) + caption(sc, lt, 900);
  },
  out(lt, sc) {
    const cD = capWith(sc, 'Daylight'), flash = cD ? Math.max(0, 1 - Math.abs(lt - cD.start - .2) * 2) : 0;
    const crawl = ease(clamp(lt / 1.6));
    const chars = `<g transform="translate(${lerp(560, 700, crawl)} ${1640 - 30}) rotate(-90)">${mittsB({ x: 0, y: 0, s: .8, t: lt, dusty: true, eyes: lt > 1.6 ? 'dot' : 'shut', mouth: lt > 3 ? 'smile' : 'o' })}</g>` + biscuitPeek({ x: lerp(320, 520, crawl) - 310, y: 1640 - 30 + 360, s: .8 }).replace('<g transform', '<g opacity="0" transform');
    let s = outside(lt, { chars });
    s += `<rect width="1080" height="1920" fill="#fff" opacity="${(flash * .7).toFixed(2)}"/>`;
    return s + partTag() + caption(sc, lt, 860);
  },
  sky(lt, sc) {
    const cB = capWith(sc, 'Biscuit'), run = cB && lt > cB.start;
    const ang = (lt - (cB ? cB.start : 0)) * 2.4, dx = 480 + 220 * Math.cos(ang), face = Math.sin(ang) > 0 ? -1 : 1;
    let chars = `<g transform="translate(700 1610) rotate(-90)">${mittsB({ x: 0, y: 0, s: .8, t: lt, dusty: true, eyes: 'shut', mouth: 'smile' })}</g>`;
    if (run) chars += dog({ x: dx, y: 1660 + 20 * Math.sin(ang), s: .78, t: lt, walk: 1, phase: lt * 12, face, tongue: true, wagSpeed: 25 });
    return zoomAt(480, 1500, 1.3, outside(lt, { chars })) + partTag() + tipBox(sc.tip, lt) + caption(sc, lt, 900);
  },
  free(lt, sc) {
    const chars = dog({ x: 360, y: 1660, s: .78, t: lt, tongue: true, wagSpeed: 22 }) + mittsB({ x: 520, y: 1660, s: .8, t: lt, dusty: true, eyes: 'dot', mouth: 'smile', wind: .4 });
    return outside(lt, { chars }) + partTag() + caption(sc, lt, 860);
  },
  thanks(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)], cL = capWith(sc, 'looks down'), look = cL && lt > cL.start;
    const chars = dog({ x: 600, y: 1660, s: .78, t: lt, face: -1, wagSpeed: 6 }) + mittsB({ x: 470, y: 1660, s: .8, t: lt, dusty: true, eyes: 'dot', mouth: look ? 'flat' : 'smile' }) + strangerW(250, 1670, .95, { face: look ? -1 : 1, mouth: cur && cur.who && lt < cur.end, t: lt });
    return zoomAt(420, 1450, 1.45, outside(lt, { chars })) + partTag() + caption(sc, lt, 760);
  },
  city(lt, sc) {
    const z = 1 + lt * .03;
    let s = cityBelow(lt, z);
    s += `<path d="M-20 1700 Q540 1640 1100 1700 V1940 H-20Z" fill="#5E8F48" stroke="${K}" stroke-width="6"/>`;
    s += `<g opacity=".95">` + mittsB({ x: 600, y: 1760, s: .75, t: lt, dusty: true, eyes: 'wide', mouth: 'flat', face: -1 }) + dog({ x: 720, y: 1760, s: .7, t: lt, face: -1, growl: lt > 3, wagSpeed: .001 }) + strangerW(420, 1765, .9, { face: -1 }) + `</g>`;
    s += rain(lt, 2000, '#DDE6EC', .5);
    if (lt > sc.caps[sc.caps.length - 1].end + .3) s += dimA(clamp((lt - sc.caps[sc.caps.length - 1].end - .3) / 1.4) * .85);
    return s + partTag() + caption(sc, lt, 760);
  },
});

// series finale end card
const _endP14 = SCENE.end;
SCENE.end = function (lt, sc) {
  if (TL.part !== 15) return _endP14(lt, sc);
  const a = ease(clamp(lt * 2)), b = ease(clamp((lt - .6) * 2));
  let s = `<rect width="1080" height="1920" fill="#000"/><g opacity="${a}">`;
  s += `<text x="540" y="520" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
  s += `<text x="540" y="680" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">THE END</text></g>`;
  s += `<g opacity="${b}" transform="translate(0 ${(1 - b) * 40})"><rect x="190" y="780" width="700" height="150" rx="30" fill="#E03A3E" stroke="#fff" stroke-width="8"/><text x="540" y="878" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="56" fill="#fff">NEW STORY SOON</text>`;
  s += `<text x="540" y="1020" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="46" fill="#F2C62E">Follow so you don't miss it</text>`;
  s += mitten(470, 1640, 0, 1.6) + `</g>`;
  return s + caption(sc, lt, 1300);
};
// the clock stops once they're out
const _clockP14 = clockState;
clockState = function (t) {
  if (TL.part !== 15) return _clockP14(t);
  const S = {}; for (const x of TL.scenes) S[x.id] = x;
  if (t >= S.out.start && t < S.end.start) {
    const e = 967 * 60 + (S.out.start - S.catch.start) * 20;
    return { label: 'ESCAPED', value: `${pad(e / 3600)}:${pad(e / 60 % 60)}:${pad(e % 60)}`, sec: e, red: false };
  }
  return _clockP14(t);
};
