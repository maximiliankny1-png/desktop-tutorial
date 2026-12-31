// node tools/shot.js page.html out.jpg [t]  -> screenshot of a test page after draw(t)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('[err]', e.message)); await p.goto('file://' + require('path').resolve(process.argv[2]));
  const ts = (process.argv[4] || '0').split(',').map(Number); const out = process.argv[3];
  for (const t of ts) { await p.evaluate(t => draw(t), t); await p.screenshot({ path: ts.length > 1 ? out.replace('.jpg', `_${t}.jpg`) : out, type: 'jpeg', quality: 85 }); }
  await b.close(); })();
