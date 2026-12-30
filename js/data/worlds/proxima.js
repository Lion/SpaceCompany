/*
 * PROXIMA B, and OOL-KANAR, the city under the red sun. How this file works: docs/WORLDS.md
 *
 * The sun never moves here, so one side of a street is always sunny and the other always in the shade. It never
 * rains, either: all the water there is comes up warm out of one spring, the Welling, and the city follows it.
 *   The Crown: the high terrace in the north. The Welling, Council Square with the Great Eye, and the oldest homes.
 *     Council Square is shut in by buildings on every side. From the Balcony, along the edge, you look out over the tops of the shops.
 *   The Long Water: the spring falls off the terrace into the Round, runs west through the middle of everything,
 *     and pours off the edge of the world at the Drop.
 *   Sunside: its north bank, always in the sun. Shops, stalls, and everybody at once.
 *   Shadeside: its south bank, always in the shade. The Slow Baths, walled gardens, and people who like a sit down.
 *     Beyond that, Moss Lane and the moss fields.
 *   The Slipway: the east edge, where ships come in. The ship.
 *   The Dusk: the south-east corner, as near to the night side as anybody goes.
 * There's no night, so they voted for one: at ten o'clock everybody agrees that it's dark.
 *
 * NOTHING HERE IS BUILT. The Ooli ask sea creatures to grow, and move in: so there are no doors, windows, roofs or
 * bricks, and nobody should mention any. The way in is an iris with a pool on the step; houses look out with eyes on
 * stalks, and now and then have opinions. Lights are jellies, seats are anemones and stalls are clams. The one Earth
 * thing they've taken to is hats. (The art is in tools/pixel/art: oolkanar_grown, oolkanar_shops and oolkanar_street.)
 *
 * THE LANDING FIELD is a long way west, over the Gap, a chasm with one long bridge (and one that wobbles). Machines
 * go on that side of it. Round it is wild country: the Aunts, the Whispering Coral, the old city, and the Rim.
 */
(function (SC) {
    'use strict';

    var STAR = ['fl_oBell', 'fl_oStar'], PUFF = ['fl_oPuff', 'fl_oCup'], CUP = ['fl_oCup', 'fl_oBell'], MIX = ['fl_oStar', 'fl_oPuff'];

    SC.world('proxima', {
        W: 208, H: 132, seed: 4243, sheets: ['stars', 'ooli', 'oolkanar'],
        spawn: [36, 84], lander: [36, 82],
        keep: [[88, 0, 207, 131]], keepText: 'Not in the city. They have only just finished it',
        names: [{ x: 36, y: 82, name: 'Landing Field' }, { x: 110, y: 62, name: 'Welcome Square' }, { x: 145, y: 64, name: 'Sunside' }, { x: 136, y: 40, name: 'Council Square' }, { x: 172, y: 13, name: 'The Welling' }, { x: 136, y: 79, name: 'Shadeside' }, { x: 190, y: 70, name: 'The Slipway' },
            { x: 106, y: 82, name: 'The Drop' }, { x: 124, y: 107, name: 'The Moss Fields' }, { x: 178, y: 107, name: 'The Dusk' }, { x: 148, y: 114, name: 'The Listening Shell' }, { x: 75, y: 84, name: 'The Aunts' }, { x: 26, y: 26, name: 'The Old City' }, { x: 78, y: 26, name: 'The Wishing Tree' }, { x: 11, y: 58, name: 'The Rim' }],

        /* ---------- What there is to dig ---------- */
        deposits: { exotic: { name: 'the green ground', keep: 'Extractors', look: { shards: true, ground: ['#5f8f8c', '#6fa39b', '#83b5a6', '#a9d4b8'], bit: ['#3f8f7a', '#5fd8b0', '#c4ffe2'], rich: ['#2f9a7a', '#7dffc8', '#eafff4'],
            lumps: ['#1f4f5f', '#2f9480', '#54d3a4', '#a4f5cd', '#f0fff6'], best: ['#2a4a8a', '#2fc49a', '#6ff7c0', '#c9ffe4', '#ffffff'] } } },
        machines: { extractor: { on: 'exotic', desc: 'Pulls Exotic Matter out of alien ground, on any world around another star. On Proxima b it goes on the green ground.' } },
        nodes: { exotic: { big: { hp: 6, sprite: 'exoticRock', spriteDone: 'exoticRockDone' } } },

        /* ---------- Colours ---------- */
        art: { kind: 'scales', squareKind: 'bigScales', spine: true, pave: ['#7a4a80', '#c98fae', '#d39ab4', '#b980a6', '#f2c4cc', '#8fe8d8'], square: ['#8a5a94', '#e3aebb', '#ebbac2', '#d69fb4', '#fbdcd6', '#8fe8d8'], boards: ['#6a3c68', '#e6bda8', '#f8e0c8', '#fff8e8'],
            green: ['#2f8d90', '#3da39b', '#55b8a6', '#8fe3c6'], water: ['#1c6f8c', '#2891a0', '#3dbab0', '#7ce8cc', '#dcfff2'], sand: ['#e3b7a0', '#f3d3b6', '#f9e1c6', '#fff3df'] },
        air: { air: [255, 241, 236], lamps: 0.5 }, flock: 'oFlit',
        garden: { hedge: 'oh', lone: 'ohBall', slabs: ['oslabA', 'oslabB', 'oslabH'], gate: 'oGate', shrub: 'oBulb', flowers: STAR, lawn: 'g' },

        ground: function (pen) {
            var land = '.g:';
            /* ---------- The lie of the land ---------- */
            pen.area('.', [[8, 12], [30, 4], [64, 6], [90, 3], [130, 3], [168, 5], [190, 10], [201, 28], [203, 60], [199, 88], [204, 104], [196, 121], [172, 127], [140, 124], [110, 127], [84, 124], [60, 129], [34, 126], [14, 116], [5, 92], [8, 66], [4, 40]], 3);
            // The Gap, and the bite out of the city side where the water goes over
            pen.area('~', [[93, -4], [89, 10], [92, 24], [88, 38], [91, 50], [90, 63], [87, 78], [91, 92], [89, 108], [92, 122], [88, 136], [98, 136], [102, 120], [99, 108], [103, 92], [100, 76], [101, 63], [103, 50], [99, 38], [104, 24], [99, 10], [102, -4]], 2.2); pen.rect('.', 102, 57, 104, 66, '~');
            pen.area('~', [[95, 81], [111, 81], [112, 88], [105, 94], [95, 93]], 0.8);
            // Moss: wild in the west, looked after in the city
            [[[60, 14], [86, 12], [90, 30], [80, 42], [66, 36]], [[10, 50], [26, 46], [34, 60], [22, 70], [10, 68]], [[62, 80], [88, 78], [90, 94], [76, 98], [62, 92]], [[16, 116], [44, 112], [50, 124], [30, 126]], [[108, 8], [198, 8], [200, 34], [196, 46], [150, 50], [106, 50], [104, 20]],
                [[110, 77], [190, 78], [192, 100], [168, 104], [108, 100]], [[164, 104], [200, 102], [202, 118], [180, 126], [160, 118]]].forEach(function (p) { pen.area('g', p, 2.4, '.'); });

            /* ---------- The water ---------- */
            pen.area('r', [[165, 18], [172, 15], [180, 18], [181, 24], [176, 28], [168, 28], [164, 23]], 0.8);
            pen.line('r', [[172, 26], [174, 36], [172, 46], [172, 66]], 3);
            pen.rect('r', 103, 67, 172, 74); pen.rect('r', 103, 67, 108, 80);
            pen.area('r', [[164, 66], [170, 62], [178, 63], [182, 69], [180, 76], [172, 79], [165, 77]], 0.6);
            // The Aunts
            [[68, 84, 2.6, 1.7], [75, 88, 3, 2], [82, 83, 2.4, 1.6], [70, 92, 2, 1.4], [84, 91, 2.2, 1.5], [77, 81, 1.6, 1.1]].forEach(function (p) { pen.area('r', [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * Math.PI / 4; return [p[0] + Math.cos(a) * p[2], p[1] + Math.sin(a) * p[3]]; }), 0.3, land); });
            pen.area('r', [[40, 14], [50, 12], [54, 18], [46, 22], [38, 19]], 1, land);

            /* ---------- The edge of the Crown, and the streets ---------- */
            pen.bank([[99, 55], [120, 55], [156, 54], [176, 53], [186, 49], [196, 42], [206, 40]], land);
            // Welcome Square, Sunside and the quays
            pen.rect('s', 102, 58, 118, 66, '.g~'); pen.rect('s', 112, 61, 166, 66, '.g'); pen.rect('c', 160, 61, 166, 64, '.gs');
            pen.rect('c', 109, 75, 166, 77, '.g'); pen.rect('c', 109, 75, 111, 80, '.g');
            pen.rect('w', 87, 63, 101, 65); pen.rect('c', 122, 67, 124, 74, 'r'); pen.rect('c', 146, 67, 148, 74, 'r');
            // Round the Round to the Slipway
            pen.line('c', [[166, 62], [167, 59], [172, 58], [180, 60], [186, 66], [190, 70]], 3, '.gr'); pen.line('c', [[165, 77], [168, 81], [176, 81], [183, 77], [190, 73]], 3, '.g');
            pen.rect('c', 184, 63, 196, 69, '.g'); pen.rect('c', 186, 70, 197, 76, '.g'); pen.rect('s', 187, 70, 193, 74, 'c'); pen.rect('~', 198, 61, 207, 79); pen.rect('w', 198, 66, 205, 67); pen.rect('w', 198, 74, 203, 75);
            // Council Square and the grand stair down to the water
            pen.rect('s', 128, 39, 142, 44, '.g'); pen.rect('c', 133, 45, 137, 61, '.g#'); pen.rect('=', 133, 53, 137, 56);
            pen.rect('c', 104, 40, 170, 41, '.g'); pen.rect('c', 171, 40, 176, 41, 'gr.'); pen.rect('c', 177, 40, 193, 41, '.g');      // Eye Street
            pen.rect('c', 104, 31, 166, 32, '.g');                                // Crown Lane
            pen.rect('c', 104, 51, 170, 52, '.g');                                                                                       // the Balcony
            pen.rect('c', 110, 31, 111, 60, '.g#'); pen.rect('=', 110, 54, 111, 57); pen.rect('c', 152, 31, 153, 52, '.g');
            pen.rect('c', 182, 41, 183, 64, '.g#'); pen.rect('=', 182, 49, 183, 53);
            pen.line('c', [[164, 26], [165, 30], [172, 31], [180, 30], [184, 24], [181, 14], [172, 12], [164, 15], [161, 22], [163, 27]], 2, '.gr'); pen.rect('c', 175, 31, 176, 41, '.g');
            // Shadeside, Moss Lane, the fields and the way to the Dusk
            pen.rect('c', 112, 86, 170, 87, '.g'); pen.line('c', [[170, 87], [178, 86], [186, 78]], 2, '.g'); pen.rect('c', 137, 77, 138, 100, '.g'); pen.rect('c', 112, 77, 113, 87, '.g'); pen.rect('c', 168, 80, 169, 88, '.g');
            pen.rect('d', 104, 99, 168, 100, '.g'); pen.line('d', [[168, 100], [174, 105], [182, 106], [190, 104]], 2, land); pen.line('d', [[106, 100], [103, 105], [101, 109]], 2, land);
            [[111, 103, 122, 107], [126, 103, 136, 107], [140, 103, 151, 107], [111, 111, 122, 115], [126, 111, 136, 115]].forEach(function (f) { pen.rect('f', f[0], f[1], f[2], f[3], land); });
            pen.rect('d', 124, 100, 124, 117, land); pen.rect('d', 138, 100, 138, 117, land); pen.rect('d', 110, 109, 152, 109, land); pen.rect('w', 87, 108, 101, 109);
            // The night side, nearly: a ledge that can only be reached by the tunnel
            pen.bank([[190, 126], [185, 120], [184, 114], [190, 110], [198, 110], [206, 111]], land);

            /* ---------- The road, and the paths off it ---------- */
            pen.area('c', [[31, 80], [41, 80], [43, 84], [41, 88], [31, 88], [29, 84]], 0.4, land);
            pen.line('d', [[42, 84], [52, 83], [62, 76], [74, 72], [82, 66], [90, 64]], 3, land);
            pen.line('d', [[50, 83], [47, 68], [42, 54], [38, 47], [37, 41], [34, 36], [28, 30]], 2, land); pen.line('d', [[44, 58], [32, 56], [22, 60], [13, 59]], 2, land);
            pen.line('d', [[64, 76], [70, 58], [74, 42], [78, 29]], 2, land); pen.line('d', [[36, 88], [33, 94], [30, 100]], 2, land); pen.line('d', [[46, 84], [56, 92], [62, 104], [74, 109], [88, 108]], 2, land);
            // The Shelf: the old city stands on the high side of it
            pen.bank([[2, 47], [14, 43], [26, 46], [38, 45], [48, 37], [55, 30], [62, 20], [63, 2]], '.g'); pen.rect('=', 36, 43, 39, 47, '.g#d');
            pen.area('r', [[154, 113], [162, 111], [166, 116], [160, 121], [152, 119]], 0.6, land); pen.line('d', [[138, 116], [144, 119], [148, 118]], 2, land);
            pen.crater(18, 78, 2.6); pen.crater(56, 60, 3.4); pen.crater(84, 52, 2.4); pen.crater(28, 118, 2); pen.crater(58, 28, 2.2);
        },

        things: function (pen) {
            var put = pen.put, house = pen.house, home = pen.home, CORAL = ['tree_ooli', 'oTreeB', 'oTreeC'], DARK = ['oTreeD', 'oTreeC', 'glowCap'];
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label, o) { o = o || {}; o.fp = fp; o.lines = lines; o.label = label; put(sprite, x, y, o); }
            function sign(x, y, lines) { put('signO', x, y, { label: 'Read', lines: lines }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; o.kind = 'lore'; o.id = id; o.name = name; o.lines = lines; put(sprite, x, y, o); }
            function wild(x, y) { put('chest', x, y, { kind: 'cache', loot: { exotic: 8, titanium: 40 } }); }
            function town(x, y) { put('chest', x, y, { kind: 'cache', loot: { exotic: 6, titanium: 60, gold: 20 } }); }

            // Homes shoulder to shoulder: [x, sprite, name, what you see, how many tiles wide]. walled: each with a strip of garden, a wall between, and a gate
            function terrace(y, list) { list.forEach(function (h) { house(h[1], h[0], y, { fp: [h[4] || 3, 3], name: h[2], lines: [].concat(h[3]) }); }); }
            function walled(y, list, o) { list.forEach(function (h, i) { home(h[1], h[0], y, Object.assign({ front: 3, right: 0, sides: i === list.length - 1 || list[i + 1][0] > h[0] + 5 ? 'lr' : 'l', flowers: [STAR, PUFF, CUP, MIX][i % 4], name: h[2], lines: [].concat(h[3]) }, o, h[4])); }); }
            // Whoever lives behind: just the tops of them, over the tops of the others
            function behind(y, list) { list.forEach(function (h) { put(h[1], h[0], y, { fp: [3, 2], tall: true }); }); }

            /* ===== Welcome Square, at the end of the bridge, and Sunside, all along the water ===== */
            each([[102, 61], [102, 66]], 'gatePost');
            terrace(60, [[104, 'o_gate', 'The gatehouse', ['The gatehouse. It has its hands up. A sign says "HALT. (PLEASE.) (IF YOU HAVE TIME.) (LIKE THIS.)"', 'There is no gate. They voted on one. It was felt to give the wrong impression.']],
                [107, 'c_gold', 'Three Cups', 'Three cups, one on top of the other, and a family in each. The ones at the top send their compliments down on a string.'],
                [110, 'o_embassy', 'The Embassy of Everywhere Else', ['The Embassy of Everywhere Else. It is holding a small Earth, very carefully, and has not put it down since you landed.', 'Inside is one gift from every world that has ever visited. There is a teaspoon. It is yours. You must have left it in your other suit.']],
                [113, 'o_gifts', 'The gift shop', 'The gift shop. It has never sold anything. A tray of tiny fountains is marked "ONE EACH. OR TWO. OR WE COULD JUST GIVE YOU THEM."', 4],
                [117, 'o_inn', 'The Red Sun Rest', ['An inn for travellers. The rooms hang underneath, and rock a little. A sign says "VACANCIES: ALWAYS". It has been in business for four hundred years, and is hoping for a guest.', 'Something in the kitchen is being stirred with great purpose.'], 4],
                [121, 'o_emporium', 'Kib\'s Exotic Emporium', 'Kib\'s Exotic Emporium. "BEST PRICES THIS SIDE OF THE RED SUN", in seven languages. Kib is out at the front, shouting the same thing in an eighth.', 4],
                [125, 'o_bakery', 'Teeb\'s moss bakery', ['A bakery that smells of warm moss. That turns out to be a good smell.', 'A card among the loaves: "OUR BREAD STAYS WHERE YOU PUT IT". It appears to be aimed at somebody.'], 4],
                [129, 'o_brows', 'The Eyebrow Room', 'An eyebrow parlour, demonstrating. There is one chair, one mirror, and one customer, who is having it done "the same, but surprised".', 4],
                [138, 'o_loaf', 'The Loose Loaf', 'The other bakery. The loaves are tied to the shop, and the shop is tied to the ground. One of the knots is working loose.', 4],
                [142, 'o_tea', 'The Glow-Tea House', ['A tea house. The tea glows. So, after a cup, do you.', 'You can see how much is left by looking at the shop. It is about half full. The shop would say so, anyway.'], 4],
                [146, 'o_hats', 'The hat shop', 'Hats for people with antennae. The holes are priced separately. The shop tries them all on first, at once.', 4],
                [150, 'o_sticks', 'The Surprised Stick', 'A shop full of umbrellas. It has never rained here. A notice says "WHAT ARE THEY? COME IN AND HELP US FIND OUT".', 4],
                [154, 'o_winds', 'Second Winds', 'A shop of wind instruments. They are still attached. You can hear somebody inside, asking the big one, very nicely, for a B flat.', 4],
                [158, 'o_moss', 'Moss by the Metre', 'Moss, on rolls. "WILL GROW ON YOU," says the sign. It is a promise, and also a warning.', 4],
                [162, 'o_books', 'The bookbinder\'s', 'A bookbinder. The shop is growing a new shelf. Up near the top is volume six of something, with a bandage on, looking brave.', 4]]);
            behind(57, [[106, 's_indigo'], [113, 'f_gold'], [116, 's_coral'], [119, 'w_gold'], [123, 'c_mag'], [127, 'f_teal'], [130, 's_mag'], [138, 'w_lilac'], [141, 'f_indigo'], [145, 's_gold'], [149, 'c_indigo'], [153, 'w_aqua'], [157, 's_lilac'], [161, 'f_coral']]);
            each([[122, 56], [122, 57], [126, 56], [126, 57]], 'mossBall');
            put('fountain_ooli', 109, 63, { fp: [2, 1], kind: 'lore', id: 'plaza', name: 'The First Welcome', lines: ['A fountain in the shape of a one-eyed figure with open arms.', 'The plaque reads: "TO WHOEVER COMES NEXT. YOU ARE WELCOME HERE."'] });
            each([[105, 63], [113, 63]], 'seatO', { fp: [2, 1] }); each([[103, 58], [118, 66], [107, 66], [112, 66]], 'orb', { glow: true }); each([[103, 60], [137, 60]], 'potO');
            put('snailStop', 116, 66, { kind: 'bus', id: 'city', label: 'Snail stop' });
            sign(117, 62, ['"SUNSIDE and THE SHOPS: straight on." "SHADESIDE: over the water." "THE GREAT EYE: up the steps. You cannot miss it. It cannot miss you."']);

            look('stall_moss', 124, 65, [4, 1], ['Moss bread, moss cakes, moss tea and, for the adventurous, plain moss. The stall licks its lips. Nobody has ever caught it.'], 'Browse');
            look('stall_glow', 139, 65, [4, 1], ['Fruit that glows softly. The stallholder says it is "mostly" safe to eat. The stall closes its eyes, forty at a time.'], 'Browse');
            look('stall_coral', 151, 65, [4, 1], ['Coral-red fruit in neat pyramids. One blinks at you. It was a fruit. You are fairly sure it was a fruit.'], 'Browse');
            look('stall_bells', 131, 65, [4, 1], ['A stall of doorbells, all wide awake. "TRY BEFORE YOU BUY". Somebody is, one after another, in order of how worried they make you.'], 'Browse');
            look('cartO', 159, 63, [2, 1], ['Second-hand eyebrows, by the pair, carried by a crab. The Ooli buy them for the exercise.'], 'Browse');
            each([[120, 66], [129, 66], [137, 66], [144, 66], [150, 66], [158, 66]], 'orb', { glow: true }); each([[121, 66], [149, 66]], 'potO'); each([[126, 66], [141, 66], [156, 66]], 'seatO', { fp: [2, 1] });
            each([[142, 63], [145, 63], [120, 63], [135, 63]], 'teaTable', { fp: [2, 1] }); each([[126, 63], [130, 65], [157, 63], [150, 63]], 'crateO'); [118, 123, 128, 138, 143, 148, 153].forEach(function (x) { put('lanternsO', x, 64, { fp: [5, 1], pass: true }); });
            look('oBoat', 114, 67, [2, 1], ['A leaf with a seat in it. The city has no word for "boat". They call it "the leaf with ideas".'], 'Look', { floats: true });
            look('oBoat', 152, 67, [2, 1], ['The other leaf. The two of them raced once. It took a week, and they both won.'], 'Look', { floats: true });
            each([[118, 72], [128, 70], [134, 73], [142, 70], [158, 73], [105, 76], [175, 72], [169, 69]], 'lilyLamp', { floats: true });
            [122, 124, 146, 148].forEach(function (x) { put('oBridgeRail', x, 67, { pass: true }); put('oBridgeRail', x, 74, { pass: true }); });

            /* ===== The Drop ===== */
            put('dropFall', 103, 81, { fp: [6, 1], floats: true, pass: true });
            lore('edgeSign', 111, 80, 'edge', 'The Drop', ['The Long Water slides over the edge, very smoothly, and turns into stars.', 'A small sign, in seven languages: "PLEASE DO NOT DROP THINGS. THEY DO NOT COME BACK."']);
            put('seatO', 109, 76, { fp: [2, 1] });

            /* ===== The Crown: Council Square, small, and shut in on every side ===== */
            house('o_eye', 133, 38, { fp: [5, 3], kind: 'lore', id: 'palace', name: 'The Great Eye', lines: ['The Great Eye: where the Council of the Red Sun meets. It looks left, and right, and at you, and it blinks when there is a vote.', 'It is always open. Inside, a hundred one-eyed councillors argue about moss bread.'] });
            terrace(38, [[123, 'n_coral', 'Number Two, Council Square', 'A house with a very good view of the square. It has its eye on you. It thinks you have not noticed.'], [126, 'o_waiting', 'The Council\'s waiting room', 'The Council\'s waiting room. There are nine chairs, a pot plant and a skeleton. No, that is a hat stand.'],
                [129, 'o_archive', 'The Archive', ['The Archive of the Red Sun. Every visitor in four hundred years is written down here. There are eleven entries. You are the twelfth.', 'Your entry says "SMALL. POLITE. LEAKS WATER WHEN HAPPY."'], 4],
                [138, 'o_second', 'The Office of Second Thoughts', 'The Office of Second Thoughts. You can go in by the one on the left. Or the one on the right. Nobody has ever got further than this.'],
                [141, 'o_startower', 'The Star Tower', 'The Star Tower: one very long eye, pointed at Sol. When you wave, a certain yellow star is out of focus for a moment.'], [144, 'a_teal', 'The speaker\'s house', 'The Speaker of the Council lives here. A sign asks you to keep your voice down. It is for the Speaker.'],
                [147, 'u_gold', 'Number Seven, Council Square', 'There is a queue outside. Nobody in it knows what for. They are having a lovely time.']]);
            terrace(45, [[113, 'q_lilac', 'Mossy Top', 'Somebody has shaved the moss on top into a face. It looks a lot like next door\'s.'], [116, 'c_aqua', 'The Upstairs House', 'It has three upstairs and no downstairs. You decide not to look into it. So have they.'], [119, 'u_pink', 'Pointy End', 'A notice on one of the spikes: "HUGS BY ARRANGEMENT". There is a waiting list, and a pair of very thick gloves.'],
                [122, 'o_minutes', 'The minutes', 'The minutes of every meeting there has ever been are kept in here. The sides bulge slightly. Somebody inside is asking if they can be taken as read.'], [125, 'w_coral', 'Rim View', 'A birthday banner reads "HAPPY 400TH! DO NOT MAKE A FUSS". There is a second banner. It says "THIS IS THE FUSS".'],
                [143, 'n_gold', 'Sunny Bank', 'It has faded, but only down the one side. Everything in there has, including the cat.'], [146, 's_coral', 'Number Nine, Council Square', 'It leans out over the square, to hear better. It has been asked to sit down twice.'],
                [154, 'f_gold', 'Number Five, Eye Street', 'A child is teaching her grandfather to blink. He is making excellent progress.'], [157, 'a_moss', 'Number Seven, Eye Street', 'All of its arms are up. It has had the answer since Tuesday. Nobody has asked it anything.'], [160, 'c_mag', 'Number Nine, Eye Street', 'The top cup is new. It is still finding out what it can see from up there, and calling it down to the others.']]);
            // ...and the homes along the Balcony, with their backs to it
            terrace(50, [[104, 'n_pink', 'Lower Rim View', 'Exactly the same view as Rim View, but lower. They are asked about it a great deal, and have had a card printed.'], [107, 'u_teal', 'The House That Hums', 'The whole house is humming. You put a hand on it. It stops, embarrassed, and then goes on in a lower key.'],
                [112, 's_four', 'The Four of Them', ['Four homes, all one sponge. When one of them sneezes, the other three say "bless you". From the inside.', 'A rota is pinned up for who gets to look which way. North is very popular on Thursdays.'], 8],
                [120, 'q_aqua', 'The House with the Kind Iris', '"Oh, HELLO," says the iris. "I like how you walked up here. Very even. Do come again."'], [123, 'n_aqua', 'Coil Cottage', 'All of the rooms are the same room, further in. A voice from the middle shouts that dinner is ready. It arrives a bit later.'],
                [126, 's_gold', 'The Watchtower', 'A tower for watching the sunset. There are six deckchairs round the top, and a sign: "ANY MINUTE NOW".'], [129, 'a_coral', 'Number Four, the Balcony', 'You can see right down into it. A family of Ooli are eating dinner. They wave. You wave. They lay another place.'],
                [138, 'u_coral', 'Number Six, the Balcony', 'Someone has left their shoes outside. All five.'], [141, 'a_indigo', 'Number Seven, the Balcony', 'A sign: "BEWARE OF THE GRANDMOTHER". Under it is a plate of biscuits, and a sign: "TOO LATE".'], [144, 'w_pink', 'The Long Stair', 'There are four hundred steps inside. At the top is a very small room with a chair in it, and somebody getting their breath back.'], [147, 'c_gold', 'Number Nine, the Balcony', 'The doorbell is a small creature. It clears its throat, looks you over, and announces you as "somebody shiny".'],
                [154, 'q_pink', 'Number Eleven, the Balcony', 'Washing is hanging out to dry. It has been out since the city was founded. There is no hurry, in the sun.'], [157, 'f_indigo', 'Number Twelve, the Balcony', 'A little brass plate: "DENTIST (TOOTH)". Just the one.'], [160, 'n_lilac', 'Number Thirteen, the Balcony', 'Somebody in there is teaching a chair to sit.'], [163, 's_teal', 'Number Fourteen, the Balcony', 'The mat says "WELCOME". When you step on it, the mat also says "ow".']]);
            lore('oBellFrame', 129, 43, 'bell', 'The New Bell', ['A bell, and somebody to hold it. The plaque says "BOUGHT BY PUBLIC SUBSCRIPTION, TO REPLACE PELL AND HURRO".', 'Beneath that, in smaller letters: "THEY MAY STILL STAND NEXT TO IT."'], { fp: [2, 1] });
            each([[128, 39], [142, 39], [128, 44], [142, 44]], 'orb', { glow: true }); each([[131, 41], [138, 41], [139, 43]], 'seatO', { fp: [2, 1] }); each([[133, 39], [137, 39]], 'potO'); each([[130, 41], [140, 41]], CORAL[2]);
            sign(138, 44, ['"DOWN: SUNSIDE." "EAST, over the stream: THE WELLING." Someone has added an arrow pointing straight up. It says "SUN".']);
            put('notesO', 142, 42, { label: 'Read', lines: ['The Council\'s notice board. "MOTION 1: THAT IT IS A GOOD MORNING. (Adjourned.)" "MOTION 2: THAT THERE SHOULD BE A NIGHT. (Carried. Ten o\'clock.)" "MOTION 3: THAT SOMEBODY SHOULD TELL THE SUN."'] });
            // Eye Street
            walled(36, [[105, 'a_gold', 'Number One, Council Rise', 'A thoughtful sort of house. At one end, somebody is humming one line of an anthem. At the other, somebody has raised a point of order about it.'], [113, 's_mag', 'The Left Elbow', 'There is a plaster cast of an elbow on the lawn, with a small light to show it off, and a rope to keep the crowds back.', { grow: ['elbowO'] }], [117, 'n_gold', 'The Right Elbow', 'Next door to the Left Elbow. There is no cast on the lawn. There is a letter about it, framed, by the gate.'],
                [157, 'o_forty', 'The House of Forty', 'Forty children live here. It is all quite calm. Then a gong goes for lunch, and you hold on to the gate.', { right: 1 }], [162, 'w_lilac', 'Whelk House', 'The stairs go round and round. Somebody inside has been on their way up to bed since Thursday. You can hear them being cheerful about it.'], [166, 'u_purple', 'Echo House', 'You knock. Something knocks back. You knock twice. It knocks twice, and then once more, to win.']]);
            home('o_walker', 180, 37, { front: 2, sides: 'lr', flowers: CUP, name: 'Oolma\'s house', lines: ['"FOR SALE: A CHARMING HOME, FULL OF CHARACTER." It shifts its weight from one foot to the other. It has feet. The sign does not mention the feet.'] });
            home('w_pink', 187, 36, { front: 3, sides: 'lr', flowers: MIX, name: 'The Pink Whelk', lines: ['You could swear that one of its eyes just narrowed. It is all right. It was a wink. The other one has not been told.'] });
            // Crown Lane
            walled(27, [[105, 'u_teal', 'Rimside', 'Laughter, then a crash, then a very long pause, then more laughter.'], [109, 'c_indigo', 'Number Three, Crown Lane', 'A spare room is growing on the top. It has got as far as the rim.'], [113, 'a_lilac', 'Number Four, Crown Lane', 'Someone has painted the gate the same colour as next door, and is waiting to see if anybody says anything.'], [117, 's_indigo', 'Number Five, Crown Lane', 'A very tall house for a very short family. They wave at you, from about halfway up.'], [121, 'q_gold', 'Number Six, Crown Lane', 'Inside, a choir of beetles is practising. The conductor is also a beetle, and is not happy with the altos.'],
                [125, 'n_lilac', 'Number Seven, Crown Lane', 'The house is on its way to the other end of the street. It left in the spring. It would rather not be asked why.'], [129, 'u_pink', 'Overdue Cottage', 'Right behind the Archive. It is pretending to be a bush. A voice says, "There is nobody in. And if there were, he would have no scrolls."'], [133, 'f_coral', 'Number Nine, Crown Lane', 'Nine small jumpers and one enormous sock are drying on the line. The sock has its own peg, and its own name tape.'], [137, 'w_aqua', 'Number Ten, Crown Lane', 'A round house, a round iris, and a square doormat. There was clearly an argument.'], [141, 'a_indigo', 'Number Eleven, Crown Lane', 'The house is asleep. Not the people. They are on tiptoe.'], [145, 'c_aqua', 'Number Twelve, Crown Lane', 'A small sign in the garden: "PLEASE DO NOT FEED THE GARDEN". The garden looks at you with great hope.'],
                [149, 's_lilac', 'Number Thirteen, Crown Lane', 'A tray of moss on the step, clipped into the shape of a tray of flowers.'], [154, 'o_tall', 'The Tall House', 'The tallest house in the city, by a hat. It is wearing the hat.']]);
            home('n_aqua', 188, 21, { front: 3, right: 0, sides: 'lr', flowers: PUFF, name: 'Puddle End', lines: ['A row of buckets along the wall, each with a name on. One of them says "Good afternoon, dear" as you go by.'] });
            put('washing', 191, 28, { fp: [3, 1], lines: ['Somebody\'s washing. A small cloud is standing over it, doing its very best to help.'] });
            lore('oSpring', 171, 14, 'welling', 'The Welling', ['Warm water comes up here from a very long way down. It is all the water they have, and it has never once been late.', 'You put your hand in. It is exactly as warm as a hand. For a moment, it is like being greeted.'], { fp: [2, 1] });
            each([[163, 18], [183, 27], [168, 33]], 'seatO', { fp: [2, 1] }); each([[162, 13], [182, 12], [167, 32], [178, 33]], 'orb', { glow: true }); each([[166, 22], [178, 20], [170, 26]], 'lilyLamp', { floats: true }); each([[163, 25], [182, 21], [167, 14]], 'reedO');
            each([[106, 53], [115, 53], [126, 53], [142, 53], [156, 53], [164, 53]], 'seatO', { fp: [2, 1] }); each([[104, 53], [121, 53], [130, 53], [146, 53], [160, 53], [169, 53]], 'orb', { glow: true });
            put('streamFall', 170, 54, { fp: [3, 1], floats: true, pass: true });
            each([[112, 34], [154, 34], [120, 42], [169, 42], [151, 42]], 'orb', { glow: true });
            // The Council's orchard, in rows, by order of the Council. The odd tree where there's room
            for (var row = 0; row < 4; row++) for (var tree = 0; tree < 14; tree++) put(CORAL[(tree + row) % 3], 108 + tree * 3 + row % 2, 14 + row * 2);
            pen.scatter(CORAL, 12, [[104, 6], [164, 6], [160, 11], [104, 11]], { gap: 1, on: '.g' }); pen.scatter(CORAL, 6, [[104, 34], [109, 34], [109, 47], [104, 47]], { gap: 0, on: 'g' }); pen.scatter(CORAL, 6, [[164, 43], [170, 43], [170, 47], [164, 47]], { gap: 0, on: 'g' }); pen.scatter(CORAL, 12, [[184, 10], [199, 26], [199, 40], [192, 46], [186, 34]], { gap: 1, on: '.g' });
            pen.scatter(['fernO', 'mossBall', 'oBulb'], 10, [[104, 43], [170, 43], [170, 47], [104, 47]], { gap: 0, on: 'g' }); pen.scatter(CORAL, 8, [[173, 43], [200, 43], [200, 58], [186, 58]], { gap: 1, on: '.g' });

            /* ===== Shadeside: Shade Lane, a wall between each garden and the next ===== */
            house('o_baths', 140, 84, { fp: [5, 3], kind: 'way', id: 'baths', label: 'Go in', to: { map: 'baths' }, name: 'The Slow Baths' });
            walled(82, [[115, 'w_coral', 'Shadow\'s End', 'The only house in the city that is entirely in the shade. A note says "THANK YOU FOR NOT MENTIONING IT".'], [119, 'u_coral', 'Four Million, Shade Lane', '"...three million, nine hundred thousand and six," says a small voice inside. Somebody else inside is crying, quietly and politely.'], [123, 'q_pink', 'Number Three, Shade Lane', 'They leave a light on inside, all day long. It is not to see by. It is for the look of the thing.'], [127, 'a_gold', 'Number Four, Shade Lane', 'Someone is moving a sofa up the stairs. They have been told that there are no stairs. They are very nearly there.'], [131, 'o_bells', 'The Bell House', 'Two ways in, side by side. One is marked "DING". The other is marked "DONG (ON HOLIDAY)".', { right: 1 }],
                [147, 'o_clinic', 'The Nearly Clinic', '"THE DOCTOR IS IN. THE DOCTOR IS ALSO NOT A DOCTOR." There is a very good row of chairs.'], [151, 'w_gold', 'The Golden Whelk', 'It blinks at you. You blink back. You have been introduced.'], [155, 's_teal', 'Number Nine, Shade Lane', 'A sign on the gate: "NO HAWKERS, NO CIRCULARS, NO TRIANGULARS".'], [159, 'f_teal', 'Number Ten, Shade Lane', 'You can hear a clock in there, ticking, and somebody telling it that it is doing very well.']]);
            each([[115, 77], [126, 77], [142, 77], [154, 77]], 'seatO', { fp: [2, 1] }); each([[119, 78], [131, 78], [149, 78], [161, 78], [111, 88], [128, 88], [148, 88], [160, 88], [139, 98], [167, 89]], 'orb', { glow: true }); each([[139, 85], [145, 84]], 'potO');
            sign(136, 78, ['"THE SLOW BATHS: down here. Do not hurry." Beneath it: "MOSS LANE and THE DUSK: further. You may hurry, but it will not help."']);
            put('auntie', 165, 84, { fp: [2, 1], lines: ['A puddle, on a deckchair, in a sun hat. It has a Do Not Disturb sign. The sign is the right way up. Mostly.'] });
            // Moss Lane: the last street, with the fields across the road
            walled(95, [[113, 'a_moss', 'The House Beside the Hole', 'A tidy little house. There is a great deal of earth in the bath, and it has been given a room of its own.', { right: 1, sides: 'lr' }], [122, 'n_pink', 'Number Two, Moss Lane', 'Boots on the step, in five sizes, each with a small plant in it. They have not been out for a while.'], [126, 'u_gold', 'Number Three, Moss Lane', 'The moss from the field has been invited in for the evening. It has wiped its feet.'], [130, 'q_aqua', 'Number Four, Moss Lane', 'Forty kinds of moss are drying inside, in order of loudness.'],
                [141, 'c_indigo', 'Mossy Bottom', 'The moss has grown up as far as the second cup. "It is all right," says a voice. "We have asked it to stop at the eyes."'], [145, 's_coral', 'Number Six, Moss Lane', 'Somebody up there is shouting the weather. "THE SAME!" they shout. There is applause.'], [149, 'f_gold', 'Number Seven, Moss Lane', 'Three generations, one in each tube. Every so often they all put their heads out and shout "WHAT?" at once.'], [153, 'n_coral', 'Number Eight, Moss Lane', 'The very last house. After this there is only the Dusk. They have left a light on, in case it wants to come in.']], { path: 'd' });
            pen.scatter(CORAL, 14, [[161, 80], [168, 88], [168, 98], [158, 98], [158, 90]], { gap: 0, on: 'g' }); pen.scatter(CORAL, 14, [[112, 88], [160, 88], [160, 92], [112, 92]], { gap: 0, on: 'g' }); pen.scatter(['fernO', 'mossBall', 'oBulb'], 12, [[114, 78], [167, 78], [167, 79], [114, 79]], { gap: 0, on: 'g' }); pen.scatter(['fernO', 'mossBall', 'oBulb'], 16, [[111, 88], [168, 88], [168, 92], [111, 92]], { gap: 0, on: 'g' });

            /* ===== Moss Lane and the fields ===== */
            [[111, 122, 104, 'mossCrop'], [111, 122, 106, 'mossCrop'], [126, 136, 104, 'pods'], [126, 136, 106, 'pods'], [140, 151, 104, 'mossCrop'], [140, 151, 106, 'pods'], [111, 122, 112, 'pods'], [111, 122, 114, 'mossCrop'], [126, 136, 112, 'mossCrop'], [126, 136, 114, 'mossCrop']].forEach(function (c) { for (var x = c[0]; x <= c[1]; x++) if ((x * 7 + c[2]) % 8 && pen.free(x, c[2])) put(c[3], x, c[2]); });
            lore('flyTable', 127, 101, 'table', 'A table, tethered', ['A kitchen table, four feet off the ground, tied to a stone. Six moss loaves are lashed to the top. They hum.', '"RIDES: ONE SHINY STONE. HOLD ON TO THE GRAVY."'], { fp: [2, 1] });
            put('digHole', 118, 97, { fp: [2, 1], kind: 'passage', label: 'Look', id: 'tunnel', to: { x: 196, y: 116 }, lines: ['A hole with a ladder in it. A sign: "TO THE NIGHT SIDE. KNEES MUST BE REMOVED." It has been corrected to "BENT".', 'You climb down, and along, and along, past half a sandwich... and up, into a place where it is very nearly dark.'] });
            each([[108, 98], [122, 101], [153, 101]], 'cartO', { fp: [2, 1] }); put('scareO', 144, 105, { lines: ['A scarecrow with one enormous eye. There are no crows here. It is to scare the moss, which would otherwise wander off.'] });
            lore('earO', 147, 116, 'ear', 'The Listening Shell', ['An enormous shell on legs, pointed at the yellow star. There is a stool, and a log book going back four hundred years.', 'You put your ear to it. Very faint, and very far away: "...Hartley and the coast, dry at first. Rain later. Good."'], { fp: [2, 2], tall: true }); each([[151, 114], [163, 111], [152, 121]], 'reedO'); each([[156, 116], [161, 118]], 'lilyLamp', { floats: true }); put('seatO', 143, 121, { fp: [2, 1] });
            sign(140, 119, ['"THE LISTENING SHELL. Hush, please. We think they are about to say something."']); pen.scatter(CORAL, 9, [[142, 111], [168, 110], [166, 124], [142, 124]], { gap: 1, on: '.g' });
            sign(105, 107, ['"THE WOBBLY BRIDGE. ONE AT A TIME, or TWO AT A TIME, HOLDING HANDS." An arrow points across the Gap: "WILD. NO SOUP."']);

            /* ===== The Slipway ===== */
            house('o_hangar', 187, 66, { fp: [4, 2], name: 'The hangar', lines: ['A hangar for small ships, in the shell of something that was not small at all. It is full of spare parts for Zorl\'s ship, which is the only ship.', 'There is a hammock. It is hung between two bits of the ship.'] });
            house('o_customs', 192, 66, { name: 'The customs house', lines: ['The customs house. The officer stamps your hand with a little smiling eye. That is all the customs there are.'] });
            look('zorlShip', 189, 71, [2, 1], ['Captain Zorl\'s ship, the Very Patient. It has a dent shaped exactly like a moon.']); 
            each([[185, 70], [195, 70], [185, 76], [195, 77]], 'orb', { glow: true }); each([[194, 76], [195, 75], [185, 67], [186, 68], [195, 69]], 'crateO'); each([[184, 66], [191, 66], [196, 66]], 'potO'); each([[185, 72], [184, 74], [185, 61], [181, 66]], CORAL[0]); each([[183, 72], [195, 62], [191, 61]], CORAL[1]); each([[188, 62], [193, 61]], CORAL[2]); put('partsO', 191, 69, { fp: [2, 1], lines: ['A pile of spare parts. It is slightly bigger than the ship they are spare from.'] }); put('seatO', 187, 78, { fp: [2, 1] });

            /* ===== The Dusk ===== */
            home('o_quiet', 177, 111, { front: 3, right: 0, sides: 'lr', path: 'd', flowers: STAR, name: 'The Quiet House', lines: ['Both of the windows are shut, like eyes. The doormat says "shh". You find that you are standing on one leg.'] });
            lore('dusker', 194, 106, 'dusk', 'The Dusk Stone', ['The sun sits on the edge of the world here, and goes no lower. This is as late as it gets.', 'The stone is worn into the shape of people leaning on it. You lean. It fits.']); put('seatO', 188, 107, { fp: [2, 1] });
            pen.scatter(DARK, 42, [[162, 102], [198, 100], [202, 109], [186, 110], [183, 120], [166, 124], [158, 116]], { gap: 1, on: '.g' }); pen.scatter(['fernO', 'mossBall', 'glowCapS', 'glowCapS'], 30, [[160, 102], [198, 100], [202, 109], [184, 110], [182, 122], [164, 124]], { gap: 0, on: '.g' });
            // The night side, nearly
            put('digHole', 195, 115, { fp: [2, 1], kind: 'passage', label: 'Back through the tunnel', to: { x: 119, y: 98 } }); town(193, 116); put('signO', 191, 117, { label: 'Read', lines: ['"THE NIGHT SIDE. (Nearly.)" Somebody has carved a line in the ground, stepped over it, and carved another.'] });
            look('lunchO', 190, 119, [1, 1], ['A lunch, still in its wrapper: "PROPERTY OF THE OTHER MAN. I AM DIGGING TOWARDS THE SUN. BACK BY TWO."']); pen.scatter(['glowCap', 'glowCapS'], 10, [[186, 113], [202, 113], [198, 122], [190, 122]], { gap: 1, on: '.g' });

            /* ===== Over the Gap: the landing field ===== */
            put('landingPad', 35, 83, { fp: [3, 1], kind: 'rug', pass: true }); each([[31, 81], [41, 81], [31, 87], [41, 87]], 'orb', { glow: true });
            put('welcomeO', 44, 81, { fp: [3, 1], label: 'Read', lines: ['A long banner between two poles: "WELCOME, PEOPLE OF THE YELLOW STAR". You can see where it used to say "WHOEVER YOU ARE".', 'It has been washed and put back up every week for four hundred years.'] });
            put('snailStop', 43, 86, { kind: 'bus', id: 'field', label: 'Snail stop' }); put('snailO', 45, 87, { fp: [3, 1], lines: ['The snail. It is eleven feet long and it is on its break. It gives you a slow, professional nod. It started the nod before you landed.'] });
            sign(48, 81, ['"OOL-KANAR: along the road, over the Gap. We can see you. Take your time." "THE OLD CITY: north." "THE GREEN GROUND: south."']);
            pen.deposit('exotic', 'exotic', 9, [[20, 95], [37, 95], [40, 105], [29, 112], [17, 106]], { rich: 0.14 }); pen.deposit('exotic', 'exotic', 11, [[52, 99], [72, 111], [74, 119], [58, 122], [47, 112]], { rich: 0.34 }); pen.deposit('exotic', 'exotic', 7, [[56, 40], [67, 38], [68, 50], [58, 54]], { rich: 0.18 });
            sign(35, 93, ['"THE GREEN GROUND. It bends space a little. If you drop something, look behind you."']); sign(60, 97, ['"MORE GREEN GROUND. Greener." Someone has written "too green?" and someone else has written "no".']);

            /* ===== Wild country ===== */
            lore('statue', 60, 73, 'statue', 'An alien statue', ['A statue of a one-eyed figure, arms raised to the red sun.', 'Ooli\'s people carved it a thousand years ago, to welcome the first visitors. That\'s you. There\'s a small dish for tips.']); put('seatO', 57, 74, { fp: [2, 1] });
            lore('auntie', 73, 78, 'aunts', 'The Aunts', ['A field of warm puddles. "PLEASE WALK ROUND", says a notice. "THEY ARE HAVING A REST, AND ALSO A SHAPE."', 'One of them asks if you are eating properly.'], { fp: [2, 1] });
            sign(65, 79, ['"THE AUNTS. No stepping, no splashing, no jumping over." Someone has added: "No arguing. You will lose."']);
            each([[66, 86], [79, 86], [86, 86], [73, 91], [80, 80]], 'reedO');
            put('gatePost', 87, 61); put('gatePost', 87, 67); sign(85, 68, ['"THE LONG BRIDGE. DO NOT LOOK DOWN. (If you have looked down: it is stars. It is fine. They are looking up.)"']);
            lore('o_ruins', 21, 26, 'ruins', 'The ruins of the old city', ['The old city, from before the Ooli moved down from the Rim. The walls are covered in coral moss and children\'s drawings of rockets.'], { fp: [6, 2], tall: true });
            lore('oldStone', 31, 29, 'oldStone', 'The oldest stone', ['A stone in the ruins, worn smooth by four hundred years of hands.', 'Carved on it: a big red sun, a little yellow one, and an arrow between them. Someone was expecting you.'], { reward: { exotic: 3 } });
            each([[17, 33], [35, 25], [24, 19]], 'pillarO'); put('pillarO', 14, 24);
            lore('wishTree', 78, 26, 'wishTree', 'The wishing tree', ['A coral tree hung with little tags. Each one is a wish. Most are about moss bread.', 'One, in very careful writing, says: "I hope the yellow star people come back."']); each([[75, 27], [80, 28]], 'seatO', { fp: [2, 1] });
            lore('echoO', 11, 58, 'echo', 'The Rim', ['You shout "HELLO!" over the edge. Nothing. You wait. You turn to go.', '"HELLO," says the Rim, and then, after a pause, "WHO IS THIS?"']); put('seatO', 13, 57, { fp: [2, 1] });
            lore('bigShell', 45, 25, 'shell', 'An enormous shell', ['The shell of something the size of a church. It is empty, and has been swept.', 'Inside, very small, somebody has written: "GONE UP IN THE WORLD. THE HANGAR HAS MY BROTHER\'S."'], { fp: [3, 2], tall: true });
            look('archO', 22, 49, [3, 1], ['An arch of rock, with nothing on either side. The Ooli hold weddings here. You walk through, just in case.']); look('campO', 83, 40, [2, 1], ['Somebody has been here with a picnic, a blanket, and a plant in a pot. The plant has been given its own cushion.']);
            look('kiteO', 88, 20, [1, 1], ['A kite, stuck in the ground. There is no wind here. Whoever it was had clearly read about one.']);
            [[10, 34], [84, 10], [10, 104], [86, 118]].forEach(function (p) { wild(p[0], p[1]); }); town(108, 12); town(188, 15);
            // The Whispering Coral, and the odd clump elsewhere
            pen.scatter(CORAL, 135, [[8, 12], [36, 6], [60, 9], [58, 24], [44, 40], [10, 46]], { gap: 1, on: '.g' }); pen.scatter(CORAL, 26, [[62, 8], [92, 6], [92, 20], [64, 20]], { gap: 1, on: '.g' }); pen.scatter(CORAL, 20, [[8, 64], [24, 66], [26, 80], [8, 94]], { gap: 1, on: '.g' }); pen.scatter(CORAL, 22, [[70, 98], [92, 96], [92, 106], [76, 106]], { gap: 1, on: '.g' }); pen.scatter(CORAL, 18, [[12, 112], [50, 122], [40, 127], [16, 118]], { gap: 1, on: '.g' }); pen.scatter(CORAL, 14, [[74, 46], [92, 44], [90, 60], [76, 62]], { gap: 1, on: '.g' });
            pen.scatter('exotic', 30, [[8, 8], [90, 8], [90, 126], [8, 126]], { on: '.' });
            var all = [[4, 4], [204, 4], [204, 126], [4, 126]]; pen.scatter(['fernO', 'mossBall', 'oBulb'], 120, [[6, 6], [91, 6], [91, 126], [6, 126]], { gap: 0, on: '.g' }); pen.scatter(['mossTuft', 'mossTuft', 'fl_oStar', 'fl_oPuff'], 420, all, { gap: 0, pass: true, on: '.g' }); pen.scatter('rocksO', 34, [[6, 6], [91, 6], [91, 126], [6, 126]], { on: '.' });
        },

        /* ---------- Getting about ---------- */
        stops: { field: [44, 88], city: [115, 65] },
        ride: { wait: ['A snail stop. The timetable is one word: "EVENTUALLY".', 'You had better find where the other end of the line is, or you could be on there for years.'], go: 'The snail arrives at once. It set off yesterday, to be sure of it. "{to}," it says, over the next minute or so.', names: { field: 'The Landing Field', city: 'Welcome Square' } },

        /* ---------- A day (the sun does not take part) ---------- */
        // Longer than Earth's, because it's a bigger place to walk across
        day: { length: 720, starts: 12, dark: 0 }, late: [22, 6],
        words: { toWork: 'on the way to work', sleep: 'off to bed (by a vote)', home: 'heading home', eat: 'after something to eat', toPub: 'off to the baths', pub: 'having a soak', see: 'looking for ', stroll: 'out in the sun' },
        snores: ['You knock. "We are ASLEEP," says a voice, very proudly.', 'You knock. Somebody inside does an impression of a snore. It is excellent. There is a small round of applause.', 'A card by the doorstep pool: "IT IS NIGHT. (Motion 2.) PLEASE BEHAVE AS IF YOU COULD NOT SEE."'],
        pub: { house: 'The Slow Baths', open: [11, 1], room: 9 },
        indoors: [{ house: 'The Slow Baths', map: 'baths', out: [142, 85], door: [10, 10], middle: [9, 6], spots: [[7, 7], [4, 7], [9, 5], [16, 8], [3, 9], [12, 4], [8, 9], [2, 5], [13, 9]] }],
        places: {
            field: [40, 85], bridge: [90, 66], gate: [104, 65], welcome: [110, 66], welcomeEast: [116, 63], sunside: [128, 63], market: [136, 64], sunsideEast: [150, 63], cart: [160, 65], stairs: [135, 59], waterside: [143, 66], squareWest: [129, 41], square: [135, 42], squareEast: [141, 42], bell: [131, 44], eyeSteps: [135, 39], balcony: [118, 52], balconyEast: [156, 52],
            eyeStreet: [116, 41], eyeStreetEast: [160, 41], crownLane: [120, 32], crownLaneEast: [146, 32], welling: [163, 24], wellBench: [171, 12], washing: [190, 30], quay: [128, 76], quayEast: [156, 76], drop: [110, 78], shadeLane: [132, 86], shadeLaneEast: [158, 86], puddle: [164, 86], mossLane: [130, 100], fields: [124, 106], fieldsEast: [138, 108], hole: [117, 99], table: [130, 101], slipway: [188, 73], ship: [191, 73], pier: [199, 67], dusk: [188, 105], duskEdge: [193, 108], wobbly: [103, 108]
        },
        food: [{ at: 'Teeb\'s moss bakery', from: 6, to: 17 }, { at: 'The Loose Loaf', from: 6, to: 16 }, { at: 'The Glow-Tea House', from: 9, to: 21 }, { at: 'The Red Sun Rest', from: 8, to: 22 }, { at: 'market', from: 10, to: 20 }],

        /* ---------- Everybody ---------- */
        people: {
            // The people you need, near their own spots. (Ooli, Kib, Teeb, Ossa and Zorl talk in data/voices.js)
            ooli: { post: [33, 84], home: 'The Embassy of Everywhere Else', up: 6, to: 23, work: [8, 19], job: 'welcoming whoever is next', at: ['post', 'field', 'welcome'], likes: ['square', 'sunside', 'bridge'], pub: 0.4, with: ['lil', 'ossa'],
                night: 'It is night! We voted! Close your eye! No, the OTHER one, also! ...Is it not DARK? I thought of it myself!' },
            kib: { name: 'Merchant Kib', look: 'ok_kib', post: [123, 62], home: 'Kib\'s Exotic Emporium', up: 7, to: 23, work: [8, 21], job: 'shouting the prices', at: ['post'], likes: ['sunsideEast', 'waterside'], pub: 0.5, with: ['ettiemo'],
                trades: [{ give: { titanium: 60 }, get: { exotic: 4 } }, { give: { gold: 30 }, get: { exotic: 3 } }, { give: { exotic: 5 }, get: { antimatter: 3 } }],
                night: 'We are closed. I am off duty. ...Three for two. I am sorry. It slips out.' },
            teeb: { name: 'Teeb', look: 'ok_teeb', post: [127, 62], home: 'Teeb\'s moss bakery', up: 5, to: 22, work: [6, 17], job: 'baking bread that stays put', at: ['post'], likes: ['waterside', 'stairs'], pub: 0.45, with: ['bessbo'], quests: ['mossbread', 'smalltalk'],
                night: 'I am setting the dough for the morning. I sing to it. Only slow songs. I do not want what happened along the street.' },
            ossa: { name: 'Archivist Ossa', look: 'ok_ossa', post: [130, 39], home: 'The Archive', up: 6, to: 22, work: [7, 20], job: 'keeping the archive', at: ['post'], likes: ['eyeSteps', 'squareWest'], pub: 0.2, shy: 0.5, with: ['ooli', 'merritra'], quests: ['firstWelcome', 'greetings'],
                night: 'I write up the day at this hour. Today I have put: "Nothing was returned. Somebody hummed near me. I believe it was Orrin."' },
            zorl: { name: 'Captain Zorl', look: 'ok_zorl', post: [190, 73], home: 'The hangar', up: 8, to: 0, work: [9, 20], job: 'commanding the fleet', at: ['post', 'pier'], likes: ['slipway', 'pier'], pub: 0.7, with: ['shonni'], quests: ['zorlCargo'],
                night: 'I steer by the stars, you know. I aim for the gaps. It is the gaps that let you down.' },

            /* The Crown */
            bup: { name: 'Councillor Bup', look: 'ok_bup', post: [133, 41], home: 'Number One, Council Rise', up: 7, to: 22, work: [9, 17], job: 'debating the morning', at: ['eyeSteps', 'square', 'squareWest'], likes: ['balcony', 'eyeStreet'], pub: 0.45, with: ['merritra', 'pom'],
                wants: 'To pass a single law. Has been debating "good morning" since spring.',
                says: ['The Council is considering whether it is a good morning. We expect a result by the winter.', 'There was a motion to stop having motions. It was carried. Then it was carried back.', 'We have passed a law! It is now legal to have passed a law! There was dancing! The dancing is under review.', 'The result is in. It WAS a good morning. It was four months ago. We have written to it.'],
                night: 'I am the one who proposed the night. Forty-nine votes to fifty-one. Then I pointed out that some of them were asleep.' },
            merritra: { name: 'Merrit-Ra', look: 'ok_merritra', post: [142, 40], home: 'Number One, Council Rise', up: 9, to: 0, work: [10, 17], job: 'looking for a rhyme', at: ['squareEast', 'balcony', 'welling'], likes: ['drop', 'balconyEast'], pub: 0.5, with: ['bup', 'ossa'],
                wants: 'To find a rhyme for "Ool-Kanar" for the anthem.',
                says: ['I am writing the new anthem. "Hail to thee, Ool-Kanar..." and then nothing rhymes. Do you have any words? Yours seem spare.', '"Hail to thee, Ool-Kanar, you are where you are." The Council wept! With what, they did not say!', 'They have chosen the other anthem. It is a hum. It is by somebody called Graham.', 'I heard a child singing mine by the water. She had the words wrong. They were better. I have written them down, and gone for a very long sit.'],
                night: '"Au revoir!" It is from your planet! It rhymes with NOTHING! I have been up since you landed!' },
            wimwim: { name: 'Wimwim', look: 'ok_wimwim', post: [120, 52], home: 'The House with the Kind Iris', up: 8, to: 22, work: [10, 15], job: 'keeping an eye on the iris', at: ['balcony', 'eyeStreet'], likes: ['stairs', 'crownLane'], pub: 0.3, shy: 0.4, with: ['quilla'],
                wants: 'To find who has been leaving compliments on his doorstep.',
                says: ['Someone has left a note on my doorstep: "You have a very round head." I have not slept! WHO KNOWS?', 'A second note! "It is even rounder today." I have bought a hat, and then I took it off, in case they were watching.', 'I found them! It was the house! We have talkative houses here! I had forgotten! It says it has always felt this way!', 'I have told it that it has nice lids. It went quiet for an hour. Then it said, "Do you mean both of them?"'],
                night: 'It says goodnight to me when I go in. I say it back. The neighbours think I am married.' },
            quilla: { name: 'Quilla', look: 'ok_quilla', post: [114, 41], home: 'The House with the Kind Iris', up: 7, to: 23, work: [9, 16], job: 'not telling anybody', at: ['eyeStreet', 'square', 'stairs'], likes: ['sunside', 'waterside'], pub: 0.6, with: ['wimwim', 'grenna'],
                wants: 'To keep a secret for a whole day.',
                says: ['I have a secret! It is about you! I shall not tell! It is your birthday party! ...That is not how secrets go.', 'New secret! I will be strong! It is NOT about Grenna\'s table! It is NOT behind the coral!', 'I have kept one! All day! I will take it to my grave! It is that I ate the cake!', 'People have started to tell me things they WANT known. I am a newspaper! I have a delivery round!'],
                night: 'I know who writes to whom, and what she keeps in the third jar. I am holding my own mouth shut. With both hands. Look.' },
            fos: { name: 'Grand-Uncle Fos', look: 'ok_fos', post: [116, 42], home: 'The Left Elbow', up: 9, to: 21, work: [11, 16], job: 'being admired, he hopes', at: ['welcome', 'eyeStreet'], likes: ['balcony', 'welcomeEast'], pub: 0.35, with: ['obo'],
                wants: 'To be recognised as the left elbow of the statue before he goes out of fashion.',
                says: ['I modelled for the statue in the plaza, you know. The left elbow. The elbow people talk about.', 'Tourists do not look at the elbow. They look at the arms, all open, "welcome, welcome". What do they think is HOLDING them open?', 'Today a child pointed, and said, "Nice elbow." I have retired. One must go out at the top.', 'I am asked back for the anniversary. They want the elbow only. I have said that I shall attend as a whole, or not at all.'],
                night: 'It aches before a full moon. We have no moon. So it is always, in a sense, before one.' },
            obo: { name: 'Obo', look: 'ok_obo', post: [119, 41], home: 'The Left Elbow', up: 8, to: 23, work: [10, 15], job: 'leaving, to see who notices', at: ['bridge', 'gate', 'stairs'], likes: ['market', 'square', 'quay'], pub: 0.75, with: ['fos', 'vonn'],
                wants: 'To be missed. Keeps leaving parties to see.',
                says: ['I left a party early, to see if they would miss me. I listened, outside. They said, "Where is Obo?" And the house said, "Outside, listening."', 'I moved away for ever! Nobody wrote! I had not told them! It was a flaw in the plan!', 'They threw me a party for coming back. I stayed until the end! I was the last one there! I missed everybody SO much!', 'I have made a list of who I would miss. It is the whole city. It took a week. I got a little tearful at the letter G.'],
                night: 'I said "goodnight, all" four times. By the third, they had started to join in. It is a song now.' },
            nibs: { name: 'Nibs', look: 'ok_nibs', post: [157, 41], home: 'The House of Forty', up: 7, to: 20, work: [9, 15], job: 'looking for a quiet corner', at: ['eyeStreetEast', 'balconyEast', 'crownLaneEast'], likes: ['welling', 'waterside', 'market'], pub: 0, with: ['zimma'],
                wants: 'To be an only child. Is one of forty.',
                says: ['I am one of forty! At breakfast, you must be quick, or you are breakfast! That is a joke! We have lost Bim.', 'Mother called me by my name today! She had to go through thirty-one others first, but I saw her EYE, and I knew!', 'We found Bim! He was in the hall! It is a big hall!', 'I had the whole house to myself for ten minutes! It ECHOED! I sat on the stairs until somebody came. I was not crying. I was counting.'],
                night: 'We sleep in a heap. I am third from the top. It is a GOOD spot. There is a waiting list.' },
            ilik: { name: 'Ilik', look: 'ok_ilik', post: [166, 42], home: 'Echo House', up: 6, to: 22, work: [8, 15], job: 'in dispute with an echo', at: ['drop', 'balconyEast', 'bridge'], likes: ['pier', 'welling'], pub: 0.45, with: ['vonn'],
                wants: 'To win an argument with his own echo.',
                says: ['I shouted "HELLO" at the Rim, and the Rim shouted "HELLO" back. I shouted "WHO IS THAT?" It is not being straightforward with me.', 'I told it a joke. It told me the same joke. The nerve.', 'Today I said nothing, and IT said nothing. Now we are both waiting. I have packed a dinner.', 'I shouted "I AM SORRY." You will never guess what it said. We are both feeling so much better.'],
                night: 'I whisper goodnight to it, over the edge. It whispers back a little late. It is probably further to come, in the dark.' },
            vonn: { name: 'Vonn', look: 'ok_vonn', post: [160, 42], home: 'Echo House', up: 8, to: 23, work: [10, 17], job: 'being a teapot', at: ['square', 'market', 'welcomeEast'], likes: ['sunsideEast', 'eyeStreetEast'], pub: 0.8, with: ['ilik', 'obo'],
                wants: 'To play charades with an alien.',
                says: ['Guess what I am! ...No! ...No! ...I am a garden gate! You said "are you all right?" THREE times!', 'Your turn! Do a thing! ...You are standing still! ...You are A PERSON WAITING FOR ME TO FINISH! I am so good at this!', 'We are regional champions! You and I! I entered us! Do not be cross! You were a very convincing astronaut!', 'The national final is in the spring! Our subject is "a bridge"! I shall be the river! Do not wave at your friends!'],
                night: 'Guess! ...I am the dark! ...Nobody ever gets that one. I have had to stand in a cupboard to practise.' },
            una: { name: 'Una', look: 'ok_una', post: [182, 29], home: 'Puddle End', up: 7, to: 22, work: [9, 17], job: 'seeing to her aunt', at: ['puddle', 'welling', 'washing'], likes: ['wellBench', 'waterside'], pub: 0.5, with: ['zimma'],
                wants: 'To find the end of the puddle her aunt is in.',
                says: ['Please walk round that one. That one is my aunt. She is having a rest, and also a shape.', 'My aunt has evaporated a little. She says it is wonderful for the skin.', 'It rained my aunt this morning! On the washing! She has never been so helpful!', 'She has moved into a jug, for the visits. We put her in the middle of the table. She does like to be in the middle.'],
                night: 'I read to her until she settles. You can tell when she drops off. She goes quite flat.' },
            zimma: { name: 'Zimma', look: 'ok_zimma', post: [166, 28], home: 'Puddle End', up: 6, to: 21, work: [8, 16], job: 'teaching a plant', at: ['welling', 'fields', 'wellBench'], likes: ['dusk', 'crownLaneEast'], pub: 0.35, with: ['una', 'nibs'],
                wants: 'To teach her plant to say one word.',
                says: ['Say "Zimma". Zim-ma. Not you. The plant. Though you did it very well.', 'It rustled! It was more of a "Zuh"! I have telephoned everyone!', 'It spoke! It said, "Water." I said, "No, ZIMMA." It said, "WATER, ZIMMA." I have never been so proud, or so ashamed.', 'It knows eleven words now, and nine of them are complaints. I took it to meet my mother. They talked for hours. I made the tea.'],
                night: 'It talks in its sleep. Last night it said, "Left a bit." I moved the pot. It said, "Lovely."' },
            oolma: { name: 'Oolma', look: 'ok_oolma', post: [179, 41], home: 'Oolma\'s house', up: 7, to: 22, work: [9, 17], job: 'showing buyers round', at: ['post', 'balconyEast', 'market'], likes: ['slipway', 'welling'], pub: 0.55, with: ['una'],
                wants: 'To sell her house without mentioning that it walks.',
                says: ['For sale: a charming house, three rooms, good lungs, open views. DIFFERENT views, on some days. I shall say no more.', 'A couple came to see it. It came to see them, also. They met halfway.', 'It has gone to the seaside without me! It has sent for its hat!', 'It is back! It has sand between its toes and will not discuss it! I have taken it off the market. One does not sell family.'],
                night: 'I sleep with one foot on the floor. If the floor moves, I put my hat on.' },
            mora: { name: 'Mo-Ra', look: 'ok_mora', post: [157, 32], home: 'The Tall House', up: 7, to: 21, work: [9, 15], job: 'growing', at: ['crownLaneEast', 'welling', 'square'], likes: ['stairs', 'balconyEast'], pub: 0.2, with: ['shonni'],
                wants: 'To be tall.',
                says: ['Down there! How is it? I am trying to grow. I have been watered.', 'I stood on a box. Everyone said, "Mo-Ra, you look well!" So it is not my hair.', 'I have grown! By a hat!', 'I went to the top of the steps, and I was taller than EVERYBODY. I waved. Then they came up the steps.'],
                night: 'You grow at night. That is why I voted for it. I have marked how high I am on the gate. I have marked it HOPEFULLY.' },
            shonni: { name: 'Shonni', look: 'ok_shonni', post: [160, 32], home: 'The Tall House', up: 10, to: 0, work: [10, 18], job: 'late for something', at: ['bridge', 'square', 'slipway', 'market', 'mossLane'], likes: ['sunside', 'pier'], pub: 0.5, with: ['mora', 'zorl'],
                wants: 'To arrive on time. Was born late, and is catching up.',
                says: ['I am late! I do not know what for! But I can feel it!', 'I set off for tomorrow yesterday, and I have only just missed it!', 'I was EARLY! I stood there, all alone, with nothing to apologise for! It was horrible! I am never doing it again!', 'I have been given a clock! It is wrong by the same amount as I am! We are perfect! It is everybody ELSE who is early!'],
                night: 'I meant to go to bed at ten! It was ten when I meant it! What is it now? No! Do not tell me! Walk with me!' },
            neem: { name: 'Professor Neem', look: 'ok_neem', post: [141, 40], home: 'The Star Tower', up: 11, to: 2, work: [12, 20], job: 'studying a photograph', at: ['post', 'squareEast', 'welcome'], likes: ['balconyEast', 'squareWest'], pub: 0.3, with: ['lil'],
                wants: 'To prove that Earth is flat, from the only photograph he has.',
                says: ['I am the leading expert on your planet! I have a photograph! It is flat, and it is four inches wide!', 'You say it is ROUND? But there is writing on the back! "Wish you were here. Skegness."', 'My new paper: "Skegness: The Whole of the Earth?" I have had to add a question mark. It is the hardest thing I have ever done.', 'I looked through the telescope. It IS round. It is blue, and it is very small, and you came all that way. ...I have torn up the paper. I have kept Skegness.'],
                night: 'I have it in the lens now. Your one. There is a light on. Did you leave a light on?' },
            orrin: { name: 'Orrin', look: 'ok_orrin', post: [130, 32], home: 'Overdue Cottage', up: 7, to: 23, work: [9, 16], job: 'being a shelf', at: ['crownLane', 'balcony', 'eyeStreet'], likes: ['drop', 'quay'], pub: 0.4, shy: 0.5, with: ['gruu'],
                wants: 'To return a library scroll to Ossa without being seen.',
                says: ['If somebody, not me, had volume six of something, and was not finished with it, how angry would a librarian be? On a scale of one to Ossa?', 'I tried to put it back. She LOOKED UP. I said that I was a shelf. I was a shelf for three hours.', 'I left it in the returns clam! She will find it! I am free! I never did learn how it ends! Do you ever just... whistle?', 'She has sent me volume seven. With a note: "You are a poor shelf, but a good reader." I have been lying on the floor. It is a happy floor.'],
                night: 'I only read after ten. Then, if I am caught, it is too dark for them to be sure.' },

            /* Welcome Square and Sunside */
            pom: { name: 'Pom', look: 'ok_pom', post: [104, 65], home: 'The gatehouse', up: 6, to: 22, work: [7, 19], job: 'guarding the city', at: ['post', 'bridge', 'gate'], likes: ['welcome', 'quay'], pub: 0.5, with: ['bup'],
                wants: 'To be scary, professionally.',
                says: ['Boo. ...I am the city\'s guard. Was that all right? I have been told to do it from the diaphragm.', 'I growled at a merchant. He gave me a sweet. I have asked for a bigger hat.', 'BOO! You jumped! I saw it! Your foot moved! I shall tell my children! ...Are you all right? Do you need to sit down? Have a sweet.', 'I have been guard of the year, eleven times. There is a cup. I keep it on the step, to frighten people. It has soup in it, at the moment.'],
                night: 'Halt! Who goes there? ...Oh, good. Would you stand here with me a while? It gets very guard-y at this hour.' },
            lil: { name: 'Ambassador Lil', look: 'ok_lil', post: [114, 62], home: 'The Embassy of Everywhere Else', up: 7, to: 22, work: [9, 17], job: 'preparing for ducks', at: ['post', 'welcome', 'eyeSteps'], likes: ['drop', 'waterside'], pub: 0.35, with: ['ooli', 'neem'],
                wants: 'To visit Earth. Is afraid of ducks, having read about them.',
                says: ['I am to visit your planet! I have one question! Is it true about the ducks?', 'I am told they are on the WATER, and in the AIR, and on the LAND. Is there nowhere they are not? How do you sleep?', 'I have written to the ducks, to say I come in peace. I have enclosed bread. I hope that is not an insult.', 'I have made a duck, to practise with. Out of a cushion. I walked past it this morning, quite close. I said, "Good day." My voice did not shake until the "day".'],
                night: 'I have put the cushion outside. It was looking at me.' },
            ish: { name: 'Mother Ish', look: 'ok_ish', post: [121, 62], home: 'The Red Sun Rest', up: 5, to: 22, work: [6, 20], job: 'putting soup in things', at: ['post', 'The Red Sun Rest'], likes: ['market', 'welcomeEast'], pub: 0.4, with: ['dok', 'lumla'],
                wants: 'To feed you.',
                says: ['You are too thin! You go IN in the middle! Did somebody sit on you?', 'I have put some soup in your helmet. It is for later. Do not nod.', 'You have come back! And you are still not round! I shall need the big spoon.', 'I kept an inn for thirty years and nobody came to stay. So I fed the street, instead. Now nobody here goes to bed hungry. Sit. SIT.'],
                night: 'There is a bowl on the step, with a plate on top. It is always for whoever is out latest. Tonight, it is you.' },
            bessbo: { name: 'Bess-Bo', look: 'ok_bessbo', post: [133, 62], home: 'The Loose Loaf', up: 6, to: 21, work: [8, 16], job: 'investigating sandwiches', at: ['sunside', 'market', 'waterside'], likes: ['quay', 'welcomeEast'], pub: 0.45, with: ['teeb', 'grenna'],
                wants: 'To be the first Ooli to eat a sandwich from Earth.',
                says: ['Is it true? You put the food BETWEEN the food?', 'I made one! Bread, then a stone, then bread! I have questions about your teeth!', 'With cheese! You did not say it was not a stone! I have had nine! I must lie down in a circle!', 'I have invented one of my own! Bread, bread, BREAD! It is called a loaf! Teeb says that it has been done!'],
                night: 'A midnight feast! You have them on your planet? In BED? With CRUMBS? You are the most advanced people I have ever met!' },
            grenna: { name: 'Grenna', look: 'ok_grenna', post: [140, 62], home: 'The Loose Loaf', up: 4, to: 21, work: [5, 14], job: 'holding the bread down', at: ['The Loose Loaf', 'post', 'table'], likes: ['mossLane', 'waterside'], pub: 0.55, with: ['bessbo', 'quilla'],
                wants: 'To make moss bread that rises. It keeps leaving.',
                says: ['I am a baker! My moss bread rises so well! It rose out of the shop on Tuesday! We wave when it goes over!', 'I have tied the bread to the table. Now I have a flying table.', 'I charge for rides.', 'The first loaf came back! The Tuesday one! It has been all the way round! It has seen the night side! It will not say what was there, but it has gone quite crusty.'],
                night: 'I leave a light floating over the shop. It is in case any of them are trying to get home.' },
            hurro: { name: 'Hurro', look: 'ok_hurro', post: [132, 44], home: 'The Bell House', up: 8, to: 23, work: [10, 17], job: 'on holiday', at: ['bell', 'squareWest'], likes: ['bell', 'balcony', 'waterside'], pub: 0.7, with: ['pell'],
                wants: 'To finish his holiday, which he is taking in the same square he works in.',
                says: ['I am on holiday. This is where I work. But I am standing here DIFFERENTLY.', 'I sent a postcard to my house. I arrived before it. I pretended to be surprised.', 'It is my last day. I shall miss this place, until tomorrow, when I am here.', 'I am back at work! I am so REFRESHED! Dong! You have not heard that one before! It is a NEW dong! I brought it back with me!'],
                night: 'I ring them all to bed at ten. Then I must stay up, to see that it has worked. It is a lonely thing, a dong.' },
            pell: { name: 'Pell', look: 'ok_pell', post: [129, 44], home: 'The Bell House', up: 7, to: 22, work: [8, 18], job: 'going "ding"', at: ['bell', 'square'], likes: ['stairs', 'quay'], pub: 0.45, with: ['hurro'],
                wants: 'To be promoted from Second Assistant Bell to Bell.',
                says: ['Ding. That is my job. I am Second Assistant Bell. Dong is a man called Hurro.', 'Hurro is on holiday. I did "ding" AND "dong". My mother came to watch.', 'They have bought an actual bell. It is not as good. It has no feeling. I stand beside it and help.', 'The bell has a cold! There is a crack in its "ding"! They came to my house, in the morning, with their hats off. I had been WARMING UP.'],
                night: 'Ding. ...That was a small one. It is for people who have just got off to sleep, and would like to know that they have.' },
            ettiemo: { name: 'Ettie-Mo', look: 'ok_ettiemo', post: [152, 62], home: 'The Surprised Stick', up: 7, to: 22, work: [9, 18], job: 'finding out what umbrellas are', at: ['post', 'sunsideEast', 'cart'], likes: ['waterside', 'slipway'], pub: 0.5, with: ['kib', 'una'],
                wants: 'To sell umbrellas on a world without weather. They came by post, from Hartley.',
                says: ['Do you know what THIS is? Neither do I! I have four hundred less two! A man called Mo sent them! It is a stick that becomes surprised!', 'I sold one as a boat for a very small person! I sold one as a plate for soup! He came back! I sold him another!', 'I have worked it out! It is for hiding from aunts!', 'Una\'s aunt came over, and it RAINED, and I put one UP! It went pat, pat, pat, pat! The whole street stood under it! Nobody said a word! ...I understand your Mo now.'],
                night: 'I put one up over the bed. There is no reason. It is just that somebody has thought about you in advance.' },

            /* Shadeside */
            tikto: { name: 'Tikto', look: 'ok_tikto', post: [116, 87], home: 'Shadow\'s End', up: 6, to: 21, work: [8, 16], job: 'keeping out of the light', at: ['shadeLane', 'quay'], likes: ['shadeLaneEast', 'dusk'], pub: 0.4, shy: 0.4, with: ['gruu', 'yub'],
                wants: 'To beat the shadow at the game of standing.',
                says: ['The sun never moves. So my shadow is always there. ALWAYS there. We have run out of things to say.', 'I walked very fast round a corner. It was already round it.', 'We have agreed to see other people. I am standing in the shade. It is so quiet. ...I may write to it.', 'I went over the bridge, to the sunny side, just to look. It came straight up to me. It has got longer. We stood there for some time. I bought it a hat.'],
                night: 'Everybody else is pretending it is dark. I have been practising for years. I could teach a class.' },
            yub: { name: 'Yub', look: 'ok_yub', post: [122, 87], home: 'Shadow\'s End', up: 8, to: 23, work: [10, 16], job: 'being told secrets', at: ['quay', 'shadeLane', 'stairs'], likes: ['waterside', 'mossLane'], pub: 0.65, with: ['tikto', 'dok'],
                wants: 'To see something through his other eye. Does not have another eye.',
                says: ['What does the SECOND eye do? Does it check the first one\'s work?', 'I drew a second eye on my forehead. It sees nothing, but people have started telling it secrets.', 'My drawn-on eye has winked. I did not ask it to. I am washing my face tonight, and we are not discussing it.', 'I washed it off. A man came up and said, "Oh. Is the other one not in?" He had come all the way from the Slipway. I drew it back on.'],
                night: 'If I close mine, and it is still open, WHICH of us is asleep? These are the things that keep me up. It, also.' },
            lumla: { name: 'Lumla', look: 'ok_lumla', post: [124, 87], home: 'Four Million, Shade Lane', up: 6, to: 22, work: [9, 18], job: 'nearly getting the baby off', at: ['shadeLane', 'quayEast', 'puddle'], likes: ['quay', 'shadeLaneEast'], pub: 0.25, with: ['ish'],
                wants: 'To get the baby to sleep on a planet with no night.',
                says: ['Shhh. The little one is nearly asleep. The little one is nine. It has been a long day. It has been a VERY long day. It is always the same day.', 'I tried a song about counting. We have reached four million. I am so tired, and he is so good at counting.', 'Asleep! At last! Nobody mo... "FOUR MILLION AND ONE!"', 'He slept! A whole hour! I did not know what to do. So I sat beside him, and I counted. I got to six.'],
                night: 'He asked me what the dark is. I said, "It is when I put my hand here, over your eye." He said, "Leave it there, then."' },
            dok: { name: 'Dok', look: 'ok_dok', post: [148, 87], home: 'The Nearly Clinic', up: 7, to: 22, work: [9, 18], job: 'practising', at: ['post', 'shadeLaneEast', 'sunside'], likes: ['quayEast', 'market'], pub: 0.55, with: ['ish', 'yub'],
                wants: 'To be a real doctor. Has the hat.',
                says: ['I am a doctor! I have the hat! Does it hurt when you do that? Then that is where it hurts! Next!', 'A patient came today who was actually ill! I gave him the hat. He felt better at once. Now HE is a doctor.', 'I have enrolled in the medical school! It is seven years! They say I may keep the hat, but I must stop prescribing it!', 'I sat with an old lady all afternoon. I did not know what was wrong, so I only listened. She has written to the school. She says I am to be moved up a year.'],
                night: 'I am on call. Nobody has called. I called myself, at eleven, to check. I was so relieved it was nothing.' },
            taffool: { name: 'Taff-Ool', look: 'ok_taffool', post: [120, 99], home: 'The House Beside the Hole', up: 5, to: 21, work: [6, 15], job: 'digging', at: ['hole', 'fields'], likes: ['mossLane', 'dusk'], pub: 0.6, with: ['gruu', 'hurro'],
                wants: 'To dig to the dark side, and then to dig back, because he left his lunch.',
                says: ['I am digging to the night side! I have been at it for a year! I am up to my knees! They are not high knees!', 'I hit something hard! It was the bottom of another man\'s hole! He is digging HERE! We have never been so cross!', 'We have joined them up. It is a tunnel now. We take turns to be the first one through it.', 'He left me half of his lunch, in the middle, on a clean cloth. I have left him a cushion. We have still not spoken. It is the best friendship I have ever had.'],
                night: 'I have come up for some dark. There is more of it down there, but it is not so sociable.' },
            gruu: { name: 'Gruu', look: 'ok_gruu', post: [180, 107], home: 'The Quiet House', up: 6, to: 21, work: [9, 16], job: 'having a small, quiet day', at: ['dusk', 'duskEdge'], likes: ['mossLane', 'dusk', 'quayEast'], pub: 0.15, shy: 0.7, with: ['tikto', 'taffool'],
                wants: 'Peace and quiet, in a very excitable city.',
                says: ['Everybody here SHOUTS. I am having a small, quiet day. Look. I have a small, quiet hat.', 'I started a silent club. Forty people came. They were SO excited to be silent. It was deafening.', 'I went out past the crystals, and sat, and there was no sound at all. It was perfect. I came back to tell everyone. LOUDLY. I heard myself. I am one of them.', 'Somebody has been leaving a cushion on my favourite rock. They have never said who. I sit on it, and I think, very quietly, "thank you".'],
                night: 'Do you hear that? ...No. Nor do I. Is it not magnificent?' }
        },

        /* ---------- The Slow Baths, where everybody ends up ---------- */
        rooms: {
            baths: {
                name: 'The Slow Baths', W: 20, H: 12, seed: 5, spawn: { x: 10, y: 10 }, wade: [[6, 7.6, 2.6, 0.95], [14.5, 6.6, 1.1, 0.5]], sheets: ['rooms', 'ooli', 'oolkanar'],
                art: { floor: ['#a88cb0', '#dcc4d0', '#ead6dc', '#f8e8e6'], wall: ['#2f8d90', '#55b8a6', '#23707c'], band: ['#c08c96', '#f8e0c8', '#fff8e8'], trim: '#5c3358', cut: '#d99a97', kind: 'tiles', tiles: true }, air: { air: [236, 226, 244], lamps: 0.7 },
                look: { room: true, floor: 'platform', wall: 'tiles', sky: '#14141e', dust: 'none', dim: 0.1, lights: [{ x: 6, y: 6, r: 4.4, color: 'rgba(120,245,215,A)', a: 0.5 }, { x: 14.5, y: 6, r: 3.4, color: 'rgba(120,245,215,A)', a: 0.45 }, { x: 10, y: 2, r: 3.6, color: 'rgba(255,206,130,A)', a: 0.4 }] },
                props: [
                    { x: 3, y: 7, footprint: [6, 3], kind: 'rug', sprite: 'bathPool' }, { x: 13, y: 6, footprint: [3, 2], kind: 'rug', sprite: 'bathPoolS' },
                    { x: 8, y: 3, footprint: [3, 1], kind: 'counter', id: 'bathBar', npc: 'murl', sprite: 'barO', label: 'Order a glow-tea' },
                    { x: 1, y: 2, footprint: [2, 1], kind: 'flavour', sprite: 'towelsO', label: 'Look', lines: ['Towels, rolled up by size: small, large, and "whole family".', 'One of them is snoring.'] },
                    { x: 17, y: 2, footprint: [2, 1], kind: 'flavour', sprite: 'towelsO', label: 'Look', lines: ['Lost property. Four hats, a tooth, and a very wet book called "HOW TO KEEP THINGS DRY".'] },
                    { x: 13, y: 2, kind: 'flavour', sprite: 'kettleO', label: 'Look', lines: ['The kettle that heats the small pool. It has an eye, and it is watching itself. It will never boil at this rate.'] },
                    { x: 5, y: 1, kind: 'flavour', sprite: 'rulesO', label: 'Read', lines: ['"RULES OF THE BATHS. 1: Slowly. 2: No diving. It is nine inches deep. 3: If you meet somebody\'s aunt, say good evening. 4: That is all. 5: SLOWLY."'] },
                    { x: 15, y: 1, kind: 'flavour', sprite: 'rulesO', label: 'Read', lines: ['A brass plate: "THIS WATER HAS BEEN WARM SINCE BEFORE ANYBODY. PLEASE LEAVE IT AS YOU FOUND IT."'] },
                    { x: 1, y: 10, footprint: [2, 1], kind: 'deco', sprite: 'seatO' }, { x: 17, y: 10, footprint: [2, 1], kind: 'deco', sprite: 'seatO' }, { x: 11, y: 8, kind: 'deco', sprite: 'potO' }, { x: 18, y: 7, kind: 'deco', sprite: 'potO' }, { x: 1, y: 6, kind: 'deco', sprite: 'potO' },
                    { x: 10, y: 11, kind: 'way', id: 'bathsDoor', sprite: 'nDoor', label: 'Go out', to: { map: 'proxima', x: 142, y: 85 } }
                ],
                npcs: [
                    { x: 9, y: 2, id: 'murl', name: 'Murl, who keeps the baths', look: 'ok_murl', rumours: [
                        'You are the visitor! Boots off. Helmet on, if you must. The first tea is free. The second is also free. I have never understood the till.',
                        'The hole at the end of Moss Lane goes somewhere now. Two men dug it, one from each end, and neither of them will tell you, because each thinks it is a surprise for the other.',
                        'If you walk out to the west, go round the Aunts. My own is the one on the left. If she asks, I am eating.',
                        'There is an arrow carved in the old city that points at your star. My grandmother used to sit by it and wave. We thought she was waving at the moss.'] },
                    { x: 14, y: 6, id: 'hesh', name: 'Hesh', look: 'ok_hesh' }, { x: 6, y: 7, id: 'oolu', name: 'The oldest bather', look: 'ok_oolu' }
                ]
            }
        },
        voices: {
            murl: { wants: 'To see one person get in, sit down, and not talk about the Council.', voice: 'Unhurried. Lets a sentence cool before serving it.', says: ['Nobody leaves here until they have forgotten what they were cross about. The record is Zorl. Nine days. It was the moon.', 'They come in shouting. Then the water gets to about here, and they say, "Oh." I do it all for the "oh".', 'I never get in, myself. ...Do not look at me like that. Who would hold the towels?'] },
            hesh: { wants: 'To be the last one out of the pool. Has prunes for hands.', says: ['I am only stopping for five minutes. I have been only stopping for five minutes since the spring.', 'A man got in after me, and he is already out. I do not wish to boast.', 'They have started to dust me. I take it as a mark of respect.', 'The oldest bather over there was here before me. We do not speak. We just look at each other\'s fingers.'] },
            oolu: { wants: 'To remember what it was he came in to wash.', says: ['I came in to wash something. It was important. It was before you were born, and possibly before I was.', 'I have checked behind both of my ears. It was not those. They were very clean. They had a small flag in.', 'My granddaughter came in yesterday. She is ninety. She said, "Are you STILL in there?" I said, "Is it still WARM out there?"', 'I have remembered! It was my hands! ...Oh. Well. Now I shall have to start again.'] }
        },
        sideQuests: { mossbread: { item: { map: 'proxima', sprite: 'questBread', name: 'Teeb\'s moss bread', at: [69, 104] } } },

        /* ---------- What it sounds like ---------- */
        music: 'city',
        sound: {
            voice: 'alien', beds: { gale: 0.1, deep: 0.3 }, calls: { flit: [5, 0.5], chime: [2.5, 0.35] }, steps: { '.': 'grass', g: 'moss', d: 'dirt', f: 'moss', c: 'stone', s: 'stone', '=': 'stone', w: 'wood' },
            water: { beds: { stream: 0.24 }, calls: { gurgle: [16, 0.4] } },
            near: [{ at: [172, 20], far: 16, beds: { stream: 0.4 }, calls: { gurgle: [40, 0.6] } }, { at: [106, 82], far: 26, beds: { drop: 0.7 } }, { at: [172, 56], far: 15, beds: { drop: 0.4 } }, { at: [140, 63], far: 26, hours: [8, 21], calls: { alien: [16, 0.35], chime: [9, 0.5] } }, { at: [130, 44], far: 34, hours: [7, 23], calls: { ding: [3, 0.6] } },
                { at: [142, 84], far: 9, beds: { water: 0.4 }, calls: { lap: [14, 0.4], alien: [8, 0.25] } }, { at: [190, 72], far: 14, calls: { clunk: [4, 0.4], creak: [3, 0.4] } }, { at: [75, 84], far: 13, beds: { water: 0.3 }, calls: { lap: [16, 0.5], blub: [8, 0.6] } }, { at: [96, 64], far: 14, beds: { gale: 0.35 }, calls: { creak: [5, 0.5] } }],
            make: {
                beds: { drop: function (k, o) { var g = k.gain(0.36, o), f = k.filter('lowpass', 900, 0.3, g); k.hiss('pink', f); k.sway(f.frequency, 0.13, 220); k.hiss('brown', k.filter('lowpass', 260, 0.4, k.gain(0.5, o))); } },
                calls: {
                    chime: function (k, t, v, o) { var N = [660, 742, 880, 990, 1188]; for (var i = 0, n = k.rnd(2, 5) | 0; i < n; i++) { var h = N[Math.random() * 5 | 0]; k.ping('sine', h, h, t + i * k.rnd(0.08, 0.3), 0.004, 1.1, v * 0.05, o); k.ping('sine', h * 2.76, h * 2.76, t + i * 0.1, 0.002, 0.3, v * 0.015, o); } },
                    ding: function (k, t, v, o) { [[784, 0], [587, 0.7]].forEach(function (q) { k.voice(t + q[1], v * 0.12, o, q[0] / 2, 1, 1); k.ping('sine', q[0], q[0] * 0.99, t + q[1], 0.03, 0.6, v * 0.05, o); }); },
                    flit: function (k, t, v, o) { var h = k.rnd(900, 1500); for (var i = 0; i < 3; i++) k.ping('sine', h * (1 + i * 0.2), h * (1.3 + i * 0.2), t + i * 0.13, 0.02, 0.1, v * 0.05, o); },
                    blub: function (k, t, v, o) { var h = k.rnd(150, 260); k.ping('sine', h, h * 2.4, t, 0.03, 0.16, v * 0.16, o); k.ping('sine', h * 1.3, h * 2.6, t + 0.2, 0.02, 0.1, v * 0.1, o); }
                },
                steps: { moss: function (k, t, f, o) { k.puff('pink', 'lowpass', 520 * f, 0.5, t, 0.02, 0.11, 0.3, o); k.ping('sine', 190 * f, 120, t, 0.01, 0.06, 0.08, o); } }
            }
        }
    });
}(SC));
