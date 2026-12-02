/* Math.Micro engine: interactive maths figures. Each mode (fractions, percentages, equations, functions, lines, parabolas,
   growth, Pythagoras, π, unit circle, vectors, limits, derivatives, optimisation, integrals, sequences, logarithms, systems,
   model fitting) draws an SVG figure with live sliders and readouts. Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const tr=(en,pt,es)=>[en,pt,es][LI];
const r2=x=>{if(!isFinite(x))return'—';const v=Math.round(x*1000)/1000;return(Object.is(v,-0)?0:v).toLocaleString(['en','pt-BR','es'][LI],{maximumFractionDigits:3})};
const sg=x=>x<0?'− '+r2(-x):'+ '+r2(x);
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);const lcm=(a,b)=>a*b/gcd(a,b);
/* ---------- SVG plotting ---------- */
const VW=620,VH=340,PD=34;
function nice(r){const e=Math.pow(10,Math.floor(Math.log10(r/7))),f=r/7/e;return e*(f<1.5?1:f<3?2:f<7?5:10)}
function Plot(o){const x0=o.x[0],x1=o.x[1],y0=o.y[0],y1=o.y[1];const W=o.w||VW,H=o.h||VH;
 const PL=o.pl||46;const X=x=>PL+(x-x0)/(x1-x0)*(W-PL-PD),Y=y=>H-PD-(y-y0)/(y1-y0)*(H-2*PD);let s='';
 const sx=nice(x1-x0),sy=nice(y1-y0);
 for(let x=Math.ceil(x0/sx)*sx;x<=x1+1e-9;x+=sx)s+='<line class="g" x1="'+X(x)+'" x2="'+X(x)+'" y1="'+Y(y0)+'" y2="'+Y(y1)+'"/>'+(Math.abs(x)>1e-9||o.ox?'<text class="t" x="'+X(x)+'" y="'+(Math.min(H-PD,Math.max(PD,Y(0)))+14)+'" text-anchor="middle">'+r2(x)+'</text>':'');
 for(let y=Math.ceil(y0/sy)*sy;y<=y1+1e-9;y+=sy)s+='<line class="g" y1="'+Y(y)+'" y2="'+Y(y)+'" x1="'+X(x0)+'" x2="'+X(x1)+'"/>'+(Math.abs(y)>1e-9?'<text class="t" x="'+(Math.min(W-PD,Math.max(PD,X(0)))-6)+'" y="'+(Y(y)+4)+'" text-anchor="end">'+r2(y)+'</text>':'');
 if(y0<=0&&y1>=0)s+='<line class="ax" x1="'+X(x0)+'" x2="'+X(x1)+'" y1="'+Y(0)+'" y2="'+Y(0)+'"/>';if(x0<=0&&x1>=0)s+='<line class="ax" y1="'+Y(y0)+'" y2="'+Y(y1)+'" x1="'+X(0)+'" x2="'+X(0)+'"/>';
 if(o.xl)s+='<text class="al" x="'+(W-PD)+'" y="'+(Y(Math.max(y0,0))-6)+'" text-anchor="end">'+esc(o.xl)+'</text>';if(o.yl)s+='<text class="al" x="'+(X(Math.max(x0,0))+6)+'" y="'+(PD-8)+'">'+esc(o.yl)+'</text>';
 const P={X,Y,add:t=>{s+=t},
  fn(f,cls,from,to){let d='',pen=false;const a=from==null?x0:from,b=to==null?x1:to;for(let i=0;i<=320;i++){const x=a+(b-a)*i/320,y=f(x);if(!isFinite(y)||y<y0-(y1-y0)||y>y1+(y1-y0)){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true}s+='<path class="'+(cls||'f')+'" d="'+d+'"/>'},
  pt(x,y,cls,lab,dx,dy){const R=X(x)>W-130;s+='<circle class="'+(cls||'p')+'" cx="'+X(x)+'" cy="'+Y(y)+'" r="5"/>'+(lab?'<text class="pl" x="'+(X(x)+(dx==null?(R?-8:8):dx))+'" y="'+(Y(y)+(dy==null?-8:dy))+'"'+(R&&dx==null?' text-anchor="end"':'')+'>'+esc(lab)+'</text>':'')},
  ln(xa,ya,xb,yb,cls){s+='<line class="'+(cls||'l')+'" x1="'+X(xa)+'" y1="'+Y(ya)+'" x2="'+X(xb)+'" y2="'+Y(yb)+'"/>'},
  rect(xa,ya,xb,yb,cls){s+='<rect class="'+(cls||'r')+'" x="'+Math.min(X(xa),X(xb))+'" y="'+Math.min(Y(ya),Y(yb))+'" width="'+Math.abs(X(xb)-X(xa))+'" height="'+Math.abs(Y(yb)-Y(ya))+'"/>'},
  area(f,a,b,cls){let d='M'+X(a)+' '+Y(0);for(let i=0;i<=120;i++){const x=a+(b-a)*i/120;d+='L'+X(x).toFixed(1)+' '+Y(Math.max(y0,Math.min(y1,f(x)))).toFixed(1)}s+='<path class="'+(cls||'ar')+'" d="'+d+'L'+X(b)+' '+Y(0)+'Z"/>'},
  txt(x,y,t,cls,anc){s+='<text class="'+(cls||'pl')+'" x="'+X(x)+'" y="'+Y(y)+'"'+(anc?' text-anchor="'+anc+'"':'')+'>'+esc(t)+'</text>'},
  svg(){return '<svg class="mx-svg" viewBox="0 0 '+W+' '+H+'" role="img">'+s+'</svg>'}};return P}
const RO=(rows)=>'<div class="mx-ro">'+rows.map(([k,v,c])=>'<div class="'+(c||'')+'"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
const F={'x²':x=>x*x,'x³/3':x=>x*x*x/3,'sin x':Math.sin,'√x':x=>x<0?NaN:Math.sqrt(x),'1/x':x=>1/x,'|x|':Math.abs,'eˣ':Math.exp};
const DF={'x²':x=>2*x,'x³/3':x=>x*x,'sin x':Math.cos};
const IF={'x²':x=>x*x*x/3,'sin x':x=>-Math.cos(x),'√x':x=>2/3*Math.pow(x,1.5)};
const COFFEE=[[0,90],[5,75],[10,63],[15,54],[20,47],[25,41],[30,37],[40,31],[50,28]];
/* ---------- modes ---------- */
const M={
 frac:{ctl:[['a',1,12,1],['b',1,12,1],['c',1,12,1],['d',1,12,1]],draw(st){const a=+st.a,b=+st.b,c=+st.c,d=+st.d,L2=lcm(b,d),s1=a*L2/b,s2=c*L2/d;
  const bar=(n,k,y,cls,lab)=>{let h='';const w=520/k;for(let i=0;i<k;i++)h+='<rect class="'+(i<n?cls:'e')+'" x="'+(60+i*w)+'" y="'+y+'" width="'+(w-2)+'" height="34" rx="4"/>';return h+'<text class="pl" x="52" y="'+(y+22)+'" text-anchor="end">'+lab+'</text>'};
  const sum=s1+s2;const full=Math.floor(sum/L2),rest=sum%L2;
  let s='<svg class="mx-svg" viewBox="0 0 620 250">'+bar(Math.min(a,b),b,14,'f1',a+'/'+b)+bar(Math.min(c,d),d,62,'f2',c+'/'+d)+bar(Math.min(s1,L2),L2,128,'f1',s1+'/'+L2)+bar(Math.min(s2,L2),L2,176,'f2',s2+'/'+L2)+'<text class="al" x="60" y="122">'+esc(tr('Same denominator','Mesmo denominador','Mismo denominador'))+' ('+L2+')</text></svg>';
  const g=gcd(sum,L2);
  return{html:s+RO([[a+'/'+b,r2(a/b)],[c+'/'+d,r2(c/d)],[tr('Compare','Comparar','Comparar'),a/b>c/d?a+'/'+b+' > '+c+'/'+d:a/b<c/d?a+'/'+b+' < '+c+'/'+d:'=','hi'],[a+'/'+b+' + '+c+'/'+d,s1+'/'+L2+' + '+s2+'/'+L2+' = '+sum+'/'+L2+(g>1?' = '+sum/g+'/'+L2/g:''),'hi']])}}},
 percent:{ctl:[['p',0,100,1],['base',0,500,10],['chg',-50,100,5]],draw(st){const p=+st.p,B=+st.base,c=+st.chg;let s='<svg class="mx-svg" viewBox="0 0 620 240">';
  for(let i=0;i<100;i++){const x=20+(i%10)*21,y=10+Math.floor(i/10)*21;s+='<rect class="'+(i<p?'f1':'e')+'" x="'+x+'" y="'+y+'" width="18" height="18" rx="3"/>'}
  const up=B*(1+c/100),back=up*(1-c/100);const bw=v=>Math.max(2,v/Math.max(B,up,1)*300);
  s+='<g transform="translate(270,30)"><text class="pl" x="0" y="0">'+esc(tr('Price','Preço','Precio'))+'</text><rect class="f2" x="0" y="10" width="'+bw(B)+'" height="26" rx="4"/><text class="pl" x="'+(bw(B)+6)+'" y="28">'+r2(B)+'</text>'+
   '<rect class="f1" x="0" y="56" width="'+bw(up)+'" height="26" rx="4"/><text class="pl" x="'+(bw(up)+6)+'" y="74">'+(c>=0?'+':'')+c+'% → '+r2(up)+'</text>'+
   '<rect class="'+(Math.abs(back-B)<1e-9?'f2':'bad')+'" x="0" y="102" width="'+bw(back)+'" height="26" rx="4"/><text class="pl" x="'+(bw(back)+6)+'" y="120">'+(c>=0?'−':'+')+Math.abs(c)+'% → '+r2(back)+'</text></g></svg>';
  return{html:s+RO([[p+'% '+tr('of','de','de')+' '+r2(B),r2(p/100*B),'hi'],[tr('As a decimal','Em decimal','En decimal'),r2(p/100)],[tr('Up then down','Sobe e depois desce','Sube y luego baja'),r2(B)+' → '+r2(back),Math.abs(back-B)<1e-9?'':'bad']])}}},
 balance:{ctl:[['a',1,6,1],['b',0,12,1],['c',1,40,1],['step',0,3,1]],draw(st){const a=+st.a,b=+st.b,c=+st.c,k=+st.step;const x=(c-b)/a;
  const L1=k<2?[a,b]:k<3?[a,0]:[1,0],R1=k<2?[0,c]:k<3?[0,c-b]:[0,x];
  const blocks=(nx,n1,cx)=>{let h='',i=0;for(let j=0;j<nx;j++,i++)h+='<rect class="xb" x="'+(cx-70+(i%6)*24)+'" y="'+(150-Math.floor(i/6)*24)+'" width="22" height="22" rx="4"/><text class="xt" x="'+(cx-59+(i%6)*24)+'" y="'+(166-Math.floor(i/6)*24)+'" text-anchor="middle">x</text>';
   const m=Math.round(Math.min(n1,30));for(let j=0;j<m;j++,i++)h+='<circle class="one" cx="'+(cx-59+(i%6)*24)+'" cy="'+(161-Math.floor(i/6)*24)+'" r="9"/>';return h+(n1>30||n1%1?'<text class="pl" x="'+cx+'" y="196" text-anchor="middle">'+r2(n1)+'</text>':'')};
  const s='<svg class="mx-svg" viewBox="0 0 620 230"><path class="beam" d="M90 176H530"/><path class="post" d="M310 176L290 220H330Z"/>'+blocks(L1[0],L1[1],170)+blocks(R1[0],R1[1],450)+'</svg>';
  const eq=['','',''];const E=[a+'x + '+b+' = '+c,a+'x + '+b+' − '+b+' = '+c+' − '+b,a+'x = '+(c-b)+'   →   '+a+'x ÷ '+a+' = '+(c-b)+' ÷ '+a,'x = '+r2(x)];
  return{units:3,html:s+RO([[tr('Step','Passo','Paso')+' '+k,E[k],'hi'],[tr('Check','Conferir','Comprobar'),a+' · '+r2(x)+' + '+b+' = '+r2(a*x+b)]])}}},
 func:{ctl:[['fn','seg',Object.keys(F).slice(0,6)],['x',-4,4,0.5]],draw(st){const f=F[st.fn]||F['x²'],x=+st.x,y=f(x);const P=Plot({x:[-4.5,4.5],y:[-4,8],xl:'x',yl:'y'});P.fn(f);
  if(isFinite(y)&&y>-4&&y<8){P.ln(x,0,x,y,'gd');P.ln(0,y,x,y,'gd');P.pt(x,y,'p','('+r2(x)+', '+r2(y)+')')}P.pt(x,0,'q');
  return{html:P.svg()+RO([['x',r2(x)],['f(x) = '+st.fn,isFinite(y)?r2(y):tr('undefined','indefinido','indefinido'),isFinite(y)?'hi':'bad']])}}},
 linear:{ctl:[['m',-4,4,0.25],['b',-6,6,0.5]],draw(st){const m=+st.m,b=+st.b;const P=Plot({x:[-6,6],y:[-8,8],xl:'x',yl:'y'});P.fn(x=>m*x+b);P.pt(0,b,'p','b = '+r2(b));
  P.ln(1,m+b,2,m+b,'run');P.ln(2,m+b,2,2*m+b,'rise');P.pt(1,m+b,'q');P.pt(2,2*m+b,'q');P.txt(2.15,1.5*m+b,'Δy = '+r2(m),'pl');
  if(m!==0)P.pt(-b/m,0,'p2','x = '+r2(-b/m),8,18);
  return{html:P.svg()+RO([['y = mx + b','y = '+r2(m)+'x '+sg(b),'hi'],[tr('slope','inclinação','pendiente')+' m',r2(m)],[tr('intercept','intercepto','ordenada')+' b',r2(b)],[tr('root','raiz','raíz'),m?r2(-b/m):'—']])}}},
 prop:{ctl:[['k',10,120,5],['n',1,10,1]],draw(st){const k=+st.k,n=+st.n;const P=Plot({x:[0,11],y:[0,1300],xl:tr('servings','porções','raciones'),yl:'g',ox:1});P.fn(x=>k*x);for(let i=1;i<=10;i++)P.pt(i,k*i,'q');P.ln(n,0,n,k*n,'gd');P.ln(0,k*n,n,k*n,'gd');P.pt(n,k*n,'p',n+' → '+r2(k*n)+' g');
  return{html:P.svg()+RO([['y = k·x','y = '+k+'x','hi'],[tr('per serving','por porção','por ración'),k+' g'],[n+' '+tr('servings','porções','raciones'),r2(k*n)+' g','hi']])}}},
 quad:{ctl:[['a',-2,2,0.25],['b',-6,6,0.5],['c',-8,8,0.5]],draw(st){const a=+st.a,b=+st.b,c=+st.c;const P=Plot({x:[-7,7],y:[-10,10],xl:'x',yl:'y'});P.fn(x=>a*x*x+b*x+c);
  const D=b*b-4*a*c;let roots='—';if(a){const vx=-b/(2*a),vy=a*vx*vx+b*vx+c;P.ln(vx,-10,vx,10,'gd');P.pt(vx,vy,'p',tr('vertex','vértice','vértice'));if(D>=0){const r1=(-b-Math.sqrt(D))/(2*a),r_=(-b+Math.sqrt(D))/(2*a);P.pt(r1,0,'p2');P.pt(r_,0,'p2');roots=D?r2(Math.min(r1,r_))+', '+r2(Math.max(r1,r_)):r2(r1)}else roots=tr('none (real)','nenhuma (real)','ninguna (real)')}
  P.pt(0,c,'q','c',8,14);
  return{html:P.svg()+RO([['y = ax² + bx + c','y = '+r2(a)+'x² '+sg(b)+'x '+sg(c),'hi'],['Δ = b² − 4ac',r2(D),D<0?'bad':''],[tr('roots','raízes','raíces'),roots,'hi'],[tr('opens','abre para','abre hacia'),a>0?tr('up','cima','arriba'):a<0?tr('down','baixo','abajo'):'—']])}}},
 growth:{ctl:[['a',1,100,1],['r',-30,50,1],['t',0,20,1]],draw(st){const a=+st.a,r=+st.r,t=+st.t,g=1+r/100,f=x=>a*Math.pow(g,x);const top=Math.max(a*2,f(20)*1.05,10);const P=Plot({x:[0,20],y:[0,Math.min(top,a*40)],xl:'t',yl:'y',ox:1});
  P.fn(x=>a+a*(r/100)*x,'f2');P.fn(f);P.pt(t,f(t),'p',r2(f(t)));const dbl=r>0?Math.log(2)/Math.log(g):NaN;if(isFinite(dbl)&&dbl<=20){P.ln(dbl,0,dbl,2*a,'gd');P.txt(dbl,2*a,'×2','pl')}
  return{html:P.svg()+'<div class="mx-key"><span><i class="k-f"></i>'+esc(tr('exponential','exponencial','exponencial'))+' a·(1 + r)ᵗ</span><span><i class="k-f2"></i>'+esc(tr('linear, same first step','linear, mesmo primeiro passo','lineal, mismo primer paso'))+'</span></div>'+
   RO([['y = '+a+' · '+r2(g)+'ᵗ','t = '+t+' → '+r2(f(t)),'hi'],[tr('doubling time','tempo para dobrar','tiempo de duplicación'),isFinite(dbl)?r2(dbl):'—'],[tr('rule of 72','regra do 72','regla del 72'),r>0?r2(72/r):'—']])}}},
 pyth:{ctl:[['a',1,8,0.5],['b',1,8,0.5]],draw(st){const a=+st.a,b=+st.b,c=Math.hypot(a,b);const k=Math.min(20,115/Math.max(a,b,(a+b)/1.6));const ox=250,oy=175;
  const A=[ox,oy],B=[ox+b*k,oy],C=[ox,oy-a*k];const sq=(p,q,cls,lab)=>{const dx=q[0]-p[0],dy=q[1]-p[1];const r=[q[0]-dy,q[1]+dx],t=[p[0]-dy,p[1]+dx];return '<path class="'+cls+'" d="M'+p+'L'+q+'L'+r+'L'+t+'Z"/><text class="pl" x="'+((p[0]+r[0])/2)+'" y="'+((p[1]+r[1])/2+5)+'" text-anchor="middle">'+lab+'</text>'};
  const s='<svg class="mx-svg" viewBox="0 0 620 340">'+sq(C,A,'sa','a² = '+r2(a*a))+sq(A,B,'sb','b² = '+r2(b*b))+sq(B,C,'sc','c² = '+r2(c*c))+'<path class="tri" d="M'+A+'L'+B+'L'+C+'Z"/><path class="ra" d="M'+(ox+12)+' '+oy+'V'+(oy-12)+'H'+ox+'"/>'+
   '<text class="t" x="'+(ox+6)+'" y="'+(oy-a*k/2)+'">a</text><text class="t" x="'+(ox+b*k/2)+'" y="'+(oy-6)+'" text-anchor="middle">b</text><text class="t" x="'+(ox+b*k/2-8)+'" y="'+(oy-a*k/2+12)+'" text-anchor="end">c</text></svg>';
  return{html:s+RO([['a²','<span class="ca">'+r2(a*a)+'</span>'],['b²','<span class="cb">'+r2(b*b)+'</span>'],['a² + b² = c²',r2(a*a)+' + '+r2(b*b)+' = '+r2(c*c),'hi'],['c = √(a² + b²)',r2(c),'hi']])}}},
 pi:{ctl:[['n',3,96,1]],draw(st){const n=+st.n,R=130,cx=170,cy=165;let poly='';for(let i=0;i<=n;i++){const t=i/n*2*Math.PI-Math.PI/2;poly+=(i?'L':'M')+(cx+R*Math.cos(t)).toFixed(1)+' '+(cy+R*Math.sin(t)).toFixed(1)}
  const per=n*Math.sin(Math.PI/n);const s='<svg class="mx-svg" viewBox="0 0 620 330"><circle class="circ" cx="'+cx+'" cy="'+cy+'" r="'+R+'"/><path class="poly" d="'+poly+'Z"/><line class="l" x1="'+(cx-R)+'" y1="'+cy+'" x2="'+(cx+R)+'" y2="'+cy+'"/><text class="pl" x="'+cx+'" y="'+(cy-6)+'" text-anchor="middle">d = 1</text>'+
   '<g transform="translate(360,60)"><text class="pl" x="0" y="0">'+n+' '+esc(tr('sides','lados','lados'))+'</text><text class="big" x="0" y="50">'+per.toFixed(6)+'</text><text class="pl" x="0" y="80">π = 3.141593</text><text class="pl" x="0" y="110">'+esc(tr('error','erro','error'))+': '+(Math.PI-per).toExponential(2)+'</text></g></svg>';
  return{html:s+RO([[tr('perimeter ÷ diameter','perímetro ÷ diâmetro','perímetro ÷ diámetro'),per.toFixed(6),'hi'],['C = π·d','A = π·r²'],[tr('Archimedes (96 sides)','Arquimedes (96 lados)','Arquímedes (96 lados)'),'3.1408 < π < 3.1429']])}}},
 trig:{ctl:[['th',0,360,5]],draw(st){const th=+st.th,t=th*Math.PI/180,R=110,cx=150,cy=165;const px=cx+R*Math.cos(t),py=cy-R*Math.sin(t);
  let wave='';for(let d=0;d<=th;d+=3)wave+=(d?'L':'M')+(300+d*0.85).toFixed(1)+' '+(cy-R*Math.sin(d*Math.PI/180)).toFixed(1);
  const s='<svg class="mx-svg" viewBox="0 0 620 330"><line class="ax" x1="20" x2="280" y1="'+cy+'" y2="'+cy+'"/><line class="ax" x1="'+cx+'" x2="'+cx+'" y1="30" y2="300"/><circle class="circ" cx="'+cx+'" cy="'+cy+'" r="'+R+'"/>'+
   '<path class="arc" d="M'+(cx+28)+' '+cy+'A28 28 0 '+(th>180?1:0)+' 0 '+(cx+28*Math.cos(t))+' '+(cy-28*Math.sin(t))+'"/><line class="l" x1="'+cx+'" y1="'+cy+'" x2="'+px+'" y2="'+py+'"/><line class="cosl" x1="'+cx+'" y1="'+cy+'" x2="'+px+'" y2="'+cy+'"/><line class="sinl" x1="'+px+'" y1="'+cy+'" x2="'+px+'" y2="'+py+'"/><circle class="p" cx="'+px+'" cy="'+py+'" r="6"/>'+
   '<line class="ax" x1="300" x2="610" y1="'+cy+'" y2="'+cy+'"/><path class="sinw" d="'+wave+'"/><line class="gd" x1="'+px+'" y1="'+py+'" x2="'+(300+th*0.85)+'" y2="'+py+'"/><circle class="p" cx="'+(300+th*0.85)+'" cy="'+py+'" r="5"/><text class="t" x="606" y="'+(cy+16)+'" text-anchor="end">360°</text></svg>';
  return{units:0,html:s+RO([['θ',th+'° = '+r2(t)+' rad'],['<span class="ccos">cos θ</span>',r2(Math.cos(t)),'hi'],['<span class="csin">sin θ</span>',r2(Math.sin(t)),'hi'],['tan θ',Math.abs(Math.cos(t))<1e-9?'—':r2(Math.tan(t))],['sin² + cos²',r2(Math.sin(t)**2+Math.cos(t)**2)]])}}},
 vector:{ctl:[['ux',-5,5,1],['uy',-5,5,1],['vx',-5,5,1],['vy',-5,5,1]],draw(st){const ux=+st.ux,uy=+st.uy,vx=+st.vx,vy=+st.vy;const P=Plot({x:[-10,10],y:[-8,8]});
  const ar=(x0,y0,x1,y1,cls)=>{P.ln(x0,y0,x1,y1,cls);const a=Math.atan2(P.Y(y1)-P.Y(y0),P.X(x1)-P.X(x0));const X=P.X(x1),Y=P.Y(y1);P.add('<path class="'+cls+'h" d="M'+X+' '+Y+'L'+(X-11*Math.cos(a-0.4))+' '+(Y-11*Math.sin(a-0.4))+'L'+(X-11*Math.cos(a+0.4))+' '+(Y-11*Math.sin(a+0.4))+'Z"/>')};
  ar(0,0,ux,uy,'vu');ar(ux,uy,ux+vx,uy+vy,'vv');ar(0,0,ux+vx,uy+vy,'vs');P.txt(ux/2,uy/2+0.6,'u','pl');P.txt(ux+vx/2,uy+vy/2+0.6,'v','pl');
  return{html:P.svg()+RO([['u','('+ux+', '+uy+')'],['v','('+vx+', '+vy+')'],['u + v','('+(ux+vx)+', '+(uy+vy)+')','hi'],['|u + v|',r2(Math.hypot(ux+vx,uy+vy))],['u · v',r2(ux*vx+uy*vy)]])}}},
 limit:{ctl:[['kind','seg',['sin x / x','(1 + 1/n)ⁿ']],['k',0,100,1]],draw(st){const k=+st.k;if(st.kind==='(1 + 1/n)ⁿ'){const n=Math.round(Math.pow(10,k/25));const f=x=>Math.pow(1+1/x,x);const P=Plot({x:[0,4],y:[1.8,2.9],xl:'log₁₀ n'});P.fn(x=>f(Math.pow(10,x)));P.ln(0,Math.E,4,Math.E,'gd');P.txt(0.1,Math.E+0.04,'e ≈ 2.71828','pl');P.pt(Math.log10(n),f(n),'p','n = '+n);
   return{html:P.svg()+RO([['n',n.toLocaleString()],['(1 + 1/n)ⁿ',f(n).toFixed(6),'hi'],['e',Math.E.toFixed(6)]])}}
  const x=Math.max(0.001,3*(1-k/100)),f=x=>x?Math.sin(x)/x:NaN;const P=Plot({x:[-8,8],y:[-0.4,1.2],xl:'x'});P.fn(f);P.add('<circle class="hole" cx="'+P.X(0)+'" cy="'+P.Y(1)+'" r="5"/>');P.pt(x,f(x),'p','x = '+r2(x));P.pt(-x,f(-x),'p');
  return{html:P.svg()+RO([['x → 0',r2(x)],['sin x / x',f(x).toFixed(6),'hi'],[tr('at x = 0','em x = 0','en x = 0'),'0 / 0 — '+tr('undefined','indefinido','indefinido'),'bad'],['lim',tr('approaches 1','se aproxima de 1','se acerca a 1')]])}}},
 deriv:{ctl:[['fn','seg',['x²','x³/3','sin x']],['x0',-2.5,2.5,0.25],['h',0.01,2,0.01]],draw(st){const f=F[st.fn]||F['x²'],df=DF[st.fn]||DF['x²'],x0=+st.x0,h=+st.h;const P=Plot({x:[-3.5,3.5],y:[-3,6],xl:'x',yl:'y'});P.fn(f);
  const sl=(f(x0+h)-f(x0))/h,tl=df(x0);P.fn(x=>f(x0)+tl*(x-x0),'tan');P.fn(x=>f(x0)+sl*(x-x0),'sec');P.pt(x0,f(x0),'p');P.pt(x0+h,f(x0+h),'q');P.ln(x0,f(x0),x0+h,f(x0),'run');P.ln(x0+h,f(x0),x0+h,f(x0+h),'rise');
  return{units:0,html:P.svg()+'<div class="mx-key"><span><i class="k-sec"></i>'+esc(tr('secant','secante','secante'))+'</span><span><i class="k-tan"></i>'+esc(tr('tangent','tangente','tangente'))+'</span></div>'+
   RO([['h',r2(h)],['[f(x+h) − f(x)] / h',r2(sl),'hi'],["f'(x) = "+({'x²':'2x','x³/3':'x²','sin x':'cos x'}[st.fn]||'2x'),r2(tl),'hi'],[tr('difference','diferença','diferencia'),r2(Math.abs(sl-tl))]])}}},
 optim:{ctl:[['w',0.5,9.5,0.25]],draw(st){const w=+st.w,P0=20,hh=P0/2-w,A=w*hh;const P=Plot({x:[0,10],y:[0,30],xl:tr('width','largura','ancho'),yl:tr('area','área','área'),ox:1,w:360,h:300});P.fn(x=>x*(10-x));P.pt(w,A,'p',r2(A));P.pt(5,25,'q','max',8,-8);
  const k=16,rx=410,ry=40;const s='<svg class="mx-svg" viewBox="0 0 620 300">'+P.svg().replace(/^<svg[^>]*>|<\/svg>$/g,'')+'<rect class="room" x="'+rx+'" y="'+ry+'" width="'+w*k+'" height="'+hh*k+'"/><text class="pl" x="'+(rx+w*k/2)+'" y="'+(ry+hh*k+16)+'" text-anchor="middle">'+r2(w)+'</text><text class="pl" x="'+(rx+w*k+6)+'" y="'+(ry+hh*k/2)+'">'+r2(hh)+'</text></svg>';
  return{html:s+RO([[tr('perimeter','perímetro','perímetro'),'20 m'],['A(w) = w · (10 − w)',r2(A)+' m²','hi'],["A'(w) = 10 − 2w",r2(10-2*w),Math.abs(10-2*w)<1e-9?'hi':''],[tr('best','melhor','mejor'),'w = 5 → 25 m²']])}}},
 integral:{ctl:[['fn','seg',['x²','sin x','√x']],['n',1,60,1],['b',0.5,3,0.25]],draw(st){const f=F[st.fn]||F['x²'],I=IF[st.fn]||IF['x²'],n=+st.n,a=0,b=+st.b,dx=(b-a)/n;const top=Math.max(1.2,f(b)*1.15,1.1);const P=Plot({x:[-0.2,3.2],y:[-0.2,Math.max(1.2,Math.min(10,top))],xl:'x',yl:'y'});
  let sum=0;for(let i=0;i<n;i++){const x=a+i*dx,y=f(x+dx/2);sum+=y*dx;P.rect(x,0,x+dx,y,'rr')}P.fn(f);const ex=I(b)-I(a);
  return{units:0,html:P.svg()+RO([['n',n],[tr('sum of rectangles','soma dos retângulos','suma de rectángulos'),r2(sum),'hi'],['∫₀^'+r2(b)+' '+st.fn+' dx',r2(ex),'hi'],[tr('error','erro','error'),Math.abs(sum-ex).toExponential(1)]])}}},
 seq:{ctl:[['kind','seg',[['arith',['arithmetic','aritmética','aritmética']],['geom',['geometric','geométrica','geométrica']]]],['a1',1,10,1],['d',-3,5,0.5],['n',2,12,1]],draw(st){const g=st.kind==='geom',a1=+st.a1,d=+st.d,n=+st.n;
  const r=g?(d<=0?0.5:d):0;const t=i=>g?a1*Math.pow(r,i):a1+d*i;const vals=[...Array(n).keys()].map(t);let sum=0;const mx=Math.max(...vals.map(Math.abs),1);
  let s='<svg class="mx-svg" viewBox="0 0 620 260"><line class="ax" x1="20" x2="600" y1="200" y2="200"/>';const bw=560/12;
  vals.forEach((v,i)=>{sum+=v;const h=v/mx*170;s+='<rect class="'+(v>=0?'f1':'bad')+'" x="'+(26+i*bw)+'" y="'+(v>=0?200-h:200)+'" width="'+(bw-6)+'" height="'+Math.abs(h)+'" rx="3"/><text class="t" x="'+(26+i*bw+bw/2-3)+'" y="'+(v>=0?194-h:214-h)+'" text-anchor="middle">'+r2(v)+'</text>'});
  s+='</svg>';return{html:s+RO([[g?'aₙ = a₁ · rⁿ⁻¹':'aₙ = a₁ + (n − 1)d',g?'r = '+r2(r):'d = '+r2(d),'hi'],['a'+n,r2(t(n-1))],['S'+n,r2(sum),'hi'],[g&&r<1?tr('infinite sum','soma infinita','suma infinita'):'',g&&r<1?r2(a1/(1-r)):'']].filter(x=>x[0]))}}},
 log:{ctl:[['base','seg',['2','10','e']],['x',0.25,16,0.25]],draw(st){const b=st.base==='e'?Math.E:+st.base,x=+st.x,lg=Math.log(x)/Math.log(b);const P=Plot({x:[-3,8],y:[-3,8],xl:'x',yl:'y'});
  P.fn(t=>Math.pow(b,t),'f2');P.fn(t=>t>0?Math.log(t)/Math.log(b):NaN);P.fn(t=>t,'gd');if(x<=8){P.pt(x,lg,'p','('+r2(x)+', '+r2(lg)+')');P.pt(lg,x,'q')}
  return{html:P.svg()+'<div class="mx-key"><span><i class="k-f2"></i>y = '+esc(st.base)+'ˣ</span><span><i class="k-f"></i>y = log<sub>'+esc(st.base)+'</sub> x</span></div>'+
   RO([['log'+(st.base==='e'?' (ln)':'<sub>'+st.base+'</sub>')+' '+r2(x),r2(lg),'hi'],[tr('check','conferir','comprobar'),esc(st.base)+'<sup>'+r2(lg)+'</sup> = '+r2(Math.pow(b,lg))],[tr('×2 in x adds','×2 em x soma','×2 en x suma'),r2(Math.log(2)/Math.log(b))]])}}},
 system:{ctl:[['m1',-3,3,0.25],['b1',-6,6,0.5],['m2',-3,3,0.25],['b2',-6,6,0.5]],draw(st){const m1=+st.m1,b1=+st.b1,m2=+st.m2,b2=+st.b2;const P=Plot({x:[-8,8],y:[-8,8],xl:'x',yl:'y'});P.fn(x=>m1*x+b1);P.fn(x=>m2*x+b2,'f2');
  let sol;if(m1===m2)sol=b1===b2?tr('infinitely many (same line)','infinitas (mesma reta)','infinitas (misma recta)'):tr('none (parallel)','nenhuma (paralelas)','ninguna (paralelas)');else{const x=(b2-b1)/(m1-m2),y=m1*x+b1;P.pt(x,y,'p','('+r2(x)+', '+r2(y)+')');sol='x = '+r2(x)+', y = '+r2(y)}
  return{html:P.svg()+RO([['y = '+r2(m1)+'x '+sg(b1),'',''],['y = '+r2(m2)+'x '+sg(b2),'',''],[tr('solution','solução','solución'),sol,m1===m2?'bad':'hi']].map(r=>r[1]===''?[r[0],'&nbsp;']:r))}}},
 fit:{ctl:[['model','seg',[['lin',['linear','linear','lineal']],['exp',['exponential','exponencial','exponencial']]]],['k',0,100,1]],draw(st){const lin=st.model==='lin',k=+st.k;
  const f=lin?(t=>90-k/100*2.5*t):(t=>22+68*Math.exp(-k/1000*t));const P=Plot({x:[0,55],y:[0,100],xl:tr('minutes','minutos','minutos'),yl:'°C',ox:1});
  P.ln(0,22,55,22,'gd');P.txt(54,24,tr('room 22 °C','ambiente 22 °C','ambiente 22 °C'),'t','end');let se=0;COFFEE.forEach(([t,y])=>{const p=f(t);se+=(y-p)**2;P.ln(t,y,t,p,'res');P.pt(t,y,'q')});P.fn(f);
  const rmse=Math.sqrt(se/COFFEE.length);
  return{html:P.svg()+RO([[lin?'T = 90 − '+r2(k/100*2.5)+'·t':'T = 22 + 68·e^(−'+r2(k/1000)+'·t)','',''],[tr('average error','erro médio','error medio')+' (RMSE)',r2(rmse)+' °C',rmse<1.5?'hi':rmse>6?'bad':''],[tr('after 2 hours','depois de 2 horas','tras 2 horas'),r2(f(120))+' °C',f(120)<0?'bad':'']].map(r=>r[1]===''?[r[0],'&nbsp;']:r))}}}
};
function computeStates(l){return l.steps.map(()=>({}))}
function Scene(el){
 el.innerHTML='<div class="mx"><div class="mx-ctl"></div><div class="mx-main" aria-live="polite"></div></div>';
 const ctl=el.querySelector('.mx-ctl'),main=el.querySelector('.mx-main');
 const api={l:null,k:0,st:null,timer:null,_pl:false,paused:false};
 function controls(){const st=api.st,Md=M[st.m];if(!Md){ctl.innerHTML='';return}
  ctl.innerHTML=Md.ctl.filter(c=>!(st.lock||[]).includes(c[0])).map(c=>{const k=c[0],v=st[k];
   if(c[1]==='seg')return '<div class="seg" role="group">'+c[2].map(o=>{const ov=Array.isArray(o)?o[0]:o,ol=Array.isArray(o)?T(o[1]):o;return '<button type="button" data-k="'+k+'" data-v="'+esc(ov)+'" class="'+(ov===v?'on':'')+'">'+esc(ol)+'</button>'}).join('')+'</div>';
   return '<label><span>'+esc(k.replace(/^th$/,'θ').replace(/^x0$/,'x₀').replace(/^a1$/,'a₁'))+'</span><input type="range" data-k="'+k+'" min="'+c[1]+'" max="'+c[2]+'" step="'+c[3]+'" value="'+v+'"><b>'+r2(+v)+'</b></label>'}).join('');
  ctl.querySelectorAll('[data-k]').forEach(i=>{const k=i.dataset.k;['keydown','keyup','keypress'].forEach(t=>i.addEventListener(t,e=>e.stopPropagation()));
   if(i.tagName==='BUTTON')i.onclick=()=>{stop();ctl.querySelectorAll('[data-k="'+k+'"]').forEach(x=>x.classList.toggle('on',x===i));api.st[k]=i.dataset.v;draw()};
   else i.oninput=()=>{stop();api.st[k]=+i.value;i.parentNode.querySelector('b').textContent=r2(+i.value);draw()}})}
 function syncCtl(){ctl.querySelectorAll('input[type=range]').forEach(i=>{const v=api.st[i.dataset.k];i.value=v;i.parentNode.querySelector('b').textContent=r2(+v)})}
 function draw(){const Md=M[api.st.m];if(!Md){main.innerHTML='';return}main.innerHTML=Md.draw(api.st).html}
 const stop=()=>{clearTimeout(api.timer);api._pl=false};
 function load(v,anim){stop();api.st=JSON.parse(JSON.stringify(v));controls();const tw=api.st.tween;const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!anim||red||!tw){draw();return}const [k,a,b]=tw;const N=36;let i=0;api.st[k]=a;syncCtl();draw();api._pl=true;
  const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}i++;const u=i/N,e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;const c=(M[api.st.m].ctl.find(x=>x[0]===k)||[0,0,0,0])[3]||0;let val=a+(b-a)*e;if(c)val=Math.round(val/c)*c;api.st[k]=+val.toFixed(4);syncCtl();draw();
   if(i<N)api.timer=setTimeout(go,55);else{api._pl=false;api.st[k]=b;syncCtl();draw()}};api.timer=setTimeout(go,350)}
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{api.paused=false;api.k=k;let j=k;while(j>0&&!((api.l.steps[j]||{}).v))j--;load(Object.assign({},api.l.v||{},(api.l.steps[j]||{}).v||{}),anim)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.st){controls();draw()}};
 api.lab=v=>{api.l=null;load(v,false)};
 return api}
function legendHTML(){return '<span>'+esc(tr('Drag the sliders above the figure: the picture and the numbers update together.','Arraste os controles acima da figura: o desenho e os números mudam juntos.','Arrastra los controles sobre la figura: el dibujo y los números cambian juntos.'))+'</span>'}
function lab(box,C){const D=C.data||{},ex=D.examples||[];
 box.innerHTML='<div class="mx-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+ex.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C.L(m.label))+'</button>').join('')+
  '</div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage mx-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const go=i=>{box.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));scn.lab(ex[i].v)};
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));if(ex.length)go(0);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab};
})();
