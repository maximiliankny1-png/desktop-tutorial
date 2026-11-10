const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.evaluate(async () => { await window.READY; });
  console.log(await p.evaluate(f => { try { renderFrame(f); return 'ok'; } catch (e) { return e.stack; } }, +process.argv[2]));
  await b.close(); })();
