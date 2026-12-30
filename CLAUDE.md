# SpaceDude

The game was called Space Company until December 2026. The original game used to be here too, in `classic/` (removed in December 2026; it's in the history before that). The save keys (`spaceCompany...`) keep the old name, so nobody loses a save.

A cosy pixel-art RPG: plain JavaScript, no build step. `README.md` explains the code.

- **Writing anything the player reads** (dialogue, quests, signs, hints): follow `docs/VOICE.md`. Every character has their own goal, way of thinking and lines in `js/data/voices.js`; nobody shares a line.
- **The story** is `docs/STORY.md`: what's true, what each life changes, and how to tell it (found, never explained). Read it before adding a quest, a clue or a character. The trips to town are `js/errands.js`, Robin is `js/robin.js`, Gus's notebook `js/ui/notebook.js` (words: `js/data/notebook.js`), the vegetable patch and his workshop `js/farm.js`, and the things to catch, dig up and mend on the way `js/wild.js`.
- Hartley's people have homes, jobs, needs and a look each: `js/data/lives.js`, acted out by `js/lives.js`.
- The other worlds drawn by hand have one file each, `js/data/worlds/<map id>.js`: land, people, voices, deposits and sound. Read `docs/WORLDS.md`.
- Sound is made in code in `js/sound.js`; where there's a public domain recording (`assets/sound`, cut by `tools/sound/cut.py`, credited in `assets/CREDITS.md`) `js/recorded.js` plays that instead, and the made sound is the fallback. The music is all code: a small band in `js/music.js`, our own tunes in `js/data/tunes.js`. A new kind of ground needs a footstep there.
- Take-offs, landings and the first flight to each world: `js/flight.js`, `js/art/flight.js`, the words in `js/data/flights.js` (a new world needs an entry). The menu is `js/ui/menu.js`.
- On Earth and indoors you wear your own clothes, not the space suit: `SC.lookOf` in `js/view.js`.
- You can walk through people and cats (`taken` in `js/world/query.js`); furniture that would shut somebody in gets `pass: true`.
- After changing js, css, assets or `index.html`: `node tools/stamp.js`.
- The live site is laid out by `tools/site.py`, each version in a folder of its own: publish `files`, wait until they are served, then `page`.
- Sprites are drawn in Python in `tools/pixel/art`; rebuild with `python3 tools/pixel/build.py`.
- The title screen is `js/ui/title.js` (scene: `js/art/title.js`; the name and the words: `js/data/title.js`). It opens first: tests and tools go straight into the game with `index.html?play`.
- Tests: `node tests/title.js`, `tests/talk.js`, `tests/touch.js`, `tests/art.js`, `tests/update.js`, `tests/moving.js`, `tests/deposits.js`, `tests/lives.js`, `tests/sound.js`, `tests/music.js`, `tests/recorded.js`, `tests/worlds.js [map id]`, `tests/inner.js`, `tests/outer.js`, `tests/barnard.js`, `tests/sirius.js`, `tests/flight.js`, `tests/menu.js`, `tests/story.js` (quick, can run together) and `tests/playthrough.js` (15 minutes or more).
