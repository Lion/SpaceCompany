/*
 * Hand-made towns. Each is drawn as two layers of text, the same size:
 *
 *   ground: what the ground is, one character per tile
 *     ~ water   : sand   . grass   , wild grass (tall grass and flowers grow here)
 *     c cobbles   s paving slabs   t square tiles   o cobbles laid in rings (a plaza)
 *     d dirt   w boardwalk   # a cliff face (the edge of a terrace)   = steps up a cliff
 *     A-Z a building's lot (its footprint): one rectangle per letter, described in lots
 *     ^ an archway through the building whose lot it's in (walkable)
 *
 *   things: what stands on it ('.' for nothing): street furniture, stalls and nature
 *     from the legend in THINGS, and 1-9 for the town's people with jobs (civ.givers, in order)
 *     Props wider than a tile are written out across their width (and depth): GGG/GGG is one fountain.
 *
 * Buildings are painted from their spec by art/town.js (see paintBuilding for the options).
 * The town is placed with its top left at map tile `at`, or centred on the city's `at` (fractions).
 */
(function (SC) {
    'use strict';

    // What each character in a things layer stands for: sprite (tp_<name>), footprint, and whether it blocks
    SC.data.townThings = {
        '*': { sprite: 'lamp' }, 'Y': { sprite: 'lampDouble', fp: [1, 1] },
        'b': { sprite: 'bench', fp: [2, 1] }, 'p': { sprite: 'planter' }, 'u': { sprite: 'pot' },
        'x': { sprite: 'crate' }, 'X': { sprite: 'crates', fp: [2, 1] }, 'r': { sprite: 'barrel' }, 'R': { sprite: 'barrels', fp: [2, 1] },
        'k': { sprite: 'sacks' }, 'e': { sprite: 'bin' }, 'z': { sprite: 'bollard' }, 'a': { sprite: 'anvil' },
        'm': { sprite: 'postbox', label: 'Read', lines: ['A red pillar box. "LAST COLLECTION: WHENEVER MRS. PIKE REMEMBERS."'] },
        'M': { sprite: 'phonebox', label: 'Look', lines: ['A red telephone box. Inside, a phone, a phone book from 1987, and a sticker: "IN CASE OF ALIENS, DIAL 0".'] },
        'n': { sprite: 'menuBoard', label: 'Read', lines: ['TODAY: Pie of the day (ask). Tea (hot). Soup (don\'t).'] },
        'i': { sprite: 'signpost', label: 'Read', lines: ['"HARTLEY. Please drive carefully." Someone has added: "and launch carefully". An arrow points south: "GUS\'S FARM".'] },
        'v': { sprite: 'telescope', label: 'Look', lines: ['A coin-operated telescope pointed out to sea. Somebody has turned it to point straight up.'] },
        'l': { sprite: 'washing', fp: [3, 1] },
        'C': { sprite: 'cart', fp: [3, 1] }, 'y': { sprite: 'hay' }, 'f': { sprite: 'fence' },
        'w': { sprite: 'well', fp: [2, 1], label: 'Look', lines: ['The market well. A bucket, a rope, and at the bottom, a good many wishes in coins.'] },
        'V': { sprite: 'stallVeg', fp: [3, 2], label: 'Browse', lines: ['Tomatoes, cabbages, carrots and something purple that the sign calls "space aubergine". It is an aubergine.'] },
        'J': { sprite: 'stallFish', fp: [3, 2], label: 'Browse', lines: ['This morning\'s catch on ice. A mackerel stares at you reproachfully.'] },
        'A': { sprite: 'stallBread', fp: [3, 2], label: 'Browse', lines: ['Loaves, buns and a cheese the size of a cartwheel. A card says "ROCKET ROLLS - NEW!"'] },
        'W': { sprite: 'stallFlower', fp: [3, 2], label: 'Browse', lines: ['Buckets of flowers. A bunch of sunflowers is labelled "for the launch".'] },
        'U': { sprite: 'stallMeat', fp: [3, 2], label: 'Browse', lines: ['Sausages hang in a row like little rockets.'] },
        'T': { sprite: 'treeOak' }, 'P': { sprite: 'treePine' }, 'B': { sprite: 'bush' }, 'H': { sprite: 'hedge' },
        'g': { sprite: 'tallGrass', pass: true }, 'F': { sprite: 'flowers', pass: true }, 'q': { sprite: 'mushrooms', pass: true },
        'L': { sprite: 'log', fp: [2, 1] }, 'O': { sprite: 'ruin', fp: [2, 1] }, 'o': { sprite: 'rocks' },
        'D': { sprite: 'boat', fp: [4, 1], label: 'Look', lines: ['A little blue fishing boat, pulled up on the sand. Painted on the side: "GUS".', 'Of course he had a boat.'] },
        'N': { sprite: 'nets' }, 'Q': { sprite: 'lobsterPots', fp: [2, 1] }, 'E': { sprite: 'flowerBed', fp: [2, 1] },
        'S': { sprite: 'statue', fp: [2, 1], label: 'Look', lines: ['A statue of an old man in a flying helmet, gazing at the sky. The plaque says just "GUS. HE ALWAYS LOOKED UP."', 'The paint on the letters is fresh. The village put it up last spring.'] },
        'G': { sprite: 'fountain', fp: [3, 2], plaza: true }
    };

    SC.data.towns = {
        hartley: {
            name: 'Hartley',
            // Ground colours: cobbles, slabs, tiles, the ringed plaza, steps, cliff earth, moss
            palette: { cobble: '#8e8676', slab: '#c2b6a0', tile: '#c8a888', tile2: '#b89878', ring: '#a89c88', steps: '#9a6a42', cliff: '#5e4434', moss: '#6f8a3a', boards: '#a07a50' },
            puddles: 0.5,
            ground: [
            '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
            '~~~~~~:::::::::::::::::::::::::::::::::::::::::::::~~~',
            '~~~:::,,,,,,,,,,,,,HHHHHHHHHHHH,,,,,,,,,,,,,,,,,,,,:::',
            '~:,,,...,.SSSSSSS,.HHHHHHHHHHHH,,......OOOOO,,.LLL,,,.',
            '~:,......,SSSSSSS.,HHHHHHHHHHHH..NNNNN.OOOOO..,LLL.,,.',
            '::........SSSSSSS..HHHHHHHHHHHH..NNNNN.OOOOO...LLL..,.',
            '::........SSSSSSS..HHHHHHHHHHHH..NNNNN.OOOOO...LLL....',
            '::.ssssssssssssssssssssssssssssssssssssssssssssssss...',
            '::.ssssssssssssssssssssssssssssssssssssssssssssssss...',
            '..######################===#################==######..',
            '..######################===#################==######..',
            ',,..cccccccccccccccccccooooocccccccccccccccccccccc..,,',
            ',,..ccccccccccccccccoooooooooooccccccccccccccccccc..,,',
            ',,..cccccccccccccccooooooooooooocccccccccccccccccccc,,',
            ',,TTTTTTP^^PPPBBBBBooooooooooooooGGGGGGGFFFFFQQQQQQ.,,',
            ',,TTTTTTP^^PPPBBBBBooooooooooooooGGGGGGGFFFFFQQQQQQ.,,',
            ',,TTTTTTP^^PPPBBBBBooooooooooooooGGGGGGGFFFFFQQQQQQ.,,',
            ',,TTTTTTP^^PPPBBBBBooooooooooooooGGGGGGGFFFFFQQQQQQ.,,',
            ',,sssssssssssssssccoooooooooooooccssssssssssssssssss,,',
            ',cccccccccccccccccccccccccccccccccccccccccccccccccccc,',
            ',cccccccccccccccccccccccccccccccccccccccccccccccccccc,',
            ',,ssssssssssssssssssssssssssssssssssssssssssssssssss,,',
            ',,.....................scccs.III.ttttttttttttttttttt,,',
            ',,.KKKKKK.DDDDDDEEEEE...ccc..III.ttttttttttttttttttt,,',
            ',,.KKKKKK.DDDDDDEEEEE...ccc..III.ttttttttttttttttttt,,',
            ',,.KKKKKK.DDDDDDEEEEE...ccc..III.ttttttttttttttttttt,,',
            ',,.KKKKKK.DDDDDDEEEEE...ccc..III.ttttttttttttttttttt,,',
            ',,ddddddddddddddddddddddccc......ttttttttttttttttttt,,',
            ',,.........,,,...,,.....ccc.........................,,'
            ],
            things: [
'......................................................',
            '.......DDDD..N.QQ......o.........N.......o............',
            '......................................................',
            '.....B...............................q................',
            '...P............................B..................P..',
            '........F....................................O........',
            '......T........................u......u.....F.......B.',
            '......*.bb...4....*............*..bb5..........*..v...',
            '...B...................p...p..........................',
            '......................................................',
            '......................................................',
            '...Bllle................................lll.....e..F..',
            '..F..........RRx.T...*.......*...T..kk......XX....q...',
            'P..F..................................................',
            '...................bb.........bb......................',
            '........................GGG...........................',
            '........................GGG..........................P',
            '...................p...2.......p......................',
            '..u...n.*...r..kk...*.........*..XX...kkr.a3.m....M...',
            '......................................................',
            'T.....................................................',
            '.....*.....T......*..z.......z.*........*....T...*....',
            '.................................r.................*..',
            '............................B.....VVV.JJJ.AAA.WWW....B',
            '.P....................T...........VVV.JJJ.AAA.WWW.....',
            '..y...................................................',
            '............................T.......SS..6...ww...XX.T.',
            '.......1.CCCu..F.u.F...i.....LL..*.................*..',
            '..fyfffff.............................................'
            ],
            lots: {
                S: { name: 'Hartley Primary', lines: ['Hartley Primary School. Every window has a painting of a rocket in it.', 'One of them is labelled "MRS. OKAFOR GOING TO MARS". She is smiling in it.'],
                    b: { storeys: 2, wall: 'brick', wallCol: '#a8503e', trimCol: '#f2ead8', roof: 'slate', roofCol: '#4a5a72', sign: { text: 'SCHOOL', col: '#2a4a6a' }, win: 'tall', lit: 0.4, chimneys: 1, door: { at: 1, col: '#3a6a9a' }, pipe: 'right', dish: 'left' } },
                H: { id: 'palace', civ: 'palace', lines: null,
                    b: { storeys: 2, floorH: [30, 28], wall: 'stone', wallCol: '#b8ae98', trimCol: '#f2ead8', roof: 'slate', roofCol: '#3e5a62', roofStyle: 'mansard', win: 'tall', clock: true, cupola: true, dormers: 3, chimneys: 2,
                        door: { at: 2, double: true, col: '#5a2a2a' }, bays: 5, lit: 0.5, extraTop: 8, flowers: true, portico: { w: 40, columns: 4 }, upperWin: 'arch', lantern: false } },
                N: { name: 'Old Ned\'s cottage', lines: ['Old Ned\'s cottage. The roses round the door are older than Ned. Nearly.'],
                    b: { storeys: 1, wall: 'stone', wallCol: '#a09888', roof: 'thatch', roofCol: '#c0a060', chimneys: 1, smoke: true, lit: 0.8, flowers: true, moss: true, door: { at: 1, col: '#4a6a3a' }, ivy: 'left' } },
                O: { name: 'The Space Club', lines: ['A tall old house with a satellite dish bolted to the roof. A sign: "HARTLEY SPACE CLUB - THURSDAYS - ALL WELCOME".', 'Pinned to the door: a child\'s drawing of you, in a spacesuit, waving.'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#e8e2d4', trimCol: '#3a4a6a', roof: 'slate', roofCol: '#3a4a6a', roofStyle: 'front', lit: 0.7, dish: 'right', door: { at: 1, col: '#2a3a6a' }, hang: { icon: 'rocket', bg: '#1a2448' }, shutters: '#3a4a6a' } },
                L: { name: 'Hartley Light', prop: 'lighthouse', lines: ['Hartley Light. It hasn\'t warned a ship in years, but the keeper still lights it every night.', 'Gus used to say it was the only thing in Hartley that looked up.'] },
                T: { name: 'The tea house', lines: ['The tea house. A sign says "PIES - TEA - GOSSIP".', 'Somebody is baking. It smells wonderful.'],
                    b: { storeys: 3, floorH: [22, 20, 20], wall: 'brick', wallCol: '#b0503e', trimCol: '#f0e6d0', roof: 'tile', roofCol: '#46627e', chimneys: 1, smoke: true, lit: 0.7, flowers: true, door: { at: 1, col: '#2a5a4a' }, sign: { text: 'TEA ROOM', col: '#2a4a3a' }, hang: { icon: 'cup' }, pipe: 'right', sculpture: 'teapot', sculptureAt: 0.2, upperWin: 'arch' } },
                P: { name: 'The Rocket & Anchor', lines: ['The Rocket & Anchor. It used to be just The Anchor. They repainted the sign the week you moved in.', 'An archway runs under it to the back lane.'],
                    b: { storeys: 2, wall: 'timber', wallCol: '#ece2c8', beamCol: '#3e2c22', trimCol: '#e8dcc0', roof: 'shingle', roofCol: '#6a4a3e', roofExtra: 14, lit: 0.8, door: { at: 3, col: '#5a2a2a' }, bays: 4, hang: { icon: 'mug', side: 'left' }, chimneys: 1, moss: true, vsign: { text: 'INN', col: '#3a2a22', side: 'right' } } },
                B: { name: 'The bakery', lines: ['Hartley Bakery. "ROCKET ROLLS: NEW! (They are ordinary rolls. Shaped like rockets.)"'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#e8c8cc', trimCol: '#ffffff', roof: 'tile', roofCol: '#c0603a', roofStyle: 'flat', roofExtra: 0, shop: { goods: 'bread' }, sign: { text: 'BAKERY', col: '#6a3a2a' }, awning: { col: '#c8483a' }, lit: 0.7, sculpture: 'loaf' } },
                G: { name: 'Mo\'s General Store', lines: ['Mo\'s General Store. Hammers, string, tea, nails, more tea, and a whole shelf of "SPACE SNACKS" that appeared last week.'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#d8b48a', trimCol: '#f2ead8', roof: 'slate', roofCol: '#5a6478', shop: { goods: 'jars' }, sign: { text: 'MO\'S GENERAL STORE', col: '#2a3a5a' }, awning: { col: '#3a7a5a' }, dormers: 2, lit: 0.6, ac: 'right' } },
                F: { name: 'Bram\'s forge', lines: ['Bram\'s forge. The heat hits you from the doorway. So does the noise.'],
                    b: { storeys: 2, wall: 'brick', wallCol: '#7a4a3e', trimCol: '#c8b8a0', roof: 'metal', roofCol: '#3a7a5a', roofExtra: 18, lit: 0.6, chimneys: 1, chimneyAt: 0.3, smoke: true, door: { at: 1, double: true, col: '#2a2a2a' }, hang: { icon: 'anvil', side: 'left' }, lantern: false, ac: 'right', pipe: 'left' } },
                Q: { name: 'The post office', lines: ['Hartley Post Office. A notice: "PARCELS FOR THE MOON: PLEASE ASK".'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#c8d4dc', trimCol: '#f2f2f2', roof: 'tile', roofCol: '#a84a3a', roofStyle: 'front', roofExtra: 14, sign: { text: 'POST OFFICE', col: '#a8302e' }, hang: { icon: 'letter' }, lit: 0.5, door: { at: 1, col: '#a8302e', glass: true }, pipe: 'left', ivy: 'right' } },
                K: { name: 'Farmer Tom\'s barn', lines: ['Farmer Tom\'s barn. A cow looks out at you, chewing thoughtfully.'],
                    b: { storeys: 1, floorH: [34], wall: 'wood', wallCol: '#a8443a', trimCol: '#f2ead8', roof: 'shingle', roofCol: '#5a4a44', roofStyle: 'front', gableWin: 'arch', lit: 0.2, door: { at: 1, double: true, col: '#6a3a2a' }, bays: 3, lantern: true } },
                D: { name: 'Rose Cottage', lines: ['A cottage with roses round the door.', 'Through the window: a kitchen table covered in jigsaw pieces.'],
                    b: { storeys: 2, wall: 'timber', wallCol: '#f0e8d4', beamCol: '#4a3428', trimCol: '#e8dcc0', roof: 'thatch', roofCol: '#b8985a', chimneys: 1, smoke: true, lit: 0.6, flowers: true, door: { at: 0, col: '#8a3a3a' }, moss: true } },
                E: { name: 'Number 4', lines: ['A dog barks at you from inside, then wags its tail.'],
                    b: { storeys: 2, wall: 'stone', wallCol: '#b0a690', roof: 'slate', roofCol: '#5a6070', lit: 0.5, shutters: '#6a8ab0', door: { at: 1, col: '#3a5a8a' }, chimneys: 1 } },
                I: { name: 'Gus\'s old workshop', lines: ['Gus\'s old workshop, boarded up. Through a gap in the boards: a workbench, a pile of rocket magazines, and a model of the Moon.', 'Painted over the door, faded: "MIND THE GAP BETWEEN HERE AND THE STARS".'],
                    b: { storeys: 2, wall: 'wood', wallCol: '#8a8a80', trimCol: '#c8c0b0', roof: 'shingle', roofCol: '#5a5048', lit: 0, moss: true, door: { at: 0, col: '#4a4038' }, bays: 2, lantern: false, ivy: 'right' } }
            }
        },
        // Ool-Kanar on Proxima b: coral domes and jade walls under a red sun that never sets
        ooli: {
            name: 'Ool-Kanar',
            anchor: { x: 32, y: 24 },     // this tile of the layout sits on the landing site
            palette: { cobble: '#9a6a62', slab: '#c8a490', tile: '#c09088', tile2: '#a8787a', ring: '#c49a84', steps: '#7a5a8a', cliff: '#4a2a3a', moss: '#8a5ac8', boards: '#8a6a8a', grass: '#b0605a', puddle: '#8a4ad8' },
            puddles: 0.24,
            wild: ['tallGrassAlien', 'sprouts'],
            legend: {
                '*': { sprite: 'lampOrb' }, 'T': { sprite: 'treeAlien' }, 'B': { sprite: 'mushroomGlow' }, 'K': { sprite: 'crystals' }, 'x': { sprite: 'pods' },
                'V': { sprite: 'stallMoss', fp: [3, 2], label: 'Browse', lines: ['Moss bread, moss cakes, moss tea and, for the adventurous, plain moss.'] },
                'W': { sprite: 'stallGlow', fp: [3, 2], label: 'Browse', lines: ['Fruit that glows softly. The stallholder says it is "mostly" safe to eat.'] },
                'U': { sprite: 'stallCoral', fp: [3, 2], label: 'Browse', lines: ['Coral-red fruit in neat pyramids. One blinks at you. It was a fruit. You are fairly sure it was a fruit.'] },
                'G': { sprite: 'welcome', fp: [3, 2], plaza: true },
                'Z': { sprite: 'ship', fp: [6, 2], label: 'Look', lines: ['Captain Zorl\'s ship, the Very Patient. It has three legs, six portholes and a dent shaped exactly like a moon.'] },
                '_': { raw: 'landingPad', fp: [3, 1], rug: true }
            },
            ground: [
            ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
            ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
            ',,.......................EEEEEEEEEEEEEE.......................,,',
            ',,.......................EEEEEEEEEEEEEE.......................,,',
            ',,.......................EEEEEEEEEEEEEE.....OOOOO.............,,',
            ',,...........AAAAAAA.....EEEEEEEEEEEEEE.....OOOOO.............,,',
            ',,...HHHHHH..AAAAAAA.....EEEEEEEEEEEEEE.....OOOOO..JJJJJJ.....,,',
            ',,...HHHHHH..AAAAAAA.....EEEEEEEEEEEEEE.....OOOOO..JJJJJJ.....,,',
            ',,...HHHHHH..AAAAAAA.....EEEEEEEEEEEEEE.....OOOOO..JJJJJJ.....,,',
            ',,...HHHHHH..AAAAAAA.....EEEEEEEEEEEEEE.....OOOOO..JJJJJJ.....,,',
            ',,.ssssssssssssssssssssssssssssssssssssssssssssssssssssssssss.,,',
            ',,.ssssssssssssssssssssssssssssssssssssssssssssssssssssssssss.,,',
            ',,######==####################====####################==######,,',
            ',,######==####################====####################==######,,',
            ',,cccccccccccccccccccctttttttttttttttttttttccccccccccccccccccc,,',
            ',,cccccccooooocccccccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cccccooooooooocccccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cccooooooooooooocccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,ccoooooooooooooooccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,ccoooooooooooooooccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cooooooooooooooooocctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cooooooooooooooooocctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cooooooooooooooooocctttttttttttttttttttttccttttttttttttttttc,,',
            ',,ccoooooooooooooooccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,ccoooooooooooooooccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cccooooooooooooocccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cccccooooooooocccccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cccccccooooocccccccctttttttttttttttttttttccttttttttttttttttc,,',
            ',,cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc,,',
            ',,cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc,,',
            ',,ssssssssssssssssssccssssssssssssssssssssccssssssssssssssssss,,',
            ',,BBBBBCCCCCDDDDDFFFccGGGGGGIIIIKKKKKKLLLLccMMMMMMNNNNNPPPPPPP,,',
            ',,BBBBBCCCCCDDDDDFFFccGGGGGGIIIIKKKKKKLLLLccMMMMMMNNNNNPPPPPPP,,',
            ',,BBBBBCCCCCDDDDDFFFccGGGGGGIIIIKKKKKKLLLLccMMMMMMNNNNNPPPPPPP,,',
            ',,BBBBBCCCCCDDDDDFFFccGGGGGGIIIIKKKKKKLLLLccMMMMMMNNNNNPPPPPPP,,',
            ',,cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc,,',
            ',,cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc,,',
            ',,QQQQQQRRRRRSSSSSSSccTTTTTUUUUUUVVVVWWWWWccXXXXXYYYYYYYZZZZZZ,,',
            ',,QQQQQQRRRRRSSSSSSSccTTTTTUUUUUUVVVVWWWWWccXXXXXYYYYYYYZZZZZZ,,',
            ',,QQQQQQRRRRRSSSSSSSccTTTTTUUUUUUVVVVWWWWWccXXXXXYYYYYYYZZZZZZ,,',
            ',,QQQQQQRRRRRSSSSSSSccTTTTTUUUUUUVVVVWWWWWccXXXXXYYYYYYYZZZZZZ,,',
            ',,cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc,,',
            ',,cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc,,',
            ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,'
            ],
            things: [
            '.....B..............T...........................................',
            '............................................T.............K.....',
            '................................................................',
            '...........K.............................T........K...........B.',
            '.....................T..........................................',
            '...T.......................................................T....',
            'T...............................................................',
            '................................................................',
            '.......................B................B.......................',
            '................................................................',
            '....*.......*...bb....*..................*....bb..*........*...T',
            '...........................B........B...........................',
            '................................................................',
            '................................................................',
            '.B..........*.......................................*...........',
            '...................T...*..x..............*..................B...',
            '...B....................xx..........ZZZZZZ......................',
            '....................................ZZZZZZ....VVV.WWW.UUU.....B.',
            '.....bb........bb.............................VVV.WWW.UUU.......',
            '...............................___...4..........................',
            '.T........GGG...............................*...................',
            '..........GGG...................................................',
            '..............................................WWW.UUU.VVV.......',
            '..............................................WWW.UUU.VVV.......',
            '.....bb........3.......................xx.....................T.',
            '........................................x...........1.....xx....',
            '...................B...*K................*...K..............*...',
            '...T............................................................',
            '.K..............................................................',
            '........................2.......................................',
            '......*.....B.....*.......*....x.....*.........*....K.....*.....',
            '..............................................................K.',
            '................................................................',
            'T...............................................................',
            '................................................................',
            '................................................................',
            '................................................................',
            '................................................................',
            '...............................................................T',
            '................................................................',
            'B...............................................................',
            '................................................................',
            '..........*.....B.............*.........K.........*......x......',
            '..........T..............K....T.........B...........T...........'
            ],
            lots: (function () {
                // Houses in the Ool style: round windows under a coral, jade or violet dome
                var walls = ['#5ab0a0', '#d8b890', '#c8a0d8', '#7ac8b8', '#e8c8a8', '#9ac0d8', '#d89a8a'], roofs = ['#e0706a', '#3a8a7a', '#7a4ac8', '#e0a050', '#c8506a'];
                var lines = SC.data.civs.ooli.houseLines;
                function house(i, extra) {
                    var b = { storeys: 2, wall: i % 3 ? 'plaster' : 'stone', wallCol: walls[i % walls.length], trimCol: i % 2 ? '#f2e8d0' : '#6a4a9a', roof: i % 4 === 3 ? 'slate' : 'tile', roofCol: roofs[(i * 3) % roofs.length],
                        roofStyle: i % 5 === 4 ? 'flat' : 'dome', win: 'round', lit: 0.6, door: { at: i % 2, col: ['#6a4a9a', '#3a6a8a', '#8a3a4a'][i % 3] }, lantern: i % 3 !== 1, pipe: i % 4 === 1 ? 'right' : undefined, roofExtra: [8, 14, 4, 18][i % 4] };
                    for (var k in extra || {}) b[k] = extra[k];
                    return { name: null, lines: [lines[i % lines.length]], b: b };
                }
                var L = {};
                'BCDFHIJLNPQRSTVWXYZ'.split('').forEach(function (ch, i) { L[ch] = house(i); });
                L.F.b.vsign = { text: 'OOL', alien: true, col: '#2a4a5a', textCol: '#ffd060' }; L.F.b.roofExtra = 20;
                L.E = { id: 'palace', b: { storeys: 2, floorH: [30, 28], wall: 'stone', wallCol: '#4aa890', trimCol: '#f2c14e', roof: 'tile', roofCol: '#3a8a7a', roofStyle: 'dome', win: 'round', eye: true, lit: 0.6, door: { at: 3, double: true, col: '#6a4a9a' }, bays: 7, extraTop: 10 } };
                L.A = { name: 'The Archive', lines: ['The Archive of the Red Sun. Every visitor in four hundred years is written down here. There are eleven entries. You are the twelfth.'],
                    b: { storeys: 2, wall: 'stone', wallCol: '#c8a0d8', trimCol: '#f2c14e', roof: 'tile', roofCol: '#7a4ac8', roofStyle: 'dome', win: 'round', lit: 0.8, door: { at: 1, col: '#3a2a6a' }, hang: { icon: 'book', bg: '#f2e8d0' }, sign: { text: 'ARCHIVE', alien: true, col: '#3a2a6a', textCol: '#7af0d0' } } };
                L.O = { name: 'The Star Tower', lines: ['A tall tower with a telescope poking out of the top. It is pointed at Sol. Someone has drawn a little smiley face on the lens cap.'],
                    b: { storeys: 3, floorH: [22, 20, 20], wall: 'plaster', wallCol: '#9ac0d8', trimCol: '#f2e8d0', roof: 'slate', roofCol: '#3a4a7a', roofStyle: 'dome', win: 'round', lit: 0.7, dish: 'right', roofExtra: 10, door: { at: 1, col: '#2a3a6a' } } };
                L.G = { name: 'Teeb\'s moss bakery', lines: ['A bakery that smells of warm moss. That turns out to be a good smell.'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#e8c8a8', trimCol: '#3a8a5a', roof: 'tile', roofCol: '#3a8a5a', roofStyle: 'dome', win: 'round', shop: { goods: 'bread', frame: '#3a6a4a' }, sign: { text: 'MOSS BREAD', alien: true, col: '#2a4a3a', textCol: '#a8f8b8' }, awning: { col: '#3a8a5a', stripe: '#f2e8d0' }, lit: 0.8 } };
                L.K = { name: 'Kib\'s Exotic Emporium', lines: ['Kib\'s Exotic Emporium. "BEST PRICES THIS SIDE OF THE RED SUN", in seven languages. Kib is out at the market, shouting the same thing.'],
                    b: { storeys: 2, wall: 'stone', wallCol: '#d8b890', trimCol: '#6a4a9a', roof: 'tile', roofCol: '#e0706a', roofStyle: 'dome', win: 'round', shop: { goods: 'jars' }, sign: { text: 'EMPORIUM', alien: true, col: '#4a2a6a', textCol: '#7af0d0' }, awning: { col: '#7a4ac8', stripe: '#f0d8ff' }, lit: 0.7, ac: 'left' } };
                L.M = { name: 'The Glow-Tea House', lines: ['A tea house. The tea glows. So, after a cup, do you.'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#7ac8b8', trimCol: '#f2e8d0', roof: 'tile', roofCol: '#c8506a', roofStyle: 'dome', win: 'round', shop: { goods: 'jars', frame: '#6a3a5a' }, sign: { text: 'GLOW TEA', alien: true, col: '#5a2a4a', textCol: '#ffd060' }, awning: { col: '#c8506a', stripe: '#fff0e0' }, lit: 0.8 } };
                L.U = { name: 'The Red Sun Rest', lines: ['An inn for travellers. The sign on the door says "VACANCIES: ALWAYS". Nobody ever comes. Until now.'],
                    b: { storeys: 3, floorH: [22, 20, 20], wall: 'stone', wallCol: '#d89a8a', trimCol: '#f2e8d0', roof: 'tile', roofCol: '#e0a050', roofStyle: 'dome', win: 'round', lit: 0.8, door: { at: 1, double: true, col: '#6a3a3a' }, hang: { icon: 'star' }, balcony: { at: 0 } } };
                return L;
            }())
        }
    };
}(SC));
