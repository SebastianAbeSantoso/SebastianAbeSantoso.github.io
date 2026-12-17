# Drifting Optimized

Sebastian Abe Santoso’s fullscreen portfolio. The four category links preview the current selection on hover or keyboard focus. Tap a link to open its object directly. The bow is clear, and the introduction runs when the visitor selects Play intro.

## Run

The compiled app.js and static work.html are included. Use `python -m http.server 8000` in the extracted folder, then open http://localhost:8000/. To publish on GitHub Pages, put the contents of this folder at the chosen site root. Relative links also work in a subdirectory. Opening index.html as a local file can block WebGL textures. Use the standalone HTML for offline review.

The scene uses Three.js r170. Fonts, artwork and scripts are local. The page only opens external sites when a visitor selects an external link. JavaScript is optional on work.html. The interactive page uses WebGL 2 and falls back to a still lake with selectable collections if rendering is unavailable.

## Rendering and performance

The water runs in WebGL. A cached texture holds sky, cloud and sunlight values in lake coordinates. The moving surface samples that texture, so ripples, reflections, fish, the lantern and day or night lighting still respond to the scene. There is no video to download or decode.

On a typical GPU the lake targets 20 frames per second at rest, 15 while reading a work and up to 60 during camera travel or interaction. Ripples and the occasional camera push target 30. These are ceilings. The renderer limits the canvas to 1.48 million pixels and lowers resolution after sustained missed frames. It also pauses scene rendering under the enlarged image, inline work index and hidden tabs. The viewer computes depth when framing or geometry changes and gathers blur at half width and height. The selected work keeps the sharp image.

On a recognized software renderer such as SwiftShader, the app uses a 560,000-pixel ceiling, smaller shadows and no focus blur. It skips automatic camera pushes and holds the last frame after 2.6 seconds of inactivity. Pointer movement on the lake, taps, navigation and Play intro wake the scene. The renderer check runs locally. If the browser withholds the device description the normal adaptive path still works.

### Before and after

These are Three.js draw calls per frame for the same 1440 × 900 views in the previous Drifting Clean build and this build. The comparison used a fixed clock, full-quality settings and every render pass, including blur in the viewer. The first home row and all close-ups exclude shadow refreshes. Motion, different selections and screen sizes can change the counts.

| Frame | Clean | Optimized |
| --- | ---: | ---: |
| Home | 142 | 84 |
| Home with shadow refresh | 227 | 141 |
| Art after settling | 165 | 60 |
| 3D after settling | 199 | 71 |
| Games after settling | 163 | 61 |
| Software after settling | 221 | 74 |

On a fresh hosted visit, app.js and the initial Ayu mesh together occupy 158,883 bytes, down from 751,081 bytes in the old script. This comparison excludes the unchanged Three.js runtime, photos, fonts and other assets. Using gzip level 6 locally, the same two totals are 69,643 and 122,439 bytes respectively. The server determines actual compression. Mo Chi loads on selection or restoration. Both models are embedded in the offline HTML.

A separate headless Chromium test used SwiftShader at a 1440 × 900 viewport with each build’s own adaptive settings. After six seconds of settling, the original drew 59 main views over eight idle seconds. This version drew zero and resumed on click. The test measures the software fallback. It cannot predict a visitor’s GPU frame rate or CPU percentage.

To compare on your computer, serve each folder separately at the same viewport size. Check the WebGL status on the browser’s GPU diagnostics page. Compare 15 seconds of idle time, a full intro, and an open collection in the browser’s performance profiler. In the Network panel on a fresh visit, look for `figurine.bin` on load and `mochi.bin` when you switch to Mo Chi.

## Explore

- Play intro sits below the category links and runs the five-shot camera sequence on demand. Hovering or focusing a category raises the name and tagline together. Escape or Skip intro returns immediately. Sound is opt-in.
- Tap the paper lantern or use the moon control to change the light. Click the lake for a ripple.
- Select Show objects or press H to label the six targets. The print, figurine, handheld, laptop and letter open their collections. For keyboard use, tab through the text links or the visible labels.
- Turn the characters with a drag or the two turn buttons. Mesh shows the exported triangles. Render opens the separate still.
- Use the previous and next buttons or the left and right arrow keys to move between works. Swipe on prints, the handheld or laptop. Game thumbnails cycle stills. The A and B buttons move between games. The itch.io links open the games.
- The laptop shows a short, hand-authored example for each app. Nyatet displays an example from its public documentation.
- Direct links include `#art`, `#models`, `#piece4`, `#project01`, `#software` and `#contact`. Work index leads to work.html. The single-file edition opens an inline copy.

## Browser interactions

The visual interface uses buttons to navigate on activation. Hover and keyboard focus show the portfolio previews. Keyboard users can still tab through the controls, press Enter, use arrow keys and press Escape. Modified clicks and middle clicks open destinations in a new tab. Use Copy email on the contact screen to put the address on the clipboard. If the browser denies clipboard access, that action selects the address for manual copying.

The optional list.js enhances the separate index with the same interactions. With JavaScript disabled, work.html keeps standard links and browser behavior. Navigation history, shareable item addresses and saved work are unchanged. Browser toolbars, download messages and overlays drawn by a host outside the site stay under browser control.

## The 13-second introduction

The opening uses two visual matches. The seal and A button hold the same place in the frame. Later the camera cuts from the painted eyes in Scarf to the eyes on the Ayu model. The timings below are original to this scene. Every replay borrows Scarf and a solid, forward-facing Ayu for the match. The intro leaves the visitor’s stored choices and model rotation untouched.

| Time in seconds | Picture and movement | Focus and sound |
| --- | --- | --- |
| 0–1.80 | Follow the fold of the envelope until the seal fills the centre. | The seal stays sharp. A soft E opens the phrase. |
| 1.80–4.08 | Cut on the circle to the A button. It presses down and releases as the camera moves left across the handheld. | An octave up marks the cut. The depth of field opens as the screen comes into view. |
| 4.08–6.54 | Slide past the laptop to the upright print. | Pull focus from the terminal to the painted face. |
| 6.54–7.64 | Move across the eyes on the paper. | Hold the eye line through a short D. |
| 7.64–13 | Cut to the figurine. Orbit as it turns, then pull back to the live view. | Lift the light on the face, let the lake come into focus and sound the lower G as the boat comes into view. |

From 10.98 to 11.74 seconds the print and figurine blend into the saved pair, including the saved angle. Both images share one camera and one moment on the lake. When the selection and angle already match the opening, a single render is enough. The links reappear as the motion settles. Skip intro and Escape return directly. Sound stays off until enabled. The lens pass is optional on slower devices.

### Production references

- [Chengnan An, GDC 2025](https://media.gdcvault.com/gdc2025/Slides/An_ChengNan_Honkai%2BStar%2BRail.pdf#page=16) presents separate animation and visual effects boards. The shot plan above uses separate columns for those decisions.
- [4Gamer’s GDC report](https://www.4gamer.net/games/599/G059954/20250321048/) describes the cinematic storyboard for a Honkai Star Rail combat sequence.
- [Animation Academic on Genshin Impact trailers](https://www.huxiu.com/article/4834522.html) discusses a transition from a drawn close-up into a moving 3D shot. Here the starting image is Sebastian’s print and the three-dimensional subject is his figurine.
- [Mayank Kinger](https://www.kingermayank.com/) inspired the idea of previewing a link before opening it. The four illustrations here take their shapes from the work and the objects on the boat.

## Inside the boat

One WebGL canvas shows the wide view and all five close-ups. Choose an object or use the collection links. The lens moves with the deck, following the target into the space beside the caption or above it on a phone. Entering a collection takes 1.48 seconds. The framing shifts toward the piece before the lens settles. Back widens the view first and returns to centre in 1.32 seconds. Switching sections glides across the deck in 1.08 seconds at a steadier height. Within a section the print, figurine or display changes in place. Escape pulls back to the same arrangement. Reduced motion and Pause motion make transitions immediate.

The browser saves one selection per collection, game screenshot numbers, the rotation and mesh preference for each figurine, day or night and the pause setting. The wide view always shows solid figurines. Mesh mode returns when you inspect one. Audio stays opt-in.

Opening the base address starts wide. A collection link such as `#art` resumes the local selection. An explicit work such as `#piece5` opens that item and updates the selection. The address follows the work for sharing or reloading. Preferences live under `abe.drifting.boat.v1` in local storage. If storage is unavailable, the open tab keeps its choices until reload. Local file storage varies by browser and file path. Run the site over HTTP for predictable persistence.

## Edit

Install Node.js and run `npm install`, `npm run build` and `npm test` from this directory. The build generates both binary meshes, app.js, list.js and work.html. Keep the two JSON exports in art for future rebuilds and as a fallback if the host cannot serve a binary file. Tests check vertex and UV fidelity, file references, index coverage, selection persistence, intro restoration, frame pacing and sleep behavior. Run `python tools/standalone.py` after the build to create Drifting-Optimized.html for offline review.

| File | Purpose |
| --- | --- |
| data/works.json | Titles, captions, game stills, software notes, roles and destination links |
| data/profile.json | Credential and participation entries |
| src/index-view.js | Shared contact information and plain index |
| src/app.js | Work viewer, keyboard controls and URL handling |
| src/interface.js and src/list.js | Activation, gesture handling and the optional enhancement for the plain index |
| src/previews.js | Link hover, keyboard preview and selection-aware artwork |
| src/charms.js | Brush sweep, orbit, handheld and laptop illustrations, filled from the selected work |
| src/cast.js | Temporary intro objects and the blend back to saved selections |
| src/film.js | Five camera paths and timing in seconds |
| src/scene.js | Lake framing, model picking, lighting, quality budget |
| src/performance.mjs | Pixel limits, frame pacing and idle behavior |
| src/batch.js | Shared geometry for fixed parts of the boat and props |
| tools/pack-models.mjs and src/model.mjs | Compact model format, verification and loading |
| src/onboard.js | Deck coordinates, shot framing, easing and lens shift |
| src/lens.js | Depth-based focus on the selected object, disabled at the lowest quality setting |
| src/objects.js | Physical holders, swappable prints, models and device screens |
| src/memory.js | Browser storage, validated defaults and remembered choices |
| src/lake.js and src/current.js | Surface shader, lilies, swimming koi and fireflies |
| src/boat.js and src/materials.js | Skiff and procedural materials |

Art ratio is width divided by height. Keep stable IDs when revising the catalogue. Capture new art/wide.webp and art/tall.webp without the interface if the main scene changes. 

## Credits and review notes

Sebastian’s work and team projects retain their original ownership. The work index links to the project pages. The deck props, water and camera are design elements of this portfolio. The gallery contains selected works, with 11 flat pieces, 2 character models and 14 projects. Some illustrations use social preview files. Substitute high-resolution originals for large-screen use. Ayu uses the supplied alternative eye texture. Mo Chi uses the Kiri V16 mesh. The figurines use flattened geometry without a character rig.

The project descriptions use the team pages and official project READMEs listed below. Review the personal captions and public credentials before deployment. Daily Grind and Canting Cloth use custom title cards since no gameplay stills were available for them.

- [A Match Made in Dungeon](https://wasakagames.itch.io/a-match-made-in-dungeon), Wasaka Games. Artist credit and three public gameplay stills.
- [R*bert](https://wasakagames.itch.io/rhythm-qubert), Wasaka Games. Level designer and artist credit and three public gameplay stills.
- [Personal Space](https://orizyn.itch.io/personal-space), DCBA. Level designer credit and three public gameplay stills.
- [Nyatet](https://github.com/SebastianAbeSantoso/Nyatet), [Lola POS](https://github.com/SebastianAbeSantoso/Project-Lola), [Read’em](https://github.com/SebastianAbeSantoso/Read-em), [Asteria](https://github.com/SebastianAbeSantoso/Project-Asteria) and [Kenali Banjarmasin](https://github.com/SebastianAbeSantoso/BytesFestWebDesign).
- [Meng To’s skills](https://github.com/mengto/skills) informed the inspection controls, boat materials, water, lighting and camera movement. Three.js, font and reference license files are included in vendor and fonts.
