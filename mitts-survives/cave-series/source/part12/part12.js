// Part 12: "Flood". Loaded after part2.js .. part11.js.
const LEDGE_Y = 1250;
function ledgeRock() {
  return `<path d="M700 ${LEDGE_Y} Q760 ${LEDGE_Y - 18} 1100 ${LEDGE_Y - 10} L1100 1980 L740 1980 Q690 1700 720 1500 Q690 1380 700 ${LEDGE_Y}Z" fill="#4A4038" stroke="${K}" stroke-width="9" stroke-linejoin="round"/><path d="M720 ${LEDGE_Y + 4} H1080" stroke="#6E625A" stroke-width="6"/>`;
}
function water(level, lt) {
  if (level >= 1960) return '';
  let s = `<rect x="0" y="${level}" width="1080" height="${1980 - level}" fill="#0E1B26" opacity=".88"/>`;
  for (let i = 0; i < 16; i++) { const x = ((i * 151 + lt * 300) % 1300) - 150; s += `<path d="M${x} ${level + 6 + (i % 5) * 40} q30 -10 60 0 q30 10 60 0" stroke="#7FA6C2" stroke-width="5" fill="none" opacity=".45"/>`; }
  s += `<path d="M0 ${level} Q270 ${level - 10 + 8 * Math.sin(lt * 3)} 540 ${level} T1080 ${level}" stroke="#9FC3DA" stroke-width="5" fill="none" opacity=".7"/>`;
  return s;
}
function flood(lt, level, o = {}) {
  const jit = o.shake ? Math.sin(lt * 60) * 5 : 0;
  let s = `<g transform="translate(${jit} ${jit * .5})">` + greenTunnel(1800, lt) + ledgeRock() + (o.chars || '') + water(level, lt) + (o.front || '') + `</g>`;
  return s + greenDark(lt, glowHole(o.lx ?? 600, o.ly ?? 1400, 520, .55));
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const cB = capWith(sc, 'breeze');
    const s = cB && lt > cB.start
      ? hush(() => SCENE.still(2 + (lt - cB.start) * .5, { caps: [{ text: 'breathing', start: 1, end: 2 }, { text: 'x', start: 2, end: 9 }] }))
      : hush(() => SCENE.sky(3 + lt * .3, { caps: [{ text: 'run', start: 1, end: 2 }] }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title12: titleCard(12, 'FLOOD', lt => flood(lt, 1700, {}) + dimA(.25)),
  rumble(lt, sc) {
    let chars = dog({ x: 360, y: 1640, s: .78, t: lt, dusty: true, growl: true, wagSpeed: .001 }) + mittsB({ x: 540, y: 1640, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'o' });
    for (let i = 0; i < 16; i++) { const p = (lt * .9 + hash(i)) % 1; chars += `<circle cx="${80 + 920 * hash(i + 4)}" cy="${200 + p * 1400}" r="${3 + 3 * hash(i)}" fill="#8A7A6A" opacity="${1 - p}"/>`; }
    return flood(lt, 1990, { chars, shake: true }) + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  rise(lt, sc) {
    const level = lerp(1700, 1470, clamp(lt / (sc.dur - .5)));
    const chars = mittsB({ x: 520, y: 1640, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'o' });
    const front = dog({ x: 340 + 20 * Math.sin(lt * 2), y: Math.min(1640, level + 70), s: .78, t: lt, walk: 1, phase: lt * 12, dusty: true });
    for (let i = 0; i < 4; i++) { const p = (lt * 1.5 + i / 4) % 1; }
    return flood(lt, level, { chars, front, shake: true }) + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  think(lt, sc) {
    const cU = capWith(sc, 'Go up'), up = cU && lt > cU.start;
    const chars = mittsB({ x: 520, y: 1640, s: .8, t: lt, dusty: true, eyes: up ? 'wide' : (Math.floor(lt * 2.2) % 2 ? 'wide' : 'worried'), mouth: 'flat', tilt: up ? -20 : 0 });
    const front = dog({ x: 360, y: 1540, s: .78, t: lt, walk: 1, phase: lt * 12, dusty: true });
    let s = flood(lt, 1470, { chars, front });
    s = up ? zoomAt(760, LEDGE_Y, 1 + .3 * ease(clamp((lt - cU.start) / 1)), s) : zoomAt(520, 1240, 2.2, s);
    return s + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, up ? 900 : 760);
  },
  climb(lt, sc) {
    const cS = capWith(sc, 'slip'), cK = capWith(sc, 'keeps'), cE = capWith(sc, 'reaches');
    const lift = ease(clamp((lt - .4) / 1)), c = ease(clamp((lt - 1.6) / (cK ? cK.start - 1.6 : 2)));
    const slipD = cS && lt > cS.start && lt < cS.end ? 50 : 0;
    const level = cE ? lerp(1470, LEDGE_Y + 22, ease(clamp((lt - (cK ? cK.start : 3)) / (cE.start + 1 - (cK ? cK.start : 3))))) : 1470;
    const dx = lerp(600, 900, lift), dy = lerp(1540, LEDGE_Y, lift);
    const mx = lerp(560, 820, c), my = lerp(1640, LEDGE_Y, c) + slipD;
    const chars = dog({ x: dx, y: dy, s: .78, t: lt, dusty: true, face: -1, wagSpeed: 8 }) + mittsB({ x: mx, y: my, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: slipD ? 'o' : 'flat', face: c > .9 ? -1 : 1 });
    return flood(lt, level, { chars, lx: 800, ly: 1200 }) + partTag() + battery(0, 1) + caption(sc, lt, 760);
  },
  help(lt, sc) {
    const cT = capWith(sc, "It's Theo"), seen = cT && lt > cT.start - .3;
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)];
    let chars = dog({ x: 900, y: LEDGE_Y, s: .78, t: lt, dusty: true, face: -1, growl: true, wagSpeed: .001 }) + mittsB({ x: 800, y: LEDGE_Y, s: .8, t: lt, dusty: true, face: -1, eyes: 'wide', mouth: 'o' });
    const bob = Math.sin(lt * 2.4) * 14;
    let front = `<ellipse cx="230" cy="${LEDGE_Y + 40}" rx="90" ry="40" fill="#5E5650" stroke="${K}" stroke-width="7"/>`;
    front += `<g transform="translate(250 ${LEDGE_Y + 30 + bob})"><path d="M-20 -60 L-90 -10 M20 -60 L70 -110" stroke="${K}" stroke-width="13" stroke-linecap="round"/><circle cx="0" cy="-110" r="64" fill="#D9D5CC" stroke="${K}" stroke-width="7"/><circle cx="36" cy="-116" r="8" fill="${K}"/>${cur && cur.who && lt < cur.end ? `<ellipse cx="34" cy="-80" rx="9" ry="12" fill="${K}"/>` : ''}</g>`;
    front += `<g transform="translate(330 ${LEDGE_Y + 20 + bob * .6}) rotate(30) scale(.6)">${lantern(0, 0, 1, 0)}</g>`;
    let s = flood(lt, LEDGE_Y + 22, { chars, front, lx: 500, ly: 1200 });
    if (seen) s = zoomAt(260, LEDGE_Y - 40, 1 + .9 * ease(clamp((lt - cT.start + .3) / 1.2)), s);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 760);
  },
});
