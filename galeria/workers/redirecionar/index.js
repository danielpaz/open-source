// Worker "galeria-redirecionar": leva domínios próprios antigos à pasta da obra no galer.ia.br (301, mantém ?lang= etc.).
const DESTINO = {
  "astrologiafelina.com.br": "/astrocat",
  "www.astrologiafelina.com.br": "/astrocat",
  "catastrology.net": "/astrocat",
  "www.catastrology.net": "/astrocat",
};
export default {
  fetch(req) {
    const u = new URL(req.url);
    // galer.ia.br sem www: mesmo caminho em www.galer.ia.br (galer.ia.br/regio?lang=en → www.galer.ia.br/regio?lang=en).
    if (u.hostname.toLowerCase() === "galer.ia.br") {
      return Response.redirect("https://www.galer.ia.br" + u.pathname + u.search, 301);
    }
    const caminho = DESTINO[u.hostname.toLowerCase()] || "/";
    return Response.redirect("https://www.galer.ia.br" + caminho + u.search, 301);
  },
};
