/* Sec.Micro engine: a security workbench where every attack is simulated inside the page (nothing is sent anywhere and no
   user input is ever run as code). Modes: password strength, password reuse, two-factor methods, a phishing inbox,
   reading links, patch windows, SQL injection, XSS, session cookies, least privilege, password storage, Wi-Fi sniffing,
   backups, log detection, a hardening checklist, sorting into buckets and branching conversations. Same Scene API. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const tr=(en,pt,es)=>[en,pt,es][LI];
const loc=()=>['en','pt-BR','es'][LI];
const n0=x=>Math.round(x).toLocaleString(loc());
const n1=x=>(+x).toLocaleString(loc(),{maximumFractionDigits:1});
const RO=rows=>'<div class="cr-ro">'+rows.map(([k,v,c])=>'<div class="'+(c||'')+'"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>');
const rng=seed=>{let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const W=600;
const OK='<span class="ok-i">✓</span>',NO='<span class="no-i">✗</span>';
const keep=(root,api,sel,key)=>{const t=root.querySelector(sel);if(!t)return;['keydown','keyup','keypress'].forEach(e=>t.addEventListener(e,x=>x.stopPropagation()));t.oninput=()=>{api.st[key]=t.value;const pos=t.selectionStart;api.draw();const n=api.root.querySelector(sel);if(n){n.focus();try{n.selectionStart=n.selectionEnd=pos}catch(e){}}}};
const fnv=s=>{let h=0x811c9dc5;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,0x01000193)>>>0}let g=h^0x5bd1e995;g=Math.imul(g^(g>>>13),0x5bd1e995)>>>0;return(h.toString(16).padStart(8,'0')+g.toString(16).padStart(8,'0'))};
/* ---------- password strength ---------- */
const COMMON=['123456','password','123456789','12345678','qwerty','senha','123123','111111','abc123','iloveyou','admin','brasil','password1','1234','12345','qwerty123','000000','senha123','mudar123','dragon','football','monkey','letmein','sunshine','princess','welcome','123mudar','qwertyuiop','asdfgh','flamengo','corinthians','palmeiras'];
function crack(pw){const L=pw.length;if(!L)return{g:0,why:[]};const low=pw.toLowerCase(),why=[];
 if(COMMON.includes(low))return{g:50,why:[tr('One of the most common passwords: in every attacker\'s list.','Uma das senhas mais comuns: está na lista de todo atacante.','Una de las contraseñas más comunes: está en la lista de todo atacante.')]};
 const words=pw.split(/[\s\-_.]+/).filter(w=>/^[a-zA-ZÀ-ÿ]{3,}$/.test(w));
 if(words.length>=4&&words.join('').length>=pw.replace(/[\s\-_.]/g,'').length-2){why.push(tr('Passphrase of random words: long and easy to remember.','Frase de palavras aleatórias: longa e fácil de lembrar.','Frase de palabras aleatorias: larga y fácil de recordar.'));return{g:Math.pow(7776,words.length)/2,why}}
 if(/^[A-Za-zÀ-ÿ]+\d{1,4}[!@#$%*.]?$/.test(pw)){why.push(tr('Word + numbers (+ symbol) is the first pattern attackers try.','Palavra + números (+ símbolo) é o primeiro padrão que atacantes testam.','Palabra + números (+ símbolo) es el primer patrón que prueban los atacantes.'));return{g:2e5*2e4*20,why}}
 let pool=0;if(/[a-z]/.test(pw))pool+=26;if(/[A-Z]/.test(pw))pool+=26;if(/\d/.test(pw))pool+=10;if(/[^a-zA-Z0-9]/.test(pw))pool+=33;
 if(/(.)\1\1/.test(pw))why.push(tr('Repeated characters.','Caracteres repetidos.','Caracteres repetidos.'));
 if(/(19|20)\d\d/.test(pw))why.push(tr('Contains a year.','Contém um ano.','Contiene un año.'));
 if(/qwer|asdf|1234|abcd/i.test(pw))why.push(tr('Keyboard or alphabet sequence.','Sequência de teclado ou do alfabeto.','Secuencia de teclado o del alfabeto.'));
 if(L<12)why.push(tr('Shorter than 12 characters.','Menos de 12 caracteres.','Menos de 12 caracteres.'));
 let g=Math.pow(pool,L)/2;if(why.length>1)g=Math.pow(g,0.7);return{g,why}}
function dur(s){if(s<1)return tr('instantly','na hora','al instante');const U=[[60,tr('seconds','segundos','segundos')],[60,tr('minutes','minutos','minutos')],[24,tr('hours','horas','horas')],[365,tr('days','dias','días')],[100,tr('years','anos','años')]];
 let v=s;for(const[k,n]of U){if(v<k)return n0(v)+' '+n;v/=k}if(v<1e4)return n0(v)+' '+tr('centuries','séculos','siglos');return tr('longer than the age of the universe','mais que a idade do universo','más que la edad del universo')}
const RATES={online:[10,tr('Online, rate-limited (10/s)','Online, com limite (10/s)','En línea, con límite (10/s)')],fast:[1e10,tr('Leaked fast hash, GPUs (10 billion/s)','Hash rápido vazado, GPUs (10 bilhões/s)','Hash rápido filtrado, GPUs (10 mil millones/s)')],slow:[2e4,tr('Leaked bcrypt hash (20 thousand/s)','Hash bcrypt vazado (20 mil/s)','Hash bcrypt filtrado (20 mil/s)')]};
/* ---------- link parsing ---------- */
function hostOf(u){let r=u.replace(/^[a-z]+:\/\//i,'');r=r.split(/[\/?#]/)[0];const at=r.lastIndexOf('@');if(at>=0)r=r.slice(at+1);return r.split(':')[0].toLowerCase()}
function regDomain(h){const p=h.split('.');if(p.length<=2)return h;const sl=p[p.length-2];if(p[p.length-1].length===2&&['com','gov','org','net','edu','co'].includes(sl))return p.slice(-3).join('.');return p.slice(-2).join('.')}
function linkHTML(u){const h=hostOf(u),rd=regDomain(h),i=u.toLowerCase().indexOf(h,u.indexOf('//')+2);if(i<0)return esc(u);const pre=u.slice(0,i),post=u.slice(i+h.length);const sub=h.slice(0,h.length-rd.length);
 return '<span class="u-pre">'+esc(pre)+'</span><span class="u-sub">'+esc(sub)+'</span><span class="u-reg">'+esc(rd)+'</span><span class="u-post">'+esc(post)+'</span>'}
/* ---------- modes ---------- */
const M={
 password:{ctl:[],anim:st=>st.demo?T(st.demo).length:0,draw(st){const atk=st._atk||st.atk||'fast';let pw=st._pw!=null?st._pw:T(st.pw||'');if(st._t!=null&&st.demo)pw=T(st.demo).slice(0,st._t);
  const c=crack(pw),secs=c.g/RATES[atk][0],lv=!pw?0:secs<3600?1:secs<3.15e7?2:secs<3.15e9?3:4;
  const bars=[0,1,2,3].map(i=>'<span class="'+(i<lv?'on l'+lv:'')+'"></span>').join('');
  const has=r=>r.test(pw)?OK:NO;
  return{html:'<div class="sc-pw"><label><small>'+tr('Type a password to test (it never leaves this page)','Digite uma senha para testar (ela não sai desta página)','Escribe una contraseña para probar (no sale de esta página)')+'</small><input type="text" data-pw value="'+esc(pw)+'" autocomplete="off" spellcheck="false"></label><div class="sc-meter">'+bars+'</div>'+
   '<div class="ag-btns">'+Object.keys(RATES).map(k=>'<button type="button" class="chip'+(k===atk?' on':'')+'" data-atk="'+k+'">'+esc(RATES[k][1])+'</button>').join('')+'</div>'+
   '<div class="sc-chk"><span>'+(pw.length>=12?OK:NO)+' 12+ '+tr('characters','caracteres','caracteres')+'</span><span>'+has(/[a-z]/)+' a–z</span><span>'+has(/[A-Z]/)+' A–Z</span><span>'+has(/\d/)+' 0–9</span><span>'+has(/[^a-zA-Z0-9\s]/)+' !@#</span></div>'+
   (c.why.length?'<ul class="tips">'+c.why.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul>':'')+'</div>'+
   RO([[tr('Length','Tamanho','Longitud'),pw.length],[tr('Time to crack','Tempo para quebrar','Tiempo para romperla'),pw?dur(secs):'—',lv>=3?'hi':pw?'bad':'']])}},
  bind(root,api){keep(root,api,'[data-pw]','_pw');root.querySelectorAll('[data-atk]').forEach(b=>b.onclick=()=>{api.st._atk=b.dataset.atk;api.draw()})}},
 reuse:{ctl:[['accounts',3,40,1],['reused',0,100,5]],draw(st){const n=+st.accounts,r=+st.reused/100,mgr=st._mgr!=null?st._mgr:!!st.mgr;const hit=mgr?1:1+Math.round((n-1)*r);
  const tiles=Array.from({length:n},(_,i)=>'<span class="'+(i===0?'leak':i<hit?'pwn':'')+'" title="'+(i===0?tr('leaked site','site vazado','sitio filtrado'):'')+'"></span>').join('');
  return{html:'<div class="sc-tiles">'+tiles+'</div><label class="sc-tg"><input type="checkbox" data-mgr'+(mgr?' checked':'')+'> '+tr('Use a password manager: a unique random password per site','Usar um gerenciador de senhas: uma senha aleatória única por site','Usar un gestor de contraseñas: una contraseña aleatoria única por sitio')+'</label>'+
   '<p class="hint">'+tr('One small site leaks its password list. Attackers try the same email and password everywhere (credential stuffing).','Um site pequeno vaza a lista de senhas. Atacantes testam o mesmo e-mail e senha em todo lugar (credential stuffing).','Un sitio pequeño filtra su lista de contraseñas. Los atacantes prueban el mismo correo y contraseña en todas partes (credential stuffing).')+'</p>'+
   RO([[tr('Accounts taken over','Contas invadidas','Cuentas tomadas'),hit+' / '+n,hit>1?'bad':'hi'],[tr('Passwords to remember','Senhas para lembrar','Contraseñas que recordar'),mgr?tr('1 (the manager\'s)','1 (a do gerenciador)','1 (la del gestor)'):n0(Math.max(1,n-(hit-1)))]])}},
  bind(root,api){const c=root.querySelector('[data-mgr]');if(c)c.onchange=()=>{api.st._mgr=c.checked;api.draw()}}},
 mfa:{ctl:[],draw(st){const f=st._f||st.f||'none';const F={none:tr('Password only','Só senha','Solo contraseña'),sms:tr('SMS code','Código por SMS','Código por SMS'),app:tr('Authenticator app','App autenticador','App autenticadora'),key:tr('Passkey / security key','Passkey / chave de segurança','Passkey / llave de seguridad')};
  const A=[[tr('Password leaked from another site','Senha vazada de outro site','Contraseña filtrada de otro sitio'),{none:0,sms:1,app:1,key:1}],[tr('Password guessed','Senha adivinhada','Contraseña adivinada'),{none:0,sms:1,app:1,key:1}],[tr('SIM swap: attacker takes your number','Troca de chip: atacante toma seu número','Cambio de SIM: el atacante se queda tu número'),{none:0,sms:0,app:1,key:1}],[tr('Fake login page relays your code','Página falsa repassa seu código','Página falsa reenvía tu código'),{none:0,sms:0,app:0,key:1}]];
  const ok=A.filter(a=>a[1][f]).length;
  return{html:'<div class="ag-btns">'+Object.keys(F).map(k=>'<button type="button" class="chip'+(k===f?' on':'')+'" data-f="'+k+'">'+F[k]+'</button>').join('')+'</div><table class="sc-tb"><tbody>'+A.map(a=>'<tr class="'+(a[1][f]?'y':'n')+'"><td>'+esc(a[0])+'</td><td>'+(a[1][f]?OK+' '+tr('blocked','bloqueado','bloqueado'):NO+' '+tr('works','funciona','funciona'))+'</td></tr>').join('')+'</tbody></table>'+
   RO([[tr('Attacks blocked','Ataques bloqueados','Ataques bloqueados'),ok+' / '+A.length,ok===A.length?'hi':ok?'':'bad']])}},
  bind(root,api){root.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{api.st._f=b.dataset.f;api.draw()})}},
 phish:{ctl:[],draw(st){const ms=st.mails,i=Math.min(st._i||0,ms.length-1),ans=st._ans||st.ans||{},m=ms[i],a=ans[i];let right=0;Object.keys(ans).forEach(k=>{if(ans[k]===(ms[k].phish?1:0))right++});
  const insp=st._insp===i||a!=null;
  let h='<div class="sc-nav">'+ms.map((x,k)=>'<button type="button" class="chip'+(k===i?' on':'')+(ans[k]!=null?(ans[k]===(x.phish?1:0)?' good':' bad'):'')+'" data-go="'+k+'">'+(k+1)+'</button>').join('')+'</div>';
  h+='<div class="sc-mail"><div class="mh"><b>'+esc(T(m.name))+'</b> <span>&lt;'+esc(m.from)+'&gt;</span></div><div class="ms">'+esc(T(m.sub))+'</div><div class="mb">'+md(T(m.body))+'</div>'+
   '<button type="button" class="ml" data-insp>'+esc(T(m.btn))+'</button>'+(insp?'<p class="mu">'+tr('Link goes to: ','O link leva a: ','El enlace va a: ')+linkHTML(m.url)+'</p>':'<p class="mu dim">'+tr('Hover is not available on phones: press the button to inspect the link.','No celular não dá para passar o mouse: aperte o botão para inspecionar o link.','En el móvil no se puede pasar el ratón: pulsa el botón para inspeccionar el enlace.')+'</p>')+'</div>';
  if(a==null)h+='<div class="ag-btns"><button type="button" class="btn small" data-a="1">'+tr('Report as phishing','Denunciar como phishing','Denunciar como phishing')+'</button><button type="button" class="btn small ghost" data-a="0">'+tr('Looks legitimate','Parece legítimo','Parece legítimo')+'</button></div>';
  else h+='<p class="cr-res '+(a===(m.phish?1:0)?'good':'bad')+'">'+(a===(m.phish?1:0)?tr('Correct. ','Correto. ','Correcto. '):tr('Not quite. ','Não exatamente. ','No exactamente. '))+(m.phish?tr('This is phishing.','Isto é phishing.','Esto es phishing.'):tr('This one is legitimate.','Este é legítimo.','Este es legítimo.'))+'</p><ul class="tips">'+m.cues.map(c=>'<li>'+md(T(c))+'</li>').join('')+'</ul>';
  return{html:h+RO([[tr('Answered','Respondidos','Respondidos'),Object.keys(ans).length+' / '+ms.length],[tr('Correct','Certos','Correctos'),right,right===ms.length?'hi':'']])}},
  bind(root,api){root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{api.st._i=+b.dataset.go;api.draw()});const ins=root.querySelector('[data-insp]');if(ins)ins.onclick=()=>{api.st._insp=api.st._i||0;api.draw()};
   root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const an=Object.assign({},api.st._ans||api.st.ans||{});an[api.st._i||0]=+b.dataset.a;api.st._ans=an;api.draw()})}},
 judge:{ctl:[],draw(st){const it=st.items,ans=st._ans||st.ans||{};let right=0;Object.keys(ans).forEach(k=>{if(ans[k]===(it[k].ok?0:1))right++});
  const rows=it.map((x,k)=>{const a=ans[k];return '<div class="sc-url'+(a!=null?(a===(x.ok?0:1)?' good':' bad'):'')+'"><span class="u">'+linkHTML(x.u)+'</span>'+(a==null?'<span class="ag-btns"><button type="button" class="chip" data-k="'+k+'" data-a="0">'+tr('Safe','Seguro','Seguro')+'</button><button type="button" class="chip" data-k="'+k+'" data-a="1">'+tr('Suspicious','Suspeito','Sospechoso')+'</button></span>':'<small>'+(x.ok?OK:NO)+' '+md(T(x.w))+'</small>')+'</div>'}).join('');
  return{html:'<p class="hint">'+tr('The bold part is the real domain: read a link from the right, starting at the first single slash.','A parte em negrito é o domínio real: leia o link da direita para a esquerda, a partir da primeira barra simples.','La parte en negrita es el dominio real: lee el enlace de derecha a izquierda, desde la primera barra simple.')+'</p><div class="sc-urls">'+rows+'</div>'+RO([[tr('Correct','Certos','Correctos'),right+' / '+Object.keys(ans).length,Object.keys(ans).length&&right===Object.keys(ans).length?'hi':'']])}},
  bind(root,api){root.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const an=Object.assign({},api.st._ans||api.st.ans||{});an[+b.dataset.k]=+b.dataset.a;api.st._ans=an;api.draw()})}},
 update:{ctl:[['patch',0,60,1]],draw(st){const p=+st.patch,e=+st.exploit||7,D=60;const P=40,X=d=>P+d/D*(W-2*P);const exp=Math.max(0,p-e);
  const s='<svg class="cr-svg" viewBox="0 0 '+W+' 150"><line class="ax" x1="'+P+'" x2="'+(W-P)+'" y1="90" y2="90"/>'+
   '<rect class="win" x="'+X(0)+'" y="60" width="'+(X(Math.min(p,D))-X(0))+'" height="30"/>'+(exp?'<rect class="hot" x="'+X(e)+'" y="60" width="'+(X(p)-X(e))+'" height="30"/>':'')+
   '<line class="mk1" x1="'+X(0)+'" x2="'+X(0)+'" y1="40" y2="100"/><text class="t" x="'+X(0)+'" y="34">'+tr('fix released','correção lançada','corrección publicada')+'</text>'+
   '<line class="mk2" x1="'+X(e)+'" x2="'+X(e)+'" y1="40" y2="100"/><text class="t" x="'+X(e)+'" y="116" text-anchor="middle">'+tr('attacks start','ataques começam','empiezan los ataques')+' ('+tr('day','dia','día')+' '+e+')</text>'+
   '<line class="mk3" x1="'+X(p)+'" x2="'+X(p)+'" y1="40" y2="100"/><text class="pl" x="'+X(p)+'" y="'+(p>45?34:52)+'" text-anchor="'+(p>45?'end':'start')+'">'+tr('you update','você atualiza','actualizas')+' ('+tr('day','dia','día')+' '+p+')</text>'+
   '<text class="t" x="'+(W-P)+'" y="134" text-anchor="end">'+D+' '+tr('days','dias','días')+'</text></svg>';
  return{html:s+RO([[tr('Days exposed to active attacks','Dias exposto a ataques ativos','Días expuesto a ataques activos'),exp,exp?'bad':'hi'],[tr('Automatic updates','Atualização automática','Actualización automática'),p<=2?tr('on','ligada','activada'):tr('off','desligada','desactivada'),p<=2?'hi':'']])}}},
 sqli:{ctl:[],draw(st){const u=st._u!=null?st._u:T(st.u||''),p=st._p!=null?st._p:T(st.p||''),safe=st._safe!=null?st._safe:!!st.safe;const U=[['admin','S3cr3t!',tr('Administrator','Administrador','Administrador')],['ana','cafe123','Ana']];
  let q,res,cls,rows=0;
  if(safe){q='<span class="kw">SELECT</span> * <span class="kw">FROM</span> users <span class="kw">WHERE</span> name = <b class="ph">?</b> <span class="kw">AND</span> pass = <b class="ph">?</b>\n<span class="cm">-- '+tr('parameters','parâmetros','parámetros')+': ['+esc(JSON.stringify(u))+', '+esc(JSON.stringify(p))+']</span>';
   const m=U.find(x=>x[0]===u&&x[1]===p);rows=m?1:0;res=m?tr('Logged in as ','Entrou como ','Has entrado como ')+m[2]:tr('Wrong user or password.','Usuário ou senha incorretos.','Usuario o contraseña incorrectos.');cls=m?'good':''}
  else{q='<span class="kw">SELECT</span> * <span class="kw">FROM</span> users <span class="kw">WHERE</span> name = \''+'<b class="in">'+esc(u)+'</b>'+'\' <span class="kw">AND</span> pass = \''+'<b class="in">'+esc(p)+'</b>'+'\'';
   const all=(u+'\u0000'+p);
   if(/'\s*or\s*'?1'?\s*=\s*'?1/i.test(all)){rows=U.length;res=tr('Logged in as Administrator, with no password! The condition became always true.','Entrou como Administrador, sem senha! A condição virou sempre verdadeira.','¡Has entrado como Administrador, sin contraseña! La condición pasó a ser siempre verdadera.');cls='bad'}
   else if(/'\s*(--|#)/.test(u)){const nm=u.split("'")[0];const m=U.find(x=>x[0]===nm);rows=m?1:0;res=m?tr('Logged in as ','Entrou como ','Has entrado como ')+m[2]+tr(' — the password check was commented out!',' — a checagem de senha virou comentário!',' — la comprobación de contraseña quedó comentada!'):tr('No such user.','Usuário não existe.','El usuario no existe.');cls=m?'bad':''}
   else if(/'/.test(all)){res=tr('Database error: syntax error near "','Erro do banco: erro de sintaxe perto de "','Error de la base de datos: error de sintaxis cerca de "')+all.replace('\u0000',' ').slice(0,20)+'". '+tr('Leaking errors helps attackers.','Mostrar erros ajuda atacantes.','Mostrar errores ayuda a los atacantes.');cls='bad'}
   else{const m=U.find(x=>x[0]===u&&x[1]===p);rows=m?1:0;res=m?tr('Logged in as ','Entrou como ','Has entrado como ')+m[2]:tr('Wrong user or password.','Usuário ou senha incorretos.','Usuario o contraseña incorrectos.');cls=m?'good':''}}
  const pre=[[tr('Normal login','Login normal','Login normal'),'ana','cafe123'],["' OR '1'='1","x","' OR '1'='1"],["admin'--","admin'--",'?']];
  return{html:'<div class="sc-login"><label><small>'+tr('User','Usuário','Usuario')+'</small><input type="text" data-u value="'+esc(u)+'" spellcheck="false" autocomplete="off"></label><label><small>'+tr('Password','Senha','Contraseña')+'</small><input type="text" data-p value="'+esc(p)+'" spellcheck="false" autocomplete="off"></label></div>'+
   '<div class="ag-btns"><span class="hint">'+tr('Try:','Teste:','Prueba:')+'</span>'+pre.map((x,i)=>'<button type="button" class="chip" data-pre="'+i+'">'+esc(x[0])+'</button>').join('')+'</div>'+
   '<label class="sc-tg"><input type="checkbox" data-safe'+(safe?' checked':'')+'> '+tr('Use a parameterized query (the fix)','Usar consulta parametrizada (a correção)','Usar consulta parametrizada (la corrección)')+'</label>'+
   '<pre class="sc-q">'+q+'</pre><p class="cr-res '+cls+'">'+esc(res)+'</p>'+RO([[tr('Rows returned','Linhas retornadas','Filas devueltas'),rows,rows>1?'bad':''],[tr('Query','Consulta','Consulta'),safe?tr('parameterized','parametrizada','parametrizada'):tr('glued strings','texto concatenado','texto concatenado'),safe?'hi':'bad']])}},
  bind(root,api){keep(root,api,'[data-u]','_u');keep(root,api,'[data-p]','_p');const pre=[['ana','cafe123'],["x","' OR '1'='1"],["admin'--",'?']];
   root.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{const x=pre[+b.dataset.pre];api.st._u=x[0];api.st._p=x[1];api.draw()});const c=root.querySelector('[data-safe]');if(c)c.onchange=()=>{api.st._safe=c.checked;api.draw()}}},
 xss:{ctl:[],draw(st){const v=st._c!=null?st._c:T(st.c||''),escO=st._esc!=null?st._esc:!!st.esc,csp=st._csp!=null?st._csp:!!st.csp;const bad=/<\s*script|on(error|load|click|mouseover)\s*=|javascript:/i.test(v);
  const old=(st.old||[]).map(o=>'<div class="cm"><b>'+esc(o[0])+'</b> '+esc(T(o[1]))+'</div>').join('');
  let shown,res,cls;if(escO){shown='<div class="cm"><b>'+tr('you','você','tú')+'</b> '+esc(v)+'</div>';res=bad?tr('Shown as harmless text: the browser never runs it.','Mostrado como texto inofensivo: o navegador nunca executa.','Se muestra como texto inofensivo: el navegador nunca lo ejecuta.'):tr('Plain comment.','Comentário normal.','Comentario normal.');cls=bad?'good':''}
  else{const vis=esc(v.replace(/<[^>]*>/g,'')).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');shown='<div class="cm"><b>'+tr('you','você','tú')+'</b> '+vis+(bad?' <span class="inj">⚠ '+tr('hidden code inside','código escondido','código oculto')+'</span>':'')+'</div>';
   if(bad&&csp){res=tr('The page inserted it as HTML, but the Content Security Policy blocked the inline script.','A página inseriu como HTML, mas a Content Security Policy bloqueou o script embutido.','La página lo insertó como HTML, pero la Content Security Policy bloqueó el script incrustado.');cls='good'}
   else if(bad){res=tr('Simulated: the script would run in every visitor\'s browser and could send their session cookie to the attacker.','Simulação: o script rodaria no navegador de cada visitante e poderia enviar o cookie de sessão ao atacante.','Simulación: el script se ejecutaría en el navegador de cada visitante y podría enviar su cookie de sesión al atacante.');cls='bad'}
   else{res=tr('Plain comment.','Comentário normal.','Comentario normal.');cls=''}}
  return{html:'<div class="sc-cm">'+old+shown+'</div><label class="sc-in"><small>'+tr('Your comment (only simulated: nothing here is ever executed)','Seu comentário (só simulado: nada aqui é executado)','Tu comentario (solo simulado: aquí no se ejecuta nada)')+'</small><input type="text" data-c value="'+esc(v)+'" spellcheck="false" autocomplete="off"></label>'+
   '<div class="ag-btns"><button type="button" class="chip" data-x="0">'+tr('Nice post!','Bom post!','¡Buen post!')+'</button><button type="button" class="chip" data-x="1">&lt;script&gt;steal(document.cookie)&lt;/script&gt;</button><button type="button" class="chip" data-x="2">&lt;img src=x onerror=steal()&gt;</button></div>'+
   '<label class="sc-tg"><input type="checkbox" data-esc'+(escO?' checked':'')+'> '+tr('Escape output (show < as text)','Escapar a saída (mostrar < como texto)','Escapar la salida (mostrar < como texto)')+'</label><label class="sc-tg"><input type="checkbox" data-csp'+(csp?' checked':'')+'> '+tr('Content Security Policy (no inline scripts)','Content Security Policy (sem scripts embutidos)','Content Security Policy (sin scripts incrustados)')+'</label>'+
   '<p class="cr-res '+cls+'">'+esc(res)+'</p>'}},
  bind(root,api){keep(root,api,'[data-c]','_c');const X=['Nice post!','<script>steal(document.cookie)</script>','<img src=x onerror=steal()>'];root.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{api.st._c=X[+b.dataset.x];api.draw()});
   const e=root.querySelector('[data-esc]');if(e)e.onchange=()=>{api.st._esc=e.checked;api.draw()};const c=root.querySelector('[data-csp]');if(c)c.onchange=()=>{api.st._csp=c.checked;api.draw()}}},
 cookie:{ctl:[],draw(st){const g=k=>st['_'+k]!=null?st['_'+k]:st[k];const ho=!!g('httponly'),se=!!g('secure'),ss=g('samesite')||'None';
  const hdr='Set-Cookie: session=7f3a9c…; Path=/'+(ho?'; HttpOnly':'')+(se?'; Secure':'')+'; SameSite='+ss;
  const A=[[tr('A script injected by XSS reads the cookie','Um script injetado por XSS lê o cookie','Un script inyectado por XSS lee la cookie'),ho,'HttpOnly'],[tr('Someone on public Wi-Fi sniffs an http:// request','Alguém no Wi-Fi público intercepta uma requisição http://','Alguien en un Wi-Fi público intercepta una petición http://'),se,'Secure'],[tr('An evil site makes your browser send a hidden form (CSRF)','Um site malicioso faz seu navegador enviar um formulário escondido (CSRF)','Un sitio malicioso hace que tu navegador envíe un formulario oculto (CSRF)'),ss!=='None','SameSite=Lax/Strict']];
  const ok=A.filter(a=>a[1]).length;
  return{html:'<div class="sc-flags"><label class="sc-tg"><input type="checkbox" data-k="httponly"'+(ho?' checked':'')+'> HttpOnly</label><label class="sc-tg"><input type="checkbox" data-k="secure"'+(se?' checked':'')+'> Secure</label><span class="ag-btns">SameSite: '+['None','Lax','Strict'].map(x=>'<button type="button" class="chip'+(x===ss?' on':'')+'" data-ss="'+x+'">'+x+'</button>').join('')+'</span></div>'+
   '<pre class="sc-q">'+esc(hdr)+'</pre><table class="sc-tb"><tbody>'+A.map(a=>'<tr class="'+(a[1]?'y':'n')+'"><td>'+esc(a[0])+'</td><td>'+(a[1]?OK+' '+tr('blocked by ','bloqueado por ','bloqueado por ')+a[2]:NO+' '+tr('works','funciona','funciona'))+'</td></tr>').join('')+'</tbody></table>'+RO([[tr('Attacks blocked','Ataques bloqueados','Ataques bloqueados'),ok+' / 3',ok===3?'hi':ok?'':'bad']])}},
  bind(root,api){root.querySelectorAll('input[data-k]').forEach(c=>c.onchange=()=>{api.st['_'+c.dataset.k]=c.checked;api.draw()});root.querySelectorAll('[data-ss]').forEach(b=>b.onclick=()=>{api.st._samesite=b.dataset.ss;api.draw()})}},
 access:{ctl:[],draw(st){const R=st.roles,Pm=st.perms,need=st.need,g=st._g||st.grant;let ex=0,mi=0;
  const cell=(r,p)=>{const on=g[r].includes(p),nd=need[r].includes(p);if(on&&!nd)ex++;if(!on&&nd)mi++;return '<td><button type="button" class="cb'+(on?' on':'')+(on&&!nd?' ex':'')+(!on&&nd?' mi':'')+'" data-r="'+r+'" data-p="'+p+'" aria-pressed="'+on+'">'+(on?'✓':'')+'</button></td>'};
  const rows=R.map((r,i)=>'<tr><th>'+esc(T(r))+'</th>'+Pm.map((p,j)=>cell(i,j)).join('')+'</tr>').join('');
  const stolen=g[st.victim||0].map(j=>T(Pm[j]));
  return{html:'<div class="sc-acc"><table><thead><tr><th></th>'+Pm.map(p=>'<th>'+esc(T(p))+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+
   '<p class="cr-res '+(g[st.victim||0].some(j=>!need[st.victim||0].includes(j))?'bad':'good')+'">'+tr('If the ','Se a conta de ','Si roban la cuenta de ')+esc(T(R[st.victim||0]))+tr(' account is stolen, the attacker can: ',' for roubada, o atacante pode: ',', el atacante puede: ')+esc(stolen.join(', ')||'—')+'</p>'+
   RO([[tr('Permissions beyond need','Permissões além do necessário','Permisos de más'),ex,ex?'bad':'hi'],[tr('Missing for the job','Faltando para o trabalho','Faltan para el trabajo'),mi,mi?'bad':'']])}},
  bind(root,api){root.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const g=JSON.parse(JSON.stringify(api.st._g||api.st.grant));const r=+b.dataset.r,p=+b.dataset.p,k=g[r].indexOf(p);if(k>=0)g[r].splice(k,1);else g[r].push(p);g[r].sort();api.st._g=g;api.draw()})}},
 hash:{ctl:[],draw(st){const m=st._m||st.m||'plain';const users=st.users;const salt=['f3a1','9c07','52be'];
  const H={plain:[tr('Plain text','Texto puro','Texto plano'),100],fast:[tr('Fast hash, no salt (MD5, SHA-1)','Hash rápido sem sal (MD5, SHA-1)','Hash rápido sin sal (MD5, SHA-1)'),70],salted:[tr('Fast hash + salt','Hash rápido + sal','Hash rápido + sal'),45],slow:[tr('Slow hash + salt (bcrypt, Argon2)','Hash lento + sal (bcrypt, Argon2)','Hash lento + sal (bcrypt, Argon2)'),4]};
  const val=(u,i)=>m==='plain'?esc(u[1]):m==='fast'?fnv(u[1]):m==='salted'?salt[i]+'$'+fnv(salt[i]+u[1]):'$2b$12$'+salt[i]+'…'+fnv('b'+salt[i]+u[1]).slice(0,10);
  const same=m==='plain'||m==='fast';
  return{html:'<div class="ag-btns">'+Object.keys(H).map(k=>'<button type="button" class="chip'+(k===m?' on':'')+'" data-m="'+k+'">'+esc(H[k][0])+'</button>').join('')+'</div>'+
   '<table class="sc-tb mono"><thead><tr><th>'+tr('user','usuário','usuario')+'</th><th>'+tr('stored in the database','guardado no banco','guardado en la base')+'</th></tr></thead><tbody>'+users.map((u,i)=>'<tr class="'+(same&&users.some((v,j)=>j!==i&&v[1]===u[1])?'n':'')+'"><td>'+esc(u[0])+'</td><td>'+val(u,i)+'</td></tr>').join('')+'</tbody></table>'+
   '<p class="hint">'+tr('The database leaks. How many of 1 million passwords fall in one day?','O banco vaza. Quantas de 1 milhão de senhas caem em um dia?','La base se filtra. ¿Cuántas de 1 millón de contraseñas caen en un día?')+'</p><div class="cr-meter"><span style="width:'+H[m][1]+'%"></span></div>'+
   RO([[tr('Cracked in a day (illustrative)','Quebradas em um dia (ilustrativo)','Rotas en un día (ilustrativo)'),'≈ '+H[m][1]+'%',H[m][1]<10?'hi':'bad'],[tr('Same passwords look the same','Senhas iguais aparecem iguais','Contraseñas iguales se ven iguales'),same?tr('yes','sim','sí'):tr('no','não','no'),same?'bad':'hi']])}},
  bind(root,api){root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{api.st._m=b.dataset.m;api.draw()})}},
 sniff:{ctl:[],draw(st){const g=k=>st['_'+k]!=null?st['_'+k]:st[k];const https=!!g('https'),vpn=!!g('vpn');
  const L=vpn?[[tr('Destination','Destino','Destino'),'vpn.example.net (VPN)'],[tr('Content','Conteúdo','Contenido'),tr('encrypted','criptografado','cifrado')]]:https?[[tr('Destination','Destino','Destino'),'loja.example.com'],[tr('Page','Página','Página'),tr('encrypted','criptografado','cifrado')],[tr('Email and password','E-mail e senha','Correo y contraseña'),tr('encrypted','criptografado','cifrado')],[tr('Cookie','Cookie','Cookie'),tr('encrypted','criptografado','cifrado')]]:
   [[tr('Destination','Destino','Destino'),'loja.example.com'],[tr('Page','Página','Página'),'POST /login'],[tr('Email and password','E-mail e senha','Correo y contraseña'),'email=ana@example.com&password=cafe123'],[tr('Cookie','Cookie','Cookie'),'session=7f3a9c41…']];
  const leak=!https&&!vpn;
  return{html:'<div class="sc-flags"><label class="sc-tg"><input type="checkbox" data-k="https"'+(https?' checked':'')+'> HTTPS 🔒</label><label class="sc-tg"><input type="checkbox" data-k="vpn"'+(vpn?' checked':'')+'> VPN</label></div>'+
   '<div class="sc-wifi"><span>📶 '+tr('Free Café Wi-Fi','Wi-Fi grátis do café','Wi-Fi gratis del café')+'</span><span>→</span><span>👀 '+tr('what someone on the same network sees','o que alguém na mesma rede vê','lo que ve alguien en la misma red')+'</span></div>'+
   '<table class="sc-tb mono"><tbody>'+L.map(r=>'<tr class="'+(/encrypt|cripto|cifra/.test(r[1])?'y':'n')+'"><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</tbody></table>'+
   RO([[tr('Password exposed','Senha exposta','Contraseña expuesta'),leak?tr('yes','sim','sí'):tr('no','não','no'),leak?'bad':'hi'],[tr('Sites you visit visible','Sites visitados visíveis','Sitios visitados visibles'),vpn?tr('to the VPN only','só para a VPN','solo para la VPN'):tr('yes','sim','sí')]])}},
  bind(root,api){root.querySelectorAll('input[data-k]').forEach(c=>c.onchange=()=>{api.st['_'+c.dataset.k]=c.checked;api.draw()})}},
 backup:{ctl:[['copies',1,4,1],['media',1,3,1],['offsite',0,2,1],['offline',0,1,1]],draw(st){const c=+st.copies,m=Math.min(+st.media,c),o=Math.min(+st.offsite,c-1>=0?c:0),f=Math.min(+st.offline,c);
  const E=[[tr('The laptop disk dies','O disco do notebook morre','Muere el disco del portátil'),c>=2],[tr('Ransomware encrypts every connected drive','Ransomware criptografa todo disco conectado','Un ransomware cifra todos los discos conectados'),f>=1&&c>=2],[tr('Fire or theft at the office','Incêndio ou roubo no escritório','Incendio o robo en la oficina'),o>=1&&c>=2],[tr('The cloud account is hacked and wiped','A conta de nuvem é invadida e apagada','La cuenta en la nube es hackeada y borrada'),m>=2&&c>=2]];
  const ok=E.filter(e=>e[1]).length,rule=c>=3&&m>=2&&o>=1;
  let s='<div class="sc-bk">';for(let i=0;i<c;i++)s+='<span class="'+(i===0?'orig':i<=o&&i>0?'off':'loc')+(i===c-1&&f?' air':'')+'">'+(i===0?tr('original','original','original'):i<=o?tr('off-site','fora do local','fuera del sitio'):tr('local copy','cópia local','copia local'))+(i===c-1&&f?' · '+tr('offline','offline','sin conexión'):'')+'</span>';s+='</div>';
  return{html:s+'<table class="sc-tb"><tbody>'+E.map(e=>'<tr class="'+(e[1]?'y':'n')+'"><td>'+esc(e[0])+'</td><td>'+(e[1]?OK+' '+tr('data recovered','dados recuperados','datos recuperados'):NO+' '+tr('data lost','dados perdidos','datos perdidos'))+'</td></tr>').join('')+'</tbody></table>'+
   RO([[tr('Disasters survived','Desastres superados','Desastres superados'),ok+' / 4',ok===4?'hi':ok<2?'bad':''],['3-2-1',rule?OK:NO,rule?'hi':'']])}}},
 detect:{ctl:[['thr',2,30,1]],draw(st){const th=+st.thr,allow=st._allow!=null?st._allow:!!st.allow;
  const IPS=[['203.0.113.9',25,1,tr('brute force','força bruta','fuerza bruta')],['198.51.100.77',6,1,tr('slow guessing','tentativas lentas','intentos lentos')],['10.0.0.5 (office)',8,0,tr('40 staff behind one IP','40 pessoas atrás de um IP','40 personas tras una IP')],['192.0.2.33',3,0,tr('Bea forgot her password','A Bea esqueceu a senha','Bea olvidó su contraseña')]];
  let tp=0,fp=0,fn=0;const rows=IPS.map(x=>{const al=x[1]>=th&&!(allow&&x[0].includes('office'));if(al&&x[2])tp++;if(al&&!x[2])fp++;if(!al&&x[2])fn++;
   return '<tr class="'+(al?(x[2]?'y':'n'):x[2]?'n':'')+'"><td class="mono">'+esc(x[0])+'</td><td>'+x[1]+'</td><td>'+(al?'🚨 '+tr('alert','alerta','alerta'):'—')+'</td><td>'+esc(x[3])+'</td></tr>'}).join('');
  return{html:'<p class="hint">'+tr('Failed logins per IP in the last 10 minutes. The slider is the alert threshold.','Logins com falha por IP nos últimos 10 minutos. O controle é o limite para alertar.','Inicios de sesión fallidos por IP en los últimos 10 minutos. El control es el umbral de alerta.')+'</p><table class="sc-tb"><thead><tr><th>IP</th><th>'+tr('failures','falhas','fallos')+'</th><th>'+tr('alert','alerta','alerta')+'</th><th>'+tr('what it really is','o que é de verdade','qué es en realidad')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
   '<label class="sc-tg"><input type="checkbox" data-allow'+(allow?' checked':'')+'> '+tr('Use context: the office IP has its own, higher limit','Usar contexto: o IP do escritório tem um limite próprio, maior','Usar contexto: la IP de la oficina tiene su propio límite, más alto')+'</label>'+
   RO([[tr('Attacks caught','Ataques detectados','Ataques detectados'),tp+' / 2',tp===2?'hi':'bad'],[tr('False alarms','Alarmes falsos','Falsas alarmas'),fp,fp?'bad':'hi'],[tr('Missed','Perdidos','No detectados'),fn,fn?'bad':'']])}},
  bind(root,api){const c=root.querySelector('[data-allow]');if(c)c.onchange=()=>{api.st._allow=c.checked;api.draw()}}},
 harden:{ctl:[],draw(st){const it=st.items,on=st._on||st.on||[];let r=100;it.forEach((x,i)=>{if(on.includes(i))r*=1-x.w});
  return{html:'<div class="cr-chk col">'+it.map((x,i)=>'<label><input type="checkbox" data-p="'+i+'"'+(on.includes(i)?' checked':'')+'> '+md(T(x.t))+' <small class="hint">−'+Math.round(x.w*100)+'%</small></label>').join('')+'</div>'+
   '<div class="sc-risk"><span style="width:'+r+'%"></span></div>'+RO([[tr('Remaining risk (illustrative)','Risco restante (ilustrativo)','Riesgo restante (ilustrativo)'),Math.round(r)+'%',r<20?'hi':r>60?'bad':''],[tr('Controls on','Controles ativos','Controles activos'),on.length+' / '+it.length]])}},
  bind(root,api){root.querySelectorAll('[data-p]').forEach(c=>c.onchange=()=>{const i=+c.dataset.p;const on=(api.st._on||api.st.on||[]).slice();const j=on.indexOf(i);if(c.checked&&j<0)on.push(i);if(!c.checked&&j>=0)on.splice(j,1);api.st._on=on;api.draw()})}},
 sort:{ctl:[],draw(st){const B=st.buckets,it=st.items,pl=st._pl||(st.solved?Object.fromEntries(it.map((x,i)=>[i,x.c])):{});
  let right=0,done=0;it.forEach((x,i)=>{if(pl[i]!=null){done++;if(pl[i]===x.c)right++}});
  const pool=it.map((x,i)=>pl[i]==null?'<button type="button" class="tk" data-t="'+i+'">'+md(T(x.t))+'</button>':'').join('');
  const cols=B.map((b,q)=>'<div class="q"><small>'+esc(T(b))+'</small>'+it.map((x,i)=>pl[i]===q?'<button type="button" class="tk '+(x.c===q?'ok':'no')+'" data-t="'+i+'">'+md(T(x.t))+'</button>'+(x.c!==q&&x.w?'<span class="why">'+md(T(x.w))+'</span>':''):'').join('')+'</div>').join('');
  return{html:'<div class="cr-pool"><small>'+tr('Click an item, then a column','Clique num item e depois numa coluna','Haz clic en un elemento y luego en una columna')+'</small>'+(pool||'<i>✓</i>')+'</div><div class="ag-cols" style="grid-template-columns:repeat('+B.length+',1fr)">'+cols+'</div>'+
   RO([[tr('Placed','Colocados','Colocados'),done+' / '+it.length],[tr('Correct','Certos','Correctos'),right+' / '+done,done&&right===done?'hi':right<done?'bad':'']])}},
  bind(root,api){let sel=null;if(!api.st._pl)api.st._pl=api.st.solved?Object.fromEntries(api.st.items.map((x,i)=>[i,x.c])):{};const pl=api.st._pl;
   root.querySelectorAll('[data-t]').forEach(b=>b.onclick=e=>{e.stopPropagation();root.querySelectorAll('[data-t]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.t});
   root.querySelectorAll('.ag-cols .q').forEach((q,i)=>q.onclick=()=>{if(sel==null)return;pl[sel]=i;api.draw()});root.querySelector('.cr-pool').onclick=()=>{if(sel!=null){delete pl[sel];api.draw()}}}},
 dialog:{ctl:[],draw(st){const tree=st.tree,path=st._path||[];let node=st.start,html='',score=0,maxs=0;
  for(const ch of path){const nd=tree[node];const o=nd.o[ch];html+='<div class="msg them">'+md(T(nd.t))+'</div><div class="msg me">'+md(T(o[0]))+'</div><div class="fb '+(o[2]>0?'good':o[2]<0?'bad':'')+'">'+md(T(o[3]))+'</div>';score+=o[2];maxs+=Math.max(...nd.o.map(x=>x[2]));node=o[1]}
  const nd=tree[node];html+='<div class="msg them">'+md(T(nd.t))+'</div>';
  if(nd.o&&nd.o.length)html+='<div class="opts">'+nd.o.map((o,i)=>'<button type="button" class="opt" data-c="'+i+'">'+md(T(o[0]))+'</button>').join('')+'</div>';
  else html+='<div class="end">'+RO([[tr('Score','Pontuação','Puntuación'),score+' / '+maxs,score===maxs?'hi':score<0?'bad':'']])+'<button type="button" class="btn small ghost" data-restart>'+tr('Restart','Recomeçar','Reiniciar')+'</button></div>';
  return{html:'<div class="cr-chat">'+html+'</div>'}},
  bind(root,api){root.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{api.st._path=(api.st._path||[]).concat(+b.dataset.c);api.draw(true)});const r=root.querySelector('[data-restart]');if(r)r.onclick=()=>{api.st._path=[];api.draw()}}}
};
function computeStates(l){return l.steps.map(()=>({}))}
const LBL={accounts:['accounts','contas','cuentas'],reused:['% reused password','% com a mesma senha','% con la misma contraseña'],patch:['update on day','atualizar no dia','actualizar el día'],copies:['copies','cópias','copias'],media:['storage types','tipos de mídia','tipos de soporte'],offsite:['off-site copies','cópias fora do local','copias fuera del sitio'],offline:['offline copy','cópia offline','copia sin conexión'],thr:['alert at failures','alertar a partir de falhas','alertar a partir de fallos']};
function Scene(el){
 el.innerHTML='<div class="cr"><div class="cr-ctl"></div><div class="cr-main" aria-live="polite"></div></div>';
 const ctl=el.querySelector('.cr-ctl'),main=el.querySelector('.cr-main');
 const api={l:null,k:0,st:null,timer:null,_pl:false,paused:false,root:main};
 function controls(){const Md=M[api.st.m];if(!Md){ctl.innerHTML='';return}const cs=Md.ctl;cs.forEach(c=>{if(api.st[c[0]]==null)api.st[c[0]]=c[1]});
  ctl.innerHTML=cs.map(c=>'<label><span>'+esc(T(LBL[c[0]])||c[0])+'</span><input type="range" data-k="'+c[0]+'" min="'+c[1]+'" max="'+c[2]+'" step="'+c[3]+'" value="'+api.st[c[0]]+'"><b>'+n0(+api.st[c[0]])+'</b></label>').join('');
  ctl.querySelectorAll('[data-k]').forEach(i=>{['keydown','keyup','keypress'].forEach(t=>i.addEventListener(t,e=>e.stopPropagation()));i.oninput=()=>{stop();api.st[i.dataset.k]=+i.value;i.parentNode.querySelector('b').textContent=n0(+i.value);draw()}})}
 function draw(){const Md=M[api.st.m];if(!Md){main.innerHTML='';return}main.innerHTML=Md.draw(api.st).html;if(Md.bind)Md.bind(main,api)}
 api.draw=draw;
 const stop=()=>{clearTimeout(api.timer);api._pl=false;if(api.st&&api.st._t!=null&&api.st.demo){api.st._pw=T(api.st.demo).slice(0,api.st._t);api.st._t=null}};
 function load(v,anim){stop();api.st=JSON.parse(JSON.stringify(v));const Md=M[api.st.m];controls();const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A=Md&&Md.anim?(typeof Md.anim==='function'?Md.anim(api.st):Md.anim):0;
  if(A&&anim&&!red){api._pl=true;api.st._t=0;draw();const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}api.st._t=Math.min(A,(api.st._t||0)+1);draw();if(api.st._t>=A){api._pl=false;api.st._pw=T(api.st.demo);api.st._t=null;return}api.timer=setTimeout(go,170)};api.timer=setTimeout(go,500);return}
  if(A&&api.st.demo)api.st._pw=T(api.st.demo);
  draw();const auto=api.st.auto;if(!auto||!auto.length)return;if(!anim||red){if(api.st.m==='dialog')api.st._path=auto.slice();else api.st._on=auto.slice();draw();return}api._pl=true;let i=0;
  const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}if(i>=auto.length){api._pl=false;return}const a=auto[i++];
   if(api.st.m==='dialog')api.st._path=(api.st._path||[]).concat(a);else{const on=(api.st._on||[]).slice();on.push(a);api.st._on=on}draw();api.timer=setTimeout(go,900)};
  if(api.st.m!=='dialog')api.st._on=[];draw();api.timer=setTimeout(go,700)}
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{api.paused=false;api.k=k;let j=k;while(j>0&&!((api.l.steps[j]||{}).v))j--;load(Object.assign({},api.l.v||{},(api.l.steps[j]||{}).v||{}),anim)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.st){controls();draw()}};
 api.lab=v=>{api.l=null;load(v,false)};
 return api}
function legendHTML(){return '<span>'+esc(tr('Everything here is a safe simulation: type, toggle defenses and choose answers. Nothing leaves your browser.','Tudo aqui é uma simulação segura: digite, ligue defesas e escolha respostas. Nada sai do seu navegador.','Todo aquí es una simulación segura: escribe, activa defensas y elige respuestas. Nada sale de tu navegador.'))+'</span>'}
function lab(box,C){const D=C.data||{},ex=D.examples||[];
 box.innerHTML='<div class="cr-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+ex.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C.L(m.label))+'</button>').join('')+
  '</div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage cr-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const go=i=>{box.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));scn.lab(ex[i].v)};
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));if(ex.length)go(0);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab};
})();
