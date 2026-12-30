# Drawing a world

How to turn one of the other worlds into a place drawn by hand, like the valley. Everything about it goes in **one file, `js/data/worlds/<map id>.js`** (they're all there already, empty, and `index.html` loads them), plus its sprites in a Python file of its own in `tools/pixel/art`. Nothing else needs changing: no other file knows how many worlds are drawn by hand. The biggest example is `js/data/worlds/proxima.js`; the pen itself is in `js/world/valley.js`.

A file calls `SC.world(id, {...})`. As soon as it has a `ground`, the plan replaces the old recipe in `js/data/maps.js` (its size, camp, city, scattered landmarks and nodes). The world keeps its name, its price to fly to, and whoever already lived there with their introduction.

## A small example

```js
(function (SC) {
    'use strict';
    SC.world('moon', {
        W: 90, H: 60, seed: 4242, civ: null,
        spawn: [22, 40], lander: [22, 38],              // where you land. Well away from where people live
        keep: [[50, 10, 78, 32]], keepText: 'Not in the village',        // [left, top, right, bottom]: no machines here
        names: [{ x: 22, y: 38, name: 'Landing Site' }, { x: 62, y: 20, name: 'Dome Street' }],     // for the map
        deposits: { lunarite: { name: 'the pale seam', keep: 'Excavators', look: {
            ground: ['#7d83a8', '#8f95b6', '#a0a6c4', '#c0c5da'], bit: ['#5f6590', '#b8c4f0', '#eef2ff'], rich: ['#4a5aa0', '#a8c0ff', '#ffffff'],
            lumps: ['#3a4274', '#7484c8', '#a8b6e8', '#dfe8ff', '#ffffff'], best: ['#3a3a90', '#6f8cff', '#a8d0ff', '#e6f4ff', '#ffffff'], shards: true } } },
        machines: { excavator: { on: 'lunarite', desc: 'Digs Lunarite out of the Moon. Goes on the pale seam.' } },
        nodes: { lunarite: { big: { hp: 6, sprite: 'lunarite', spriteDone: 'lunariteDone' } } },

        ground: function (pen) {
            pen.area('.', [[4, 4], [86, 5], [84, 55], [40, 56], [6, 52]], 3);              // the land, floating in space
            pen.bank([[46, 6], [47, 20], [46, 34]]);                                        // a cliff...
            pen.line('c', [[24, 41], [40, 36], [52, 26], [76, 26]], 3);                     // ...and the street
            pen.rect('=', 46, 29, 47, 32, '#');                                             // with steps up through it
            pen.crater(34, 14, 4);
        },
        things: function (pen) {
            pen.house('dome', 54, 24, { fp: [2, 1], name: 'Number One', lines: ['A dome. The doormat says "WIPE YOUR FEET. THEN SEAL THEM."'] });
            pen.house('dome', 60, 24, { fp: [2, 1], name: 'Number Two', lines: ['A dome. Somebody has drawn curtains. With a pencil.'] });
            pen.put('signpost', 26, 38, { label: 'Read', lines: ['"DOME STREET: east, up the steps."'] });
            pen.deposit('lunarite', 'lunarite', 6, [[10, 42], [20, 42], [22, 52], [10, 52]], { rich: 0.2 });
        },

        day: { length: 240, starts: 12, dark: 0 },
        places: { street: [58, 26], edge: [76, 28] }, food: [],
        people: {
            l7: { post: [58, 27], home: 'Number One', up: 6, to: 22, work: [8, 18], job: 'counting rocks', at: ['post', 'edge'], likes: ['street'], shy: 0.4, with: ['maud'],
                night: 'I am in low power. I am using it to think about Tuesday.' },       // (what L-7 says by day is in voices.js)
            maud: { name: 'Maud', look: 'm_maud', post: [62, 27], home: 'Number Two', up: 7, to: 23, work: [9, 17], job: 'airing the washing', at: ['street'], likes: ['edge'], with: ['l7'],
                wants: 'Dry washing. There is no wind.', says: ['It\'s been on the line since March.', 'It\'s dry. It\'s also at right angles.', 'I beat the rug. It went into orbit. It comes past at ten to four.', 'You can wave to it, if you like.'],
                night: 'I leave one sock out. In case of wind.' }
        },
        sound: { beds: { deep: 0.45 }, calls: { blip: [3, 0.6] }, steps: { c: 'metal' }, near: [{ at: [60, 26], far: 10, calls: { clunk: [4, 0.3] } }] }
    });
}(SC));
```

## The ground

`ground(pen)` lays the ground down, `things(pen)` stands things on it. Everything is in tiles, north is up, and **use whole numbers** for the first point of a `deposit`. It all starts as space (`~`), so begin with the outline of the land. Kinds of ground:

| | | | |
|---|---|---|---|
| `.` the ground of the place | `g` planted ground (needs `art.green`) | `d` dirt path | `f` farmland |
| `c` paving | `s` the paving of a square | `:` sand | `r` water, or whatever they have instead |
| `#` a bank or cliff | `=` steps up it | `w` boards: a bridge or a jetty | `~` space |

The pen: `area`, `rect`, `line` (a smooth road or river), `bank` (a cliff with no gaps), `beach`, `crater`. The last thing you give most of them is which kinds of ground they may cover (`'.g'`), which is how a road goes round a pond.

Then: `put(sprite, x, y, {...})`, `house`, `home` (a house with a garden, and a path to the nearest street), `hedgerow`, `scatter`, `deposit`, `seeps`. `kind: 'lore'` is a landmark (give it an `id` and a `name`), `'cache'` a chest with `loot`, `'way'` a door to another map, `'passage'` a hidden way through, `'bus'` a stop (see `stops` and `ride`). Positions are the left-hand tile of the front row.

`garden: { hedge, lone, slabs, gate, shrub, flowers, lawn }` says which sprites `home` uses: `hedge` is a prefix followed by 1 to 15 for how it joins up (up 1, right 2, down 4, left 8), and a name beginning `fl_` can be walked through. `gate` is optional: it stands across the path where it leaves the garden, and opens for anybody.

## Colours

`art` changes how the ground is drawn (the list is at the top of `js/art/ground.js`: `ground`, `pave`, `square`, `green`, `sand`, `dirt`, `field`, `water`, `boards`, `rock`, `bank`, `decor`). `kind` is how the paving (`c`) is laid and `squareKind` how a square (`s`) is: `flags`, `setts`, `cobbles`, `plates` (bolted deck), `duckboards`, `sinter` (ground melted flat), `scales` or `bigScales` (grown); give them footsteps to match in `sound.steps`. `air` is the mood: `{ air: [r, g, b], lamps: 0-1, sky: [four], night: [r, g, b] }`, as in `js/art/render.js`. `paving`, `squares` and `floor` give `c`, `s` and `.` a pattern of your own in place of stones: `function (x, y, colours, noise)` is handed a pixel and gives back one of the colours (see `hub.js` and `sol.js`). Without sprites of its own, a cliff is cut out of the world's `rock`. `fog: { rgb: '255,196,120', a: 0.17 }` sends banks of it rolling through. `sheets` lists the sprite pages it needs, if you add one: `['camps', 'moon', 'lunar']`. Put new sprites on a page of their own.

## People

One entry each in `people`, and nobody shares a look, a home life or a line. The fields are explained in `js/data/lives.js`; besides those: `post: [x, y]` (their spot: anyone with a quest stays near it, and whoever has the `intro` waits there until you've met, so put them by the lander), `name`, `look`, `quests`, `trades`, `wants`, `says` (four or more, a small story), `before`, `rumours`. Somebody without a `home` just stands there. Ids must not be used on any other world.

`home`, `at` and `likes` are names of houses, or of `places`. A home can be a place out of doors: then that's where they rest, in plain sight. `pub: { house, open: [from, to], room }` is wherever people get together of an evening. `indoors: [{ house, map, out, door, middle, spots }]` makes a house one you can go into, with the people who are in it, if the map is in `rooms` (a room with a pool in it can have `wade`: `[[x, y, how wide, how deep]]`, and people stand in it up to the middle). `stays: { until: 'a side quest', area: [left, top, right, bottom] }` keeps somebody in their own part of the world until it's done. Whoever hands over plans (`intro`) waits by their `post` until you've met. `words` changes what's said about what they're doing (`{ sleep: 'recharging', toPub: 'off to the baths' }`); `late: [20, 5]` is when they say their `night` line; `snores` is what a knock gets when everyone's asleep.

`day: { length, starts, dark }`: seconds in a day, the hour the game starts at, and how dark it gets (0: never). Hours always run from 0 to 24. A bigger town needs a longer day, or people never get to work.

## Deposits

`deposits` says what there is to dig and how the ground looks; `machines` changes a building (`on`: stands on that deposit, `over`: goes right on top of a node, one each, put down with `pen.seeps`); `nodes` changes something harvestable (`big`: how it looks as an outcrop, `stain`: the ground round a seep). A machine with `on` can still go anywhere on a world that has no such deposit, so worlds can be done one at a time. Keep the balance: rich ground is worth half as much again, as on Earth.

## Sound

`sound`: `beds` (always there: `{ gale: 0.3 }`), `calls` (now and then: `[times a minute, how loud]`), `day` and `night` with more of the same, `near` (`{ at, far, hours, beds, calls }`), `water`, `steps` by kind of ground, `voice` (`'talk'` or `'alien'`), and `make` for new ones: `make: { calls: { chime: function (k, t, v, out) { k.ping('sine', 660, 660, t, 0.01, 0.8, v * 0.06, out); } } }`. The names there are already are in `js/sound.js`. `music` picks one of the moods in `js/data/tunes.js`.

## Older saves

Nothing to write: version 16 of the save moves machines along with the landing site, off anything that's in the way and out of `keep`, puts you by the lander, and keeps landmarks found if they have the same `id`. If you change one's id, say so: `renamed: { oldId: 'newId' }`. **Don't bump the version**: all the worlds share this one. Each save notes which worlds it has moved into (`S.laid`), so worlds can go live one at a time. Keep the ids that quests use (`plaza` and so on: see `landmark` in `js/data/sidequests.js`). Leave open ground about 30 tiles across round the landing site.

## What it can't do, and what it can

Not included, as no world needed them:

- **Ice as a kind of ground of its own.** Use `g`, with `art.green` in ice colours and `sound: { steps: { g: 'ice' } }`.
- **A gathering place out of doors.** `pub.house` has to be a house with a name. People can still have a spot outside in `places`, and `like` it.

Easy to miss: any named prop with `tall: true` can be somebody's home, and `r` in the world's own colours will do for lava.

## Checking

```bash
node tools/plan.js out.png moon                    # the plan, a square to a tile, and whatever didn't fit
node tools/vista.js out.png moon 40 5 85 40        # that part of it in the game's own art
node tests/worlds.js moon --pics out               # everyone has a home, nobody gets stuck, older saves arrive
node tests/talk.js                                 # nobody says anybody else's line
```

Merging: `index.html`, `version.json` and `assets/pixel` are made by tools, so if they clash, take either side and run `python3 tools/pixel/build.py` and `node tools/stamp.js` again.

## The first flight there

The first time you fly to a world there's a short scene on the way (`js/data/flights.js`): Iris on the radio, something drifting past, and the world's name with a few words under it. A new world needs an entry there, and a globe (`gl_<id>`) in `tools/pixel/art/space.py`. The lander is about 3 tiles tall now, so leave it some sky.
