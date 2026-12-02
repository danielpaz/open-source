
/* Term.Micro engine: a small Linux shell that runs in the page (virtual file system, pipes, redirection,
   variables, if/for/while, scripts). Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):typeof v==='object'?(v[['en','pt','es'][LI]]||v.en||''):String(v);
const USER='learner',HOST='micro',HOME='/home/learner';
const NOW=new Date(2026,10,17,9,30);
/* ---------- file system ---------- */
function D(ch,mode){return{t:'d',ch:ch||{},mode:mode==null?0o755:mode,mt:NOW}}
function F(data,mode){return{t:'f',data:data||'',mode:mode==null?0o644:mode,mt:NOW}}
function build(o){const d=D();for(const k in o){const v=o[k];if(v&&typeof v==='object'&&!Array.isArray(v)){if(v.__f!==undefined)d.ch[k]=F(v.__f,v.mode);else d.ch[k]=build(v)}else d.ch[k]=F(Array.isArray(v)?v.join('\n')+'\n':String(v))}return d}
function clone(n){if(n.t==='f')return{...n};const d={...n,ch:{}};for(const k in n.ch)d.ch[k]=clone(n.ch[k]);return d}
const BASE={
 bin:{},etc:{hostname:'micro\n',passwd:'root:x:0:0:root:/root:/bin/bash\nlearner:x:1000:1000:Learner:/home/learner:/bin/bash\n',os_release:'NAME="Micro Linux"\nVERSION="1.0"\n'},
 tmp:{},var:{log:{'syslog':['Nov 17 09:01:12 micro systemd[1]: Started Daily backup.','Nov 17 09:05:44 micro sshd[812]: Accepted password for learner','Nov 17 09:12:03 micro kernel: disk usage 71%','Nov 17 09:15:20 micro sshd[840]: Failed password for root','Nov 17 09:15:26 micro sshd[840]: Failed password for root','Nov 17 09:20:00 micro cron[901]: Job backup finished']}},
 usr:{bin:{},share:{}},
 home:{learner:{}}};
function makeFS(seed){
 const root=build(BASE);root.ch.etc.ch['os-release']=root.ch.etc.ch.os_release;delete root.ch.etc.ch.os_release;
 const home=root.ch.home.ch.learner=build(seed||{});
 root.ch.etc.mode=0o755;root.ch.var.mode=0o755;root.ch.tmp.mode=0o777;
 root.ch.etc.ch.passwd.mode=0o644;
 return root;
}
/* ---------- shell ---------- */
function Shell(seed){
 const sh={fs:makeFS(seed),cwd:HOME,old:HOME,env:{HOME,USER,PATH:'/usr/local/bin:/usr/bin:/bin',SHELL:'/bin/bash',PWD:HOME,LANG:'en_US.UTF-8'},vars:{},last:0,hist:[],procs:[{pid:1,cmd:'systemd'},{pid:812,cmd:'sshd'},{pid:1201,cmd:'bash'},{pid:1342,cmd:'python3 server.py'},{pid:1388,cmd:'sleep 1000'}],nextPid:1400,aliases:{ll:'ls -l'},args:[]};
 const norm=p=>{const parts=[];for(const s of p.split('/')){if(!s||s==='.')continue;if(s==='..')parts.pop();else parts.push(s)}return '/'+parts.join('/')};
 const abs=p=>{if(p==null||p==='')return sh.cwd;if(p==='~'||p.startsWith('~/'))p=HOME+p.slice(1);return norm(p[0]==='/'?p:sh.cwd+'/'+p)};
 const get=p=>{let n=sh.fs;for(const s of abs(p).split('/').filter(Boolean)){if(!n||n.t!=='d')return null;n=n.ch[s]}return n||null};
 const parent=p=>{const a=abs(p),i=a.lastIndexOf('/');return[get(a.slice(0,i)||'/'),a.slice(i+1)]};
 const short=p=>p===HOME?'~':p.startsWith(HOME+'/')?'~'+p.slice(HOME.length):p;
 sh.get=get;sh.abs=abs;sh.short=()=>short(sh.cwd);
 function perm(n){const m=n.mode,r=(b)=>((m>>b)&4?'r':'-')+((m>>b)&2?'w':'-')+((m>>b)&1?'x':'-');return(n.t==='d'?'d':'-')+r(6)+r(3)+r(0)}
 function size(n){return n.t==='d'?4096:new TextEncoder().encode(n.data).length}
 function human(b){return b<1024?b+'':(b/1024).toFixed(b<10240?1:0)+'K'}
 function glob2re(g){return new RegExp('^'+g.replace(/[.+^${}()|\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.').replace(/\[!/g,'[^')+'$')}
 /* ---- tokenizer: words keep quote info so we expand later ---- */
 function lex(src){
  const out=[];let i=0;const n=src.length;
  while(i<n){const c=src[i];
   if(c===' '||c==='\t'){i++;continue}
   if(c==='\n'||c===';'){out.push({op:';'});i++;continue}
   if(c==='#'&&(i===0||/\s|;/.test(src[i-1]))){while(i<n&&src[i]!=='\n')i++;continue}
   if(src.startsWith('&&',i)){out.push({op:'&&'});i+=2;continue}
   if(src.startsWith('||',i)){out.push({op:'||'});i+=2;continue}
   if(c==='|'){out.push({op:'|'});i++;continue}
   if(src.startsWith('2>&1',i)){out.push({op:'2>&1'});i+=4;continue}
   if(src.startsWith('2>>',i)){out.push({op:'2>>'});i+=3;continue}
   if(src.startsWith('2>',i)){out.push({op:'2>'});i+=2;continue}
   if(src.startsWith('>>',i)){out.push({op:'>>'});i+=2;continue}
   if(c==='>'){out.push({op:'>'});i++;continue}
   if(c==='<'){out.push({op:'<'});i++;continue}
   if(c==='&'){out.push({op:'&'});i++;continue}
   // word
   const parts=[];let cur='';
   const flush=q=>{if(cur!==''||q){parts.push({s:cur,q});}cur=''};
   while(i<n&&!/[\s;|&<>]/.test(src[i])){
    const d=src[i];
    if(d==="'"){flush(0);const j=src.indexOf("'",i+1);parts.push({s:src.slice(i+1,j<0?n:j),q:1});i=j<0?n:j+1;continue}
    if(d==='"'){flush(0);let j=i+1,s='';while(j<n&&src[j]!=='"'){if(src[j]==='\\'&&j+1<n&&'"$\\`'.includes(src[j+1])){s+='\\'+src[j+1];j+=2;continue}if(src[j]==='$'&&src[j+1]==='('){const e=matchParen(src,j+1);s+=src.slice(j,e+1);j=e+1;continue}s+=src[j++]}parts.push({s,q:2});i=j+1;continue}
    if(d==='\\'&&i+1<n){cur+='\\'+src[i+1];i+=2;continue}
    if(d==='$'&&src[i+1]==='('){const e=matchParen(src,i+1);cur+=src.slice(i,e+1);i=e+1;continue}
    cur+=d;i++}
   flush(0);out.push({w:parts});
  }
  return out;
 }
 function matchParen(s,i){let d=0;for(let j=i;j<s.length;j++){if(s[j]==='(')d++;else if(s[j]===')'){d--;if(!d)return j}}return s.length-1}
 /* ---- expansion ---- */
 function varval(name){if(name==='?')return String(sh.last);if(name==='#')return String(sh.args.length);if(name==='@'||name==='*')return sh.args.join(' ');if(name==='0')return sh.script||'bash';if(/^\d$/.test(name))return sh.args[+name-1]||'';if(name==='PWD')return sh.cwd;if(name==='RANDOM')return String(4242);return sh.vars[name]!=null?sh.vars[name]:sh.env[name]!=null?sh.env[name]:''}
 function arith(x){const e=x.replace(/\$?([A-Za-z_]\w*)/g,(m,v)=>String(parseInt(varval(v))||0));if(!/^[\d\s+\-*/%()<>=!]*$/.test(e))throw new Error('arithmetic syntax error');try{return String(Math.trunc(Function('return ('+e+')')())|0)}catch(err){throw new Error('arithmetic syntax error')}}
 function expandStr(s,q){ // q:0 bare, 2 double
  let o='';for(let i=0;i<s.length;i++){const c=s[i];
   if(c==='\\'){if(q===2&&!'$`"\\'.includes(s[i+1])){o+=c;continue}o+=s[i+1]||'';i++;continue}
   if(c==='$'){
    if(s[i+1]==='('&&s[i+2]==='('){const e=matchParen(s,i+1);o+=arith(s.slice(i+3,e-1));i=e;continue}
    if(s[i+1]==='('){const e=matchParen(s,i+1);const r=run(s.slice(i+2,e),'',{sub:1});o+=r.out.replace(/\n+$/,'');i=e;continue}
    if(s[i+1]==='{'){const e=s.indexOf('}',i);o+=varval(s.slice(i+2,e));i=e;continue}
    const m=/^([A-Za-z_][A-Za-z0-9_]*|[0-9?#@*])/.exec(s.slice(i+1));if(m){o+=varval(m[1]);i+=m[1].length;continue}
   }
   o+=c}
  return o;
 }
 function expandWord(w){
  let s='',globbable=false,raw='';
  w.forEach((p,k)=>{if(p.q===1){s+=p.s;raw+=p.s.replace(/[*?]/g,'\\$&')}else{let v=p.s;if(p.q===0&&k===0&&(v==='~'||v.startsWith('~/')))v=HOME+v.slice(1);const e=expandStr(v,p.q);s+=e;if(p.q===0&&/[*?]/.test(p.s)){globbable=true;raw+=e}else raw+=e.replace(/[*?]/g,'\\$&')}});
  if(globbable){const g=globExpand(raw);if(g.length)return g}
  return[s];
 }
 function globExpand(pat){
  const absP=pat[0]==='/';const segs=pat.split('/').filter((x,i)=>x||i===0);
  let cands=[{p:absP?'/':'',n:absP?sh.fs:get(sh.cwd)}];
  segs.forEach((seg,si)=>{if(seg===''&&si===0)return;const nx=[];
   for(const c of cands){if(!c.n||c.n.t!=='d')continue;
    if(/(^|[^\\])[*?]/.test(seg)){const re=glob2re(seg);Object.keys(c.n.ch).sort().forEach(k=>{if(k[0]==='.'&&seg[0]!=='.')return;if(re.test(k))nx.push({p:c.p+(c.p&&!c.p.endsWith('/')?'/':'')+k,n:c.n.ch[k]})})}
    else{const k=seg.replace(/\\/g,'');const ch=k==='..'||k==='.'?get((c.p||'.')+'/'+k):c.n.ch[k];if(ch)nx.push({p:c.p+(c.p&&!c.p.endsWith('/')?'/':'')+k,n:ch})}}
   cands=nx});
  return cands.map(c=>c.p);
 }
 /* ---- parser: list of and-or chains of pipelines; compound if/for/while ---- */
 function parse(toks){let i=0;
  const peekW=()=>toks[i]&&toks[i].w&&toks[i].w.length===1&&toks[i].w[0].q===0?toks[i].w[0].s:null;
  function list(stop){const items=[];while(i<toks.length){while(toks[i]&&toks[i].op===';')i++;if(i>=toks.length)break;const w=peekW();if(stop&&stop.includes(w))break;items.push(andor())}return items}
  function andor(){const chain=[{p:pipeline()}];while(toks[i]&&(toks[i].op==='&&'||toks[i].op==='||')){const op=toks[i++].op;chain.push({op,p:pipeline()})}if(toks[i]&&toks[i].op==='&'){i++;chain.bg=1}return chain}
  function pipeline(){const cmds=[cmd()];while(toks[i]&&toks[i].op==='|'){i++;cmds.push(cmd())}return cmds}
  function expectW(k){if(peekW()===k){i++;return}throw new Error('syntax error near '+(peekW()||'end'))}
  function cmd(){const w=peekW();
   if(w==='if'){i++;const branches=[];let cond=list(['then']);expectW('then');let body=list(['elif','else','fi']);branches.push({cond,body});
    while(peekW()==='elif'){i++;cond=list(['then']);expectW('then');body=list(['elif','else','fi']);branches.push({cond,body})}
    let els=null;if(peekW()==='else'){i++;els=list(['fi'])}expectW('fi');return{type:'if',branches,els,redir:redirs()}}
   if(w==='for'){i++;const name=peekW();i++;let words=[];if(peekW()==='in'){i++;while(toks[i]&&toks[i].w)words.push(toks[i++].w)}while(toks[i]&&toks[i].op===';')i++;expectW('do');const body=list(['done']);expectW('done');return{type:'for',name,words,body,redir:redirs()}}
   if(w==='while'||w==='until'){i++;const cond=list(['do']);expectW('do');const body=list(['done']);expectW('done');return{type:'while',until:w==='until',cond,body,redir:redirs()}}
   const words=[],red=[];
   while(toks[i]&&(toks[i].w||['>','>>','<','2>','2>>','2>&1'].includes(toks[i].op))){
    if(toks[i].w){words.push(toks[i++].w);continue}
    const op=toks[i++].op;if(op==='2>&1'){red.push({op});continue}const tg=toks[i];if(!tg||!tg.w)throw new Error('syntax error near unexpected token `newline\'');i++;red.push({op,w:tg.w})}
   return{type:'simple',words,redir:red}}
  function redirs(){const red=[];while(toks[i]&&['>','>>','<','2>','2>>'].includes(toks[i].op)){const op=toks[i++].op;red.push({op,w:toks[i++].w})}return red}
  const r=list();return r;
 }
 /* ---- execution ---- */
 let steps=0;
 function run(src,stdin,opt){
  opt=opt||{};const res={out:'',err:'',code:0,clear:false,parts:[],top:!opt.sub};const saveSub=sh._sub;if(opt.sub&&!opt.script)sh._sub=true;
  let toks;try{toks=lex(src)}catch(e){res.err='bash: '+e.message+'\n';res.code=2;return res}
  let prog;try{prog=parse(toks)}catch(e){res.err='bash: '+e.message+'\n';res.code=2;sh.last=2;return res}
  if(!opt.sub)steps=0;
  try{execList(prog,stdin||'',res)}catch(e){if(e&&e.exit!=null){res.code=e.exit;if(!opt.sub&&!opt.script)res.exited=true}else if(e&&e.limit){res.err+='bash: stopped: too many steps (loop never ends?)\n';res.code=1}else{res.err+='bash: '+(e.message||e)+'\n';res.code=1}}
  sh._sub=saveSub;
  if(opt.sub){sh.last=res.code}
  return res;
 }
 function execList(list,stdin,res){for(const chain of list){execChain(chain,stdin,res)}}
 function execChain(chain,stdin,res){
  let code=0;
  chain.forEach((link,k)=>{if(k>0){if(link.op==='&&'&&code!==0)return;if(link.op==='||'&&code===0)return}
   if(chain.bg&&k===chain.length-1){const pid=sh.nextPid++;const txt=link.p.map(c=>c.words?c.words.map(w=>w.map(p=>p.s).join('')).join(' '):c.type).join(' | ');sh.procs.push({pid,cmd:txt,bg:1});sh.jobs=(sh.jobs||[]);sh.jobs.push({n:sh.jobs.length+1,pid,cmd:txt});res.out+='['+sh.jobs.length+'] '+pid+'\n';code=0;return}
   code=execPipeline(link.p,stdin,res)});
  sh.last=code;res.code=code;
 }
 function execPipeline(cmds,stdin,res){
  let data=stdin,code=0;
  cmds.forEach((c,k)=>{if(k===cmds.length-1){code=execCmd(c,data,res,false);return}
   const r={out:'',err:'',code:0};code=execCmd(c,data,r,true);
   res.err+=r.err;if(res.top&&r.err)res.parts.push(['e',r.err]);data=r.out;
  });
  return code;
 }
 function writeFile(path,text,append,res){
  const a=abs(path);const ex=get(a);
  if(ex&&ex.t==='d'){res.err+='bash: '+path+': Is a directory\n';return false}
  const[p,name]=parent(a);if(!p||p.t!=='d'){res.err+='bash: '+path+': No such file or directory\n';return false}
  if(a.startsWith('/etc')||a.startsWith('/usr')||a.startsWith('/bin')){res.err+='bash: '+path+': Permission denied\n';return false}
  if(ex&&!(ex.mode&0o200)){res.err+='bash: '+path+': Permission denied\n';return false}
  if(ex){ex.data=append?ex.data+text:text;ex.mt=NOW}else p.ch[name]=F(text);return true;
 }
 function execCmd(c,stdin,res,piped){
  if(++steps>4000)throw{limit:1};
  // redirections
  let input=stdin,outT=null,errT=null,errToOut=false;
  const rd=c.redir||[];
  for(const r of rd){if(r.op==='2>&1'){errToOut=true;continue}const target=expandWord(r.w)[0];
   if(r.op==='<'){const n=get(target);if(!n){const m='bash: '+target+': No such file or directory\n';res.err+=m;if(res.top)res.parts.push(['e',m]);return 1}if(n.t==='d'){const m='bash: '+target+': Is a directory\n';res.err+=m;if(res.top)res.parts.push(['e',m]);return 1}input=n.data}
   else if(r.op==='>'||r.op==='>>'){outT={p:target,a:r.op==='>>'};if(!writeFile(target,'',true,res)){if(res.top)res.parts.push(['e',res.err.split('\n').slice(-2)[0]+'\n']);return 1};if(r.op==='>')get(target).data=''}
   else{errT={p:target,a:r.op==='2>>'};if(target!=='/dev/null'){if(!writeFile(target,'',true,res)){if(res.top)res.parts.push(['e',res.err.split('\n').slice(-2)[0]+'\n']);return 1};if(r.op==='2>')get(target).data=''}}}
  const direct=res.top&&!outT&&!errT&&!errToOut&&!piped&&c.type!=='simple';
  const r=direct?res:{out:'',err:'',code:0};let code;
  const saveTTY=TTY;TTY=!piped&&!outT&&!sh._sub;
  if(c.type==='if'){code=0;let hit=false;for(const b of c.branches){execList(b.cond,input,r);if(sh.last===0){execList(b.body,input,r);hit=true;break}}if(!hit&&c.els)execList(c.els,input,r);code=hit||c.els?sh.last:0}
  else if(c.type==='for'){let words=[];c.words.forEach(w=>words=words.concat(expandWord(w)));if(!c.words.length)words=sh.args.slice();for(const v of words){sh.vars[c.name]=v;execList(c.body,input,r)}code=sh.last}
  else if(c.type==='while'){let n=0;code=0;while(true){execList(c.cond,input,r);const ok=sh.last===0;if(c.until?ok:!ok)break;execList(c.body,input,r);code=sh.last;if(++n>500)throw{limit:1}}}
  else code=simple(c,input,r,piped);
  TTY=saveTTY;
  if(direct){sh.last=code;return code}
  if(r.clear){res.clear=true;if(res.top)res.parts.push(['c',''])}
  let out=r.out,err=r.err;if(errToOut){out+=err;err=''}
  if(outT){get(abs(outT.p)).data+=out;out=''}
  if(errT){if(errT.p!=='/dev/null')get(abs(errT.p)).data+=err;err=''}
  res.out+=out;res.err+=err;if(res.top){if(err)res.parts.push(['e',err]);if(out)res.parts.push(['o',out])}sh.last=code;return code;
 }
 function simple(c,input,r,piped){
  let words=[];
  // assignments before the command
  let k=0;const assigns=[];
  while(k<c.words.length){const w=c.words[k];const f=w[0];if(f&&f.q===0&&/^[A-Za-z_][A-Za-z0-9_]*=/.test(f.s)){const eq=f.s.indexOf('=');const name=f.s.slice(0,eq);const rest=[{s:f.s.slice(eq+1),q:0}].concat(w.slice(1));assigns.push([name,rest.map(p=>p.q===1?p.s:expandStr(p.s,p.q)).join('')]);k++}else break}
  for(;k<c.words.length;k++)words=words.concat(expandWord(c.words[k]));
  if(!words.length){assigns.forEach(([n,v])=>{if(sh.env[n]!=null)sh.env[n]=v;else sh.vars[n]=v});return 0}
  let name=words[0];
  if(sh.aliases[name]&&!c._al){const sub=run(sh.aliases[name]+' '+words.slice(1).map(q).join(' '),input,{sub:1});r.out+=sub.out;r.err+=sub.err;return sub.code}
  const args=words.slice(1);
  const fn=CMD[name];
  if(fn){try{const v=fn(args,input,r,piped);return v==null?0:v}catch(e){if(e&&(e.exit!=null||e.limit))throw e;r.err+=name+': '+(e.message||e)+'\n';return 1}}
  // scripts
  if(name.includes('/')){const n=get(name);if(!n){r.err+='bash: '+name+': No such file or directory\n';return 127}if(n.t==='d'){r.err+='bash: '+name+': Is a directory\n';return 126}if(!(n.mode&0o100)){r.err+='bash: '+name+': Permission denied\n';return 126}return runScript(n,name,args,input,r)}
  r.err+=name+': command not found\n';return 127;
 }
 let TTY=true;const col=c=>TTY?'\x1b'+c:'';
 function q(s){return /^[\w./~=:,@%+-]+$/.test(s)?s:"'"+s.replace(/'/g,"'\\''")+"'"}
 function runScript(n,name,args,input,r){
  const saveArgs=sh.args,saveScript=sh.script,saveVars=sh.vars;sh.args=args;sh.script=name;sh.vars={...sh.vars};
  let code=0;
  try{const sub=run(n.data,input,{sub:1,script:1});r.out+=sub.out;r.err+=sub.err;code=sub.code}
  catch(e){if(e&&e.exit!=null)code=e.exit;else throw e}
  finally{sh.args=saveArgs;sh.script=saveScript;sh.vars=saveVars}
  return code;
 }
 /* ---- helpers for commands ---- */
 function flags(args,known){const f={},rest=[];let stop=false;for(let i=0;i<args.length;i++){const a=args[i];if(!stop&&a==='--'){stop=true;continue}
   if(!stop&&/^-\d+$/.test(a)){f._n=+a.slice(1)}else if(!stop&&/^-\w/.test(a)){const b=a.slice(1);for(let j=0;j<b.length;j++){const ch=b[j];if(known&&known[ch]){f[ch]=j+1<b.length?b.slice(j+1):args[++i];break}f[ch]=true}}else if(!stop&&/^--\w/.test(a)){f[a.slice(2)]=true}else rest.push(a)}return{f,rest}}
 function readIn(files,input,r,cmd){if(!files.length)return[input];const o=[];for(const p of files){if(p==='-'){o.push(input);continue}const n=get(p);if(!n){r.err+=cmd+': '+p+': No such file or directory\n';r.code=1;continue}if(n.t==='d'){r.err+=cmd+': '+p+': Is a directory\n';r.code=1;continue}if(!(n.mode&0o400)){r.err+=cmd+': '+p+': Permission denied\n';r.code=1;continue}o.push(n.data)}return o}
 const lines=s=>{const a=s.split('\n');if(a[a.length-1]==='')a.pop();return a};
 const join=a=>a.length?a.join('\n')+'\n':'';
 function testExpr(a){
  if(a[a.length-1]===']')a=a.slice(0,-1);
  if(a[0]==='!')return!testExpr(a.slice(1));
  if(a.length===0)return false;if(a.length===1)return a[0]!=='';
  if(a.length===2){const n=get(a[1]);switch(a[0]){case'-f':return!!n&&n.t==='f';case'-d':return!!n&&n.t==='d';case'-e':return!!n;case'-s':return!!n&&n.t==='f'&&n.data.length>0;case'-x':return!!n&&!!(n.mode&0o100);case'-r':return!!n&&!!(n.mode&0o400);case'-w':return!!n&&!!(n.mode&0o200);case'-z':return a[1]==='';case'-n':return a[1]!==''}}
  if(a.length===3){const[x,op,y]=a;switch(op){case'=':case'==':return x===y;case'!=':return x!==y;case'-eq':return +x===+y;case'-ne':return +x!==+y;case'-lt':return +x<+y;case'-le':return +x<=+y;case'-gt':return +x>+y;case'-ge':return +x>=+y}}
  throw new Error('[: unexpected arguments');
 }
 const MAN={pwd:'print the current (working) directory',ls:'list files: -l long, -a hidden, -h sizes, -R recursive, -t by time, -S by size',cd:'change directory: cd dir, cd .., cd ~, cd -',mkdir:'make directories: -p creates parents',touch:'create an empty file (or update its time)',cp:'copy files: -r copies folders',mv:'move or rename files',rm:'remove files: -r folders, -f no errors (there is no trash!)',rmdir:'remove an empty directory',cat:'print files: -n numbers lines',less:'page through a file (here: same as cat)',head:'first lines: -n N',tail:'last lines: -n N',wc:'count lines (-l), words (-w), bytes (-c)',grep:'search text: -i ignore case, -n line numbers, -v invert, -c count, -r recursive, -w whole word, -E extended regex',find:'find files: find dir -name "*.txt" -type f|d',sort:'sort lines: -r reverse, -n numbers, -u unique, -k N column, -t sep',uniq:'drop repeated adjacent lines: -c counts',cut:'cut columns: -d sep -f fields',tr:'translate characters: tr a-z A-Z, tr -d chars',sed:"stream editor: sed 's/old/new/g' file, -i edits in place",echo:'print text: echo $VAR, echo "text" > file',chmod:'change permissions: chmod 755 file, chmod u+x file',ps:'list processes',kill:'stop a process by PID',jobs:'list background jobs',export:'make a variable visible to programs',env:'print environment variables',which:'show where a command lives',type:'say what kind of command a name is',man:'show the manual of a command',history:'list the commands you typed',clear:'clear the screen',tree:'draw the folder tree',whoami:'print your user name',date:'print the date',tee:'copy input to a file and to the screen',xargs:'build commands from input lines',test:'evaluate a condition ([ ... ])',read:'read a line into a variable',exit:'leave the shell or script',alias:'create a shortcut for a command',du:'disk usage: -s total, -h human',diff:'compare two files line by line',sleep:'wait N seconds (here: returns at once)',bash:'run a script: bash file.sh',source:'run a script in the current shell'};
 /* ---------- commands ---------- */
 const CMD={
  pwd(){return out(sh.cwd)},
  cd(a,_,r){let t=a[0];if(t==null||t==='~')t=HOME;else if(t==='-'){t=sh.old;r.out+=t+'\n'}const n=get(t);if(!n){r.err+='cd: '+a[0]+': No such file or directory\n';return 1}if(n.t!=='d'){r.err+='cd: '+a[0]+': Not a directory\n';return 1}if(!(n.mode&0o100)){r.err+='cd: '+a[0]+': Permission denied\n';return 1}sh.old=sh.cwd;sh.cwd=abs(t);sh.env.PWD=sh.cwd;return 0},
  ls(a,_,r){const{f,rest}=flags(a);const targets=rest.length?rest:['.'];let first=true,code=0;
   const listOne=(path,n,label)=>{let names=n.t==='d'?Object.keys(n.ch):[path];if(n.t==='d'){if(!f.a)names=names.filter(x=>x[0]!=='.');else names=['.','..'].concat(names)}
    const node=x=>n.t!=='d'?n:x==='.'?n:x==='..'?get(abs(path)+'/..'):n.ch[x];
    names.sort((x,y)=>x.replace(/^\./,'').localeCompare(y.replace(/^\./,'')));if(f.S)names.sort((x,y)=>size(node(y))-size(node(x)));if(f.t)names.sort((x,y)=>node(y).mt-node(x).mt);if(f.r)names.reverse();
    if(label)r.out+=(first?'':'\n')+label+':\n';first=false;
    const deco=(x,m)=>!TTY?x:m.t==='d'?'\x1bB'+x+'\x1b0':(m.mode&0o100)?'\x1bG'+x+'\x1b0':x;
    if(f.l){if(n.t==='d')r.out+='total '+names.length*4+'\n';names.forEach(x=>{const m=node(x);const sz=f.h?human(size(m)):String(size(m));r.out+=perm(m)+' 1 '+(abs(path).startsWith('/home')?'learner learner':'root    root   ')+' '+sz.padStart(5)+' Nov 17 09:30 '+deco(x,m)+'\n'})}
    else if(f['1']||f._n===1||!TTY)names.forEach(x=>r.out+=deco(x,node(x))+'\n');
    else if(names.length)r.out+=names.map(x=>deco(x,node(x))).join('  ')+'\n';
    if(f.R&&n.t==='d')names.filter(x=>x!=='.'&&x!=='..'&&node(x).t==='d').forEach(x=>listOne(path.replace(/\/$/,'')+'/'+x,node(x),path.replace(/\/$/,'')+'/'+x));};
   targets.forEach(p=>{const n=get(p);if(!n){r.err+="ls: cannot access '"+p+"': No such file or directory\n";code=2;return}if(n.t==='d'&&!(n.mode&0o400)){r.err+="ls: cannot open directory '"+p+"': Permission denied\n";code=2;return}listOne(p,n,f.R||targets.length>1&&n.t==='d'?p:null)});return code},
  mkdir(a,_,r){const{f,rest}=flags(a);if(!rest.length){r.err+='mkdir: missing operand\n';return 1}let code=0;rest.forEach(p=>{if(f.p){let cur='';for(const s of abs(p).split('/').filter(Boolean)){cur+='/'+s;const n=get(cur);if(!n){const[pp,nm]=parent(cur);pp.ch[nm]=D()}else if(n.t!=='d'){r.err+="mkdir: cannot create directory '"+p+"': Not a directory\n";code=1;return}}return}
    if(get(p)){r.err+="mkdir: cannot create directory '"+p+"': File exists\n";code=1;return}const[pp,nm]=parent(p);if(!pp){r.err+="mkdir: cannot create directory '"+p+"': No such file or directory\n";code=1;return}if(!(pp.mode&0o200)||abs(p).startsWith('/etc')){r.err+="mkdir: cannot create directory '"+p+"': Permission denied\n";code=1;return}pp.ch[nm]=D()});return code},
  touch(a,_,r){let code=0;a.forEach(p=>{const n=get(p);if(n){n.mt=new Date(NOW.getTime()+60000);return}const[pp,nm]=parent(p);if(!pp){r.err+="touch: cannot touch '"+p+"': No such file or directory\n";code=1;return}if(abs(p).startsWith('/etc')){r.err+="touch: cannot touch '"+p+"': Permission denied\n";code=1;return}pp.ch[nm]=F('')});return code},
  rmdir(a,_,r){let code=0;a.forEach(p=>{const n=get(p);if(!n){r.err+="rmdir: failed to remove '"+p+"': No such file or directory\n";code=1;return}if(n.t!=='d'){r.err+="rmdir: failed to remove '"+p+"': Not a directory\n";code=1;return}if(Object.keys(n.ch).length){r.err+="rmdir: failed to remove '"+p+"': Directory not empty\n";code=1;return}const[pp,nm]=parent(p);delete pp.ch[nm]});return code},
  rm(a,_,r){const{f,rest}=flags(a);let code=0;if(!rest.length&&!f.f){r.err+='rm: missing operand\n';return 1}rest.forEach(p=>{const n=get(p);if(!n){if(!f.f){r.err+="rm: cannot remove '"+p+"': No such file or directory\n";code=1}return}if(n.t==='d'&&!(f.r||f.R)){r.err+="rm: cannot remove '"+p+"': Is a directory\n";code=1;return}const ap=abs(p);if(ap==='/'||ap===HOME&&!f.f||ap.startsWith('/etc')||ap.startsWith('/usr')||ap.startsWith('/bin')){r.err+="rm: cannot remove '"+p+"': Permission denied\n";code=1;return}if(sh.cwd===ap||sh.cwd.startsWith(ap+'/'))sh.cwd=parent(ap)[0]?ap.slice(0,ap.lastIndexOf('/'))||'/':HOME;const[pp,nm]=parent(p);delete pp.ch[nm];if(f.v)r.out+="removed '"+p+"'\n"});return code},
  cp(a,_,r){const{f,rest}=flags(a);if(rest.length<2){r.err+='cp: missing destination file operand\n';return 1}const dst=rest.pop();const dn=get(dst);if(rest.length>1&&(!dn||dn.t!=='d')){r.err+="cp: target '"+dst+"' is not a directory\n";return 1}let code=0;
   rest.forEach(p=>{const n=get(p);if(!n){r.err+="cp: cannot stat '"+p+"': No such file or directory\n";code=1;return}if(n.t==='d'&&!(f.r||f.R)){r.err+="cp: -r not specified; omitting directory '"+p+"'\n";code=1;return}
    let target=dst;if(dn&&dn.t==='d')target=dst.replace(/\/$/,'')+'/'+abs(p).split('/').pop();const[pp,nm]=parent(target);if(!pp){r.err+="cp: cannot create '"+dst+"': No such file or directory\n";code=1;return}if(abs(target).startsWith('/etc')){r.err+="cp: cannot create regular file '"+dst+"': Permission denied\n";code=1;return}pp.ch[nm]=clone(n)});return code},
  mv(a,_,r){const{rest}=flags(a);if(rest.length<2){r.err+='mv: missing destination file operand\n';return 1}const dst=rest.pop();const dn=get(dst);if(rest.length>1&&(!dn||dn.t!=='d')){r.err+="mv: target '"+dst+"' is not a directory\n";return 1}let code=0;
   rest.forEach(p=>{const n=get(p);if(!n){r.err+="mv: cannot stat '"+p+"': No such file or directory\n";code=1;return}let target=dst;if(dn&&dn.t==='d')target=dst.replace(/\/$/,'')+'/'+abs(p).split('/').pop();if(abs(target).startsWith(abs(p)+'/')){r.err+="mv: cannot move '"+p+"' to a subdirectory of itself\n";code=1;return}const[pp,nm]=parent(target);if(!pp){r.err+="mv: cannot move '"+p+"': No such file or directory\n";code=1;return}const[op,on]=parent(p);delete op.ch[on];pp.ch[nm]=n});return code},
  cat(a,input,r){const{f,rest}=flags(a);const t=readIn(rest,input,r,'cat').join('');if(f.n)r.out+=join(lines(t).map((l,i)=>String(i+1).padStart(6)+'  '+l));else r.out+=t;return r.code||0},
  less(a,input,r){return CMD.cat(a,input,r)},more(a,input,r){return CMD.cat(a,input,r)},
  head(a,input,r){const{f,rest}=flags(a,{n:1});let n=10;if(f.n)n=+f.n;if(f._n)n=f._n;readIn(rest,input,r,'head').forEach((t,i)=>{if(rest.length>1)r.out+=(i?'\n':'')+'==> '+rest[i]+' <==\n';r.out+=join(lines(t).slice(0,n))});return r.code||0},
  tail(a,input,r){const{f,rest}=flags(a,{n:1});let n=10;if(f.n)n=+String(f.n).replace('+','');if(f._n)n=f._n;readIn(rest,input,r,'tail').forEach(t=>{const L=lines(t);r.out+=join(String(f.n||'').startsWith('+')?L.slice(n-1):L.slice(Math.max(0,L.length-n)))});return r.code||0},
  wc(a,input,r){const{f,rest}=flags(a);const all=!f.l&&!f.w&&!f.c&&!f.m;const tot=[0,0,0];const row=(t,name)=>{const v=[lines(t).length,(t.match(/\S+/g)||[]).length,new TextEncoder().encode(t).length];v.forEach((x,i)=>tot[i]+=x);const o=[];if(all||f.l)o.push(v[0]);if(all||f.w)o.push(v[1]);if(all||f.c||f.m)o.push(v[2]);r.out+=o.map(x=>String(x).padStart(rest.length||all?4:1)).join(' ')+(name?' '+name:'')+'\n'};
   const ts=readIn(rest,input,r,'wc');ts.forEach((t,i)=>row(t,rest[i]));if(rest.length>1){const o=[];if(all||f.l)o.push(tot[0]);if(all||f.w)o.push(tot[1]);if(all||f.c)o.push(tot[2]);r.out+=o.map(x=>String(x).padStart(4)).join(' ')+' total\n'}return r.code||0},
  grep(a,input,r){const{f,rest}=flags(a,{e:1});let pat=f.e!=null?f.e:rest.shift();if(pat==null){r.err+='Usage: grep [OPTION]... PATTERNS [FILE]...\n';return 2}
   let src=f.E?pat:pat.replace(/\\\|/g,'|').replace(/\\([(){}+?])/g,'$1@@').replace(/([(){}+?])(?!@@)/g,'\\$1').replace(/@@/g,'');if(f.F)src=pat.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(f.w)src='\\b(?:'+src+')\\b';if(f.x)src='^(?:'+src+')$';
   let re;try{re=new RegExp(src,f.i?'i':'')}catch(e){r.err+='grep: invalid regular expression\n';return 2}
   let files=rest;const multi=()=>files.length>1||f.r||f.R;let found=0;
   if((f.r||f.R)){const list=[];const walk=(p,n)=>{if(n.t==='f'){list.push(p);return}Object.keys(n.ch).sort().forEach(k=>walk(p.replace(/\/$/,'')+'/'+k,n.ch[k]))};(files.length?files:['.']).forEach(p=>{const n=get(p);if(n)walk(p==='.'?'.':p,n)});files=list.map(x=>x.replace(/^\.\//,''))}
   const scan=(t,name)=>{let c=0;lines(t).forEach((l,i)=>{const hit=re.test(l);if(hit!==!!f.v){c++;found++;if(!f.c&&!f.l&&!f.q)r.out+=(name&&multi()?col('M')+name+col('0')+':':'')+(f.n?col('G')+(i+1)+col('0')+':':'')+(f.v||!TTY?l:l.replace(new RegExp(re.source,'g'+(f.i?'i':'')),m=>'\x1bR'+m+'\x1b0'))+'\n'}});if(f.c)r.out+=(name&&multi()?name+':':'')+c+'\n';if(f.l&&c)r.out+=name+'\n'};
   if(!files.length)scan(input,null);else files.forEach(p=>{const n=get(p);if(!n){r.err+='grep: '+p+': No such file or directory\n';return}if(n.t==='d'){r.err+='grep: '+p+': Is a directory\n';return}scan(n.data,p)});
   if(f.q)r.out='';return found?0:1},
  find(a,_,r){let i=0;const starts=[];while(i<a.length&&!a[i].startsWith('-'))starts.push(a[i++]);if(!starts.length)starts.push('.');let name=null,iname=false,type=null,maxd=Infinity;
   for(;i<a.length;i++){if(a[i]==='-name'||a[i]==='-iname'){iname=a[i]==='-iname';name=a[++i]}else if(a[i]==='-type')type=a[++i];else if(a[i]==='-maxdepth')maxd=+a[++i]}
   const re=name?new RegExp(glob2re(name).source,iname?'i':''):null;let code=0;
   const walk=(p,n,d)=>{const base=p.split('/').pop();if((!re||re.test(base))&&(!type||(type==='d')===(n.t==='d')))r.out+=p+'\n';if(n.t==='d'&&d<maxd)Object.keys(n.ch).sort().forEach(k=>walk(p.replace(/\/$/,'')+'/'+k,n.ch[k],d+1))};
   starts.forEach(s=>{const n=get(s);if(!n){r.err+="find: '"+s+"': No such file or directory\n";code=1;return}walk(s,n,0)});return code},
  sort(a,input,r){const{f,rest}=flags(a,{k:1,t:1});let L=lines(readIn(rest,input,r,'sort').join(''));const key=l=>{if(!f.k)return l;const parts=f.t?l.split(f.t):l.trim().split(/\s+/);return parts.slice(parseInt(f.k)-1).join(f.t||' ')};
   L.sort((x,y)=>{const a1=key(x),b1=key(y);if(f.n)return(parseFloat(a1)||0)-(parseFloat(b1)||0)||x.localeCompare(y);return a1<b1?-1:a1>b1?1:0});if(f.r)L.reverse();if(f.u)L=L.filter((x,i)=>i===0||x!==L[i-1]);r.out+=join(L);return r.code||0},
  uniq(a,input,r){const{f,rest}=flags(a);const L=lines(readIn(rest,input,r,'uniq').join(''));const o=[];L.forEach(l=>{if(o.length&&o[o.length-1].l===l)o[o.length-1].n++;else o.push({l,n:1})});r.out+=join(o.filter(x=>!f.d||x.n>1).map(x=>f.c?String(x.n).padStart(7)+' '+x.l:x.l));return 0},
  cut(a,input,r){const{f,rest}=flags(a,{d:1,f:1,c:1});const d=f.d==null?'\t':f.d;const sel=s=>{const set=new Set();String(s).split(',').forEach(p=>{const m=p.split('-');if(m.length===1)set.add(+m[0]);else{const lo=+m[0]||1,hi=m[1]===''?99:+m[1];for(let i=lo;i<=hi;i++)set.add(i)}});return[...set].sort((x,y)=>x-y)};
   const L=lines(readIn(rest,input,r,'cut').join(''));if(f.c){const s=sel(f.c);r.out+=join(L.map(l=>s.map(i=>l[i-1]||'').join('')))}else if(f.f){const s=sel(f.f);r.out+=join(L.map(l=>{const p=l.split(d);return p.length===1?l:s.filter(i=>i<=p.length).map(i=>p[i-1]).join(d)}))}else{r.err+='cut: you must specify a list of bytes, characters, or fields\n';return 1}return 0},
  tr(a,input,r){const{f,rest}=flags(a);const ex=s=>{const o=[];s=s.replace(/\\n/g,'\n').replace(/\[:upper:\]/g,'A-Z').replace(/\[:lower:\]/g,'a-z').replace(/\[:digit:\]/g,'0-9').replace(/\[:space:\]/g,' \t\n');for(let i=0;i<s.length;i++){if(s[i+1]==='-'&&s[i+2]){for(let c=s.charCodeAt(i);c<=s.charCodeAt(i+2);c++)o.push(String.fromCharCode(c));i+=2}else o.push(s[i])}return o};
   if(f.d){const set=new Set(ex(rest[0]||''));r.out+=[...input].filter(c=>!set.has(c)).join('');return 0}const A=ex(rest[0]||''),B=ex(rest[1]||'');let t=[...input].map(c=>{const i=A.indexOf(c);return i<0?c:B[Math.min(i,B.length-1)]}).join('');if(f.s)t=t.replace(/(.)\1+/g,(m,c)=>B.includes(c)?c:m);r.out+=t;return 0},
  sed(a,input,r){const{f,rest}=flags(a,{e:1});let script=f.e!=null?f.e:rest.shift();if(!script){r.err+='sed: no script\n';return 1}
   const m=/^s(.)(.*?)\1(.*?)\1([gi]*)$/.exec(script);const dm=/^(\/(.*)\/|(\d+))d$/.exec(script);const pm=/^(\d+)(?:,(\d+))?p$/.exec(script);
   const apply=t=>{if(m){const re=new RegExp(m[2].replace(/\\([(){}+?|])/g,'$1@@').replace(/([(){}+?|])(?!@@)/g,'\\$1').replace(/@@/g,''),m[4].includes('g')?'g'+(m[4].includes('i')?'i':''):(m[4].includes('i')?'i':''));return join(lines(t).map(l=>l.replace(re,m[3].replace(/\\(\d)/g,'$$$1').replace(/&/g,'$$&'))))}
    if(dm){return join(lines(t).filter((l,i)=>dm[3]?i+1!==+dm[3]:!new RegExp(dm[2]).test(l)))}
    if(pm&&f.n){const lo=+pm[1],hi=pm[2]?+pm[2]:lo;return join(lines(t).filter((l,i)=>i+1>=lo&&i+1<=hi))}
    throw new Error("unsupported command (try 's/old/new/g')")};
   if(f.i){rest.forEach(p=>{const n=get(p);if(!n){r.err+="sed: can't read "+p+': No such file or directory\n';return}n.data=apply(n.data)});return 0}
   r.out+=readIn(rest,input,r,'sed').map(apply).join('');return r.code||0},
  echo(a,_,r){let n=false,e=false;while(a[0]==='-n'||a[0]==='-e'||a[0]==='-ne'||a[0]==='-en'){if(a[0].includes('n'))n=true;if(a[0].includes('e'))e=true;a=a.slice(1)}let t=a.join(' ');if(e)t=t.replace(/\\n/g,'\n').replace(/\\t/g,'\t');r.out+=t+(n?'':'\n');return 0},
  printf(a,_,r){let fmt=(a[0]||'').replace(/\\n/g,'\n').replace(/\\t/g,'\t');let k=1;r.out+=fmt.replace(/%[sd]/g,()=>a[k++]||'');return 0},
  chmod(a,_,r){const{rest}=flags(a.filter(x=>!/^[ugoa]*[+-=][rwx]+$/.test(x)||x[0]!=='-'));let mode=rest.shift()||a.find(x=>/^-?[ugoa]*[+-=][rwx]+$/.test(x));if(!mode){r.err+='chmod: missing operand\n';return 1}let code=0;
   rest.forEach(p=>{const n=get(p);if(!n){r.err+="chmod: cannot access '"+p+"': No such file or directory\n";code=1;return}if(!abs(p).startsWith(HOME)&&!abs(p).startsWith('/tmp')){r.err+="chmod: changing permissions of '"+p+"': Operation not permitted\n";code=1;return}
    if(/^[0-7]{3,4}$/.test(mode)){n.mode=parseInt(mode,8)&0o777;return}
    mode.split(',').forEach(part=>{const mm=/^([ugoa]*)([+-=])([rwx]+)$/.exec(part);if(!mm){throw new Error("invalid mode: '"+mode+"'")}const who=mm[1]||'a';let bits=0;for(const ch of mm[3])bits|=ch==='r'?4:ch==='w'?2:1;let mask=0;for(const w of who)mask|=w==='u'?bits<<6:w==='g'?bits<<3:w==='o'?bits:(bits<<6)|(bits<<3)|bits;if(mm[2]==='+')n.mode|=mask;else if(mm[2]==='-')n.mode&=~mask;else{let clear=0;for(const w of who)clear|=w==='u'?0o700:w==='g'?0o070:w==='o'?0o007:0o777;n.mode=(n.mode&~clear)|mask}})});return code},
  whoami(){return out(USER)},hostname(){return out(HOST)},id(){return out('uid=1000(learner) gid=1000(learner) groups=1000(learner)')},
  date(a){return out(a[0]==='+%Y'?'2026':'Tue Nov 17 09:30:00 -03 2026')},
  uname(a){return out(a[0]==='-a'?'Linux micro 6.8.0-micro #1 SMP x86_64 GNU/Linux':'Linux')},
  clear(_,__,r){r.clear=true;return 0},
  history(_,__,r){r.out+=join(sh.hist.map((h,i)=>String(i+1).padStart(5)+'  '+h));return 0},
  man(a,_,r){const c=a[0];if(!c){r.err+='What manual page do you want?\n';return 1}if(!MAN[c]){r.err+='No manual entry for '+c+'\n';return 16}r.out+=c.toUpperCase()+'(1)\n\nNAME\n       '+c+' - '+MAN[c]+'\n';return 0},
  help(_,__,r){r.out+='Commands: '+Object.keys(MAN).sort().join(' ')+'\nTry: man <command>\n';return 0},
  which(a,_,r){let code=0;a.forEach(c=>{if(CMD[c]&&!['cd','export','alias','history','exit','source','read','type'].includes(c))r.out+='/usr/bin/'+c+'\n';else code=1});return code},
  type(a,_,r){let code=0;a.forEach(c=>{if(sh.aliases[c])r.out+=c+" is aliased to `"+sh.aliases[c]+"'\n";else if(['cd','export','alias','history','exit','source','read','type','echo','pwd','test','printf','jobs','kill','help'].includes(c))r.out+=c+' is a shell builtin\n';else if(CMD[c])r.out+=c+' is /usr/bin/'+c+'\n';else{r.err+='bash: type: '+c+': not found\n';code=1}});return code},
  alias(a,_,r){if(!a.length){Object.keys(sh.aliases).forEach(k=>r.out+="alias "+k+"='"+sh.aliases[k]+"'\n");return 0}a.forEach(x=>{const i=x.indexOf('=');if(i>0)sh.aliases[x.slice(0,i)]=x.slice(i+1)});return 0},
  unalias(a){a.forEach(x=>delete sh.aliases[x]);return 0},
  export(a,_,r){if(!a.length){Object.keys(sh.env).sort().forEach(k=>r.out+='declare -x '+k+'="'+sh.env[k]+'"\n');return 0}a.forEach(x=>{const i=x.indexOf('=');if(i>0){sh.env[x.slice(0,i)]=x.slice(i+1);delete sh.vars[x.slice(0,i)]}else if(sh.vars[x]!=null){sh.env[x]=sh.vars[x];delete sh.vars[x]}});return 0},
  unset(a){a.forEach(x=>{delete sh.vars[x];delete sh.env[x]});return 0},
  env(_,__,r){Object.keys(sh.env).sort().forEach(k=>r.out+=k+'='+(k==='PWD'?sh.cwd:sh.env[k])+'\n');return 0},
  printenv(a,_,r){if(a[0]){if(sh.env[a[0]]==null)return 1;r.out+=sh.env[a[0]]+'\n';return 0}return CMD.env(a,_,r)},
  set(_,__,r){Object.keys(sh.vars).sort().forEach(k=>r.out+=k+'='+sh.vars[k]+'\n');return 0},
  read(a,input,r){const v=(input.split('\n')[0]||'');const names=a.filter(x=>x[0]!=='-');if(names.length<=1)sh.vars[names[0]||'REPLY']=v;else{const p=v.split(/\s+/);names.forEach((n,i)=>sh.vars[n]=i===names.length-1?p.slice(i).join(' '):p[i]||'')}return input?0:1},
  test(a){return testExpr(a)?0:1},'[':function(a){return testExpr(a)?0:1},
  true(){return 0},false(){return 1},
  exit(a){throw{exit:a[0]!=null?+a[0]:sh.last}},
  ps(a,_,r){r.out+='    PID TTY          TIME CMD\n';sh.procs.forEach(p=>{if(!a.length&&!['bash','sleep 1000','python3 server.py'].includes(p.cmd)&&!p.bg)return;r.out+=String(p.pid).padStart(7)+' pts/0    00:00:0'+(p.pid%7)+' '+p.cmd+'\n'});if(!a.length)r.out+=String(sh.nextPid).padStart(7)+' pts/0    00:00:00 ps\n';return 0},
  kill(a,_,r){const pids=a.filter(x=>!x.startsWith('-'));let code=0;pids.forEach(p=>{let pid=+p;if(p[0]==='%'){const j=(sh.jobs||[]).find(j=>j.n===+p.slice(1));pid=j?j.pid:-1}const i=sh.procs.findIndex(x=>x.pid===pid);if(i<0){r.err+='bash: kill: ('+p+') - No such process\n';code=1;return}if(pid===1||pid===812){r.err+='bash: kill: ('+p+') - Operation not permitted\n';code=1;return}sh.procs.splice(i,1);sh.jobs=(sh.jobs||[]).filter(j=>j.pid!==pid)});return code},
  pkill(a,_,r){const n=a.filter(x=>!x.startsWith('-'))[0]||'';const before=sh.procs.length;sh.procs=sh.procs.filter(p=>p.pid<1000||!p.cmd.includes(n));return before===sh.procs.length?1:0},
  pgrep(a,_,r){const n=a.filter(x=>!x.startsWith('-'))[0]||'';const m=sh.procs.filter(p=>p.cmd.includes(n));m.forEach(p=>r.out+=p.pid+(a.includes('-l')?' '+p.cmd.split(' ')[0]:'')+'\n');return m.length?0:1},
  jobs(_,__,r){(sh.jobs||[]).forEach(j=>r.out+='['+j.n+']+  Running                 '+j.cmd+' &\n');return 0},
  top(_,__,r){r.out+='top - 09:30:00 up 3 days,  load average: 0.42, 0.37, 0.30\n  PID USER      %CPU %MEM COMMAND\n 1342 learner   38.0  4.1 python3\n  812 root       0.3  0.2 sshd\n 1388 learner    0.0  0.0 sleep\n(press q to quit: in Term.Micro top prints once)\n';return 0},
  sleep(){return 0},
  tree(a,_,r){const p=a[0]||'.';const n=get(p);if(!n){r.err+=p+' [error opening dir]\n';return 2}let dirs=0,files=0;r.out+=col('B')+p+col('0')+'\n';const walk=(n,pre)=>{const ks=Object.keys(n.ch).filter(k=>k[0]!=='.').sort();ks.forEach((k,i)=>{const last=i===ks.length-1;const c=n.ch[k];r.out+=pre+(last?'└── ':'├── ')+(c.t==='d'?col('B')+k+col('0'):(c.mode&0o100)?col('G')+k+col('0'):k)+'\n';if(c.t==='d'){dirs++;walk(c,pre+(last?'    ':'│   '))}else files++})};walk(n,'');r.out+='\n'+dirs+' director'+(dirs===1?'y':'ies')+', '+files+' file'+(files===1?'':'s')+'\n';return 0},
  du(a,_,r){const{f,rest}=flags(a);const tot=n=>n.t==='f'?Math.max(4,Math.ceil(size(n)/1024)*4):4+Object.values(n.ch).reduce((s,c)=>s+tot(c),0);(rest.length?rest:['.']).forEach(p=>{const n=get(p);if(!n){r.err+="du: cannot access '"+p+"': No such file or directory\n";return}const k=tot(n);r.out+=(f.h?k+'K':String(k))+'\t'+p+'\n'});return 0},
  df(_,__,r){r.out+='Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        20G   14G  5.8G  71% /\n';return 0},
  diff(a,_,r){const[x,y]=a.filter(s=>!s.startsWith('-'));const nx=get(x),ny=get(y);if(!nx||!ny){r.err+='diff: '+(nx?y:x)+': No such file or directory\n';return 2}const A=lines(nx.data),B=lines(ny.data);if(nx.data===ny.data)return 0;
   const m=A.length,n=B.length,L=Array.from({length:m+1},()=>new Array(n+1).fill(0));for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
   let i=0,j=0;while(i<m||j<n){if(i<m&&j<n&&A[i]===B[j]){i++;j++}else if(i<m&&(j>=n||L[i+1][j]>=L[i][j+1])){r.out+=col('R')+'< '+A[i]+col('0')+'\n';i++}else{r.out+=col('G')+'> '+B[j]+col('0')+'\n';j++}}return 1},
  tee(a,input,r){const{f,rest}=flags(a);rest.forEach(p=>writeFile(p,input,!!f.a,r));r.out+=input;return 0},
  xargs(a,input,r){const items=input.split(/\s+/).filter(Boolean);const cmd=a.length?a:['echo'];if(!items.length)return 0;const sub=run(cmd.map(q).join(' ')+' '+items.map(q).join(' '),'',{sub:1});r.out+=sub.out;r.err+=sub.err;return sub.code},
  seq(a,_,r){let lo=1,hi=+a[0];if(a.length>1){lo=+a[0];hi=+a[1]}for(let i=lo;i<=hi&&i-lo<1000;i++)r.out+=i+'\n';return 0},
  expr(a,_,r){const[x,op,y]=a;const X=+x,Y=+y;const v=op==='+'?X+Y:op==='-'?X-Y:op==='*'||op==='\\*'?X*Y:op==='/'?Math.trunc(X/Y):op==='%'?X%Y:NaN;r.out+=v+'\n';return v===0?1:0},
  basename(a){return out(String(a[0]||'').replace(/\/$/,'').split('/').pop().replace(a[1]||'\0',''))},
  dirname(a){const p=String(a[0]||'');const i=p.replace(/\/$/,'').lastIndexOf('/');return out(i<0?'.':i===0?'/':p.slice(0,i))},
  file(a,_,r){a.forEach(p=>{const n=get(p);r.out+=p+': '+(!n?'cannot open':n.t==='d'?'directory':n.data.startsWith('#!')?'Bourne-Again shell script, ASCII text executable':n.data===''?'empty':'ASCII text')+'\n'});return 0},
  bash(a,input,r){if(!a.length){r.err+='bash: interactive shells are not available here; run a script: bash file.sh\n';return 1}const n=get(a[0]);if(!n){r.err+='bash: '+a[0]+': No such file or directory\n';return 127}return runScript(n,a[0],a.slice(1),input,r)},
  sh(a,input,r){return CMD.bash(a,input,r)},
  source(a,input,r){const n=get(a[0]||'');if(!n){r.err+='bash: '+a[0]+': No such file or directory\n';return 1}const sub=run(n.data,input,{sub:1,script:1});r.out+=sub.out;r.err+=sub.err;return sub.code},
  '.':function(a,input,r){return CMD.source(a,input,r)},
  nano(a,_,r){r.err+='nano: full-screen editors are not available in Term.Micro. Write files with echo "text" > file or cat > file.\n';return 1},vim(a,i,r){return CMD.nano(a,i,r)},vi(a,i,r){return CMD.nano(a,i,r)},
  sudo(a,_,r){r.err+='learner is not in the sudoers file. This incident will be reported.\n';return 1},
  ln(a,_,r){r.err+='ln: links are not available in Term.Micro\n';return 1},
  stat(a,_,r){a.forEach(p=>{const n=get(p);if(!n){r.err+="stat: cannot statx '"+p+"': No such file or directory\n";return}r.out+='  File: '+p+'\n  Size: '+size(n)+'\t'+(n.t==='d'?'directory':'regular file')+'\nAccess: ('+(n.mode&0o777).toString(8).padStart(4,'0')+'/'+perm(n)+')  Uid: ( 1000/ learner)\n'});return 0},
 };
 function out(s){return {__o:s}}
 // wrap commands that return out()
 Object.keys(CMD).forEach(k=>{const f=CMD[k];CMD[k]=function(a,i,r,p){const v=f(a,i,r,p);if(v&&v.__o!=null){r.out+=v.__o+'\n';return 0}return v}});
 sh.exec=function(line){const t=line.trim();if(t)sh.hist.push(t);const r=run(line,'',{});if(!r.exited)sh.last=r.code;return r};
 sh.complete=function(word,first){
  if(first&&!word.includes('/'))return Object.keys(CMD).filter(c=>c.startsWith(word)&&/^\w/.test(c)).sort();
  const i=word.lastIndexOf('/');const dir=i<0?'.':word.slice(0,i+1)||'/';const base=i<0?word:word.slice(i+1);const n=get(dir==='.'?sh.cwd:dir.replace(/^~/,HOME));if(!n||n.t!=='d')return[];
  return Object.keys(n.ch).filter(k=>k.startsWith(base)&&(base[0]==='.'||k[0]!=='.')).sort().map(k=>(i<0?'':word.slice(0,i+1))+k+(n.ch[k].t==='d'?'/':''))};
 sh.commands=()=>Object.keys(CMD);
 return sh;
}
/* ---------- terminal widget ---------- */
function ansi(s){let o='',open=false;const parts=s.split(/\x1b([BGRM0])/);for(let i=0;i<parts.length;i++){if(i%2===0){o+=esc(parts[i]);continue}const c=parts[i];if(open){o+='</span>';open=false}if(c!=='0'){o+='<span class="tm-'+c+'">';open=true}}if(open)o+='</span>';return o}
function Term(el,opt){
 opt=opt||{};
 el.innerHTML='<div class="tm"><div class="tm-bar"><i></i><i></i><i></i><span class="tm-title"></span></div><div class="tm-scr" tabindex="-1"><div class="tm-out"></div><div class="tm-line"><span class="tm-ps"></span><input class="tm-in" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Command"></div></div></div>';
 const scr=el.querySelector('.tm-scr'),outEl=el.querySelector('.tm-out'),inp=el.querySelector('.tm-in'),ps=el.querySelector('.tm-ps'),title=el.querySelector('.tm-title');
 const W={sh:null,busy:false,hp:-1};
 const prompt=()=>'<span class="tm-u">'+USER+'@'+HOST+'</span>:<span class="tm-p">'+esc(W.sh.short())+'</span>$ ';
 W.update=()=>{ps.innerHTML=prompt();title.textContent=USER+'@'+HOST+': '+W.sh.short()};
 W.print=(html)=>{outEl.insertAdjacentHTML('beforeend',html);scr.scrollTop=scr.scrollHeight};
 W.echoCmd=(cmd)=>W.print('<div class="tm-cmdl">'+prompt()+'<span class="tm-c">'+esc(cmd)+'</span></div>');
 W.result=(r)=>{const ps=r.parts&&r.parts.length?r.parts:[['o',r.out],['e',r.err]];let html='';ps.forEach(([k,t])=>{if(k==='c'){outEl.innerHTML='';html='';return}if(!t)return;html+='<span class="tm-'+(k==='e'?'e':'o')+'">'+ansi(t)+'</span>'});if(html)W.print('<div class="tm-res">'+html.replace(/\n(<\/span>)$/,'$1')+'</div>');W.update();if(opt.onRun)opt.onRun(r)};
 W.run=(cmd)=>{W.echoCmd(cmd);const r=W.sh.exec(cmd);if(r.exited){W.print('<div class="tm-o tm-dim">logout (the terminal stays open here)</div>')}W.result(r);return r};
 W.reset=(seed)=>{W.sh=Shell(seed);outEl.innerHTML='';W.update()};
 W.clearOut=()=>{outEl.innerHTML=''};
 W.focus=()=>{try{inp.focus({preventScroll:true})}catch(e){}};
 scr.addEventListener('click',()=>{if(!window.getSelection().toString())W.focus()});
 inp.addEventListener('keydown',e=>{
  if(W.busy){e.preventDefault();return}
  if(e.key==='Enter'){const v=inp.value;inp.value='';W.hp=-1;W.run(v);e.preventDefault()}
  else if(e.key==='ArrowUp'){const h=W.sh.hist;if(!h.length)return;W.hp=W.hp<0?h.length-1:Math.max(0,W.hp-1);inp.value=h[W.hp];e.preventDefault()}
  else if(e.key==='ArrowDown'){const h=W.sh.hist;if(W.hp<0)return;W.hp++;if(W.hp>=h.length){W.hp=-1;inp.value=''}else inp.value=h[W.hp];e.preventDefault()}
  else if(e.key==='Tab'){e.preventDefault();const v=inp.value,pos=inp.selectionStart;const before=v.slice(0,pos);const m=/(\S*)$/.exec(before);const word=m[1];const first=!before.slice(0,before.length-word.length).trim();const c=W.sh.complete(word,first);
   if(c.length===1){const add=c[0]+(c[0].endsWith('/')?'':' ');inp.value=before.slice(0,before.length-word.length)+add+v.slice(pos)}
   else if(c.length>1){let p=c[0];c.forEach(x=>{while(!x.startsWith(p))p=p.slice(0,-1)});if(p.length>word.length)inp.value=before.slice(0,before.length-word.length)+p+v.slice(pos);else{W.echoCmd(v);W.print('<div class="tm-o">'+esc(c.map(x=>x.split('/').filter(Boolean).pop()+(x.endsWith('/')?'/':'')).join('  '))+'</div>')}}}
  else if(e.key==='l'&&e.ctrlKey){outEl.innerHTML='';e.preventDefault()}
  else if(e.key==='c'&&e.ctrlKey&&!window.getSelection().toString()){W.echoCmd(inp.value+'^C');inp.value='';e.preventDefault()}
 });
 W.inp=inp;W.scr=scr;
 return W;
}
/* ---------- lesson scene ---------- */
const SCENES=new Set();
function Scene(el){
 const host=document.createElement('div');host.className='en-term';el.innerHTML='';el.appendChild(host);
 const W=Term(host);
 const api={playing:false,l:null,k:0,timer:null,token:0};
 function stop(){clearTimeout(api.timer);api.token++;api.playing=false;W.busy=false}
 function typeCmds(cmds,done){const tok=++api.token;api.playing=true;W.busy=true;let ci=0;
  const nextCmd=()=>{if(tok!==api.token)return;if(ci>=cmds.length){api.playing=false;W.busy=false;if(done)done();return}const cmd=cmds[ci++];let j=0;
   const tick=()=>{if(tok!==api.token)return;if(api.paused){api.timer=setTimeout(tick,120);return}W.inp.value=cmd.slice(0,++j);if(j<cmd.length)api.timer=setTimeout(tick,cmd.length>40?18:34);else api.timer=setTimeout(()=>{if(tok!==api.token)return;W.inp.value='';W.run(cmd);api.timer=setTimeout(nextCmd,520)},260)};
   tick()};
  nextCmd()}
 api.load=function(l){api.l=l};
 api.show=function(k,anim){stop();api.k=k;const l=api.l;W.reset(l.seed);
  // earlier steps: replay instantly (their commands and output stay on screen, so the context is visible)
  for(let i=0;i<k;i++){(l.steps[i].pre||[]).forEach(c=>W.sh.exec(c));(l.steps[i].cmds||[]).forEach(c=>W.run(c))}
  (l.steps[k].pre||[]).forEach(c=>W.sh.exec(c));W.update();
  if(k>0)W.print('<div class="tm-sep"></div>');
  const cmds=l.steps[k].cmds||[];
  if(anim&&cmds.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)typeCmds(cmds);else cmds.forEach(c=>W.run(c));
 };
 api.replay=function(){api.paused=false;api.show(api.k,true)};
 api.pause=function(p){if(!api.playing&&!api.paused)return;api.paused=!api.paused;api.playing=!api.paused};
 api.redraw=function(){};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused},set(v){api._pl=v}});
 api.term=W;
 return api;
}
function computeStates(l){return l.steps.map(()=>({m:{}}))}
function conv(){}
/* ---------- lab ---------- */
function lab(box,C){
 const seed=C.seed;
 box.innerHTML='<div class="en-lab"><div class="card en-labterm"></div><div class="card en-side"><div class="eyebrow">'+C.t('lab_try')+'</div><div class="en-chips"></div><div class="en-actions"><button class="btn small ghost" type="button" data-r="1">'+C.t('lab_reset')+'</button></div><div class="eyebrow" style="margin-top:14px">'+C.t('lab_files')+'</div><pre class="en-tree"></pre></div></div>';
 const W=Term(box.querySelector('.en-labterm'),{onRun:()=>tree()});
 const tree=()=>{const n=W.sh.get('~');const lines=[];const walk=(n,pre)=>{const ks=Object.keys(n.ch).filter(k=>k[0]!=='.').sort();ks.forEach((k,i)=>{const last=i===ks.length-1,c=n.ch[k];lines.push(pre+(last?'└ ':'├ ')+'<span class="'+(c.t==='d'?'tm-B':(c.mode&0o100)?'tm-G':'')+'">'+esc(k)+(c.t==='d'?'/':'')+'</span>');if(c.t==='d')walk(c,pre+(last?'  ':'│ '))})};lines.push('<span class="tm-B">~</span>');walk(n,'');box.querySelector('.en-tree').innerHTML=lines.join('\n')};
 const reset=()=>{W.reset(seed);W.print('<div class="tm-o tm-dim">'+esc(C.t('lab_hello'))+'</div>');tree()};
 reset();
 box.querySelector('[data-r]').onclick=()=>{reset();W.focus()};
 box.querySelector('.en-chips').innerHTML=C.chips.map(c=>'<button type="button" class="en-chip" title="'+esc(C.L(c[1]))+'">'+esc(c[0])+'</button>').join('');
 box.querySelectorAll('.en-chip').forEach(b=>b.onclick=()=>{W.inp.value=b.textContent;W.focus()});
 return {redraw(){},replay(){},pause(){},playing:false};
}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv,lab,Shell,Term};
})();
