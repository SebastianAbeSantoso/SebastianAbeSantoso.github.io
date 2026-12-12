# Personal Effects · local review

This branch adds a standalone preview. The live site and the earlier Three.js prototype have separate entry points.

From this branch’s checkout, build and serve the preview with Python 3.10 or newer.

```text
python personal-effects/build.py personal-effects/.preview
python -m http.server 8765 --bind 127.0.0.1 --directory personal-effects/.preview
```

- Experience · http://127.0.0.1:8765/
- Opening scrubber · http://127.0.0.1:8765/?rehearsal
- Index · http://127.0.0.1:8765/index/
- Arcade landing · http://127.0.0.1:8765/#games
- Game · http://127.0.0.1:8765/projects/r-bert/
- Technical project · http://127.0.0.1:8765/projects/nyatet/
- Artwork · http://127.0.0.1:8765/gallery/lavender-portrait/

The opening plays once per browser session. Scroll to interrupt it or use the Pause and Skip controls. Replay is available at the Archive. The local rehearsal URL exposes a time slider and a diagnostics object. Shared project addresses serve static HTML on refresh.

## Verification

With the server running, install Playwright and Pillow in your Python environment and run the tests.

```text
python -m pip install playwright pillow
python -m playwright install chromium
python personal-effects/verify.py http://127.0.0.1:8765 personal-effects/.preview personal-effects/.preview/evidence
```

Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use a locally installed Chrome or Chromium. Review results are in [the build report](review/BUILD-REPORT.md), [the QA table](review/qa.csv), and [the reference log](review/reference-log.csv).
