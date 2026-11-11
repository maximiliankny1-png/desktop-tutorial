// node tools/thumbs.js specs.json outdir  -> one PNG per spec (name.png)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
  p.on('pageerror', e => console.log('[err]', e.message)); await p.goto('file://' + path.resolve(__dirname, 'thumb.html'));
  const specs = JSON.parse(fs.readFileSync(process.argv[2])); fs.mkdirSync(process.argv[3], { recursive: true });
  for (const s of specs) { const d = await p.evaluate(s => make(s), s); fs.writeFileSync(path.join(process.argv[3], s.name + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(s.name); }
  await b.close(); })();
