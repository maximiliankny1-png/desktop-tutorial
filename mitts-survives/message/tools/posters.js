// node tools/posters.js outdir [name,name]  -> illustrated thumbnails (poster.html)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
  p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => console.log('[page]', m.text()));
  await p.goto('file://' + path.resolve(__dirname, 'poster.html')); fs.mkdirSync(process.argv[2], { recursive: true });
  const names = process.argv[3] ? process.argv[3].split(',') : await p.evaluate(() => NAMES);
  for (const n of names) { const d = await p.evaluate(n => poster(n), n); fs.writeFileSync(path.join(process.argv[2], n + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(n); }
  await b.close(); })();
