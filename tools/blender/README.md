# Space Company's art

Every picture in the game is modelled in Python and rendered with Blender. These scripts are the source of truth: `assets/art` is their output.

## Setting up

Blender comes as a Python package. It needs Python 3.13 and about 430 MB. Keep the environment outside the repo.

```bash
python3.13 -m venv ~/bpy-venv
~/bpy-venv/bin/pip install bpy pillow numpy
```

## Rebuilding

```bash
cd tools/blender
PY=~/bpy-venv/bin/python
$PY build.py --list            # every asset and its page
$PY build.py                   # render whatever hasn't been rendered yet
$PY build.py h_hall lampPost   # render these again
$PY build.py --page moon       # render one page again
$PY pack.py                    # pack every page into assets/art
$PY pack.py moon               # pack one page
```

- `build.py` writes raw PNGs to `tools/blender/out`, which isn't in git. `pack.py` trims and packs them.
- Packing a page needs all of its renders. On a fresh clone, run `build.py --page <page>` before you change one asset on that page.
- Everything from scratch takes about an hour on 4 CPU cores. `SC_JOBS` sets how many Blenders run at once.
- `node tools/shots.js <folder> [name ...]` takes screenshots of the running game.

## Files

| File | What it makes |
|---|---|
| `kit.py` | Light rigs, materials, shapes, and the render passes |
| `nature.py` | Trees, crops, flowers, rocks, crystals and other things to harvest |
| `houses.py` | Roofs, doors, windows, signs and other parts of buildings |
| `hartley.py` | Hartley: buildings, stalls, street furniture |
| `people.py`, `aliens.py`, `cast.py` | The character rig, everyone's looks, and their sheets |
| `machines.py` | Machines, Wonders, the Dyson Sphere, the starship |
| `worlds.py` | The other worlds: ground, rock, sky, camps and cities |
| `rooms.py` | The flat, the station and the office |
| `ground.py` | Seamless ground, cliffs and steps |
| `icons.py` | Resource icons, markers, the lander and the rocket |

## Art rules

1. **A handmade toy.** Rounded edges, slightly wonky shapes, one clear idea per object. If it can't be recognised at 50 pixels, make the main shape bigger. Don't add detail.
2. **Camera:** orthographic, 45° down, 96 pixels per tile. A ground tile is `D` (1.414) deep in Blender, so it comes out square.
3. **Origin:** the middle of the object's bottom row of tiles, on the ground. Models may be taller or wider than their footprint, but they stand inside it.
4. **Light:** a warm key from the front left, high and soft; cool sky; a cool rim from behind. Each world has its own rig (`RIGS`).
5. **One shadow:** soft, short, on the ground. It's a separate picture, so the game can lay all the shadows down before it draws anything on top.
6. **Night:** windows, lamps and hot metal have a `lit` strength. A second render with every other light off records what they add in the dark. `point('light', ...)` also makes a pool of light on the ground.
7. **Material:** never flat. Every material has mottling, a little bump and darker creases, and repeated parts (tiles, leaves) vary slightly.
8. **Colour:** clean and saturated on the object, calmer on the ground. The view transform is Khronos PBR Neutral, which keeps colours true.
9. **People:** two heads tall, big dark eyes, mitten hands. They lean back 19° so you see faces, not hats.
10. **Each place has its own shapes:** Hartley is gables and flower boxes; machines are cream, orange and teal; Ool-Kanar is coral, caps and eyes; the Silent City is frosted arches; Brightspire is white, gold and flames.

## In the game

- `assets/art/manifest.js` lists every sprite. `js/styles/sheets.js` loads the pages a place needs when you travel there, and releases the last place's.
- `js/styles/blender/terrain.js` paints the ground from the `g_*` patches, with smooth outlines.
- `js/styles/blender/render.js` lays down shadows, then sprites from back to front, then multiplies by a small light map and adds the night glow.
- The game never reads pixels back, so the images load as ordinary files, from `file://` too.
