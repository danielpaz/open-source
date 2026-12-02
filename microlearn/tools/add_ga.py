import glob,sys,os
os.chdir('/home/claude/microlearn-app')
GA='G-PZ089MYNX0'
SNIP=('<!-- Google Analytics (GA4) · MicroLearn app · só em app.microlearn.website -->'
'<script data-micro-ga>(function(){if(location.hostname!=="app.microlearn.website")return;'
'var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id='+GA+'";document.head.appendChild(s);'
'window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());'
'gtag("config","'+GA+'",{allow_google_signals:false,allow_ad_personalization_signals:false});})();</script>')
files=['index.html','portal/index.html','privacy/index.html','terms/index.html']+sorted(f for f in glob.glob('*/index.html') if not f.startswith(('portal/','privacy/','terms/','gs/','install/')))
n=0
for f in files:
    s=open(f,encoding='utf-8').read()
    if 'data-micro-ga' in s: continue
    assert s.count('</head>')==1,f
    open(f,'w',encoding='utf-8').write(s.replace('</head>',SNIP+'</head>',1)); n+=1
print(n,'files')
# privacy policy
p='privacy/index.html'; s=open(p,encoding='utf-8').read()
SEC={
'en':("<section><h2>How long we keep it</h2>","<section><h2>Usage statistics</h2><p>The app pages (app.microlearn.website) use Google Analytics to count visits and see which pages and platforms are used: pages viewed, approximate country, device and browser. Google Analytics uses cookies. We do not send your name or e-mail to it, do not use it for advertising and have turned off Google signals and ad personalization. The public site (www.microlearn.website) redirects to these pages. You can block it in your browser's privacy settings or with the <a href='https://tools.google.com/dlpage/gaoptout'>Google Analytics opt-out add-on</a>.</p></section>","Last updated: November 4, 2026","Last updated: November 16, 2026"),
'pt':("<section><h2>Por quanto tempo</h2>","<section><h2>Estatísticas de uso</h2><p>As páginas do app (app.microlearn.website) usam o Google Analytics para contar visitas e ver quais páginas e plataformas são usadas: páginas vistas, país aproximado, aparelho e navegador. O Google Analytics usa cookies. Não enviamos a ele seu nome nem seu e-mail, não o usamos para publicidade e desligamos os indicadores do Google e a personalização de anúncios. O site público (www.microlearn.website) redireciona para estas páginas. Você pode bloqueá-lo nas configurações de privacidade do navegador ou com o <a href='https://tools.google.com/dlpage/gaoptout'>complemento de desativação do Google Analytics</a>.</p></section>","Última atualização: 4 de novembro de 2026","Última atualização: 16 de novembro de 2026"),
'es':("<section><h2>Por cuánto tiempo</h2>","<section><h2>Estadísticas de uso</h2><p>Las páginas de la app (app.microlearn.website) usan Google Analytics para contar visitas y ver qué páginas y plataformas se usan: páginas vistas, país aproximado, dispositivo y navegador. Google Analytics usa cookies. No le enviamos tu nombre ni tu correo, no lo usamos para publicidad y desactivamos las señales de Google y la personalización de anuncios. El sitio público (www.microlearn.website) redirige a estas páginas. Puedes bloquearlo en la configuración de privacidad del navegador o con el <a href='https://tools.google.com/dlpage/gaoptout'>complemento de inhabilitación de Google Analytics</a>.</p></section>","Última actualización: 4 de noviembre de 2026","Última actualización: 16 de noviembre de 2026")}
for k,(anchor,sec,d0,d1) in SEC.items():
    c=s.count(anchor); assert c in (1,2),(k,c)
    s=s.replace(anchor,sec+anchor).replace(d0,d1)
open(p,'w',encoding='utf-8').write(s)
print('privacy ok', s.count('Usage statistics'), s.count('Estatísticas de uso'), s.count('Estadísticas de uso'))
