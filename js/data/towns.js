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
 * Buildings and props are pack sprites (see assets/CREDITS.md); a lot names its
 * sprite and can turn its roof another colour (roof: degrees round the colour wheel).
 * A few things the packs don't have are drawn in art/town.js ('tp_<name>').
 * '@name' is a pack sprite in the town's civilisation colours (CIV_ART).
 * The town's top left sits on map tile `at`.
 */
(function (SC) {
    'use strict';

    // Things every town can use: sprite, footprint (fp), and whether you can walk through (pass)
    SC.data.townThings = {
        '*': { sprite: 'lampPost' },
        'b': { sprite: 'bench', fp: [2, 1] },
        'x': { sprite: 'crate' },
        'r': { sprite: '@bBarrels', fp: [3, 1] },
        'T': { variants: ['tp_tree#0', 'tp_tree#1'] },
        'P': { sprite: 'tp_tree#2' },
        'B': { sprite: 'tp_deco#2' },
        'F': { variants: ['tp_deco#0', 'tp_deco#1'], pass: true },
        'g': { sprite: 'tp_deco#3', pass: true },
        'k': { sprite: 'stump' },
        'o': { variants: ['rockDone', 'crystalDone'] },
        'u': { sprite: 'nPlant' },
        'f': { sprite: 'tp_fence' }, 'l': { sprite: 'tp_fenceV' }, 'h': { sprite: 'tp_hedge' },
        'q': { sprite: 'tp_cabbage' }, 'Q': { sprite: 'tp_wheat' }, 'j': { sprite: 'tp_carrots' },
        'y': { sprite: 'tp_hay' }, 'm': { sprite: 'tp_post' },
        'N': { sprite: 'tp_nets', fp: [2, 1] },
        'c': { sprite: 'campfire', fp: [2, 1] },
        'S': { sprite: 'shack', fp: [2, 1] },
        'd': { sprite: 'dish' }
    };

    SC.data.towns = {
        /*
         * Hartley: a fishing village that climbs the hill above a cove.
         *   The high terrace: Hartley Hall on the civic square, the school, the Space Club,
         *     Old Ned's cottage at the quiet west end, and Hartley Light out on the headland.
         *   The middle terrace: the market square under the Hall steps, the high street
         *     west (tea room, bakery, post office) and east (Bram's forge), back alleys,
         *     and Gus's old workshop in its overgrown yard.
         *   Down by the water: the harbour on the cove, with the jetty, the boats and the Rocket & Anchor.
         *   The bottom of the hill: a lane of cottages with back gardens, the village green with
         *     its pond and bridge, and the allotments by Farmer Tom's barn. The track to the farm leaves from the green.
         */
        hartley: {
            name: 'Hartley',
            at: { x: 14, y: 0 },
            square: { a: '#cbbd9e', b: '#c2b393', line: '#9a8a6a', fleck: '#dccfb2' },
            wild: ['tp_deco#3', 'tp_deco#3', 'tp_deco#2', 'tp_deco#0', 'tp_deco#1'],
            legend: {
                'V': { sprite: 'tb_hartley_bAwning~100', fp: [4, 1], label: 'Browse', lines: ['Tomatoes, cabbages, carrots and something purple that the sign calls "space aubergine". It is an aubergine.'] },
                'J': { sprite: 'tb_hartley_bAwning~190', fp: [4, 1], label: 'Browse', lines: ['This morning\'s catch on ice. A mackerel stares at you reproachfully.'] },
                'A': { sprite: 'tb_hartley_bAwning~0', fp: [4, 1], label: 'Browse', lines: ['Loaves, buns and a cheese the size of a cartwheel. A card says "ROCKET ROLLS - NEW!"'] },
                'W': { sprite: 'tb_hartley_bAwning~300~0.5', fp: [4, 1], label: 'Browse', lines: ['Buckets of flowers. A bunch of sunflowers is labelled "for the launch".'] },
                'U': { sprite: 'tb_hartley_bAwning~20~0.9', fp: [4, 1], label: 'Browse', lines: ['Fish and chips, wrapped in yesterday\'s paper. The headline: "LOCAL HEIR BUILDS ROCKET".'] },
                'w': { sprite: 'well', fp: [2, 1], label: 'Look', lines: ['The market well. A bucket, a rope, and at the bottom, a good many wishes in coins.'] },
                'G': { sprite: 'fountain_hartley', fp: [2, 1], plaza: true },
                'D': { sprite: 'tp_boat', fp: [3, 1], label: 'Look', lines: ['A little blue fishing boat, pulled up on the sand. Painted on the side: "GUS".', 'Of course he had a boat.'] },
                'Y': { sprite: 'tp_boat', fp: [3, 1], label: 'Look', lines: ['The Mabel, a fishing boat bobbing at the end of the jetty. Her nets smell of the sea and, faintly, of chips.'] },
                'i': { sprite: 'signpost', label: 'Read', lines: ['"HARTLEY. Please drive carefully." Someone has added: "and launch carefully". An arrow points south: "GUS\'S FARM".'] },
                'n': { sprite: 'signpost', label: 'Read', lines: ['A notice board. "SPACE CLUB - THURSDAYS". "LOST: ONE CAT, ORANGE, ROUND". "FOR SALE: TELESCOPE, SLIGHTLY POINTED".'] },
                'I': { sprite: 'signpost', label: 'Read', lines: ['"HARBOUR. Mind the nets." Underneath, in chalk: "AND THE GULLS".'] },
                'v': { sprite: 'telescope', label: 'Look', lines: ['A coin-operated telescope pointed out to sea. Somebody has turned it to point straight up.'] },
                's': { sprite: 'tp_scarecrow', label: 'Look', lines: ['A scarecrow in a flying helmet. Farmer Tom says it\'s "a tribute". The crows don\'t seem to mind.'] },
                'Z': { sprite: 'chest', kind: 'cache', loot: { metal: 20, wood: 20, gem: 5 } },
                '?': { sprite: 'tp_deco#2', kind: 'lore', id: 'bottle', name: 'A message in a bottle', reward: { gem: 4 },
                    lines: ['Wedged in the rocks at the end of the spit: a bottle with a rolled-up note inside.', '"To whoever finds this: I am going to the stars one day. Signed, Gus, aged nine."', 'There\'s a little gem in the bottom of the bottle.'] },
                '!': { sprite: 'bench', fp: [2, 1], kind: 'lore', id: 'gusBench', name: 'A bench with a view',
                    lines: ['A bench on the edge of the hill, looking out over the cove. A brass plate: "FOR GUS, WHO ALWAYS LOOKED UP".', 'From here you can see the whole valley, and your farm, and the sky above it.'] },
                '%': { sprite: 'rockDone', kind: 'lore', id: 'initials', name: 'A carved stone', reward: { wood: 15 },
                    lines: ['An old stone at the end of the lane, carved with a heart: "G + M".', 'Gus and Mabel. Someone has left a little bunch of wild flowers on it.'] },
                '$': { sprite: 'tp_deco#2', kind: 'lore', id: 'lightKeeper', name: 'The keeper\'s logbook',
                    lines: ['A logbook left on the step of the lighthouse. The last page: "Light lit. Sea calm. Gus\'s rocket went up over the farm again. Missed. Again. Good lad."'] }
            },
            ground: [
            // BEGIN hartley ground
            '~~~~~~~~~~~~~~~~~~~~:::~~~~~~~~~~~:::::::::::::::::~~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~~~::::~~~~~~~~~:::::::::::::::::::~~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~~~~~::::::~~~~~~~:::::::::::::::::::::~~~~~~~~~~~~~',
            '~~~~~~~~~~~~~~~::::::::::::::::::::::::::::::::::::::::~~~~~~~~~~~',
            '~~~~~~:::~~~:::,,,....,,,,,,,,,......,,,,,,,,........::~~~~~~~~~~~',
            '~~~~~~:::~~~::.,,,..............HHHH.........KKK..LL...,,::~~~~~~~',
            '~wwww~:.:~~~::....NNN.....SSS...HHHH...OOO...KKK..LL...,,::~~~~~~~',
            '~~w~~~:.:~~~::....NNN.....SSS...HHHH...OOO...KKKddddd..,,::~~~~~~~',
            '~~w~~~:.:~~~::....NNN.....SSS...HHHH...OOO......ddddddd,,::~~~~~~~',
            '~~w~~~:.:~~~::.dddddddddsssssssssssssssssssssdddddddddd,,..:::~~~~',
            '~~w~~~:.:~~~::..........sssssssssssssssssssss.#######==####:::~~~~',
            '~~w~~~:.:~~~::################sssssssssssssss.#######==####:::~~~~',
            '~~w~~~:::~~~::###################===##########dddddddddddddddd#~~~',
            '::::::::::::::#dddddddddddGGGs###===##########FFF.EEE.MMM.III,#::~',
            '::::::::::::::#TTTdBBBdQQQGGGsssssssssssssssssFFF.EEE.MMM.III,#::~',
            '.PPP:UUU::VVV:#TTTdBBBdQQQGGGsssssssssssssssssFFF.EEE.MMM.III,#::~',
            '.PPP:UUU::VVV:#TTTdBBBdQQQssssssssssssssssssssccccccccccc.,,,,#::~',
            '.PPP:UUU::VVV:#cccccccccccssssssssssssssssssssccccccccccc.,,,,#:..',
            'cccccccccccccc#cccccccccccssssssssssssssss.............ccc,,,,#:..',
            'cccccccccccccc#.cc........ssssssssssssssss.............ccc,,,,#:..',
            ':::::::::ccc::#.cc..........ssssssssssssss.............ccc,,,,#:..',
            ':::::::::ccc::#.cc..........sA^^^Assssssssssss###########==####,, ',
            ':::::::::ccc::##==############ccc########################==####,, ',
            ':::::::::ccc::##==############ccc#############.DDD.fffffddd..,,,, ',
            '.........ccc....dd.......sssssddd..............DDD.fffffddd..,,,, ',
            '.........ccc....dd.......sssssddd...~~~~.......DDD.fffffddd..,,,, ',
            '..RRRCCC.cccWWW.ddXXX.YYYsssssddd..~~~~~~.......ddd.....ddd..,,,  ',
            '..RRRCCC.cccWWW.ddXXX.YYY.....dddwwwwwwwwwwdddddddddddddddddd,,,  ',
            '..RRRCCC.cccWWW.ddXXX.YYY...ccddd..~~~~~~.....fffffff..ffffff,,,  ',
            'ssccccccccccccccccccccccccccccddd...~~~~......fffffff..ffffff,,,  ',
            'sscccccccccccccccccccccccccc..ddd.............fffffff..ffffff,,,  ',
            '     ,,,,,,,     ,,,,,,,,,,,,,ddd,,,,,,,     ,,,,,,,,,,,,,,       '
            // END hartley ground
            ],
            things: [
            // BEGIN hartley things
            '..................................................................',
            '..................................................................',
            '..................................................................',
            '..................................................................',
            '......?..........T................................................',
            '.......Zo......hhh.....P......P......T......T...P...Z.............',
            '...............Z.l....T......T...................F..$...T.........',
            '.m.m...........FgF......B.................dB......................',
            '...YYY.........qq...............................xx.....v..........',
            '.......g.............5.......4.*....*......*......................',
            '...............!!.......*.....FF....FF.....................PT.....',
            '......k.................................bb........................',
            '..................................................................',
            '....DDD........Z..................................................',
            '..........NNx..............................xx................Z....',
            '...............................*.....*............................',
            '.............................6u..........u.......3.......B........',
            '...............*u....*..u..VVVV......JJJJ................B.k......',
            '....*....*.......................ww.........T.xx...*.F......T.....',
            '.............I.......F...*.AAAA......WWWW.bb...T....bb....o..P....',
            'rrr............g..Tbb.T.B.T................g.F....F...T...........',
            '......cc....NN.............F..............rrr.....................',
            '.UUUU...x.........................................................',
            '.............x.....................................qqqqq........T.',
            '.ffffffff...ffff..ffflffff...*....T..bb..T...yy............SS.T...',
            '..Fglqj.l...FgFl..qq.ljj.lGG...............P.......qqqqq.....k....',
            'T.................................F............1...........y......',
            '.........................bb....................................P..',
            '.F......F......F.....F...u........2...........QQQQQQQ..jjjjjj.....',
            '......*........*..........*..............F...........s.......T....',
            '%............................i...T...g....F...QQQQQQQ..jjjjjj.....',
            '......T...........P.....T...........T..............T....P.........'
            // END hartley things
            ],
            lots: {
                H: { sprite: 'bTemple', id: 'palace' },
                S: { sprite: 'bHouseRed', roof: 200, sat: 0.7, name: 'Hartley Primary', lines: ['Hartley Primary School. Every window has a painting of a rocket in it.', 'One of them is labelled "MRS. OKAFOR GOING TO MARS". She is smiling in it.'] },
                O: { sprite: 'bTower', roof: 175, sat: 0.7, name: 'The Space Club', lines: ['A round old house with a satellite dish next to it. A sign: "HARTLEY SPACE CLUB - THURSDAYS - ALL WELCOME".', 'Pinned to the door: a child\'s drawing of you, in a spacesuit, waving.'] },
                N: { sprite: 'bHouseC', roof: 22, name: 'Old Ned\'s cottage', lines: ['Old Ned\'s cottage. The roses round the door are older than Ned. Nearly.'] },
                K: { sprite: 'bHouseB', name: 'The keeper\'s cottage', lines: ['The lighthouse keeper\'s cottage. A pair of boots by the door, a kettle on the stove, and nobody home. The keeper is up the lighthouse, as usual.'] },
                L: { prop: 'lighthouse', name: 'Hartley Light', lines: ['Hartley Light. It hasn\'t warned a ship in years, but the keeper still lights it every night.', 'Gus used to say it was the only thing in Hartley that looked up.'] },
                T: { sprite: 'bTeahouse', name: 'The tea room', lines: ['The tea room. A sign says "PIES - TEA - GOSSIP".', 'Somebody is baking. It smells wonderful.'] },
                B: { sprite: 'bShop', name: 'The bakery', lines: ['Hartley Bakery. "ROCKET ROLLS: NEW! (They are ordinary rolls. Shaped like rockets.)"'] },
                Q: { sprite: 'bHouseA', roof: 340, sat: 0.8, name: 'The post office', lines: ['Hartley Post Office. A notice: "PARCELS FOR THE MOON: PLEASE ASK".'] },
                G: { sprite: 'bShop', roof: 200, sat: 0.6, name: 'Mo\'s General Store', lines: ['Mo\'s General Store. Hammers, string, tea, nails, more tea, and a whole shelf of "SPACE SNACKS" that appeared last week.'] },
                F: { sprite: 'bTower', name: 'Bram\'s forge', lines: ['Bram\'s forge. The heat hits you from the doorway. So does the noise.'] },
                E: { sprite: 'bHouseRed', name: 'Number 7, High Street', lines: ['A dog barks at you from inside, then wags its tail.'] },
                M: { sprite: 'bHouseC', roof: 205, sat: 0.55, name: 'Number 9, High Street', lines: ['Through the window: a kitchen table covered in jigsaw pieces. The jigsaw is of a rocket.'] },
                I: { sprite: 'rSmall', id: 'workshop', name: 'Gus\'s old workshop', lines: ['Gus\'s old workshop, all but swallowed by ivy. Through a gap in the boards: a workbench, a pile of rocket magazines, and a model of the Moon.', 'Painted over the door, faded: "MIND THE GAP BETWEEN HERE AND THE STARS".'] },
                P: { sprite: 'bTeahouse', roof: 330, sat: 0.7, name: 'The Rocket & Anchor', lines: ['The Rocket & Anchor. It used to be just The Anchor. They repainted the sign the week you moved in.'] },
                U: { sprite: 'bHutStraw', name: 'The net loft', lines: ['A thatched hut full of nets, floats and a very old, very smelly pair of waders.'] },
                V: { sprite: 'bHouseWood', roof: 190, sat: 0.6, name: 'The harbourmaster\'s house', lines: ['The harbourmaster\'s house. A tide table is pinned to the door. Somebody has added the launch times underneath.'] },
                R: { sprite: 'bHouseA', name: 'Rose Cottage', lines: ['A cottage with roses round the door.', 'Through the window: a cat asleep on a pile of knitting.'] },
                C: { sprite: 'bHouseB', roof: 0, name: 'Sea View', lines: ['Sea View. You can\'t see the sea from here. You can see the pub.'] },
                W: { sprite: 'bHouseC', roof: 165, sat: 0.6, name: 'Number 4', lines: ['A dog barks at you from inside, then wags its tail.'] },
                X: { sprite: 'bHouseA', roof: 215, sat: 0.65, name: 'Number 6', lines: ['Wind chimes made of old spoons tinkle by the door.'] },
                Y: { sprite: 'bHouseRed', roof: 25, name: 'Number 8', lines: ['Somebody is practising the trumpet. Badly. Bravely.'] },
                D: { sprite: 'bHouseWood', roof: 340, sat: 0.8, name: 'Farmer Tom\'s barn', lines: ['Farmer Tom\'s barn. A cow looks out at you, chewing thoughtfully.'] },
                A: { prop: 'arch', name: 'The market arch', lines: ['A stone arch over the lane down to the green. Carved along the top: "HARTLEY MARKET, EST. 1702". Someone has chalked a rocket next to it.'] }
            }
        },
        /*
         * Ool-Kanar on Proxima b, under a red sun that never sets. The same pack houses in the
         * Ooli's colours (CIV_ART), round domes, and a chasm across the town.
         *   The Rim: the Great Eye on its high terrace, the Archive and the Star Tower, up a grand stair.
         *   The middle level: the spaceport round your lander and Zorl's ship, the First Welcome
         *     plaza to the west, and Kib's market to the east, joined by the avenue.
         *   The chasm, open to the stars, crossed by three sky-bridges.
         *   Beyond it: a crescent of domes, the ruins of the old city, and the moss gardens.
         */
        ooli: {
            name: 'Ool-Kanar',
            at: { x: 23, y: 21 },
            square: { a: '#b48a8a', b: '#aa8080', line: '#7a5056', fleck: '#c8a0a0' },
            palette: { cliff: ['#2a1a30', '#4a2a48', '#6a3e5e', '#8a5a78'], lip: ['#6a2a5a', '#9a4a8a', '#c87ab8'], boards: ['#2a2040', '#4a3a6a', '#6a5a8a', '#8a7aa8'], soil: ['#4a2a2a', '#7a4a3a'] },
            wild: [],
            legend: {
                '*': { sprite: 'tp_orb', glow: true },
                'T': { sprite: 'tree_ooli' },
                'p': { sprite: 'tp_pods' },
                'g': { sprite: 'tb_tp_deco#3~150', pass: true },
                'B': { sprite: 'tb_tp_deco#2~170' },
                'V': { sprite: 'tb_ooli_bAwning~0', fp: [4, 1], label: 'Browse', lines: ['Moss bread, moss cakes, moss tea and, for the adventurous, plain moss.'] },
                'W': { sprite: 'tb_ooli_bAwning~120~0.8', fp: [4, 1], label: 'Browse', lines: ['Fruit that glows softly. The stallholder says it is "mostly" safe to eat.'] },
                'U': { sprite: 'tb_ooli_bAwning~220~0.8', fp: [4, 1], label: 'Browse', lines: ['Coral-red fruit in neat pyramids. One blinks at you. It was a fruit. You are fairly sure it was a fruit.'] },
                'G': { sprite: 'fountain_ooli', fp: [2, 1], plaza: true },
                'z': { sprite: 'starship2', fp: [2, 1], label: 'Look', lines: ['Captain Zorl\'s ship, the Very Patient. It has a dent shaped exactly like a moon.'] },
                '_': { sprite: 'landingPad', fp: [3, 1], rug: true },
                'i': { sprite: 'signpost', label: 'Read', lines: ['"WELCOME TO OOL-KANAR." Below, in what looks like freshly painted letters: "VISITORS FROM SOL: THIS WAY."'] },
                'Z': { sprite: 'chest', kind: 'cache', loot: { exotic: 6, titanium: 60, gold: 20 } },
                '?': { sprite: 'tb_tp_deco#2~170', kind: 'lore', id: 'edge', name: 'The edge of the chasm',
                    lines: ['You lean over the edge. Far below, through a gap in the planet, there are stars.', 'A small sign, in seven languages: "PLEASE DO NOT DROP THINGS. THEY DO NOT COME BACK."'] },
                '!': { sprite: 'rockDone', kind: 'lore', id: 'oldStone', name: 'The oldest stone', reward: { exotic: 3 },
                    lines: ['A stone in the ruins, worn smooth by four hundred years of hands.', 'Carved on it: a big red sun, a little yellow one, and an arrow between them. Someone was expecting you.'] },
                '$': { sprite: 'tree_ooli', kind: 'lore', id: 'wishTree', name: 'The wishing tree',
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
                E: { sprite: 'bTemple', id: 'palace' },
                A: { sprite: 'bTower', roof: 60, name: 'The Archive', lines: ['The Archive of the Red Sun. Every visitor in four hundred years is written down here. There are eleven entries. You are the twelfth.'] },
                O: { sprite: 'bTower', roof: 200, name: 'The Star Tower', lines: ['A tall round tower with a telescope on top. It is pointed at Sol. Someone has drawn a little smiley face on the lens cap.'] },
                T: { sprite: 'bShop', name: 'Teeb\'s moss bakery', lines: ['A bakery that smells of warm moss. That turns out to be a good smell.'] },
                M: { sprite: 'bTeahouse', name: 'The Glow-Tea House', lines: ['A tea house. The tea glows. So, after a cup, do you.'] },
                K: { sprite: 'bShop', roof: 180, name: 'Kib\'s Exotic Emporium', lines: ['Kib\'s Exotic Emporium. "BEST PRICES THIS SIDE OF THE RED SUN", in seven languages. Kib is out at the market, shouting the same thing.'] },
                U: { sprite: 'bHouseWood', roof: 40, name: 'The Red Sun Rest', lines: ['An inn for travellers. The sign on the door says "VACANCIES: ALWAYS". Nobody ever comes. Until now.'] },
                F: { sprite: 'bHouseB', name: 'The customs house', lines: ['The customs house. The customs officer stamps your hand with a little smiling eye. That is all the customs there are.'] },
                H: { sprite: 'bHut', name: 'The hangar', lines: ['A hangar for small ships. It is full of spare parts for Zorl\'s ship, which is the only ship.'] },
                B: { sprite: 'bHouseA', roof: 300 }, C: { sprite: 'bHouseC', roof: 60 }, D: { sprite: 'bHouseRed' }, I: { sprite: 'bHouseA', roof: 90 }, J: { sprite: 'bHouseC' },
                P: { sprite: 'bTower', roof: 120 }, Q: { sprite: 'bHouseRed', roof: 240 },
                L: { sprite: 'bTower', roof: 300 }, N: { sprite: 'bIglooSmall' }, R: { sprite: 'bIglooBrick' }, S: { sprite: 'bIglooSmall' }, V: { sprite: 'bTower', roof: 40 },
                W: { sprite: 'bIgloo' }, X: { sprite: 'bTower', roof: 240 }, Y: { sprite: 'bTower', roof: 100 }, Z: { sprite: 'bIglooSmall' },
                G: { sprite: 'rWide', id: 'ruins', name: 'The ruins of the old city', lines: ['The old city, from before the Ooli moved down from the Rim. The walls are covered in coral moss and children\'s drawings of rockets.'] },
            }
        }

    };
}(SC));
