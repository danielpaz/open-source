# AeonFlow — Kanban & Sprints

A private, offline Kanban and Scrum board: sprints, burndown, velocity, epics, dependencies and flow metrics.

🌐 Live: https://aeonflow.online · also available on the Microsoft Store (PWA)

## Why a single file?
The whole app is **one self-contained HTML file** (`src/aeonflow.html`): no build step, no server, no account, no tracking.
Your data stays in your browser (localStorage) and the app works offline. Download it and open it — that's it.

## Repository layout
| Path | What it is |
|---|---|
| `src/aeonflow.html` | The app — open it directly in a browser |
| `pwa/` | The published PWA: same app plus manifest, service worker, icons and privacy page |
| `store/` | Microsoft Store listing text and logo |

## Contributing
Issues and pull requests are welcome — bug reports from real devices, translations and accessibility fixes especially.
Keep the app dependency-free: no CDNs, no frameworks, no trackers.

## License
[MIT](LICENSE) © 2026 Daniel Paz de Araujo
