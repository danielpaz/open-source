// Imagens de cabeçalho (banner) do Google Sites para Sheets, Privacy, Terms e Support.
// Sem texto: o Google Sites escreve o título da página por cima, à esquerda/centro.
// Uso: node tools/site/google_sites_headers.js  (gera em dist/google-sites/cabecalhos/)
const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', '..', 'dist', 'google-sites', 'cabecalhos');
const W = 2400, H = 800;
const C = { a: '#0a5c66', b: '#0d7480', c: '#12909c', ink: '#063f46', gold: '#f2a93b', w: '#ffffff' };

// fundo: gradiente + grade de Gantt sutil + barras de tarefas esmaecidas
function base(seed) {
  let r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  let grid = '';
  for (let x = 0; x <= W; x += 80) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#fff" stroke-opacity="${x % 560 === 0 ? .07 : .035}" stroke-width="2"/>`;
  let bars = '', y = 70, x = 60;
  while (y < H - 40) {
    const w = Math.min(240 + Math.round(rnd() * 420), 1480 - x); // nunca encosta no cartão do ícone
    bars += `<rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="#fff" fill-opacity="${.05 + rnd() * .05}"/>`;
    x = Math.min(x + w * (0.35 + rnd() * .5), W * 0.55); y += 76;
    if (x > W * 0.5) x = 60 + rnd() * 200;
  }
  return `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${C.ink}"/><stop offset=".55" stop-color="${C.a}"/><stop offset="1" stop-color="${C.b}"/></linearGradient>
<radialGradient id="glow" cx=".8" cy=".5" r=".45"><stop offset="0" stop-color="${C.c}" stop-opacity=".55"/><stop offset="1" stop-color="${C.c}" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>${grid}${bars}`;
}
// marco (losango dourado) — assinatura da marca
const diamond = (cx, cy, s, op = 1) => `<path d="M${cx} ${cy - s} L${cx + s} ${cy} L${cx} ${cy + s} L${cx - s} ${cy} Z" fill="${C.gold}" fill-opacity="${op}"/>`;
// cartão branco translúcido, onde vai o ícone
const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="56" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>`;

const CX = 1840, CY = 400; // centro do ícone, no terço direito
const icons = {
  privacy: `${card(CX - 260, CY - 260, 520, 520)}
<path d="M${CX} ${CY - 190} L${CX + 150} ${CY - 130} V${CY - 10} C${CX + 150} ${CY + 100} ${CX + 80} ${CY + 170} ${CX} ${CY + 200} C${CX - 80} ${CY + 170} ${CX - 150} ${CY + 100} ${CX - 150} ${CY - 10} V${CY - 130} Z" fill="#fff"/>
<rect x="${CX - 62}" y="${CY - 10}" width="124" height="104" rx="18" fill="${C.b}"/>
<path d="M${CX - 38} ${CY - 10} V${CY - 44} a38 38 0 0 1 76 0 V${CY - 10}" fill="none" stroke="${C.b}" stroke-width="20" stroke-linecap="round"/>
<circle cx="${CX}" cy="${CY + 36}" r="14" fill="#fff"/><rect x="${CX - 6}" y="${CY + 40}" width="12" height="30" rx="6" fill="#fff"/>
${diamond(CX + 170, CY + 170, 46)}`,
  terms: `${card(CX - 260, CY - 260, 520, 520)}
<rect x="${CX - 140}" y="${CY - 200}" width="280" height="370" rx="30" fill="#fff"/>
<path d="M${CX + 70} ${CY - 200} H${CX + 110} a30 30 0 0 1 30 30 V${CY - 130} H${CX + 70} Z" fill="#dbeff1"/>
${[0, 1, 2, 3, 4].map(i => `<rect x="${CX - 92}" y="${CY - 140 + i * 52}" width="${[184, 150, 184, 120, 164][i]}" height="18" rx="9" fill="${i === 0 ? C.b : '#c9dfe2'}"/>`).join('')}
<circle cx="${CX + 120}" cy="${CY + 150}" r="74" fill="${C.b}" stroke="#fff" stroke-width="12"/>
<path d="M${CX + 86} ${CY + 152} l24 24 l46 -50" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
${diamond(CX - 170, CY + 180, 40)}`,
  support: `${card(CX - 260, CY - 260, 520, 520)}
<path d="M${CX - 170} ${CY - 170} h250 a40 40 0 0 1 40 40 v130 a40 40 0 0 1 -40 40 h-150 l-70 60 v-60 h-30 a40 40 0 0 1 -40 -40 v-130 a40 40 0 0 1 40 -40 z" fill="#fff"/>
${[0, 1, 2].map(i => `<circle cx="${CX - 105 + i * 80}" cy="${CY - 65}" r="20" fill="${C.b}"/>`).join('')}
<path d="M${CX - 20} ${CY + 30} h160 a36 36 0 0 1 36 36 v100 a36 36 0 0 1 -36 36 h-14 v54 l-64 -54 h-82 a36 36 0 0 1 -36 -36 v-100 a36 36 0 0 1 36 -36 z" fill="${C.gold}"/>
<text x="${CX + 60}" y="${CY + 150}" font-family="sans-serif" font-weight="700" font-size="92" fill="#fff" text-anchor="middle">?</text>`,
};
// sheets: planilha (cabeçalho + linhas) com barras de Gantt e um marco
icons.sheets = `${card(CX - 260, CY - 260, 520, 520)}
<rect x="${CX - 190}" y="${CY - 180}" width="380" height="340" rx="30" fill="#fff"/>
<path d="M${CX - 190} ${CY - 150} a30 30 0 0 1 30 -30 h320 a30 30 0 0 1 30 30 v34 h-380 z" fill="#dbeff1"/>
${[0, 1, 2, 3].map(i => `<line x1="${CX - 190}" y1="${CY - 116 + i * 69}" x2="${CX + 190}" y2="${CY - 116 + i * 69}" stroke="#d3e3e6" stroke-width="4"/>`).join('')}
<line x1="${CX - 100}" y1="${CY - 180}" x2="${CX - 100}" y2="${CY + 160}" stroke="#d3e3e6" stroke-width="4"/>
${[0, 1, 2, 3].map(i => `<rect x="${CX - 164}" y="${CY - 91 + i * 69}" width="40" height="18" rx="9" fill="#c9dfe2"/>`).join('')}
<rect x="${CX - 76}" y="${CY - 98}" width="130" height="32" rx="16" fill="${C.b}"/>
<rect x="${CX - 6}" y="${CY - 29}" width="150" height="32" rx="16" fill="${C.b}"/>
<rect x="${CX + 40}" y="${CY + 40}" width="110" height="32" rx="16" fill="${C.c}"/>
${diamond(CX - 40, CY + 125, 22)}
<circle cx="${CX + 190}" cy="${CY + 170}" r="66" fill="${C.b}" stroke="#fff" stroke-width="12"/>
<path d="M${CX + 158} ${CY + 170} h64 M${CX + 190} ${CY + 138} v64" stroke="#fff" stroke-width="16" stroke-linecap="round"/>`;
// o "?" usa uma fonte do sistema; desenho alternativo sem texto para não depender de fonte
icons.support = icons.support.replace(/<text[^>]*>\?<\/text>/, `
<path d="M${CX + 30} ${CY + 88} a30 30 0 1 1 42 28 c-10 5 -12 10 -12 20 v6" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/>
<circle cx="${CX + 60}" cy="${CY + 172}" r="10" fill="#fff"/>`);

fs.mkdirSync(OUT, { recursive: true });
const seeds = { privacy: 7, terms: 19, support: 31, sheets: 43 };
for (const k of Object.keys(icons)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${base(seeds[k])}${icons[k]}</svg>`;
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
  fs.writeFileSync(path.join(OUT, `header-${k}.png`), png);
  console.log('ok', k, png.length);
}
