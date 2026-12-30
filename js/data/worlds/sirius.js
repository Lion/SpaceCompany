/*
 * Sirius Prime, and the city of Brightspire: a plan of the whole map, drawn with the pen in js/world/valley.js
 * (docs/WORLDS.md explains it). Everything is in map tiles; north is up. Why it's all where it is: docs/worlds/sirius.md
 *
 * BRIGHTSPIRE sits in the bowl of an old crater, and everything in it faces the First Flame, in the middle:
 *   The Hearth: the square. Big buildings along the top, an arcade down each side, stalls round the Flame.
 *   The High Street, just below it: shops wall to wall along the top side, and the houses of Back Lane along the bottom.
 *   Shade Lane goes round behind the Hearth: the Dimmings to the west, and Dazzle Row to the east.
 *   The Long Round goes round everything: homes with walled gardens, and the Kilns in the south-east.
 *   Lamp Walk runs down from the High Street to the South Gate, with the Gilt, a river of light, beside it.
 * The main streets are paved in gold and the lanes are only sand. Round it all is the rim of the crater.
 *
 * YOU LAND on the Glass Flats in the south-west, with room for machines, and follow the road and then the lamps.
 *
 * It's never dark here, so nobody agrees when it's bedtime. Half of them are up with the first sun and half
 * with the second. `night` is what they say late on, when the first-sun people are turning down.
 */
(function (SC) {
    'use strict';

    var CX = 112, CY = 60;
    // Part of a ring round the First Flame: from and to in degrees, 0 is east and 90 is south
    function ring(rx, ry, from, to) { var out = [], n = Math.max(6, Math.round(Math.abs(to - from) / 9)); for (var i = 0; i <= n; i++) { var a = (from + (to - from) * i / n) * Math.PI / 180; out.push([CX + rx * Math.cos(a), CY + ry * Math.sin(a)]); } return out; }
    function ray(deg, r0, r1) { var a = deg * Math.PI / 180; return [[CX + r0 * Math.cos(a), CY + r0 * 0.64 * Math.sin(a)], [CX + (r0 + r1) / 2 * Math.cos(a), CY + (r0 + r1) / 2 * 0.64 * Math.sin(a)], [CX + r1 * Math.cos(a), CY + r1 * 0.64 * Math.sin(a)]]; }

    SC.world('sirius', {
        W: 216, H: 138, seed: 9999, civ: 'sirius',
        spawn: [38, 114], lander: [38, 112],
        keep: [[56, 16, 168, 104], [28, 20, 58, 48], [174, 6, 210, 32], [76, 108, 90, 120], [170, 84, 206, 120]], keepText: 'Not here: people live, swim or sulk here',
        names: [{ x: 38, y: 110, name: 'Glass Flats' }, { x: 112, y: 58, name: 'The Hearth' }, { x: 112, y: 101, name: 'South Gate' }, { x: 97, y: 39, name: 'The Dimmings' }, { x: 126, y: 40, name: 'Dazzle Row' }, { x: 88, y: 31, name: 'Cinder Lane' }, { x: 132, y: 88, name: 'The Kilns' }, { x: 108, y: 74, name: 'High Street' },
            { x: 192, y: 54, name: 'The Choir' }, { x: 182, y: 100, name: 'The Quench' }, { x: 42, y: 34, name: 'The Relay Track' }, { x: 73, y: 11, name: 'The First Lamp' }, { x: 102, y: 128, name: 'Lightfall' }, { x: 24, y: 82, name: 'The Pock Field' }, { x: 192, y: 18, name: 'The Shade' }, { x: 82, y: 114, name: 'Bonfire Bill\'s' }],

        /* ---------- How it looks ---------- */
        sheets: ['stars', 'sirius', 'brightspire', 'sparks'],
        art: {
            ground: ['#c2cbee', '#d2daf6', '#dfe5fa', '#ffffff'], pave: ['#c69a52', '#f0dcb0', '#f6e6c2', '#e8d09e', '#fff7e0'], square: ['#cbb4b8', '#f7efec', '#fffaf5', '#ece2e2', '#ffffff'], rock: ['#b2bfe8', '#8797d0', '#6070ae', '#434f88'],
            dirt: ['#e4cfb0', '#efdcbd', '#f7e8cc', '#fff6e2'], green: ['#7cc0a6', '#90d2b2', '#a6e0bf', '#d0f5da'], sand: ['#3b3a72', '#474682', '#525192', '#6b6aae'], field: ['#b98896', '#cf9ea2', '#dfb3ae', '#f2d0c2'], boards: ['#7a4a2c', '#b87a40', '#d49a58', '#f0c684'],
            water: ['#f2a22c', '#ffbf45', '#ffd86a', '#ffeca0', '#fffce4'], cold: ['#2c5cae', '#3f7cc8', '#5ba4de', '#8cccf0', '#dcf6ff'], kind: 'flags'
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
            // The rim, the bank below Lamp Walk's shops, the one behind the Hearth, and the cliffs that shut in the Shade
            pen.bank(ring(54, 40, 0, 360)); pen.bank(ring(40, 23, 26, 154)); pen.bank(ring(30, 17, 205, 335));
            pen.bank([[176, 30], [175, 20], [177, 10], [186, 6], [200, 7], [207, 12], [208, 22], [205, 30], [192, 33], [182, 32], [176, 30]]);
            // The only shadow on the planet (its ground is `sand`, painted dark)
            pen.area(':', [[177, 29], [177, 20], [179, 11], [187, 7], [200, 8], [206, 13], [207, 22], [204, 29], [192, 32], [182, 31]], 0.3, '.');
            // Ridges, and pools where the light has collected
            [[[8, 46], [14, 49], [20, 47]], [[56, 124], [64, 119], [72, 121]], [[154, 118], [160, 121], [168, 119]], [[126, 12], [134, 14], [142, 13]], [[34, 12], [44, 14], [52, 12]], [[186, 78], [194, 80], [199, 77]], [[10, 104], [17, 106], [22, 104]]].forEach(function (b) { pen.bank(b); });
            [[[62, 18], 3], [[16, 62], 3], [[126, 116], 3], [[196, 84], 2.6], [[160, 14], 3], [[70, 127], 2.4], [[20, 30], 2.4], [[186, 122], 2.4]].forEach(function (p) { var c = p[0], r = p[1]; pen.area('r', [[c[0] - r * 1.5, c[1]], [c[0] - r * 0.7, c[1] - r * 0.9], [c[0] + r * 0.8, c[1] - r], [c[0] + r * 1.6, c[1]], [c[0] + r * 0.6, c[1] + r * 0.9], [c[0] - r * 0.8, c[1] + r * 0.8]], 0.8, '.'); });
            // The Gilt: from its spring, down through the city (under the Hearth), and out to the edge of the world
            pen.area('r', [[112, 2], [123, 2], [123, 9], [120, 13], [113, 12]], 0.8); pen.rect('r', 114, 11, 115, 47); pen.rect('r', 114, 44, 118, 47, '.g'); pen.rect('r', 114, 70, 115, 105);
            pen.line('r', [[115, 105], [114, 112], [109, 119], [105, 127], [101, 138]], 3); pen.rect('~', 102, 136, 106, 137);
            // The Quench is only water
            pen.area('q', [[180, 96], [188, 91], [199, 94], [203, 104], [197, 114], [184, 115], [176, 107]], 1.8); pen.rect('w', 176, 103, 188, 104, 'q');
            // Lawns: all of the inner city, and wherever somebody's planted one further out
            pen.area('g', ring(39, 22.6, 0, 351), 0.6, '.');
            [[[90, 93], [106, 94], [104, 98], [94, 97]], [[118, 94], [130, 94], [128, 97], [118, 98]], [[118, 31], [130, 34], [142, 42], [148, 52], [144, 54], [134, 44], [118, 36]], [[106, 31], [94, 34], [82, 42], [76, 52], [80, 54], [90, 44], [106, 36]], [[72, 77], [84, 90], [80, 92], [66, 80]], [[152, 77], [140, 90], [144, 92], [158, 80]]].forEach(function (p) { pen.area('g', p, 1.2, '.'); });

            /* ---------- Streets: the main ones paved in gold, the Hearth in marble, and the lanes just trodden sand ---------- */
            pen.line('d', ring(44, 31, 0, 360), 2, '.gr'); pen.line('d', ring(33, 21, 148, 392), 2, '.gr');
            [40, 140, 220, 320].forEach(function (a) { pen.line('d', ray(a, 33, 45), 2, '.#g'); });
            pen.rect('s', 97, 52, 128, 68, '.#gd'); pen.rect('s', 114, 48, 115, 51, '.g'); [[97, 52], [128, 52], [97, 68], [128, 68]].forEach(function (c) { pen.rect('g', c[0], c[1], c[0], c[1]); });
            pen.rect('c', 110, 69, 112, 103, '.#gd'); pen.rect('=', 110, 82, 112, 84); pen.rect('c', 110, 12, 112, 51, '.#gd'); pen.rect('=', 110, 42, 112, 44);
            pen.rect('c', 131, 59, 173, 61, '.#gd'); pen.rect('c', 51, 59, 94, 61, '.#gd'); pen.rect('s', 95, 58, 96, 62, '.gcd'); pen.rect('s', 129, 58, 130, 62, '.gcd');
            pen.rect('c', 84, 73, 141, 75, '.#gdr'); pen.rect('d', 90, 78, 133, 79, '.g'); pen.rect('c', 114, 78, 115, 79); pen.rect('c', 113, 73, 113, 79, '.gd'); [[88, 76, 91, 79], [132, 76, 135, 79]].forEach(function (r) { pen.rect('d', r[0], r[1], r[2] - 2, r[3], '.g'); });
            pen.rect('c', 114, 90, 115, 91); pen.rect('c', 114, 38, 115, 39); pen.rect('c', 114, 28, 115, 29); pen.rect('c', 104, 100, 119, 103, '.#r');
            // The glass beds, and the kiln yard
            [86, 89].forEach(function (y, i) { pen.rect('f', 70 + i * 4, y - 4, 79 + i * 3, y - 3, '.g'); });
            pen.rect('d', 130, 90, 138, 94, '.g#');

            /* ---------- Roads ---------- */
            pen.line('d', [[111, 103], [107, 109], [96, 113], [84, 112], [70, 109], [56, 112], [38, 116]], 3, way); pen.area('d', [[31, 110], [45, 110], [48, 115], [44, 120], [32, 120], [28, 115]], 1, way);
            pen.line('d', [[118, 103], [128, 107], [142, 109], [156, 112], [167, 104], [174, 98], [181, 103]], 2, way);
            pen.line('d', [[173, 60], [180, 60], [184, 65], [190, 67], [200, 66], [206, 74], [207, 84]], 2, way); pen.line('d', [[178, 60], [177, 72], [179, 84], [175, 98]], 2, way); pen.line('d', [[180, 60], [180, 48], [181, 40], [182, 35]], 2, way);
            pen.line('d', [[51, 60], [44, 58], [41, 50], [40, 44]], 2, way); pen.line('d', [[46, 60], [34, 68], [26, 78], [25, 92], [32, 108]], 2, way);
            pen.line('d', [[110, 14], [100, 11], [88, 13], [75, 12]], 2, way); pen.line('d', [[54, 32], [50, 40], [40, 43], [30, 40], [26, 32], [30, 24], [40, 21], [50, 24], [54, 32]], 3, way);
            pen.rect('w', 112, 106, 118, 107, 'r');
            [[24, 80, 3], [18, 88, 2], [30, 88, 2], [17, 76, 2], [32, 76, 2], [22, 92, 2], [136, 122, 3], [64, 122, 2], [66, 14, 2], [146, 10, 3], [204, 40, 2]].forEach(function (c) { pen.crater(c[0], c[1], c[2]); });
        },

        /* ---------- What stands on it ---------- */
        things: function (pen) {
            var put = pen.put;
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward, pass: o.pass }); }
            function sign(x, y, lines) { put('s_sign', x, y, { label: 'Read', lines: lines }); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: { exotic: 12, meteorite: 30, plasma: 15 } }); }
            // A building that stands right on the street below it: finds the kerb, and paves up to the door
            function front(x, w, y) { var best = 999; for (var a = x; a < x + w; a++) for (var b = y; b < pen.H; b++) if ('cds='.indexOf(pen.at(a, b)) >= 0) { best = Math.min(best, b); break; } return best; }
            function on(sprite, x, y, w, o) { var f = front(x, w, y); for (var a = x; a < x + w; a++) for (var b = f; b < f + 4 && 'cds='.indexOf(pen.at(a, b)) < 0; b++) pen.rect('d', a, b, a, b, '.g'); o.fp = [w, o.deep || 3]; pen.house(sprite, x, f - 1, o); return f - 1; }
            // Shoulder to shoulder: a terrace of shops, three tiles each unless it says
            function terrace(x, y, list) { list.forEach(function (q) { var w = q[3] || 3; pen.house(q[0], x, y, { fp: [w, 2], name: q[1], lines: q[2] }); x += w; }); }
            // A walled garden: the wall goes all the way round, and there's a gate in it
            function wallUp(L, y0, R, y1) { for (var b = y0; b <= y1; b++) for (var a = L; a <= R; a++) if ((a === L || a === R || b === y0) && '.g'.indexOf(pen.at(a, b)) >= 0 && pen.free(a, b)) pen.hedgerow(a, b, a, b); }
            function plot(sprite, x, y, o) { var n = o.front || 3; o.front = n; o.sides = 'lr'; o.path = 'd'; y = o.at || front(x, 3, y) - 1 - n; var g = o.gate || 's'; pen.rect('g', x - 1, y - 3, x + 3, y + n, '.'); put('s_gate', g === 's' ? x + 1 : g === 'e' ? x + 3 : x - 1, g === 's' ? y + n : y + 1, { pass: true }); pen.home(sprite, x, y, o); wallUp(x - 1, y - 3, x + 3, y - 1); }
            // ...beside a street that runs up and down: on its left (gate to the east), or on its right. It stands back
            // far enough for the whole of its wall to clear the bend
            function beside(sprite, side, y, o) {
                var east = o.of === 'east', edge = side === 'e' ? 999 : -1;
                for (var b = y - 3; b <= y + 2; b++) { var a = east ? 166 : 58; while (pen.at(a, b) !== 'd') a += east ? -1 : 1; while (pen.at(a, b) === 'd' && (side === 'e') === east) a += east ? -1 : 1; if ((side === 'e') === east) a += east ? 1 : -1; edge = side === 'e' ? Math.min(edge, a) : Math.max(edge, a); }
                plot(sprite, side === 'e' ? edge - 4 : edge + 2, y, Object.assign({ gate: side, front: 2, at: y }, o));
            }
            // A wall between two houses in a row, and along the back of them
            function yards(list) { list.forEach(function (q) { for (var b = q[1]; b <= q[3]; b++) for (var a = q[0]; a <= q[2]; a++) if ('.g'.indexOf(pen.at(a, b)) >= 0 && pen.free(a, b)) pen.hedgerow(a, b, a, b); }); }

            /* ===== The Hearth: built up all round, with the Flame in the middle ===== */
            lore('s_firstflame', 110, 61, 'flame', 'The First Flame', ['It fell out of the sky, very small and very hot, and it has never gone out. Everybody else came to stand round it.', 'A sign on the bottom step: "PLEASE DO NOT BLOW". A second sign: "NOT EVEN FOR A BIRTHDAY".'], { fp: [5, 3] });
            pen.house('s_library', 98, 51, { fp: [4, 3], name: 'The Stone Library', lines: ['The Stone Library. Every book is carved in rock. "PLEASE LIFT WITH YOUR KNEES."', 'The lending limit is one, or two with a wheelbarrow.'] });
            pen.house('s_hotel', 102, 51, { fp: [4, 3], name: 'The HO EL', lines: ['The HO EL. "ALL ROOMS WITH SUN." A smaller card: "NO ROOMS WITHOUT SUN. PLEASE STOP ASKING."'] });
            put('sirius_bTemple', 106, 51, { fp: [4, 3], tall: true, kind: 'lore', id: 'palace', name: 'The Spire of Dawn', lines: ['The tallest tower in Brightspire, built to catch both sunrises.', 'At the top, they say, it is never dark. Not even for a moment. It isn\'t at the bottom, either, but it\'s a lovely view.'] });
            pen.house('s_mayor', 116, 51, { fp: [4, 3], name: 'The Mayor\'s Parlour', lines: ['The Mayor\'s Parlour. A red ribbon goes all the way round it. One end of the bow is missing, and slightly smoking.'] });
            pen.house('s_theatre', 120, 51, { fp: [5, 3], name: 'The Grand Finale', lines: ['The Grand Finale. Tonight: "GOODBYE FOR EVER". Tomorrow: "GOODBYE FOR EVER (MATINEE)". There\'s a loyalty card.'] });
            pen.house('s_constable', 125, 51, { fp: [3, 3], name: 'The Constabulary', lines: ['The Constabulary. A poster in the window: "HAVE YOU SEEN THIS MAN?" It\'s a drawing of a flame. It\'s everybody.'] });
            each([[95, 57], [95, 67]], 's_arcadeL', { fp: [2, 5] }); each([[129, 57], [129, 67]], 's_arcadeR', { fp: [2, 5] });
            lore('fountain_sirius', 112, 66, 'plaza', 'The Twin Sun Fountain', ['A fountain of liquid light, splashing gold.', 'Ember\'s people say that if you make a wish here, both suns hear it. Then they discuss it.'], { fp: [2, 1] });
            look('s_stall_ices', 103, 58, [4, 1], ['Ice lollies! The sign is the only part that\'s still here.'], 'Browse'); look('s_stall_shadow', 103, 63, [4, 1], ['Hand-made shadows, imported. "NO REFUNDS IF IT GETS AWAY".'], 'Browse');
            look('s_stall_toast', 118, 58, [4, 1], ['Toast. Only toast. It was all sorts of things this morning.'], 'Browse'); look('s_stall_cards', 118, 63, [4, 1], ['A rack of postcards of the dark. There are a lot of thumbprints on them.'], 'Browse');
            look('sirius_bAwning', 104, 67, [4, 1], ['Flames, by the cup, in every colour. "TRY BEFORE YOU BUY". Everyone here has already tried.'], 'Browse'); look('s_stall_gloves', 118, 67, [4, 1], ['Oven gloves, in sizes from "small" to "whole person".'], 'Browse');
            each([[107, 55], [116, 55], [98, 66], [126, 66], [98, 54], [126, 54]], 's_bench', { fp: [2, 1] }); each([[99, 58], [100, 63], [123, 58], [124, 63]], 's_table', { fp: [2, 1] }); each([[102, 54], [123, 54], [101, 68], [124, 68], [109, 64], [115, 64]], 's_lamp'); each([[111, 68], [114, 68], [109, 53], [114, 53]], 's_globeY'); each([[108, 64], [117, 61]], 's_crates', { fp: [1, 1] });
            look('s_statue', 109, 57, [1, 1], ['A plinth with a ribbon on it, and nobody on top. A brass plate says "THE MAYOR (BACK IN FIVE MINUTES)".']); look('s_notice', 115, 57, [1, 1], ['"LAMP FORTY SOCIETY: FRIDAYS. BRING A BOX." "FOR SALE: ONE BICYCLE, VERY FLAT." "FIRE DRILL TUESDAY. PLEASE REMAIN ON FIRE."']);

            /* ===== The High Street: shops all the way along the top side... ===== */
            terrace(92, 72, [['s_buckets', 'Buckets', ['Buckets. Sand buckets, water buckets, and one bucket of buckets, "FOR EMERGENCIES INVOLVING BUCKETS".']], ['s_rare', 'The Rare Steak', ['The Rare Steak. Today\'s menu: toast, toasted toast, and "soup" in inverted commas.']], ['s_candles', 'Wax & Wane', ['Wax & Wane, candlemakers. A sign by the door: "THE STAFF ARE NOT FOR SALE. PLEASE CHECK FOR A PRICE TAG."']],
                ['s_shades', 'Shades', ['Shades. Sunglasses for people, sunglasses for windows, and a very small pair, "FOR YOUR OTHER SUNGLASSES".']], ['s_tailor', 'The Fireproof Tailor', ['The Fireproof Tailor. "SUITS THAT LAST THE WHOLE AFTERNOON." There\'s a rack of ones that didn\'t, reduced to clear. And to ash.']], ['s_wick', 'Wick\'s Wares', ['Wick\'s Wares. The windows have sagged a bit in the heat. So has the sign, the shelf, and most of the ladles.']]]);
            terrace(116, 72, [['s_bakery', 'The bakery', ['A bakery in the back half of a spaceship. "ABANDON HUNGER, ALL YE WHO ENTER." The front half is somewhere south of here.'], 4], ['s_tea', 'Very Hot Tea', ['Very Hot Tea. You order it by holding up fingers: one for "scalding", two for "worse". Nobody\'s ever held up three.']], ['s_mirrors', 'Mirrors', ['Mirrors. In a street like this, looking in at the window is like being shouted at by the sun.']],
                ['s_trims', 'Trims & Wicks', ['Trims & Wicks. "A LITTLE OFF THE TOP?" says the card. Underneath: "IT GROWS BACK IN A SECOND. YOU STILL HAVE TO PAY."']], ['s_bank', 'The Warm Bank', ['The Warm Bank. All the money\'s in one big lump. You can take out whatever you can saw off.']]]);
            /* ...and houses all the way along the bottom, with their back awnings on the street and front doors on Back Lane */
            terrace(92, 77, [['s_lowA', 'Number 1, Back Lane', ['Smoke from the chimney, smoke from the windows, and a sign: "NOTHING\'S BURNING. THIS IS JUST US."']], ['s_lowB', 'Number 2, Back Lane', ['Three pots of glass flowers on the roof. Somebody dusts them. Somebody has dusted one of them a bit too hard.']], ['s_lowC', 'Number 3, Back Lane', ['The washing\'s out on the roof. It was dry before they\'d let go of the pegs.']],
                ['s_lowD', 'Number 4, Back Lane', ['A brass plate: "PIANO LESSONS". A second plate: "PIANO WANTED". A smell of hot varnish.']], ['s_lowE', 'Number 5, Back Lane', ['A window box so tidy that it\'s been given its own number. It\'s Number 5A. It gets post.']], ['s_lowF', 'Number 6, Back Lane', ['Somebody\'s asleep in there with the shutters open. It lights up the whole lane. Next door are reading by it.']]]);
            terrace(116, 77, [['s_lowC', 'Number 7, Back Lane', ['Seven little shirts on the line, all with one sleeve singed. It\'s always the same sleeve. He\'s left-handed.']], ['s_lowF', 'Number 8, Back Lane', ['A sign in the window: "LODGER WANTED. MUST BE QUIET, TIDY, AND NOT A GAS."']], ['s_lowA', 'Number 9, Back Lane', ['A doormat made of slate. It says "COME IN". The one underneath says "SLOWLY".']], ['s_lowE', 'Number 10, Back Lane', ['An old couple on two chairs, warming their hands on each other.']], ['s_lowB', 'Number 11, Back Lane', ['The last house in the lane. "TRADESMEN TO THE FRONT. EVERYONE ELSE, WHEREVER YOU LIKE, WE CAN SEE YOU."']]]);
            each([[92, 75], [96, 75], [100, 75], [104, 75], [116, 75], [120, 75], [124, 75], [128, 75]], 's_lanterns', { fp: [4, 1], pass: true });
            each([[94, 73], [104, 73], [119, 73], [128, 73]], 's_aboard'); each([[97, 73], [121, 73]], 's_table', { fp: [2, 1] }); each([[92, 73], [107, 73], [125, 73]], 's_crates', { fp: [1, 1] }); each([[101, 73], [130, 73]], 's_globeP'); look('s_bucket', 95, 73, [1, 1], ['A bucket of sand, with a picture on it of a very relaxed family.']); each([[91, 73], [132, 73], [113, 73], [113, 78], [90, 78], [134, 78]], 's_lamp');
            put('s_stonebook', 104, 80, { label: 'Read', lines: ['A returned library book, too heavy to get up the steps. It\'s called "Travelling Light".'] }); each([[98, 80], [106, 81], [119, 81], [126, 80]], 's_bench', { fp: [2, 1] });
            sign(88, 72, ['"THE HIGH STREET: straight on. THE HEARTH: it\'s the big fire. You\'ve probably noticed."']);

            /* ===== Shade Lane: the Dimmings, west of the steps ===== */
            on('s_blackout', 106, 34, 3, { name: 'The Blackout', lines: ['Every shutter is shut. Light is coming out round the edges anyway, and under the door, and up the chimney.'] });
            on('s_snuffers', 101, 34, 5, { name: 'The Snuffer\'s Arms', kind: 'way', id: 'snuffers', label: 'Go in', to: { map: 'snuffers' }, lines: [] });
            on('s_calm', 97, 35, 3, { name: 'The Calm House', lines: ['A very calm house. The doormat says "BREATHE". The doormat has been replaced quite recently.'] });
            on('s_lastember', 93, 36, 3, { name: 'The Last Ember', lines: ['A small old house with a great deal of chimney. A note on the door: "NOT OUT. RESTING. NO BELLOWS, PLEASE."'] });
            on('s_teatime', 89, 37, 3, { name: 'Teatime', lines: ['A house shaped like a teapot. The clock over the door has only one number on it. It\'s four.'] });
            each([[97, 42], [103, 41]], 's_sailV', { fp: [4, 1], pass: true }); each([[93, 46], [100, 43], [107, 42]], 's_glasstreeB'); each([[97, 47]], 's_bench', { fp: [2, 1] }); sign(109, 37, ['"THE DIMMINGS. Please keep your voice down, and yourself." Both words are underlined.']);
            /* ===== ...and Dazzle Row, east of them ===== */
            on('s_observatory', 116, 34, 4, { name: 'The Observatory', lines: ['The Observatory. The big telescope is pointing at a small yellow star. Somebody has written "NICE" on the chart, and underlined it.'] });
            on('s_corona', 120, 34, 3, { name: 'Corona House', lines: ['The shiniest tower in Dazzle Row. The one next door has put up a wall. The wall is also quite shiny.'] });
            on('sirius_bTower', 124, 35, 3, { name: 'Number 2, Dazzle Row', lines: ['A tower so bright that birds go round it. Slowly. In sunglasses.'] });
            on('s_number3', 128, 36, 3, { name: 'Number 3, Dazzle Row', lines: ['A pink house with a pink roof. Two chairs in the window, facing each other. One of them has never been sat in.'] });
            on('sirius_bTeahouse', 132, 38, 3, { name: 'Number 4, Dazzle Row', lines: ['Three domes, for three sisters, who all wanted the big one.'] });
            yards([[88, 38, 88, 41], [92, 36, 92, 41], [96, 35, 96, 39], [100, 34, 100, 38], [109, 34, 109, 36], [88, 38, 92, 38], [92, 36, 96, 36], [96, 35, 100, 35], [100, 34, 109, 34],
                [123, 35, 123, 38], [127, 35, 127, 39], [131, 36, 131, 41], [135, 38, 135, 41], [116, 34, 119, 34], [120, 35, 127, 35], [127, 36, 131, 36], [131, 38, 135, 38]]);
            each([[119, 42], [127, 44]], 's_glasstreeP'); each([[123, 43]], 's_globeP'); put('s_sailR', 120, 45, { fp: [4, 1], pass: true });

            /* ===== The Long Round: homes with gardens, all the way round ===== */
            var G = [['s_tulipR', 's_starY'], ['s_tulipB', 's_bellV'], ['s_starP', 's_tulipY'], ['s_bellG', 's_starB'], ['s_tulipP', 's_bellR'], ['s_starV', 's_bellY']], gi = 0;
            function garden(o) { gi++; return Object.assign({ flowers: G[gi % 6], shrub: 's_globe' + 'PBVY'[gi % 4], mail: gi % 3 ? 's_post' : null }, o); }
            // Cinder Lane, in the north-west
            plot('s_halo', 105, 22, garden({ name: 'Good Intentions', lines: ['A house as neat as a pin. There\'s a brick through the window. It has been put there carefully, from the inside, with a label: "SORRY".'] }));
            plot('s_ycottage', 101, 22, garden({ name: 'Y Cottage', lines: ['Y Cottage. On the step, a neat row of very small piles of ash, each one labelled "TO MY LOVE" and dated.'] }));
            plot('s_snowman', 97, 22, garden({ name: 'Snowman\'s Rest', lines: ['A house built to look like a snowman. Six empty boxes from Barnard\'s World are stacked by the door. They\'re all damp.'] }));
            plot('s_chapter', 93, 22, garden({ name: 'Chapter One', lines: ['A house with a book for a roof. It\'s open at page one. All the houses round here have pages; this is the only one that\'s still got them.'] }));
            plot('s_grate', 89, 23, garden({ shrub: 's_bucket', grow: ['s_gnome'], name: 'The Grate House', lines: ['Scorch marks up the wall, over the roof and down the other side. Somebody has been having fun. Somebody else has been holding a bucket.'] }));
            plot('s_welllit', 85, 25, garden({ name: 'The Well-Lit House', lines: ['Fourteen windows and four flames. A sign on the gate: "BEWARE OF THE CUPBOARD".'] }));
            plot('s_v0', 81, 27, garden({ name: 'Number 12, Cinder Lane', lines: ['The doorstep has melted, been replaced, and melted again. They\'ve given up and called it a slide.'] }));
            // The north-east
            plot('s_v3', 118, 22, garden({ name: 'Number 1, Sunny Side', lines: ['A window box full of glass flowers. The real ones lasted four seconds.'] }));
            plot('s_v5', 122, 22, garden({ name: 'Number 2, Sunny Side', lines: ['The door handle\'s in a bucket of water, on its break.'] }));
            plot('sirius_bIgloo', 126, 22, garden({ name: 'Number 3, Sunny Side', lines: ['Somebody is having a bath of hot coals, and singing.'] }));
            plot('s_v6', 130, 22, garden({ name: 'Number 4, Sunny Side', lines: ['A thermometer by the door. It just says "YES".'] }));
            plot('s_v9', 134, 23, garden({ name: 'Number 5, Sunny Side', lines: ['Shadow puppets in the window. The shadows are doing their best.'] }));
            plot('s_v8', 138, 25, garden({ name: 'Number 6, Sunny Side', lines: ['A cat flap with scorch marks on both sides.'] }));
            // (bushes in the corners between the garden walls and the rim, where nobody could get out again)
            each([[126, 22], [130, 23], [138, 26], [139, 26]], 's_shrub'); put('s_shardC', 25, 17);
            // West and east: on both sides of the street
            beside('s_v7', 'e', 47, garden({ of: 'west', name: 'Number 1, West Side', lines: ['Two front doors, side by side. One says "IN". The other says "OUT, OUT, SORRY, OUT".'] })); beside('sirius_bIglooBrick', 'e', 54, garden({ of: 'west', name: 'Number 3, West Side', lines: ['A nursery. Nineteen small sparks are having a nap, in the sense that some of them are lying down.'] }));
            beside('s_v10', 'e', 66, garden({ of: 'west', name: 'Number 5, West Side', lines: ['A sign on the gate: "NO HAWKERS, NO CIRCULARS, NO DRAUGHTS".'] })); beside('s_v2', 'e', 73, garden({ of: 'west', name: 'Number 7, West Side', lines: ['Somebody\'s barbecuing. You look again. Somebody\'s just sitting in the garden.'] }));
            beside('s_v11', 'w', 50, garden({ of: 'west', name: 'Number 2, West Side', lines: ['A telly in the window, showing a fire. The whole family\'s watching. It\'s a cookery programme.'] })); beside('sirius_bHut', 'w', 66, garden({ of: 'west', name: 'Number 4, West Side', lines: ['A sign on the door: "PLEASE KNOCK. DO NOT TOUCH. WE ARE ON FIRE."'] }));
            beside('s_v4', 'w', 47, garden({ of: 'east', name: 'Number 1, East Side', lines: ['A very smart letterbox, made of iron. Behind it, a tray, to catch the ash.'] })); beside('s_v1', 'w', 54, garden({ of: 'east', name: 'Number 3, East Side', lines: ['Someone in there is icing a cake against the clock. The clock is winning. The clock has got icing on it.'] }));
            beside('sirius_bIglooSmall', 'w', 66, garden({ of: 'east', name: 'Number 5, East Side', lines: ['A tiny house with a big notice: "I LIKE IT SMALL. IT\'S LESS TO HEAT." Someone\'s added: "YOU\'RE A FLAME, COLIN."'] })); beside('s_v2', 'w', 73, garden({ of: 'east', name: 'Number 7, East Side', lines: ['Everything in the garden is tied down with string. The string\'s on fire. Everything in the garden is about to be somewhere else.'] }));
            beside('s_v9', 'e', 50, garden({ of: 'east', name: 'Number 2, East Side', lines: ['A row of snow globes on the sill. They\'re just water globes now. One of them\'s boiling.'] })); beside('s_v6', 'e', 66, garden({ of: 'east', name: 'Number 4, East Side', lines: ['There\'s a rope ladder from the bedroom window. "FIRE ESCAPE", says the label. They\'ve crossed out "ESCAPE".'] }));
            each([[70, 57], [154, 57], [70, 63], [154, 63]], 's_lamp');
            // Along the south, west of Lamp Walk
            on('s_lamps', 107, 86, 3, { name: 'The Lamp Depot', lines: ['The Lamp Depot. Four lamps on the roof, "FOR TESTING". They\'re all on. You think.'] });
            on('s_small', 105, 86, 2, { name: 'The Small House', deep: 2, lines: ['A very small house with a very strong floor. The path up to it is cracked in the shape of two feet.'] });
            plot('s_glow', 101, 86, garden({ front: 2, mail: null, name: 'Number 1, Lamp Walk', lines: ['Number 1, Lamp Walk. Through the window you can see somebody hiding behind the curtains. Through the curtains, you can see them as well.'] }));
            plot('s_allways', 97, 86, garden({ front: 2, mail: null, name: 'All Ways', lines: ['Four signs on the roof: "NORTH", "NORTH-ISH", "NOT NORTH" and "TOILET".'] }));
            plot('s_v7', 93, 84, garden({ front: 2, mail: null, name: 'Number 3, South Side', lines: ['A gleaming white dome, warm to the touch. So is the gate. So is the "WET PAINT" sign.'] }));
            // ...and east of it, the Kilns
            var ty = front(117, 4, 86) - 1; pen.rect('d', 117, ty + 1, 120, ty + 2, '.g'); pen.house('s_blaze', 117, ty, { fp: [2, 3], name: 'Number 2, The Kilns', lines: ['Half a house. The other half is next door, and not speaking to it.'] }); pen.house('s_brand', 119, ty, { fp: [2, 3], name: 'Number 2A, The Kilns', lines: ['The other half of the house. It has its own front door, its own chimney, and its own opinion about the wall.'] });
            on('s_matchbox', 122, 86, 3, { name: 'The Matchbox', lines: ['An enormous matchbox. The rough side has been covered with a thick blanket, and then with another blanket.'] });
            plot('s_whizz', 127, 84, garden({ front: 2, mail: null, shrub: 's_bucket', name: 'Whizz Cottage', lines: ['There\'s a rocket through the roof, and buckets of sand by the door. A chart on the wall is headed "DAYS SINCE LAST SNEEZE". It says "0".'] }));
            on('s_storm', 132, 83, 3, { name: 'The Storm Kitchen', lines: ['There isn\'t a roof. There\'s a small thundercloud where it used to be. It smells delicious, and a bit like a plug.'] });
            on('s_glassworks', 136, 80, 5, { deep: 2, name: 'The Glassworks', lines: ['The Glassworks. Down the middle of the floor there\'s a chalk line. On one side it says "HIS". On the other side it also says "HIS".'] });
            each([[136, 91], [131, 94]], 's_jars', { fp: [2, 1] }); look('s_bucket', 134, 94, [1, 1], ['Sand. It goes in at one end of the Glassworks and comes out of the other as a vase. It\'s told that this is what everyone wants.']);

            /* ===== Lamp Walk, and the South Gate ===== */
            for (var ly = 80; ly < 100; ly += 4) if (ly !== 84) { if (ly !== 88) put('s_lamp', 109, ly); put('s_lamp', 113, ly); }
            lore('s_lampforty', 107, 102, 'lamp40', 'Lamp Forty', ['The last lamp on Lamp Walk. It\'s been lit since the city was built. In all this light, you can\'t see it at all.', 'You borrow a box and put it on. It\'s dark in there. You turn round, and through the gap there\'s one small, gold, steady light. Oh.']);
            look('s_boxes', 105, 102, [1, 1], ['A neat stack of cardboard boxes with holes for the eyes. "PLEASE PUT BACK. PLEASE DO NOT RUN."']); put('s_bench', 105, 100, { fp: [2, 1] });
            sign(116, 102, ['"BRIGHTSPIRE. Welcome! Mind the river, mind the step, mind your eyebrows."', '"VISITORS FROM SOL: THIS WAY." It\'s pointing at everything.']); put('s_lamp', 118, 100);
            each([[114, 83], [114, 43]], 's_gilt', { fp: [2, 1], floats: true });
            each([[57, 57], [78, 58], [146, 58], [162, 58], [88, 62], [137, 62]], 's_lamp'); look('s_scope', 146, 36, [1, 1], ['A telescope for anyone to use. It\'s pointed at the sun. So is the spare. "NOW WASH YOUR EYES."']);
            sign(170, 62, ['"EAST GATE. The Choir: straight on. The Quench: right. Out there, somewhere: everything else."']); sign(54, 62, ['"WEST GATE. The Relay Track: up. The Pock Field: down, and please look up."']);

            /* ===== The glass beds ===== */
            [82, 85].forEach(function (y, i) { for (var x = 70 + i * 4; x <= 79 + i * 3; x++) if (pen.at(x, y + 1) === 'f') put(['s_tulipR', 's_tulipB', 's_tulipY', 's_tulipV', 's_tulipP'][(i * 2 + Math.floor((x - 70) / 5)) % 5], x, y + 1, { pass: true }); });
            sign(68, 80, ['"THE GLASS BEDS. Plant sand. Wait." Someone has added: "NO WATERING CANS. SERIOUSLY."']); put('s_jars', 84, 87, { fp: [2, 1] });

            /* ===== Trees, wherever there's room for them ===== */
            function grove(what, n, at) { at.forEach(function (c) { pen.scatter(what, n, [[c[0] - 5, c[1]], [c[0] - 2, c[1] - 3], [c[0] + 3, c[1] - 3], [c[0] + 6, c[1]], [c[0] + 3, c[1] + 4], [c[0] - 3, c[1] + 3]], { gap: 0 }); }); }
            var IN = ['s_poplar', 's_poplarY', 'tree_sirius', 's_poplarR'], WILD = ['s_shardA', 's_shardB', 's_shardC'];
            pen.scatter(IN, 9, [[82, 62], [93, 62], [93, 71], [86, 71]], { on: '.g' }); pen.scatter(IN, 9, [[132, 62], [142, 62], [138, 71], [132, 71]], { on: '.g' }); pen.scatter(IN, 9, [[82, 57], [93, 57], [93, 48], [87, 50]], { on: '.g' }); pen.scatter(IN, 9, [[132, 57], [142, 57], [138, 50], [132, 48]], { on: '.g' });
            pen.scatter(IN, 7, [[84, 79], [108, 82], [108, 80], [90, 80]], { on: '.g' }); pen.scatter(IN, 7, [[116, 82], [140, 78], [134, 80], [116, 80]], { on: '.g' }); pen.scatter(IN, 12, [[76, 64], [84, 70], [84, 80], [76, 76]], { on: '.g' }); pen.scatter(IN, 12, [[148, 64], [140, 70], [140, 80], [148, 76]], { on: '.g' });
            pen.scatter(IN, 12, [[80, 90], [106, 94], [106, 98], [88, 96]], { on: '.g' }); pen.scatter(IN, 12, [[118, 94], [146, 88], [138, 97], [118, 98]], { on: '.g' }); pen.scatter(IN, 8, [[74, 44], [82, 36], [86, 40], [79, 52]], { on: '.g' }); pen.scatter(IN, 8, [[150, 44], [142, 36], [138, 40], [145, 52]], { on: '.g' });
            pen.scatter(['s_starP', 's_bellB', 's_tulipY', 's_starV', 's_bellG', 's_tulipR'], 110, [[56, 30], [100, 20], [150, 24], [170, 60], [150, 94], [112, 100], [70, 94], [54, 70]], { on: 'g', gap: 0, pass: true });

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
            look('s_notice', 109, 10, [1, 1], ['The spring of the Gilt. "NO PADDLING. NO WASHING. NO MAKING A WISH AND THEN CHANGING IT."']); each([[125, 8], [109, 6]], 's_glasstreeB');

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
            look('s_coatcupboard', 184, 15, [1, 1], ['A cupboard, all by itself, with the door shut. You DON\'T know what\'s in it.', 'It\'s coats.']); cache(203, 14); cache(180, 24); each([[187, 12], [201, 24], [192, 11], [179, 16]], 's_shardA'); pen.scatter(['s_pebbles'], 9, [[180, 12], [203, 12], [204, 27], [180, 27]], { gap: 1, on: ':' }); put('s_bench', 198, 20, { fp: [2, 1] });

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
            grove(WILD, 7, [[14, 40], [22, 18], [50, 10], [60, 26], [18, 54], [42, 54], [60, 32], [30, 60], [58, 104], [68, 104], [94, 121], [62, 114], [128, 124], [160, 107], [168, 122], [130, 115]]); grove(['s_glasstreeB', 's_glasstreeP'], 6, [[80, 7], [94, 7], [130, 7], [148, 14], [166, 10], [168, 24], [158, 22], [208, 98], [206, 110], [186, 86], [203, 76], [12, 118], [88, 124], [150, 124], [36, 66]]); pen.scatter(['s_pebbles'], 40, [[10, 14], [206, 10], [206, 124], [12, 126]], { gap: 1 });
        },

        /* ---------- The day ---------- */
        day: { length: 480, starts: 12, dark: 0 }, late: [20, 4], music: 'city',
        pub: { house: 'The Snuffer\'s Arms', open: [11, 2], room: 10 },
        indoors: [{ house: 'The Snuffer\'s Arms', map: 'snuffers', out: [103, 38], door: [8, 9], middle: [8, 6], spots: [[4, 4], [12, 5], [3, 7], [6, 5], [13, 8], [10, 6], [5, 8], [11, 4], [14, 6], [2, 5]] }],
        words: { sleep: 'off to turn down', home: 'heading home to tick over', eat: 'after something toasted', toPub: 'off to sit in the dark', pub: 'here somewhere, in the dark', stroll: 'out for a flicker', toWork: 'late for work, at a run' },
        snores: ['You knock. Behind the shutters, the light goes down a bit, rolls over, and goes "fsss".', 'You knock. A sleepy voice says "Five more minutes!" It has been saying that since Tuesday, faintly.', 'You knock. Nothing, except the small, warm sound of a pilot light, dreaming.', 'You knock. There\'s a card in the window: "TURNED DOWN. NOT OUT. PLEASE DON\'T FAN."'],
        places: {
            landing: [40, 116], southGate: [111, 101], campfire: [84, 116], hearth: [108, 65], fountain: [111, 67], stalls: [107, 59], gardens: [96, 30], choir: [181, 47], lampForty: [109, 101], lampWalk: [111, 88], theRound: [105, 74], libraryStep: [100, 53],
            kilns: [125, 90], kilnYard: [134, 92], eastGate: [168, 60], dimmings: [98, 40], dimGarden: [97, 44], pubDoor: [105, 39], dazzleRow: [121, 39], stageDoor: [122, 53], hotelStep: [104, 53], scopeHill: [145, 38], farBench: [205, 83], quenchShore: [176, 104], jetty: [184, 103], busStop: [177, 76],
            trackNorth: [40, 22], trackSouth: [40, 43], finishLine: [49, 35]
        },
        food: [{ at: 'The bakery', from: 5, to: 17 }, { at: 'The Rare Steak', from: 12, to: 2 }, { at: 'stalls', from: 8, to: 7 }],

        /* ---------- The sound of it ---------- */
        sound: {
            voice: 'alien', beds: { glare: 0.35 }, calls: { crackle: [5, 0.25] }, steps: { '.': 'glass', g: 'grass', c: 'stone', s: 'tile', d: 'sand', '=': 'stone', w: 'wood', ':': 'sand' },
            near: [{ at: [112, 60], far: 26, beds: { hearth: 0.9 }, calls: { crackle: [70, 0.9] } }, { at: [146, 86], far: 14, beds: { hearth: 0.6 }, calls: { glass: [12, 0.7], clunk: [6, 0.4] } }, { at: [191, 48], far: 30, beds: { choir: 0.9 }, calls: { shimmer: [8, 0.5] } }, { at: [184, 102], far: 18, beds: { water: 0.6 }, calls: { lap: [9, 0.7] } },
                { at: [84, 116], far: 12, beds: { hearth: 0.7 }, calls: { crackle: [60, 0.8] } }, { at: [192, 18], far: 18, beds: { wind: 0.7 }, calls: { drip: [4, 0.5] } }, { at: [101, 134], far: 20, beds: { gilt: 1, wind: 0.4 } }, { at: [116, 24], far: 13, beds: { gilt: 0.7 } }, { at: [116, 40], far: 11, beds: { gilt: 0.9 }, calls: { shimmer: [10, 0.6] } }, { at: [116, 78], far: 10, beds: { gilt: 0.8 }, calls: { shimmer: [10, 0.6] } }, { at: [116, 95], far: 11, beds: { gilt: 0.7 } }, { at: [110, 118], far: 13, beds: { gilt: 0.8 } }, { at: [140, 82], far: 9, calls: { grumble: [5, 0.8] } }, { at: [72, 12], far: 9, calls: { crackle: [30, 0.5] } }],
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
                { x: 8, y: 10, kind: 'way', id: 'snuffersOut', sprite: 'nDoor', label: 'Go out', to: { map: 'sirius', x: 103, y: 38 } }
            ]
        } },

        /* ---------- What the four with their lines in data/voices.js have learnt to say since ---------- */
        voices: { sparkKid: { says: ['Flicker says "fwoosh"! It means hello! Or it means the curtains! Is it the curtains?', 'I taught him to sit! He sat! We haven\'t got that chair now!', 'Flicker\'s had BABIES! There are nine! I counted them and now there are thirty! Mum says it\'s called "a fire"!', 'I\'m naming them all! That one\'s Dave! That one\'s Dave as well! They keep swapping! It\'s EASIER if they\'re Dave!'] } },

        people: {
            // The four you can do business with. What they say by day is in data/voices.js
            ember: { post: [41, 113], look: 'ember', home: 'Ember\'s hut', up: 5, to: 23, work: [6, 22], job: 'welcoming visitors, twice each', at: ['post'], likes: ['landing', 'southGate', 'campfire'], pub: 0.3, with: ['si_bill'],
                night: 'It\'s late! I think! I asked the suns and they both said "no"! I\'m going to lie down and talk quietly to the ceiling!' },
            sparkKid: { post: [91, 33], name: 'Spark', quests: ['emberPet'], look: 's_spark', home: 'The Grate House', up: 7, to: 20, work: [8, 19], job: 'looking for a second pet', at: ['post'], likes: ['hearth', 'gardens', 'choir'], pub: 0, with: ['si_pilot'],
                night: 'I\'m meant to be in bed! I\'ve left a candle under the covers! Mum thinks it\'s me! It\'s being REALLY good!' },
            cinder: { post: [110, 86], name: 'Cinder, the lamplighter', quests: ['cinderLamps'], look: 's_cinder', home: 'The Lamp Depot', up: 5, to: 21, work: [6, 19], job: 'doing the lamps', at: ['post'], likes: ['lampForty', 'lampWalk', 'southGate'], pub: 0.45, with: ['si_gloam'],
                night: 'This is when I\'d do my rounds, if there were a "when"! I do them anyway! I whistle! It adds atmosphere!' },
            wick: { post: [108, 74], name: 'Wick\'s Wares', trades: [{ give: { meteorite: 30 }, get: { exotic: 5 } }, { give: { plasma: 20 }, get: { antimatter: 4 } }, { give: { exotic: 6 }, get: { plasma: 25 } }], look: 's_wick', home: 'Wick\'s Wares', up: 7, to: 23, work: [8, 21], job: 'holding the stock together', at: ['post'], likes: ['stalls', 'fountain'], pub: 0.55, with: ['si_proof'],
                night: 'We\'re closed! The till\'s gone soft! Come back when it\'s set, and I\'ll do you a very good price on a till!' },

            si_glow: { post: [103, 91], name: 'Glow', look: 's_glow', wants: 'To play hide-and-seek. Is visible from space.',
                says: ['I\'m brilliant at hide-and-seek! I\'ve never won! I hid in a cupboard and they could see me from the next TOWN!', 'I hid behind the sun! They said "Glow, it\'s got brighter!" I\'m too honest for this!', 'I\'ve got a plan! Everybody ELSE hides, and I\'m the lamp! I\'m in every single game now!', 'They all hid so well that I went home! They\'re still out there! It\'s the longest I\'ve ever been winning!'],
                home: 'Number 1, Lamp Walk', up: 7, to: 21, work: [9, 17], job: 'counting to a hundred', at: ['lampWalk', 'fountain', 'gardens'], likes: ['hearth', 'southGate'], pub: 0.3, with: ['si_fizz'],
                night: 'Shh! I\'m hiding! Behind you! No, don\'t look! How did you KNOW?' },
            si_blaze: { post: [133, 92], name: 'Blaze', look: 's_blaze', wants: 'To cool down after an argument with his brother, which is not possible.',
                says: ['I\'m not angry! This is my FACE!', 'My brother said I had a short fuse! I said, "WHERE?" We both had a look! It was quite short!', 'We\'ve made up! We hugged! We\'re one person now! It\'ll wear off! It did last time!', 'It wore off! We couldn\'t agree who got the elbows! I\'ve got three! I\'m not giving it back!'],
                home: 'Number 2, The Kilns', up: 5, to: 21, work: [6, 16], job: 'blowing glass, crossly', at: ['The Glassworks', 'kilnYard'], likes: ['kilns', 'eastGate'], pub: 0.7, with: ['si_brand'],
                night: 'He\'s snoring! Through TWO walls! I banged on mine! He banged on his! That\'s nice, actually! That\'s sort of goodnight!' },
            si_brand: { post: [135, 92], name: 'Brand', look: 's_brand', wants: 'To win one argument with his brother without raising his temperature.',
                says: ['I\'m the reasonable one! Ask anybody! Ask anybody but him! He\'ll say it\'s him, and he\'ll SHOUT!', 'I drew a line down the middle of the workshop! In chalk! Very civil! He\'s built a wall on it! My chalk was HOLDING UP the wall!', 'I wrote him a calm letter! I read it to myself first! By the end I wasn\'t speaking to me either!', 'We finished a vase today! Him one side, me the other! It leans both ways! We\'re not selling it! Nobody\'s to touch it!'],
                home: 'Number 2A, The Kilns', up: 16, to: 8, work: [17, 3], job: 'blowing glass, reasonably', at: ['kilnYard', 'The Glassworks'], likes: ['kilns', 'fountain'], pub: 0.6, with: ['si_blaze'],
                night: 'I\'ve come out to let him have the last word! He\'s had nine! I\'ve been counting, in a very relaxed way!' },
            si_ash: { post: [96, 42], name: 'Ash', look: 's_ash', wants: 'To be the calm one. Has a lot riding on it.',
                says: ['I\'m the calm one. Everyone says so. Can you smell burning? That\'s me, being calm.', 'I counted to ten. I got to three, and it was ten already.', 'I have done it. I am at peace. I am a warm grey. ...WAS THAT A BUTTERFLY? OH, IT\'S GONE. I\'m fine. I\'m FINE.', 'I teach a class now. We sit. We breathe. We put out the mats.'],
                home: 'The Calm House', up: 6, to: 20, work: [8, 15], job: 'being calm at people', at: ['dimGarden', 'fountain'], likes: ['dimmings', 'farBench'], pub: 0.15, shy: 0.6, with: ['si_phoebe'],
                night: 'The end of the day. I let it go. I let it all go. ...Did I leave the mats on?' },
            si_kindle: { post: [101, 53], name: 'Kindle', look: 's_kindle', wants: 'To read a book all the way to the end.',
                says: ['I love reading! I\'ve read the first page of EVERYTHING!', 'Do you know how any of them end? I get as far as "It was a dark and stormy..." and then whoosh!', 'Somebody carved me a book in STONE! I finished it! The butler did it! I cried! It evaporated!', 'I\'m writing the sequel! With a chisel! I\'ve done the title! My arm\'s done in! It\'s going to be a short one!'],
                home: 'Chapter One', up: 8, to: 0, work: [10, 17], job: 'reading, at arm\'s length', at: ['The Stone Library', 'libraryStep'], likes: ['gardens', 'hearth'], pub: 0.25, shy: 0.4, with: ['si_tallow'],
                night: 'One more page! That\'s what I said four pages ago! They weigh a ton each! I\'m never going to get to sleep, OR up!' },
            si_corona: { post: [121, 40], name: 'Lady Corona', look: 's_corona', wants: 'To be the most glamorous person in a city where everybody glows.',
                says: ['Darling, I\'m wearing last season\'s light! It only got here this morning, from a star that\'s DEAD! It\'s so exclusive!', 'Everyone\'s dazzling here! It\'s exhausting! I\'ve had to go matt!', 'Matt is IN! Everyone\'s copied me! It\'s so dim out here that somebody fell over a poodle!', 'So I\'ve gone back to shiny! Alone! They\'re all still matt! I can see my face in every single one of them, and it\'s THRILLED!'],
                home: 'Corona House', up: 10, to: 2, work: [12, 18], job: 'being looked at', at: ['dazzleRow', 'hearth', 'Shades'], likes: ['The Grand Finale', 'fountain'], pub: 0.35, with: ['si_nova'],
                night: 'I\'m not going to bed, darling, I\'m going to be SEEN going to bed! Do stand over there! You\'re blocking a tower!' },
            si_fizz: { post: [121, 60], name: 'Fizz', look: 's_fizz', wants: 'To stop being mistaken for a firework.',
                says: ['People keep saying "ooh"! I\'m just WALKING!', 'I sneezed at a wedding! They said it was the best bit!', 'I\'ve gone professional! Weddings, birthdays, sneezes! I\'ve got a cold booked for March!', 'I did a quiet one yesterday! For an old gentleman! One small green one, and then we just stood there! He tipped me a log!'],
                home: 'Whizz Cottage', up: 13, to: 5, work: [15, 0], job: 'on standby, near a bucket', at: ['hearth', 'kilnYard', 'southGate'], likes: ['fountain', 'eastGate'], pub: 0.6, with: ['si_glow', 'si_pilot'],
                night: 'I\'ve got the hiccups! Sorry! Red one! Sorry! Ooh! That was a new colour! Get the professor!' },
            si_pilot: { post: [93, 42], name: 'Old Pilot', look: 's_pilot', wants: 'To go out with dignity. Keeps being relit by well-meaning neighbours.',
                says: ['I\'ve been burning for nine hundred years. I was just nodding off. Somebody BLEW on me.', 'I told them: "When I go out, I go out." They put a log on.', 'I\'ve decided to stay up. There\'s a lad who comes at teatime, and I tell him about the old sparks. He never blows. He just listens.', 'He asked me what I\'d be when I grew up. Nine hundred years, and nobody\'d asked. I said a lighthouse. We\'re looking into it.'],
                home: 'The Last Ember', up: 9, to: 19, likes: ['dimGarden', 'dimmings', 'hearth', 'fountain'], pub: 0.4, with: ['sparkKid', 'si_fizz'],
                night: 'I\'m turning down now. Down, mind. Not off. You might tell the lady with the bellows.' },
            si_scorch: { post: [96, 74], name: 'Scorch', look: 's_scorch', wants: 'To be a chef who serves something raw.',
                says: ['I\'m a chef! Everything\'s well done! EVERYTHING! I only LOOKED at the salad!', 'Someone ordered a rare steak! It\'s very rare here! We\'ve never managed one!', 'I served an ice cube! For one whole second! They\'re writing a book about it! In stone!', 'I\'m doing it properly now! Long tongs! I\'m in the kitchen, the lettuce is across the road, and we\'re both holding our NERVE!'],
                home: 'The Rare Steak', up: 11, to: 3, work: [12, 1], job: 'in the kitchen, looking away', at: ['The Rare Steak'], likes: ['stalls', 'theRound'], pub: 0.5, with: ['si_volt'],
                night: 'Last orders! It\'s toast! It wasn\'t toast when they ordered it!' },
            si_flare: { post: [126, 53], name: 'Constable Flare', look: 's_flare', wants: 'To put a stop to arson, in a city made of fire.',
                says: ['Constable Flare! I\'m investigating a fire! It was the mayor! It turned out that was just the mayor!', 'I\'ve got four hundred suspects, and they\'ve ALL been seen on fire!', 'I caught him red-handed! Everyone\'s red-handed! I\'ve let him off with a warming!', 'I found a real clue! A bucket of water! Somebody here is NOT on fire! ...It\'s you, isn\'t it? Carry on! I\'ve never been so close!'],
                home: 'The Constabulary', up: 6, to: 22, work: [7, 21], job: 'following up several thousand leads', at: ['hearth', 'theRound', 'lampWalk', 'eastGate', 'southGate', 'gardens'], likes: ['kilns'], pub: 0.35, with: ['si_candela'],
                night: 'Late patrol! I\'ve sealed off the bonfire! He\'s being very good about it! He\'s asked me to stay for a song!' },
            si_lumen: { post: [104, 40], name: 'Lumen', look: 's_lumen', wants: 'To tell a ghost story in a place where nothing is dark.',
                says: ['It was a bright and sunny night! And there, in broad daylight, stood... a man! You could see him perfectly well! ...It\'s not working, is it?', 'What are people AFRAID of, where you\'re from? "The dark"? What does it DO?', 'I told them about a cupboard! With the DOOR SHUT! And you don\'t KNOW what\'s in it! Three people went out! OUT out! They\'re fine! We blew on them!', 'I opened it! The cupboard! It was coats! I\'ve been telling people it was coats, and they SCREAM! I think it\'s how I pause!'],
                home: 'The Well-Lit House', up: 16, to: 8, work: [18, 5], job: 'telling it again, slower', at: ['The Snuffer\'s Arms', 'dimGarden', 'hearth'], likes: ['dimmings', 'lampForty'], pub: 0.8, with: ['si_dusk'],
                night: 'And the footsteps got closer! And CLOSER! And it was his friend, whom he could see the whole time, and they went for lunch!' },
            si_tinder: { post: [102, 74], name: 'Tinder', look: 's_tinder', wants: 'To meet somebody. The match was brief.',
                says: ['I met someone! There was a spark! There were several! It was at a bus stop! There isn\'t a bus stop now!', 'We had a candlelit dinner! It was us! WE were the candles!', 'It didn\'t last! He was a match! But we\'ll always have the bus stop! Nobody else will!', 'I walk past it sometimes! What\'s left! Somebody\'s been leaving forks there! In a vase! Who\'d DO that? ...Who WOULD do that?'],
                home: 'Number 3, Dazzle Row', up: 8, to: 0, work: [10, 17], job: 'on the sunglasses counter', at: ['Shades'], likes: ['busStop', 'fountain', 'dazzleRow'], pub: 0.65, with: ['si_corona', 'si_phoebe'],
                night: 'It\'s just me and two suns tonight! They\'ve got each other! They go round and round and they never even BUMP!' },
            si_prism: { post: [118, 39], name: 'Professor Prism', look: 's_prism', wants: 'To discover a new colour.',
                says: ['I have discovered a new colour! It\'s a sort of... well, it\'s LIKE... it\'s got a bit of... no! There are no words! That is how new it is!', 'Somebody said, "That\'s just beige." I have not left the house in a week!', 'I\'ve named it! "Not Beige"! It\'s in all the shops! It\'s selling as beige!', 'I pointed the big telescope at your star! A little yellow one! Such a nice, quiet yellow! I\'ve painted my kitchen! I keep standing in it!'],
                home: 'The Observatory', up: 16, to: 8, work: [18, 5], job: 'holding things up to the light', at: ['The Observatory', 'scopeHill'], likes: ['choir', 'dazzleRow'], pub: 0.25, shy: 0.4, with: ['si_corona'],
                night: 'Come and look! It only shows at this hour! There! Between the yellow and the other yellow! You BLINKED!' },
            si_singe: { post: [99, 31], name: 'Singe', look: 's_singe', wants: 'To keep a snowman as a friend. Orders them by post.',
                says: ['I ordered a snowman from Barnard! It arrived! It was a carrot and a wet box!', 'I ordered another! I ran home with it! I had it for a whole HELLO!', 'I went there! To HIM! I stood on a hill a mile off, and I waved, and I could see his little arms! Best day of my life! I\'m going back in the winter! It\'s always the winter!', 'I\'ve found him somewhere to stay! It\'s shady! I can\'t go in, or it isn\'t! I left a hat and a note! If you\'re ever passing, tell him it suits him!'],
                home: 'Snowman\'s Rest', up: 7, to: 21, work: [9, 16], job: 'waiting for the post', at: ['gardens', 'southGate'], likes: ['choir', 'eastGate'], pub: 0.35, with: ['si_sizzle'],
                night: 'I\'m knitting him a scarf! I hold the needles right out here! It\'s eleven feet long! I daren\'t bring it close enough to stop!' },
            si_volt: { post: [134, 88], name: 'Granny Volt', look: 's_volt', wants: 'To pass on the family recipe, which is lightning.',
                says: ['It\'s been in the family for generations! A pinch of storm! A cloud, sliced! And stand WELL back, dearie!', 'My granddaughter tried it! There\'s a hole in the kitchen! It\'s just how my mother used to make it!', 'She\'s opened a restaurant! There\'s no roof! It\'s got two stars! They\'re the ones up there!', 'She rang to say it needs more thunder! I\'ve never been so proud! I couldn\'t hear a word of it!'],
                home: 'The Storm Kitchen', up: 5, to: 20, work: [7, 14], job: 'waiting for it to brew', at: ['The Storm Kitchen', 'kilns'], likes: ['theRound', 'fountain'], pub: 0.45, with: ['si_scorch'],
                night: 'I\'ve left one in the oven overnight, dearie! If you hear a rumble, it\'s rising!' },
            si_beacon: { post: [111, 99], name: 'Beacon', look: 's_beacon', wants: 'To give people directions. Points at everything at once.',
                says: ['You want to go THAT way! And that way! I\'m all round, really!', 'I tried pointing in only one direction! A ship came! I\'ve still got it!', 'The ship\'s crew have settled in! They run the bakery! They were only ever looking for the toilet!', 'I put up a sign instead! It says "HERE"! It\'s never been wrong! I\'m very proud of it! I\'m a little bit jealous of it!'],
                home: 'All Ways', up: 12, to: 4, work: [14, 1], job: 'giving directions, all of them', at: ['southGate', 'hearth', 'eastGate'], likes: ['theRound', 'lampWalk'], pub: 0.4, with: ['si_proof'],
                night: 'Are you lost? You\'re not? Are you SURE? Nobody\'s been lost since Tuesday! I\'ve had to ask myself the way home!' },
            si_cinnabar: { post: [109, 67], name: 'Cinnabar', look: 's_cinnabar', wants: 'To write the shortest love poem in the world, before it burns.',
                says: ['I write love poems! On paper! I\'ve got VERY fast!', '"O" was my best! I got as far as "O"! She said it was the most beautiful thing she had ever read, and the most rounded!', 'We\'re married! The vows were "Y"!', 'I\'m doing her an anniversary one! It\'s only a full stop! But you should see where I\'ve PUT it!'],
                home: 'Y Cottage', up: 7, to: 22, work: [9, 16], job: 'composing, at speed', at: ['fountain', 'gardens', 'dimGarden'], likes: ['farBench', 'The Stone Library'], pub: 0.4, with: ['si_tallow'],
                night: 'I wrote her a long one tonight! Two letters! She\'s had to sit down!' },
            si_tallow: { post: [99, 53], name: 'Tallow, the librarian', look: 's_tallow', wants: 'Silence in the library. Married the one person who reads to her out loud.',
                says: ['Welcome to the library! No talking! No running! No sighing on the paperbacks! We had paperbacks!', 'Everything\'s in stone now! It\'s much safer! The overdue ones, we have to send a cart!', 'A poet came in, and set fire to Romance! The whole SECTION! I married him! It was that or bill him!', 'He slips me notes over the desk! They\'re gone before I\'ve unfolded them! I\'ve kept every pile! They\'re filed under P!'],
                home: 'Y Cottage', up: 6, to: 21, work: [8, 17], job: 'shushing', at: ['The Stone Library'], likes: ['libraryStep', 'gardens'], pub: 0.2, shy: 0.4, with: ['si_cinnabar', 'si_kindle'],
                night: 'We\'re closed! Listen to that! Not a sound! ...I can\'t stand it! Say something! Say it QUIETLY!' },
            si_halo: { post: [102, 56], name: 'Halo', look: 's_halo', wants: 'To be bad, just once.',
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
            si_dwarf: { post: [106, 91], name: 'Little Dwarf', look: 's_dwarf', wants: 'To be recognised as a star. Is technically a white dwarf.',
                says: ['I\'m actually a star! A small one! It\'s a perfectly respectable type of star! Look it up! LOOK IT UP!', 'I weigh the same as the sun! Don\'t do that face! It\'s DENSITY!', 'Somebody made a wish on me! On ME! They wanted a bicycle! I haven\'t GOT a bicycle! I\'ve been to eight shops!', 'I found one! I left it on the step! I rang the bell! I sat on it first, to test it! It\'s a very FLAT bicycle! They cried!'],
                home: 'The Small House', up: 17, to: 9, work: [19, 5], job: 'being wished on', at: ['fountain', 'lampWalk'], likes: ['theRound', 'southGate'], pub: 0.5, with: ['si_neon'],
                night: 'This is my busy time! All the wishes come in at bedtime! Three ponies, a brother, and one to have LESS of a brother!' },
            si_nova: { post: [122, 54], name: 'Nova-Lynn', look: 's_nova', wants: 'To make a big exit. Has been about to for six million years.',
                says: ['I\'m going to go off any day now! It\'s going to be HUGE! I\'ve invited everybody! I\'ve been saying "any day now" for six million years!', 'I thought it was today! It was hiccups! We lost a chandelier!', 'I\'ve decided to be a red giant first! I just want to put my feet up! And out! And over there!', 'I did my farewell tour! It sold out! So I\'m doing another! It\'s called "Still Here"! There\'s a fan! I hadn\'t noticed, for all the posters of me LEAVING!'],
                home: 'The Grand Finale', up: 15, to: 7, work: [17, 2], job: 'giving her final performance', at: ['The Grand Finale', 'stageDoor'], likes: ['dazzleRow', 'hearth'], pub: 0.5, with: ['si_corona'],
                night: 'That was my last ever show! Thank you! Goodnight for ever! The matinee\'s at two!' },
            si_match: { post: [123, 91], name: 'Match', look: 's_match', wants: 'To get back in touch with Tinder. Can only be lit once, and is choosing his moment.',
                says: ['I\'m only a match! I get ONE go! So I\'m not rushing it! I\'ve been "about to" at three parties!', 'I met someone at a bus stop! I nearly! I NEARLY! I panicked! I set fire to the timetable instead, by accident, with my elbow!', 'I\'m going to go round there! With flowers! Fireproof ones! They\'re forks!', 'I got as far as her gate! I put them back where we met instead! I do it every week! It\'s romantic! Or it\'s cutlery! I can\'t tell any more!'],
                home: 'The Matchbox', up: 13, to: 5, work: [15, 22], job: 'keeping away from rough surfaces', at: ['kilns', 'kilnYard'], likes: ['busStop', 'eastGate', 'dazzleRow'], pub: 0.35, shy: 0.4, with: ['si_brand'],
                night: 'I sleep in a drawer! It slides! There used to be fifty of us! They\'ve all gone on to be candles! I get postcards! They\'re warm!' },
            si_phoebe: { post: [107, 40], name: 'Phoebe Phosphor', look: 's_phoebe', wants: 'To sleep in. Glows harder when she is tired.',
                says: ['I\'m so TIRED! Look at me! I\'m BLINDING! It\'s only when I\'m rested that you can look at me!', 'I bought blackout curtains! I shut them! I was inside them! It was like being in a lamp!', 'I slept! Eight hours! I\'m so dim! Nobody could find me at work! It was BLISS!', 'I\'m sharing it! Naps, by the hour! Bring your own pillow! Bring two, they don\'t last! We\'re booked up till I wake!'],
                home: 'The Blackout', up: 11, to: 21, work: [13, 18], job: 'nearly dropping off', at: ['dimGarden', 'dimmings'], likes: ['The Snuffer\'s Arms', 'fountain'], pub: 0.3, with: ['si_ash', 'si_tinder'],
                night: 'Can\'t stop! Going to bed! I\'ve been looking forward to it since I got up! It\'s all I\'ve ever wanted, and it\'s RIGHT THERE!' },
            si_torch: { post: [38, 42], name: 'Torch', look: 's_torch', wants: 'To pass himself on to the next runner. The race ended in 1911.',
                says: ['I\'m the torch! In the relay! Are you the next runner? You\'ve got running legs! No? I\'ll wait! I\'ve been waiting a bit!', 'It turns out the race finished! In nineteen-eleven! We came fourth! I was SO nearly there!', 'I\'ve started my own race! It\'s just me! I\'m winning! I\'m also last! It\'s very tense!', 'I got to the finish! The ribbon\'s still up! I couldn\'t do it! I went round it! If I break the ribbon, what do I do on MONDAY?'],
                home: 'The Finish', up: 5, to: 20, work: [6, 17], job: 'on lap nine thousand and four', at: ['trackNorth', 'trackSouth', 'finishLine'], likes: ['trackSouth', 'gardens'], pub: 0.25, with: ['si_beacon'],
                night: 'Cooling down! That\'s what runners call it! I\'ve never managed it! I do the stretches!' },
            si_dusk: { post: [107, 98], name: 'Dusk', look: 's_dusk', wants: 'To find out what her name means.',
                says: ['My name\'s Dusk! Nobody knows what it means! My parents found it in a book! The book\'s gone! You know why!', 'You KNOW? It\'s when the light goes GOLD, and everything goes quiet? And then you all go in for your TEA? ...Every DAY?', 'I told everyone what my name means! They all came and stood round me, and nobody said anything! For AGES! I think that was it! I think we had one!', 'They come every week now! We do it at teatime! Somebody brings a cake! I just stand there and get a bit quieter! I\'m really good at it!'],
                home: 'Teatime', up: 15, to: 7, work: [16, 1], job: 'being the evening', at: ['dimGarden', 'lampForty'], likes: ['dimmings', 'farBench'], pub: 0.4, shy: 0.3, with: ['si_lumen', 'cinder'],
                night: 'This is me! Now! This is my bit! Can you feel it? It\'s sort of... soft! I\'m not even shouting! I\'m hardly shouting!' },
            si_neon: { post: [104, 54], name: 'Nephew Neon', look: 's_neon', wants: 'To be a sign. Any sign. Has auditioned.',
                says: ['I want to be a SIGN! Look! "OPEN"! "OPEN"! ...It\'s all in the timing!', 'I did a week as "HOTEL"! The T went! I was "HO EL"! I gave it EVERYTHING!', 'I got it! I\'m "EXIT"! It\'s a tiny part! But people\'s FACES, when they see me!', 'They want me to go on tour! As "NO SMOKING"! Here! Can you imagine? They booed for an HOUR! What a crowd!'],
                home: 'The HO EL', up: 15, to: 7, work: [17, 3], job: 'understudying the T', at: ['hotelStep', 'stageDoor'], likes: ['dazzleRow', 'fountain'], pub: 0.6, with: ['si_dwarf'],
                night: '"VACANCIES"! "VACANCIES"! ...I\'m not at work! I\'m just feeling it tonight!' },
    
            // New in town, or here all along
            si_candela: { post: [118, 54], name: 'Mayor Candela', look: 's_candela', wants: 'To open something. Cannot cut a ribbon without setting fire to it.',
                says: ['I\'m the mayor! I open things! I opened the bridge! Then I opened it a bit MORE, and we had to build another!', 'It\'s the ribbons! I only have to lean in with the scissors! We\'ve tried wire! It was more of a weld!', 'I\'ve found a way! I open things that are already open! I did a door this morning! It was so moving! It\'s a revolving one!', 'They want to put up a statue of me! I said no! I said I\'d just STAND there! It\'s cheaper, and I can wave!'],
                home: 'The Mayor\'s Parlour', up: 7, to: 22, work: [9, 18], job: 'opening something', at: ['hearth', 'The Mayor\'s Parlour', 'theRound'], likes: ['fountain', 'southGate'], pub: 0.45, with: ['si_flare'],
                night: 'I declare this evening OPEN! Is it an evening? I declare it one! I\'ve got a sash!' },
            si_gloam: { post: [110, 96], name: 'Inspector Gloam', look: 's_gloam', wants: 'To find one lamp out, in thirty years of inspecting. It would make his career.',
                says: ['Lamp Inspectorate! I check that they\'re lit! I hold my hand near them, and I say "ow"! It\'s a very exact science!', 'Thirty years! Never found one out! I have a form for it! It\'s a beautiful form! I\'ve never even bent it!', 'I thought I had one! Number nineteen! Not a flicker! My hands were shaking! It was a post! It was just a post!', 'I\'ve written to say they\'re all perfect! I cried a bit! Then I went and stood under forty, with a box on! It was LIT! I\'d just never had anywhere to see it FROM!'],
                home: 'The HO EL', up: 6, to: 21, work: [8, 17], job: 'inspecting', at: ['lampWalk', 'southGate', 'theRound'], likes: ['lampForty', 'hotelStep'], pub: 0.3, shy: 0.5, with: ['cinder'],
                night: 'Off duty! I\'ve taken my dark glasses off! ...No! Back on! Good grief! Is it like that ALL the time?' },
            si_snuff: { post: [100, 40], name: 'Snuff, the landlord', look: 's_snuff', wants: 'Customers. His pub is so dark that nobody has ever found the bar.',
                says: ['Come in! Mind the step! That\'s the step! It\'s the darkest pub on the planet, is this! People come for miles, and then feel about!', 'I don\'t know what I look like in here! None of us does! There\'s a chap been leaning on the bar since spring! It might be a coat!', 'Trade was slow, so I put a candle in! He was lovely! He had two pints and told us all about his mother!', 'Somebody found the bar! At LAST! He shouted out where it was! We all cheered! He\'s barred! He\'d ruin it!'],
                home: 'The Snuffer\'s Arms', up: 12, to: 4, work: [13, 3], job: 'feeling for the pumps', at: ['The Snuffer\'s Arms', 'pubDoor'], likes: ['dimmings', 'dimGarden'], pub: 0.9, with: ['si_lumen'],
                night: 'Same again? I couldn\'t tell you what it was the first time! It was wet! It hissed!' },
            si_proof: { post: [118, 74], name: 'Captain Proof', look: 's_proof', wants: 'To bake a loaf that rises slowly. Commands a bakery as if it were still a ship.',
                says: ['WELCOME ABOARD. This is a bakery. It was a ship. We were looking for a lavatory, and we have found our PURPOSE.', 'I am an Ooli, from under the red star. At home, bread takes six hours. Here I put the dough on the counter, and I turn round, and it is TOAST.', 'I attempted a night bake. I was informed that there is no night. I have informed the yeast. It took the news badly.', 'I have built an oven that is COLDER than the street. I put in a loaf. It rose. It took six hours. I stood beside it and I sang to it, and I do not care who knows.'],
                home: 'The bakery', up: 4, to: 20, work: [5, 16], job: 'on the bridge, which is a counter', at: ['The bakery'], likes: ['theRound', 'fountain', 'southGate'], pub: 0.45, with: ['si_beacon', 'wick'],
                night: 'The crew have turned in. I have the watch. All is quiet. There is a crumpet off the port side.' },
            si_marigold: { post: [88, 35], name: 'Marigold Grate', look: 's_marigold', wants: 'Five minutes to herself. Spark is her child, and there are now thirty sparks to match.',
                says: ['Have you seen my Spark? About so high? On fire? Oh, that\'s no use, is it! I should have dressed them in stripes!', 'I said one pet! ONE! I turned my back to wipe the wall, and the wall wasn\'t there!', 'I had five minutes to myself! I sat down! I shut my eyes! I missed them! I got up after three! Don\'t tell anybody!', 'They drew me a picture! It\'s me! I\'m very tall and I\'m holding up the house! I\'ve had it framed! In a bucket!'],
                home: 'The Grate House', up: 6, to: 22, work: [9, 16], job: 'putting things out', at: ['gardens', 'The Grate House', 'stalls'], likes: ['fountain', 'theRound'], pub: 0.35, with: ['si_volt', 'si_halo'],
                night: 'They\'re asleep! All of them! I\'ve just come out to hear what it sounds like! It sounds like something about to fall over!' }
        }
    });
}(SC));
