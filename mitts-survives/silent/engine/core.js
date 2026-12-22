// ---------- THE HAVEN engine core: 1920x1080, "Lamplight" style (flat shapes, no outlines, warm key light, soft glows, grain) ----------
const W = 1920, H = 1080, FPS = 60, SS = 1; // logical 1920x1080, rendered at 1920x1080 (1080p rule, 24 Nov), 60 fps for smoother motion
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const bo = t => { t = clamp(t); const c1 = 1.8, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hx = h => h[0] === 'r' ? h.slice(h.indexOf('(') + 1, -1).split(',').slice(0, 3).map(Number) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(',')})`; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); };
const fl = (c, col) => { c.fillStyle = col; c.fill(); };
const poly = (c, pts, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (col) fl(c, col); };
const cap = (c, x1, y1, x2, y2, w, col) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function glow(c, x, y, r, col, a) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
const GL_AMBER = 'rgba(255,190,100,A)', GL_RED = 'rgba(255,60,50,A)', GL_TEAL = 'rgba(120,230,220,A)', GL_WHITE = 'rgba(255,255,240,A)';
function vgrad(c, x, y, w, h, stops) { const g = c.createLinearGradient(0, y, 0, y + h); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(x, y, w, h); }
// parallax layer: d = 1 moves with the world, d = 0 is glued to the screen. Draws in that layer's own coordinates.
function layer(c, cam, d, fn) {
  const zd = 1 + (cam.z - 1) * d, cx = cam.x * d + 960 * (1 - d), cy = cam.y * d + 540 * (1 - d);
  c.save(); c.translate(960, 540); if (window.ROLL) c.rotate(window.ROLL * (.4 + .6 * d)); c.scale(zd, zd); c.translate(-cx, -cy); fn(); c.restore();
}
const shake = (t, a, f = 1) => [Math.sin(t * 31 * f) * a * .6 + Math.sin(t * 17.3 * f) * a * .4, Math.cos(t * 27 * f) * a * .5 + Math.sin(t * 13.1 * f) * a * .5];
