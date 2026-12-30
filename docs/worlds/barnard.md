# The Silent City: a plan of Barnard's World

The plan, and why it's like that, for `js/data/worlds/barnard.js` and `tools/pixel/art/barnard*.py`. The feel is in `docs/VOICE.md`: vast time, tiny embarrassments.

## What happened here

They were a tall, light, quiet people who built upwards out of the ice and hung their homes from it. The city is round, with a warm spring in the middle of it, on a cold world. The spring filled a fountain, the fountain filled a ring of canal, and the canal ran east to the sea, where the ships came in. At **five to four** one afternoon the spring froze, halfway through a splash, and so did everything else.

Everybody stayed, because they were in the middle of something. They still are. Nobody thinks they're a ghost: they think it's nearly four. That's the whole joke, and underneath it, the kindness: the clockmaker mended the clock eight hundred years ago, and hasn't told anyone, in case they go home.

## How they build

**Nothing here is an Earth building.** No pitched roofs, chimneys, windows with frames, square doors, columns, bricks or awnings. If a shape in solid black could be on Earth, it's wrong.

- A dark, curling **spine** grows out of the ice, and **pods** hang from it like seed cases. Six shapes, eleven cold colours, with snow on top.
- **Light shows through the thin places** in a pod: spots, rings, slits, a string of beads.
- **You go in through a tall slit of light** with a pool of light at its foot. A pod hung too high has a string of light to go up by. That's how a player tells where a way in is.
- **Homes** are pods in a row on a shared spine (`bh_t0` to `t29`), or one pod on a crook with a garden (`bh_l0` to `l15`). No two neighbours match.
- **Shops** have burst open, with what they sell on the folds (`bh_s0` to `s6`, the bakery, the tea room).
- **Public places** are each one big odd shape: bells in the air for the Town Hall, a horn for the Opera House, ribs inside ribs for the Hall of Echoes, a drop that never lands for the clock.
- **What they wear and carry is from Earth**: bowler hats, umbrellas, scones, cross-stitch. That's the joke, and it only works if the buildings aren't.
- The ground in town is splashes, each frozen before the next came down on it (`kind: 'splash'`). They run over the edge of the canal in a lip.

## The map: 212 by 160, an island of ice (not to scale)

    +------------------------------------------------------------+
    |      THE ORGAN     weather house   orrery   (the warm      |
    |              __ North Gate, Top Lane __        place)      |
    |  the       .'  Lamp Row: school, Mother '.   THE SEA       |
    |  well      |  terraces on North Quay     |   ship          |
    |  End     West .-- RING CANAL --.    East |                 |
    |  House   Bank |  EMPTY SQUARE  |    Bank == jetty ===      |
    |  the       |  '-- shops -------'~~Long Water~~   whale     |
    |  door      |  Back Lane, the tram        |   wreck         |
    |  ___________'. Tram Lane, South Gate  .'                   |
    | | LANDING   |===== the causeway    wedding      the light- |
    | | SITE      |  snowmen  Long Rest  meadow       house      |
    +------------------------------------------------------------+

**It's a canal town, and it's tight.** Homes stand shoulder to shoulder right round the canal, with a narrow quay in front. The square is small and framed on every side. Side lanes are two tiles of trodden snow. Gardens are fenced all round, with a gate at the path. Denser beats bigger. Check it at the scale of the whole centre: `node tools/vista.js out.png barnard 60 30 150 118 .214` for noon and `.944` for ten at night.

- **The Empty Square** (104, 72) is on an island: the fountain and the Founder in the middle; the Town Hall, the Slow Drop, the Hall of Echoes and the Counting House along the north; the Opera House and the Assembly Rooms facing each other; stalls, then a row of shops with their fronts to the canal, along the south.
- **The Slow Drop** is the clock. One drop, on its way down. When it lands, it's four o'clock.
- **The Ring**: the frozen canal, about four tiles wide. You can walk on it anywhere. Four bridges. Boats, buoys, sledges, landing stages, and the Patience, a barge, by the south bridge.
- **The north bank**: North Quay's terraces, then Lamp Row (the schoolhouse, the Guest House, Mother's, the broom cupboard, Aldous's), then Top Lane, with a garden each.
- **The west bank**, working: terraces, the Mason's Yard, Rope Lane, the way out to the Glass Wood.
- **The east bank**: terraces, Harbour Lane, and the Long Water, which goes out to the sea.
- **The south bank**: the number 9 tram, which is about to leave, in with the terraces on Back Lane; then Tram Lane; then a row of gardens inside the South Gate.
- **The fence**: ribs of old spines, with more gaps than fence.

Outside:

- **The landing site** is in the far south-west, about seventy tiles from the South Gate. The Watcher's Seat is beside the lander, so the Watcher is the first thing you see, even on a phone, and they never leave it. The causeway runs from there to the city, with signs and lamps all the way. Machines go here and nowhere else. The glowing ground (exotic matter) is in its north-west and along the south; the ice is north-east.
- **The snowmen**, by the causeway: one a year, a thousand of them (forty or so still standing). They look like the people who made them. The child's snow house is by the school, in plain sight, with a flag on it.
- **The Long Rest**: a graveyard that's now a hotel, just outside the South Gate.
- **The wedding meadow**, south-east: the top table, the cake, the arch, the goat, and Honeymoon Cottage, never lived in.
- **The frozen sea**, east: the Persevere, twenty minutes away; the whale, a long way down; a hole somebody was fishing through; the wreck; the groom, walking back with a bucket. The lighthouse is on the point.
- **The Glass Wood**, west: ice trees, thick, with clearings: the End House, a door with a cat, and the lost music box.
- **The north**: the Weather House on its hill, the orrery, and the Organ, a waterfall that stopped. The wind plays it.
- **The secret**: the bucket in the old well, in the wood, goes down a long way. At the bottom it's warm: the spring never stopped, it just stopped coming up. One flower grows there. The steps back come out beside the well.

## Things to find

Kept: the wreck, the fountain (`plaza`), the Hall of Echoes (`palace`), three caches or more. New, one each: the whale, the Persevere, the Organ, the orrery, the top table, the warm spring, and the newest snowman (it has your helmet, near enough).

## People

Twenty-seven, all in `js/data/worlds/barnard.js`: the nineteen who were here, and eight more, because their absence was being talked about (the groom, Mother) or the city couldn't run without them (the conductor, the ferryman, the clockmaker, the sweeper, the schoolmistress, the photographer). The Watcher, the dancer and the mason stay near one spot.

Threads that go between people, each with their own half of it:

- The **bride** says her husband popped out for ice. The **groom** is on the sea with a bucket. The **best man** is on page four.
- The **child** has the best hiding place in the city. The **schoolmistress** has known where it is since the first afternoon. **Mother** counts them as in.
- The **baker** owes the **tax inspector** four coins, and both find it awkward.
- The **clockmaker** could make it four o'clock. The **nightwatchman** has it at eleven.
- The **singer** needs somebody to clap. The **critic** liked something once, and would rather it didn't get about.
- The **ferryman** raced the **conductor**. Neither has moved.

They don't sleep: they go home and *settle*. In the evening there's the dance at the Assembly Rooms, which does here what the pub does in Hartley: go in and see. The day is longer than Hartley's (420 seconds), because the city is bigger, and it starts at five to four.

## Pictures

- People: `barnard_people.py`, `b_<name>`; the cat is `b_cat`.
- What it's all made of: `barnard_grown.py` (`limb`, `pod`, `slit`, `bead`, `drop`, `root`).
- Buildings: `barnard_city.py`, `bh_<name>`. A terrace's width in tiles is in its list, and in `row` in the world's own file.
- Street things: `barnard_things.py`, `bp_<name>`. Fences `bp_rail0` to `15` join up like Hartley's hedges; stepping stones are `bp_slabA/B/H`.
- What grows, and what nobody there made: `barnard_props.py`. Frost flowers are `fl_bRose`, `fl_bBlue` and `fl_bLilac` (names that start `fl_` can be walked through).

## Sound

Ice underfoot in the wild and on the canals, stone in the streets. A creak of ice now and then by the sea, the Organ's low chord to the north, a held note outside the Opera House, and a waltz with a beat missing outside the Assembly Rooms.

## Checking

`node tests/worlds.js barnard` for the plan and the people, and `node tests/barnard.js [folder]` for the dance, the well, the ice, the words on a phone, and pictures of everywhere.
