# Microlearn

**Free micro-learning platforms for computing and science**, one short interactive lesson at a time — MIT App Inventor,
Python, SQL, Git, data science with Orange, machine learning, statistics, algorithms, digital circuits, microcontrollers,
chemistry (3D molecules), physics, web, security and more.

🌐 Live: https://www.microlearn.website

## Highlights
- Each platform is a **single self-contained HTML file** in its own folder (`ai2/`, `sql/`, `stats/`…): offline-capable,
  no account, progress saved in the browser.
- Multilingual (English, Portuguese, Spanish; AI2.Micro also in Mandarin, Cantonese, Indonesian, Hindi and Korean).
- `learn/` holds static, indexable versions of every lesson; `src/kit/` is the generator for new .Micro platforms.

## Run locally
```sh
python3 -m http.server   # then open http://localhost:8000/portal/
```
Smoke test: `pip install playwright && playwright install chromium && python3 tools/ci_smoke.py .`

## Not included
The paid certified exam (question banks, grading server and certificate issuing) is not part of this repository.

## Contributing
Lesson fixes, translations and new exercises are welcome — open an issue first for new platforms.

## License
Code: [MIT](LICENSE). Lesson texts and exercises: CC BY 4.0. © 2026 Daniel Paz de Araujo.
Trademarks such as MIT App Inventor, Orange, CircuitVerse and Wokwi belong to their owners; Microlearn is an
independent educational project.
