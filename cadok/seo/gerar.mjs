// Gera as páginas estáticas de SEO a partir dos dados do próprio cadok.html
// (catálogo de críticas do 3040, batimentos SCR × Cosif e regras de prazo).
// Uso: node seo/gerar.mjs <cadok.html> <diretório de saída>
import fs from "node:fs";
import path from "node:path";

const [, , SRC = "cadok.html", OUT = "dist"] = process.argv;
const html = fs.readFileSync(SRC, "utf8");
const SITE = "https://www.cadok.com.br";
const GA = "G-NT0DYLC8F9";
const hoje = new Date();
const hojeISO = hoje.toISOString().slice(0, 10);

// ---------- Extração dos dados do app ----------
const jsonConst = name => {
  const m = html.match(new RegExp(`\\nconst ${name} = (\\{.*?\\}|\\[.*?\\]);\\n`, "s"));
  if (!m) throw new Error(`Constante ${name} não encontrada`);
  return JSON.parse(m[1]);
};
const CRITICAS = jsonConst("CRITICAS_3040");
const BATIMENTOS = jsonConst("BATIMENTOS_3040");
const MODALIDADES = jsonConst("MODALIDADES_3040");
const SO_VALIDADOR = jsonConst("CRITICAS_SO_VALIDADOR");
const RULES_VERSION = (html.match(/const RULES_VERSION = "([^"]+)"/) || [])[1] || "";

// Mensagens que o CadOK emite para cada crítica: hit("S93", "…")
const MSGS = {};
for (const m of html.matchAll(/\bhit\("([A-Z]\d{2,3}[a-z]?)",\s*(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*")/g)) {
  let t = m[2].slice(1, -1).replace(/\$\{[^}]*\}/g, "…").replace(/\\"/g, '"');
  (MSGS[m[1]] ||= []).includes(t) || MSGS[m[1]].push(t);
}

// Funções de dias úteis e regras de prazo: o mesmo código que roda no app.
const ini = html.indexOf("function easterDate(");
const fim = html.indexOf("];", html.indexOf("const PRAZO_RULES")) + 2;
if (ini < 0 || fim < 2) throw new Error("Funções de prazo não encontradas");
const PRAZO_RULES = new Function(`${html.slice(ini, fim)}\nreturn PRAZO_RULES;`)();

// Seções do guia estático da home (para as páginas de entrada).
const secaoGuia = id => {
  const a = html.indexOf(`<h2 id="${id}"`);
  if (a < 0) return "";
  const corpo = html.indexOf("</h2>", a) + 5;
  const prox = html.indexOf("<h2", corpo);
  return html.slice(corpo, prox).replace(/ style="[^"]*"/g, "");
};

// ---------- Utilidades ----------
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const mesAno = ym => (ym ? `${MESES[+ym.slice(5, 7) - 1]}/${ym.slice(0, 4)}` : "");
const dataBR = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const regraTexto = r => (r.length >= 118 && !/[.)]$/.test(r) ? r.replace(/\s+\S*$/, "") + "…" : r);
const curto = (t, n) => (t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "") + "…");
const slugCrit = c => c.toLowerCase();
const ymHoje = hojeISO.slice(0, 7);
const urls = [];

const ABAS = {
  "Básicas": "Críticas básicas conferem a remessa como um todo no processamento do BCB: estrutura do XML, autorização da instituição, período de admissão, numeração da remessa e das partes. Várias dependem de dados que só o BCB tem.",
  "Campos Obrigatórios": "Críticas de campos obrigatórios conferem se os atributos exigidos estão preenchidos, conforme o tipo de cliente, a modalidade, a natureza da operação e as informações adicionais.",
  "Formato": "Críticas de formato conferem a forma dos valores: datas, taxas, códigos de contrato e campos da tag Sicor.",
  "Semântica": "Críticas semânticas conferem a coerência entre campos: cliente e modalidade, vencimentos e dias de atraso, cessões, garantias, ativo problemático e as regras da Res. CMN 4.966.",
  "Individualizadas": "Críticas de operações individualizadas conferem cada <Op>: IPOC, vencimentos, saídas, provisão e classificação contábil.",
  "Agregadas": "Críticas de operações agregadas conferem os blocos <Agreg>: modalidade, quantidades de operações e clientes e valores informados.",
  "Substituição Parcial": "Críticas de substituição parcial conferem as remessas que corrigem parte de um 3040 já enviado (Documento 3042).",
  "Negócio": "Crítica de regra de negócio do processamento do SCR."
};
const ABA_SLUG = a => a.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "-");

// ---------- Layout ----------
const CSS = `*{box-sizing:border-box}html,body{margin:0;background:#020617;color:#cbd5e1;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.6}
a{color:#34d399}a:hover{color:#6ee7b7}header,footer{border-color:#1e293b;border-style:solid;border-width:0}
header{border-bottom-width:1px}footer{border-top-width:1px;margin-top:48px;font-size:.85rem;color:#64748b}
.w{max-width:880px;margin:0 auto;padding:16px}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.logo{display:flex;align-items:center;gap:8px;color:#fff;font-weight:800;text-decoration:none;font-size:1.15rem}.logo b{color:#34d399}
nav a{color:#94a3b8;text-decoration:none;font-size:.9rem;margin-left:14px}nav a:hover{color:#fff}
h1{color:#fff;font-size:1.7rem;line-height:1.25;margin:8px 0 12px}h2{color:#fff;font-size:1.2rem;margin-top:32px}h3{color:#e2e8f0;font-size:1rem}
.crumbs{font-size:.8rem;color:#64748b;margin-top:20px}.crumbs a{color:#64748b}
.lead{font-size:1.05rem;color:#94a3b8}.card{border:1px solid #1e293b;background:rgba(15,23,42,.6);border-radius:14px;padding:16px 18px;margin:16px 0}
dl.kv{display:grid;grid-template-columns:max-content 1fr;gap:6px 16px;margin:0}dl.kv dt{color:#64748b}dl.kv dd{margin:0;color:#e2e8f0}
.tag{display:inline-block;font-size:.75rem;font-weight:600;padding:2px 10px;border-radius:999px;border:1px solid}
.ok{color:#34d399;border-color:rgba(52,211,153,.35);background:rgba(16,185,129,.08)}.no{color:#fbbf24;border-color:rgba(251,191,36,.35);background:rgba(245,158,11,.08)}.off{color:#94a3b8;border-color:#334155}
.cta{display:inline-block;background:#10b981;color:#020617;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:10px;margin:8px 0}.cta:hover{background:#34d399;color:#020617}
table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #1e293b;vertical-align:top}th{color:#94a3b8;font-weight:600}
td code,li code{font-size:.85em}code{background:#0f172a;border:1px solid #1e293b;border-radius:6px;padding:1px 6px;color:#e2e8f0}
.muted{color:#64748b}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
input[type=search]{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#fff;font-size:1rem}
.tbl{overflow-x:auto}`;

const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2310b981' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z' fill='%23020617'/%3E%3Cpath d='M9 12l2 2 4-4'/%3E%3C/svg%3E`;

function page({ url, title, description, h1, lead = "", body, crumbs = [], jsonld = [], noindex = false, lastmod = hojeISO }) {
  const canonical = SITE + url;
  const bc = [{ name: "CadOK", url: "/" }, ...crumbs];
  const ld = [{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: bc.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE + c.url }))
  }, ...jsonld];
  const doc = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-snippet:-1, max-image-preview:large"}" />
<link rel="canonical" href="${canonical}" />
<link rel="icon" type="image/svg+xml" href="${ICON}" />
<meta name="theme-color" content="#020617" />
<meta name="color-scheme" content="dark" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="CadOK" />
<meta property="og:locale" content="pt_BR" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${canonical}" />
<meta property="og:image" content="${SITE}/og.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${SITE}/og.png" />
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}',{allow_google_signals:false,allow_ad_personalization_signals:false});</script>
<style>${CSS}</style>
</head>
<body>
<header><div class="w top"><a class="logo" href="/"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></svg><span>Cad<b>OK</b></span></a>
<nav aria-label="Principal"><a href="/">Validador</a><a href="/criticas-3040/">Críticas 3040</a><a href="/batimentos-scr-3040-cosif-4010/">Batimentos</a><a href="/prazos-de-entrega-cadoc/">Prazos</a></nav></div></header>
<main class="w">
<div class="crumbs">${bc.map((c, i) => (i < bc.length - 1 ? `<a href="${c.url}">${esc(c.name)}</a>` : esc(c.name))).join(" › ")}</div>
<h1>${esc(h1)}</h1>
${lead ? `<p class="lead">${lead}</p>` : ""}
${body}
<div class="card"><strong style="color:#fff">Valide o seu arquivo antes de enviar ao Bacen.</strong><br />O CadOK pré-valida o SCR 3040 e o balancete 4010/4016 no navegador, com o XSD oficial, as críticas do BCB e os batimentos. Grátis e sem upload: o arquivo não sai do seu computador.<br /><a class="cta" href="/">Validar meu CADOC grátis</a></div>
</main>
<footer><div class="w">CadOK — Seu CADOC certo antes do Bacen. Pré-validação independente: não substitui o validador oficial do BCB. Regras v${esc(RULES_VERSION)} · Atualizado em ${dataBR(hoje)} · <a href="mailto:cadok.com.br@gmail.com">cadok.com.br@gmail.com</a></div></footer>
</body>
</html>
`;
  const dir = path.join(OUT, url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), doc);
  if (!noindex) urls.push({ loc: canonical, lastmod });
}

const techArticle = (headline, description, url) => ({
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline,
  description,
  inLanguage: "pt-BR",
  dateModified: hojeISO,
  mainEntityOfPage: SITE + url,
  author: { "@type": "Organization", name: "CadOK", url: SITE + "/" },
  publisher: { "@id": SITE + "/#organization" },
  about: { "@type": "Thing", name: "Documento 3040 (SCR) do Banco Central do Brasil" }
});

// ---------- Críticas do 3040 ----------
const codigos = Object.keys(CRITICAS);
const statusDe = (code, c) => {
  if (!c.on) return { cls: "off", txt: "Desativada na planilha oficial", idx: false };
  if (c.ate && c.ate < ymHoje) return { cls: "off", txt: `Vigente até a data-base ${mesAno(c.ate)}`, idx: true };
  if (MSGS[code]) return { cls: "ok", txt: "Conferida pelo CadOK antes do envio", idx: true };
  if (SO_VALIDADOR.includes(code)) return { cls: "no", txt: "Conferida só pelo validador do BCB", idx: true };
  return { cls: "no", txt: "Não reproduzida pelo CadOK (depende do processamento do BCB)", idx: true };
};

for (const code of codigos) {
  const c = CRITICAS[code];
  const st = statusDe(code, c);
  const regra = regraTexto(c.regra);
  const url = `/criticas-3040/${slugCrit(code)}/`;
  const prefixo = `Crítica ${code} do 3040: `;
  const title = `${prefixo}${curto(regra, Math.max(24, 58 - prefixo.length))} | CadOK`;
  const regraDesc = curto(regra, 72).replace(/\.$/, "");
  const description = `Crítica ${code} do SCR 3040: ${regraDesc}${regraDesc.endsWith("…") ? "" : "."} Veja o que ela confere, quando vira erro e como corrigir.`;
  const mesmaAba = codigos.filter(k => CRITICAS[k].aba === c.aba);
  const pos = mesmaAba.indexOf(code);
  const vizinhos = mesmaAba.slice(Math.max(0, pos - 4), pos + 5).filter(k => k !== code);
  const datas = [
    c.alerta ? `<dt>Alerta desde</dt><dd>data-base ${mesAno(c.alerta)}</dd>` : "",
    c.erro ? `<dt>Erro desde</dt><dd>data-base ${mesAno(c.erro)}</dd>` : "",
    c.ate ? `<dt>Vigente até</dt><dd>data-base ${mesAno(c.ate)}</dd>` : ""
  ].join("");
  const msgs = MSGS[code] || [];
  const body = `
<div class="card"><dl class="kv">
<dt>Código</dt><dd><code>${esc(code)}</code></dd>
<dt>Tipo</dt><dd><a href="/criticas-3040/#${ABA_SLUG(c.aba)}">${esc(c.aba)}</a></dd>
<dt>Regra oficial</dt><dd>${esc(regra)}</dd>
${datas}
<dt>No CadOK</dt><dd><span class="tag ${st.cls}">${esc(st.txt)}</span></dd>
</dl></div>
<h2>O que a crítica ${esc(code)} confere</h2>
<p>${esc(ABAS[c.aba] || "")}</p>
<p>A regra <strong>${esc(code)}</strong> está na planilha oficial de críticas do validador do Documento 3040 (SCR3040_Criticas, do Banco Central). ${c.alerta && c.erro ? `Ela passou a gerar alerta a partir da data-base ${mesAno(c.alerta)} e erro a partir de ${mesAno(c.erro)}.` : c.erro ? `Ela gera erro a partir da data-base ${mesAno(c.erro)}.` : c.alerta ? `Ela gera alerta a partir da data-base ${mesAno(c.alerta)}.` : "A planilha não define data de início, então ela vale para todas as data-bases."}${c.ate ? ` A crítica deixa de ser aplicada depois da data-base ${mesAno(c.ate)}.` : ""}</p>
${msgs.length ? `<h2>Como o CadOK aponta a ${esc(code)}</h2>
<p>Ao validar o arquivo, o CadOK mostra a linha do XML e uma destas mensagens:</p>
<ul>${msgs.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : `<h2>Como conferir a ${esc(code)}</h2>
<p>Esta crítica depende de dados que só o Banco Central tem (cadastro da instituição, remessas anteriores ou o próprio aplicativo validador), então o CadOK não a reproduz. Passe o arquivo pelo validador oficial do BCB antes de transmitir pelo STA.</p>`}
<h2>Como corrigir</h2>
<ol>
<li>Valide o arquivo no <a href="/">CadOK</a> para ver a linha exata, o campo e a sugestão de correção.</li>
<li>Confira o preenchimento nas <a href="https://www.bcb.gov.br/content/estabilidadefinanceira/Leiaute_de_documentos/scrdoc3040/SCR_InstrucoesDePreenchimento_Doc3040.pdf" rel="noopener">Instruções de Preenchimento do Documento 3040</a> e no <a href="https://www.bcb.gov.br/content/estabilidadefinanceira/Leiaute_de_documentos/scrdoc3040/SCR3040_Leiaute.xls" rel="noopener">leiaute</a>.</li>
<li>Corrija a origem do dado (sistema de crédito ou extração), gere o 3040 de novo e valide outra vez.</li>
<li>Passe o arquivo final pelo validador oficial do BCB e transmita pelo STA.</li>
</ol>
<h2>Outras críticas do tipo ${esc(c.aba)}</h2>
<div class="grid">${vizinhos.map(k => `<a href="/criticas-3040/${slugCrit(k)}/"><code>${esc(k)}</code> ${esc(curto(regraTexto(CRITICAS[k].regra), 60))}</a>`).join("")}</div>
<p><a href="/criticas-3040/">Ver todas as ${codigos.length} críticas do 3040</a></p>`;
  page({
    url, title, description,
    h1: `Crítica ${code} do Documento 3040 (SCR)`,
    lead: esc(regra),
    body,
    crumbs: [{ name: "Críticas do 3040", url: "/criticas-3040/" }, { name: code, url }],
    jsonld: [techArticle(`Crítica ${code} do Documento 3040: ${regra}`, description, url)],
    noindex: !st.idx
  });
}

// Índice das críticas
{
  const porAba = {};
  for (const k of codigos) (porAba[CRITICAS[k].aba] ||= []).push(k);
  const conferidas = codigos.filter(k => CRITICAS[k].on && MSGS[k]).length;
  const body = `
<p>O validador do Banco Central confere o Documento 3040 com as regras da planilha oficial <em>SCR3040_Criticas</em>. Abaixo estão as ${codigos.length} críticas, com as datas de alerta, erro e vigência. Em ${conferidas} delas o CadOK aponta o problema antes do envio, com a linha do arquivo.</p>
<p><input type="search" id="q" placeholder="Buscar por código ou texto (ex.: S93, garantia, IPOC)" aria-label="Buscar crítica" /></p>
${Object.entries(porAba).map(([aba, ks]) => `<h2 id="${ABA_SLUG(aba)}">${esc(aba)} <span class="muted">(${ks.length})</span></h2>
<p class="muted">${esc(ABAS[aba] || "")}</p>
<div class="tbl"><table><thead><tr><th>Código</th><th>Regra</th><th>Erro desde</th><th>No CadOK</th></tr></thead><tbody>
${ks.map(k => { const c = CRITICAS[k], st = statusDe(k, c); return `<tr data-q="${esc((k + " " + c.regra).toLowerCase())}"><td><a href="/criticas-3040/${slugCrit(k)}/"><code>${esc(k)}</code></a></td><td>${esc(regraTexto(c.regra))}</td><td>${c.erro ? mesAno(c.erro) : "—"}</td><td><span class="tag ${st.cls}">${st.cls === "ok" ? "Conferida" : st.cls === "off" ? (c.on ? "Encerrada" : "Desativada") : "Só no BCB"}</span></td></tr>`; }).join("\n")}
</tbody></table></div>`).join("\n")}
<script>document.getElementById('q').addEventListener('input',function(e){var q=e.target.value.trim().toLowerCase();document.querySelectorAll('tr[data-q]').forEach(function(r){r.style.display=!q||r.dataset.q.indexOf(q)>-1?'':'none'});});</script>`;
  const description = `As ${codigos.length} críticas do validador do SCR 3040 (Banco Central), com datas de alerta e erro e o que cada uma confere. Veja como corrigir antes do envio.`;
  page({
    url: "/criticas-3040/",
    title: "Críticas do 3040 (SCR): lista completa e como corrigir | CadOK",
    description,
    h1: "Críticas do validador do Documento 3040 (SCR)",
    lead: "Todas as regras da planilha oficial SCR3040_Criticas do Banco Central, com o significado de cada código e como evitar a rejeição.",
    body,
    crumbs: [{ name: "Críticas do 3040", url: "/criticas-3040/" }],
    jsonld: [techArticle("Críticas do validador do Documento 3040 (SCR)", description, "/criticas-3040/")]
  });
}

// ---------- Batimentos SCR × balancete ----------
{
  const nomeMod = m => (MODALIDADES.find(([a]) => a.slice(0, 2) === m) || [, , ""])[2];
  const KIND = {
    VCB: ["Valor contábil bruto (MB)", "O valor contábil bruto das operações (VlrContBr, sem operações em prejuízo) deve ser menor ou igual à soma das contas Cosif indicadas."],
    VERT: ["Vencimentos × saldo contratual (MV)", "A soma dos vencimentos a vencer e vencidos (v110 a v290) das operações individualizadas e agregadas deve ser igual ao saldo das contas indicadas."],
    PROV: ["Provisão constituída (P)", "A provisão constituída, incluindo os agregados, deve ser igual à soma das contas de provisão indicadas."]
  };
  const body = `
<p>Depois do envio, o Banco Central confronta o SCR (Documento 3040) com o balancete Cosif (Documento 4010) da mesma data-base, modalidade a modalidade. As regras estão na planilha oficial <em>SCR3040_RegrasValidacaoBacen</em>. Uma divergência pode levar o BCB a questionar ou rejeitar o documento. O CadOK aplica esses ${BATIMENTOS.length} batimentos quando você carrega o 3040 e o 4010 do mesmo CNPJ e data-base.</p>
${Object.entries(KIND).map(([kind, [titulo, texto]]) => `<h2 id="${kind.toLowerCase()}">${esc(titulo)}</h2><p>${esc(texto)}</p>
<div class="tbl"><table><thead><tr><th>Regra</th><th>Descrição</th><th>Modalidades</th><th>Comparação</th><th>Contas Cosif</th></tr></thead><tbody>
${BATIMENTOS.filter(b => b.kind === kind).map(b => `<tr id="${esc(b.code.toLowerCase())}"><td><code>${esc(b.code)}</code></td><td>${esc(b.titulo)}${b.vig ? `<br /><span class="muted">vigente desde ${dataBR(new Date(b.vig + "T12:00:00"))}</span>` : ""}</td><td>${b.mods.map(m => `${esc(m)}${nomeMod(m) ? ` <span class="muted">${esc(nomeMod(m))}</span>` : ""}`).join("<br />")}</td><td>${b.op === "<=" ? "3040 ≤ 4010" : "3040 = 4010"}</td><td>${b.contas.map(x => `<code>${esc(x)}</code>`).join(" ")}</td></tr>`).join("\n")}
</tbody></table></div>`).join("\n")}`;
  const description = `As ${BATIMENTOS.length} regras oficiais de batimento entre o SCR 3040 e o balancete Cosif 4010 (MB, MV e P), com modalidades e contas. Confira antes de enviar ao Bacen.`;
  page({
    url: "/batimentos-scr-3040-cosif-4010/",
    title: "Batimentos SCR 3040 × balancete 4010 (MB, MV e P) | CadOK",
    description,
    h1: "Batimentos entre o SCR 3040 e o balancete Cosif 4010",
    lead: "Regras MB (valor contábil bruto), MV (vencimentos) e P (provisão) que o Banco Central aplica entre o Documento 3040 e o Documento 4010.",
    body,
    crumbs: [{ name: "Batimentos 3040 × 4010", url: "/batimentos-scr-3040-cosif-4010/" }],
    jsonld: [techArticle("Batimentos entre o SCR 3040 e o balancete Cosif 4010", description, "/batimentos-scr-3040-cosif-4010/")]
  });
}

// ---------- Prazos de entrega ----------
{
  const linhas = [];
  const y0 = hoje.getFullYear(), m0 = hoje.getMonth();
  for (let k = -2; k < 13; k++) {
    const y = y0 + Math.floor((m0 + k) / 12), m = ((m0 + k) % 12 + 12) % 12;
    for (const r of PRAZO_RULES) {
      if (!r.dataBases(m)) continue;
      const d = r.prazo(y, m);
      if (d < new Date(y0, m0, hoje.getDate() - 1)) continue;
      linhas.push({ doc: r.doc, nome: r.nome, db: `${MESES_LONGOS[m]}/${y}`, d });
    }
  }
  linhas.sort((a, b) => a.d - b.d);
  const anosL = [...new Set(linhas.map(l => l.d.getFullYear()))];
  const anos = anosL.length > 1 ? `${anosL[0]} e ${anosL[anosL.length - 1]}` : `${anosL[0]}`;
  const body = `
<p>Datas-limite para transmitir pelo STA os Documentos 3040 (SCR), 4010 (balancete) e 4016 (balanço), calculadas com dias úteis e feriados nacionais (inclusive Carnaval, Sexta-feira Santa e Corpus Christi). As datas do 3040 conferem com a tabela oficial de prazos do BCB.</p>
<ul>
${PRAZO_RULES.map(r => `<li><strong>${esc(r.doc)} — ${esc(r.nome)}:</strong> ${esc(r.regra)}.</li>`).join("\n")}
</ul>
<h2>Próximas entregas</h2>
<div class="tbl"><table><thead><tr><th>Prazo</th><th>Documento</th><th>Data-base</th></tr></thead><tbody>
${linhas.map(l => `<tr><td><strong>${dataBR(l.d)}</strong> <span class="muted">(${DIAS[l.d.getDay()]})</span></td><td>${esc(l.doc)} — ${esc(l.nome)}</td><td>${esc(l.db)}</td></tr>`).join("\n")}
</tbody></table></div>
<p class="muted">Feriados estaduais e municipais não entram no cálculo. Confira sempre a <a href="https://www.bcb.gov.br/content/estabilidadefinanceira/supervisao/Prazos_Nao_contabeis_Cosif.pdf" rel="noopener">tabela de prazos do BCB</a>. No <a href="/">CadOK</a>, em Normas &amp; Prazos, o botão Adicionar à agenda baixa um .ics com os prazos dos próximos 12 meses.</p>`;
  const description = `Datas-limite de envio do SCR 3040, do balancete 4010 e do balanço 4016 ao Bacen em ${anos}, com dias úteis e feriados nacionais. Calendário atualizado.`;
  page({
    url: "/prazos-de-entrega-cadoc/",
    title: `Prazos de entrega do 3040, 4010 e 4016 em ${anos} | CadOK`,
    description,
    h1: `Prazos de entrega dos CADOCs 3040, 4010 e 4016 (${anos})`,
    lead: "Calendário de envio ao Banco Central do SCR e dos documentos contábeis do Cosif.",
    body,
    crumbs: [{ name: "Prazos de entrega", url: "/prazos-de-entrega-cadoc/" }],
    jsonld: [techArticle(`Prazos de entrega do 3040, 4010 e 4016 em ${anos}`, description, "/prazos-de-entrega-cadoc/")]
  });
}

// ---------- Páginas de entrada ----------
page({
  url: "/validador-scr-3040/",
  title: "Validador do SCR 3040 grátis: XSD oficial e críticas do BCB | CadOK",
  description: "Valide o Documento 3040 (SCR) antes de enviar ao Bacen: XSD oficial, críticas da planilha do BCB, Res. CMN 4.966 e garantias. Grátis, no navegador e sem upload.",
  h1: "Validador do Documento 3040 (SCR)",
  lead: "Encontre os erros do seu 3040 antes do validador do Banco Central: estrutura pelo XSD oficial, críticas da planilha SCR3040_Criticas, regras da Res. CMN 4.966, informações adicionais, garantias e remessas em partes.",
  body: `<p><a class="cta" href="/">Abrir o validador</a></p>
<h2>O que o CadOK confere no 3040</h2>${secaoGuia("scr-3040")}
<h2>Veja também</h2><ul><li><a href="/criticas-3040/">Lista completa das críticas do 3040</a></li><li><a href="/batimentos-scr-3040-cosif-4010/">Batimentos SCR 3040 × balancete 4010</a></li><li><a href="/prazos-de-entrega-cadoc/">Prazos de entrega</a></li></ul>`,
  crumbs: [{ name: "Validador do 3040", url: "/validador-scr-3040/" }],
  jsonld: [techArticle("Validador do Documento 3040 (SCR)", "Pré-validação do Documento 3040 antes do envio ao Banco Central.", "/validador-scr-3040/")]
});
page({
  url: "/validador-cosif-4010/",
  title: "Validador do balancete Cosif 4010 e 4016 grátis | CadOK",
  description: "Valide o balancete 4010 e o balanço 4016 no leiaute XML oficial: dígito verificador das contas Cosif, críticas COS001, COS008/G100 e COS013. Grátis e sem upload.",
  h1: "Validador do balancete Cosif (Documentos 4010 e 4016)",
  lead: "Confira o leiaute XML oficial, o dígito verificador das contas, a equação patrimonial e as críticas do Cosif antes de transmitir ao Banco Central.",
  body: `<p><a class="cta" href="/">Abrir o validador</a></p>
<h2>O que o CadOK confere no 4010 e no 4016</h2>${secaoGuia("cosif-4010-4016")}
<h2>Conciliação com o SCR</h2>${secaoGuia("conciliacao")}
<h2>Veja também</h2><ul><li><a href="/batimentos-scr-3040-cosif-4010/">Batimentos SCR 3040 × balancete 4010</a></li><li><a href="/prazos-de-entrega-cadoc/">Prazos de entrega</a></li></ul>`,
  crumbs: [{ name: "Validador do 4010", url: "/validador-cosif-4010/" }],
  jsonld: [techArticle("Validador do balancete Cosif (Documentos 4010 e 4016)", "Pré-validação dos Documentos 4010 e 4016 antes do envio ao Banco Central.", "/validador-cosif-4010/")]
});

// ---------- 404 ----------
{
  const doc404Dir = path.join(OUT, "__404");
  page({
    url: "/__404/",
    title: "Página não encontrada | CadOK",
    description: "Esta página não existe no CadOK.",
    h1: "Página não encontrada",
    lead: "O endereço não existe ou mudou.",
    body: `<p>Volte para o <a href="/">validador</a> ou veja a <a href="/criticas-3040/">lista de críticas do 3040</a>.</p>`,
    noindex: true
  });
  fs.renameSync(path.join(doc404Dir, "index.html"), path.join(OUT, "404.html"));
  fs.rmSync(doc404Dir, { recursive: true });
}

// ---------- Sitemap ----------
const todas = [{ loc: SITE + "/", lastmod: hojeISO }, ...urls];
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${todas.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log(`Páginas geradas: ${urls.length} indexáveis; sitemap com ${todas.length} URLs; críticas com mensagem: ${Object.keys(MSGS).length}`);
