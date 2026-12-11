// node tools/export_glb.js assets/rizky_r6.glb  -> skinned R6 character with all action clips
const fs = require('fs'); const { chromium } = require('playwright'); const serve = require('./serve');
(async () => { const s = await serve(); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 200, height: 200 } }); p.on('pageerror', (e) => console.log('[err]', e.message));
  await p.goto(`http://localhost:${s.address().port}/rig.html?clip=idle`); await p.waitForFunction(() => window.ready === true);
  const b64 = await p.evaluate(() => window.exportGLB()); fs.writeFileSync(process.argv[2], Buffer.from(b64, 'base64'));
  console.log('wrote', process.argv[2], (fs.statSync(process.argv[2]).size / 1e6).toFixed(2), 'MB'); await b.close(); s.close(); })();
