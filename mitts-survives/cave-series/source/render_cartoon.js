// Re-render a finished part in the cartoon style (cartoon.js), reusing the original video's final audio.
// usage: node render_cartoon.js <partDir> <original.mp4> <out.mp4>      (Part 1's partDir is source/ itself)
//        node render_cartoon.js <partDir> stills t1,t2,... <outDir>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const [partDir, a2, a3, a4] = process.argv.slice(2).map((x, i) => (i === 1 && x === 'stills') ? x : x);
const dir = path.resolve(partDir);
const TL = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json')));
const svg = fs.readFileSync(path.join(__dirname, 'bg_city.svg'), 'utf8');
const BG = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))
  .replace(/id="sky"/g, 'id="bgsky"').replace(/url\(#sky\)/g, 'url(#bgsky)')
  .replace(/id="sun"/g, 'id="bgsun"').replace(/url\(#sun\)/g, 'url(#bgsun)')
  .replace(/id="fog"/g, 'id="bgfog"').replace(/url\(#fog\)/g, 'url(#bgfog)');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(dir, 'scene.html'));
  await p.evaluate(([tl, bg]) => { window.TL = tl; window.BG = bg; }, [TL, BG]);
  await p.addScriptTag({ path: path.join(__dirname, 'cartoon.js') });
  if (a2 === 'stills') {
    for (const t of a3.split(',').map(Number)) {
      await p.evaluate(t => frame(t), t);
      await p.screenshot({ path: path.join(a4, `c_${t.toFixed(2)}.png`) });
    }
  } else {
    const fps = 30, n = Math.ceil(TL.total * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-i', a2, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium',
      '-c:a', 'copy', '-shortest', '-movflags', '+faststart', a3], { stdio: ['pipe', 'inherit', 'inherit'] });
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
