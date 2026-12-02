import re, os, subprocess, sys, json
sys.path.insert(0,'/home/claude/galeriabr/tools')
from fontes import face
B='/tmp/build/node_modules'; W='/tmp/work/hashi'
s=open(W+'/orig.html',encoding='utf-8').read()
s=re.sub(r'<!-- galeria:inicio -->.*?<!-- galeria:fim -->\n?','',s,flags=re.S)
m=re.search(r'<script type="text/babel"[^>]*>(.*?)</script>',s,re.S); jsx=m.group(1)
# --- shell padrão no App ---
nav=re.search(r'const navContent = (\{.*?\n            \});',jsx,re.S).group(1)
jsx=jsx.replace('function App() {','const NAV_T = '+nav+''';
        const HX_ROUTES = [["landing","M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5"],["app","M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"],["validate","M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6zM9 12l2 2 4-4"],["about","M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7.6v.2"]];
        const HX_LANGS = ["en","pt","es","fr","de","zh","ja","it","hi"];
        const HX_THEME = {en:["Light","Dark","Sections"],pt:["Claro","Escuro","Seções"],es:["Claro","Oscuro","Secciones"],fr:["Clair","Sombre","Sections"],de:["Hell","Dunkel","Bereiche"],zh:["浅色","深色","栏目"],ja:["ライト","ダーク","セクション"],it:["Chiaro","Scuro","Sezioni"],hi:["लाइट","डार्क","अनुभाग"]};
        const hxGet = (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : v; } catch (e) { return f; } };
        const hxSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
        function App() {''',1)
old_ret=jsx[jsx.rindex('            return (\n                <div className="min-h-screen flex flex-col font-sans">'):jsx.rindex('        const root = ReactDOM.createRoot')]
new_ret='''            const [menuOn, setMenuOn] = useState(hxGet("hashi.menu", "1") !== "0");
            const [theme, setTheme] = useState(hxGet("hashi.theme", (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light"));
            useEffect(() => { document.documentElement.dataset.theme = theme; hxSet("hashi.theme", theme); }, [theme]);
            useEffect(() => { hxSet("hashi.menu", menuOn ? "1" : "0"); }, [menuOn]);
            useEffect(() => { const m = document.getElementById("hx-main"); if (m) m.scrollTop = 0; }, [currentRoute]);
            const tn = NAV_T[lang] || NAV_T.en, tl = { landing: tn.home, app: tn.generate, validate: tn.validate, about: tn.about };
            const th = HX_THEME[lang] || HX_THEME.en;
            return (
                <div id="app" className={menuOn ? "" : "menu-off"}>
                    <header className="hx-hdr">
                        <button type="button" id="btn-menu" aria-controls="nav" aria-expanded={menuOn ? "true" : "false"} aria-label="Menu" onClick={() => setMenuOn(!menuOn)}>
                            <svg className="hx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
                        </button>
                        <span className="hx-brand" onClick={() => setCurrentRoute("landing")}>🥢 Hashi</span>
                    </header>
                    <div className="body-row">
                        <nav id="nav" aria-label={th[2]}>
                            {HX_ROUTES.map(([r, d]) => (
                                <button type="button" key={r} data-tela={r} className={currentRoute === r ? "on" : ""} aria-current={currentRoute === r ? "page" : undefined} onClick={() => setCurrentRoute(r)}>
                                    <svg className="hx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg><span className="lbl">{tl[r]}</span>
                                </button>
                            ))}
                            <div className="nav-base trilho-base">
                                <button type="button" id="btn-lang" aria-label="Language" onClick={() => setLang(HX_LANGS[(HX_LANGS.indexOf(lang) + 1) % HX_LANGS.length])}>
                                    <svg className="hx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span className="lbl code">{lang.toUpperCase()}</span>
                                </button>
                                <button type="button" id="btn-theme" aria-label="Theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                                    {theme === "dark"
                                        ? <svg className="hx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
                                        : <svg className="hx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>}
                                    <span className="lbl">{theme === "dark" ? th[0] : th[1]}</span>
                                </button>
                            </div>
                        </nav>
                        <main id="hx-main" className="hx-main">
                            {currentRoute === 'landing' && <LandingPage setRoute={setCurrentRoute} lang={lang} />}
                            {currentRoute === 'app' && <InvoiceApp lang={lang} />}
                            {currentRoute === 'validate' && <ValidatePage lang={lang} initialHash={urlHash} />}
                            {currentRoute === 'about' && <AboutPage lang={lang} />}
                            {currentRoute !== 'app' && currentRoute !== 'validate' && (
                                <footer className="bg-white border-t border-gray-100 py-8 px-4 text-center text-gray-500 text-sm">
                                    <p>© {new Date().getFullYear()} 🥢 Hashi. {footerText}</p>
                                </footer>
                            )}
                        </main>
                    </div>
                </div>
            );
        }

'''
jsx=jsx.replace(old_ret,new_ret,1)
# idioma persistido
jsx=jsx.replace('const [lang, setLang] = useState("en");','const [lang, setLang] = useState(() => { const q = new URLSearchParams(location.search).get("lang"); return HX_LANGS.includes(q) ? q : hxGet("hashi.lang", "en"); });\n            useEffect(() => { hxSet("hashi.lang", lang); document.documentElement.lang = lang; }, [lang]);',1)
jsx=jsx.replace('<span className="material-symbols-outlined','<span className="material-symbols-outlined')
open(W+'/app.jsx','w').write(jsx)
r=subprocess.run(['npx','babel','--config-file',W+'/babel.json',W+'/app.jsx','-o',W+'/app.js'],cwd='/tmp/build',capture_output=True,text=True)
assert r.returncode==0, r.stderr[-1500:]
js=open(W+'/app.js').read()
r=subprocess.run(['npx','terser',W+'/app.js','-c','-m','-o',W+'/app.min.js'],cwd='/tmp/build',capture_output=True,text=True); assert r.returncode==0, r.stderr
js=open(W+'/app.min.js').read()
# --- remove CDN ---
s=s.replace(m.group(0),'<script>__APPJS__</script>')
for pat in [r'\s*<link rel="preconnect"[^>]*>',r'\s*<link href="https://fonts\.googleapis\.com[^"]*" rel="stylesheet"\s*/?>',r'\s*<script src="https://[^"]*"[^>]*></script>']:
    s=re.sub(pat,'',s)
assert 'https://cdn' not in s and 'unpkg' not in s and 'fonts.googleapis' not in s
# --- Tailwind ---
os.makedirs(W+'/tw',exist_ok=True); open(W+'/tw/page.html','w').write(s+jsx)
open(W+'/tw/tailwind.config.js','w').write('module.exports={content:["'+W+'/tw/page.html"],theme:{extend:{fontFamily:{sans:["Inter","ui-sans-serif","system-ui","sans-serif"]}}}};')
open(W+'/tw/in.css','w').write('@tailwind base;@tailwind components;@tailwind utilities;')
r=subprocess.run(['npx','tailwindcss','-c',W+'/tw/tailwind.config.js','-i',W+'/tw/in.css','-o',W+'/tw/out.css','--minify'],cwd='/tmp/build',capture_output=True,text=True); assert r.returncode==0, r.stderr[-800:]
tw=open(W+'/tw/out.css').read()
fonts='\n'.join(face('inter','Inter',w) for w in (400,500,600,700,800,900))
shield=re.search(r'<path d="([^"]+)"',open(B+'/@material-symbols/svg-400/outlined/shield.svg').read()).group(1)
import urllib.parse
shield_url='url("data:image/svg+xml,'+urllib.parse.quote('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="'+shield+'"/></svg>')+'")'
shell=open(W+'/shell.css').read().replace('__SHIELD__',shield_url)
libs=''.join('<script>'+open(B+p).read().replace('</script','<\\/script')+'</script>\n' for p in ['/react/umd/react.production.min.js','/react-dom/umd/react-dom.production.min.js','/html2canvas/dist/html2canvas.min.js','/jspdf/dist/jspdf.umd.min.js','/qrious/dist/qrious.min.js'])
s=s.replace('</head>','<style>/* Inter — SIL OFL 1.1 */\n'+fonts+'\n'+tw+'\n'+shell+'</style>\n'+libs+'</head>',1)
s=s.replace('<script>__APPJS__</script>','<script>'+js.replace('</script','<\\/script')+'</script>')
s=re.sub(r'<meta name="viewport" content="[^"]*"\s*/?>','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">',s,count=1)
s=s.replace('<body class="bg-gray-50 text-gray-900 min-h-screen">','<body class="bg-gray-50 text-gray-900">')
s+='' 
fit='''<script>
function fitVh(){var a=document.getElementById("app"),vv=window.visualViewport;if(!a)return;a.style.top=(vv?vv.offsetTop:0)+"px";a.style.height=(vv?vv.height:innerHeight)+"px";a.style.bottom="auto"}
["load","resize","orientationchange"].forEach(function(e){addEventListener(e,fitVh)});if(window.visualViewport){visualViewport.addEventListener("resize",fitVh);visualViewport.addEventListener("scroll",fitVh)}
(function(){var n=0,p=setInterval(function(){fitVh();if(++n>=10)clearInterval(p)},500)})();
</script>
'''
k=s.rindex('</body>'); s=s[:k]+fit+s[k:]
open(W+'/built.html','w',encoding='utf-8').write(s); print('ok',len(s.encode()))
