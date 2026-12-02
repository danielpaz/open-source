
window.SX=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function T(v){if(v==null)return'';if(Array.isArray(v))return v[LI]!=null?v[LI]:v[0];if(typeof v==='object')return v[['en','pt','es'][LI]]||v.en||'';return String(v)}
function md(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')}
/* ---------- icons ---------- */
const IP={
server:'<rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01"/>',
db:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
users:'<circle cx="9" cy="8" r="3"/><path d="M3 19c.6-3 2.9-4.8 6-4.8s5.4 1.8 6 4.8M15.5 5.3a3 3 0 0 1 0 5.4M17.5 14.5c1.9.6 3.1 2.2 3.5 4.5"/>',
bolt:'<path d="M13 3 5 13.5h6L10.5 21 19 10.5h-6z"/>',
split:'<circle cx="6" cy="12" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 12h4l4-5M12 12l4 5"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2M14 9l2 2"/>',
shield:'<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
chart:'<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
queue:'<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M8 7v10M13 7v10"/>',
mail:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="m4 7 8 6 8-6"/>',
bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
box:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
cloud:'<path d="M7 18a4.5 4.5 0 1 1 .8-8.9A6 6 0 0 1 19 10.5a3.8 3.8 0 0 1-.5 7.5z"/>',
hash:'<path d="M5 9h15M4 15h15M10 4 8 20M16 4l-2 16"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
phone:'<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
laptop:'<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>',
flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
alert:'<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
pause:'<path d="M9 5v14M15 5v14"/>',
play:'<path d="M7 4.5v15l12-7.5z"/>',
arrowr:'<path d="M4 12h16M14 6l6 6-6 6"/>',
arrowl:'<path d="M20 12H4M10 6l-6 6 6 6"/>',
chev:'<path d="m9 5 7 7-7 7"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
book:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
flask:'<path d="M9.5 3h5M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/>',
target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
sum:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
folder:'<path d="M3 6.5V18a1.5 1.5 0 0 0 1.5 1.5h15A1.5 1.5 0 0 0 21 18V9a1.5 1.5 0 0 0-1.5-1.5H12l-2-2.5H4.5A1.5 1.5 0 0 0 3 6.5z"/>',
doc:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
kb:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
gauge:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/>',
dollar:'<path d="M12 3v18M16.5 7.5c-.6-1.4-2.3-2.3-4.5-2.3-2.6 0-4.3 1.3-4.3 3.2 0 4.5 9 2.4 9 7 0 2-1.9 3.4-4.7 3.4-2.4 0-4.3-1-5-2.8"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
pin:'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
idea:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
x2:'<path d="M18.9 3H22l-7.2 8.2L23 21h-6.6l-5.1-6.4L5.4 21H2.3l7.7-8.8L2 3h6.7l4.6 5.9z"/>'
};
function ic(n,extra){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" '+(extra||'')+'>'+(IP[n]||IP.box)+'</svg>'}
function sic(n,x,y,s,col){const k=s/24;return '<g transform="translate('+(x-s/2)+','+(y-s/2)+') scale('+k+')" fill="none" stroke="'+(col||'var(--ink)')+'" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+(IP[n]||IP.box)+'</g>'}

/* ---------- palettes ---------- */
const PAL={
 light:{blue:['#dbe8f7','#bcd2ee','#a2c0e6'],yellow:['#fde7b4','#f8d083','#efbb5e'],orange:['#fcdcbd','#f6bd8b','#ec9f63'],green:['#e1f0d6','#c6e3b0','#a6d18b'],violet:['#eae1f7','#d3c5ee','#bba8e2'],red:['#f9dbd5','#f0b1a7','#e48d80'],gray:['#f1e9de','#ddd2c3','#cbbfae'],teal:['#d5f0ea','#addfd5','#8bcfc1'],pink:['#f8dfe8','#efbcd0','#e39db8'],slab:['#f8f1e7','#e6dccd','#d6cab9'],ink:['#3a352f','#2a2621','#1d1b18']},
 dark:{blue:['#3d5470','#2f425a','#26364a'],yellow:['#6a5833','#56472a','#463a22'],orange:['#6d5038','#58412e','#473426'],green:['#46583a','#38472e','#2d3a25'],violet:['#55436e','#45375a','#382d4a'],red:['#6e423a','#59352f','#482b26'],gray:['#4a433a','#3c362f','#312c26'],teal:['#2f5852','#264842','#1f3b36'],pink:['#6a4152','#563543','#462b37'],slab:['#38322b','#2d2823','#25211c'],ink:['#d9d0c2','#bdb4a6','#a39a8c']}
};
let THEME='light';
function pc(c){return (PAL[THEME][c]||PAL[THEME].gray)}

/* ---------- iso geometry ---------- */
const S=46, CX=0.866;
function P(x,y,z){return [(x-y)*S*CX,(x+y)*S*0.5-(z||0)]}
function pts(a){return a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}
function poly(a,fill,cls){return '<polygon points="'+pts(a)+'" fill="'+fill+'" stroke="var(--edge)" stroke-width="1.6" stroke-linejoin="round"'+(cls?' class="'+cls+'"':'')+'/>'}
// box relative to node origin (0,0) footprint w x d (grid half sizes), height h px, z base
function box(w,d,h,col,z){z=z||0;const c=pc(col);
 const N=P(-w,-d,z),E=P(w,-d,z),Sx=P(w,d,z),W=P(-w,d,z);
 const up=q=>[q[0],q[1]-h];
 return poly([W,Sx,up(Sx),up(W)],c[1])+poly([Sx,E,up(E),up(Sx)],c[2])+poly([up(N),up(E),up(Sx),up(W)],c[0]);}
function shadow(w,d){const a=P(-w,-d),b=P(w,-d),c=P(w,d),e=P(-w,d);return '<polygon points="'+pts([a,b,c,e].map(p=>[p[0]+3,p[1]+4]))+'" fill="var(--drop)" opacity=".13"/>'}
function textLbl(t,x,y,cls,anchor){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'middle')+'" class="'+cls+'">'+esc(t)+'</text>'}
function pill(x,y,txt,o){o=o||{};const fs=10.5,w=Math.max(28,txt.length*6.4+(o.icon?30:16)),h=21;
 return '<g class="pill '+(o.cls||'')+'" transform="translate('+(x-w/2)+','+(y-h/2)+')"><rect width="'+w+'" height="'+h+'" rx="10.5"/>'+(o.icon?sic(o.icon,13,h/2,12):'')+'<text x="'+(o.icon?w/2+7:w/2)+'" y="'+(h/2+3.8)+'" text-anchor="middle">'+esc(txt)+'</text></g>'}
function gauge(x,y,v,o){o=o||{};const w=70,h=19;const col=v>=85?'var(--red)':v>=65?'#e8a33a':'var(--green-3)';
 return '<g class="gauge" transform="translate('+(x-w/2)+','+(y-h/2)+')"><rect class="bg" width="'+w+'" height="'+h+'" rx="9.5"/>'+sic('cpu',11,h/2,11)+'<rect x="20" y="7" width="22" height="5" rx="2.5" fill="var(--line)"/><rect x="20" y="7" width="'+(22*Math.min(v,100)/100).toFixed(1)+'" height="5" rx="2.5" fill="'+col+'"/><text x="57" y="13.2" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--ink)">'+Math.round(v)+'%</text></g>'}

/* node renderers: return {svg, top (y of top in px rel), r (footprint radius grid)} */
const NR={
 cube(n){const w=n.w||.85,d=n.d||w,h=n.h||48;const col=n.c||'blue';
  let s=shadow(w,d)+box(w,d,h,col);
  const tp=P(0,0,h);
  if(n.i)s+=sic(n.i,tp[0],tp[1]-(n.l?8:0),16);
  const lab=T(n.l),sub=T(n.s);const fy=(w+d)*S*0.5-h+(sub?2:6);
  if(lab){const lines=lab.split('\n');const y0=fy-(lines.length-1)*7.5-(sub?6:0);lines.forEach((ln,i)=>{s+=textLbl(ln,0,y0+i*15,'lbl halo')})}
  if(sub)s+=textLbl(sub,0,fy+(lab.split('\n').length-1)*7.5+8,'sl halo');
  return{svg:s,top:-(w+d)*S*0.5-h-4,r:Math.max(w,d)};},
 db(n){const r=n.w||0.9,k=n.k||3,dh=n.h||15,cols=n.cs||[n.c||'violet','green','green'];const rx=r*S*CX*1.414*0.86,ry=rx*0.5;let s='<ellipse cx="3" cy="5" rx="'+rx+'" ry="'+ry+'" fill="var(--drop)" opacity=".13"/>';
  for(let i=0;i<k;i++){const y0=-i*dh,c=pc(cols[i%cols.length]);
   s+='<path d="M'+(-rx)+','+y0+' v'+(-dh)+' a'+rx+','+ry+' 0 0 1 '+(2*rx)+',0 v'+dh+' a'+rx+','+ry+' 0 0 1 '+(-2*rx)+',0z" fill="'+c[1]+'" stroke="var(--edge)" stroke-width="1.6"/>';}
  const ty=-k*dh,c=pc(cols[(k-1)%cols.length]);s+='<ellipse cx="0" cy="'+ty+'" rx="'+rx+'" ry="'+ry+'" fill="'+c[0]+'" stroke="var(--edge)" stroke-width="1.6"/>';
  s+=sic(n.i||'db',0,ty,13);
  return{svg:s,top:ty-ry-4,r:r,lab:1};},
 laptop(n){let s=shadow(1.15,1.15)+box(1.15,1.15,12,'slab');const z=12;
  s+=box(0.7,0.55,4,'gray',z);
  const a=P(-0.7,-0.55,z+4),b=P(-0.7,0.55,z+4);
  const H=44,t=10;const sc=[a,b,[b[0]-t,b[1]-H],[a[0]-t,a[1]-H]];
  s+=poly(sc,'#2b2722');
  const m=(u,v)=>[a[0]+(b[0]-a[0])*u-t*v,a[1]+(b[1]-a[1])*u-H*v];
  s+=poly([m(.1,.12),m(.9,.12),m(.9,.9),m(.1,.9)],'#f4ede4');
  s+=poly([m(.18,.5),m(.82,.5),m(.82,.72),m(.18,.72)],'#cbb8ec');
  s+=poly([m(.18,.78),m(.6,.78),m(.6,.84),m(.18,.84)],'#e8834d');
  return{svg:s,top:-H-36,r:1.15,lab:1};},
 phone(n){let s=shadow(1,1)+box(1,1,12,'slab');const z=12;const a=P(-0.15,-0.35,z),b=P(-0.15,0.45,z);const H=58;
  const sc=[a,b,[b[0],b[1]-H],[a[0],a[1]-H]];s+=poly(sc,'#2b2722');
  const m=(u,v)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-H*v];
  s+=poly([m(.12,.07),m(.88,.07),m(.88,.93),m(.12,.93)],'#efe8f8');
  s+=poly([m(.2,.55),m(.8,.55),m(.8,.7),m(.2,.7)],'#cbb8ec');s+=poly([m(.2,.3),m(.65,.3),m(.65,.42),m(.2,.42)],'#cfe3b2');
  return{svg:s,top:-H-30,r:1,lab:1};},
 crowd(n){const w=n.w||1.5;let s=shadow(w,w)+box(w,w,12,'slab');const cols=['#cbb8ec','#a6d18b','#f6bd8b','#bcd2ee','#f0b1a7','#f8d083'];const k=n.n||4;
  const pp=[];for(let i=0;i<k;i++)for(let j=0;j<k;j++){pp.push([-w*0.7+i*(1.4*w/(k-1)),-w*0.7+j*(1.4*w/(k-1)),(i*7+j*3)%6])}
  pp.sort((p,q)=>(p[0]+p[1])-(q[0]+q[1]));
  pp.forEach(p=>{const q=P(p[0],p[1],12);s+='<rect x="'+(q[0]-4.5)+'" y="'+(q[1]-15)+'" width="9" height="13" rx="4" fill="'+cols[p[2]]+'" stroke="var(--edge)" stroke-width="1.3"/><circle cx="'+q[0]+'" cy="'+(q[1]-19)+'" r="3.8" fill="#f3e2cf" stroke="var(--edge)" stroke-width="1.3"/>'});
  return{svg:s,top:-w*S*0.5-30,r:w,lab:1};},
 person(n){let s=shadow(.55,.55)+box(.55,.55,9,'slab');const col=pc(n.c||'violet')[1];const q=P(0,0,9);
  s+='<rect x="'+(q[0]-7)+'" y="'+(q[1]-24)+'" width="14" height="20" rx="6.5" fill="'+col+'" stroke="var(--edge)" stroke-width="1.5"/><circle cx="'+q[0]+'" cy="'+(q[1]-29)+'" r="5.5" fill="#f3e2cf" stroke="var(--edge)" stroke-width="1.5"/>';
  return{svg:s,top:-44,r:.6,lab:1};},
 queue(n){const w=n.w||1.6,d=n.d||0.5,h=n.h||26;let s=shadow(w,d)+box(w,d,h,n.c||'yellow');
  const k=n.k==null?4:n.k;for(let i=0;i<k;i++){const x=w-0.35-i*0.55;if(x<-w+0.2)break;const a=P(x-0.2,-d+0.12,h),b=P(x+0.2,-d+0.12,h),c=P(x+0.2,d-0.12,h),e=P(x-0.2,d-0.12,h);s+=poly([a,b,c,e],'#fff8ec')}
  if(n.l){s+=textLbl(T(n.l),0,P(0,d,h*0.4)[1]+6,'lbl')}
  return{svg:s,top:P(0,0,h)[1]-d*S*0.5-6,r:Math.max(w,d)};},
 disc(n){const r=n.w||1,h=n.h||14,c=pc(n.c||'teal');const rx=r*S*CX*1.25,ry=rx*0.5;
  let s='<ellipse cx="3" cy="5" rx="'+rx+'" ry="'+ry+'" fill="var(--drop)" opacity=".13"/><path d="M'+(-rx)+',0 v'+(-h)+' a'+rx+','+ry+' 0 0 1 '+(2*rx)+',0 v'+h+' a'+rx+','+ry+' 0 0 1 '+(-2*rx)+',0z" fill="'+c[1]+'" stroke="var(--edge)" stroke-width="1.6"/><ellipse cy="'+(-h)+'" rx="'+rx+'" ry="'+ry+'" fill="'+c[0]+'" stroke="var(--edge)" stroke-width="1.6"/>';
  s+=sic(n.i||'globe',0,-h,18);
  if(n.l)s+=textLbl(T(n.l),0,-h+ry+22,'lbl halo');
  return{svg:s,top:-h-ry-6,r:r};},
 doc(n){let s='';const c=pc(n.c||'gray');for(let i=2;i>=0;i--){const o=i*5;s+='<g transform="translate('+o+','+(-o)+')"><rect x="-17" y="-48" width="34" height="42" rx="3" fill="'+(i?c[1]:c[0])+'" stroke="var(--edge)" stroke-width="1.5"/></g>'}
  s+=sic(n.i||'file',0,-27,16);return{svg:s,top:-64,r:.6,lab:1};},
 zone(n){const w=n.w||2,d=n.d||2;const c=n.c||'green';const col=c==='red'?'var(--red)':c==='violet'?'#bba8e2':c==='blue'?'#a2c0e6':c==='yellow'?'#efbb5e':'var(--green-3)';
  const a=P(-w,-d),b=P(w,-d),e=P(w,d),f=P(-w,d);
  let s='<polygon points="'+pts([a,b,e,f])+'" fill="'+col+'" fill-opacity=".1" stroke="'+col+'" stroke-width="1.6" stroke-dasharray="'+(n.dash===0?'0':'6 5')+'"/>';
  if(n.l){const q=P(w,d);s+='<text x="'+q[0]+'" y="'+(q[1]+15)+'" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--muted)" letter-spacing=".06em">'+esc(T(n.l).toUpperCase())+'</text>'}
  return{svg:s,top:0,r:0,flat:1};}
};

/* ---------- legend kinds ---------- */
const FK={req:{c:'#e8834d'},res:{c:'#7fc278'},hs:{c:'transparent',ring:'#7fc278'},err:{c:'#e5534b'},wr:{c:'#9b84dc'},rd:{c:'#6aa4dd'},push:{c:'#4f9fe0'},hb:{c:'transparent',ring:'#e8834d'},ev:{c:'#e8b44a'},heavy:{c:'#c0683a',sq:1},line:{c:null}};

/* ---------- state ---------- */
const A=p=>p?[(p[0]+2*p[1])/2,(2*p[1]-p[0])/2]:p;
function conv(L){if(L._c)return;L._c=1;Object.values(L.nodes).forEach(n=>n.p=A(n.p));L.steps.forEach(s=>{if(s.pos)Object.keys(s.pos).forEach(k=>s.pos[k]=A(s.pos[k]));if(s.tags)s.tags.forEach(t=>{const q=A([t[0],t[1]]);t[0]=q[0];t[1]=q[1]});if(s.card)s.card.p=A(s.card.p);(s.e||[]).forEach(e=>{if(e[3]&&e[3].via)e[3].via=e[3].via.map(A)})})}

function computeStates(L){const out=[];let st={show:[],e:[],b:{},tags:[],card:null,m:{},pos:{},lab:{},st:{}};
 L.steps.forEach(s=>{const n={show:st.show.slice(),e:st.e,b:st.b,tags:st.tags,card:st.card,m:Object.assign({},st.m),pos:Object.assign({},st.pos),lab:Object.assign({},st.lab),st:st.st};
  if(s.show){const abs=s.show.some(t=>t[0]!=='+'&&t[0]!=='-');let base=abs?[]:n.show.slice();s.show.forEach(t=>{if(t[0]==='-')base=base.filter(x=>x!==t.slice(1));else{const id=t[0]==='+'?t.slice(1):t;if(!base.includes(id))base.push(id)}});n.show=base;}
  if(s.e!==undefined)n.e=s.e||[];
  if(s.b!==undefined)n.b=s.b||{};
  n.tags=s.tags||[];
  if(s.card!==undefined)n.card=s.card;
  if(s.m)Object.assign(n.m,s.m);
  if(s.pos)Object.assign(n.pos,s.pos);
  if(s.lab!==undefined)n.lab=Object.assign({},s.lab||{});
  if(s.st!==undefined)n.st=s.st||{};
  out.push(n);st=n;});
 return out;}

const SCENES=new Set();
function Scene(svg){
 let cur=null,states=[],stepI=0,nodeEls={},flows=[],playing=true,t0=performance.now(),pausedAt=0;const G={};
/* ---------- rendering scene ---------- */
const svgNS='http://www.w3.org/2000/svg';
function nodePos(L,id,s){const p=(s&&s.pos[id])||L.nodes[id].p;return p}
function fitBox(L){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const add=(x,y)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)};
 states.forEach(s=>{s.show.forEach(id=>{const n=L.nodes[id];if(!n)return;const p=nodePos(L,id,s);const r=(n.w||1)+0.4,d=(n.d||n.w||1)+0.4;
  [[-r,-d],[r,-d],[r,d],[-r,d]].forEach(o=>{const q=P(p[0]+o[0],p[1]+o[1]);add(q[0],q[1]);add(q[0],q[1]-(n.t==='zone'?0:(n.h||52)+48))})});
  (s.tags||[]).forEach(t=>{const q=P(t[0],t[1]);const w=T(t[2]).length*3.4+20;add(q[0]-w,q[1]-14);add(q[0]+w,q[1]+14)});
  if(s.card){const q=P(s.card.p[0],s.card.p[1]);add(q[0],q[1]);add(q[0]+(s.card.w||210),q[1]+30+(s.card.rows||s.card.lines||[]).length*17)}});
 const pad=26;return[x0-pad,y0-pad,x1-x0+pad*2,y1-y0+pad*2];}

function buildScene(L,opts){opts=opts||{};svg.innerHTML='';nodeEls={};
 const vb=fitBox(L);svg.setAttribute('viewBox',vb.join(' '));
 const defs=document.createElementNS(svgNS,'defs');defs.innerHTML='<marker id="ah" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="var(--edge)"/></marker>';svg.appendChild(defs);
 ['gz','ge','gn','gb','gp','gc'].forEach(id=>{const g=document.createElementNS(svgNS,'g');G[id]=g;svg.appendChild(g)});
 Object.keys(L.nodes).forEach(id=>{const n=L.nodes[id];const g=document.createElementNS(svgNS,'g');g.setAttribute('class','nd off');g.dataset.id=id;
  (n.t==='zone'?G.gz:G.gn).appendChild(g);nodeEls[id]={g,n,key:''};});}

function drawNode(id,s){const o=nodeEls[id],n=Object.assign({},o.n);if(s.lab[id]!==undefined){n.l=s.lab[id]}
 const ov=(s.st&&s.st[id])||'';if(ov&&typeof ov==='object'){Object.assign(n,ov)}
 const r=NR[n.t||'cube'](n);let svg=r.svg;
 const state=typeof ov==='string'?ov:(ov&&ov.state)||'';
 if(state==='down'){svg='<g opacity=".55" style="filter:grayscale(1)">'+svg+'</g>'+sic('x',0,r.top+8,0)+'<g transform="translate(0,'+(r.top+14)+')"><circle r="11" fill="var(--red)" stroke="var(--ink)" stroke-width="1.5"/>'+sic('x',0,0,13,'#fff')+'</g>'}
 if(r.lab&&(n.l||n.s)){const lab=T(n.l);svg+=pill(0,(n.t==='db'?22:n.t==='doc'?12:n.t==='person'?16:30),lab+(n.s?' · '+T(n.s):''),{icon:n.li||(n.t==='crowd'?'users':n.t==='person'?'user':null),cls:n.lc||''})}
 const key=svg;if(o.key!==key){o.g.innerHTML=svg;o.key=key}
 o.top=r.top;o.r=r.r;o.state=state;}

function render(anim){const L=cur,s=states[stepI];if(!L)return;
 // nodes
 const vis=new Set(s.show);const order=[];
 Object.keys(nodeEls).forEach(id=>{const o=nodeEls[id];const on=vis.has(id);
  if(on){drawNode(id,s);const p=nodePos(L,id,s),q=P(p[0],p[1]);o.g.style.transform='translate('+q[0].toFixed(1)+'px,'+q[1].toFixed(1)+'px)';
   const was=!o.g.classList.contains('off');o.g.classList.remove('off');o.g.classList.toggle('dim',o.state==='dim');
   if(!was&&anim){o.g.classList.remove('pop');void o.g.getBBox;o.g.classList.add('pop')}
   o.sx=q[0];o.sy=q[1];order.push([p[0]+p[1],id]);}
  else{o.g.classList.add('off');o.g.classList.remove('pop')}});
 order.sort((a,b)=>a[0]-b[0]);const gn=G.gn;order.forEach(([,id])=>{if(nodeEls[id].n.t!=='zone')gn.appendChild(nodeEls[id].g)});
 // edges
 const ge=G.ge;ge.innerHTML='';flows=[];
 const gp=G.gp;gp.innerHTML='';
 (s.e||[]).forEach((e,ei)=>{const[a,b,kind,op]=e;const o=op||{};if(!vis.has(a)||!vis.has(b))return;
  const pa=nodePos(L,a,s),pb=nodePos(L,b,s);const ra=(nodeEls[a].r||1)*0.95+0.15,rb=(nodeEls[b].r||1)*0.95+0.25;
  let path=[];if(o.via){path=[pa].concat(o.via,[pb])}else if(o.bend==='x'){path=[pa,[pb[0],pa[1]],pb]}else if(o.bend==='y'){path=[pa,[pa[0],pb[1]],pb]}else path=[pa,pb];
  // trim
  const trim=(p,q,r)=>{const dx=q[0]-p[0],dy=q[1]-p[1],L2=Math.hypot(dx,dy)||1;return[p[0]+dx/L2*r,p[1]+dy/L2*r]};
  path[0]=trim(path[0],path[1],ra);const nl=path.length;path[nl-1]=trim(path[nl-1],path[nl-2],rb);
  const sp=path.map(p=>P(p[0],p[1]));
  const d='M'+sp.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L');
  const dash=o.dash||kind==='hs'||kind==='hb'?' stroke-dasharray="5 5"':'';
  const col=kind==='err'?'var(--red)':'var(--edge)';
  const arrows=o.two?' marker-start="url(#ah)" marker-end="url(#ah)"':o.noarrow?'':' marker-end="url(#ah)"';
  const g=document.createElementNS(svgNS,'g');g.setAttribute('class','edg');
  g.innerHTML='<path d="'+d+'" class="ln" style="stroke:'+col+'" '+dash+arrows+(o.thin?' stroke-width="1.2"':'')+'/>';
  ge.appendChild(g);
  if(o.l){let mid;if(sp.length===2){mid=[(sp[0][0]+sp[1][0])/2,(sp[0][1]+sp[1][1])/2]}else mid=sp[Math.floor(sp.length/2)];
   const off=o.lo||[0,0];gp.insertAdjacentHTML('beforeend',pill(mid[0]+off[0],mid[1]+off[1],T(o.l),{icon:o.li,cls:o.lc||''}))}
  // flows
  const segs=[];let tot=0;for(let i=1;i<sp.length;i++){const l=Math.hypot(sp[i][0]-sp[i-1][0],sp[i][1]-sp[i-1][1]);segs.push([sp[i-1],sp[i],l]);tot+=l}
  const kinds=kind==='line'||kind==='none'?[]:o.both?[kind,o.both===true?'res':o.both]:[kind];
  kinds.forEach((k,ki)=>{const n=Math.max(1,Math.min(o.n||2,Math.ceil(tot/45)));const rev=(ki===1)!==(!!o.rev);
   for(let i=0;i<n;i++){const c=document.createElementNS(svgNS,FK[k]&&FK[k].sq?'rect':'circle');const f=FK[k]||FK.req;
    if(f.sq){c.setAttribute('width',10);c.setAttribute('height',10);c.setAttribute('rx',2)}else c.setAttribute('r',o.big?7:5.2);
    c.setAttribute('fill',f.c==='transparent'?'var(--card)':f.c);c.setAttribute('class','pkt');if(f.ring){c.setAttribute('stroke',f.ring);c.setAttribute('stroke-width','2.2')}
    gp.appendChild(c);flows.push({el:c,segs,tot,rev,ph:i/n+(ki?0.5/n:0)+ei*0.13,sp:(o.sp||1)*(70/Math.max(tot,70)),sq:f.sq})}});
 });
 // badges
 const gb=G.gb;gb.innerHTML='';
 Object.keys(s.b||{}).forEach(id=>{if(!vis.has(id))return;const o=nodeEls[id],b=s.b[id];let y=o.sy+o.top-6;const x=o.sx;let h='';
  if(b.g!=null){h+=gauge(x,y,b.g);y-=24}
  if(b.t!=null){h+=pill(x,y,T(b.t),{icon:b.i,cls:b.c||''});}
  gb.insertAdjacentHTML('beforeend',h)});
 // tags
 (s.tags||[]).forEach(t=>{const q=P(t[0],t[1]);const o=t[3]||{};gb.insertAdjacentHTML('beforeend',pill(q[0],q[1],T(t[2]),{icon:o.i,cls:o.c||''}))});
 // card
 const gc=G.gc;gc.innerHTML='';if(s.card){const c=s.card,q=P(c.p[0],c.p[1]);const w=c.w||210;const rows=c.rows||[];const lines=c.lines||[];const cpl=Math.max(10,(w-24)/6.4);const nl=a=>a.reduce((k,r)=>{const t=Array.isArray(r)&&(r[1]==='hl'||r[1]==='bad')&&typeof r[0]==='string'?r[0]:Array.isArray(r)&&r.length===3&&typeof r[0]!=='string'?T(r):Array.isArray(r)&&typeof r[0]==='string'&&r.length<=3&&r[1]!=='hl'&&r[1]!=='bad'?T(r):T(r);return k+Math.max(1,Math.ceil(String(t).length/cpl))},0);const h=34+(rows.length+nl(lines))*17+(c.ft?16:0);
  let html='<div class="ifc">'+(c.h?'<h6>'+(c.i?ic(c.i,'width="11" height="11"'):'')+esc(T(c.h))+'</h6>':'');
  rows.forEach((r,i)=>{html+='<div class="r'+(r[2]?' '+r[2]:'')+'"><i>'+esc(T(r[0]))+'</i><span>'+esc(T(r[1]))+'</span></div>'});
  lines.forEach(r=>{const cls=Array.isArray(r)&&typeof r[0]==='string'&&(r[1]==='hl'||r[1]==='bad')?r[1]:'';const txt=cls?r[0]:r;html+='<div class="r'+(cls?' '+cls:'')+'">'+esc(T(txt))+'</div>'});
  if(c.ft)html+='<div class="ft">'+esc(T(c.ft))+'</div>';html+='</div>';
  gc.innerHTML='<foreignObject x="'+q[0]+'" y="'+q[1]+'" width="'+w+'" height="'+(h+12)+'"><div xmlns="http://www.w3.org/1999/xhtml" class="fo">'+html+'</div></foreignObject>';
  if(anim)gc.firstChild.classList.add('edg');}
}


 function tick(now){if(!playing)return;const t=(now-t0)/1000;
 flows.forEach(f=>{let u=(t*f.sp*0.55+f.ph)%1;if(f.rev)u=1-u;let d=u*f.tot,p=f.segs[0][0];for(const s of f.segs){if(d<=s[2]){const k=d/(s[2]||1);p=[s[0][0]+(s[1][0]-s[0][0])*k,s[0][1]+(s[1][1]-s[0][1])*k];break}d-=s[2];p=s[1]}
  const fade=Math.min(1,Math.min(u,1-u)*8);f.el.setAttribute('opacity',fade.toFixed(2));
  if(f.sq){f.el.setAttribute('x',(p[0]-5).toFixed(1));f.el.setAttribute('y',(p[1]-5).toFixed(1))}else{f.el.setAttribute('cx',p[0].toFixed(1));f.el.setAttribute('cy',p[1].toFixed(1))}})}
 const api={
  load(L,st){cur=L;states=st;stepI=0;buildScene(L);SCENES.add(api);},
  show(i,anim){stepI=i;render(anim);},
  replay(){Object.values(nodeEls).forEach(o=>o.g.classList.add('off'));t0=performance.now();requestAnimationFrame(()=>render(true));},
  redraw(){Object.values(nodeEls).forEach(o=>o.key='');render(false);},
  pause(p){if(p===playing)return;playing=!p;if(playing)t0+=performance.now()-pausedAt;else pausedAt=performance.now();},
  get playing(){return playing},
  tick,svg,
  destroy(){SCENES.delete(api);}
 };
 return api;
}
function frame(now){requestAnimationFrame(frame);SCENES.forEach(s=>{if(!s.svg.isConnected){SCENES.delete(s);return}if(s.svg.getClientRects().length)s.tick(now)})}
requestAnimationFrame(frame);
return {setLang(i){LI=i},setTheme(t){THEME=t},T,md,ic,IP,conv,computeStates,Scene,FK,esc};
})();
