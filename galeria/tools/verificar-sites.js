// Verifica o que está publicado no galer.ia.br.
// Uso: abra https://www.galer.ia.br/ no navegador, cole este script no console
// (ou rode via ferramenta de JavaScript) e copie o JSON impresso para
// tools/publicado.json. Depois rode: python3 tools/comparar.py
//
// Para cada caminho, lê o atributo data-code do bloco "Incorporar" da página
// publicada e calcula o sha256 (UTF-8), no mesmo formato de sites.json.
(async () => {
  const caminhos = ['', '32', 'amim', 'anjos', 'dons', 'enneagram', 'enoch', 'gliding', 'hashi', 'herbarium', 'hill', 'imita', 'indexflow', 'itworks', 'jogodavida', 'jyotisa', 'kriya', 'mahalilah', 'meliora', 'mente', 'microgames', 'novenario', 'oitava', 'praia', 'ronin', 'rosario', 'santoral', 'tao', 'tetractsys', 'tonica', 'trigono', 'regio', 'cartada', 'imsak', 'specforge', 'piqup', 'kalendars', 'iching', 'astrocat'];
  const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256',
    new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const out = {};
  for (const p of caminhos) {
    const r = await fetch('/' + p, { cache: 'no-store' });
    const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
    const codes = [...doc.querySelectorAll('[data-code]')].map((e) => e.getAttribute('data-code'));
    out['/' + p] = r.status === 200 && codes.length ? await sha(codes[0]) : 'HTTP ' + r.status;
  }
  console.log(JSON.stringify(out, null, 2));
  return out;
})();
