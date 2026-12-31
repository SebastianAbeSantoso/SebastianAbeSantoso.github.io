# Technical edition

## Purpose

Sebastian’s portfolio opens on the person and a selection of software, AI and game projects. Visitors can pick any project first. Use the same six chapters for each decision, from the initial problem to the evidence for the result. State the contributor’s role, distinguish measurements from proposed tests and keep coursework out of this selection.

## Interaction

The directory previews a project on the printer on hover, keyboard focus or arrow input. Open the project to read it. The project selector keeps the reader on the same chapter, including when they change from a software project to a game. Keep sample choices independent across projects. “All projects” returns to the directory. Use native scrolling, direct chapter links and browser history.

The printer is a portfolio illustration. It shows a project-specific screen and ticket using the same fixtures as the article. The wide three-quarter view settles toward a front view as the reader scrolls. Mobile keeps a smaller printer above the active chapter. Reduced motion skips drift and moving sprites. Stop drawing offscreen.

## Adding a project

1. Reference an existing public record in `data/works.json` by ID. Reuse its title, year, role and source link.
2. In `case.mjs`, add the slug, opening decision, four sample states and the short display lines. The first state is the default. The next three correspond to touch rows on the printer.
3. Add the five chapters after Overview in `stories.mjs` and a pixel mark in `sprites.mjs`. Nyatet keeps its longer measured comparison in `view.js`.
4. Update the selection and test counts in `tools/tech.mjs`. Build and test, then check switching at Try it, the print preview, mobile controls, the flat display without WebGL and readable chapters without scripts.
