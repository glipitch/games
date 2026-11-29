# games

Eight browser games: Flip, Quartet, Shift, Slide, Snapword, sudoku, Twenty Four and Weave, plus sudoku solver. Each gets the full screen width, with navigation in the Games menu and a visible sun/moon switch.

Published at https://glipitch.github.io/games/.

The collection has its own four-tile mark, favicons and sharing artwork. Run `node scripts/render-brand.mjs` to regenerate those images.

Run `npm run build`, then `npm start`. Open http://127.0.0.1:4173/games/. No build dependencies are required. `npm test` checks all game engines. `npm run test:site` checks the built collection with Playwright (installed under `sudoku/node_modules`). Set `TEST_URL` to test a deployed copy.

Source games are in `snapword/dist/` and `sudoku-game/`; the scanner is maintained in `sudoku/` and published at `/sudoku-solver/`. The build adds collection navigation support and adjusts shared links for the Pages project path, while retaining direct game links. It bundles the Sudoku OCR engine and model locally. Photos stay in the browser. Progress is browser-local; data from the former Sudoku URL remains on the same GitHub Pages origin.

GitHub Actions checks the engines and layouts, then publishes `_site/` to GitHub Pages. The build includes the eight collection games and sudoku solver.

See `snapword/README.md` and `sudoku/README.md` for individual game details and the scanner's fuller regression checks.

The collection and all direct game pages have a visible sun/moon button for a persistent light/dark theme (defaulting to the device preference), alongside portrait/landscape layouts. Navigation stays out of the playing view by default, with keyboard-accessible dialogs and Escape to return to the game. DM Sans and Manrope are bundled under `assets/fonts/`, including their SIL OFL licenses and pinned source provenance. No external font requests are needed.

The word and logic games each keep one continuing puzzle. New game creates another; completed games offer Next. There are no calendar resets or play modes. Unfinished saves from earlier versions migrate without deleting their original data. Sudoku generates a unique-solution puzzle, with notes, undo, hints, restart and saved progress. Sudoku solver scans, accepts pasted clues, or lets you enter numbers to solve your own puzzle.

Each game has a static canonical page (`/flip/`, `/quartet/`, `/shift/`, `/slide/`, `/snapword/`, `/sudoku/`, `/sudoku-solver/`, `/twentyfour/`, `/weave/`) beneath the GitHub Pages project path. The build gives each page its own initial title, description and content. The collection keeps its existing embedded-game interface, and older library links remain usable. The build generates `sitemap.xml` from `scripts/site-data.mjs`, the shared page catalogue. Each page has Open Graph and Twitter metadata plus a distinct 1200 × 630 PNG of its actual puzzle. Run `node scripts/check-discovery.mjs` after building to verify all metadata and images. With the preview server running, `node scripts/render-previews.mjs` regenerates game artwork; rebuild afterwards to publish it. `node tests/continuing-play.mjs` checks save migration, replacement, completion and sharing in the browser.

Playable sudoku uses randomized grid generation and symmetric clue removal, verifying uniqueness with the shared solver after every removal. `node --test sudoku-game/*.test.js` checks generation and moves. `node tests/sudoku-play.mjs` checks play and persistence; `node tests/sudoku-usability.mjs` checks both sudoku entries, including scanner dialogs, at desktop and mobile sizes. Set `BROWSER=firefox` to run these checks in Firefox.
