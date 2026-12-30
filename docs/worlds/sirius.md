# Sirius Prime: the plan

Everything is in map tiles, 216 across and 138 down; north is up. The map, and the people, are in `js/data/worlds/sirius.js`; the pictures are in `tools/pixel/art/sirius*.py`.

## Why Brightspire is where it is

Something small and very hot landed here once and never went out. That is the **First Flame**. It landed next to the **Gilt**, a river of liquid light, and people who are on fire like company and somewhere nice to look at. So they came and stood round the one, and then built along the other.

So the city is long and thin: it's a riverbank. One street runs the whole length of the north bank with everything on it facing the water, narrow lanes climb the slope behind, and bridges go over to a quieter side. The river comes down from its spring in the north, round behind the Kilns, west past everybody's front, and away south to the edge of the world, where it falls off.

They build in blown glass, and what they show off is shade: see `sirius-style.md`. Pictures: `sirius-city.png`, `sirius-high-street.png`.

It is never dark. That is the joke, and it is also the sadness: everybody here has heard of the evening, and nobody has had one. The city has numbered street lamps nobody can see shining, one pub as dark as they can make it, and a place in the wild called the Shade that people talk about in low voices.

**Two shifts.** With two suns up there's no night, so people don't agree about bedtime. *First-sun* people sleep from about nine at night, *second-sun* people from about six in the morning. When they sleep they "turn down": pearl polished, flame low. Some street is always just getting up.

## The city (54-178 x 22-98)

`river(x)` in the map file is the middle of the river at any point, and `kerb(x)` is the row the buildings on the street stand on. Going downstream, east to west, the glass goes from hot to cool, so you can tell where you are by the colour:

| Part | What it is | Colours | Where |
|---|---|---|---|
| The Kilns | the Glassworks, the brothers' two halves, the Matchbox, the Storm Kitchen; Whizz Cottage and Clinker Row behind | amber and coral | x 154-170 |
| The High Street | seven shops shoulder to shoulder, stalls by the water; Back Lane and Sunny Side behind | every colour at once | x 128-151 |
| The Hearth | the square: the First Flame, six stalls and dishes, civic buildings along the top, two shops down each side, open to the river; Cinder Lane behind | grand, on ground with a blush to it | 97-125 x 50-61 |
| Dazzle Row | a tall terrace, Corona House, Number 3, the Observatory | pale, blue and pink | x 77-94 |
| The Dimmings | the Snuffer's Arms (you can go in, and feel about), the Blackout, the Calm House, Teatime, the Last Ember; dark leaves of glass to sit under; Halfshade and Top Shade behind | violet, smoke and shade | x 58-74 |
| The Quiet Side | over the bridges: a path by the water with seats facing the light, lawns, homes with gardens, the glass beds | all sorts | south bank |
| Lamp Walk | from the main bridge down to the South Gate. Forty lamps, numbered (we don't see them all). The Lamp Depot, and **Lamp Forty** at the gate with a bench and a neat pile of boxes | | 110-112 x 70-97 |

- **Surfaces.** The street and the bridges are glass poured in slow sheets; the lanes are two tiles wide and only sand. No lane is straight: they follow the hill, each building stands a little higher or lower than the one next door, and the climbs between them wander and never line up from one row to the next (`lane` and `climb` in the map file). Only Lamp Walk is straight, because it's for showing off.
- **Up the slope**: street, then a lane of terraces (five homes to a pour), then a lane of homes with gardens. Buildings only have a front to the south, so each row looks out over the one below. Garden walls are closed all the way round, with a gate on the lane.
- **Bridges** at x 75, 95, 110 (the main one, in line with the Flame), 126, 141 and 160, so nobody has far to go round.
- `tests/sirius.js` checks that every way in can be walked up to and isn't hidden, and that no two buildings are the same picture.

## Getting there

You land on the **Glass Flats** in the south-west (38,114), sixty-odd tiles from the South Gate. It is flat because ships have been landing on it, and glass for the same reason. Ember's hut, a sign, and room for machines. One road goes east past Bonfire Bill's camp, goes over the Gilt by a glass bridge, and turns up to the gate.

## The wild

| Place | Where | What's there |
|---|---|---|
| The Choir | east, 176-206 x 40-70 | crystal fields that hum. The tall spire. Flicker likes it here. Exotic Matter |
| The Quench | south-east, 168-196 x 92-116 | a cold lake. The swimming club has a jetty, deckchairs, a trophy, and has never been in |
| The Shade | far north-east, 174-206 x 8-28 | shut in by cliffs; the only shadow on the planet. A crack in the rock behind the Choir lets you in. Someone has left a carrot, a hat and a note |
| The relay track | north-west, 26-56 x 20-44 | an oval track, a finish line with its ribbon still up, Torch's hut |
| The First Lamp | north, 72,10 | a very small lamp on a hill. The city was built to keep it company |
| Lightfall | south, 100,132 | the Gilt goes over the edge |
| The bus stop | east road, 166,76 | what's left of it |
| The *Second Helping* | south-east, 146,118 | a crashed ship with an oven in it |
| The sundial | 140,106 | two suns, two shadows, two opinions |
| The pock field | west, 14-34 x 72-94 | where the meteorites land. Meteorite |
| The far bench | 206,84 | the edge of the world, facing the smaller sun |

## Who lives where

| House | Where | Who |
|---|---|---|
| Ember's hut | Glass Flats | Ember |
| The Grate House | Cinder Lane | Spark, Marigold |
| The Lamp Depot | Lamp Walk | Cinder |
| Wick's Wares | High Street | Wick |
| Number 1, Lamp Walk | Lamp Walk | Glow |
| Number 2, The Kilns / 2A | the Kilns | Blaze / Brand |
| The Calm House | the Dimmings | Ash |
| Chapter One | Top Shade | Kindle |
| Corona House | Dazzle Row | Lady Corona |
| Whizz Cottage | the Kilns | Fizz |
| The Last Ember | the Dimmings | Old Pilot |
| The Rare Steak | High Street | Scorch |
| The Constabulary | the Hearth | Constable Flare |
| The Well-Lit House | Cinder Lane | Lumen |
| Number 3, Dazzle Row | Dazzle Row | Tinder |
| The Observatory | Dazzle Row | Professor Prism |
| Snowman's Rest | Cinder Lane | Singe |
| The Storm Kitchen | the Kilns | Granny Volt |
| All Ways | Lamp Walk | Beacon |
| Y Cottage | Top Shade | Cinnabar, Tallow |
| Good Intentions | Top Shade | Halo |
| The Log Pile | his camp | Bonfire Bill |
| The Steam Room | the Quench | Sizzle |
| The Small House | Cinder Lane | Little Dwarf |
| The Grand Finale | the Hearth | Nova-Lynn |
| The Matchbox | the Kilns | Match |
| The Blackout | the Dimmings | Phoebe Phosphor |
| The Finish | the relay track | Torch |
| Teatime | the Dimmings | Dusk |
| The HO EL | the Hearth | Nephew Neon, Inspector Gloam |
| The Mayor's Parlour | the Hearth | Mayor Candela |
| The Snuffer's Arms | the Dimmings | Snuff |
| The bakery | High Street | Captain Proof |
