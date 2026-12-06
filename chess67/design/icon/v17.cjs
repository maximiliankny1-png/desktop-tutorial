// v1.7 icons from design/logo/logo_icon.svg (yellow tile, knight, "67" in Figtree 800).
// node design/icon/v17.cjs  -> design/icon/icon-1024.png (for `npx tauri icon`), Android mipmaps, public/icons/*, public/favicon*.png (v1.7.4: icon files carry a -v2 suffix so phones that cached the old ones fetch the new ones; bump it when the icon changes)
const root = require('path').resolve(__dirname, '../..');
const {chromium} = require(root + '/node_modules/playwright-core'); const fs = require('fs'); const path = require('path');
const src = fs.readFileSync(path.join(root, 'design/logo/logo_icon.svg'), 'utf8');
const inner = src.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<rect width="100" height="100" fill="#ffd23f"\/>/, '');
const Y = '#ffd23f';
const font = fs.readFileSync(path.join(root, 'public/fonts/figtree-latin-800.woff2')).toString('base64');
const css = `@font-face{font-family:Figtree;font-weight:800;src:url(data:font/woff2;base64,${font}) format('woff2')}`;
const wrap = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}">${body}</svg>`;
const rounded = wrap(100, `<rect width="100" height="100" rx="22" fill="${Y}"/>${inner}`);
const square = wrap(100, `<rect width="100" height="100" fill="${Y}"/>${inner}`);
const circle = wrap(100, `<circle cx="50" cy="50" r="50" fill="${Y}"/><g transform="translate(7 7) scale(.86)">${inner}</g>`);
const maskable = wrap(100, `<rect width="100" height="100" fill="${Y}"/><g transform="translate(10 10) scale(.8)">${inner}</g>`);
const fg = wrap(108, `<g transform="translate(21 21) scale(.66)">${inner}</g>`); // inside the 66dp safe zone
const res = path.join(root, 'android/app/src/main/res'), icons = path.join(root, 'public/icons');
const jobs = [[path.join(__dirname, 'icon-1024.png'), rounded, 1024], [path.join(icons, 'apple-touch-icon-v2.png'), square, 180], [path.join(root, 'public/apple-touch-icon.png'), square, 180],
  [path.join(icons, 'icon-192-v2.png'), rounded, 192], [path.join(icons, 'icon-512-v2.png'), rounded, 512],
  [path.join(icons, 'maskable-192-v2.png'), maskable, 192], [path.join(icons, 'maskable-512-v2.png'), maskable, 512],
  [path.join(root, 'public/favicon-32.png'), rounded, 32], [path.join(root, 'public/favicon-64.png'), rounded, 64]];
for (const [d, f] of Object.entries({mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4})) {
  jobs.push([`${res}/mipmap-${d}/ic_launcher.png`, rounded, 48 * f], [`${res}/mipmap-${d}/ic_launcher_round.png`, circle, 48 * f],
    [`${res}/mipmap-${d}/ic_launcher_foreground.png`, fg, 108 * f]);
}
(async () => {
  const b = await chromium.launch({channel: 'chrome'}); const p = await b.newPage();
  for (const [f, svg, s] of jobs) {
    await p.setViewportSize({width: s, height: s});
    await p.setContent(`<html><head><style>${css}</style></head><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg style="display:block;width:${s}px;height:${s}px" `)}</body></html>`);
    await p.evaluate(() => document.fonts.load('800 30px Figtree'));
    await p.waitForTimeout(50);
    fs.mkdirSync(path.dirname(f), {recursive: true}); await p.screenshot({path: f, omitBackground: true});
  }
  await b.close(); console.log('done', jobs.length);
})();
