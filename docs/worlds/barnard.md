# The Silent City: a plan of Barnard's World

The plan, and why it's like that, for `js/data/worlds/barnard.js` and `tools/pixel/art/barnard*.py`. The feel is in `docs/VOICE.md`: vast time, tiny embarrassments.

## What happened here

A round city with a warm spring in the middle of it, on a cold world. The spring filled a fountain, the fountain filled a ring of canal, and the canal ran east to the sea, where the ships came in. At **five to four** one afternoon the spring froze, halfway through a splash, and so did everything else.

Everybody stayed, because they were in the middle of something. They still are. Nobody thinks they're a ghost: they think it's nearly four. That's the whole joke, and underneath it, the kindness: the clockmaker mended the clock eight hundred years ago, and hasn't told anyone, in case they go home.

## The map: 212 by 160, an island of ice (not to scale)

    +------------------------------------------------------------+
    |      THE ORGAN     weather house   orrery   (the warm      |
    |                 __ North Gate __              place)        |
    |  the       _.-'  Lamp Row, school '-._      THE SEA        |
    |  well    .'    .-- RING CANAL --.     '.    ship           |
    |  End    West  /   EMPTY SQUARE   \   East == jetty ===     |
    |  House  Gate  \  opera, dance    /   Long Water     whale  |
    |  the     '.    '-- market ----'     .'      wreck          |
    |  door      '-._   the tram     _.-'                        |
    |  ___________   '-- South Gate --'                          |
    | | LANDING   |===== the causeway    wedding      the light- |
    | | SITE      |  snowmen  Long Rest  meadow       house      |
    +------------------------------------------------------------+

**Keep it dense.** The square is framed on every side, terraces have no gaps, side streets are narrow and humbler than the avenues, and gardens are closed, with a gate at the path. Check it at the scale of the whole centre: `node tools/vista.js out.png barnard 58 24 152 122`.

Everything in the city goes round. Hartley climbs a hill and faces the sea; this faces its own middle.

- **The Empty Square** (104, 72): the fountain, the Founder, the Hall of Echoes to the north, the Town Hall, the Clock Tower and the Counting House beside it, the Assembly Rooms and the Opera House across from each other. This is where people are.
- **The Ring**: a frozen canal round the square, four tiles wide. You can walk on it, and people do; it's the quickest way about. Four bridges, one to a compass point. The Patience, a barge, is moored at the south-east.
- **The south bank**, busy: the market, the bakery, the Five To Four (tea room), the studio, the Counting House, and the number 9 tram, which is about to leave.
- **Back Lane**: behind the terrace that stands all along the south of the canal: workshops, and small odd shops. **The Round** is the outer street, two tiles of trodden snow, with homes in railed gardens on both sides.
- **Lamp Row and the north bank**, quiet: the schoolhouse and playground, Mother's house, Aldous's, the broom cupboard, homes with railings and frost flowers.
- **The west side**, working: the Mason's Yard, the gate to the Glass Wood.
- **The wall**: more gaps than wall. Gates north, south and west, and a water gate where the canal goes out to the harbour.

Outside:

- **The landing site** is in the far south-west, about seventy tiles from the South Gate. The Watcher's Seat is beside the lander, so the Watcher is the first thing you see, even on a phone, and they never leave it. The causeway runs from there to the city, with signs and lamps all the way. Machines go here and nowhere else. The glowing ground (exotic matter) is in its north-west and along the south; the ice is north-east.
- **The snowmen**, by the causeway: one a year, a thousand of them (forty or so still standing). The child's snow house is by the school, in plain sight, with a flag on it.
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
- Buildings: `barnard_town.py`, `bn_<name>`, one each. Twelve town houses, `bn_h0` to `bn_h11`, three tiles wide, stand shoulder to shoulder in the terraces. Footprints in tiles: 5x3 townhall, assembly, opera, row; 4x3 school, guest; 4x2 hotel, barge; 4x1 tram; 3x3 counting, mother, end; 3x2 bakery, tea, studio, honey, mason, weather, ruin; 2x3 light; 2x2 clock, critic, aldous, watch, lookout, broom; 1x1 door.
- Small things: `barnard_props.py`, `bp_<name>`: railings `bp_rail0` to `15` join up like Hartley's hedges, stepping stones are `bp_slabA/B/H`, and frost flowers are `fl_bRose`, `fl_bBlue` and `fl_bLilac` (names that start `fl_` can be walked through).

## Sound

Ice underfoot in the wild and on the canals, stone in the streets. A creak of ice now and then by the sea, the Organ's low chord to the north, a held note outside the Opera House, and a waltz with a beat missing outside the Assembly Rooms.

## Checking

`node tests/worlds.js barnard` for the plan and the people, and `node tests/barnard.js [folder]` for the dance, the well, the ice, the words on a phone, and pictures of everywhere.
