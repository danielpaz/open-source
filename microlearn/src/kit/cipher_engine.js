/* Cipher.Micro engine: a cryptography workbench. Each mode (Caesar, Vigenère, frequency analysis, XOR, key space, SHA-256,
   passwords, block modes, Diffie–Hellman, RSA, signatures, TLS, certificates, end-to-end) draws its own picture and has live
   controls. All maths runs in the page (SHA-256 included). Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const W={plain:['Plaintext','Texto claro','Texto claro'],cipher:['Ciphertext','Texto cifrado','Texto cifrado'],key:['Key','Chave','Clave'],shift:['Shift','Deslocamento','Desplazamiento'],
 text:['Text','Texto','Texto'],enc:['Encrypt','Cifrar','Cifrar'],dec:['Decrypt','Decifrar','Descifrar'],guess:['Best guess','Melhor palpite','Mejor conjetura'],
 expected:['expected in','esperado em','esperado en'],observed:['in this text','neste texto','en este texto'],lang:['English','português','español'],
 bits:['bits','bits','bits'],differ:['bits differ','bits diferentes','bits distintos'],same:['identical','idênticos','idénticos'],
 hash:['SHA-256','SHA-256','SHA-256'],len:['Length','Tamanho','Longitud'],set:['Characters','Caracteres','Caracteres'],combos:['combinations','combinações','combinaciones'],
 at:['at','a','a'],guesses:['guesses/s','palpites/s','intentos/s'],inst:['instantly','na hora','al instante'],sec:['seconds','segundos','segundos'],min:['minutes','minutos','minutos'],
 hr:['hours','horas','horas'],day:['days','dias','días'],yr:['years','anos','años'],univ:['× the age of the universe','× a idade do universo','× la edad del universo'],
 salt:['Salt','Sal','Sal'],pw:['Password','Senha','Contraseña'],user:['User','Usuário','Usuario'],stored:['Stored hash','Hash guardado','Hash guardado'],iter:['Rounds','Rodadas','Rondas'],
 fast:['fast hash','hash rápido','hash rápido'],slow:['slow hash','hash lento','hash lento'],mode:['Mode','Modo','Modo'],img:['Image','Imagem','Imagen'],
 pub:['public','público','público'],priv:['secret','secreto','secreto'],shared:['shared secret','segredo compartilhado','secreto compartido'],eve:['Eve sees','Eva vê','Eva ve'],
 msg:['Message','Mensagem','Mensaje'],sig:['Signature','Assinatura','Firma'],valid:['valid','válida','válida'],invalid:['INVALID','INVÁLIDA','INVÁLIDA'],tamper:['Tamper','Adulterar','Alterar'],
 ok:['trusted','confiável','de confianza'],bad:['not trusted','não confiável','no fiable'],server:['Server','Servidor','Servidor'],
 compare:['Compare with','Comparar com','Comparar con'],match:['match','confere','coincide'],nomatch:['does not match','não confere','no coincide']};
const L=k=>T(W[k]);
const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
const mod=(a,n)=>((a%n)+n)%n;
const caesar=(s,k)=>norm(s).replace(/[A-Z]/g,c=>AZ[mod(c.charCodeAt(0)-65+k,26)]);
function vig(s,key,dir){const K=norm(key).replace(/[^A-Z]/g,'')||'A';let j=0;return norm(s).replace(/[A-Z]/g,c=>{const k=K.charCodeAt(j++%K.length)-65;return AZ[mod(c.charCodeAt(0)-65+dir*k,26)]})}
function subKey(word){const w=[...new Set(norm(word).replace(/[^A-Z]/g,''))].join('');return w+[...AZ].filter(c=>!w.includes(c)).join('')}
const FREQ={0:[8.2,1.5,2.8,4.3,12.7,2.2,2,6.1,7,.15,.77,4,2.4,6.7,7.5,1.9,.1,6,6.3,9.1,2.8,1,2.4,.15,2,.07],
 1:[14.6,1,3.9,5,12.6,1,1.3,1.3,6.2,.4,.02,2.8,4.7,5,10.7,2.5,1.2,6.5,7.8,4.3,4.6,1.7,.01,.2,.01,.5],
 2:[12.5,1.4,4.7,5.9,13.7,.7,1,.7,6.3,.4,.01,5,3.2,6.7,8.7,2.5,.9,6.9,8,4.6,3.9,.9,.02,.2,.9,.5]};
function counts(s){const c=new Array(26).fill(0);let n=0;for(const ch of norm(s))if(ch>='A'&&ch<='Z'){c[ch.charCodeAt(0)-65]++;n++}return c.map(x=>n?x*100/n:0)}
function bestShift(s){const f=FREQ[LI];let best=0,bs=1e9;for(let k=0;k<26;k++){const c=counts(caesar(s,-k));let x=0;for(let i=0;i<26;i++)x+=(c[i]-f[i])**2/(f[i]+.5);if(x<bs){bs=x;best=k}}return best}
/* SHA-256 */
function sha256(str){const b=new TextEncoder().encode(str);const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(b);m[l]=0x80;const bl=l*8;for(let i=0;i<4;i++)m[n-1-i]=(bl>>>(8*i))&255;
 const w=new Uint32Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=(m[o+4*i]<<24)|(m[o+4*i+1]<<16)|(m[o+4*i+2]<<8)|m[o+4*i+3];
  for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
  let[a,bb,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const S1=r(e,6)^r(e,11)^r(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])|0,S0=r(a,2)^r(a,13)^r(a,22),mj=(a&bb)^(a&c)^(bb&c),t2=(S0+mj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=bb;bb=a;a=(t1+t2)|0}
  H=H.map((x,i)=>(x+[a,bb,c,d,e,f,g,h][i])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const hexBits=h=>[...h].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('');
const slowHash=(s,n)=>{let h=s;for(let i=0;i<n;i++)h=sha256(h);return h};
/* small number theory */
const pw=(b,e,m)=>{b=BigInt(b);e=BigInt(e);m=BigInt(m);let r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return Number(r)};
const gcd=(a,b)=>b?gcd(b,a%b):a;
function inv(e,m){let[a,b,x0,x1]=[e,m,1,0];while(b){const q=Math.floor(a/b);[a,b]=[b,a-q*b];[x0,x1]=[x1,x0-q*x1]}return mod(x0,m)}
const toyHash=(s,n)=>parseInt(sha256(s).slice(0,8),16)%n;
/* toy block cipher for ECB/CBC pictures */
function sbox(key){const s=[...Array(256).keys()];let x=0;for(let i=255;i>0;i--){x=parseInt(sha256(key+':'+i).slice(0,6),16);const j=x%(i+1);[s[i],s[j]]=[s[j],s[i]]}return s}
const CUP=['................','................','....##.##.##....','.....#..#..#....','................','..############..','..#oooooooooo#..','..#oooooooooo####','..#oooooooooo#..#','..#oooooooooo#..#','..#oooooooooo####','..#oooooooooo#..','...#oooooooo#...','....########....','.##############.','................'];
/* fmt helpers */
const fmtN=x=>x<1e6?Math.round(x).toLocaleString():x.toExponential(2).replace('e+',' × 10^');
function dur(s){if(s<1)return L('inst');const u=[[1,'sec'],[60,'min'],[3600,'hr'],[86400,'day'],[31557600,'yr']];if(s>4.35e17*1000)return fmtN(s/4.35e17)+' '+L('univ');let k=0;while(k<u.length-1&&s>=u[k+1][0])k++;return fmtN(s/u[k][0])+' '+L(u[k][1])}
const box=(lbl,txt,cls)=>'<div class="cy-box '+(cls||'')+'"><small>'+esc(lbl)+'</small><div>'+txt+'</div></div>';
const mono=s=>'<code class="cy-mono">'+esc(s)+'</code>';
/* ---------- modes: each returns {ctl:[controls], draw(st)->{html,units}} ---------- */
const C={
 caesar:{ctl:['text','shift'],draw(st){const p=norm(T(st.text)),k=+st.shift,n=st._n==null?1e9:st._n;let used=new Set([...p].filter(c=>c>='A'&&c<='Z'));
  const row=s=>[...AZ].map((c,i)=>'<span class="'+(used.has(AZ[i])?'on':'')+'">'+(s?AZ[mod(i+k,26)]:c)+'</span>').join('');
  let shown=0;const out=[...p].map(c=>{if(c<'A'||c>'Z')return c;return shown++<n?caesar(c,k):'·'}).join('');
  return{units:[...p].filter(c=>c>='A'&&c<='Z').length,html:'<div class="cy-strip"><div>'+row(0)+'</div><div class="arrow">'+[...AZ].map(()=>'<i>↓</i>').join('')+'</div><div class="ct">'+row(1)+'</div></div>'+
   '<div class="cy-io">'+box(L('plain'),mono(p))+box(L('cipher'),mono(out),'out')+'</div>'}}},
 subst:{ctl:['text','key'],draw(st){const K=subKey(T(st.key)),p=norm(T(st.text)),used=new Set(p);const out=p.replace(/[A-Z]/g,c=>K[c.charCodeAt(0)-65]);
  return{html:'<div class="cy-strip"><div>'+[...AZ].map(c=>'<span class="'+(used.has(c)?'on':'')+'">'+c+'</span>').join('')+'</div><div class="arrow">'+[...AZ].map(()=>'<i>↓</i>').join('')+'</div><div class="ct">'+[...K].map((c,i)=>'<span class="'+(used.has(AZ[i])?'on':'')+'">'+c+'</span>').join('')+'</div></div>'+
   '<div class="cy-io">'+box(L('plain'),mono(p))+box(L('cipher'),mono(out),'out')+'</div><p class="cy-note">26! ≈ 4 × 10^26 '+esc(L('combos'))+'</p>'}}},
 vigenere:{ctl:['text','key'],draw(st){const p=norm(T(st.text)),K=norm(T(st.key)).replace(/[^A-Z]/g,'')||'A';let j=0;const cols=[];const n=st._n==null?1e9:st._n;
  for(const c of p){if(c<'A'||c>'Z'){cols.push([c,'','',c]);continue}const k=K[j%K.length];j++;cols.push([c,k,k.charCodeAt(0)-65,cols.filter(x=>x[1]).length<n?AZ[mod(c.charCodeAt(0)-65+k.charCodeAt(0)-65,26)]:'·'])}
  const r=i=>cols.map(c=>'<span>'+esc(c[i]===''?' ':c[i])+'</span>').join('');
  return{units:j,html:'<div class="cy-grid"><div><b>'+esc(L('plain'))+'</b>'+r(0)+'</div><div class="k"><b>'+esc(L('key'))+'</b>'+r(1)+'</div><div class="n"><b>+</b>'+r(2)+'</div><div class="ct"><b>'+esc(L('cipher'))+'</b>'+r(3)+'</div></div>'+
   '<div class="cy-io">'+box(L('cipher'),mono(cols.map(c=>c[3]).join('')),'out')+box(L('dec'),mono(vig(vig(p,K,1),K,-1)))+'</div>'}}},
 freq:{ctl:['text','shift'],draw(st){const c=norm(T(st.text)),f=FREQ[LI],o=counts(c),k=+st.shift,dec=counts(caesar(c,-k)),g=bestShift(c);const mx=Math.max(...f,...dec,1);
  const bars=[...AZ].map((ch,i)=>'<div class="b"><span class="e" style="height:'+(f[i]/mx*100)+'%"></span><span class="o" style="height:'+(dec[i]/mx*100)+'%"></span><i>'+ch+'</i></div>').join('');
  return{html:'<div class="cy-legend"><span><i class="e"></i>'+esc(L('expected'))+' '+esc(L('lang'))+'</span><span><i class="o"></i>'+esc(L('observed'))+' ('+esc(L('shift'))+' −'+k+')</span></div><div class="cy-bars">'+bars+'</div>'+
   '<div class="cy-io">'+box(L('cipher'),mono(c))+box(L('dec')+' (−'+k+')',mono(caesar(c,-k)),k===g?'out good':'out')+'</div><p class="cy-note">'+esc(L('guess'))+': −'+g+(k===g?' ✓':'')+'</p>'}}},
 xor:{ctl:['text','key'],draw(st){const m=[...new TextEncoder().encode(T(st.text))].slice(0,8),kk=[...new TextEncoder().encode(T(st.key)||'K')];const k=m.map((_,i)=>kk[i%kk.length]),x=m.map((v,i)=>v^k[i]);const n=st._n==null?1e9:st._n;
  const bin=v=>v.toString(2).padStart(8,'0');const row=(a,cls)=>a.map((v,i)=>'<span class="'+(cls||'')+'">'+(cls==='x'&&i>=n?'········':bin(v).split('').map((b,j)=>cls==='x'?'<i class="'+(((m[i]>>(7-j))&1)!==((x[i]>>(7-j))&1)?'f':'')+'">'+b+'</i>':b).join(''))+'</span>').join('');
  const hex=a=>a.map(v=>v.toString(16).padStart(2,'0')).join(' ');
  return{units:m.length,html:'<div class="cy-bin"><div><b>'+esc(L('msg'))+'</b>'+m.map(v=>'<em>'+esc(String.fromCharCode(v))+'</em>').join('')+'</div><div><b></b>'+row(m)+'</div><div class="k"><b>⊕ '+esc(L('key'))+'</b>'+row(k)+'</div><div class="ct"><b>=</b>'+row(x,'x')+'</div></div>'+
   '<div class="cy-io">'+box(L('cipher')+' (hex)',mono(hex(x)),'out')+box(L('dec')+' ⊕ '+L('key'),mono(String.fromCharCode(...x.map((v,i)=>v^k[i]))))+'</div>'}}},
 reuse:{ctl:['text','text2','key'],draw(st){const e=s=>[...new TextEncoder().encode(T(s))].slice(0,10);const a=e(st.text),b=e(st.text2),kk=e(st.key);const n=Math.min(a.length,b.length);
  const ca=a.slice(0,n).map((v,i)=>v^kk[i%kk.length]),cb=b.slice(0,n).map((v,i)=>v^kk[i%kk.length]),xx=ca.map((v,i)=>v^cb[i]),pp=a.slice(0,n).map((v,i)=>v^b[i]);
  const hex=a=>a.map(v=>v.toString(16).padStart(2,'0')).join(' ');
  return{html:'<div class="cy-io three">'+box('C1 = M1 ⊕ K',mono(hex(ca)))+box('C2 = M2 ⊕ K',mono(hex(cb)))+box(L('eve')+': C1 ⊕ C2',mono(hex(xx)),'out bad')+'</div><div class="cy-io">'+box('M1 ⊕ M2',mono(hex(pp)),'out bad')+box('K',mono('?'))+'</div><p class="cy-note">C1 ⊕ C2 = M1 ⊕ M2 '+(hex(xx)===hex(pp)?'✓':'')+'</p>'}}},
 keyspace:{ctl:['set','len','rate'],draw(st){const S=+st.set,N=+st.len,R=+st.rate;const tot=Math.pow(S,N),t=tot/2/R;const rows=[[10,'0-9'],[26,'a-z'],[62,'a-z A-Z 0-9'],[95,'+ !@#…']];
  const lg=Math.log10(t+1),w=Math.min(100,lg/30*100);
  return{html:'<div class="cy-big"><b>'+S+'<sup>'+N+'</sup></b> = '+esc(fmtN(tot))+' '+esc(L('combos'))+'</div><div class="cy-meter"><span style="width:'+w+'%"></span></div><div class="cy-big small">≈ '+esc(dur(t))+' <span>'+esc(L('at'))+' '+fmtN(R)+' '+esc(L('guesses'))+'</span></div>'+
   '<table class="cy-tab">'+rows.map(([s,l])=>'<tr class="'+(s===S?'on':'')+'"><td>'+esc(l)+'</td><td>'+s+'<sup>'+N+'</sup></td><td>'+esc(dur(Math.pow(s,N)/2/R))+'</td></tr>').join('')+'</table>'}}},
 keybits:{ctl:['bits','rate'],draw(st){const N=+st.bits,R=+st.rate;const t=Math.pow(2,N)/2/R;const rows=[[40,'40 (export, 1990s)'],[56,'56 (DES)'],[64,'64'],[128,'128 (AES-128)'],[256,'256 (AES-256)']];
  return{html:'<div class="cy-big"><b>2<sup>'+N+'</sup></b> = '+esc(fmtN(Math.pow(2,N)))+' '+esc(L('combos'))+'</div><div class="cy-meter"><span style="width:'+Math.min(100,Math.log10(t+1)/30*100)+'%"></span></div><div class="cy-big small">≈ '+esc(dur(t))+' <span>'+esc(L('at'))+' '+fmtN(R)+' '+esc(L('guesses'))+'</span></div>'+
   '<table class="cy-tab">'+rows.map(([b,l])=>'<tr class="'+(b===N?'on':'')+'"><td>'+esc(l)+' bits</td><td>'+esc(dur(Math.pow(2,b)/2/R))+'</td></tr>').join('')+'</table>'}}},
 hash:{ctl:['text','text2'],draw(st){const a=T(st.text),h=sha256(a),hb=hexBits(h);const two=st.text2!=null;const h2=two?sha256(T(st.text2)):'',b2=two?hexBits(h2):'';let d=0;if(two)for(let i=0;i<256;i++)if(hb[i]!==b2[i])d++;
  const grid=(bits,cmp)=>'<div class="cy-bits">'+[...bits].map((b,i)=>'<i class="'+(b==='1'?'one':'')+(cmp&&cmp[i]!==b?' diff':'')+'"></i>').join('')+'</div>';
  return{html:'<div class="cy-hrow">'+box(L('text')+' · '+new TextEncoder().encode(a).length+' bytes',mono(a||'""'))+box(L('hash'),mono(h),'out')+'</div>'+grid(hb,two?b2:null)+
   (two?'<div class="cy-hrow">'+box(L('text'),mono(T(st.text2)))+box(L('hash'),mono(h2),'out')+'</div>'+grid(b2,hb)+'<p class="cy-note"><b>'+d+'/256</b> '+esc(L('differ'))+(st.ref?'':'')+'</p>':'')+
   (st.ref?'<p class="cy-note '+(h===st.ref?'good':'bad')+'">'+esc(L('compare'))+' '+mono(st.ref.slice(0,16)+'…')+': '+esc(h===st.ref?L('match'):L('nomatch'))+(h===st.ref?' ✓':' ✗')+'</p>':'')}}},
 password:{ctl:['pw','salted','iter'],draw(st){const p=T(st.pw),users=[['ana',p],['bia',p],['caio','sunshine1']];const salts={ana:'q8Zt',bia:'L2pX',caio:'m4Rw'};const it=+st.iter||1;
  const rows=users.map(([u,x])=>{const s=st.salted?salts[u]:'';const h=slowHash(s+x,Math.min(it,50));return'<tr><td>'+u+'</td><td>'+(st.salted?mono(s):'—')+'</td><td>'+mono(h.slice(0,24)+'…')+'</td></tr>'});
  const same=!st.salted;const speed=it>1?1e9/it:1e9;
  return{html:'<table class="cy-tab wide"><tr><th>'+esc(L('user'))+'</th><th>'+esc(L('salt'))+'</th><th>'+esc(L('stored'))+'</th></tr>'+rows.join('')+'</table>'+
   '<p class="cy-note '+(same?'bad':'good')+'">'+(same?'ana = bia → '+['same password, same hash','mesma senha, mesmo hash','misma contraseña, mismo hash'][LI]:['Same password, different hashes thanks to the salt','Mesma senha, hashes diferentes graças ao sal','Misma contraseña, hashes distintos gracias a la sal'][LI])+'</p>'+
   '<div class="cy-big small">'+esc(L('iter'))+': '+fmtN(it)+' · ≈ '+fmtN(speed)+' '+esc(L('guesses'))+' · 8 '+esc(['lowercase letters','letras minúsculas','letras minúsculas'][LI])+': '+esc(dur(Math.pow(26,8)/2/speed))+'</div>'}}},
 blocks:{ctl:['bmode'],draw(st){const sb=sbox('cafe');const P=['#F5F1E8','#3B2A20','#C08A5A','#7A4B2A'];const cell=c=>c==='#'?1:c==='o'?2:0;
  const px=CUP.map(r=>[...r.padEnd(16,'.')].slice(0,16).map(cell));const enc=st.bmode!=='plain';const out=px.map(r=>r.slice());let prev=0x5a;
  for(let y=0;y<16;y++)for(let bx=0;bx<4;bx++){let v=0;for(let i=0;i<4;i++)v=v*4+px[y][bx*4+i];if(enc){if(st.bmode==='cbc')v^=prev;v=sb[v];prev=v;for(let i=3;i>=0;i--){out[y][bx*4+i]=v&3;v>>=2}}}
  const g=a=>'<div class="cy-img">'+a.map(r=>r.map(c=>'<i style="background:'+P[c]+'"></i>').join('')).join('')+'</div>';
  return{html:'<div class="cy-imgs"><figure>'+g(px)+'<figcaption>'+esc(L('plain'))+'</figcaption></figure><figure>'+g(out)+'<figcaption>'+esc(st.bmode==='plain'?L('plain'):st.bmode.toUpperCase())+'</figcaption></figure></div>'+
   '<p class="cy-note '+(st.bmode==='ecb'?'bad':st.bmode==='cbc'?'good':'')+'">'+esc(st.bmode==='ecb'?['Equal blocks give equal ciphertext: the cup still shows.','Blocos iguais dão cifras iguais: a xícara continua aparecendo.','Bloques iguales dan cifrado igual: la taza se sigue viendo.'][LI]:st.bmode==='cbc'?['Each block is mixed with the previous one: no pattern left.','Cada bloco é misturado com o anterior: nenhum padrão sobra.','Cada bloque se mezcla con el anterior: no queda patrón.'][LI]:'')+'</p>'}}},
 dh:{ctl:['a','b'],draw(st){const p=23,g=5,a=+st.a,b=+st.b,A=pw(g,a,p),B=pw(g,b,p),sa=pw(B,a,p),sb=pw(A,b,p);const n=st._n==null?9:st._n;const v=(i,x)=>i<n?x:'?';
  const col=(h)=>'hsl('+h+' 70% 55%)';const mix=(...hs)=>col(Math.round(hs.reduce((s,x)=>s+x,0)/hs.length));const gh=50,ah=200+a*7,bh=330-b*9;
  return{units:5,html:'<div class="cy-dh"><div class="p"><b>Alice</b><span class="dot" style="background:'+col(ah)+'"></span><small>'+esc(L('priv'))+'</small> a = '+a+'<br>A = '+g+'<sup>a</sup> mod '+p+' = <b>'+v(1,A)+'</b><br>s = B<sup>a</sup> mod '+p+' = <b class="s">'+v(3,sa)+'</b></div>'+
   '<div class="m"><small>'+esc(L('pub'))+'</small> p = '+p+', g = '+g+'<span class="dot" style="background:'+col(gh)+'"></span><div class="wire">A = '+v(1,A)+' →<br>← B = '+v(2,B)+'</div><small>'+esc(L('eve'))+': p, g, A, B</small></div>'+
   '<div class="p"><b>Bob</b><span class="dot" style="background:'+col(bh)+'"></span><small>'+esc(L('priv'))+'</small> b = '+b+'<br>B = '+g+'<sup>b</sup> mod '+p+' = <b>'+v(2,B)+'</b><br>s = A<sup>b</sup> mod '+p+' = <b class="s">'+v(4,sb)+'</b></div></div>'+
   '<p class="cy-note '+(n>=5&&sa===sb?'good':'')+'">'+esc(L('shared'))+': '+(n>=5?sa+' = '+sb+(sa===sb?' ✓':''):'…')+' <span class="dot" style="background:'+(n>=5?mix(gh,ah,bh):'transparent')+'"></span></p>'}}},
 rsa:{ctl:['primes','mv'],draw(st){const [p,q]=String(st.primes||'61,53').split(',').map(Number);const n=p*q,ph=(p-1)*(q-1);let e=17;while(gcd(e,ph)!==1)e+=2;const d=inv(e,ph);const m=Math.min(+st.mv,n-1),c=pw(m,e,n),back=pw(c,d,n);const k=st._n==null?9:st._n;
  const L2=[['n = p × q',p+' × '+q+' = '+n],['φ = (p−1)(q−1)',ph],['e',e+' ('+esc(L('pub'))+')'],['d = e⁻¹ mod φ',d+' ('+esc(L('priv'))+')'],['c = m<sup>e</sup> mod n',m+'<sup>'+e+'</sup> mod '+n+' = <b>'+c+'</b>'],['m = c<sup>d</sup> mod n',c+'<sup>'+d+'</sup> mod '+n+' = <b>'+back+'</b>']];
  return{units:6,html:'<table class="cy-tab wide">'+L2.map((r,i)=>'<tr class="'+(i<k?'':'hide')+'"><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table><div class="cy-io">'+box(L('pub')+' (n, e)',mono('('+n+', '+e+')'))+box(L('priv')+' (n, d)',mono('('+n+', '+d+')'),'out')+'</div>'}}},
 sign:{ctl:['text','tamper'],draw(st){const p=61,q=53,n=p*q,e=17,d=2753;const msg=T(st.text),h=toyHash(msg,n),s=pw(h,d,n);const recv=st.tamper?msg.replace(/\d+/,x=>String(+x*10))||msg+'!':msg;const h2=toyHash(recv,n),ver=pw(s,e,n);const ok=ver===h2;
  return{html:'<div class="cy-io three">'+box('Alice: hash(m)',mono(h))+box(L('sig')+' = hash<sup>d</sup> mod n'.replace(/<[^>]+>/g,''),mono(s),'out')+box(L('msg'),mono(msg))+'</div>'+
   '<div class="cy-io">'+box('Bob '+['receives','recebe','recibe'][LI],mono(recv),st.tamper?'bad':'')+box('s^e mod n = '+ver+' · hash = '+h2,mono(ok?L('valid')+' ✓':L('invalid')+' ✗'),ok?'out good':'out bad')+'</div>'}}},
 tls:{ctl:['upto'],draw(st){const S=[['→','ClientHello',['supported ciphers + key share (A)','cifras suportadas + parte da chave (A)','cifrados admitidos + parte de la clave (A)']],['←','ServerHello',['chosen cipher + key share (B)','cifra escolhida + parte da chave (B)','cifrado elegido + parte de la clave (B)']],['←','Certificate',['who the server is, signed by a CA','quem é o servidor, assinado por uma AC','quién es el servidor, firmado por una AC']],['←','CertificateVerify',['proves it owns the certificate key','prova que tem a chave do certificado','prueba que tiene la clave del certificado']],['⇄','Finished',['both derive the same session key','os dois derivam a mesma chave de sessão','ambos derivan la misma clave de sesión']],['🔒','Application data',['HTTP, now encrypted with AES','HTTP, agora cifrado com AES','HTTP, ahora cifrado con AES']]];
  const u=st._n==null?+st.upto:Math.min(+st.upto,st._n);
  return{units:+st.upto,html:'<div class="cy-tls"><div class="hd"><b>'+['Browser','Navegador','Navegador'][LI]+'</b><b>'+esc(L('server'))+'</b></div>'+S.map((s,i)=>'<div class="st '+(i<u?'on':'')+(s[0]==='←'?' l':s[0]==='→'?' r':' c')+'"><span class="ar">'+s[0]+'</span><b>'+s[1]+'</b><small>'+esc(T(s[2]))+'</small></div>').join('')+'</div>'}}},
 cert:{ctl:['case'],draw(st){const cs=st.case||'ok';const ch=[{s:'Café Root CA',i:'Café Root CA',t:cs!=='root'},{s:'Café Issuing CA 2',i:'Café Root CA',t:true},{s:cs==='name'?'cafe-aroma.example':'shop.cafe-aroma.example',i:'Café Issuing CA 2',t:true,exp:cs==='expired'}];
  const site='shop.cafe-aroma.example';const prob={root:['The root is not in the browser\'s trust store','A raiz não está no repositório de confiança do navegador','La raíz no está en el almacén de confianza del navegador'],name:['The certificate is for another name','O certificado é de outro nome','El certificado es para otro nombre'],expired:['The certificate has expired','O certificado expirou','El certificado caducó']}[cs];
  return{html:'<div class="cy-chain">'+ch.map((c,i)=>'<div class="c '+((i===0&&cs==='root')||(i===2&&(cs==='name'||cs==='expired'))?'bad':'ok')+'"><small>'+['Root','Intermediate','Site'][i]+'</small><b>'+esc(c.s)+'</b><span>issuer: '+esc(c.i)+'</span><span>'+(c.exp?'valid until 2025-03-01':'valid until 2027-06-30')+'</span></div>'+(i<2?'<i>↓ '+['signs','assina','firma'][LI]+'</i>':'')).join('')+'</div>'+
   '<p class="cy-note '+(prob?'bad':'good')+'">'+mono('https://'+site)+' → '+(prob?'⚠ '+esc(T(prob)):'🔒 '+esc(L('ok')))+'</p>'}}},
 e2e:{ctl:['e2e'],draw(st){const m=T(st.text)||'See you at 6';const on=!!st.e2e;const c=caesar(sha256(m).slice(0,18),0);
  return{html:'<div class="cy-e2e"><div class="n"><b>Alice</b>'+mono(m)+'</div><div class="w">🔒 TLS</div><div class="n srv"><b>'+esc(L('server'))+'</b>'+mono(on?c:m)+'<small>'+esc(on?['cannot read it','não consegue ler','no puede leerlo'][LI]:['can read it','consegue ler','puede leerlo'][LI])+'</small></div><div class="w">🔒 TLS</div><div class="n"><b>Bob</b>'+mono(m)+'</div></div>'+
   '<p class="cy-note '+(on?'good':'bad')+'">'+esc(on?['End-to-end: only Alice and Bob have the keys.','Ponta a ponta: só Alice e Bob têm as chaves.','De extremo a extremo: solo Alice y Bob tienen las claves.'][LI]:['TLS only protects each hop; the server sees the message.','TLS só protege cada trecho; o servidor vê a mensagem.','TLS solo protege cada tramo; el servidor ve el mensaje.'][LI])+'</p>'}}}
};
const CTL={text:['text','text'],text2:['text2','text'],key:['key','text'],pw:['pw','text'],shift:['shift','range',0,25],len:['len','range',4,20],set:['set','sel',[[10,'0-9'],[26,'a-z'],[62,'a-zA-Z0-9'],[95,'ASCII']]],
 rate:['rate','sel',[[1e3,'10³'],[1e6,'10⁶'],[1e9,'10⁹'],[1e12,'10¹²']]],iter:['iter','sel',[[1,'1'],[10,'10'],[50,'50']]],salted:['salted','chk'],tamper:['tamper','chk'],e2e:['e2e','chk'],
 bmode:['bmode','seg',[['plain','—'],['ecb','ECB'],['cbc','CBC']]],a:['a','range',2,20],b:['b','range',2,20],primes:['primes','sel',[['61,53','61 × 53'],['11,13','11 × 13'],['101,113','101 × 113']]],mv:['mv','range',2,140],
 upto:['upto','range',1,6],bits:['bits','range',16,256],case:['case','seg',[['ok','✓'],['expired','⏱'],['name','≠'],['root','?']]]};
const LBL={text:'text',text2:'text',key:'key',pw:'pw',shift:'shift',len:'len',set:'set',rate:['Speed','Velocidade','Velocidad'],iter:'iter',salted:'salt',tamper:'tamper',e2e:['End-to-end','Ponta a ponta','Extremo a extremo'],bmode:'mode',a:['Alice a','Alice a','Alice a'],b:['Bob b','Bob b','Bob b'],primes:['p × q','p × q','p × q'],mv:['m','m','m'],upto:['Step','Passo','Paso'],bits:['Key bits','Bits da chave','Bits de clave'],case:['Case','Caso','Caso']};
function computeStates(l){return l.steps.map(()=>({}))}
function Scene(el){
 el.innerHTML='<div class="cy"><div class="cy-ctl"></div><div class="cy-main" aria-live="polite"></div></div>';
 const ctl=el.querySelector('.cy-ctl'),main=el.querySelector('.cy-main');
 const api={l:null,k:0,st:null,timer:null,_pl:false,paused:false};
 const lb=k=>{const x=LBL[k];return typeof x==='string'?L(x):T(x)};
 function controls(){const st=api.st,M=C[st.m];if(!M){ctl.innerHTML='';return}
  ctl.innerHTML=M.ctl.filter(k=>!(st.lock||[]).includes(k)&&!(k==='text2'&&st[k]===undefined)).map(k=>{const c=CTL[k],v=st[k];const lab='<span>'+esc(lb(k))+'</span>';
   if(c[1]==='text')return '<label class="t">'+lab+'<input data-k="'+k+'" value="'+esc(T(v))+'" spellcheck="false" autocomplete="off"></label>';
   if(c[1]==='range')return '<label>'+lab+'<input type="range" data-k="'+k+'" min="'+c[2]+'" max="'+c[3]+'" value="'+(+v)+'"><b>'+(+v)+'</b></label>';
   if(c[1]==='sel')return '<label>'+lab+'<select data-k="'+k+'">'+c[2].map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(v)?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>';
   if(c[1]==='chk')return '<label class="c"><input type="checkbox" data-k="'+k+'"'+(v?' checked':'')+'>'+lab+'</label>';
   if(c[1]==='seg')return '<div class="seg" role="group" aria-label="'+esc(lb(k))+'">'+lab+c[2].map(o=>'<button type="button" data-k="'+k+'" data-v="'+o[0]+'" class="'+(o[0]===v?'on':'')+'">'+esc(o[1])+'</button>').join('')+'</div>';return''}).join('');
  ctl.querySelectorAll('[data-k]').forEach(i=>{const k=i.dataset.k,c=CTL[k];['keydown','keyup','keypress'].forEach(t=>i.addEventListener(t,e=>e.stopPropagation()));
   const set=v=>{stop();api.st[k]=v;api.st._n=null;draw();const b=i.parentNode.querySelector('b');if(b&&c[1]==='range')b.textContent=v};
   if(c[1]==='seg')i.onclick=()=>{ctl.querySelectorAll('[data-k="'+k+'"]').forEach(x=>x.classList.toggle('on',x===i));set(i.dataset.v)};
   else if(c[1]==='chk')i.onchange=()=>set(i.checked);else i.oninput=()=>set(c[1]==='range'?+i.value:i.value)})}
 function draw(){const M=C[api.st.m];if(!M){main.innerHTML='';return 0}const r=M.draw(api.st);main.innerHTML=r.html;return r.units||0}
 const stop=()=>{clearTimeout(api.timer);api._pl=false};
 function load(v,anim){stop();api.st=JSON.parse(JSON.stringify(v));controls();const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  api.st._n=null;const units=draw();if(!anim||red||!units)return;api.st._n=0;draw();api._pl=true;const per=Math.max(60,Math.min(260,2400/units));
  const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}api.st._n++;draw();if(api.st._n<units)api.timer=setTimeout(go,per);else{api._pl=false;api.st._n=null;draw()}};api.timer=setTimeout(go,300)}
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{api.paused=false;api.k=k;let j=k;while(j>0&&!((api.l.steps[j]||{}).v))j--;load(Object.assign({},api.l.v||{},(api.l.steps[j]||{}).v||{}),anim)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.st){controls();draw()}};
 api.lab=v=>{api.l=null;load(v,false)};
 return api}
function legendHTML(){return '<span>'+esc(['Change the controls above the picture: everything is recalculated live.','Mude os controles acima da figura: tudo é recalculado na hora.','Cambia los controles sobre la figura: todo se recalcula al momento.'][LI])+'</span>'}
function lab(box,C2){const D=C2.data||{},ex=D.examples||[];
 box.innerHTML='<div class="cy-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C2.t('lab_try'))+'</span>'+ex.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C2.L(m.label))+'</button>').join('')+
  '</div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage cy-labstage"></div></div></div><p class="muted sx-small">'+esc(C2.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const go=i=>{box.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));scn.lab(ex[i].v)};
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));if(ex.length)go(0);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab,_:{sha256,caesar,vig,bestShift}};
})();
