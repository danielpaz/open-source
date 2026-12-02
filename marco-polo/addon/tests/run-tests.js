// Testes de ponta a ponta: Code.gs real + App.html real, ligados por um google.script.run simulado
const { JSDOM } = require('jsdom'), fs = require('fs'), assert = require('assert');
const { makeEnv } = require('./gas-mock');
const APP = fs.readFileSync(__dirname + '/../apps-script/App.html', 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0; const ok = (cond, msg) => { assert.ok(cond, msg); pass++; console.log('  ✓ ' + msg) };

function openDialog(env, lang = 'pt') {
  const errs = [];
  const dom = new JSDOM(APP, { url: 'https://n-abc-script.googleusercontent.com/', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) {
    w.matchMedia = () => ({ matches: false });
    Object.defineProperty(w.navigator, 'language', { value: lang });
    const { createCanvas } = require('@napi-rs/canvas');
    w.HTMLCanvasElement.prototype.getContext = function () { if (!this._c || this._c.width !== this.width || this._c.height !== this.height) this._c = createCanvas(this.width || 300, this.height || 150); return this._c.getContext('2d') };
    w.document.fonts = { ready: Promise.resolve(), load: () => Promise.resolve([]) };
    const run = () => { let ok, fail; const p = new Proxy({}, { get(_, name) {
      if (name === 'withSuccessHandler') return f => { ok = f; return p };
      if (name === 'withFailureHandler') return f => { fail = f; return p };
      return (...args) => setTimeout(() => {   // o google.script.run é assíncrono e serializa os dados
        try { const r = env.ctx[name](...JSON.parse(JSON.stringify(args))); ok && ok(r === undefined ? undefined : JSON.parse(JSON.stringify(r))) }
        catch (e) { env.serverErrors = (env.serverErrors || []).concat(e.message); fail && fail(e) }
      }, 5);
    } }); return p };
    w.google = { script: { get run() { return run() }, host: { close() {} } } };
  } });
  dom.window.addEventListener('error', e => errs.push(e.message));
  return { w: dom.window, d: dom.window.document, errs };
}
const q = (o, s) => o.d.querySelector(s);
const qa = (o, s) => [...o.d.querySelectorAll(s)];
const fire = (o, el, type) => el.dispatchEvent(new o.w.Event(type, { bubbles: true }));
const pick = (o, txt) => qa(o, '#menu [data-i]').find(b => b.textContent.includes(txt)).click();
const settle = () => sleep(700);   // espera o salvamento agrupado (500 ms) e a resposta do servidor
const projTabs = env => env.ss.sheets.filter(s => s.meta.some(m => m.getKey() === 'marcopolo.project'));

(async () => {
  const env = makeEnv();
  console.log('1. Menu do complemento');
  env.ctx.onOpen({}); ok(env.log.some(l => l === 'menu Abrir o Marco Polo | Roadmap executivo | Guia do usuário'), 'menu em português conforme o idioma da conta');
  env.ctx.mpOpenRoadmap(); ok(env.cache.get('mp.start') === 'road' && env.log.some(l => l === 'dialog Marco Polo 260x90'), 'Roadmap executivo abre a janela de medição e guarda a tela inicial');
  env.ctx.mpShowSized(1286, 598); ok(env.log.some(l => l === 'dialog Marco Polo 1286x598'), 'notebook 1366×768: o app abre em 1286×598, cabendo na tela');
  env.ctx.mpShowSized(2480, 1300); ok(env.log.some(l => l === 'dialog Marco Polo 1400x880'), 'monitor grande: o app abre no tamanho máximo, 1400×880');
  env.cache.delete('mp.start');

  console.log('2. Planilha nova, sem projetos');
  let A = openDialog(env); await sleep(60);
  ok(q(A, '#loading').hidden, 'carregou a planilha e escondeu a tela de carregamento');
  ok(!q(A, '#v-pf').hidden && q(A, '#pf-sample'), 'abre na visão do portfólio com o botão de projeto de exemplo');
  ok(q(A, '#pname').value === 'Planilha de teste', 'o portfólio tem o nome da planilha');
  q(A, '#pf-sample').click(); await settle();
  let tabs = projTabs(env); ok(tabs.length === 1, 'o projeto de exemplo virou uma aba');
  let sh = tabs[0], rows = sh.rows();
  ok(rows[0][0] === 'EAP' && rows[0][8] === 'Marco' && rows[0][9] === 'Responsável' && rows[0][10] === 'ID', 'cabeçalho em português, com Responsável em J e ID em K');
  ok(rows.length === 20, `uma linha por tarefa (${rows.length - 1} tarefas)`);
  ok(rows.some(r => r[0] === '1.4' && r[8] === true), 'marco gravado com a caixa de seleção marcada');
  ok(rows[2][2] instanceof Date, 'datas gravadas como datas de verdade');
  ok(sh.cell(2, 1).f === '@' && typeof rows.find(r => r[0] === '1.1')[0] === 'string', 'EAP gravada como texto (1.1 não vira número)');
  ok(!sh.hidden.has(10) && sh.hidden.has(11) && sh.hidden.has(12) && sh.frozen === 1, 'Responsável visível, colunas K e L ocultas e cabeçalho congelado');
  ok(!q(A, '#savest').hidden && q(A, '#savest').textContent.includes('Salvo na planilha'), 'indicador mostra "Salvo na planilha"');

  console.log('3. Editar no Marco Polo');
  const name = q(A, '#pname'); name.focus(); name.value = 'Lançamento App 2027'; fire(A, name, 'input'); await settle();
  ok(projTabs(env)[0].name === 'Lançamento App 2027', 'renomear o projeto renomeia a aba');
  qa(A, '.row').find(r => r.textContent.includes('Wireframes')).click();
  const pr = q(A, '#f-prog'); pr.value = '60'; fire(A, pr, 'input'); fire(A, pr, 'change'); await settle();
  ok(projTabs(env)[0].rows().find(r => r[1] === 'Wireframes')[5] === 60, 'o progresso alterado chega à planilha');
  const ow = q(A, '#f-owner'); ow.focus(); ow.value = '  Ana   Souza '; fire(A, ow, 'input'); fire(A, ow, 'change'); await settle();
  ok(projTabs(env)[0].rows().find(r => r[1] === 'Wireframes')[9] === 'Ana Souza', 'o responsável chega à coluna J, sem espaços sobrando');
  ok(qa(A, '.row').find(r => r.textContent.includes('Wireframes')).querySelector('.ow').textContent === 'Ana Souza', 'o responsável aparece na grade');
  ok(qa(A, '.lbl').some(l => l.textContent.includes('Wireframes') && l.querySelector('.ow')?.textContent === 'Ana Souza'), 'e ao lado da barra');
  q(A, '#b-ms').click(); await settle();
  ok(projTabs(env)[0].rows().some(r => r[1] === 'Novo marco' && r[8] === true && r[4] === 0), 'marco novo vira linha com duração 0');
  q(A, '#b-lang').click(); pick(A, 'English'); await settle();
  ok(projTabs(env)[0].rows()[0][0] === 'WBS', 'trocar o idioma regrava o cabeçalho em inglês');
  ok(JSON.parse(env.user.getProperty('mp.user')).lang === 'en', 'o idioma fica salvo só para o usuário');
  q(A, '#b-lang').click(); pick(A, 'Português'); await settle();

  console.log('4. Reabrir o diálogo: tudo volta igual');
  const snap = o => qa(o, '.row').map(r => r.textContent).join('|');
  const before = snap(A), saves = env.log.length;
  let B = openDialog(env); await sleep(60);
  ok(snap(B) === before, 'a grade reaberta é idêntica à anterior');
  await settle(); ok(!(env.serverErrors || []).length, 'nenhum erro no servidor');

  console.log('5. Editar a aba direto no Sheets');
  sh = projTabs(env)[0];
  const r11 = sh.rows().findIndex(r => r[0] === '1.1') + 1;
  sh.cell(r11, 2).v = 'Entrevistas (renomeada na planilha)'; sh.cell(r11, 10).v = 'Bruno';
  const n = sh.getLastRow() + 1;
  sh.cell(n, 1).v = '1.6'; sh.cell(n, 2).v = 'Tarefa digitada no Sheets'; sh.cell(n, 3).v = new Date(Date.UTC(2026, 10, 2)); sh.cell(n, 5).v = 3; sh.cell(n, 7).v = '1.3';
  ok(sh.cell(n, 1).f === '@', 'linhas novas abaixo dos dados já ficam como texto na EAP');
  let C = openDialog(env); await sleep(60);
  const rowsC = qa(C, '.row').map(r => r.textContent);
  ok(rowsC.some(t => t.includes('Entrevistas (renomeada na planilha)')), 'a edição feita no Sheets aparece no Marco Polo');
  ok(rowsC.some(t => t.includes('Entrevistas (renomeada na planilha)') && t.includes('Bruno')), 'o responsável digitado no Sheets aparece no Marco Polo');
  ok(rowsC.some(t => t.startsWith('1.6') && t.includes('Tarefa digitada no Sheets')) || rowsC.some(t => t.includes('Tarefa digitada no Sheets')), 'a linha digitada à mão vira tarefa dentro da fase 1');
  await settle();
  const typed = projTabs(env)[0].rows().find(r => r[1] === 'Tarefa digitada no Sheets');
  ok(typed && /^t/.test(typed[10]), 'a tarefa digitada ganhou ID automaticamente, na coluna K');
  ok(typed[6] === '1.3', 'a predecessora digitada (1.3) foi mantida');

  console.log('6. Aba duplicada pelo usuário');
  const dup = env.ss.insertSheet('Cópia de projeto', env.ss.sheets.length);
  projTabs(env)[0].rows().forEach((r, i) => r.forEach((v, j) => { dup.cell(i + 1, j + 1).f = projTabs(env)[0].cell(i + 1, j + 1).f; dup.cell(i + 1, j + 1).v = v }));
  dup.addDeveloperMetadata('marcopolo.project', projTabs(env)[0].meta[0].getValue());
  let D2 = openDialog(env); await sleep(60);
  ok(qa(D2, '.pj').length === 2, 'a aba duplicada aparece como um segundo projeto');
  ok(new Set(projTabs(env).map(s => s.meta[0].getValue())).size === 2, 'a cópia recebeu um ID próprio');

  console.log('6b. Aba antiga, sem a coluna Responsável');
  const old = env.ss.insertSheet('Projeto antigo', env.ss.sheets.length);
  [['EAP','Nome','Início','Fim','Duração (dias)','Progresso (%)','Predecessoras','Cor','Marco','ID','Recolhida'],
   ['1','Fase antiga','','','','','','','','tOld1',true],
   ['1.1','Tarefa antiga',new Date(Date.UTC(2026,10,2)),new Date(Date.UTC(2026,10,5)),4,25,'','','','tOld2','']].forEach((r, i) => r.forEach((v, j) => { old.cell(i + 1, j + 1).v = v }));
  old.addDeveloperMetadata('marcopolo.project', 'pOld000001'); old.hideColumns(10, 2);
  let O = openDialog(env); await sleep(60); await settle();
  const oldRows = projTabs(env).find(s => s.name === 'Projeto antigo').rows();
  ok(oldRows[0][9] === 'Responsável' && oldRows[0][10] === 'ID', 'a aba antiga ganha a coluna Responsável');
  ok(oldRows.find(r => r[1] === 'Tarefa antiga')[10] === 'tOld2' && oldRows.find(r => r[1] === 'Fase antiga')[11] === true, 'IDs e estado recolhido foram mantidos');
  const oldSh = projTabs(env).find(s => s.name === 'Projeto antigo');
  ok(!oldSh.hidden.has(10) && oldSh.hidden.has(11) && oldSh.hidden.has(12), 'a coluna J volta a aparecer e K e L ficam ocultas');
  q(O, '#b-more'); qa(O, '.pjn').find(b => b.textContent.includes('Projeto antigo')).click(); q(O, '#b-more').click(); pick(O, 'Excluir projeto'); q(O, '[data-m=ok]').click(); await settle();

  console.log('7. Roadmap e ajustes');
  q(D2, '#b-road').click(); await sleep(30);
  q(D2, '#r-edit').click(); const ti = q(D2, '#re-title'); ti.value = 'Roadmap para a diretoria'; fire(D2, ti, 'input'); await settle();
  ok(JSON.stringify(JSON.parse(env.doc.getProperty('mp.roadEdits'))).includes('Roadmap para a diretoria'), 'ajustes do roadmap ficam guardados na planilha');
  let E = openDialog(env); await sleep(60); q(E, '#b-road').click(); await sleep(30); q(E, '#r-edit').click();
  ok(q(E, '#re-title').value === 'Roadmap para a diretoria', 'quem reabre vê os mesmos ajustes do roadmap');
  ok(Buffer.byteLength(env.doc.getProperty('mp.settings')) < 9216 && Buffer.byteLength(env.doc.getProperty('mp.roadEdits')) < 9216, 'propriedades dentro do limite de 9 KB');

  console.log('8. Excluir projeto');
  q(E, '#r-back').click();
  const dupId = qa(E, '.pjn').find(b => b.textContent.includes('Cópia')).dataset.pj;
  qa(E, '.pjn').find(b => b.textContent.includes('Cópia')).click();
  q(E, '#b-more').click(); pick(E, 'Excluir projeto'); q(E, '[data-m=ok]').click(); await settle();
  ok(!env.ss.sheets.some(s => s.name.includes('Cópia')), 'excluir o projeto exclui a aba');
  ok(!(JSON.parse(env.doc.getProperty('mp.settings')).projects || {})[dupId], 'e remove os ajustes dele');

  console.log('9. Abertura direta no guia e no roadmap');
  env.ctx.mpOpenHelp(); let F = openDialog(env); await sleep(60);
  ok(!q(F, '#v-help').hidden && q(F, '#h-data').textContent.includes('Tudo fica nesta planilha'), 'Guia do usuário abre com a seção de dados do complemento');
  env.ctx.mpOpenRoadmap(); let G = openDialog(env); await sleep(60);
  ok(!q(G, '#v-road').hidden, 'Roadmap executivo abre direto no roadmap');

  const allErrs = [A, B, C, D2, O, E, F, G].flatMap(o => o.errs).concat(env.serverErrors || []);
  ok(!allErrs.length, 'nenhum erro de script em nenhuma janela' + (allErrs.length ? ': ' + allErrs.join(' | ') : ''));
  console.log(`\n${pass} verificações passaram.`);
  process.exit(0);
})().catch(e => { console.error('FALHOU:', e.message); process.exit(1) });
