import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
TXN={
'en':('certSoon: "Certificate issuing arrives in the next update of the app."',
 'issueH: "Issue your certificate", nameL: "Name on the certificate", nameTx: "Check your name. You can fix it now; once the certificate is issued it can\'t be changed.", pay: "Pay US$ 0.99 and issue", free: "Issue my certificate", freeSchool: "Free: your school has a Microlearn license.", stripeTx: "Secure payment by Stripe. Microlearn never sees your card.", payOff: "Certificate issuing opens soon. Your approval is saved.", going: "Opening the secure payment page…", confirming: "Confirming your payment…", unpaid: "We couldn\'t confirm the payment yet. If you paid, wait a minute and reload this page.", certH: "Your certificate", code: "Code {c}", issued: "issued on {d}", pdf: "Download PDF", vpage: "Verification page", linkedin: "Add to LinkedIn", certName: "Microlearn certificate — {p}"'),
'pt':('certSoon: "A emissão do certificado chega na próxima atualização do app."',
 'issueH: "Emita seu certificado", nameL: "Nome no certificado", nameTx: "Confira seu nome. Dá para corrigir agora; depois de emitido, o certificado não muda.", pay: "Pagar US$ 0,99 e emitir", free: "Emitir meu certificado", freeSchool: "Grátis: sua escola tem licença do Microlearn.", stripeTx: "Pagamento seguro pelo Stripe. O Microlearn não vê os dados do seu cartão.", payOff: "A emissão de certificados abre em breve. Sua aprovação está guardada.", going: "Abrindo a página de pagamento seguro…", confirming: "Confirmando seu pagamento…", unpaid: "Ainda não conseguimos confirmar o pagamento. Se você pagou, espere um minuto e recarregue a página.", certH: "Seu certificado", code: "Código {c}", issued: "emitido em {d}", pdf: "Baixar PDF", vpage: "Página de verificação", linkedin: "Adicionar ao LinkedIn", certName: "Certificado Microlearn — {p}"'),
'es':('certSoon: "La emisión del certificado llega en la próxima actualización de la app."',
 'issueH: "Emite tu certificado", nameL: "Nombre en el certificado", nameTx: "Revisa tu nombre. Puedes corregirlo ahora; una vez emitido, el certificado no cambia.", pay: "Pagar US$ 0,99 y emitir", free: "Emitir mi certificado", freeSchool: "Gratis: tu escuela tiene licencia de Microlearn.", stripeTx: "Pago seguro con Stripe. Microlearn no ve los datos de tu tarjeta.", payOff: "La emisión de certificados abre pronto. Tu aprobación está guardada.", going: "Abriendo la página de pago seguro…", confirming: "Confirmando tu pago…", unpaid: "Aún no pudimos confirmar el pago. Si pagaste, espera un minuto y recarga la página.", certH: "Tu certificado", code: "Código {c}", issued: "emitido el {d}", pdf: "Descargar PDF", vpage: "Página de verificación", linkedin: "Agregar a LinkedIn", certName: "Certificado Microlearn — {p}"'),
}
for l,(a,b) in TXN.items(): rep(a, a+', '+b)
rep('''if (s.passed) h += '<p class="mc-ok">' + t("passed", { s: s.best }) + "</p><p>" + t("certSoon") + "</p>";''',
    '''if (s.passed) h += '<p class="mc-ok">' + t("passed", { s: s.best }) + "</p>" + certBlock(s);''')
ANCH="  function home() {\n    var h = '<div class=\"mc-in\"><h2>'"
rep(ANCH, r'''  /* ---------- certificado: emissão, pagamento (Stripe), PDF, LinkedIn ---------- */
  var PAID = (location.search.match(/[?&]paid=(cs_(?:test|live)_[A-Za-z0-9]+)/) || [])[1] || null;
  if (PAID) try { history.replaceState(null, "", location.pathname + (location.hash || "#/cert")); } catch (e) {}
  function confirmPaid() {
    if (!PAID || !tok) return Promise.resolve();
    var sid = PAID; lastErr = t("confirming"); render();
    return api("cert.confirm", { session: sid }).then(function (j) { PAID = null; lastErr = ""; if (STATUS) { STATUS.cert = j.checkout.cert; STATUS.offer = null; } },
      function (e) { PAID = null; lastErr = e && e.code === "unpaid" ? t("unpaid") : t("err") + why(e); });
  }
  function certBlock(s) {
    if (s.cert) {
      var c = s.cert, y = c.issued.slice(0, 4), m = Number(c.issued.slice(5, 7));
      var li = "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=" + encodeURIComponent(t("certName", { p: C.name || C.p })) +
        "&organizationName=Microlearn&issueYear=" + y + "&issueMonth=" + m + "&certUrl=" + encodeURIComponent(c.url) + "&certId=" + encodeURIComponent(c.code);
      return '<div class="mc-cert"><p class="mc-meta">' + t("certH") + '</p><p class="mc-cname">' + esc(c.name) + '</p><p class="mc-meta">' + esc(t("code", { c: c.code })) + " · " + esc(t("issued", { d: fmtDate(c.issued + "T12:00:00") })) + "</p>" +
        '<div class="mc-row"><button class="mc-btn" data-mc="pdf"' + (busy ? " disabled" : "") + ">" + t("pdf") + '</button><a class="mc-btn mc-ghost" target="_blank" rel="noopener" href="' + esc(c.url) + '">' + t("vpage") + '</a><a class="mc-btn mc-ghost" target="_blank" rel="noopener" href="' + esc(li) + '">' + t("linkedin") + "</a></div></div>";
    }
    var o = s.offer; if (!o) return "";
    if (!o.pay) return "<p>" + t("payOff") + "</p>";
    return '<div class="mc-cert"><p class="mc-meta">' + t("issueH") + '</p><label class="mc-lbl" for="mc-name">' + t("nameL") + '</label><input id="mc-name" class="mc-in-name" maxlength="80" autocomplete="name" value="' + esc(o.name || (user && user.name) || "") + '">' +
      '<p class="mc-meta">' + t("nameTx") + '</p><button class="mc-btn" data-mc="pay"' + (busy ? " disabled" : "") + ">" + t(o.free ? "free" : "pay") + '</button><p class="mc-meta">' + t(o.free ? "freeSchool" : "stripeTx") + "</p></div>";
  }
  function payCert() {
    var n = document.getElementById("mc-name"), name = n ? n.value.trim() : "";
    if (n && name.length < 2) { n.focus(); return; }
    busy = true; lastErr = ""; render();
    api("cert.checkout", { name: name }).then(function (j) {
      if (j.checkout.url) { lastErr = t("going"); render(); location.href = j.checkout.url; return; }
      busy = false; STATUS.cert = j.checkout.cert; STATUS.offer = null; render();
    }, fail);
  }
  function getPdf() {
    busy = true; render();
    api("cert.pdf").then(function (j) {
      busy = false; render();
      var b = atob(j.pdf.data), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([u], { type: "application/pdf" })), a = document.createElement("a");
      a.href = url; a.download = j.pdf.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    }, fail);
  }
'''+ANCH)
rep('function refresh() { lastErr = ""; STATUS = null; busy = true; render(); sync().then(function () { busy = false; render(); }); }',
    'function refresh() { lastErr = ""; STATUS = null; busy = true; render(); sync().then(confirmPaid).then(function () { busy = false; render(); }); }')
rep('    if (k === "lesson") { close(); return; }', '    if (k === "lesson") { close(); return; }\n    if (k === "pay") return payCert();\n    if (k === "pdf") return getPdf();')
rep('".mc-entry h3{margin:0 0 4px;font-size:1.1rem}.mc-entry p{margin:0 0 12px;opacity:.85}"',
    '".mc-entry h3{margin:0 0 4px;font-size:1.1rem}.mc-entry p{margin:0 0 12px;opacity:.85}" +\n    "#micro-cert .mc-cert{margin-top:12px;padding-top:12px;border-top:1px solid color-mix(in srgb,currentColor 15%,transparent)}#micro-cert .mc-cname{font-size:1.25rem;font-weight:700;margin:4px 0}" +\n    "#micro-cert .mc-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#micro-cert .mc-row a{text-decoration:none}#micro-cert .mc-lbl{display:block;font-weight:600;margin:8px 0 4px}" +\n    "#micro-cert .mc-in-name{width:100%;max-width:420px;box-sizing:border-box;font:inherit;padding:10px 12px;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);background:transparent;color:inherit;margin-bottom:6px}"')
rep('window.__MICRO_CERT={"p": "ai2",', 'window.__MICRO_CERT={"p": "ai2", "name": "AI2.Micro",')
open(p,'w',encoding='utf-8').write(s); print('patched',p)
