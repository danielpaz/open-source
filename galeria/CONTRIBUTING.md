# Contributing to galer.ia.br

Thanks for helping! galer.ia.br is a gallery of classic works turned into small interactive web apps: one
self-contained HTML file per app, offline-first, mobile-first, in Portuguese, English and Spanish.

## Good ways to help
- **Translations:** review or complete EN/ES/PT texts (look for issues labeled `translation`).
- **Bugs on real devices:** iPhone/Android, small screens, landscape. Include device, browser and steps.
- **Accessibility:** keyboard navigation, contrast, screen readers.
- **New languages:** each app keeps its strings in an `I18N`/`UI` object.

## Rules of the house
1. One app = one HTML file in `apps/`, with **no external dependencies** (no CDN, no tracking).
2. Follow the shared shell and menu: `docs/padrao-menu-acervo-galer-ia.md` and `docs/padrao-rolagem-toque-acervo-galer-ia.md`.
3. Do not paste copyrighted texts. Content must be your own, public domain, or under a compatible open license
   (say which in the PR).
4. After changing apps, run `python3 tools/galeria.py` and `python3 tools/comparar.py`.

## Workflow
Fork → branch → pull request with a short description and a screenshot for visual changes. Small PRs are reviewed faster.

By contributing you agree that your code is released under MIT and your texts under CC BY 4.0 (see `NOTICE.md`).
