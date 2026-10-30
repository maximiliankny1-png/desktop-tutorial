// usage: node render.js stills t1,t2,...   |   node render.js video out.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const TL = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json')));
const bgPath = fs.existsSync(path.join(dir, 'bg_city.svg')) ? path.join(dir, 'bg_city.svg') : path.join(dir, '..', 'bg_city.svg');
const svg = fs.readFileSync(bgPath, 'utf8');
const BG = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))
  .replace(/id="sky"/g, 'id="bgsky"').replace(/url\(#sky\)/g, 'url(#bgsky)')
  .replace(/id="sun"/g, 'id="bgsun"').replace(/url\(#sun\)/g, 'url(#bgsun)')
  .replace(/id="fog"/g, 'id="bgfog"').replace(/url\(#fog\)/g, 'url(#bgfog)');

(async () => {
  const [mode, arg] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(dir, 'scene.html'));
  await p.evaluate(([tl, bg]) => { window.TL = tl; window.BG = bg; }, [TL, BG]);
  if (mode === 'stills') {
    for (const t of arg.split(',').map(Number)) {
      await p.evaluate(t => frame(t), t);
      await p.screenshot({ path: path.join(dir, `still_${t.toFixed(2)}.png`) });
    }
  } else {
    const fps = 30, n = Math.ceil(TL.total * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-i', path.join(dir, 'audio.wav'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium',
      '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      await p.evaluate(t => frame(t), i / fps);
      const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 300 === 0) console.log(`frame ${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
