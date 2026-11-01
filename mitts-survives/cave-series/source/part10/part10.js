// Part 10: "Betrayal" (FLOAT path). Loaded after part2.js .. part9.js. No light from here: faint green fungus on the walls.
const FUNGUS = [[90, 1180], [180, 1320], [130, 1460], [880, 1100], [960, 1250], [1010, 1420], [420, 980], [640, 1040], [760, 1340], [300, 1260]];
function fungusSpots(lt) {
  let s = '';
  FUNGUS.forEach(([x, y], i) => {
    const p = .75 + .25 * Math.sin(lt * 1.3 + i);
    for (let k = 0; k < 4; k++) s += `<ellipse cx="${x + 18 * Math.cos(i + k * 1.7)}" cy="${y + 12 * Math.sin(i * 2 + k)}" rx="${10 + 4 * (k % 2)}" ry="7" fill="#9BE36A" opacity="${p}" stroke="#3D6B2A" stroke-width="2"/>`;
  });
  return s;
}
// darkness everywhere except soft green pools around the fungus (+ extra holes)
function greenDark(lt, extra = '', a = 1) {
  return `<g opacity="${.6 * a}">` + darkness(0, [0, 0], [0, 0], 0, extra) + `</g><rect width="1080" height="1920" fill="#2E5A2A" opacity=".12"/>`;
}
function gravel() {
  let s = `<rect width="1080" height="1920" fill="#3A3530"/>${rockBlobs(101, 150, -50, 1130, -50, 1970, ['#2E2A26', '#47403A', '#3A3530', '#26221F'], 30, 110)}`;
  s += `<path d="M-20 1600 Q500 1560 760 1610 L760 1980 L-20 1980Z" fill="#5A524A" stroke="${K}" stroke-width="8"/>`;
  for (let i = 0; i < 60; i++) s += `<circle cx="${(i * 97) % 760}" cy="${1630 + (i * 53) % 300}" r="${5 + (i % 4) * 3}" fill="#7A7068" stroke="${K}" stroke-width="2"/>`;
  s += `<path d="M760 1610 L1100 1600 L1100 1980 L760 1980Z" fill="#0E1B26"/>`;
  for (let i = 0; i < 8; i++) s += `<path d="M${790 + (i * 47) % 280} ${1640 + i * 36} q30 -10 60 0" stroke="#7FA6C2" stroke-width="4" fill="none" opacity=".4"/>`;
  return s;
}
const shiver = lt => Math.sin(lt * 47) * 3;

Object.assign(SCENE, {
  recap(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)]?.text || '';
    if (cur.startsWith('You voted')) return stamp(sc, lt);
    const s = /current|dragged/.test(cur)
      ? hush(() => SCENE.under(2 + lt * .5, { caps: [{ text: 'x', start: 0, end: 9 }] }))
      : hush(() => SCENE.slip(1.2 + lt * .3, { caps: [{ text: 'goes into', start: .8, end: 1.5 }], tip: '' }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title10: titleCard(10, 'BETRAYAL', lt => gravel() + fungusSpots(lt) + greenDark(lt) + dimA(.25)),
  float(lt, sc) {
    // drifting on his back, feet first, in the dark current
    let s = `<rect width="1080" height="1920" fill="#08131B"/>`;
    for (let i = 0; i < 18; i++) { const x = ((i * 173 + lt * 260) % 1300) - 150; s += `<path d="M${x} ${1250 + (i % 7) * 70} q40 -12 80 0 q40 12 80 0" stroke="#7FA6C2" stroke-width="5" fill="none" opacity=".35"/>`; }
    const mx = lerp(700, 860, clamp(lt / 6)), bob = Math.sin(lt * 2) * 12;
    s += `<g transform="translate(${mx} ${1340 + bob}) rotate(-90)">${mittsB({ x: 0, y: 0, s: .8, t: lt, dusty: true, eyes: lt > 1.2 ? 'dot' : 'shut', mouth: 'flat' })}</g>`;
    s += `<rect x="0" y="1345" width="1080" height="600" fill="#08131B" opacity=".55"/>`;
    s += fungusSpots(lt) + greenDark(lt, glowHole(mx - 250, 1330, 420, .6));
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  shore(lt, sc) {
    const cB = capWith(sc, 'Biscuit'), lick = cB && lt > cB.start;
    const crawl = clamp(lt / 3.5), px = lerp(1180, 820, crawl);
    let s = gravel() + fungusSpots(lt);
    s += `<g transform="translate(1080 0) scale(-1 1)">${prone(1080 - px - 200, { t: lt, eyes: lt > 2 ? 'dot' : 'shut', mouth: 'o' })}</g>`;
    if (lick) s += dog({ x: 280 + 30 * Math.sin((lt - cB.start) * 3), y: 1640, s: .78, t: lt, dusty: true, tongue: true, wagSpeed: 20, headTilt: 18 });
    s += greenDark(lt, glowHole(430, 1560, 360, .7));
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  cold(lt, sc) {
    const cO = capWith(sc, 'Okay.'), cW = capWith(sc, 'wrings'), huddle = cW && lt > cW.start;
    const panic = cO && lt > cO.start && !huddle, z = panic ? 2.3 : 1.5;
    const M = { x: 520 + shiver(lt), y: 1640, s: .8, t: lt, dusty: true, eyes: panic ? (Math.floor(lt * 2.2) % 2 ? 'wide' : 'worried') : 'worried', mouth: 'frown' };
    let s = gravel() + fungusSpots(lt);
    s += dog({ x: huddle ? 600 : 300, y: 1640, s: .78, t: lt, dusty: true, face: huddle ? -1 : 1, wagSpeed: 3, headTilt: huddle ? 14 : 0 }) + mittsB(M);
    s += `<path d="M${M.x + 42} ${1640 - 425} l20 -2" stroke="#4A7FD0" stroke-width="7" stroke-linecap="round"/>`;
    s += greenDark(lt, glowHole(520, 1450, 420, .65));
    s = zoomAt(520, 1300, z, s);
    return s + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, panic ? 760 : 900);
  },
  gone(lt, sc) {
    const face = Math.floor(lt / 1.2) % 2 ? -1 : 1;
    let s = gravel() + fungusSpots(lt) + dog({ x: 360, y: 1640, s: .78, t: lt, dusty: true, face, wagSpeed: .001 }) + mittsB({ x: 520, y: 1640, s: .8, t: lt, dusty: true, face, eyes: 'wide', mouth: 'flat' });
    s += greenDark(lt, glowHole(480, 1450, 380, .65));
    return s + vig('v101', .85) + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  food(lt, sc) {
    // close-up: the backpack open, nothing inside
    const open = ease(clamp((lt - .4) / .8));
    let s = `<rect width="1080" height="1920" fill="#2A2622"/>${rockBlobs(103, 120, -50, 1130, -50, 1970, ['#221E1B', '#3A3530', '#2E2A26'], 30, 110)}`;
    s += `<path d="M260 1700 Q240 1100 540 1080 Q840 1100 820 1700Z" fill="#7A5A36" stroke="${K}" stroke-width="12" stroke-linejoin="round"/>`;
    s += `<ellipse cx="540" cy="1130" rx="${240}" ry="${70 + 50 * open}" fill="#120D08" stroke="${K}" stroke-width="10"/>`;
    s += `<g transform="rotate(${-150 * open} 300 1120)"><path d="M300 1120 Q540 1000 780 1120 Q780 1200 540 1220 Q300 1200 300 1120Z" fill="#6A4C2C" stroke="${K}" stroke-width="10"/></g>`;
    s += `<g transform="translate(560 1050)">${mitten(0, 0, 80, 3)}</g>`;
    s += greenDark(lt, glowHole(540, 1250, 620, .5), .9);
    return s + vig('v102', .85) + partTag() + battery(0, 1) + caption(sc, lt, 700);
  },
  sniff(lt, sc) {
    const cN = capWith(sc, 'nose'), sn = cN && lt > cN.start, found = sn && lt > cN.end;
    const dx = sn ? lerp(420, 620, clamp((lt - cN.start) / 2)) : 420;
    let s = gravel() + fungusSpots(lt);
    if (found) s += `<g transform="translate(${dx + 140} 1655) rotate(-12)"><rect x="-38" y="-26" width="76" height="52" rx="4" fill="#EDE3CC" stroke="${K}" stroke-width="5"/><path d="M-26 -10 h50 M-26 4 h40" stroke="#3A4A6A" stroke-width="3"/></g>`;
    s += dog({ x: dx, y: 1640, s: .78, t: lt, dusty: true, walk: sn && !found ? 1 : 0, phase: lt * 8, headTilt: sn ? 36 : 0, wagSpeed: found ? 18 : 4 });
    s += mittsB({ x: 220, y: 1640, s: .8, t: lt, dusty: true, eyes: found ? 'wide' : 'dot', mouth: 'flat' });
    s += greenDark(lt, glowHole(dx + 100, 1600, 300, .7));
    if (found) s = zoomAt(dx + 120, 1600, 1 + .8 * ease(clamp((lt - cN.end) / 1.2)), s);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
});
