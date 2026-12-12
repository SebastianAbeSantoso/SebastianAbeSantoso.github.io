# Personal Effects · first local review

## Run locally

See [the preview commands and routes](../README.md). The baseline is main at `b1f15d2`, and the separately inspected prototype is `98811f6`. Preview branch `codex/personal-effects-preview`. The new generator, experience shell, styles, camera, controls, vendor licenses, tests and reports are isolated under `personal-effects/`.

The supplied pack check passed against the repository. The archive crosswalk has 69 entries and the site retains 14 project details, four gallery details and 51 records. Public source role text and outgoing URLs are used. The Index differentiates participation, placement, training, and individual verification. The Cisco badge links to its criteria. The generated build omits the student ID, stale availability, private access strings and raw profile JSON. R*BERT is credited to the source publisher, Wasaka Games. Individual credits and review of existing media permissions remain release tasks.

The old preview provided local Three.js and Instrument Serif with their licenses. Its measurement, position and aim separation and reversal test informed the new implementation. The three fixed stops, animated paper overlays, rendered stills and synthetic scene elements were left out.

## Applied skill decisions

| Skill | Local instructions | Decision and evidence |
| --- | --- | --- |
| design-taste-frontend | `taste-skill/SKILL.md` | Use one warm paper typographic system, a source portrait in its existing role and an aligned editorial Index. Landscape frames reserve the left for copy. Portrait puts work links below a separately framed camera. |
| antislop | `antislop/SKILL.md` | Remove showcase badges and generic pitch copy. Keep a caption only where it identifies a chapter or work. Counted record groups and rows carry the Index instead of cards. |
| choreograph | `choreograph/SKILL.md` | Five attention shifts select the edge, R*BERT, Nyatet, Lavender and the contact point. From 5.10 to 5.40 seconds the pose holds. The title fades up from 7.15 to 7.60 seconds. Pause, wheel, Index and Skip can interrupt the clock. |
| threejs-fundamentals | `threejs-fundamentals/SKILL.md` | One perspective camera reads separate position and target curves. All graybox geometry remains in world space. The final pose is the same object sampled at scroll progress zero. |
| threejs-interaction | `threejs-interaction/SKILL.md` | Project the three label anchors after the camera matrices update. Each work has one ordinary link per view, reused for keyboard, pointer and touch. The R*BERT link stays mounted across the Arcade seam. |
| threejs-performance | `threejs-performance/SKILL.md` | Shared box geometry, resources disposed upon context loss, no textures or post-processing in the scene, rendering capped at DPR 1.5. Context loss reveals the static links. |
| animation-performance | `animation-performance/SKILL.md` | A single owner switches from intro time to measured scroll. Painting is demand-driven during settled or paused states. A visibility event resets the clock baseline without advancing through the hidden interval. |
| impeccable | `impeccable/SKILL.md` | A portrait capture exposed light text on the paper background at the Arcade. Corrected the chapter selector and checked the new capture. Moved Archive copy above the shelf line, grounded the guides, darkened footer controls, and reviewed print, focus and reading order. |

The eight source observations are in [reference-log.csv](reference-log.csv). The public videos were played muted and sampled at the documented times. The strongest silent cue is the shift in perspective from Nyatet to Lavender. S05 is the least legible beat: without a hand, contact and pause are visible mainly as a hold on the shelf edge. That is the shot to judge before committing to animation.

## Review evidence

The local evidence folder contains desktop and portrait contact sheets, stills at each shot boundary and hold, forward and reverse scroll frames, Index with JavaScript disabled, keyboard focus, inspection and Back, reduced motion and WebGL fallback. The `?rehearsal` URL permits manual scrubbing. See [qa.csv](qa.csv) for browser scope, measurements and partial checks.

## Performance

Chrome 158.0.8127.109 on Windows, Intel Core i3-12100F with AMD Radeon RX 6650 XT through ANGLE D3D11. A measured close frame used 7 calls and 60 triangles, with zero scene textures. The 0.3-world-unit lateral sample moved the near guide 30.17 CSS px and the far point 16.40 CSS px. The renderer drew zero additional frames during the settled idle sample.

The Index HTML, CSS and JS were 5.8 KB offline gzip, excluding the typeface and portrait. Opening HTML, CSS, JS and font were about 0.78 MB uncompressed or 0.215 MB offline gzip. The local server serves uncompressed files.

A separate 1.4-second native scroll test called scrollTo from requestAnimationFrame and counted rendered frames. At 1440×900, DPR 1, Chrome logged 27.8 rendered frames/s and 222.1 ms p95 intervals under concurrent test load. The concurrent desktop sample missed the 60 fps target. Three isolated repeats logged 96.4, 100.1, 98.6 rendered frames/s with p95 intervals of 44.6, 16.7, 33.4 ms, respectively. At an emulated 390×844 and DPR 3 capped to 1.5, Chrome logged 151.4 rendered frames/s and 10.9 ms p95 on the same desktop GPU. The second sample measures viewport work on the desktop, and physical-phone performance remains unknown. The retained Three.js classic bundle prints a deprecation warning in Chrome. It is version-pinned for this rehearsal.

## Art to make next

1. **R*BERT cassette and cleared label.** Start here because it appears in close-up and bridges the two chapters. Use a landscape guide around 16:10 (the existing screenshot is a reference for identification only). Keep the lettering and lower edge inside a central safe area so it reads both in the wide frame and in a portrait crop. Confirm team permission to restage the artwork.
2. **One authored hand and sleeve pose.** Provide a transparent still or rig pose, with complete wrist and normalized fingertip contact coordinates. Leave a generous right margin for the exit in both 16:10 and portrait framing. Test it at the 300 ms contact hold before drawing any animation.
3. **Shelf and Arcade console edge samples.** Supply one straight matching edge in each material and enough continuous width for a mobile reframe. Match the lip height and key contact location before producing any surrounding environment.
4. **Nyatet receipt and Lavender treatment.** A tall receipt needs a readable, explicitly illustrative transaction line with no real financial data. Use the original square Lavender source for the detail page and approve any opening crop separately. Keep both focal points away from the mobile controls.
5. **Optional audio.** Test a short authored contact recording after the silent scene reads. Keep captions and navigation independent of sound.

Only Archive and the Arcade landing are staged. Other chapters open the Index. The rehearsal uses technical geometry and text only. The on-device phone sample and approved treatment of artwork, hand and final environment are review items.
