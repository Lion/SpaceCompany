/*
 * Venus: up out of the heat. (How to read this: docs/WORLDS.md. Why it's like this: docs/plans/inner-worlds.md.)
 *
 * You land in the south-west on the Hob, with the methane vents of the Kettles straight along the path. Simmer, the camp,
 * is up the steps on the plateau in the north-west. A river of lava comes off the Crown in the north-east, fills the
 * Custard, a lake in the middle, and runs out in the south: two causeways cross it. In the south-east, on her own
 * plateau, is Sunniva, with a kiln, a garden of glass and a window that faces a mountain nobody can see.
 */
(function (SC) {
    'use strict';
    SC.world('venus', {
        W: 104, H: 76, seed: 777, civ: null, sheets: ['camps', 'venus'],
        spawn: [26, 60], lander: [26, 58], keep: [[11, 8, 37, 30], [77, 48, 95, 64]], keepText: 'Not here. People live here, on purpose',
        names: [{ x: 26, y: 58, name: 'The Hob' }, { x: 42, y: 59, name: 'The Kettles' }, { x: 25, y: 18, name: 'Simmer' }, { x: 56, y: 40, name: 'The Custard' }, { x: 80, y: 13, name: 'The Crown' }, { x: 86, y: 55, name: 'The Glass Garden' }],
        look: { craters: 0 },
        art: { kind: 'duckboards', squareKind: 'sinter', square: ['#3f2d3f', '#74555a', '#7d5d60', '#664a52', '#a07c74'], ground: ['#b06a42', '#c27c4a', '#d08f56', '#f0be78'], dirt: ['#54404f', '#634c5a', '#715866', '#8f7080'], pave: ['#4a3448', '#8a6a5c', '#96755f', '#7c5e56', '#b8906c'], rock: ['#96543c', '#743c3a', '#532c38', '#34202e'],
            water: ['#9c2c30', '#c8401f', '#ee7428', '#ffb340', '#fff0a0'] },
        nodes: { vent: { stain: { ground: ['#b88a3c', '#cfa244', '#e0b850', '#f6dc7c'], bit: ['#a8783a', '#ffe27a', '#fff6c0'], rich: ['#a8783a', '#ffe27a', '#fff6c0'] } } },

        ground: function (pen) {
            pen.area('.', [[6, 14], [20, 5], [44, 4], [66, 6], [86, 4], [98, 16], [99, 38], [97, 56], [88, 68], [66, 71], [40, 70], [18, 71], [6, 62], [4, 44], [7, 28]], 2.6);
            // Black rock, wherever the lava has been
            pen.area('d', [[42, 28], [60, 24], [74, 26], [76, 38], [70, 50], [62, 58], [64, 72], [50, 72], [50, 58], [44, 50], [36, 36]], 2.4, '.');
            pen.area('d', [[8, 38], [18, 37], [22, 43], [15, 49], [7, 47]], 1.6, '.'); pen.area('d', [[78, 30], [92, 31], [96, 38], [86, 41], [77, 38]], 1.6, '.'); pen.area('d', [[84, 48], [95, 47], [94, 53], [86, 52]], 1.4, '.');
            // Simmer's plateau, the Crown, and Sunniva's
            pen.bank([[3, 34], [14, 33], [26, 34], [36, 33], [43, 28], [46, 18], [47, 2]], '.d');
            pen.bank([[60, 2], [61, 13], [67, 22], [78, 24], [88, 26], [102, 27]], '.d');
            pen.bank([[74, 72], [73, 60], [76, 49], [85, 44], [101, 44]], '.d');
            // The lava
            pen.area('r', [[70, 9], [77, 7], [82, 10], [80, 15], [73, 16]], 1); pen.line('r', [[76, 14], [74, 20], [74, 26], [74, 31], [69, 34], [63, 36]], 3);
            pen.area('r', [[49, 33], [60, 31], [67, 37], [65, 46], [54, 49], [45, 44], [45, 37]], 1.6); pen.line('r', [[56, 46], [55, 54], [58, 62], [56, 76]], 3, '.dr');
            pen.area('d', [[53, 28], [58, 28], [59, 39], [55, 41], [53, 37]], 0.6, 'r');                          // a spit, out into the middle
            pen.rect('s', 51, 57, 61, 58, 'rd'); pen.rect('s', 71, 28, 77, 29);                            // the causeways
            // Steps and paths
            pen.rect('=', 26, 32, 27, 35, '#'); pen.rect('c', 45, 21, 47, 22, '#'); pen.rect('=', 85, 24, 86, 28, '#'); pen.rect('=', 88, 42, 89, 46, '#'); pen.rect('c', 72, 62, 75, 63, '#');
            pen.line('c', [[27, 59], [26, 50], [28, 42], [27, 36]], 2, '.d'); pen.line('c', [[27, 60], [36, 60], [44, 59], [51, 58]], 2, '.d'); pen.line('c', [[61, 58], [67, 61], [74, 63], [80, 61]], 2, '.d');
            pen.rect('s', 20, 16, 30, 23, '.'); pen.rect('s', 21, 15, 28, 15, '.'); pen.rect('s', 19, 18, 31, 22, '.'); pen.line('c', [[27, 31], [26, 26], [26, 21]], 2, '.d');
            pen.line('d', [[32, 21], [40, 21], [50, 22], [58, 26], [66, 29]], 2, '.'); pen.line('d', [[76, 29], [83, 31], [88, 40], [88, 48], [85, 56]], 2, '.'); pen.line('d', [[84, 31], [85, 24], [84, 18]], 2, '.');
            // Out of sight behind the Crown: the cold spot
            pen.bank([[88, 3], [87, 10], [89, 17], [101, 18]], '.d');
        },
        things: function (pen) {
            var put = pen.put;
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward }); }
            function sign(x, y, lines) { put('signpost', x, y, { label: 'Read', lines: lines }); }
            put('landingPadUp', 25, 59, { fp: [3, 1], kind: 'rug', pass: true });

            /* ===== The Hob ===== */
            look('v_cactus', 32, 59, [1, 1], ['Trevor II, a cactus, under glass. The label says "WATER WEEKLY. TALK TO DAILY. DO NOT MENTION TREVOR I".']);
            look('v_halfchair', 33, 61, [1, 1], ['Half a chair. The other half is a stain. The stain looks more comfortable.']);
            put('mast', 21, 57, { lines: ['A weather mast. Wind: 350 km/h. Temperature: 465 degrees. Forecast: same again tomorrow.'] });
            each([[22, 61], [31, 57], [29, 48]], 'v_lamp'); each([[21, 62], [22, 63]], 'crate'); put('barrels', 32, 63, { fp: [3, 1] });
            sign(30, 55, ['"SIMMER: north, up the steps." "THE KETTLES: east. Mind the smell." "HOSPITAL:" and then an arrow, pointing straight up, at space.']);

            /* ===== Simmer ===== */
            pen.house('tent2', 25, 14, { fp: [3, 2], name: 'Dr. Vega\'s tent', lines: ['Dr. Vega\'s pressure tent. A sign: "DO NOT OPEN THE FLAP. I MEAN IT. ACID."'] });
            pen.house('v_patch', 21, 14, { fp: [3, 2], name: 'The other tent', lines: ['A tent made of every bit that\'s ever fallen off the tent next door. It looks more like that tent than that tent does.'] });
            pen.house('v_laundry', 17, 19, { fp: [3, 2], name: 'The laundry', lines: ['"M. RUSK. LAUNDRY. Garments left at owner\'s risk." The word "risk" has been underlined by a second hand, and a third.'] });
            pen.house('v_balloon', 30, 17, { fp: [3, 2], name: 'The balloon', lines: ['A balloon, a basket and nine ropes. In the basket: a bed, a kettle and a book called "The Ground: An Appreciation".'] });
            put('v_line0', 17, 23, { fp: [3, 1], lines: ['A washing line. That was a shirt. That was a tablecloth. That was, at one time, very nearly a dress.'] }); put('v_line1', 20, 25, { fp: [3, 1], lines: ['More washing. One sock is pegged up all on its own, with a gap left beside it, just in case.'] });
            each([[24, 15], [31, 22], [24, 30], [16, 21]], 'v_lamp'); each([[24, 13], [24, 14], [28, 14], [15, 19], [29, 13]], 'crate'); put('barrels', 13, 20, { fp: [3, 1] }); put('v_basket', 21, 22); put('v_sewing', 19, 16, { fp: [2, 1], lines: ['Nadia\'s bench. There\'s a pincushion the shape of a small tent. It\'s been mended.'] }); look('campfire', 25, 19, [2, 1], ['A pot of soup over a fire. It would be quicker to put the pot down anywhere else on the planet.']);
            put('dish', 26, 11); each([[21, 11], [22, 11], [23, 11]], 'solar'); 
            sign(29, 31, ['"SIMMER. Population 4. Elevation 60 metres. Every one of them matters."']);

            /* ===== The Custard, and the Crown ===== */
            put('v_fall', 72, 24, { fp: [3, 1], floats: true });
            lore('probe', 55, 38, 'probe', 'A crushed probe', ['The wreck of an old probe, crushed nearly flat. Its label says it lasted 127 minutes down here.', 'Its last message was "I think I\'ll have a sit down".'], { fp: [2, 1] });
            sign(54, 29, ['"THE CUSTARD. DO NOT PADDLE. DO NOT DIP. IT IS NOT CUSTARD. (We have all thought it.)"']);
            put('v_mouth', 77, 27, { fp: [2, 1], kind: 'passage', label: 'Go behind the fall', id: 'behindFall', to: { x: 94, y: 14 }, lines: ['There\'s a dark way in behind the lava. A breath of air comes out of it. It\'s cool.', 'You haven\'t felt anything cool since you landed. You follow it, feeling your way up and round...'] });
            put('v_mouth', 92, 12, { fp: [2, 1], kind: 'passage', label: 'Back behind the fall', to: { x: 78, y: 29 } });
            lore('v_chair', 95, 15, 'simmons', 'Dr. Simmons\'s chair', ['The only shade on Venus, and an armchair, in perfect condition. On the seat: a letter.', '"Went to check the weather. Found this. Sat down. Best forty minutes of my life. Have gone into insurance, as nothing will ever top it. Keep the chair. - Simmons"'], { reward: { methane: 30 } });
            each([[80, 18], [66, 16], [92, 23], [63, 9]], 'v_col0', { fp: [1, 1] });

            /* ===== The Glass Garden ===== */
            pen.house('v_glasshouse', 84, 55, { fp: [3, 2], name: 'The glasshouse', lines: ['Sunniva\'s glasshouse. Every pane is a slightly different yellow. She says that\'s the weather. You think it might be the glass.'] });
            lore('v_window', 91, 58, 'window', 'A window', ['A window, in a frame, in the middle of nowhere, with curtains. It faces a wall of yellow fog.', 'You stand there for a while. The fog goes thin. There\'s an edge. A slope. A whole, enormous mountain. You find you\'ve taken your hat off.'], { fp: [2, 1] });
            var beds = [[79, 57], [81, 57], [83, 58], [79, 61], [82, 62], [84, 62], [88, 60], [89, 62], [87, 63], [80, 55], [79, 53]]; beds.forEach(function (p, i) { put('v_glass' + i % 3, p[0], p[1]); });
            lore('v_glass0', 85, 60, 'glassTulip', 'A glass tulip', ['A garden of glass flowers. You flick one, very gently. It plays half a tune.', 'It leans towards you a little. It must be the heat. You decide it isn\'t the heat.']);
            sign(77, 60, ['"PLEASE DO NOT PICK THE FLOWERS. They will not mind. I will."']); each([[82, 56], [90, 55]], 'v_lamp'); each([[88, 54], [88, 55]], 'crate');

            /* ===== Out and about ===== */
            each([[80, 34], [93, 34], [97, 50], [92, 47], [70, 66], [65, 52], [48, 26], [40, 40], [10, 41], [37, 66], [90, 65]], 'v_col0'); each([[81, 36], [94, 36], [95, 49], [67, 66], [49, 28], [41, 43], [17, 45], [77, 69], [66, 55]], 'v_col1'); each([[79, 32], [90, 36], [90, 49], [64, 67], [38, 38], [9, 45], [68, 24], [47, 51], [70, 43]], 'v_col2');
            pen.scatter(['v_crust0', 'v_crust1'], 16, [[36, 26], [76, 26], [72, 56], [64, 72], [44, 72]], { on: 'd', gap: 1 });
            [[10, 54], [65, 12], [96, 22], [97, 40], [48, 68], [90, 14]].forEach(function (p) { put('chest', p[0], p[1], { kind: 'cache', loot: { methane: 20, lunarite: 10 } }); });

            /* ===== What there is to pump ===== */
            pen.seeps('vent', 15, 0, [[33, 44], [44, 48], [50, 57], [50, 70], [36, 70], [35, 63], [31, 54]]);                       // the Kettles
            pen.seeps('vent', 7, 0, [[64, 4], [70, 4], [86, 12], [86, 22], [78, 21], [66, 18]]);                          // on the Crown
            pen.seeps('vent', 5, 0, [[80, 28], [98, 29], [97, 42], [82, 42]]); pen.seeps('vent', 4, 0, [[7, 50], [16, 50], [17, 66], [8, 62]]);
            pen.scatter(['rk_venus0', 'rk_venus1', 'rk_venus2'], 24, [[6, 6], [98, 6], [98, 68], [6, 68]], { not: [14, 48, 40, 70] });
        },

        day: { length: 240, starts: 12, dark: 0 },
        places: { cactus: [31, 61], stove: [27, 21], soupQueue: [25, 21], stepsTop: [28, 30], lavaView: [41, 26], ropes: [32, 19], lines: [18, 24], kiln: [88, 57], glassGarden: [82, 60], window: [91, 60], columns: [90, 51] },
        food: [{ at: 'stove', from: 7, to: 21 }, { at: 'soupQueue', from: 7, to: 21 }, { at: 'kiln', from: 9, to: 23 }, { at: 'window', from: 9, to: 23 }], words: { eat: 'after some soup' },
        snores: ['You go to knock. There\'s nothing to knock on. You say "knock knock", and somebody snores.', 'A note is pinned up. "ASLEEP. IF ON FIRE, KNOCK LOUDER."'],
        people: {
            vega: { post: [29, 57], home: 'Dr. Vega\'s tent', up: 6, to: 23, work: [7, 20], job: 'standing well back', at: ['post'], likes: ['cactus', 'stepsTop'], 'with': ['nadia'],
                night: 'I read to him at bedtime. Trevor. He likes the ones where somebody comes home in one piece.' },
            ines: { post: [30, 19], name: 'Ines Calloway', look: 'w_ines', wants: 'To go up in her own balloon. Is terrified of heights.', voice: 'A daring aviator, until the word "up".',
                says: ['I crossed the Andes in this balloon. With my eyes shut. People clapped. I heard them.', 'She\'s held down by nine ropes. You only need three. I\'d rather not go into why it\'s nine.', 'It\'s lovely up there, they say. Cool. A nice breeze. It\'s only thirty miles, straight... I\'ve come over a bit funny just telling you.',
                    'I let out a foot of rope this morning. A whole foot! I could see over Mungo\'s wall! He\'s got a bath back there!', 'Two feet of rope. I opened one eye. Do you know, it\'s all GOLD up there? Nobody told me. They only ever said "high".', 'I\'ve taken a rope off. That leaves eight. Eight\'s a perfectly good number of ropes.', 'One day you\'ll come by, and there\'ll be eight ropes and a note. Not today. It\'s a bit... tall, today.'],
                home: 'The balloon', up: 8, to: 23, work: [9, 16], job: 'checking the ropes', at: ['ropes', 'post'], likes: ['stepsTop', 'lavaView', 'lines'], 'with': ['mungo'],
                    night: 'I sleep in the basket. She sways. So I sleep on the floor of the basket, and I hold on to the floor.' },
            mungo: { post: [20, 21], name: 'Mungo Rusk', look: 'w_mungo', wants: 'To give somebody back two socks. The same two.', voice: 'A courteous old-school launderer, resigned to loss. Speaks in tickets.',
                before: ['Shirts are Thursday. What\'s left of them.', 'It\'s acid, the rain. I hung out a three-piece suit on Monday. By teatime it was a bow tie.'],
                says: ['Socks, two. A pair. I\'ve written it on the ticket, and I\'ve underlined "pair".', 'Dr. Vega came to collect them. She put them on, and she looked at both her feet, and she said, "Mungo, I\'d forgotten they went together."', 'People are very good about it. They say, "Is this mine?" and I say, "It is now."', 'I\'ve had a request for a whole pair of trousers. I don\'t want to get ahead of myself.', 'Now then. What have you got on, and how fond of it are you?'],
                quests: ['oddSock'], home: 'The laundry', up: 5, to: 21, work: [6, 18], job: 'doing his best with the shirts', at: ['post', 'lines'], likes: ['lavaView', 'stepsTop'], 'with': ['ines'],
                    night: 'I never hang out at night. You can hear it, though. The rain, going through the pegs.' },
            nadia: { post: [23, 16], name: 'Nadia Peel', look: 'w_nadia', wants: 'To know which of the two tents is the real one. Has mended all of both.', voice: 'Talks round a mouthful of pins. Practical, and wise by accident.',
                says: ['Hold this. No, the corner. That WAS the corner. Hold this.', 'Dr. Vega\'s tent. I\'ve replaced the roof, the walls, the floor and the door. She says it\'s lasted wonderfully.', 'I kept all the old pieces, and I sewed them back together, to see. So now there are two of that tent, and they\'ve both got a good case.',
                    'I live in the old one. It lets the rain in, but it remembers everything.', 'Somebody asked me which is the real one. I said, "Whichever you\'re warm in." They wrote it down. I only meant the stove.', 'Patch number four thousand today. I did it in red. You should mark things.', 'Give us your elbow. There\'s a hole on its way. I can always tell. They go quiet first.'],
                home: 'The other tent', up: 6, to: 22, work: [8, 18], job: 'on patch 4,001', at: ['Dr. Vega\'s tent', 'post', 'The laundry'], likes: ['lines', 'ropes', 'stepsTop'], shy: 0.3, 'with': ['vega', 'sunniva'],
                    night: 'I can\'t thread a needle in this light. So I\'m just sitting here, worrying at a hem.' },
            sunniva: { post: [86, 58], name: 'Sunniva Frost', look: 'w_sunniva', wants: 'A window with a view. Has the window.', voice: 'Dreamy, slow. Holds everything up to the light.',
                says: ['It\'s all sand and heat, this planet. It\'s only ever been one good breath away from being a vase.', 'I\'m making a window. A big one. I\'ve got the glass, and I\'ve got the frame. I\'m only short of a view.', 'That way\'s fog. That way\'s fog as well, but I prefer it. There\'s more going on.',
                    'I made a garden instead. Dr. Vega comes to look at it. She never says a word. She goes home, and I can hear her being encouraging at the cactus.', 'The fog lifted! For about a minute. There was a MOUNTAIN there. All this time. It must have thought I was so rude.', 'I\'ve put the window in. It faces the mountain. You can\'t see it, but we both know.', 'Breathe on this? There. That\'s you, that is. I\'ll put you out with the tulips.'],
                home: 'The glasshouse', up: 9, to: 1, work: [10, 20], job: 'at the kiln', at: ['kiln', 'glassGarden'], likes: ['window', 'columns'], shy: 0.6, 'with': ['nadia'],
                    night: 'Glass sings when it cools. Listen. That\'s the tulips. They only know the end of it.' }
        },
        sideQuests: {
            oddSock: { title: 'The other sock', type: 'fetch', requires: { visited: 'venus' },
                item: { map: 'venus', sprite: 'questSock', name: 'a stripy sock', at: [68, 58] },
                intro: ['You\'ve got sensible boots on. Would you do something for me, with those boots?', { me: 'What is it?' }, 'I\'ve got a sock here. Stripes. It\'s one of a pair.', { ask: [['Where\'s the other one?', ['It went over the edge in a gust. I saw it go. It waved.']], ['It\'s only a sock.', ['It is. It\'s been "only a sock" since March. I\'d like it to be "socks".']]] },
                    'It\'ll have come down across the lava, south of the Custard. There\'s a causeway. In thirty years I\'ve never once given anybody back two.'],
                reminder: 'A stripy one, over the causeway, south-east of the Kettles. Pick it up by the toe. It\'ll be frightened.',
                thanks: ['That\'s it. That\'s the one. Hold it up. ...They match.', 'I\'m going to iron them. I\'m going to iron them TOGETHER.', 'Take this. It\'s from the boiler. It\'s all I\'ve got that\'s still in one piece.'], reward: { methane: 40, lunarite: 20 }, xp: 15 }
        },
        sound: { beds: { gale: 0.45, deep: 0.3 }, water: { beds: { hearth: 0.55 }, calls: { venusGlop: [26, 0.8] } }, steps: { '.': 'gravel', d: 'stone', c: 'wood', s: 'stone', '=': 'stone' }, near: [
            { at: [85, 56], far: 12, calls: { venusGlass: [16, 0.8] } }, { at: [73, 24], far: 13, beds: { hearth: 0.8 }, calls: { venusGlop: [30, 0.9] } }, { at: [31, 16], far: 8, calls: { creak: [9, 0.7] } }, { at: [18, 19], far: 7, beds: { room: 0.4 }, calls: { venusGlop: [12, 0.4] } }, { at: [26, 19], far: 7, beds: { hearth: 0.4 }, calls: { crackle: [30, 0.6] } }],
            make: { calls: {
                // A slow, thick bubble; and glass, cooling
                venusGlop: function (k, t, v, o) { var h = k.rnd(70, 130); k.ping('sine', h, h * 1.9, t, 0.02, 0.16, v * 0.2, o); k.puff('pink', 'lowpass', 420, 0.6, t + 0.1, 0.01, 0.12, v * 0.14, o); },
                venusGlass: function (k, t, v, o) { var h = [1046, 1174, 1396, 1568][Math.random() * 4 | 0]; k.ping('sine', h, h, t, 0.01, 1.3, v * 0.035, o); k.ping('sine', h * 2.76, h * 2.76, t, 0.004, 0.5, v * 0.012, o); } } } }
    });
}(SC));
