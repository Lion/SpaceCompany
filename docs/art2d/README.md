# The art: a gouache picture book

Everything you see is painted in code, at the exact resolution of your screen, the first time it's needed. There are no image files.

## Why gouache
Three directions were mocked up for the same corner of Hartley's market (open `directions.html?d=gouache`, `?d=ink` or `?d=cut`):

| | For | Against |
|---|---|---|
| **Gouache picture book** (chosen) | Warm, chunky, soft; form comes from light and shade, so it needs no outlines and little detail; night light looks wonderful on it | Has to be watched for blandness: needs strong shapes and real colour contrast |
| Ink and wash | Charming line, sketchbook feel | Ground and objects share the same pale paper, so things to harvest don't stand out; fussy at 48 px a tile |
| Cut paper | Bold, graphic, great colour | Flat, so buildings and machines lose their depth, and night has nothing to light |

The cut-paper version's confidence with pattern was kept: each alien people has its own paving, trim and roof pattern.

## The rules
1. **Shape first.** Each thing has one big readable shape that says what it is. If it needs a label, redraw it.
2. **No black outlines.** Edges are a thin darker version of the thing's own colour.
3. **Light from the top left.** Lit sides warm towards yellow, shadow sides cool towards violet (`Paint.lite` / `Paint.dark`). Never add black or white.
4. **One soft shadow**, on the ground, right under the thing. Nothing cast across the ground.
5. **Cut by hand.** Edges bow, circles aren't circles, rows are uneven, no two trees match. Rest between busy areas.
6. **People are two heads tall**: big head, small hands and feet, a silhouette you can name.
7. **Each world has a palette, a pattern and a mood**: change all three.
8. **The tile grid never shows.** Ground is traced into flowing outlines.

## Changing things
- `js/art/paint.js`: the brush. Units are 16 to a tile.
- `js/art/art.js`: the library. `Art.def(name, w, h, paint, options)`.
- `js/art/ground.js`: `EARTH`, `WORLDS` (planet surfaces), `STREETS` (paving), `SKIES`.
- `js/art/people.js`: `LOOKS` describes everyone; portraits come from the same description.
- `nature.js`, `houses.js`, `props.js`, `machines.js`, `icons.js`: everything else, by kind.
- A sprite called `lampPost@mars` is used instead of `lampPost` on Mars.

There is no build step: edit, reload. To look at your work:

    node tools/artcheck.js                              # paints everything; lists anything broken, missing or cut off
    node tools/artcheck.js sheet out.png "tb_hartley"   # a contact sheet of names starting with ...
    node tools/shot.js out.png earth 45 18 time=night   # a place in the running game
