# Space Company

A cosy pixel-art RPG: plain JavaScript, no build step. `README.md` explains the code.

- **Writing anything the player reads** (dialogue, quests, signs, hints): follow `docs/VOICE.md`. Every character has their own goal, way of thinking and lines in `js/data/voices.js`; nobody shares a line.
- Hartley's people have homes, jobs, needs and a look each: `js/data/lives.js`, acted out by `js/lives.js`.
- The other worlds drawn by hand have one file each, `js/data/worlds/<map id>.js`: land, people, voices, deposits and sound. Read `docs/WORLDS.md`.
- Sound is made in code too, in `js/sound.js`: no recordings. So is the music: a small band in `js/music.js`, our own tunes in `js/data/tunes.js`. A new kind of ground needs a footstep there.
- After changing js, css, assets or `index.html`: `node tools/stamp.js`.
- Sprites are drawn in Python in `tools/pixel/art`; rebuild with `python3 tools/pixel/build.py`.
- Tests: `node tests/talk.js`, `tests/touch.js`, `tests/art.js`, `tests/update.js`, `tests/deposits.js`, `tests/lives.js`, `tests/sound.js`, `tests/music.js`, `tests/outer.js`, `tests/worlds.js [map id]` (quick, can run together) and `tests/playthrough.js` (15 minutes or more).
