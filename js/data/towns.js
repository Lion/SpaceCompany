/*
 * Hand-made towns. Each is drawn as two layers of text, the same size:
 *
 *   ground: what the ground is, one character per tile
 *     ~ water (space, on a planet)   : sand   . grass   , wild grass (tufts and flowers grow here)
 *     c street paving   s square paving (in the town's square colour)   d dirt path   f farmland
 *     # a bank (the edge of a terrace: you see its face from the south)   = steps up a bank
 *     w boards (a jetty, a bridge, a boardwalk; over water or space too)
 *     A-Z a building's lot: one rectangle per letter, described in lots
 *     ^ an archway through the building whose lot it's in (walk under it)
 *     (space) leave the countryside as it is, so the town's edge blends in
 *
 *   things: what stands on it ('.' for nothing): from townThings below, or the
 *     town's own legend, and 1-9 for the town's people with jobs (civ.givers, in order).
 *     Things wider than a tile are written out across their width: 'bb' is one bench.
 *
 * (Hartley isn't here: it's part of the valley, in data/valley.js.)
 *
 * Buildings and props name their sprites, which are drawn in tools/pixel/art (worlds.py). Every lot has a building of its own.
 * The town's top left sits on map tile `at`.
 */
(function (SC) {
    'use strict';

    // Things every town can use: sprite, footprint (fp), and whether you can walk through (pass)
    SC.data.townThings = {
        '*': { sprite: 'lampPost' },
        'b': { sprite: 'bench', fp: [2, 1] },
        'x': { sprite: 'crate' },
        'r': { sprite: 'barrels', fp: [3, 1] },
        'T': { variants: ['tree0', 'tree1', 'tree3', 'tree0', 'tree4'] },
        'P': { sprite: 'tree2' },
        'B': { variants: ['bush', 'bushBerry'] },
        'F': { variants: ['flowersA', 'flowersB', 'sunflowers', 'flowersC'], pass: true },
        'g': { sprite: 'tuft', pass: true },
        'k': { sprite: 'stump' },
        'o': { variants: ['stones', 'rockDone'] },
        'u': { sprite: 'potPlant' },
        'f': { sprite: 'fence' }, 'l': { sprite: 'fenceV' }, 'h': { sprite: 'hedge' },
        'q': { sprite: 'cabbage' }, 'Q': { sprite: 'wheat' }, 'j': { sprite: 'carrots' },
        'y': { sprite: 'hay' }, 'm': { sprite: 'moorPost' },
        'N': { sprite: 'nets', fp: [2, 1] },
        'c': { sprite: 'campfire', fp: [2, 1] },
        'S': { sprite: 'shack', fp: [2, 1] },
        'd': { sprite: 'dish' }
    };

    SC.data.towns = {
        ooli: {
            name: 'Ool-Kanar',
            at: { x: 23, y: 21 },
            square: { a: '#b48a8a', b: '#aa8080', line: '#7a5056', fleck: '#c8a0a0' },
            palette: { cliff: ['#2a1a30', '#4a2a48', '#6a3e5e', '#8a5a78'], lip: ['#6a2a5a', '#9a4a8a', '#c87ab8'], boards: ['#2a2040', '#4a3a6a', '#6a5a8a', '#8a7aa8'], soil: ['#4a2a2a', '#7a4a3a'] },
            wild: [],
            legend: {
                '*': { sprite: 'orb', glow: true },
                'T': { sprite: 'tree_ooli' },
                'p': { sprite: 'pods' },
                'g': { sprite: 'mossTuft', pass: true },
                'B': { variants: ['mossBall', 'fernO'] },
                'V': { sprite: 'stall_moss', fp: [4, 1], label: 'Browse', lines: ['Moss bread, moss cakes, moss tea and, for the adventurous, plain moss.'] },
                'W': { sprite: 'stall_glow', fp: [4, 1], label: 'Browse', lines: ['Fruit that glows softly. The stallholder says it is "mostly" safe to eat.'] },
                'U': { sprite: 'stall_coral', fp: [4, 1], label: 'Browse', lines: ['Coral-red fruit in neat pyramids. One blinks at you. It was a fruit. You are fairly sure it was a fruit.'] },
                'G': { sprite: 'fountain_ooli', fp: [2, 1], plaza: true },
                'z': { sprite: 'zorlShip', fp: [2, 1], label: 'Look', lines: ['Captain Zorl\'s ship, the Very Patient. It has a dent shaped exactly like a moon.'] },
                '_': { sprite: 'landingPad', fp: [3, 1], rug: true },
                'i': { sprite: 'signpost', label: 'Read', lines: ['"WELCOME TO OOL-KANAR." Below, in what looks like freshly painted letters: "VISITORS FROM SOL: THIS WAY."'] },
                'Z': { sprite: 'chest', kind: 'cache', loot: { exotic: 6, titanium: 60, gold: 20 } },
                '?': { sprite: 'edgeSign', kind: 'lore', id: 'edge', name: 'The edge of the chasm',
                    lines: ['You lean over the edge. Far below, through a gap in the planet, there are stars.', 'A small sign, in seven languages: "PLEASE DO NOT DROP THINGS. THEY DO NOT COME BACK."'] },
                '!': { sprite: 'oldStone', kind: 'lore', id: 'oldStone', name: 'The oldest stone', reward: { exotic: 3 },
                    lines: ['A stone in the ruins, worn smooth by four hundred years of hands.', 'Carved on it: a big red sun, a little yellow one, and an arrow between them. Someone was expecting you.'] },
                '$': { sprite: 'wishTree', kind: 'lore', id: 'wishTree', name: 'The wishing tree',
                    lines: ['A coral tree hung with little tags. Each one is a wish. Most are about moss bread.', 'One, in very careful writing, says: "I hope the yellow star people come back."'] }
            },
            ground: [
            // BEGIN ooli ground
            '                                                                                ',
            '                                                                                ',
            '   ,,,,#............................ssssssss.............................#,,,   ',
            '   ,,,,#............................ssssssss.............................#,,,   ',
            '   ,,,,#....dd......................ssssssss.................dd..........#,,,   ',
            '   ,,,,#....dd......................ssssssss.................dd..........#,,,   ',
            '   ,,,,#....dd........................EEEE...................dd..........#,,,   ',
            '   ,,,,#....dd.BBB..CCC.......AAA.....EEEE.....OOO........PPPddQQQ.......#,,,   ',
            '   ,,,,#....dd.BBB..CCC.......AAA.....EEEE.....OOO........PPPddQQQ.......#,,,   ',
            '   ,,,,#....dd.BBB..CCC.......AAA.....EEEE.....OOO........PPPddQQQ.......#,,,   ',
            '   ,,,,#....ddddddddddddddsssssssssssssssssssssssssssssdddddddddddddddd..#,,,   ',
            '   ,,,,#....ddddddddddddddsssssssssssssssssssssssssssssdddddddddddddddd..#,,,   ',
            '   ....#####==########################====########################==######...   ',
            '   ....#####==########################====########################==######...   ',
            '   ......TTT.MMM...DDD......FFF.......cccc.....HHH...KKK..III........JJJ.....   ',
            '   ......TTT.MMM...DDD......FFF.......cccc.....HHH...KKK..III........JJJ.....   ',
            '   ......TTT.MMM...DDD......FFF.......cccc.....HHH...KKK..III........JJJ.....   ',
            '   .......ssssssssssssss......sssssssssssssssssssss..ssssssssssssssssssssss..   ',
            '   UUU...ssssssssssssssss.....sssssssssssssssssssss..ssssssssssssssssssssss..   ',
            '   UUU...ssssssssssssssss.....sssssssssssssssssssss..ssssssssssssssssssssss..   ',
            '   UUU...ssssssssssssssss.....sssssssssssssssssssss..ssssssssssssssssssssss..   ',
            '   ccccccssssssssssssssss.....sssssssssssssssssssss..ssssssssssssssssssssss..   ',
            '   cccccc.ssssssssssssss......sssssssssssssssssssss..ssssssssssssssssssssss..   ',
            '   cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc   ',
            '   cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc   ',
            '   ..........................................................................   ',
            '   ..........................................................................   ',
            '   ..  .######ww#######################www######################ww#######.  .   ',
            '   ..  .######ww#######################www######################ww#######.  .   ',
            '   ..  ~~~~~~~ww~~~~~~~~~~~~~~~~~~~~~~~www~~~~~~~~~~~~~~~~~~~~~~ww~~~~~~~~  .   ',
            '   ..  ~~~~~~~ww~~~~~~~~~~~~~~~~~~~~~~~www~~~~~~~~~~~~~~~~~~~~~~ww~~~~~~~~  .   ',
            '   ..  ~~~~~~~ww~~~~~~~~~~~~~~~~~~~~~~~www~~~~~~~~~~~~~~~~~~~~~~ww~~~~~~~~  .   ',
            '   ..LLL.NN....cc.RRR.SS..VVV..........ddd..ddddddddddddddddddddddddddd......   ',
            '   ..LLL.NN....cc.RRR.SS..VVV..........ddd.....fffffffff........dd..fffff....   ',
            '   ..LLL.NN....cc.RRR.SS..VVV..........ddd.....fffffffff........dd..fffff....   ',
            '   ccccccccccccccccccccccccccccccdddd..ddd.....fffffffff........dd..fffff....   ',
            '   ccccccccccccccccccccccccccccccdddd..ddd.....fffffffff........dd..fffff....   ',
            '   ,,...........cc...............dddd..ddd......................dd...........   ',
            '   ,,.WWW..XXX..cc..YYY..ZZ...GGGGGG.dddddddddddddddddddddddddddddddddddd....   ',
            '   ,,.WWW..XXX..cc..YYY..ZZ...GGGGGG.................dd......................   ',
            '   ,,.WWW..XXX..cc..YYY..ZZ...GGGGGG........fffffffffdd.fffffffffff..........   ',
            '   ,cccccccccccccccccccccccccccccccccc......fffffffffdd.fffffffffff..........   ',
            '   ,cccccccccccccccccccccccccccccccccc......fffffffffdd.fffffffffff..........   ',
            '                                                                                '
            // END ooli ground
            ],
            things: [
            // BEGIN ooli things
            '................................................................................',
            '................................................................................',
            '.....................................B....B.............................Z.......',
            '........ZT.............................g........................................',
            '..................$....B...........T........T.......T.............p.............',
            '.............T............T.............g.......................g...B...........',
            '...........g............................................T.......................',
            '........................p.......................................................',
            '..........B...........................................................T.........',
            '....................................*......*....................................',
            '...........................*.........................*..........................',
            '.................................bb..........bb.................................',
            '................................................................................',
            '................................................................................',
            '...................................T............................T...............',
            '...B.....................T.......B..........T......................T............',
            '.......T...........................................g..........xx................',
            '............2..................xx.*...........*..x....1................rrr......',
            '.......x..*............*...T...........___..zz.......*....................*.....',
            '................GG............................4........VVVV..WWWW..UUUU.........',
            '...........bb.......bb............................x.............................',
            '..........*.......3....*..........*...........*...........WWWW...VVVV...........',
            '.....................................i..........................................',
            '................................................................................',
            '................................................................................',
            '............*.....*...T....g.........*.....*............T....*......*...........',
            '....T.....................?...T...................B.............................',
            '................................................................................',
            '................................................................................',
            '................................................................................',
            '................................................................................',
            '................................................................................',
            '............T...........T.......................................................',
            '...........B.................g............*....ppppppppp.....T......ppppp.......',
            '..............*..*........................................T.......*.......T.....',
            '...............................................ppppppppp............ppppp.......',
            '..........................................T.....................................',
            '...................T...g...T.B.......T......rrr.......................x.........',
            '..........T.....................................................................',
            '...............B.....................Z..........................................',
            '....*.............*..........o......!.......ppppppppp...ppppppppppp........Z....',
            '......................................T..................................B......',
            '............................................ppppppppp...ppppppppppp.............',
            '................................................................................'
            // END ooli things
            ],
            lots: {
                E: { sprite: 'o_eye', id: 'palace' },
                A: { sprite: 'o_archive', name: 'The Archive', lines: ['The Archive of the Red Sun. Every visitor in four hundred years is written down here. There are eleven entries. You are the twelfth.'] },
                O: { sprite: 'o_startower', name: 'The Star Tower', lines: ['A tall round tower with a telescope on top. It is pointed at Sol. Someone has drawn a little smiley face on the lens cap.'] },
                T: { sprite: 'o_bakery', name: 'Teeb\'s moss bakery', lines: ['A bakery that smells of warm moss. That turns out to be a good smell.'] },
                M: { sprite: 'o_tea', name: 'The Glow-Tea House', lines: ['A tea house. The tea glows. So, after a cup, do you.'] },
                K: { sprite: 'o_emporium', name: 'Kib\'s Exotic Emporium', lines: ['Kib\'s Exotic Emporium. "BEST PRICES THIS SIDE OF THE RED SUN", in seven languages. Kib is out at the market, shouting the same thing.'] },
                U: { sprite: 'o_inn', name: 'The Red Sun Rest', lines: ['An inn for travellers. The sign on the door says "VACANCIES: ALWAYS". Nobody ever comes. Until now.'] },
                F: { sprite: 'o_customs', name: 'The customs house', lines: ['The customs house. The customs officer stamps your hand with a little smiling eye. That is all the customs there are.'] },
                H: { sprite: 'o_hangar', name: 'The hangar', lines: ['A hangar for small ships. It is full of spare parts for Zorl\'s ship, which is the only ship.'] },
                B: { sprite: 'o_houseA' }, C: { sprite: 'o_houseB' }, D: { sprite: 'o_houseC' }, I: { sprite: 'o_houseA2' }, J: { sprite: 'o_houseB2' },
                P: { sprite: 'o_towerA' }, Q: { sprite: 'o_houseC2' },
                L: { sprite: 'o_towerB' }, N: { sprite: 'o_domeA' }, R: { sprite: 'o_domeB' }, S: { sprite: 'o_domeA2' }, V: { sprite: 'o_towerA2' },
                W: { sprite: 'o_domeC' }, X: { sprite: 'o_towerB2' }, Y: { sprite: 'o_houseA3' }, Z: { sprite: 'o_domeA3' },
                G: { sprite: 'o_ruins', id: 'ruins', name: 'The ruins of the old city', lines: ['The old city, from before the Ooli moved down from the Rim. The walls are covered in coral moss and children\'s drawings of rockets.'] },
            }
        }

    };
}(SC));
