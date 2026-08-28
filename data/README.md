# Website Data & Configuration Guide

This `data/` folder allows you to edit all website content without having to touch HTML code.

---

## 📁 Data Files Overview:

### 1. [`profile.json`](file:///f:/Github/SebastianAbeSantoso.github.io/data/profile.json) — Dossier, Credentials, Skills & Notes
Edit this file to customize:
- **Hero & Dossier**: Full name, italic middle name, role lead, avatar image, status text.
- **Quote**: The bio / manifesto quote.
- **Stats**: NIM, Discipline / Major, Location, and Class (e.g. `Artificer / Dev`).
- **Credentials**: Certifications (e.g. AI Engineer, issue dates, verified links, badge images).
- **Capabilities & Craft**: Technical skills, Creative skills, and Off-menu pursuits.
- **Terminal Note**: Log note id, note text, and city/timezone stamps.

### 2. [`projects.json`](file:///f:/Github/SebastianAbeSantoso.github.io/data/projects.json) — Curated Project Records
Add, edit, or remove project cards:
```json
{
  "id": "01",
  "category": "creative",      // "creative" or "technical"
  "stamp": "GAME JAM",         // Thumbnail corner badge
  "year": "2025",
  "typePill": "GODOT ENGINE · ROLE: ARTIST",
  "title": "A MATCH MADE IN DUNGEON",
  "description": "Short project summary...",
  "image": "assets/images/AMMID.png",
  "tags": [
    { "name": "TOP 10", "isAward": true },
    { "name": "GODOT", "isAward": false },
    { "name": "PIXEL ART", "isAward": false }
  ],
  "link": "https://wasakagames.itch.io/a-match-made-in-dungeon",
  "linkDomain": "wasakagames.itch.io"
}
```

### 3. [`gallery.json`](file:///f:/Github/SebastianAbeSantoso.github.io/data/gallery.json) — Grand Exhibition Artworks
Add visual art stills, 3D renders, and illustrations to the museum gallery track:
```json
[
  {
    "title": "Artwork Title",
    "medium": "Interior Concept · 3D / Blender · 2026",
    "badge": "3D ENVIRONMENT",
    "image": "assets/gallery/art1.png",
    "link": "https://www.instagram.com/sebastian.483_/"
  }
]
```
*(Leave as `[]` if no artwork is currently exhibited).*
