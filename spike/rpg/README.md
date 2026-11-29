# RPG spike

A throwaway prototype exploring Space Company as a top-down 2D RPG instead of a menu-driven incremental game. It is not wired into the main game and has its own save slot.

## Play

Open `spike/rpg/index.html` in a browser (double-click it, or serve the repo with `python3 -m http.server` and go to `/spike/rpg/`).

- Move: WASD / arrow keys, or click/tap where you want to go
- Interact (harvest, talk, use a building): E or Space, or click/tap the thing
- Build menu: B, or the Build button once it appears
- Esc cancels building and closes panels; Restart in the corner starts over

## What it explores

- **A character in a world**: you walk a small valley and harvest trees (Wood), grey rocks (Metal) and crystals out east (Gems) by hand.
- **RPG structure**: Foreman Ada gives a quest chain through dialogue, a tracker shows the current objective, and XP/levels make hand-harvesting faster and more productive.
- **Incremental core kept**: you place machines (Miner, Lumber Mill, Gem Drill, Lab) on the map and they keep producing, including while you are on another map or away (offline progress, capped at an hour).
- **Progressive discovery**: resources, build options and places appear only once they are reachable. No locked placeholders.
- **A second place**: research Rocketry in the Lab, build a Launch Pad, assemble a rocket and launch to the Moon, a new map with a new resource (Lunarite). A lander takes you home.

The quest chain takes a few minutes and ends on the Moon.

## Art

The spike uses sprites from two free **CC0** asset packs: [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) by Pixel-boy and AAA (world, nature, characters, icons) and [Colony sim assets](https://opengameart.org/content/colony-sim-assets) by Buch (machines and the Moon's ground). See `assets/CREDITS.md`.

- **Atlas:** only the sprites used are cropped into one small `assets/atlas.png`, also embedded in `assets/atlas.js` so the game can read pixels when `index.html` is opened straight from disk. `tools/build_atlas.py` rebuilds both from the downloaded packs; the sprite list and crop rectangles are at the top of that script.
- **`sprites.js`** turns the atlas into named sprites. If `atlas.js` is missing it falls back to built-in code-drawn pixel art, so the game always runs. The rocket, lander, quest marker and birds are code-drawn either way.
- **Terrain** is drawn once per map from the pack's ground tiles with smooth, slightly irregular edges between sand, grass and dirt, plus surf, craters, stars and Earth in the Moon's sky.
- **Buildings have footprints** matching their sprites (the Launch Pad is 3×3, the others 2–3 tiles wide), and the build preview outlines every tile they need.
- **Crisp pixels and atmosphere:** whole-number pixel scaling, swaying trees, glinting crystals and water, a day/night cycle with lit buildings and fireflies, birds and drifting pollen. All motion stops under reduced motion.

## Not in scope

Sound, balance, the main game's full content, and sharing a save with it.

## Debugging

`window.spike` exposes `state()`, `nodes()`, `gain(resource, n)`, `travel(map)`, `checkQuest()` and `placeBuilding(type, x, y)` for quick testing in the console.
