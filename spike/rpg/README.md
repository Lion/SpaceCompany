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

All art is placeholder pixel art made in code, in `sprites.js`:

- **Sprites** (trees, rocks, crystals, machines, the rocket, the lander) are 16px-grid pixel grids drawn against one fixed palette, built into canvases once at load.
- **Characters** are assembled pixel by pixel with a 4-frame walk cycle in each direction, and outlined automatically.
- **Terrain** is drawn once per map: sand, grass and a dirt plaza/path blend with smooth, slightly irregular edges, with surf along the beach, craters on the Moon and Earth in the Moon's sky.
- **Rendering** uses a whole-number pixel scale and a camera snapped to the pixel grid, so the art stays crisp.
- **Atmosphere:** swaying trees, sparkling crystals, animated water, a day/night cycle on Earth with lit buildings and fireflies at night, birds by day and drifting pollen or Moon dust. All of it stops under reduced motion.

### Swapping in real art

The game only asks `sprites.js` for things by name: `Art.get(name, frame)`, `Art.character(look, direction, frame)` and `Art.bakeTerrain(map)`. To use a real sprite sheet (a free pack or commissioned art), load the PNG and have those functions return regions of it. The game logic doesn't need to change. Sprites are 16px per tile, drawn bottom-centred on their tile.

## Not in scope

Sound, balance, the main game's full content, and sharing a save with it.

## Debugging

`window.spike` exposes `state()`, `nodes()`, `gain(resource, n)`, `travel(map)`, `checkQuest()` and `placeBuilding(type, x, y)` for quick testing in the console.
