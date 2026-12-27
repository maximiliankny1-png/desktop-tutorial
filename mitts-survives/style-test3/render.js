// node render.js stills 1,4,6.5   -> stills/t_X.jpg
// node render.js video out.mp4     -> silent 60 fps video (mux audio with sound.py output)
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const ROOT = __dirname, FPS = 60, MODE = process.argv[2], ARG = process.argv[3];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.error('PAGE', e.message)); p.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
  const vo = fs.existsSync(path.join(ROOT, 'vo/vo.json')) ? fs.readFileSync(path.join(ROOT, 'vo/vo.json'), 'utf8') : 'null';
  await p.addInitScript(`window.VO = ${vo};`);
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction('window.READY'); await p.evaluate('document.fonts.ready');
  const grab = async t => Buffer.from((await p.evaluate(t => { renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', .93); }, t)).split(',')[1], 'base64');
  if (MODE === 'stills') { fs.mkdirSync(path.join(ROOT, 'stills'), { recursive: true });
    for (const t of ARG.split(',').map(Number)) { fs.writeFileSync(path.join(ROOT, `stills/t_${t}.jpg`), await grab(t)); console.log('still', t); } }
  else { const N = Math.round((await p.evaluate('DUR')) * FPS);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', ARG]);
    for (let i = 0; i < N; i++) { const buf = await grab(i / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 0) console.log('frame', i, '/', N); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await b.close(); srv.close();
});
