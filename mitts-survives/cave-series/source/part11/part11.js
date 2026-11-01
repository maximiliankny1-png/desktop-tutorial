// Part 11: "The Bats". Loaded after part2.js .. part10.js.
function bat(x, y, s, ph) {
  const f = Math.sin(ph) * 22;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-30 ${-20 - f} -62 ${-6 - f} Q-44 4 -30 2 Q-18 10 0 6 Q18 10 30 2 Q44 4 62 ${-6 - f} Q30 ${-20 - f} 0 0Z" fill="#141414"/><circle cx="0" cy="0" r="9" fill="#141414"/><path d="M-5 -8 l-3 -8 M5 -8 l3 -8" stroke="#141414" stroke-width="4"/></g>`;
}
function swarm(lt, n, x0, speed, yc, spread) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = ((lt * speed * (0.8 + 0.4 * hash(i)) + hash(i + 7) * 1400) % 1500);
    s += bat(x0 - p, yc + spread * (hash(i + 3) - .5) + 40 * Math.sin(lt * 3 + i), .7 + .6 * hash(i + 11), lt * 25 + i);
  }
  return s;
}
const greenTunnel = (pan, lt) => tunnelBg(pan) + fungusSpots(lt);

Object.assign(SCENE, {
  recap(lt, sc) {
    const cS = capWith(sc, 'Biscuit found');
    const s = cS && lt > cS.start
      ? hush(() => SCENE.sniff(5 + (lt - cS.start) * .3, { caps: [{ text: 'nose', start: 1, end: 2 }] }))
      : hush(() => SCENE.food(2 + lt * .2, { caps: [] }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title11: titleCard(11, 'THE BATS', lt => greenTunnel(300, lt) + swarm(lt, 8, 1300, 300, 900, 600) + greenDark(lt) + dimA(.2)),
  page(lt, sc) {
    // the torn journal scrap, the last word appearing
    const cV = capWith(sc, 'voice.'), p = cV ? clamp((lt - cV.start) / .9) : 0;
    let s = `<rect width="1080" height="1920" fill="#0B0907"/>`;
    s += `<g transform="rotate(-4 540 1000)"><path d="M190 760 L890 740 L880 1180 L820 1150 L760 1200 L690 1160 L620 1210 L540 1170 L470 1215 L400 1165 L330 1205 L260 1160 L200 1190Z" fill="#E0D6BC" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>`;
    s += `<path d="M200 840 H870 M200 920 H870 M200 1000 H870 M200 1080 H870" stroke="#A9BCD3" stroke-width="2"/>`;
    s += `<text x="240" y="900" font-family="DejaVu Serif, serif" font-style="italic" font-size="50" fill="#1E2A4A" opacity=".5">Don't follow the</text>`;
    const w = 'voice.', n = Math.round(w.length * p);
    if (n) s += `<text x="300" y="1060" font-family="DejaVu Serif, serif" font-style="italic" font-weight="bold" font-size="110" fill="#1E2A4A" transform="rotate(-3 300 1060)">${w.slice(0, n)}</text>`;
    s += `</g><rect width="1080" height="1920" fill="#2E5A2A" opacity=".18"/>` + vig('v111', .9);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 1450);
  },
  breeze(lt, sc) {
    const cB = capWith(sc, 'A breeze'), b = cB && lt > cB.start;
    let s = gravel() + fungusSpots(lt);
    if (b) for (let i = 0; i < 14; i++) { const p = (lt * .5 + hash(i)) % 1; s += `<circle cx="${1080 - p * 1200}" cy="${1200 + 400 * hash(i + 5) + 30 * Math.sin(p * 9)}" r="4" fill="#EDE3CC" opacity="${.6 * Math.sin(p * Math.PI)}"/>`; }
    s += dog({ x: 360, y: 1640, s: .78, t: lt, dusty: true, headTilt: b ? -14 : 0, wagSpeed: 6 }) + mittsB({ x: 540, y: 1640, s: .8, t: lt, dusty: true, eyes: b ? 'wide' : 'dot', mouth: b ? 'smile' : 'flat', wind: b ? 1 : 0, face: -1 });
    s += greenDark(lt, glowHole(500, 1450, 420, .6));
    return zoomAt(500, 1350, b ? 1.5 : 1.1, s) + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 900);
  },
  finger(lt, sc) {
    let s = `<rect width="1080" height="1920" fill="#2A2622"/>${rockBlobs(113, 120, -50, 1130, -50, 1970, ['#221E1B', '#3A3530', '#2E2A26'], 30, 110)}`;
    s += thick('M760 1900 Q680 1500 560 1200', 80, JK, 14) + `<g transform="translate(540 1150)">${mitten(0, 0, -90, 3.2)}</g>`;
    const cold = clamp((lt - 1.4) / 1);
    for (let i = 0; i < 5; i++) { const p = (lt * 1.2 + i / 5) % 1; s += `<path d="M${380 - p * 200} ${1000 + i * 45} h-90" stroke="#BFE3F7" stroke-width="6" stroke-linecap="round" opacity="${cold * (1 - p)}"/>`; }
    if (cold > .5) s += `<path d="M300 1500 h-200 m40 -40 l-40 40 l40 40" stroke="#9BE36A" stroke-width="12" fill="none" stroke-linecap="round" opacity="${cold}"/>`;
    s += `<rect width="1080" height="1920" fill="#2E5A2A" opacity=".15"/>` + vig('v112', .85);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 760);
  },
  bats(lt, sc) {
    const cD = capWith(sc, 'ducks'), duck = cD && lt > cD.start;
    let s = greenTunnel(600, lt);
    s += dog({ x: 600, y: 1640, s: .78, t: lt, dusty: true, face: 1, growl: duck, wagSpeed: .001 });
    s += mittsB({ x: 420, y: 1640 + (duck ? 60 : 0), s: .8, t: lt, dusty: true, eyes: duck ? 'shut' : 'wide', mouth: 'o', tilt: duck ? 25 : 0 });
    s += greenDark(lt, glowHole(500, 1400, 500, .5));
    s += swarm(lt, lt > .4 ? 40 : 0, 1300, 900, 1150, 900);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 800);
  },
  sky(lt, sc) {
    const cR = capWith(sc, 'run'), run = cR && lt > cR.start, ph = lt * 9;
    let s = greenTunnel(600 - (run ? (lt - cR.start) * 500 : 0), lt) + swarm(lt, 10, 900, 500, 1000, 500);
    s += dog({ x: 420, y: 1640, s: .78, t: lt, dusty: true, face: -1, walk: run ? 1 : 0, phase: ph * 1.4 });
    s += mittsB({ x: 640, y: 1640, s: .8, t: lt, dusty: true, face: -1, walk: run ? 1 : 0, phase: ph, eyes: 'wide', mouth: run ? 'smile' : 'flat' });
    s += greenDark(lt, glowHole(520, 1400, 500, .5));
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  still(lt, sc) {
    const cB = capWith(sc, 'breathing'), br = cB && lt > cB.start;
    let s = greenTunnel(1400, lt);
    s += dog({ x: 360, y: 1640, s: .78, t: lt, dusty: true, face: -1, growl: lt > 2, wagSpeed: .001 });
    s += mittsB({ x: 560, y: 1640, s: .8, t: lt, dusty: true, face: -1, eyes: 'wide', mouth: 'flat' });
    s += greenDark(lt, glowHole(480, 1450, 420, .55));
    if (br) { const p = Math.max(0, Math.sin((lt - cB.start) * 2.2)) ** 2; s += `<ellipse cx="90" cy="1300" rx="${200 + 30 * p}" ry="${320 + 40 * p}" fill="#000" opacity="${.5 + .3 * p}" filter="url(#blur30)"/>`; s = zoomAt(200, 1350, 1 + .4 * ease(clamp((lt - cB.start) / 2)), s); }
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
});
