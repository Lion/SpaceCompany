#!/usr/bin/env python3
"""
Build the RPG spike's sprite atlas from two CC0 asset packs.

Only the sprites the spike uses are copied, packed into one small PNG, and
also embedded as a data URI in assets/atlas.js. Embedding means the game can
read pixels even when index.html is opened straight from disk (browsers block
that for separate image files).

Sources (both CC0, attribution appreciated but not required):
  - Ninja Adventure Asset Pack by Pixel-boy and AAA
    https://pixel-boy.itch.io/ninja-adventure-asset-pack
  - Colony sim assets by Buch
    https://opengameart.org/content/colony-sim-assets  (file: colony-db32_0.png)

Usage:
  python3 build_atlas.py --ninja "<path to 'Ninja Adventure - Asset Pack'>" \
                         --colony <path to colony-db32_0.png>
Requires Pillow.
"""
import argparse
import base64
import io
import json
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, '..', 'assets')

# name: (pack, relative file, (x, y, w, h) or None for the whole file)
SPRITES = {
    # Ground textures (16x16 tiles)
    'grass_0':   ('ninja', 'Backgrounds/Tilesets/TilesetFloor.png', (0, 192, 16, 16)),
    'grass_1':   ('ninja', 'Backgrounds/Tilesets/TilesetFloor.png', (16, 192, 16, 16)),
    'grass_2':   ('ninja', 'Backgrounds/Tilesets/TilesetFloor.png', (32, 192, 16, 16)),
    'grass_3':   ('ninja', 'Backgrounds/Tilesets/TilesetFloor.png', (48, 192, 16, 16)),
    'dirt_0':    ('ninja', 'Backgrounds/Tilesets/TilesetFloor.png', (16, 128, 16, 16)),
    'sand_0':    ('ninja', 'Backgrounds/Tilesets/TilesetFloor.png', (16, 16, 16, 16)),
    'sand_1':    ('ninja', 'Backgrounds/Tilesets/TilesetFloor.png', (128, 16, 16, 16)),
    'water_0':   ('ninja', 'Backgrounds/Tilesets/TilesetWater.png', (176, 0, 16, 16)),
    'water_1':   ('ninja', 'Backgrounds/Tilesets/TilesetWater.png', (176, 16, 16, 16)),
    'moon_0':    ('colony', None, (24, 24, 16, 16)),
    # Nature
    'tree_0':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (0, 0, 32, 32)),
    'tree_1':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (256, 0, 32, 32)),
    'tree_2':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (32, 0, 32, 32)),
    'stump':     ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (64, 128, 16, 16)),
    'ore':       ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (112, 224, 32, 32)),
    'crystal':   ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (112, 256, 32, 32)),
    'rubble':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (272, 272, 16, 16)),
    'pebbles':   ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (288, 272, 16, 16)),
    'deco_0':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (0, 176, 16, 16)),
    'deco_1':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (16, 176, 16, 16)),
    'deco_2':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (32, 160, 16, 16)),
    'deco_3':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (48, 160, 16, 16)),
    'deco_4':    ('ninja', 'Backgrounds/Tilesets/TilesetNature.png', (16, 160, 16, 16)),
    # Characters (64x112 sheets: columns down/up/left/right, rows 0-3 walk)
    'player':    ('ninja', 'Actor/Character/Eskimo/SpriteSheet.png', (0, 0, 64, 64)),
    'foreman':   ('ninja', 'Actor/Character/Woman/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait':  ('ninja', 'Actor/Character/Woman/Faceset.png', None),
    # People out in the solar system (Milestone 3)
    'robot':           ('ninja', 'Actor/Character/RobotGrey/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_robot':  ('ninja', 'Actor/Character/RobotGrey/Faceset.png', None),
    'scientist':       ('ninja', 'Actor/Character/Inspector/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_scientist': ('ninja', 'Actor/Character/Inspector/Faceset.png', None),
    'commander':       ('ninja', 'Actor/Character/Princess/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_commander': ('ninja', 'Actor/Character/Princess/Faceset.png', None),
    'prospector':      ('ninja', 'Actor/Character/Master/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_prospector': ('ninja', 'Actor/Character/Master/Faceset.png', None),
    # ...and in the outer solar system (Milestone 4)
    'diver':           ('ninja', 'Actor/Character/NinjaWater/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_diver':  ('ninja', 'Actor/Character/NinjaWater/Faceset.png', None),
    'professor':       ('ninja', 'Actor/Character/OldWoman/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_professor': ('ninja', 'Actor/Character/OldWoman/Faceset.png', None),
    'keeper':          ('ninja', 'Actor/Character/Knight/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_keeper': ('ninja', 'Actor/Character/Knight/Faceset.png', None),
    # ...and around other stars (Milestone 5)
    'envoy':           ('ninja', 'Actor/Character/DemonGreen/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_envoy':  ('ninja', 'Actor/Character/DemonGreen/Faceset.png', None),
    'watcher':         ('ninja', 'Actor/Character/Spirit/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_watcher': ('ninja', 'Actor/Character/Spirit/Faceset.png', None),
    'ember':           ('ninja', 'Actor/Character/Flam/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_ember':  ('ninja', 'Actor/Character/Flam/Faceset.png', None),
    # ...and across the galaxy (Milestone 6)
    'nyx': ('ninja', 'Actor/Character/NinjaMasked/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_nyx': ('ninja', 'Actor/Character/NinjaMasked/Faceset.png', None),
    'carnelian': ('ninja', 'Actor/Character/RedGladiator/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_carnelian': ('ninja', 'Actor/Character/RedGladiator/Faceset.png', None),
    'prasnian': ('ninja', 'Actor/Character/KnightGold/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_prasnian': ('ninja', 'Actor/Character/KnightGold/Faceset.png', None),
    'hyacinite': ('ninja', 'Actor/Character/NinjaMageBlack/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_hyacinite': ('ninja', 'Actor/Character/NinjaMageBlack/Faceset.png', None),
    'kitrinos': ('ninja', 'Actor/Character/MaskGoldRacoon/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_kitrinos': ('ninja', 'Actor/Character/MaskGoldRacoon/Faceset.png', None),
    'moviton': ('ninja', 'Actor/Character/NinjaGray/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_moviton': ('ninja', 'Actor/Character/NinjaGray/Faceset.png', None),
    'overlord': ('ninja', 'Actor/Character/SkeletonDemon/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_overlord': ('ninja', 'Actor/Character/SkeletonDemon/Faceset.png', None),
    'shadow':    ('ninja', 'Actor/Character/Shadow.png', None),
    'pickaxe':   ('ninja', 'Items/Tool/Pickaxe.png', None),
    'portrait_player': ('ninja', 'Actor/Character/Eskimo/Faceset.png', None),
    'busker':    ('ninja', 'Actor/Character/Boy/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_busker': ('ninja', 'Actor/Character/Boy/Faceset.png', None),
    # Furniture for the prologue's rooms (Ninja Adventure interior tilesets)
    'bedBlue': ('ninja', 'Backgrounds/Tilesets/tileset_bed.png', (192, 48, 16, 32)),
    'bedRed': ('ninja', 'Backgrounds/Tilesets/tileset_bed.png', (80, 48, 16, 32)),
    'nPlant': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (0, 120, 16, 24)),
    'nDrawers': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (16, 120, 16, 24)),
    'nBookshelf': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (48, 112, 16, 32)),
    'nShelf': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (64, 112, 16, 32)),
    'nDresser': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (96, 120, 32, 24)),
    'nBookcase': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (128, 112, 32, 32)),
    'nChair': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (0, 144, 16, 16)),
    'nNightstand': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (16, 144, 16, 16)),
    'nTable': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (48, 144, 16, 16)),
    'nCurtains': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (128, 144, 48, 16)),
    'nVase': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (0, 160, 16, 16)),
    'nPictureSmall': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (96, 160, 16, 16)),
    'nPicture': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (128, 160, 16, 16)),
    'nKettle': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (0, 176, 16, 16)),
    'nRadiator': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (16, 176, 16, 16)),
    'nDoor': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (96, 208, 16, 16)),
    'nSofa': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (64, 64, 32, 32)),
    'nRug': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (208, 64, 48, 48)),
    'nLongTable': ('ninja', 'Backgrounds/Tilesets/TilesetElement.png', (32, 160, 48, 16)),
    # Townsfolk (the village on Earth, and quest givers)
    'villager1': ('ninja', 'Actor/Character/Villager/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_villager1': ('ninja', 'Actor/Character/Villager/Faceset.png', None),
    'villager2': ('ninja', 'Actor/Character/Villager2/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_villager2': ('ninja', 'Actor/Character/Villager2/Faceset.png', None),
    'villager3': ('ninja', 'Actor/Character/Villager3/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_villager3': ('ninja', 'Actor/Character/Villager3/Faceset.png', None),
    'villager4': ('ninja', 'Actor/Character/Villager4/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_villager4': ('ninja', 'Actor/Character/Villager4/Faceset.png', None),
    'villager5': ('ninja', 'Actor/Character/Villager5/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_villager5': ('ninja', 'Actor/Character/Villager5/Faceset.png', None),
    'elder': ('ninja', 'Actor/Character/OldMan2/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_elder': ('ninja', 'Actor/Character/OldMan2/Faceset.png', None),
    'child': ('ninja', 'Actor/Character/Child/SpriteSheet.png', (0, 0, 64, 64)),
    'portrait_child': ('ninja', 'Actor/Character/Child/Faceset.png', None),
    'bTemple':   ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (400, 226, 64, 80)),
    # Camps and alien cities (recoloured per civilisation in code)
    'bHouseA': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (0, 0, 48, 48)),
    'bHouseB': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (64, 0, 48, 48)),
    'bHouseC': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (128, 0, 48, 48)),
    'bHouseRed': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (192, 0, 48, 48)),
    'bShop': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (256, 0, 48, 48)),
    'bTeahouse': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (304, 0, 48, 48)),
    'bTower': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (368, 0, 48, 48)),
    'bHouseWood': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (416, 0, 48, 48)),
    'bHut': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (0, 120, 48, 40)),
    'bHutStraw': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (48, 128, 48, 32)),
    'bIgloo': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (0, 176, 48, 46)),
    'bIglooSmall': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (55, 176, 34, 46)),
    'bIglooBrick': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (96, 176, 48, 46)),
    'bAwning': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (256, 256, 64, 32)),
    'bBarrels': ('ninja', 'Backgrounds/Tilesets/TilesetHouse.png', (256, 224, 48, 32)),
    'rWide': ('ninja', 'Backgrounds/Tilesets/TilesetVillageAbandoned.png', (0, 0, 96, 48)),
    'rTower': ('ninja', 'Backgrounds/Tilesets/TilesetVillageAbandoned.png', (224, 0, 48, 64)),
    'rHouse': ('ninja', 'Backgrounds/Tilesets/TilesetVillageAbandoned.png', (192, 96, 64, 80)),
    'rSmall': ('ninja', 'Backgrounds/Tilesets/TilesetVillageAbandoned.png', (272, 0, 48, 48)),
    'tent': ('ninja', 'Backgrounds/Tilesets/tileset_camp.png', (64, 0, 48, 48)),
    'tent2': ('ninja', 'Backgrounds/Tilesets/tileset_camp.png', (112, 0, 48, 48)),
    'tentTorn': ('ninja', 'Backgrounds/Tilesets/tileset_camp.png', (160, 0, 48, 48)),
    'campfire': ('ninja', 'Backgrounds/Tilesets/tileset_camp.png', (160, 48, 32, 32)),
    # Things to find while exploring
    'chest':     ('ninja', 'Items/Treasure/LittleTreasureChest.png', (0, 0, 16, 16)),
    'chestOpen': ('ninja', 'Items/Treasure/LittleTreasureChest.png', (16, 0, 16, 16)),
    'crate':     ('ninja', 'Items/Object/CrateEmpty.png', None),
    'well':      ('ninja', 'Backgrounds/Tilesets/TilesetDesert.png', (0, 48, 32, 32)),
    'statue':    ('ninja', 'Actor/Character/Statue/SpriteSheet.png', (0, 0, 16, 16)),
    # Resource icons
    'icon_metal':    ('ninja', 'Items/Resource/BarIron.png', None),
    'icon_wood':     ('ninja', 'Items/Resource/Branch.png', None),
    'icon_gem':      ('ninja', 'Items/Resource/GemPurple.png', None),
    'icon_science':  ('ninja', 'Items/Resource/GemGreen.png', None),
    'icon_lunarite': ('ninja', 'Items/Resource/BarMithril.png', None),
    'icon_methane':  ('ninja', 'Items/Resource/GemYellow.png', None),
    'icon_titanium': ('ninja', 'Items/Resource/BarPurple.png', None),
    'icon_silicon':  ('ninja', 'Items/Resource/GemRed.png', None),
    'icon_gold':     ('ninja', 'Items/Resource/BarGold.png', None),
    'icon_silver':   ('ninja', 'Items/Resource/BarSilver.png', None),
    'icon_ice':      ('ninja', 'Items/Resource/Water.png', None),
    'icon_meteorite': ('ninja', 'Items/Resource/Rock.png', None),
    # Machines (Colony sim). The sheet has grey, blue and green versions of most
    # machines; tier 1 uses grey and upgraded (tier 2) machines use blue.
    'miner':       ('colony', None, (64, 170, 32, 46)),
    'miner2':      ('colony', None, (64, 218, 32, 46)),
    'lumber':      ('colony', None, (104, 178, 32, 38)),
    'lumber2':     ('colony', None, (104, 226, 32, 38)),
    'gemdrill':    ('colony', None, (376, 57, 32, 47)),
    'gemdrill2':   ('colony', None, (376, 113, 32, 47)),
    'lab':         ('colony', None, (328, 40, 40, 64)),
    'lab2':        ('colony', None, (328, 112, 40, 64)),
    'woodburner':  ('colony', None, (8, 78, 32, 26)),
    'woodburner2': ('colony', None, (8, 110, 32, 26)),
    'pump':        ('colony', None, (48, 83, 16, 21)),
    'pump2':       ('colony', None, (48, 115, 16, 21)),
    'engine':      ('colony', None, (72, 83, 48, 21)),
    'battery':     ('colony', None, (128, 113, 16, 23)),
    'warehouse':   ('colony', None, (8, 176, 48, 40)),
    'chemplant':   ('colony', None, (8, 224, 48, 40)),
    'pad':         ('colony', None, (216, 88, 48, 48)),
    # Space machines (Milestone 3): mostly the green variants
    'excavator':   ('colony', None, (64, 266, 32, 46)),
    'excavator2':  ('colony', None, (104, 274, 32, 38)),
    'methanepump': ('colony', None, (48, 147, 16, 21)),
    'methanepump2':('colony', None, (128, 145, 16, 23)),
    'methanestation': ('colony', None, (72, 147, 48, 21)),
    'tidrill':     ('colony', None, (376, 169, 32, 47)),
    'tidrill2':    ('colony', None, (328, 184, 40, 64)),
    'smelter':     ('colony', None, (152, 145, 48, 23)),
    'smelter2':    ('colony', None, (152, 113, 48, 23)),
    'astminer':    ('colony', None, (152, 81, 48, 23)),
    'astminer2':   ('colony', None, (72, 115, 48, 21)),
    # The outer solar system (Milestone 4)
    'skimmer':     ('colony', None, (144, 174, 16, 74)),
    'skimmer2':    ('colony', None, (168, 174, 16, 74)),
    'heliumcollector': ('colony', None, (192, 174, 16, 74)),
    'wonder_precious':  ('colony', None, (144, 256, 64, 64)),
    'wonder_energy':    ('colony', None, (216, 256, 64, 64)),
    'wonder_tech':      ('colony', None, (288, 256, 64, 64)),
    'dyson':       ('colony', None, (272, 88, 48, 48)),
    'dyson2':      ('colony', None, (272, 144, 48, 48)),
    'dyson3':      ('colony', None, (272, 200, 48, 48)),
    'station_0':   ('colony', None, (288, 104, 16, 16)),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--ninja', required=True, help="folder 'Ninja Adventure - Asset Pack'")
    ap.add_argument('--colony', required=True, help='colony-db32_0.png')
    args = ap.parse_args()

    cache = {}

    def source(pack, rel):
        path = args.colony if pack == 'colony' else os.path.join(args.ninja, rel)
        if path not in cache:
            cache[path] = Image.open(path).convert('RGBA')
        return cache[path]

    images = {}
    for name, (pack, rel, rect) in SPRITES.items():
        img = source(pack, rel)
        images[name] = img.crop((rect[0], rect[1], rect[0] + rect[2], rect[1] + rect[3])) if rect else img.copy()

    # Simple shelf packing, tallest first, 1px gutter
    order = sorted(images, key=lambda n: (-images[n].height, n))
    width, x, y, shelf = 256, 0, 0, 0
    frames = {}
    for name in order:
        im = images[name]
        if x + im.width > width:
            x, y, shelf = 0, y + shelf + 1, 0
        frames[name] = [x, y, im.width, im.height]
        x += im.width + 1
        shelf = max(shelf, im.height)
    height = y + shelf
    atlas = Image.new('RGBA', (width, height))
    for name, (fx, fy, fw, fh) in frames.items():
        atlas.paste(images[name], (fx, fy))

    os.makedirs(OUT_DIR, exist_ok=True)
    png_path = os.path.join(OUT_DIR, 'atlas.png')
    atlas.save(png_path, optimize=True)
    buf = io.BytesIO()
    atlas.save(buf, format='PNG', optimize=True)
    data = base64.b64encode(buf.getvalue()).decode('ascii')
    with open(os.path.join(OUT_DIR, 'atlas.js'), 'w') as f:
        f.write('/* Generated by tools/build_atlas.py from CC0 packs; see assets/CREDITS.md. Do not edit by hand. */\n')
        f.write('var ATLAS = ' + json.dumps({'image': 'data:image/png;base64,' + data, 'frames': frames}, separators=(',', ':')) + ';\n')
    print('atlas %dx%d, %d sprites, %d bytes' % (width, height, len(frames), len(buf.getvalue())))


if __name__ == '__main__':
    main()
