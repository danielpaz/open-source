// Teste dos eventos GA4 (data-micro-ga-ev): serve o repositório como https://app.microlearn.website com rotas simuladas.
// Uso: NODE_PATH=$(npm root -g) node tools/gaev_test.js .
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2];
const CT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp' };
function jwt() { const b = s => Buffer.from(JSON.stringify(s)).toString('base64url'); return b({ alg: 'none' }) + '.' + b({ sub: '1', email: 't@x.com', name: 'Test', exp: Math.floor(Date.now() / 1000) + 3600 }) + '.x'; }
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext();
  const errors = [];
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'app.microlearn.website') {
      let p = path.join(ROOT, decodeURIComponent(u.pathname)); if (p.endsWith('/')) p += 'index.html';
      if (fs.existsSync(p) && fs.statSync(p).isFile()) return r.fulfill({ status: 200, contentType: CT[path.extname(p)] || 'application/octet-stream', body: fs.readFileSync(p) });
      return r.fulfill({ status: 404, body: '' });
    }
    if (u.hostname === 'www.googletagmanager.com') return r.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
    if (/script\.google/.test(u.hostname)) {
      const b = JSON.parse(r.request().postData() || '{}'); const st = { p: b.p, lessons: 12, done: [], passed: false, cert: null };
      const R = { 'progress.mark': { status: st }, 'status': { status: st }, 'exam.start': { exam: { attempt: 1, k: 0, qs: [] } }, 'exam.finish': { result: { score: 85, passed: true, status: st } },
        'cert.checkout': { checkout: { url: 'https://checkout.stripe.com/x' } }, 'cert.confirm': { checkout: { cert: { code: 'C1' } } }, 'cert.pdf': { pdf: { name: 'c.pdf', data: '' } } }[b.action] || {};
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true }, R)) });
    }
    if (/googleapis\.com/.test(u.hostname)) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"1","webViewLink":"https://docs.google.com/x"}' });
    return r.fulfill({ status: 200, body: '' }); // CDNs, GIS etc.
  });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(String(e)));
  const evs = async () => pg.evaluate(() => (window.dataLayer || []).filter(a => a[0] === 'event').map(a => [a[1], a[2]]));
  const ok = []; const check = (c, m) => { ok.push((c ? 'PASS ' : 'FAIL ') + m); };

  // 1) painel
  await pg.goto('https://app.microlearn.website/'); await pg.waitForTimeout(800);
  await pg.evaluate(t => sessionStorage.setItem('micro.cert.tok', JSON.stringify({ tok: t })), jwt());
  await pg.evaluate(() => sessionStorage.setItem('micro.cert.tok', '{"tok":"again"}')); // 2ª gravação não conta
  await pg.evaluate(() => { const a = document.querySelector('a.cls'); a.addEventListener('click', e => e.preventDefault()); a.click(); const o = document.querySelector('[data-open]'); o.addEventListener('click', e => e.preventDefault()); o.click(); });
  await pg.evaluate(() => fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', { method: 'POST', body: 'x' }));
  await pg.waitForTimeout(300);
  let E = await evs(); const nm = E.map(e => e[0]);
  check(nm.filter(n => n === 'login').length === 1 && E.find(e => e[0] === 'login')[1].method === 'Google', 'login 1x (method Google)');
  const sh = E.find(e => e[0] === 'share'); check(sh && sh[1].method === 'Google Classroom' && sh[1].item_id === 'ai2', 'share Classroom item_id=ai2 → ' + JSON.stringify(sh && sh[1]));
  const sc = E.find(e => e[0] === 'select_content'); check(sc && sc[1].item_id === 'ai2', 'select_content ai2');
  const sd = E.find(e => e[0] === 'save_to_drive'); check(sd && sd[1].content_type === 'progress_report' && sd[1].course_id === 'home', 'save_to_drive progress_report');
  check(E.every(e => e[1].ui_lang), 'ui_lang em todos');
  check(!JSON.stringify(E).includes('t@x.com'), 'sem e-mail nos eventos');

  // 2) curso (SQL): ações do servidor de certificação
  await pg.goto('https://app.microlearn.website/sql/'); await pg.waitForTimeout(1200);
  const api = await pg.evaluate(() => window.__MICRO_CERT && window.__MICRO_CERT.api);
  await pg.evaluate(async (api) => {
    const call = b => fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b) }).then(r => r.json());
    await call({ action: 'progress.mark', p: 'sql', lessons: ['l1'] });
    await call({ action: 'progress.mark', p: 'sql', lessons: ['a', 'b', 'c', 'd', 'e'] });
    await call({ action: 'exam.start', p: 'sql' });
    await call({ action: 'exam.finish', p: 'sql', attempt: 1 });
    await call({ action: 'cert.checkout', p: 'sql', name: 'X' });
    await call({ action: 'cert.confirm', p: 'sql', session: 'cs_test_abcdef' });
    await call({ action: 'cert.pdf', p: 'sql' });
  }, api);
  await pg.waitForTimeout(400);
  E = await evs(); const n2 = E.map(e => e[0]);
  check(!!api, 'API do certificado encontrada: ' + api);
  check(n2.filter(n => n === 'lesson_complete').length === 1 && E.find(e => e[0] === 'lesson_complete')[1].lesson_id === 'l1', 'lesson_complete 1x (l1)');
  const ps = E.find(e => e[0] === 'progress_sync'); check(ps && ps[1].lesson_count === 5, 'progress_sync 5');
  check(n2.includes('exam_start'), 'exam_start');
  const ef = E.find(e => e[0] === 'exam_finish'); check(ef && ef[1].score === 85 && ef[1].passed === 'yes', 'exam_finish 85 yes');
  check(n2.includes('exam_pass'), 'exam_pass');
  const bc = E.find(e => e[0] === 'begin_checkout'); check(bc && bc[1].value === 0.99 && bc[1].currency === 'USD' && bc[1].items[0].item_id === 'cert_sql', 'begin_checkout');
  const pu = E.find(e => e[0] === 'purchase'); check(pu && pu[1].transaction_id === 'cs_test_abcdef' && pu[1].course_id === 'sql', 'purchase');
  check(n2.includes('cert_issued') && n2.includes('cert_download'), 'cert_issued + cert_download');
  check(E.filter(e => e[0] !== 'login').every(e => e[1].course_id === 'sql'), 'course_id=sql');

  // 3) as respostas continuam chegando ao app sem alteração
  const body = await pg.evaluate(async (api) => (await fetch(api, { method: 'POST', body: JSON.stringify({ action: 'exam.finish', p: 'sql' }) })).json(), api);
  check(body.ok && body.result.score === 85, 'resposta intacta para o app');

  // 4) fora do host do app: nada é instalado
  await pg.route('http://localhost:9/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: fs.readFileSync(path.join(ROOT, 'sql/index.html')) }));
  await pg.goto('http://localhost:9/sql/'); await pg.waitForTimeout(500);
  check(await pg.evaluate(() => !window.__microGaEv && !window.MicroGA), 'inativo fora de app.microlearn.website');

  const real = errors.filter(e => !/google is not defined/.test(e)); // GIS simulado vazio
  check(real.length === 0, 'sem erros de página ' + real.slice(0, 3).join(' | '));
  console.log(ok.join('\n')); await br.close();
  process.exit(ok.some(s => s.startsWith('FAIL')) ? 1 : 0);
})();
