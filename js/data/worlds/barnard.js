/*
 * The Silent City, on Barnard's World. The plan in words is docs/worlds/barnard.md; how to draw one is docs/WORLDS.md.
 *
 * THE COLD came at five to four one afternoon, a thousand years ago, in the middle of everything. Everybody
 * stayed, on the grounds that they were in the middle of something. So each of them still is: a dance, a
 * speech, a loaf, a game of hide-and-seek. Nobody thinks of themselves as a ghost. They think it's nearly four.
 *
 * They were a tall, light people who built upwards out of the ice and then hung their homes from it, so it's all pods
 * on dark spines, and you go in through a slit of light. What's Earthly is what they wear and carry. That's the joke.
 *
 * It's a canal town. In the middle is the Empty Square, on an island; round that a ring of canal (frozen, so you can walk
 * on it), a quay, and homes shoulder to shoulder all the way round it. Lanes and gardens behind, and what's left of a
 * fence. The Long Water runs away east to the frozen sea. `:` is ice.
 * THE LANDING SITE is far off in the south-west, down the causeway. Machines go there and nowhere else.
 */
(function (SC) {
    'use strict';

    var X = 104, Y = 72;                // the middle of the city
    // Round it, this many tiles each way: rounder than a square, squarer than a circle, so there's room for a town in it
    function oval(rx, ry) { var p = []; for (var i = 0; i < 72; i++) { var a = i * Math.PI / 36, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 2.8) + Math.pow(Math.abs(s), 2.8), -1 / 2.8); p.push([X + 0.5 + rx * c * k, Y + 0.5 + ry * s * k]); } return p; }

    SC.world('barnard', {
        W: 212, H: 160, seed: 6161, civ: 'barnard',
        spawn: [34, 132], lander: [34, 130],
        keep: [[62, 0, 211, 159], [0, 0, 61, 104]], keepText: 'Not out here. The city has only just got settled. Machines go at the landing site',
        names: [{ x: 34, y: 130, name: 'Landing Site' }, { x: 104, y: 72, name: 'The Empty Square' }, { x: 104, y: 47, name: 'Lamp Row' }, { x: 122, y: 136, name: 'The Long Rest' }, { x: 152, y: 134, name: 'The Wedding Meadow' }, { x: 188, y: 74, name: 'The Frozen Sea' }, { x: 22, y: 62, name: 'The Glass Wood' }, { x: 66, y: 12, name: 'The Organ' }, { x: 130, y: 14, name: 'The Weather House' }],
        air: { air: [214, 221, 250], night: [128, 138, 212], lamps: 0.8 },
        art: {
            ground: ['#a3b2e2', '#b8c5ec', '#c9d4f3', '#f2f6ff'], cracks: '#93a4da',
            sand: ['#6b9bd2', '#86b7e4', '#97c6ec', '#dcf4fd'],                              // the ice
            kind: 'splash', squareKind: 'splash', pave: ['#5560b0', '#6974c4', '#7480d0', '#7f8cda', '#98a6ea'], square: ['#716cbc', '#928edc', '#a19de6', '#afabef', '#cfcbfb'], dirt: ['#8293cb', '#95a5d8', '#a1b0e0', '#c3cff2'],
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
            // The town's own ground, then the island, the canal round it, and a quay round that
            pen.area('c', oval(24, 20), 0, '.'); pen.area(':', oval(21.5, 17.5), 0, 'c'); pen.area('c', oval(17, 13), 0, ':');
            pen.rect(':', 126, 81, 174, 84, '.c'); pen.rect('c', 126, 79, 134, 80, '.'); pen.rect('c', 126, 85, 134, 85, '.');     // the Long Water, out to the sea
            pen.area('s', oval(8, 5.4), 0, 'c');
            // Four bridges, and the streets they lead to: paved as far as the terraces, trodden snow after that
            pen.rect('c', 103, 53, 105, 60, ':'); pen.rect('c', 103, 85, 105, 93, ':.'); pen.rect('c', 80, 72, 88, 74, ':.'); pen.rect('c', 120, 72, 129, 74, ':.');
            pen.rect('c', 103, 46, 105, 52, '.'); pen.rect('c', 103, 94, 105, 98, '.');
            pen.rect('d', 104, 29, 105, 45, '.'); pen.rect('d', 104, 99, 105, 116, '.'); pen.rect('d', 57, 72, 79, 73, '.'); pen.rect('d', 130, 72, 168, 73, '.');
            pen.line('d', [[75, 62], [79, 56], [84, 50], [90, 47], [97, 47], [111, 47], [118, 47], [124, 50], [129, 55], [134, 61]], 2, '.');        // Lamp Row
            pen.line('d', [[81, 40], [90, 40], [118, 40], [127, 41]], 2, '.'); pen.line('d', [[81, 40], [80, 47], [82, 52]], 2, '.'); pen.line('d', [[127, 41], [128, 48], [127, 53]], 2, '.');        // Top Lane
            pen.line('d', [[75, 62], [74, 73], [75, 84], [79, 92], [86, 97], [96, 98], [113, 98], [121, 95], [127, 90], [130, 87]], 2, '.');            // Back Lane, round the west side and the south
            pen.line('d', [[134, 61], [137, 67], [137, 80]], 2, '.'); pen.line('d', [[137, 85], [136, 91], [128, 99], [121, 105], [104, 106], [90, 105], [81, 101], [76, 93]], 2, '.');       // East Lane, and Tram Lane
            pen.rect('c', 136, 80, 138, 85, ':.'); pen.rect('c', 148, 80, 150, 85, ':.'); pen.line('d', [[149, 74], [149, 80]], 2, '.');
            pen.rect('w', 83, 77, 85, 78, ':'); pen.rect('w', 113, 88, 114, 89, ':'); pen.rect('w', 123, 63, 125, 64, ':');                                       // landing stages
            pen.rect('w', 167, 71, 183, 72);                                                   // the jetty
            // Ways out
            pen.line('d', [[104, 116], [102, 128], [90, 136], [76, 137], [62, 133], [50, 131], [36, 134]], 3, '.');
            pen.line('d', [[102, 131], [112, 134], [126, 133], [140, 135], [152, 136], [164, 134], [178, 128], [191, 128]], 2, '.');
            pen.line('d', [[104, 30], [104, 15], [116, 15], [130, 16], [142, 14], [152, 17], [160, 17]], 2, '.'); pen.line('d', [[103, 16], [90, 15], [76, 16], [66, 15]], 2, '.');
            pen.line('d', [[58, 73], [44, 72], [32, 70], [24, 64], [18, 63]], 2, '.'); pen.line('d', [[31, 70], [32, 82], [31, 88]], 2, '.'); pen.line('d', [[24, 64], [23, 52], [21, 41]], 2, '.');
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

            // Somewhere people live, or work: a spine with pods hung from it. w: how many tiles of it there are
            function row(n, x, y, name, line) { b('bh_t' + n, x, y, [3, 4, 5, 6, 3, 4, 5, 3, 4, 6, 5, 4, 3, 4, 5, 6, 3, 4, 5, 4, 5, 4, 3, 6, 4, 5, 4, 5, 4, 3][n], 2, name, [line]); }
            function shop(n, x, y, name, line) { b('bh_s' + n, x, y, 3, 2, name, [line]); }
            function lone(n, x, y, name, line, o) { home('bh_l' + n, x, y, Object.assign({ path: 'd', front: 3, sides: 'lr', name: name, lines: [line], flowers: [['fl_bRose', 'fl_bBlue'], ['fl_bLilac', 'fl_bRose'], ['fl_bBlue', 'fl_bLilac']][n % 3] }, o)); }

            /* ===== The Empty Square, and the island it's on ===== */
            put('bp_fountain', 102, 73, { fp: [4, 2], kind: 'lore', id: 'plaza', name: 'The Empty Square', lines: ['A great fountain, frozen in the middle of a splash. It has been about to come down since five to four.', 'Around its rim, carved names. The Watcher\'s is the last. There is a small space after it, dusted clean.'] });
            b('bh_hall', 92, 65, 6, 3, 'The Town Hall', ['The Town Hall. Three bells, one above the other, so that everything said in it goes round three times. There is a motion on the table. The table has a mark.']);
            b('bh_drop', 99, 65, 2, 2, 'The Slow Drop', ['The city\'s clock. One drop, on its way down. When it lands, it will be four o\'clock. It has been five minutes off for a thousand years.']);
            put('bh_echoes', 102, 65, { fp: [5, 3], tall: true, kind: 'lore', id: 'palace', name: 'The Hall of Echoes', lines: ['A vast shell, full of frozen light.', 'If you stand very still, you can hear a thousand voices, very faintly, still talking. One of them is saying, "Is that somebody outside?"'] });
            b('bh_counting', 108, 65, 3, 3, 'The Counting House', ['The Counting House. It is shut up tight, to stop the numbers getting out. A plaque: "EVERYTHING ADDS UP, IN THE END".']);
            row(12, 112, 65, 'Numbers 1 and 2, the Square', 'Somebody meant to go and see what the noise was. Their slippers are waiting outside, facing the right way.');
            row(26, 88, 66, 'Numbers 3 to 5, the Square', 'Thirty-one teaspoons, on a cushion. The card says "COMPLETE". You get the feeling that it took a while to say so.'); row(27, 115, 66, 'Numbers 6 to 9, the Square', 'They can hear the Hall of Echoes from here. A card, facing it: "THE THIRD ONE IS OFF KEY".');
            put('bh_assembly', 115, 71, { fp: [5, 3], tall: true, kind: 'way', id: 'assembly', label: 'Go in', to: { map: 'ballroom' }, name: 'The Assembly Rooms' });
            b('bh_opera', 89, 71, 5, 3, 'The Opera House', ['The Opera House. Tonight: the last night of the season. It has been the last night for some time. A note, very high and very faint, is getting out through the seams.']);
            b('bh_critic', 89, 78, 2, 2, 'The critic\'s rooms', ['A pod hung as far from the Opera House as it will go, and turned to face away. There\'s a small hole in the back, for the opera glasses.']);
            row(16, 92, 77, 'Numbers 1 and 2, Opera Lane', 'Sheet music, all over the floor, and a note to next door: "I CAN HEAR YOU HUMMING. PLEASE CARRY ON."');
            shop(3, 113, 77, 'The hat shop', 'A hat shop. They are shells, for the heads they used to have, and one bowler. "LAST FEW DAYS", says the card. It was right, in its way.'); row(4, 117, 77, 'Numbers 1 and 2, Dance Lane', 'A row of dancing shoes, worn through at the toes. All left ones. Aldous has been borrowing.');
            [[97, 77, 0], [100, 77, 1], [106, 77, 2], [109, 77, 3]].forEach(function (s) { look('bp_stall_' + ['within', 'icicles', 'coins', 'lanterns'][s[2]], s[0], s[1], [3, 1], [SC.data.stalls.barnard[s[2]]], 'Browse'); });
            shop(6, 91, 81, 'The button shop', 'A shop for buttons, and only buttons. A notice: "WE DO NOT SELL ZIPS. WE HAVE SEEN WHERE THAT LEADS."');
            b('bh_bakery', 94, 82, 3, 2, 'The bakery', ['The bakery. Even the steam froze: four puffs and a wisp. A card says "FRESH TODAY". It is not specific about which.']);
            b('bh_tea', 97, 82, 3, 2, 'The Five To Four', ['The Five To Four, a tea room. It was called something else before. There are scones out. Nobody has gone first.']);
            shop(2, 100, 82, 'The bookshop', 'A bookshop. Everything on the shelves is face down, open at the good bit.');
            b('bh_studio', 106, 82, 3, 2, 'The studio', ['The studio. One round eye, and a row of portraits: everyone perfectly still, looking as if they had been told it would only take a moment.']);
            shop(0, 109, 82, 'The lamp shop', 'A shop for light, by the drop. None of it has got any shorter since the afternoon it was lit. They have had no repeat business at all.');
            shop(5, 112, 82, 'The soap shop', 'A soap shop. The bubbles have been there since it happened. Nobody has the heart to dust.');
            row(22, 115, 81, 'Numbers 3 and 4, Dance Lane', 'Somebody was having a quiet afternoon in. It was a complete success.');
            look('bp_statue', 97, 73, [1, 1], ['The Founder, pointing out to sea. "HERE," she is supposed to have said, "BUT ROUNDER."']); each([[98, 70], [109, 74]], 'bp_bench', { fp: [2, 1] }); each([[97, 68], [111, 68], [96, 76], [112, 75], [102, 79], [106, 79], [88, 75], [120, 75]], 'bp_lamp');
            put('bp_notice', 107, 67, { label: 'Read', lines: ['The city notices. "THE 4 O\'CLOCK CONCERT WILL BEGIN AT 4 O\'CLOCK." "LOST: ONE BALL, RED. (CHILD KNOWS WHERE IT IS. CHILD IS BUSY.)" "MEETING STILL ON."'] });
            look('bp_piano', 94, 74, [2, 1], ['Something like a piano, left out for the concert. You touch one pipe. Somewhere inside, a very small icicle says "tink".']); put('bp_camera', 103, 79, { lines: ['A camera on three legs, with its eye open. A card: "PLEASE DO NOT WALK IN FRONT. OR, IF YOU HAVE STARTED, PLEASE DO NOT STOP."'] });
            put('bp_coats', 120, 70, { lines: ['A coat stand, waiting for more coats. It has three. They are holding hands, at the cuffs.'] });
            look('bp_scones', 98, 84, [2, 1], ['A table for two. Two scones, two cups, and two people who have each said "after you" for a very long time.']); put('bp_post', 102, 84, { lines: ['A letter pod. The next collection is at four o\'clock. It is very full, and very hopeful.'] });
            look('bp_barrels', 110, 84, [2, 1], ['Three gourds of cider, frozen solid. Somebody has carved a slice out of one, and put a cocktail stick in it.']); put('bp_parcel', 95, 84, { lines: ['Two parcels. One is marked "THIS WAY UP", and one is marked "ANY WAY, REALLY".'] });
            look('bp_blocks', 96, 61, [2, 1], ['Some spare bits of Town Hall. There was going to be a fourth bell. It was minuted.']); put('bp_sledge', 110, 61, { fp: [2, 1], lines: ['A sledge, loaded up behind the Counting House. The label says "CARRIED FORWARD".'] });

            /* ===== On the ice ===== */
            put('bh_barge', 108, 88, { fp: [4, 1], tall: true, kind: 'flavour', name: 'The Patience', label: 'Look', lines: ['The Patience, a barge, moored to the ice, by the ice, in case of ice. There is a geranium on the bow. It is also ice.'] });
            [[92, 86, 'A small boat. Someone has knitted it a cover, for the winter. It has been a long winter. It has been let out twice.'], [96, 58, 'A boat with "FOR SALE, ONE CAREFUL OWNER" on the side. The careful owner is still sitting in it, being careful.'], [122, 78, 'A boat called Not Yet.'], [84, 66, 'A boat, with a fishing line over the side. The line goes down one inch.'], [141, 83, 'A rowing boat, stopped halfway across. Its oar is still in mid-air, on the principle of the thing.'], [158, 82, 'A boat that nearly made it to the sea. There\'s a flag on it, for effort.']].forEach(function (p) { put('bp_boat', p[0], p[1], { fp: [2, 1], lines: [p[2]] }); });
            each([[86, 81], [112, 57], [131, 83], [153, 83]], 'bp_buoy'); put('bp_sledge', 98, 88, { fp: [2, 1], lines: ['A shopping sledge, parked on the canal with a ticket on it. "NO WAITING." The whole city is in breach of that.'] }); put('bp_sledge', 118, 59, { fp: [2, 1], lines: ['A sledge with a cushion on it, and a rope. Nobody has pulled it for a while. It is a very patient cushion.'] });

            /* ===== The north bank: North Quay, Lamp Row behind it, and Top Lane behind that ===== */
            row(5, 82, 56, 'Numbers 1 to 3, North Quay', 'Three pods on one stalk. They share a wash day, a doormat, and an opinion about the pods with the good view.');
            row(7, 86, 54, 'Numbers 4 and 5, North Quay', 'The good view. Every thin place has a cushion under it, and every cushion has a dent.'); row(10, 89, 52, 'Numbers 6 to 9, North Quay', 'A birdcage, hung outside with its way in open. The bird is on top of it, thinking it over.');
            row(0, 94, 52, 'Numbers 10 and 11, North Quay', 'Number 11 hangs too high to step into, so there is a string of light to go up by. Its mat is at the bottom. The mat says "ALMOST".'); row(3, 97, 52, 'Numbers 12 to 16, North Quay', 'Number 14 is a jigsaw of the city, finished apart from the people. They are all in the box, talking.');
            row(9, 106, 52, 'Numbers 17 to 21, North Quay', 'All five have put the bins out. All five are watching, to see whose goes first.'); row(1, 112, 52, 'Numbers 22 to 24, North Quay', 'Twelve jars of jam in a row, labelled by mood.');
            row(2, 116, 53, 'Numbers 25 to 28, North Quay', 'Skates, in four sizes, hung up by their laces. The smallest pair still has the price on.'); row(11, 121, 55, 'Numbers 29 to 31, North Quay', 'A row of medals, all for falling over on the canal. They must have given marks for style.');
            // Lamp Row
            b('bh_school', 91, 45, 5, 2, 'The schoolhouse', ['The schoolhouse. On the wall, in frost: today\'s date, a sum, and "ONE ABSENT". The sum is right.']); pen.hedgerow(83, 46, 83, 46); pen.hedgerow(84, 42, 90, 42); pen.hedgerow(84, 42, 84, 45);
            put('bp_den', 86, 44, { fp: [2, 1], lines: ['A small house made of snow, with a light on top. Somebody inside is holding their breath, quite loudly.', 'You decide you haven\'t seen it.'] }); put('bp_hopscotch', 89, 45, { kind: 'rug' });
            b('bh_guest', 97, 45, 5, 2, 'The Guest House', ['The Guest House, sign of the goat. "WEDDING PARTIES WELCOME", says the card. "CHECKOUT IS AT 10. WE MEAN IT. WE DON\'T MIND."']);
            b('bh_mother', 107, 45, 4, 2, 'Mother\'s house', ['One pod with two small ones growing out of it, and a very deep dent in the comfy side.']); b('bh_broom', 111, 45, 2, 2, 'The broom cupboard', ['The broom cupboard. One room. There is a bed in it, hung up, and eleven brooms in the other bed.']);
            b('bh_aldous', 113, 45, 3, 2, 'Number 2, Lamp Row', ['A pod that hangs slightly to the left. There are chalk footprints under it, for practising. They are all left ones.']); shop(1, 116, 45, 'The frost florist', 'Frost flowers, in pots. "NEEDS NO WATER. PLEASE. NO WATER." The underlining is quite upset.');
            row(17, 119, 46, 'Numbers 4 to 6, Lamp Row', 'A cello, outside, wearing a scarf. Somebody was worried about it.');
            // Top Lane: a pod each, and a garden each, fenced all round
            [[10, 83, 'Number 1, Top Lane', 'The shopping list is written on the outside, in the frost. "Eggs. Milk. Patience."'], [1, 87, 'Number 2, Top Lane', 'A bowl on the wheel, half made, leaning slightly towards whoever was talking.'], [14, 91, 'Number 3, Top Lane', 'A bell on a string, and a note: "RING". It is either an instruction or a description.'], [8, 95, 'Number 4, Top Lane', 'Two seats, two books, and two bookmarks which have never been needed.'], [5, 99, 'Number 5, Top Lane', 'They were in the middle of moving in. Or out. The sofa is halfway, and looks tired.'],
                [6, 107, 'Number 6, Top Lane', 'A telescope, for looking at the ship. A smaller telescope beside it, for the cat.'], [7, 111, 'Number 7, Top Lane', 'A blancmange, on a plate. It is the only thing in the city that was already doing this.'], [2, 115, 'Number 8, Top Lane', 'One round light, and a shadow in it, looking for something it put somewhere safe.'], [13, 119, 'Number 9, Top Lane', 'A light left on, in case. It doesn\'t say in case of what. In case of you, possibly.'], [4, 123, 'Number 10, Top Lane', 'The numbers ran out just before this one. It painted on its own. It has been round twice since, to check that it\'s still there.']].forEach(function (h) { lone(h[0], h[1], 35, h[2], h[3]); });
            b('bh_tower', 78, 44, 2, 2, 'The north lookout', ['An old lookout. It was all neck. The view was marvellous, and nobody could think of anything to do about it.']); b('bh_ruin', 131, 47, 3, 1, 'The Old Baths', ['What\'s left of the old baths. The spring used to come through here, hot. There is still a sign: "NO RUNNING".']);
            sign(101, 47, ['"LAMP ROW: this way, and also that way." "TOP LANE and THE ORGAN: up." "THE SQUARE: down, over the ice."']);

            /* ===== The west bank, where things get made ===== */
            row(13, 77, 62, 'Numbers 1 to 3, West Bank', 'A kettle, just about to whistle. You find that you are holding your breath.'); row(18, 76, 67, 'Numbers 4 to 7, West Bank', 'Somebody at Number 6 was on the way out. You can see the bulge. It has nearly got its hat straight.');
            row(20, 76, 71, 'Numbers 8 to 11, West Bank', 'They have painted their way in eleven times. You can see all eleven at the edge, like a very thin rainbow.'); row(6, 77, 78, 'Numbers 12 to 15, West Bank', 'A pie, hung out to cool. It has.');
            row(21, 78, 83, 'Numbers 16 to 18, West Bank', 'Nets, in bundles. They are for ice. They have never caught any, but it has never got away, either.'); row(19, 82, 88, 'Numbers 19 to 21, West Bank', 'A model of the Persevere in a bottle. A model of the bottle in a smaller bottle. It goes on for a while.');
            b('bh_mason', 66, 68, 4, 2, 'The Mason\'s Yard', ['The Mason\'s Yard. A half-finished statue is waiting patiently for its other arm.']); each([[63, 67], [63, 70], [71, 68]], 'bp_blocks', { fp: [2, 1] }); pen.hedgerow(61, 64, 61, 71); pen.hedgerow(62, 64, 72, 64); put('bp_sledge', 66, 70, { fp: [2, 1], lines: ['The mason\'s sledge. "ONE FOUNTAIN, SPARE." It turns out to be mostly corners.'] });
            lone(9, 67, 59, 'Kiln Cottage', 'A kiln, lit. The pots are not done yet. They have been told to take their time, and they have rather run with it.', { gate: 'e' }); lone(3, 68, 78, 'Number 1, Rope Lane', 'A great deal of rope, coiled. One end says "START". Nobody has ever come forward about the other.', { gate: 'e' }); lone(12, 69, 85, 'Number 2, Rope Lane', 'One boot, on a scraper. The other one got away.', { gate: 'e' }); lone(0, 63, 80, 'Gate Cottage', 'Frozen washing, waving. You wave back. It would be odd not to, by now.', { gate: 's' });

            /* ===== The east bank, and the Long Water ===== */
            row(8, 125, 59, 'Numbers 1 to 3, East Bank', 'One wide pod, belonging to a family of tall thin people. They had it from an aunt.'); row(24, 128, 63, 'Numbers 4 to 6, East Bank', 'Two lots of sheet ice, and a label: "DOUBLE GLAZING".'); row(15, 129, 68, 'Numbers 7 to 11, East Bank', 'Four coats on four hooks, and a fifth hook with a carrot on it. The snowman must be out.');
            row(14, 129, 78, 'Numbers 12 to 15, East Bank', 'Number 13 has a sign: "THERE IS NO NUMBER 13". They were superstitious, and it was a Friday.');
            lone(11, 140, 67, 'The harbour office', 'The harbour office. The arrivals list says: "THE PERSEVERE: ON TIME." Nobody has the heart to go up the string.'); lone(15, 144, 67, 'Number 1, Harbour Lane', 'A place is laid for dinner. There\'s one for you, too. No: for somebody your size.'); lone(2, 140, 77, 'Number 2, Harbour Lane', 'A line of very small socks, frozen at a slant. It was blowing a bit, then.', { gate: 'w' }); b('bh_ruin', 144, 58, 3, 1, 'The fish market', ['The fish market, or its ribs. "FRESH", says the card. "FROZEN" has been added underneath, in the interests of accuracy.']);
            lone(4, 138, 93, 'Lock Cottage', 'The lock keeper\'s. He kept the lock. It\'s hung up where everybody can see it, polished.', { gate: 'w' });

            /* ===== The south bank: Back Lane, then Tram Lane, then the gate ===== */
            put('bh_tram', 97, 97, { fp: [6, 1], tall: true, kind: 'flavour', name: 'The number 9 tram', label: 'Look', lines: ['The number 9, hanging at the stop with its lights on. Three passengers look out at you, and one of them tuts.'] });
            put('bp_stop', 102, 99, { label: 'Read', lines: ['Tram stop. "NUMBER 9: EVERY 10 MINUTES." Someone has added up how many that is, on the back, and then stopped.'] });
            row(8, 93, 96, 'Numbers 1 to 3, Back Lane', 'Pigeon holes, all the way up. One has a pigeon in it, sorting.'); row(25, 88, 95, 'Numbers 4 to 7, Back Lane', 'The clocks here all say something different. The clockmaker visits on Sundays, and holds their hands.'); row(4, 85, 93, 'Numbers 8 and 9, Back Lane', 'A small hatch has been worn in the side, about the size of a scone.');
            row(15, 106, 96, 'Numbers 10 to 14, Back Lane', 'A clockwork mouse, halfway through a somersault. It has been halfway for longer than your country has existed.'); shop(4, 112, 96, 'The skate shop', 'A skate shop. "SHARPENING WHILE YOU WAIT." Three of them are still waiting. They say it is very good.'); row(17, 115, 94, 'Numbers 15 to 17, Back Lane', 'The letter pod is at ankle height. Somebody short was in charge of the plans.');
            row(16, 119, 92, 'Numbers 18 and 19, Back Lane', 'There\'s one umbrella gone from the stand, and an IOU. The forecast had said "mild".'); row(21, 122, 89, 'Numbers 20 to 22, Back Lane', 'A sampler, in cross-stitch: "HOME IS WHERE YOU WERE".');
            row(23, 96, 104, 'Numbers 1 to 5, Tram Lane', '"THREE MINUTES FROM THE TRAM", say the particulars. The tram, for its part, is three minutes from nowhere.'); row(5, 92, 103, 'Numbers 6 to 8, Tram Lane', 'A game of cards, face down. All three of them are bluffing. All three of them are sure that the other two aren\'t.'); row(14, 87, 102, 'Numbers 9 to 12, Tram Lane', 'A ladder, a pot of paint, and a very neat edge that stops halfway round.');
            shop(1, 107, 104, 'The sweet shop', 'Sweets on stalks, right up to the top. The lemon ones are at the back, where nobody has to talk about them.'); row(11, 110, 104, 'Numbers 13 to 15, Tram Lane', 'A dog basket. No dog. A very long lead, going round the corner.'); row(20, 114, 102, 'Numbers 16 to 19, Tram Lane', 'Somebody has shovelled the path. It must have been ready for visitors for quite a while.');
            [[13, 85, 109, 'Number 1, South Gate', 'A hat stand, wearing the family. A little card says "BACK IN FIVE MINUTES. (FIVE TO FOUR.)"'], [9, 89, 110, 'Number 2, South Gate', 'Half a snow angel, by the way in. The other half was called in for tea.'], [6, 93, 110, 'Number 3, South Gate', 'A deckchair, set up facing the wall. They like to be surprised by the weather.'], [10, 97, 110, 'Number 4, South Gate', 'A birthday cake, with the candles still going. Somebody took a very big breath, and has not been let off.'],
                [7, 111, 110, 'Number 5, South Gate', 'A pair of knitting needles, and forty yards of scarf. It leaves by the side and goes over the wall.'], [3, 115, 110, 'Number 6, South Gate', 'A game of noughts and crosses on the frost. It is a draw. It is always a draw. They have asked for another look.'], [12, 119, 109, 'Number 7, South Gate', 'A bath, run. A toe, testing it.']].forEach(function (h) { lone(h[0], h[1], h[2], h[3], h[4], { gate: 's', front: 2 }); });
            lone(14, 123, 98, 'Water Cottage', 'Somebody has written on the outside, in the frost: "back soon".', { gate: 'e' });
            b('bh_watch', 107, 111, 2, 2, 'The Watch House', ['The Watch House. All neck, and two big lights to look out of. Chalked underneath: "ALL WELL". Then, in the same hand: "WELL, ALL, ANYWAY".']);
            sign(101, 114, ['"THE SQUARE: straight on. THE TRAM: straight on, then be patient."', '"LANDING SITE: back down the causeway." The paint is new. Somebody was expecting you, a little.']);
            [31, 116].forEach(function (y) { put('bp_gate', 102, y, { fp: [6, 1], holes: ['103,' + y, '104,' + y, '105,' + y, '106,' + y], tall: true }); }); each([[58, 70], [58, 75], [152, 70], [152, 75]], 'bp_column');

            /* ===== What's lying about: washing on the quays, and lamps ===== */
            [[83, 60], [90, 54], [115, 55], [92, 91], [118, 88], [126, 66], [81, 81], [99, 55]].forEach(function (p) { if (pen.free(p[0], p[1], 3, 1)) put('bp_wash', p[0], p[1], { fp: [3, 1] }); });
            [[96, 92], [111, 92], [86, 57], [108, 54], [126, 76], [81, 69]].forEach(function (p) { if (pen.free(p[0], p[1], 2, 1)) put('bp_bench', p[0], p[1], { fp: [2, 1] }); });
            [[23, 19, 26], [16.2, 12.2, 14]].forEach(function (q) { var o = oval(q[0], q[1]); for (var i = 1; i < 72; i += 72 / q[2]) { var p = o[Math.round(i) % 72], x = Math.floor(p[0]), y = Math.floor(p[1]); if (!(q[0] < 20 && y > 78) && pen.free(x - 1, y - 1, 3, 1) && pen.free(x - 1, y, 3, 1, 'c') && pen.free(x - 1, y + 1, 3, 1)) put('bp_lamp', x, y); } });
            each([[102, 34], [107, 42], [102, 109], [107, 107], [60, 71], [73, 71], [140, 71], [148, 71], [159, 71], [82, 48], [106, 39], [126, 39], [92, 100], [118, 98], [133, 91], [72, 76], [139, 88]], 'bp_lamp');
            each([[80, 59], [73, 66], [73, 82], [90, 99], [117, 100], [126, 95], [135, 65], [104, 27], [87, 48], [124, 47], [146, 75], [134, 88]], ['bp_barrels', 'bp_parcel'], { fp: [2, 1] });
            // The wall: more gaps than wall
            var last = null, wall = 0; for (var i = 0; i < 720; i++) { var a = i * Math.PI / 360, x = Math.round(X + 46 * Math.cos(a)), y = Math.round(Y + 44 * Math.sin(a)), gap = Math.floor(i / 13) % 5; if (gap > 2 || (last && Math.abs(last[0] - x) < 2 && last[1] === y)) continue; if (!pen.free(x, y, 2, 1, '.') || Math.abs(x - 104) < 5 || (y < 34 && Math.abs(x - 104) < 24) || Math.abs(y - 72) < 4) continue; put(gap === 2 && i % 13 > 9 ? 'bp_wallend' : 'bp_wall', x, y, { fp: [2, 1] }); last = [x, y]; wall++; }
            pen.scatter(TREE, 70, oval(47, 45), { gap: 1 }); pen.scatter('bp_bush', 50, oval(47, 45), { gap: 1 }); pen.scatter(['fl_bRose', 'fl_bLilac', 'fl_bBlue', 'bp_frond1'], 120, oval(46, 44), { gap: 0, pass: true });

            /* ===== The causeway, and the landing site ===== */
            b('bh_lookout', 38, 128, 2, 2, 'The Watcher\'s Seat', ['A tall seat, facing everything. The seat is worn into two smooth hollows. One of them is where the tea goes.']);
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
            b('bh_rest', 116, 131, 5, 2, 'The Long Rest', ['The Long Rest. "ROOMS: 40. VACANCIES: ASK. THE QUIET ONES GO FIRST."']);
            [[112, 137], [115, 137], [118, 137], [121, 137], [124, 137], [112, 141], [115, 141], [121, 141], [124, 141], [112, 145], [118, 145], [121, 145], [124, 145]].forEach(function (p, i) { put(['bp_grave_tall', 'bp_grave_low'][i % 2], p[0], p[1]); });
            look('bp_grave_tall', 118, 141, [1, 1], ['A headstone with a little brass room number, and a card: "PLEASE MAKE UP THIS ROOM". The mason has carved a chocolate on the pillow.']); each([[110, 134], [127, 136], [127, 143]], TREE); put('bp_lamp', 123, 131);

            /* ===== The wedding ===== */
            lore('bp_feast', 146, 141, 'feast', 'The top table', ['The top table. There are names on little cards. The soup is standing up by itself, spoon and all.', 'There\'s a card for "PLUS ONE". Everybody is looking at you, in an encouraging way.'], { fp: [4, 1] }); look('bp_cake', 151, 141, [1, 1], ['A wedding cake, three tiers. A slice has been cut, and is still thinking about falling over.']);
            look('bp_arch', 153, 131, [2, 1], ['An arch of frozen roses. If you stand under it, you feel, for a moment, that somebody is about to cry in a nice way.']); look('bp_goat', 157, 140, [1, 1], ['The goat from page six. It has heard the speech, and has notes.']);
            [[143, 145], [148, 146], [153, 145]].forEach(function (p) { put('bp_scones', p[0], p[1], { fp: [2, 1] }); });
            home('bh_honey', 161, 139, { front: 3, sides: 'lr', path: 'd', name: 'Honeymoon Cottage', lines: ['Honeymoon Cottage. Two pods, not quite touching. There is a lamp lit, and the mat is still rolled up. The note on it says "NOT YET".'], flowers: ['fl_bRose', 'fl_bRose'] }); each([[140, 141], [158, 146], [168, 141], [150, 130]], TREE); each([[140, 133], [157, 134], [172, 129]], 'bp_lamp');

            /* ===== The sea ===== */
            b('bh_light', 192, 126, 2, 3, 'The lighthouse', ['The lighthouse. The lamp goes round, and touches the ship, the city and you, in that order.']); look('bp_buoy', 177, 79, [1, 1], ['A buoy, marking the channel. It is doing it beautifully.']); each([[185, 94], [180, 46]], 'bp_buoy');
            lore('bp_ship', 186, 58, 'persevere', 'The Persevere', ['The Persevere, due in on the evening tide. She is twenty minutes from the jetty, and has been since it happened.', 'The crew are lined up along the rail. They\'ve been waving for so long that they\'ve worked out a rota.'], { fp: [6, 1], reward: { ice: 40 } });
            put('bp_whale', 186, 86, { fp: [5, 2], kind: 'rug' }); lore('bp_hole', 191, 88, 'whale', 'A hole in the ice', ['Somebody\'s fishing hole. You look down. A long way below, something very large is looking up.', 'It is a whale. It winks. It takes about a minute.'], { fp: [2, 1] });
            put('bp_bucket', 181, 66, { lines: ['A spare bucket. The label says "ICE (GOOD)". There is another label, crossed out: "ICE (BETTER?)".'] }); put('bp_boat', 175, 96, { fp: [2, 1] }); each([[172, 70], [178, 70], [184, 73]], 'bp_lamp');
            pen.scatter('icecrystal', 16, [[176, 24], [203, 40], [202, 100], [184, 112], [174, 90]], { on: ':', gap: 2 }); pen.scatter('bp_floe', 26, [[174, 26], [204, 30], [205, 104], [186, 114], [172, 92]], { on: ':', gap: 1 }); sign(169, 74, ['"THE JETTY. MIND THE EDGE." There isn\'t one any more. "MIND THE IDEA OF THE EDGE."']);
            lore('wreck', 186, 104, 'wreck', 'A frozen wreck', ['The frozen wreck of a ship. Not one of ours. Not one of anyone\'s you know.', 'The Watcher says it was like that when it got here. The keeper has it in the log as "NOT MINE".'], { fp: [2, 1] });

            /* ===== The Glass Wood ===== */
            b('bh_end', 15, 61, 3, 3, 'The End House', ['The End House. The map on the wall stops at the edge of the paper. The house hangs over it by another two feet, and looks pleased.']);
            b('bh_door', 31, 86, 1, 1, 'The door', ['A way in, with a cat flap, standing in the wood by itself. The mat says "WELCOME". It isn\'t clear to which side.']); each([[29, 86], [33, 86]], 'bp_column');
            put('bp_well', 20, 39, { fp: [2, 1], kind: 'passage', label: 'Look down', id: 'well', to: { x: 189, y: 17 }, lines: ['An old well, deep in the wood. There\'s a warm draught coming up it. There is nowhere on this world that a warm draught should be coming from.', 'You get in the bucket. It goes down for a very long time, and then along for a bit.'] });
            sign(27, 66, ['"THE END HOUSE: on. THE OLD WELL: up. A DOOR: down." "THE GLASS WOOD: you will have noticed."']); put('bp_telescope', 12, 66, { lines: ['The cartographer\'s telescope, pointed off the edge. On the eyepiece: "NOTHING PAST HERE. (CHECKED.)"'] });
            each([[90, 13], [156, 13]], 'bp_bench', { fp: [2, 1] });

            /* ===== The north ===== */
            lore('bp_organ', 64, 11, 'organ', 'The Organ', ['A waterfall that stopped: a hundred pipes of ice, from the top of the cliff to the bottom. When the wind gets up, it plays.', 'It only knows the one chord. It has had time to get it right.'], { fp: [5, 1], reward: { ice: 30 } });
            b('bh_weather', 129, 13, 3, 2, 'The Weather House', ['The Weather House. All round the way in, a thousand years of forecasts, all saying "COLD". Under the first one, in tiny letters: "sorry".']); put('bp_gauge', 134, 14, { lines: ['A rain gauge. It is waiting for some rain, with an air of having been let down before.'] });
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
            art: { floor: ['#5a4f98', '#6a60a8', '#776db6', '#8278c0', '#978ed2'], wall: ['#7f8fd0', '#97a6e2', '#5f6db4'], band: ['#4a3a80', '#6b55a2', '#9880c8'], trim: '#e6b458', cut: '#b4c0ec', kind: 'splash' },
            look: { room: true, floor: 'platform', wall: 'pub', sky: '#0d0f2c', dust: 'none', dim: 0.2, lights: [{ x: 9.5, y: 6.5, r: 6, color: 'rgba(255,226,150,A)', a: 0.45 }, { x: 2, y: 4, r: 3, color: 'rgba(255,226,150,A)', a: 0.5 }, { x: 17, y: 4, r: 3, color: 'rgba(255,226,150,A)', a: 0.5 }] },
            props: [
                { x: 2, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' }, { x: 6, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' }, { x: 11, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' }, { x: 15, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'bp_ballwindow' },
                { x: 5, y: 9, footprint: [9, 1], kind: 'rug', sprite: 'bp_dancefloor' },
                { x: 9, y: 2, kind: 'flavour', sprite: 'bp_music', label: 'Listen', lines: ['A gramophone, playing a waltz. One beat in every three is missing. The dancers step over the gap, holding up their hems.'] },
                { x: 1, y: 3, kind: 'deco', sprite: 'bp_candles' }, { x: 17, y: 3, kind: 'deco', sprite: 'bp_candles' }, { x: 1, y: 11, kind: 'deco', sprite: 'bp_candles' }, { x: 17, y: 11, kind: 'deco', sprite: 'bp_candles' },
                { x: 2, y: 11, kind: 'flavour', sprite: 'bp_coats', label: 'Look', lines: ['The overflow coat stand. There has never been an overflow. There is one glove on it, to show willing.'] },
                { x: 1, y: 6, footprint: [2, 1], kind: 'flavour', sprite: 'bp_chairs', label: 'Sit out', lines: ['Three little gold chairs. You sit this one out. So does the chair next to you, by the feel of it.'] }, { x: 16, y: 6, footprint: [2, 1], kind: 'deco', sprite: 'bp_chairs' },
                { x: 9, y: 12, kind: 'way', id: 'ballDoor', sprite: 'bp_mouth', label: 'Go out', to: { map: 'barnard', x: 117, y: 73 } }
            ] } },
        indoors: [{ house: 'The Assembly Rooms', map: 'ballroom', out: [117, 72], door: [9, 11], middle: [9, 7], spots: [[7, 6], [8, 6], [11, 6], [12, 6], [6, 8], [7, 8], [12, 8], [13, 8], [9, 5], [10, 5], [9, 9], [10, 9], [4, 5], [15, 9]] }],

        /* ---------- Who lives here, and how they spend what they've got instead of days ---------- */
        // They don't sleep. They settle: they go home, dim their lights and stay very still, and call it a night
        day: { length: 420, starts: 15.92, dark: 0.85 }, late: [20, 5],
        pub: { house: 'The Assembly Rooms', open: [17, 2], room: 14 },
        words: { toWork: 'on the way to be in the middle of something', sleep: 'going home to settle', eat: 'off to sit with a scone', home: 'heading home, by the proper way in, out of politeness', toPub: 'off to the dance', pub: 'dancing, very slowly', see: 'drifting towards ', stroll: 'drifting' },
        snores: ['You knock. The lights inside dim a little further, in a marked manner.', 'You knock. Somebody says "...we are settled...", in the voice of somebody who very nearly was.', 'Your knock goes round the house, looks in all the rooms and comes back to you.', 'You knock. Nothing. Then, from low down, just inside: "...is it four yet?..."'],
        // Once the cold came nobody was hungry again. They go and sit with the food, for the company
        food: [{ at: 'The Five To Four', from: 9, to: 19 }, { at: 'The bakery', from: 6, to: 16 }, { at: 'wedding', from: 10, to: 23 }],
        places: {
            square: [104, 75], townsteps: [95, 66], stage: [91, 73], ballsteps: [117, 73], market: [108, 79], ring: [86, 70], bridge: [104, 87], canalN: [102, 54], canalS: [100, 91], canalW: [82, 71], canalE: [127, 70], wharf: [113, 90], tramstop: [99, 99], playground: [88, 46],
            row: [112, 47], gatehouse: [105, 112], yard: [68, 70], endhouse: [17, 63], orchard: [34, 60], den: [86, 45], rest: [120, 134], snowmen: [80, 140], wedding: [148, 143], meadow: [154, 137], goat: [156, 138], jetty: [180, 71], shore: [176, 74], iceN: [184, 38], iceMid: [183, 78], whale: [189, 90], organ: [67, 14], gauges: [133, 16], site: [40, 133]
        },
        people: {
            /* ---------- Three with parts in the story: what they say is in data/voices.js ---------- */
            // (without a `home` here they never leave the spot, which is the point of a Watcher. They live in the Watcher's Seat, beside it)
            watcher: { post: [38, 131], look: 'watcher' },
            dancer: { post: [116, 73], name: 'A dancer', quests: ['musicBox'], look: 'b_dancer', home: 'The Assembly Rooms', up: 9, to: 2, work: [10, 18], job: 'counting under the breath', at: ['post'], likes: ['ring', 'stage'], pub: 1, 'with': ['sc_aldous'],
                night: '...the evening ones are the best. You cannot see whose feet are missing...' },
            mason: { post: [107, 74], name: 'A mason', quests: ['fountainIce'], look: 'b_mason', home: 'The Mason\'s Yard', up: 6, to: 0, work: [7, 18], job: 'measuring twice', at: ['post'], likes: ['yard', 'gatehouse'], pub: 0.75, 'with': ['sc_digger'],
                night: '...I tap the walls on my way home. They like to know that somebody is checking...' },

            /* ---------- In the middle of a dance ---------- */
            sc_aldous: { post: [120, 73], name: 'Aldous', look: 'b_aldous', home: 'Number 2, Lamp Row', up: 8, to: 1, work: [17, 24], job: 'holding the coats', at: ['ballsteps'], likes: ['ring', 'row'], pub: 1, 'with': ['dancer'],
                wants: 'To learn the dance. Has two left feet and, now, no feet.',
                says: ['...one, two, three... no, that was a wall. I went through it. It counts...', '...they have asked me to stand at the edge and hold the coats. There are no coats. I hold them very well...', '...somebody FETCHED one. Gave me a ticket for it, and everything. No, I gave them the ticket. I was so nervous...', '...I did it. The whole dance. Everyone had gone home. But the coats saw...'],
                night: '...the wine-coloured one is mine. I check it in every evening. I have never once lost it...' },

            /* ---------- In the middle of a meeting ---------- */
            sc_mayor: { post: [95, 66], name: 'The last mayor', look: 'b_mayor', home: 'The Town Hall', up: 8, to: 0, work: [9, 17], job: 'in the chair', at: ['The Town Hall', 'townsteps'], likes: ['square', 'The Five To Four'], pub: 0.65, 'with': ['sc_taxman'],
                wants: 'To close the final council meeting. Nobody seconded the motion.',
                says: ['...the meeting is still open, technically. Nobody seconded the motion to close it. Then we froze...', '...there is one item left on the agenda. "Draughts." I feel we could have taken it earlier...', '...I did ask the statue. She has pointed out of the square for a thousand years. The clerk says that a point is not a second...', '...will you second it? You will? Then I declare this meeting... oh. Now what do I do on Tuesdays?...'],
                night: '...I have adjourned for the evening. I had to put it to a vote. It was close...' },
            sc_taxman: { post: [109, 66], name: 'A tax inspector', look: 'b_taxman', home: 'The Counting House', up: 7, to: 20, work: [8, 18], job: 'collecting what is owed', at: ['The Counting House', 'market', 'The bakery', 'stage'], likes: ['square'], pub: 0.15, shy: 0.4, 'with': ['sc_baker'],
                wants: 'To collect what is owed. Has the receipts.',
                says: ['...death, and taxes. They told me I would only have to do the one...', '...the baker owes me four coins. We have both agreed that it is awkward...', '...I have worked out the interest. He now owes me the moon. We have not got a moon. I have made a note...', '...I tore up the ledger. It went straight through my hands. But I MADE THE GESTURE...'],
                night: '...I do my own accounts after dark. I owe myself an apology. I have sent a reminder...' },
            sc_clockmaker: { post: [100, 66], name: 'The clockmaker', look: 'b_clockmaker', home: 'The Slow Drop', up: 5, to: 0, work: [6, 18], job: 'looking at a very large drip', at: ['The Slow Drop', 'square'], likes: ['market', 'canalN'], pub: 0.65, shy: 0.3, 'with': ['sc_schoolma'],
                wants: 'For it to be four o\'clock. Has been able to do it for eight hundred years and is afraid of who might leave.',
                says: ['...it is not broken. I would like to be very clear about that. It is resting on five to...', '...I mended it in the second century. One flick, and it drops. I have told nobody. I am telling you because you have a kind helmet...', '...if it lands, it is four, and tea is over, you see. And people do go home, after tea...', '...I gave it the flick. It fell one minute. It is four minutes to. Nobody left. The mayor asked if there was any more jam...', '...I shall do another minute when we are ready. There is no rush. That is the whole point of a clock with me under it...'],
                night: '...hear that? No. That is good work, that is...' },

            /* ---------- In the middle of a wedding ---------- */
            sc_bride: { post: [148, 143], name: 'A bride', look: 'b_bride', home: 'Honeymoon Cottage', up: 8, to: 0, work: [11, 18], job: 'at her own wedding', at: ['wedding'], likes: ['meadow', 'shore'], pub: 1, 'with': ['sc_groom', 'sc_bestman'],
                wants: 'To get to the end of the best man\'s speech, and for her husband to come back with the ice.',
                says: ['...it was a beautiful wedding. We are still at it. The best man is on page four...', '...my husband popped out for some ice. I do see the funny side...', '...he has just said, "But seriously, though." It has been two hundred years...', '...he sat down. He SAT DOWN. We cut the cake. We could not lift the knife. We did not mind...', '...I have not been inside the cottage yet. One is meant to be carried. I can wait. I have the shoes for it...'],
                night: '...I leave the lamp lit. He never could find anything, bless him. He proposed to my aunt first...' },
            sc_groom: { post: [184, 78], name: 'The groom', look: 'b_groom', home: 'Honeymoon Cottage', up: 6, to: 0, work: [7, 18], job: 'on his way back with the ice', at: ['iceN', 'iceMid', 'shore', 'jetty'], likes: ['whale'], pub: 0.75, 'with': ['sc_bride'],
                wants: 'To get back to the wedding without anybody mentioning how long he has been.',
                says: ['...I only went out for a bucket of ice. I was spoilt for choice...', '...is she cross? Do not say. Is there a face? What sort of face?...', '...I thought I would bring something back, to say sorry. I found a nicer piece. Then I found a nicer piece than that...', '...I went back. I said, "Sorry I am late." She said, "You are just in time, he is about to do the goat." I have never loved anybody so much...', '...they have asked for more ice now. I shall be five minutes...'],
                night: '...I can see the lamp from here. I just stand and look at it. Then I remember I am meant to be walking...' },
            sc_bestman: { post: [146, 143], name: 'The best man', look: 'b_bestman', home: 'The Guest House', up: 9, to: 1, work: [11, 18], job: 'finding his place in the speech', at: ['wedding'], likes: ['meadow', 'goat'], pub: 1, 'with': ['sc_bride'],
                wants: 'To land the joke on page six.',
                says: ['...it all pays off on page six. You will see. There is a goat...', '...I lost my place in the four hundredth year. I have been making it up. I think they are enjoying it...', '...I have been practising the pause. You must leave a good long pause before a goat...', '...the goat went down very well. Somebody\'s jaw came off...'],
                night: '...I met the goat, you know. The real one. It did not care for the material...' },

            /* ---------- In the middle of a day's work ---------- */
            sc_baker: { post: [94, 83], name: 'A baker', look: 'b_baker', home: 'The bakery', up: 3, to: 0, work: [4, 16], job: 'not opening the oven', at: ['The bakery'], likes: ['market', 'canalS'], pub: 0.8, 'with': ['sc_taxman', 'sc_sweeper'],
                wants: 'To find out whether the loaf is done. It has been in for a thousand years.',
                says: ['...I put a loaf in just before the cold. I have not liked to unfold the oven. You mustn\'t, or it sinks...', '...it smells done. We do not smell. But if we did...', '...the steam has stopped coming out of the top. It has not gone anywhere. It has just stopped...', '...I looked. It had sunk. A thousand years, and it had sunk. ...It was perfect, actually. I only said that because I wept...'],
                night: '...I should be up in an hour, to start the next batch. I say that, and then I remember about the oven...' },
            sc_watchman: { post: [106, 113], name: 'A nightwatchman', look: 'b_watchman', home: 'The Watch House', up: 18, to: 10, work: [19, 8], job: 'saying that all is well', at: ['gatehouse', 'square', 'canalW', 'canalE', 'market', 'row'], likes: ['ring'], pub: 0.2, 'with': ['sc_clockmaker'],
                wants: 'For it to be somebody else\'s shift.',
                says: ['...all is well. It is eleven o\'clock. It has been eleven o\'clock for ages...', '...the Slow Drop says it is five to four. I have reported it. I reported it to me...', '...I heard a noise! It was you. Thank you. I had begun to think I was only decorative...', '...halt, who goes there? Nobody. Halt, who STAYS there? All of us. You see, that is the trouble...'],
                night: '...this is it. The busy period...' },
            sc_conductor: { post: [99, 99], name: 'The tram conductor', look: 'b_conductor', home: 'The number 9 tram', up: 5, to: 0, work: [6, 18], job: 'apologising for the delay', at: ['tramstop'], likes: ['canalS', 'The Five To Four'], pub: 0.7, 'with': ['sc_ferryman'],
                wants: 'For the number 9 to leave. Is not allowed to say that it won\'t.',
                says: ['...we apologise for the late running of this service. This is due to a red signal. And there being no more electricity...', '...three passengers. Lovely people. One of them asked me, in the sixth century, if it might be quicker to walk...', '...I have punched every ticket in the city. Then I punched the holes...', '...we MOVED. I felt it. Two inches. It was the ice, settling. But I rang the bell, and they all said "ooh"...', '...the next stop is this stop. Please mind the gap. I am very proud of the gap...'],
                night: '...last tram. It is also the first tram. We are a very efficient service, if you look at it like that...' },
            sc_ferryman: { post: [114, 90], name: 'A ferryman', look: 'b_ferryman', home: 'The Patience', up: 6, to: 0, work: [7, 18], job: 'waiting for a thaw', at: ['wharf', 'canalE'], likes: ['canalS', 'shore'], pub: 0.85, 'with': ['sc_conductor', 'sc_keeper'],
                wants: 'To row somebody across, just once, before they walk past him.',
                says: ['...across the water, is it? One coin. No, no, sit down. You will want to sit down...', '...people walk alongside. We chat. I am rowing as hard as I can, and they are always very nice about it...', '...the tram man and I had a race. We called it a draw. It was not even close to being a race...', '...a little girl sat in the boat all afternoon. She said, "Are we there?" I looked round. I said, "Do you know, I think we are."...', '...best way to travel. You meet people. You keep on meeting them...'],
                night: '...I put the lantern on the bow, so nobody bumps into us. She is not so nimble as she looks...' },
            sc_sweeper: { post: [113, 47], name: 'The snow sweeper', look: 'b_sweeper', home: 'The broom cupboard', up: 4, to: 0, work: [5, 14], job: 'moving Margaret', at: ['canalN', 'market', 'square', 'row', 'canalS'], likes: ['The bakery'], pub: 0.75, 'with': ['sc_baker'],
                wants: 'To finish. There is one pile of snow, and it always has to be somewhere.',
                says: ['...it has not snowed for nine hundred years, you know. It is too cold for it. This is all the same snow...', '...so there is only the one pile. I move it up the street in spring, and back down in autumn. I call it Margaret...', '...they said, "Sweep it out of the gate." I got as far as the gate. She looked so small, against all that...', '...I have put a flag in her. She is not a mess now. She is an attraction...'],
                night: '...I just came to see that she was all right. She is fine. She has got somebody\'s hat on...' },
            sc_photographer: { post: [104, 80], name: 'The photographer', look: 'b_photographer', home: 'The studio', up: 8, to: 0, work: [9, 17], job: 'asking everyone to hold still', at: ['bridge', 'square', 'meadow'], likes: ['ring', 'orchard'], pub: 0.85, 'with': ['sc_critic'],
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
            sc_schoolma: { post: [89, 46], name: 'The schoolmistress', look: 'b_schoolma', home: 'The schoolhouse', up: 6, to: 0, work: [8, 16], job: 'looking everywhere but there', at: ['playground', 'The schoolhouse', 'orchard'], likes: ['canalN', 'The Five To Four'], pub: 0.65, 'with': ['sc_clockmaker', 'sc_mother'],
                wants: 'For the child to win. Has known where they are since the first afternoon.',
                says: ['...one absent. I write it down every morning. Do not look at the snow house, please. Look at me...', '...of course I know. There is a flag on it. But they came last in everything that year, you see. Everything...', '...so I say, "Well, I give UP," in a loud voice, by the railings. And there is this little giggle. It would keep anybody going...', '...they came in for registration. "Present," they said. I had to go and clean the blackboard. It was clean...', '...they want to go again. Of course they do. I have closed my eyes, and I am counting by sevens. It takes longer...'],
                night: '...I walk past last thing, and say, "I wonder where that clever child is." Then I put a blanket down, by accident...' },
            sc_child: { post: [86, 45], name: 'A child', look: 'b_child', home: 'Mother\'s house', up: 7, to: 20, work: [8, 18], job: 'hiding. You never saw them', at: ['den'], likes: ['snowmen', 'orchard'], pub: 0, 'with': ['sc_schoolma', 'sc_cat'],
                wants: 'To be found. Won hide-and-seek and nobody came.',
                says: ['...shh. I am hiding. I have the best place. Nobody has found me for a thousand years...', '...I make a snowman on my birthday. One each. I am not showing off, but I am winning birthdays...', '...do you think they have stopped looking? You can tell me. I am nearly eight...', '...YOU found me! ...Good. Good. Now it is your turn. I will count to a million. I have been practising...'],
                night: '...a blanket turned up. That happens here. I think it is a good place for blankets...' },
            sc_twin: { post: [110, 41], name: 'A twin', look: 'b_twin', home: 'Mother\'s house', up: 7, to: 20, work: [9, 16], job: 'being one of the twins', at: ['row', 'playground', 'wharf'], likes: ['snowmen', 'market'], pub: 0.1, 'with': ['sc_mother'],
                wants: 'To work out which twin is which.',
                says: ['...I am the older one. Or that is my sister. We had ribbons, but they faded...', '...we asked Mother. She said, "Oh, you are BOTH the older one." Mother is very tired...', '...we tried standing back to back, to see who was taller. I won. So did I...', '...we have decided to take turns. Today I am me. I am enjoying it more than I expected...'],
                night: '...my sister has gone to bed for both of us. It is my turn to be out...' },
            sc_mother: { post: [108, 47], name: 'Mother', look: 'b_mother', home: 'Mother\'s house', up: 5, to: 0, work: [9, 17], job: 'having five minutes', at: ['row', 'market', 'The Five To Four'], likes: ['canalW', 'rest'], pub: 0.9, 'with': ['sc_schoolma', 'sc_twin'],
                wants: 'Five minutes to herself. Got a thousand years, all at once, with the children in.',
                says: ['...I sat down at five to four. I said, "I am just having five minutes." I have never been so taken at my word...', '...two girls and a small one. The small one is playing out. It is a good long game, so I have not interfered...', '...I know perfectly well which twin is which. I told them once. They cried. They had each been hoping to be the other...', '...I had a bed at the Long Rest for a night. Lovely. Nobody said "Mum" once. I came home early...', '...four more minutes. I have decided to make them last...'],
                night: '...all in, all accounted for. That was the small one, laughing in the snow house. I count that as in...' },

            /* ---------- In the middle of a performance ---------- */
            sc_singer: { post: [91, 72], name: 'An opera singer', look: 'b_singer', home: 'The Opera House', up: 10, to: 1, work: [12, 18], job: 'holding the note', at: ['The Opera House', 'stage'], likes: ['organ', 'ring'], pub: 0.95, 'with': ['sc_critic'],
                wants: 'To hold the high note until somebody claps.',
                says: ['...aaaaaaa... sorry. I am still on the last note. I cannot stop until they clap, it would be unprofessional...', '...do you know what a thousand years does to the diaphragm? Nothing. I have not got one. It is all technique...', '...I went up to the Organ, for the pitch. It is a quarter-tone flat. I have written to the waterfall...', '...somebody clapped! It was two icicles. I bowed. I bowed for an hour...'],
                night: '...I do it more softly after ten. There are families...' },
            sc_critic: { post: [90, 80], name: 'A critic', look: 'b_critic', home: 'The critic\'s rooms', up: 10, to: 1, work: [11, 18], job: 'reviewing the weather', at: ['stage', 'square', 'organ'], likes: ['The Five To Four', 'bridge'], pub: 0.7, shy: 0.6, 'with': ['sc_singer'],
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
                { at: [66, 11], far: 26, beds: { organ: 0.9 } }, { at: [91, 71], far: 9, beds: { note: 0.5 } }, { at: [117, 71], far: 11, hours: [17, 2], calls: { waltz: [14, 0.7] } },
                { at: [186, 74], far: 34, calls: { groan: [3, 0.7] } }, { at: [178, 72], far: 12, calls: { rigging: [5, 0.6] } }, { at: [99, 97], far: 8, calls: { tramBell: [1.5, 0.6] } }, { at: [189, 13], far: 9, beds: { stream: 0.5 }, calls: { gurgle: [14, 0.6], bird: [3, 0.7] } }, { at: [22, 60], far: 30, calls: { glass: [9, 0.6] } }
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
