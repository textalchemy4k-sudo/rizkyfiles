// node tools/still.js <page.html?query> <out.png> [time_seconds] [w] [h]
const { chromium } = require('playwright'); const serve = require('./serve');
(async () => {
  const [pg, out, ts = '0', w = '1080', h = '1920'] = process.argv.slice(2);
  const s = await serve(); const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[console]', m.text()); });
  await page.goto(`http://localhost:${s.address().port}/${pg}`); await page.waitForFunction(() => window.ready === true, null, { timeout: 300000 });
  const t0 = Date.now(); await page.evaluate((t) => window.renderAt(t), +ts); console.log('frame ms', Date.now() - t0);
  await page.screenshot({ path: out }); await browser.close(); s.close();
})();
