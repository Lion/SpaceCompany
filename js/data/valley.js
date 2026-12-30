/*
 * The valley: a plan of the whole map, drawn with the pen in js/world/valley.js (which
 * explains the kinds of ground). Everything is in map tiles; north is up.
 *
 * HARTLEY, in the west, is a fishing village in a steep little valley at the head of a cove.
 * Everything in it faces the harbour:
 *   The harbour: a basin with a stone quay on three sides, and two piers with a gap to the sea.
 *   The Strand: the harbour front. Two terraces of shops face the water across a broad pavement,
 *     with the pub (you can go in) in the middle, stalls, and boats hauled up on the sand.
 *   Middle Street: follows the hillside round the harbour like a horseshoe. Its houses are on
 *     the uphill side only, so there's a view over the roofs. Its ends are cliff walks:
 *     west to the lookout, east to Hartley Light on the headland.
 *   The top: Hall Square, the school, the green, and the lane to Farmer Tom's.
 *   Fore Street winds down from the top to the Strand. Steps and alleys cut the corners, so
 *     there's always another way round. The Hart, a stream, falls through the middle.
 *
 * THE LAUNCH SITE (Gus's old farm) is a good walk away in the south-east: over the hill,
 * across the river Wend, and past the crossroads. It's fenced and signposted, and it's the
 * only place on Earth where machines can be built.
 */
(function (SC) {
    'use strict';

    var SITE = [148, 78, 205, 125];

    SC.data.valley = {
        village: [17, 4, 101, 92],
        site: SITE,                        // left, top, right, bottom: machines go inside this
        start: { you: [146, 91], iris: [144, 91] },      // the first time you see the place: by the company sign
        harbour: [42, 52, 78, 84],         // the water inside the piers (for the sound of it)
        stops: { village: [87, 23], site: [145, 96] },   // where the bus sets you down

        ground: function (pen) {
            var land = '.';
            /* ---------- The lie of the land ---------- */
            pen.area(land, [[17, -3], [220, -3], [220, 121], [206, 127], [188, 131], [170, 129], [154, 132], [142, 127], [131, 122], [121, 119], [112, 108], [106, 99], [101, 93], [96, 94], [90, 92], [86, 87], [83, 80], [80, 76],
                [38, 76], [36, 82], [31, 88], [25, 88], [20, 82], [17, 72], [17, 60], [15, 48], [12, 34], [14, 18]], 1.6);
            pen.beach();
            // The Wend, and the Hart down through the village from the mill pond
            pen.line('r', [[126, -2], [122, 14], [128, 28], [125, 42], [119, 56], [123, 74], [117, 90], [120, 106], [117, 122]], 4);
            pen.area('r', [[53, 3], [62, 2], [65, 7], [60, 11], [53, 9]], 0.8);
            pen.line('r', [[59, 8], [57, 17], [57, 28], [57, 41], [57, 56]], 2);
            // A lake in the north-east, and a pool on the moor
            pen.area('r', [[180, 32], [194, 29], [204, 36], [202, 45], [190, 48], [180, 43]], 1.6);
            pen.area('r', [[98, 66], [105, 65], [106, 70], [100, 72]], 1);

            /* ---------- Hartley: the terraces, then the streets ---------- */
            pen.bank([[33, 82], [31, 75], [33, 69], [31, 61], [33, 53], [36, 46], [43, 40], [57, 40], [71, 40], [80, 41], [86, 47], [87, 55], [85, 61], [88, 69], [86, 76], [88, 84]], '.:');
            pen.bank([[21, 58], [24, 45], [30, 38], [35, 33], [39, 30], [42, 28], [48, 28], [57, 28], [72, 28], [82, 28], [88, 33], [95, 38], [98, 47], [99, 56]], '.:');
            // The harbour: a basin with a quay round it, a long pier curling across the mouth and a short one opposite
            pen.line('c', [[46, 54], [41.5, 58], [39.5, 64], [40, 72], [42, 77]], 5); pen.line('c', [[74, 54], [77, 59], [78, 66], [77, 74], [75, 79]], 5);
            pen.area('c', [[40, 54], [78, 54], [80, 60], [80, 74], [75, 78], [42, 78], [38, 72], [39, 60]], 0);
            pen.area('r', [[46, 53], [73, 53], [75, 57], [75.5, 66], [74, 74], [72, 81], [45, 81], [43, 73], [42, 64], [44, 58]], 0);
            pen.area(':', [[44, 53], [54, 53], [53, 56], [50, 58], [45, 59], [42, 58]], 0.4, 'r');
            pen.line('c', [[42, 76], [43, 80], [46, 82]], 3); pen.line('c', [[76, 77], [73.5, 82], [67, 85.5], [59, 86], [54, 84.5]], 3);
            pen.area('c', [[38, 44], [42, 42], [79, 42], [84, 47], [83, 53], [78, 56], [40, 56], [37, 50]], 0, '.:');
            // The Strand: one long, broad pavement between the shops and the water, with the Hart running out under it
            pen.rect('.', 81, 48, 85, 54, 'c');
            pen.rect('r', 56, 41, 57, 47); pen.rect('s', 38, 48, 80, 52, 'cr.'); pen.rect('c', 58, 41, 76, 44, '.'); pen.rect('c', 50, 41, 55, 44, '.');
            pen.rect('c', 35, 54, 38, 56, '.'); pen.rect('c', 37, 61, 38, 65, '.'); pen.rect('c', 34, 65, 38, 65, '.'); pen.rect('.', 34, 72, 38, 77, ':'); pen.rect('c', 35, 77, 41, 77, '.:'); pen.rect('c', 38, 74, 39, 77, '.:');
            pen.rect('w', 66, 53, 67, 65); pen.rect('w', 64, 65, 69, 66);
            // The top of the village
            pen.area('s', [[62, 18], [77, 18], [77, 27], [62, 27]], 0);
            pen.line('c', [[110, 34], [102, 28], [92, 25], [78, 23]], 3, '.d');
            pen.line('c', [[62, 23], [50, 23], [38, 21]], 2, '.r');
            pen.line('d', [[38, 21], [34, 17], [33, 13], [36, 8]], 2);
            // Middle Street and the cliff walks
            pen.line('c', [[31, 52], [36, 41], [43, 37], [57, 37], [71, 37], [81, 38], [88, 44]], 3, '.r');
            pen.line('d', [[88, 44], [91, 52], [89, 60], [92, 68], [91, 76], [95, 82], [96, 87]], 2, '.:'); pen.line('d', [[31, 52], [28, 60], [29, 68], [27, 76], [27, 83]], 2, '.:');
            // Fore Street: down from the square, along Middle Street, and down again to the Strand
            pen.line('c', [[75, 26], [79, 29], [80, 33], [79, 37]], 3, '.#s'); pen.line('c', [[48.5, 37], [48.5, 41], [48.5, 46]], 3, '.#');
            // Steps: from the square to Middle Street, from there to the Strand, and up from each quay
            pen.rect('c', 63, 27, 64, 36, '.'); pen.rect('=', 63, 27, 64, 29, '#c.');
            pen.rect('c', 69, 38, 70, 45, '.'); pen.rect('=', 69, 39, 70, 41, '#c.');
            pen.rect('c', 28, 66, 39, 67, '.#d'); pen.rect('c', 78, 65, 90, 66, '.#d');
            // Gus's cove, shut in by cliffs: the only way in is the smugglers' passage
            pen.area(':', [[15, 65], [23, 65], [24, 70], [23, 75], [15, 75]], 0.3, '.:'); pen.bank([[15, 64], [20, 64], [24, 66], [25, 70], [24, 74], [21, 76], [15, 76]], '.:');

            /* ---------- Farms and roads ---------- */
            [[20, 6, 30, 10], [38, 5, 47, 9], [39, 11, 47, 13], [84, 6, 96, 11], [84, 14, 95, 17], [102, 8, 114, 14], [103, 18, 115, 23]].forEach(function (f) { pen.rect('f', f[0], f[1], f[2], f[3], '.'); });
            pen.line('d', [[110, 34], [115, 43], [121, 51], [130, 55], [136, 60], [139, 70], [141, 82], [147, 92], [160, 95], [172, 98], [186, 97], [200, 98]], 3, '.:r');
            pen.rect('c', 116, 48, 125, 52, 'r'); pen.rect('c', 115, 48, 126, 52, 'd');
            pen.line('d', [[136, 60], [146, 52], [156, 42], [168, 38], [178, 38]], 2, '.');
            pen.line('d', [[139, 74], [132, 84], [128, 98], [130, 112]], 2, '.:');
            pen.line('d', [[111, 34], [118, 28], [118, 18], [117, 8]], 2, '.'); pen.line('d', [[104, 30], [103, 44], [102, 60]], 2, '.');
            // Round by the lake and the woods to the back gate of the launch site
            pen.line('d', [[177, 38], [174, 47], [180, 56], [187, 64], [180, 71], [178, 80], [177, 94]], 2, '.');
            pen.line('d', [[168, 38], [162, 28], [165, 18], [178, 13], [190, 15]], 2, '.');
            pen.rect('w', 178, 39, 183, 40);
            // The yard where you land
            pen.area('d', [[165, 93], [180, 93], [183, 98], [180, 103], [165, 103], [162, 98]], 1, '.');
        },
        /* ---------- What stands on it ---------- */
        things: function (pen) {
            var put = pen.put, hedgerow = pen.hedgerow, house = pen.house, home = pen.home, TREES = ['tree0', 'tree1', 'tree3', 'tree4'], POSY = ['flowersA', 'flowersB', 'flowersC'];
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function row(sprite, x0, x1, y, o) { for (var x = x0; x <= x1; x++) put(sprite, x, y, o); }
            function col(sprite, x, y0, y1, o) { for (var y = y0; y <= y1; y++) put(sprite, x, y, o); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: { metal: 20, wood: 20, gem: 5 } }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward }); }
            function sign(x, y, lines) { put('fingerpost', x, y, { label: 'Read', lines: lines }); }

            /* ===== The Strand: two terraces of shops along the harbour, and the pub between them ===== */
            function shop(sprite, x, y, o) { o.fp = [3, 2]; house(sprite, x, y, o); }
            shop('t_nets', 38, 47, { name: 'Nets & Rope', lines: ['Nets, rope, tar, and one very small anchor, "FOR NERVOUS DOGS".', 'A card in the window: "WE NOW STOCK TETHERS (SPACE)".'] });
            shop('t_fish', 41, 47, { name: 'The fishmonger', lines: ['Everything in the window was swimming this morning. The crab at the end has made a small rope out of parsley.'] });
            shop('t_sweets', 44, 47, { name: 'The sweet shop', lines: ['Humbugs, sherbet, and sticks of rock with "HARTLEY" all the way through. The new ones say "MOON". One, from a bad batch, says "HELP".'] });
            shop('h_bakery', 50, 47, { name: 'The bakery', lines: ['Hartley Bakery. "ROCKET ROLLS: NEW! (They are ordinary rolls. One end is pointier.)"'] });
            shop('h_post', 53, 47, { name: 'The post office', lines: ['Hartley Post Office. A notice: "PARCELS FOR THE MOON: ALLOW 3 TO 5 WORKING DECADES".'] });
            put('h_pub', 58, 47, { fp: [5, 2], tall: true, kind: 'way', id: 'pub', label: 'Go in', to: { map: 'pub' }, name: 'The Rocket & Anchor' });
            shop('h_tearoom', 63, 47, { name: 'The tea room', lines: ['The tea room. A sign says "PIES - TEA - GOSSIP". The soup has been crossed out. Twice.', 'Somebody is baking. It smells wonderful.'] });
            shop('t_books', 66, 47, { name: 'The bookshop', lines: ['Sea stories, star charts, and a cat asleep on the bestsellers. "Rocketry for Beginners" has sold out. "Rocketry: What Went Wrong" is in the window.'] });
            shop('h_store', 71, 47, { name: 'Mo\'s General Store', lines: ['Mo\'s General Store. Hammers, string, tea, nails, more tea, and a shelf of "SPACE SNACKS". They are raisins. They have always been raisins.'] });
            shop('t_chips', 74, 47, { name: 'Fish & chips', lines: ['Fish and chips, wrapped in yesterday\'s paper. The headline: "LOCAL HEIR BUILDS ROCKET (FAR AWAY, THANK GOODNESS)".'] });
            shop('t_ices', 77, 47, { name: 'The ice cream parlour', lines: ['Fourteen flavours, and a sign: "WE ARE NOT RESPONSIBLE FOR GULLS". A second sign: "NOBODY IS".'] });
            shop('t_hotel', 80, 47, { name: 'The Harbour Hotel', lines: ['The Harbour Hotel. "SEA VIEWS. ROCKET VIEWS. HOT WATER (PLEASE BOOK)."'] });
            home('h_c13', 82, 51, { front: 2, sides: 'l', gate: 'w', flowers: ['fl_tulipY', 'fl_hyaB'], shrub: 'hydraP', mail: 'mailB', name: 'Lifeboat Cottage', lines: ['Lifeboat Cottage. Six yellow oilskins on six yellow pegs. A seventh peg says "GARY (SULKING)".'] });
            home('h_harbour', 34, 58, { front: 2, left: 0, sides: 'r', gate: 'e', flowers: ['fl_cosmosP', 'fl_tulipP'], shrub: 'topiary', edge: 'flowers', name: 'The harbourmaster\'s house', lines: ['The harbourmaster\'s house. A tide table is pinned to the door. Somebody has added the launch times underneath, and somebody else has added "TOO LOUD".'] });
            home('h_c2', 34, 71, { front: 2, left: 0, sides: 'r', gate: 'e', flowers: ['fl_roseR', 'fl_cosmosW'], shrub: 'hydraV', name: 'Gull Cottage', lines: ['Gull Cottage. A gull on the roof looks at you as if you owe it money. It has a point. You did have chips.'] });
            home('h_no4', 82, 57, { front: 2, sides: 'l', gate: 'w', flowers: ['fl_hyaP', 'fl_pansyY'], shrub: 'topiary', grow: ['-', 'birdbath'], name: 'Number 4, East Quay', lines: ['A dog barks at you from inside. The sign says "BEWARE OF THE DOG". The dog has drawn a smiley face on it.'] });
            home('h_c3', 82, 62, { front: 2, sides: 'l', gate: 'w', flowers: ['fl_roseO', 'fl_cosmosW'], shrub: 'hydraB', name: 'Number 3, East Quay', lines: ['A row of shells along the windowsill, smallest to biggest. The last one is a hermit crab, and he\'d like you to stop staring.'] });
            home('h_c4', 82, 77, { front: 2, sides: 'l', gate: 'w', flowers: ['fl_pansyV', 'fl_tulipY'], shrub: 'hydraP', edge: 'flowers', name: 'Pier Cottage', lines: ['The last house before the pier. The windows are white with salt. Someone has written "ALSO CLEAN ME" from the inside.'] });
            // West quay: the working side
            house('h_netloft', 35, 53, { name: 'The net loft', lines: ['A thatched hut full of nets, floats and a very old, very smelly pair of waders. You could swear they moved over to make room.'] });
            house('h_cellars', 34, 64, { name: 'The fish cellars', lines: ['The old pilchard cellars, cool and dark. They smell of 1850. There is DEFINITELY not a trapdoor round the back, says a sign round the back.'] });
            put('trapdoor', 37, 62, { kind: 'passage', label: 'Look', id: 'cellarDoor', to: { x: 20, y: 69 }, lines: ['A trapdoor, half hidden behind the fish cellars. Cold, salty air comes up through the cracks, and the sound of waves.', 'Smugglers? In Hartley? You climb down into the dark, feel your way along a tunnel... and come out into daylight.'] });
            house('h_smoke', 35, 76, { name: 'The smokehouse', lines: ['The smokehouse. Rows of kippers hang in the dark, turning gold. Your jacket will smell of this until you\'re buried in it.'] });
            // East quay
            house('h_lifeboat', 81, 71, { name: 'The lifeboat house', lines: ['The lifeboat house. Painted on a board by the door: every rescue since 1869.', 'The newest line is still wet: "ASTRONAUTS (IF NEEDED)".'] });

            pen.rect('.', 38, 43, 39, 45, 'c'); put('bush', 39, 45);
            // The row behind, up against the cliff: roofs over roofs
            [40, 43, 50, 53, 59, 62, 65, 72, 75, 78].forEach(function (x, i) { house('t_back' + i % 8, x, 45, { fp: [3, 2] }); });
            // Tables outside the pub, stalls, and lamps strung along the waterfront
            each([[58, 50], [61, 50]], 'pubTable', { fp: [2, 1] }); put('casks', 57, 48, { lines: ['Two empty casks, and a full glass on top of one. A note: "I HAVE SPAT IN THIS". A second note: "SO HAVE I".'] }); put('chalkboard', 63, 48, { lines: ['"TODAY: STARGAZY PIE. TONIGHT: SINGING. TOMORROW: SORRY ABOUT THE SINGING."'] });
            look('stall_fish', 42, 50, [4, 1], ['This morning\'s catch on ice. A mackerel stares at you reproachfully.'], 'Browse');
            look('stall_veg', 51, 50, [4, 1], ['Tomatoes, cabbages, carrots and something purple that the sign calls "space aubergine". It is an aubergine.'], 'Browse');
            look('stall_flowers', 72, 50, [4, 1], ['Buckets of flowers. A bunch of sunflowers is labelled "for the launch".'], 'Browse');
            for (var fx = 38; fx < 78; fx += 4) if (fx !== 66 && fx !== 46) put('festoon', fx, 52, { fp: [4, 1], pass: true });
            each([[68, 50], [76, 50], [47, 51]], 'bench', { fp: [2, 1] }); each([[67, 48], [79, 49], [40, 49], [49, 49]], 'potPlant');
            look('dinghyA', 46, 56, [2, 1], ['A little red dinghy, hauled up out of the way of the tide.']); look('dinghyB', 48, 57, [2, 1], ['A blue dinghy, upside down. Somebody small has made a den underneath it.']);
            look('pots', 39, 50, [2, 1], ['Lobster pots, stacked and mended and stacked again.']); look('anchor', 55, 51, [1, 1], ['An anchor from a ship called the Persistence. She sank. Twice.']);
            sign(70, 49, ['"HALL SQUARE and SCHOOL: up Fore Street." "WEST QUAY." "EAST QUAY and HARTLEY LIGHT."', 'At the bottom, in new paint: "LAUNCH SITE: a long way. Good."']);
            each([[48, 43], [48, 47], [70, 43]], 'lampPost'); each([[64, 52], [79, 52], [40, 54]], 'gullPost');
            pen.folk('fisher2', 'Jory', 60, 50);
            pen.folk('fisher1', 'Captain Tamsin Pell', 60, 51);
            pen.folk('fisher3', 'Merryn', 63, 51);
            pen.folk('fiddler', 'The Strand fiddler', 65, 49);
            pen.folk('h_lowena', 'Lowena', 53, 51);
            pen.folk('h_perran', 'Perran', 43, 51);
            pen.folk('h_tallie', 'Tallie', 30, 66);
            // Along the water's edge
            function edge(y, dir) { var x = 60; while ('cs'.indexOf(pen.at(x, y)) < 0) x += dir; return x; }
            [61, 66, 71, 76].forEach(function (y) { put('moorPost', edge(y, -1), y); }); [59, 62, 67, 72].forEach(function (y) { put('moorPost', edge(y, 1), y); });
            each([[46, 82], [57, 85], [64, 85]], 'moorPost');
            each([[38, 57], [38, 68], [39, 75], [80, 69], [79, 75], [44, 81], [74, 81], [65, 86], [54, 84]], 'lampPost');
            each([[40, 60], [38, 73], [79, 73]], 'pots', { fp: [2, 1] }); each([[39, 65], [79, 70]], 'fishCrates', { fp: [2, 1] }); put('nets', 38, 70, { fp: [2, 1] }); put('nets', 78, 57, { fp: [2, 1] });
            each([[37, 55], [84, 73]], 'crate'); put('buoys', 80, 62); put('buoys', 38, 72);
            lore('bench', 60, 85, 'pierBench', 'The end of the pier', ['The bench at the end of the Long Pier. From here you can see the whole village, stacked up the hill round its harbour.', 'Every window is looking at you.'], { fp: [2, 1] });
            // Afloat
            function boat(s, x, y, fp, lines) { put(s, x, y, { fp: fp, floats: true, lines: lines, label: 'Look' }); }
            boat('boatMabel', 61, 61, [3, 1], ['The Mabel, a fishing boat tied up at the jetty. Her nets smell of the sea and, faintly, of chips.']);
            boat('trawlerR', 61, 55, [4, 1], ['The Merryn, back with the morning\'s catch.']); boat('trawlerB', 69, 55, [4, 1], ['The Tamsin. Captain Pell\'s boat, and she never lets you forget it.']); boat('trawlerG', 53, 60, [4, 1], ['The Old Gus. Named after your great-uncle, who was sick over the side of her in 1961.']);
            boat('sailboat', 70, 62, [3, 1], ['The Kittiwake. Her sails are the red of old roof tiles, because they are old roof tiles. She\'s not been out much.']); boat('dinghyA', 48, 65, [2, 1]); boat('dinghyB', 52, 70, [2, 1]); boat('sailboat', 45, 74, [3, 1], ['The Second Thoughts. For sale, says a card, and under it: "or not".']);
            boat('dinghyB', 71, 69, [2, 1]); boat('dinghyA', 62, 76, [2, 1]);

            /* ===== Middle Street, on the hillside ===== */
            home('h_rose', 40, 33, { front: 2, right: 0, sides: 'l', flowers: ['fl_hyaB', 'fl_cosmosP'], shrub: 'topiary', mail: 'mailB', name: 'Rose Cottage', lines: ['A cottage with roses round the door.', 'Through the window: a woman asleep under a pile of knitting. It appears to be winning.'] });
            home('h_no6', 44, 31, { front: 3, sides: 'l', flowers: ['fl_tulipR', 'fl_cosmosW'], shrub: 'hydraV', mail: 'mailR', grow: ['gnome'], name: 'Number 6, Middle Street', lines: ['Wind chimes made of old spoons tinkle by the door. Inside, somebody is eating soup with a fork.'] });
            home('h_c5', 49, 31, { front: 3, sides: 'l', right: 0, flowers: ['fl_pansyB', 'fl_roseW'], shrub: 'topiary', mail: 'mailB', name: 'Number 8, Middle Street', lines: ['Somebody is practising the trumpet. The trumpet is resisting.'] });
            home('h_c6', 53, 31, { front: 3, sides: 'l', right: 0, flowers: ['fl_tulipY', 'fl_hyaB'], shrub: 'hydraB', mail: 'mailR', edge: 'flowers', name: 'Mill Cottage', lines: ['Mill Cottage, right beside the waterfall. The front door has a towel hanging on it. So does the postman.'] });
            home('h_no7', 59, 31, { front: 3, sides: 'r', flowers: ['fl_cosmosP', 'fl_tulipP'], shrub: 'hydraP', mail: 'mailB', grow: ['-', 'gnome'], name: 'Number 12, Middle Street', lines: ['Through the window: a kitchen table covered in jigsaw pieces. The jigsaw is of a rocket. There\'s one piece missing. It\'s stuck to your boot.'] });
            home('h_no9', 66, 31, { front: 3, sides: 'l', right: 0, flowers: ['fl_roseR', 'fl_cosmosW'], shrub: 'topiary', mail: 'mailR', name: 'Number 14, Middle Street', lines: ['The gate squeaks. So does the owner, when you look over it.'] });
            home('h_c7', 70, 31, { front: 3, sides: 'l', right: 0, door: 1, flowers: ['fl_hyaP', 'fl_pansyY'], shrub: 'hydraV', mail: 'mailB', name: 'Number 16, Middle Street', lines: ['Six pairs of wellington boots by the door, in order of size, and one left over. Nobody in there wants to talk about it.'] });
            home('h_c8', 74, 31, { front: 3, sides: 'lr', right: 1, flowers: ['fl_roseO', 'fl_cosmosW'], shrub: 'topiary', mail: 'mailR', edge: 'flowers', name: 'Number 18, Middle Street', lines: ['A model boat in every window. One of them has fins and a nose cone.'] });
            home('h_no8', 85, 36, { front: 2, sides: 'lr', flowers: ['fl_pansyV', 'fl_tulipY'], shrub: 'hydraB', mail: 'mailB', grow: ['birdbath'], name: 'Number 22, Middle Street', lines: ['The curtains twitch. The curtains twitch again, so that you know that they know that you saw.'] });
            home('h_seaview', 92, 43, { front: 3, sides: 'lr', gate: 'w', flowers: ['fl_hyaB', 'fl_cosmosP'], shrub: 'hydraP', name: 'Sea View', lines: ['Sea View. For once, it\'s true: the whole bay, all the way to the edge of the world.'] });
            home('h_c10', 94, 59, { front: 3, right: 2, sides: 'lr', gate: 'w', path: 'd', flowers: ['fl_tulipR', 'fl_cosmosW'], shrub: 'topiary', name: 'Cliff Cottage', lines: ['Three goats in the garden. They all look at you. They all keep chewing. One of them is chewing the sign that said "DON\'T FEED THE GOATS".'] });
            home('h_c2', 94, 52, { front: 3, sides: 'lr', gate: 'w', path: 'd', flowers: ['fl_pansyB', 'fl_roseW'], shrub: 'hydraV', edge: 'flowers', name: 'Lookout Cottage', lines: ['A telescope in the upstairs window. It isn\'t pointing at the sea.'] });
            home('h_c12', 28, 45, { front: 2, sides: 'lr', path: 'd', flowers: ['fl_tulipY', 'fl_hyaB'], shrub: 'topiary', mail: 'mailB', grow: ['gnome'], name: 'Number 1, West Hill', lines: ['A parrot in the window says "SHIVER ME ROCKETS", then, more quietly, "she makes me say it".'] });
            home('h_c3', 26, 50, { front: 2, sides: 'lr', gate: 'e', path: 'd', flowers: ['fl_cosmosP', 'fl_tulipP'], shrub: 'hydraB', name: 'Tern Cottage', lines: ['Tern Cottage. Next door is Tern Again. The one after that is Tern Back, You\'ve Gone Too Far.'] });
            home('h_ned', 24, 57, { front: 3, sides: 'lr', gate: 'e', path: 'd', flowers: ['fl_roseR', 'fl_cosmosW'], shrub: 'hydraP', name: 'Old Ned\'s cottage', lines: ['Old Ned\'s cottage. The roses round the door are older than Ned. Nearly.'] });
            home('h_c1', 24, 64, { front: 3, sides: 'lr', gate: 'e', path: 'd', flowers: ['fl_hyaB', 'fl_pansyV'], mail: 'mailB', name: 'Moon Cottage', lines: ['Moon Cottage. A card on the door says "PLEASE KNOCK WITH A CUSHION". There\'s a cushion.'] });
            each([[37, 35], [58, 30]], 'bush');
            each([[45, 39], [54, 39], [62, 39], [74, 39], [84, 42], [33, 46], [92, 48], [30, 58]], 'lampPost');
            each([[50, 39], [60, 39], [76, 39]], 'bench', { fp: [2, 1] });
            lore('bench', 65, 39, 'gusBench', 'A bench with a view', ['A bench above the harbour, looking out over the roofs. A brass plate: "FOR GUS, WHO ALWAYS LOOKED UP".', 'Boats, chimneys, the pier, and the whole wide sky.'], { fp: [2, 1] });
            sign(82, 40, ['"FORE STREET: up to Hall Square, down to the Strand." "CLIFF WALK to HARTLEY LIGHT."']); sign(35, 44, ['"WEST CLIFF and THE LOOKOUT." Underneath, in chalk: "MIND THE GULLS".']);
            put('fall', 56, 40, { fp: [2, 1], floats: true }); put('fall', 56, 28, { fp: [2, 1], floats: true });

            /* ===== The headland and the lookout ===== */
            home('h_keeper', 90, 88, { front: 2, right: 0, sides: 'l', path: 'd', flowers: ['fl_hyaP', 'fl_pansyY'], shrub: 'topiary', mail: 'mailR', edge: 'flowers', name: 'The keeper\'s cottage', lines: ['The lighthouse keeper\'s cottage. A pair of boots by the door, a kettle on the stove, and nobody home. The keeper is up the lighthouse, as usual. It\'s not the light. It\'s the in-laws.'] });
            house('h_lighthouse', 94, 90, { fp: [2, 3], name: 'Hartley Light', lines: ['Hartley Light. It hasn\'t warned a ship in years, but the keeper still lights it every night.', 'Gus used to say it was the only thing in Hartley that looked up.'] });
            lore('logbook', 96, 90, 'lightKeeper', 'The keeper\'s logbook', ['A logbook left on the step of the lighthouse. The last page: "Light lit. Sea calm. Rocket went up from the farm. Rattled one teacup. Acceptable."']);
            look('telescope', 98, 88, [1, 1], ['A coin-operated telescope pointed out to sea. Somebody has turned it to point straight up.']); cache(101, 87);
            lore('bench', 26, 85, 'lookout', 'The lookout', ['The coastguard\'s lookout: a bench, a flagpole and a great deal of weather.', 'Scratched into the bench: a list of ships, and next to each one, "HOME SAFE".'], { fp: [2, 1] });
            put('flag', 29, 84); each([[25, 78], [30, 77], [92, 74], [95, 82]], 'stones'); each([[88, 60], [92, 66], [30, 70]], 'bush');

            /* ===== The top of the village ===== */
            home('h_school', 50, 18, { front: 3, left: 3, right: 3, sides: 'lr', flowers: ['fl_roseO', 'fl_cosmosW'], shrub: 'hydraV', mail: 'mailB', name: 'Hartley Primary', lines: ['Hartley Primary School. Every window has a painting of a rocket in it.', 'One of them is labelled "MRS. OKAFOR GOING TO MARS". She is smiling in it. Everyone else is waving a bit too hard.'] });
            home('h_c1', 63, 15, { front: 2, right: 0, sides: 'lr', flowers: ['fl_pansyV', 'fl_tulipY'], shrub: 'topiary', mail: 'mailR', name: 'The old rectory', lines: ['Ivy, wisteria, and a sign: "BEWARE OF THE TORTOISE". You laugh. Somewhere behind you, very slowly, a twig snaps.'] });
            home('h_c4', 42, 25, { front: 2, sides: 'lr', gate: 'e', flowers: ['fl_hyaB', 'fl_cosmosP'], shrub: 'hydraB', name: 'Pound Cottage', lines: ['A row of cabbages stands to attention along the garden wall. You nod. It feels rude not to.'] });
            home('h_c11', 41, 17, { front: 2, sides: 'lr', flowers: ['fl_tulipR', 'fl_cosmosW'], shrub: 'hydraP', mail: 'mailR', edge: 'flowers', name: 'School House', lines: ['Mrs. Okafor\'s house. A model of the solar system hangs in the window. Pluto is included. There\'s a note: "I WILL NOT BE TAKING QUESTIONS".'] });
            home('h_c14', 59, 19, { front: 2, right: 0, sides: 'l', flowers: ['fl_pansyB', 'fl_roseW'], shrub: 'topiary', mail: 'mailB', name: 'Bridge House', lines: ['Bridge House. You can fish from the kitchen window, says a sign. Another sign says "PLEASE DON\'T". There\'s a man in there fishing. He doesn\'t live there.'] });
            home('h_c13', 90, 20, { front: 2, sides: 'lr', flowers: ['fl_tulipY', 'fl_hyaB'], shrub: 'hydraV', mail: 'mailR', name: 'Forge Cottage', lines: ['Horseshoes over the door, over the window, and over the cat flap. Somewhere there is a very cross horse.'] });
            home('h_c5', 97, 22, { front: 2, sides: 'lr', flowers: ['fl_cosmosP', 'fl_tulipP'], shrub: 'topiary', mail: 'mailB', name: 'Number 1, Top Road', lines: ['The curtains are open and the telly is on. It\'s the news. It\'s about you. They\'ve used the photo with your eyes shut.'] });
            home('h_c7', 89, 29, { front: 2, sides: 'lr', gate: 'e', flowers: ['fl_roseR', 'fl_cosmosW'], shrub: 'hydraB', edge: 'flowers', name: 'Hill Cottage', lines: ['The first house you come to, over the hill. "WELCOME TO HARTLEY", says the doormat. "WIPE YOUR FEET".'] });
            house('h_hall', 67, 17, { fp: [4, 3], kind: 'lore', id: 'palace', name: 'Hartley Hall', lines: ['Hartley Hall: the village hall, the library and the polling station, all in one creaky old building.', 'A notice on the door: "COUNCIL DECISION: ROCKETS ARE WELCOME, PROVIDED THEY STAY AT THE LAUNCH SITE, ON THE FAR SIDE OF THE RIVER. CARRIED, 41 VOTES TO 1 (PIP, WHO WANTED THEM IN THE SQUARE)."'] });
            house('h_club', 73, 17, { name: 'The Space Club', lines: ['A round old house with a satellite dish next to it. A sign: "HARTLEY SPACE CLUB - THURSDAYS - ALL WELCOME".', 'Pinned to the door: a child\'s drawing of you, in a spacesuit, waving.'] });
            house('h_forge', 83, 21, { name: 'Bram\'s forge', lines: ['Bram\'s forge, kept well away from the thatch. The heat hits you from the doorway. So does the noise.'] });
            put('fountain_hartley', 69, 23, { fp: [2, 1], kind: 'lore', id: 'plaza', name: 'The fountain', lines: ['A fountain someone built for the old king\'s jubilee.', 'Carved into the rim, smaller: "GUS WOZ ERE". Under it, neater: "SO WOZ MABEL, WAITING".'] });
            each([[62, 18], [77, 18], [62, 26], [74, 26], [48, 24], [86, 26], [95, 29], [40, 23]], 'lampPost');
            each([[65, 21], [73, 21], [66, 26]], 'bench', { fp: [2, 1] }); each([[64, 20], [75, 20], [64, 24], [75, 24]], 'tree2'); each([[67, 24], [72, 24], [67, 22], [72, 22]], 'potPlant'); each([[66, 18], [71, 18]], 'potPlant');
            put('signpost', 72, 18, { label: 'Read', lines: ['A notice board. "SPACE CLUB - THURSDAYS". "LOST: ONE CAT, ORANGE, ROUND". "FOUND: ONE CAT, ORANGE, ROUND, THIS IS NOT YOUR CAT, HE LIVES HERE NOW".'] });
            sign(79, 21, ['"FORE STREET and THE HARBOUR: down." "THE GREEN and TOM\'S FARM: west."', '"LAUNCH SITE: east, over the bridge. Hard hats beyond the gate."']);
            put('busStop', 86, 22, { kind: 'bus', id: 'village', label: 'Bus stop' });
            // The green
            pen.scatter(TREES, 5, [[47, 25], [61, 25], [61, 27], [47, 27]], { gap: 0 }); put('tree2', 38, 26); put('bench', 48, 25, { fp: [2, 1] });
            // Farmer Tom's
            house('h_barn', 29, 14, { name: 'Farmer Tom\'s barn', lines: ['Farmer Tom\'s barn. A cow looks out at you, then hides something that looks a lot like a set of minutes.'] });
            each([[35, 13], [36, 14], [28, 15]], 'hay'); put('scarecrow', 25, 8, { lines: ['A scarecrow in a flying helmet. Farmer Tom says it\'s "a tribute". The crows have started bringing it sandwiches.'] });
            [[21, 29, 7, 'cabbage'], [21, 29, 9, 'cabbage'], [39, 46, 6, 'carrots'], [39, 46, 8, 'carrots'], [40, 46, 12, 'cabbage'], [85, 95, 7, 'wheat'], [85, 95, 8, 'wheat'], [85, 95, 10, 'wheat'], [103, 113, 9, 'wheat'], [103, 113, 10, 'wheat'], [103, 113, 12, 'wheat'], [104, 114, 20, 'carrots'], [104, 114, 22, 'cabbage'], [85, 94, 16, 'cabbage']].forEach(function (c) { for (var x = c[0]; x <= c[1]; x++) if ((x * 7 + c[2]) % 9 && pen.free(x, c[2]) && !(c[2] === 8 && x === 25)) put(c[3], x, c[2]); });
            [[20, 30, 11], [38, 47, 10], [39, 47, 14], [84, 95, 12], [84, 88, 18], [94, 95, 18], [102, 107, 15], [111, 114, 15]].forEach(function (f) { hedgerow(f[0], f[2], f[1], f[2]); });
            lore('gmStone', 60, 13, 'initials', 'A carved stone', ['An old stone by the mill pond, carved with a heart: "G + M".', 'Gus and Mabel. Someone has left a little bunch of wild flowers on it.'], { reward: { wood: 15 } });
            each([[52, 5], [66, 5], [55, 13]], 'tree2'); put('bench', 61, 11, { fp: [2, 1] }); cache(51, 10);

            /* ===== Gus's cove ===== */
            look('boatGus', 17, 73, [3, 1], ['A little blue fishing boat, pulled up on the sand where nobody would ever look. Painted on the side: "GUS".', 'Of course he had a boat. And a secret cove.']);
            lore('bottle', 18, 67, 'bottle', 'A message in a bottle', ['Wedged in the rocks: a bottle with a rolled-up note inside.', '"To whoever finds this: I am going to the stars one day. Signed, Gus, aged nine."', 'There\'s a little gem in the bottom of the bottle.'], { reward: { gem: 4 } });
            put('caveMouth', 20, 67, { fp: [2, 1], kind: 'passage', label: 'Back through the tunnel', to: { x: 37, y: 63 } }); cache(22, 71); put('campfire', 19, 70, { fp: [2, 1] });

            /* ===== The people with jobs for you ===== */
            pen.person('mo', 72, 48); pen.person('ned', 41, 69); pen.person('pip', 52, 54); pen.person('okafor', 52, 22); pen.person('bram', 84, 22); pen.person('tom', 33, 15); pen.person('pemberton', 73, 19); pen.person('robin', 68, 20);
            pen.citizens(12, 38, 48, 80, 53); pen.citizens(14, 34, 18, 90, 82);

            /* ===== Along the road ===== */
            sign(106, 33, ['"HARTLEY. Please drive carefully." Someone has added: "and launch carefully".', 'Pointing the other way: "LAUNCH SITE, over the bridge".']);
            each([[99, 30], [113, 37], [114, 47], [127, 51]], 'lampPost');
            sign(134, 63, ['A fingerpost at the crossroads.', '"HARTLEY: west, over the bridge." "SPACEDUDE LAUNCH SITE: south. NO CASUAL VISITORS. (Visitors welcome.)" "TELESCOPE HILL and THE LAKE: north-east." "FISHERMAN\'S BEACH: south-west."']);
            put('well', 139, 59, { fp: [2, 1], kind: 'lore', id: 'well', name: 'The crossroads well', lines: ['An old stone well at the crossroads, halfway between the village and the farm. You drop a pebble in and count... seven seconds.', 'Somebody carved "G + M" into the stones. The G used to be something else.'] });
            put('bench', 132, 59, { fp: [2, 1] }); put('milestone', 112, 42, { label: 'Read', lines: ['A milestone. "HARTLEY 1". The other side says "NOWHERE MUCH 1", crossed out, and "SPACE 62". (It is 62 miles. Straight up. Somebody looked it up.)'] });
            // The moor, with its standing stones
            [[99, 53], [103, 55], [105, 59], [103, 63], [98, 63], [96, 58]].forEach(function (p) { if (pen.free(p[0], p[1], 1, 1, '.:')) put('standing', p[0], p[1]); });
            lore('standing', 100, 58, 'stones', 'The Six Sisters', ['A ring of old stones on the moor, with one in the middle. They say if you count them twice you get a different number.', 'You count seven. Then six. Then one of them coughs, and you stop counting.'], { reward: { gem: 5 } });
            // Telescope hill, the lake, and the thing in the woods
            lore('telescope', 169, 35, 'telescope', 'A rusty telescope', ['A rusty telescope on a tripod, pointed straight up.', 'Gus used to come out here to look at the stars. You take a look. The Moon looks close enough to touch.']);
            put('bench', 171, 35, { fp: [2, 1] }); put('shack', 176, 42, { fp: [2, 1], lines: ['A boathouse by the lake. A sign on the door: "GONE FISHING". A second sign: "IN THE LAKE. BY ACCIDENT."'] }); put('dinghyB', 184, 42, { fp: [2, 1], floats: true });
            lore('satellite', 192, 62, 'satellite', 'A crashed satellite', ['A crashed satellite, half buried in the dirt. "PROPERTY OF..." The rest is scorched off.', 'Its panels are cracked, but the frame is good Metal. You salvage what you can.'], { fp: [2, 1], reward: { metal: 25 } });
            house('h_c4', 158, 38, { name: 'The lake house', lines: ['A little house by the lake. "GONE FISHING", says a note on the door. The rods are leaning on the wall. The curtains are moving. They just don\'t want visitors.'] });
            // The woods: the charcoal burner's clearing, and Gus's sledge run
            put('shack', 185, 14, { fp: [2, 1], lines: ['A charcoal burner\'s hut, deep in the woods. The kettle\'s still warm. Two cups are out. You decide, firmly, to be somewhere else.'] }); put('campfire', 189, 13, { fp: [2, 1] }); put('barrels', 181, 11, { fp: [3, 1] });
            lore('stones', 193, 14, 'signature', 'Scratched on a rock', ['Someone has scratched a tally into this rock: forty-one little stars, and one big one.', 'Under the big one: "SAW IT MOVE. NOBODY BELIEVES ME. - GUS"'], { reward: { gem: 5 } });
            sign(181, 73, ['"LAUNCH SITE, back gate: south." "THE LAKE and TELESCOPE HILL: north."', 'Someone has drawn a small satellite, falling, with an arrow pointing up the path.']);
            // Fisherman's beach
            put('shack', 132, 113, { fp: [2, 1], lines: ['A fishing hut on the beach. Somebody has painted "THE OFFICE" over the door. There is a tiny printer inside, made of driftwood. It\'s jammed.'] }); put('campfire', 128, 115, { fp: [2, 1] }); put('dinghyA', 135, 119, { fp: [2, 1] }); put('pots', 131, 118, { fp: [2, 1] });
            [[118, 6], [97, 72], [208, 40], [160, 58], [210, 108], [127, 118], [141, 24]].forEach(function (p) { cache(p[0], p[1]); });

            /* ===== The launch site ===== */
            var B = SITE, gate = [90, 95];
            for (var x = B[0]; x <= B[2]; x += 2) if (x < 176 || x > 180) put('siteFence', x, B[1] - 1, { fp: [2, 1] });
            for (var y = B[1]; y <= B[3]; y++) { if (y < gate[0] || y > gate[1]) if (pen.free(B[0] - 1, y, 1, 1, '.:')) put('siteFenceV', B[0] - 1, y); if (pen.free(B[2] + 1, y, 1, 1, '.:')) put('siteFenceV', B[2] + 1, y); }
            put('siteSign', 144, 89, { fp: [3, 1], label: 'Read', lines: ['"SPACEDUDE LAUNCH SITE. Formerly Gus\'s farm. HARD HATS. LOUD NOISES. NO REFUNDS."', 'Below, stamped by the council: "ALL MACHINES TO STAY INSIDE THE FENCE. YES, ALL OF THEM. REGARDS, R. PEMBERTON (PLANNING)".'] });
            put('lampPost', 143, 90); put('lampPost', 146, 97); put('busStop', 144, 96, { kind: 'bus', id: 'site', label: 'Bus stop' });
            sign(143, 86, ['"HARTLEY and THE HARBOUR: back up the road, over the bridge." "ORE BANK: past the workshop. CRYSTAL HOLLOW: straight on, up the far end. OIL SEEPS: follow your nose."']);
            put('h_workshop', 155, 89, { fp: [3, 2], tall: true, kind: 'lore', id: 'workshop', name: 'Gus\'s old workshop', lines: ['Gus\'s old workshop, all but swallowed by ivy. Through a gap in the boards: a workbench, a model of the Moon, and something large, under a sheet.', 'Painted over the door, faded: "MIND THE GAP BETWEEN HERE AND THE STARS".'] });
            each([[163, 92], [182, 92], [163, 104], [182, 104]], 'lampPost'); put('crate', 159, 90); put('barrels', 160, 90, { fp: [3, 1] });
            // Gus's vegetable patch (js/farm.js)
            [[149, 86], [150, 86], [151, 86], [149, 88], [150, 88], [151, 88]].forEach(function (q, i) { var p = put('wl_plot0', q[0], q[1], { kind: 'plot' }); if (p) p.plot = i; });

            /* ===== What there is to harvest ===== */
            // Each deposit has its own ground (data/nodes.js). The middle of the site is left clear for everything else
            pen.deposit('ore', 'rock', 7, [[163, 81], [175, 81], [176, 87], [174, 91], [163, 91], [161, 87]], { rich: 0.14 });           // the ore bank, beside the yard
            pen.deposit('ore', 'rock', 7, [[188, 101], [203, 101], [204, 109], [197, 112], [187, 109]], { rich: 0.34 });              // the red seam: further off, and richer
            pen.deposit('gem', 'crystal', 9, [[187, 80], [203, 80], [205, 88], [201, 94], [189, 94], [185, 88]], { rich: 0.18 });       // the crystal hollow
            pen.seeps('oil', 16, 4, [[165, 114], [188, 113], [201, 116], [199, 124], [172, 125], [163, 121]]);                          // oil seeps, a few of them gushers
            pen.deposit('wood', 'tree', 34, [[148, 99], [160, 100], [162, 108], [160, 119], [150, 124], [148, 112]], { rich: 0.16, gap: 1, spread: true });      // Gus's wood
            pen.deposit('wood', 'tree', 11, [[148, 79], [160, 79], [160, 85], [153, 87], [148, 88]], { rich: 0.12, gap: 1, spread: true });
            // Out in the valley, for whoever's passing with a pick
            pen.deposit('ore', 'rock', 7, [[121, 66], [131, 64], [134, 72], [128, 78], [121, 75]], {}); pen.deposit('ore', 'rock', 5, [[128, 32], [138, 33], [139, 42], [130, 43]], {});
            pen.deposit('gem', 'crystal', 6, [[200, 50], [212, 52], [211, 62], [202, 63]], {});
            sign(162, 94, ['"ORE BANK. MINERS ONLY." Under it, in biro: "And drills. We\'re not snobs."']);
            sign(187, 95, ['"CRYSTAL HOLLOW: up. RED SEAM: down." An arrow points at you. It says "HARD HAT?"']);
            sign(163, 112, ['"OIL SEEPS. NO SWIMMING, PADDLING OR SPLASHING." Beside it stands one abandoned welly.']);
            sign(163, 101, ['"GUS\'S WOOD." And, carved much deeper: "PLEASE KNOCK. OWLS."']);
            // Woods: thick ones along the north and east, looser ones elsewhere
            var woods = [[70, [[128, 4], [216, 4], [216, 26], [176, 28], [150, 34], [134, 24]]], [60, [[146, 44], [178, 46], [206, 50], [214, 76], [150, 76], [142, 64]]], [26, [[101, 36], [113, 46], [115, 80], [110, 100], [98, 88], [100, 74]]], [14, [[122, 84], [138, 88], [146, 120], [126, 110]]], [10, [[208, 80], [216, 80], [216, 120], [208, 120]]], [16, [[66, 2], [84, 2], [82, 14], [66, 13]]], [10, [[18, 18], [32, 16], [34, 30], [22, 40]]], [7, [[88, 58], [98, 60], [98, 78], [92, 74]]]];
            woods.forEach(function (w) { pen.scatter('tree', w[0], w[1], {}); pen.scatter(TREES, Math.round(w[0] * 0.9), w[1], { gap: 0 }); pen.scatter('bush', Math.round(w[0] * 0.35), w[1], { gap: 0 }); });
            // Tall grass and wild flowers
            var all = [[2, 2], [214, 2], [214, 126], [2, 126]]; pen.scatter(['tuft', 'tuft2', 'tuft', 'flowersA', 'flowersC', 'tuft2', 'flowersB'], 900, all, { gap: 0, pass: true });
            pen.scatter('stones', 30, all, { not: SITE });
            // The edge of the map: too thick to walk through
            for (x = 18; x < pen.W; x++) for (y = 0; y < 2; y++) if ((x + y) % 2 === 0 && pen.free(x, y, 1, 1, '.')) put(TREES, x, y); else if (pen.free(x, y, 1, 1, '.')) put('bush', x, y);
            for (y = 2; y < 122; y++) for (x = pen.W - 2; x < pen.W; x++) if (pen.free(x, y, 1, 1, '.')) put((x + y) % 2 ? 'bush' : TREES, x, y);
        }
    };
}(SC));
