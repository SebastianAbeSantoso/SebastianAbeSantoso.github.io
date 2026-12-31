# Sebastian Abe Santoso · Workdesk

Serve the repository with `python -m http.server 8000` or `npm run preview`. Open the printed address for the desk, `/boat/` for Drifting, `/tech/` for the technical portfolio and `/work.html` for the shared index. The site includes the built files. Opening a page directly from disk can block texture and mesh downloads. All pages work under a subdirectory.

## Technical edition

At `/tech/`, choose a project to follow one decision through Overview, Problem, Approach, Try it, Tradeoffs and Result. Use “Switch project” to compare the same step across projects. Select the chapter name to jump directly to a different step. Each project remembers its sample choice while the page is open. Share a chapter with a link such as `/tech/#lola-pos/example`. Legacy Nyatet links still work.

Scroll normally, use the chapter buttons or press the keys on the printer. The orange key previews a printable ticket. Examples are local illustrations. The Nyatet variants were checked against [the resolver](https://github.com/SebastianAbeSantoso/Nyatet/blob/14bc7f9da2e6c955ea3af7723b1bbb17a24dacd7/serving/inference/resolver.py). No customer data or model weights are loaded.

Edit the directory and examples in `src/tech/case.mjs`, the stories in `src/tech/stories.mjs` and the article template and expanded Nyatet analysis in `src/tech/view.js`. The printer, screen and pixel marks live in `src/tech/printer.js`, `src/tech/display.js` and `src/tech/sprites.mjs`. Run `npm run build` and `npm test` after edits.

## The workdesk

- The loading page uses a 12-frame flipbook of Ayu running, rendered from the same rig. Each 20% step marks a completed part of startup (scripts, desk, mesh, textured study, first render). The work index is accessible throughout startup. Reduced motion keeps the runner still.
- The homepage opens on the full workdesk. Select the character or **Modeling workflow** to move to the concept drawings in the sketchbook. Scroll down, swipe up, or use the five stage buttons to follow the drawing into a wireframe, paint in the surfaces, expose the joints and play the character on the turntable. Reverse scroll from anywhere. The camera, material reveal and rig overlay share the same scroll position.
- **Back to desk** or Escape returns to the workspace. Select the sketchbook, handheld, laptop or pass to browse artwork, games, software or credentials. The lamp changes the lighting. The desk stays in place when scrolling. Entering the workflow again starts at Concept for the selected character.
- Use the arrows beside the name to switch between Ayu and Mo Chi. Drag horizontally or press the left and right arrow keys to turn the model. Rig has a head tilt control. Animate includes Walk, Run, Fight and Wave with a play/pause button. There’s a hidden fifth clip. Reduced motion switches between still stages and waits for a play action.
- The sketchbook studies come from the two exported meshes. The browser assigns joint weights to the geometry. Walk, Run and Fight use retargeted motion capture bundled with the desk. Wave and the hidden dance are procedural. The clothing uses an approximation that follows the leg positions.
- Camera keys and scroll damping live in `src/desk/journey.mjs`. Edit the pose loops in `src/desk/motion.mjs`. The rig, painting and line studies are in `src/desk/character.js`, with hem deformation in `src/desk/cloth.mjs`.
- Use `#overview` for the full desk, `#workflow/piece2` or `#workflow/piece4` to start a study, `#piece2` or `#piece4` for a character close-up and `#book/piece2` for a printed version. The other works use their existing IDs. `#art`, `#games` and `#software` open each collection.
- The entry point is `src/desk/main.js`. Both scenes use the same portfolio data, sketchbook, handheld, laptop and meshes. The desk links to the static index if WebGL is unavailable.

### Motion credits and rebuild

The data used in this project was obtained from [mocap.cs.cmu.edu](https://mocap.cs.cmu.edu/). The database was created with funding from NSF EIA-0196217. The character animations use excerpts of CMU Graphics Lab trials 08_03 (walk), 09_01 (run) and 14_01 (boxing), from [Bruce Hahne’s BVH conversion mirrored by una-dinosauria](https://github.com/una-dinosauria/cmu-mocap). The recordings may be used in products but cannot be resold as standalone data.

The compact poses in `src/desk/capture.json` are checked in. Only to rebake them, place `08_03.bvh`, `09_01.bvh` and `14_01.bvh` in one directory, run `python tools/build-motion.py PATH_TO_DIRECTORY` with NumPy and SciPy, then `npm run build`. The regular web build needs neither Python nor BVH files.

## Drifting · Under the leaves

The original scene lives at `/boat/`. The three category links preview the current selection on hover or keyboard focus. Tap a link to open its object directly. Play intro starts the introduction. The boat falls back to a still lake with selectable collections if WebGL is unavailable. The single-file offline export includes the boat and index.

## Software laptop

Open Software or select the laptop. Choose a file on the display to see its example, notes and GitHub link. The laptop’s number keys and trackpad arrows work, as do keys 1–5, arrow keys, Home, End and horizontal swipes. **Expand screen** opens the same browser at reading size. Escape or the restore icon returns to the laptop with the current file selected. A narrow laptop shows the files first. The browser also works on the still lake without WebGL.

### Reuse the browser in another theme

Load `src/laptop/browser.css` and give the host a width and height. The browser uses container queries. It needs no Three.js scene, router or portfolio data.

```html
<div id="projects" style="width: min(100%, 760px); height: 480px; --laptop-side: #28194d; --laptop-selection: #d9b8ff; --laptop-banner: #c7d8ff"></div>
<script type="module">
  import { mountProjectBrowser } from './src/laptop/browser.mjs'
  const browser = mountProjectBrowser(document.querySelector('#projects'), {
    projects: [
      { id: 'first', title: 'First draft', note: 'Concept and sketches' },
      { id: 'second', title: 'Prototype', rows: [['Status', 'In review']] },
    ],
    onSelect(project) { console.log(project.id) },
  })
  browser.show('second')
</script>
```

Supply a unique `id` and a `title` for each project. Optional fields are `heading`, `subtitle`, `rows` (label and value pairs), `note`, `tint`, `link` and `linkLabel`. Pass `icon(project)` to return a fresh DOM element or leave it out for numbered files. Use `--laptop-font`, `--laptop-ink`, `--laptop-paper` and `--laptop-light` to change typography and foreground colors.

`show(id)` syncs a host selection silently. `select(index)` and `step(±1)` notify the host on change. The browser handles keys inside it. Forward `key(event)` for shortcuts elsewhere in your viewer. Pass `onExpand` to supply your own larger view and call `expanded(boolean)` to update the icon. Call `dispose()` on teardown.

For another 3D theme, use `workshop().laptop({ projects, materials })` or your own plane. The supplied device exposes `screen`, `display(id)` and `commandAt(hit)` for key and trackpad picks. Make an overlay at the canvas origin with `transform-origin: 0 0` and call `projectPanel(THREE, plane, overlay)` from `src/laptop/projection.mjs` once. Call the returned function after rendering with the camera, CSS viewport width and height, and visibility from 0 to 1. An optional fifth argument gives the final vertical framing in world units to keep the layout stable through a camera move. The lake’s data mapping, illustrations, links and expand dialog live separately in `src/laptop/portfolio.js` and `icons.mjs`.

## Sketchbook

Open Art or select the sketchbook. Drag left to turn forward or right to turn back. Drag back toward the starting point before releasing to keep the current spread. You can also tap an outer page edge, use the arrow keys or select any thumbnail. Tap the artwork for the full image. Each spread pairs the original with a detail and five colors sampled from the image. Reduced motion switches pages immediately.

Ayu and Mo Chi have a **Rotate model** button. **Sketchbook** returns to the matching spread. The links `#piece2` and `#piece4` still open the models. Share `#book/piece2` and `#book/piece4` for their printed versions. The figurine on deck keeps its own selection and pose.

### Reuse the book in another Three.js scene

Copy `src/sketchbook/` and provide a browser, Three.js, a lit scene and a nonempty array of pages. Each page needs `title` and `image`. Optional fields include `medium`, `pixel` for nearest-neighbor drawing and `detail: [x, y]` for the crop position from 0 to 1. Use same-origin or CORS-enabled images. The host owns the camera, controls, drawing loop and selection.

```js
import { createSketchbook } from './src/sketchbook/book.mjs'

const book = createSketchbook({
  THREE, pages,
  style: { cover: '#245ad5', paper: '#f2fcff', ribbon: '#22446b' },
})
scene.add(book.group)
book.show(0) // Initial spread, zero-based

// In the existing frame loop, before renderer.render(scene, camera)
book.update(deltaMilliseconds, { open: 1, reduced: prefersReducedMotion })
```

- The spine is at the origin, with +Y up and +Z facing the reader. The open cover spans roughly 0.79 × 0.49 scene units. Scale and position `book.group` to fit. Animate `open` from 0 to 1 to unfold the left side.
- Call `book.show(index, direction)` with +1 for forward, −1 for backward or 0 for an immediate change. While dragging, send the signed fraction of a turn to `book.drag(fraction)`. On release call `show` for the destination or `book.cancel()` to roll back. For taps, pass a visible Three.js raycast hit to `book.commandAt(hit)` for `prev`, `next` or `view`.
- Pass `asset(path)` to resolve image paths and `invalidate()` to request a redraw after image loads and drag events. For on-demand rendering, schedule a frame on navigation and keep updating while `book.moving`. Call `book.dispose()` when removing it.
- Customize `style` using the keys in `paperStyle` in `paper.mjs`. To replace the entire page layout, provide `paint({ left, right, entry, image, index, total, style, failed })` with your own drawing code. Both surfaces are 2D canvas contexts. Handle a null image during loading and on failure. The default width per page is 800 pixels and the turn lasts 690 ms. Override these with `resolution` and `duration`.

## Handheld

Open Games or select the handheld. A and B move to the next and previous game. Left and right arrow keys, the matching buttons below the console, or a horizontal swipe also switch games. The D-pad and up/down keys browse screenshots. Select the screen to enlarge one. Daily Grind and Canting Cloth have title cards. Choose R*bert → Trace the route for the three-step level study. Escape leaves the study first, then the viewer.

### Reuse in another theme

The navigation module needs a game list with stable IDs and optional screenshot paths. The host owns rendering, routing, storage and focus. A plain page can import `src/console/controls.mjs` and link `src/console/controls.css`. This example assumes a nonempty game list, a pager element and host functions for drawing and enlarging images.

```js
import { createGameControls, mountGamePager } from './src/console/controls.mjs'

function attachGames(games, pager, draw, enlarge) {
  let index = 0, shot = 0
  const controls = createGameControls({
    games,
    current: () => ({ id: games[index].id, shot }),
    select(game) {
      index = games.indexOf(game)
      shot = 0
      update()
    },
    showShot(n) {
      shot = n
      draw(games[index], n)
    },
    enlarge,
  })
  function update() {
    mountGamePager(pager, controls, index, games.length)
    draw(games[index], shot)
  }
  update()
  return controls
}
```

- Forward key events to `controls.key(event)` only while the viewer is active. Bind custom inputs to `controls.send(action)` with `prev`, `next`, `backward`, `forward` or `view`. The optional `feedback(action)` hook runs before a navigation change. Keep keyboard focus on the matching control if replacing a focused pager.
- Set `--console-text`, `--console-surface`, `--console-accent`, `--console-a`, `--console-b`, `--console-heading` and `--console-font` on the new host. The optional level study uses `mountStudy(panel, rbertStudy, game, { asset, close, reduced })`. The host opens and closes the dialog. The SVG annotations use the original tutorial still at `game.shots[1]`.
- For a 3D theme, load the local Three.js build before importing `workshop` from `src/objects.js`. Create a group with `workshop(resolveAsset, requestRedraw).handheld({ badge, materials, background, ink })`. All options are optional. Pass Three.js materials as overrides, for example `{ ivory: new THREE.MeshStandardMaterial({ color: 0xeca2ab }) }`. The group can be attached to any scene. Call `device.display(game.shots?.[shot], game.title)` before rendering and `device.update({ now, wake, reduced })` on each frame. Use milliseconds for `now` and a brightness factor between 0 and 1 for `wake`. Route the first recursive raycast hit through `device.commandAt(hit)` and pass the result to `controls.send`. Call `device.press(action)` for physical feedback. The boat and camera remain in `src/scene.js` and `src/onboard.js`.
- Run `npm run build` and `npm test`. For an offline copy run `python tools/standalone.py` and open `Drifting-Index.html`.

## Measure the lake

Press **P** on the lake or in a 3D project view. Press it again to hide the monitor and restore the normal frame caps. The monitor starts off each time you load the page.

- **Shift + P** switches between normal pacing and uncapped rendering at the current buffer size. The latter bypasses the app’s caps and adaptive downscaling, including software-renderer sleep. The browser and display can still limit it. Pause, a hidden tab and full-image mode still take priority. Close the monitor to leave this test mode.
- **FPS** counts scene frames submitted over the latest second. An intro dissolve or focus pass still counts as one frame. A sleeping lake, a fully covered scene or paused motion can read zero. The chart updates about twice per second.
- **GPU / frame** times a sample of WebGL draws using [WebGL 2 timer queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/). Results arrive asynchronously. A dash means no valid recent sample. Some drivers disable this timer. The renderer label helps identify software rendering.
- **CPU submit** measures the elapsed time the main thread spends submitting the render passes, including any driver stalls. The remaining counters show the drawing buffer in pixels, the last frame’s calls and triangles across passes, and resident WebGL texture count.

### System GPU percentage on Windows

1. Extract the whole ZIP. In the extracted folder, run `npm run preview` with Node.js 18 or newer. The preview uses only built-in modules and needs no package installation.
2. Open `/boat/` at the printed address and press **P**. Give Windows a few seconds for the first sample. Opening the standalone HTML or the published site directly has no connection to this helper. In that case the System GPU field says “Win preview”.
3. The preview samples Windows [typeperf](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/typeperf) while the monitor is on. It adds process utilization for each physical GPU engine and reports the busiest engine across all adapters, including other applications. See [Microsoft’s explanation of GPU engines](https://devblogs.microsoft.com/directx/gpus-in-the-task-manager/). The helper binds to loopback and sends only a number or an unavailable status. Stop it with **Ctrl + C**.
4. If the counter is missing or localized, check Task Manager under Performance → GPU. The reading can vary with the sampling window, other applications and the adapter driving the display. For comparisons, keep browser zoom, viewport, buffer size, light and camera state consistent.

## Work index

Both scenes link to the shared work index. The index uses `?from=boat` to return to Drifting when opened from the boat. The hosted `work.html` page has no WebGL dependency. The portable Drifting-Index.html embeds both views. Opening it with `#index` goes straight to the index and defers the lake until you request it.

The Selected gallery leads with Stairs, followed by R*bert and Nyatet. “Show 3 more projects” reveals A Match Made in Dungeon, Ayu and Lola POS in place. This first row uses the first three IDs in `data/folio.json` under `selected`. The Stairs caption sits on the dark steps, so check the crop if changing the lead image. The arrow keys and direct links reach all six picks. Opening one of the additional projects expands the row so you can return to it.

The hierarchy draws on [The Guardian’s digital design guide](https://design.theguardian.com/) for varying the prominence of stories and [It’s Nice That](https://www.itsnicethat.com/) for short creative credits. [Smashing Magazine’s research on Load More](https://www.smashingmagazine.com/2016/03/pagination-infinite-scrolling-load-more-buttons/) informed the return behavior.

List shows all six selections with aligned contributions and project results. The browser remembers this choice. The filters cover 13 works of Art, 5 Games and 5 Software projects. Selected shares its entries with those groups. Posters & research holds three more entries. The Credentials link jumps to nine highlights. Other records groups 37 more entries by topic. Without JavaScript, the discipline links jump to each section and project summaries expand in place.

Open a project for credits, images and links. Use the arrow keys or the controls to move between projects, and Escape to return. Click a still to enlarge it. The address identifies both the group and project, for example `work.html#section-art/piece2`. The Art viewer on the lake uses the same order. The sketchbook and figurine each open their own current piece within Art.

- R*bert includes a switchable example of a route back to a missed tile. Sebastian mainly designed levels and drew prototype art to help the main artists (the prototype art did not appear in the final game). The screenshot shows the team's game. Its GIMERSIA Inspire 2025 result and A Match Made in Dungeon’s GAMESEED 2025 placement are listed with their respective projects.
- Ayu and Mo Chi pair renders with wireframe projections of their exported triangles. Run `node tools/mesh-prints.mjs` in Node 22 or later after changing those meshes. The generated images are included. The index loads no WebGL code.
- The software covers and examples are explanatory graphics. The Nyatet example shows which parts of a chat order the offline model can identify before asking about the variant.
- Edit `selected`, `labels`, `context`, `evidence` and `studies` in data/folio.json for the featured IDs, contributions, competition details, certificates and explanatory graphics. Independent records live in data/profile.json. All Art pieces in data/works.json appear as pages. Use `mount` to set the default view of each direct link to print or figure. Keep the Art sequence in sync between the two data files and rebuild after editing.

The index separates project navigation from the Gallery and List controls. [Pentagram’s work directory](https://www.pentagram.com/work) informed discipline browsing, [Brittany Chiang’s archive](https://brittanychiang.com/archive) the aligned scan lines and [Nielsen Norman Group’s visual hierarchy guide](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/) the spacing, scale and emphasis.

Highlights displays the highest-ranked credential once under the group switch. Select its image for a larger view or follow the issuer link for verification. The other eight highlights expand beside it. Other records has five topics with live counts taken from the records. Wide screens show one topic at a time. On phones and without JavaScript, the same groups open as disclosures. No records are copied.

[Credly’s Cisco credential](https://www.credly.com/org/cisco/badge/data-analytics-essentials) informed the emphasis on proof and issuer. [Microsoft’s list and details guidance](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/list-details) informed the topic index. [IBM Carbon](https://carbondesignsystem.com/components/data-table/usage/) informed the expandable rows.

The `highlight` number in `data/profile.json` orders the primary list. It includes a professional certification, a digital badge, advanced or graded technical courses, a 36-hour UX course and documented hackathon participation. Participation is labelled explicitly. The `archive` name assigns each remaining entry to one secondary topic. Use exactly one field per record. A project-specific award stays with its project. Direct links are `#section-credentials` and `#section-archive`.

The index draws on [Nicky Case](https://ncase.me/) for illustrated project introductions, [Dennis Snellenberg](https://dennissnellenberg.com/work) for the list and gallery, [Jasper Oprel](https://oprel.work/level-design) for level design examples and [Mayank Kinger](https://www.kingermayank.com/) for hover previews.

## Light and movement

Move across the lake to look past two layers of leaves. The near leaves respond more strongly and have softer edges. Water taps on a phone briefly shift the view toward the tap. The camera eases toward its target while hit testing uses the actual pointer. Pause motion or enable reduced motion for a still view.

A breeze lifts the tips of the branches. Two petals drift down, make their own small rings and float away. The rings never consume slots in the click queue. Both layers of foliage retreat during object close-ups and return at the end of the intro. The lantern reflection moves with the skiff, and the night switch changes the leaves and water along with the deck lighting.

The mood reference was [The Pond by Egret Studios](https://www.threads.com/@egret.studios/post/DhDA0aQEezZ). [pixivision’s dappled sunlight gallery](https://www.pixivision.net/en/a/10332) informed the canopy lighting. [Bruno Simon’s Three.js walkthrough](https://tympanus.net/codrops/2022/01/05/crafting-scroll-based-animations-in-three-js/) shows the cursor parallax approach. The scene runs locally without downloading assets from those sites.

## Tapping the lake

Press open water for an immediate splash. Hold to repeat roughly every 400 ms, or drag to leave ripples along your path. Moving over a control suspends the effect. Release to let the existing waves fade. A broken rim catches sunlight or moonlight, then a smaller ripple follows as the water settles. Each tap keeps its place on the lake. Rapid taps play in order, at least 200 ms apart, even when they land on the same spot. If a frame runs late, the next tap waits for its own frame. Pause motion and reduced motion disable new splashes.

Each wave lasts 1.8 seconds, so at most nine waves overlap. The waiting list is separate from those nine positions. An automatic ripple can start only when the lake has no active or waiting taps. The shader combines the bends from nearby waves before sampling the reflection, with no extra texture, render pass or timer. The idle lake skips the ripple loop.

The interaction references were [Evan Wallace’s WebGL Water](https://madebyevan.com/webgl-water/) and [Tommy Dräger’s Water-ripples in WebGL](https://fenixfox-studios.com/content/water_ripple_webgl/). [AaronSimon’s splash study](https://realtimevfx.com/t/splashy-water-stream-vfx-feedback/23514) informed how the droplets separate from the expanding wave.

## Rendering and performance

The water runs in WebGL. A cached texture holds sky, cloud, sunlight and canopy values in lake coordinates. The moving surface samples that texture, so ripples, reflections, fish, the lantern and day or night lighting still respond to the scene. There is no video to download or decode.

On a typical GPU the lake targets 20 frames per second at rest, 15 while reading a work and up to 60 during camera travel or interaction. Ripples and the occasional camera push target 30. These are ceilings. The renderer limits the canvas to 1.48 million pixels and lowers resolution after sustained missed frames. It also pauses scene rendering under the enlarged image, inline work index and hidden tabs. The viewer computes depth when framing or geometry changes and gathers blur at half width and height. The selected work keeps the sharp image.

On a recognized software renderer such as SwiftShader, the app uses a 560,000-pixel ceiling, smaller shadows and no focus blur. It skips automatic camera pushes and holds the last frame after 2.6 seconds of inactivity. Pointer movement on the lake, taps, navigation and Play intro wake the scene. The renderer check runs locally. If the browser withholds the device description the normal adaptive path still works.

### Under the leaves performance check before the monitor and index update

Both builds used the same camera, a fixed scene clock and an 800 × 520 canvas. Chromium ran WebGL 2 on SwiftShader with the normal GPU settings forced for this comparison, including the focus pass. Three.js counted all draw calls in each frame. The tested lake already included the foreground leaves and tap queue.

| Measurement | Before | After |
| --- | ---: | ---: |
| First lake frame with shadows | 144 calls | 88 calls |
| Lake between shadow updates | 87 calls | 55 calls |
| Art print after the camera settles | 58 calls | 35 calls |
| Initial desktop assets including HTML, before HTTP compression | 1,305,676 bytes | 1,066,557 bytes |
| Offline HTML | 5,538,723 bytes | 3,563,475 bytes |

The skiff keeps its moving controls separate. Fixed parts share buffers by material and shadow settings. All 46 lily pads share three draws and keep their four drift patterns. Each wave sets a bit in the rows and columns it reaches. At each point on the water, the shader tests only waves whose rows and columns overlap there.

The handheld retains three screen textures and the laptop retains two. In a separate reduced-motion test at 820 × 520, cycling through all game stills and software pages and returning to the first game left 16 WebGL textures allocated, down from 27. Paused motion and the full-image dialog no longer request continuous scene frames. The intro and pointer controls wake the renderer when needed.

Draw counts and file sizes describe the work saved. Timings on the software renderer varied, especially for close-ups. Test the target GPU to judge frame rate.

To compare on your computer, serve each folder separately at the same viewport size. Check the WebGL status on the browser’s GPU diagnostics page. Compare 15 seconds of idle time, a full intro, and an open collection in the browser’s performance profiler. In the Network panel on a fresh visit, look for `figurine.bin` on load and `mochi.bin` when you switch to Mo Chi.

## Explore

- Play intro sits below the category links and runs the five-shot camera sequence on demand. Hovering or focusing a category raises the name and tagline together. Escape or Skip intro returns immediately. Sound is opt-in.
- Tap the paper lantern or use the moon control to change the light. Tap the lake once, hold for repeated ripples or drag through the water.
- Select Show objects or press H to label the six targets. The print and figurine open Art. The handheld opens Games, the laptop opens Software and the letter opens Contact. For keyboard use, tab through the text links or the visible labels.
- Turn the characters with a drag or the two turn buttons. Mesh shows the exported triangles. Render opens the separate still.
- Use the previous and next buttons or the left and right arrow keys to move between works. Swipe on prints, the handheld or laptop. Game thumbnails cycle stills. The A and B buttons move between games. The itch.io links open the games.
- The laptop shows a short, hand-authored example for each app. Nyatet displays an example from its public documentation.
- Direct links include `#art`, `#piece2`, `#piece4`, `#project01`, `#software` and `#contact`. Work index leads to work.html. The single-file edition opens an inline copy.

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

One WebGL canvas shows the wide view and all five close-ups. Choose an object or use the collection links. The lens moves with the deck, following the target into the space beside the caption or above it on a phone. Entering a collection takes 1.48 seconds. The framing shifts toward the piece before the lens settles. Back widens the view first and returns to centre in 1.32 seconds. Changing physical objects glides across the deck in 1.08 seconds. Two works on the same object replace one another in place. Escape pulls back to the same arrangement. Reduced motion and Pause motion make transitions immediate.

Older links and saved selections for figurines still work in Art. The browser saves one selection per collection, separate print and figurine choices, game screenshot numbers, the rotation and mesh preference for each figurine, day or night and the pause setting. The wide view always shows solid figurines. Mesh mode returns when you inspect one. Audio stays opt-in.

Opening `/boat/` starts wide. A collection link such as `#art` resumes the local selection. An explicit work such as `#piece5` opens that item and updates the selection. The address follows the work for sharing or reloading. Preferences live under `abe.drifting.boat.v1` in local storage. If storage is unavailable, the open tab keeps its choices until reload. Local file storage varies by browser and file path. Run the site over HTTP for predictable persistence.

## Edit

Install Node.js and run `npm install`, `npm run build` and `npm test` from this directory. The build generates both binary meshes, desk.js, app.js, list.js and work.html. Keep the two JSON exports in art for future rebuilds and as a fallback if the host cannot serve a binary file. Tests check vertex and UV fidelity, file references, index coverage, selection persistence, intro restoration, frame pacing, sleep behavior, tap and hold timing, ripple expiry, camera handoffs, reversible sketchbook turns, project navigation and laptop screen alignment. Run `python tools/standalone.py` after the build to create Drifting-Index.html for offline review.

The browser bundle includes the Three.js r170 exports used by the scene. If you add imports, use the existing `T.Name` or `THREE.Name` notation and run `node tools/vendor.mjs path/to/three.module.js` with a local copy of the r170 ES module. Then rebuild the site and the standalone file. Ordinary edits use the included runtime.

The three certificates, the gallery PNGs, the two sets of game screenshots and the eye texture were encoded as lossless WebP. The decoded pixel values were checked against the original exports.

| File | Purpose |
| --- | --- |
| data/works.json | Titles, captions, game stills, software notes, roles and destination links |
| data/profile.json | Credential and participation entries |
| data/folio.json | Selection, display order, credits, captions and diagrams |
| src/index-view.js | Shared contact information, work entries and static index |
| src/covers.js | Illustrated project covers and diagrams |
| src/folio.js and folio.css | Views, filters, detail pages, keyboard controls, example route and zoom |
| tools/mesh-prints.mjs | Offline wireframe projections for the two figurines |
| src/app.js | Work viewer, keyboard controls and URL handling |
| src/interface.js and src/list.js | Activation, gesture handling and the optional enhancement for the work index |
| src/laptop/ | Project browser, pixel icons, laptop model, screen projection and portfolio integration |
| src/sketchbook/ | Three.js book, page layout, turn motion and sheet geometry |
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
| src/lake.js and src/current.js | Surface, reflected light, swimming koi and fireflies |
| src/canopy.js | Leaf strips, two foreground depths, wind and edge softness |
| src/meter.mjs | Toggle, frame samples, render counters and asynchronous GPU timings |
| tools/preview.mjs and tools/gpu-counter.mjs | Optional local Windows GPU monitor |
| src/lilies.js and src/breeze.js | Batched water lilies, glints, falling petals and their landing rings |
| src/ripples.mjs and src/ripple-shader.js | Tap order, press-and-hold timing, droplets and reflection distortion |
| src/boat.js and src/materials.js | Skiff and procedural materials |

Art ratio is width divided by height. Keep stable IDs when revising the catalogue. Capture new art/wide.webp and art/tall.webp without the interface if the main scene changes. 

## Credits and review notes

Sebastian’s work and team projects retain their original ownership. The work index links to the project pages. The deck props, water and camera are design elements of this portfolio. The gallery contains selected works, with 11 flat pieces, 2 character models and 14 projects. Some illustrations use social preview files. Substitute high-resolution originals for large-screen use. Ayu uses the supplied alternative eye texture. Mo Chi uses the Kiri V16 mesh. The figurines use flattened geometry without a character rig.

The project descriptions use the team pages and official project READMEs listed below. Review the personal captions and public credentials before deployment. Daily Grind and Canting Cloth use custom title cards since no gameplay stills were available for them.

- [A Match Made in Dungeon](https://wasakagames.itch.io/a-match-made-in-dungeon), Wasaka Games. Level designer first and junior artist second; prototype drawings did not appear in the final game. Three public gameplay stills.
- [R*bert](https://wasakagames.itch.io/rhythm-qubert), Wasaka Games. Mainly level designer, plus prototype art to help the main artists (did not appear in the final game). Three public gameplay stills.
- [Personal Space](https://orizyn.itch.io/personal-space), DCBA (GIMJAM 2026). Mainly level designer, plus prototype art to help the main artists (did not appear in the final game). Three public gameplay stills.
- Canting Cloth, GIMERSIA Inspire prototype. Project manager, game designer, and 3D asset creator.
- [Nyatet](https://github.com/SebastianAbeSantoso/Nyatet), [Lola POS](https://github.com/SebastianAbeSantoso/Project-Lola), [Read’em](https://github.com/SebastianAbeSantoso/Read-em), [Asteria](https://github.com/SebastianAbeSantoso/Project-Asteria) and [Kenali Banjarmasin](https://github.com/SebastianAbeSantoso/BytesFestWebDesign).
- [Meng To’s skills](https://github.com/mengto/skills) informed the inspection controls, boat materials, water, lighting and camera movement. Three.js, font and reference license files are included in vendor and fonts.
