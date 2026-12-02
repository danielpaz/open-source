/**
 * Marco Polo para Google Sheets — complemento do editor.
 *
 * Cada planilha é um portfólio e cada aba marcada pelo complemento é um projeto.
 * O complemento só acessa a planilha aberta (escopo spreadsheets.currentonly).
 *
 * Onde ficam os dados:
 *  - tarefas: nas abas de projeto, uma linha por tarefa (colunas A–J visíveis, K–L ocultas);
 *  - ajustes do projeto e do roadmap: nas propriedades desta planilha;
 *  - idioma, tema e barra lateral: nas propriedades do usuário.
 */

var MP = {
  META_KEY: 'marcopolo.project',   // metadado que identifica a aba de um projeto
  COLS: 12,                        // EAP, Nome, Início, Fim, Duração, Progresso, Predecessoras, Cor, Marco, Responsável, ID, Recolhida
  DOC_SETTINGS: 'mp.settings',
  DOC_ROADEDITS: 'mp.roadEdits',
  USER_PREFS: 'mp.user',
  HEADER_BG: '#0d7480',
  DIALOG_W: 1400,
  DIALOG_H: 880
};

var MENU = {
  en: { open: 'Open Marco Polo', road: 'Executive roadmap', help: 'User guide' },
  pt: { open: 'Abrir o Marco Polo', road: 'Roadmap executivo', help: 'Guia do usuário' },
  es: { open: 'Abrir Marco Polo', road: 'Roadmap ejecutivo', help: 'Guía del usuario' }
};

function mpLang_() {
  var loc = 'en';
  try { loc = String(Session.getActiveUserLocale() || 'en').toLowerCase(); } catch (e) {}
  return loc.indexOf('pt') === 0 ? 'pt' : loc.indexOf('es') === 0 ? 'es' : 'en';
}

/* ---------- menu e diálogos ---------- */

function onInstall(e) { onOpen(e); }

function onOpen(e) {
  var m = MENU[mpLang_()];
  SpreadsheetApp.getUi().createAddonMenu()
    .addItem(m.open, 'mpOpen')
    .addItem(m.road, 'mpOpenRoadmap')
    .addSeparator()
    .addItem(m.help, 'mpOpenHelp')
    .addToUi();
}

function mpOpen() { mpShow_('project'); }
function mpOpenRoadmap() { mpShow_('road'); }
function mpOpenHelp() { mpShow_('help'); }

/**
 * Abre primeiro uma janela pequena que mede a tela e então reabre o Marco Polo no maior tamanho que cabe.
 * (O Apps Script não sabe o tamanho da janela do navegador; um diálogo fixo grande seria cortado em notebooks.)
 */
function mpShow_(start) {
  CacheService.getUserCache().put('mp.start', start, 120);
  var probe = HtmlService.createHtmlOutput(
    '<!DOCTYPE html><html><body style="margin:0;font:14px system-ui,sans-serif;color:#566673;display:flex;align-items:center;justify-content:center;height:100vh">' +
    '<span>Marco Polo…</span><script>' +
    'var w=Math.min(' + MP.DIALOG_W + ',(screen.availWidth||1280)-80),h=Math.min(' + MP.DIALOG_H + ',(screen.availHeight||800)-170);' +
    'google.script.run.withFailureHandler(function(){google.script.host.close()}).mpShowSized(w,h);' +
    '</script></body></html>').setWidth(260).setHeight(90);
  SpreadsheetApp.getUi().showModalDialog(probe, 'Marco Polo');
}

/** Chamado pela janela de medição: abre o app com largura e altura que cabem na tela. */
function mpShowSized(w, h) {
  w = Math.max(760, Math.min(MP.DIALOG_W, Math.round(Number(w) || MP.DIALOG_W)));
  h = Math.max(520, Math.min(MP.DIALOG_H, Math.round(Number(h) || MP.DIALOG_H)));
  var html = HtmlService.createHtmlOutputFromFile('App').setTitle('Marco Polo').setWidth(w).setHeight(h);
  SpreadsheetApp.getUi().showModalDialog(html, 'Marco Polo');
}

/* ---------- leitura ---------- */

function mpLoad() {
  var ss = SpreadsheetApp.getActive();
  var tz = ss.getSpreadsheetTimeZone();
  var cache = CacheService.getUserCache();
  var start = cache.get('mp.start') || 'project';
  cache.remove('mp.start');

  var settings = mpJson_(PropertiesService.getDocumentProperties().getProperty(MP.DOC_SETTINGS), {});
  var roadEdits = mpJson_(PropertiesService.getDocumentProperties().getProperty(MP.DOC_ROADEDITS), {});
  var user = mpJson_(PropertiesService.getUserProperties().getProperty(MP.USER_PREFS), {});

  var projects = [], seen = {};
  ss.getSheets().forEach(function (sh) {
    var id = mpSheetId_(sh);
    if (!id) return;
    if (seen[id]) {                       // aba duplicada pelo usuário: ganha um id novo
      id = 'p' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
      mpSetSheetId_(sh, id);
    }
    seen[id] = true;
    var last = sh.getLastRow(), rows = [];
    if (last >= 1) {
      rows = sh.getRange(1, 1, last, MP.COLS).getValues().map(function (r) {
        return r.map(function (v) {
          if (v instanceof Date) return Utilities.formatDate(v, tz, 'yyyy-MM-dd');
          if (v === true) return 'TRUE';
          if (v === false) return '';
          return v === null || v === undefined ? '' : String(v);
        });
      });
    }
    var ps = (settings.projects || {})[id] || {};
    projects.push({ id: id, name: sh.getName(), rows: rows, zoom: ps.zoom, showCrit: ps.showCrit });
  });

  return {
    portfolio: { name: ss.getName() },
    projects: projects,
    road: settings.road || null,
    roadEdits: roadEdits,
    user: user,
    lang: user.lang || mpLang_(),
    start: start
  };
}

/* ---------- gravação ---------- */

/**
 * payload = {
 *   portfolioName?, projects: [{id, name, header:[12], rows:[[12]], zoom, showCrit}],
 *   deleted: [id], road?, roadEdits?, user?
 * }
 * Só os projetos alterados vêm no payload.
 */
function mpSave(payload) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActive();
    var tz = ss.getSpreadsheetTimeZone();
    var docProps = PropertiesService.getDocumentProperties();
    var settings = mpJson_(docProps.getProperty(MP.DOC_SETTINGS), {});
    settings.projects = settings.projects || {};

    if (payload.portfolioName && payload.portfolioName !== ss.getName()) ss.rename(String(payload.portfolioName).slice(0, 200));

    var byId = {};
    ss.getSheets().forEach(function (sh) { var id = mpSheetId_(sh); if (id && !byId[id]) byId[id] = sh; });

    (payload.projects || []).forEach(function (p) {
      var sh = byId[p.id];
      var name = mpSafeName_(ss, p.name, sh);
      if (!sh) {
        sh = ss.insertSheet(name, ss.getSheets().length);
        mpSetSheetId_(sh, p.id);
        byId[p.id] = sh;
      } else if (sh.getName() !== name) {
        sh.setName(name);
      }
      mpWriteProject_(sh, p, tz);
      settings.projects[p.id] = { zoom: p.zoom, showCrit: p.showCrit };
    });

    (payload.deleted || []).forEach(function (id) {
      var sh = byId[id];
      delete settings.projects[id];
      if (!sh) return;
      if (ss.getSheets().length > 1) ss.deleteSheet(sh);
      else { sh.clear(); mpRemoveSheetId_(sh); }   // a planilha precisa ter ao menos uma aba
    });

    if (payload.road) settings.road = payload.road;
    docProps.setProperty(MP.DOC_SETTINGS, JSON.stringify(settings));
    if (payload.roadEdits) docProps.setProperty(MP.DOC_ROADEDITS, JSON.stringify(payload.roadEdits));
    if (payload.user) PropertiesService.getUserProperties().setProperty(MP.USER_PREFS, JSON.stringify(payload.user));

    return { ok: true, savedAt: new Date().toISOString() };
  } finally {
    lock.releaseLock();
  }
}

function mpWriteProject_(sh, p, tz) {
  var rows = p.rows || [], n = rows.length + 1, C = MP.COLS;
  var last = Math.max(sh.getLastRow(), n);
  if (sh.getMaxRows() < n) sh.insertRowsAfter(sh.getMaxRows(), n - sh.getMaxRows());
  if (sh.getMaxColumns() < C) sh.insertColumnsAfter(sh.getMaxColumns(), C - sh.getMaxColumns());

  var area = sh.getRange(1, 1, last, C);
  area.clear();
  area.clearDataValidations();

  var values = [p.header.slice(0, C)];
  var weights = [p.header.map(function () { return 'bold'; })];
  var backs = [p.header.map(function () { return MP.HEADER_BG; })];
  var fonts = [p.header.map(function () { return '#ffffff'; })];
  rows.forEach(function (r) {
    var parent = r[12] === true;                 // 13º campo (não gravado): é tarefa-mãe
    var v = r.slice(0, C);
    v[2] = mpDate_(v[2], tz);
    v[3] = mpDate_(v[3], tz);
    v[8] = v[8] === true || v[8] === 'TRUE';
    v[11] = v[11] === true;
    values.push(v);
    weights.push(v.map(function () { return parent ? 'bold' : 'normal'; }));
    backs.push(v.map(function (_, i) { return i === 7 && /^#[0-9a-f]{6}$/i.test(v[7]) ? v[7] : null; }));
    fonts.push(v.map(function (_, i) { return i === 7 && v[7] ? '#ffffff' : null; }));
  });

  // texto puro onde o Sheets converteria sozinho (EAP "1.10" viraria o número 1,1)
  var TXT = '@', fmts = [];
  for (var i = 0; i < n; i++) fmts.push(i === 0 ? values[0].map(function () { return TXT; })
    : [TXT, TXT, 'yyyy-mm-dd', 'yyyy-mm-dd', '0', '0', TXT, TXT, 'General', TXT, TXT, 'General']);
  var out = sh.getRange(1, 1, n, C);
  out.setNumberFormats(fmts);
  out.setValues(values);
  out.setFontWeights(weights);
  out.setBackgrounds(backs);
  out.setFontColors(fonts);
  if (rows.length) sh.getRange(2, 9, rows.length, 1).insertCheckboxes();
  // linhas digitadas à mão depois das existentes também ficam como texto na EAP e nas predecessoras
  var maxR = sh.getMaxRows();
  if (maxR > n) {
    sh.getRange(n + 1, 1, maxR - n, 1).setNumberFormat(TXT);
    sh.getRange(n + 1, 7, maxR - n, 1).setNumberFormat(TXT);
  }
  sh.setFrozenRows(1);
  sh.showColumns(10);   // abas criadas antes da coluna Responsável tinham J oculta
  sh.hideColumns(11, 2);
  [56, 280, 100, 100, 90, 90, 130, 90, 70, 150].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
}

/* ---------- utilidades ---------- */

function mpSheetId_(sh) {
  var md = sh.getDeveloperMetadata();
  for (var i = 0; i < md.length; i++) if (md[i].getKey() === MP.META_KEY) return md[i].getValue();
  return null;
}

function mpSetSheetId_(sh, id) {
  var md = sh.getDeveloperMetadata();
  for (var i = 0; i < md.length; i++) if (md[i].getKey() === MP.META_KEY) { md[i].setValue(id); return; }
  sh.addDeveloperMetadata(MP.META_KEY, id);
}

function mpRemoveSheetId_(sh) {
  sh.getDeveloperMetadata().forEach(function (m) { if (m.getKey() === MP.META_KEY) m.remove(); });
}

/** Nome de aba válido e único (máx. 100 caracteres, sem []*?/\:). */
function mpSafeName_(ss, name, own) {
  var base = String(name || 'Marco Polo').replace(/[\[\]\*\?\/\\:]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || 'Marco Polo';
  var taken = {};
  ss.getSheets().forEach(function (sh) { if (sh !== own) taken[sh.getName().toLowerCase()] = true; });
  var candidate = base, k = 2;
  while (taken[candidate.toLowerCase()]) candidate = base + ' (' + (k++) + ')';
  return candidate;
}

function mpDate_(iso, tz) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
  return Utilities.parseDate(iso, tz, 'yyyy-MM-dd');
}

function mpJson_(s, fallback) {
  try { return s ? JSON.parse(s) : fallback; } catch (e) { return fallback; }
}
