// Simulação mínima dos serviços do Apps Script usados pelo Code.gs
const vm = require('vm'), fs = require('fs'), crypto = require('crypto');

function makeEnv(opts = {}) {
  const log = [];
  class Meta { constructor(sheet, k, v) { this.sheet = sheet; this.k = k; this.v = v } getKey() { return this.k } getValue() { return this.v } setValue(v) { this.v = v; return this } remove() { this.sheet.meta = this.sheet.meta.filter(m => m !== this) } }
  class Range {
    constructor(sh, r, c, nr, nc) {
      if (r < 1 || c < 1 || r + nr - 1 > sh.maxRows || c + nc - 1 > sh.maxCols) throw new Error(`Range out of bounds ${r},${c},${nr},${nc} on ${sh.name} (${sh.maxRows}x${sh.maxCols})`);
      Object.assign(this, { sh, r, c, nr, nc });
    }
    each(fn) { for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) fn(this.r + i, this.c + j, i, j) }
    getValues() { const out = []; for (let i = 0; i < this.nr; i++) { const row = []; for (let j = 0; j < this.nc; j++) { const v = this.sh.cell(this.r + i, this.c + j).v; row.push(v === undefined ? '' : v) } out.push(row) } return out }
    setValues(v) {
      if (v.length !== this.nr || v.some(r => r.length !== this.nc)) throw new Error('setValues: dimensions do not match');
      this.each((R, C, i, j) => { let x = v[i][j]; const cl = this.sh.cell(R, C);
        // o Sheets converte texto numérico em número, a menos que a célula esteja como texto puro
        if (typeof x === 'string' && cl.f !== '@' && /^-?\d+(\.\d+)?$/.test(x)) x = Number(x);
        cl.v = x });
      return this;
    }
    setNumberFormats(f) { this.each((R, C, i, j) => this.sh.cell(R, C).f = f[i][j]); return this }
    setNumberFormat(f) { this.each((R, C) => this.sh.cell(R, C).f = f); return this }
    setFontWeights(w) { this.each((R, C, i, j) => this.sh.cell(R, C).w = w[i][j]); return this }
    setBackgrounds(b) { this.each((R, C, i, j) => this.sh.cell(R, C).bg = b[i][j]); return this }
    setFontColors(b) { this.each((R, C, i, j) => this.sh.cell(R, C).fc = b[i][j]); return this }
    insertCheckboxes() { this.each((R, C) => { const cl = this.sh.cell(R, C); cl.dv = 'checkbox'; if (cl.v === '' || cl.v === undefined) cl.v = false }); return this }
    clear() { this.each((R, C) => { this.sh.cells.delete(R + ':' + C) }); return this }
    clearDataValidations() { this.each((R, C) => { const cl = this.sh.cells.get(R + ':' + C); if (cl) delete cl.dv }); return this }
    clearContent() { this.each((R, C) => { const cl = this.sh.cells.get(R + ':' + C); if (cl) cl.v = '' }); return this }
  }
  class Sheet {
    constructor(ss, name) { Object.assign(this, { ss, name, cells: new Map(), maxRows: 1000, maxCols: 26, meta: [], frozen: 0, hidden: new Set(), widths: {} }) }
    cell(r, c) { const k = r + ':' + c; if (!this.cells.has(k)) this.cells.set(k, { v: '' }); return this.cells.get(k) }
    getName() { return this.name } setName(n) { if (this.ss.sheets.some(s => s !== this && s.name.toLowerCase() === n.toLowerCase())) throw new Error('name taken: ' + n); this.name = n; return this }
    getRange(r, c, nr = 1, nc = 1) { return new Range(this, r, c, nr, nc) }
    getLastRow() { let m = 0; for (const [k, cl] of this.cells) if (cl.v !== '' && cl.v !== undefined && cl.v !== false) m = Math.max(m, +k.split(':')[0]); return m }
    getMaxRows() { return this.maxRows } getMaxColumns() { return this.maxCols }
    insertRowsAfter(_, n) { this.maxRows += n } insertColumnsAfter(_, n) { this.maxCols += n }
    getDeveloperMetadata() { return this.meta.slice() } addDeveloperMetadata(k, v) { this.meta.push(new Meta(this, k, v)); return this }
    setFrozenRows(n) { this.frozen = n } hideColumns(c, n) { for (let i = 0; i < n; i++) this.hidden.add(c + i) } showColumns(c, n = 1) { for (let i = 0; i < n; i++) this.hidden.delete(c + i) } setColumnWidth(c, w) { this.widths[c] = w }
    clear() { this.cells.clear() }
    // ajuda dos testes: valores como o usuário os vê
    rows() { const n = this.getLastRow(); return n ? this.getRange(1, 1, n, 12).getValues() : [] }
  }
  const ss = {
    name: opts.name || 'Planilha de teste', sheets: [],
    getName() { return this.name }, rename(n) { this.name = n },
    getSheets() { return this.sheets.slice() }, getSpreadsheetTimeZone() { return 'America/Sao_Paulo' },
    insertSheet(name, idx) { if (this.sheets.some(s => s.name.toLowerCase() === name.toLowerCase())) throw new Error('A sheet with the name "' + name + '" already exists.'); const sh = new Sheet(this, name); this.sheets.splice(idx ?? this.sheets.length, 0, sh); log.push('insert ' + name); return sh },
    deleteSheet(sh) { if (this.sheets.length < 2) throw new Error('cannot delete last sheet'); this.sheets = this.sheets.filter(s => s !== sh); log.push('delete ' + sh.name) },
    getUi() { return { createAddonMenu() { const items = []; const m = { addItem(a, f) { items.push([a, f]); return m }, addSeparator() { return m }, addToUi() { log.push('menu ' + items.map(i => i[0]).join(' | ')) } }; return m }, showModalDialog(h, title) { log.push('dialog ' + title + ' ' + h.w + 'x' + h.h) } } }
  };
  ss.sheets.push(new Sheet(ss, 'Página1'));
  const props = () => { const m = new Map(); return { getProperty: k => m.has(k) ? m.get(k) : null, setProperty(k, v) { if (Buffer.byteLength(k + v) > 9216) throw new Error('Argument too large: value'); m.set(k, v) }, deleteProperty: k => m.delete(k), _m: m } };
  const doc = props(), user = props(), cache = new Map();
  const ctx = {
    console, Date, JSON, Math, String, Number, Array, Object, RegExp, Error,
    SpreadsheetApp: { getActive: () => ss, getUi: () => ss.getUi() },
    PropertiesService: { getDocumentProperties: () => doc, getUserProperties: () => user },
    CacheService: { getUserCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: k => cache.delete(k) }) },
    LockService: { getDocumentLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Session: { getActiveUserLocale: () => opts.locale || 'pt_BR' },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      parseDate: s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)) },
      formatDate: d => d.toISOString().slice(0, 10)
    },
    HtmlService: { createHtmlOutputFromFile: () => { const h = { setTitle() { return h }, setWidth(w) { h.w = w; return h }, setHeight(x) { h.h = x; return h } }; return h }, createHtmlOutput: c => { const h = { content: c, setTitle() { return h }, setWidth(w) { h.w = w; return h }, setHeight(x) { h.h = x; return h } }; return h } }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8'), ctx);
  return { ctx, ss, doc, user, cache, log };
}
module.exports = { makeEnv };
