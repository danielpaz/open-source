
/* Algo.Micro engine: algorithms traced step by step and drawn as SVG (bars, cells, hash buckets, heaps, trees,
   graphs, grids, call trees, DP tables, growth charts). Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const LG=()=>['en','pt','es'][LI];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):typeof v==='object'?(v[LG()]||v.en||''):String(v);
/* ---------- captions (short, per frame) ---------- */
const CAP={
 start:['Start','Início','Inicio'],
 look:['Look at position {0}: {1}','Olhar a posição {0}: {1}','Mirar la posición {0}: {1}'],
 found:['Found {0} at position {1}','Achou {0} na posição {1}','Encontrado {0} en la posición {1}'],
 notfound:['{0} is not in the list','{0} não está na lista','{0} no está en la lista'],
 mid:['Middle = {0}. Target {1} is {2}','Meio = {0}. Alvo {1} é {2}','Medio = {0}. Objetivo {1} es {2}'],
 lt:['smaller → keep the left half','menor → fica a metade esquerda','menor → queda la mitad izquierda'],
 gt:['bigger → keep the right half','maior → fica a metade direita','mayor → queda la mitad derecha'],
 cmp:['Compare {0} and {1}','Comparar {0} e {1}','Comparar {0} y {1}'],
 swap:['{0} > {1}: swap','{0} > {1}: trocar','{0} > {1}: intercambiar'],
 noswap:['In order: keep','Em ordem: mantém','En orden: se queda'],
 passdone:['Pass {0} done: {1} is in place','Passada {0} feita: {1} está no lugar','Pasada {0} hecha: {1} está en su sitio'],
 sorted:['Sorted!','Ordenado!','¡Ordenado!'],
 early:['No swaps in this pass: already sorted, stop early','Nenhuma troca nesta passada: já está ordenado, para antes','Sin intercambios en esta pasada: ya está ordenado, se para antes'],
 take:['Take {0} and slide it left','Pegar {0} e deslizar para a esquerda','Tomar {0} y deslizarlo a la izquierda'],
 shift:['{0} > {1}: move {0} right','{0} > {1}: mover {0} para a direita','{0} > {1}: mover {0} a la derecha'],
 insert:['Insert {0} here','Inserir {0} aqui','Insertar {0} aquí'],
 split:['Split [{0}..{1}] in two','Dividir [{0}..{1}] em dois','Dividir [{0}..{1}] en dos'],
 merge:['Merge [{0}..{1}] and [{2}..{3}]','Intercalar [{0}..{1}] e [{2}..{3}]','Mezclar [{0}..{1}] y [{2}..{3}]'],
 write:['Write {0} (smallest of the two fronts)','Escrever {0} (menor das duas frentes)','Escribir {0} (el menor de los dos frentes)'],
 pivot:['Pivot = {0}','Pivô = {0}','Pivote = {0}'],
 part:['{0} < pivot: move to the left side','{0} < pivô: vai para o lado esquerdo','{0} < pivote: pasa al lado izquierdo'],
 partno:['{0} ≥ pivot: stays right','{0} ≥ pivô: fica à direita','{0} ≥ pivote: se queda a la derecha'],
 pivdone:['Pivot {0} is in its final place','O pivô {0} está no lugar final','El pivote {0} está en su lugar final'],
 sum:['{0} + {1} = {2}','{0} + {1} = {2}','{0} + {1} = {2}'],
 sumlo:['{0} < {1}: move left pointer right','{0} < {1}: avança o ponteiro esquerdo','{0} < {1}: avanza el puntero izquierdo'],
 sumhi:['{0} > {1}: move right pointer left','{0} > {1}: recua o ponteiro direito','{0} > {1}: retrocede el puntero derecho'],
 pairok:['{0} + {1} = {2}: found the pair','{0} + {1} = {2}: achou o par','{0} + {1} = {2}: par encontrado'],
 push:['push {0}','push {0}','push {0}'],
 pop:['pop → {0}','pop → {0}','pop → {0}'],
 match:['{0} matches {1}','{0} fecha {1}','{0} cierra {1}'],
 nomatch:['{0} does not match {1}: unbalanced','{0} não fecha {1}: desbalanceado','{0} no cierra {1}: desbalanceado'],
 balanced:['Stack empty at the end: balanced','Pilha vazia no fim: balanceado','Pila vacía al final: balanceado'],
 leftover:['Something left on the stack: unbalanced','Sobrou algo na pilha: desbalanceado','Quedó algo en la pila: desbalanceado'],
 enq:['enqueue {0}','enfileirar {0}','encolar {0}'],
 deq:['dequeue → {0}','desenfileirar → {0}','desencolar → {0}'],
 hash:['hash("{0}") = {1} → bucket {2}','hash("{0}") = {1} → balde {2}','hash("{0}") = {1} → cubo {2}'],
 coll:['Bucket {0} is taken: collision, chain it','O balde {0} está ocupado: colisão, encadeia','El cubo {0} está ocupado: colisión, se encadena'],
 lookup:['Look up "{0}": go straight to bucket {1}','Buscar "{0}": vai direto ao balde {1}','Buscar "{0}": va directo al cubo {1}'],
 hfound:['"{0}" found after {1} comparison(s)','"{0}" achado depois de {1} comparação(ões)','"{0}" encontrado tras {1} comparación(es)'],
 hins:['Add {0} at the end','Adicionar {0} no fim','Añadir {0} al final'],
 up:['{0} < parent {1}: swap up','{0} < pai {1}: sobe','{0} < padre {1}: sube'],
 stay:['{0} ≥ parent {1}: stop','{0} ≥ pai {1}: para','{0} ≥ padre {1}: para'],
 hpop:['Remove the minimum {0}; move the last leaf to the top','Remove o mínimo {0}; a última folha vai para o topo','Quitar el mínimo {0}; la última hoja sube a la cima'],
 down:['{0} > child {1}: swap down','{0} > filho {1}: desce','{0} > hijo {1}: baja'],
 bins:['Insert {0}','Inserir {0}','Insertar {0}'],
 bleft:['{0} < {1}: go left','{0} < {1}: vai para a esquerda','{0} < {1}: va a la izquierda'],
 bright:['{0} > {1}: go right','{0} > {1}: vai para a direita','{0} > {1}: va a la derecha'],
 bplace:['Empty spot: place {0}','Lugar vazio: coloca {0}','Hueco libre: coloca {0}'],
 bfound:['{0} = {1}: found in {2} steps','{0} = {1}: achado em {2} passos','{0} = {1}: encontrado en {2} pasos'],
 visit:['Visit {0}','Visitar {0}','Visitar {0}'],
 down2:['Go down to {0}','Descer para {0}','Bajar a {0}'],
 back:['Back up from {0}','Voltar de {0}','Volver desde {0}'],
 bfs:['Take {0} from the queue; add its unvisited neighbours','Tirar {0} da fila; colocar os vizinhos não visitados','Sacar {0} de la cola; añadir sus vecinos no visitados'],
 goal:['Reached the goal in {0} steps','Chegou ao destino em {0} passos','Llegó al destino en {0} pasos'],
 path:['Follow the parents back: shortest path','Seguir os pais de volta: caminho mais curto','Seguir los padres hacia atrás: camino más corto'],
 dfs:['Go deep: {0}','Aprofundar: {0}','Profundizar: {0}'],
 dead:['Dead end at {0}: backtrack','Beco sem saída em {0}: voltar','Callejón sin salida en {0}: retroceder'],
 dpick:['Closest unfinished node: {0} ({1})','Nó não finalizado mais próximo: {0} ({1})','Nodo sin terminar más cercano: {0} ({1})'],
 relax:['{0} → {1}: {2} + {3} = {4} < {5}: update','{0} → {1}: {2} + {3} = {4} < {5}: atualiza','{0} → {1}: {2} + {3} = {4} < {5}: actualiza'],
 norelax:['{0} → {1}: {2} is not better than {3}','{0} → {1}: {2} não é melhor que {3}','{0} → {1}: {2} no es mejor que {3}'],
 call:['call {0}','chama {0}','llama {0}'],
 ret:['{0} returns {1}','{0} devolve {1}','{0} devuelve {1}'],
 memo:['{0} already known: {1} (memo)','{0} já conhecido: {1} (memo)','{0} ya conocido: {1} (memo)'],
 cell:['Fill {0}','Preencher {0}','Rellenar {0}'],
 coin:['Take coin {0}: {1} left','Pegar moeda {0}: faltam {1}','Tomar moneda {0}: faltan {1}'],
 coins:['{0} coins','{0} moedas','{0} monedas'],
 grow:['n = {0}','n = {0}','n = {0}'],
 sel:['Smallest so far: {0}','Menor até agora: {0}','El menor hasta ahora: {0}'],
 put:['Put {0} at position {1}','Colocar {0} na posição {1}','Poner {0} en la posición {1}'],
 topo:['{0} has no pending prerequisites: take it','{0} não tem pré-requisito pendente: pega','{0} no tiene requisitos pendientes: se toma'],
};
function cap(c){if(!c)return'';const t=CAP[c[0]];if(!t)return'';return t[LI].replace(/\{(\d)\}/g,(_,i)=>c[+i+1]!=null?c[+i+1]:'')}
const CNT={cmp:['comparisons','comparações','comparaciones'],swp:['swaps','trocas','intercambios'],wr:['writes','escritas','escrituras'],look:['looks','olhadas','miradas'],ops:['operations','operações','operaciones'],calls:['calls','chamadas','llamadas'],vis:['visited','visitados','visitados'],steps:['steps','passos','pasos']};
/* ---------- tracers: each returns a list of frames ---------- */
const clone=o=>JSON.parse(JSON.stringify(o));
function bars(a,extra){return Object.assign({k:'bars',a:a.slice(),st:{},ptr:{},cnt:{}},extra||{})}
const TR={
 linear(o){const a=o.a,t=o.t,F=[];let n=0;F.push(bars(a,{c:['start'],cnt:{look:0}}));
  for(let i=0;i<a.length;i++){n++;const st={};for(let j=0;j<i;j++)st[j]='dim';st[i]='cmp';F.push(bars(a,{st,ptr:{i},cnt:{look:n},c:['look',i,a[i]]}));if(a[i]===t){st[i]='found';F.push(bars(a,{st,ptr:{i},cnt:{look:n},c:['found',t,i]}));return F}}
  F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,'dim'])),cnt:{look:n},c:['notfound',t]}));return F},
 binary(o){const a=o.a,t=o.t,F=[];let lo=0,hi=a.length-1,n=0;F.push(bars(a,{rng:[lo,hi],cnt:{look:0},c:['start'],tgt:t}));
  while(lo<=hi){const m=(lo+hi)>>1;n++;const st={};for(let i=0;i<a.length;i++)if(i<lo||i>hi)st[i]='dim';st[m]='mid';
   const rel=a[m]===t?'=':t<a[m]?'<':'>';F.push(bars(a,{st,rng:[lo,hi],ptr:{lo,mid:m,hi},cnt:{look:n},tgt:t,c:['mid',a[m],t,rel==='='?'=':rel==='<'?'<':'>']}));
   if(a[m]===t){st[m]='found';F.push(bars(a,{st,rng:[lo,hi],ptr:{mid:m},cnt:{look:n},tgt:t,c:['found',t,m]}));return F}
   if(t<a[m]){hi=m-1;F.push(bars(a,{st:Object.assign({},st,Object.fromEntries(a.map((_,i)=>[i,i>hi||i<lo?'dim':''])).valueOf()),rng:[lo,hi],cnt:{look:n},tgt:t,c:['lt']}))}else{lo=m+1;F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,i>hi||i<lo?'dim':''])),rng:[lo,hi],cnt:{look:n},tgt:t,c:['gt']}))}}
  F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,'dim'])),cnt:{look:n},tgt:t,c:['notfound',t]}));return F},
 twosum(o){const a=o.a,t=o.t,F=[];let i=0,j=a.length-1,n=0;F.push(bars(a,{ptr:{L:i,R:j},cnt:{look:0},tgt:t,c:['start']}));
  while(i<j){n++;const s=a[i]+a[j],st={};st[i]='cmp';st[j]='cmp';
   if(s===t){st[i]=st[j]='found';F.push(bars(a,{st,ptr:{L:i,R:j},cnt:{look:n},tgt:t,c:['pairok',a[i],a[j],t]}));return F}
   F.push(bars(a,{st,ptr:{L:i,R:j},cnt:{look:n},tgt:t,c:[s<t?'sumlo':'sumhi',s,t]}));if(s<t)i++;else j--}
  F.push(bars(a,{cnt:{look:n},tgt:t,c:['notfound',t]}));return F},
 bubble(o){const a=o.a.slice(),F=[];let c=0,s=0;const done=new Set();F.push(bars(a,{c:['start'],cnt:{cmp:0,swp:0}}));
  for(let p=0;p<a.length-1;p++){let sw=false;for(let i=0;i<a.length-1-p;i++){c++;const st={};done.forEach(d=>st[d]='done');st[i]=st[i+1]='cmp';F.push(bars(a,{st,ptr:{i},cnt:{cmp:c,swp:s},c:['cmp',a[i],a[i+1]]}));
    if(a[i]>a[i+1]){[a[i],a[i+1]]=[a[i+1],a[i]];s++;sw=true;st[i]=st[i+1]='swap';F.push(bars(a,{st,ptr:{i},cnt:{cmp:c,swp:s},c:['swap',a[i+1],a[i]]}))}}
   done.add(a.length-1-p);const st={};done.forEach(d=>st[d]='done');F.push(bars(a,{st,cnt:{cmp:c,swp:s},c:['passdone',p+1,a[a.length-1-p]],pass:1}));
   if(!sw&&o.early){a.forEach((_,i)=>st[i]='done');F.push(bars(a,{st,cnt:{cmp:c,swp:s},c:['early']}));return F}}
  F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,'done'])),cnt:{cmp:c,swp:s},c:['sorted']}));return F},
 selection(o){const a=o.a.slice(),F=[];let c=0,s=0;F.push(bars(a,{c:['start'],cnt:{cmp:0,swp:0}}));
  for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){c++;const st={};for(let k=0;k<i;k++)st[k]='done';st[m]='mid';st[j]='cmp';F.push(bars(a,{st,ptr:{min:m,j},cnt:{cmp:c,swp:s},c:['cmp',a[m],a[j]]}));if(a[j]<a[m])m=j}
   [a[i],a[m]]=[a[m],a[i]];s++;const st={};for(let k=0;k<=i;k++)st[k]='done';F.push(bars(a,{st,cnt:{cmp:c,swp:s},c:['put',a[i],i]}))}
  F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,'done'])),cnt:{cmp:c,swp:s},c:['sorted']}));return F},
 insertion(o){const a=o.a.slice(),F=[];let c=0,w=0;F.push(bars(a,{c:['start'],cnt:{cmp:0,wr:0},st:{0:'done'}}));
  for(let i=1;i<a.length;i++){const v=a[i];let j=i-1;const base=()=>{const st={};for(let k=0;k<=i;k++)st[k]='done';return st};
   let st=base();st[i]='mid';F.push(bars(a,{st,ptr:{key:i},cnt:{cmp:c,wr:w},c:['take',v]}));
   while(j>=0){c++;if(a[j]>v){a[j+1]=a[j];w++;st=base();st[j]='cmp';st[j+1]='swap';a[j]=v;F.push(bars(a,{st,ptr:{key:j},cnt:{cmp:c,wr:w},c:['shift',a[j+1],v]}));j--}else break}
   a[j+1]=v;w++;st=base();st[j+1]='found';F.push(bars(a,{st,cnt:{cmp:c,wr:w},c:['insert',v]}))}
  F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,'done'])),cnt:{cmp:c,wr:w},c:['sorted']}));return F},
 merge(o){const a=o.a.slice(),F=[];let c=0,w=0;F.push(bars(a,{c:['start'],cnt:{cmp:0,wr:0}}));
  const rec=(lo,hi,d)=>{if(lo>=hi)return;const m=(lo+hi)>>1;F.push(bars(a,{rng:[lo,hi],split:m,cnt:{cmp:c,wr:w},c:['split',lo,hi],lvl:d}));rec(lo,m,d+1);rec(m+1,hi,d+1);
   const L=a.slice(lo,m+1),R=a.slice(m+1,hi+1);let i=0,j=0,k=lo;F.push(bars(a,{rng:[lo,hi],split:m,cnt:{cmp:c,wr:w},c:['merge',lo,m,m+1,hi]}));
   while(i<L.length||j<R.length){let v;if(j>=R.length||(i<L.length&&(c++,L[i]<=R[j])))v=L[i++];else v=R[j++];a[k]=v;w++;const st={};for(let q=lo;q<k;q++)st[q]='done';st[k]='swap';F.push(bars(a,{st,rng:[lo,hi],cnt:{cmp:c,wr:w},c:['write',v]}));k++}};
  rec(0,a.length-1,0);F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,'done'])),cnt:{cmp:c,wr:w},c:['sorted']}));return F},
 quick(o){const a=o.a.slice(),F=[];let c=0,s=0;const fin=new Set();F.push(bars(a,{c:['start'],cnt:{cmp:0,swp:0}}));
  const base=()=>{const st={};fin.forEach(x=>st[x]='done');return st};
  const rec=(lo,hi)=>{if(lo>hi)return;if(lo===hi){fin.add(lo);return}const p=a[hi];let i=lo;let st=base();st[hi]='pivot';F.push(bars(a,{st,rng:[lo,hi],cnt:{cmp:c,swp:s},c:['pivot',p]}));
   for(let j=lo;j<hi;j++){c++;st=base();st[hi]='pivot';st[j]='cmp';if(a[j]<p){[a[i],a[j]]=[a[j],a[i]];if(i!==j)s++;st[i]='swap';F.push(bars(a,{st,rng:[lo,hi],ptr:{i:i+1,j},cnt:{cmp:c,swp:s},c:['part',a[i]]}));i++}else F.push(bars(a,{st,rng:[lo,hi],ptr:{i,j},cnt:{cmp:c,swp:s},c:['partno',a[j]]}))}
   [a[i],a[hi]]=[a[hi],a[i]];s++;fin.add(i);st=base();st[i]='found';F.push(bars(a,{st,rng:[lo,hi],cnt:{cmp:c,swp:s},c:['pivdone',p]}));rec(lo,i-1);rec(i+1,hi)};
  rec(0,a.length-1);F.push(bars(a,{st:Object.fromEntries(a.map((_,i)=>[i,'done'])),cnt:{cmp:c,swp:s},c:['sorted']}));return F},
 stack(o){const F=[],S=[];const pairs={')':'(',']':'[','}':'{'};const s=o.s;let ok=true;
  const fr=(i,c,st)=>({k:'cells',o:'v',a:S.slice(),inp:s,pos:i,st:st||{},c,title:'stack'});F.push(fr(-1,['start']));
  for(let i=0;i<s.length&&ok;i++){const ch=s[i];if('([{'.includes(ch)){S.push(ch);F.push(fr(i,['push',ch],{[S.length-1]:'swap'}))}else if(pairs[ch]){const top=S[S.length-1];if(top===pairs[ch]){F.push(fr(i,['match',ch,top],{[S.length-1]:'found'}));S.pop();F.push(fr(i,['pop',top]))}else{F.push(fr(i,['nomatch',ch,top||'∅'],{[S.length-1]:'bad'}));ok=false}}}
  if(ok)F.push(fr(s.length,S.length?['leftover']:['balanced'],S.length?Object.fromEntries(S.map((_,i)=>[i,'bad'])):{}));return F},
 queue(o){const F=[],Q=[];F.push({k:'cells',o:'h',a:[],c:['start'],title:'queue',st:{}});
  o.ops.forEach(op=>{if(op[0]==='+'){Q.push(op.slice(1));F.push({k:'cells',o:'h',a:Q.slice(),st:{[Q.length-1]:'swap'},ptr:{back:Q.length-1,front:0},c:['enq',op.slice(1)],title:'queue'})}else{F.push({k:'cells',o:'h',a:Q.slice(),st:{0:'found'},ptr:{front:0},c:['deq',Q[0]],title:'queue'});Q.shift();F.push({k:'cells',o:'h',a:Q.slice(),st:{},ptr:Q.length?{front:0,back:Q.length-1}:{},c:null,title:'queue'})}});return F},
 hash(o){const n=o.n||7,B=Array.from({length:n},()=>[]),F=[];const h=k=>{let x=0;for(const ch of k)x+=ch.charCodeAt(0);return x};
  F.push({k:'hash',B:clone(B),c:['start']});
  o.keys.forEach(k=>{const v=h(k),b=v%n;F.push({k:'hash',B:clone(B),hi:{b},key:k,c:['hash',k,v,b]});if(B[b].length)F.push({k:'hash',B:clone(B),hi:{b},key:k,c:['coll',b],bad:1});B[b].push(k);F.push({k:'hash',B:clone(B),hi:{b,j:B[b].length-1},c:null})});
  (o.find||[]).forEach(k=>{const v=h(k),b=v%n;F.push({k:'hash',B:clone(B),hi:{b},key:k,c:['lookup',k,b]});for(let j=0;j<B[b].length;j++){F.push({k:'hash',B:clone(B),hi:{b,j},key:k,c:B[b][j]===k?['hfound',k,j+1]:['cmp',k,B[b][j]],ok:B[b][j]===k});if(B[b][j]===k)break}});return F},
 heap(o){const H=[],F=[];let c=0,s=0;const fr=(st,cc)=>({k:'heap',a:H.slice(),st:st||{},c:cc,cnt:{cmp:c,swp:s}});F.push(fr({},['start']));
  o.ins.forEach(v=>{H.push(v);let i=H.length-1;F.push(fr({[i]:'swap'},['hins',v]));while(i>0){const p=(i-1)>>1;c++;if(H[i]<H[p]){F.push(fr({[i]:'cmp',[p]:'cmp'},['up',H[i],H[p]]));[H[i],H[p]]=[H[p],H[i]];s++;i=p;F.push(fr({[i]:'swap'},null))}else{F.push(fr({[i]:'found',[p]:'cmp'},['stay',H[i],H[p]]));break}}});
  for(let r=0;r<(o.pop||0);r++){const m=H[0];F.push(fr({0:'found'},['hpop',m]));H[0]=H[H.length-1];H.pop();let i=0;F.push(fr({0:'swap'},null));
   while(true){const l=2*i+1,rr=l+1;let m2=i;if(l<H.length){c++;if(H[l]<H[m2])m2=l}if(rr<H.length){c++;if(H[rr]<H[m2])m2=rr}if(m2===i){F.push(fr({[i]:'found'},null));break}F.push(fr({[i]:'cmp',[m2]:'cmp'},['down',H[i],H[m2]]));[H[i],H[m2]]=[H[m2],H[i]];s++;i=m2}}
  return F},
 bst(o){const N={};let root=null,id=0;const F=[];const fr=(st,cc,extra)=>Object.assign({k:'tree',N:clone(N),root,st:st||{},c:cc},extra||{});
  const ins=v=>{if(root==null){N[++id]={v};root=id;F.push(fr({[id]:'swap'},['bplace',v]));return}let cur=root;F.push(fr({[cur]:'cmp'},['bins',v],{probe:v}));
   while(true){const n=N[cur];const dir=v<n.v?'l':'r';F.push(fr({[cur]:'cmp'},[dir==='l'?'bleft':'bright',v,n.v],{probe:v}));if(n[dir]==null){N[++id]={v};n[dir]=id;F.push(fr({[id]:'swap'},['bplace',v]));return}cur=n[dir]}};
  o.ins.forEach(ins);
  (o.find||[]).forEach(v=>{let cur=root,k=0;while(cur!=null){k++;const n=N[cur];if(n.v===v){F.push(fr({[cur]:'found'},['bfound',v,n.v,k],{probe:v}));break}F.push(fr({[cur]:'cmp'},[v<n.v?'bleft':'bright',v,n.v],{probe:v}));cur=v<n.v?n.l:n.r}if(cur==null)F.push(fr({},['notfound',v],{probe:v}))});
  return F},
 traverse(o){const F=[];const N={};let id=0;const build=(arr)=>{if(arr==null)return null;const me=++id;N[me]={v:arr[0]};N[me].l=build(arr[1]);N[me].r=build(arr[2]);return me};const root=build(o.tree);
  const out=[],st={};const fr=(cc)=>({k:'tree',N:clone(N),root,st:clone(st),c:cc,out:out.slice()});F.push(fr(['start']));
  const rec=x=>{if(x==null)return;st[x]='cmp';F.push(fr(['down2',N[x].v]));if(o.order==='pre'){out.push(N[x].v);st[x]='found';F.push(fr(['visit',N[x].v]))}rec(N[x].l);if(o.order==='in'){out.push(N[x].v);st[x]='found';F.push(fr(['visit',N[x].v]))}rec(N[x].r);if(o.order==='post'){out.push(N[x].v);st[x]='found';F.push(fr(['visit',N[x].v]))}else{F.push(fr(['back',N[x].v]))}};
  rec(root);return F},
 bfs(o){const{w,h}=o,W=new Set(o.walls.map(p=>p.join(','))),F=[];const s=o.s.join(','),t=o.t.join(',');const st={},par={},dist={[s]:0};const Q=[s];st[s]='front';let n=0;
  const fr=(cc,extra)=>Object.assign({k:'grid',w,h,walls:o.walls,s:o.s,t:o.t,st:clone(st),d:clone(dist),cnt:{vis:n},c:cc},extra||{});F.push(fr(['start']));
  while(Q.length){const cur=Q.shift();n++;st[cur]='cur';const[x,y]=cur.split(',').map(Number);
   if(cur===t){const path=[];let p=cur;while(p){path.push(p);p=par[p]}F.push(fr(['goal',dist[cur]]));F.push(fr(['path'],{path}));return F}
   for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(nx<0||ny<0||nx>=w||ny>=h||W.has(k)||k in dist)continue;dist[k]=dist[cur]+1;par[k]=cur;st[k]='front';Q.push(k)}
   F.push(fr(['bfs',cur]));st[cur]='seen'}
  F.push(fr(['notfound','→']));return F},
 dfsgrid(o){const{w,h}=o,W=new Set(o.walls.map(p=>p.join(','))),F=[];const s=o.s.join(','),t=o.t.join(',');const st={};let n=0;const stack=[];
  const fr=(cc,extra)=>Object.assign({k:'grid',w,h,walls:o.walls,s:o.s,t:o.t,st:clone(st),cnt:{vis:n},c:cc,path:stack.slice()},extra||{});F.push(fr(['start']));
  const rec=cur=>{n++;st[cur]='cur';stack.push(cur);F.push(fr(['dfs',cur.replace(',',' ,')]));if(cur===t){F.push(fr(['goal',stack.length-1]));return true}st[cur]='front';const[x,y]=cur.split(',').map(Number);
   for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(nx<0||ny<0||nx>=w||ny>=h||W.has(k)||st[k])continue;if(rec(k))return true}
   st[cur]='seen';stack.pop();F.push(fr(['dead',cur.replace(',',' ,')]));return false};
  rec(s);return F},
 dijkstra(o){const N=o.N,E=o.E,F=[];const INF=Infinity;const d={},done={},st={},est={},par={};N.forEach(n=>d[n[2]]=INF);d[o.s]=0;
  const fr=(cc)=>({k:'graph',N,E,st:clone(st),est:clone(est),d:Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v===INF?'∞':v])),c:cc});F.push(fr(['start']));
  const adj={};E.forEach(([a,b,w])=>{(adj[a]=adj[a]||[]).push([b,w]);(adj[b]=adj[b]||[]).push([a,w])});
  while(true){let u=null;for(const n of N){const k=n[2];if(!done[k]&&d[k]<INF&&(u==null||d[k]<d[u]))u=k}if(u==null)break;st[u]='cur';F.push(fr(['dpick',u,d[u]]));
   for(const[v,w]of adj[u]||[]){if(done[v])continue;const ek=[u,v].sort().join('-');est[ek]='cmp';const nd=d[u]+w;if(nd<d[v]){const old=d[v]===INF?'∞':d[v];d[v]=nd;par[v]=u;st[v]='front';F.push(fr(['relax',u,v,d[u],w,nd,old]))}else F.push(fr(['norelax',u,v,nd,d[v]]));est[ek]=''}
   done[u]=1;st[u]='seen';if(par[u])est[[u,par[u]].sort().join('-')]='tree'}
  if(o.t){let p=o.t;while(par[p]){est[[p,par[p]].sort().join('-')]='path';st[p]='found';p=par[p]}st[o.s]='found';F.push(fr(['path']))}return F},
 topo(o){const N=o.N,E=o.E,F=[];const indeg={};N.forEach(n=>indeg[n[2]]=0);E.forEach(e=>indeg[e[1]]++);const st={},est={},out=[];
  const fr=cc=>({k:'graph',N,E,dir:1,st:clone(st),est:clone(est),d:Object.fromEntries(N.map(n=>[n[2],indeg[n[2]]])),out:out.slice(),c:cc});F.push(fr(['start']));
  const Q=N.map(n=>n[2]).filter(k=>indeg[k]===0);Q.forEach(k=>st[k]='front');F.push(fr(null));
  while(Q.length){const u=Q.shift();st[u]='cur';out.push(u);F.push(fr(['topo',u]));E.forEach(e=>{if(e[0]===u){est[e[0]+'-'+e[1]]='tree';indeg[e[1]]--;if(indeg[e[1]]===0){Q.push(e[1]);st[e[1]]='front'}}});st[u]='seen';F.push(fr(null))}
  return F},
 fib(o){const F=[],nodes=[],memo={};let calls=0;const fr=cc=>({k:'calls',nodes:clone(nodes),c:cc,cnt:{calls}});
  const rec=(n,parent,depth)=>{calls++;const me=nodes.length;nodes.push({n,p:parent,d:depth,st:'cmp',v:null});F.push(fr(['call','fib('+n+')']));
   if(o.memo&&memo[n]!=null){nodes[me].st='memo';nodes[me].v=memo[n];F.push(fr(['memo','fib('+n+')',memo[n]]));return memo[n]}
   let v;if(n<2)v=n;else{v=rec(n-1,me,depth+1)+rec(n-2,me,depth+1)}nodes[me].st='found';nodes[me].v=v;if(o.memo)memo[n]=v;F.push(fr(['ret','fib('+n+')',v]));return v};
  rec(o.n,-1,0);return F},
 coinsdp(o){const C=o.coins,A=o.amount,F=[];const dp=new Array(A+1).fill(null);dp[0]=0;const fr=(st,cc)=>({k:'table',head:Array.from({length:A+1},(_,i)=>i),rows:[dp.map(x=>x==null?'·':x===Infinity?'∞':x)],side:['min'],st:st||{},c:cc});
  F.push(fr({'0,0':'found'},['start']));
  for(let a=1;a<=A;a++){let best=Infinity,from=null;C.forEach(c=>{if(c<=a&&dp[a-c]!=null&&dp[a-c]+1<best){best=dp[a-c]+1;from=a-c}});dp[a]=best;const st={['0,'+a]:'swap'};if(from!=null)st['0,'+from]='cmp';F.push(fr(st,['cell',a+' = '+(from!=null?from+' + '+(a-from):'∞')]))}
  F.push(fr({['0,'+A]:'found'},['coins',dp[A]]));return F},
 greedy(o){const F=[];let left=o.amount;const got=[];const fr=cc=>({k:'coins',coins:o.coins,got:got.slice(),left,amount:o.amount,c:cc});F.push(fr(['start']));
  for(const c of o.coins.slice().sort((a,b)=>b-a)){while(left>=c){left-=c;got.push(c);F.push(fr(['coin',c,left]))}}F.push(fr(['coins',got.length]));return F},
 growth(o){const F=[];for(let n=1;n<=o.max;n+=o.step||1)F.push({k:'chart',n,max:o.max,show:o.show,c:['grow',n]});return F},
};
/* ---------- rendering ---------- */
const COL={'':'var(--al-bar)',dim:'var(--al-dim)',cmp:'var(--al-cmp)',swap:'var(--al-swap)',done:'var(--al-done)',found:'var(--al-found)',mid:'var(--al-mid)',pivot:'var(--al-pivot)',bad:'var(--al-bad)',front:'var(--al-front)',seen:'var(--al-seen)',cur:'var(--al-cmp)',memo:'var(--al-mid)',tree:'var(--al-done)',path:'var(--al-found)'};
const W=800,H=420;
function txt(x,y,s,cls,anchor){return '<text x="'+x+'" y="'+y+'" class="'+(cls||'')+'" text-anchor="'+(anchor||'middle')+'">'+esc(s)+'</text>'}
function drawBars(f){const n=f.a.length,mx=Math.max(...f.a,1),gw=(W-60)/n,bw=Math.min(54,gw*0.78),base=H-62;let s='';
 if(f.rng){const x0=30+f.rng[0]*gw,x1=30+(f.rng[1]+1)*gw;s+='<rect class="al-rng" x="'+(x0+2)+'" y="34" width="'+Math.max(0,x1-x0-4)+'" height="'+(base-26)+'" rx="10"/>'}
 if(f.split!=null){const x=30+(f.split+1)*gw;s+='<line class="al-split" x1="'+x+'" y1="40" x2="'+x+'" y2="'+base+'"/>'}
 if(f.tgt!=null){s+=txt(W-30,26,'target = '+f.tgt,'al-tgt','end')}
 f.a.forEach((v,i)=>{const h=Math.max(6,(v/mx)*(base-60)),x=30+i*gw+(gw-bw)/2,st=f.st[i]||'';s+='<g class="al-b" style="transform:translate('+x+'px,0)"><rect y="'+(base-h)+'" width="'+bw+'" height="'+h+'" rx="5" fill="'+COL[st]+'"/>'+txt(bw/2,base-h-7,v,'al-v')+txt(bw/2,base+18,i,'al-i')+'</g>'});
 const pl={};Object.entries(f.ptr||{}).forEach(([k,i])=>{if(i==null||i<0||i>=n)return;(pl[i]=pl[i]||[]).push(k)});Object.entries(pl).forEach(([i,ks])=>{const x=30+(+i+.5)*gw;s+='<path class="al-arrow" d="M'+x+' '+(base+26)+'l-6 10h12z"/>'+txt(x,base+50,ks.join(' · '),'al-ptr')});
 return s}
function drawCells(f){let s='';const n=f.a.length;
 if(f.inp!=null){const cw=26,x0=W/2-f.inp.length*cw/2;[...f.inp].forEach((ch,i)=>{s+='<rect x="'+(x0+i*cw)+'" y="18" width="'+(cw-3)+'" height="30" rx="5" class="al-in'+(i===f.pos?' on':i<f.pos?' past':'')+'"/>'+txt(x0+i*cw+cw/2-1.5,39,ch,'al-cv')})}
 if(f.o==='v'){const cw=90,ch=40,x=W/2-cw/2,base=H-30;s+='<path class="al-cup" d="M'+(x-8)+' '+(base-8*ch-20)+'V'+(base+6)+'H'+(x+cw+8)+'V'+(base-8*ch-20)+'"/>';
  f.a.forEach((v,i)=>{const y=base-(i+1)*ch;s+='<rect x="'+x+'" y="'+y+'" width="'+cw+'" height="'+(ch-5)+'" rx="7" fill="'+COL[f.st[i]||'']+'"/>'+txt(x+cw/2,y+25,v,'al-cv on')});if(n)s+=txt(x+cw+22,base-n*ch+24,'← top','al-ptr','start')}
 else{const cw=70,x0=W/2-Math.max(n,1)*cw/2,y=H/2-20;s+='<line class="al-cup" x1="40" y1="'+(y-12)+'" x2="'+(W-40)+'" y2="'+(y-12)+'"/><line class="al-cup" x1="40" y1="'+(y+56)+'" x2="'+(W-40)+'" y2="'+(y+56)+'"/>';
  f.a.forEach((v,i)=>{const x=x0+i*cw;s+='<rect x="'+(x+3)+'" y="'+y+'" width="'+(cw-6)+'" height="44" rx="8" fill="'+COL[f.st[i]||'']+'"/>'+txt(x+cw/2,y+28,v,'al-cv on')});
  Object.entries(f.ptr||{}).forEach(([k,i])=>{const x=x0+(i+.5)*cw;s+=txt(x,k==='front'?y-24:y+80,k,'al-ptr')})}
 return s}
function drawHash(f){const n=f.B.length,rh=(H-40)/n;let s='';f.B.forEach((ch,b)=>{const y=20+b*rh,on=f.hi&&f.hi.b===b;s+='<rect x="40" y="'+(y+4)+'" width="60" height="'+(rh-8)+'" rx="7" class="al-bk'+(on?' on':'')+'"/>'+txt(70,y+rh/2+5,b,'al-cv')+'';
  ch.forEach((k,j)=>{const x=130+j*130;const hit=on&&f.hi.j===j;s+='<line class="al-link" x1="'+(x-30+(j?0:0))+'" y1="'+(y+rh/2)+'" x2="'+x+'" y2="'+(y+rh/2)+'"/><rect x="'+x+'" y="'+(y+5)+'" width="110" height="'+(rh-10)+'" rx="7" fill="'+(hit?(f.ok?COL.found:COL.cmp):COL[''])+'"/>'+txt(x+55,y+rh/2+5,k,'al-cv on')})});
 if(f.key)s+=txt(W-40,30,'"'+f.key+'"','al-tgt'+(f.bad?' bad':''),'end');return s}
function treeLayout(N,root){const pos={};let x=0;const rec=(id,d)=>{if(id==null)return;rec(N[id].l,d+1);pos[id]={x:x++,d};rec(N[id].r,d+1)};rec(root,0);return pos}
function drawTree(f){const N=f.N;let s='';if(f.root==null)return s;const pos=treeLayout(N,f.root);const cnt=Object.keys(pos).length,depth=Math.max(...Object.values(pos).map(p=>p.d))+1;
 const gx=(W-80)/Math.max(cnt,1),gy=Math.min(80,(H-(f.out?110:60))/Math.max(depth,1));const P=id=>[40+(pos[id].x+.5)*gx,40+pos[id].d*gy];
 Object.keys(N).forEach(id=>{['l','r'].forEach(k=>{const c=N[id][k];if(c!=null){const[a,b]=P(id),[cx,cy]=P(c);s+='<line class="al-edge" x1="'+a+'" y1="'+b+'" x2="'+cx+'" y2="'+cy+'"/>'}})});
 Object.keys(N).forEach(id=>{const[x,y]=P(id);s+='<circle cx="'+x+'" cy="'+y+'" r="21" fill="'+COL[f.st[id]||'']+'" class="al-node"/>'+txt(x,y+5,N[id].v,'al-cv on')});
 if(f.probe!=null)s+=txt(W-30,26,'key = '+f.probe,'al-tgt','end');
 if(f.out){s+=txt(40,H-22,'→ '+f.out.join('  '),'al-out','start')}return s}
function drawHeap(f){let s='';const n=f.a.length;if(!n)return s;const lv=Math.floor(Math.log2(n))+1,gy=Math.min(64,(H-120)/lv);
 const P=i=>{const d=Math.floor(Math.log2(i+1)),k=i-(2**d-1),cnt=2**d;return[40+(k+.5)*(W-80)/cnt,34+d*gy]};
 for(let i=1;i<n;i++){const[a,b]=P((i-1)>>1),[c,d]=P(i);s+='<line class="al-edge" x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'"/>'}
 f.a.forEach((v,i)=>{const[x,y]=P(i);s+='<circle cx="'+x+'" cy="'+y+'" r="19" fill="'+COL[f.st[i]||'']+'" class="al-node"/>'+txt(x,y+5,v,'al-cv on')});
 const cw=Math.min(52,(W-80)/n),x0=W/2-n*cw/2,y=H-58;f.a.forEach((v,i)=>{s+='<rect x="'+(x0+i*cw+2)+'" y="'+y+'" width="'+(cw-4)+'" height="32" rx="6" fill="'+COL[f.st[i]||'']+'"/>'+txt(x0+i*cw+cw/2,y+21,v,'al-cv on')+txt(x0+i*cw+cw/2,y+48,i,'al-i')});return s}
function drawGrid(f){const cs=Math.min((W-40)/f.w,(H-30)/f.h),x0=(W-cs*f.w)/2,y0=(H-cs*f.h)/2;const Wl=new Set(f.walls.map(p=>p.join(',')));const path=new Set(f.path||[]);let s='';
 for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){const k=x+','+y;let fill=Wl.has(k)?'var(--al-wall)':COL[f.st[k]||'']||COL[''];if(path.has(k))fill=COL.found;if(!f.st[k]&&!Wl.has(k)&&!path.has(k))fill='var(--al-cell)';
  s+='<rect x="'+(x0+x*cs+1)+'" y="'+(y0+y*cs+1)+'" width="'+(cs-2)+'" height="'+(cs-2)+'" rx="4" fill="'+fill+'"/>';
  if(f.d&&f.d[k]!=null&&cs>26)s+=txt(x0+x*cs+cs/2,y0+y*cs+cs/2+5,f.d[k],'al-gd')}
 const mark=(p,l)=>txt(x0+p[0]*cs+cs/2,y0+p[1]*cs+cs/2+6,l,'al-gm');s+=mark(f.s,'S')+mark(f.t,'G');return s}
function drawGraph(f){const P={};f.N.forEach(n=>P[n[2]]=[n[0]*W,n[1]*H]);let s='';
 f.E.forEach(e=>{const[a,b]=[P[e[0]],P[e[1]]];const k=f.dir?e[0]+'-'+e[1]:[e[0],e[1]].sort().join('-');const st=(f.est||{})[k]||'';
  if(f.dir){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;const x2=b[0]-ux*26,y2=b[1]-uy*26;s+='<line class="al-gedge '+st+'" x1="'+(a[0]+ux*24)+'" y1="'+(a[1]+uy*24)+'" x2="'+x2+'" y2="'+y2+'"/><path class="al-ahead '+st+'" d="M'+x2+' '+y2+'l'+(-ux*10-uy*5)+' '+(-uy*10+ux*5)+'l'+(uy*10)+' '+(-ux*10)+'z"/>'}
  else s+='<line class="al-gedge '+st+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>';
  if(e[2]!=null&&!f.dir){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;s+='<rect x="'+(mx-13)+'" y="'+(my-11)+'" width="26" height="20" rx="5" class="al-wbox"/>'+txt(mx,my+4,e[2],'al-w')}});
 f.N.forEach(n=>{const[x,y]=P[n[2]];const st=f.st[n[2]]||'';s+='<circle cx="'+x+'" cy="'+y+'" r="23" fill="'+COL[st]+'" class="al-node"/>'+txt(x,y+5,n[2],'al-cv on');if(f.d&&f.d[n[2]]!=null)s+='<rect x="'+(x+16)+'" y="'+(y-36)+'" width="30" height="20" rx="6" class="al-dbox"/>'+txt(x+31,y-22,f.d[n[2]],'al-w')});
 if(f.out)s+=txt(30,H-14,'→ '+f.out.join('  '),'al-out','start');return s}
function drawCalls(f){let s='';const nodes=f.nodes;if(!nodes.length)return s;
 // layout: leaves get consecutive x; parents centred over children
 const kids={};nodes.forEach((n,i)=>{if(n.p>=0)(kids[n.p]=kids[n.p]||[]).push(i)});let x=0;const X={};const rec=i=>{const k=kids[i]||[];if(!k.length){X[i]=x++;return}k.forEach(rec);X[i]=(X[k[0]]+X[k[k.length-1]])/2};rec(0);
 const maxd=Math.max(...nodes.map(n=>n.d))+1,gx=(W-60)/Math.max(x,1),gy=Math.min(70,(H-50)/maxd),r=Math.min(24,gx*0.42);
 const P=i=>[30+(X[i]+.5)*gx,32+nodes[i].d*gy];
 nodes.forEach((n,i)=>{if(n.p>=0){const[a,b]=P(n.p),[c,d]=P(i);s+='<line class="al-edge" x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'"/>'}});
 nodes.forEach((n,i)=>{const[cx,cy]=P(i);s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+COL[n.st]+'" class="al-node"/>'+txt(cx,cy+(r>16?0:4),r>16?'f'+n.n:n.n,'al-cv on'+(r>16?'':' sm'))+(n.v!=null&&r>16?txt(cx,cy+14,'='+n.v,'al-cs'):'')});return s}
function drawTable(f){const cols=f.head.length,cw=Math.min(56,(W-120)/cols),x0=(W-cols*cw)/2+30,y0=H/2-50;let s='';
 f.head.forEach((h,j)=>s+=txt(x0+j*cw+cw/2,y0-14,h,'al-i'));
 f.rows.forEach((r,i)=>{s+=txt(x0-16,y0+i*48+29,f.side[i],'al-i','end');r.forEach((v,j)=>{const st=f.st[i+','+j]||'';s+='<rect x="'+(x0+j*cw+2)+'" y="'+(y0+i*48)+'" width="'+(cw-4)+'" height="44" rx="7" fill="'+(st?COL[st]:'var(--al-cell)')+'"/>'+txt(x0+j*cw+cw/2,y0+i*48+28,v,'al-cv'+(st?' on':''))})});return s}
function drawCoins(f){let s='';const r=30;f.coins.slice().sort((a,b)=>b-a).forEach((c,i)=>{const x=80+i*80;s+='<circle cx="'+x+'" cy="70" r="'+r+'" class="al-coin"/>'+txt(x,77,c,'al-cv')});
 f.got.forEach((c,i)=>{const x=60+(i%10)*70,y=180+Math.floor(i/10)*70;s+='<circle cx="'+x+'" cy="'+y+'" r="'+(r-4)+'" fill="'+COL.found+'"/>'+txt(x,y+7,c,'al-cv on')});
 s+=txt(W-40,70,f.left+' / '+f.amount,'al-tgt','end');return s}
function drawChart(f){const max=f.max;const fn={'1':()=>1,'log n':n=>Math.log2(Math.max(n,1))+1,'n':n=>n,'n log n':n=>n*(Math.log2(Math.max(n,1))+1),'n²':n=>n*n,'2ⁿ':n=>Math.pow(2,n)};
 const show=f.show||['log n','n','n log n','n²'];const ymax=Math.min(Math.max(...show.map(k=>fn[k](max))),1e6);const x0=60,y0=H-40,w=W-200,h=H-80;let s='<line class="al-axis" x1="'+x0+'" y1="'+y0+'" x2="'+(x0+w)+'" y2="'+y0+'"/><line class="al-axis" x1="'+x0+'" y1="'+y0+'" x2="'+x0+'" y2="'+(y0-h)+'"/>';
 const cls={'1':'c0','log n':'c1','n':'c2','n log n':'c3','n²':'c4','2ⁿ':'c5'};
 show.forEach(k=>{let d='';for(let n=1;n<=f.n;n++){const y=Math.min(fn[k](n),ymax);d+=(n===1?'M':'L')+(x0+(n/max)*w).toFixed(1)+' '+(y0-(y/ymax)*h).toFixed(1)}const yv=fn[k](f.n);const yy=y0-(Math.min(yv,ymax)/ymax)*h;
  s+='<path class="al-curve '+cls[k]+'" d="'+d+'"/><circle cx="'+(x0+(f.n/max)*w)+'" cy="'+yy+'" r="4" class="al-dot '+cls[k]+'"/>'+txt(x0+w+14,Math.max(16,yy+4),k+' = '+(yv>=1e6?'>1M':Math.round(yv).toLocaleString()),'al-cl '+cls[k],'start')});
 s+=txt(x0+(f.n/max)*w,y0+22,'n = '+f.n,'al-i');return s}
const DRAW={bars:drawBars,cells:drawCells,hash:drawHash,tree:drawTree,heap:drawHeap,grid:drawGrid,graph:drawGraph,calls:drawCalls,table:drawTable,coins:drawCoins,chart:drawChart};
function frameSVG(f){return '<svg viewBox="0 0 '+W+' '+H+'" class="al-svg" preserveAspectRatio="xMidYMid meet">'+(DRAW[f.k]||(()=>''))(f)+'</svg>'}
function cntHTML(f){return Object.entries(f.cnt||{}).map(([k,v])=>'<span><b>'+v+'</b> '+esc(T(CNT[k]))+'</span>').join('')}
/* ---------- scene ---------- */
function frames(spec){const fn=TR[spec.algo];if(!fn)return[{k:'bars',a:[1],st:{}}];return fn(spec)}
function Scene(el){
 el.innerHTML='<div class="al"><div class="al-top"><div class="al-cap"></div><div class="al-cnt"></div></div><div class="al-view"></div><div class="al-prog"><i></i></div></div>';
 const capEl=el.querySelector('.al-cap'),cntEl=el.querySelector('.al-cnt'),view=el.querySelector('.al-view'),prog=el.querySelector('.al-prog i');
 const api={l:null,k:0,F:[],i:0,timer:null,_pl:false,paused:false};
 function render(){const f=api.F[api.i];if(!f)return;view.innerHTML=frameSVG(f);capEl.textContent=cap(f.c)||capEl.textContent;cntEl.innerHTML=cntHTML(f);prog.style.width=(api.F.length>1?api.i/(api.F.length-1)*100:100)+'%'}
 function tick(){clearTimeout(api.timer);if(api.paused)return;if(api.i<api.F.length-1){api.i++;render();api.timer=setTimeout(tick,api.speed)}else api._pl=false}
 api.load=function(l){api.l=l};
 api.show=function(k,anim){clearTimeout(api.timer);api.k=k;const st=api.l.steps[k];const spec=Object.assign({},api.l.v||{},st.v||{});api.F=frames(spec);
  let a=0,b=api.F.length-1;if(spec.fromC){const q=api.F.findIndex(f=>f.c&&f.c[0]===spec.fromC);if(q>=0)a=q}if(st.v&&st.v.from!=null)a=st.v.from<0?Math.max(0,api.F.length+st.v.from):st.v.from;if(st.v&&st.v.to!=null)b=st.v.to<0?api.F.length+st.v.to:Math.min(b,st.v.to);api.F=api.F.slice(a,b+1);
  api.speed=spec.ms||Math.max(160,Math.min(900,9000/Math.max(api.F.length,1)));capEl.textContent='';
  if(anim&&!spec.still&&api.F.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){api.i=0;api.paused=false;api._pl=true;render();api.timer=setTimeout(tick,api.speed+200)}else{api.i=spec.still==='first'?0:api.F.length-1;api._pl=false;render()}};
 api.replay=function(){api.show(api.k,true)};
 api.pause=function(){if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;tick()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=render;
 api.frames=frames;
 return api}
function computeStates(l){return l.steps.map(()=>({m:{}}))}
function conv(){}
function legendHTML(l,L){const used=new Set();const K={cmp:['comparing','comparando','comparando'],swap:['moved / new','movido / novo','movido / nuevo'],done:['in place','no lugar','en su sitio'],found:['found / final','achado / final','encontrado / final'],mid:['middle / key','meio / chave','medio / clave'],pivot:['pivot','pivô','pivote'],front:['frontier','fronteira','frontera'],seen:['visited','visitado','visitado'],dim:['ruled out','descartado','descartado'],bad:['problem','problema','problema'],memo:['remembered','memorizado','memorizado']};
 try{(l.steps||[]).forEach(st=>{const spec=Object.assign({},l.v||{},st.v||{});frames(spec).forEach(f=>{Object.values(f.st||{}).forEach(v=>used.add(v));(f.nodes||[]).forEach(n=>used.add(n.st));if(f.path&&f.path.length&&f.k==='grid')used.add('found');Object.values(f.est||{}).forEach(v=>{if(v==='path')used.add('found')})})})}catch(e){}
 return Object.keys(K).filter(k=>used.has(k)).map(k=>'<span><i style="background:'+COL[k]+'"></i>'+esc(T(K[k]))+'</span>').join('')}
/* ---------- lab ---------- */
function rnd(seed){let s=seed>>>0||1;return()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>7)>>>0)%100000)/100000}
function lab(box,C){
 const A=[['bubble','Bubble sort'],['selection','Selection sort'],['insertion','Insertion sort'],['merge','Merge sort'],['quick','Quicksort'],['linear',C.t('lab_linear')],['binary',C.t('lab_binary')],['bfs','BFS'],['dfsgrid','DFS'],['dijkstra','Dijkstra']];
 let cfg=C.store.get('lab',{algo:'quick',n:12,speed:5,seed:7});
 box.innerHTML='<div class="en-lab"><div class="card al-labc"><label class="sx-lbl">'+C.t('lab_algo')+'</label><select class="al-sel">'+A.map(a=>'<option value="'+a[0]+'">'+esc(a[1])+'</option>').join('')+'</select>'+
  '<label class="sx-lbl">'+C.t('lab_size')+'<span class="al-nv"></span></label><input class="sx-range al-n" type="range" min="5" max="40" step="1">'+
  '<label class="sx-lbl">'+C.t('lab_speed')+'<span class="al-sv"></span></label><input class="sx-range al-sp" type="range" min="1" max="10" step="1">'+
  '<div class="al-btns"><button class="btn small primary" type="button" data-a="play"></button><button class="btn small ghost" type="button" data-a="step">'+C.t('lab_step')+'</button><button class="btn small ghost" type="button" data-a="new">'+C.t('lab_new')+'</button></div><p class="muted sx-small al-note"></p></div>'+
  '<div class="card sx-stage-card"><div class="sx-stage al-labstage"><div class="sx-svg en-stage"></div></div></div></div>';
 const sel=box.querySelector('.al-sel'),nIn=box.querySelector('.al-n'),sp=box.querySelector('.al-sp'),stage=box.querySelector('.en-stage');
 sel.value=cfg.algo;nIn.value=cfg.n;sp.value=cfg.speed;
 const scn=Scene(stage);
 function data(){const R=rnd(cfg.seed);const n=cfg.n;const a=cfg.algo;
  if(['bubble','selection','insertion','merge','quick'].includes(a))return{algo:a,a:Array.from({length:n},()=>5+Math.floor(R()*95))};
  if(a==='linear'||a==='binary'){let arr=Array.from({length:n},()=>1+Math.floor(R()*99));if(a==='binary')arr=[...new Set(arr)].sort((x,y)=>x-y);return{algo:a,a:arr,t:arr[Math.floor(R()*arr.length)]}}
  if(a==='bfs'||a==='dfsgrid'){const w=Math.max(8,Math.min(20,Math.round(n/2))),h=Math.max(6,Math.round(w*0.6));const walls=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){if((x||y)&&!(x===w-1&&y===h-1)&&R()<0.27)walls.push([x,y])}return{algo:a,w,h,walls,s:[0,0],t:[w-1,h-1]}}
  if(a==='dijkstra'){const names='ABCDEFGHIJ'.slice(0,Math.max(5,Math.min(10,Math.round(n/4))));const N=[...names].map((c,i)=>{const ang=i/names.length*Math.PI*2;return[.5+.36*Math.cos(ang)*(i%2?0.75:1),.5+.38*Math.sin(ang)*(i%2?0.75:1),c]});const E=[];for(let i=0;i<names.length;i++){E.push([names[i],names[(i+1)%names.length],1+Math.floor(R()*9)]);if(R()<.55){const j=(i+2+Math.floor(R()*(names.length-3)))%names.length;if(j!==i&&!E.some(e=>(e[0]===names[i]&&e[1]===names[j])||(e[1]===names[i]&&e[0]===names[j])))E.push([names[i],names[j],1+Math.floor(R()*9)])}}return{algo:a,N,E,s:'A',t:names[Math.floor(names.length/2)]}}
 }
 function run(play){C.store.set('lab',cfg);box.querySelector('.al-nv').textContent=cfg.n;box.querySelector('.al-sv').textContent=cfg.speed;const spec=data();spec.ms=Math.round(1100/cfg.speed);scn.load({steps:[{v:spec}]});scn.show(0,play);btn();
  box.querySelector('.al-note').textContent=C.L(NOTE[cfg.algo]||'')}
 const NOTE={bubble:['O(n²) comparisons; very few writes when the list is almost sorted.','O(n²) comparações; poucas escritas quando a lista está quase ordenada.','O(n²) comparaciones; pocas escrituras si la lista está casi ordenada.'],selection:['Always O(n²) comparisons, but at most n swaps.','Sempre O(n²) comparações, mas no máximo n trocas.','Siempre O(n²) comparaciones, pero como mucho n intercambios.'],insertion:['O(n²) in general, close to O(n) on almost sorted data.','O(n²) em geral, perto de O(n) com dados quase ordenados.','O(n²) en general, cerca de O(n) con datos casi ordenados.'],merge:['O(n log n) always; needs extra memory.','O(n log n) sempre; precisa de memória extra.','O(n log n) siempre; necesita memoria extra.'],quick:['O(n log n) on average; the pivot choice matters.','O(n log n) em média; a escolha do pivô importa.','O(n log n) de media; la elección del pivote importa.'],linear:['O(n): looks at items one by one.','O(n): olha os itens um por um.','O(n): mira los elementos uno a uno.'],binary:['O(log n): needs sorted data.','O(log n): precisa de dados ordenados.','O(log n): necesita datos ordenados.'],bfs:['Explores in rings: the first time it reaches the goal, the path is the shortest.','Explora em anéis: a primeira vez que chega ao destino, o caminho é o mais curto.','Explora en anillos: la primera vez que llega al destino, el camino es el más corto.'],dfsgrid:['Goes deep first and backtracks; finds a path, not necessarily the shortest.','Vai fundo primeiro e volta; acha um caminho, não necessariamente o mais curto.','Va a fondo primero y retrocede; encuentra un camino, no necesariamente el más corto.'],dijkstra:['Shortest paths with weights, always expanding the closest unfinished node.','Caminhos mais curtos com pesos, sempre expandindo o nó não finalizado mais próximo.','Caminos más cortos con pesos, expandiendo siempre el nodo sin terminar más cercano.']};
 function btn(){box.querySelector('[data-a="play"]').textContent=scn.playing?C.t('pause'):C.t('play')}
 sel.onchange=()=>{cfg.algo=sel.value;run(false)};nIn.oninput=()=>{cfg.n=+nIn.value;run(false)};sp.oninput=()=>{cfg.speed=+sp.value;C.store.set('lab',cfg);box.querySelector('.al-sv').textContent=cfg.speed;scn.speed=Math.round(1100/cfg.speed)};
 box.querySelector('[data-a="play"]').onclick=()=>{if(scn.playing){scn.pause()}else if(scn.paused){scn.pause()}else{const spec=data();spec.ms=Math.round(1100/cfg.speed);scn.load({steps:[{v:spec}]});scn.show(0,true)}setTimeout(btn,30)};
 box.querySelector('[data-a="step"]').onclick=()=>{if(!scn.paused&&scn.playing)scn.pause();if(scn.i<scn.F.length-1){scn.i++;scn.redraw()}btn()};
 box.querySelector('[data-a="new"]').onclick=()=>{cfg.seed=(cfg.seed*7+13)%9973;run(false)};
 const iv=setInterval(()=>{if(!box.isConnected){clearInterval(iv);return}btn()},400);
 run(false);if(scn.F.length){scn.i=0;scn.redraw()}
 return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv,legendHTML,lab,TR,frames};
})();
