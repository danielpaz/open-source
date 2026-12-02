/* Ops.Micro engine: a simulated DevOps shell (docker, docker compose, git push → CI/CD pipeline, kubectl) with a live picture of
   images, containers, the pipeline and the Kubernetes cluster. Everything is simulated in the page. Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const W={images:['Images','Imagens','Imágenes'],containers:['Containers','Contêineres','Contenedores'],none:['none yet','nenhum ainda','ninguno todavía'],pipeline:['Pipeline','Pipeline','Pipeline'],
 cluster:['Cluster','Cluster','Clúster'],desired:['desired','desejado','deseado'],ready:['ready','prontos','listos'],down:['DOWN','FORA','CAÍDO'],svc:['Service','Service','Service'],
 files:['Files','Arquivos','Archivos'],term:['Terminal','Terminal','Terminal'],hint:['Click the terminal and type: help','Clique no terminal e digite: help','Haz clic en la terminal y escribe: help'],
 env:['Environments','Ambientes','Entornos'],vol:['Volumes','Volumes','Volúmenes'],traffic:['traffic','tráfego','tráfico'],cpu:['CPU','CPU','CPU']};
const L=k=>T(W[k]);
/* ---------- the simulator ---------- */
const clone=o=>JSON.parse(JSON.stringify(o));
function Sim(files){
 const S={files:clone(files||{}),images:{},containers:[],vols:{},nodes:[{n:'node-1',up:1},{n:'node-2',up:1},{n:'node-3',up:1}],deps:{},pods:[],svcs:{},pipe:null,envs:{},seq:0,cid:0,testsFail:false,head:'a1b2c3d',hist:{},load:0};
 const out=[];const say=(...a)=>out.push(a.join(' '));
 const parseYaml=t=>{const g=(k,d)=>{const m=t.match(new RegExp('^\\s*'+k+':\\s*["\']?([^"\'\\n#]+)','m'));return m?m[1].trim():d};
  return{kind:g('kind',''),name:g('name','web'),replicas:+g('replicas',1),image:g('image','web:1.0'),port:+g('containerPort',g('port',80)),svc:/kind:\s*Service/.test(t)}};
 const imgOf=r=>{const k=r.includes(':')?r:r+':latest';return S.images[k]?k:null};
 const fakeId=()=>(S.cid++,(Math.abs(Math.sin(S.cid*99.7)*1e9)>>>0).toString(16).padEnd(8,'0').slice(0,8)+'f'+S.cid);
 function podName(d){S.seq++;return d+'-'+(S.seq*7919%46656).toString(36).padStart(3,'0')+'x'+S.seq}
 function freeNode(){const up=S.nodes.filter(n=>n.up);if(!up.length)return null;up.sort((a,b)=>S.pods.filter(p=>p.node===a.n&&p.ph!=='Terminating').length-S.pods.filter(p=>p.node===b.n&&p.ph!=='Terminating').length);return up[0].n}
 const crashy=img=>/bad|broken|crash/.test(img);
 /* one tick of the Kubernetes controllers and of the pipeline */
 function tick(){let ch=false;
  S.pods.forEach(p=>{if(p.ph==='Terminating'){p.t--;ch=true}else if(p.ph==='Pending'){p.ph='ContainerCreating';ch=true}else if(p.ph==='ContainerCreating'){p.ph=crashy(p.img)?'CrashLoopBackOff':'Running';ch=true}});
  const before=S.pods.length;S.pods=S.pods.filter(p=>!(p.ph==='Terminating'&&p.t<=0));if(S.pods.length!==before)ch=true;
  S.pods.forEach(p=>{const nd=S.nodes.find(n=>n.n===p.node);if(nd&&!nd.up&&p.ph!=='Terminating'){p.ph='Terminating';p.t=1;ch=true}});
  for(const[name,d]of Object.entries(S.deps)){const live=S.pods.filter(p=>p.dep===name&&p.ph!=='Terminating');const nw=live.filter(p=>p.img===d.image),old=live.filter(p=>p.img!==d.image);
   const nr=nw.filter(p=>p.ph==='Running').length;
   if(nw.length<d.replicas&&live.length<d.replicas+1){const node=freeNode();if(node){S.pods.push({name:podName(name),dep:name,img:d.image,node,ph:'Pending',t:0});ch=true;continue}}
   if(old.length&&nr>0&&nr+old.length>d.replicas){const o=old[old.length-1];o.ph='Terminating';o.t=1;ch=true;continue}
   if(old.length&&nw.length>=d.replicas&&nr>=d.replicas){old.forEach(o=>{o.ph='Terminating';o.t=1});ch=true;continue}
   if(nw.length>d.replicas){const x=nw[nw.length-1];x.ph='Terminating';x.t=1;ch=true}}
  if(S.pipe&&S.pipe.i<S.pipe.st.length){const st=S.pipe.st[S.pipe.i];
   if(st.s==='queued'){st.s='running';ch=true}
   else if(st.s==='running'){const fail=(st.n==='test'&&S.testsFail)||(st.n==='deploy'&&S.pipe.manual&&!S.pipe.approved);
    if(st.n==='deploy'&&S.pipe.manual&&!S.pipe.approved){st.s='waiting';ch=true}
    else{st.s=fail?'failed':'passed';ch=true;
     if(!fail&&st.n==='build'){const tag=S.pipe.app+':'+S.pipe.sha;S.images[tag]={layers:4,size:'128MB'};}
     if(!fail&&st.n==='deploy'){const tag=S.pipe.app+':'+S.pipe.sha;const env=S.pipe.env||'production';S.envs[env]=tag;if(S.deps[S.pipe.app]&&env==='production'){S.hist[S.pipe.app]=(S.hist[S.pipe.app]||[]).concat(S.deps[S.pipe.app].image);S.deps[S.pipe.app].image=tag}}
     if(fail){S.pipe.i=S.pipe.st.length;S.pipe.res='failed'}else{S.pipe.i++;if(S.pipe.i>=S.pipe.st.length)S.pipe.res='passed'}}}
   else if(st.s==='waiting'&&S.pipe.approved){st.s='running';ch=true}}
  return ch}
 function settle(){for(let i=0;i<80&&tick();i++);}
 /* commands */
 const C={};
 C.help=()=>say('docker build/run/ps/images/stop/rm/logs/push · docker compose up/ps/down · curl localhost:PORT · git push · ci status · ci approve\nkubectl get nodes|pods|deployments|services · kubectl apply -f FILE · kubectl scale deployment NAME --replicas=N\nkubectl delete pod NAME · kubectl set image deployment/NAME NAME=IMAGE · kubectl rollout status|undo deployment/NAME · kubectl top pods\nnode fail NAME · node up NAME · ls · cat FILE · clear');
 C.ls=()=>say(Object.keys(S.files).join('  ')||'');
 C.cat=a=>{const f=S.files[a[0]];if(f==null)say('cat: '+a[0]+': No such file');else say(f)};
 C.echo=a=>say(a.join(' '));
 C.clear=()=>{out.push('\f')};
 C.docker=a=>{const sub=a[0];
  if(sub==='build'){const ti=a.indexOf('-t');const tag=ti>=0?a[ti+1]:'app:latest';const full=tag.includes(':')?tag:tag+':latest';const df=S.files.Dockerfile;if(!df){say('ERROR: failed to read Dockerfile: no such file');return}
   const lines=df.split('\n').filter(l=>/^\s*[A-Z]+\s/.test(l));lines.forEach((l,i)=>say('['+(i+1)+'/'+lines.length+'] '+l.trim()));const mb=(60+lines.length*17)+'MB';S.images[full]={layers:lines.length,size:mb};say('Successfully tagged '+full);return}
  if(sub==='images'){say('REPOSITORY:TAG'.padEnd(26)+'LAYERS  SIZE');for(const[k,v]of Object.entries(S.images))say(k.padEnd(26)+String(v.layers).padEnd(8)+v.size);return}
  if(sub==='run'){let name=null,port=null,det=false,env=[],vol=null,img=null;for(let i=1;i<a.length;i++){const x=a[i];if(x==='-d')det=true;else if(x==='--name')name=a[++i];else if(x==='-p')port=a[++i];else if(x==='-e')env.push(a[++i]);else if(x==='-v')vol=a[++i];else if(x==='--rm'){}else if(!img)img=x}
   if(!img){say('docker: "run" requires an image');return}const k=imgOf(img);if(!k){if(/hello-world/.test(img)){S.images['hello-world:latest']={layers:1,size:'13kB'};}else if(/^(nginx|postgres|redis|python|node|alpine|ubuntu|mysql|httpd)(:|$)/.test(img)){const t=img.includes(':')?img:img+':latest';say("Unable to find image '"+t+"' locally");say(t.split(':')[1]+': Pulling from library/'+t.split(':')[0]);say('Status: Downloaded newer image for '+t);S.images[t]={layers:5,size:'142MB'};}else{say("Unable to find image '"+img+"' locally");say('docker: Error: pull access denied for '+img.split(':')[0]);return}}
   const key=imgOf(img);if(key.startsWith('hello-world')){say('Hello from Docker!\nThis message shows that your installation appears to be working correctly.');S.containers.push({id:fakeId(),name:name||'eager_hopper',img:key,st:'exited',port:null,env});return}
   if(name&&S.containers.some(c=>c.name===name)){say('docker: Error: the container name "/'+name+'" is already in use');return}
   const c={id:fakeId(),name:name||('c'+S.cid),img:key,st:crashy(key)?'exited':'running',port,env,vol,logs:[]};
   if(vol){const vn=vol.split(':')[0];S.vols[vn]=S.vols[vn]||{files:0}}
   c.logs.push(crashy(key)?'Error: cannot start: missing configuration':'Server listening on port '+(port?port.split(':')[1]:'80'));S.containers.push(c);say(det?c.id:c.logs[0]);return}
  if(sub==='ps'){const all=a.includes('-a');say('CONTAINER ID  '+'IMAGE'.padEnd(20)+'STATUS    PORTS      NAMES');S.containers.filter(c=>all||c.st==='running').forEach(c=>say(c.id+'    '+c.img.padEnd(20)+c.st.padEnd(10)+(c.port?c.port.split(':')[0]+'→'+c.port.split(':')[1]:'').padEnd(11)+c.name));return}
  if(sub==='stop'||sub==='rm'){const c=S.containers.find(c=>c.name===a[1]||c.id===a[1]);if(!c){say('Error: No such container: '+a[1]);return}
   if(sub==='stop'){c.st='exited';say(c.name)}else{if(c.st==='running'){say('Error: cannot remove a running container. Stop it first.');return}S.containers=S.containers.filter(x=>x!==c);say(c.name)}return}
  if(sub==='logs'){const c=S.containers.find(c=>c.name===a[1]);if(!c){say('Error: No such container: '+a[1]);return}(c.logs||[]).forEach(l=>say(l));return}
  if(sub==='push'||sub==='pull'){const k=imgOf(a[1])||a[1];if(sub==='push'&&!S.images[k]){say('An image does not exist locally with the tag: '+a[1]);return}if(sub==='pull')S.images[k.includes(':')?k:k+':latest']={layers:5,size:'142MB'};say((sub==='push'?'Pushed ':'Pulled ')+k+' ('+(sub==='push'?'registry.example.com':'Docker Hub')+')');return}
  if(sub==='volume'){if(a[1]==='create'){S.vols[a[2]]={files:0};say(a[2])}else{say('DRIVER    VOLUME NAME');Object.keys(S.vols).forEach(v=>say('local     '+v))}return}
  if(sub==='compose'){const f=S.files['compose.yaml']||'';const svcs=[...((f.split(/^services:/m)[1]||'').split(/^\S/m)[0]).matchAll(/^  ([a-z][\w-]*):\s*$/gm)].map(m=>m[1]);
   if(a[1]==='up'){svcs.forEach(n=>{const blk=f.split(new RegExp('^  '+n+':','m'))[1]||'';const im=(blk.match(/image:\s*([^\s]+)/)||[])[1]||(n+':latest');const pt=(blk.match(/"?(\d+:\d+)"?/)||[])[1]||null;
     if(!S.images[im.includes(':')?im:im+':latest'])S.images[im.includes(':')?im:im+':latest']={layers:5,size:'110MB'};if(!S.containers.some(c=>c.name===n))S.containers.push({id:fakeId(),name:n,img:im.includes(':')?im:im+':latest',st:'running',port:pt,env:[],logs:[n+' started']});say(' ✔ Container '+n+'  Started')});return}
   if(a[1]==='down'){S.containers=S.containers.filter(c=>!svcs.includes(c.name));say(' ✔ Removed '+svcs.length+' containers and the network');return}
   if(a[1]==='ps'){S.containers.filter(c=>svcs.includes(c.name)).forEach(c=>say(c.name.padEnd(10)+c.img.padEnd(18)+c.st));return}}
  say('docker: unknown command "'+(sub||'')+'"')};
 C.curl=a=>{const m=(a[0]||'').match(/localhost:(\d+)(\/\S*)?/);if(!m){say('curl: (6) Could not resolve host');return}const c=S.containers.find(c=>c.st==='running'&&c.port&&c.port.split(':')[0]===m[1]);
  if(!c){say('curl: (7) Failed to connect to localhost port '+m[1]+': Connection refused');return}say(m[2]==='/health'?'{"status":"ok"}':'<h1>Hello from '+c.img+'</h1>')};
 C.git=a=>{if(a[0]!=='push'){say('git: try "git push"');return}const yml=S.files['.github/workflows/ci.yml']||S.files['ci.yml'];if(!yml){say('Everything up-to-date (no CI workflow found)');return}
  const sha=(S.head=(parseInt(S.head,16)+0x1f3a9).toString(16).slice(-7));const jobs=[...((yml.split(/^jobs:/m)[1]||'').split(/^\S/m)[0]).matchAll(/^  ([a-z][\w-]*):\s*$/gm)].map(m=>m[1]);
  S.pipe={app:(yml.match(/app:\s*([\w-]+)/)||[])[1]||'web',sha,st:jobs.map(n=>({n,s:'queued'})),i:0,manual:/environment:\s*production[\s\S]*approval|manual: true/.test(yml),env:(yml.match(/environment:\s*(\w+)/)||[])[1]||'production',approved:false};
  say('To github.com:cafe/'+S.pipe.app+'.git\n   '+sha+'  main -> main\nCI: pipeline started for commit '+sha)};
 C.ci=a=>{if(!S.pipe){say('no pipeline yet: git push');return}if(a[0]==='approve'){S.pipe.approved=true;say('Deployment to production approved.');return}
  S.pipe.st.forEach(s=>say(s.n.padEnd(10)+s.s));if(S.pipe.res)say('pipeline '+S.pipe.res)};
 C.node=a=>{const n=S.nodes.find(x=>x.n===a[1]);if(!n){say('no such node: '+a[1]);return}n.up=a[0]!=='fail';say(n.n+(n.up?' is back online':' stopped responding (simulated failure)'))};
 C.tests=a=>{S.testsFail=a[0]==='break';say(S.testsFail?'A bug was introduced: 1 test will fail.':'Bug fixed: tests pass again.')};
 C.load=a=>{S.load=+a[0]||0;say('Simulated traffic: '+S.load+' requests/s')};
 C.kubectl=a=>{const v=a[0];
  if(v==='get'){const r=a[1]||'';
   if(/^no/.test(r)){say('NAME     STATUS    PODS');S.nodes.forEach(n=>say(n.n.padEnd(9)+(n.up?'Ready':'NotReady').padEnd(10)+S.pods.filter(p=>p.node===n.n).length));return}
   if(/^po/.test(r)){if(!S.pods.length){say('No resources found in default namespace.');return}say('NAME'.padEnd(18)+'STATUS'.padEnd(19)+'NODE    IMAGE');S.pods.forEach(p=>say(p.name.padEnd(18)+p.ph.padEnd(19)+p.node.padEnd(8)+p.img));return}
   if(/^dep/.test(r)){say('NAME    READY   IMAGE');for(const[n,d]of Object.entries(S.deps)){const rd=S.pods.filter(p=>p.dep===n&&p.ph==='Running'&&p.img===d.image).length;say(n.padEnd(8)+(rd+'/'+d.replicas).padEnd(8)+d.image)}return}
   if(/^s(vc|erv)/.test(r)){say('NAME    PORT   ENDPOINTS');for(const[n,s]of Object.entries(S.svcs))say(n.padEnd(8)+String(s.port).padEnd(7)+S.pods.filter(p=>p.dep===s.sel&&p.ph==='Running').length+' pods');return}
   say('error: the server doesn\'t have a resource type "'+r+'"');return}
  if(v==='apply'){const f=S.files[a[2]];if(f==null){say('error: the path "'+a[2]+'" does not exist');return}const y=parseYaml(f);
   if(/kind:\s*Deployment/.test(f)){const ex=!!S.deps[y.name];if(ex&&S.deps[y.name].image!==y.image)S.hist[y.name]=(S.hist[y.name]||[]).concat(S.deps[y.name].image);S.deps[y.name]={replicas:y.replicas,image:y.image,port:y.port};if(!S.images[y.image])S.images[y.image]={layers:4,size:'120MB'};say('deployment.apps/'+y.name+(ex?' configured':' created'))}
   if(y.svc){const ex=!!S.svcs[y.name];S.svcs[y.name]={port:y.port,sel:y.name};say('service/'+y.name+(ex?' unchanged':' created'))}return}
  if(v==='scale'){const n=(a[1]==='deployment'?a[2]:(a[1]||'').split('/')[1]);const m=a.join(' ').match(/--replicas=(\d+)/);if(!S.deps[n]||!m){say('error: deployment not found');return}S.deps[n].replicas=+m[1];say('deployment.apps/'+n+' scaled');return}
  if(v==='delete'&&a[1]==='pod'){const p=S.pods.find(p=>p.name===a[2]||(a[2]==='first'&&p.ph==='Running'));if(!p){say('Error: pods "'+a[2]+'" not found');return}p.ph='Terminating';p.t=1;say('pod "'+p.name+'" deleted');return}
  if(v==='set'&&a[1]==='image'){const n=(a[2]||'').split('/')[1];const im=(a[3]||'').split('=')[1];if(!S.deps[n]||!im){say('error: usage kubectl set image deployment/NAME NAME=IMAGE');return}if(S.deps[n].image!==im)S.hist[n]=(S.hist[n]||[]).concat(S.deps[n].image);S.deps[n].image=im;if(!S.images[im])S.images[im]={layers:4,size:'121MB'};say('deployment.apps/'+n+' image updated');return}
  if(v==='rollout'){const n=(a[2]||'').split('/')[1];const d=S.deps[n];if(!d){say('error: deployment not found');return}
   if(a[1]==='undo'){const h=S.hist[n]||[];if(!h.length){say('error: no rollout history found');return}d.image=h.pop();say('deployment.apps/'+n+' rolled back');return}
   const rd=S.pods.filter(p=>p.dep===n&&p.ph==='Running'&&p.img===d.image).length;const crash=S.pods.some(p=>p.dep===n&&p.ph==='CrashLoopBackOff');
   say(rd>=d.replicas?'deployment "'+n+'" successfully rolled out':crash?'Waiting for rollout: 0 of '+d.replicas+' new pods are ready (CrashLoopBackOff)':'Waiting for rollout to finish: '+rd+' of '+d.replicas+' updated replicas are available...');return}
  if(v==='top'){say('NAME'.padEnd(18)+'CPU   MEMORY');const run=S.pods.filter(p=>p.ph==='Running');run.forEach((p,i)=>say(p.name.padEnd(18)+(Math.round((S.load||100)/Math.max(run.length,1))+((i*37)%9))+'m'.padEnd(4)+' '+(64+i*3)+'Mi'));return}
  if(v==='logs'){const q=a[1]||'';const p=S.pods.find(p=>p.name===q)||S.pods.find(p=>q&&(p.img.includes(q.replace(/^web-/,''))||p.name.startsWith(q)))||S.pods[0];if(!p){say('No pods');return}say(p.ph==='CrashLoopBackOff'?'Error: DATABASE_URL is not set. Exiting.':'GET / 200 3ms\nGET /health 200 1ms');return}
  say('kubectl: unknown command "'+(v||'')+'"')};
 function exec(line){out.length=0;const a=(line.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(x=>x.replace(/^["']|["']$/g,''));if(!a.length)return[];const f=C[a[0]];if(!f)say(a[0]+': command not found (try: help)');else f(a.slice(1));return out.slice()}
 return{S,exec,tick,settle}}
/* ---------- picture ---------- */
const PH={Running:'ok',Pending:'pend',ContainerCreating:'pend',Terminating:'gone',CrashLoopBackOff:'bad'};
function viz(S,scene){let h='';const sc=scene||'auto';
 const showD=sc==='docker'||sc==='all'||(sc==='auto'&&(Object.keys(S.images).length||S.containers.length)&&!Object.keys(S.deps).length);
 const showK=sc==='k8s'||sc==='all'||(sc==='auto'&&Object.keys(S.deps).length);const showC=sc==='ci'||sc==='all'||(sc==='auto'&&S.pipe);
 if(showC&&S.pipe){h+='<div class="ops-sec"><small>'+L('pipeline')+' · '+esc(S.pipe.app)+'@'+esc(S.pipe.sha)+'</small><div class="ops-pipe">'+S.pipe.st.map(s=>'<span class="ops-stage '+s.s+'">'+esc(s.n)+'<i>'+esc(s.s)+'</i></span>').join('<b>›</b>')+'</div>'+
  (Object.keys(S.envs).length?'<div class="ops-envs"><small>'+L('env')+'</small>'+Object.entries(S.envs).map(([e,t])=>'<span>'+esc(e)+': <code>'+esc(t)+'</code></span>').join('')+'</div>':'')+'</div>'}
 if(showD){h+='<div class="ops-sec"><small>'+L('images')+'</small><div class="ops-row">'+(Object.keys(S.images).length?Object.entries(S.images).map(([k,v])=>'<span class="ops-img"><b>'+esc(k)+'</b><i>'+v.layers+' layers · '+v.size+'</i><span class="ops-layers">'+'<em></em>'.repeat(Math.min(v.layers,8))+'</span></span>').join(''):'<em class="ops-none">'+L('none')+'</em>')+'</div></div>';
  h+='<div class="ops-sec"><small>'+L('containers')+'</small><div class="ops-row">'+(S.containers.length?S.containers.map(c=>'<span class="ops-ctr '+(c.st==='running'?'ok':'off')+'"><b>'+esc(c.name)+'</b><i>'+esc(c.img)+'</i><i>'+esc(c.st)+(c.port?' · :'+esc(c.port.split(':')[0])+'→'+esc(c.port.split(':')[1]):'')+'</i>'+(c.vol?'<i>⛁ '+esc(c.vol)+'</i>':'')+(c.env&&c.env.length?'<i>env: '+esc(c.env.map(e=>e.split('=')[0]).join(', '))+'</i>':'')+'</span>').join(''):'<em class="ops-none">'+L('none')+'</em>')+'</div></div>'}
 if(showK){h+='<div class="ops-sec"><small>'+L('cluster')+'</small>';
  for(const[n,d]of Object.entries(S.deps)){const rd=S.pods.filter(p=>p.dep===n&&p.ph==='Running'&&p.img===d.image).length;h+='<div class="ops-dep"><b>deployment/'+esc(n)+'</b> <code>'+esc(d.image)+'</code> <span>'+L('desired')+' '+d.replicas+' · '+L('ready')+' '+rd+'</span></div>'}
  for(const[n,s]of Object.entries(S.svcs)){const eps=S.pods.filter(p=>p.dep===s.sel&&p.ph==='Running').length;h+='<div class="ops-svc">⇄ '+L('svc')+' <b>'+esc(n)+'</b> :'+s.port+' → '+eps+' pods'+(S.load?' · '+S.load+' req/s':'')+'</div>'}
  h+='<div class="ops-nodes">'+S.nodes.map(nd=>'<div class="ops-node'+(nd.up?'':' down')+'"><small>'+esc(nd.n)+(nd.up?'':' · '+L('down'))+'</small>'+S.pods.filter(p=>p.node===nd.n).map(p=>'<span class="ops-pod '+PH[p.ph]+'" title="'+esc(p.ph)+'"><b>'+esc(p.name)+'</b><i>'+esc(p.img.split(':')[1]||p.img)+' · '+esc(p.ph)+'</i></span>').join('')+'</div>').join('')+'</div></div>'}
 if(!h)h='<div class="ops-sec ops-empty">'+L('hint')+'</div>';
 return h}
function fileView(S,name){const f=S.files[name];if(f==null)return'';return '<div class="ops-file"><small>'+esc(name)+'</small><pre>'+esc(f).replace(/^(\s*)([A-Z]{2,}\b|[a-zA-Z_-]+:)/gm,'$1<b>$2</b>')+'</pre></div>'}
/* ---------- states ---------- */
function computeStates(l){return l.steps.map(()=>({m:{}}))}
function Scene(el){
 el.innerHTML='<div class="ops"><div class="ops-term" tabindex="0"><div class="ops-out" aria-live="polite"></div><label class="ops-in"><span>learner@ops:~$</span><input spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="command"></label></div><div class="ops-viz"></div></div>';
 const outEl=el.querySelector('.ops-out'),inp=el.querySelector('input'),vz=el.querySelector('.ops-viz'),term=el.querySelector('.ops-term');
 const api={l:null,k:0,sim:null,timer:null,_pl:false,paused:false,scene:'auto',show_file:null,hist:[],hi:0};
 let lines=[];
 const print=(t,cls)=>{String(t).split('\n').forEach(x=>{if(x==='\f'){lines=[];return}lines.push([x,cls||''])});if(lines.length>400)lines=lines.slice(-400);outEl.innerHTML=lines.map(([x,c])=>'<div class="'+c+'">'+esc(x)+'</div>').join('');outEl.scrollTop=1e9};
 const draw=()=>{vz.innerHTML=(api.show_file?fileView(api.sim.S,api.show_file):'')+viz(api.sim.S,api.scene)};
 const run=(c,quiet)=>{print('$ '+c,'cmd');const o=api.sim.exec(c);o.forEach(x=>print(x));draw()};
 const animTicks=done=>{const step=()=>{if(api.paused){api.resume=()=>step();return}if(api.sim.tick()){draw();api.timer=setTimeout(step,420)}else{draw();done&&done()}};step()};
 inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const c=inp.value.trim();inp.value='';if(!c)return;api.stopAnim();api.hist.push(c);api.hi=api.hist.length;run(c);animTicks()}
  else if(e.key==='ArrowUp'){if(api.hi>0){api.hi--;inp.value=api.hist[api.hi]||''}e.preventDefault()}else if(e.key==='ArrowDown'){if(api.hi<api.hist.length){api.hi++;inp.value=api.hist[api.hi]||''}e.preventDefault()}});
 ['keyup','keypress'].forEach(k=>inp.addEventListener(k,e=>e.stopPropagation()));
 term.addEventListener('click',()=>inp.focus());
 api.stopAnim=()=>{clearTimeout(api.timer);if(api._pl){api._pl=false;(api.pending||[]).forEach(c=>{run(c)});api.pending=[];api.sim.settle();draw()}};
 function build(k){const lv=api.l.v||{};const sim=Sim(Object.assign({},lv.files||{}));(lv.setup||[]).forEach(c=>{sim.exec(c)});sim.settle();for(let i=0;i<k;i++){const st=api.l.steps[i];Object.assign(sim.S.files,(st.v||{}).files||{});(st.v&&st.v.cmds||[]).forEach(c=>sim.exec(c));sim.settle()}return sim}
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{clearTimeout(api.timer);api._pl=false;api.paused=false;api.k=k;const st=api.l.steps[k];const v=Object.assign({},api.l.v||{},st.v||{});
  api.sim=build(k);Object.assign(api.sim.S.files,(st.v||{}).files||{});api.scene=v.scene||'auto';api.show_file=v.file||null;lines=[];print(L('hint'),'dim');
  (v.pre||[]).forEach(c=>{api.sim.exec(c)});api.sim.settle();
  const cmds=(st.v&&st.v.cmds)||[];
  if(!anim||matchMedia('(prefers-reduced-motion: reduce)').matches||!cmds.length){cmds.forEach(c=>run(c));api.sim.settle();draw();return}
  api._pl=true;api.pending=cmds.slice();draw();
  const next=()=>{if(!api._pl)return;if(api.paused){api.resume=next;return}const c=api.pending.shift();if(c==null){api._pl=false;return}
   let i=0;const typ=()=>{if(!api._pl)return;if(api.paused){api.resume=typ;return}i++;inp.value=c.slice(0,i);if(i<c.length){api.timer=setTimeout(typ,28)}else{api.timer=setTimeout(()=>{inp.value='';run(c);animTicks(()=>{api.timer=setTimeout(next,500)})},250)}};typ()};
  api.timer=setTimeout(next,350)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.sim)draw()};
 api.lab=(files,setup)=>{api.l={steps:[{v:{}}],v:{files,setup:setup||[]}};api.sim=build(0);api.scene='all';lines=[];print(L('hint'),'dim');draw()};
 api.run=c=>{api.stopAnim();run(c);animTicks()};
 return api}
function legendHTML(){return '<span><i class="ops-k ok"></i>Running</span><span><i class="ops-k pend"></i>Creating</span><span><i class="ops-k bad"></i>Error</span><span><i class="ops-k gone"></i>Terminating</span>'}
/* ---------- lab ---------- */
function lab(box,C){const D=C.data||{};
 box.innerHTML='<div class="ops-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+(C.chips||[]).map((c,i)=>'<button type="button" class="chip" data-i="'+i+'" title="'+esc(C.L(c[1]))+'">'+esc(c[0])+'</button>').join('')+
  '<button type="button" class="btn small ghost" data-a="reset">'+esc(C.t('lab_reset'))+'</button></div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage ops-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const reset=()=>scn.lab(D.files||{},D.setup||[]);reset();
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>scn.run(C.chips[+b.dataset.i][0]));box.querySelector('[data-a="reset"]').onclick=reset;return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab,Sim};
})();
