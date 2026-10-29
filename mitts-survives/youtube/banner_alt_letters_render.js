const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  await p.goto('file://' + path.join(__dirname, 'banner2.html'));
  await p.evaluate(async () => { await document.fonts.load('1000 100px Nunito'); build(); });
  if (process.argv[3] === 'guides') await p.evaluate(() => document.getElementById('s').insertAdjacentHTML('beforeend', '<rect x="507" y="508" width="1546" height="423" fill="none" stroke="#f0f" stroke-width="4" stroke-dasharray="16 10"/>'));
  await p.screenshot({ path: process.argv[2] });
  await b.close();
})();
