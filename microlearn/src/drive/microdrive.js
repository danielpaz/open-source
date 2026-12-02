  /* Google Drive (escopo drive.file: o app só vê os arquivos que ele mesmo cria). Pede o acesso só quando o aluno clica em salvar. */
  var MicroDrive = (function () {
    var SCOPE = "https://www.googleapis.com/auth/drive.file", tokC = null;
    function token(cid, hint) {
      return new Promise(function (ok, no) {
        if (tokC && tokC.exp > Date.now()) return ok(tokC.v);
        if (!window.google || !google.accounts || !google.accounts.oauth2) {
          var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
          s.onload = function () { token(cid, hint).then(ok, no); }; s.onerror = function () { no(new Error("gis")); };
          return document.head.appendChild(s);
        }
        var tc = google.accounts.oauth2.initTokenClient({ client_id: cid, scope: SCOPE, hint: hint || undefined,
          callback: function (r) { if (r && r.access_token && google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) { tokC = { v: r.access_token, exp: Date.now() + (r.expires_in - 60) * 1000 }; ok(r.access_token); } else no(new Error((r && r.error) || "denied")); },
          error_callback: function (e) { no(new Error((e && e.type) || "popup")); } });
        tc.requestAccessToken({ prompt: "" });
      });
    }
    function call(tk, url, opt) {
      opt = opt || {}; opt.headers = Object.assign({ Authorization: "Bearer " + tk }, opt.headers || {});
      return fetch(url, opt).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || r.status); return j; }); });
    }
    function folder(tk) {
      var q = encodeURIComponent("name='Microlearn' and mimeType='application/vnd.google-apps.folder' and trashed=false");
      return call(tk, "https://www.googleapis.com/drive/v3/files?q=" + q + "&fields=files(id)&spaces=drive").then(function (j) {
        if (j.files && j.files.length) return j.files[0].id;
        return call(tk, "https://www.googleapis.com/drive/v3/files?fields=id", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Microlearn", mimeType: "application/vnd.google-apps.folder" }) }).then(function (f) { return f.id; });
      });
    }
    // meta: {name, mimeType (destino, opcional)}; blob: conteúdo; devolve {id, webViewLink}
    function upload(cid, hint, meta, blob) {
      return token(cid, hint).then(function (tk) {
        return folder(tk).then(function (fid) {
          meta = Object.assign({ parents: [fid] }, meta);
          var fd = new FormData();
          fd.append("metadata", new Blob([JSON.stringify(meta)], { type: "application/json" }));
          fd.append("file", blob);
          return call(tk, "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink", { method: "POST", body: fd });
        });
      });
    }
    return { upload: upload };
  })();
