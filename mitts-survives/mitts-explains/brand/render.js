const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/brand.html'); await p.evaluate(() => document.fonts.load('700 40px Poppins'));
  for (const k of ['pfp', 'banner']) { const d = await p.evaluate(k => window[k](), k); fs.writeFileSync(__dirname + `/${k}.png`, Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
