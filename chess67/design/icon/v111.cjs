// v1.11 icons from design/logo/logo_icon.svg (felt green tile, "67" whose 7 is a knight). Sizes up to 64 px use
// logo_icon-small.svg, the same drawing without the mane line.
// node design/icon/v111.cjs -> design/icon/icon-1024.png (for `npx tauri icon`), Android mipmaps, public/icons/*,
// public/logo/app-icon-128.png, public/favicon*. Icon files carry a suffix (-v3) so phones that cached the old ones
// fetch the new ones: bump it when the icon changes (index.html, manifest, InstallHint.tsx, test-v174.mjs).
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const need = (m) => { for (const p of [root, '/opt/node22/lib']) try { return require(p + '/node_modules/' + m); } catch {} throw new Error('no ' + m); };
let chromium; try { ({chromium} = need('playwright')); } catch { ({chromium} = need('playwright-core')); }
const V = 'v3', G = '#1d5b4c';
const art = (f) => fs.readFileSync(path.join(root, 'design/logo', f), 'utf8').match(/<g[\s\S]*<\/g>/)[0];
const full = art('logo_icon.svg'), small = art('logo_icon-small.svg');
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${body}</svg>`;
const at = (k, g) => `<g transform="translate(${512 * (1 - k)} ${512 * (1 - k)}) scale(${k})">${g}</g>`;
const rounded = (g) => wrap(`<rect width="1024" height="1024" rx="230" fill="${G}"/>${g}`);
const square = wrap(`<rect width="1024" height="1024" fill="${G}"/>${full}`);
const circle = (g) => wrap(`<circle cx="512" cy="512" r="512" fill="${G}"/>${at(0.84, g)}`);
const maskable = wrap(`<rect width="1024" height="1024" fill="${G}"/>${at(0.8, full)}`);
const fg = wrap(at(0.64, full)); // inside the 66dp safe zone of the 108dp adaptive layer
const res = path.join(root, 'android/app/src/main/res'), pub = path.join(root, 'public');
const jobs = [[path.join(__dirname, 'icon-1024.png'), rounded(full), 1024], [`${pub}/logo/app-icon-128.png`, rounded(full), 128],
  [`${pub}/apple-touch-icon.png`, square, 180], [`${pub}/icons/apple-touch-icon-${V}.png`, square, 180],
  [`${pub}/icons/icon-192-${V}.png`, rounded(full), 192], [`${pub}/icons/icon-512-${V}.png`, rounded(full), 512],
  [`${pub}/icons/maskable-192-${V}.png`, maskable, 192], [`${pub}/icons/maskable-512-${V}.png`, maskable, 512],
  [`${pub}/favicon-32.png`, rounded(small), 32], [`${pub}/favicon-64.png`, rounded(small), 64]];
for (const [d, f] of Object.entries({mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4})) {
  const g = f < 2 ? small : full;
  jobs.push([`${res}/mipmap-${d}/ic_launcher.png`, rounded(g), 48 * f], [`${res}/mipmap-${d}/ic_launcher_round.png`, circle(g), 48 * f],
    [`${res}/mipmap-${d}/ic_launcher_foreground.png`, fg, 108 * f]);
}
/** an .ico is a small table followed by PNG files */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let at = head.length;
  pngs.forEach(([s, b], i) => { const o = 6 + 16 * i; head[o] = s; head[o + 1] = s; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(at, o + 12); at += b.length; });
  return Buffer.concat([head, ...pngs.map(([, b]) => b)]);
}
(async () => {
  const b = await chromium.launch(process.platform === 'win32' ? {channel: 'chrome'} : {}); const p = await b.newPage();
  const shot = async (svg, s) => {
    await p.setViewportSize({width: s, height: s});
    await p.setContent(`<body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg style="display:block;width:${s}px;height:${s}px" `)}</body>`);
    return p.screenshot({omitBackground: true});
  };
  for (const [f, svg, s] of jobs) fs.writeFileSync(f, await shot(svg, s));
  const pngs = []; for (const s of [16, 32, 48, 64]) pngs.push([s, await shot(rounded(small), s)]);
  fs.writeFileSync(`${pub}/favicon.ico`, ico(pngs));
  await b.close(); console.log('done', jobs.length + 1);
})();
