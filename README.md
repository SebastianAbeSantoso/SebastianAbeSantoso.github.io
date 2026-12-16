# Sebastian Abe Santoso — Drifting Archive (3D Portfolio)

Interactive semirealistic stylized WebGL2 / Three.js portfolio built for **Sebastian Abe Santoso** (Information Technology student, Game Developer & AI/ML Enthusiast from Banjarmasin, Indonesia).

## Highlights

- **Wooden Lake Skiff & Quadruped Chibi Cat:** Procedural lofted clinker wooden boat riding calm 4-point wave buoyancy across a mountain lake, accompanied by a miniature quadruped cream-and-ginger chibi cat perched on the bow cushion (eye/head cursor tracking, natural blinking, smooth animated tail, click-to-pet purr).
- **6-Chapter Guided Scroll Tour & 5-Mood Lighting:** Smooth Catmull-Rom camera choreography transitioning continuously from *Morning Mist* → *Sunlit Noon* → *Golden Hour* → *Twilight Drizzle* (with 3D rain streaks & lake ripples) → *Moonlit Night* (stars, moonlit ripples, fireflies, swaying backlit paper lantern), plus instant **Free Orbit (`O`)** and **Clean View (`H`)**.
- **Interactive 3D Artifacts (Layer-1 Lift & Inspect):**
  - Openable **3D Dossier Ledger Book** with curved page-turning spreads (`turn-leaf.mjs`)
  - **4 Collectible 3D Game Cartridges** (*A Match Made in Dungeon*, *R\*BERT*, *Personal Space*, *Daily Grind*) inspectable 360°
  - **AI/ML Brass Astrolabe** with hover particle dissolve & replayable cyan topology scan
  - **4 Floating Wooden Exhibition Gallery Frames** with full-resolution Lightbox
  - **Pressed Vermilion Wax Seal**, live north-seeking **Brass Compass**, and **Message-in-a-Bottle**
- **100% Real Portfolio Parity & Classic Reader:** Loads `data/profile.json`, `data/projects.json`, and `data/gallery.json` (14 projects, 51 credentials across featured & grouped accordions, 4 gallery artworks, 17 skills, `LOG_NOTE #847`, and contact links) with a 1-click **Classic Reader** drawer for instant accessible scanning.
- **Zero-Build Static Hosting:** Vendored Three.js r170 (`vendor/three/`) and modular ES modules (`src/`) ready for direct GitHub Pages deployment.

## Local Preview

Because ES modules load over HTTP, run any local static server in the repository root:

```bash
python -m http.server 8766
```

Then open `http://127.0.0.1:8766/` in your browser (add `?skipIntro=1` to skip the 2.6 s ink-sketch arrival animation).
