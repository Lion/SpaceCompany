# Space Company

A top-down 2D RPG take on Space Company, the science-fiction incremental game. You walk a small valley as an engineer, harvest by hand, take quests from Foreman Iris and build up an industry until you can fly to the Moon, then out across the solar system until you've wrapped the Sun in a Dyson Sphere and crossed to other stars.

**The prologue**: an ordinary Monday. Wake up in a dingy city apartment, turn off the alarm, do the chores, and find a letter: Great-Uncle Gus has left you his old farm, "of no commercial value". Catch the 8:15 to work, check your email, make a coffee, fight the printer, file the quarterly report... until 7:42 PM, when you look out of the window, decide to give it all up and start a space company, and talk your coworker Iris into coming with you. (There's a "Skip the intro" link. After ascending you wake up back at your office desk.)

**Exploring**: every world is big enough to wander, with landmarks to find (an old well, a crashed satellite, a flag on the Moon, a probe crushed on Venus, a monolith on Titan...), each with a story and sometimes a reward, plus supply caches to open. Everything you find counts as a Discovery.

**Side quests**: people with a gold **?** over them have jobs for you, for while your machines tick away: deliveries, lost things to find out in the world (Pip's cat Biscuit, a rover gear on Mars, a frozen music box...), landmarks to track down and messages to carry between worlds. A green tick shows where to hand them in; rewards are resources, XP and the odd lasting perk (Bram the blacksmith's gem-tipped pickaxe). Traders in the markets swap resources. Hartley, the village up the hill from Gus's farm, has six people with jobs or wares from the very start.

**Camps and alien cities**: the solar system's worlds have little camps around their residents (L-7's survey outpost on the Moon, Dr. Vega's tents on Venus, Mars Colony One with its domes, greenhouse and colonists, Sol's camp in the Belt, Juno's igloos on Europa, Professor Hale's field lab on Titan). The worlds around other stars are twice the size, with a whole alien city around the landing site to explore: Ool-Kanar on Proxima b, the Silent City on Barnard's World and Brightspire on Sirius Prime, each with its own look, streets of houses, plazas, markets and parks, and citizens wandering about who stop to chat.

**The Earth chapter** (about an hour of play):
- Metal, Wood and Gems by hand and by machine; Charcoal, Oil, Energy, Science and Rocket Fuel as you discover them
- Storage limits you raise at the Warehouse (each raise costs a full store of that resource)
- A power grid: Woodburners and Charcoal Engines, then Solar Panels and Batteries. Upgraded machines need power and stop when it runs out
- Oil seeps on the south coast: a mystery until researched, then collected by hand or by pumps built right next to them
- A research tree in the Lab, and machines that upgrade in place (Miner to Heavy Drill, Woodburner to Furnace, and so on)
- Every building opens to show what it makes and uses, whether it's working (a red marker in the world when it isn't), upgrades and demolish
- A Chemical Plant for Rocket Fuel, a rocket that needs it, and the Moon

**The inner solar system** (about another hour):
- Four worlds to walk around: the Moon, Venus, Mars and the Asteroid Belt, each with its own ground, sky and things to harvest
- Someone living on each one (a survey robot, a scientist, a colony commander and an old prospector) who hands over plans for that world's machines
- Lunarite, Methane, Titanium, Silicon, Gold and Silver, with machines that only work on their own world, and a Methane Power Station that works anywhere
- A rocket that flies between any two worlds for Rocket Fuel. A new destination only appears once it's researched, and longer flights need more fuel than you can store at first
- Space Machines research to upgrade everything out there, and The Wanderer, a ship for the outer planets, to finish the chapter
- Machines everywhere keep working while you're on another world, and while the game is closed

**The outer solar system**:
- Europa under Jupiter, hazy Titan, and the Sol Center, an abandoned station right next to the Sun, each with a new resident and machines
- Ice, Hydrogen, Helium, Meteorite and Plasma. Flights this far out burn Hydrogen and Helium as well as Rocket Fuel, and Fuel Refining upgrades Chemical Plants to keep up
- Three Wonders in the valley that boost production everywhere: Gems, Gold and Silver; Science; and Energy
- Deep Space Machines research to upgrade the outer machines
- A Dyson Assembly that grows as you add segments: a Dyson Ring at 10, a Dyson Sphere at 25, each pouring out Energy

**Interstellar**:
- Antimatter, made from Plasma and Ice at the Sol Center, and the only fuel that crosses the gap between stars
- The Star Forge, where you build a starship part by part (you can watch it take shape)
- Three star systems: Proxima b, Barnard's World and Sirius Prime, each with an alien resident, Exotic Matter to harvest, and a Beacon that claims the system and boosts production everywhere
- The Stargate to finish the chapter

**The galaxy and rebirth**:
- The Galactic Hub, through the Stargate, where envoys of five factions keep embassies: the Carnelian Resistance, Prasnian Empire, Hyacinite Congregation, Kitrinos Corporation and Moviton Syndicate
- Reputation earned with tribute. Each faction rewards Friendly and Allied players differently: faster hands, more Energy or Science, doubled storage, cheaper flights
- The Galactic Core, where the Overlord offers rebirth: start a new life for Dark Matter, which boosts production and buys permanent gifts (more production, stronger hands, cheaper buildings, a head start)

## The classic game

The original Space Company (the incremental game with tabs and buttons) is in `classic/` and is still playable at `/classic/`. Its saves live in the browser under the same site, so they carry over untouched. Old links to `/rpg/` redirect to the new game.

## Play

Open `index.html` in a browser (double-click it), or serve the repo with `python3 -m http.server` and go to `http://localhost:8000/`.

- Move: WASD / arrow keys, or click/tap where you want to go
- Interact (harvest, talk, use a building): E or Space, or click/tap the thing
- Build menu: B, or the Build button once it appears
- Esc cancels building and closes panels; Restart is in the level panel

## How the code is organised

Plain scripts sharing one `SC` namespace, so there is no build step and the game runs straight from disk (browsers block ES modules over `file://`). Load order is set in `index.html`.

| Path | What it does |
|---|---|
| `js/core.js` | The `SC` namespace, utilities, runtime state that isn't saved |
| `js/styles.js` | The art styles: loads one, switches between them while the game runs, and passes on what the rest of the game asks for |
| `js/styles/<id>/`, `css/styles/<id>.css` | One art style: everything it needs to draw the world, people, icons and interface |
| `js/styles/sheets.js` | Loads and draws packed sprite sheets, for the styles that use them (3D and Pixel) |
| `js/data/*.js` | **Content**: resources, harvestable nodes, buildings, research, map recipes, quests |
| `js/world/maps.js` | Generates maps from the recipes |
| `js/world/query.js` | What's on a tile, footprints, interaction targets, pathfinding |
| `js/state.js` | The saved state, versioned saves and migrations |
| `js/rules.js` | Resources, costs, XP, unlocks, quest progression |
| `js/actions.js` | Harvesting, talking, using buildings, travel, building |
| `js/sidequests.js` | Side quests (accepting, tracking, handing in, lost items) and trading |
| `js/sim.js` | The simulation step and offline progress |
| `js/ui/*.js` | HUD, build menu, dialogue and panels |
| `js/input.js` / `js/main.js` | Input, start-up and the main loop |

### Adding content

Most new content is data, not code:

- **A resource:** add it to `js/data/resources.js` (and to `resourceOrder`).
- **Something to harvest:** add a node type to `js/data/nodes.js`, then scatter it on a map in `js/data/maps.js`.
- **A building:** add it to `js/data/buildings.js` with its cost, footprint and tiers (what each tier makes, uses, needs in power, and costs to upgrade). If it has a special panel section, give it a `use` and add that to `USES` in `actions.js`.
- **Research:** add it to `js/data/research.js` with its cost, prerequisites and what it unlocks.
- **A quest:** add it to `js/data/quests.js` in order, with its objective, completion check, what it unlocks and the Foreman's hint.
- **A town (Hartley, Ool-Kanar):** drawn by hand in `js/data/towns.js` as two layers of text the same size: `ground` (grass, sand, water, street and square paving, dirt paths, farmland, banks between terraces, steps, boardwalks, and a letter for each building's lot) and `things` (lamps, benches, stalls, trees, fences, crops, caches, landmarks, plus 1-9 for the people with jobs). Each lot names its building's sprite. A town replaces the generated city for its civilisation; the playthrough test checks every paved tile, everyone with a job and every cache and landmark can be walked to.
- **A camp or an alien city:** camps are listed in `js/data/maps.js` (props placed relative to the landing site, and paths); a city is `city: { civ, w, h, ... }` on a map, with the civilisation (names, chatter, plaza, loot) in `js/data/civs.js` and its buildings in each art style.
- **A side quest:** add it to `js/data/sidequests.js` (deliver, fetch, find or talk), then give it to someone: a `givers` entry on a civilisation in `js/data/civs.js`, or a camp's `citizens` in `js/data/maps.js`. Traders are givers with `trades`.
- **Landmarks and caches:** add them to `js/data/landmarks.js`; they're placed automatically, well away from the landing site.
- **A map:** add a recipe to `js/data/maps.js`; maps are generated and saved automatically. Give it a `travel` entry (fuel, and the research that unlocks it) to put it on the rocket's flight list, a `look` (ground, sky, dust, stars) for how it's drawn, and an `npc` with an introduction and the buildings they unlock.
- **Where a building can go:** buildings are Earth-only unless they list `maps` (map ids, or `'any'`).
- **A Wonder (or a Beacon):** a unique building with a `bonus` (`{ resource: multiplier }`), applied to that resource's production everywhere. Bonuses stack.
- **Another star:** mark the map `interstellar: true`. Flying back to the solar system from there costs what it took to get there; home is always free.

### Saves

Saves are versioned (`SC.SAVE_VERSION` in `js/state.js`). When the save format changes, bump the version and add a migration. Saves are also normalised against a fresh game on load, so adding maps or nodes doesn't break existing saves. Progress from the old spike carries over automatically.

## Art

The game comes in three art styles. Switch between them at any time with the buttons at the top of the screen or the **V** key: the world changes on the spot, and your progress isn't touched. The choice is remembered on that device (`?style=pixel` in the address forces one).

- **3D** (`blender`): modelled in Python and rendered with Blender, as soft, rounded, toy-like 3D. The scripts are in [`tools/blender`](tools/blender), the packed pictures in `assets/art`.
- **Painted** (`painted`): every picture is painted in code when it's first needed, like a storybook illustration. The guide is in [`docs/art2d`](docs/art2d/README.md).
- **Pixel** (`pixel`): 24 pixels to a tile, drawn on a small canvas and scaled up by a whole number. [`tools/pixel/build.py`](tools/pixel/build.py) draws the sprites in `assets/pixel` straight from the models in `tools/blender`, not from their pictures: every pixel is one flat tone of one part, so nothing blurs ([`draw.py`](tools/pixel/draw.py) explains how). The ground, sky, light and weather are drawn for pixels in `js/styles/pixel`. If you change a model, run it again.

Rules, maps, people and saves are the same in every style. To retire one, delete its folder in `js/styles`, its stylesheet and its line in `js/styles.js`. A new sprite name in the maps needs a picture in every style: `node tests/styles.js` draws every place, machine and person in all of them and lists what's missing.

Earth has day and night, lit windows and the odd passing shower (`?weather=rain` or `?weather=clear` to force it). `node tools/shots.js <folder>` takes screenshots of every place (`STYLE=pixel` picks the style).

## Tests

`tests/playthrough.js` plays through all current content in a real browser (harvesting, talking, the build menu, research, storage, power, oil, upgrades, the Chemical Plant, the rocket, every world in the solar system, The Wanderer, the Wonders, the Dyson Sphere, the starship, every star system, the Stargate, the factions, the Overlord and rebirth) and checks storage limits, power shortages, flights and landings, offline progress, saving, reloading and migrating old saves:

```bash
node tests/playthrough.js          # add blender, painted or pixel to play in that style
node tests/styles.js               # draws everything in every style, and switches between them mid-game
```

It needs [Playwright](https://playwright.dev/) (`npm i -D playwright`, then `npx playwright install chromium`).

## Debugging

`window.game` exposes `state()`, `nodes()`, `gain(resource, n)`, `travel(map)`, `checkQuest()` and `placeBuilding(type, x, y)`. Everything else is on `window.SC`.
