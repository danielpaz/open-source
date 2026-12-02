/* MicroLearn · eventos GA4 (G-PZ089MYNX0) · script data-micro-ga-ev, logo depois de data-micro-ga.
   Só age em app.microlearn.website (onde o gtag existe). Não envia nome, e-mail nem token.
   Observa, sem mudar o comportamento do app:
   - fetch ao servidor de certificação (Apps Script): progress.mark, exam.start, exam.finish, cert.checkout, cert.confirm, cert.pdf
   - upload ao Google Drive (googleapis.com/upload/drive)
   - login: gravação do token em sessionStorage (micro.cert.tok)
   - cliques no painel: abrir curso (data-open) e "Compartilhar no Classroom" (a.cls)
   Parâmetros comuns: course_id (pasta da página ou "home"), ui_lang (EN/PT/ES das preferências). */
(function () {
  if (location.hostname !== "app.microlearn.website" || window.__microGaEv) return;
  window.__microGaEv = 1;
  var seg = location.pathname.split("/")[1] || "";
  var COURSE = /^[a-z0-9]+$/.test(seg) ? seg : "home", PRICE = 0.99;
  function uiLang() { try { var p = JSON.parse(localStorage.getItem("microlearn.prefs") || "{}"); if (p.lang) return String(p.lang).slice(0, 5); } catch (e) {} return (document.documentElement.lang || "en").slice(0, 2); }
  function ev(name, params) {
    if (typeof window.gtag !== "function") return;
    var p = { course_id: COURSE, ui_lang: uiLang() }; for (var k in params) p[k] = params[k];
    try { window.gtag("event", name, p); } catch (e) {}
  }
  window.MicroGA = { ev: ev };
  function item(c) { return [{ item_id: "cert_" + c, item_name: "Certificate " + c, item_category: "certificate", price: PRICE, quantity: 1 }]; }

  /* fetch: lê a ação no corpo do pedido e o resultado na resposta (clone), sem tocar no original */
  var of = window.fetch;
  if (of) window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "", body = null, pr = of.apply(this, arguments);
    try {
      if (/script\.google(usercontent)?\.com\/macros\//.test(url) && init && typeof init.body === "string") body = JSON.parse(init.body);
      else if (/googleapis\.com\/upload\/drive\//.test(url)) pr.then(function (r) { if (r.ok) ev("save_to_drive", { content_type: COURSE === "home" ? "progress_report" : "certificate" }); }, function () {});
    } catch (e) {}
    if (body && body.action) {
      var a = body.action, c = body.p || COURSE;
      pr.then(function (r) { return r.clone().json(); }).then(function (j) {
        if (!j || !j.ok) return;
        if (a === "progress.mark") {
          var L = body.lessons || [];
          if (L.length > 3) ev("progress_sync", { course_id: c, lesson_count: L.length }); // 1ª sincronização depois do login: lições antigas
          else L.forEach(function (id) { ev("lesson_complete", { course_id: c, lesson_id: String(id) }); });
        } else if (a === "exam.start") ev("exam_start", { course_id: c });
        else if (a === "exam.finish" && j.result) {
          ev("exam_finish", { course_id: c, score: Number(j.result.score) || 0, passed: j.result.passed ? "yes" : "no" });
          if (j.result.passed) ev("exam_pass", { course_id: c, score: Number(j.result.score) || 0 });
        } else if (a === "cert.checkout" && j.checkout) {
          if (j.checkout.url) ev("begin_checkout", { course_id: c, currency: "USD", value: PRICE, items: item(c) });
          else ev("cert_issued", { course_id: c, paid: "no" }); // emitido sem cobrança (escola, cortesia)
        } else if (a === "cert.confirm" && j.checkout) {
          ev("purchase", { course_id: c, transaction_id: String(body.session || "").slice(-24), currency: "USD", value: PRICE, items: item(c) });
          ev("cert_issued", { course_id: c, paid: "yes" });
        } else if (a === "cert.pdf") ev("cert_download", { course_id: c });
      }).catch(function () {});
    }
    return pr;
  };

  /* login: o app grava o token de login do Google em sessionStorage (painel e módulo de certificado) */
  try {
    var ss = window.sessionStorage, osi = ss.setItem;
    ss.setItem = function (k, v) {
      var had = null; try { had = k === "micro.cert.tok" ? ss.getItem(k) : null; } catch (e) {}
      var r = osi.apply(this, arguments);
      if (k === "micro.cert.tok" && !had) ev("login", { method: "Google" });
      return r;
    };
  } catch (e) {}

  /* cliques do painel */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var o = t.closest("[data-open]");
    if (o) return ev("select_content", { content_type: "course", item_id: o.getAttribute("data-open"), course_id: o.getAttribute("data-open") });
    var s = t.closest("a.cls");
    if (s) { var id = ""; try { id = new URL(new URL(s.href).searchParams.get("url") || "").pathname.split("/")[1] || ""; } catch (x) {} ev("share", { method: "Google Classroom", content_type: "course", item_id: id, course_id: id || COURSE }); }
  }, true);
})();
