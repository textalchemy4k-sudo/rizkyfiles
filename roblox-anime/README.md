# roblox-anime — Rizky engine (three.js + Node)

Blocky Roblox-style (R6) characters with doodle expressions, in procedural three.js worlds, rendered frame-exact with Node + Playwright.

- `src/rig.js` — `Avatar` (Rizky: green colour-blocked hoodie with paw + SATWAFILES, white long-sleeve tee, cargo shorts,
  striped socks, high-tops, backpack, black wolf-cut strand hair), Roblox animation clips (`CLIPS`: idle, walk, run, jump, shock, wave, point, fistUp, angry…).
- `src/face.js` — the doodle face: 35 expressions from `ref/expressions_ref.jpg` (`EMO`, `EMO_LIST`); switching squashes the eyes like a blink.
- `src/world.js` — rainy neon night street (wet road, shops, neon signs, lamps, rain + splashes, lightning, in-world "satwafiles" mark).
- `src/episode.js`, `src/main.js` — demo shots + post (bloom, grade, vignette). `index.html` plays it live.
- Pages: `char.html?view=front|three|side|back&emo=happy&zoom=head`, `board.html` (all expressions).
- Tools: `node tools/still.js <page> <out.png> [t] [w] [h]`.

Setup: `npm install` (three). Playwright + Chromium must be available.
