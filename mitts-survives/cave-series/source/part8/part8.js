// Part 8: "The Deal". Loaded after part2.js .. part7.js.
const LANT = [530, 1630];
// a tunnel camp lit by the lantern on the floor between Theo (left) and Mitts (right)
function tunnelLit(lt, o = {}) {
  let s = tunnelBg(900) + lantern(LANT[0], LANT[1], .9, 1);
  s += strangerW(o.tx ?? 320, 1650, 1.05, { face: 1, mouth: o.talk, t: lt, eye: o.theoEye });
  if (o.can) s += `<g transform="translate(${(o.tx ?? 320) + 70} 1250) rotate(-35)"><rect x="-18" y="-46" width="36" height="50" rx="5" fill="#9AA0A6" stroke="${K}" stroke-width="5"/><rect x="-18" y="-34" width="36" height="18" fill="#C0392B"/></g>`;
  s += dog({ x: o.dx ?? 840, y: 1640, s: .78, t: lt, dusty: true, face: -1, growl: o.growl, wagSpeed: o.growl ? .001 : 6, headTilt: o.growl ? 0 : -6 });
  s += mittsB({ x: o.mx ?? 720, y: 1640, s: .8, t: lt, dusty: true, face: -1, eyes: o.eyes || 'dot', mouth: o.mmouth || 'flat', tilt: o.tilt || 0 });
  if (o.extra) s += o.extra;
  return s + lit(LANT[0], LANT[1] - 60, o.r ?? 800, lt);
}
const zoomAt = (x, y, z, inner) => `<g transform="translate(${x} ${y}) scale(${z}) translate(-${x} -${y})">${inner}</g>`;
function food(n) {
  // three cans, two bars, one bag of jerky laid out on the rock
  let s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(81, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
  s += `<ellipse cx="540" cy="1420" rx="470" ry="150" fill="#5A4C40" stroke="${K}" stroke-width="7"/>`;
  const items = [];
  for (let i = 0; i < 3; i++) items.push(`<g transform="translate(${230 + i * 130} 1380)"><rect x="-48" y="-120" width="96" height="130" rx="10" fill="#9AA0A6" stroke="${K}" stroke-width="7"/><rect x="-48" y="-88" width="96" height="44" fill="#C0392B"/></g>`);
  for (let i = 0; i < 2; i++) items.push(`<g transform="translate(${630 + i * 60} 1440) rotate(${-8 + i * 10})"><rect x="-26" y="-90" width="52" height="150" rx="8" fill="#E6B84A" stroke="${K}" stroke-width="7"/><path d="M-26 -50 h52" stroke="${K}" stroke-width="4"/></g>`);
  items.push(`<g transform="translate(850 1420) rotate(8)"><path d="M-70 -110 L70 -110 L80 60 Q0 80 -80 60Z" fill="#8A5A3A" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><text x="0" y="-10" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="34" fill="#F3E2C2">JERKY</text></g>`);
  s += items.slice(0, n).join('');
  return s;
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const cW = capWith(sc, 'trapped');
    const s = cW && lt > cW.start
      ? hush(() => SCENE.way(3, { caps: [{ text: 'x', start: 0, end: 1 }, { text: 'shares', start: 1, end: 2 }], tip: '' }))
      : hush(() => SCENE.theo(1 + lt * .2, { caps: [{ text: 'Slowly', start: 9, end: 10 }] }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title8: titleCard(8, 'THE DEAL', lt => tunnelLit(lt) + dimA(.35)),
  deal(lt, sc) {
    const cH = capWith(sc, 'Half.'), theoTalking = !cH || lt < cH.start;
    const s = theoTalking ? zoomAt(330, 1260, 2.0, tunnelLit(lt, { talk: true })) : zoomAt(720, 1300, 2.0, tunnelLit(lt, { eyes: 'worried', mmouth: 'frown' }));
    return s + partTag() + battery(0, 1) + caption(sc, lt, theoTalking ? 560 : 520);
  },
  count(lt, sc) {
    const cO = capWith(sc, 'Okay.'), cY = capWith(sc, 'yes');
    if (cY && lt > cY.start) return tunnelLit(lt, { tilt: 12 * Math.sin(Math.min(1, lt - cY.start) * Math.PI * 2), mmouth: 'flat' }) + partTag() + battery(0, 1) + caption(sc, lt, 860);
    if (cO && lt > cO.start) return zoomAt(720, 1300, 2.3, tunnelLit(lt, { eyes: Math.floor(lt * 2.2) % 2 ? 'wide' : 'worried' })) + partTag() + battery(0, 1) + caption(sc, lt, 520);
    const at = w => { const c = capWith(sc, w); return c && lt > c.start; };
    const n = at('jerky') ? 6 : at('Two bars') ? 5 : at('Three cans') ? 3 : 0;
    let s = food(n);
    s += `<g transform="translate(${180 + Math.min(n, 6) * 110} 1180)">${mitten(0, 0, 90, 1.6)}</g>`;
    return s + vig('v81', .85) + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  watch(lt, sc) {
    const cG = capWith(sc, 'growls'), g = cG && lt > cG.start;
    const s = zoomAt(840, 1520, 2.4, tunnelLit(lt, { growl: true, tx: g ? 380 + 20 * Math.sin(lt * 3) : 320 }));
    return s + partTag() + battery(0, 1) + caption(sc, lt, 760);
  },
  ration(lt, sc) {
    const cB = capWith(sc, 'breaks');
    if (cB && lt > cB.start) {
      // close-up: the bar snapped into small pieces in his mitten
      let s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(83, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
      s += thick('M-60 1900 Q240 1680 480 1520', 80, JK, 14) + mitten(540, 1500, -10, 3.4);
      const split = ease(clamp((lt - cB.start - .8) / .6));
      for (let i = 0; i < 4; i++) s += `<g transform="translate(${470 + i * 70 + split * (i - 1.5) * 40} ${1330 - split * 30 * (i % 2)}) rotate(${(i - 1.5) * 10 * split})"><rect x="-30" y="-40" width="60" height="80" rx="8" fill="#E6B84A" stroke="${K}" stroke-width="6"/></g>`;
      return s + vig('v82', .85) + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 1000);
    }
    const s = zoomAt(420, 1400, 1.5, tunnelLit(lt, { can: true, mmouth: 'frown' }));
    return s + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 860);
  },
  walk(lt, sc) {
    const pan = 900 + lt * 160, ph = lt * 6;
    const [th, lx, ly] = theoL(760, 1650, 1.05, { walk: 1, phase: ph, face: 1 });
    let s = tunnelBg(pan) + th + dog({ x: 300, y: 1640, s: .78, walk: 1, phase: ph * 1.3, t: lt, dusty: true, face: 1 }) + mittsB({ x: 470, y: 1640, s: .8, walk: 1, phase: ph, t: lt, dusty: true, eyes: 'dot', mouth: 'flat' });
    s += lit(lx + 10 * Math.sin(lt * 3), ly, 760, lt);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  whisper(lt, sc) {
    const cN = capWith(sc, 'nobody'), empty = cN && lt > cN.start;
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)];
    let s = tunnelBg(1400) + lantern(860, 1630, .9, 1);
    s += prone(-150, { t: lt, eyes: lt > .8 ? 'wide' : 'shut', mouth: 'flat' });
    s += dog({ x: 400, y: 1640, s: .7, t: lt, dusty: true, headTilt: -8, wagSpeed: .001, growl: lt > 3 });
    s += strangerW(720, 1650, 1.05, { face: 1, mouth: cur && cur.who && lt < cur.end, t: lt });
    s += darkness(0, [0, 0], [0, 0], 0, glowHole(860, 1570, 640 * flick(lt)) + glowHole(240, 1560, 330, .55)) + warm(860, 1570, 640, flick(lt));
    if (empty) s = zoomAt(980, 1300, 1 + .6 * ease(clamp((lt - cN.start) / 1.5)), s);
    return s + vig('v83', .8) + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
});
