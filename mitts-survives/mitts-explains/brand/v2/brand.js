// Mitts Explains channel kit in the video style (12 Nov 2026): navy-violet space, glowing Earth / Sun / galaxy, round Mitts + Biscuit, gradient 3D title
const T = 2.2;
// a moon-like ground: a huge flat circle along the bottom with craters, specks and a lit rim
function moonGround(cx, top, R) {
  c.save(); circle(c, cx, top + R, R); const g = c.createLinearGradient(0, top, 0, top + 500); g.addColorStop(0, '#8E86C8'); g.addColorStop(1, '#3E3680'); c.fillStyle = g; c.fill();
  c.clip(); const Rn = rng(55);
  for (let i = 0; i < 46; i++) { const x = Rn() * W, d = Rn(), y = top + 30 + d * d * 420, r = (14 + Rn() * 50) * (.5 + d); ellipse(c, x, y, r, r * .32); c.fillStyle = 'rgba(40,30,110,.35)'; c.fill(); ellipse(c, x, y - r * .07, r * .9, r * .22); c.fillStyle = 'rgba(30,22,90,.35)'; c.fill(); c.beginPath(); c.ellipse(x, y, r, r * .32, 0, Math.PI * .05, Math.PI * .95); c.lineWidth = 3; c.strokeStyle = 'rgba(200,190,255,.35)'; c.stroke(); }
  [[.22, 1200, 160], [.7, 1500, 220]].forEach(([u, y, r]) => { ellipse(c, W * u, top + y - 1000 + 60, r * 2, r * .3); c.fillStyle = 'rgba(160,150,230,.18)'; c.fill(); });
  texFill('#1A1060', .3, 1); c.restore();
  c.save(); c.beginPath(); c.arc(cx, top + R, R, -Math.PI * .62, -Math.PI * .38); c.lineWidth = 6; c.strokeStyle = 'rgba(210,200,255,.6)'; c.stroke(); c.restore();
  radial(cx, top, W * .5, 'rgba(150,120,255,.12)');
}
function sparkles(L) { L.forEach(([x, y, r], i) => star4(x, y, r, '#fff', .6 + .4 * Math.sin(i * 1.7))); }

window.pfp = () => {
  space(T, 600, 470, { sun: 0, rocks: 0 });
  galaxyR(240, 250, 210, .41, .4, { a: .6 });
  radial(800, 380, 330, 'rgba(90,180,255,.35)');
  earthR(800, 380, 125, 10, { sun: [.6, -.6] });
  sparkles([[930, 210, 22], [660, 160, 14], [960, 520, 12], [170, 520, 16], [300, 780, 12]]);
  biscuitR({ x: 860, y: 1110, s: 330, t: T, flip: -1, wag: .8 });
  mittsR({ x: 420, y: 1330, s: 1100, t: T, eyes: 'open', mouth: 'smile', look: [1, -.8], light: 1, hands: { R: [.36, -.66] }, noShadow: 1 });
  postFx(T, { bloom: .3, grain: .06, vig: .45 });
};

window.banner = () => {
  space(T, 1280, 720, { sun: 0, rocks: 0 });
  galaxyR(1960, 290, 210, .41, .9, { a: .85 });
  sunR(2290, 700, 150, T, { spots: 1, prom: 1 });
  radial(330, 730, 400, 'rgba(80,170,255,.35)');
  earthR(330, 730, 190, 20, { sun: [.8, -.4] });
  moonGround(1280, 922, 5200);
  sparkles([[560, 600, 22], [1150, 560, 16], [1960, 820, 18], [700, 880, 12], [2480, 540, 14], [90, 560, 14]]);
  gradText('How everything actually works', 1505, 592, 46, ['#3BE4FF', '#57F5A8'], 6, '#1E3FC8', 800, 1, false);
  gradText('MITTS', 1505, 682, 136, ['#FFE84A', '#FF8A2A', '#F02AC8'], 14, '#5A1AA8');
  gradText('EXPLAINS', 1505, 806, 136, ['#FFE84A', '#FF8A2A', '#F02AC8'], 14, '#5A1AA8');
  biscuitR({ x: 742, y: 932, s: 185, t: T, wag: .8 });
  mittsR({ x: 915, y: 934, s: 382, t: T, eyes: 'open', mouth: 'smile', look: [1, -.2], light: 1, arms: { L: .02, R: 1.35 } });
  postFx(T, { bloom: .28, grain: .06 });
  if (new URLSearchParams(location.search).get('safe')) { c.strokeStyle = '#0f0'; c.lineWidth = 3; c.strokeRect(662, 551, 1235, 338); c.strokeRect(0, 509, 2560, 423); }
};
window.draw = () => window[KIND]();
