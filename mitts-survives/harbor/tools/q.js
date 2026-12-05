const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.evaluate(async () => { await window.READY; });
  console.log(await p.evaluate(t => { const si = sceneAt(t), S = SC[si]; const sh = SHOTS.find(s => t >= s.t0 && t < s.t1); return JSON.stringify({ id: S.id, set: setAt(S, t), sh: { cam: sh.cam, who: sh.who }, cam: camFor(sh, t), chars: Object.keys(S.chars).map(id => { const q = charState(si, id, t); return [id, Math.round(q.x), Math.round(q.y), q.pose]; }) }); }, +process.argv[2]));
  await b.close(); })();
