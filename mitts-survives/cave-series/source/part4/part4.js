// Part 4: "Water" (LOOK path). Loaded after part2.js and part3.js.
const quiet = f => { const c = caption; caption = () => ''; const s = f(); caption = c; return s; };
const darkA = (a, ...args) => `<g opacity="${a}">` + darkness(...args) + `</g>`;
const flick = lt => .85 + .15 * Math.sin(lt * 23) * Math.sin(lt * 7);

function rat(x, y, s, face = 1, ph = 0) {
  const leg = Math.sin(ph) * 8;
  let g = `<path d="M-46 -14 Q-110 -10 -140 10" stroke="#C98A8A" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M-30 0 l${-leg} 10 M20 0 l${leg} 10" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`;
  g += `<path d="M-52 -10 Q-50 -52 0 -54 Q40 -54 62 -26 L86 -14 Q60 -2 30 0 L-40 0 Q-54 -2 -52 -10Z" fill="#7E7670" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  g += `<ellipse cx="20" cy="-56" rx="14" ry="16" fill="#9A908A" stroke="${K}" stroke-width="5"/><circle cx="86" cy="-14" r="6" fill="#E77C8C"/>`;
  g += `<circle cx="50" cy="-34" r="7" fill="#E03A3E"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s * face} ${s})">${g}</g>`;
}
function stalactite(x, l, w = 40) { return `<path d="M${x - w} -10 L${x} ${l} L${x + w} -10Z" fill="#3A3029" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`; }
// the chamber with the black pool (center) and the dripping stalactite (right)
const POOL = { cx: 520, cy: 1700, rx: 330, ry: 70 };
function chamber(o = {}) {
  let s = `<rect width="1080" height="1920" fill="#4A4038"/>${rockBlobs(77, 150, -50, 1130, -50, 1970, ['#3E352E', '#574C42', '#463C34', '#2F2722'], 30, 110)}`;
  for (const [x, l, w] of [[120, 260, 50], [330, 160, 30], [600, 300, 55], [760, 140, 30], [900, 420, 34], [1020, 200, 40]]) s += stalactite(x, l, w);
  s += `<path d="M0 1590 Q540 1550 1080 1590 V1920 H0Z" fill="#3B2F25"/>` + rockBlobs(78, 20, 0, 1080, 1640, 1920, ['#2E241C', '#4A3C30'], 18, 50);
  s += `<ellipse cx="${POOL.cx}" cy="${POOL.cy}" rx="${POOL.rx + 18}" ry="${POOL.ry + 12}" fill="#2A221C"/>`;
  s += `<ellipse cx="${POOL.cx}" cy="${POOL.cy}" rx="${POOL.rx}" ry="${POOL.ry}" fill="#060509" stroke="${K}" stroke-width="6"/>`;
  s += `<path d="M${POOL.cx - 180} ${POOL.cy - 30} Q${POOL.cx - 40} ${POOL.cy - 52} ${POOL.cx + 120} ${POOL.cy - 34}" stroke="#9AA0C0" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/>`;
  if (o.ripple) s += `<ellipse cx="${o.ripple[0]}" cy="${o.ripple[1]}" rx="${o.ripple[2]}" ry="${o.ripple[2] * .25}" fill="none" stroke="#5B5F78" stroke-width="3" opacity="${o.ripple[3]}"/>`;
  // the clean drip under the long stalactite
  s += `<ellipse cx="900" cy="1610" rx="40" ry="10" fill="#6C8CA8" opacity=".7"/>`;
  if (o.t !== undefined) { const p = (o.t % .75) / .4; if (p < 1) s += `<ellipse cx="900" cy="${420 + p * 1180}" rx="7" ry="11" fill="#BFE3F7" stroke="${K}" stroke-width="2"/>`; }
  return s;
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)]?.text || '';
    if (cur.startsWith('You voted')) {
      const c = capWith(sc, 'You voted'), p = ease(clamp((lt - c.start) * 3)), st = 1 + .4 * (1 - p);
      let s = `<rect width="1080" height="1920" fill="#000"/>`;
      s += `<text x="540" y="700" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="90" fill="#fff" opacity="${p}">YOU VOTED</text>`;
      s += `<g transform="translate(540 860) scale(${st}) rotate(${-6 * p}) translate(-540 -860)" opacity="${p}"><rect x="290" y="770" width="500" height="180" rx="30" fill="#5C6650" stroke="#fff" stroke-width="10"/><text x="540" y="890" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="92" fill="#fff">${TL.voted}</text></g>`;
      return s + caption(sc, lt, 1240);
    }
    let s = /scraped/.test(cur)
      ? quiet(() => SCENE.scrape(1.6 + (lt - capWith(sc, 'scraped').start) * .5, { caps: [{ text: "isn't", start: 3, end: 4 }, { text: 'x', start: 4, end: 9 }] }))
      : quiet(() => SCENE.leave(.6 + lt * .4, { caps: [] }));
    s += `<rect width="1080" height="1920" fill="#3A2A18" opacity=".22"/>`;
    s += `<text x="540" y="470" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#F2C62E" letter-spacing="6" stroke="#000" stroke-width="8" paint-order="stroke">PREVIOUSLY</text>`;
    return s + caption(sc, lt, 900);
  },
  title4(lt) {
    const pop = ease(clamp(lt * 3)), z = 1 + lt * .02;
    let s = `<g transform="translate(540 960) scale(${z}) translate(-540 -960)">` + chamber({ t: lt }) + `</g>`;
    s += darkA(.9, 1, [540, 1950], [POOL.cx, POOL.cy], 0);
    s += `<g transform="translate(540 820) scale(${.6 + .4 * pop}) translate(-540 -820)" opacity="${pop}">`;
    s += `<text x="540" y="640" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
    s += `<text x="540" y="800" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">PART 4</text>`;
    s += `<text x="540" y="930" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="96" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">WATER</text></g>`;
    return s;
  },
  look(lt, sc) {
    const cE = capWith(sc, 'Two tiny'), cR = capWith(sc, 'rat.'), cC = capWith(sc, 'chase');
    const u = ease(clamp((lt - .4) / .8)), rx = cR && lt > cR.start ? lerp(80, 1200, clamp((lt - cR.start - .4) / 2.2)) : 80;
    const lunge = cC && lt > cC.start ? ease(clamp((lt - cC.start) / .4)) * (1 - ease(clamp((lt - cC.start - 1.2) / .6))) : 0;
    const M = { x: 560, y: 1640, s: .8, flash: true, t: lt, dusty: true, face: -1, eyes: 'wide', mouth: lt > cR.start + .6 ? 'smile' : 'flat' };
    const T = [lerp(120, rx < 600 ? rx : 760, cR && lt > cR.start ? 1 : u), lerp(1360, 1620, cR && lt > cR.start ? 1 : u)];
    let s = camp3({ lantern: false, journal: false, canteen: true });
    const showRat = lt > cR.start;
    if (showRat) s += rat(rx, 1650, .9, 1, lt * 30);
    s += dog({ x: 360 + lunge * 160, y: 1640, s: .78, t: lt, dusty: true, face: showRat && rx > 360 ? 1 : -1, growl: lt > cE.start && !showRat, wagSpeed: lunge ? 20 : 8 }) + mitts(M);
    s += darkA(.92, 1, lensPos(M), T, 340);
    if (cE && lt > cE.start && !showRat) { const b = Math.floor(lt * 3) % 5 ? 1 : 0; s += `<g opacity="${b}"><circle cx="90" cy="1590" r="8" fill="#FF4D4F"/><circle cx="118" cy="1590" r="8" fill="#FF4D4F"/></g>`; }
    return s + partTag() + battery(.08, 1) + caption(sc, lt, 860);
  },
  thirst(lt, sc) {
    const cL = capWith(sc, 'lips'), close = cL && lt > cL.start - .1;
    const pan = lt * 200, ph = lt * 6.5;
    if (!close) {
      const M = { x: 430, y: 1640, s: .8, flash: true, walk: 1, phase: ph, t: lt, dusty: true, eyes: 'dot', mouth: 'flat' };
      let s = tunnelBg(pan) + dog({ x: 290, y: 1640, s: .78, walk: 1, phase: ph * 1.3, t: lt, dusty: true, tongue: true }) + mitts(M);
      s += darkness(1, lensPos(M), [1000, 1440], 340);
      return s + partTag() + battery(.08, 1) + caption(sc, lt, 940);
    }
    // close-up: dry, cracked lips; the head pounds
    const beat = 1 + .025 * Math.exp(-((lt * 1.25) % 1) * 8), z = 2.3 * beat;
    const M = { x: 430, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: 'worried', mouth: 'frown' };
    let s = `<g transform="translate(560 1050) scale(${z}) translate(-${lensPos(M)[0] - 140} -${1640 - 420})">` + tunnelBg(pan) + mitts(M);
    const hx = M.x + .8 * (520 - 465) * .9, hy = M.y + .8 * (352 - 892) * .9 + 20;
    s += `<path d="M${hx} ${hy} l4 6 l-3 5 M${hx + 12} ${hy - 2} l3 7" stroke="#B0423F" stroke-width="2" fill="none"/>`;
    s += `</g><radialGradient id="vg4" cx="50%" cy="50%" r="60%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient><rect width="1080" height="1920" fill="url(#vg4)"/>`;
    return s + partTag() + battery(.08, 1) + caption(sc, lt, 1500);
  },
  pool(lt, sc) {
    const walk = clamp(lt / 2.2), x = lerp(-120, 220, walk), ph = lt * 6.5;
    const cP = capWith(sc, 'a pool'), cI = capWith(sc, 'Like ink');
    const u = cP ? ease(clamp((lt - cP.start) / .8)) : 0;
    const z = cI ? 1 + .25 * ease(clamp((lt - cI.start) / 1.4)) : 1;
    const M = { x, y: 1640, s: .8, flash: true, walk: walk < 1 ? 1 : 0, phase: ph, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
    let s = `<g transform="translate(${POOL.cx} ${POOL.cy}) scale(${z}) translate(-${POOL.cx} -${POOL.cy})">` + chamber({ t: lt });
    s += dog({ x: x - 140, y: 1640, s: .78, walk: walk < 1 ? 1 : 0, phase: ph * 1.3, t: lt, dusty: true }) + mitts(M);
    s += darkA(.86, 1, lensPos(M), [lerp(900, POOL.cx, u), lerp(1300, POOL.cy, u)], 340) + `</g>`;
    return s + partTag() + battery(.08, 1) + caption(sc, lt, 900);
  },
  choice(lt, sc) {
    const cT = capWith(sc, 'Okay.'), panic = cT && lt > cT.start;
    const M = { x: 230, y: 1650, s: .8, flash: true, t: lt, dusty: true, eyes: panic ? (Math.floor(lt * 2.2) % 2 ? 'wide' : 'worried') : 'dot', mouth: 'flat', tilt: 8 };
    const z = panic ? 2.0 : 1.35;
    let s = `<g transform="translate(330 1450) scale(${z}) translate(-330 -1450)">` + chamber({ t: lt });
    // his reflection in the black pool
    s += `<g opacity=".18" transform="translate(0 ${2 * POOL.cy - 1650 + 10}) scale(1 -1) translate(0 -1650)"><clipPath id="pc"><ellipse cx="${POOL.cx}" cy="${2 * POOL.cy - POOL.cy}" rx="1" ry="1"/></clipPath>${mitts({ ...M, flash: false })}</g>`;
    s += `<ellipse cx="${POOL.cx}" cy="${POOL.cy + 40}" rx="${POOL.rx + 40}" ry="60" fill="#3B2F25" opacity=".0"/>`;
    s += dog({ x: 90, y: 1650, s: .78, t: lt, dusty: true, tongue: true }) + mitts(M);
    s += darkA(.86, 1, lensPos(M), [POOL.cx, POOL.cy], 340) + `</g>`;
    return s + partTag() + battery(.08, 1) + caption(sc, lt, 820);
  },
  drip(lt, sc) {
    // close-up: drops fall from the stalactite into his cupped mittens
    let s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(41, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
    s += `<path d="M380 -10 L540 640 L700 -10Z" fill="#3A3029" stroke="${K}" stroke-width="8" stroke-linejoin="round"/><path d="M500 300 L540 640" stroke="#4A4038" stroke-width="10"/>`;
    const p = ((lt - .3 + 10 * .75) % .75) / .4;
    if (p < 1) s += `<ellipse cx="540" cy="${660 + p * 820}" rx="14" ry="22" fill="#BFE3F7" stroke="${K}" stroke-width="4"/>`;
    else s += `<ellipse cx="540" cy="652" rx="${10 * (p - 1) / .875 + 4}" ry="${14 * (p - 1) / .875 + 4}" fill="#BFE3F7" stroke="${K}" stroke-width="3"/>`;
    if (p >= 1 && p < 1.4) for (const dx of [-30, 30]) s += `<circle cx="${540 + dx * (p - .9) * 2}" cy="${1480 - 60 * Math.sin((p - 1) * 7)}" r="6" fill="#BFE3F7"/>`;
    // cupped mittens and the water in them
    const fill = clamp(lt / 7);
    s += thick('M120 1900 Q240 1700 380 1560', 70, JK, 14) + thick('M960 1900 Q840 1700 700 1560', 70, JK, 14);
    s += `<path d="M360 1500 Q540 1700 720 1500 Q720 1640 540 1660 Q360 1640 360 1500Z" fill="#F2C62E" stroke="${K}" stroke-width="9" stroke-linejoin="round"/>`;
    s += `<path d="M380 1520 Q540 ${1530 + 40 * (1 - fill)} 700 1520 Q540 ${1600 - 20 * fill} 380 1520Z" fill="#9FD3F0" opacity="${.3 + .6 * fill}"/>`;
    s += `<path d="M540 1590 V1655" stroke="${K}" stroke-width="5"/><path d="M380 1500 Q340 1440 390 1430 M700 1500 Q740 1440 690 1430" stroke="${K}" stroke-width="9" fill="#F2C62E"/>`;
    s += `<radialGradient id="vg5" cx="50%" cy="55%" r="62%"><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient><rect width="1080" height="1920" fill="url(#vg5)"/>`;
    return s + partTag() + battery(.08, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 1000);
  },
  lapping(lt, sc) {
    const cL = capWith(sc, 'Lapping'), cB = capWith(sc, 'Biscuit is');
    const turned = cL && lt > cL.start + .2, u = ease(clamp((lt - cL.start - .2) / .45));
    const R = sc.caps[sc.caps.length - 1].end + .2, lifted = lt > R;
    const M = { x: 820, y: 1640, s: .8, flash: true, t: lt, dusty: true, face: turned ? -1 : 1, eyes: turned ? 'wide' : 'dot', mouth: turned ? 'o' : 'flat' };
    const T = turned ? [lerp(1050, 420, u), lerp(1300, 1650, u)] : [1050, 1300];
    let s = chamber({ t: lt, ripple: [POOL.cx - 120, POOL.cy - 20, 30 + (lt * 40) % 60, .5] });
    s += dog({ x: 360, y: 1640, s: .78, t: lt, dusty: true, headTilt: lifted ? -4 : 34 + 4 * Math.sin(lt * 22), wagSpeed: 10 });
    if (lifted) s += `<path d="M470 1530 q3 14 0 22 M480 1534 q3 12 0 18" stroke="#060509" stroke-width="7" stroke-linecap="round"/>`;
    s += mitts(M) + darkA(.86, 1, lensPos(M), T, 340);
    return s + partTag() + battery(.07, 1) + caption(sc, lt, 860);
  },
});

// end card for parts released together: no vote, just "next part later today"
const _endVote = SCENE.end;
SCENE.end = function (lt, sc) {
  if (TL.vote) return _endVote(lt, sc);
  const a = ease(clamp(lt * 2.5)), b = ease(clamp((lt - .5) * 2.5));
  let s = `<rect width="1080" height="1920" fill="#000"/><g opacity="${a}">`;
  s += `<text x="540" y="560" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="92" fill="#fff">TO BE CONTINUED</text></g>`;
  s += `<g opacity="${b}" transform="translate(0 ${(1 - b) * 40})">`;
  s += `<rect x="190" y="660" width="700" height="170" rx="30" fill="#E03A3E" stroke="#fff" stroke-width="8"/><text x="540" y="770" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="64" fill="#fff">PART ${TL.part + 1} TODAY</text>`;
  s += `<text x="540" y="920" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="46" fill="#F2C62E">Follow so you don't miss it</text>`;
  s += mitten(470, 1640, 0, 1.6) + `</g>`;
  return s + caption(sc, lt, 1240);
};

// clock: TRAPPED continues from Part 3 (~01:05) at 20x
clockState = function (t) {
  const S = {}; for (const x of TL.scenes) S[x.id] = x;
  const id = TL.scenes.find(x => t >= x.start && t < x.start + x.dur)?.id || 'end';
  const first = TL.scenes[2].id;
  if (id === 'end' || id === TL.scenes[0].id || id === TL.scenes[1].id) return null;
  const base = { 4: 66, 5: 87, 6: 108, 7: 129, 8: 150, 9: 840, 10: 862, 11: 883, 12: 904, 13: 925, 14: 946, 15: 967 }[TL.part] * 60;
  const e = base + (t - S[first].start) * 20;
  return { label: 'TRAPPED', value: `${pad(e / 3600)}:${pad(e / 60 % 60)}:${pad(e % 60)}`, sec: e, red: true };
};
