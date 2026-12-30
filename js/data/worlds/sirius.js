/*
 * Sirius Prime, and the city of Brightspire: a plan of the whole map, drawn with the pen in js/world/valley.js
 * (docs/WORLDS.md explains it). Everything is in map tiles; north is up. Why it's all where it is: docs/worlds/sirius.md
 *
 * BRIGHTSPIRE is long and thin, because everybody wanted to live by the Gilt, which is a river of light. The street
 * runs down the north bank with buildings shoulder to shoulder, all facing the water. Going downstream, east to west:
 *   The Kilns: hot. This is where the glass gets blown.        The High Street: shops, every colour at once.
 *   The Hearth: a square off the street, with the First Flame in it and buildings most of the way round.
 *   Dazzle Row: tall, pale and pleased with itself.             The Dimmings: violet, and as near as they get to shade.
 * Narrow lanes wander up from the street to terraces that step up and down with the hill, and then to homes with gardens. Bridges cross to the Quiet Side,
 * which is a path by the water, lawns and more gardens. Lamp Walk goes down through the middle of it to the South Gate.
 * The street is glass, poured in slow sheets. The lanes are only sand.
 *
 * YOU LAND on the Glass Flats in the south-west, with room for machines, and follow the road and then the lamps.
 *
 * It's never dark here, so nobody agrees when it's bedtime. Half of them are up with the first sun and half
 * with the second. `night` is what they say late on, when the first-sun people are turning down.
 */
(function (SC) {
    'use strict';

    // The middle of the river, anywhere in the city; and the row that the buildings on the street stand on
    var BEND = [[54, 73], [80, 73], [96, 69], [104, 68], [120, 68], [136, 62], [150, 61], [166, 61], [172, 59]];
    function river(x) { for (var i = 1; i < BEND.length - 1 && BEND[i][0] < x; i++) { } var a = BEND[i - 1], b = BEND[i], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); }
    function kerb(x) { return x < 77 ? 65 : x < 97 ? 63 : x < 126 ? 61 : 55; }

    SC.world('sirius', {
        W: 216, H: 138, seed: 9999, civ: 'sirius',
        spawn: [38, 114], lander: [38, 112],
        keep: [[54, 22, 178, 98], [28, 20, 58, 48], [174, 6, 210, 32], [76, 108, 90, 120], [170, 84, 206, 120]], keepText: 'Not here: people live, swim or sulk here',
        names: [{ x: 38, y: 110, name: 'Glass Flats' }, { x: 111, y: 56, name: 'The Hearth' }, { x: 111, y: 96, name: 'South Gate' }, { x: 66, y: 66, name: 'The Dimmings' }, { x: 86, y: 64, name: 'Dazzle Row' }, { x: 108, y: 34, name: 'Cinder Lane' }, { x: 161, y: 56, name: 'The Kilns' }, { x: 139, y: 57, name: 'High Street' }, { x: 134, y: 76, name: 'The Quiet Side' },
            { x: 192, y: 54, name: 'The Choir' }, { x: 182, y: 100, name: 'The Quench' }, { x: 42, y: 34, name: 'The Relay Track' }, { x: 73, y: 11, name: 'The First Lamp' }, { x: 102, y: 128, name: 'Lightfall' }, { x: 24, y: 82, name: 'The Pock Field' }, { x: 192, y: 18, name: 'The Shade' }, { x: 82, y: 114, name: 'Bonfire Bill\'s' }],

        /* ---------- How it looks ---------- */
        sheets: ['stars', 'sirius', 'brightspire', 'sparks'],
        art: {
            ground: ['#c2cbee', '#d2daf6', '#dfe5fa', '#ffffff'], pave: ['#8a95cf', '#a3aee0', '#b1bdea', '#c2cef3', '#e4ecfd'], square: ['#b39ccb', '#e0d2ee', '#ebdff5', '#f5ebfb', '#ffffff'], rock: ['#b2bfe8', '#8797d0', '#6070ae', '#434f88'],
            dirt: ['#e4cfb0', '#efdcbd', '#f7e8cc', '#fff6e2'], green: ['#7cc0a6', '#90d2b2', '#a6e0bf', '#d0f5da'], sand: ['#3b3a72', '#474682', '#525192', '#6b6aae'], field: ['#b98896', '#cf9ea2', '#dfb3ae', '#f2d0c2'], boards: ['#17628c', '#5fd0d4', '#8fe4dc', '#f0fffa'],
            water: ['#fdb53e', '#ffc44e', '#ffd566', '#ffe693', '#fffbe0'], cold: ['#2c5cae', '#3f7cc8', '#5ba4de', '#8cccf0', '#dcf6ff'], lip: ['#0e3358', '#2a9cb8', '#5fd0d4', '#e4fff6'], kind: 'sinter', squareKind: 'sinter'
        },
        air: { lamps: 0.45 },
        garden: { hedge: 's_wall', lone: 's_wall0', slabs: ['s_slabA', 's_slabB', 's_slabH'], shrub: 's_globeY', flowers: ['s_tulipP', 's_bellB'], lawn: 'g' },

        /* ---------- What there is to dig ---------- */
        deposits: { exotic: { name: 'the singing ground', keep: 'Exotic Extractors', look: { ground: ['#8fb0c8', '#a2c4d6', '#b6d8e2', '#d8f2f2'], bit: ['#4a9a94', '#6fe0c0', '#d6fff0'], rich: ['#2f8a80', '#5ff0c8', '#ffffff'],
            lumps: ['#1f5a64', '#2f9a8c', '#5fd8b4', '#a4f8dc', '#f0fffa'], best: ['#1a4a78', '#2fa0c0', '#5ff0dc', '#c0fff0', '#ffffff'], shards: true } } },
        machines: { extractor: { on: 'exotic', desc: 'Pulls Exotic Matter out of alien ground. Works on any world around another star, wherever the ground is rich in it.' } },
        sideQuests: { emberPet: { item: { map: 'sirius', sprite: 'questEmber', name: 'Flicker the spark', at: [188, 60] } } },

        ground: function (pen) {
            var land = '.', way = '.:g';
            pen.area(land, [[8, 60], [6, 34], [16, 14], [40, 8], [62, 4], [96, 3], [130, 4], [168, 6], [204, 4], [212, 24], [210, 60], [213, 92], [204, 120], [178, 128], [150, 132], [120, 130], [108, 137], [92, 135], [70, 130], [40, 133], [14, 128], [6, 104], [10, 82]], 2.4);
            // Terraces cut into the slope behind the city
            pen.bank([[57, 41], [64, 40], [72, 37]]); pen.bank([[79, 35], [86, 35], [93, 36], [94, 28], [100, 26], [107, 25]]); pen.bank([[115, 23], [122, 24], [127, 29], [135, 30]]); pen.bank([[141, 29], [152, 30], [157, 36], [168, 41]]);
            pen.bank([[176, 30], [175, 20], [177, 10], [186, 6], [200, 7], [207, 12], [208, 22], [205, 30], [192, 33], [182, 32], [176, 30]]);
            // The only shadow on the planet (its ground is `sand`, painted dark)
            pen.area(':', [[177, 29], [177, 20], [179, 11], [187, 7], [200, 8], [206, 13], [207, 22], [204, 29], [192, 32], [182, 31]], 0.3, '.');
            // Ridges, and pools where the light has collected
            [[[8, 46], [14, 49], [20, 47]], [[56, 124], [64, 119], [72, 121]], [[154, 118], [160, 121], [168, 119]], [[137, 22], [144, 24], [152, 24]], [[34, 12], [44, 14], [52, 12]], [[186, 78], [194, 80], [199, 77]], [[10, 104], [17, 106], [22, 104]]].forEach(function (b) { pen.bank(b); });
            [[[62, 18], 3], [[16, 62], 3], [[126, 116], 3], [[196, 84], 2.6], [[160, 14], 3], [[70, 127], 2.4], [[20, 30], 2.4], [[186, 122], 2.4]].forEach(function (p) { var c = p[0], r = p[1]; pen.area('r', [[c[0] - r * 1.5, c[1]], [c[0] - r * 0.7, c[1] - r * 0.9], [c[0] + r * 0.8, c[1] - r], [c[0] + r * 1.6, c[1]], [c[0] + r * 0.6, c[1] + r * 0.9], [c[0] - r * 0.8, c[1] + r * 0.8]], 0.8, '.'); });
            // The city's lawns
            pen.area('g', [[60, 44], [74, 41], [92, 41], [97, 28], [124, 28], [130, 34], [152, 35], [158, 42], [171, 46], [172, 62], [168, 76], [152, 80], [128, 82], [122, 97], [96, 97], [92, 90], [62, 90], [60, 78], [60, 70]], 1.6, '.');
            pen.rect('g', 58, 44, 74, 65, '.');
            // The Gilt: from its spring, round behind the Kilns, down past everybody's front, and out to the edge of the world
            var run = []; for (var x = 172; x >= 60; x -= 4) run.push([x, river(x)]);
            pen.area('r', [[112, 2], [123, 2], [125, 9], [120, 13], [113, 12]], 0.8);
            pen.line('r', [[121, 9], [132, 13], [146, 18], [160, 23], [170, 30], [175, 39], [176, 50]].concat(run, [[55, 76], [52, 84], [56, 94], [70, 101], [88, 104], [99, 109], [106, 118], [105, 127], [101, 138]]), 4); pen.rect('~', 102, 136, 106, 137);
            // The Quench is only water
            pen.area('q', [[180, 96], [188, 91], [199, 94], [203, 104], [197, 114], [184, 115], [176, 107]], 1.8); pen.rect('w', 176, 103, 188, 104, 'q');

            /* ---------- Streets: the one by the river is glass, the Hearth is glass with a blush on it, and the lanes are only sand ---------- */
            var y, yy; for (x = 56; x <= 171; x++) { for (y = kerb(x) + 1; pen.at(x, y) !== 'r' && y < 76; y++) pen.rect('c', x, y, x, y); while (pen.at(x, y) === 'r') y++; if (x > 60) pen.rect('d', x, y, x, y + 1, '.g'); }
            pen.rect('s', 97, 50, 125, 61); pen.rect('c', 126, 51, 127, 61);
            // Lanes along the slope, which go up and down with it: [from here on, this is the top of the lane]
            function lane(to, steps) {
                function top(x) { for (var i = steps.length - 1; i > 0 && steps[i][0] > x; i--) { } return steps[i][1]; }
                for (var x = steps[0][0]; x <= to; x++) pen.rect('d', x, top(x), x, Math.max(top(x), x > steps[0][0] ? top(x - 1) : 0, x < to ? top(x + 1) : 0) + 1, '.g');
            }
            function climb(pts, wide) { pen.line('d', pts, wide || 2, '.g'); }
            lane(94, [[57, 58], [67, 57], [70, 56], [76, 55], [79, 54], [87, 55], [90, 56]]);                       // Halfshade
            lane(94, [[58, 51], [63, 50], [67, 48], [72, 47], [77, 46], [81, 45], [85, 46], [89, 48]]);              // Top Shade
            lane(126, [[95, 43], [99, 42], [107, 41], [109, 40], [116, 41], [124, 42]]);                              // Cinder Lane
            lane(122, [[98, 36], [103, 35], [108, 34], [112, 33], [117, 34]]);                                        // ...and the top of it
            lane(151, [[127, 42], [132, 41], [136, 40], [139, 39], [147, 40]]);                                      // Sunny Side
            lane(171, [[126, 49], [136, 48], [139, 47], [152, 47], [157, 48], [160, 49], [166, 48]]);                // Back Lane, and Clinker Row
            // ...lanes up it, which wander, and never go straight on from one to the next...
            climb([[56, 67], [57, 62], [55, 57], [57, 52]]); climb([[76, 65], [75, 61], [71, 58], [71, 52], [74, 48]]); climb([[95, 63], [96, 58], [94, 53], [95, 48], [96, 44]]);
            climb([[111, 49], [110, 45], [111, 40], [110, 35]], 3); climb([[98, 37], [97, 40], [97, 43]]); climb([[122, 35], [125, 38], [126, 42]]); climb([[126, 43], [127, 47], [126, 50], [127, 55]]);
            climb([[142, 55], [140, 51], [140, 45], [138, 41], [138, 37]]); climb([[151, 41], [152, 45], [151, 50], [153, 55]]); climb([[171, 49], [173, 53], [172, 57]]);
            pen.line('d', [[111, 35], [112, 30], [109, 23], [112, 17], [111, 11]], 3, '.g'); pen.line('d', [[75, 48], [76, 42], [76, 36], [68, 31], [56, 30]], 2, '.g#'); pen.line('d', [[138, 38], [138, 31], [146, 26]], 2, '.g#');
            // ...and the ones on the Quiet Side
            lane(92, [[65, 85], [70, 86], [77, 87], [82, 86], [86, 84]]); lane(110, [[96, 82], [101, 83]]); lane(126, [[112, 83], [117, 82], [121, 81]]);
            lane(156, [[127, 77], [132, 76], [147, 75]]); lane(110, [[98, 93], [102, 92]]); lane(122, [[112, 92], [117, 93]]);
            climb([[75, 74], [77, 79], [76, 86]]); climb([[96, 70], [93, 77], [95, 83], [92, 85]]); climb([[127, 66], [127, 76], [126, 82]]); climb([[142, 64], [139, 70], [141, 76]]); climb([[154, 64], [158, 70], [155, 76]]);
            pen.rect('c', 110, 70, 112, 97, '.gd'); pen.rect('c', 105, 94, 118, 97, '.gd');
            // Bridges, each poured in one go
            [[75, 76], [95, 96], [110, 112], [126, 127], [141, 142], [160, 161]].forEach(function (b) { pen.rect('c', b[0], 56, b[1], 76, 'r'); });
            // The glass beds
            pen.rect('f', 146, 81, 152, 82, '.g'); pen.rect('f', 146, 84, 152, 85, '.g'); pen.rect('f', 80, 91, 90, 92, '.g');

            /* ---------- Roads ---------- */
            pen.line('d', [[111, 98], [110, 105], [107, 110], [96, 112], [84, 112], [70, 109], [56, 112], [38, 116]], 3, way); pen.area('d', [[31, 110], [45, 110], [48, 115], [44, 120], [32, 120], [28, 115]], 1, way);
            pen.line('d', [[112, 98], [118, 104], [128, 107], [142, 109], [156, 112], [167, 104], [174, 98], [181, 103]], 2, way);
            pen.line('d', [[164, 65], [170, 63], [175, 61], [180, 60], [184, 65], [190, 67], [200, 66], [206, 74], [207, 84]], 2, way); pen.line('d', [[178, 60], [177, 72], [179, 84], [175, 98]], 2, way); pen.line('d', [[180, 60], [181, 48], [181, 40], [182, 35]], 2, way);
            pen.line('d', [[57, 68], [51, 62], [44, 58], [41, 50], [40, 44]], 2, way); pen.line('d', [[46, 60], [34, 68], [26, 78], [25, 92], [32, 108]], 2, way);
            pen.line('d', [[110, 14], [100, 11], [88, 13], [75, 12]], 2, way); pen.line('d', [[54, 32], [50, 40], [40, 43], [30, 40], [26, 32], [30, 24], [40, 21], [50, 24], [54, 32]], 3, way);
            pen.rect('c', 96, 110, 106, 112, 'r.dg');
            [[24, 80, 3], [18, 88, 2], [30, 88, 2], [17, 76, 2], [32, 76, 2], [22, 92, 2], [136, 122, 3], [64, 122, 2], [66, 14, 2], [156, 9, 3], [204, 40, 2]].forEach(function (c) { pen.crater(c[0], c[1], c[2]); });
        },

        /* ---------- What stands on it ---------- */
        things: function (pen) {
            var put = pen.put;
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward, pass: o.pass }); }
            function sign(x, y, lines) { put('s_sign', x, y, { label: 'Read', lines: lines }); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: { exotic: 12, meteorite: 30, plasma: 15 } }); }
            // Shoulder to shoulder, all standing on row y (or a row each, up the slope): [sprite, left, how wide, name, what you see, more]
            function row(y, list) { list.forEach(function (q, i) { pen.house(q[0], q[1], y.length ? y[i] : y, Object.assign({ fp: [q[2], 2], name: q[3], lines: q[4] ? [].concat(q[4]) : undefined }, q[5])); }); }
            // Homes with gardens, side by side, sharing their walls: every wall is closed, with a gate on to the lane below
            var G = [['s_tulipR', 's_starY'], ['s_tulipB', 's_bellV'], ['s_starP', 's_tulipY'], ['s_bellG', 's_starB'], ['s_tulipP', 's_bellR'], ['s_starV', 's_bellY']], gi = 0;
            function wallUp(L, y0, R, y1) { for (var b = y0; b <= y1; b++) for (var a = L; a <= R; a++) if ((a === L || a === R || b === y0) && '.g'.indexOf(pen.at(a, b)) >= 0 && pen.free(a, b)) pen.hedgerow(a, b, a, b); }
            function gardens(ys, list) { list.forEach(function (q, i) { gi++; var x = q[1], y = ys[i]; put('s_gate', x + 1, y + 3, { pass: true }); pen.home(q[0], x, y, Object.assign({ name: q[2], lines: [q[3]], front: 3, sides: 'lr', path: 'd', flowers: G[gi % 6], shrub: 's_globe' + 'PBVY'[gi % 4], mail: gi % 3 ? 's_post' : null }, q[4])); wallUp(x - 1, y - 2, x + 3, y - 1); }); }
            function bridge(a, b) { [[a - 1, 's_railL'], [b + 1, 's_railR']].forEach(function (q) { for (var y = 56; pen.at(q[0], y) !== 'r'; y++) { } while (pen.at(q[0], y + 1) === 'r') y++; put(q[1], q[0], y, { floats: true }); }); }
            function bank(x, down) { for (var y = kerb(x) + 1; pen.at(x, y) !== 'r'; y++) { } if (down) { while (pen.at(x, y) === 'r') y++; return y + 2; } return y - 1; }       // the tile by the water: on the street, or (down) on the lawn over the river

            /* ===== The Hearth: built up on three sides, and open to the river on the fourth ===== */
            lore('s_firstflame', 109, 57, 'flame', 'The First Flame', ['It fell out of the sky, very small and very hot, and it has never gone out. Everybody else came to stand round it.', 'A sign on the edge of the dish: "PLEASE DO NOT BLOW". A second sign: "NOT EVEN FOR A BIRTHDAY".'], { fp: [5, 3] });
            row(49, [['s_library', 97, 4, 'The Stone Library', ['The Stone Library. Every book is carved in rock, and so is the building. "PLEASE LIFT WITH YOUR KNEES."', 'The lending limit is one, or two with a wheelbarrow.']],
                ['s_hotel', 101, 3, 'The HO EL', 'The HO EL. It\'s a stack of bubbles, one letter in each, and one of them has popped. "ALL ROOMS WITH SUN. PLEASE STOP ASKING."'],
                ['s_mayor', 104, 6, 'The Mayor\'s Parlour', 'Three great lenses, holding each other up by leaning. A red ribbon hangs across the front. One end of it is slightly smoking.'],
                ['s_theatre', 117, 5, 'The Grand Finale', 'The Grand Finale. Tonight: "GOODBYE FOR EVER". Tomorrow: "GOODBYE FOR EVER (MATINEE)". There\'s a loyalty card.'],
                ['s_constable', 122, 3, 'The Constabulary', 'The Constabulary. You can see right through it. A poster says "HAVE YOU SEEN THIS MAN?" It\'s a drawing of a flame. It\'s everybody.']]);
            put('s_temple', 113, 49, { fp: [4, 2], tall: true, kind: 'lore', id: 'palace', name: 'The Spire of Dawn', lines: ['Three strands of glass, wound as high as they\'d go before they set, to catch both sunrises.', 'At the top, they say, it is never dark. Not even for a moment. It isn\'t at the bottom, either, but it\'s a lovely view.'] });
            row(55, [['s_bank', 97, 3, 'The Warm Bank', 'The Warm Bank. All the money\'s in one big lump. You can take out whatever you can saw off.'], ['s_mirrors', 122, 3, 'Mirrors', 'Mirrors. In a city like this, stopping to look at one is like being shouted at by the sun.']]);
            row(61, [['s_tea', 97, 3, 'Very Hot Tea', 'Very Hot Tea. You order it by holding up fingers: one for "scalding", two for "worse". Nobody\'s ever held up three.'], ['s_trims', 122, 3, 'Trims & Wicks', 'Trims & Wicks. "A LITTLE OFF THE TOP?" says the card. Underneath: "IT GROWS BACK IN A SECOND. YOU STILL HAVE TO PAY."']]);
            lore('s_fountain', 105, 61, 'plaza', 'The Twin Sun Fountain', ['Two lips of glass, one for each sun, pouring liquid light into the same dish.', 'Ember\'s people say that if you make a wish here, both suns hear it. Then they discuss it.'], { fp: [2, 1] });
            look('s_stall_ices', 101, 54, [4, 1], ['Ice lollies! The sticks are the only part that\'s still here. There was one a second ago. You saw it.'], 'Browse'); look('s_stall_shadow', 117, 54, [4, 1], ['Hand-made shadows, imported. "NO REFUNDS IF IT GETS AWAY".'], 'Browse');
            look('s_stall_toast', 101, 59, [4, 1], ['Toast. Only toast. It was all sorts of things this morning.'], 'Browse'); look('s_stall_cards', 117, 59, [4, 1], ['A rack of postcards of the dark. There are a lot of thumbprints on them.'], 'Browse');
            each([[105, 52], [115, 52]], 's_bench', { fp: [2, 1] }); each([[106, 55], [115, 55]], 's_benchC', { fp: [2, 1] }); each([[101, 56], [119, 56]], 's_table'); each([[108, 60], [114, 60], [103, 51], [117, 51]], 's_lamp'); each([[100, 57], [121, 57]], 's_gathers');
            look('s_statue', 116, 61, [1, 1], ['A plinth with a ribbon on it, and nobody on top. It says "THE MAYOR (BACK IN FIVE MINUTES)".']); look('s_notice', 119, 61, [1, 1], ['"LAMP FORTY SOCIETY: FRIDAYS. BRING A BOX." "FOR SALE: ONE BICYCLE, VERY FLAT." "FIRE DRILL TUESDAY. PLEASE REMAIN ON FIRE."']);

            /* ===== The High Street, upstream of the Hearth: shops, shoulder to shoulder, looking at the water ===== */
            row(55, [['s_wick', 128, 3, 'Wick\'s Wares', 'Wick\'s Wares. It was blown in a hurry on a hot day, and it\'s been sagging ever since. So have the shelf, and most of the ladles.'],
                ['s_bakery', 131, 4, 'The bakery', 'A bakery in the back half of a spaceship. The city has grown over the join. "ABANDON HUNGER, ALL YE WHO ENTER."'], ['s_buckets', 135, 3, 'Buckets', 'Buckets. Sand buckets, water buckets, and one bucket of buckets, "FOR EMERGENCIES INVOLVING BUCKETS".'],
                ['s_rare', 138, 3, 'The Rare Steak', 'The Rare Steak. Today\'s menu: toast, toasted toast, and "soup" in inverted commas.'], ['s_candles', 143, 3, 'Wax & Wane', 'Wax & Wane, candlemakers. A card on the counter: "THE STAFF ARE NOT FOR SALE. PLEASE CHECK FOR A PRICE TAG."'],
                ['s_shades', 146, 3, 'Shades', 'Shades. Sunglasses for people, sunglasses for houses, and a very small pair, "FOR YOUR OTHER SUNGLASSES".'], ['s_tailor', 149, 3, 'The Fireproof Tailor', 'The Fireproof Tailor. "SUITS THAT LAST THE WHOLE AFTERNOON." There\'s a rack of ones that didn\'t, reduced to clear. And to ash.']]);
            look('s_stall_flames', 131, bank(133), [4, 1], ['Flames, by the cup, in every colour. "TRY BEFORE YOU BUY". Everyone here has already tried.'], 'Browse'); look('s_stall_gloves', 145, bank(147), [4, 1], ['Oven gloves, in sizes from "small" to "whole person".'], 'Browse');
            each([[128, 58], [136, 58]], 's_lanterns', { fp: [4, 1], pass: true }); look('s_bucket', 137, 57, [1, 1], ['A bucket of sand, with a picture on it of a very relaxed family.']); each([[136, bank(137)], [150, bank(151)]], 's_benchA', { fp: [2, 1] }); each([[129, bank(129)], [139, bank(139)], [144, bank(144)], [152, bank(152)]], 's_lamp'); put('s_gathers', 143, 57); put('s_gathers', 151, 57);
            sign(128, 58, ['"THE HIGH STREET: right here. THE HEARTH: it\'s the big fire. You\'ve probably noticed."']);

            /* ===== The Kilns, at the top of the street, where it's hottest ===== */
            row(55, [['s_glassworks', 154, 6, 'The Glassworks', 'The Glassworks. Down the middle of the floor there\'s a chalk line. On one side it says "HIS". On the other side it also says "HIS".'],
                ['s_blaze', 160, 2, 'Number 2, The Kilns', 'Half a house. The other half is next door, and not speaking to it.'], ['s_brand', 162, 2, 'Number 2A, The Kilns', 'The other half of the house. It has its own way in, its own pearl, and its own opinion about where the saw went.'],
                ['s_matchbox', 164, 4, 'The Matchbox', 'An enormous matchbox, with somebody\'s feet at one end. The rough side has been covered with a thick blanket, and then with another blanket.'], ['s_storm', 168, 3, 'The Storm Kitchen', 'A big glass bowl with a small thundercloud in it. It smells delicious, and a bit like a plug.']]);
            each([[155, bank(155)], [164, bank(164)]], 's_jars', { fp: [2, 1] }); look('s_bucket', 158, bank(158), [1, 1], ['Sand. It goes in at one end of the Glassworks and comes out of the other as a vase, or somebody\'s spare room.']); each([[159, bank(159)], [167, bank(167)]], 's_lampR'); put('s_benchC', 162, bank(162), { fp: [2, 1] });
            row([46, 47, 48, 48, 47], [['s_whizz', 154, 3, 'Whizz Cottage', 'It goes up like a corkscrew, and stops where the last sneeze stopped it. A chart is headed "DAYS SINCE LAST SNEEZE". It says "0".'], ['s_v0', 157, 3, 'Number 1, Clinker Row', 'The step has melted, been replaced, and melted again. They\'ve given up and called it a slide.'],
                ['s_v1', 160, 3, 'Number 2, Clinker Row', 'Somebody is having a bath of hot coals, and singing.'], ['s_v20', 163, 3, 'Number 3, Clinker Row', 'A thermometer by the way in. It just says "YES".'], ['s_v2', 166, 3, 'Number 4, Clinker Row', 'It\'s still wobbling. They moved in on the Monday, and they were told to give it till Thursday.']]);

            /* ===== Dazzle Row, just downstream of the Hearth ===== */
            row(63, [['s_t2', 77, 8, 'Dazzle Terrace', 'Five homes, each a hand taller than the one beside it. The one on the end has started again from the bottom.'], ['s_corona', 85, 3, 'Corona House', 'The tallest thing in Dazzle Row, by one crown. Next door had a taller one. It was "in her light".'],
                ['s_number3', 88, 3, 'Number 3, Dazzle Row', 'Two curls of pink glass, leaning in to each other. One of them is holding a pearl. The other\'s keeping a place for one.'], ['s_observatory', 91, 4, 'The Observatory', 'One enormous eye, pointing at a small yellow star. Somebody has written "NICE" on the chart, and underlined it.']]);
            each([[79, bank(80)], [90, bank(91)]], 's_benchA', { fp: [2, 1] }); each([[78, bank(78)], [84, bank(84)], [93, bank(93)]], 's_lamp'); each([[82, bank(82)], [87, bank(87)]], 's_globeP');

            /* ===== The Dimmings, at the bottom ===== */
            row(65, [['s_lastember', 58, 3, 'The Last Ember', 'It\'s nine hundred years old, and it\'s been mended with gold more often than not. A note: "NOT OUT. RESTING. NO BELLOWS, PLEASE."'], ['s_teatime', 61, 3, 'Teatime', 'It\'s got a spout. There\'s a clock over the way in with only one number on it. It\'s four.'],
                ['s_snuffers', 64, 5, 'The Snuffer\'s Arms', null, { kind: 'way', id: 'snuffers', label: 'Go in', to: { map: 'snuffers' }, lines: [] }],
                ['s_blackout', 69, 3, 'The Blackout', 'It\'s wrapped up in the darkest glass there is, three layers deep. Light is coming out round the edges anyway.'], ['s_calm', 72, 3, 'The Calm House', 'One perfect ball of grey glass, very still. The mat says "BREATHE". The mat has been replaced quite recently.']]);
            each([[59, bank(60)], [64, 67]], 's_bench', { fp: [2, 1] }); each([[62, bank(62)], [69, bank(69)], [74, bank(74)]], 's_lampV'); put('s_sailB', 70, bank(72), { fp: [4, 1], pass: true }); each([[72, 67]], 's_table'); each([[68, bank(68)], [77, 69]], 's_gathers'); put('s_sailV', 63, bank(65), { fp: [4, 1], pass: true }); sign(77, 66, ['"THE DIMMINGS. Please keep your voice down, and yourself." Both words are underlined.']);

            /* ===== Terraces, up the first flight of lanes ===== */
            row([57, 56, 55, 54, 53, 54, 55], [['s_t0', 59, 8, 'Halfshade Terrace', 'Five homes with their pearls out, all polished. The people at the end have got theirs on a string, so it can go out for the day.'], ['s_v14', 67, 3, 'Number 6, Halfshade', 'Somebody\'s asleep in there. It lights up the whole lane. Next door are reading by it.'], ['s_v18', 73, 3, 'Number 7, Halfshade', 'A brass plate: "PIANO LESSONS". A second plate: "PIANO WANTED". A smell of hot varnish.'],
                ['s_v16', 76, 3, 'Number 8, Halfshade', 'A sign: "LODGER WANTED. MUST BE QUIET, TIDY, AND NOT A GAS."'], ['s_t1', 79, 8, 'Long Pour', 'Five homes, all poured before breakfast by one family of nine. You can see where somebody stopped for a sandwich.'], ['s_v10', 87, 3, 'Number 9, Halfshade', 'A nursery. Nineteen small sparks are having a nap, in the sense that some of them are lying down.'], ['s_v11', 90, 3, 'Number 10, Halfshade', 'Shadow puppets, against the glass. The shadows are doing their best.']]);
            row([41, 40, 39, 40], [['s_t3', 99, 8, 'Number 1 to 5, Cinder Lane', 'Five little shirts on one long line. Each has a sleeve singed, and it\'s always the same sleeve. It\'s a left-handed sort of family.'], ['s_small', 107, 2, 'The Small House', 'A very small house with a very strong floor. The path up to it is cracked in the shape of two feet.'],
                ['s_v8', 113, 3, 'Number 6, Cinder Lane', 'An old couple in the way in, on two chairs, warming their hands on each other.'], ['s_t4', 116, 8, 'Number 7 to 11, Cinder Lane', 'It\'s the last terrace before the hill. "TRADESMEN TO THE FRONT. EVERYONE ELSE, WHEREVER YOU LIKE, WE CAN SEE YOU."']]);
            row([48, 47, 46], [['s_t5', 128, 8, 'Number 1 to 5, Back Lane', 'Light from the first one, light from the second one, and a sign on the third: "NOTHING\'S BURNING. THIS IS JUST US."'], ['s_v22', 136, 3, 'Number 6, Back Lane', 'A mat made of slate. It says "COME IN". The one underneath says "SLOWLY".'], ['s_t6', 142, 8, 'Number 7 to 11, Back Lane', 'A flower pot so tidy that it\'s been given its own number. It\'s Number 7A. It gets post.']]);
            each([[69, 52], [146, 42], [133, 45], [82, 49]], 's_poplar'); each([[91, 52], [119, 38], [102, 39]], 's_glasstreeP'); each([[60, 60], [77, 57], [90, 58]], 's_lampV'); each([[104, 44], [118, 43], [130, 51], [145, 49], [162, 51]], 's_lamp');

            /* ===== Gardens, up the second ===== */
            gardens([47, 46, 44, 42, 41, 42, 44], [['s_v15', 60, 'Number 1, Top Shade', 'A sign on the gate: "NO HAWKERS, NO CIRCULARS, NO DRAUGHTS".'], ['s_v17', 64, 'Number 2, Top Shade', 'A row of snow globes on a ledge. They\'re just water globes now. One of them\'s boiling.'], ['s_v19', 68, 'Number 3, Top Shade', 'A family sitting in a row, watching a fire. It\'s the neighbours.'],
                ['s_v9', 78, 'Number 4, Top Shade', 'A smart little slot for letters, made of iron. Behind it, a tray, to catch the ash.'], ['s_halo', 82, 'Good Intentions', 'A house as neat as a pin. There\'s a brick on the lawn. It has been put there carefully, with a label: "SORRY".'], ['s_chapter', 86, 'Chapter One', 'A house like an open book, with the corner of page one turned down. All the pages are glass. They\'ve learnt.'],
                ['s_ycottage', 90, 'Y Cottage', 'Y Cottage. By the gate, a neat row of very small piles of ash, each one labelled "TO MY LOVE" and dated.']]);
            gardens([32, 31, 29, 30], [['s_v5', 100, 'Number 12, Cinder Lane', 'A cat flap, in the shape of a very small flame. There are scorch marks on both sides.'], ['s_welllit', 104, 'The Well-Lit House', 'It\'s made of nothing but lights. There isn\'t a corner to it. A sign on the gate: "BEWARE OF THE CUPBOARD".'],
                ['s_snowman', 114, 'Snowman\'s Rest', 'A portrait of somebody, in white glass, with a hat on. Six empty boxes from Barnard\'s World are stacked at the side. They\'re all damp.'], ['s_grate', 118, 'The Grate House', 'Scorch marks up one side, over the top and down the other. Somebody has been having fun. Somebody else has been holding a bucket.', { shrub: 's_bucket', grow: ['s_gnome'] }]]);
            gardens([38, 37, 35, 35, 36], [['s_v6', 129, 'Number 1, Sunny Side', 'A bed of glass flowers. The real ones lasted four seconds.'], ['s_v3', 133, 'Number 2, Sunny Side', 'There\'s a doorbell in a bucket of water, on its break.'], ['s_v4', 140, 'Number 3, Sunny Side', 'It drips. It\'s meant to. They paid extra for the drips.'],
                ['s_v7', 144, 'Number 4, Sunny Side', 'Somebody\'s barbecuing. You look again. Somebody\'s just sitting in the garden.'], ['s_v13', 148, 'Number 5, Sunny Side', 'A gleaming white bubble, warm to the touch. So is the gate. So is the "WET PAINT" sign.']]);
            each([[100, 38], [120, 36], [143, 41], [60, 53], [84, 47]], 's_lamp');

            // The light on the river, wherever there's room for four tiles of it
            for (var fx = 57, fn = 0; fx < 170; fx++) { var mid = Math.round(river(fx + 1.5)), wet = true; for (var a = fx; a < fx + 4; a++) for (var b = mid - 1; b <= mid + 1; b++) if (pen.at(a, b) !== 'r') wet = false; if (wet) { put(fn++ % 2 ? 's_flowA' : 's_flowB', fx, mid + 1, { fp: [4, 3], floats: true, pass: true, kind: 'rug' }); fx += 3; } }
            /* ===== The Quiet Side: a path by the water, lawns, and gardens ===== */
            [[75, 76], [95, 96], [110, 112], [126, 127], [141, 142], [160, 161]].forEach(function (b) { bridge(b[0], b[1]); });
            gardens([81, 82, 83, 82, 80], [['s_v28', 67, 'Number 1, The Quiet Side', 'Two ways in, side by side. One says "IN". The other says "OUT, OUT, SORRY, OUT".'], ['s_v32', 71, 'Number 2, The Quiet Side', 'A sign: "PLEASE KNOCK. DO NOT TOUCH. WE ARE ON FIRE."'], ['s_v33', 79, 'Number 3, The Quiet Side', 'Three bubbles, for three sisters, who all wanted the big one.'], ['s_v35', 83, 'Number 4, The Quiet Side', 'A rope ladder, out at the back. "FIRE ESCAPE", says the label. They\'ve crossed out "ESCAPE".'], ['s_v29', 87, 'Number 5, The Quiet Side', 'Somebody\'s planted five tall spikes and is living in the middle. They say it keeps the light off the tomatoes.']]);
            gardens([78, 79, 79, 79, 78, 77], [['s_v39', 98, 'Number 6, The Quiet Side', 'A big notice: "WE LIKE IT SMALL. IT\'S LESS TO HEAT." Someone\'s added: "YOU\'RE A FLAME, COLIN."'], ['s_v24', 102, 'Number 7, The Quiet Side', 'Somebody\'s out polishing the pearl. They breathe on it, and rub it, and it\'s got a little bit darker. They\'re delighted.'], ['s_v31', 106, 'Number 8, The Quiet Side', 'Everything in the garden is tied down with string. The string\'s on fire.'],
                ['s_v30', 114, 'Number 9, The Quiet Side', 'Someone in there is icing a cake against the clock. The clock is winning. The clock has got icing on it.'], ['s_v27', 118, 'Number 10, The Quiet Side', 'It leans, to see round the one in front. The one in front leans as well. There\'s been a letter.'], ['s_v23', 122, 'Number 11, The Quiet Side', 'A big bubble, a middling bubble, and a small one "FOR MOTHER, WHEN SHE VISITS". It\'s very small.']]);
            gardens([73, 72, 72, 71], [['s_v26', 129, 'Number 12, The Quiet Side', 'You can hear somebody practising the trumpet, one note at a time. It\'s a good note. They\'re not going to rush off it.'], ['s_v25', 133, 'Number 13, The Quiet Side', 'It\'s curled up tight round a pearl the size of a football. A card says "NOT FOR SALE. NOT EVEN TO YOU, DOREEN."'], ['s_v36', 144, 'Number 14, The Quiet Side', 'They blew it with a hole in the middle, for the view. Then next door blew theirs. Now it\'s a view of next door.'], ['s_v38', 148, 'Number 15, The Quiet Side', 'It goes off like a firework, and it\'s been like that since the housewarming. "WARMING" was the wrong word.']]);
            // Seats, facing the light
            [[66, 's_bench'], [82, 's_benchA'], [90, 's_bench'], [102, 's_benchA'], [117, 's_benchC'], [131, 's_benchA'], [146, 's_benchC'], [150, 's_benchA']].forEach(function (q) { put(q[1], q[0], Math.max(bank(q[0], 1), bank(q[0] + 1, 1)), { fp: [2, 1] }); });
            [[64, 's_lampV'], [72, 's_lampV'], [79, 's_lamp'], [86, 's_lamp'], [99, 's_lamp'], [105, 's_lamp'], [120, 's_lamp'], [133, 's_lampR'], [148, 's_lampR'], [158, 's_lampR']].forEach(function (q) { put(q[1], q[0], bank(q[0], 1)); }); look('s_scope', 93, bank(93, 1), [1, 1], ['A telescope for anyone to use. It\'s pointed at the sun. So is the spare. "NOW WASH YOUR EYES."']);
            put('s_stonebook', 108, 73, { label: 'Read', lines: ['A returned library book, too heavy to get over the bridge. It\'s called "Travelling Light".'] });
            sign(163, 67, ['"EAST GATE. The Choir: straight on. The Quench: right. Out there, somewhere: everything else."']); sign(56, 71, ['"WEST GATE. The Relay Track: up. The Pock Field: down, and please look up."']);

            /* ===== Lamp Walk, and the South Gate ===== */
            gardens([89, 88, 88, 89], [['s_allways', 99, 'All Ways', 'Five arms, all pointing. They say "NORTH", "NORTH-ISH", "NOT NORTH", "TOILET" and "DON\'T LOOK AT ME".', { mail: null }], ['s_glow', 103, 'Number 1, Lamp Walk', 'Number 1, Lamp Walk. You can see somebody hiding in there. You can see them from the road. You could see them from the ship.', { mail: null }],
                ['s_v34', 114, 'Number 2, Lamp Walk', 'It takes in lost gloves. There\'s a rail of them. Every one has been claimed by the same very cold visitor.', { mail: null }], ['s_v37', 118, 'Number 3, Lamp Walk', 'A curl of rose glass, with a ladder up it. They\'ve been meaning to straighten it out for eleven years.', { mail: null }]]);
            row(90, [['s_lamps', 107, 3, 'The Lamp Depot', 'The Lamp Depot, in bud. Five new lamps are coming up on the roof. When they\'re ripe, somebody plants them out.']]);
            each([[109, 73], [113, 73], [109, 84], [113, 84], [109, 87], [113, 94]], 's_lamp');
            lore('s_lampforty', 107, 97, 'lamp40', 'Lamp Forty', ['The last lamp on Lamp Walk. It\'s been lit since the city was blown. In all this light, you can\'t see it at all.', 'You borrow a box and put it on. It\'s dark in there. You turn round, and through the gap there\'s one small, gold, steady light. Oh.']);
            look('s_boxes', 105, 97, [1, 1], ['A neat stack of cardboard boxes with holes for the eyes. "PLEASE PUT BACK. PLEASE DO NOT RUN."']); put('s_bench', 105, 95, { fp: [2, 1] });
            sign(116, 96, ['"BRIGHTSPIRE. Welcome! Mind the river, mind the glass, mind your eyebrows."', '"VISITORS FROM SOL: THIS WAY." It\'s pointing at everything.']); put('s_lamp', 118, 95);

            /* ===== The glass beds ===== */
            [81, 82, 84, 85].forEach(function (y, i) { for (var x = 146; x <= 152; x++) if (pen.at(x, y) === 'f' && i % 2 === 0) put(['s_tulipR', 's_tulipB', 's_tulipY', 's_tulipV'][(i + Math.floor(x / 4)) % 4], x, y, { pass: true }); }); for (var bx = 80; bx <= 90; bx++) if (pen.at(bx, 91) === 'f') put(['s_tulipV', 's_tulipP', 's_tulipB'][Math.floor(bx / 4) % 3], bx, 91, { pass: true });
            sign(144, 80, ['"THE GLASS BEDS. Plant sand. Wait." Someone has added: "NO WATERING CANS. SERIOUSLY."']); put('s_jars', 154, 83, { fp: [2, 1] });

            /* ===== Trees, wherever there's room for them ===== */
            function grove(what, n, at) { at.forEach(function (c) { pen.scatter(what, n, [[c[0] - 5, c[1]], [c[0] - 2, c[1] - 3], [c[0] + 3, c[1] - 3], [c[0] + 6, c[1]], [c[0] + 3, c[1] + 4], [c[0] - 3, c[1] + 3]], { gap: 0 }); }); }
            var IN = ['s_poplar', 's_poplarY', 's_glasstreeB', 's_poplarR', 's_glasstreeP'], WILD = ['s_shardA', 's_shardB', 's_shardC'];
            [[[62, 77], [74, 77], [74, 80], [64, 80]], [[78, 76], [94, 74], [94, 81], [78, 80]], [[97, 73], [109, 73], [109, 76], [97, 76]], [[114, 73], [125, 72], [125, 76], [114, 76]], [[128, 67], [140, 67], [140, 81], [136, 81], [136, 70], [128, 70]], [[143, 66], [154, 66], [154, 70], [143, 70]], [[156, 67], [170, 66], [164, 78], [156, 79]], [[128, 79], [143, 79], [140, 88], [124, 88]], [[62, 89], [96, 89], [96, 96], [66, 94]], [[60, 42], [74, 42], [74, 43], [60, 43]], [[154, 40], [170, 43], [170, 46], [155, 46]], [[128, 34], [140, 34], [140, 35], [128, 35]], [[116, 91], [124, 86], [124, 92], [120, 95]]].forEach(function (a, i) { pen.scatter(IN, [6, 9, 5, 5, 9, 4, 12, 13, 14, 5, 12, 4, 5][i], a, { on: '.g' }); });
            pen.scatter(['s_starP', 's_bellB', 's_tulipY', 's_starV', 's_bellG', 's_tulipR'], 120, [[58, 42], [98, 30], [128, 32], [172, 44], [170, 70], [140, 90], [112, 96], [62, 92], [58, 76]], { on: 'g', gap: 0, pass: true });

            /* ===== The Glass Flats ===== */
            pen.house('s_ember', 45, 109, { name: 'Ember\'s hut', lines: ['Ember\'s hut. A sign says "HI". The other side says "HI". There\'s one on the back wall too, in case.'] });
            sign(47, 117, ['"BRIGHTSPIRE: follow the road, then follow the lamps." Under it: "You can\'t miss it! People do! We don\'t know how!"', '"SINGING GROUND: just south of here. Mind your machine doesn\'t join in."']); each([[31, 110], [46, 112], [31, 120], [44, 120]], 's_lamp'); put('s_cone', 35, 110); put('s_cone', 41, 110);
            pen.deposit('exotic', 'exotic', 9, [[24, 121], [46, 122], [48, 129], [38, 131], [22, 128]], { rich: 0.14 });

            /* ===== Bonfire Bill's camp, by the road ===== */
            pen.house('s_logpile', 78, 117, { name: 'The Log Pile', lines: ['A log cabin. It\'s made of logs, it\'s full of logs, and there\'s a smaller one outside, also made of logs. He\'s not lonely. He\'s stocked up.'] });
            each([[82, 119], [87, 118]], 's_bench', { fp: [2, 1] }); look('s_notice', 86, 114, [1, 1], ['"TONIGHT: A STORY. TOMORROW: THE END OF THE STORY. THURSDAY: APOLOGY." Somebody has pinned up a marshmallow.']);

            /* ===== The relay track ===== */
            pen.house('s_finish', 38, 31, { name: 'The Finish', lines: ['The pavilion. A list of winners goes back three hundred years. At the bottom: "1911: 4TH. (ONE RUNNER STILL OUT.)"'] });
            lore('s_finishline', 49, 33, 'finish', 'The finishing line', ['A finishing line, with the ribbon still across it. The race was over in 1911. Somebody dusts it every morning, and goes round.', 'You could break it. You look at it for a while. You go round as well.'], { fp: [4, 1], pass: true }); each([[33, 27], [46, 27], [33, 37], [46, 37]], 's_cone'); each([[36, 35], [42, 35]], 's_bench', { fp: [2, 1] }); cache(34, 33);

            /* ===== North: the First Lamp, and the spring ===== */
            lore('s_firstlamp', 72, 11, 'firstLamp', 'The First Lamp', ['A very small lamp on a heap of stones, older than the city. It isn\'t numbered. They started counting at the next one.', 'Scratched on a stone: "SO THAT ANYBODY WHO IS LOST CAN SEE SOMEBODY IS IN."'], { reward: { plasma: 10 } }); each([[69, 13], [76, 9]], 's_shardC'); put('s_bench', 69, 9, { fp: [2, 1] });
            look('s_notice', 109, 10, [1, 1], ['The spring of the Gilt. "NO PADDLING. NO WASHING. NO MAKING A WISH AND THEN CHANGING IT."']); each([[128, 7], [109, 6]], 's_glasstreeB');

            /* ===== East: the Choir ===== */
            lore('spire', 198, 52, 'spire', 'A crystal spire', ['A spire of pure crystal, humming in the light of two suns.', 'Ember says it sings at sunrise. Both sunrises. The neighbours have written in.']);
            lore('s_organ', 189, 47, 'organ', 'The Choir', ['Crystals as tall as houses, tuned by the wind. Together they\'re holding one enormous chord. One of them is a bit flat.', 'You hum along. The flat one shuffles up, very slightly, until it\'s in tune with you.'], { fp: [4, 2], reward: { exotic: 10 } });
            pen.deposit('exotic', 'exotic', 15, [[182, 50], [204, 49], [207, 60], [200, 64], [186, 64], [182, 58]], { rich: 0.34 }); pen.scatter(WILD, 26, [[184, 36], [206, 36], [209, 66], [196, 72], [184, 72], [184, 44]], { gap: 1 });
            lore('s_bench', 206, 86, 'farBench', 'The far bench', ['A bench at the edge of the world, facing the smaller sun. The seat is worn on both sides, and not in the middle.', 'It\'s very quiet. For here, that means somebody a mile away is only talking.'], { fp: [2, 1] }); put('s_lamp', 209, 86);
            lore('s_busstop', 174, 74, 'busStop', 'What\'s left of a bus stop', ['One post, half a roof, and a scorch mark in the shape of two people standing quite close together.', 'On the bench there\'s a vase of forks. They\'re fresh.'], { fp: [2, 1] });
            /* ===== ...the Shade, and the way in ===== */
            put('s_crack', 181, 35, { fp: [2, 1], kind: 'passage', id: 'shadeIn', label: 'Squeeze in', to: { x: 191, y: 29 }, lines: ['A crack in the cliff. Cold air is coming out of it. You\'d forgotten about cold air.', 'You breathe in, squeeze through sideways, and come out somewhere... dim.'] });
            put('s_crack', 190, 27, { fp: [2, 1], kind: 'passage', id: 'shadeOut', label: 'Squeeze out', to: { x: 182, y: 36 } });
            lore('s_snowfriend', 197, 17, 'snowman', 'Somebody in a hat', ['A snowman, standing in the only shade on the planet. He\'s wearing a hat, and he isn\'t dripping.', 'A note is tucked under his arm: "THIS IS FROM ME. I\'M ON THE HILL. I\'M THE ONE WAVING." So you wave as well, in case.'], { reward: { ice: 40 } }); look('s_snowbox', 195, 18, [1, 1], ['An opened parcel from Barnard\'s World. "THIS WAY UP. KEEP COOL. SAY HELLO QUICKLY."']);
            look('s_coatcupboard', 184, 15, [1, 1], ['A cupboard, all by itself, with the door shut. You DON\'T know what\'s in it.', 'It\'s coats.']); put('s_bench', 198, 20, { fp: [2, 1] }); cache(203, 14); cache(180, 24); each([[187, 12], [201, 24], [192, 11], [179, 16]], 's_shardA'); pen.scatter(['s_pebbles'], 9, [[180, 12], [203, 12], [204, 27], [180, 27]], { gap: 1, on: ':' }); 

            /* ===== South-east: the Quench ===== */
            pen.house('s_steamroom', 170, 93, { fp: [4, 3], name: 'The Steam Room', lines: ['The Brightspire Swimming Club. "MEMBERS: 19. LENGTHS SWUM: 0. STEAM: EXCELLENT."'] });
            lore('s_trophy', 188, 104, 'trophy', 'A cup, on the end of a jetty', ['A silver cup: "FOR ATTENDANCE". It\'s got a small puddle in the bottom. There\'s a sign: "DEEP END".', 'The lake is perfectly still. Nobody has ever been in it. It looks as if it would quite like to be asked.']);
            each([[176, 101], [174, 110]], 's_deckchairR'); each([[174, 103], [176, 113]], 's_deckchairB'); put('s_ring', 175, 100); put('s_ring', 180, 117); look('s_notice', 175, 97, [1, 1], ['"POOL RULES. NO RUNNING. NO DIVING. NO SPLASHING. NO GETTING IN. HAVE FUN!"']); cache(201, 118);
            lore('s_sundial', 142, 106, 'sundial', 'A sundial', ['A sundial with two shadows. One says it\'s ten past three. The other says it isn\'t.', 'Somebody has carved round the edge: "IT IS NOW". Nobody has ever been able to argue with that.'], { fp: [2, 1] });
            lore('s_wreck', 143, 119, 'secondHelping', 'The Second Helping', ['The front half of a small purple spaceship, nose down in the ground. The captain\'s log is still open: "DAY 1. THERE IS A LIGHT. IT MAY BE A LAVATORY."', 'Next to it, an oven, still warm. There\'s a bun in it. You take it. It would have wanted you to.'], { fp: [5, 2], reward: { plasma: 15 } }); cache(151, 117); put('s_cone', 141, 118);
            // Lightfall
            lore('s_bench', 95, 129, 'lightfall', 'Lightfall', ['The Gilt runs off the edge of the world here, without making a fuss about it. It takes a long time to fall. Everything does.', 'If you were very far away, looking up on a clear night, you\'d think it was a star.'], { fp: [2, 1] }); put('s_lamp', 98, 129); cache(90, 131);

            /* ===== West: the pock field ===== */
            pen.scatter('meteor', 12, [[12, 70], [34, 72], [36, 94], [14, 98]], { gap: 2, on: '.d' }); each([[24, 82]], 's_meteor', { fp: [2, 1] }); look('s_notice', 28, 76, [1, 1], ['"THE POCK FIELD. FALLING ROCKS." Someone has added: "STANDING ROCKS. ROCKS HAVING A SIT DOWN."']); cache(12, 90);
            grove(WILD, 7, [[14, 40], [22, 18], [66, 34], [84, 30], [82, 20], [98, 19], [122, 20], [138, 26], [150, 30], [164, 34], [46, 72], [46, 92], [76, 98], [130, 98], [142, 94], [158, 92], [124, 102], [50, 10], [60, 26], [18, 54], [42, 54], [60, 32], [30, 60], [58, 104], [68, 104], [94, 121], [62, 114], [128, 124], [160, 107], [168, 122], [130, 115]]); grove(['s_glasstreeB', 's_glasstreeP'], 6, [[80, 7], [92, 8], [134, 19], [148, 11], [166, 10], [168, 24], [158, 22], [208, 98], [206, 110], [186, 86], [203, 76], [12, 118], [88, 124], [150, 124], [36, 66]]); pen.scatter(['s_pebbles'], 40, [[10, 14], [206, 10], [206, 124], [12, 126]], { gap: 1 });
            // Anywhere a tree or a rock has shut off a corner, fill the corner in, so nobody can end up in it. (Not in
            // the city, where stepping stones count as taken. tests/worlds.js looks there.)
            var been = { '38,116': true }, todo = [[38, 116]], open = function (x, y) { return '.g:dcs=wf'.indexOf(pen.at(x, y)) >= 0 && pen.free(x, y); };
            while (todo.length) { var t = todo.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var x = t[0] + d[0], y = t[1] + d[1]; if (!been[x + ',' + y] && open(x, y)) { been[x + ',' + y] = true; todo.push([x, y]); } }); }
            for (var py = 1; py < pen.H; py++) for (var px = 1; px < pen.W; px++) if (!(px > 174 && py < 34) && !(px > 57 && px < 156 && py > 27 && py < 94) && '.g'.indexOf(pen.at(px, py)) >= 0 && open(px, py) && !been[px + ',' + py]) put('s_shardC', px, py);
        },

        /* ---------- The day ---------- */
        day: { length: 480, starts: 12, dark: 0 }, late: [20, 4], music: 'city',
        pub: { house: 'The Snuffer\'s Arms', open: [11, 2], room: 10 },
        indoors: [{ house: 'The Snuffer\'s Arms', map: 'snuffers', out: [66, 66], door: [8, 9], middle: [8, 6], spots: [[4, 4], [12, 5], [3, 7], [6, 5], [13, 8], [10, 6], [5, 8], [11, 4], [14, 6], [2, 5]] }],
        words: { sleep: 'off to turn down', home: 'heading home to tick over', eat: 'after something toasted', toPub: 'off to sit in the dark', pub: 'here somewhere, in the dark', stroll: 'out for a flicker', toWork: 'late for work, at a run' },
        snores: ['You knock. It rings, like a glass. Inside, a light goes down a bit, rolls over, and goes "fsss".', 'You knock. A sleepy voice says "Five more minutes!" It has been saying that since Tuesday, faintly.', 'You knock. Nothing, except the small, warm sound of a pilot light, dreaming.', 'You knock. There\'s a card stuck to the glass: "TURNED DOWN. NOT OUT. PLEASE DON\'T FAN."'],
        places: {
            landing: [40, 116], southGate: [111, 96], campfire: [84, 116], hearth: [110, 60], fountain: [107, 62], stalls: [103, 56], gardens: [103, 36], choir: [181, 47], lampForty: [108, 95], lampWalk: [111, 85], theRound: [138, 58], libraryStep: [99, 51],
            kilns: [163, 57], kilnYard: [158, 58], eastGate: [168, 64], dimmings: [70, 68], dimGarden: [64, 68], pubDoor: [68, 67], dazzleRow: [88, 65], stageDoor: [120, 51], hotelStep: [102, 52], scopeHill: [94, 73], farBench: [205, 83], quenchShore: [176, 104], jetty: [184, 103], busStop: [177, 76],
            trackNorth: [40, 22], trackSouth: [40, 43], finishLine: [49, 35]
        },
        food: [{ at: 'The bakery', from: 5, to: 17 }, { at: 'The Rare Steak', from: 12, to: 2 }, { at: 'stalls', from: 8, to: 7 }],

        /* ---------- The sound of it ---------- */
        sound: {
            voice: 'alien', beds: { glare: 0.35 }, calls: { crackle: [5, 0.25] }, steps: { '.': 'glass', g: 'grass', c: 'glass', s: 'tile', d: 'sand', '=': 'stone', w: 'wood', ':': 'sand' },
            near: [{ at: [111, 56], far: 24, beds: { hearth: 0.9 }, calls: { crackle: [70, 0.9] } }, { at: [158, 54], far: 15, beds: { hearth: 0.6 }, calls: { glass: [12, 0.7], clunk: [6, 0.4] } }, { at: [191, 48], far: 30, beds: { choir: 0.9 }, calls: { shimmer: [8, 0.5] } }, { at: [184, 102], far: 18, beds: { water: 0.6 }, calls: { lap: [9, 0.7] } },
                { at: [84, 116], far: 12, beds: { hearth: 0.7 }, calls: { crackle: [60, 0.8] } }, { at: [192, 18], far: 18, beds: { wind: 0.7 }, calls: { drip: [4, 0.5] } }, { at: [101, 134], far: 20, beds: { gilt: 1, wind: 0.4 } }, { at: [117, 7], far: 13, beds: { gilt: 0.7 } }, { at: [169, 54], far: 9, calls: { grumble: [5, 0.8] } }, { at: [72, 12], far: 9, calls: { crackle: [30, 0.5] } }]
                .concat([[62, 73], [80, 73], [96, 69], [112, 68], [128, 65], [144, 62], [160, 61], [174, 44], [60, 96], [86, 104], [104, 115]].map(function (p, i) { return { at: p, far: 13, beds: { gilt: 0.7 }, calls: i % 2 ? { shimmer: [6, 0.5] } : {} }; })),
            make: {
                beds: {
                    // Two suns: a high, thin, warm hum, one a hair sharper than the other
                    glare: function (k, o) { var g = k.gain(0.05, o); k.tone('sine', 523.25, g); k.tone('sine', 526.1, g); var f = k.filter('lowpass', 500, 0.4, k.gain(0.07, o)); k.tone('triangle', 130.8, f); },
                    // Light, running downhill
                    gilt: function (k, o) { var g = k.gain(0.12, o), f = k.filter('bandpass', 3400, 0.8, g); k.hiss('pink', f); var h = k.filter('lowpass', 900, 0.5, k.gain(0.08, o)); k.tone('sine', 392, h); k.tone('sine', 587.3, h); },
                    // The crystals: one enormous chord
                    choir: function (k, o) { var g = k.gain(0.045, o); [196, 293.7, 392, 493.9, 587.3, 783.4].forEach(function (f, i) { k.tone(i % 2 ? 'sine' : 'triangle', f * (1 + (i - 2) * 0.0009), g); }); }
                },
                calls: {
                    shimmer: function (k, t, v, out) { var n = [1174.7, 1318.5, 1568, 1760, 2349.3], i = Math.random() * 3 | 0; for (var q = 0; q < 3; q++) k.ping('sine', n[i + (q % 3)], n[i + (q % 3)], t + q * 0.09, 0.01, 0.9, v * 0.045, out); },
                    grumble: function (k, t, v, out) { k.puff('brown', 'lowpass', 160, 0.6, t, 0.08, 0.9, v * 0.5, out); k.puff('brown', 'lowpass', 110, 0.6, t + 0.3, 0.1, 1.1, v * 0.4, out); }
                },
                steps: { glass: function (k, t, pitch, out) { k.puff('white', 'bandpass', 4200 * pitch, 1.4, t, 0.002, 0.045, 0.1, out); k.ping('sine', 1900 * pitch, 1700 * pitch, t, 0.001, 0.05, 0.035, out); k.puff('pink', 'bandpass', 1200 * pitch, 0.7, t, 0.004, 0.06, 0.14, out); } }
            }
        },

        /* ---------- The Snuffer's Arms: you can go in. You can't see much ---------- */
        rooms: { snuffers: {
            name: 'The Snuffer\'s Arms', W: 17, H: 11, seed: 40, spawn: { x: 8, y: 8 }, look: { room: true, dust: 'none', dim: 0.3 }, sheets: ['rooms', 'hartley', 'brightspire', 'sparks'],
            art: { floor: ['#15102c', '#1d1638', '#231b42', '#2d2450'], wall: ['#120d26', '#181230', '#0e0a20'], band: ['#1a1434', '#241c46', '#30265a'], trim: '#0c0818', cut: '#0a0716', kind: 'planks' }, air: { air: [116, 104, 176], lamps: 0.9 },
            props: [
                { x: 3, y: 2, footprint: [5, 1], kind: 'flavour', sprite: 's_darkbar', label: 'Feel about', lines: ['You put your hand on something long, flat and slightly sticky. It\'s the bar! Nobody else has found it. You say nothing.', 'A voice in the dark says, "What\'ll it be?" You say, "What is there?" The voice says, "Honestly? No idea."'] },
                { x: 10, y: 3, footprint: [2, 1], kind: 'flavour', sprite: 's_darktable', label: 'Feel about', lines: ['A table. You find it with your knee. It\'s that sort of table.'] },
                { x: 3, y: 6, footprint: [2, 1], kind: 'flavour', sprite: 's_darktable', label: 'Listen', lines: ['Two people are playing cards. "I\'ve got a red one." "So have I." "How do you know?" "I don\'t."'] },
                { x: 12, y: 7, footprint: [2, 1], kind: 'flavour', sprite: 's_darktable', label: 'Feel about', lines: ['Another table. This one\'s got a bowl of nuts on it. They might be nuts.'] },
                { x: 14, y: 2, kind: 'flavour', sprite: 's_coat', label: 'Say hello', lines: ['There\'s a chap leaning on the wall here. He\'s a very good listener. He\'s been here since spring.', 'You offer to shake hands. There\'s a sleeve. There\'s only a sleeve.'] },
                { x: 7, y: 5, kind: 'flavour', sprite: 's_candle', label: 'Look', lines: ['One candle, with a pint in front of him. He nods. He\'s telling somebody about his mother.'] },
                { x: 1, y: 2, kind: 'flavour', sprite: 's_eyes', label: 'Look', lines: ['Two eyes. They look at you. You look at them. They belong to a cat, or to a very small landlord.'] },
                { x: 8, y: 10, kind: 'way', id: 'snuffersOut', sprite: 's_wayout', label: 'Go out', to: { map: 'sirius', x: 66, y: 66 } }
            ]
        } },

        /* ---------- What the four with their lines in data/voices.js have learnt to say since ---------- */
        voices: { sparkKid: { says: ['Flicker says "fwoosh"! It means hello! Or it means the rug! Is it the rug?', 'I taught him to sit! He sat! We haven\'t got that chair now!', 'Flicker\'s had BABIES! There are nine! I counted them and now there are thirty! Mum says it\'s called "a fire"!', 'I\'m naming them all! That one\'s Dave! That one\'s Dave as well! They keep swapping! It\'s EASIER if they\'re Dave!'] } },

        people: {
            // The four you can do business with. What they say by day is in data/voices.js
            ember: { post: [41, 113], look: 'ember', home: 'Ember\'s hut', up: 5, to: 23, work: [6, 22], job: 'welcoming visitors, twice each', at: ['post'], likes: ['landing', 'southGate', 'campfire'], pub: 0.3, with: ['si_bill'],
                night: 'It\'s late! I think! I asked the suns and they both said "no"! I\'m going to lie down and talk quietly to the ceiling!' },
            sparkKid: { post: [118, 35], name: 'Spark', quests: ['emberPet'], look: 's_spark', home: 'The Grate House', up: 7, to: 20, work: [8, 19], job: 'looking for a second pet', at: ['post'], likes: ['hearth', 'gardens', 'choir'], pub: 0, with: ['si_pilot'],
                night: 'I\'m meant to be in bed! I\'ve left a candle under the covers! Mum thinks it\'s me! It\'s being REALLY good!' },
            cinder: { post: [110, 91], name: 'Cinder, the lamplighter', quests: ['cinderLamps'], look: 's_cinder', home: 'The Lamp Depot', up: 5, to: 21, work: [6, 19], job: 'doing the lamps', at: ['post'], likes: ['lampForty', 'lampWalk', 'southGate'], pub: 0.45, with: ['si_gloam'],
                night: 'This is when I\'d do my rounds, if there were a "when"! I do them anyway! I whistle! It adds atmosphere!' },
            wick: { post: [130, 57], name: 'Wick\'s Wares', trades: [{ give: { meteorite: 30 }, get: { exotic: 5 } }, { give: { plasma: 20 }, get: { antimatter: 4 } }, { give: { exotic: 6 }, get: { plasma: 25 } }], look: 's_wick', home: 'Wick\'s Wares', up: 7, to: 23, work: [8, 21], job: 'holding the stock together', at: ['post'], likes: ['stalls', 'fountain'], pub: 0.55, with: ['si_proof'],
                night: 'We\'re closed! The till\'s gone soft! Come back when it\'s set, and I\'ll do you a very good price on a till!' },

            si_glow: { post: [105, 93], name: 'Glow', look: 's_glow', wants: 'To play hide-and-seek. Is visible from space.',
                says: ['I\'m brilliant at hide-and-seek! I\'ve never won! I hid in a cupboard and they could see me from the next TOWN!', 'I hid behind the sun! They said "Glow, it\'s got brighter!" I\'m too honest for this!', 'I\'ve got a plan! Everybody ELSE hides, and I\'m the lamp! I\'m in every single game now!', 'They all hid so well that I went home! They\'re still out there! It\'s the longest I\'ve ever been winning!'],
                home: 'Number 1, Lamp Walk', up: 7, to: 21, work: [9, 17], job: 'counting to a hundred', at: ['lampWalk', 'fountain', 'gardens'], likes: ['hearth', 'southGate'], pub: 0.3, with: ['si_fizz'],
                night: 'Shh! I\'m hiding! Behind you! No, don\'t look! How did you KNOW?' },
            si_blaze: { post: [157, 57], name: 'Blaze', look: 's_blaze', wants: 'To cool down after an argument with his brother, which is not possible.',
                says: ['I\'m not angry! This is my FACE!', 'My brother said I had a short fuse! I said, "WHERE?" We both had a look! It was quite short!', 'We\'ve made up! We hugged! We\'re one person now! It\'ll wear off! It did last time!', 'It wore off! We couldn\'t agree who got the elbows! I\'ve got three! I\'m not giving it back!'],
                home: 'Number 2, The Kilns', up: 5, to: 21, work: [6, 16], job: 'blowing glass, crossly', at: ['The Glassworks', 'kilnYard'], likes: ['kilns', 'eastGate'], pub: 0.7, with: ['si_brand'],
                night: 'He\'s snoring! Through TWO walls! I banged on mine! He banged on his! That\'s nice, actually! That\'s sort of goodnight!' },
            si_brand: { post: [160, 57], name: 'Brand', look: 's_brand', wants: 'To win one argument with his brother without raising his temperature.',
                says: ['I\'m the reasonable one! Ask anybody! Ask anybody but him! He\'ll say it\'s him, and he\'ll SHOUT!', 'I drew a line down the middle of the workshop! In chalk! Very civil! He\'s built a wall on it! My chalk was HOLDING UP the wall!', 'I wrote him a calm letter! I read it to myself first! By the end I wasn\'t speaking to me either!', 'We finished a vase today! Him one side, me the other! It leans both ways! We\'re not selling it! Nobody\'s to touch it!'],
                home: 'Number 2A, The Kilns', up: 16, to: 8, work: [17, 3], job: 'blowing glass, reasonably', at: ['kilnYard', 'The Glassworks'], likes: ['kilns', 'fountain'], pub: 0.6, with: ['si_blaze'],
                night: 'I\'ve come out to let him have the last word! He\'s had nine! I\'ve been counting, in a very relaxed way!' },
            si_ash: { post: [73, 67], name: 'Ash', look: 's_ash', wants: 'To be the calm one. Has a lot riding on it.',
                says: ['I\'m the calm one. Everyone says so. Can you smell burning? That\'s me, being calm.', 'I counted to ten. I got to three, and it was ten already.', 'I have done it. I am at peace. I am a warm grey. ...WAS THAT A BUTTERFLY? OH, IT\'S GONE. I\'m fine. I\'m FINE.', 'I teach a class now. We sit. We breathe. We put out the mats.'],
                home: 'The Calm House', up: 6, to: 20, work: [8, 15], job: 'being calm at people', at: ['dimGarden', 'fountain'], likes: ['dimmings', 'farBench'], pub: 0.15, shy: 0.6, with: ['si_phoebe'],
                night: 'The end of the day. I let it go. I let it all go. ...Did I leave the mats on?' },
            si_kindle: { post: [98, 51], name: 'Kindle', look: 's_kindle', wants: 'To read a book all the way to the end.',
                says: ['I love reading! I\'ve read the first page of EVERYTHING!', 'Do you know how any of them end? I get as far as "It was a dark and stormy..." and then whoosh!', 'Somebody carved me a book in STONE! I finished it! The butler did it! I cried! It evaporated!', 'I\'m writing the sequel! With a chisel! I\'ve done the title! My arm\'s done in! It\'s going to be a short one!'],
                home: 'Chapter One', up: 8, to: 0, work: [10, 17], job: 'reading, at arm\'s length', at: ['The Stone Library', 'libraryStep'], likes: ['gardens', 'hearth'], pub: 0.25, shy: 0.4, with: ['si_tallow'],
                night: 'One more page! That\'s what I said four pages ago! They weigh a ton each! I\'m never going to get to sleep, OR up!' },
            si_corona: { post: [86, 65], name: 'Lady Corona', look: 's_corona', wants: 'To be the most glamorous person in a city where everybody glows.',
                says: ['Darling, I\'m wearing last season\'s light! It only got here this morning, from a star that\'s DEAD! It\'s so exclusive!', 'Everyone\'s dazzling here! It\'s exhausting! I\'ve had to go matt!', 'Matt is IN! Everyone\'s copied me! It\'s so dim out here that somebody fell over a poodle!', 'So I\'ve gone back to shiny! Alone! They\'re all still matt! I can see my face in every single one of them, and it\'s THRILLED!'],
                home: 'Corona House', up: 10, to: 2, work: [12, 18], job: 'being looked at', at: ['dazzleRow', 'hearth', 'Shades'], likes: ['The Grand Finale', 'fountain'], pub: 0.35, with: ['si_nova'],
                night: 'I\'m not going to bed, darling, I\'m going to be SEEN going to bed! Do stand over there! You\'re blocking an entire terrace!' },
            si_fizz: { post: [116, 58], name: 'Fizz', look: 's_fizz', wants: 'To stop being mistaken for a firework.',
                says: ['People keep saying "ooh"! I\'m just WALKING!', 'I sneezed at a wedding! They said it was the best bit!', 'I\'ve gone professional! Weddings, birthdays, sneezes! I\'ve got a cold booked for March!', 'I did a quiet one yesterday! For an old gentleman! One small green one, and then we just stood there! He tipped me a log!'],
                home: 'Whizz Cottage', up: 13, to: 5, work: [15, 0], job: 'on standby, near a bucket', at: ['hearth', 'kilnYard', 'southGate'], likes: ['fountain', 'eastGate'], pub: 0.6, with: ['si_glow', 'si_pilot'],
                night: 'I\'ve got the hiccups! Sorry! Red one! Sorry! Ooh! That was a new colour! Get the professor!' },
            si_pilot: { post: [60, 67], name: 'Old Pilot', look: 's_pilot', wants: 'To go out with dignity. Keeps being relit by well-meaning neighbours.',
                says: ['I\'ve been burning for nine hundred years. I was just nodding off. Somebody BLEW on me.', 'I told them: "When I go out, I go out." They put a log on.', 'I\'ve decided to stay up. There\'s a lad who comes at teatime, and I tell him about the old sparks. He never blows. He just listens.', 'He asked me what I\'d be when I grew up. Nine hundred years, and nobody\'d asked. I said a lighthouse. We\'re looking into it.'],
                home: 'The Last Ember', up: 9, to: 19, likes: ['dimGarden', 'dimmings', 'hearth', 'fountain'], pub: 0.4, with: ['sparkKid', 'si_fizz'],
                night: 'I\'m turning down now. Down, mind. Not off. You might tell the lady with the bellows.' },
            si_scorch: { post: [140, 57], name: 'Scorch', look: 's_scorch', wants: 'To be a chef who serves something raw.',
                says: ['I\'m a chef! Everything\'s well done! EVERYTHING! I only LOOKED at the salad!', 'Someone ordered a rare steak! It\'s very rare here! We\'ve never managed one!', 'I served an ice cube! For one whole second! They\'re writing a book about it! In stone!', 'I\'m doing it properly now! Long tongs! I\'m in the kitchen, the lettuce is across the road, and we\'re both holding our NERVE!'],
                home: 'The Rare Steak', up: 11, to: 3, work: [12, 1], job: 'in the kitchen, looking away', at: ['The Rare Steak'], likes: ['stalls', 'theRound'], pub: 0.5, with: ['si_volt'],
                night: 'Last orders! It\'s toast! It wasn\'t toast when they ordered it!' },
            si_flare: { post: [122, 51], name: 'Constable Flare', look: 's_flare', wants: 'To put a stop to arson, in a city made of fire.',
                says: ['Constable Flare! I\'m investigating a fire! It was the mayor! It turned out that was just the mayor!', 'I\'ve got four hundred suspects, and they\'ve ALL been seen on fire!', 'I caught him red-handed! Everyone\'s red-handed! I\'ve let him off with a warming!', 'I found a real clue! A bucket of water! Somebody here is NOT on fire! ...It\'s you, isn\'t it? Carry on! I\'ve never been so close!'],
                home: 'The Constabulary', up: 6, to: 22, work: [7, 21], job: 'following up several thousand leads', at: ['hearth', 'theRound', 'lampWalk', 'eastGate', 'southGate', 'gardens'], likes: ['kilns'], pub: 0.35, with: ['si_candela'],
                night: 'Late patrol! I\'ve sealed off the bonfire! He\'s being very good about it! He\'s asked me to stay for a song!' },
            si_lumen: { post: [69, 67], name: 'Lumen', look: 's_lumen', wants: 'To tell a ghost story in a place where nothing is dark.',
                says: ['It was a bright and sunny night! And there, in broad daylight, stood... a man! You could see him perfectly well! ...It\'s not working, is it?', 'What are people AFRAID of, where you\'re from? "The dark"? What does it DO?', 'I told them about a cupboard! With the DOOR SHUT! And you don\'t KNOW what\'s in it! Three people went out! OUT out! They\'re fine! We blew on them!', 'I opened it! The cupboard! It was coats! I\'ve been telling people it was coats, and they SCREAM! I think it\'s how I pause!'],
                home: 'The Well-Lit House', up: 16, to: 8, work: [18, 5], job: 'telling it again, slower', at: ['The Snuffer\'s Arms', 'dimGarden', 'hearth'], likes: ['dimmings', 'lampForty'], pub: 0.8, with: ['si_dusk'],
                night: 'And the footsteps got closer! And CLOSER! And it was his friend, whom he could see the whole time, and they went for lunch!' },
            si_tinder: { post: [147, 57], name: 'Tinder', look: 's_tinder', wants: 'To meet somebody. The match was brief.',
                says: ['I met someone! There was a spark! There were several! It was at a bus stop! There isn\'t a bus stop now!', 'We had a candlelit dinner! It was us! WE were the candles!', 'It didn\'t last! He was a match! But we\'ll always have the bus stop! Nobody else will!', 'I walk past it sometimes! What\'s left! Somebody\'s been leaving forks there! In a vase! Who\'d DO that? ...Who WOULD do that?'],
                home: 'Number 3, Dazzle Row', up: 8, to: 0, work: [10, 17], job: 'on the sunglasses counter', at: ['Shades'], likes: ['busStop', 'fountain', 'dazzleRow'], pub: 0.65, with: ['si_corona', 'si_phoebe'],
                night: 'It\'s just me and two suns tonight! They\'ve got each other! They go round and round and they never even BUMP!' },
            si_prism: { post: [93, 65], name: 'Professor Prism', look: 's_prism', wants: 'To discover a new colour.',
                says: ['I have discovered a new colour! It\'s a sort of... well, it\'s LIKE... it\'s got a bit of... no! There are no words! That is how new it is!', 'Somebody said, "That\'s just beige." I have not left the house in a week!', 'I\'ve named it! "Not Beige"! It\'s in all the shops! It\'s selling as beige!', 'I pointed the big telescope at your star! A little yellow one! Such a nice, quiet yellow! I\'ve painted my kitchen! I keep standing in it!'],
                home: 'The Observatory', up: 16, to: 8, work: [18, 5], job: 'holding things up to the light', at: ['The Observatory', 'scopeHill'], likes: ['choir', 'dazzleRow'], pub: 0.25, shy: 0.4, with: ['si_corona'],
                night: 'Come and look! It only shows at this hour! There! Between the yellow and the other yellow! You BLINKED!' },
            si_singe: { post: [115, 34], name: 'Singe', look: 's_singe', wants: 'To keep a snowman as a friend. Orders them by post.',
                says: ['I ordered a snowman from Barnard! It arrived! It was a carrot and a wet box!', 'I ordered another! I ran home with it! I had it for a whole HELLO!', 'I went there! To HIM! I stood on a hill a mile off, and I waved, and I could see his little arms! Best day of my life! I\'m going back in the winter! It\'s always the winter!', 'I\'ve found him somewhere to stay! It\'s shady! I can\'t go in, or it isn\'t! I left a hat and a note! If you\'re ever passing, tell him it suits him!'],
                home: 'Snowman\'s Rest', up: 7, to: 21, work: [9, 16], job: 'waiting for the post', at: ['gardens', 'southGate'], likes: ['choir', 'eastGate'], pub: 0.35, with: ['si_sizzle'],
                night: 'I\'m knitting him a scarf! I hold the needles right out here! It\'s eleven feet long! I daren\'t bring it close enough to stop!' },
            si_volt: { post: [169, 57], name: 'Granny Volt', look: 's_volt', wants: 'To pass on the family recipe, which is lightning.',
                says: ['It\'s been in the family for generations! A pinch of storm! A cloud, sliced! And stand WELL back, dearie!', 'My granddaughter tried it! There\'s a hole in the kitchen! It\'s just how my mother used to make it!', 'She\'s opened a restaurant! There\'s no roof! It\'s got two stars! They\'re the ones up there!', 'She rang to say it needs more thunder! I\'ve never been so proud! I couldn\'t hear a word of it!'],
                home: 'The Storm Kitchen', up: 5, to: 20, work: [7, 14], job: 'waiting for it to brew', at: ['The Storm Kitchen', 'kilns'], likes: ['theRound', 'fountain'], pub: 0.45, with: ['si_scorch'],
                night: 'I\'ve left one in the oven overnight, dearie! If you hear a rumble, it\'s rising!' },
            si_beacon: { post: [112, 95], name: 'Beacon', look: 's_beacon', wants: 'To give people directions. Points at everything at once.',
                says: ['You want to go THAT way! And that way! I\'m all round, really!', 'I tried pointing in only one direction! A ship came! I\'ve still got it!', 'The ship\'s crew have settled in! They run the bakery! They were only ever looking for the toilet!', 'I put up a sign instead! It says "HERE"! It\'s never been wrong! I\'m very proud of it! I\'m a little bit jealous of it!'],
                home: 'All Ways', up: 12, to: 4, work: [14, 1], job: 'giving directions, all of them', at: ['southGate', 'hearth', 'eastGate'], likes: ['theRound', 'lampWalk'], pub: 0.4, with: ['si_proof'],
                night: 'Are you lost? You\'re not? Are you SURE? Nobody\'s been lost since Tuesday! I\'ve had to ask myself the way home!' },
            si_cinnabar: { post: [107, 62], name: 'Cinnabar', look: 's_cinnabar', wants: 'To write the shortest love poem in the world, before it burns.',
                says: ['I write love poems! On paper! I\'ve got VERY fast!', '"O" was my best! I got as far as "O"! She said it was the most beautiful thing she had ever read, and the most rounded!', 'We\'re married! The vows were "Y"!', 'I\'m doing her an anniversary one! It\'s only a full stop! But you should see where I\'ve PUT it!'],
                home: 'Y Cottage', up: 7, to: 22, work: [9, 16], job: 'composing, at speed', at: ['fountain', 'gardens', 'dimGarden'], likes: ['farBench', 'The Stone Library'], pub: 0.4, with: ['si_tallow'],
                night: 'I wrote her a long one tonight! Two letters! She\'s had to sit down!' },
            si_tallow: { post: [100, 51], name: 'Tallow, the librarian', look: 's_tallow', wants: 'Silence in the library. Married the one person who reads to her out loud.',
                says: ['Welcome to the library! No talking! No running! No sighing on the paperbacks! We had paperbacks!', 'Everything\'s in stone now! It\'s much safer! The overdue ones, we have to send a cart!', 'A poet came in, and set fire to Romance! The whole SECTION! I married him! It was that or bill him!', 'He slips me notes over the desk! They\'re gone before I\'ve unfolded them! I\'ve kept every pile! They\'re filed under P!'],
                home: 'Y Cottage', up: 6, to: 21, work: [8, 17], job: 'shushing', at: ['The Stone Library'], likes: ['libraryStep', 'gardens'], pub: 0.2, shy: 0.4, with: ['si_cinnabar', 'si_kindle'],
                night: 'We\'re closed! Listen to that! Not a sound! ...I can\'t stand it! Say something! Say it QUIETLY!' },
            si_halo: { post: [103, 57], name: 'Halo', look: 's_halo', wants: 'To be bad, just once.',
                says: ['Everybody says I\'m an angel! It\'s just how the light\'s fitted! I\'ve got TERRIBLE thoughts!', 'I took two biscuits! It said "one each"! I put one back! And then the other! And I washed the plate! I\'m hopeless!', 'I walked on the grass! There was a sign! I said sorry to the grass! It said it was fine! I\'m a MONSTER!', 'I handed myself in! The constable gave me a cup of tea! I left a tip! That\'s bribery! I\'m finally on my way!'],
                home: 'Good Intentions', up: 6, to: 21, work: [9, 16], job: 'up to no good, tidily', at: ['gardens', 'stalls', 'hearth'], likes: ['The Constabulary', 'fountain'], pub: 0.3, with: ['si_flare'],
                night: 'I\'m out PAST MY BEDTIME! I\'ve told everybody where I am, and I\'ve left a note with the time I\'ll be back!' },
            si_bill: { post: [83, 117], name: 'Bonfire Bill', look: 's_bill', wants: 'To tell a story round a campfire. Is the campfire.',
                says: ['Gather round! No, really, gather round! I get lonely! And warm your hands!', 'I had a scout troop here all night! They sang! They toasted things on me! Nobody\'s ever asked if I LIKE marshmallows! I DO!', 'They came back! With one for me! On its own little stick! I\'m not crying! I\'d go out!', 'I\'ve finally got to the end of the story! It turns out it was about friendship! And a badger! Mostly a badger!'],
                home: 'The Log Pile', up: 16, to: 8, work: [18, 6], job: 'saving you a seat', at: ['campfire'], likes: ['southGate', 'landing'], pub: 0.5, with: ['ember'],
                night: 'This is the best bit of the evening! When it all goes quiet, and somebody says, "Anyway..."! Go on! I\'ll say it if you don\'t!' },
            si_sizzle: { post: [181, 103], name: 'Sizzle', look: 's_sizzle', wants: 'To go swimming.',
                says: ['I\'ve joined a swimming club! We meet by the water! We look at it! It\'s going very well!', 'I dipped a toe! There was a noise! There\'s no pool now! But there\'s a lovely mist!', 'I\'m the captain! We\'ve got the best steam room in the galaxy! We\'ve never once been in!', 'We won a cup! For attendance! We keep it at the end of the jetty! It rained in it! We all had to have a lie down!'],
                home: 'The Steam Room', up: 5, to: 21, work: [7, 17], job: 'doing lengths, on the jetty', at: ['jetty', 'quenchShore'], likes: ['quenchShore', 'eastGate'], pub: 0.45, with: ['si_singe'],
                night: 'We do a late session! Same as the early one, but we look at it from the OTHER side!' },
            si_dwarf: { post: [109, 43], name: 'Little Dwarf', look: 's_dwarf', wants: 'To be recognised as a star. Is technically a white dwarf.',
                says: ['I\'m actually a star! A small one! It\'s a perfectly respectable type of star! Look it up! LOOK IT UP!', 'I weigh the same as the sun! Don\'t do that face! It\'s DENSITY!', 'Somebody made a wish on me! On ME! They wanted a bicycle! I haven\'t GOT a bicycle! I\'ve been to eight shops!', 'I found one! I left it on the step! I rang the bell! I sat on it first, to test it! It\'s a very FLAT bicycle! They cried!'],
                home: 'The Small House', up: 17, to: 9, work: [19, 5], job: 'being wished on', at: ['fountain', 'lampWalk'], likes: ['theRound', 'southGate'], pub: 0.5, with: ['si_neon'],
                night: 'This is my busy time! All the wishes come in at bedtime! Three ponies, a brother, and one to have LESS of a brother!' },
            si_nova: { post: [119, 51], name: 'Nova-Lynn', look: 's_nova', wants: 'To make a big exit. Has been about to for six million years.',
                says: ['I\'m going to go off any day now! It\'s going to be HUGE! I\'ve invited everybody! I\'ve been saying "any day now" for six million years!', 'I thought it was today! It was hiccups! We lost a chandelier!', 'I\'ve decided to be a red giant first! I just want to put my feet up! And out! And over there!', 'I did my farewell tour! It sold out! So I\'m doing another! It\'s called "Still Here"! There\'s a fan! I hadn\'t noticed, for all the posters of me LEAVING!'],
                home: 'The Grand Finale', up: 15, to: 7, work: [17, 2], job: 'giving her final performance', at: ['The Grand Finale', 'stageDoor'], likes: ['dazzleRow', 'hearth'], pub: 0.5, with: ['si_corona'],
                night: 'That was my last ever show! Thank you! Goodnight for ever! The matinee\'s at two!' },
            si_match: { post: [166, 57], name: 'Match', look: 's_match', wants: 'To get back in touch with Tinder. Can only be lit once, and is choosing his moment.',
                says: ['I\'m only a match! I get ONE go! So I\'m not rushing it! I\'ve been "about to" at three parties!', 'I met someone at a bus stop! I nearly! I NEARLY! I panicked! I set fire to the timetable instead, by accident, with my elbow!', 'I\'m going to go round there! With flowers! Fireproof ones! They\'re forks!', 'I got as far as her front step! I put them back where we met instead! I do it every week! It\'s romantic! Or it\'s cutlery! I can\'t tell any more!'],
                home: 'The Matchbox', up: 13, to: 5, work: [15, 22], job: 'keeping away from rough surfaces', at: ['kilns', 'kilnYard'], likes: ['busStop', 'eastGate', 'dazzleRow'], pub: 0.35, shy: 0.4, with: ['si_brand'],
                night: 'I sleep in a drawer! It slides! There used to be fifty of us! They\'ve all gone on to be candles! I get postcards! They\'re warm!' },
            si_phoebe: { post: [71, 67], name: 'Phoebe Phosphor', look: 's_phoebe', wants: 'To sleep in. Glows harder when she is tired.',
                says: ['I\'m so TIRED! Look at me! I\'m BLINDING! It\'s only when I\'m rested that you can look at me!', 'I had the house done in blackout glass! Three layers! I shut it! I was inside it! It was like being a LAMP!', 'I slept! Eight hours! I\'m so dim! Nobody could find me at work! It was BLISS!', 'I\'m sharing it! Naps, by the hour! Bring your own pillow! Bring two, they don\'t last! We\'re booked up till I wake!'],
                home: 'The Blackout', up: 11, to: 21, work: [13, 18], job: 'nearly dropping off', at: ['dimGarden', 'dimmings'], likes: ['The Snuffer\'s Arms', 'fountain'], pub: 0.3, with: ['si_ash', 'si_tinder'],
                night: 'Can\'t stop! Going to bed! I\'ve been looking forward to it since I got up! It\'s all I\'ve ever wanted, and it\'s RIGHT THERE!' },
            si_torch: { post: [38, 42], name: 'Torch', look: 's_torch', wants: 'To pass himself on to the next runner. The race ended in 1911.',
                says: ['I\'m the torch! In the relay! Are you the next runner? You\'ve got running legs! No? I\'ll wait! I\'ve been waiting a bit!', 'It turns out the race finished! In nineteen-eleven! We came fourth! I was SO nearly there!', 'I\'ve started my own race! It\'s just me! I\'m winning! I\'m also last! It\'s very tense!', 'I got to the finish! The ribbon\'s still up! I couldn\'t do it! I went round it! If I break the ribbon, what do I do on MONDAY?'],
                home: 'The Finish', up: 5, to: 20, work: [6, 17], job: 'on lap nine thousand and four', at: ['trackNorth', 'trackSouth', 'finishLine'], likes: ['trackSouth', 'gardens'], pub: 0.25, with: ['si_beacon'],
                night: 'Cooling down! That\'s what runners call it! I\'ve never managed it! I do the stretches!' },
            si_dusk: { post: [108, 95], name: 'Dusk', look: 's_dusk', wants: 'To find out what her name means.',
                says: ['My name\'s Dusk! Nobody knows what it means! My parents found it in a book! The book\'s gone! You know why!', 'You KNOW? It\'s when the light goes GOLD, and everything goes quiet? And then you all go in for your TEA? ...Every DAY?', 'I told everyone what my name means! They all came and stood round me, and nobody said anything! For AGES! I think that was it! I think we had one!', 'They come every week now! We do it at teatime! Somebody brings a cake! I just stand there and get a bit quieter! I\'m really good at it!'],
                home: 'Teatime', up: 15, to: 7, work: [16, 1], job: 'being the evening', at: ['dimGarden', 'lampForty'], likes: ['dimmings', 'farBench'], pub: 0.4, shy: 0.3, with: ['si_lumen', 'cinder'],
                night: 'This is me! Now! This is my bit! Can you feel it? It\'s sort of... soft! I\'m not even shouting! I\'m hardly shouting!' },
            si_neon: { post: [102, 51], name: 'Nephew Neon', look: 's_neon', wants: 'To be a sign. Any sign. Has auditioned.',
                says: ['I want to be a SIGN! Look! "OPEN"! "OPEN"! ...It\'s all in the timing!', 'I did a week as "HOTEL"! The T went! I was "HO EL"! I gave it EVERYTHING!', 'I got it! I\'m "EXIT"! It\'s a tiny part! But people\'s FACES, when they see me!', 'They want me to go on tour! As "NO SMOKING"! Here! Can you imagine? They booed for an HOUR! What a crowd!'],
                home: 'The HO EL', up: 15, to: 7, work: [17, 3], job: 'understudying the T', at: ['hotelStep', 'stageDoor'], likes: ['dazzleRow', 'fountain'], pub: 0.6, with: ['si_dwarf'],
                night: '"VACANCIES"! "VACANCIES"! ...I\'m not at work! I\'m just feeling it tonight!' },
    
            // New in town, or here all along
            si_candela: { post: [107, 51], name: 'Mayor Candela', look: 's_candela', wants: 'To open something. Cannot cut a ribbon without setting fire to it.',
                says: ['I\'m the mayor! I open things! I opened the bridge! Then I opened it a bit MORE, and we had to build another!', 'It\'s the ribbons! I only have to lean in with the scissors! We\'ve tried wire! It was more of a weld!', 'I\'ve found a way! I open things that are already open! I did a hole this morning! It was so moving! People kept coming through it!', 'They want to put up a statue of me! I said no! I said I\'d just STAND there! It\'s cheaper, and I can wave!'],
                home: 'The Mayor\'s Parlour', up: 7, to: 22, work: [9, 18], job: 'opening something', at: ['hearth', 'The Mayor\'s Parlour', 'theRound'], likes: ['fountain', 'southGate'], pub: 0.45, with: ['si_flare'],
                night: 'I declare this evening OPEN! Is it an evening? I declare it one! I\'ve got a sash!' },
            si_gloam: { post: [111, 79], name: 'Inspector Gloam', look: 's_gloam', wants: 'To find one lamp out, in thirty years of inspecting. It would make his career.',
                says: ['Lamp Inspectorate! I check that they\'re lit! I hold my hand near them, and I say "ow"! It\'s a very exact science!', 'Thirty years! Never found one out! I have a form for it! It\'s a beautiful form! I\'ve never even bent it!', 'I thought I had one! Number nineteen! Not a flicker! My hands were shaking! It was a post! It was just a post!', 'I\'ve written to say they\'re all perfect! I cried a bit! Then I went and stood under forty, with a box on! It was LIT! I\'d just never had anywhere to see it FROM!'],
                home: 'The HO EL', up: 6, to: 21, work: [8, 17], job: 'inspecting', at: ['lampWalk', 'southGate', 'theRound'], likes: ['lampForty', 'hotelStep'], pub: 0.3, shy: 0.5, with: ['cinder'],
                night: 'Off duty! I\'ve taken my dark glasses off! ...No! Back on! Good grief! Is it like that ALL the time?' },
            si_snuff: { post: [66, 67], name: 'Snuff, the landlord', look: 's_snuff', wants: 'Customers. His pub is so dark that nobody has ever found the bar.',
                says: ['Come in! Mind the step! That\'s the step! It\'s the darkest pub on the planet, is this! People come for miles, and then feel about!', 'I don\'t know what I look like in here! None of us does! There\'s a chap been leaning on the bar since spring! It might be a coat!', 'Trade was slow, so I put a candle in! He was lovely! He had two pints and told us all about his mother!', 'Somebody found the bar! At LAST! He shouted out where it was! We all cheered! He\'s barred! He\'d ruin it!'],
                home: 'The Snuffer\'s Arms', up: 12, to: 4, work: [13, 3], job: 'feeling for the pumps', at: ['The Snuffer\'s Arms', 'pubDoor'], likes: ['dimmings', 'dimGarden'], pub: 0.9, with: ['si_lumen'],
                night: 'Same again? I couldn\'t tell you what it was the first time! It was wet! It hissed!' },
            si_proof: { post: [133, 57], name: 'Captain Proof', look: 's_proof', wants: 'To bake a loaf that rises slowly. Commands a bakery as if it were still a ship.',
                says: ['WELCOME ABOARD. This is a bakery. It was a ship. We were looking for a lavatory, and we have found our PURPOSE.', 'I am an Ooli, from under the red star. At home, bread takes six hours. Here I put the dough on the counter, and I turn round, and it is TOAST.', 'I attempted a night bake. I was informed that there is no night. I have informed the yeast. It took the news badly.', 'I have built an oven that is COLDER than the street. I put in a loaf. It rose. It took six hours. I stood beside it and I sang to it, and I do not care who knows.'],
                home: 'The bakery', up: 4, to: 20, work: [5, 16], job: 'on the bridge, which is a counter', at: ['The bakery'], likes: ['theRound', 'fountain', 'southGate'], pub: 0.45, with: ['si_beacon', 'wick'],
                night: 'The crew have turned in. I have the watch. All is quiet. There is a crumpet off the port side.' },
            si_marigold: { post: [120, 35], name: 'Marigold Grate', look: 's_marigold', wants: 'Five minutes to herself. Spark is her child, and there are now thirty sparks to match.',
                says: ['Have you seen my Spark? About so high? On fire? Oh, that\'s no use, is it! I should have dressed them in stripes!', 'I said one pet! ONE! I turned my back to wipe the wall, and the wall wasn\'t there!', 'I had five minutes to myself! I sat down! I shut my eyes! I missed them! I got up after three! Don\'t tell anybody!', 'They drew me a picture! It\'s me! I\'m very tall and I\'m holding up the house! I\'ve had it framed! In a bucket!'],
                home: 'The Grate House', up: 6, to: 22, work: [9, 16], job: 'putting things out', at: ['gardens', 'The Grate House', 'stalls'], likes: ['fountain', 'theRound'], pub: 0.35, with: ['si_volt', 'si_halo'],
                night: 'They\'re asleep! All of them! I\'ve just come out to hear what it sounds like! It sounds like something about to fall over!' }
        }
    });
}(SC));
