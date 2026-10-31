// Part 3: "The Stranger" (HIDE path). Loaded after part2.js, reuses its camp, lantern and stranger.
const fakeCap = (text) => ({ caps: [{ text, start: 0, end: 1 }], dur: 6 });

// the camp, with the journal and lantern optional (the stranger takes both)
function camp3(o = {}) {
  let s = `<rect width="1080" height="1920" fill="#4A4038"/>${CAVE_TEX}`;
  s += `<ellipse cx="40" cy="1360" rx="120" ry="270" fill="url(#tunnel)"/><ellipse cx="1060" cy="1380" rx="90" ry="230" fill="url(#tunnel)"/>`;
  for (const [x, l] of [[260, 120], [520, 170], [800, 110], [1000, 150]]) s += `<path d="M${x - 30} -10 L${x} ${l} L${x + 30} -10Z" fill="#3A3029" stroke="${K}" stroke-width="5"/>`;
  s += tallies();
  s += `<path d="M0 1595 Q540 1560 1080 1595 V1920 H0Z" fill="#3B2F25"/>` + rockBlobs(61, 22, 0, 1080, 1630, 1920, ['#2E241C', '#4A3C30'], 20, 55);
  s += `<path d="M900 1600 Q895 1500 950 1495 Q1005 1500 1000 1600Z" fill="#6A5236" stroke="${K}" stroke-width="6"/><path d="M912 1550 h76 v30 h-76z" fill="#5A4430" stroke="${K}" stroke-width="4"/>`;
  s += `<path d="M620 1622 Q615 1600 650 1598 L870 1604 Q895 1608 890 1640 Q885 1680 860 1682 L640 1680 Q615 1676 620 1622Z" fill="#4E6B3A" stroke="${K}" stroke-width="6"/>`;
  s += `<path d="M660 1630 q60 10 120 -4 M670 1655 q70 8 140 -2" stroke="#3E5A2C" stroke-width="5" fill="none"/>`;
  if (o.journal !== false) s += `<g transform="translate(710 1606) rotate(-8)"><rect x="-34" y="-12" width="68" height="22" rx="3" fill="#7A2E2A" stroke="${K}" stroke-width="4"/><path d="M-30 -2 h60" stroke="#EDE3CC" stroke-width="3"/></g>`;
  for (const [x, y, r] of [[560, 1700, 0], [600, 1712, 0], [650, 1722, 90]]) s += `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-38" width="30" height="40" rx="4" fill="#9AA0A6" stroke="${K}" stroke-width="4"/><rect x="-15" y="-28" width="30" height="16" fill="#C0392B"/></g>`;
  s += `<ellipse cx="470" cy="1612" rx="80" ry="30" fill="#6E625A" stroke="${K}" stroke-width="5"/>`;
  if (o.lantern !== false) s += lantern(470, 1592, 1, o.lit);
  if (o.canteen) s += canteen(380, 1660, .55, -70);
  return s;
}
function canteen(x, y, s, rot = 0) {
  let g = `<ellipse cx="0" cy="0" rx="120" ry="140" fill="#5E6A48" stroke="${K}" stroke-width="9"/>`;
  g += `<path d="M-120 0 Q0 30 120 0" stroke="#46503A" stroke-width="7" fill="none"/><path d="M-60 -100 Q-90 -20 -70 60" stroke="#fff" stroke-width="9" opacity=".18" fill="none" stroke-linecap="round"/>`;
  g += `<rect x="-34" y="-176" width="68" height="44" rx="8" fill="#7C7C84" stroke="${K}" stroke-width="8"/>`;
  g += `<rect x="-44" y="-214" width="88" height="44" rx="10" fill="#4A4A52" stroke="${K}" stroke-width="8"/>`;
  // black stain spilling from the mouth
  g += `<path d="M-40 -136 Q-50 -110 -38 -96 Q-30 -60 -22 -96 Q-10 -70 2 -40 Q12 -80 18 -96 Q30 -84 34 -112 Q44 -128 40 -136Z" fill="#0C0B0D" opacity=".92"/>`;
  g += `<path d="M-44 -214 Q-40 -232 0 -232 Q40 -232 44 -214" fill="#0C0B0D" opacity=".85"/>`;
  g += `<path d="M44 -192 q40 -10 54 30 q8 26 -10 40" stroke="#8A8A92" stroke-width="7" fill="none" stroke-dasharray="10 6"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${g}</g>`;
}
// the stranger, walking; optionally carrying the lantern (lit)
function strangerW(x, y, s, o = {}) {
  const face = o.face || 1, ph = o.phase || 0, w = o.walk || 0, sw = Math.sin(ph) * 26 * w, bob = -Math.abs(Math.cos(ph)) * 8 * w;
  let g = `<g transform="rotate(${sw} 2 -150)"><path d="M2 -150 L-4 0" stroke="${K}" stroke-width="13" stroke-linecap="round"/></g><g transform="rotate(${-sw} 2 -150)"><path d="M2 -150 L4 0" stroke="${K}" stroke-width="13" stroke-linecap="round"/></g>`;
  g += `<path d="M0 -320 L2 -150 M0 -300 L-30 -170" stroke="${K}" stroke-width="13" stroke-linecap="round" fill="none"/>`;
  if (o.carry) g += `<path d="M0 -300 L44 -200" stroke="${K}" stroke-width="13" stroke-linecap="round"/>` + `<g transform="translate(46 -60) scale(.75)">${lantern(0, 0, 1, 1).replace(/^<g[^>]*>/, '<g>')}</g>`;
  else if (o.reach) g += `<path d="M0 -300 L${60 * o.reach + 30} ${-200 + 120 * o.reach}" stroke="${K}" stroke-width="13" stroke-linecap="round"/>`;
  else g += `<path d="M0 -300 L34 -172" stroke="${K}" stroke-width="13" stroke-linecap="round"/>`;
  if (o.book) g += `<g transform="translate(-32 -176) rotate(-10)"><rect x="-26" y="-10" width="52" height="18" rx="3" fill="#7A2E2A" stroke="${K}" stroke-width="4"/></g>`;
  g += `<circle cx="6" cy="-392" r="72" fill="#D9D5CC" stroke="${K}" stroke-width="7"/><circle cx="${44 + (o.eye ? o.eye[0] : 0)}" cy="${-398 + (o.eye ? o.eye[1] : 0)}" r="8" fill="${K}"/>`;
  if (o.smile) g += `<path d="M24 -364 Q40 -350 58 -368" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (o.mouth) g += `<path d="M34 -360 q8 ${4 * Math.sin(o.t * 22)} 18 0" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y + bob * s}) scale(${s * face} ${s})">${g}</g>`;
}
// the rock Mitts and Biscuit hide behind (foreground, lower left)
function hideRock() {
  let s = `<path d="M-60 1980 L-60 1520 Q20 1450 160 1462 Q300 1440 400 1498 Q470 1540 520 1585 Q620 1560 700 1640 Q760 1720 790 1980Z" fill="#3A3029" stroke="${K}" stroke-width="9" stroke-linejoin="round"/>`;
  s += `<path d="M60 1560 Q160 1530 260 1560 M380 1600 Q450 1620 520 1680 M120 1720 Q260 1700 360 1760" stroke="#2A221C" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  return s;
}
function hiding(lt, o = {}) {
  return mitts({ x: 300, y: 1900, s: .95, t: lt, dusty: true, eyes: o.eyes || 'wide', mouth: o.mouth || 'flat' }) +
    dog({ x: 560, y: 1640, s: .85, t: lt, dusty: true, wagSpeed: .001, growl: o.growl, headTilt: o.growl ? 0 : -8 }) + hideRock();
}
// glow holes for darkness(): the lantern, a match
const glowHole = (x, y, r, a = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glowm)" opacity="${a}"/>`;
const warm = (x, y, r, a) => `<radialGradient id="wg" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="#FFB45A" stop-opacity="${.32 * a}"/><stop offset="1" stop-color="#FFB45A" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#wg)"/>`;
const dim = a => `<rect width="1080" height="1920" fill="#040302" opacity="${a}"/>`;

Object.assign(SCENE, {
  recap(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)]?.text || '';
    let s;
    if (cur.startsWith('You voted')) {
      const c = capWith(sc, 'You voted'), p = ease(clamp((lt - c.start) * 3)), st = 1 + .4 * (1 - p);
      s = `<rect width="1080" height="1920" fill="#000"/>`;
      s += `<text x="540" y="700" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="90" fill="#fff" opacity="${p}">YOU VOTED</text>`;
      s += `<g transform="translate(540 860) scale(${st}) rotate(${-6 * p}) translate(-540 -860)" opacity="${p}"><rect x="290" y="770" width="500" height="180" rx="30" fill="#5C6650" stroke="#fff" stroke-width="10"/><text x="540" y="890" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="92" fill="#fff">${TL.voted}</text></g>`;
      return s + caption(sc, lt, 1240);
    }
    const _cap = caption; caption = () => '';
    if (/something/.test(cur)) s = SCENE.behind(1.35 + .6 + (lt - capWith(sc, 'something').start) * .3, fakeCap("He's looking behind them."));
    else if (/tally/.test(cur)) s = SCENE.camp(.6 + (lt - capWith(sc, 'tally').start), fakeCap('Forty'));
    else s = SCENE.camp(1, fakeCap('sleeping'));
    caption = _cap;
    s += `<rect width="1080" height="1920" fill="#3A2A18" opacity=".22"/>`;
    s += `<text x="540" y="470" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#F2C62E" letter-spacing="6" stroke="#000" stroke-width="8" paint-order="stroke">PREVIOUSLY</text>`;
    return s + caption(sc, lt, 900);
  },
  title3(lt) {
    const pop = ease(clamp(lt * 3)), z = 1 + lt * .02;
    let s = `<g transform="translate(540 960) scale(${z}) translate(-540 -960)">` + camp3() + strangerW(110, 1650, 1.05) + `</g>`;
    s += darkness(1, [700, 1900], [110, 1300], 260);
    s += `<g transform="translate(540 820) scale(${.6 + .4 * pop}) translate(-540 -820)" opacity="${pop}">`;
    s += `<text x="540" y="640" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
    s += `<text x="540" y="800" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">PART 3</text>`;
    s += `<text x="540" y="930" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="96" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">THE STRANGER</text></g>`;
    return s;
  },
  lightsoff(lt, sc) {
    const off = capWith(sc, 'kills').end - .1, isOff = lt > off;
    const duck = ease(clamp((lt - capWith(sc, 'pulls').start - .2) / .6));
    let s;
    if (!isOff) {
      const M = { x: 420, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: 'wide', mouth: 'flat', face: -1 };
      s = camp3() + strangerW(110, 1650, 1.05) + dog({ x: 600, y: 1640, s: .78, t: lt, dusty: true, face: -1, growl: true }) + mitts(M);
      s += darkness(1, lensPos(M), [110, 1300], 360);
    } else {
      // behind the rock: Mitts sinks down, everything barely visible
      const M = { x: 300, y: lerp(1640, 1900, duck), s: .95, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
      s = camp3() + mitts(M) + dog({ x: lerp(760, 560, duck), y: 1640, s: .85, t: lt, dusty: true, wagSpeed: .001 }) + hideRock();
      s += dim(.9 - .05 * clamp(lt - off - 1));
    }
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 900);
  },
  steps(lt, sc) {
    const think = capWith(sc, 'Okay.'), close = think && lt > think.start;
    let s;
    if (!close) {
      const u = clamp(lt / 8), x = lerp(-60, 260, u);
      s = camp3() + strangerW(x, 1650, 1.05, { walk: 1, phase: lt * 3.3 }) + hiding(lt) + dim(.72);
    } else {
      // close on Mitts's face behind the rock, eye darting
      const z = 1.9;
      s = `<g transform="translate(300 1440) scale(${z}) translate(-300 -1440)">` + camp3() + hiding(lt, { eyes: Math.floor(lt * 2.2) % 2 ? 'wide' : 'worried' }) + `</g>` + dim(.8);
    }
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 860);
  },
  figure(lt, sc) {
    const cM = capWith(sc, 'match'), cL = capWith(sc, 'lights'), cJ = capWith(sc, 'journal');
    const lit = lt > cL.start + .5, mt = lt - cM.start + .15, match = mt > 0 && !lit;
    const flick = .85 + .15 * Math.sin(lt * 23) * Math.sin(lt * 7);
    const reach = cJ ? ease(clamp((lt - cJ.start - .3) / .8)) : 0, took = reach > .99;
    const X = lerp(330, 600, reach);
    let s = camp3({ lit: lit ? 1 : 0, journal: !took });
    s += strangerW(X, 1650, 1.05, { face: 1, mouth: lt > capWith(sc, 'Whispering').start - .4 && lt < cJ.start, t: lt, reach: !took && lt > cJ.start ? reach : 0, book: took, walk: reach > 0 && reach < 1 ? 1 : 0, phase: lt * 4 });
    s += hiding(lt);
    let holes = '';
    if (match) holes += glowHole(370, 1470, 240 * (1 - Math.exp(-mt * 6)) * flick);
    if (lit) holes += glowHole(470, 1530, 720 * flick * ease(clamp((lt - cL.start - .5) * 2)));
    s += darkness(0, [0, 0], [0, 0], 0, holes);
    if (match) s += `<circle cx="370" cy="1470" r="12" fill="#FFE3A0"/>` + warm(370, 1470, 300, 1);
    if (lit) s += warm(470, 1530, 760, flick);
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 820);
  },
  growl(lt, sc) {
    const cM = capWith(sc, 'muzzle'), held = lt > cM.start + .2;
    const flick = .85 + .15 * Math.sin(lt * 23) * Math.sin(lt * 7);
    const z = 1.75;
    let s = `<g transform="translate(430 1500) scale(${z}) translate(-430 -1500)">` + camp3({ lit: 1, journal: false }) + strangerW(600, 1650, 1.05, { book: true });
    s += mitts({ x: 300, y: 1900, s: .95, t: lt, dusty: true, eyes: held ? 'wide' : 'worried', mouth: 'flat' });
    s += dog({ x: 560, y: 1640, s: .85, t: lt, dusty: true, growl: !held || Math.sin(lt * 9) > .3, headTilt: 0 }) + hideRock();
    if (held) s += thick(`M370 1640 Q470 1560 ${640} 1535`, 22, JK) + mitten(640, 1530, -8, .85);
    s += `</g>` + darkness(0, [0, 0], [0, 0], 0, glowHole(900, 1300, 900 * flick)) + warm(900, 1300, 900, flick * .8);
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 760);
  },
  freeze(lt, sc) {
    // the stranger's head turns slowly toward the rock
    const turn = ease(clamp((lt - .2) / .5)), z = 1.25 + lt * .05, flick = .85 + .15 * Math.sin(lt * 23) * Math.sin(lt * 7);
    let s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(41, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
    s += `<g transform="translate(540 1300) scale(${z * 2.4}) translate(-540 -1300)">`;
    s += strangerW(540, 1650, 1.05, { face: turn > .5 ? -1 : 1, book: true }) + `</g>`;
    s += darkness(0, [0, 0], [0, 0], 0, glowHole(640, 1700, 900 * flick)) + warm(640, 1700, 800, flick);
    return s + partTag() + caption(sc, lt, 1640);
  },
  leave(lt, sc) {
    const u = clamp(lt / 3.1), x = lerp(620, 1220, u), flick = .85 + .15 * Math.sin(lt * 23) * Math.sin(lt * 7);
    const lx = x + 46 * 1.05, ly = 1650 - 60 * 1.05 - 50, r = 680 * flick * (1 - ease(clamp((u - .7) / .3)) * .8);
    let s = camp3({ lantern: false, journal: false }) + strangerW(x, 1650, 1.05, { walk: 1, phase: lt * 4, carry: true, book: true }) + hiding(lt);
    s += darkness(0, [0, 0], [0, 0], 0, glowHole(lx, ly, r)) + warm(lx, ly, r, flick);
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 820);
  },
  canteen(lt, sc) {
    const cS = capWith(sc, 'left something'), cE = capWith(sc, 'Eight');
    const pct = lt > cE.start + .2 ? .08 : .09, blink = lt > cE.start && lt < cE.start + .9 && Math.floor(lt * 6) % 2;
    let s;
    if (lt < cS.start) {
      const on = lt > .35 ? 1 : 0, u = ease(clamp((lt - .4) / 1.2));
      const M = { x: 300, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
      s = camp3({ lantern: false, journal: false, canteen: true }) + dog({ x: 160, y: 1640, s: .78, t: lt, dusty: true, wagSpeed: 3 }) + mitts(M);
      s += darkness(on, lensPos(M), [lerp(1000, 400, u), lerp(1400, 1640, u)], on ? 320 : 0);
    } else {
      const z = 1 + (lt - cS.start) * .03;
      s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(43, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
      s += `<ellipse cx="540" cy="1640" rx="420" ry="90" fill="#3B2F25"/><g transform="translate(540 1300) scale(${z}) translate(-540 -1300)">` + canteen(540, 1440, 1.25, -12) + `</g>`;
      s += darkness(1, [540, 2300], [540, 1200], 0);
    }
    return s + partTag() + (blink ? '' : battery(pct, 1)) + tipBox(sc.tip, lt) + caption(sc, lt, 860);
  },
  scrape(lt, sc) {
    const turnAt = .9, turned = lt > turnAt, u = ease(clamp((lt - turnAt) / .4));
    const cI = capWith(sc, "isn't"), R = sc.caps[sc.caps.length - 1].end + .3;
    const M = { x: 560, y: 1640, s: .8, flash: true, t: lt, dusty: true, face: turned ? -1 : 1, eyes: 'wide', mouth: turned ? 'o' : 'flat' };
    const T = turned ? [lerp(1000, 60, u), lerp(1500, 1360, u)] : [1000, 1500];
    const f = lt - R - .4, on = f < 0 ? 1 : f < .1 ? 0 : f < .22 ? 1 : f < .3 ? .3 : f < .5 ? 1 : f < .58 ? 0 : 1;
    let s = camp3({ lantern: false, journal: false, canteen: true });
    // pebbles trickling out of the tunnel they came from
    for (let i = 0; i < 6; i++) {
      const p = clamp((lt - 1.7 - i * .18) / .9); if (p <= 0) continue;
      s += `<circle cx="${40 + p * (90 + 30 * i)}" cy="${1440 + 150 * Math.min(1, p * 1.6) - 40 * Math.sin(p * Math.PI)}" r="${7 + 3 * (i % 3)}" fill="#6E625A" stroke="${K}" stroke-width="3"/>`;
    }
    s += dog({ x: 360, y: 1640, s: .78, t: lt, dusty: true, face: -1, growl: lt > cI.start, wagSpeed: .001 }) + mitts(M);
    s += darkness(on, lensPos(M), T, on ? 340 : 0);
    return s + partTag() + battery(.08, 1) + caption(sc, lt, 860);
  },
});

// clock for Part 3: TRAPPED picks up where Part 2 left off (~00:47) at 20x
clockState = function (t) {
  const S = {}; for (const x of TL.scenes) S[x.id] = x;
  const id = TL.scenes.find(x => t >= x.start && t < x.start + x.dur)?.id || 'end';
  if (['recap', 'title3', 'end'].includes(id)) return null;
  const e = 47 * 60 + (t - S.lightsoff.start) * 20;
  return { label: 'TRAPPED', value: `${pad(e / 3600)}:${pad(e / 60 % 60)}:${pad(e % 60)}`, sec: e, red: true };
};
