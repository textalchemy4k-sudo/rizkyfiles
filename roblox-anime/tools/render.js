// node tools/render.js <page> <out.mp4> <fromFrame> <toFrame> [w h fps]  — renders frames via window.renderAt(t) and pipes JPEGs to ffmpeg
const { spawn } = require('child_process'); const { chromium } = require('playwright'); const serve = require('./serve');
(async () => {
  const [pg, out, f0, f1, w = '1080', h = '1920', fps = '30'] = process.argv.slice(2);
  const s = await serve(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', (e) => console.log('[err]', e.message));
  await p.goto(`http://localhost:${s.address().port}/${pg}`); await p.waitForFunction(() => window.ready === true, null, { timeout: 300000 });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = +f0; f < +f1; f++) {
    await p.evaluate((t) => window.renderAt(t), f / +fps); const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 60 === 0) console.log(out, 'frame', f, ((Date.now() - t0) / 1000 / Math.max(1, f - f0 + 1)).toFixed(2), 's/f');
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await b.close(); s.close(); console.log('done', out);
})();
