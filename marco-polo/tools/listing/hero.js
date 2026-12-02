// Gera addon/listagem/screenshots/00-hero-{en,pt,es}.png (2560×1600): a captura de destaque da listagem.
// Uso: node tools/listing/hero.js   (depois de tools/listing/shots.py, que gera as capturas usadas aqui)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..'), SHOTS = path.join(ROOT, 'addon', 'listagem', 'screenshots');
(async () => {
  const b = await chromium.launch();
  for (const l of ['en', 'pt', 'es']) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    await p.goto('file://' + path.join(__dirname, 'hero.html') + '?lang=' + l);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(SHOTS, `00-hero-${l}.png`) }); await p.close();
    console.log('ok', l);
  }
  await b.close();
})();
