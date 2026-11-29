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

## Not in scope

Art, sound, balance, the main game's full content, and sharing a save with it. Everything is drawn with canvas shapes so it can be thrown away or grown without asset work.

## Debugging

`window.spike` exposes `state()`, `nodes()`, `gain(resource, n)`, `travel(map)`, `checkQuest()` and `placeBuilding(type, x, y)` for quick testing in the console.
