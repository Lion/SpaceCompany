/*
 * Europa: who lives at Camp Ear, and what they say. (docs/worlds/OUTER.md has the plan of the place.)
 *
 * How the plan is drawn, and what each part of it means: docs/WORLDS.md.
 */
(function (SC) {
    'use strict';
    SC.world('europa', {
        W: 128, H: 96, seed: 5150, civ: null, sheets: ['camps', 'europa'],
        spawn: [54, 71], lander: [54, 69],
        keep: [[33, 34, 58, 55], [6, 43, 37, 72]], keepText: 'Not in the camp. The ice has only just forgiven the last one',
        names: [{ x: 54, y: 69, name: 'The Pad' }, { x: 46, y: 46, name: 'Camp Ear' }, { x: 20, y: 58, name: 'The Stair' }, { x: 40, y: 9, name: 'Jupiter\'s Balcony' }, { x: 81, y: 50, name: 'The Crack' }, { x: 108, y: 70, name: 'The Rafts' }, { x: 104, y: 20, name: 'The Geysers' }, { x: 20, y: 36, name: 'Marit\'s Garden' }],
        deposits: { ice: { name: 'the blue ice', keep: 'Ice Drills', look: {
            ground: ['#7fb4de', '#90c2e8', '#a3d0ef', '#c8e8fa'], bit: ['#5a90c8', '#c4ecff', '#ffffff'], rich: ['#4470b8', '#8fe0ff', '#ffffff'],
            lumps: ['#2f5a9c', '#5a96d2', '#8cc8ee', '#c4ecfc', '#ffffff'], best: ['#2c4a9c', '#4a8ce0', '#7cd4ff', '#c8f6ff', '#ffffff'], shards: true } } },
        machines: { icedrill: { on: 'ice', desc: 'Cuts blocks of Ice out of Europa\'s frozen crust. Goes on the blue ice.' } },
        art: { water: ['#0a1238', '#0f1c4c', '#17306a', '#2c5490', '#9cc8e8'], pave: ['#5a86b4', '#86b0d4', '#92bcdc', '#7aa6cc', '#bcdcf0'], square: ['#5c6aa4', '#8c9ccc', '#98a8d6', '#7c8cc0', '#aebce2'], dirt: ['#a4c8e2', '#b2d2e8', '#c0dcee', '#dceefa'], boards: ['#3c2c44', '#8a5e4c', '#a47458', '#c89a74'],
            // Underfoot at the camp: grating on the way in, and old quilted spacesuit round the fire, so nobody's boots stick
            paving: function (x, y, C) { var a = ((x % 24) + 24) % 24, b = ((y % 24) + 24) % 24; if (a === 23 || b === 23) return C[0]; if (a === 0 || b === 0) return C[4]; if (a > 3 && a < 20 && b > 3 && b < 20 && b % 4 < 2) return (a + (b % 8 < 4 ? 0 : 4)) % 8 < 5 ? C[0] : C[1]; return C[1]; },
            squares: function (x, y, C) { var u = (((x + y) % 16) + 16) % 16, v = (((x - y) % 16) + 16) % 16; if (!u && !v) return C[0]; if (!u || !v) return C[3]; return u < 5 && v > 10 ? C[4] : u > 11 || v < 4 ? C[1] : C[2]; } },
        // Underfoot at the camp: old quilted insulation, stitched together, so nobody's boots stick
        day: { length: 300, starts: 11, dark: 0.35 }, late: [21, 5], air: { night: [150, 170, 226] },
        words: { toPub: 'off to get warm', pub: 'getting warm', eat: 'after something hot', stroll: 'having a careful walk' },
        snores: ['You knock. Snow slides off the roof, and somebody inside says "Graham?" in their sleep.', 'You knock. A long snore answers. Everything in there is in bed, including the lamp.', 'You knock, softly. A sign swings round on its string: "ASLEEP. IF CRACKING, KNOCK LOUDER."'],
        pub: { house: 'The Galley', open: [16, 23], room: 6 }, food: [{ at: 'The Galley', from: 6, to: 16 }],
        places: { camp: [44, 45], fire: [45, 49], jetty: [27, 58], horns: [37, 43], crackWalk: [70, 58], bridge: [72, 50], icePosts: [66, 40], balcony: [40, 8], tractor: [52, 44], iceTrack: [62, 60], ridgeRoad: [42, 24], yard: [38, 49], garden: [22, 37] },

        ground: function (pen) {
            function ring(ch, x, y, rx, ry, wob, only) { for (var a = 0, p = []; a < 24; a++) p.push([x + Math.cos(a * Math.PI / 12) * rx, y + Math.sin(a * Math.PI / 12) * ry]); pen.area(ch, p, wob, only); return p; }
            pen.area('.', [[10, 20], [24, 5], [52, 3], [86, 4], [112, 9], [123, 30], [122, 62], [117, 84], [92, 92], [58, 93], [26, 90], [10, 78], [4, 50]], 3);
            /* The Crack, corner to corner, with a ridge down each side and black water at the bottom of it */
            var crack = [[63, -2], [68, 14], [76, 30], [80, 46], [86, 60], [92, 76], [100, 98]];
            pen.line('#', crack, 10, '.'); pen.line('r', crack, 5, '.#');
            [[20, 11], [35, 12]].forEach(function (q) { pen.bank(crack.map(function (p) { return [p[0] + q[1], p[1]]; }).filter(function (p) { return Math.abs(p[1] - q[0]) < 14; }), '.'); });
            // Over it: boards by the camp, and a bridge of ice up in the north
            pen.rect('w', 72, 49, 90, 51, 'r'); pen.rect('=', 66, 49, 98, 51, '#');
            pen.rect('.', 60, 17, 78, 19, 'r'); pen.rect('=', 58, 17, 82, 19, '#');
            /* The Stair: down two shelves of ice to the Window */
            [[14, 12], [10.5, 8.6]].forEach(function (q) { pen.bank(ring('.', 20, 58, q[0], q[1], 0, '.').concat([[20 + q[0], 58]]), '.'); });
            ring('r', 20, 58, 7.4, 5.6, 0.6, '.'); pen.rect('=', 28, 57, 38, 59, '#'); pen.rect('w', 22, 58, 27, 59, 'r.');
            /* Jupiter's Balcony, up on its shelf */
            pen.bank([[18, 15], [30, 13], [40, 14], [50, 13], [58, 11]], '.'); pen.rect('=', 39, 11, 42, 16, '#');
            /* The Rafts */
            pen.area('r', [[97, 62], [104, 57], [113, 58], [123, 64], [123, 78], [111, 82], [105, 80], [102, 72]], 1, '.');
            pen.rect('.', 100, 61, 104, 65); pen.rect('.', 107, 64, 111, 68); pen.rect('.', 103, 72, 107, 76); pen.rect('.', 112, 73, 115, 77);
            pen.rect('w', 94, 63, 99, 64, 'r'); pen.rect('w', 105, 64, 106, 65, 'r'); pen.rect('w', 107, 69, 108, 71, 'r'); pen.rect('w', 107, 72, 108, 73, 'r'); pen.rect('w', 108, 75, 111, 76, 'r'); pen.rect('w', 104, 77, 105, 83, 'r');
            /* The camp's street, the square with the fire, and the ways out */
            pen.area('c', [[36, 42], [54, 42], [54, 50], [36, 50]], 0, '.'); pen.area('s', [[41, 44], [50, 44], [50, 49], [41, 49]], 0, '.c'); pen.rect('c', 44, 51, 47, 53, '.');
            pen.line('d', [[54, 67], [51, 60], [46, 53]], 2, '.'); pen.line('d', [[50, 59], [44, 58], [37, 58]], 2, '.'); pen.line('d', [[39, 38], [41, 28], [40, 16]], 2, '.'); pen.line('d', [[56, 46], [64, 49], [74, 50]], 2, '.'); pen.line('d', [[36, 43], [28, 41], [18, 36]], 2, '.');
            pen.line('d', [[88, 50], [98, 52], [96, 62]], 2, '.'); pen.line('d', [[98, 52], [106, 42], [106, 28]], 2, '.');
            [[70, 82, 2.4], [30, 82, 2], [112, 52, 2], [86, 20, 1.8], [52, 30, 1.4], [92, 84, 1.6]].forEach(function (c) { pen.crater(c[0], c[1], c[2]); });
        },
        things: function (pen) {
            var put = pen.put, house = pen.house;
            function look(s, x, y, fp, lines, label) { put(s, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(s, x, y, fp, id, name, lines, reward) { put(s, x, y, { fp: fp, kind: 'lore', id: id, name: name, lines: lines, reward: reward }); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: { ice: 20, hydrogen: 10 } }); }
            put('landingPad', 53, 69, { fp: [3, 1], kind: 'rug', pass: true });

            /* ---------- The camp ---------- */
// Along the back, joined up with pipes; one more at each side; and the fire in the middle of it all
            house('eu_lab', 36, 41, { fp: [3, 2], name: 'The Listening Hut', lines: ['Three great brass ear-trumpets, all pointing down their own necks at the ice.', 'The log on the wall says "Fridge". It says it four thousand times.'] });
            house('eu_galley', 40, 41, { fp: [3, 2], name: 'The Galley', lines: ['The Galley. The menu\'s chalked on a pan lid: "HOT. (Offer ends when it leaves the hatch.)"'] });
            house('eu_bell', 44, 41, { fp: [3, 2], name: 'Juno\'s Bell', lines: ['Juno\'s Bell. It\'s a diving bell. It\'s got a bunk in it, and a kettle, and a big hook on the top in case the sea ever says yes.'] });
            house('eu_garage', 48, 41, { fp: [3, 2], name: 'The Tractor Shed', lines: ['The Tractor Shed. Over the door is an arrow pointing left. There\'s a lot of room on the left. The right-hand wall\'s been repaired eleven times.'] });
            put('eu_tube', 39, 40); put('eu_tube', 43, 40); put('eu_tube', 47, 40);
            house('eu_yard', 36, 48, { fp: [3, 2], name: 'The Carving Yard', lines: ['Chips of ice, a row of chisels, and a block with one hand sticking out of it. The hand\'s holding a sign: "BACK AT TWO".'] });
            house('eu_stilt', 52, 48, { fp: [3, 2], name: 'The Hut on Legs', lines: ['A round pod on very long legs. A notice on the ladder: "ICE INSPECTOR. PLEASE CLIMB QUIETLY." Someone\'s added a very small lifebelt.'] });
            look('eu_tractor', 52, 42, [2, 1], ['A snow tractor. The steering wheel has a bald patch worn on one side, and a photograph of a corner.'], 'Look');
            // Outside each door, whatever they're in the middle of
            put('eu_reel', 35, 43, { fp: [1, 1] }); look('eu_pots', 43, 43, [1, 1], ['Pans, left to soak. They soaked for about a second. Now they\'re a sculpture.']); look('eu_dive', 47, 43, [1, 1], ['A diving suit on a rack, frozen solid, with its arms out. It looks as if it\'s waiting to be asked to dance.']);
            put('eu_track', 51, 43, { fp: [1, 1] }); put('eu_tanks', 55, 44); put('eu_tanks', 35, 46); look('eu_chips', 39, 48, [1, 1], ['A heap of ice chips, with a rabbit in it. It isn\'t finished. Or it\'s hiding.']); put('eu_sledge', 40, 50, { fp: [2, 1] }); put('crate', 42, 50); put('eu_tanks', 43, 51); put('eu_tanks', 48, 51); put('crate', 49, 50); put('crate', 50, 50); put('barrels', 51, 50, { fp: [3, 1] }); put('dish', 55, 47); put('eu_reel', 36, 50, { fp: [1, 1] }); put('crate', 38, 50); put('crate', 54, 45); put('mast', 35, 40); put('crate', 54, 42); put('crate', 55, 42);
            put('eu_fire', 45, 47); put('eu_log', 42, 46, { fp: [2, 1] }); put('eu_log', 47, 46, { fp: [2, 1] }); put('eu_log', 42, 48, { fp: [2, 1] }); put('eu_log', 47, 48, { fp: [2, 1] });
            look('eu_sign', 51, 57, [1, 1], ['"CAMP EAR: straight on, and wipe your boots." "THE STAIR: west."', 'Under it, on a bit of box: "GRAHAM: DOWN".']);
            look('eu_sign', 66, 53, [1, 1], ['"BRIDGE. ONE AT A TIME. NOT YOU, YUSUF." "BLUE ICE, RAFTS and GEYSERS: over the bridge."']);
            look('eu_sign', 43, 27, [1, 1], ['"JUPITER\'S BALCONY. Mind the step. It\'s the size of Wales."']);
            [[40, 44], [51, 44], [40, 48], [43, 53], [48, 53], [42, 60], [53, 63], [43, 34], [38, 20], [69, 48], [92, 48], [38, 55], [39, 61]].forEach(function (p) { put('eu_jettyLamp', p[0], p[1]); });

            /* ---------- The Stair and the Window ---------- */
            put('eu_deep', 19, 60, { floats: true, pass: true }); put('eu_float', 15, 57, { floats: true }); put('eu_jettyLamp', 28, 60); put('eu_jettyLamp', 28, 56);
            lore('eu_mugs', 29, 55, [1, 1], 'mugs', 'Two mugs', ['Two mugs, on a box, at the edge of black water. One\'s Juno\'s. It has "JUNO" on it.', 'The other one\'s enormous, and has "GRAHAM" on it. It\'s been washed up. You decide not to ask who by.'], { ice: 15 });
            look('eu_sign', 41, 56, [1, 1], ['"THE WINDOW. Down two flights. Please do not tap on it. He taps back."']);
            lore('icehole', 44, 62, [2, 1], 'icehole', 'A hole in the ice', ['A hole melted right through the ice.', 'Far below, something glows blue... hums, a little flat... and slowly swims away.']);

            /* ---------- Marit's garden ---------- */
            look('eu_iceChair', 25, 36, [1, 1], ['A chair, carved from ice. It looks very comfortable, and you\'d never get up again.']);
            look('eu_iceHeron', 20, 33, [1, 1], ['A heron in ice, on one leg. There\'s no heron within four hundred million miles. It\'s just what she felt like.']);
            lore('eu_iceYusuf', 14, 37, [2, 1], 'iceYusuf', 'A friendly puddle, in time', ['A man on a tractor, all in ice, leaning into a left-hand bend. He\'s waving.', 'It\'s so like him that you wave back.'], { hydrogen: 15 });
            put('eu_log', 17, 40, { fp: [2, 1] }); put('eu_jettyLamp', 22, 41);

            /* ---------- The north ---------- */
            put('eu_arch', 39, 22, { fp: [4, 1], tall: true, holes: ['40,22', '41,22'], lines: ['An arch of ice that nobody built. It\'s older than fish.', 'Someone\'s hung a sign from the top of it: "NO TRACTORS (YUSUF)".'], label: 'Look' });
            lore('bench', 40, 6, [2, 1], 'balcony', 'A bench with a view', ['One bench, bolted to the ice, facing Jupiter. It fills half the sky. You can watch the storm go round.', 'There\'s a plaque: "FOR ANYBODY WHO SAID THEY WERE ONLY GOING OUT FOR A MINUTE."'], { hydrogen: 20 });
            put('eu_spire1', 34, 6); put('eu_spire0', 47, 7); cache(30, 9);
            put('eu_flags', 62, 24, { fp: [3, 1] }); put('eu_flags', 71, 59, { fp: [3, 1] });

            /* ---------- Over the bridge ---------- */
            [[100, 14], [111, 20], [97, 27], [110, 31]].forEach(function (p) { put('eu_geyser', p[0], p[1]); });
            lore('eu_geyser', 104, 21, [1, 1], 'geyser', 'The big one', ['It breathes in. It thinks about it. Then it throws a hundred tons of sea into space, and looks as if it feels much better.', 'Some of it comes down as snow. You catch a flake. It tastes of salt, and, very faintly, of sandwich.'], { ice: 25 });
            look('eu_sign', 104, 34, [1, 1], ['"GEYSERS. If your hat is precious to you, hold it. If you are precious to your hat, tell it now."']);
            cache(115, 24); cache(114, 74); put('eu_float', 101, 70, { floats: true }); put('eu_float', 116, 69, { floats: true }); put('eu_jettyLamp', 97, 59); put('eu_jettyLamp', 111, 64);
            look('eu_sign', 94, 60, [1, 1], ['"THE RAFTS. They\'re not going anywhere. That\'s what they WANT you to think."']);
            lore('eu_probe', 104, 85, [2, 1], 'iceProbe', 'A probe in a scarf', ['An old probe, nose down in the ice. It was meant to stay for a month. Somebody\'s wound a red scarf round it.', 'Its last picture\'s still on the screen. It\'s of a big circle. You think you know what that is.'], { hydrogen: 20, ice: 20 });

            /* ---------- To dig, and to look at ---------- */
            pen.deposit('ice', 'icecrystal', 11, [[62, 72], [78, 71], [83, 84], [66, 90]], { rich: 0.15 });
            pen.deposit('ice', 'icecrystal', 13, [[90, 34], [104, 33], [102, 48], [90, 47]], { rich: 0.45 });
            pen.scatter('icecrystal', 9, [[10, 70], [48, 76], [50, 90], [24, 88]]); pen.scatter('icecrystal', 7, [[50, 22], [66, 28], [70, 44], [64, 40]]); pen.scatter('icecrystal', 7, [[108, 36], [121, 34], [120, 56], [104, 56]]);
            pen.scatter(['eu_spire0', 'eu_spire1', 'eu_spire2'], 12, [[8, 18], [24, 8], [32, 22], [30, 30], [8, 42]]); pen.scatter(['eu_spire0', 'eu_spire1', 'eu_spire2'], 12, [[78, 5], [112, 9], [121, 30], [108, 34], [84, 32]]); pen.scatter(['eu_spire0', 'eu_spire2'], 8, [[12, 74], [42, 78], [56, 92], [24, 90]]); pen.scatter(['eu_spire1', 'eu_spire2'], 8, [[100, 82], [118, 80], [112, 90], [98, 91]]);
        },

        sound: { beds: { deep: 0.4, wind: 0.12 }, calls: { icecreak: [5, 0.7], hum: [1.6, 0.5] }, steps: { '.': 'ice', d: 'ice', c: 'metal', s: 'ice', '=': 'ice', w: 'wood' }, water: { beds: { water: 0.35 }, calls: { lap: [10, 0.5] } },
            near: [{ at: [20, 58], far: 20, calls: { hum: [9, 1] } }, { at: [45, 47], far: 9, beds: { hearth: 0.6 }, calls: { crackle: [40, 0.6] } }, { at: [104, 21], far: 16, beds: { gale: 0.5 } }, { at: [37, 41], far: 9, calls: { hum: [6, 0.8], blip: [6, 0.4] } }],
            make: { calls: {
                // Ice settling: a long bend down, and a tick
                icecreak: function (k, t, v, out) { k.ping('triangle', 900, 240, t, 0.004, 0.35, v * 0.05, out); k.ping('sine', 2100, 1500, t + 0.05, 0.002, 0.12, v * 0.03, out); },
                // Graham: thirty-one hertz, give or take, and an octave for the small speakers
                hum: function (k, t, v, out) { k.ping('sine', 62, 58, t, 0.9, 3.6, v * 0.22, out); k.ping('sine', 124, 117, t + 0.1, 1, 3.2, v * 0.10, out); k.ping('sine', 187, 174, t + 0.6, 0.8, 2, v * 0.03, out); } } } },

        /* ---------- Who lives here ---------- */
        people: {
            juno: { post: [47, 62], home: 'Juno\'s Bell', up: 6, to: 22, work: [7, 20], job: 'about to go in', at: ['post'], likes: ['jetty', 'balcony'], pub: 0.6, with: ['eu_osric'],
                night: 'He sings LOWER at night! It\'s so his voice doesn\'t wake the SMALL ones! I haven\'t MET the small ones!' },
            eu_osric: { post: [37, 42], name: 'Dr. Osric Penhale', look: 'eu_osric', home: 'The Listening Hut', up: 7, to: 23, work: [8, 19], job: 'not hearing anything', at: ['The Listening Hut', 'horns', 'jetty'], likes: ['crackWalk', 'fire'], pub: 0.5, shy: 0.5, with: ['juno'],
                wants: 'An explanation for the hum that is not Graham. Has written "the fridge" in the log for three years.',
                says: ['There is no Graham. There is a hum, at thirty-one hertz, and it is the fridge.', 'I unplugged the fridge. The hum carried on. I have ordered a different fridge.', 'The new fridge came. It hums in F. The other one hums in D. They harmonise. It proves nothing.',
                    'I took both fridges outside and sat on the ice in the quiet. It wasn\'t quiet. It asked me something. I said "pardon?"', 'I\'ve changed the log. It now says "Graham (provisional)". Don\'t tell Juno. I couldn\'t bear the volume.', 'Listen. No, lower than that. That\'s him being provisional.'],
                night: 'I leave the headphones on when I go to bed. For science. He does a sort of lullaby. For science.' },
            eu_bettany: { post: [42, 42], name: 'Bettany Frost', look: 'eu_bettany', home: 'The Galley', up: 5, to: 21, work: [6, 18], job: 'cooking against the clock', at: ['The Galley', 'fire'], likes: ['fire', 'camp'], pub: 0.7, with: ['eu_tam'],
                wants: 'To get one hot dinner from the pan to the plate before it freezes.',
                says: ['It\'s hot when it leaves the pan. It\'s hot halfway to the plate. Then you could skate on it.', 'I\'ve moved the plates nearer. I\'ve moved the table nearer. Everybody\'s eating in the oven now. It\'s a squeeze, but nobody\'s complained.', 'Forty-one degrees, that custard, when it landed! Tam cried. Then the tears froze. Then we had a bit of a job on.',
                    'I\'ve given in, and I\'ve put it on the menu: "Everything On A Stick". I\'ve never been so busy.', 'Today it\'s gravy. You\'ll want to go at it from the side.', 'Lick it once to see. Not TWICE, or we\'ll need the warm spoon.'],
                night: 'I bank the stove up last thing and leave the door open a crack. There\'s always somebody who says they were only passing.' },
            eu_yusuf: { post: [52, 43], name: 'Yusuf Skerry', look: 'eu_yusuf', home: 'The Tractor Shed', up: 6, to: 22, work: [7, 17], job: 'going the long way round', at: ['The Tractor Shed', 'tractor', 'iceTrack', 'ridgeRoad'], likes: ['balcony', 'fire'], pub: 0.75, with: ['eu_marit'],
                wants: 'To turn right. The snow tractor only goes left.',
                says: ['She only turns left, my tractor. So wherever I\'m going, I\'ve been everywhere else first.', 'Marit wanted ice fetched from just over there, on the right. I set off on Monday. I\'ve seen some wonderful things.', 'I had the steering apart. There\'s nothing wrong with it. She just prefers it.',
                    'I tried her in reverse. Going backwards, left IS right! I got to the shed door in a minute. I didn\'t know what to do with the afternoon.', 'I\'ve gone back to forwards. It turns out I like the long way. You see people.', 'If you need a lift, say so by Thursday, and be somewhere to the left.'],
                night: 'I switch her lamps off, and she ticks for an hour while she cools. I tell people it\'s metal. It\'s chatting.' },
            eu_marit: { post: [38, 49], name: 'Old Marit', look: 'eu_marit', home: 'The Carving Yard', up: 7, to: 21, work: [8, 17], job: 'taking away the bits that aren\'t it', at: ['yard', 'garden'], likes: ['garden', 'balcony'], pub: 0.35, shy: 0.6, with: ['eu_yusuf'],
                wants: 'To carve a person who keeps still. Everybody shivers.',
                says: ['Stand there. Don\'t shiver. You\'ve shivered. That\'s your chin gone.', 'I did the cook in March. She was laughing. I had to put it in as two mouths.', 'I\'ve started doing chairs. A chair doesn\'t ask if you\'ve got its good side.', 'Yusuf went by on that tractor, so slowly, and on such a long bend, that I got the whole of him. Both sides. He never knew.',
                    'He\'s at the end of the garden. He\'s waving. In fifty years he\'ll be a puddle, but he\'ll be a friendly one.', 'I don\'t sign them. The ice knows. And I\'ve put my initials under the hats.'],
                night: 'They look better by lamplight. We all do. Mind the heron, he\'s sharp.' },
            eu_tam: { post: [51, 49], name: 'Tam Winnick', look: 'eu_tam', home: 'The Hut on Legs', up: 7, to: 21, work: [8, 17], job: 'counting creaks', at: ['crackWalk', 'bridge', 'icePosts', 'jetty'], likes: ['fire', 'garden'], pub: 0.3, with: ['eu_bettany'],
                wants: 'Not to be frightened of the ice. Is the camp\'s ice inspector, on day nine of a two-year post.',
                says: ['Did you hear that? That was a creak. I\'m writing it down. I\'ve had four hundred since breakfast.', 'Juno says the cracks are only the ice stretching. I said, "Why\'s it stretching?" Juno said, "Why do YOU stretch?" I\'ve not slept since.', 'I sleep with a whistle. If I go through, I\'ll blow it. I tried it out, and something underneath whistled back.',
                    'I\'ve given the creaks names. Doris is by the bridge. She\'s not dangerous. She just wants somebody to know she\'s there.', 'It\'s nine miles thick where we\'re standing. I looked it up. I wish I\'d looked it up FIRST.', 'Doris went off just now, and I said "bless you". I think I might be all right here.'],
                night: 'I like it when there\'s two lamps on. One\'s a lamp. Two\'s a place.' }
        }
    });
}(SC));
