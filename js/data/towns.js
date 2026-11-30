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
        'S': { sprite: 'statue', fp: [2, 1], label: 'Look', lines: ['A statue of a woman in a flying helmet, gazing at the sky. "ADA HARTLEY, 1891-1970. SHE TRIED."', 'Under it, newer: "SO WILL WE".'] },
        'G': { sprite: 'fountain', fp: [3, 2], plaza: true }
    };

    SC.data.towns = {
        hartley: {
            name: 'Hartley',
            // Ground colours: cobbles, slabs, tiles, the ringed plaza, steps, cliff earth, moss
            palette: { cobble: '#8e8676', slab: '#c2b6a0', tile: '#c8a888', tile2: '#b89878', ring: '#a89c88', steps: '#9a6a42', cliff: '#5e4434', moss: '#6f8a3a', boards: '#a07a50' },
            puddles: 0.35,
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
            '......................................................',
            '............................T.......SS..6...ww...XX.T.',
            '..y....1.CCCu..F.u.F...i.....LL..*.................*..',
            '..fyfffff.............................................'
            ],
            lots: {
                S: { name: 'Hartley Primary', lines: ['Hartley Primary School. Every window has a painting of a rocket in it.', 'One of them is labelled "MRS. OKAFOR GOING TO MARS". She is smiling in it.'],
                    b: { storeys: 2, wall: 'brick', wallCol: '#a8503e', trimCol: '#f2ead8', roof: 'slate', roofCol: '#4a5a72', sign: { text: 'SCHOOL', col: '#2a4a6a' }, win: 'tall', lit: 0.4, chimneys: 1, door: { at: 1, col: '#3a6a9a' }, pipe: 'right', dish: 'left' } },
                H: { id: 'palace', civ: 'palace', lines: null,
                    b: { storeys: 2, floorH: [30, 28], wall: 'stone', wallCol: '#b8ae98', trimCol: '#f2ead8', roof: 'slate', roofCol: '#3e5a62', roofStyle: 'mansard', win: 'tall', clock: true, cupola: true, dormers: 3, chimneys: 2,
                        door: { at: 2, double: true, col: '#5a2a2a' }, bays: 5, lit: 0.5, extraTop: 8, sign: { text: 'HARTLEY HALL', col: '#2a3a4a' }, flowers: true } },
                N: { name: 'Old Ned\'s cottage', lines: ['Old Ned\'s cottage. The roses round the door are older than Ned. Nearly.'],
                    b: { storeys: 1, wall: 'stone', wallCol: '#a09888', roof: 'thatch', roofCol: '#c0a060', chimneys: 1, smoke: true, lit: 0.8, flowers: true, moss: true, door: { at: 1, col: '#4a6a3a' }, ivy: 'left' } },
                O: { name: 'The Space Club', lines: ['A tall old house with a satellite dish bolted to the roof. A sign: "HARTLEY SPACE CLUB - THURSDAYS - ALL WELCOME".', 'Pinned to the door: a child\'s drawing of you, in a spacesuit, waving.'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#e8e2d4', trimCol: '#3a4a6a', roof: 'slate', roofCol: '#3a4a6a', roofStyle: 'front', lit: 0.7, dish: 'right', door: { at: 1, col: '#2a3a6a' }, hang: { icon: 'rocket', bg: '#1a2448' }, shutters: '#3a4a6a' } },
                L: { name: 'Hartley Light', prop: 'lighthouse', lines: ['Hartley Light. It hasn\'t warned a ship in years, but the keeper still lights it every night.', 'Gus used to say it was the only thing in Hartley that looked up.'] },
                T: { name: 'The tea house', lines: ['The tea house. A sign says "PIES - TEA - GOSSIP".', 'Somebody is baking. It smells wonderful.'],
                    b: { storeys: 3, floorH: [22, 20, 20], wall: 'brick', wallCol: '#b0503e', trimCol: '#f0e6d0', roof: 'tile', roofCol: '#46627e', chimneys: 1, smoke: true, lit: 0.7, flowers: true, door: { at: 1, col: '#2a5a4a' }, sign: { text: 'TEA ROOM', col: '#2a4a3a' }, hang: { icon: 'cup' }, pipe: 'right' } },
                P: { name: 'The Rocket & Anchor', lines: ['The Rocket & Anchor. It used to be just The Anchor. They repainted the sign the week you moved in.', 'An archway runs under it to the back lane.'],
                    b: { storeys: 2, wall: 'timber', wallCol: '#ece2c8', beamCol: '#3e2c22', trimCol: '#e8dcc0', roof: 'shingle', roofCol: '#6a4a3e', roofExtra: 14, lit: 0.8, door: { at: 3, col: '#5a2a2a' }, bays: 4, hang: { icon: 'mug', side: 'left' }, chimneys: 1, moss: true } },
                B: { name: 'The bakery', lines: ['Hartley Bakery. "ROCKET ROLLS: NEW! (They are ordinary rolls. Shaped like rockets.)"'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#e8c8cc', trimCol: '#ffffff', roof: 'tile', roofCol: '#c0603a', roofStyle: 'flat', roofExtra: 0, shop: { goods: 'bread' }, sign: { text: 'BAKERY', col: '#6a3a2a' }, awning: { col: '#c8483a' }, lit: 0.7 } },
                G: { name: 'Mo\'s General Store', lines: ['Mo\'s General Store. Hammers, string, tea, nails, more tea, and a whole shelf of "SPACE SNACKS" that appeared last week.'],
                    b: { storeys: 2, wall: 'plaster', wallCol: '#d8b48a', trimCol: '#f2ead8', roof: 'slate', roofCol: '#5a6478', shop: { goods: 'jars' }, sign: { text: 'MO\'S GENERAL STORE', col: '#2a3a5a' }, awning: { col: '#3a7a5a' }, dormers: 2, lit: 0.6, ac: 'right' } },
                F: { name: 'Bram\'s forge', lines: ['Bram\'s forge. The heat hits you from the doorway. So does the noise.'],
                    b: { storeys: 2, wall: 'brick', wallCol: '#7a4a3e', trimCol: '#c8b8a0', roof: 'metal', roofCol: '#3a7a5a', roofExtra: 18, lit: 0.6, chimneys: 1, chimneyAt: 0.3, smoke: true, door: { at: 1, double: true, col: '#2a2a2a' }, hang: { icon: 'anvil', side: 'left' }, lantern: false } },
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
        }
    };
}(SC));
