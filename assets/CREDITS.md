# Art credits

The sprites in `atlas.png` / `atlas.js` are cropped from two free asset packs. Both are released under **CC0 1.0** (public domain dedication): free to use, modify and ship, including commercially, with no attribution required. We credit them anyway because the authors appreciate it.

- **Ninja Adventure Asset Pack** by [Pixel-boy](https://pixel-boy.itch.io/) and [AAA](https://www.instagram.com/challenger.aaa/)
  https://pixel-boy.itch.io/ninja-adventure-asset-pack
  Used for: ground, water, trees, rocks and crystals, decorations, the player (Eskimo), Foreman Iris (Woman), Unit L-7 (RobotGrey), Dr. Vega (Inspector), Commander Mara (Princess), Prospector Sol (Master), Diver Juno (NinjaWater), Professor Hale (OldWoman), Keeper Helios (Knight), Envoy Ooli (DemonGreen), The Watcher (Spirit), Ember (Flam), Gatekeeper Nyx (NinjaMasked), the five faction envoys (RedGladiator, KnightGold, NinjaMageBlack, MaskGoldRacoon, NinjaGray) and the Overlord (SkeletonDemon), the busker at the station (Boy), and the people of Hartley (Villager to Villager5, OldMan2, Child) with their portraits, the village houses, the hall/palace (TilesetHouse), ruins, igloos, huts, tents, market awnings, barrels and fire pit used (recoloured) for the camps and alien cities (TilesetHouse, TilesetVillageAbandoned, tileset_camp), the beds, bookshelves, potted plants, chairs, tables, nightstand, radiator, picture frame, rug and door in the prologue (tileset_bed and TilesetElement), the pickaxe, shadows and resource icons, the treasure chests and crates, the old well (TilesetDesert) and the alien statue (Statue).

- **Colony sim assets** by Buch
  https://opengameart.org/content/colony-sim-assets (file `colony-db32_0.png`)
  Used for: the machines and their upgraded versions (Miner, Lumber Mill, Gem Drill, Woodburner, Small Pump, Lab), the Charcoal Engine, Battery, Warehouse, Chemical Plant, Launch Pad, the space machines (Excavator, Methane Pump, Methane Power Station, Titanium Drill, Silicon Extractor, Asteroid Miner and their upgrades), the Gas Skimmer and Helium Collector, the three Wonders, the Dyson Assembly's base, the Sol Center's deck and the Moon's ground, which is recoloured for the other worlds. Several outer machines are recoloured copies of earlier ones.

The rocket, lunar lander, solar panel, oil seeps (also recoloured as Venus's methane vents), quest and warning markers, birds, the apartment, the station and the office and their furniture (and the train), the landmarks (telescope, satellite, flags, rovers, probe, shack, ice hole, monolith, terminal, wreck, crystal spire), Jupiter, the Sun and other stars, the galaxy, the black hole, the Dyson Ring and Sphere, the starship, the Beacons, the Stargate, and the Charcoal, Oil, Energy and Rocket Fuel icons are drawn in code in `js/art/sprites.js`.

To rebuild the atlas, download both packs and run `tools/build_atlas.py` (see the instructions at the top of that file).

The tall 16x32 characters behind the `?chars=tall` flag (`js/art/tallchars.js`, exported to `assets/tallchars.png` by `tools/export_tallchars.js`) are drawn in code for this project and use no third-party art.
