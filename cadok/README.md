# CadOK

Validador de CADOCs do Bacen (SCR 3040 e Cosif 4010/4016) em um único arquivo: `cadok.html`.

Site: https://www.cadok.com.br

## Publicação (Cloudflare Pages)

Cada push na `main` dispara `.github/workflows/deploy.yml`, que roda `sh build.sh`
e publica `dist/` no projeto `cadok` do Cloudflare Pages com o Wrangler.
Requer o segredo `CLOUDFLARE_API_TOKEN` no repositório (token com permissão
Account › Cloudflare Pages › Edit).
