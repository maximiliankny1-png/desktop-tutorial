// node render.js -> pfp.png (1080x1080) + banner.png (2560x1440) in this folder
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const k of (process.argv[2] || 'pfp,banner').split(',')) { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text()));
    await p.goto(`file://${__dirname}/brand.html?k=${k}`); await p.evaluate(() => window.READY);
    const d = await p.evaluate(() => { window.draw(); return document.getElementById('c').toDataURL('image/png'); });
    fs.writeFileSync(`${__dirname}/${k}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', k); await p.close(); }
  await b.close(); })();
