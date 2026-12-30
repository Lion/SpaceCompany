/*
 * The Silent City, on Barnard's World. The plan in words is docs/worlds/barnard.md; how to draw one is docs/WORLDS.md.
 *
 * THE COLD came at five to four one afternoon, a thousand years ago, in the middle of everything. Everybody
 * stayed, on the grounds that they were in the middle of something. So each of them still is: a dance, a
 * speech, a loaf, a game of hide-and-seek. Nobody thinks of themselves as a ghost. They think it's nearly four.
 *
 * The city is round. In the middle is the Empty Square, with the frozen fountain. Round that: an inner quay, a ring of
 * canal (frozen, so you can walk on it), an outer quay, a street called the Round, and what's left of the wall.
 * Four avenues go out like the hands of a clock. The canal runs away east to the frozen sea. `:` is ice.
 * THE LANDING SITE is far off in the south-west, down the causeway. Machines go there and nowhere else.
 */
(function (SC) {
    'use strict';

    var X = 104, Y = 72;                // the middle of the city
    // An oval round it, this many tiles each way
    function oval(rx, ry) { var p = []; for (var i = 0; i < 72; i++) { var a = i * Math.PI / 36; p.push([X + 0.5 + rx * Math.cos(a), Y + 0.5 + ry * Math.sin(a)]); } return p; }

    SC.world('barnard', {
        W: 212, H: 160, seed: 6161, civ: 'barnard',
        spawn: [34, 132], lander: [34, 130],
        keep: [[62, 0, 211, 159], [0, 0, 61, 104]], keepText: 'Not out here. The city has only just got settled. Machines go at the landing site',
        names: [{ x: 34, y: 130, name: 'Landing Site' }, { x: 104, y: 72, name: 'The Empty Square' }, { x: 104, y: 33, name: 'Lamp Row' }, { x: 122, y: 136, name: 'The Long Rest' }, { x: 152, y: 134, name: 'The Wedding Meadow' }, { x: 188, y: 74, name: 'The Frozen Sea' }, { x: 22, y: 62, name: 'The Glass Wood' }, { x: 66, y: 12, name: 'The Organ' }, { x: 130, y: 14, name: 'The Weather House' }],
        air: { air: [214, 221, 250], night: [128, 138, 212], lamps: 0.8 },
        art: {
            ground: ['#a3b2e2', '#b8c5ec', '#c9d4f3', '#f2f6ff'], cracks: '#93a4da',
            sand: ['#6b9bd2', '#86b7e4', '#97c6ec', '#dcf4fd'],                              // the ice
            square: ['#4a568f', '#8c9ad4', '#98a6de', '#808ec9', '#c0cbf2'], dirt: ['#8293cb', '#95a5d8', '#a1b0e0', '#c3cff2'],
            boards: ['#43385f', '#7a6690', '#8f7aa6', '#b8a4cc'], green: ['#3f8f80', '#57ad8c', '#74c795', '#b4eaa8']
        },
        garden: { hedge: 'bp_rail', lone: 'bp_rail0', slabs: ['bp_slabA', 'bp_slabB', 'bp_slabH'], shrub: 'bp_bush', flowers: ['fl_bRose', 'fl_bBlue'] },
        deposits: { exotic: { name: 'the glowing ground', keep: 'Extractors', look: {
            ground: ['#5c6fae', '#6b80bb', '#7b91c8', '#98b0dc'], bit: ['#2f6f86', '#4fc0b4', '#b8f4dc'], rich: ['#1f6f7a', '#5fe0c0', '#e0fff0'],
            lumps: ['#1c3f66', '#1f7a86', '#38b0a4', '#7fe0c4', '#dcfff0'], best: ['#1a4a5c', '#1f9a90', '#48dcb4', '#a8f8d8', '#ffffff'], shards: true } } },
        machines: { extractor: { on: 'exotic' } },
        nodes: { exotic: { big: { hp: 6, sprite: 'bp_exotic', spriteDone: 'bp_exoticDone' } }, icecrystal: { big: { hp: 8, sprite: 'bp_ice', spriteDone: 'bp_iceDone' } } },
        sideQuests: { musicBox: { item: { map: 'barnard', sprite: 'questMusicBox', name: 'a frozen music box', at: [24, 47] } } },

        /* ---------- The lie of the land ---------- */
        ground: function (pen) {
            pen.area('.', [[6, 34], [20, 12], [44, 5], [80, 4], [120, 5], [150, 4], [178, 3], [198, 4], [205, 16], [207, 50], [206, 92], [203, 124], [190, 139], [164, 151], [120, 154], [84, 154], [66, 156], [40, 157], [14, 152], [5, 130], [7, 96], [4, 64]], 2.6);
            // The sea, and the ring of canal, which runs out into it
            pen.area(':', [[178, 30], [190, 24], [201, 34], [204, 60], [203, 94], [197, 112], [184, 115], [175, 104], [171, 88], [171, 70], [170, 52]], 2, '.');
            // Streets, from the outside in
            pen.area('d', oval(46.4, 37.4), 0, '.'); pen.area('.', oval(44, 35), 0, 'd');
            pen.line('d', oval(36, 27.6).slice(6, 31), 2, '.');                                 // Back Lane, behind the south bank
            pen.area('c', oval(32, 24), 0, '.'); pen.area(':', oval(29, 21), 0, 'c.'); pen.area('c', oval(25, 17), 0, ':');
            pen.rect(':', 128, 81, 174, 84, '.'); pen.rect(':', 128, 81, 136, 84, 'c'); pen.rect(':', 147, 81, 152, 84, 'd');
            [[[84, 62], [89, 59], [92, 60], [90, 62], [89, 66], [84, 66]], [[115, 60], [119, 60], [124, 63], [124, 66], [119, 66], [118, 62]], [[81, 74], [88, 74], [88, 76.5], [81, 76.5]], [[118, 74], [127, 74], [127, 75.5], [118, 75.5]]].forEach(function (p) { pen.area('.', p, 0.4, 'c'); });
            pen.area('s', oval(10, 6.5), 0);
            // The four avenues, with their bridges
            pen.rect('c', 102, 23, 105, 56, '.:cd'); pen.rect('c', 102, 88, 105, 121, '.:cd'); pen.rect('c', 48, 70, 80, 73, '.:cd'); pen.rect('c', 128, 70, 168, 73, '.:cd');
            pen.rect('c', 147, 80, 151, 85, '.:'); pen.rect('c', 131, 80, 134, 85, '.:');        // two more, over the Long Water
            pen.rect('c', 89, 94, 100, 99, '.d');                                               // the tram's siding
            pen.rect('w', 167, 71, 183, 72);                                                   // the jetty
            // Ways out
            pen.line('d', [[104, 121], [102, 130], [90, 136], [76, 137], [62, 133], [50, 131], [36, 134]], 3, '.');
            pen.line('d', [[102, 131], [112, 134], [126, 133], [140, 135], [152, 136], [164, 134], [178, 128], [191, 128]], 2, '.');
            pen.line('d', [[103, 23], [104, 15], [116, 15], [130, 16], [142, 14], [152, 17], [160, 17]], 2, '.'); pen.line('d', [[103, 16], [90, 15], [76, 16], [66, 15]], 2, '.');
            pen.line('d', [[48, 72], [32, 70], [24, 64], [18, 63]], 2, '.'); pen.line('d', [[31, 70], [32, 82], [31, 88]], 2, '.'); pen.line('d', [[24, 64], [23, 52], [21, 41]], 2, '.');
            // The cliff the Organ hangs on, and the one warm place, shut in all round
            pen.bank([[48, 13], [56, 9], [66, 9], [76, 10], [84, 13]], '.');
            pen.area('g', [[186, 8], [194, 12], [197, 17], [191, 20], [184, 17], [183, 11]], 0, '.'); pen.bank([[184, 8], [189, 7], [195, 11], [199, 17], [193, 21], [184, 20], [181, 14], [184, 8]]);
            pen.crater(20, 104, 4); pen.crater(168, 26, 3);
        },

        /* ---------- What stands on it ---------- */
        things: function (pen) {
            var put = pen.put, house = pen.house, home = pen.home, TREE = 'tree_barnard', LOOT = { exotic: 10, ice: 60, meteorite: 20 };
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward }); }
            function sign(x, y, lines) { put('bp_sign', x, y, { label: 'Read', lines: lines }); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: LOOT }); }
            function b(sprite, x, y, w, h, name, lines) { house(sprite, x, y, { fp: [w, h], name: name, lines: lines }); }

            /* ===== The Empty Square ===== */
            put('bp_fountain', 102, 73, { fp: [4, 2], kind: 'lore', id: 'plaza', name: 'The Empty Square', lines: ['A great fountain, frozen in the middle of a splash. The clock says that it was five to four.', 'Around its rim, carved names. The Watcher\'s is the last. There is a small space after it, dusted clean.'] });
            put('barnard_bTemple', 102, 63, { fp: [4, 3], tall: true, kind: 'lore', id: 'palace', name: 'The Hall of Echoes', lines: ['A vast hall, full of frozen light.', 'If you stand very still, you can hear a thousand voices, very faintly, still talking. One of them is saying, "Is that somebody at the door?"'] });
            b('bn_townhall', 93, 64, 5, 3, 'The Town Hall', ['The Town Hall. Nine chairs, nine glasses of ice, and a motion on the table. It has been on the table for so long that the table has a mark.']);
            b('bn_clock', 107, 64, 2, 2, 'The Clock Tower', ['The Clock Tower. Five to four. If you put your ear to the door, there is no ticking, but it is a very deliberate sort of no ticking.']);
            b('bn_counting', 109, 64, 3, 3, 'The Counting House', ['The Counting House. The bars on the windows are to stop the numbers getting out. A plaque: "EVERYTHING ADDS UP, IN THE END".']);
            put('bn_assembly', 119, 69, { fp: [5, 3], tall: true, kind: 'way', id: 'assembly', label: 'Go in', to: { map: 'ballroom' }, name: 'The Assembly Rooms' });
            b('bn_opera', 84, 69, 5, 3, 'The Opera House', ['The Opera House. Tonight: the last night of the season. It has been the last night for some time. A note, very high and very faint, is coming under the door.']);
            b('bn_critic', 89, 79, 2, 2, 'The critic\'s rooms', ['Thick curtains, and a gap in them exactly the size of a pair of opera glasses.']);
            look('bp_statue', 109, 74, [1, 1], ['The Founder, pointing out to sea. "HERE," she is supposed to have said, "BUT ROUNDER."']); each([[98, 69], [108, 69], [99, 76], [109, 77]], 'bp_bench', { fp: [2, 1] }); each([[95, 68], [95, 76], [113, 68], [113, 76], [101, 66], [106, 66], [101, 79], [106, 79]], 'bp_lamp');
            each([[86, 62], [89, 61], [117, 61], [121, 63], [83, 75], [87, 75], [120, 75], [125, 75]], TREE); put('bp_notice', 99, 66, { label: 'Read', lines: ['The city notices. "THE 4 O\'CLOCK CONCERT WILL BEGIN AT 4 O\'CLOCK." "LOST: ONE BALL, RED. (CHILD KNOWS WHERE IT IS. CHILD IS BUSY.)" "MEETING STILL ON."'] });
            // Shoulder to shoulder, on every side
            b('bn_h7', 90, 65, 3, 3, 'Number 1, the Square', ['A tall house with a good view of the fountain. Every window has a cushion on the sill, and every cushion has a dent.']);
            b('bn_h1', 98, 64, 3, 3, 'Number 2, the Square', ['The house next to the Hall. A card in the window: "WE CAN HEAR THE ECHOES TOO. THE THIRD ONE IS OFF KEY."']);
            b('bn_h10', 112, 65, 3, 3, 'Number 3, the Square', ['A pair of slippers on the step, facing out. Somebody meant to go and see what the noise was.']);
            b('bn_h5', 115, 66, 3, 3, 'Number 4, the Square', ['A birdcage in the window, with the door open. The bird is on top of it, thinking it over.']);
            b('bn_h9', 93, 59, 3, 2, 'Number 1, Hall Lane', ['A back lane, and a back door. Somebody has left a pie on the sill to cool. It has.']); b('bn_h4', 96, 59, 3, 2, 'The hat shop', ['A hat shop. "LAST FEW DAYS", says the sign. It was right, in its way.']); b('bn_h8', 99, 59, 3, 2, 'Number 3, Hall Lane', ['The smallest house in the lane. The biggest umbrella.']);
            b('bn_h6', 106, 59, 3, 2, 'The sweet shop', ['Jars of boiled sweets, to the ceiling. The lemon ones are at the top, where nobody has to talk about them.']); b('bn_h3', 109, 59, 3, 2, 'Number 5, Hall Lane', ['Two gables, two chairs, two cups. One of the cups has been turned so that the chip faces the wall.']); b('bn_h11', 112, 59, 3, 2, 'Number 6, Hall Lane', ['The door has been painted eleven times. You can see all eleven at the edge, like a very thin rainbow.']);
            b('bn_h2', 82, 79, 3, 3, 'The toy shop', ['A toy shop. A clockwork mouse in the window has been halfway through a somersault for longer than your country has existed.']); b('bn_h9', 85, 79, 3, 3, 'Number 6, Opera Lane', ['Sheet music all over the piano, and a note to next door: "I CAN HEAR YOU HUMMING. PLEASE CARRY ON."']);
            b('bn_h0', 118, 78, 3, 3, 'The tailor\'s', ['A tailor\'s. A suit in the window has one sleeve pinned on. "READY AT FOUR."']); b('bn_h3', 121, 78, 3, 3, 'Number 2, Dance Lane', ['A row of dancing shoes on the windowsill, worn through at the toes. All left ones. Aldous has been borrowing.']); b('bn_h8', 124, 77, 2, 2, 'Number 3, Dance Lane', ['Somebody was having a quiet afternoon in. It was a complete success.']);
            look('bp_piano', 91, 70, [2, 1], ['A piano, left out for the concert. You press one key. Somewhere inside, a very small icicle says "tink".']); put('bp_camera', 103, 78, { lines: ['A camera on three legs, with its cap off. A card: "PLEASE DO NOT WALK IN FRONT. OR, IF YOU HAVE STARTED, PLEASE DO NOT STOP."'] });
            put('bp_coats', 124, 70, { lines: ['A coat stand, waiting for more coats. It has three. They are holding hands, at the cuffs.'] });

            /* ===== The south bank: the market, shops, and the tram ===== */
            [[92, 80, 0], [97, 81, 1], [108, 81, 2], [113, 80, 3]].forEach(function (s) { look('bp_stall_' + ['within', 'icicles', 'coins', 'lanterns'][s[2]], s[0], s[1], [4, 1], [SC.data.stalls.barnard[s[2]]], 'Browse'); }); look('barnard_bBarrels', 117, 81, [2, 1], ['Three barrels of cider, frozen solid. Somebody has carved a slice out of one, and put a cocktail stick in it.']); put('bp_parcel', 119, 80, { lines: ['A crate marked "THIS WAY UP" and a parcel marked "ANY WAY, REALLY".'] }); put('bp_post', 101, 84, { lines: ['A letter box. The next collection is at four o\'clock. It is very full, and very hopeful.'] });
            b('bn_h6', 88, 84, 3, 2, 'The button shop', ['A shop for buttons, and only buttons. A notice: "WE DO NOT SELL ZIPS. WE HAVE SEEN WHERE THAT LEADS."']);
            b('bn_bakery', 91, 84, 3, 2, 'The bakery', ['The bakery. Even the smoke froze: four puffs and a wisp. A card in the window says "FRESH TODAY". It is not specific about which.']);
            b('bn_tea', 94, 85, 3, 2, 'The Five To Four', ['The Five To Four, a tea room. It was called something else before. There are scones out. Nobody has gone first.']);
            b('bn_h1', 97, 85, 3, 2, 'Number 4, Market Row', ['The house beside the tea room. It has worn a small hatch in the wall, about the size of a scone.']);
            b('bn_studio', 107, 85, 3, 2, 'The studio', ['The studio. A row of portraits: everyone standing perfectly still, looking as if they had been told it would only take a moment.']);
            b('bn_h4', 110, 85, 3, 2, 'The umbrella shop', ['An umbrella shop. The forecast had said "mild". There is one gone from the stand, and an IOU.']);
            b('bn_h2', 113, 84, 3, 2, 'The bookshop', ['A bookshop. Everything in the window is face down, open at the good bit.']); b('bn_h0', 116, 83, 3, 2, 'The chandler\'s', ['A shop for candles and rope. The candles are still lit. They have just stopped getting any shorter.']);
            look('bp_scones', 100, 87, [2, 1], ['A table for two. Two scones, two cups, and two people who have each said "after you" for a very long time.']);
            put('bn_tram', 91, 97, { fp: [4, 1], tall: true, kind: 'flavour', name: 'The number 9 tram', label: 'Look', lines: ['The number 9, standing at the stop with its lights on. Three passengers look out at you, and one of them tuts.'] });
            put('bp_stop', 96, 97, { label: 'Read', lines: ['Tram stop. "NUMBER 9: EVERY 10 MINUTES." Someone has added up how many that is, on the back, and then stopped.'] }); put('bp_bench', 97, 99, { fp: [2, 1] });
            put('bn_barge', 110, 91, { fp: [4, 1], tall: true, kind: 'flavour', name: 'The Patience', label: 'Look', lines: ['The Patience, a barge, moored to the ice, by the ice, in case of ice. There is a geranium on the bow. It is also ice.'] });

            /* ===== Lamp Row, and the north bank ===== */
            b('bn_school', 95, 44, 4, 3, 'The schoolhouse', ['The schoolhouse. On the blackboard: today\'s date, a sum, and "ONE ABSENT". The sum is right.']); pen.hedgerow(87, 48, 92, 48); pen.hedgerow(87, 43, 87, 48);
            put('bp_den', 89, 45, { fp: [2, 1], lines: ['A small house made of snow, with a flag on top. Somebody inside is holding their breath, quite loudly.', 'You decide you haven\'t seen it.'] }); put('bp_hopscotch', 93, 47, { kind: 'rug' });
            home('bn_mother', 108, 43, { path: 'd', front: 3, sides: 'lr', name: 'Mother\'s house', lines: ['Two front doors, two of everything, and a single chair by the stove with a very deep dent in it.'], flowers: ['fl_bRose', 'fl_bLilac'] });
            b('bn_broom', 113, 45, 2, 2, 'The broom cupboard', ['The broom cupboard. One room. There is a bed in it, standing up, and eleven brooms in the other bed.']);
            home('bn_aldous', 117, 46, { path: 'd', front: 3, sides: 'lr', name: 'Number 2, Lamp Row', lines: ['A crooked house. There are chalk footprints on the floor, for practising. They are all left ones.'], flowers: ['fl_bBlue', 'fl_bRose'] });
            home('bn_h9', 123, 50, { path: 'd', front: 2, sides: 'lr', name: 'Number 1, Lamp Row', lines: [SC.data.moreHouses.barnard[1]], flowers: ['fl_bRose', 'fl_bBlue'] });
            home('bn_h7', 81, 50, { path: 'd', front: 2, sides: 'lr', name: 'Number 6, Lamp Row', lines: [SC.data.moreHouses.barnard[0]], flowers: ['fl_bLilac', 'fl_bBlue'] });
            b('bn_row', 90, 33, 5, 3, 'Ribbon Terrace', ['A terrace of three. All three have put the bins out. All three are watching, to see whose goes first.']); b('barnard_rTower', 97, 32, 2, 2, 'The old lookout', ['The old lookout tower. The top came off centuries ago. The view has not suffered, and nor has the draught.']);
            home('bn_h3', 84, 33, { path: 'd', front: 3, sides: 'lr', name: 'Number 9, the Round', lines: [SC.data.civs.barnard.houseLines[1]], flowers: ['fl_bBlue', 'fl_bLilac'] });
            b('bn_guest', 108, 32, 4, 3, 'The Guest House', ['The Guest House, sign of the goat. "WEDDING PARTIES WELCOME", says the board. "CHECKOUT IS AT 10. WE MEAN IT. WE DON\'T MIND."']); b('barnard_rWide', 114, 33, 5, 2, 'The almshouses', [SC.data.moreHouses.barnard[5]]);
            home('bn_h5', 122, 34, { path: 'd', front: 3, sides: 'lr', name: 'Number 10, the Round', lines: [SC.data.civs.barnard.houseLines[2]], flowers: ['fl_bRose', 'fl_bLilac'] }); b('bn_ruin', 70, 47, 3, 1, 'The Old Baths', ['What\'s left of the old baths. The spring used to run through here, hot. There is still a sign: "NO RUNNING".']);
            b('bn_h2', 99, 32, 3, 3, 'Number 4, North Gate', ['The first house inside the gate. The knocker has been knocked so often that there is a hole in the door, shaped like a knock.']);
            home('bn_h11', 79, 36, { path: 'd', front: 3, sides: 'lr', name: 'Number 8, the Round (upper)', lines: ['Somebody has written the shopping list on the frost. "Eggs. Milk. Patience."'], flowers: ['fl_bRose', 'fl_bBlue'] }); home('bn_h1', 74, 39, { path: 'd', front: 3, sides: 'lr', name: 'Corner Cottage', lines: ['Corner Cottage. It is on a bend. There are no corners in this city. It is a sore point.'], flowers: ['fl_bLilac', 'fl_bRose'] });
            home('bn_h7', 127, 36, { path: 'd', front: 3, sides: 'lr', name: 'Number 11, the Round', lines: ['Three floors, and a face at each window. They have been trying to agree who should come down.'], flowers: ['fl_bBlue', 'fl_bRose'] }); home('bn_h8', 132, 39, { path: 'd', front: 3, sides: 'lr', name: 'Number 12, the Round', lines: ['A telescope on the sill, for looking at the ship. A smaller telescope beside it, for the cat.'], flowers: ['fl_bRose', 'fl_bLilac'] });
            home('bn_h5', 129, 54, { path: 'd', front: 3, sides: 'lr', name: 'Skater\'s Cottage', lines: ['Skater\'s Cottage, right on the ring. A row of medals, all for falling over. They must have given marks for style.'], flowers: ['fl_bBlue', 'fl_bLilac'] }); home('bn_h10', 76, 55, { path: 'd', front: 3, sides: 'lr', name: 'Ring Cottage', lines: ['Ring Cottage. The bell has a note on it: "RING". It is either the name or an instruction.'], flowers: ['fl_bRose', 'fl_bBlue'] });
            sign(100, 38, ['"LAMP ROW: this way, and also that way. It is a circle." "NORTH GATE and THE ORGAN: up." "THE SQUARE: down."']); each([[99, 46], [111, 48]], 'bp_bench', { fp: [2, 1] });

            /* ===== The west side, where things get made ===== */
            home('bn_mason', 62, 66, { path: 'd', front: 3, sides: 'lr', name: 'The Mason\'s Yard', lines: ['The Mason\'s Yard. A half-finished statue is waiting patiently for its other arm.'], flowers: ['fl_bBlue', 'fl_bLilac'] }); each([[63, 62], [66, 61]], 'bp_blocks', { fp: [2, 1] });
            home('bn_h1', 67, 66, { path: 'd', front: 3, sides: 'r', name: 'Number 3, West Avenue', lines: [SC.data.moreHouses.barnard[3]], flowers: ['fl_bRose', 'fl_bBlue'] });
            home('bn_h11', 64, 80, { path: 'd', front: 3, sides: 'lr', gate: 'w', name: 'Number 4, West Avenue', lines: [SC.data.moreHouses.barnard[4]], flowers: ['fl_bLilac', 'fl_bRose'] }); home('bn_h8', 69, 86, { path: 'd', front: 3, sides: 'lr', gate: 'e', name: 'Rope Cottage', lines: ['A doorstep, a boot scraper, and one boot. The other one got away.'], flowers: ['fl_bBlue', 'fl_bRose'] });
            home('bn_h9', 69, 60, { path: 'd', front: 2, sides: 'lr', gate: 'e', name: 'Kiln Cottage', lines: ['A potter\'s. A bowl on the wheel, half made, leaning slightly towards whoever was talking.'], flowers: ['fl_bLilac', 'fl_bRose'] });
            b('barnard_rTower', 53, 66, 2, 2, 'The west lookout', ['Another tower with no top. The two of them were built to look at each other, and they still do.']); home('bn_h3', 52, 79, { path: 'd', front: 3, sides: 'lr', gate: 'e', name: 'Gate Cottage', lines: ['The curtains are drawn. Behind them, a shadow is putting on its hat to go out. It has nearly got the angle.'], flowers: ['fl_bLilac', 'fl_bBlue'] });

            /* ===== The east side, and the Long Water ===== */
            home('bn_h10', 138, 66, { path: 'd', front: 3, sides: 'lr', name: 'Number 2, East Avenue', lines: [SC.data.moreHouses.barnard[2]], flowers: ['fl_bBlue', 'fl_bRose'] }); home('bn_h1', 143, 66, { path: 'd', front: 3, sides: 'r', name: 'Number 4, East Avenue', lines: ['Skates by the door, in four sizes. The smallest pair still has the price on.'], flowers: ['fl_bRose', 'fl_bLilac'] });
            home('bn_h9', 154, 66, { path: 'd', front: 3, sides: 'lr', name: 'The harbour office', lines: ['The harbour office. The arrivals board says: "THE PERSEVERE: ON TIME." Nobody has the heart to go up the ladder.'], flowers: ['fl_bLilac', 'fl_bBlue'] });
            home('bn_h8', 134, 92, { path: 'd', front: 3, sides: 'lr', name: 'Water Cottage', lines: [SC.data.moreHouses.barnard[7]], flowers: ['fl_bRose', 'fl_bLilac'] }); b('bn_ruin', 139, 56, 3, 1, 'The fish market', ['The fish market, or its front. "FRESH", say the letters over the arch. "FROZEN" has been added underneath, in the interests of accuracy.']);
            put('bp_boat', 141, 83, { fp: [2, 1], lines: ['A rowing boat, stopped halfway across. Its oars are still in mid-air, on the principle of the thing.'] });

            /* ===== The south side, down to the gate ===== */
            home('bn_h7', 109, 102, { path: 'd', front: 3, sides: 'lr', name: 'Number 5, the Round', lines: [SC.data.moreHouses.barnard[6]], flowers: ['fl_bBlue', 'fl_bLilac'] }); home('bn_h11', 115, 101, { path: 'd', front: 3, sides: 'lr', name: 'Number 7, the Round', lines: [SC.data.civs.barnard.houseLines[0]], flowers: ['fl_bRose', 'fl_bBlue'] }); home('bn_h5', 122, 98, { path: 'd', front: 3, sides: 'lr', name: 'Number 8, the Round', lines: ['Somebody has shovelled the path. It must have been ready for visitors for quite a while.'], flowers: ['fl_bLilac', 'fl_bRose'] });
            home('bn_h10', 83, 99, { path: 'd', front: 3, sides: 'lr', name: 'Number 1, the Round', lines: ['The door is gone. Inside, a table is still set for dinner. There is a place laid for you. No: for somebody your size.'], flowers: ['fl_bLilac', 'fl_bRose'] }); b('bn_row', 91, 105, 5, 2, 'Tram Terrace', ['Tram Terrace. "THREE MINUTES FROM THE TRAM", say the particulars. The tram, for its part, is three minutes from nowhere.']);
            home('bn_h3', 97, 115, { path: 'd', front: 3, sides: 'lr', gate: 'e', name: 'Number 1, South Gate', lines: ['A hat stand in the window, wearing the family. A little card says "BACK IN FIVE MINUTES. (FIVE TO FOUR.)"'], flowers: ['fl_bBlue', 'fl_bRose'] }); home('bn_h9', 108, 114, { path: 'd', front: 3, sides: 'lr', gate: 'w', name: 'Number 2, South Gate', lines: ['Two armchairs, two books, and two bookmarks which have never been needed.'], flowers: ['fl_bRose', 'fl_bBlue'] });
            b('bn_h6', 97, 105, 3, 2, 'The ticket office', ['The ticket office. A return is cheaper than a single. Nobody has ever tested it.']); home('bn_h0', 77, 96, { path: 'd', front: 3, sides: 'lr', name: 'Number 13, the Round', lines: ['There is no Number 13, says a sign on Number 13. They were superstitious, and it was a Friday.'], flowers: ['fl_bBlue', 'fl_bLilac'] }); home('bn_h4', 127, 95, { path: 'd', front: 3, sides: 'lr', name: 'Number 9 and a bit', lines: ['The numbers ran out just before this one. It has never complained, but it has moved its letter box somewhere awkward.'], flowers: ['fl_bRose', 'fl_bBlue'] });
            // The south bank, all along the canal, with its back lane
            [['bn_h9', 80, 90, 'The net shed', 'A shed for nets. The nets are for ice. They have never caught any, but it has never got away, either.'], ['bn_h4', 83, 92, 'The clock shop', 'A shop full of clocks, and every one says something different. The clockmaker visits on Sundays, and holds their hands.'], ['bn_h1', 86, 94, 'Number 3, Back Lane', 'A kettle on the stove, just about to whistle. You find that you are holding your breath.'],
                ['bn_h6', 107, 97, 'The post room', 'Pigeon holes, floor to ceiling. One has a pigeon in it, sorting.'], ['bn_h11', 110, 97, 'Number 5, Back Lane', 'A cello in the hall, wearing a scarf. Somebody was worried about it.'], ['bn_h3', 113, 96, 'Number 6, Back Lane', 'A jigsaw of the city, finished apart from the people. They are all in the box, talking.'], ['bn_h10', 116, 95, 'The skate shop', 'A skate shop. "SHARPENING WHILE YOU WAIT." Three of them are still waiting. They say it is very good.'], ['bn_h2', 119, 94, 'Number 8, Back Lane', 'Four coats on four hooks, and a fifth hook with a carrot on it. The snowman must be out.'],
                ['bn_h8', 122, 93, 'Number 9, Back Lane', 'The letter box is at ankle height. Somebody short was in charge of the plans.'], ['bn_h0', 125, 91, 'The soap shop', 'A soap shop. The bubbles in the window have been there since the afternoon it happened. Nobody has the heart to dust.'], ['bn_h7', 128, 89, 'Number 12, Back Lane', 'The attic light is on. A shadow is looking for something it put somewhere safe.']].forEach(function (h) { b(h[0], h[1], h[2], 3, 2, h[3], [h[4]]); });
            home('bn_h2', 139, 88, { path: 'd', front: 3, sides: 'lr', name: 'Lock Cottage', lines: ['The lock keeper\'s. He kept the lock. It is on the mantelpiece, polished.'], flowers: ['fl_bLilac', 'fl_bBlue'] }); home('bn_h6', 134, 60, { path: 'd', front: 2, sides: 'lr', gate: 'w', name: 'Number 6, East Bank', lines: ['Twelve jars of jam in the window, labelled by mood.'], flowers: ['fl_bBlue', 'fl_bRose'] }); home('bn_h11', 140, 60, { path: 'd', front: 2, sides: 'lr', gate: 'e', name: 'Number 8, East Bank', lines: ['A model of the Persevere in a bottle. A model of the bottle in a smaller bottle. It goes on for a while.'], flowers: ['fl_bLilac', 'fl_bRose'] });
            home('bn_h3', 70, 79, { path: 'd', front: 2, sides: 'lr', gate: 'e', name: 'Number 5, West Bank', lines: ['A line of washing, frozen stiff, waving. You wave back. It would be odd not to, by now.'], flowers: ['fl_bRose', 'fl_bLilac'] });
            b('bn_watch', 107, 120, 2, 2, 'The Watch House', ['The Watch House. A slate by the door: "ALL WELL". Underneath, in the same hand: "WELL, ALL, ANYWAY".']);
            sign(100, 119, ['"THE SQUARE: straight on. THE TRAM: straight on, then be patient."', '"LANDING SITE: back down the causeway." The paint is new. Somebody was expecting you, a little.']);
            [23, 122].forEach(function (y) { put('bp_gate', 101, y, { fp: [6, 1], holes: ['103,' + y, '104,' + y], tall: true }); }); each([[50, 68], [50, 75], [159, 68], [159, 75]], 'bp_column');
            // Lamps along both sides of the streets, wherever there's room, and trees in between
            [[33.4, 25.4, 24], [43, 34, 26], [47.6, 38.6, 30]].forEach(function (q) { for (var i = 0; i < q[2]; i++) { var a = (i + 0.5) * 2 * Math.PI / q[2], x = Math.round(X + q[0] * Math.cos(a)), y = Math.round(Y + q[1] * Math.sin(a)); if (pen.free(x - 1, y, 3, 2, '.')) put('bp_lamp', x, y); } });
            each([[74, 69], [57, 69], [134, 69], [148, 68], [161, 69], [57, 74], [74, 74], [134, 75], [148, 75], [161, 75], [101, 61], [106, 48], [106, 28], [101, 110], [106, 112]], 'bp_lamp');
            pen.scatter(TREE, 44, oval(54, 46), { gap: 1 }); pen.scatter('bp_bush', 34, oval(54, 46), { gap: 1 });
            // The wall: more gaps than wall
            var last = null; for (var i = 0; i < 720; i++) { var a = i * Math.PI / 360, x = Math.round(X + 56 * Math.cos(a)), y = Math.round(Y + 49 * Math.sin(a)), gap = Math.floor(i / 11) % 5; if (gap > 2 || (last && Math.abs(last[0] - x) < 2 && last[1] === y)) continue; if (!pen.free(x, y, 2, 1, '.') || (y > 115 && Math.abs(x - 104) < 9) || (x > 155 && Math.abs(y - 72) < 6)) continue; put(gap === 2 && Math.floor(i % 11) > 7 ? 'bp_wallend' : 'bp_wall', x, y, { fp: [2, 1] }); last = [x, y]; }

            /* ===== The causeway, and the landing site ===== */
            b('bn_lookout', 38, 128, 2, 2, 'The Watcher\'s Seat', ['A tall stone chair, facing everything. The seat is worn into two smooth hollows. One of them is where the tea goes.']);
            sign(42, 135, ['"THE SILENT CITY: follow the lamps." Under it, very small: "PLEASE KNOCK. WE LIKE KNOCKING."']); each([[44, 129], [55, 129], [66, 131], [76, 133], [86, 133], [97, 130]], 'bp_lamp');
            sign(33, 124, ['"THE GLOWING GROUND: north-west, and along the south. EXTRACTORS ONLY." "ICE: north-east. Help yourself. Please."']);
            pen.deposit('exotic', 'exotic', 8, [[12, 107], [28, 106], [31, 113], [25, 122], [13, 122]], { rich: 0.2 }); pen.deposit('exotic', 'exotic', 7, [[14, 143], [54, 143], [54, 151], [16, 152]], { rich: 0.25 });
            pen.scatter('icecrystal', 9, [[38, 107], [58, 107], [58, 120], [44, 121], [38, 117]], { gap: 1 });
            pen.scatter('exotic', 16, [[60, 142], [140, 140], [184, 134], [160, 150], [84, 153]], { gap: 2 }); pen.scatter('exotic', 14, [[8, 30], [40, 10], [48, 30], [36, 60], [38, 98], [10, 98]], { gap: 2 }); pen.scatter('icecrystal', 8, [[52, 14], [98, 10], [90, 22], [60, 24]], { gap: 1 });

            /* ===== The snowmen ===== */
            var MEN = ['bp_snowman_tall', 'bp_snowman_small', 'bp_snowman_lean', 'bp_snowman_hat', 'bp_snowman_pair'];
            for (y = 142; y <= 151; y += 3) for (x = 69; x <= 93; x += 3) if (!(x === 81 && y === 151) && pen.free(x + (y % 2), y, 1, 1, '.') && (x * 7 + y * 5) % 11) put(MEN, x + (y % 2), y);
            lore('bp_snowman_small', 81, 139, 'snowmen', 'The snowmen', ['Rows and rows of snowmen: one a year, a birthday each. The ones at the back have worn down to a carrot and a good attitude.', 'The newest is wearing a helmet, made out of a colander. It\'s you.']);

            /* ===== The Long Rest ===== */
            b('bn_hotel', 116, 131, 4, 2, 'The Long Rest', ['The Long Rest. "ROOMS: 40. VACANCIES: ASK. THE QUIET ONES GO FIRST."']);
            [[112, 137], [115, 137], [118, 137], [121, 137], [124, 137], [112, 141], [115, 141], [121, 141], [124, 141], [112, 145], [118, 145], [121, 145], [124, 145]].forEach(function (p, i) { put(['bp_grave_tall', 'bp_grave_low'][i % 2], p[0], p[1]); });
            look('bp_grave_tall', 118, 141, [1, 1], ['A headstone with a little brass door number, and a card: "PLEASE MAKE UP THIS ROOM". The mason has carved a chocolate on the pillow.']); each([[110, 134], [127, 136], [127, 143]], TREE); put('bp_lamp', 122, 131);

            /* ===== The wedding ===== */
            lore('bp_feast', 146, 141, 'feast', 'The top table', ['The top table. There are names on little cards. The soup is standing up by itself, spoon and all.', 'There\'s a card for "PLUS ONE". Everybody is looking at you, in an encouraging way.'], { fp: [4, 1] }); look('bp_cake', 151, 141, [1, 1], ['A wedding cake, three tiers. A slice has been cut, and is still thinking about falling over.']);
            look('bp_arch', 153, 131, [2, 1], ['An arch of frozen roses. If you stand under it, you feel, for a moment, that somebody is about to cry in a nice way.']); look('bp_goat', 157, 140, [1, 1], ['The goat from page six. It has heard the speech, and has notes.']);
            [[143, 145], [148, 146], [153, 145]].forEach(function (p) { put('bp_scones', p[0], p[1], { fp: [2, 1] }); });
            home('bn_honey', 161, 139, { front: 3, sides: 'lr', path: 'd', name: 'Honeymoon Cottage', lines: ['Honeymoon Cottage. The step has never been stepped on. There is a lamp in the window, and a note on the door: "NOT YET".'], flowers: ['fl_bRose', 'fl_bRose'] }); each([[140, 141], [158, 146], [168, 141], [150, 130]], TREE); each([[140, 133], [157, 134], [172, 129]], 'bp_lamp');

            /* ===== The sea ===== */
            b('bn_light', 192, 126, 2, 3, 'The lighthouse', ['The lighthouse. The lamp goes round, and touches the ship, the city and you, in that order.']); look('bp_buoy', 177, 79, [1, 1], ['A buoy, marking the channel. It is doing it beautifully.']); each([[185, 94], [180, 46]], 'bp_buoy');
            lore('bp_ship', 186, 58, 'persevere', 'The Persevere', ['The Persevere, due in on the evening tide. She is twenty minutes from the jetty, and has been since it happened.', 'The crew are lined up along the rail. They\'ve been waving for so long that they\'ve worked out a rota.'], { fp: [6, 1], reward: { ice: 40 } });
            put('bp_whale', 186, 86, { fp: [5, 2], kind: 'rug' }); lore('bp_hole', 191, 88, 'whale', 'A hole in the ice', ['Somebody\'s fishing hole. You look down. A long way below, something very large is looking up.', 'It is a whale. It winks. It takes about a minute.'], { fp: [2, 1] });
            put('bp_bucket', 181, 66, { lines: ['A spare bucket. The label says "ICE (GOOD)". There is another label, crossed out: "ICE (BETTER?)".'] }); put('bp_boat', 175, 96, { fp: [2, 1] }); each([[172, 70], [178, 70], [184, 73]], 'bp_lamp');
            pen.scatter('icecrystal', 16, [[176, 24], [203, 40], [202, 100], [184, 112], [174, 90]], { on: ':', gap: 2 }); pen.scatter('bp_floe', 26, [[174, 26], [204, 30], [205, 104], [186, 114], [172, 92]], { on: ':', gap: 1 }); sign(169, 74, ['"THE JETTY. MIND THE EDGE." There isn\'t one any more. "MIND THE IDEA OF THE EDGE."']);
            lore('wreck', 186, 104, 'wreck', 'A frozen wreck', ['The frozen wreck of a ship. Not one of ours. Not one of anyone\'s you know.', 'The Watcher says it was like that when it got here. The keeper has it in the log as "NOT MINE".'], { fp: [2, 1] });

            /* ===== The Glass Wood ===== */
            b('bn_end', 15, 61, 3, 3, 'The End House', ['The End House. The map on the wall stops at the edge of the paper. The house carries on for another two feet, and looks pleased about it.']);
            b('bn_door', 31, 86, 1, 1, 'The door', ['A yellow door, with a cat flap, standing in the wood by itself. The mat says "WELCOME". It isn\'t clear to which side.']); each([[29, 86], [33, 86]], 'bp_column');
            put('bp_well', 20, 39, { fp: [2, 1], kind: 'passage', label: 'Look down', id: 'well', to: { x: 189, y: 17 }, lines: ['An old well, deep in the wood. There\'s a warm draught coming up it. There is nowhere on this world that a warm draught should be coming from.', 'You get in the bucket. It goes down for a very long time, and then along for a bit.'] });
            sign(27, 66, ['"THE END HOUSE: on. THE OLD WELL: up. A DOOR: down." "THE GLASS WOOD: you will have noticed."']); put('bp_telescope', 12, 66, { lines: ['The cartographer\'s telescope, pointed off the edge. On the eyepiece: "NOTHING PAST HERE. (CHECKED.)"'] });
            each([[90, 13], [156, 13]], 'bp_bench', { fp: [2, 1] });

            /* ===== The north ===== */
            lore('bp_organ', 64, 11, 'organ', 'The Organ', ['A waterfall that stopped: a hundred pipes of ice, from the top of the cliff to the bottom. When the wind gets up, it plays.', 'It only knows the one chord. It has had time to get it right.'], { fp: [5, 1], reward: { ice: 30 } });
            b('bn_weather', 129, 13, 3, 2, 'The Weather House', ['The Weather House. On the door, a thousand years of forecasts, all saying "COLD". Under the first one, in tiny letters: "sorry".']); put('bp_gauge', 134, 14, { lines: ['A rain gauge. It is waiting for some rain, with an air of having been let down before.'] });
            lore('bp_orrery', 160, 15, 'orrery', 'The orrery', ['A brass model of the sky, with a crank. You turn it. Barnard\'s Star goes round, the planets go round, and something ticks.', 'There\'s a very small yellow star, right at the edge, on a bit of wire. Somebody has tied a ribbon to it.']); put('bp_telescope', 163, 14, { lines: ['A telescope, pointed at the small yellow star. "THEY SEEM NICE", says the notebook beside it.'] });
            sign(101, 17, ['"THE ORGAN: west. THE WEATHER HOUSE and THE ORRERY: east. THE WEATHER: everywhere."']);

            /* ===== The one warm place ===== */
            lore('bp_spring', 189, 13, 'spring', 'The spring', ['It never stopped. It only stopped coming up.', 'The water is as warm as a bath. You could tell them. You think about the clock, and all that tea. Then you decide it can wait until four.'], { fp: [2, 1], reward: { exotic: 15 } });
            look('bp_green', 193, 15, [1, 1], ['A flower, in a pot. It\'s the only green thing for six light years. The pot says "FOR LATER", in a child\'s writing.']); put('bp_steps', 185, 14, { fp: [2, 1], kind: 'passage', label: 'Back up the well', to: { x: 21, y: 41 } }); cache(194, 18); each([[187, 17], [191, 10], [186, 11]], 'fl_bRose', { pass: true });

            each([[44, 26], [70, 26], [148, 24], [198, 96], [10, 86], [64, 150], [170, 144], [196, 44]], 'chest', { kind: 'cache', loot: LOOT });
            // The wood, thick in the west and thin everywhere else; then what passes for undergrowth
            var WOOD = [[8, 30], [22, 14], [42, 12], [50, 28], [40, 44], [37, 66], [36, 98], [10, 98], [6, 64]];
            pen.scatter(TREE, 120, WOOD, { gap: 1 }); pen.scatter('bp_bush', 50, WOOD, { gap: 1 }); pen.scatter(TREE, 26, [[134, 104], [166, 96], [172, 118], [140, 128], [120, 122]], { gap: 1 }); pen.scatter(TREE, 14, [[140, 24], [172, 24], [168, 60], [160, 50]], { gap: 1 }); pen.scatter(TREE, 14, [[62, 104], [82, 116], [92, 124], [66, 126]], { gap: 1 });
            var all = [[4, 4], [207, 4], [207, 156], [4, 156]], SITE = [10, 104, 61, 154]; pen.scatter(['bp_frond0', 'bp_frond1', 'bp_frond2', 'bp_frond0', 'fl_bBlue'], 620, all, { gap: 0, pass: true, not: SITE }); pen.scatter('bp_stones', 40, all, { gap: 1, not: SITE }); pen.scatter('bp_floe', 16, all, { gap: 1, not: SITE }); pen.scatter(['bp_column', 'bp_bush'], 12, [[60, 24], [148, 22], [164, 60], [150, 118], [60, 118], [46, 70]], { gap: 1 });
        },

        /* ---------- Inside the Assembly Rooms ---------- */
        rooms: { ballroom: { name: 'The Assembly Rooms', W: 19, H: 13, seed: 9, spawn: { x: 9, y: 11 }, sheets: ['barnard', 'rooms'],
            art: { floor: ['#4a3f86', '#6a60a8', '#776db6', '#8f86cc'], wall: ['#7f8fd0', '#97a6e2', '#5f6db4'], band: ['#4a3a80', '#6b55a2', '#9880c8'], trim: '#e6b458', cut: '#b4c0ec', kind: 'tiles', tiles: true },
            look: { room: true, floor: 'platform', wall: 'pub', sky: '#0d0f2c', dust: 'none', dim: 0.2, lights: [{ x: 9.5, y: 6.5, r: 6, color: 'rgba(255,226,150,A)', a: 0.45 }, { x: 2, y: 4, r: 3, color: 'rgba(255,226,150,A)', a: 0.5 }, { x: 17, y: 4, r: 3, color: 'rgba(255,226,150,A)', a: 0.5 }] },
            props: [
                { x: 2, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' }, { x: 6, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' }, { x: 11, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' }, { x: 15, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' },
                { x: 5, y: 9, footprint: [9, 1], kind: 'rug', sprite: 'bp_dancefloor' },
                { x: 9, y: 2, kind: 'flavour', sprite: 'bp_music', label: 'Listen', lines: ['A gramophone, playing a waltz. One beat in every three is missing. The dancers step over the gap, holding up their hems.'] },
                { x: 1, y: 3, kind: 'deco', sprite: 'bp_candles' }, { x: 17, y: 3, kind: 'deco', sprite: 'bp_candles' }, { x: 1, y: 11, kind: 'deco', sprite: 'bp_candles' }, { x: 17, y: 11, kind: 'deco', sprite: 'bp_candles' },
                { x: 2, y: 11, kind: 'flavour', sprite: 'bp_coats', label: 'Look', lines: ['The overflow coat stand. There has never been an overflow. There is one glove on it, to show willing.'] },
                { x: 1, y: 6, footprint: [2, 1], kind: 'flavour', sprite: 'bp_chairs', label: 'Sit out', lines: ['Three little gold chairs. You sit this one out. So does the chair next to you, by the feel of it.'] }, { x: 16, y: 6, footprint: [2, 1], kind: 'deco', sprite: 'bp_chairs' },
                { x: 9, y: 12, kind: 'way', id: 'ballDoor', sprite: 'nDoor', label: 'Go out', to: { map: 'barnard', x: 121, y: 71 } }
            ] } },
        indoors: [{ house: 'The Assembly Rooms', map: 'ballroom', out: [121, 70], door: [9, 11], middle: [9, 7], spots: [[7, 6], [8, 6], [11, 6], [12, 6], [6, 8], [7, 8], [12, 8], [13, 8], [9, 5], [10, 5], [9, 9], [10, 9], [4, 5], [15, 9]] }],

        /* ---------- Who lives here, and how they spend what they've got instead of days ---------- */
        // They don't sleep. They settle: they go home, dim their lights and stay very still, and call it a night
        day: { length: 420, starts: 15.92, dark: 0.45 }, late: [20, 5],
        pub: { house: 'The Assembly Rooms', open: [17, 2], room: 14 },
        words: { toWork: 'on the way to be in the middle of something', sleep: 'going home to settle', eat: 'off to sit with a scone', home: 'heading home, through the front door, out of politeness', toPub: 'off to the dance', pub: 'dancing, very slowly', see: 'drifting towards ', stroll: 'drifting' },
        snores: ['You knock. The lights inside dim a little further, in a marked manner.', 'You knock. Somebody says "...we are settled...", in the voice of somebody who very nearly was.', 'Your knock goes round the house, looks in all the rooms and comes back to you.', 'You knock. Nothing. Then, from low down, on the other side of the door: "...is it four yet?..."'],
        // Once the cold came nobody was hungry again. They go and sit with the food, for the company
        food: [{ at: 'The Five To Four', from: 9, to: 19 }, { at: 'The bakery', from: 6, to: 16 }, { at: 'wedding', from: 10, to: 23 }],
        places: {
            square: [104, 75], townsteps: [95, 65], stage: [86, 71], ballsteps: [121, 71], market: [112, 83], ring: [94, 72], bridge: [104, 91], canalN: [96, 53], canalS: [96, 91], canalW: [76, 78], canalE: [131, 67], wharf: [114, 88], tramstop: [97, 97], playground: [91, 47],
            row: [112, 35], gatehouse: [104, 118], yard: [66, 63], endhouse: [17, 63], orchard: [34, 60], den: [89, 46], rest: [120, 134], snowmen: [80, 140], wedding: [148, 143], meadow: [154, 137], goat: [156, 138], jetty: [180, 71], shore: [176, 74], iceN: [184, 38], iceMid: [183, 78], whale: [189, 90], organ: [67, 14], gauges: [133, 16], site: [40, 133]
        },
        people: {
            /* ---------- Three with parts in the story: what they say is in data/voices.js ---------- */
            // (without a `home` here they never leave the spot, which is the point of a Watcher. They live in the Watcher's Seat, beside it)
            watcher: { post: [38, 131], look: 'watcher' },
            dancer: { post: [118, 71], name: 'A dancer', quests: ['musicBox'], look: 'b_dancer', home: 'The Assembly Rooms', up: 9, to: 2, work: [10, 18], job: 'counting under the breath', at: ['post'], likes: ['ring', 'stage'], pub: 1, 'with': ['sc_aldous'],
                night: '...the evening ones are the best. You cannot see whose feet are missing...' },
            mason: { post: [108, 75], name: 'A mason', quests: ['fountainIce'], look: 'b_mason', home: 'The Mason\'s Yard', up: 6, to: 0, work: [7, 18], job: 'measuring twice', at: ['post'], likes: ['yard', 'gatehouse'], pub: 0.75, 'with': ['sc_digger'],
                night: '...I tap the walls on my way home. They like to know that somebody is checking...' },

            /* ---------- In the middle of a dance ---------- */
            sc_aldous: { post: [123, 72], name: 'Aldous', look: 'b_aldous', home: 'Number 2, Lamp Row', up: 8, to: 1, work: [17, 24], job: 'holding the coats', at: ['ballsteps'], likes: ['ring', 'row'], pub: 1, 'with': ['dancer'],
                wants: 'To learn the dance. Has two left feet and, now, no feet.',
                says: ['...one, two, three... no, that was a wall. I went through it. It counts...', '...they have asked me to stand at the edge and hold the coats. There are no coats. I hold them very well...', '...somebody FETCHED one. Gave me a ticket for it, and everything. No, I gave them the ticket. I was so nervous...', '...I did it. The whole dance. Everyone had gone home. But the coats saw...'],
                night: '...the wine-coloured one is mine. I check it in every evening. I have never once lost it...' },

            /* ---------- In the middle of a meeting ---------- */
            sc_mayor: { post: [95, 65], name: 'The last mayor', look: 'b_mayor', home: 'The Town Hall', up: 8, to: 0, work: [9, 17], job: 'in the chair', at: ['The Town Hall', 'townsteps'], likes: ['square', 'The Five To Four'], pub: 0.65, 'with': ['sc_taxman'],
                wants: 'To close the final council meeting. Nobody seconded the motion.',
                says: ['...the meeting is still open, technically. Nobody seconded the motion to close it. Then we froze...', '...there is one item left on the agenda. "Draughts." I feel we could have taken it earlier...', '...I did ask the statue. She has pointed at the door for a thousand years. The clerk says that a point is not a second...', '...will you second it? You will? Then I declare this meeting... oh. Now what do I do on Tuesdays?...'],
                night: '...I have adjourned for the evening. I had to put it to a vote. It was close...' },
            sc_taxman: { post: [110, 65], name: 'A tax inspector', look: 'b_taxman', home: 'The Counting House', up: 7, to: 20, work: [8, 18], job: 'collecting what is owed', at: ['The Counting House', 'market', 'The bakery', 'stage'], likes: ['square'], pub: 0.15, shy: 0.4, 'with': ['sc_baker'],
                wants: 'To collect what is owed. Has the receipts.',
                says: ['...death, and taxes. They told me I would only have to do the one...', '...the baker owes me four coins. We have both agreed that it is awkward...', '...I have worked out the interest. He now owes me the moon. We have not got a moon. I have made a note...', '...I tore up the ledger. It went straight through my hands. But I MADE THE GESTURE...'],
                night: '...I do my own accounts after dark. I owe myself an apology. I have sent a reminder...' },
            sc_clockmaker: { post: [107, 65], name: 'The clockmaker', look: 'b_clockmaker', home: 'The Clock Tower', up: 5, to: 0, work: [6, 18], job: 'looking at a very small screw', at: ['The Clock Tower', 'square'], likes: ['market', 'canalN'], pub: 0.65, shy: 0.3, 'with': ['sc_schoolma'],
                wants: 'For it to be four o\'clock. Has been able to do it for eight hundred years and is afraid of who might leave.',
                says: ['...it is not broken. I would like to be very clear about that. It is resting on five to...', '...I mended it in the second century. One push, and it goes. I have told nobody. I am telling you because you have a kind helmet...', '...if it strikes four, tea is over, you see. And people do go home, after tea...', '...I gave it the push. One minute. It is four minutes to. Nobody left. The mayor asked if there was any more jam...', '...I shall do another minute when we are ready. There is no rush. That is the whole point of a clock with me in it...'],
                night: '...hear that? No. That is good work, that is...' },

            /* ---------- In the middle of a wedding ---------- */
            sc_bride: { post: [148, 143], name: 'A bride', look: 'b_bride', home: 'Honeymoon Cottage', up: 8, to: 0, work: [11, 18], job: 'at her own wedding', at: ['wedding'], likes: ['meadow', 'shore'], pub: 1, 'with': ['sc_groom', 'sc_bestman'],
                wants: 'To get to the end of the best man\'s speech, and for her husband to come back with the ice.',
                says: ['...it was a beautiful wedding. We are still at it. The best man is on page four...', '...my husband popped out for some ice. I do see the funny side...', '...he has just said, "But seriously, though." It has been two hundred years...', '...he sat down. He SAT DOWN. We cut the cake. We could not lift the knife. We did not mind...', '...I have not been inside the cottage yet. One is meant to be carried. I can wait. I have the shoes for it...'],
                night: '...I leave a lamp in the window. He never could find anything, bless him. He proposed to my aunt first...' },
            sc_groom: { post: [184, 78], name: 'The groom', look: 'b_groom', home: 'Honeymoon Cottage', up: 6, to: 0, work: [7, 18], job: 'on his way back with the ice', at: ['iceN', 'iceMid', 'shore', 'jetty'], likes: ['whale'], pub: 0.75, 'with': ['sc_bride'],
                wants: 'To get back to the wedding without anybody mentioning how long he has been.',
                says: ['...I only went out for a bucket of ice. I was spoilt for choice...', '...is she cross? Do not say. Is there a face? What sort of face?...', '...I thought I would bring something back, to say sorry. I found a nicer piece. Then I found a nicer piece than that...', '...I went back. I said, "Sorry I am late." She said, "You are just in time, he is about to do the goat." I have never loved anybody so much...', '...they have asked for more ice now. I shall be five minutes...'],
                night: '...I can see the lamp from here. I just stand and look at it. Then I remember I am meant to be walking...' },
            sc_bestman: { post: [146, 143], name: 'The best man', look: 'b_bestman', home: 'The Guest House', up: 9, to: 1, work: [11, 18], job: 'finding his place in the speech', at: ['wedding'], likes: ['meadow', 'goat'], pub: 1, 'with': ['sc_bride'],
                wants: 'To land the joke on page six.',
                says: ['...it all pays off on page six. You will see. There is a goat...', '...I lost my place in the four hundredth year. I have been making it up. I think they are enjoying it...', '...I have been practising the pause. You must leave a good long pause before a goat...', '...the goat went down very well. Somebody\'s jaw came off...'],
                night: '...I met the goat, you know. The real one. It did not care for the material...' },

            /* ---------- In the middle of a day's work ---------- */
            sc_baker: { post: [93, 86], name: 'A baker', look: 'b_baker', home: 'The bakery', up: 3, to: 0, work: [4, 16], job: 'not opening the oven', at: ['The bakery'], likes: ['market', 'canalS'], pub: 0.8, 'with': ['sc_taxman', 'sc_sweeper'],
                wants: 'To find out whether the loaf is done. It has been in for a thousand years.',
                says: ['...I put a loaf in just before the cold. I have not liked to open the door. You mustn\'t, or it sinks...', '...it smells done. We do not smell. But if we did...', '...the smoke has stopped coming out of the chimney. It has not gone anywhere. It has just stopped...', '...I looked. It had sunk. A thousand years, and it had sunk. ...It was perfect, actually. I only said that because I wept...'],
                night: '...I should be up in an hour, to start the next batch. I say that, and then I remember about the oven...' },
            sc_watchman: { post: [106, 119], name: 'A nightwatchman', look: 'b_watchman', home: 'The Watch House', up: 18, to: 10, work: [19, 8], job: 'saying that all is well', at: ['gatehouse', 'square', 'canalW', 'canalE', 'market', 'row'], likes: ['ring'], pub: 0.2, 'with': ['sc_clockmaker'],
                wants: 'For it to be somebody else\'s shift.',
                says: ['...all is well. It is eleven o\'clock. It has been eleven o\'clock for ages...', '...the tower says it is five to four. I have reported it. I reported it to me...', '...I heard a noise! It was you. Thank you. I had begun to think I was only decorative...', '...halt, who goes there? Nobody. Halt, who STAYS there? All of us. You see, that is the trouble...'],
                night: '...this is it. The busy period...' },
            sc_conductor: { post: [97, 97], name: 'The tram conductor', look: 'b_conductor', home: 'The number 9 tram', up: 5, to: 0, work: [6, 18], job: 'apologising for the delay', at: ['tramstop'], likes: ['canalS', 'The Five To Four'], pub: 0.7, 'with': ['sc_ferryman'],
                wants: 'For the number 9 to leave. Is not allowed to say that it won\'t.',
                says: ['...we apologise for the late running of this service. This is due to a red signal. And there being no more electricity...', '...three passengers. Lovely people. One of them asked me, in the sixth century, if it might be quicker to walk...', '...I have punched every ticket in the city. Then I punched the holes...', '...we MOVED. I felt it. Two inches. It was the ice, settling. But I rang the bell, and they all said "ooh"...', '...the next stop is this stop. Please mind the gap. I am very proud of the gap...'],
                night: '...last tram. It is also the first tram. We are a very efficient service, if you look at it like that...' },
            sc_ferryman: { post: [114, 88], name: 'A ferryman', look: 'b_ferryman', home: 'The Patience', up: 6, to: 0, work: [7, 18], job: 'waiting for a thaw', at: ['wharf', 'canalE'], likes: ['canalS', 'shore'], pub: 0.85, 'with': ['sc_conductor', 'sc_keeper'],
                wants: 'To row somebody across, just once, before they walk past him.',
                says: ['...across the water, is it? One coin. No, no, sit down. You will want to sit down...', '...people walk alongside. We chat. I am rowing as hard as I can, and they are always very nice about it...', '...the tram man and I had a race. We called it a draw. It was not even close to being a race...', '...a little girl sat in the boat all afternoon. She said, "Are we there?" I looked round. I said, "Do you know, I think we are."...', '...best way to travel. You meet people. You keep on meeting them...'],
                night: '...I put the lantern on the bow, so nobody bumps into us. She is not so nimble as she looks...' },
            sc_sweeper: { post: [113, 47], name: 'The snow sweeper', look: 'b_sweeper', home: 'The broom cupboard', up: 4, to: 0, work: [5, 14], job: 'moving Margaret', at: ['canalN', 'market', 'square', 'row', 'canalS'], likes: ['The bakery'], pub: 0.75, 'with': ['sc_baker'],
                wants: 'To finish. There is one pile of snow, and it always has to be somewhere.',
                says: ['...it has not snowed for nine hundred years, you know. It is too cold for it. This is all the same snow...', '...so there is only the one pile. I move it up the street in spring, and back down in autumn. I call it Margaret...', '...they said, "Sweep it out of the gate." I got as far as the gate. She looked so small, against all that...', '...I have put a flag in her. She is not a mess now. She is an attraction...'],
                night: '...I just came to see that she was all right. She is fine. She has got somebody\'s hat on...' },
            sc_photographer: { post: [104, 79], name: 'The photographer', look: 'b_photographer', home: 'The studio', up: 8, to: 0, work: [9, 17], job: 'asking everyone to hold still', at: ['bridge', 'square', 'meadow'], likes: ['ring', 'orchard'], pub: 0.85, 'with': ['sc_critic'],
                wants: 'To take one picture with everybody in it and nobody blinking.',
                says: ['...hold still, please. ...That was meant for the pigeons. The rest of you took it very personally...', '...it is a long exposure. I took the cap off just before the cold. It should be ready any century now...', '...I developed it! Whole city, sharp as anything. And right in the middle, a blur. Somebody MOVED...', '...it was me. I had run round to be in it. I have hung it up. It is my favourite one of us...'],
                night: '...the light has gone. It went to a very good home. I have it in a drawer...' },
            sc_digger: { post: [119, 134], name: 'A gravedigger', look: 'b_digger', home: 'The Long Rest', up: 7, to: 0, work: [8, 18], job: 'turning down the beds', at: ['rest', 'The Long Rest'], likes: ['snowmen', 'yard'], pub: 0.8, 'with': ['mason'],
                wants: 'Work.',
                says: ['...it has been a very quiet thousand years, in my line...', '...I dug one, just to keep my hand in. Somebody came and sat in it. She said it was restful. Now there is a list...', '...they leave little notes. "Lovely and quiet." "Would lie down again." I have had to have them framed...', '...I run a hotel now, I suppose. All ground floor...'],
                night: '...hush. We are full tonight. Somebody has asked for an extra blanket of snow...' },
            sc_keeper: { post: [190, 128], name: 'A lighthouse keeper', look: 'b_keeper', home: 'The lighthouse', up: 14, to: 6, work: [16, 5], job: 'keeping the light', at: ['The lighthouse', 'shore'], likes: ['wharf', 'jetty'], pub: 0.25, shy: 0.4, 'with': ['sc_ferryman'],
                wants: 'To know if a ship ever came. The sea froze.',
                says: ['...I kept the light for the ships. Then there was no sea. I keep it for the snow. It is very grateful, in its way...', '...the Persevere is out there, stuck fast. She has been twenty minutes away since the day it happened. I wave. They wave...', '...a ship did come, once. It came DOWN. You got out of it...', '...I have written you in the log. "One ship. Safe." I had only ever written the date...'],
                night: '...you see how it goes round? It looks at everybody once. I think that is why they like it...' },

            /* ---------- In the middle of a lesson, and a game ---------- */
            sc_schoolma: { post: [92, 45], name: 'The schoolmistress', look: 'b_schoolma', home: 'The schoolhouse', up: 6, to: 0, work: [8, 16], job: 'looking everywhere but there', at: ['playground', 'The schoolhouse', 'orchard'], likes: ['canalN', 'The Five To Four'], pub: 0.65, 'with': ['sc_clockmaker', 'sc_mother'],
                wants: 'For the child to win. Has known where they are since the first afternoon.',
                says: ['...one absent. I write it down every morning. Do not look at the snow house, please. Look at me...', '...of course I know. There is a flag on it. But they came last in everything that year, you see. Everything...', '...so I say, "Well, I give UP," in a loud voice, by the railings. And there is this little giggle. It would keep anybody going...', '...they came in for registration. "Present," they said. I had to go and clean the blackboard. It was clean...', '...they want to go again. Of course they do. I have closed my eyes, and I am counting by sevens. It takes longer...'],
                night: '...I walk past last thing, and say, "I wonder where that clever child is." Then I put a blanket down, by accident...' },
            sc_child: { post: [89, 46], name: 'A child', look: 'b_child', home: 'Mother\'s house', up: 7, to: 20, work: [8, 18], job: 'hiding. You never saw them', at: ['den'], likes: ['snowmen', 'orchard'], pub: 0, 'with': ['sc_schoolma', 'sc_cat'],
                wants: 'To be found. Won hide-and-seek and nobody came.',
                says: ['...shh. I am hiding. I have the best place. Nobody has found me for a thousand years...', '...I make a snowman on my birthday. One each. I am not showing off, but I am winning birthdays...', '...do you think they have stopped looking? You can tell me. I am nearly eight...', '...YOU found me! ...Good. Good. Now it is your turn. I will count to a million. I have been practising...'],
                night: '...a blanket turned up. That happens here. I think it is a good place for blankets...' },
            sc_twin: { post: [110, 36], name: 'A twin', look: 'b_twin', home: 'Mother\'s house', up: 7, to: 20, work: [9, 16], job: 'being one of the twins', at: ['row', 'playground', 'wharf'], likes: ['snowmen', 'market'], pub: 0.1, 'with': ['sc_mother'],
                wants: 'To work out which twin is which.',
                says: ['...I am the older one. Or that is my sister. We had ribbons, but they faded...', '...we asked Mother. She said, "Oh, you are BOTH the older one." Mother is very tired...', '...we tried standing back to back, to see who was taller. I won. So did I...', '...we have decided to take turns. Today I am me. I am enjoying it more than I expected...'],
                night: '...my sister has gone to bed for both of us. It is my turn to be out...' },
            sc_mother: { post: [107, 48], name: 'Mother', look: 'b_mother', home: 'Mother\'s house', up: 5, to: 0, work: [9, 17], job: 'having five minutes', at: ['row', 'market', 'The Five To Four'], likes: ['canalW', 'rest'], pub: 0.9, 'with': ['sc_schoolma', 'sc_twin'],
                wants: 'Five minutes to herself. Got a thousand years, all at once, with the children in.',
                says: ['...I sat down at five to four. I said, "I am just having five minutes." I have never been so taken at my word...', '...two girls and a small one. The small one is playing out. It is a good long game, so I have not interfered...', '...I know perfectly well which twin is which. I told them once. They cried. They had each been hoping to be the other...', '...I had a bed at the Long Rest for a night. Lovely. Nobody said "Mum" once. I came home early...', '...four more minutes. I have decided to make them last...'],
                night: '...all in, all accounted for. That was the small one, laughing in the snow house. I count that as in...' },

            /* ---------- In the middle of a performance ---------- */
            sc_singer: { post: [86, 71], name: 'An opera singer', look: 'b_singer', home: 'The Opera House', up: 10, to: 1, work: [12, 18], job: 'holding the note', at: ['The Opera House', 'stage'], likes: ['organ', 'ring'], pub: 0.95, 'with': ['sc_critic'],
                wants: 'To hold the high note until somebody claps.',
                says: ['...aaaaaaa... sorry. I am still on the last note. I cannot stop until they clap, it would be unprofessional...', '...do you know what a thousand years does to the diaphragm? Nothing. I have not got one. It is all technique...', '...I went up to the Organ, for the pitch. It is a quarter-tone flat. I have written to the waterfall...', '...somebody clapped! It was two icicles. I bowed. I bowed for an hour...'],
                night: '...I do it more softly after ten. There are families...' },
            sc_critic: { post: [89, 81], name: 'A critic', look: 'b_critic', home: 'The critic\'s rooms', up: 10, to: 1, work: [11, 18], job: 'reviewing the weather', at: ['stage', 'square', 'organ'], likes: ['The Five To Four', 'bridge'], pub: 0.7, shy: 0.6, 'with': ['sc_singer'],
                wants: 'To enjoy something, privately.',
                says: ['...I saw the end of the world. Two stars. It dragged in the middle...', '...I am told the afterlife is subtle. I found it thin...', '...she has been on that note since my first notebook. I have forty shelves of them now. They all say "still going"...', '...the dancers. Last night. When the music came. ...I have nothing prepared. I simply liked it. Do not print that...'],
                night: '...I stand here because of the acoustics. The dance is over there, yes. I had not noticed. It is very well lit...' },
            sc_forecaster: { post: [131, 16], name: 'A weather forecaster', look: 'b_forecaster', home: 'The Weather House', up: 5, to: 0, work: [6, 16], job: 'reading the gauges, and saying sorry to them', at: ['gauges', 'square'], likes: ['organ', 'The Five To Four'], pub: 0.7, 'with': ['sc_photographer'],
                wants: 'To apologise.',
                says: ['..."mild," I said. "Mild, with sunny spells." I would like it known that I had a cold that day...', '...they were very nice about it. That is what stings...', '...I moved up the hill, to be nearer the weather. We have not spoken...', '...tomorrow: cold. You see? You see? Every day since. I have never been wrong again...'],
                night: '...clear skies overnight. I did not predict it. I just happened to look up. It is much less worrying like that...' },
            sc_cartographer: { post: [17, 63], name: 'A cartographer', look: 'b_cartographer', home: 'The End House', up: 7, to: 21, work: [8, 18], job: 'surveying a wall, from inside it', at: ['endhouse', 'orchard', 'canalW'], likes: ['bridge', 'organ'], pub: 0.25, shy: 0.4, 'with': ['sc_photographer'],
                wants: 'To redraw the map now that everyone walks through walls.',
                says: ['...there are no dead ends now. It has taken all the skill out of it...', '...I have drawn a new map. It is a blank page, with "yes" on it...', '...I live at the edge. I had to. I had already printed "Nothing Past Here", and it looked rude not to stand by it...', '...a man asked me the way, and I said, "Through." I have never been so satisfied with an answer...'],
                night: '...I draw the stars in at night. They are the only ones who stay where I put them...' },
            sc_cat: { post: [32, 88], name: 'A cat', look: 'b_cat', home: 'The door', up: 6, to: 20, work: [8, 19], job: 'by the door', at: ['post'], likes: ['den', 'wharf'], pub: 0, shy: 0.7, 'with': ['sc_child'],
                wants: 'To be let through a door it could simply walk through.',
                says: ['...miaow. It is sitting beside a door. There is no wall. There has been no wall for centuries. It would like you to open the door...', '...you open the door. The ghost cat looks at it. The ghost cat looks at you. The ghost cat does not go through...', '...you shut the door. At once, there is a miaow from the other side of it...', '...it sits on your foot. You cannot feel it. You do not move for some time...'],
                night: '...it is on the wrong side of the door again. Both sides are the wrong side. It has checked...' }
        },
        // Three with parts in the story say most of theirs in data/voices.js
        voices: {
            watcher: { says: ['...I have seen every sunset there has ever been. The one in the year nine was the best. Nobody mentioned it at the time...', '...once, for a whole century, I had something in my eye...', '...I invented a game. You guess which mountain will fall over first. I have been winning for a million years. It is not much of a game, with one...',
                '...the city waves, some evenings. I had been waving back for four hundred years before I found out that it was a flag...', '...a ghost brought me a scarf. I do not feel the cold. I have not taken it off...', '...yesterday, I blinked. On purpose. The universe was still there. It had not even noticed. I felt so light...', '...it is your turn, by the way. In the mountain game. No hurry. We have until it happens...'] },
            dancer: { says: ['...we dance again. Slowly. Aldous is counting out loud...', '...there was a step at the end. You went up on your toes, and then... It has been on the tip of my foot for a thousand years...', '...the last step! It was a bow! You were meant to say thank you! We had all been standing there, waiting for the end...', '...we do the bow first now, in case we run out of time again. Then the dance. Then another bow. It is mostly bowing...'] },
            mason: { says: ['...the fountain flows. It is very relaxing. I now need the lavatory. I have not needed it for a thousand years...', '...I am carving a bench. For sitting on. We go straight through, but it is nice to be asked...', '...somebody complained that the bench is cold. SOMEBODY SAT ON IT. I have never been so happy...', '...I have begun a statue of whoever it was. I did not get a look at the face. But I have got the sitting exactly right...'] }
        },

        /* ---------- What it sounds like ---------- */
        sound: {
            beds: { gale: 0.16, deep: 0.22 }, calls: { glass: [2, 0.35] }, steps: { ':': 'glide', c: 'stone', s: 'stone', d: 'ice', '.': 'ice', g: 'grass', w: 'wood' }, voice: 'whisper',
            near: [
                { at: [66, 11], far: 26, beds: { organ: 0.9 } }, { at: [86, 69], far: 9, beds: { note: 0.5 } }, { at: [121, 69], far: 11, hours: [17, 2], calls: { waltz: [14, 0.7] } },
                { at: [186, 74], far: 34, calls: { groan: [3, 0.7] } }, { at: [178, 72], far: 12, calls: { rigging: [5, 0.6] } }, { at: [92, 97], far: 8, calls: { tramBell: [1.5, 0.6] } }, { at: [189, 13], far: 9, beds: { stream: 0.5 }, calls: { gurgle: [14, 0.6], bird: [3, 0.7] } }, { at: [22, 60], far: 30, calls: { glass: [9, 0.6] } }
            ],
            make: {
                beds: {
                    // The wind in a hundred pipes of ice: it only knows the one chord
                    organ: function (k, o) { [98, 146.8, 196, 246.9, 293.7].forEach(function (h, i) { var g = k.gain(0.05 / (1 + i * 0.4), o); k.tone('triangle', h, g); k.tone('sine', h * 1.004, g); k.sway(g.gain, 0.05 + i * 0.023, 0.035 / (1 + i * 0.4)); }); k.hiss('pink', k.filter('bandpass', 900, 1.4, k.gain(0.05, o))); },
                    // She can't stop until they clap
                    note: function (k, o) { var g = k.gain(0.03, o), t = k.tone('sine', 880, g); k.sway(t.frequency, 5.2, 9); k.sway(g.gain, 0.13, 0.01); k.tone('sine', 1760, k.gain(0.12, g)); }
                },
                calls: {
                    whisper: function (k, t, v, o, who) { k.voice(t, v * 0.12, k.filter('highpass', 500, 0.4, o), 150 + (who === undefined ? Math.random() : who) * 170, 0.9, k.rnd(3, 7) | 0); for (var i = 0; i < 4; i++) k.puff('white', 'bandpass', k.rnd(2400, 4800), 1.4, t + i * 0.16, 0.05, 0.12, v * 0.035, o); },
                    waltz: function (k, t, v, o) { var c = [[220, 277, 330], [247, 294, 370], [196, 247, 294]][Math.random() * 3 | 0]; k.ping('sine', c[0], c[0], t, 0.02, 1, v * 0.06, o); k.ping('triangle', c[2] * 2, c[2] * 2, t + 0.95, 0.01, 0.7, v * 0.03, o); },
                    groan: function (k, t, v, o) { k.ping('sine', k.rnd(90, 130), k.rnd(38, 55), t, 0.25, 1.6, v * 0.16, o); k.ping('sine', k.rnd(700, 1300), 210, t + 0.1, 0.01, 0.5, v * 0.03, o); },
                    tramBell: function (k, t, v, o) { [0, 0.26].forEach(function (d) { k.ping('sine', 1175, 1175, t + d, 0.003, 0.7, v * 0.05, o); k.ping('sine', 2960, 2960, t + d, 0.003, 0.25, v * 0.02, o); }); }
                },
                // Smooth ice: a tap, and a little slide
                steps: { glide: function (k, t, p, o) { k.ping('sine', 520 * p, 300, t, 0.002, 0.04, 0.09, o); k.puff('white', 'bandpass', 3000 * p, 1.2, t + 0.02, 0.05, 0.16, 0.05, o); k.puff('pink', 'bandpass', 900 * p, 1, t, 0.004, 0.05, 0.14, o); } }
            }
        }
    });
}(SC));
