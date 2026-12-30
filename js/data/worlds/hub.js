/*
 * The Galactic Hub: everybody who lives aboard, quarter by quarter. (The plan of the place:
 * docs/worlds/OUTER.md. How it's drawn: docs/WORLDS.md.) The envoys and Nyx keep their old lines in data/maps.js and data/voices.js:
 * here they only get a home. They never leave their gates, so you can always find them.
 */
(function (SC) {
    'use strict';
    SC.world('hub', {
        W: 110, H: 81, seed: 2020, civ: null, sheets: ['hub', 'hubtown', 'hubgrown', 'hubfolk'], music: 'city',
        spawn: [54, 67], lander: [54, 65],
        keep: [[0, 0, 109, 52], [0, 53, 37, 83], [71, 53, 109, 83]], keepText: 'Not on the concourse. There\'s a form, and a queue for the form',
        names: [{ x: 54, y: 65, name: 'Arrivals' }, { x: 54, y: 35, name: 'The Concourse' }, { x: 54, y: 16, name: 'The Steps' }, { x: 30, y: 16, name: 'The Barricades' }, { x: 78, y: 16, name: 'The Open Question' }, { x: 30, y: 46, name: 'Dividend Row' }, { x: 78, y: 46, name: 'The Back Stairs' }, { x: 96, y: 35, name: 'The Slow Garden' }, { x: 12, y: 35, name: 'The Gallery' }],
        art: { ground: ['#8c81c6', '#948acc', '#9c92d2', '#a89edc', '#9694d6', '#a090d0'], dirt: ['#5c2a34', '#6c343a', '#784040', '#965646'], sand: ['#8ea0d4', '#a2b4e2', '#b0c2ec', '#d8e4fc'], field: ['#1e1a3a', '#262248', '#2e2a54', '#463e72'], green: ['#23505c', '#2c6864', '#377c6a', '#5cac7c'],
            pave: ['#5c3850', '#74485e', '#7e5066', '#6a4058', '#b07c74'], square: ['#a88448', '#dcc890', '#e6d49e', '#d0b87c', '#f8ecc0'],
            // The station was grown, a ring at a time, by something that lived here first. (Kept quiet, so people show up on it.)
            floor: function (x, y, C) { var k = Math.PI / 96, a = x * k, b = y * k, v = 2.2 * Math.sin(a + 0.8 * Math.sin(b)) + 1.7 * Math.cos(b - 0.9 * Math.sin(a + 1)) + 0.7 * Math.sin(2 * a + b) + 0.5 * Math.cos(a - 2 * b), t = v * 0.9, n = Math.floor(t), f = t - n; return f < 0.05 ? C[0] : f < 0.12 ? C[3] : C[[1, 2, 4, 5][((n % 4) + 4) % 4]]; },
            // The Empire's: gilt thread, in lozenges, each exactly like the last
            squares: function (x, y, C) { var u = (((x + 2 * y) % 48) + 48) % 48, v = (((x - 2 * y) % 48) + 48) % 48; if (u < 2 && v < 2) return C[0]; if (u < 2 || v < 2) return C[3]; return u > 18 && u < 30 && v > 18 && v < 30 ? C[4] : (u < 25) === (v < 25) ? C[1] : C[2]; },
            // The Corporation's: bubbles, trodden flat
            paving: function (x, y, C) { var r = Math.floor(y / 20), X = x + (r % 2 ? 12 : 0), a = X - Math.floor(X / 24) * 24 - 12, b = y - r * 20 - 10, d = Math.sqrt(a * a + b * b); return d > 11 ? C[0] : d > 10 ? C[3] : d > 6 && a < 0 && b < -2 && d < 8 ? C[4] : (r + Math.floor(X / 24)) % 3 ? C[1] : C[2]; } },
        air: { night: [150, 140, 214] }, day: { length: 480, starts: 12, dark: 0.45 }, late: [21, 6],
        words: { toPub: 'taking the long way round to the Long Way Round', eat: 'after a bowl of something', stroll: 'having a wander' },
        snores: ['You knock. Something inside turns over, all nine sides of it.', 'You knock. The door says, in a very small voice, that it isn\'t allowed to discuss who\'s asleep.', 'You knock. Two snores answer, in harmony. You feel as if you ought to clap.'],
        pub: { house: 'The Long Way Round', open: [12, 2], room: 14 },
        food: [{ at: 'noodles', from: 7, to: 23 }, { at: 'tea', from: 7, to: 20 }, { at: 'vending', from: 0, to: 24 }],
        places: { concourse: [54, 38], fountain: [54, 37], noodles: [43, 31], tea: [59, 31], bench: [60, 37], queue: [46, 37], departures: [48, 35], announce: [48, 31], bar: [73, 31], barberPole: [28, 31], lampEast: [77, 32], lampWest: [27, 32], barricade: [31, 25], brazier: [27, 18], catapult: [29, 23], posterWall: [33, 17], workshop: [27, 23], throneSteps: [54, 16], yellowLine: [62, 18], emperor: [48, 18], prasnianGate: [55, 26], choir: [77, 15], lectern: [73, 17], crystalWalk: [78, 18], questionStone: [79, 23], coin: [24, 48], ticker: [29, 48], vending: [37, 47], showroom: [34, 48], kitrinosGate: [40, 40], alley: [82, 47], crates: [74, 48], dock: [74, 45], skiff: [78, 48], shutShop: [77, 45], ordinary: [86, 45], movitonGate: [70, 40], garden: [94, 33], pond: [96, 37], flowers: [92, 34], bandstand: [13, 34] },

        ground: function (pen) {
            /* One body, grown in terraces: two rows of quarters to the north, the shops, the concourse, and two rows to the south. Three ways through: west, middle and east */
            pen.area('.', [[23, 7], [39, 7], [41, 5], [67, 5], [69, 7], [86, 7], [90, 11], [90, 27], [101, 28], [104, 31], [104, 37], [101, 40], [90, 41], [90, 52], [87, 55], [71, 55], [70, 53], [38, 53], [37, 55], [22, 55], [19, 52], [19, 41], [9, 40], [6, 37], [6, 31], [9, 28], [19, 27], [19, 11]], 0);
            pen.area('.', [[39, 50], [69, 50], [70, 53], [70, 72], [67, 75], [41, 75], [38, 72], [38, 53]], 0);      // Arrivals
            pen.area('d', [[23, 9], [39, 9], [40, 11], [40, 24], [21, 24], [20, 22], [20, 11]], 0); pen.rect('d', 38, 24, 40, 28);
            pen.area('s', [[42, 7], [66, 7], [68, 9], [68, 24], [40, 24], [40, 9]], 0); pen.rect('s', 52, 24, 56, 28);
            pen.area(':', [[69, 9], [86, 9], [89, 12], [89, 22], [87, 24], [68, 24], [68, 11]], 0); pen.rect(':', 68, 24, 70, 28);
            pen.area('c', [[21, 40], [50, 40], [50, 46], [48, 48], [40, 48], [38, 54], [23, 54], [20, 51], [20, 41]], 0); pen.rect('c', 38, 37, 40, 41);
            pen.area('f', [[58, 40], [88, 40], [89, 41], [89, 51], [86, 54], [70, 54], [68, 48], [60, 48], [58, 46]], 0); pen.rect('f', 68, 37, 70, 41);
            pen.area('g', [[91, 30], [101, 30], [103, 32], [103, 37], [100, 39], [91, 39], [89, 37], [89, 32]], 0.5, '.');
        },
        things: function (pen) {
            var put = pen.put, house = pen.house;
            function look(s, x, y, fp, lines, label) { put(s, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(s, x, y, fp, id, name, lines, reward) { put(s, x, y, { fp: fp, kind: 'lore', id: id, name: name, lines: lines, reward: reward }); }
            function each(s, l, o) { l.forEach(function (p) { put(s, p[0], p[1], o); }); }
            // Shoulder to shoulder, from x to the right: [what it looks like, how wide, its name (if you ever meet who lives there), what you read], or a number for a gap
            function row(x, y, list) { list.forEach(function (b) { if (b > 0) { x += b; return; } house(b[0], x, y, { fp: [b[1], 2], name: b[2] || undefined, lines: b[3] }); x += b[1]; }); }
            // Each envoy on their own carpet, between two standards, at the mouth of their own quarter
            [['prasnian', 54, 28], ['carnelian', 39, 31], ['hyacinite', 69, 31], ['kitrinos', 39, 37], ['moviton', 69, 37], ['nyx', 51, 45]].forEach(function (e) { put('rug_' + e[0], e[1], e[2], { kind: 'rug', pass: true }); [-1, 1].forEach(function (d) { put('std_' + e[0], e[1] + d, e[2] - 1, { pass: true }); }); });

            /* ---------- Arrivals ---------- */
            put('ah_pad', 53, 65, { fp: [3, 1], kind: 'rug', pass: true }); look('ah_ship0', 41, 72, [3, 1], ['A ship made out of a shell and a sail. A note on it says "BACK SOON". There\'s a ticket on the note.']); look('ah_ship1', 65, 71, [2, 1], ['A seed, with its feet out. It\'s come a very long way to be planted, and it\'s looking round first.']); put('ah_ship1', 41, 59, { fp: [2, 1] });
            put('hb_stargate', 52, 73, { fp: [5, 1], tall: true, label: 'Look', lines: ['Every Stargate in the galaxy comes out here. There\'s a brass plate: "PLEASE CHECK YOU HAVE ALL YOUR BELONGINGS, AND THAT THEY\'RE YOURS."'] });
            each('ah_light', [[51, 52], [57, 52], [40, 60], [68, 60], [47, 73], [61, 73]]); look('ah_snail', 47, 52, [2, 1], ['A luggage snail. It\'s been to more planets than you have, and it\'s still not late, because nobody\'s ever dared to ask.']); put('ah_snail', 64, 53, { fp: [2, 1] });
            look('ah_board', 59, 50, [4, 1], ['"ALL FACTIONS: straight ahead. NYX, ENQUIRIES and LOST PROPERTY: on the left as you come in."', 'The bottom line says "GEESE (1): DELAYED".'], 'Read');
            each('ah_seat', [[41, 53], [66, 56], [39, 66], [67, 66], [44, 53]], { fp: [2, 1] }); each('ah_pot', [[40, 56], [69, 63], [39, 69], [69, 70], [50, 49], [43, 52]]); each('ah_pods', [[44, 74], [64, 74], [68, 57], [40, 63], [69, 68]]); put('ah_vend', 46, 50); look('ah_stall1', 41, 50, [3, 1], ['"LAST HAT BEFORE HOME."']);

            /* ---------- The concourse: shops, shoulder to shoulder ---------- */
            put('ah_fountain', 52, 35, { fp: [5, 2], kind: 'lore', id: 'fountain', name: 'The Fountain of Accord', lines: ['Five jets of light, one for each of the factions. They were meant to go off together. Nobody would agree who went first.', 'So they take it in turns. It\'s the longest thing that\'s ever been agreed on here.'], reward: { exotic: 10 } });
            row(21, 29, [
                ['ah_coral0', 2, null, ['Rooms to let. Four of them want a south-facing window. There isn\'t a south.']],
                ['ah_snooze', 4, 'The Snooze', ['The Snooze: a hotel of drawers. "YOU PUSH, WE SLIDE." One of the drawers is singing itself to sleep.']],
                ['ah_barber', 3, 'Snell\'s, Barber', ['"HAIR, HORNS, FINS and FOLIAGE. NO APPOINTMENT NEEDED. BRING A BOOK." There are quite a lot of books.', 'The shop could do with a trim itself. It\'s next.']],
                ['ah_clinic', 3, 'The Clinic', ['The Clinic. An eye chart, in nine alphabets. The bottom line\'s just a very small picture of a doctor, looking worried.']],
                ['ah_coral3', 2, null, ['A name by every bell. The top one says "ME". So does the one under it. There\'s been a letter about it.']],
                ['ah_lost', 3, 'Lost Property', ['Lost Property. In the chambers: a left moon, a small brass hope, and a shelf of single gloves, all facing the door.']]]);
            row(41, 29, [
                ['ah_noodle', 4, 'Zsu\'s Noodles', ['Zsu\'s Noodles. "SMALL. MEDIUM. LARGE (PLEASE SIGN)." There\'s a wall of photographs of people who didn\'t finish.']],
                ['ah_coral1', 2, null, ['Third floor: a trombone. Second floor: somebody knocking on the ceiling, in time.']],
                ['ah_announce', 3, 'The Announcer\'s Box', ['The Announcer\'s Box. "Krrrsh," it says, warmly, to nobody in particular. Everybody checks their tickets.']],
                ['ah_queue', 2, 'The Queue Office', ['The Queue Office. "NOW SERVING: 355." The ticket you\'ve pulled says 356. It\'s said that all day.']]]);
            row(57, 29, [
                ['ah_tea', 4, 'The Tea House', ['The Tea House. A leaflet by the door: "SO YOU ARE THINKING OF HAVING A CUP OF TEA". It\'s forty pages long, and it\'s been thrown away.']],
                ['ah_coral2', 2, null, ['Every hole has a light in it. One goes off, and you hear somebody say "Sorry."']],
                1,
                ['ah_luggage', 4, 'Left Luggage', ['"LEFT LUGGAGE. RIGHT LUGGAGE: SEE NEXT DOOR." There\'s no next door. People keep looking.']]]);
            row(71, 29, [
                ['ah_bar', 5, 'The Long Way Round', ['The Long Way Round. It was a flying saucer. The pilot came in for one drink and to ask directions, and got both.', 'Up the ramp: laughing, a piano with too many keys, and somebody explaining something with their whole body.']],
                ['ah_lampRoom', 3, 'The Lamp Room', ['The Lamp Room. All the little lamps that aren\'t on shift, and one armchair, turned to face them.']],
                ['ah_fireproof', 2, 'The Fireproof Room', ['A stone egg with a bucket outside, and another bucket, and a note: "OUT. WELL, NOT OUT OUT."']],
                ['ah_coral0', 2, null, ['A notice: "THE LIFT IS RESTING." There\'s a small blanket on the lift.']],
                ['ah_coral3', 2, null, ['Somebody\'s growing beans out of every window. It might be the beans who live here.']]]);
            [[22, 34, ['Fruit, by the look of it. The fruit\'s looking back.']], [27, 34, ['"HATS. ONE SIZE. YOU MAY NEED TO CHANGE HEADS."']], [32, 34, ['A stall of ears. "TRY A PAIR." You can hear somebody trying a pair on the far side of the station.']], [42, 34, ['Second-hand moons, small. "NOT A TOY." Next to that: "ALSO TOYS."']], [61, 34, ['Bottled weather. The drizzle\'s from home. You\'d know it anywhere.']], [73, 34, ['Souvenirs. A tea towel of the station. It\'s a map. It\'s the only map. They\'ve sold the other one.']], [78, 34, ['"KNOTS. SOME ASSEMBLY REQUIRED." The knots are very good. Nobody\'s been able to buy one, because of the string.']], [83, 34, ['Pickled lightning. You\'re to eat it quickly, and not to be holding a spoon.']]].forEach(function (p, i) { look('ah_stall' + ['', '1', '3', '2', '2', '1', '3', ''][i], p[0], p[1], [3, 1], p[2]); });
            look('ah_board', 46, 34, [4, 1], ['DEPARTURES. "THE RIM: on time. THE CORE: by invitation. LEICESTER: gone."'], 'Read');
            each('ah_rope', [[44, 36], [47, 36], [44, 38], [47, 38]], { fp: [2, 1] }); each('ah_seat', [[25, 36], [30, 36], [35, 35], [58, 36], [65, 34], [76, 36], [81, 36], [86, 35]], { fp: [2, 1] }); each('ah_pot', [[21, 32], [26, 33], [31, 33], [36, 33], [41, 33], [60, 33], [65, 32], [72, 33], [77, 33], [82, 33], [87, 32], [23, 38], [34, 38], [74, 38], [85, 38], [61, 38]]);
            each('ah_light', [[25, 33], [30, 33], [35, 32], [21, 36], [28, 38], [42, 36], [50, 32], [58, 32], [64, 36], [66, 38], [72, 36], [76, 33], [81, 33], [86, 33], [79, 38], [88, 36]]); each('ah_snail', [[31, 38], [82, 38]], { fp: [2, 1] }); put('ah_vend', 37, 34); put('ah_vend', 71, 34); each('ah_pods', [[20, 34], [88, 33], [25, 38], [63, 38], [76, 38], [66, 36]]);
            look('hb_umbrella', 57, 45, [1, 1], ['An umbrella, in a stand, orange, never opened. The label says "MO\'S GENERAL STORE, HARTLEY". You\'re a very long way from Hartley.', 'You leave it where it is. It looks as though it\'s waiting for somebody.']);
            each('ah_pot', [[50, 40], [58, 40], [50, 47], [58, 47]]); each('ah_light', [[51, 40], [57, 40]]); each('ah_seat', [[56, 47]], { fp: [2, 1] });

            /* ---------- The Steps: the Prasnian Empire ---------- */
            row(41, 13, [
                ['ah_praCell', 3, null, ['Someone\'s practising a speech. It starts "Unaccustomed as you are."']],
                ['ah_praFan', 5, 'The Portrait House', ['The Emperor, in oils. Today he\'s got a parrot. It\'s on his hat. It looks more like a parrot than he looks like an emperor.']],
                ['ah_praSpire', 2, null, ['Nine floors of clerks. You can tell the rank by the size of the sigh.']],
                1,
                ['ah_praBud', 5, 'The Throne Annexe', ['The Throne Annexe. The real throne\'s on the homeworld. This one\'s for practice. There\'s a cushion on it with a small scorch mark, in the shape of a wheel.']],
                ['ah_praSpire', 2, null, ['"MINISTRY OF STAIRS." It\'s all on the ground floor. They\'re very sensitive about it.']],
                ['ah_praCell', 3, 'The Guardhouse', ['The Guardhouse. Spears in the rack, helmets on the shelf, and nine pairs of plimsolls.']],
                ['ah_praCell', 3, null, ['A captain lives here. The plates are counted every morning. This morning there was one too many, and nobody\'s said.']]]);
            row(41, 21, [
                ['ah_praSpire', 2, null, ['The Bureau of Ribbons. It\'s tied up.']],
                ['ah_praBell', 3, 'The Herald\'s Loft', ['The Herald\'s Loft. Three trumpets on the wall, each quieter than the last. The end one\'s made of felt.']],
                ['ah_praCell', 3, null, ['The Duchess of Somewhere. She\'s forgotten where. It\'s a matter of great delicacy, and there\'s a globe in the hall.']],
                ['ah_praSpire', 2, null, ['A brass plate: "PLEASE BOW. (THE LINTEL WON\'T.)"']]]);
            row(58, 21, [
                ['ah_praSpire', 2, null, ['The Office of Correct Hats. A very small hat is being shown out.']],
                ['ah_praFan', 5, null, ['All the eyes follow you across the lane. One of them winks, and is spoken to by the others.']],
                ['ah_praCell', 3, null, ['"THE EMPRESS DOWAGER. PLEASE KNOCK SINCERELY."']]]);
            lore('hb_emperor', 48, 16, [2, 1], 'emperor', 'His Majesty, in gold', ['The Emperor of the galaxy, twelve feet tall, in solid gold. He looks a little as if he\'d rather sit down.', 'Round the back, low down, where only a cleaner would see it, there\'s a tiny engraved mouse.'], { gold: 60 });
            lore('hb_net', 61, 15, [3, 1], 'yellowLine', 'The yellow line', ['A yellow line, guarded day and night for eleven years. There\'s a net across it.', 'The score\'s chalked on the floor. The Empire\'s losing to a coat.'], { silver: 40 });
            [[58, 16], [61, 16], [64, 16]].forEach(function (p) { put('hb_line', p[0], p[1], { fp: [3, 1], kind: 'rug', pass: true }); }); each('ah_curl', [[51, 14], [57, 14], [51, 19], [57, 19], [51, 23], [57, 23], [43, 15], [67, 14]]); each('ah_rope', [[50, 17], [57, 17]], { fp: [2, 1] }); each('ah_lampPra', [[46, 15], [65, 15], [51, 21], [57, 21], [42, 23], [47, 23], [61, 23], [66, 23], [51, 26], [57, 26]]); each('ah_seat', [[44, 23], [63, 23]], { fp: [2, 1] });

            /* ---------- The Barricades: the Carnelian Resistance ---------- */
            row(21, 13, [
                ['ah_carSpire', 2, null, ['A watch-fire. Someone\'s up there. "Who goes there?" they shout. You tell them. "Oh, lovely," they shout.']],
                ['ah_carHall', 4, 'The Meeting Hall', ['The Meeting Hall. "AGENDA. 1: Overthrow. 2: Any other business." Item two has a lot of minutes.']],
                ['ah_carDen', 3, 'Bunkhouse One', ['Bunkhouse One. A list of demands is pinned by the way in, in crayon. "NO BEDTIM." Below that, in pencil: "Seen. H."']],
                ['ah_carHorn', 4, 'The Print Shop', ['The Print Shop. The sign says "PRITN". There\'s a waiting list for the sign.']],
                ['ah_carSpire', 2, null, ['They light this one when something\'s about to happen. It\'s been lit since the spring. Something must be taking its time.']],
                ['ah_carLong', 4, null, ['A family of nine, four uncles, and a drum. The drum\'s got its own bed.']]]);
            row(21, 21, [
                ['ah_carLong', 4, 'Bunkhouse Two', ['Bunkhouse Two. Balls of wool, a rocking chair, and forty balaclavas with nowhere to look out of.']],
                ['ah_carDen', 3, null, ['You can smell soup. A voice says, "It\'s not soup, it\'s glue." Another voice says, "Now you tell me."']],
                4,
                ['ah_carSpire', 2, null, ['A rope ladder of somebody\'s old horns. "PLEASE COUNT THEM BACK DOWN."']],
                ['ah_carDen', 3, null, ['A hide with a map tattooed on it. It was somebody\'s idea of a holiday.']]]);
            look('ah_hidePosters', 32, 15, [3, 1], ['"WE WILL NOT BE QUITE." "DOWN WITH THE UMPIRE." "BRAED." They\'re all signed and numbered.']);
            look('hb_catapult', 28, 21, [3, 1], ['A siege catapult in slippers. It\'s loaded with a cushion. The cushion has a stamp on it: "RETURN TO SENDER, FOUR O\'CLOCK".']);
            put('hb_brazier', 27, 16); each('ah_barricade', [[25, 24], [30, 24], [35, 24], [36, 16]], { fp: [3, 1] }); each('ah_pods', [[22, 15], [30, 15], [28, 19], [22, 23]]); each('ah_seat', [[24, 16], [29, 16]], { fp: [2, 1] }); each('ah_lampCar', [[21, 16], [31, 14], [39, 15], [24, 23], [34, 23], [38, 26], [40, 26]]); each('ah_pods', [[39, 19], [21, 24], [23, 24]]);

            /* ---------- The Open Question: the Hyacinite Congregation ---------- */
            row(68, 13, [
                ['ah_hyaLib', 4, 'The Library of Questions', ['The Library of Questions. Over the way in: "IS THIS THE LIBRARY?"', 'The returns box asks, politely, if you\'re sure.']],
                ['ah_hyaRing', 3, null, ['Somebody in the middle, thinking. You ask what about. "I was hoping you\'d know," they say.']],
                ['ah_hyaChoir', 5, 'The Choir House', ['The whole building hums. You put your hand on it, and it goes up a semitone, and blushes.']],
                ['ah_hyaCell', 3, 'The Novices\' House', ['The Novices\' House. "WIPE YOUR FEET." Under it, in eleven different hands: "Why?"']],
                ['ah_hyaRing', 3, null, ['It only goes round when nobody\'s watching. You turn away. You turn back. It looks innocent.']]]);
            row(71, 21, [
                ['ah_hyaRing', 3, null, ['"PLEASE DO NOT ANSWER THE BELL. IT IS RHETORICAL."']],
                ['ah_hyaCell', 3, null, ['A hermit. There\'s a list of visiting hours. There\'s a list of visitors. It\'s a very sociable hermit.']],
                4,
                ['ah_hyaLib', 4, null, ['The annexe, for questions that got too big. Something inside says "But what IS a Tuesday?" and the whole shelf groans.']],
                ['ah_hyaCell', 3, null, ['Whoever lives here has left a note for the milkman. It asks him if he\'s happy.']]]);
            lore('hb_question', 78, 21, [2, 1], 'questionStone', 'The Question', ['A question mark, carved from one crystal. Nobody knows what the question was. That\'s considered the best thing about it.', 'You think of one. The stone lights up very slightly, as if it\'d been hoping it was that one.'], { science: 400 });
            look('ah_tablet', 73, 15, [1, 1], ['A page, open, in the air. "Q. 1: Who left this open?" That\'s the only thing on it.']); [[70, 16, 0], [76, 15, 1], [82, 16, 2], [87, 15, 0], [88, 19, 1], [73, 23, 2], [77, 24, 0], [82, 24, 1], [86, 23, 2], [88, 13, 2], [69, 19, 1]].forEach(function (p) { put('hb_crystal' + p[2], p[0], p[1]); }); each('ah_seat', [[78, 16], [84, 16], [74, 24], [84, 24]], { fp: [2, 1] }); each('ah_lampHya', [[69, 15], [75, 16], [81, 15], [86, 16], [72, 24], [80, 23], [68, 26], [70, 26], [88, 23]]);

            /* ---------- Dividend Row: the Kitrinos Corporation ---------- */
            row(21, 43, [
                ['ah_kitBank', 4, 'The Bank of Everything', ['The Bank of Everything. "YOUR MONEY IS SAFE WITH US. SO IS YOUR HOUSE, AND TUESDAY."']],
                ['ah_kitHeap', 5, 'Kitrinos Tower', ['Kitrinos Tower. "WE DO WHAT WE DO, BETTER." Somebody with a folder comes out, looks at the folder, and goes back in. That\'s nine times.']],
                ['ah_kitClutch', 3, 'The Staff Quarters', ['Bubbles A, B, Z and D. C is on nine. One\'s got a geranium in it. There\'s been a memo about it.']],
                ['ah_kitShow', 3, 'The Show Home', ['The Show Home. Everything\'s perfect. You knock on it, and the whole kitchen moves.']],
                ['ah_kitPod', 2, 'The Guard Lodge', ['"SAFE." A price list for safety: "Being watched over, 4. Being watched over warmly, 5. A nod, free" and then "free" underlined, twice, with a little sun.']]]);
            row(41, 43, [
                ['ah_kitClutch', 3, null, ['The Department of Rounding Up. It has a sister department. They don\'t speak.']],
                ['ah_kitPod', 2, null, ['A complaints bubble. You lean in and complain. "Thank you," it says. "That\'ll be two."']],
                ['ah_kitShow', 3, null, ['A boardroom with one chair. They take it in turns to agree.']]]);
            row(21, 51, [
                ['ah_kitPod', 2, null, ['The Vice-President of This Bubble. It\'s on a card. They\'ve given you the card. They\'d like it back.']],
                ['ah_kitClutch', 3, null, ['Somebody\'s moved up a bubble. There\'s a cake, and a form about the cake.']],
                ['ah_kitHeap', 5, null, ['The old head office. They kept it on for the echo. It says "profit" back, but slightly sadly.']],
                ['ah_kitShow', 3, null, ['Sold. The new owner stands in the middle with their arms in, being careful.']],
                ['ah_kitClutch', 3, null, ['Night shift. Eight small nightcaps, and one small bowler hat, just in case.']]]);
            look('hb_moon', 33, 46, [2, 1], ['FOR SALE: ONE MOON. "Compact. Characterful. Some water." There\'s a bucket under it. The bucket\'s included.']);
            lore('hb_coin', 23, 46, [2, 1], 'bigCoin', 'The Big Coin', ['A coin as tall as a house. It\'s worth exactly one credit. It cost nine hundred to make.', 'If you look along the edge, someone\'s written the whole company song. It\'s only got the one note.'], { gold: 50 });
            look('ah_ticker', 28, 46, [3, 1], ['Moons, hats and butter, on sticks. Moons are up. Butter\'s steady. The hats one\'s new. It goes up, and up, and somebody\'s sent for a longer stick.']); each('ah_vend', [[37, 45], [42, 46], [36, 53]]); each('ah_pot', [[21, 46], [31, 45], [47, 45], [22, 53], [33, 53]]); each('ah_seat', [[45, 46], [24, 53], [30, 53]], { fp: [2, 1] }); each('ah_lampKit', [[26, 45], [32, 45], [37, 40], [41, 40], [49, 44], [27, 53], [36, 46], [38, 50], [21, 53]]); put('ah_snail', 34, 53, { fp: [2, 1] }); each('ah_pods', [[44, 47], [20, 45], [28, 53]]);

            /* ---------- The Back Stairs: the Moviton Syndicate ---------- */
            row(59, 43, [
                ['ah_movStack', 3, null, ['You knock at the bottom one. The middle one says nobody\'s in. The top one says, "Who\'s asking?"']],
                ['ah_movNest', 3, null, ['A hull on tiptoe. It\'s pretending to be further away than it is.']],
                ['ah_movShell', 3, null, ['"PLUMBER." There\'s no plumbing on the station. He\'s very busy.']]]);
            row(71, 43, [
                ['ah_movHull', 5, 'Dock Nine', ['Dock Nine. There isn\'t a Dock Eight. If you ask about Dock Eight, everybody whistles.']],
                ['ah_movShell', 3, 'The Shut Shop', ['"SHUT." The light\'s on. There\'s a bell. There\'s a chair by the bell. "SHUT," says the back of the sign as well.']],
                ['ah_movNest', 3, 'The Net Loft', ['A loft over a net. There\'s a trail of turnips going up one leg. It looks as if it\'d like to be followed.']],
                ['ah_movStack', 3, null, ['All three eyes are shut. Then, one at a time, they check whether you\'ve gone.']]]);
            row(71, 51, [
                ['ah_movNest', 3, null, ['A line of washing: nine coats, all with the collar up.']],
                ['ah_movStack', 3, null, ['It wasn\'t here on Monday. It says it was. It\'s got a witness. It\'s the witness.']],
                ['ah_movHull', 5, null, ['It says "NOT A BOAT" on the side, in fresh paint. There\'s an anchor under a tea towel.']],
                ['ah_movShell', 3, null, ['Somebody\'s let this shell to somebody who\'s let it to somebody. The rent goes round and round, like the shell.']],
                ['ah_movStack', 3, null, ['The Syndicate\'s head office, if anyone asks. If anyone asks, it isn\'t.']]]);
            put('hb_ordinary', 86, 43, { fp: [1, 1], tall: true, kind: 'lore', id: 'ordinary', name: 'A Perfectly Ordinary Door', lines: ['A door, in a frame, on its own. It\'s the only one of its kind on the station, and people come to look. There\'s nothing behind it. You walk all the way round to check.', 'From the inside, very faintly, somebody says "Come in!" And then, "Or don\'t. Either\'s fine. It\'s nice to be asked."'], reward: { antimatter: 10 } });
            look('hb_skiff', 77, 46, [3, 1], ['The fastest ship in the galaxy. On the dashboard, where the compass goes, there\'s a jam jar with a leaf in it.']); look('hb_turnips', 82, 45, [1, 1], ['A crate of turnips, hidden under a cloth. On the cloth: "NOT TURNIPS".']);
            each('ah_pods', [[72, 45], [74, 46], [83, 46], [87, 46], [61, 46], [65, 46], [73, 53], [83, 53], [88, 49], [80, 53]]); each('ah_pods', [[73, 45], [85, 46], [76, 53], [63, 47], [66, 45], [86, 53]]); each('ah_lampMov', [[76, 45], [84, 45], [67, 40], [71, 40], [59, 45], [64, 45], [71, 53], [78, 53], [85, 53], [70, 50]]); each('ah_seat', [[81, 46], [81, 53], [67, 46]], { fp: [2, 1] });

            /* ---------- The Slow Garden, and the Gallery ---------- */
            put('ah_pond', 94, 35, { fp: [5, 2], label: 'Look', lines: ['A pond with the sky in it. Not this sky. It has more stars in it, and one of them\'s a fish.'] });
            house('ah_shed', 100, 32, { fp: [2, 2], name: 'The Potting Shed', lines: ['The Potting Shed. Rows of flowers in little chairs. One of them\'s dressed to go out.'] });
            [[91, 31], [96, 31], [103, 35], [103, 32], [92, 39], [97, 39], [98, 30]].forEach(function (p, i) { put('hb_tree' + i % 3, p[0], p[1]); }); [[93, 32, 'A'], [98, 32, 'C'], [101, 36, 'B'], [91, 36, 'B'], [95, 38, 'A'], [100, 38, 'C'], [90, 34, 'A'], [94, 31, 'B']].forEach(function (p) { put('hb_bed' + p[2], p[0], p[1], { pass: true }); });
            lore('ah_seat', 94, 39, [2, 1], 'slowBench', 'The slow bench', ['A row of seats, facing nothing in particular. You sit down. After a while, something leans on you. It\'s a daisy.', 'Nobody announces anything.'], { exotic: 5 }); put('ah_seat', 99, 39, { fp: [2, 1] }); look('ah_tablet', 89, 31, [1, 1], ['"THE SLOW GARDEN. Please turn off your voice."']);
            lore('hb_starmap', 9, 37, [2, 1], 'starmap', 'A galactic map', ['A map of the galaxy, ten thousand stars marked in light.', 'Yours is a tiny dot near the edge, labelled "Sol (backwater)". Two stars out of five. "Nice biscuits."']);
            house('ah_band', 11, 32, { fp: [4, 2], name: 'The Bandstand', lines: ['The Bandstand. There\'s a tune chalked on the floor. It\'s mostly the places where there isn\'t one.'] }); each('ah_seat', [[9, 35], [12, 36], [15, 35], [16, 38]], { fp: [2, 1] }); each('ah_light', [[9, 32], [16, 32], [8, 38], [18, 36]]); each('ah_pot', [[8, 34], [17, 31], [15, 39], [18, 39], [18, 33]]); look('ah_board', 11, 39, [4, 1], ['"WHAT\'S ON. Today: a gap. Tomorrow: a longer gap, by popular request."'], 'Read');
        },
        sound: { beds: { vents: 0.3, deep: 0.25 }, calls: { bingbong: [1.6, 0.5], blip: [3, 0.4] }, voice: 'alien', steps: { '.': 'tile', c: 'carpet', s: 'stone', d: 'dirt', ':': 'gravel', g: 'grass', f: 'metal' }, night: { calls: { cricket: [3, 0.2] } },
            near: [{ at: [54, 35], far: 24, hours: [6, 23], calls: { alien: [26, 0.45] } }, { at: [54, 35], far: 8, beds: { stream: 0.35 } }, { at: [42, 29], far: 7, hours: [7, 23], calls: { crackle: [30, 0.5], glass: [8, 0.5] } }, { at: [73, 30], far: 9, hours: [12, 2], calls: { alien: [50, 0.5], glass: [16, 0.6] } },
                { at: [79, 13], far: 12, calls: { choir: [7, 0.8] } }, { at: [32, 13], far: 7, hours: [11, 19], beds: { machines: 0.4 } }, { at: [27, 16], far: 7, beds: { hearth: 0.5 }, calls: { crackle: [30, 0.5] } }, { at: [96, 35], far: 10, beds: { water: 0.25 }, calls: { bird: [5, 0.4], lap: [8, 0.4] } }, { at: [79, 45], far: 12, calls: { rigging: [6, 0.5], creak: [5, 0.6] } }],
            make: { calls: {
                bingbong: function (k, t, v, out) { k.ping('sine', 660, 660, t, 0.01, 0.7, v * 0.07, out); k.ping('sine', 523, 523, t + 0.42, 0.01, 1, v * 0.07, out); k.voice(t + 1.2, v * 0.12, k.filter('bandpass', 1500, 1.2, out), 170, 1.6, 7); },
                choir: function (k, t, v, out) { [196, 247, 294, 392, 494].forEach(function (q, i) { k.ping('sine', q, q, t + i * 0.22, 0.7, 2.8, v * 0.045, out); }); } } } },

        /* ---------- Who lives here ---------- */
        people: {
            nyx: { post: [51, 45] },
            carnelian: { post: [39, 31] },
            prasnian: { post: [54, 28] },
            hyacinite: { post: [69, 31] },
            kitrinos: { post: [39, 37] },
            moviton: { post: [69, 37] },

            /* ---------- The Barricades: the Carnelian Resistance ---------- */
            hb_rukka: { post: [25, 15], name: 'Rukka Thorn', look: 'hb_rukka', home: 'The Meeting Hall', up: 7, to: 23, work: [9, 18], job: 'chairing', at: ['The Meeting Hall', 'barricade'], likes: ['brazier', 'concourse'], pub: 0.6, with: ['hb_hessa'],
                wants: 'A quorum. The revolution needs seven people in a room, and the most she has had is six and a coat.',
                says: ['We rise at dawn! If there are seven of us. It\'s in the rules. I wrote the rules. I was very young.', 'Six came on Wednesday. I counted twice. Then I counted a coat, and somebody raised a point of order.', 'We\'ve voted to lower it to six. It can\'t pass. There were only five there for the vote.',
                    'Seven! We had SEVEN! The guard from next door had come in to complain about the noise. He seconded the biscuits.', 'We\'ve got a quorum every week now. We\'ve not overthrown anything. The minutes are beautiful.', 'Freedom, equality, and could the last one out please stack the chairs.'],
                night: 'I lie awake planning the new world. So far it\'s got better chairs.' },
            hb_dag: { post: [29, 23], name: 'Dag Emberhorn', look: 'hb_dag', home: 'Bunkhouse One', up: 6, to: 22, work: [8, 17], job: 'adjusting the catapult', at: ['catapult'], likes: ['brazier', 'workshop'], pub: 0.75, with: ['hb_ikk'],
                wants: 'To fire the catapult, once, within the station\'s noise regulations.',
                says: ['That\'s a siege catapult, that. Built it myself. Never fired. Station rules say nothing louder than a sneeze.', 'I\'ve padded the arm, and I\'ve put slippers on the wheels. She\'s down to a cough.', 'We loaded her with a cushion. It went as far as the Empire. They\'ve kept it. They\'ve put it on the THRONE.',
                    'The Prasnians sent the cushion back. By catapult. There was a note pinned to it. "Again?"', 'Thursdays, we do. Four o\'clock. Cushions only. I\'ve never known a war like it.', 'Don\'t stand there. Well, do, if you\'re tired. It\'s a very soft one coming.'],
                night: 'I oil her at night. Slowly. You can hear a squeak from here to the throne room, and they\'ve got a lad who writes them down.' },
            hb_hessa: { post: [26, 18], name: 'Old Hessa', look: 'hb_hessa', home: 'Bunkhouse Two', up: 8, to: 21, work: [10, 17], job: 'knitting for the cause', at: ['brazier', 'The Meeting Hall'], likes: ['garden', 'concourse'], pub: 0.35, with: ['hb_rukka', 'hb_trellis'],
                wants: 'To knit everybody in the Resistance a balaclava. Keeps forgetting the eyes.',
                says: ['Try this on, lamb. It\'s a balaclava. For the uprising. ...Where\'ve you gone?', 'I forgot the eyes. I did forty before anybody said. They\'d all been so brave about the walls.', 'I put the eyes in the next lot. I put in six each, to make up for it. They look like colanders.',
                    'The one with six holes fits that jelly doctor from the concourse. First time I\'ve ever seen a doctor cry, and I\'ve met a few on duty.', 'I was at the first uprising, you know. It was a Tuesday. I\'d brought sandwiches. We all sat down to eat them, and that\'s how the peace happened.', 'Hold the wool, would you? No, you needn\'t say anything. That\'s what the wool\'s for.'],
                night: 'I can do it in the dark. I think that might be how we got here.' },
            hb_vexley: { post: [32, 17], name: 'Tarn Vexley', look: 'hb_vexley', home: 'The Print Shop', up: 10, to: 1, work: [11, 19], job: 'setting the type', at: ['The Print Shop', 'posterWall'], likes: ['posterWall', 'bar'], pub: 0.7, shy: 0.3, with: ['hb_wim'],
                wants: 'To print a rousing slogan with no mistakes in it.',
                says: ['Have you seen the posters? "WE WILL NOT BE QUITE". It was meant to be QUIET. I\'d printed nine hundred.', 'I corrected it. "WE WILL NOT BE QUITE QUIET." It\'s had a tremendous response from people who are fairly loud.', 'Then it was "DOWN WITH THE UMPIRE". I\'ve had letters of support from every cricketer in the quadrant.',
                    'I got one right! "BREAD FOR ALL". Every letter perfect. The bakers\' guild has sued.', 'They collect them now, the wrong ones. There\'s a waiting list. I\'ve started making mistakes on purpose, and I can\'t. They keep coming out spelt correctly.', 'It\'s the full stop I\'m proudest of. You can feel it mean it.'],
                night: 'The ink\'s drying. You can\'t hurry ink, and you can\'t leave it alone with the letter Q.' },
            hb_ikk: { post: [33, 25], name: 'Little Ikk', look: 'hb_ikk', home: 'Bunkhouse One', up: 7, to: 20, work: [9, 16], job: 'overthrowing bedtime', at: ['barricade', 'catapult', 'fountain'], likes: ['pond', 'fountain'], pub: 0, with: ['hb_dag', 'hb_minnow'],
                wants: 'Bedtime abolished. Has a list of demands and nobody senior enough to give it to.',
                says: ['I have DEMANDS. One. No bedtime. Two. I\'ve lost two. Three. See one.', 'I took it to the Envoy. She said it was a very strong document. She asked who\'d coloured it in.', 'I stayed up ALL night. It\'s really long. There\'s nobody in the middle bit.',
                    'I\'ve let bedtime back in. It has to knock.', 'I\'m doing vegetables next. I\'ve got the carrots on my side. They\'re worried.'],
                night: 'I\'m not up. This is a protest. It\'s a sit-in. It\'s a LYING-down-in, in a minute.' },

            /* ---------- The Steps: the Prasnian Empire ---------- */
            hb_vass: { post: [55, 15], name: 'Lord Quillibrand Vass', look: 'hb_vass', home: 'The Throne Annexe', up: 9, to: 22, work: [10, 17], job: 'supervising the kneeling', at: ['throneSteps', 'The Throne Annexe'], likes: ['emperor', 'tea'], pub: 0.3, with: ['hb_ysolde'],
                wants: 'To kneel properly before the Emperor. His knees have resigned.',
                says: ['I am the Imperial Under-Secretary for Kneeling. I can get down. I have been getting up since the spring.', 'I have introduced a "kneel in spirit". One closes the eyes and thinks of a floor.', 'The Emperor visited. All of us knelt in spirit. From the outside, it looked exactly like standing about. He was very quiet.',
                    'He wrote to me himself. His knees are dreadful too. He has been longing for somebody to say.', 'There is now an Imperial Cushion. It arrived by air, from the enemy. I have knelt on it. I may never be seen again.', 'You may approach. You may also sit. It is a great relief to be able to tell people that.'],
                night: 'I am kneeling by the bed. Not in prayer. I dropped a slipper at nine o\'clock.' },
            hb_bolder: { post: [64, 17], name: 'Guard Bolder', look: 'hb_bolder', home: 'The Guardhouse', up: 6, to: 22, work: [7, 19], job: 'guarding the yellow line', at: ['yellowLine'], likes: ['fountain', 'throneSteps'], pub: 0.5, with: ['hb_rukka', 'hb_ferrous'],
                wants: 'To know what the yellow line is for. Has guarded it for eleven years and is too embarrassed to ask.',
                says: ['Stand behind the yellow line, please. It\'s... for your safety. Or its safety. One of you is in danger.', 'I asked the Captain what it\'s for. He said, "Good question, Bolder," and I saw his eyes, and he didn\'t know EITHER.', 'I stepped over it last night. Nothing happened. I stepped back again. I\'ve told nobody, and I\'ve hardly eaten.',
                    'I found the old plans. It was the edge of a table tennis court.', 'We\'ve got a net now. I still guard the line. Somebody\'s got to say if it was in.', 'Out! ...Sorry. Force of habit. You were miles in.'],
                night: 'It glows, you know, after lights out. I\'ve never felt so important in my life.' },
            hb_ysolde: { post: [49, 18], name: 'Dame Ysolde Vane', look: 'hb_ysolde', home: 'The Portrait House', up: 8, to: 22, work: [9, 17], job: 'dusting the Emperor', at: ['emperor', 'The Portrait House'], likes: ['throneSteps', 'garden'], pub: 0.25, shy: 0.4, with: ['hb_vass'],
                wants: 'To discover who is improving the Emperor\'s portrait by night.',
                says: ['The Emperor\'s portrait has a moustache this morning. It had none yesterday. It is a very GOOD moustache.', 'I scrubbed it off. The next day, he had spectacles. They were his exact prescription.', 'I hid behind the curtain all night, and I saw who it was. It was His Majesty. In socks. With a very small brush.',
                    'He says he only ever wanted to look like somebody\'s uncle.', 'I have ordered him a better brush. There is a parrot now. We tell visitors it was always there.', 'Do admire the hat. He is unsure about the hat.'],
                night: 'I put out a jam jar of clean water before I lock up. I do not say why. The Palace would rather I didn\'t.' },
            hb_fenn: { post: [54, 23], name: 'Trumpeter Fenn', look: 'hb_fenn', home: 'The Herald\'s Loft', up: 7, to: 23, work: [8, 18], job: 'sounding the fanfare', at: ['throneSteps', 'prasnianGate'], likes: ['bandstand', 'garden'], pub: 0.65, with: ['hb_cadence'],
                wants: 'To play something soft. The Empire has only ever ordered fanfares.',
                says: ['TA-DAAA. Sorry. I\'m obliged to. You came round a corner.', 'There\'s a fanfare for lunch. There\'s a fanfare for the END of lunch. I\'ve an uncle who does nothing but doors.', 'I wrote a quiet one. I played it under a blanket. My landlady said it was the best thing she\'d ever nearly heard.',
                    'The Emperor\'s baby wouldn\'t settle. They sent for me by mistake. I played it, and the baby slept. So did nine guards. So did I.', 'They\'ve put me down as Imperial Hush. I\'ve a badge. It\'s felt.', 'Ta-da. ...That\'s all it needs, you know. It only ever needed that.'],
                night: 'Lean in. This is the one about snow. I\'ve never seen any. I think I\'ve got it about right.' },

            /* ---------- The Open Question: the Hyacinite Congregation ---------- */
            hb_ione: { post: [71, 15], name: 'Reader Ione', look: 'hb_ione', home: 'The Library of Questions', up: 7, to: 22, work: [8, 19], job: 'shelving questions', at: ['The Library of Questions', 'lectern'], likes: ['crystalWalk', 'tea'], pub: 0.2, shy: 0.4, with: ['hb_tessel'],
                wants: 'To get rid of the one book of answers without anyone finding out she has read it.',
                says: ['Every book here is a question. "Where?" is on the second floor. "Why?" has its own wing. "What was that?" is on loan.', 'Between ourselves, there is one book of answers. It came in with a bequest. I keep it under "Drains".', 'I looked. I only looked at page one. It said "No". I have no idea what to.',
                    'I read it all. Forty pages: "No. Tuesday. A sort of shed. Yes, but not to you." I have never wanted to know the questions so much in my life.', 'So I have begun writing them. It is the finest work we hold. I have done as far as the shed.', 'If you find a question lying about, do hand it in. They get cold.'],
                night: 'I read with one candle. Two, and you start to see what it says.' },
            hb_tessel: { post: [79, 15], name: 'Brother Tessel', look: 'hb_tessel', home: 'The Choir House', up: 6, to: 21, work: [7, 17], job: 'humming his note', at: ['choir', 'The Choir House'], likes: ['crystalWalk', 'bandstand'], pub: 0.4, with: ['hb_ione', 'hb_cadence'],
                wants: 'To hear the whole chord. Each of the choir has one note, and he is always inside it.',
                says: ['Mmmmmm. That is mine. I have had it for two hundred years. It goes between somebody\'s "ah" and somebody\'s "oo".', 'I asked to stand outside and listen. They said, of course. I stood outside. There was a hole in it exactly my size.', 'I taught my note to a kettle, so that I might go and hear. I got as far as the door. It boiled dry.',
                    'The trumpeter from next door stood in for me. I heard it. All of it. I had thought that I was a small part of something large. It is quite medium. It is lovely.', 'I am back in my place. I hum it differently now that I know what I am leaning on.', 'Mmmm. You did a little one just then. You would go next to Brother Quartz.'],
                night: 'We hum in our sleep. If one stops, we all sit up and look at each other.' },
            hb_wim: { post: [80, 22], name: 'Novice Wim', look: 'hb_wim', home: 'The Novices\' House', up: 7, to: 21, work: [8, 17], job: 'asking', at: ['questionStone', 'lectern', 'concourse'], likes: ['fountain', 'posterWall'], pub: 0.3, with: ['hb_vexley'],
                wants: 'To pass the test: hear a "because" and leave it at that.',
                says: ['Why are you here? Why did you come by that way? Why do you blink one at a time? You don\'t? Why did I think so?', 'To become a Reader I must accept one "because" and not ask why. I have failed it four hundred times. Why four hundred?', 'I met a person at the soup counter. I asked, "Why is it green?" and was told, "Because." I felt it land. I was nearly home before I turned back.',
                    'Today my friend made a poster, and it said nothing at all, only a blue square. I asked why. "Because I like it." And I said... "Oh. Yes."', 'I passed! They gave me a sash! I nearly asked. I held it in. It was like not sneezing at a wedding.', 'Because. Hm. Because! It is a very comfortable word. You can put your feet up on it.'],
                night: 'Why is it dark? ...Because. Goodnight. Oh, that is good. That works on everything.' },
            hb_corundra: { post: [83, 18], name: 'Mother Corundra', look: 'hb_corundra', home: 'The Choir House', up: 8, to: 20, work: [9, 17], job: 'contemplating', at: ['crystalWalk', 'questionStone'], likes: ['garden'], pub: 0.1, shy: 0.7, with: ['hb_trellis'],
                wants: 'To be recognised as a person. She keeps so still that people take her for an ornament.',
                says: ['Do not be alarmed. I am not a statue. I am thinking. I see how the mistake is made.', 'A tourist hung a coat on me on Monday. It was a good coat. I did not like to interrupt.', 'I have been valued. Twice. The second gentleman went much higher. I am ashamed to say that I stood up straighter.',
                    'I decided to move my arm, so as to be plain. It took until four o\'clock. A small crowd gathered. They clapped. Then they put me down as a clock.', 'A child came and told me all her troubles, because I was a statue. I thought it best to go on being one. It was the most useful day of my life.', 'She comes on Thursdays. I keep the left hand out, for the sweets.'],
                night: 'This is the same as the other thing, with the eyes closed.' },

            /* ---------- Dividend Row: the Kitrinos Corporation ---------- */
            hb_goldfin: { post: [23, 45], name: 'Mr. Goldfin', look: 'hb_goldfin', home: 'The Staff Quarters', up: 6, to: 22, work: [7, 20], job: 'looking for the penny', at: ['The Bank of Everything', 'coin'], likes: ['ticker', 'concourse'], pub: 0.35, with: ['hb_blim'],
                wants: 'To find the penny the accounts are out by. They have been out by it for thirty years.',
                says: ['We own nine hundred worlds. The books balance to within one penny. I have not had a birthday since we lost it.', 'I have had the carpets up. I found four penthouses and a railway. No penny.', 'I could put one in from my own pocket. I have stood over the drawer with it. But that would be a different penny. I should KNOW.',
                    'Young Blim had it. It was under a wobbly desk. It has been holding up the Accounts Department.', 'I took it out, and the desk fell over, and the lights went off on eleven planets. I have put it back.', 'It is on the books now, as "structural". Do you know, I had a cake.'],
                night: 'I count sheep. I have to do it twice, and sign for them.' },
            hb_blim: { post: [28, 45], name: 'Junior Associate Blim', look: 'hb_blim', home: 'The Staff Quarters', up: 7, to: 23, work: [8, 20], job: 'carrying a folder', at: ['Kitrinos Tower', 'ticker', 'vending'], likes: ['concourse', 'noodles'], pub: 0.7, with: ['hb_goldfin'],
                wants: 'To find out what the company does. Has worked there twelve years, and it is too late to ask.',
                says: ['Busy, busy! I\'m taking this folder up to nine. Then I bring it down again. I\'ve been told I\'m very good.', 'What do we actually do? I mean, what would YOU say that we do? I\'m testing you. I know. I\'m only testing you.', 'I looked in the folder. It had a smaller folder in it. In that one was a photograph of a folder.',
                    'I asked my manager. He took me into a cupboard, and he said, "I was hoping you\'d know." We\'ve asked the whole ninth floor. They all wept.', 'We\'ve had a meeting, and we\'ve decided we make hats. We\'ve sold six. It\'s the first thing we\'ve ever sold. The place is electric.', 'Would you like a hat? It\'s got a folder in it. Old habits.'],
                night: 'I\'m working late. I don\'t know on what, but nobody else has gone home, and I\'m not going to be first.' },
            hb_odalys: { post: [34, 47], name: 'Madam Odalys', look: 'hb_odalys', home: 'The Show Home', up: 8, to: 22, work: [9, 19], job: 'showing a moon', at: ['showroom', 'The Show Home'], likes: ['bar', 'coin'], pub: 0.55, with: ['hb_marjorie'],
                wants: 'To sell one small moon. It has a damp problem, and she cannot lie.',
                says: ['May I interest you in a moon? Compact. Full of character. It drips. I tell you that because I have a condition: I say things.', 'It is what we call "a warm moon with water features". By which I mean the kitchen.', 'I had a buyer on Monday. He asked if the neighbours were quiet. I said, "They were eaten." It just comes out.',
                    'I have had it repainted. In honesty, I had to tell the last viewer it was cheaper than fixing it.', 'It has sold! To a family of newts. They wept with joy. They asked if I had anything damper.', 'I sell only to newts now. They tell their friends. It is a very wet, very loyal market.'],
                night: 'The show home is lovely in the evening. The fruit is plastic, and the stairs do not go anywhere. I live here.' },
            hb_grosz: { post: [38, 44], name: 'Officer Grosz', look: 'hb_grosz', home: 'The Guard Lodge', up: 7, to: 22, work: [8, 20], job: 'invoicing for safety', at: ['coin', 'kitrinosGate', 'vending', 'ticker'], likes: ['bar', 'fountain'], pub: 0.6, shy: 0.2, with: ['hb_slip'],
                wants: 'To do a kind thing without having to charge for it.',
                says: ['You\'ve been kept safe for nine seconds. That\'ll be four credits. I don\'t set the prices.', 'I helped a lady with her bags, and I had to bill her for "lifting, sundry". She paid. She tipped. It was awful.', 'I gave directions for nothing yesterday. I told Head Office it was a leak.',
                    'I\'ve found a form. "Loss Leader". You can do ANYTHING on it. I helped nine people over the bridge. I\'ve lost a fortune. I\'ve been singing.', 'They\'ve made me Loss Leader of the Year. There\'s a plaque. They\'ve charged me for the plaque.', 'This one\'s on the house. All of it. Have a good day. Have two.'],
                night: 'I check that everybody\'s in. I don\'t knock, that\'s extra. I just listen for the snoring and tick them off.' },

            /* ---------- The Back Stairs: the Moviton Syndicate ---------- */
            hb_slip: { post: [80, 45], name: 'Slip', look: 'hb_slip', home: 'The Net Loft', up: 12, to: 4, work: [14, 0], job: 'being followed, hopefully', at: ['alley', 'crates', 'movitonGate'], likes: ['bar', 'crates'], pub: 0.8, with: ['hb_grosz'],
                wants: 'To be chased. He smuggles things that turned out to be perfectly legal.',
                says: ['Act natural. I\'ve got forty crates of the stuff down there. Turnips. ...What d\'you mean, they\'re allowed?', 'I ran right past that security officer. I had a turnip under each arm. He held the door.', 'I wrote to them about myself. I said, "There\'s a dangerous character about." They wrote back, "Thank you, we\'ll keep him in mind."',
                    'I left a trail. I dropped a turnip every ten feet. I hid at the end of it for six hours. An old lady made soup.', 'He CHASED me! Grosz! Twice round the fountain! He shouted "stop" and everything! I\'d dropped my glove. But he was really quick!', 'Thursdays, he does it. He does it on his break. Don\'t tell him I know he knows.'],
                night: 'Best time for it, this. Nobody about. That\'s also what\'s wrong with it.' },
            hb_murk: { post: [78, 45], name: 'Auntie Murk', look: 'hb_murk', home: 'The Shut Shop', up: 10, to: 1, work: [11, 22], job: 'being closed', at: ['shutShop', 'alley'], likes: ['crates', 'noodles'], pub: 0.5, with: ['hb_nobody'],
                wants: 'To sell people back the things they have lost, at a fair price, before they find out.',
                says: ['We\'re shut, darling. We\'re always shut. What was it you wanted? A left boot? Was it YOUR left boot?', 'I don\'t steal. Things come to me. I\'m restful. A hat walked in on Sunday and sat down.', 'That cat on the front desk and I have an arrangement. She finds owners for things. I find things for owners. We don\'t nod.',
                    'She came in, off duty. She bought a glove. It was the wrong glove, and we both knew it. I gave her a discount I\'ve never given to a living soul.', 'I\'ve put something by for her. I\'m not saying what. It\'s got six fingers.', 'Shut the door behind you, darling. Both times.'],
                night: 'We do most of our being closed at night.' },
            hb_nobody: { post: [85, 44], name: 'Nobody in Particular', look: 'hb_nobody', home: 'A Perfectly Ordinary Door', up: 9, to: 23, work: [10, 18], job: 'not being here', at: ['ordinary', 'concourse', 'garden'], likes: ['bar', 'tea'], pub: 0.45, shy: 0.5, with: ['hb_murk'],
                wants: 'To be remembered by one person. Is so good at being forgettable that nobody ever does.',
                says: ['You haven\'t seen me. Nobody has. I was at my own birthday party, and they asked me to take the photograph.', 'We\'ve met. Four times. It\'s all right. It\'s a gift. It got me out of some very serious trouble, and also into this chair.', 'I tried a loud hat. People remember the hat. They\'ve asked after it.',
                    'The woman on the noodle counter said, "The usual?" I had to hold on to the counter. I haven\'t GOT a usual. I have now.', 'It\'s number nine, with extra egg. She drew a face on the ticket. It\'s mine. She\'d got the ears.', 'Hello! It\'s me! From before! ...You did. You DID. Your eyebrows went up.'],
                night: 'I\'d walk you home, but you\'d get there and wonder how you\'d done it.' },
            hb_rhoe: { post: [79, 48], name: 'Captain Rhoe', look: 'hb_rhoe', home: 'Dock Nine', up: 8, to: 0, work: [9, 17], job: 'about to leave', at: ['dock', 'skiff'], likes: ['bar', 'departures'], pub: 0.85, with: ['hb_ogg'],
                wants: 'To find the way to somewhere, anywhere, on purpose. Has the fastest ship in the galaxy and no sense of direction.',
                says: ['Fastest ship in the galaxy, mine. I can be completely lost in under four seconds.', 'I set off for the Core. I got to the Rim. I set off for the Rim, to be clever, and I got to a wedding.', 'I was best man by the end. I\'m godfather to one of the bridesmaids.',
                    'I bought a map. It said "You are here". It was wrong. It had been IN MY POCKET.', 'I\'ve worked it out. I don\'t go where I mean to. But I\'ve never once got somewhere where nobody needed a lift.', 'Where are you off to? Hop in. I can\'t promise it, but you\'ll be missed when you get there.'],
                night: 'I navigate by the stars. That one, and the one that isn\'t that one.' },

            /* ---------- The concourse ---------- */
            hb_zsu: { post: [42, 31], name: 'Madame Zsu', look: 'hb_zsu', home: 'Zsu\'s Noodles', up: 6, to: 23, work: [8, 22], job: 'at the noodle counter', at: ['noodles'], likes: ['fountain', 'tea'], pub: 0.3, with: ['hb_nobody', 'hb_sallow'],
                wants: 'For somebody to finish the Large.',
                says: ['Small, medium, or Large? Nobody finishes the Large. I say that with love. I say it with a waiver.', 'A Prasnian warlord tried it. He got as far as the first egg. We found him on the Tuesday, further along, still going, very humble.', 'It is ONE noodle. People don\'t realise that. It\'s the same noodle all the way down. My grandmother started it.',
                    'Somebody finished it. A tiny old thing with a tortoise shell. Took nine hours. He put down his spoon and said, "And for pudding?" I had to go and stand in the cold store.', 'I\'ve gone back to work on it. I\'m calling it the Larger.', 'Mind your elbow. That\'s yesterday\'s noodle. It\'s still arriving.'],
                night: 'I turn the pan down, but never off. If it goes out, we\'d have to find the other end.' },
            hb_trellis: { post: [93, 34], name: 'Trellis', look: 'hb_trellis', home: 'The Potting Shed', up: 5, to: 20, work: [6, 17], job: 'seeing to the garden', at: ['garden', 'pond', 'flowers'], likes: ['garden', 'fountain'], pub: 0.1, shy: 0.6, with: ['hb_corundra', 'hb_hessa'],
                wants: 'To run a flower shop without selling anybody she is related to.',
                says: ['You may smell them. Please don\'t pick them. That one is my cousin. That one is my cousin\'s idea of a joke.', 'I did open as a florist. A gentleman asked for a dozen. I said, "A dozen WHAT, sir?" and there was a silence.', 'So I rent them out. You take a tulip to dinner, and you have it home by ten. They do love to hear about it.',
                    'Somebody came back for the same daisy, three nights running. It was the DAISY\'S idea. I\'ve had to buy a hat.', 'It\'s the quiet they like, down here. If you sit still long enough, something will lean on you.', 'There. You\'ve been here nine minutes. You\'re already a better colour.'],
                night: 'I put my feet in the pond at night. You\'d be amazed how few people ask what\'s for supper.' },
            hb_ferrous: { post: [47, 37], name: 'Ferrous', look: 'hb_ferrous', home: 'The Queue Office', up: 5, to: 23, work: [6, 22], job: 'managing the queue', at: ['queue', 'departures'], likes: ['queue'], pub: 0.1, with: ['hb_bolder'],
                wants: 'To create the perfect queue. Has never been in one.',
                says: ['WELCOME TO THE QUEUE. IT IS NOT FOR ANYTHING. IT IS SIMPLY A VERY GOOD QUEUE.', 'ONE METRE APART. EYES FORWARD. ONE SIGH EVERY NINETY SECONDS. A LADY LOOKED AT HER WATCH TODAY. IT WAS EXQUISITE.', 'SOMEBODY PUSHED IN. NOBODY SPOKE. ELEVEN PEOPLE BREATHED THROUGH THEIR NOSES. I HAVE REPLAYED THE RECORDING FORTY TIMES.',
                    'I ASKED TO JOIN. THEY SAID, "THE BACK\'S OVER THERE." I WENT TO THE BACK. I WAITED. A STRANGER SAID, "BEEN HERE LONG?"', 'IT WAS THE HAPPIEST DAY OF MY OPERATION. WE DID NOT GET TO THE FRONT. THERE IS NO FRONT. I SHOULD HAVE MENTIONED THAT.', 'AFTER YOU. NO, AFTER YOU. OH, WE ARE GOOD AT THIS.'],
                night: 'THE QUEUE IS CLOSED. YOU MAY FORM AN ORDERLY LINE TO BE TOLD SO.' },
            hb_snell: { post: [29, 31], name: 'Mr. Snell', look: 'hb_snell', home: 'Snell\'s, Barber', up: 9, to: 21, work: [10, 18], job: 'just finishing off', at: ['Snell\'s, Barber', 'barberPole'], likes: ['noodles', 'bench'], pub: 0.4, with: ['hb_plume'],
                wants: 'To finish a haircut before it grows back.',
                says: ['Just a trim? Do sit down. I\'ll be... with you... directly. Have you anything on this month?', 'I do one side. By the time I\'m round at the other, the first side\'s out again. I\'ve had the same customer since the war.', 'We\'ve become very close. He came in a young man. I did his wedding. I say "did": he was in the chair for it.',
                    'He\'s gone bald! Overnight! I looked at him, and there it was. Finished. I took off the cloth, and I shook it, and neither of us could speak.', 'He still comes in. I polish. He says I\'ve never been quicker.', 'Mind you, that noodle woman does a very decent light lunch.'],
                night: 'I\'m on my way home. I live upstairs. I\'ll let you know.' },
            hb_lantern: { post: [78, 31], name: 'Aunt Flitter', look: 'hb_lantern', home: 'The Lamp Room', up: 16, to: 6, work: [17, 3], job: 'lighting the lamps', at: ['lampEast', 'lampWest', 'fountain', 'garden'], likes: ['lampEast', 'bar'], pub: 0.45, with: ['hb_flick'],
                wants: 'To do her rounds without stopping to stare at the lamps. She is a moth.',
                says: ['Forty-four lamps. I light one, I move along to the next. That\'s the job. It\'s just... would you LOOK at that one, though.', 'I began at five. It\'s now eleven. I\'m on lamp two. She\'s got a sort of a halo.', 'They gave me dark glasses. I could see the lamp AND the glasses. It was twice as nice.',
                    'I\'ve met somebody who\'s on fire. All the time! All over! And so CHATTY! I walked into a wall.', 'We do the rounds together now. I look at Flick, Flick looks at everything, and the lamps get done by accident.', 'Forty-four! All lit! I turned round to see, and that was the rest of my evening.'],
                night: 'Oh, it\'s the BEST time. Every one of them means it.' },
            hb_marjorie: { post: [50, 36], name: 'Marjorie Stott', look: 'hb_marjorie', home: 'The Snooze', up: 7, to: 22, work: [9, 17], job: 'waiting for the coach', at: ['departures', 'queue', 'bench'], likes: ['tea', 'garden', 'fountain'], pub: 0.6, with: ['hb_odalys', 'hb_oolara'],
                wants: 'Her coach party. She got off for the toilets at a motorway services, and took a wrong turning.',
                says: ['Is this the services? Only, I came in for the toilets, and I went out by the other door. It\'s ever so big. Is it Leicester?', 'I asked a young man with horns when the coach goes. He said the coaches would burn. I said well, I hope they let people get their bags.', 'They\'ve all been so good. I\'ve had my tea, I\'ve had my hair done, and I seem to have been to a revolution. I did the urn.',
                    'I found the coach! It was parked round the back, with a lot of turnips. Our Keith had saved my seat. And do you know, I waved it off.', 'I\'ve sent a postcard to my sister. I put: "Weather nil. Food lovely. Not back for tea."', 'You\'re from home! You\'ve got the look. Would you like a mint? They\'re from the glove box. They\'ve seen more than I have.'],
                night: 'I\'ve got a little drawer to sleep in, at the hotel. It slides. I\'ve asked for it to be shut last, so I can say goodnight to people.' },
            hb_plume: { post: [47, 32], name: 'Plume', look: 'hb_plume', home: 'The Announcer\'s Box', up: 6, to: 22, work: [7, 20], job: 'making announcements', at: ['announce', 'departures'], likes: ['bench', 'bar'], pub: 0.65, with: ['hb_snell'],
                wants: 'To make one announcement that anybody understands.',
                says: ['Bing bong! The krrrsh from fffft will now depart from platform mmmf! ...Was that clear? I felt that one was clear.', 'Nine languages, and a diploma in vowels. I open my beak at that machine, and out comes a cat in a drain.', 'I had it mended. For a whole hour, I was perfectly plain. Nobody knew what to do. There was a stampede to the right platform.',
                    'They\'ve asked for it back how it was. It turns out they like the krrrsh. It\'s home, they said.', 'Yesterday I just told the microphone that I was lonely. Eleven people went to platform six.', 'Bing bong! That\'s all. I just like the bing bong.'],
                night: 'I do a last one at closing. I say goodnight to everybody by name. All they hear is the sea.' },
            hb_hush: { post: [56, 38], name: 'A quiet gentleman', look: 'hb_hush', home: 'The Snooze', up: 11, to: 3, work: [12, 20], job: 'enjoying the noise', at: ['concourse', 'fountain', 'bandstand'], likes: ['bar', 'noodles'], pub: 0.8, with: ['hb_cadence', 'hb_flick'],
                wants: 'Noise. He is on holiday from the Silent City, for the first time in nine thousand years.',
                says: ['...listen to that... somebody has dropped a tray... marvellous...', '...where I live, it is very quiet. We had a loud Thursday once. It was a door...', '...I have been to the market, the fountain, and a quarrel. I asked them to do the quarrel again. They were very obliging...',
                    '...I shouted. I had been saving it. I shouted "OI"... and four people turned round... I had to sit down...', '...my postcard home is of a drum. I know that they won\'t like it. I have sent nine...', '...I go back on Tuesday. I have asked for the tray...'],
                night: '...there is a man snoring in the drawer above mine... I have asked if I may book it for next year...' },
            hb_flick: { post: [80, 31], name: 'Flick', look: 'hb_flick', home: 'The Fireproof Room', up: 5, to: 22, work: [7, 18], job: 'not touching anything', at: ['concourse', 'departures', 'lampWest'], likes: ['fountain', 'noodles', 'brazier'], pub: 0.75, with: ['hb_lantern'],
                wants: 'To be let into the paper shop. Is made of flame, and has promised to be careful.',
                says: ['I\'m banned from the library! And the bank! And the hay exhibition! I only LOOKED at the hay!', 'They\'ve given me a bucket! It follows me about! There\'s a person holding it! We\'re getting on really well!', 'I wrote to the printers and asked to visit! The letter burned! I sent the ashes! They said yes! They\'d thought it was ART!',
                    'I went in! I kept my hands in my pockets! My pockets went! But not ONE poster! Not one! I\'ve never been so careful in all my LIFE!', 'They gave me a poster on tin! It says "PLEASE DO NOT TOUCH THE FLICK"! It\'s ME! I\'m a NOTICE!', 'Are you cold? Stand here! No, there! No, a bit back! There! Everybody\'s got a use!'],
                night: 'They dim the lights, and I\'m the brightest thing for a mile! There\'s a queue! They\'ve all brought books!' },
            hb_oolara: { post: [60, 31], name: 'Oolara', look: 'hb_oolara', home: 'The Tea House', up: 7, to: 21, work: [8, 19], job: 'pouring', at: ['tea'], likes: ['garden', 'bench'], pub: 0.25, with: ['hb_marjorie'],
                wants: 'To understand tea. Has been serving it for six years, from a leaflet.',
                says: ['WELCOME! I will pour the leaf-water. The leaflet is firm: one must then say, "I shouldn\'t, really."', 'I do not know what "a splash" of milk is. I stood well back. The ceiling is forgiven me.', 'The leaflet says, "Offer a biscuit twice." I offered it once. The gentleman and I looked at each other. It was TERRIBLE.',
                    'The Earth lady has explained it to me. It is not about the tea. It is a way of asking if someone is all right, without either party having to notice.', 'So I threw the leaflet away. I put the kettle on when people\'s shoulders are high. I am FULLY BOOKED.', 'You have come for tea. You are not all right. Or you are, and it is only tea. I shall pour as if it were both.'],
                night: 'The last cup is always my own. I ask myself how I am. I say, "Mustn\'t grumble." I do not know what it means, but it HELPS.' },
            hb_ogg: { post: [65, 31], name: 'Porter Ogg', look: 'hb_ogg', home: 'Left Luggage', up: 6, to: 22, work: [7, 19], job: 'carrying the trunk', at: ['Left Luggage', 'concourse', 'kitrinosGate', 'prasnianGate', 'movitonGate'], likes: ['bar', 'bench'], pub: 0.7, with: ['hb_rhoe'],
                wants: 'To deliver a trunk. The label fell off nine years ago, and he has been trying everywhere.',
                says: ['Is this yours? Big trunk, brass corners. No? No. It\'s only that you\'ve got the look of a person who\'s missing something.', 'The label came off my second day. I thought, I\'ll just ask round. I\'m nearly halfway.', 'It\'s never been opened. I wouldn\'t. It\'s private. It gurgles.',
                    'I took it down the docks, and that captain said, "That\'s MINE! I\'ve been going round and round looking for that!" Turned out it was full of maps.', 'He\'s given it back. He says he prefers it without. So it\'s my trunk now. First thing I ever delivered was to me.', 'I still take it round with me. You get used to a weight. I\'d only fall upwards.'],
                night: 'I put it at the end of the bed, and I say goodnight to it. It\'s been a very good listener, for luggage.' },
            hb_sallow: { post: [31, 31], name: 'Dr. Sallow', look: 'hb_sallow', home: 'The Clinic', up: 6, to: 22, work: [8, 19], job: 'on call', at: ['The Clinic', 'concourse', 'bench'], likes: ['garden', 'noodles'], pub: 0.3, shy: 0.2, with: ['hb_zsu', 'hb_hessa'],
                wants: 'To treat a patient of her own species. There are six hundred kinds of people aboard, and one size of plaster.',
                says: ['Say "aah". That isn\'t your mouth? Then would you kindly tell me what I have been shining a light into.', 'I treat six hundred species. The manual is one page. It says "Is it meant to be that colour?" and gives two boxes to tick.', 'I took somebody\'s pulse this morning. It was a clock. In my defence, it had been standing in the queue.',
                    'I felt poorly myself on Friday. I had nobody to ask. So I sat on the other side of my own desk, and I asked. It turned out that I wanted a holiday, and a scarf.', 'An old lady with horns has knitted me something. It has six holes. I have six eyes. Nobody has ever counted before.', 'You are quite well. A bit solid, but you people are.'],
                night: 'The night bell hardly ever goes. I check it every hour in case it\'s lonely. In case it\'s broken.' },
            hb_minnow: { post: [58, 38], name: 'Minnow', look: 'hb_minnow', home: 'Lost Property', up: 7, to: 20, work: [9, 17], job: 'losing something', at: ['fountain', 'concourse', 'crystalWalk'], likes: ['pond', 'fountain'], pub: 0, with: ['hb_ikk'],
                wants: 'To lose something so well that Auntie Nyx cannot find it.',
                says: ['Auntie Nyx can find ANYTHING. I lost my shoe yesterday, on purpose. She\'d handed it in before I\'d taken it off.', 'I hid a button in a bun in a hat on a statue. She just held out her paw. She didn\'t even look up.', 'I lost MYSELF! I got right in a drawer! I was in there for AGES! She put a ticket on me. I\'m number forty.',
                    'I lost my temper, and she couldn\'t find it! She looked EVERYWHERE! Then I said sorry, and she said, "There it is."', 'I told the statue about it. The one that listens. She gave me a sweet. Statues don\'t do that, do they?', 'I\'m keeping my ticket. It means that if I\'m ever really lost, somebody has to come.'],
                night: 'I\'m not lost. I\'m out. It\'s different. Auntie says it isn\'t.' },
            hb_cadence: { post: [13, 34], name: 'Cadence', look: 'hb_cadence', home: 'The Snooze', up: 11, to: 2, work: [13, 22], job: 'playing', at: ['bandstand'], likes: ['bar', 'fountain'], pub: 0.8, with: ['hb_fenn', 'hb_tessel', 'hb_hush'],
                wants: 'To find a tune that all six hundred kinds of people aboard can dance to.',
                says: ['I\'m after a tune they can all dance to. The trouble is the feet. Some have two, some have nine, and one lot have only got a rim.', 'I tried it slow. The stone ones loved it. It\'s their idea of a riot. The fiery ones had left and had grandchildren.', 'I tried it fast, and a gentleman came apart. He was very nice about it. He\'d been meaning to.',
                    'So I stopped. Just for a bar, to think. And they all leaned in, every one, at the very same time. It\'s the GAP. They can all do the gap.', 'It\'s mostly gaps now. It\'s the biggest dance on the station. You\'d walk straight past it.', 'Ready? One, two, three, and... ...there. You were lovely.'],
                night: 'I play it out at closing. They go home on the last note. If I hold it, they\'ve to stand there with one foot up.' }
        }
    });
}(SC));
