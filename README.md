# SpaceDude

A top-down 2D RPG that grew out of Space Company, the science-fiction incremental game. You walk a big valley as an engineer, harvest by hand, take quests from Foreman Iris and build up an industry until you can fly to the Moon, then out across the solar system until you've wrapped the Sun in a Dyson Sphere and crossed to other stars.

**The prologue**: an ordinary Monday. Wake up in a dingy city apartment, turn off the alarm, do the chores, and find a letter: Great-Uncle Gus has left you his old farm, "of no commercial value". Catch the 8:15 to work, check your email, make a coffee, fight the printer, file the quarterly report... until 7:42 PM, when you look out of the window, decide to give it all up and start a space company, and talk your coworker Iris into coming with you. (There's a "Skip the intro" link. After ascending you wake up back at your office desk.)

**Exploring**: every world is big enough to wander, with landmarks to find (an old well, a crashed satellite, a flag on the Moon, a probe crushed on Venus, a monolith on Titan...), each with a story and sometimes a reward, plus supply caches to open. Everything you find counts as a Discovery.

**The valley**: Gus's farm is the launch site, and the village of Hartley is a good walk away over the river (or a bus ride, once you've found both stops). It has a harbour, a seafront of shops, a pub you can go into, a lighthouse and a secret or two.

**Building on a phone**: pick a machine and a preview appears; drag anywhere to move it, then press Place. Nothing is built until you do.

**The map**: a small one sits in the corner; click or tap it (or press M) for the whole thing. Places you haven't been near are under fog.

**Side quests**: people with a gold **?** over them have jobs for you, for while your machines tick away: deliveries, lost things to find out in the world (Pip's cat Biscuit, a rover gear on Mars, a frozen music box...), landmarks to track down and messages to carry between worlds. A green tick shows where to hand them in; rewards are resources, XP and the odd lasting perk (Bram the blacksmith's gem-tipped pickaxe). Traders in the markets swap resources. Hartley, the village up the hill from Gus's farm, has six people with jobs or wares from the very start, and six cats with neither. Luna, a grey one with folded ears, lives at Moon Cottage with Tallie: she sleeps, misses sparrows and goes indoors when it's noisy (`js/cats.js`).

**The story**: Gus, who had the farm before you, and everything he left lying about. He wrote a notebook; you find the pages by going to the places. Four early buildings need something from somebody in Hartley (`js/data/errands.js`), there are things to catch, dig up and put right on the way (`js/data/wild.js`), coins for them at Mo's, and better kit to spend the coins on. What you know, your kit and the notebook come with you to the next life (`S.meta`). The whole of it, and how to tell it, is in [`docs/STORY.md`](docs/STORY.md): it gives everything away.

**Camps and alien cities**: the solar system's worlds have little camps, each on a map with a shape of its own: a Moon cut in two by a crack, with L-7 on one side and four neighbours it has never met on the other; Venus, with a camp up on a plateau out of the lava and a garden of glass; Mars Colony One, eleven people, a robot and a canyon; and the Belt, rocks joined up by Tansy's bridges. Their people have homes, jobs and friends, like Hartley's (`js/data/worlds`; the plans are in `docs/plans/inner-worlds.md`). Further out: Juno's igloos on Europa, Professor Hale's field lab on Titan). The worlds around other stars are twice the size, with a whole alien city around the landing site to explore: Ool-Kanar on Proxima b, the Silent City on Barnard's World and Brightspire on Sirius Prime, each with its own look, streets of houses, plazas, markets and parks, and citizens wandering about who stop to chat.

**Ool-Kanar**: the sun never moves on Proxima b, so every street has a sunny side and a shady one, and night is at ten, by a vote. The city follows the one warm spring it has, from the Welling down the Long Water and over the edge of the world. Thirty-five people live there, each with a home, a job and a story of their own, and most of them end the day in the Slow Baths. You land a good walk away, over the Gap (or take the snail).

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

## Play

Open `index.html` in a browser (double-click it), or serve the repo with `python3 -m http.server` and go to `http://localhost:8000/`.

- Move: WASD / arrow keys, or click/tap where you want to go. On a touch screen you can also drag: you follow your finger until you lift it
- Interact (harvest, talk, use a building): E or Space, or click/tap the thing
- Build menu: B, or the Build button once it appears
- Esc cancels building and closes panels, or opens the menu (sound, music, less movement, a new game, back to the title)
- On a phone the quest folds down to its title, the level panel is behind the "Lv" button, and Build turns into Cancel while you're placing something

## How the code is organised

Plain scripts sharing one `SC` namespace, so there is no build step and the game runs straight from disk (browsers block ES modules over `file://`). Load order is set in `index.html`.

| Path | What it does |
|---|---|
| `js/core.js` | The `SC` namespace, utilities, runtime state that isn't saved |
| `js/view.js` | Between the game and its art: what the rest of the game asks for, the time of day and the rain |
| `js/art/*.js` | Draws the world: sprite sheets, the ground, and everything that stands on it, light and weather |
| `js/data/*.js` | **Content**: resources, harvestable nodes, buildings, research, map recipes, quests |
| `js/world/maps.js` | Generates maps from the recipes |
| `js/world/query.js` | What's on a tile, footprints, interaction targets, pathfinding |
| `js/state.js` | The saved state, versioned saves and migrations |
| `js/rules.js` | Resources, costs, XP, unlocks, quest progression |
| `js/actions.js` | Harvesting, talking, using buildings, travel, building |
| `js/sidequests.js` | Side quests (accepting, tracking, handing in, lost items) and trading |
| `js/sim.js` | The simulation step and offline progress |
| `js/ui/title.js`, `js/art/title.js`, `js/data/title.js` | The title screen, its picture, and its words |
| `js/ui/*.js` | HUD, build menu, dialogue and panels |
| `js/input.js` / `js/main.js` | Input, start-up and the main loop |

### Adding content

Most new content is data, not code:

- **A resource:** add it to `js/data/resources.js` (and to `resourceOrder`).
- **Something to harvest:** add a node type to `js/data/nodes.js`, then scatter it on a map in `js/data/maps.js`.
- **A building:** add it to `js/data/buildings.js` with its cost, footprint and tiers (what each tier makes, uses, needs in power, and costs to upgrade). If it has a special panel section, give it a `use` and add that to `USES` in `actions.js`.
- **Research:** add it to `js/data/research.js` with its cost, prerequisites and what it unlocks.
- **A quest:** add it to `js/data/quests.js` in order, with its objective, completion check, what it unlocks and the Foreman's hint.
- **The valley (Earth):** a plan of the whole map, drawn with a small pen (areas, roads, banks, houses, woods) in `js/data/valley.js`; `js/world/valley.js` turns it into the map. Hartley is a fishing village round a harbour in the west, with terraces of shops along the front; `home()` in the pen makes a cottage with a garden and a path to the nearest street; the fenced launch site is in the south-east, and `site` there is the only part of Earth where machines can go. `node tools/plan.js out.png` draws the plan, one square to a tile, and lists anything that doesn't fit or can't be reached; `node tools/vista.js out.png earth 17 2 102 92` draws that part of the map in the game's art.
- **Another world, drawn by hand like the valley:** one file, `js/data/worlds/<map id>.js`, with its land, people, voices, deposits and sound. [`docs/WORLDS.md`](docs/WORLDS.md) explains it with an example.
- **A camp or an alien city:** camps are listed in `js/data/maps.js` (props placed relative to the landing site, and paths); a city is `city: { civ, w, h, ... }` on a map, with the civilisation (names, chatter, plaza, loot) in `js/data/civs.js` and its buildings in `tools/pixel/art`.
- **A side quest:** add it to `js/data/sidequests.js` (deliver, fetch, find or talk), then give it to someone: a `givers` entry on a civilisation in `js/data/civs.js`, or a camp's `citizens` in `js/data/maps.js`. Traders are givers with `trades`.
- **Landmarks and caches:** add them to `js/data/landmarks.js`; they're placed automatically, well away from the landing site.
- **A map:** add a recipe to `js/data/maps.js`; maps are generated and saved automatically. Give it a `travel` entry (fuel, and the research that unlocks it) to put it on the rocket's flight list, a `look` (ground, sky, dust, stars) for how it's drawn, and an `npc` with an introduction and the buildings they unlock.
- **Where a building can go:** buildings are Earth-only unless they list `maps` (map ids, or `'any'`).
- **A Wonder (or a Beacon):** a unique building with a `bonus` (`{ resource: multiplier }`), applied to that resource's production everywhere. Bonuses stack.
- **Another star:** mark the map `interstellar: true`. Flying back to the solar system from there costs what it took to get there; home is always free.

### The title screen

Hartley across the water at dusk. It has its own sprites (`tools/pixel/art/title.py`, about 20 KB; `python3 tools/pixel/build.py title` builds only those) and loads first, so it's up before the rest of the game. The game doesn't run or save until you leave it, and time spent there counts as time away.

- **The name** is `name` in `js/data/title.js`, and nowhere else on the title: the logo is spelt from it, and the first A is the rocket.
- **`index.html?play`** goes straight into the game. Every test and tool uses it. A page that has just reloaded for a new version does the same by itself.
- **New game** asks first, and keeps the old save in the browser's storage under `spaceCompanyRpg.backup`.
- **A new world** wants a line in `where`, for "Continue".
- **More ways to start**, such as several saves: `menu()` in `js/ui/title.js` lists the choices, and `SC.titleReady` in `js/main.js` is told which one was picked.

### Saves

Saves are versioned (`SC.SAVE_VERSION` in `js/state.js`). When the save format changes, bump the version and add a migration. Saves are also normalised against a fresh game on load, so adding maps or nodes doesn't break existing saves. Progress from the old spike carries over automatically.

## Art

The game is pixel art, 24 pixels to a tile, on a small canvas scaled up by a whole number so nothing is ever blurred. Every sprite is drawn directly, pixel by pixel, in code: the palettes and drawing kit are in [`tools/pixel/px.py`](tools/pixel/px.py), the drawings in [`tools/pixel/art`](tools/pixel/art), and [`tools/pixel/build.py`](tools/pixel/build.py) packs them into `assets/pixel`. The lettering is ours too ([`tools/pixel/font.py`](tools/pixel/font.py)). The ground, sky, light and weather are drawn in `js/art`.

A new sprite name in the maps needs a picture: `node tests/art.js` draws every place, machine and person and lists what's missing.

Earth has day and night, lit windows and the odd passing shower (`?weather=rain` or `?weather=clear` to force it). `node tools/shots.js <folder>` takes screenshots of every place.

## Tests

`tests/playthrough.js` plays through all current content in a real browser (harvesting, talking, the build menu, research, storage, power, oil, upgrades, the Chemical Plant, the rocket, every world in the solar system, The Wanderer, the Wonders, the Dyson Sphere, the starship, every star system, the Stargate, the factions, the Overlord and rebirth) and checks storage limits, power shortages, flights and landings, offline progress, saving, reloading and migrating old saves:

```bash
node tests/playthrough.js
node tests/art.js               # draws everything there is, and lists what's missing
node tools/stamp.js            # before going live: a new version number, so browsers fetch the new files
node tests/title.js             # the title screen: starting, carrying on, starting again, every size of screen
node tests/update.js           # an old copy of the page updates itself
node tests/touch.js             # the phone controls, with real taps at three screen sizes
node tests/talk.js              # every conversation, side quest and cat
node tests/music.js             # every tune: in key, in time, not too loud, and played in the right place
node tests/recorded.js          # the field recordings: they load, take over, and follow the world
node tests/sound.js             # every sound, what's underfoot, and what each place sounds like
node tests/lives.js             # Hartley's people: two days of work, chat, pub and bed; Iris's rounds
node tests/worlds.js            # worlds drawn by hand: homes, paths, two days of life, room for machines, older saves
node tests/inner.js             # the Moon, Venus, Mars and the Belt: first visits, side quests and hidden places
node tests/flight.js            # take-offs, landings and the scenes on the way to somewhere new
node tests/menu.js              # the menu in the corner: settings, a new game, back to the title
node tests/deposits.js          # what can be built where, rich ground, and alliances
node tests/outer.js             # Europa, Titan, the Sol Center, the Hub and the Core: who waits up for you, and taps on a phone
```

It needs [Playwright](https://playwright.dev/) (`npm i -D playwright`, then `npx playwright install chromium`).

## Debugging

`window.game` exposes `state()`, `nodes()`, `gain(resource, n)`, `travel(map)`, `checkQuest()` and `placeBuilding(type, x, y)`. Everything else is on `window.SC`.

**Where it lives**: https://spacedude.app, from the `spacedude` repository (just the files the browser needs: `index.html`, `version.json`, `js`, `css`, `assets` and the licence, plus its own `CNAME`). The old address, https://lion.github.io/SpaceCompany/, is this repository's `gh-pages` branch: `js/moving.js` there packs up a player's game and sends it on. Keep it running, and keep both on the same version.
