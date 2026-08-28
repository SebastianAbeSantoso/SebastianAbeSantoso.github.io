# Grand Exhibition Art Gallery Guide

This folder (`assets/gallery/`) and [`data/gallery.json`](file:///f:/Github/SebastianAbeSantoso.github.io/data/gallery.json) power the **Grand Exhibition** section on your website.

---

## 🎨 How to Add New Artwork:

1. **Drop your image file** into this `assets/gallery/` folder (e.g. `art1.png`, `concept.jpg`, `character_render.png`).
2. **Open [`data/gallery.json`](file:///f:/Github/SebastianAbeSantoso.github.io/data/gallery.json)** and add an entry:

```json
[
  {
    "title": "The Artificer's Sanctum",
    "medium": "Interior Concept · 3D / Blender · 2026",
    "badge": "3D ENVIRONMENT",
    "image": "assets/gallery/art1.png",
    "link": "https://www.instagram.com/sebastian.483_/"
  },
  {
    "title": "Clockwork Core",
    "medium": "Mechanism Study · Pixel Art · 2026",
    "badge": "PIXEL ART",
    "image": "assets/gallery/art2.png",
    "link": "https://www.instagram.com/sebastian.483_/"
  }
]
```

---

## 📋 Available Fields:

| Field | Description | Example |
| :--- | :--- | :--- |
| `title` | The artwork title displayed on the museum frame | `"The Artificer's Sanctum"` |
| `medium` | The art category, tool, and year | `"Interior Concept · 3D / Blender · 2026"` |
| `badge` | Small top-right tag on the image frame | `"3D ENVIRONMENT"`, `"CONCEPT ART"`, `"PIXEL ART"` |
| `image` | Path to the image file inside `assets/gallery/` | `"assets/gallery/art1.png"` |
| `link` | *(Optional)* URL opened when clicking the artwork or `"Lihat Karya ↗"` button | `"https://instagram.com/..."` or `"https://artstation.com/..."` |
