
/* ML.Micro engine: small machine-learning models trained live in the page (linear/polynomial regression, gradient
   descent, k-NN, logistic regression, perceptron, decision tree, neural network, k-means), drawn as SVG.
   Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
function RNG(seed){let s=(seed||1)>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function gauss(R){let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/* ---------- datasets: points {x,y,c} in [0,1]², c = class (0/1/2) or null for regression ---------- */
const DS={
 line(o,R){return Array.from({length:o.n||30},()=>{const x=.05+R()*.9;return{x,y:clamp(.15+.6*x+gauss(R)*(o.noise??.06),0,1)}})},
 curve(o,R){return Array.from({length:o.n||30},()=>{const x=.04+R()*.92;return{x,y:clamp(.5+.32*Math.sin(x*6.2-1)+gauss(R)*(o.noise??.06),0,1)}})},
 house(o,R){return Array.from({length:o.n||26},()=>{const x=.08+R()*.85;return{x,y:clamp(.1+.75*x+gauss(R)*(o.noise??.05),0,1)}})},
 blobs(o,R){const C=o.centers||[[.32,.35],[.68,.65]];const s=o.spread??.11;return Array.from({length:o.n||60},(_,i)=>{const c=i%C.length;return{x:clamp(C[c][0]+gauss(R)*s,0,1),y:clamp(C[c][1]+gauss(R)*s,0,1),c}})},
 xor(o,R){return Array.from({length:o.n||80},(_,i)=>{const qx=i%2,qy=(i>>1)%2;const x=qx*.5+.03+R()*.44,y=qy*.5+.03+R()*.44;const nx=clamp(x+gauss(R)*.03,0,1),ny=clamp(y+gauss(R)*.03,0,1);return{x:nx,y:ny,c:(x>.5)!==(y>.5)?1:0}})},
 circles(o,R){return Array.from({length:o.n||120},(_,i)=>{const c=i%2;const r=c?.36+gauss(R)*.04:.14+gauss(R)*.05,a=R()*Math.PI*2;return{x:clamp(.5+r*Math.cos(a),0,1),y:clamp(.5+r*Math.sin(a),0,1),c}})},
 moons(o,R){return Array.from({length:o.n||120},(_,i)=>{const c=i%2,a=R()*Math.PI;let x,y;if(c){x=.5+.28*Math.cos(a)-.13;y=.5+.28*Math.sin(a)-.03}else{x=.5+.28*Math.cos(a+Math.PI)+.13;y=.5+.28*Math.sin(a+Math.PI)+.1}return{x:clamp(x+gauss(R)*.035,0,1),y:clamp(y+gauss(R)*.035,0,1),c}})},
 spiral(o,R){const n=o.n||160;return Array.from({length:n},(_,i)=>{const c=i%2,t=(Math.floor(i/2)/(n/2))*2.6+.25;const a=t*2.4+c*Math.PI;return{x:clamp(.5+.16*t*Math.cos(a)+gauss(R)*.016,0,1),y:clamp(.5+.16*t*Math.sin(a)+gauss(R)*.016,0,1),c}})},
 clusters(o,R){const C=o.centers||[[.25,.3],[.72,.28],[.5,.75]];const s=o.spread??.08;return Array.from({length:o.n||90},(_,i)=>{const c=i%C.length;return{x:clamp(C[c][0]+gauss(R)*s,0,1),y:clamp(C[c][1]+gauss(R)*s,0,1),c}})},
 spam(o,R){return Array.from({length:o.n||80},(_,i)=>{const c=R()<(o.pos??.4)?1:0;const x=clamp((c?.62:.35)+gauss(R)*.14,0,1),y=clamp((c?.6:.38)+gauss(R)*.14,0,1);return{x,y,c}})},
 skew(o,R){const pts=[];const n=o.n||90;for(let i=0;i<n;i++){const g=R()<(o.minor??.15)?1:0;const c=R()<.5?1:0;const off=g?.2:0;pts.push({x:clamp((c?.62:.34)+off+gauss(R)*.09,0,1),y:clamp((c?.6:.36)-off*.6+gauss(R)*.09,0,1),c,g})}return pts},
 scale(o,R){return Array.from({length:o.n||60},(_,i)=>{const c=i%2;return{x:clamp((c?.53:.47)+gauss(R)*.02,0,1),y:clamp((c?.68:.32)+gauss(R)*.1,0,1),c}})},
};
function makeData(o){const R=RNG(o.seed||7);const pts=(DS[o.ds]||DS.blobs)(o,R);const tf=o.test||0;pts.forEach(p=>p.test=R()<tf);return pts}
/* ---------- models ---------- */
const sig=z=>1/(1+Math.exp(-z));
function polyFeat(x,d){const f=[1];for(let i=1;i<=d;i++)f.push(Math.pow(x*2-1,i));return f}
function solve(A,b){const n=b.length;const M=A.map((r,i)=>r.concat([b[i]]));for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const v=M[c][c]||1e-12;for(let k=c;k<=n;k++)M[c][k]/=v;for(let r=0;r<n;r++)if(r!==c){const f=M[r][c];for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}return M.map(r=>r[n])}
function fitPoly(P,d,lam){const n=d+1;const A=Array.from({length:n},()=>new Array(n).fill(0)),b=new Array(n).fill(0);P.forEach(p=>{const f=polyFeat(p.x,d);for(let i=0;i<n;i++){b[i]+=f[i]*p.y;for(let j=0;j<n;j++)A[i][j]+=f[i]*f[j]}});for(let i=1;i<n;i++)A[i][i]+=(lam??1e-9);return solve(A,b)}
const polyEval=(w,x)=>polyFeat(x,w.length-1).reduce((s,f,i)=>s+f*w[i],0);
const mse=(P,f)=>P.length?P.reduce((s,p)=>s+(f(p.x)-p.y)**2,0)/P.length:0;
function knnProb(P,k,x,y){const d=P.map(p=>[(p.x-x)**2+(p.y-y)**2,p.c]).sort((a,b)=>a[0]-b[0]).slice(0,k);return d.reduce((s,v)=>s+v[1],0)/d.length}
function gini(P){if(!P.length)return 0;const p=P.reduce((s,q)=>s+q.c,0)/P.length;return 2*p*(1-p)}
function buildTree(P,depth,maxd){const p=P.length?P.reduce((s,q)=>s+q.c,0)/P.length:.5;if(depth>=maxd||P.length<4||p===0||p===1)return{leaf:1,p,n:P.length};let best=null;
 for(const ax of['x','y']){const vals=[...new Set(P.map(q=>q[ax]))].sort((a,b)=>a-b);for(let i=1;i<vals.length;i++){const t=(vals[i-1]+vals[i])/2;const L=P.filter(q=>q[ax]<t),Rr=P.filter(q=>q[ax]>=t);const g=(L.length*gini(L)+Rr.length*gini(Rr))/P.length+.03*Math.abs(L.length-Rr.length)/P.length;if(!best||g<best.g)best={ax,t,g,L,R:Rr}}}
 if(!best||!best.L.length||!best.R.length)return{leaf:1,p,n:P.length};return{ax:best.ax,t:best.t,l:buildTree(best.L,depth+1,maxd),r:buildTree(best.R,depth+1,maxd)}}
function treeProb(t,x,y){while(!t.leaf)t=(t.ax==='x'?x:y)<t.t?t.l:t.r;return t.p}
function treeSplits(t,box,out){if(t.leaf)return out;const b=box;if(t.ax==='x'){out.push([t.t,b[1],t.t,b[3]]);treeSplits(t.l,[b[0],b[1],t.t,b[3]],out);treeSplits(t.r,[t.t,b[1],b[2],b[3]],out)}else{out.push([b[0],t.t,b[2],t.t]);treeSplits(t.l,[b[0],b[1],b[2],t.t],out);treeSplits(t.r,[b[0],t.t,b[2],b[3]],out)}return out}
function MLP(H,R){const w1=Array.from({length:H},()=>[gauss(R)*1.2,gauss(R)*1.2]),b1=Array.from({length:H},()=>gauss(R)*.3),w2=Array.from({length:H},()=>gauss(R)*.6);let b2=0;
 const fwd=(x,y)=>{const X=x*2-1,Y=y*2-1;const h=w1.map((w,i)=>Math.tanh(w[0]*X+w[1]*Y+b1[i]));return{h,o:sig(h.reduce((s,v,i)=>s+v*w2[i],b2)),X,Y}};
 const m={w1,b1,w2,b2:0};const st={m:w1.map(()=>[0,0]),mb:b1.map(()=>0),m2:w2.map(()=>0),v:w1.map(()=>[0,0]),vb:b1.map(()=>0),v2:w2.map(()=>0),mb2:0,vb2:0,t:0};
 return{prob:(x,y)=>fwd(x,y).o,step(P,lr){const g1=w1.map(()=>[0,0]),gb1=b1.map(()=>0),g2=w2.map(()=>0);let gb2=0,L=0;
  P.forEach(p=>{const f=fwd(p.x,p.y);const e=f.o-p.c;L+=-(p.c*Math.log(f.o+1e-9)+(1-p.c)*Math.log(1-f.o+1e-9));gb2+=e;f.h.forEach((h,i)=>{g2[i]+=e*h;const d=e*w2[i]*(1-h*h);g1[i][0]+=d*f.X;g1[i][1]+=d*f.Y;gb1[i]+=d})});
  const n=P.length;st.t++;const B1=.9,B2=.999,eps=1e-8,c1=1-Math.pow(B1,st.t),c2=1-Math.pow(B2,st.t);const ad=(g,mm,vv,set)=>{const m2=B1*mm+(1-B1)*g/n,v2=B2*vv+(1-B2)*(g/n)**2;set(m2,v2,lr*(m2/c1)/(Math.sqrt(v2/c2)+eps))};
  for(let i=0;i<H;i++){for(let j=0;j<2;j++)ad(g1[i][j],st.m[i][j],st.v[i][j],(a,b,d)=>{st.m[i][j]=a;st.v[i][j]=b;w1[i][j]-=d});ad(gb1[i],st.mb[i],st.vb[i],(a,b,d)=>{st.mb[i]=a;st.vb[i]=b;b1[i]-=d});ad(g2[i],st.m2[i],st.v2[i],(a,b,d)=>{st.m2[i]=a;st.v2[i]=b;w2[i]-=d})}
  ad(gb2,st.mb2,st.vb2,(a,b,d)=>{st.mb2=a;st.vb2=b;b2-=d});return L/n},snap(){return{w1:w1.map(w=>w.slice()),b1:b1.slice(),w2:w2.slice(),b2}}}}
function mlpProbFrom(s){return(x,y)=>{const X=x*2-1,Y=y*2-1;let z=s.b2;for(let i=0;i<s.w1.length;i++)z+=Math.tanh(s.w1[i][0]*X+s.w1[i][1]*Y+s.b1[i])*s.w2[i];return sig(z)}}
function metrics(P,prob,th){th=th??.5;let tp=0,fp=0,tn=0,fn=0;P.forEach(p=>{const y=prob(p.x,p.y)>=th?1:0;if(y&&p.c)tp++;else if(y&&!p.c)fp++;else if(!y&&!p.c)tn++;else fn++});const n=P.length||1;return{acc:(tp+tn)/n,prec:tp+fp?tp/(tp+fp):0,rec:tp+fn?tp/(tp+fn):0,tp,fp,tn,fn}}
/* ---------- frames ---------- */
function train(spec){const P=makeData(spec);const tr=P.filter(p=>!p.test),te=P.filter(p=>p.test);const F=[];const m=spec.model||'none';const R=RNG((spec.seed||7)+99);
 const base={P,spec};
 if(m==='none'){F.push(Object.assign({},base));return F}
 if(m==='linreg'){let w=spec.w0??0,b=spec.b0??.5;const lr=spec.lr??.5,E=spec.epochs??60;const loss=[];
  for(let e=0;e<=E;e++){const f=x=>w*x+b;const L=mse(tr,f);loss.push(L);if(e%Math.max(1,Math.round(E/40))===0||e===E)F.push(Object.assign({},base,{f:{w,b},fn:'lin',loss:loss.slice(),ep:e,L,Lt:te.length?mse(te,f):null}));
   let gw=0,gb=0;tr.forEach(p=>{const d=f(p.x)-p.y;gw+=2*d*p.x;gb+=2*d});w-=lr*gw/tr.length;b-=lr*gb/tr.length;if(!isFinite(w)||Math.abs(w)>1e6){F.push(Object.assign({},base,{f:{w:clamp(w,-50,50),b:clamp(b,-50,50)},fn:'lin',loss:loss.slice(),ep:e,L:Infinity,div:1}));break}}return F}
 if(m==='poly'){const degs=spec.sweep?Array.from({length:spec.deg},(_,i)=>i+1):[spec.deg||3];const curve=[];degs.forEach(d=>{const w=fitPoly(tr,d,spec.lam);const f=x=>polyEval(w,x);const L=mse(tr,f),Lt=te.length?mse(te,f):null;curve.push([d,L,Lt]);F.push(Object.assign({},base,{f:w,fn:'poly',deg:d,L,Lt,curve:spec.sweep?curve.slice():null}))});return F}
 if(m==='knn'){const ks=spec.sweep?spec.ks||[1,3,7,15,31]:[spec.k||5];ks.forEach(k=>{const pr=(x,y)=>knnProb(tr,k,x,y);F.push(Object.assign({},base,{prob:pr,k,M:metrics(tr,pr),Mt:te.length?metrics(te,pr):null,query:spec.query}))});return F}
 if(m==='tree'){const ds=spec.sweep?Array.from({length:spec.depth},(_,i)=>i+1):[spec.depth||3];ds.forEach(d=>{const t=buildTree(tr,0,d);const pr=(x,y)=>treeProb(t,x,y);F.push(Object.assign({},base,{prob:pr,depth:d,splits:treeSplits(t,[0,0,1,1],[]),M:metrics(tr,pr),Mt:te.length?metrics(te,pr):null}))});return F}
 if(m==='logreg'||m==='perceptron'){let w=[spec.w0?spec.w0[0]:0,spec.w0?spec.w0[1]:0],b=spec.w0?spec.w0[2]:0;const lr=spec.lr??2,E=spec.epochs??60;const loss=[];
  for(let e=0;e<=E;e++){const pr=m==='logreg'?(x,y)=>sig(w[0]*(x*2-1)+w[1]*(y*2-1)+b):(x,y)=>(w[0]*(x*2-1)+w[1]*(y*2-1)+b)>=0?1:0;
   const L=m==='logreg'?tr.reduce((s,p)=>{const o=pr(p.x,p.y);return s-(p.c*Math.log(o+1e-9)+(1-p.c)*Math.log(1-o+1e-9))},0)/tr.length:1-metrics(tr,pr).acc;loss.push(L);
   if(e%Math.max(1,Math.round(E/36))===0||e===E)F.push(Object.assign({},base,{prob:pr,soft:m==='logreg',line:{w:w.slice(),b},loss:loss.slice(),ep:e,L,M:metrics(tr,pr,spec.th),Mt:te.length?metrics(te,pr,spec.th):null,th:spec.th}));
   if(m==='logreg'){let g0=0,g1=0,gb=0;tr.forEach(p=>{const d=pr(p.x,p.y)-p.c;g0+=d*(p.x*2-1);g1+=d*(p.y*2-1);gb+=d});w[0]-=lr*g0/tr.length;w[1]-=lr*g1/tr.length;b-=lr*gb/tr.length}
   else{tr.forEach(p=>{const o=pr(p.x,p.y);const d=p.c-o;if(d){w[0]+=.2*d*(p.x*2-1);w[1]+=.2*d*(p.y*2-1);b+=.2*d}})}}return F}
 if(m==='threshold'){const lr=2;let w=[0,0],b=0;for(let e=0;e<300;e++){let g0=0,g1=0,gb=0;tr.forEach(p=>{const d=sig(w[0]*(p.x*2-1)+w[1]*(p.y*2-1)+b)-p.c;g0+=d*(p.x*2-1);g1+=d*(p.y*2-1);gb+=d});w[0]-=lr*g0/tr.length;w[1]-=lr*g1/tr.length;b-=lr*gb/tr.length}
  const pr=(x,y)=>sig(w[0]*(x*2-1)+w[1]*(y*2-1)+b);(spec.ths||[.5]).forEach(th=>F.push(Object.assign({},base,{prob:pr,soft:1,th,M:metrics(P,pr,th),cm:1})));return F}
 if(m==='mlp'){const net=MLP(spec.hidden||8,R);const E=spec.epochs??400,lr=spec.lr??.05;const loss=[];
  for(let e=0;e<=E;e++){const L=e?net.step(tr,lr):tr.reduce((s,p)=>{const o=net.prob(p.x,p.y);return s-(p.c*Math.log(o+1e-9)+(1-p.c)*Math.log(1-o+1e-9))},0)/tr.length;loss.push(L);
   if(e%Math.max(1,Math.round(E/36))===0||e===E){const pr=mlpProbFrom(net.snap());F.push(Object.assign({},base,{prob:pr,soft:1,loss:loss.slice(),ep:e,L,M:metrics(tr,pr),Mt:te.length?metrics(te,pr):null,hidden:spec.hidden||8}))}}return F}
 if(m==='kmeans'){const K=spec.k||3;let C=(spec.init||P.slice(0,K).map(p=>[p.x,p.y])).map(c=>c.slice());const asg=()=>P.map(p=>{let bi=0,bd=9;C.forEach((c,i)=>{const d=(p.x-c[0])**2+(p.y-c[1])**2;if(d<bd){bd=d;bi=i}});return bi});
  let A=P.map(()=>-1);F.push(Object.assign({},base,{C:C.map(c=>c.slice()),A:A.slice(),it:0,ph:'init'}));
  for(let it=1;it<=(spec.iters||8);it++){const nA=asg();const changed=nA.some((v,i)=>v!==A[i]);A=nA;const inertia=P.reduce((s,p,i)=>s+(p.x-C[A[i]][0])**2+(p.y-C[A[i]][1])**2,0);F.push(Object.assign({},base,{C:C.map(c=>c.slice()),A:A.slice(),it,ph:'assign',inertia}));
   C=C.map((c,k)=>{const m2=P.filter((_,i)=>A[i]===k);return m2.length?[m2.reduce((s,p)=>s+p.x,0)/m2.length,m2.reduce((s,p)=>s+p.y,0)/m2.length]:c});F.push(Object.assign({},base,{C:C.map(c=>c.slice()),A:A.slice(),it,ph:'move',inertia}));if(!changed&&it>1)break}return F}
 if(m==='normalize'){const raw=P.map(p=>({...p}));F.push(Object.assign({},base,{raw:1}));F.push(Object.assign({},base,{P:raw.map(p=>({...p,x:clamp(.5+(p.x-.5)*12,0,1)})),norm:1}));return F}
 return F}
/* ---------- rendering ---------- */
const W=560,H=420,PAD=26;const SX=x=>PAD+x*(W-2*PAD),SY=y=>H-PAD-y*(H-2*PAD);
const CC=['var(--ml-c0)','var(--ml-c1)','var(--ml-c2)'];
function heat(prob,soft,th){const N=36,cw=(W-2*PAD)/N,ch=(H-2*PAD)/N;let s='';for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=(i+.5)/N,y=(j+.5)/N;let p=prob(x,y);if(!soft)p=p>=(th??.5)?1:0;const a=Math.abs(p-.5)*2;const c=p>=(th??.5)?1:0;s+='<rect x="'+(PAD+i*cw).toFixed(1)+'" y="'+(H-PAD-(j+1)*ch).toFixed(1)+'" width="'+(cw+.6).toFixed(1)+'" height="'+(ch+.6).toFixed(1)+'" fill="'+CC[c]+'" opacity="'+(.08+.26*(soft?a:1)).toFixed(2)+'"/>'}return s}
function contour(prob,th){th=th??.5;const N=48;let d='';for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x0=i/N,x1=(i+1)/N,y0=j/N,y1=(j+1)/N;const a=prob(x0,y0)>=th,b=prob(x1,y0)>=th,c=prob(x0,y1)>=th;if(a!==b)d+='M'+SX(x1).toFixed(1)+' '+SY(y0).toFixed(1)+'V'+SY(y1).toFixed(1);if(a!==c)d+='M'+SX(x0).toFixed(1)+' '+SY(y1).toFixed(1)+'H'+SX(x1).toFixed(1)}return d?'<path d="'+d+'" class="ml-bound"/>':''}
function pts(P,f){let s='';P.forEach((p,i)=>{const col=f.A?CC[f.A[i]]||'var(--ml-none)':p.c==null?'var(--ml-reg)':CC[p.c];const x=SX(p.x),y=SY(p.y);
  if(p.test)s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="5.5" fill="var(--surface)" stroke="'+col+'" stroke-width="2.4"/>';
  else if(p.g)s+='<rect x="'+(x-5).toFixed(1)+'" y="'+(y-5).toFixed(1)+'" width="10" height="10" fill="'+col+'" class="ml-pt"/>';
  else s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="5" fill="'+col+'" class="ml-pt"/>'});return s}
function curvePath(fn){let d='';for(let i=0;i<=80;i++){const x=i/80;const y=fn(x);d+=(i?'L':'M')+SX(x).toFixed(1)+' '+SY(clamp(y,-.2,1.2)).toFixed(1)}return d}
function plotSVG(f){const sp=f.spec;let s='<rect x="'+PAD+'" y="'+PAD+'" width="'+(W-2*PAD)+'" height="'+(H-2*PAD)+'" class="ml-bg"/>';
 for(let i=1;i<5;i++){s+='<line class="ml-grid" x1="'+SX(i/5)+'" y1="'+PAD+'" x2="'+SX(i/5)+'" y2="'+(H-PAD)+'"/><line class="ml-grid" x1="'+PAD+'" y1="'+SY(i/5)+'" x2="'+(W-PAD)+'" y2="'+SY(i/5)+'"/>'}
 if(f.prob){s+=heat(f.prob,f.soft,f.th);s+=contour(f.prob,f.th)}
 if(f.splits)f.splits.forEach(l=>s+='<line class="ml-split" x1="'+SX(l[0])+'" y1="'+SY(l[1])+'" x2="'+SX(l[2])+'" y2="'+SY(l[3])+'"/>');
 const fn=f.fn==='lin'?x=>f.f.w*x+f.f.b:f.fn==='poly'?x=>polyEval(f.f,x):null;
 if(fn&&(sp.show||[]).includes('resid'))f.P.filter(p=>!p.test).forEach(p=>s+='<line class="ml-resid" x1="'+SX(p.x)+'" y1="'+SY(p.y)+'" x2="'+SX(p.x)+'" y2="'+SY(clamp(fn(p.x),-.2,1.2))+'"/>');
 if(f.query){const q=f.query;const nb=f.P.filter(p=>!p.test).map(p=>[(p.x-q[0])**2+(p.y-q[1])**2,p]).sort((a,b)=>a[0]-b[0]).slice(0,f.k);nb.forEach(([_,p])=>s+='<line class="ml-nn" x1="'+SX(q[0])+'" y1="'+SY(q[1])+'" x2="'+SX(p.x)+'" y2="'+SY(p.y)+'"/>')}
 s+=pts(f.P,f);
 if(fn)s+='<path class="ml-fit" d="'+curvePath(fn)+'"/>';
 if(f.query){const q=f.query;const pc=f.prob(q[0],q[1]);s+='<circle cx="'+SX(q[0])+'" cy="'+SY(q[1])+'" r="9" fill="'+CC[pc>=.5?1:0]+'" class="ml-q"/><text x="'+(SX(q[0])+13)+'" y="'+(SY(q[1])-10)+'" class="ml-qt">?</text>'}
 if(f.C)f.C.forEach((c,i)=>s+='<path d="M'+(SX(c[0])-11)+' '+SY(c[1])+'h22M'+SX(c[0])+' '+(SY(c[1])-11)+'v22" class="ml-cen" stroke="'+CC[i]+'"/><circle cx="'+SX(c[0])+'" cy="'+SY(c[1])+'" r="6" fill="'+CC[i]+'" class="ml-cen2"/>');
 if(sp.xl)s+='<text x="'+(W-PAD)+'" y="'+(H-6)+'" class="ml-ax" text-anchor="end">'+esc(T(sp.xl))+' →</text>';if(sp.yl)s+='<text x="8" y="'+(PAD-8)+'" class="ml-ax">↑ '+esc(T(sp.yl))+'</text>';
 return '<svg viewBox="0 0 '+W+' '+H+'" class="ml-svg" preserveAspectRatio="xMidYMid meet">'+s+'</svg>'}
const LBL={ep:['epoch','época','época'],loss:['loss','perda','pérdida'],train:['train','treino','entreno'],test:['test','teste','prueba'],acc:['accuracy','acurácia','exactitud'],prec:['precision','precisão','precisión'],rec:['recall','revocação','exhaustividad'],deg:['degree','grau','grado'],depth:['depth','profundidade','profundidad'],it:['iteration','iteração','iteración'],inertia:['spread','dispersão','dispersión'],th:['threshold','limiar','umbral'],hid:['hidden neurons','neurônios ocultos','neuronas ocultas'],err:['error','erro','error'],div:['diverged!','divergiu!','¡divergió!'],pred:['predicted','previsto','predicho'],act:['actual','real','real'],assign:['assign each point to the nearest centre','cada ponto vai ao centro mais próximo','cada punto va al centro más cercano'],move:['move each centre to the mean of its points','cada centro vai para a média dos seus pontos','cada centro va a la media de sus puntos']};
const L=k=>T(LBL[k]);
const pct=x=>Math.round(x*100)+'%',num=x=>x==null?'—':x===Infinity?'∞':x<0.001?x.toExponential(1):x.toFixed(x<1?3:2);
function side(f){const sp=f.spec;let h='';
 if(f.loss){const Ls=f.loss,mx=Math.max(...Ls.filter(isFinite),1e-9),n=Math.max(Ls.length-1,1);let d='';Ls.forEach((v,i)=>{const y=60-Math.min(v,mx)/mx*52;d+=(i?'L':'M')+(4+i/n*192).toFixed(1)+' '+y.toFixed(1)});h+='<div class="ml-box"><small>'+L('loss')+' · '+L('ep')+' '+f.ep+'</small><svg viewBox="0 0 200 64" class="ml-lc"><path d="'+d+'"/></svg><b>'+num(f.L)+(f.div?' · '+L('div'):'')+'</b></div>'}
 if(f.curve){const C=f.curve,mx=Math.max(...C.flatMap(c=>[c[1],c[2]||0]).filter(isFinite),1e-9);const pth=k=>C.map((c,i)=>(i?'L':'M')+(4+(c[0]-1)/Math.max(sp.deg-1,1)*192).toFixed(1)+' '+(60-Math.min(c[k],mx)/mx*52).toFixed(1)).join('');h+='<div class="ml-box"><small>'+L('err')+' · '+L('deg')+' '+f.deg+'</small><svg viewBox="0 0 200 64" class="ml-lc"><path d="'+pth(1)+'"/>'+(C[0][2]!=null?'<path class="t" d="'+pth(2)+'"/>':'')+'</svg><span class="ml-k"><i></i>'+L('train')+' <i class="t"></i>'+L('test')+'</span></div>'}
 const rows=[];
 if(f.fn==='lin'){rows.push(['w',f.f.w.toFixed(2)],['b',f.f.b.toFixed(2)])}
 if(f.fn==='poly'){rows.push([L('deg'),f.deg],['MSE '+L('train'),num(f.L)]);if(f.Lt!=null)rows.push(['MSE '+L('test'),num(f.Lt)])}
 else if(f.fn==='lin'&&f.Lt!=null)rows.push(['MSE '+L('test'),num(f.Lt)]);
 if(f.k!=null)rows.push(['k',f.k]);if(f.depth!=null)rows.push([L('depth'),f.depth]);if(f.hidden!=null)rows.push([L('hid'),f.hidden]);if(f.th!=null)rows.push([L('th'),f.th]);
 if(f.M){if(f.cm){rows.push([L('acc'),pct(f.M.acc)],[L('prec'),pct(f.M.prec)],[L('rec'),pct(f.M.rec)])}else{rows.push([L('acc')+' '+L('train'),pct(f.M.acc)]);if(f.Mt)rows.push([L('acc')+' '+L('test'),pct(f.Mt.acc)])}}
 if(f.it!=null)rows.push([L('it'),f.it]);if(f.inertia!=null)rows.push([L('inertia'),f.inertia.toFixed(2)]);
 if(rows.length)h+='<div class="ml-box"><table>'+rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</table></div>';
 if(f.cm&&f.M){const m=f.M;h+='<div class="ml-box"><small>'+L('pred')+' →</small><table class="ml-cm"><tr><td></td><td>0</td><td>1</td></tr><tr><td>'+L('act')+' 0</td><td class="ok">'+m.tn+'</td><td class="no">'+m.fp+'</td></tr><tr><td>'+L('act')+' 1</td><td class="no">'+m.fn+'</td><td class="ok">'+m.tp+'</td></tr></table></div>'}
 if(f.ph)h+='<div class="ml-box"><small>'+L(f.ph==='init'?'it':f.ph)+'</small></div>';
 return h}
function legendHTML(l){const anyTest=(l.steps||[]).some(s=>(s.v||{}).test||(l.v||{}).test);const reg=['line','curve','house'].includes((l.v||{}).ds)||(l.steps||[]).some(s=>['line','curve','house'].includes((s.v||{}).ds));
 const K={c0:['class 0','classe 0','clase 0'],c1:['class 1','classe 1','clase 1'],test:['test point (hollow)','ponto de teste (vazado)','punto de prueba (hueco)'],reg:['data point','ponto de dado','punto de dato']};
 return (reg?'<span><i style="background:var(--ml-reg)"></i>'+esc(T(K.reg))+'</span>':'<span><i style="background:var(--ml-c0)"></i>'+esc(T(K.c0))+'</span><span><i style="background:var(--ml-c1)"></i>'+esc(T(K.c1))+'</span>')+(anyTest?'<span><i style="background:var(--surface);border:2px solid var(--muted)"></i>'+esc(T(K.test))+'</span>':'')}
/* ---------- scene ---------- */
function Scene(el){
 el.innerHTML='<div class="ml"><div class="ml-plot"></div><div class="ml-side"></div></div>';
 const plot=el.querySelector('.ml-plot'),sideEl=el.querySelector('.ml-side');
 const api={l:null,k:0,F:[],i:0,timer:null,_pl:false,paused:false,speed:120};
 const render=()=>{const f=api.F[api.i];if(!f)return;plot.innerHTML=plotSVG(f);sideEl.innerHTML=side(f)};
 const tick=()=>{clearTimeout(api.timer);if(api.paused)return;if(api.i<api.F.length-1){api.i++;render();api.timer=setTimeout(tick,api.speed)}else api._pl=false};
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{clearTimeout(api.timer);api.k=k;const st=api.l.steps[k];const spec=Object.assign({},api.l.v||{},st.v||{});api.spec=spec;api.F=train(spec);api.speed=spec.ms||Math.max(70,Math.min(900,4200/Math.max(api.F.length,1)));
  if(anim&&api.F.length>1&&!spec.still&&!matchMedia('(prefers-reduced-motion: reduce)').matches){api.i=0;api.paused=false;api._pl=true;render();api.timer=setTimeout(tick,api.speed+250)}else{api.i=spec.still==='first'?0:api.F.length-1;api._pl=false;render()}};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;tick()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=render;api.train=train;
 return api}
function computeStates(l){return l.steps.map(()=>({m:{}}))}
/* ---------- lab ---------- */
function lab(box,C){
 const D=[['blobs',C.t('ds_blobs')],['moons',C.t('ds_moons')],['circles',C.t('ds_circles')],['xor','XOR'],['spiral',C.t('ds_spiral')],['clusters',C.t('ds_clusters')],['line',C.t('ds_line')],['curve',C.t('ds_curve')]];
 const M=[['logreg',C.t('m_logreg')],['knn','k-NN'],['tree',C.t('m_tree')],['mlp',C.t('m_mlp')],['kmeans','k-means'],['linreg',C.t('m_linreg')],['poly',C.t('m_poly')]];
 const REG=['line','curve'];let cfg=C.store.get('lab',{ds:'moons',model:'mlp',k:5,depth:4,hidden:8,deg:3,lr:3,epochs:300,test:1,seed:3});
 box.innerHTML='<div class="en-lab"><div class="card ml-labc"><label class="sx-lbl">'+C.t('lab_data')+'</label><select class="ml-sel" data-k="ds">'+D.map(d=>'<option value="'+d[0]+'">'+esc(d[1])+'</option>').join('')+'</select>'+
  '<label class="sx-lbl">'+C.t('lab_model')+'</label><select class="ml-sel" data-k="model">'+M.map(d=>'<option value="'+d[0]+'">'+esc(d[1])+'</option>').join('')+'</select><div class="ml-par"></div>'+
  '<label class="sx-tg"><input type="checkbox" data-k="test">'+C.t('lab_test')+'</label><div class="al-btns"><button class="btn small primary" type="button" data-a="train">'+C.t('lab_train')+'</button><button class="btn small ghost" type="button" data-a="new">'+C.t('lab_new')+'</button></div><p class="muted sx-small ml-note"></p></div>'+
  '<div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage"></div></div></div></div>';
 const stage=box.querySelector('.en-stage');const scn=Scene(stage);const par=box.querySelector('.ml-par');
 const PAR={knn:[['k',1,31,2]],tree:[['depth',1,8,1]],mlp:[['hidden',2,16,1],['epochs',50,800,50]],logreg:[['epochs',10,300,10]],linreg:[['lr',.05,1.5,.05],['epochs',10,200,10]],poly:[['deg',1,12,1]],kmeans:[['k',2,5,1]]};
 const fitModel=()=>{const reg=REG.includes(cfg.ds);if(reg&&!['linreg','poly'].includes(cfg.model))cfg.model='poly';if(!reg&&['linreg','poly'].includes(cfg.model))cfg.model='logreg';box.querySelector('[data-k="model"]').value=cfg.model};
 function draw(){fitModel();par.innerHTML=(PAR[cfg.model]||[]).map(p=>{const v=cfg[p[0]]??p[1];return '<label class="sx-lbl">'+esc(p[0]==='hidden'?C.t('p_hidden'):p[0]==='epochs'?C.t('p_epochs'):p[0]==='depth'?C.t('p_depth'):p[0]==='deg'?C.t('p_deg'):p[0]==='lr'?C.t('p_lr'):p[0])+'<span>'+v+'</span></label><input class="sx-range" type="range" min="'+p[1]+'" max="'+p[2]+'" step="'+p[3]+'" value="'+v+'" data-p="'+p[0]+'">'}).join('');
  par.querySelectorAll('input').forEach(i=>i.oninput=()=>{cfg[i.dataset.p]=+i.value;i.previousElementSibling.querySelector('span').textContent=i.value;C.store.set('lab',cfg)});
  box.querySelector('.ml-note').textContent=C.t('note_'+cfg.model)}
 function run(anim){C.store.set('lab',cfg);const spec={ds:cfg.ds,model:cfg.model,seed:cfg.seed,test:cfg.test?.3:0,k:cfg.k,depth:cfg.depth,hidden:cfg.hidden,deg:cfg.deg,lr:cfg.model==='mlp'?.05:cfg.model==='linreg'?cfg.lr:2,epochs:cfg.epochs,n:cfg.ds==='spiral'?200:120,show:['resid'],iters:10};if(cfg.model==='mlp')spec.epochs=cfg.epochs;scn.load({steps:[{v:spec}]});scn.show(0,anim)}
 box.querySelectorAll('select').forEach(s=>{s.value=cfg[s.dataset.k];s.onchange=()=>{cfg[s.dataset.k]=s.value;draw();run(false)}});
 const tc=box.querySelector('[data-k="test"]');tc.checked=!!cfg.test;tc.onchange=()=>{cfg.test=tc.checked?1:0;run(false)};
 box.querySelector('[data-a="train"]').onclick=()=>run(true);box.querySelector('[data-a="new"]').onclick=()=>{cfg.seed=(cfg.seed*7+11)%997;run(false)};
 draw();run(false);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab,train,makeData};
})();
