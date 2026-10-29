const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  await p.goto('file://' + path.join(__dirname, 'banner_source.html'));
  await p.evaluate(() => build());
  await p.screenshot({ path: process.argv[2] });
  await b.close();
})();
