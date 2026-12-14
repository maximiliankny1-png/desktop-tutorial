// node tools/trailer_peek.js plan.json outdir s1,s2,...  -> single output frames (jpg) of a promo plan, for checking
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const plan = JSON.parse(fs.readFileSync(process.argv[2])); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
  p.on('pageerror', e => console.log('[err]', e.message)); await p.goto('file://' + path.resolve(__dirname, 'trailer.html'));
  await p.evaluate(async pl => { await window.READY; await document.fonts.load('100px Anton'); await document.fonts.load('italic 700 40px Poppins'); window.setPlan(pl); }, plan);
  fs.mkdirSync(process.argv[3], { recursive: true });
  for (const s of process.argv[4].split(',').map(Number)) { const d = await p.evaluate(n => window.drawOut(n), Math.round(s * plan.fps)); fs.writeFileSync(path.join(process.argv[3], `p_${s.toFixed(1).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
