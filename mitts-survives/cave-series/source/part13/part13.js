// Part 13: "Theo Again" (SAVE path). Loaded after part2.js .. part12.js. Reuses the flood ledge from part12.js.
// Mitts lying face-down on the ledge, head toward the water (left)
function proneLedge(lt, o = {}) {
  return `<g transform="translate(0 ${LEDGE_Y - 1640}) translate(1080 0) scale(-1 1)">${prone(-71, { t: lt, eyes: o.eyes || 'wide', mouth: o.mouth || 'flat' })}</g>`;
}
function theoSwim(x, y, lt, o = {}) {
  let g = `<path d="M-20 -60 L-90 -10 M20 -60 L${o.reach ? 60 : 70} ${o.reach ? -170 : -110}" stroke="${K}" stroke-width="13" stroke-linecap="round"/>`;
  g += `<circle cx="0" cy="-110" r="64" fill="#D9D5CC" stroke="${K}" stroke-width="7"/><circle cx="36" cy="-116" r="8" fill="${K}"/>`;
  return `<g transform="translate(${x} ${y + Math.sin(lt * 2.4) * 10})">${g}</g>`;
}
function theoLying(x, y) {
  return `<g transform="translate(${x} ${y}) rotate(-90)">${strangerW(0, 0, 1.0, { face: 1 })}</g>`;
}
function ceilingCrack(lt, a = 1) {
  let s = `<path d="M470 -10 L520 120 L490 220 L560 330 L530 420 L590 520 L620 -10Z" fill="#DDE3E6" opacity="${.9 * a}"/>`;
  s += `<path d="M470 520 L760 2000 L240 2000Z" fill="#E6ECEE" opacity="${.12 * a * (.8 + .2 * Math.sin(lt * 2))}" filter="url(#blur30)"/>`;
  return s;
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)]?.text || '';
    if (cur.startsWith('You voted')) return stamp(sc, lt);
    const s = /Theo|screamed|stole/.test(cur)
      ? hush(() => SCENE.help(3.5 + lt * .2, { caps: [{ text: "It's Theo", start: 3, end: 4 }, { text: 'x', start: 4, end: 9 }] }))
      : hush(() => SCENE.rise(3 + lt, { caps: [], dur: 8 }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title13: titleCard(13, 'THEO AGAIN', lt => flood(lt, LEDGE_Y + 22, { front: theoSwim(600, LEDGE_Y + 40, lt) }) + dimA(.25)),
  reach(lt, sc) {
    const cG = capWith(sc, 'growls'), g = cG && lt > cG.start;
    const arm = ease(clamp((lt - 1.4) / 1.2));
    let chars = proneLedge(lt) + dog({ x: 960, y: LEDGE_Y, s: .78, t: lt, dusty: true, face: -1, growl: g, wagSpeed: .001 });
    let front = theoSwim(600, LEDGE_Y + 40, lt, { reach: true });
    front += thick(`M760 ${LEDGE_Y - 40} L${lerp(760, 690, arm)} ${lerp(LEDGE_Y - 40, LEDGE_Y + 30, arm)}`, 20, JK) + mitten(lerp(760, 690, arm), lerp(LEDGE_Y - 40, LEDGE_Y + 34, arm), 110, .8);
    return zoomAt(760, LEDGE_Y, 1.5, flood(lt, LEDGE_Y + 22, { chars, front, lx: 760, ly: LEDGE_Y })) + partTag() + battery(0, 1) + caption(sc, lt, 760);
  },
  pull(lt, sc) {
    const cO = capWith(sc, 'Okay.'), cH = capWith(sc, 'heaves'), panic = cO && lt > cO.start && (!cH || lt < cH.start);
    const up = cH ? ease(clamp((lt - cH.start - .3) / 1.4)) : 0, strain = Math.sin(lt * 30) * 3;
    let chars = proneLedge(lt, { eyes: panic ? (Math.floor(lt * 2.2) % 2 ? 'wide' : 'worried') : 'wide', mouth: 'frown' }) + dog({ x: 960, y: LEDGE_Y, s: .78, t: lt, dusty: true, face: -1, growl: true, wagSpeed: .001 });
    const ty = LEDGE_Y + 40 - 90 * up;
    let front = theoSwim(640 + strain, ty, lt, { reach: true }) + thick(`M760 ${LEDGE_Y - 40} L${700 + strain} ${ty - 140}`, 20, JK) + mitten(700 + strain, ty - 140, 110, .8);
    const s = zoomAt(760, LEDGE_Y - 40, panic ? 2.2 : 1.5, flood(lt, LEDGE_Y + 22, { chars, front, lx: 760, ly: LEDGE_Y }));
    return s + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, panic ? 820 : 900);
  },
  saved(lt, sc) {
    const level = lerp(LEDGE_Y + 22, 1420, ease(clamp(lt / sc.dur)));
    const chars = mittsB({ x: 980, y: LEDGE_Y, s: .8, t: lt, dusty: true, face: -1, eyes: 'dot', mouth: 'flat' }) + dog({ x: 900, y: LEDGE_Y, s: .7, t: lt, dusty: true, face: -1, growl: true, wagSpeed: .001 }) + theoLying(1180, LEDGE_Y - 34);
    return zoomAt(1080, LEDGE_Y - 100, 1.6, flood(lt, level, { chars, lx: 860, ly: LEDGE_Y - 100 })) + partTag() + battery(0, 1) + caption(sc, lt, 520);
  },
  sorry(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)], cB = capWith(sc, 'soggy'), give = cB ? ease(clamp((lt - cB.start - .6) / 1.2)) : 0;
    const bag = `<g transform="translate(${lerp(820, 900, give)} ${LEDGE_Y - 150})"><path d="M-30 -40 L30 -40 L36 30 Q0 40 -36 30Z" fill="#8A5A3A" stroke="${K}" stroke-width="5"/></g>`;
    const chars = strangerW(780, LEDGE_Y, .95, { face: 1, mouth: cur && cur.who && lt < cur.end, t: lt }) + mittsB({ x: 990, y: LEDGE_Y, s: .75, t: lt, dusty: true, face: -1, eyes: 'dot', mouth: give > .9 ? 'smile' : 'flat' }) + dog({ x: 910, y: LEDGE_Y, s: .65, t: lt, dusty: true, face: -1, growl: give < .9, wagSpeed: give > .9 ? 12 : .001 });
    return zoomAt(1080, LEDGE_Y - 150, 1.9, flood(lt, 1420, { chars, front: bag, lx: 880, ly: LEDGE_Y - 150 })) + partTag() + battery(0, 1) + caption(sc, lt, 500);
  },
  crack(lt, sc) {
    const cG = capWith(sc, 'grey light'), cT = capWith(sc, 'tail'), up = ease(clamp(lt / 2.2)), glow = cG ? ease(clamp((lt - cG.start) / 1.5)) : 0;
    const chars = strangerW(780, LEDGE_Y, .95, { face: 1, reach: 1 }) + mittsB({ x: 990, y: LEDGE_Y, s: .75, t: lt, dusty: true, face: -1, eyes: 'wide', mouth: glow > .5 ? 'smile' : 'o', tilt: -25 }) + dog({ x: 910, y: LEDGE_Y, s: .65, t: lt, dusty: true, face: -1, wagSpeed: cT && lt > cT.start ? 20 : 2, headTilt: -20 });
    let s = `<g transform="translate(0 ${up * 500})">` + flood(lt, 1420, { chars, lx: 880, ly: LEDGE_Y - 150 }) + `</g>`;
    s += `<g transform="translate(0 ${up * 500 - 500})">` + `<rect y="-10" width="1080" height="520" fill="#1A1714"/>${rockBlobs(131, 40, -50, 1130, -10, 510, ['#221E1B', '#2E2A26'], 30, 90)}` + ceilingCrack(lt, glow) + `</g>`;
    return s + partTag() + battery(0, 1) + caption(sc, lt, 900);
  },
});
