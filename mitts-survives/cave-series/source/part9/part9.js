// Part 9: "The River". Loaded after part2.js .. part8.js.
const STONES = [340, 480, 620, 760], BANK_L = 260, BANK_R = 860, STONE_Y = 1600;
function riverBg(lt) {
  let s = `<rect width="1080" height="1920" fill="#4A4038"/>${rockBlobs(97, 150, -50, 1130, -50, 1970, ['#3E352E', '#574C42', '#463C34', '#2F2722'], 30, 110)}`;
  s += `<rect x="0" y="1585" width="1080" height="340" fill="#0E1B26"/>`;
  for (let i = 0; i < 26; i++) {
    const y = 1600 + (i % 9) * 36, x = ((i * 137 + lt * (240 + 40 * (i % 3))) % 1300) - 150;
    s += `<path d="M${x} ${y} q30 -10 60 0 q30 10 60 0" stroke="#7FA6C2" stroke-width="5" fill="none" opacity="${.35 + .25 * (i % 2)}" stroke-linecap="round"/>`;
  }
  s += `<path d="M-20 1600 L${BANK_L} 1600 Q${BANK_L + 30} 1640 ${BANK_L - 10} 1700 L${BANK_L - 40} 1980 L-20 1980Z" fill="#3B2F25" stroke="${K}" stroke-width="8" stroke-linejoin="round"/>`;
  s += `<path d="M1100 1600 L${BANK_R} 1600 Q${BANK_R - 30} 1640 ${BANK_R + 10} 1700 L${BANK_R + 40} 1980 L1100 1980Z" fill="#3B2F25" stroke="${K}" stroke-width="8" stroke-linejoin="round"/>`;
  for (const x of STONES) s += `<ellipse cx="${x}" cy="${STONE_Y + 8}" rx="58" ry="24" fill="#5E5650" stroke="${K}" stroke-width="7"/><path d="M${x - 30} ${STONE_Y} q30 -10 56 0" stroke="#9AA6B0" stroke-width="4" fill="none" opacity=".7"/>`;
  return s;
}
// a hop from a to b over time u (0..1): position with an arc
const hop = (a, b, u) => [lerp(a, b, u), -90 * Math.sin(Math.PI * clamp(u))];
// position along a path of x stops, each hop taking `per` seconds starting at t0
function hops(xs, t, t0, per) {
  const k = Math.floor((t - t0) / per);
  if (t < t0) return [xs[0], 0];
  if (k >= xs.length - 1) return [xs[xs.length - 1], 0];
  return hop(xs[k], xs[k + 1], ((t - t0) % per) / per);
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const cW = capWith(sc, 'whispered');
    const s = cW && lt > cW.start
      ? hush(() => SCENE.whisper(4 + lt * .3, { caps: [{ text: 'x', start: 0, end: 9 }] }))
      : hush(() => SCENE.deal(1 + lt * .2, { caps: [] }));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title9: titleCard(9, 'THE RIVER', lt => { const [th, lx, ly] = theoL(200, 1600, 1.05, {}); return riverBg(lt) + th + lit(lx, ly, 900, lt) + dimA(.3); }),
  hear(lt, sc) {
    const cS = capWith(sc, 'smiles'), smile = cS && lt > cS.start;
    const pan = 1500 + lt * 160, ph = lt * 6;
    const [th, lx, ly] = theoL(760, 1650, 1.05, { walk: smile ? 0 : 1, phase: ph, face: 1, smile });
    let s = tunnelBg(pan) + th + dog({ x: 300, y: 1640, s: .78, walk: 1, phase: ph * 1.3, t: lt, dusty: true }) + mittsB({ x: 470, y: 1640, s: .8, walk: smile ? 0 : 1, phase: ph, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' });
    s += lit(lx, ly, 760, lt);
    if (smile) s = zoomAt(770, 1240, 2.6, s);
    return s + partTag() + battery(0, 1) + caption(sc, lt, smile ? 600 : 860);
  },
  river(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)], theo = cur && cur.who;
    const [th, lx, ly] = theoL(200, 1600, 1.05, { face: 1, mouth: theo && lt < cur.end, t: lt });
    let s = riverBg(lt) + dog({ x: 40, y: 1600, s: .78, t: lt, dusty: true, wagSpeed: .001, headTilt: 10 }) + mittsB({ x: 110, y: 1600, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'o' }) + th;
    s += lit(lx, ly, 900, lt);
    if (theo) s = zoomAt(220, 1220, 1.9, s);
    return s + partTag() + battery(0, 1) + caption(sc, lt, theo ? 560 : 860);
  },
  stones(lt, sc) {
    const cG = capWith(sc, 'Theo goes'), cB = capWith(sc, 'Biscuit');
    const tPath = [200, ...STONES, 960], dPath = [40, ...STONES, 900];
    const [tx, ty] = cG ? hops(tPath, lt, cG.start + .2, .42) : [200, 0];
    const [dx, dy] = cB ? hops(dPath, lt, cB.start + .4, .38) : [40, 0];
    const [th, lx, ly] = theoL(tx, 1600 + ty, 1.05, { face: 1 });
    let s = riverBg(lt) + th + dog({ x: dx, y: 1600 + dy, s: .78, t: lt, dusty: true }) + mittsB({ x: 110, y: 1600, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' });
    s += lit(lx, ly, 900, lt);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  cross(lt, sc) {
    const c1 = capWith(sc, 'One rock'), c2 = capWith(sc, 'Two.'), c3 = capWith(sc, 'Three.'), cO = capWith(sc, 'Okay.');
    const tgt = c3 && lt > c3.start ? 3 : c2 && lt > c2.start ? 2 : c1 && lt > c1.start ? 1 : 0;
    const xs = [110, STONES[0], STONES[1], STONES[2]], at = [0, c1 ? c1.start : 0, c2 ? c2.start : 0, c3 ? c3.start : 0];
    const u = tgt ? clamp((lt - at[tgt]) / .4) : 1, [mx, my] = tgt ? hop(xs[tgt - 1], xs[tgt], u) : [110, 0];
    const wob = cO && lt > cO.start ? Math.sin(lt * 9) * 7 : 0;
    const [th, lx, ly] = theoL(960, 1600, 1.05, { face: -1 });
    let s = riverBg(lt) + th + dog({ x: 900, y: 1600, s: .78, t: lt, dusty: true, face: -1, wagSpeed: 16 }) + mittsB({ x: mx, y: 1600 + my, s: .8, t: lt, dusty: true, eyes: cO && lt > cO.start ? (Math.floor(lt * 2.2) % 2 ? 'wide' : 'worried') : 'wide', mouth: 'flat', tilt: wob });
    s += lit(lx, ly, 1000, lt);
    if (cO && lt > cO.start) s = zoomAt(STONES[2], 1300, 2.2, s);
    return s + partTag() + battery(0, 1) + caption(sc, lt, cO && lt > cO.start ? 520 : 860);
  },
  slip(lt, sc) {
    const cG = capWith(sc, 'goes into'), f = cG ? clamp((lt - cG.start + .2) / .7) : 0;
    const x = STONES[2] + 40 * f, y = 1600 + 300 * f * f, rot = 70 * f;
    const [th, lx, ly] = theoL(960, 1600, 1.05, { face: -1 });
    let s = riverBg(lt) + th + dog({ x: 900, y: 1600, s: .78, t: lt, dusty: true, face: -1, growl: f > .5, wagSpeed: .001 });
    s += `<g transform="rotate(${rot} ${x} ${y - 300})">${mittsB({ x, y, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'o' })}</g>`;
    if (f > .6) for (let i = 0; i < 9; i++) { const a = -Math.PI * (i / 8), p = clamp((lt - cG.start - .2) * 1.5); s += `<circle cx="${STONES[2] + 40 + Math.cos(a) * 140 * p}" cy="${1600 + Math.sin(a) * 160 * p}" r="${14 * (1 - p) + 4}" fill="#BFE3F7" opacity="${1 - p}"/>`; }
    s += `<rect x="0" y="1640" width="1080" height="300" fill="#0E1B26" opacity="${f > .7 ? .85 : 0}"/>`;
    s += lit(lx, ly, 1000, lt);
    return s + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 900);
  },
  under(lt, sc) {
    // underwater: tumbling in the dark current, the lantern shrinking above
    const R = sc.caps[sc.caps.length - 1].end;
    let s = `<linearGradient id="uw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D3A50"/><stop offset="1" stop-color="#020507"/></linearGradient><rect width="1080" height="1920" fill="url(#uw)"/>`;
    const lr = 220 * (1 - clamp(lt / (R + 1))) + 20;
    s += `<circle cx="760" cy="260" r="${lr}" fill="#F6C76A" opacity=".18" filter="url(#blur30)"/><circle cx="760" cy="260" r="${lr * .2}" fill="#FFE3A0" opacity=".6"/>`;
    for (let i = 0; i < 4; i++) s += `<path d="M${700 + i * 40} 300 L${400 + i * 160} 1920" stroke="#7FA6C2" stroke-width="${30 + 10 * i}" opacity=".05"/>`;
    const mx = 540 + 120 * Math.sin(lt * .7), my = 1150 + 80 * Math.sin(lt * 1.1), rot = lt * 55;
    s += `<g transform="rotate(${rot} ${mx} ${my})">${mittsB({ x: mx, y: my + 300, s: .9, t: lt, dusty: true, eyes: 'shut', mouth: 'o' })}</g>`;
    for (let i = 0; i < 22; i++) { const p = (lt * .5 + hash(i)) % 1; s += `<circle cx="${mx - 200 + 400 * hash(i + 3) + 20 * Math.sin(lt * 3 + i)}" cy="${my + 200 - p * 1100}" r="${5 + 9 * hash(i + 9)}" fill="none" stroke="#BFE3F7" stroke-width="3" opacity="${.7 * (1 - p)}"/>`; }
    for (let i = 0; i < 10; i++) { const x = ((i * 211 + lt * 500) % 1400) - 160; s += `<path d="M${x} ${300 + i * 160} h160" stroke="#7FA6C2" stroke-width="4" opacity=".25" stroke-linecap="round"/>`; }
    if (lt > R + .3) s += dimA(clamp((lt - R - .3) / 1.2) * .9);
    return s + partTag() + caption(sc, lt, 860);
  },
});
