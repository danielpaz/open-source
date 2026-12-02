const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const file = path.resolve(process.argv[2]), icpt = fs.readFileSync(__dirname + '/gsite_interceptor_v2.txt', 'utf8');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? '  ok  ' : '  BAD ') + m); };
  // 1) offline: file:// and every network request refused
  { const ctx = await b.newContext({ viewport: { width: 1200, height: 800 } }); const reqs = [];
    await ctx.route(/^https?:/, r => { reqs.push(r.request().url()); r.abort(); });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + file); await pg.waitForTimeout(2500);
    ok(await pg.evaluate(() => !!(window.Blockly && Blockly.inject)), 'offline: Blockly embedded');
    ok(await pg.evaluate(() => document.getElementById('saDl').hidden), 'offline: download button hidden');
    console.log('       bar: ' + await pg.evaluate(() => document.getElementById('saBar').innerText.replace(/\s+/g, ' ')));
    await pg.click('.nav a[data-go="lab"]'); await pg.waitForTimeout(2000);
    ok(await pg.evaluate(() => !!document.querySelector('.blocklyWorkspace, .injectionDiv')), 'offline: Lab opens the block editor');
    ok(errs.length === 0, 'offline: no JS errors ' + errs.join(' / '));
    console.log('       blocked requests: ' + [...new Set(reqs.map(u => new URL(u).host))].join(', '));
    await ctx.close(); }
  // 2) Google Sites simulation: menu, Lab, download
  { const inner = http.createServer((q, r) => { r.setHeader('content-type', 'text/html');
      if (q.url.startsWith('/app')) return r.end(fs.readFileSync(file));
      r.end(`<!DOCTYPE html><style>html,body,iframe{margin:0;width:100%;height:100%;border:0}</style><iframe id=u sandbox="allow-scripts allow-popups allow-forms allow-same-origin allow-popups-to-escape-sandbox allow-downloads"></iframe><script>
      fetch('/app').then(r=>r.text()).then(app=>{const f=document.getElementById('u');f.contentWindow.document.open();
      f.contentWindow.document.write('<base href="'+location.href+'" target="_blank">'+${JSON.stringify(icpt).replace(/<\//g,"<\\/")}+app);f.contentWindow.document.close();});</script>`); }).listen(0);
    const outer = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(`<iframe src="http://127.0.0.1:${inner.address().port}/x" style="width:1100px;height:760px;border:0"></iframe>`); }).listen(0);
    const ctx = await b.newContext({ viewport: { width: 1120, height: 780 }, acceptDownloads: true });
    await ctx.route(/raw\.githubusercontent\.com/, r => r.fulfill({ body: fs.readFileSync(file), contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' } }));
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); const pops = []; ctx.on('page', p => pops.push(p.url()));
    await pg.goto(`http://localhost:${outer.address().port}/`); await pg.waitForTimeout(3500);
    const fr = pg.frames().find(f => f.parentFrame() && f.parentFrame().parentFrame());
    console.log('       bar: ' + await fr.evaluate(() => document.getElementById('saBar').innerText.replace(/\s+/g, ' ')));
    for (const g of ['path', 'lab', 'progress', 'home']) { await fr.click('.nav a[data-go="' + g + '"]'); await pg.waitForTimeout(1200);
      const st = await fr.evaluate(() => ({ studio: !document.getElementById('studio').hidden, txt: document.getElementById('pages').innerText.slice(0, 30).replace(/\s+/g, ' ') }));
      ok(pops.length === 0, 'embed: ' + g + ' -> ' + (st.studio ? 'studio' : st.txt)); }
    const dl = pg.waitForEvent('download', { timeout: 8000 }).catch(() => null);
    await fr.click('#saDl'); const d = await dl;
    if (d) { const p = await d.path(); ok(d.suggestedFilename() === 'ai2.micro.html' && fs.statSync(p).size === fs.statSync(file).size, 'embed: download ' + d.suggestedFilename() + ' ' + fs.statSync(p).size + ' bytes'); } else ok(false, 'embed: download did not start; popups ' + pops.join(','));
    ok(errs.length === 0, 'embed: no JS errors ' + errs.join(' / '));
    await ctx.close(); inner.close(); outer.close(); }
  console.log(bad ? bad + ' PROBLEM(S)' : 'ALL OK'); await b.close(); process.exit(0);
})();
