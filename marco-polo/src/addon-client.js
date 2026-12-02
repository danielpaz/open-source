/* ---------- complemento do Google Sheets: a planilha é o portfólio ---------- */
const ADDON=true,SHEET_PF='ss';
Object.assign(L.en,{addSample:'Create sample project',reloadSheet:'Reload from spreadsheet',saving:'Saving…',saved:'Saved in the spreadsheet',saveErr:'Could not save.',retry:'Try again',loadingSheet:'Opening the spreadsheet…',loadErr:'Could not read the spreadsheet.',sheetBadDate:(n,r)=>`Tab "${n}", row ${r}: invalid start date. Today was used.`,reloaded:'Spreadsheet reloaded'});
Object.assign(L.pt,{addSample:'Criar projeto de exemplo',reloadSheet:'Recarregar da planilha',saving:'Salvando…',saved:'Salvo na planilha',saveErr:'Não foi possível salvar.',retry:'Tentar de novo',loadingSheet:'Abrindo a planilha…',loadErr:'Não foi possível ler a planilha.',sheetBadDate:(n,r)=>`Aba "${n}", linha ${r}: data de início inválida. Foi usada a data de hoje.`,reloaded:'Planilha recarregada'});
Object.assign(L.es,{addSample:'Crear proyecto de ejemplo',reloadSheet:'Recargar desde la hoja',saving:'Guardando…',saved:'Guardado en la hoja de cálculo',saveErr:'No se pudo guardar.',retry:'Intentar de nuevo',loadingSheet:'Abriendo la hoja de cálculo…',loadErr:'No se pudo leer la hoja de cálculo.',sheetBadDate:(n,r)=>`Pestaña "${n}", fila ${r}: fecha de inicio no válida. Se usó la fecha de hoy.`,reloaded:'Hoja de cálculo recargada'});
/* guia: as seções de portfólios e de dados mudam no complemento */
const ADDON_HELP={
 en:{portfolios:['portfolios','Portfolios and projects','In the add-on, each spreadsheet is a portfolio and each Marco Polo tab is a project.',[
   'Open Marco Polo from **Extensions > Marco Polo Gantt > Open Marco Polo**.',
   'To create a project, click **+ New project** in the sidebar or in the portfolio overview. A new tab is added to the spreadsheet.',
   'Renaming a project renames its tab, and deleting a project deletes its tab. The portfolio name is the spreadsheet name.',
   'For another portfolio, create another spreadsheet and open Marco Polo in it.'],
   ['Use **Duplicate** in a project’s **⋯** menu to start a new project from an existing one.']],
  data:['data','Your data','Everything stays in this spreadsheet, in your Google Drive. Marco Polo does not send your data anywhere else.',[
   'Each project is saved in its own tab, one row per task: WBS, name, start, finish, duration, progress, predecessors, color, milestone and owner. Changes are saved automatically; the indicator at the top shows when they are saved.',
   'You can edit the tab directly in Sheets. Open Marco Polo again (or use **⋯ > Reload from spreadsheet**) to see the changes.',
   'Sharing the spreadsheet shares the portfolio. People with edit access can open Marco Polo and change the projects.',
   'Roadmap adjustments and project settings are stored with the spreadsheet. Your language and theme are stored for your account only.'],
   ['If two people save the same project at the same time, the last save wins.','Hidden columns K and L hold the task ID and collapsed state. Keep them so links and roadmap adjustments are not lost.']]},
 pt:{portfolios:['portfolios','Portfólios e projetos','No complemento, cada planilha é um portfólio e cada aba do Marco Polo é um projeto.',[
   'Abra o Marco Polo em **Extensões > Marco Polo Gantt > Abrir o Marco Polo**.',
   'Para criar um projeto, clique em **+ Novo projeto** na barra lateral ou na visão do portfólio. Uma nova aba é criada na planilha.',
   'Renomear um projeto renomeia a aba, e excluir um projeto exclui a aba. O nome do portfólio é o nome da planilha.',
   'Para outro portfólio, crie outra planilha e abra o Marco Polo nela.'],
   ['Use **Duplicar** no menu **⋯** de um projeto para começar um projeto novo a partir de outro.']],
  data:['data','Seus dados','Tudo fica nesta planilha, no seu Google Drive. O Marco Polo não envia seus dados para nenhum outro lugar.',[
   'Cada projeto é salvo na sua própria aba, uma linha por tarefa: EAP, nome, início, fim, duração, progresso, predecessoras, cor, marco e responsável. As alterações são salvas automaticamente; o indicador no topo mostra quando foram salvas.',
   'Você pode editar a aba direto no Sheets. Abra o Marco Polo de novo (ou use **⋯ > Recarregar da planilha**) para ver as mudanças.',
   'Compartilhar a planilha compartilha o portfólio. Quem tem permissão de edição pode abrir o Marco Polo e alterar os projetos.',
   'Os ajustes do roadmap e dos projetos ficam guardados na planilha. Seu idioma e seu tema ficam guardados só na sua conta.'],
   ['Se duas pessoas salvarem o mesmo projeto ao mesmo tempo, vale o último salvamento.','As colunas ocultas K e L guardam o ID da tarefa e se ela está recolhida. Mantenha-as para não perder ligações e ajustes do roadmap.']]},
 es:{portfolios:['portfolios','Portafolios y proyectos','En el complemento, cada hoja de cálculo es un portafolio y cada pestaña de Marco Polo es un proyecto.',[
   'Abre Marco Polo en **Extensiones > Marco Polo Gantt > Abrir Marco Polo**.',
   'Para crear un proyecto, haz clic en **+ Nuevo proyecto** en la barra lateral o en la vista del portafolio. Se crea una pestaña nueva en la hoja.',
   'Renombrar un proyecto renombra su pestaña, y eliminar un proyecto elimina su pestaña. El nombre del portafolio es el nombre de la hoja de cálculo.',
   'Para otro portafolio, crea otra hoja de cálculo y abre Marco Polo en ella.'],
   ['Usa **Duplicar** en el menú **⋯** de un proyecto para empezar uno nuevo a partir de otro.']],
  data:['data','Tus datos','Todo queda en esta hoja de cálculo, en tu Google Drive. Marco Polo no envía tus datos a ningún otro lugar.',[
   'Cada proyecto se guarda en su propia pestaña, una fila por tarea: EDT, nombre, inicio, fin, duración, progreso, predecesoras, color, hito y responsable. Los cambios se guardan automáticamente; el indicador de arriba muestra cuándo se guardaron.',
   'Puedes editar la pestaña directamente en Sheets. Vuelve a abrir Marco Polo (o usa **⋯ > Recargar desde la hoja**) para ver los cambios.',
   'Compartir la hoja de cálculo comparte el portafolio. Quien tiene permiso de edición puede abrir Marco Polo y cambiar los proyectos.',
   'Los ajustes del roadmap y de los proyectos se guardan con la hoja. Tu idioma y tu tema se guardan solo en tu cuenta.'],
   ['Si dos personas guardan el mismo proyecto al mismo tiempo, vale el último guardado.','Las columnas ocultas K y L guardan el ID de la tarea y si está contraída. Mantenlas para no perder enlaces ni ajustes del roadmap.']]}};
for(const lg of ['en','pt','es'])HELP[lg].secs=HELP[lg].secs.map(s=>ADDON_HELP[lg][s[0]]||s);

/* uma linha por tarefa, na ordem da EAP: 12 colunas gravadas + indicador de tarefa-mãe
   A–J visíveis (EAP … Marco, Responsável); K–L ocultas (ID, recolhida) */
function sheetRows(p){
  const prevS=state,prevD=D;state=p;D={};let rows=[];
  try{if(p.tasks.length){compute();rows=walkAll().map(id=>{const x=D.by.get(id),leaf=isLeaf(id),s=D.S.get(id),e=D.E.get(id),ms=leaf&&!!x.milestone;
    return [D.wbs.get(id),x.name,n2d(s),n2d(ms?s:e),ms?0:e-s+1,leaf?x.progress:prog(id),x.deps.map(d=>D.wbs.get(d)).join(', '),x.color||'',ms,x.owner||'',x.id,!!x.collapsed,!leaf]})}}
  finally{state=prevS;D=prevD}
  return rows;
}
function projectFromSheet(x,warns){
  const isW=v=>/^\d+(\.\d+)*$/.test(v),cleanW=v=>String(v??'').trim().replace(/\.$/,'');
  let rows=x.rows.map((r,i)=>({no:i+1,r})).filter(o=>o.r.some(c=>String(c).trim()!==''));
  // abas criadas antes da coluna Responsável: ID em J e recolhida em K
  const legacy=x.rows.length>0&&String(x.rows[0][9]??'').trim()==='ID',iID=legacy?9:10,iCol=legacy?10:11;
  let needs=legacy;
  if(rows.length&&!isW(cleanW(rows[0].r[0]))&&parseDateLoose(String(rows[0].r[2]))==null)rows.shift();else if(rows.length)needs=true;
  const used=new Set(),byW=new Map();
  const recs=rows.map(o=>{const w=cleanW(o.r[0]);let id=String(o.r[iID]??'').trim();
    if(!/^[\w-]{3,40}$/.test(id)||used.has(id)){id=uid();needs=true}used.add(id);
    const rec={no:o.no,w:isW(w)&&!byW.has(w)?w:null,id,c:o.r};if(rec.w)byW.set(rec.w,rec);else needs=true;return rec});
  const key=w=>w?w.split('.').map(n=>String(+n).padStart(6,'0')).join('.'):'~';
  recs.sort((a,b)=>key(a.w)<key(b.w)?-1:key(a.w)>key(b.w)?1:a.no-b.no);
  const parentW=w=>w&&w.includes('.')?w.slice(0,w.lastIndexOf('.')):null;
  const hasKids=new Set();recs.forEach(r=>{const p=parentW(r.w);if(p&&byW.has(p))hasKids.add(p)});
  const num=v=>parseFloat(String(v??'').replace('%','').replace(',','.'));
  const tasks=recs.map(r=>{const c=r.c,pw=parentW(r.w),par=pw&&byW.has(pw)?byW.get(pw).id:null,isPar=!!r.w&&hasKids.has(r.w);
    let s=parseDateLoose(String(c[2]??'')),e=parseDateLoose(String(c[3]??''));const du=Math.round(num(c[4]));
    const ms=!isPar&&/^(1|x|yes|y|sim|s|sí|si|true|milestone|marco|hito)$/i.test(String(c[8]??'').trim());
    if(s==null){s=todayN();if(!isPar){warns.push(t('sheetBadDate',x.name,r.no));needs=true}}
    if(ms)e=s-1;else if(e==null||e<s)e=du>0?s+du-1:s;
    const col=String(c[7]??'').trim().toLowerCase();
    return {id:r.id,name:String(c[1]??'').trim()||t('noName'),parentId:par,start:s,end:e,
      deps:[...new Set(String(c[6]??'').split(/[\s,;|]+/).map(cleanW).filter(v=>byW.has(v)).map(v=>byW.get(v).id))],
      progress:Math.max(0,Math.min(100,Math.round(num(c[5])||0))),collapsed:String(c[iCol]).toUpperCase()==='TRUE',color:isHex(col)?col:null,milestone:ms,owner:legacy?'':cleanOwner(c[9])}});
  return {id:x.id,portfolioId:SHEET_PF,name:x.name,zoom:ZOOM[x.zoom]?x.zoom:'day',showCrit:x.showCrit!==false,tasks,_needs:needs};
}

/* ---------- salvamento na planilha: só o que mudou, agrupado ---------- */
let saveT=null,saving=false,again=false,lastSig=null;
function buildPayload(){
  const out={projects:[],deleted:[]},cur={};
  for(const p of store.projects){
    const rows=sheetRows(p),sig=JSON.stringify([p.name,rows,p.zoom,p.showCrit,LANG]);cur[p.id]=sig;
    if(p._needs||lastSig.proj[p.id]!==sig)out.projects.push({id:p.id,name:p.name,header:[...t('csvHead'),'ID','Collapsed'],rows,zoom:p.zoom,showCrit:p.showCrit});
  }
  for(const id in lastSig.proj)if(!(id in cur))out.deleted.push(id);
  const pfName=store.portfolios[0]?.name||'';if(pfName&&pfName!==lastSig.pf)out.portfolioName=pfName;
  const road=JSON.stringify(store.road),re=JSON.stringify(store.roadEdits),user={lang:store.lang,theme:store.theme,side:store.side},us=JSON.stringify(user);
  if(road!==lastSig.road)out.road=store.road;if(re!==lastSig.re)out.roadEdits=store.roadEdits;if(us!==lastSig.user)out.user=user;
  return {out,next:{proj:cur,pf:pfName,road,re,user:us}};
}
const isEmptyPayload=o=>!o.projects.length&&!o.deleted.length&&!('portfolioName' in o)&&!o.road&&!o.roadEdits&&!o.user;
function saveAll(){if(!lastSig)return;clearTimeout(saveT);saveT=setTimeout(flushSave,500)}
function flushSave(){
  clearTimeout(saveT);saveT=null;if(!lastSig)return;
  if(saving){again=true;return}
  const {out,next}=buildPayload();
  if(isEmptyPayload(out)){setSaveState('saved');return}
  saving=true;setSaveState('saving');
  google.script.run
    .withSuccessHandler(()=>{saving=false;lastSig=next;store.projects.forEach(p=>delete p._needs);setSaveState('saved');if(again){again=false;flushSave()}})
    .withFailureHandler(err=>{saving=false;setSaveState('error',err&&err.message)})
    .mpSave(out);
}
function setSaveState(st,msg){
  const el=$('#savest');if(!el)return;el.hidden=false;el.className='savest '+st;
  el.innerHTML=st==='saving'?`<i class="spin"></i>${t('saving')}`:st==='error'?`${esc(t('saveErr'))} <button type="button" id="save-retry">${t('retry')}</button>`:`<svg class="i" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>${t('saved')}`;
  el.title=st==='error'&&msg?msg:'';
}
window.addEventListener('pagehide',()=>{if(saveT)flushSave()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&saveT)flushSave()});

/* ---------- abertura ---------- */
function bootFromSheet(d){
  LANG=['en','pt','es'].includes(d.lang)?d.lang:'en';
  const warns=[],projects=(d.projects||[]).map(x=>projectFromSheet(x,warns)),u=d.user||{};
  store=fixStore({lang:LANG,theme:u.theme,road:d.road,roadEdits:d.roadEdits||{},side:u.side!==false,
    portfolios:[{id:SHEET_PF,name:d.portfolio.name,open:true}],projects,current:projects[0]?.id,view:projects.length?'project':'portfolio',pf:SHEET_PF});
  lastSig={proj:{},pf:store.portfolios[0].name,road:'',re:'',user:''};
  const base=buildPayload().next;
  for(const p of projects)if(p._needs)delete base.proj[p.id];
  lastSig=base;
  undo=[];redo=[];sel=null;state=null;helpOpen=false;roadOpen=false;pKey='';
  applyI18n();applySide();showView();
  if(store.view==='project'){state=projOf(store.current);render();goToday()}else renderPortfolio();
  renderSide();setSaveState('saved');$('#loading').hidden=true;
  if(projects.some(p=>p._needs))saveAll();
  if(d.start==='road')openRoad();else if(d.start==='help')openHelp();
  if(warns.length)toast(warns[0]+(warns.length>1?` (+${warns.length-1})`:''));
}
function loadFromSheet(){
  const lo=$('#loading');lo.hidden=false;
  lo.innerHTML=`<i class="spin big"></i><span>${esc(t('loadingSheet'))}</span>`;
  google.script.run.withSuccessHandler(bootFromSheet).withFailureHandler(err=>{
    lo.innerHTML=`<b>${esc(t('loadErr'))}</b><span class="meta">${esc(err&&err.message||'')}</span><button class="btn primary" id="load-retry">${t('retry')}</button>`;
  }).mpLoad();
}
function reloadFromSheet(){if(saveT||saving){flushSave();setTimeout(reloadFromSheet,600);return}loadFromSheet();setTimeout(()=>toast(t('reloaded')),50)}
function addSample(){const p=sampleStore().projects[0];p.portfolioId=SHEET_PF;store.projects.push(p);openProject(p.id)}
document.addEventListener('click',e=>{if(e.target.closest('#save-retry'))flushSave();else if(e.target.closest('#load-retry'))loadFromSheet()});
