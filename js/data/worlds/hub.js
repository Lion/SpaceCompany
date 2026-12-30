/*
 * The Galactic Hub: everybody who lives aboard, quarter by quarter. (The plan of the place:
 * docs/worlds/OUTER.md. How it's drawn: docs/WORLDS.md.) The envoys and Nyx keep their old lines in data/maps.js and data/voices.js:
 * here they only get a home. They never leave their gates, so you can always find them.
 */
(function (SC) {
    'use strict';
    SC.world('hub', {
        W: 120, H: 100, seed: 2020, civ: null, sheets: ['hub', 'hubtown', 'hubfolk'], music: 'city',
        spawn: [60, 85], lander: [60, 83],
        keep: [[0, 0, 119, 71], [0, 72, 39, 99], [81, 72, 119, 99]], keepText: 'Not on the concourse. There\'s a form, and a queue for the form',
        names: [{ x: 60, y: 83, name: 'Arrivals' }, { x: 60, y: 46, name: 'The Concourse' }, { x: 60, y: 14, name: 'The Steps' }, { x: 22, y: 24, name: 'The Barricades' }, { x: 98, y: 24, name: 'The Open Question' }, { x: 22, y: 71, name: 'Dividend Row' }, { x: 98, y: 71, name: 'The Back Stairs' }, { x: 103, y: 47, name: 'The Slow Garden' }, { x: 18, y: 47, name: 'The Gallery' }],
        art: { pave: ['#5a4c94', '#a498d8', '#b0a4e0', '#988ccc', '#d0c8f4'], square: ['#8c8494', '#e4dcd0', '#eee8dc', '#d8d0c4', '#ffffff'], dirt: ['#7c4438', '#8c5040', '#985c48', '#b87c5c'], sand: ['#b8c0e8', '#ccd4f4', '#d8e0fa', '#f4f8ff'], boards: ['#1e1838', '#463866', '#524476', '#76649c'], field: ['#2b2e54', '#33375f', '#393e68', '#7d6a48'], green: ['#23505c', '#2c6864', '#377c6a', '#5cac7c'] },
        air: { night: [150, 140, 214] }, day: { length: 480, starts: 12, dark: 0.45 }, late: [21, 6],
        words: { toPub: 'taking the long way round to the Long Way Round', eat: 'after a bowl of something', stroll: 'having a wander' },
        snores: ['You knock. Something inside turns over, all nine sides of it.', 'You knock. The door says, in a very small voice, that it isn\'t allowed to discuss who\'s asleep.', 'You knock. Two snores answer, in harmony. You feel as if you ought to clap.'],
        pub: { house: 'The Long Way Round', open: [12, 2], room: 14 },
        food: [{ at: 'noodles', from: 7, to: 23 }, { at: 'tea', from: 7, to: 20 }, { at: 'vending', from: 0, to: 24 }],
        places: { concourse: [60, 51], fountain: [58, 48], noodles: [51, 38], tea: [69, 38], bench: [66, 51], queue: [55, 55], departures: [56, 42], announce: [66, 43], bar: [68, 60], barberPole: [44, 48], lampEast: [80, 47], lampWest: [38, 47],
            barricade: [30, 32], brazier: [22, 25], catapult: [14, 32], posterWall: [31, 21], workshop: [12, 26], throneSteps: [60, 15], yellowLine: [68, 19], emperor: [51, 19], prasnianGate: [63, 29], choir: [103, 19], lectern: [91, 27], crystalWalk: [98, 28], questionStone: [106, 28],
            coin: [22, 73], ticker: [30, 72], vending: [35, 68], showroom: [12, 80], kitrinosGate: [38, 63], alley: [107, 73], crates: [90, 77], dock: [94, 69], skiff: [100, 81], shutShop: [105, 69], ordinary: [87, 68], movitonGate: [82, 63], garden: [103, 49], pond: [104, 47], flowers: [96, 45], bandstand: [18, 49] },

        ground: function (pen) {
            function round(ch, x, y, rx, ry, only) { for (var a = 0, p = []; a < 32; a++) p.push([x + 0.5 + Math.cos(a * Math.PI / 16) * rx, y + 0.5 + Math.sin(a * Math.PI / 16) * ry]); pen.area(ch, p, 0, only); }
            function deck(ch, x0, y0, x1, y1, k) { pen.area(ch, [[x0 + k, y0], [x1 - k, y0], [x1, y0 + k], [x1, y1 - k], [x1 - k, y1], [x0 + k, y1], [x0, y1 - k], [x0, y0 + k]], 0); }
            round('.', 60, 47, 25, 19); round('c', 60, 47, 22.5, 16.5); round('.', 60, 47, 9, 5.6);        // the concourse
            deck('.', 42, 74, 79, 97, 4); pen.rect('c', 57, 62, 63, 80);      // Arrivals, and the bridge up from it
            /* The quarters: each on a deck of its own, with a floor of its own */
            deck('.', 41, 3, 80, 25, 4); deck('s', 43, 5, 78, 23, 3); pen.rect('s', 57, 22, 63, 32);
            deck('.', 5, 11, 39, 37, 4); deck('d', 7, 13, 37, 35, 3); pen.line('d', [[32, 32], [39, 36], [44, 40]], 5, '~.');
            deck('.', 82, 11, 116, 37, 4); deck(':', 84, 13, 114, 35, 3); pen.line(':', [[89, 32], [82, 36], [77, 40]], 5, '~.');
            deck('.', 5, 58, 39, 84, 4); pen.line('.', [[32, 63], [39, 59], [44, 55]], 5, '~'); deck('f', 7, 60, 37, 82, 3); pen.rect('c', 9, 71, 36, 73); pen.line('.', [[34, 63], [38, 60]], 4, 'f');
            deck('.', 82, 58, 116, 84, 4); deck('w', 84, 60, 114, 82, 3); pen.line('.', [[89, 63], [82, 59], [77, 55]], 5, '~');
            /* The Slow Garden, and the Gallery opposite */
            pen.area('.', [[88, 42], [95, 39], [112, 39], [117, 43], [117, 52], [112, 55], [95, 55], [88, 52]], 0.6); pen.area('g', [[90, 43], [96, 41], [111, 41], [115, 44], [115, 51], [110, 53], [96, 53], [90, 51]], 0.6, '.'); pen.rect('c', 81, 46, 99, 48, '~.g');
            pen.area('.', [[5, 42], [9, 40], [29, 40], [32, 43], [32, 51], [29, 54], [9, 54], [5, 51]], 0); pen.rect('c', 7, 46, 39, 48);
        },
        things: function (pen) {
            var put = pen.put, house = pen.house;
            function look(s, x, y, fp, lines, label) { put(s, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(s, x, y, fp, id, name, lines, reward) { put(s, x, y, { fp: fp, kind: 'lore', id: id, name: name, lines: lines, reward: reward }); }
            function each(s, l, o) { l.forEach(function (p) { put(s, p[0], p[1], o); }); }
            // Each envoy on their own carpet, between two standards, at the mouth of their own quarter
            [['prasnian', 60, 34], ['carnelian', 44, 40], ['hyacinite', 76, 40], ['kitrinos', 44, 55], ['moviton', 76, 55], ['nyx', 56, 61]].forEach(function (e) { put('rug_' + e[0], e[1], e[2], { kind: 'rug', pass: true }); [-1, 1].forEach(function (d) { put('std_' + e[0], e[1] + d, e[2] - 1, { pass: true }); }); });

            /* ---------- Arrivals ---------- */
            put('hb_stargate', 58, 96, { fp: [5, 1], tall: true, label: 'Look', lines: ['Every Stargate in the galaxy comes out here. There\'s a brass plate: "PLEASE CHECK YOU HAVE ALL YOUR BELONGINGS, AND THAT THEY\'RE YOURS."'] });
            each('hb_lamp', [[55, 78], [65, 78], [56, 75], [64, 75], [48, 80], [72, 80], [48, 92], [72, 92]]); look('hb_trolley', 50, 79, [2, 1], ['A luggage trolley with one bad wheel. It\'s been to more planets than you have, and turned left on all of them.']); put('hb_trolley', 68, 79, { fp: [2, 1] });
            look('hb_board', 67, 76, [4, 1], ['"ALL FACTIONS: straight ahead. NYX, ENQUIRIES and LOST PROPERTY: on the left as you come in."', 'The bottom line says "GEESE (1): DELAYED".'], 'Read'); put('hb_bench', 45, 86, { fp: [2, 1] }); put('hb_bench', 74, 86, { fp: [2, 1] });

            /* ---------- The concourse ---------- */
            put('hb_fountain', 58, 47, { fp: [5, 2], kind: 'lore', id: 'fountain', name: 'The Fountain of Accord', lines: ['Five jets of light, one for each of the factions. They were meant to go off together. Nobody would agree who went first.', 'So they take it in turns. It\'s the longest thing that\'s ever been agreed on here.'], reward: { exotic: 10 } });
            house('hb_noodle', 48, 36, { fp: [3, 2], name: 'Zsu\'s Noodles', lines: ['Zsu\'s Noodles. "SMALL. MEDIUM. LARGE (PLEASE SIGN)." There\'s a wall of photographs of people who didn\'t finish.'] });
            house('hb_tea', 68, 36, { fp: [3, 2], name: 'The Tea House', lines: ['The Tea House. A leaflet in the window: "SO YOU ARE THINKING OF HAVING A CUP OF TEA". It\'s forty pages long, and it\'s been thrown away.'] });
            house('hb_barber', 41, 46, { fp: [3, 2], name: 'Snell\'s, Barber', lines: ['"HAIR, HORNS, FINS and FOLIAGE. NO APPOINTMENT NEEDED. BRING A BOOK." There are quite a lot of books.'] });
            house('hb_clinic', 46, 46, { fp: [3, 2], name: 'The Clinic', lines: ['The Clinic. An eye chart in the window, in nine alphabets. The bottom line\'s just a very small picture of a doctor, looking worried.'] });
            house('hb_luggage', 72, 46, { fp: [3, 2], name: 'Left Luggage', lines: ['"LEFT LUGGAGE. RIGHT LUGGAGE: SEE NEXT DOOR." There\'s no next door. People keep looking.'] });
            house('hb_lost', 50, 59, { fp: [3, 2], name: 'Lost Property', lines: ['Lost Property. In the window: a left moon, a small brass hope, and a shelf of single gloves, all facing the door.'] });
            house('hb_snooze', 44, 62 - 2, { fp: [4, 2], name: 'The Snooze', lines: ['The Snooze: a hotel of drawers. "YOU PUSH, WE SLIDE." One of the drawers is singing itself to sleep.'] });
            house('hb_bar', 66, 58, { fp: [5, 2], name: 'The Long Way Round', lines: ['The Long Way Round. It was a flying saucer. The pilot came in for one drink and to ask directions, and got both.', 'Through the door: laughing, a piano with too many keys, and somebody explaining something with their whole body.'] });
            house('hb_announce', 65, 41, { fp: [2, 1], name: 'The Announcer\'s Box', lines: ['The Announcer\'s Box. "Krrrsh," it says, warmly, to nobody in particular. Everybody checks their tickets.'] });
            look('hb_board', 54, 41, [4, 1], ['DEPARTURES. "THE RIM: on time. THE CORE: by invitation. LEICESTER: gone."'], 'Read');
            house('hb_queueoffice', 52, 53, { fp: [2, 1], name: 'The Queue Office', lines: ['The Queue Office. "NOW SERVING: 355." The ticket you\'ve pulled says 356. It\'s said that all day.'] });
            each('hb_rope', [[55, 54], [58, 54], [61, 54]], { fp: [2, 1] }); each('hb_bench', [[65, 52], [68, 49], [50, 49], [55, 50 - 1], [71, 52]], { fp: [2, 1] });
            house('hb_lodge', 76, 47, { fp: [2, 1], name: 'The Lamp Room', lines: ['The Lamp Room. Forty-four hooks, forty-four lamps, and one armchair, turned to face them.'] });
            house('hb_fireproof', 78, 50, { fp: [2, 1], name: 'The Fireproof Room', lines: ['A brick room with a bucket outside, and another bucket, and a note: "OUT. WELL, NOT OUT OUT."'] });
            look('hb_umbrella', 64, 63, [1, 1], ['An umbrella, in a stand, orange, never opened. The label says "MO\'S GENERAL STORE, HARTLEY". You\'re a very long way from Hartley.', 'You leave it where it is. It looks as though it\'s waiting for somebody.']);
            each('hb_lamp', [[39, 45], [39, 49], [81, 45], [81, 49], [56, 35], [64, 35], [47, 42], [73, 42], [47, 52], [73, 50], [54, 62], [66, 62]]); put('hb_arcade', 73, 58, {}); each('hb_planter', [[51, 43], [69, 43], [49, 53], [68, 53], [41, 52], [79, 43], [41, 42], [53, 38], [66, 38], [59, 58], [61, 58], [48, 56]]); put('hb_trolley', 75, 48, { fp: [2, 1], pass: true });

            /* ---------- The Steps: the Prasnian Empire ---------- */
            house('hb_throne', 58, 11, { fp: [5, 3], name: 'The Throne Annexe', lines: ['The Throne Annexe. The real throne\'s on the homeworld. This one\'s for practice. There\'s a cushion on it with a small scorch mark, in the shape of a wheel.'] });
            house('hb_guard', 71, 12, { fp: [3, 2], name: 'The Guardhouse', lines: ['The Guardhouse. Spears in the rack, helmets on the shelf, and nine pairs of plimsolls.'] });
            house('hb_portrait', 47, 12, { fp: [3, 2], name: 'The Portrait House', lines: ['The Emperor, in oils. Today he\'s got a parrot. It\'s on his hat. It looks more like a parrot than he looks like an emperor.'] });
            house('hb_herald', 71, 21, { fp: [3, 2], name: 'The Herald\'s Loft', lines: ['The Herald\'s Loft. Three trumpets on the wall, each quieter than the last. The end one\'s made of felt.'] });
            lore('hb_emperor', 50, 17, [2, 1], 'emperor', 'His Majesty, in gold', ['The Emperor of the galaxy, twelve feet tall, in solid gold. He looks a little as if he\'d rather sit down.', 'Round the back, low down, where only a cleaner would see it, there\'s a tiny engraved mouse.'], { gold: 60 });
            lore('hb_net', 66, 18, [3, 1], 'yellowLine', 'The yellow line', ['A yellow line, guarded day and night for eleven years. There\'s a net across it.', 'The score\'s chalked on the floor. The Empire\'s losing to a coat.'], { silver: 40 });
            [[64, 19], [67, 19], [70, 19]].forEach(function (p) { put('hb_line', p[0], p[1], { fp: [3, 1], kind: 'rug', pass: true }); }); each('hb_hedge', [[46, 21], [52, 21], [55, 21], [65, 21], [68, 21], [55, 16], [65, 16], [45, 16], [75, 16]]); each('hb_rope', [[56, 13], [63, 13]], { fp: [2, 1] }); each('hb_lamp', [[56, 24], [64, 24]]);

            /* ---------- The Barricades: the Carnelian Resistance ---------- */
            house('hb_meeting', 18, 20, { fp: [4, 3], name: 'The Meeting Hall', lines: ['The Meeting Hall. "AGENDA. 1: Overthrow. 2: Any other business." Item two has a lot of minutes.'] });
            house('hb_bunk1', 9, 21, { fp: [3, 2], name: 'Bunkhouse One', lines: ['Bunkhouse One. A list of demands is pinned to the door in crayon. "NO BEDTIM." Below that, in pencil: "Seen. H."'] });
            house('hb_bunk2', 9, 30, { fp: [3, 2], name: 'Bunkhouse Two', lines: ['Bunkhouse Two. Balls of wool, a rocking chair, and forty balaclavas with nowhere to look out of.'] });
            house('hb_press', 27, 19, { fp: [3, 2], name: 'The Print Shop', lines: ['The Print Shop. The sign says "PRITN". There\'s a waiting list for the sign.'] });
            look('hb_posters', 32, 19, [3, 1], ['"WE WILL NOT BE QUITE." "DOWN WITH THE UMPIRE." "BRAED." They\'re all signed and numbered.']);
            look('hb_catapult', 14, 30, [3, 1], ['A siege catapult in slippers. It\'s loaded with a cushion. The cushion has a stamp on it: "RETURN TO SENDER, FOUR O\'CLOCK".']);
            put('hb_brazier', 22, 24); each('hb_barricade', [[27, 30], [32, 29], [25, 34]], { fp: [3, 1] }); each('hb_crate', [[14, 21], [23, 20], [31, 24], [8, 25]]); put('bench', 19, 26, { fp: [2, 1] }); put('bench', 24, 26, { fp: [2, 1] }); each('hb_dimlamp', [[17, 24], [26, 23], [35, 33], [13, 33]]);

            /* ---------- The Open Question: the Hyacinite Congregation ---------- */
            house('hb_library', 90, 20, { fp: [5, 3], name: 'The Library of Questions', lines: ['The Library of Questions. Over the door: "IS THIS THE LIBRARY?"', 'The returns box asks, politely, if you\'re sure.'] });
            house('hb_choir', 102, 18, { fp: [3, 2], name: 'The Choir House', lines: ['The whole building hums. You put your hand on the wall, and it goes up a semitone, and blushes.'] });
            house('hb_novices', 109, 24, { fp: [3, 2], name: 'The Novices\' House', lines: ['The Novices\' House. "WIPE YOUR FEET." Under it, in eleven different hands: "Why?"'] });
            lore('hb_question', 106, 26, [2, 1], 'questionStone', 'The Question', ['A question mark, carved from one crystal. Nobody knows what the question was. That\'s considered the best thing about it.', 'You think of one. The stone lights up very slightly, as if it\'d been hoping it was that one.'], { science: 400 });
            look('hb_lectern', 90, 26, [1, 1], ['An open book. "Q. 1: Who left this open?" That\'s the only thing on the page.']); [[87, 24, 0], [87, 28, 1], [95, 29, 2], [100, 30, 0], [105, 32, 1], [110, 30, 2], [98, 23, 1], [112, 19, 0], [87, 18, 2], [94, 33, 0]].forEach(function (p) { put('hb_crystal' + p[2], p[0], p[1]); }); put('hb_bench', 99, 27, { fp: [2, 1] }); each('hb_lamp', [[97, 19], [86, 33], [108, 20]]);

            /* ---------- Dividend Row: the Kitrinos Corporation ---------- */
            house('hb_ktower', 18, 69, { fp: [4, 3], name: 'Kitrinos Tower', lines: ['Kitrinos Tower. "WE DO WHAT WE DO, BETTER." In the revolving door there\'s a man with a folder. He\'s been round nine times.'] });
            house('hb_bank', 26, 69, { fp: [4, 3], name: 'The Bank of Everything', lines: ['The Bank of Everything. "YOUR MONEY IS SAFE WITH US. SO IS YOUR HOUSE, AND TUESDAY."'] });
            house('hb_staff', 9, 69, { fp: [3, 2], name: 'The Staff Quarters', lines: ['Four identical doors: A, B, Z and D. C is on nine. One window\'s got a geranium. There\'s been a memo about it.'] });
            house('hb_showhome', 9, 78, { fp: [3, 2], name: 'The Show Home', lines: ['The Show Home. Everything\'s perfect. You knock on the fridge, and the whole kitchen moves.'] });
            house('hb_guardbox', 33, 77, { fp: [2, 1], name: 'The Guard Lodge', lines: ['"SAFE." A price list for safety: "Being watched over, 4. Being watched over warmly, 5. A nod, free" and then "free" underlined, twice, with a little sun.'] });
            look('hb_moon', 14, 78, [2, 1], ['FOR SALE: ONE MOON. "Compact. Characterful. Some water." There\'s a bucket under it. The bucket\'s included.']);
            lore('hb_coin', 21, 75, [2, 1], 'bigCoin', 'The Big Coin', ['A coin as tall as a house. It\'s worth exactly one credit. It cost nine hundred to make.', 'If you look along the edge, someone\'s written the whole company song. It\'s only got the one note.'], { gold: 50 });
            look('hb_ticker', 28, 75, [3, 1], ['"MOONS up. HATS up. BUTTER steady." The hats line\'s new. It goes up, and up, and off the top.']); each('hb_arcade', [[34, 67], [36, 67]]); each('hb_planter', [[12, 63], [17, 63], [22, 63], [27, 63]]); put('hb_bench', 14, 64, { fp: [2, 1] }); put('hb_bench', 24, 64, { fp: [2, 1] }); each('hb_lamp', [[16, 71], [25, 71], [13, 74], [31, 66]]); put('hb_bench', 25, 78, { fp: [2, 1] }); each('hb_hedge', [[17, 74], [25, 74], [8, 74], [18, 79], [23, 79]]);

            /* ---------- The Back Stairs: the Moviton Syndicate ---------- */
            house('hb_dock', 92, 67, { fp: [5, 3], name: 'Dock Nine', lines: ['Dock Nine. There isn\'t a Dock Eight. If you ask about Dock Eight, everybody whistles.'] });
            house('hb_shut', 104, 67, { fp: [3, 2], name: 'The Shut Shop', lines: ['"SHUT." The light\'s on. There\'s a bell. There\'s a chair by the bell. "SHUT," says the back of the sign as well.'] });
            house('hb_loft', 109, 75, { fp: [3, 2], name: 'The Net Loft', lines: ['A loft over some crates. There\'s a trail of turnips going up the ladder. It looks as if it\'d like to be followed.'] });
            put('hb_ordinary', 86, 66, { fp: [1, 1], tall: true, kind: 'lore', id: 'ordinary', name: 'A Perfectly Ordinary Door', lines: ['A door, in a frame, on its own. There\'s nothing behind it. You walk all the way round to check.', 'From the inside, very faintly, somebody says "Come in!" And then, "Or don\'t. Either\'s fine. It\'s nice to be asked."'], reward: { antimatter: 10 } });
            look('hb_skiff', 98, 79, [3, 1], ['The fastest ship in the galaxy. On the dashboard, where the compass goes, there\'s a jam jar with a leaf in it.']); look('hb_turnips', 89, 74, [1, 1], ['A crate of turnips, hidden under a cloth. On the cloth: "NOT TURNIPS".']);
            each('hb_stack', [[88, 79], [92, 74], [103, 74]], { fp: [3, 1] }); each('hb_crate2', [[91, 79], [98, 66], [108, 67], [110, 70], [106, 79]]); each('hb_crate', [[87, 73], [99, 67], [111, 78]]); each('hb_dimlamp', [[90, 70], [102, 70], [108, 79], [96, 78]]);

            /* ---------- The Slow Garden, and the Gallery ---------- */
            put('hb_pond', 102, 46, { fp: [5, 2], label: 'Look', lines: ['A pond with the sky in it. Not this sky. It has more stars in it, and one of them\'s a fish.'] });
            house('hb_shed', 111, 45, { fp: [2, 1], name: 'The Potting Shed', lines: ['The Potting Shed. Rows of flowers in little chairs. One of them\'s dressed to go out.'] });
            [[94, 44], [99, 43], [109, 43], [114, 48], [111, 51], [99, 52], [94, 51], [106, 52]].forEach(function (p, i) { put('hb_tree' + i % 3, p[0], p[1]); }); [[97, 45, 'A'], [100, 44, 'C'], [108, 46, 'B'], [97, 51, 'B'], [103, 51, 'A'], [109, 50, 'C'], [92, 49, 'A']].forEach(function (p) { put('hb_bed' + p[2], p[0], p[1], { pass: true }); });
            lore('hb_bench', 100, 50, [2, 1], 'slowBench', 'The slow bench', ['A bench, facing nothing in particular. You sit down. After a while, something leans on you. It\'s a daisy.', 'Nobody announces anything.'], { exotic: 5 }); put('hb_bench', 106, 49, { fp: [2, 1] }); look('hb_lectern', 92, 44, [1, 1], ['"THE SLOW GARDEN. Please turn off your voice."']);
            lore('hb_starmap', 9, 45, [2, 1], 'starmap', 'A galactic map', ['A map of the galaxy, ten thousand stars marked in light.', 'Yours is a tiny dot near the edge, labelled "Sol (backwater)". Two stars out of five. "Nice biscuits."']);
            house('hb_bandstand', 17, 45, { fp: [3, 2], name: 'The Bandstand', lines: ['The Bandstand. There\'s a tune chalked on the floor. It\'s mostly the places where there isn\'t one.'] }); put('hb_bench', 13, 50, { fp: [2, 1] }); put('hb_bench', 22, 50, { fp: [2, 1] }); each('hb_lamp', [[14, 44], [23, 44], [28, 44], [28, 51], [7, 51]]); look('hb_board', 24, 43, [4, 1], ['"WHAT\'S ON. Today: a gap. Tomorrow: a longer gap, by popular request."'], 'Read');
        },
        sound: { beds: { vents: 0.3, deep: 0.25 }, calls: { bingbong: [1.6, 0.5], blip: [3, 0.4] }, voice: 'alien', steps: { '.': 'metal', c: 'tile', s: 'stone', d: 'metal', ':': 'gravel', g: 'grass', w: 'wood', f: 'carpet' }, night: { calls: { cricket: [3, 0.2] } },
            near: [{ at: [60, 46], far: 26, hours: [6, 23], calls: { alien: [26, 0.45] } }, { at: [60, 46], far: 10, beds: { stream: 0.35 } }, { at: [50, 36], far: 8, hours: [7, 23], calls: { crackle: [30, 0.5], glass: [8, 0.5] } }, { at: [68, 59], far: 11, hours: [12, 2], calls: { alien: [50, 0.5], glass: [16, 0.6] } },
                { at: [103, 17], far: 22, calls: { choir: [7, 0.8] } }, { at: [28, 18], far: 9, hours: [11, 19], beds: { machines: 0.4 } }, { at: [22, 24], far: 9, beds: { hearth: 0.5 }, calls: { crackle: [30, 0.5] } }, { at: [103, 47], far: 15, beds: { water: 0.25 }, calls: { bird: [5, 0.4], lap: [8, 0.4] } }, { at: [96, 72], far: 14, calls: { rigging: [6, 0.5], creak: [5, 0.6] } }],
            make: { calls: {
                bingbong: function (k, t, v, out) { k.ping('sine', 660, 660, t, 0.01, 0.7, v * 0.07, out); k.ping('sine', 523, 523, t + 0.42, 0.01, 1, v * 0.07, out); k.voice(t + 1.2, v * 0.12, k.filter('bandpass', 1500, 1.2, out), 170, 1.6, 7); },
                choir: function (k, t, v, out) { [196, 247, 294, 392, 494].forEach(function (q, i) { k.ping('sine', q, q, t + i * 0.22, 0.7, 2.8, v * 0.045, out); }); } } } },

        /* ---------- Who lives here ---------- */
        people: {
            nyx: { post: [56, 61] },
            carnelian: { post: [44, 40] },
            prasnian: { post: [60, 34] },
            hyacinite: { post: [76, 40] },
            kitrinos: { post: [44, 55] },
            moviton: { post: [76, 55] },

            /* ---------- The Barricades: the Carnelian Resistance ---------- */
            hb_rukka: { post: [21, 22], name: 'Rukka Thorn', look: 'hb_rukka', home: 'The Meeting Hall', up: 7, to: 23, work: [9, 18], job: 'chairing', at: ['The Meeting Hall', 'barricade'], likes: ['brazier', 'concourse'], pub: 0.6, with: ['hb_hessa'],
                wants: 'A quorum. The revolution needs seven people in a room, and the most she has had is six and a coat.',
                says: ['We rise at dawn! If there are seven of us. It\'s in the rules. I wrote the rules. I was very young.', 'Six came on Wednesday. I counted twice. Then I counted a coat, and somebody raised a point of order.', 'We\'ve voted to lower it to six. It can\'t pass. There were only five there for the vote.',
                    'Seven! We had SEVEN! The guard from next door had come in to complain about the noise. He seconded the biscuits.', 'We\'ve got a quorum every week now. We\'ve not overthrown anything. The minutes are beautiful.', 'Freedom, equality, and could the last one out please stack the chairs.'],
                night: 'I lie awake planning the new world. So far it\'s got better chairs.' },
            hb_dag: { post: [14, 31], name: 'Dag Emberhorn', look: 'hb_dag', home: 'Bunkhouse One', up: 6, to: 22, work: [8, 17], job: 'adjusting the catapult', at: ['catapult'], likes: ['brazier', 'workshop'], pub: 0.75, with: ['hb_ikk'],
                wants: 'To fire the catapult, once, within the station\'s noise regulations.',
                says: ['That\'s a siege catapult, that. Built it myself. Never fired. Station rules say nothing louder than a sneeze.', 'I\'ve padded the arm, and I\'ve put slippers on the wheels. She\'s down to a cough.', 'We loaded her with a cushion. It went as far as the Empire. They\'ve kept it. They\'ve put it on the THRONE.',
                    'The Prasnians sent the cushion back. By catapult. There was a note pinned to it. "Again?"', 'Thursdays, we do. Four o\'clock. Cushions only. I\'ve never known a war like it.', 'Don\'t stand there. Well, do, if you\'re tired. It\'s a very soft one coming.'],
                night: 'I oil her at night. Slowly. You can hear a squeak from here to the throne room, and they\'ve got a lad who writes them down.' },
            hb_hessa: { post: [20, 25], name: 'Old Hessa', look: 'hb_hessa', home: 'Bunkhouse Two', up: 8, to: 21, work: [10, 17], job: 'knitting for the cause', at: ['brazier', 'The Meeting Hall'], likes: ['garden', 'concourse'], pub: 0.35, with: ['hb_rukka', 'hb_trellis'],
                wants: 'To knit everybody in the Resistance a balaclava. Keeps forgetting the eyes.',
                says: ['Try this on, lamb. It\'s a balaclava. For the uprising. ...Where\'ve you gone?', 'I forgot the eyes. I did forty before anybody said. They\'d all been so brave about the walls.', 'I put the eyes in the next lot. I put in six each, to make up for it. They look like colanders.',
                    'The one with six holes fits that jelly doctor from the concourse. First time I\'ve ever seen a doctor cry, and I\'ve met a few on duty.', 'I was at the first uprising, you know. It was a Tuesday. I\'d brought sandwiches. We all sat down to eat them, and that\'s how the peace happened.', 'Hold the wool, would you? No, you needn\'t say anything. That\'s what the wool\'s for.'],
                night: 'I can do it in the dark. I think that might be how we got here.' },
            hb_vexley: { post: [28, 21], name: 'Tarn Vexley', look: 'hb_vexley', home: 'The Print Shop', up: 10, to: 1, work: [11, 19], job: 'setting the type', at: ['The Print Shop', 'posterWall'], likes: ['posterWall', 'bar'], pub: 0.7, shy: 0.3, with: ['hb_wim'],
                wants: 'To print a rousing slogan with no mistakes in it.',
                says: ['Have you seen the posters? "WE WILL NOT BE QUITE". It was meant to be QUIET. I\'d printed nine hundred.', 'I corrected it. "WE WILL NOT BE QUITE QUIET." It\'s had a tremendous response from people who are fairly loud.', 'Then it was "DOWN WITH THE UMPIRE". I\'ve had letters of support from every cricketer in the quadrant.',
                    'I got one right! "BREAD FOR ALL". Every letter perfect. The bakers\' guild has sued.', 'They collect them now, the wrong ones. There\'s a waiting list. I\'ve started making mistakes on purpose, and I can\'t. They keep coming out spelt correctly.', 'It\'s the full stop I\'m proudest of. You can feel it mean it.'],
                night: 'The ink\'s drying. You can\'t hurry ink, and you can\'t leave it alone with the letter Q.' },
            hb_ikk: { post: [27, 32], name: 'Little Ikk', look: 'hb_ikk', home: 'Bunkhouse One', up: 7, to: 20, work: [9, 16], job: 'overthrowing bedtime', at: ['barricade', 'catapult', 'fountain'], likes: ['pond', 'fountain'], pub: 0, with: ['hb_dag', 'hb_minnow'],
                wants: 'Bedtime abolished. Has a list of demands and nobody senior enough to give it to.',
                says: ['I have DEMANDS. One. No bedtime. Two. I\'ve lost two. Three. See one.', 'I took it to the Envoy. She said it was a very strong document. She asked who\'d coloured it in.', 'I stayed up ALL night. It\'s really long. There\'s nobody in the middle bit.',
                    'I\'ve let bedtime back in. It has to knock.', 'I\'m doing vegetables next. I\'ve got the carrots on my side. They\'re worried.'],
                night: 'I\'m not up. This is a protest. It\'s a sit-in. It\'s a LYING-down-in, in a minute.' },

            /* ---------- The Steps: the Prasnian Empire ---------- */
            hb_vass: { post: [60, 13], name: 'Lord Quillibrand Vass', look: 'hb_vass', home: 'The Throne Annexe', up: 9, to: 22, work: [10, 17], job: 'supervising the kneeling', at: ['throneSteps', 'The Throne Annexe'], likes: ['emperor', 'tea'], pub: 0.3, with: ['hb_ysolde'],
                wants: 'To kneel properly before the Emperor. His knees have resigned.',
                says: ['I am the Imperial Under-Secretary for Kneeling. I can get down. I have been getting up since the spring.', 'I have introduced a "kneel in spirit". One closes the eyes and thinks of a floor.', 'The Emperor visited. All of us knelt in spirit. From the outside, it looked exactly like standing about. He was very quiet.',
                    'He wrote to me himself. His knees are dreadful too. He has been longing for somebody to say.', 'There is now an Imperial Cushion. It arrived by air, from the enemy. I have knelt on it. I may never be seen again.', 'You may approach. You may also sit. It is a great relief to be able to tell people that.'],
                night: 'I am kneeling by the bed. Not in prayer. I dropped a slipper at nine o\'clock.' },
            hb_bolder: { post: [67, 20], name: 'Guard Bolder', look: 'hb_bolder', home: 'The Guardhouse', up: 6, to: 22, work: [7, 19], job: 'guarding the yellow line', at: ['yellowLine'], likes: ['fountain', 'throneSteps'], pub: 0.5, with: ['hb_rukka', 'hb_ferrous'],
                wants: 'To know what the yellow line is for. Has guarded it for eleven years and is too embarrassed to ask.',
                says: ['Stand behind the yellow line, please. It\'s... for your safety. Or its safety. One of you is in danger.', 'I asked the Captain what it\'s for. He said, "Good question, Bolder," and I saw his eyes, and he didn\'t know EITHER.', 'I stepped over it last night. Nothing happened. I stepped back again. I\'ve told nobody, and I\'ve hardly eaten.',
                    'I found the old plans. It was the edge of a table tennis court.', 'We\'ve got a net now. I still guard the line. Somebody\'s got to say if it was in.', 'Out! ...Sorry. Force of habit. You were miles in.'],
                night: 'It glows, you know, after lights out. I\'ve never felt so important in my life.' },
            hb_ysolde: { post: [50, 19], name: 'Dame Ysolde Vane', look: 'hb_ysolde', home: 'The Portrait House', up: 8, to: 22, work: [9, 17], job: 'dusting the Emperor', at: ['emperor', 'The Portrait House'], likes: ['throneSteps', 'garden'], pub: 0.25, shy: 0.4, with: ['hb_vass'],
                wants: 'To discover who is improving the Emperor\'s portrait by night.',
                says: ['The Emperor\'s portrait has a moustache this morning. It had none yesterday. It is a very GOOD moustache.', 'I scrubbed it off. The next day, he had spectacles. They were his exact prescription.', 'I hid behind the curtain all night, and I saw who it was. It was His Majesty. In socks. With a very small brush.',
                    'He says he only ever wanted to look like somebody\'s uncle.', 'I have ordered him a better brush. There is a parrot now. We tell visitors it was always there.', 'Do admire the hat. He is unsure about the hat.'],
                night: 'I put out a jam jar of clean water before I lock up. I do not say why. The Palace would rather I didn\'t.' },
            hb_fenn: { post: [62, 24], name: 'Trumpeter Fenn', look: 'hb_fenn', home: 'The Herald\'s Loft', up: 7, to: 23, work: [8, 18], job: 'sounding the fanfare', at: ['throneSteps', 'prasnianGate'], likes: ['bandstand', 'garden'], pub: 0.65, with: ['hb_cadence'],
                wants: 'To play something soft. The Empire has only ever ordered fanfares.',
                says: ['TA-DAAA. Sorry. I\'m obliged to. You came round a corner.', 'There\'s a fanfare for lunch. There\'s a fanfare for the END of lunch. I\'ve an uncle who does nothing but doors.', 'I wrote a quiet one. I played it under a blanket. My landlady said it was the best thing she\'d ever nearly heard.',
                    'The Emperor\'s baby wouldn\'t settle. They sent for me by mistake. I played it, and the baby slept. So did nine guards. So did I.', 'They\'ve put me down as Imperial Hush. I\'ve a badge. It\'s felt.', 'Ta-da. ...That\'s all it needs, you know. It only ever needed that.'],
                night: 'Lean in. This is the one about snow. I\'ve never seen any. I think I\'ve got it about right.' },

            /* ---------- The Open Question: the Hyacinite Congregation ---------- */
            hb_ione: { post: [93, 22], name: 'Reader Ione', look: 'hb_ione', home: 'The Library of Questions', up: 7, to: 22, work: [8, 19], job: 'shelving questions', at: ['The Library of Questions', 'lectern'], likes: ['crystalWalk', 'tea'], pub: 0.2, shy: 0.4, with: ['hb_tessel'],
                wants: 'To get rid of the one book of answers without anyone finding out she has read it.',
                says: ['Every book here is a question. "Where?" is on the second floor. "Why?" has its own wing. "What was that?" is on loan.', 'Between ourselves, there is one book of answers. It came in with a bequest. I keep it under "Drains".', 'I looked. I only looked at page one. It said "No". I have no idea what to.',
                    'I read it all. Forty pages: "No. Tuesday. A sort of shed. Yes, but not to you." I have never wanted to know the questions so much in my life.', 'So I have begun writing them. It is the finest work we hold. I have done as far as the shed.', 'If you find a question lying about, do hand it in. They get cold.'],
                night: 'I read with one candle. Two, and you start to see what it says.' },
            hb_tessel: { post: [104, 20], name: 'Brother Tessel', look: 'hb_tessel', home: 'The Choir House', up: 6, to: 21, work: [7, 17], job: 'humming his note', at: ['choir', 'The Choir House'], likes: ['crystalWalk', 'bandstand'], pub: 0.4, with: ['hb_ione', 'hb_cadence'],
                wants: 'To hear the whole chord. Each of the choir has one note, and he is always inside it.',
                says: ['Mmmmmm. That is mine. I have had it for two hundred years. It goes between somebody\'s "ah" and somebody\'s "oo".', 'I asked to stand outside and listen. They said, of course. I stood outside. There was a hole in it exactly my size.', 'I taught my note to a kettle, so that I might go and hear. I got as far as the door. It boiled dry.',
                    'The trumpeter from next door stood in for me. I heard it. All of it. I had thought that I was a small part of something large. It is quite medium. It is lovely.', 'I am back in my place. I hum it differently now that I know what I am leaning on.', 'Mmmm. You did a little one just then. You would go next to Brother Quartz.'],
                night: 'We hum in our sleep. If one stops, we all sit up and look at each other.' },
            hb_wim: { post: [106, 28], name: 'Novice Wim', look: 'hb_wim', home: 'The Novices\' House', up: 7, to: 21, work: [8, 17], job: 'asking', at: ['questionStone', 'lectern', 'concourse'], likes: ['fountain', 'posterWall'], pub: 0.3, with: ['hb_vexley'],
                wants: 'To pass the test: hear a "because" and leave it at that.',
                says: ['Why are you here? Why did you come by that way? Why do you blink one at a time? You don\'t? Why did I think so?', 'To become a Reader I must accept one "because" and not ask why. I have failed it four hundred times. Why four hundred?', 'I met a person at the soup counter. I asked, "Why is it green?" and was told, "Because." I felt it land. I was nearly home before I turned back.',
                    'Today my friend made a poster, and it said nothing at all, only a blue square. I asked why. "Because I like it." And I said... "Oh. Yes."', 'I passed! They gave me a sash! I nearly asked. I held it in. It was like not sneezing at a wedding.', 'Because. Hm. Because! It is a very comfortable word. You can put your feet up on it.'],
                night: 'Why is it dark? ...Because. Goodnight. Oh, that is good. That works on everything.' },
            hb_corundra: { post: [102, 29], name: 'Mother Corundra', look: 'hb_corundra', home: 'The Choir House', up: 8, to: 20, work: [9, 17], job: 'contemplating', at: ['crystalWalk', 'questionStone'], likes: ['garden'], pub: 0.1, shy: 0.7, with: ['hb_trellis'],
                wants: 'To be recognised as a person. She keeps so still that people take her for an ornament.',
                says: ['Do not be alarmed. I am not a statue. I am thinking. I see how the mistake is made.', 'A tourist hung a coat on me on Monday. It was a good coat. I did not like to interrupt.', 'I have been valued. Twice. The second gentleman went much higher. I am ashamed to say that I stood up straighter.',
                    'I decided to move my arm, so as to be plain. It took until four o\'clock. A small crowd gathered. They clapped. Then they put me down as a clock.', 'A child came and told me all her troubles, because I was a statue. I thought it best to go on being one. It was the most useful day of my life.', 'She comes on Thursdays. I keep the left hand out, for the sweets.'],
                night: 'This is the same as the other thing, with the eyes closed.' },

            /* ---------- Dividend Row: the Kitrinos Corporation ---------- */
            hb_goldfin: { post: [28, 71], name: 'Mr. Goldfin', look: 'hb_goldfin', home: 'The Staff Quarters', up: 6, to: 22, work: [7, 20], job: 'looking for the penny', at: ['The Bank of Everything', 'coin'], likes: ['ticker', 'concourse'], pub: 0.35, with: ['hb_blim'],
                wants: 'To find the penny the accounts are out by. They have been out by it for thirty years.',
                says: ['We own nine hundred worlds. The books balance to within one penny. I have not had a birthday since we lost it.', 'I have had the carpets up. I found four penthouses and a railway. No penny.', 'I could put one in from my own pocket. I have stood over the drawer with it. But that would be a different penny. I should KNOW.',
                    'Young Blim had it. It was under a wobbly desk. It has been holding up the Accounts Department.', 'I took it out, and the desk fell over, and the lights went off on eleven planets. I have put it back.', 'It is on the books now, as "structural". Do you know, I had a cake.'],
                night: 'I count sheep. I have to do it twice, and sign for them.' },
            hb_blim: { post: [20, 71], name: 'Junior Associate Blim', look: 'hb_blim', home: 'The Staff Quarters', up: 7, to: 23, work: [8, 20], job: 'carrying a folder', at: ['Kitrinos Tower', 'ticker', 'vending'], likes: ['concourse', 'noodles'], pub: 0.7, with: ['hb_goldfin'],
                wants: 'To find out what the company does. Has worked there twelve years, and it is too late to ask.',
                says: ['Busy, busy! I\'m taking this folder up to nine. Then I bring it down again. I\'ve been told I\'m very good.', 'What do we actually do? I mean, what would YOU say that we do? I\'m testing you. I know. I\'m only testing you.', 'I looked in the folder. It had a smaller folder in it. In that one was a photograph of a folder.',
                    'I asked my manager. He took me into a cupboard, and he said, "I was hoping you\'d know." We\'ve asked the whole ninth floor. They all wept.', 'We\'ve had a meeting, and we\'ve decided we make hats. We\'ve sold six. It\'s the first thing we\'ve ever sold. The place is electric.', 'Would you like a hat? It\'s got a folder in it. Old habits.'],
                night: 'I\'m working late. I don\'t know on what, but nobody else has gone home, and I\'m not going to be first.' },
            hb_odalys: { post: [13, 79], name: 'Madam Odalys', look: 'hb_odalys', home: 'The Show Home', up: 8, to: 22, work: [9, 19], job: 'showing a moon', at: ['showroom', 'The Show Home'], likes: ['bar', 'coin'], pub: 0.55, with: ['hb_marjorie'],
                wants: 'To sell one small moon. It has a damp problem, and she cannot lie.',
                says: ['May I interest you in a moon? Compact. Full of character. It drips. I tell you that because I have a condition: I say things.', 'It is what we call "a warm moon with water features". By which I mean the kitchen.', 'I had a buyer on Monday. He asked if the neighbours were quiet. I said, "They were eaten." It just comes out.',
                    'I have had it repainted. In honesty, I had to tell the last viewer it was cheaper than fixing it.', 'It has sold! To a family of newts. They wept with joy. They asked if I had anything damper.', 'I sell only to newts now. They tell their friends. It is a very wet, very loyal market.'],
                night: 'The show home is lovely in the evening. The fruit is plastic, and the stairs do not go anywhere. I live here.' },
            hb_grosz: { post: [35, 79], name: 'Officer Grosz', look: 'hb_grosz', home: 'The Guard Lodge', up: 7, to: 22, work: [8, 20], job: 'invoicing for safety', at: ['coin', 'kitrinosGate', 'vending', 'ticker'], likes: ['bar', 'fountain'], pub: 0.6, shy: 0.2, with: ['hb_slip'],
                wants: 'To do a kind thing without having to charge for it.',
                says: ['You\'ve been kept safe for nine seconds. That\'ll be four credits. I don\'t set the prices.', 'I helped a lady with her bags, and I had to bill her for "lifting, sundry". She paid. She tipped. It was awful.', 'I gave directions for nothing yesterday. I told Head Office it was a leak.',
                    'I\'ve found a form. "Loss Leader". You can do ANYTHING on it. I helped nine people over the bridge. I\'ve lost a fortune. I\'ve been singing.', 'They\'ve made me Loss Leader of the Year. There\'s a plaque. They\'ve charged me for the plaque.', 'This one\'s on the house. All of it. Have a good day. Have two.'],
                night: 'I check that everybody\'s in. I don\'t knock, that\'s extra. I just listen for the snoring and tick them off.' },

            /* ---------- The Back Stairs: the Moviton Syndicate ---------- */
            hb_slip: { post: [107, 72], name: 'Slip', look: 'hb_slip', home: 'The Net Loft', up: 12, to: 4, work: [14, 0], job: 'being followed, hopefully', at: ['alley', 'crates', 'movitonGate'], likes: ['bar', 'crates'], pub: 0.8, with: ['hb_grosz'],
                wants: 'To be chased. He smuggles things that turned out to be perfectly legal.',
                says: ['Act natural. I\'ve got forty crates of the stuff down there. Turnips. ...What d\'you mean, they\'re allowed?', 'I ran right past that security officer. I had a turnip under each arm. He held the door.', 'I wrote to them about myself. I said, "There\'s a dangerous character about." They wrote back, "Thank you, we\'ll keep him in mind."',
                    'I left a trail. I dropped a turnip every ten feet. I hid at the end of it for six hours. An old lady made soup.', 'He CHASED me! Grosz! Twice round the fountain! He shouted "stop" and everything! I\'d dropped my glove. But he was really quick!', 'Thursdays, he does it. He does it on his break. Don\'t tell him I know he knows.'],
                night: 'Best time for it, this. Nobody about. That\'s also what\'s wrong with it.' },
            hb_murk: { post: [106, 69], name: 'Auntie Murk', look: 'hb_murk', home: 'The Shut Shop', up: 10, to: 1, work: [11, 22], job: 'being closed', at: ['shutShop', 'alley'], likes: ['crates', 'noodles'], pub: 0.5, with: ['hb_nobody'],
                wants: 'To sell people back the things they have lost, at a fair price, before they find out.',
                says: ['We\'re shut, darling. We\'re always shut. What was it you wanted? A left boot? Was it YOUR left boot?', 'I don\'t steal. Things come to me. I\'m restful. A hat walked in on Sunday and sat down.', 'That cat on the front desk and I have an arrangement. She finds owners for things. I find things for owners. We don\'t nod.',
                    'She came in, off duty. She bought a glove. It was the wrong glove, and we both knew it. I gave her a discount I\'ve never given to a living soul.', 'I\'ve put something by for her. I\'m not saying what. It\'s got six fingers.', 'Shut the door behind you, darling. Both times.'],
                night: 'We do most of our being closed at night.' },
            hb_nobody: { post: [88, 67], name: 'Nobody in Particular', look: 'hb_nobody', home: 'A Perfectly Ordinary Door', up: 9, to: 23, work: [10, 18], job: 'not being here', at: ['ordinary', 'concourse', 'garden'], likes: ['bar', 'tea'], pub: 0.45, shy: 0.5, with: ['hb_murk'],
                wants: 'To be remembered by one person. Is so good at being forgettable that nobody ever does.',
                says: ['You haven\'t seen me. Nobody has. I was at my own birthday party, and they asked me to take the photograph.', 'We\'ve met. Four times. It\'s all right. It\'s a gift. It got me out of some very serious trouble, and also into this chair.', 'I tried a loud hat. People remember the hat. They\'ve asked after it.',
                    'The woman on the noodle counter said, "The usual?" I had to hold on to the counter. I haven\'t GOT a usual. I have now.', 'It\'s number nine, with extra egg. She drew a face on the ticket. It\'s mine. She\'d got the ears.', 'Hello! It\'s me! From before! ...You did. You DID. Your eyebrows went up.'],
                night: 'I\'d walk you home, but you\'d get there and wonder how you\'d done it.' },
            hb_rhoe: { post: [100, 80], name: 'Captain Rhoe', look: 'hb_rhoe', home: 'Dock Nine', up: 8, to: 0, work: [9, 17], job: 'about to leave', at: ['dock', 'skiff'], likes: ['bar', 'departures'], pub: 0.85, with: ['hb_ogg'],
                wants: 'To find the way to somewhere, anywhere, on purpose. Has the fastest ship in the galaxy and no sense of direction.',
                says: ['Fastest ship in the galaxy, mine. I can be completely lost in under four seconds.', 'I set off for the Core. I got to the Rim. I set off for the Rim, to be clever, and I got to a wedding.', 'I was best man by the end. I\'m godfather to one of the bridesmaids.',
                    'I bought a map. It said "You are here". It was wrong. It had been IN MY POCKET.', 'I\'ve worked it out. I don\'t go where I mean to. But I\'ve never once got somewhere where nobody needed a lift.', 'Where are you off to? Hop in. I can\'t promise it, but you\'ll be missed when you get there.'],
                night: 'I navigate by the stars. That one, and the one that isn\'t that one.' },

            /* ---------- The concourse ---------- */
            hb_zsu: { post: [52, 38], name: 'Madame Zsu', look: 'hb_zsu', home: 'Zsu\'s Noodles', up: 6, to: 23, work: [8, 22], job: 'at the noodle counter', at: ['noodles'], likes: ['fountain', 'tea'], pub: 0.3, with: ['hb_nobody', 'hb_sallow'],
                wants: 'For somebody to finish the Large.',
                says: ['Small, medium, or Large? Nobody finishes the Large. I say that with love. I say it with a waiver.', 'A Prasnian warlord tried it. He got as far as the first egg. We found him on the Tuesday, further along, still going, very humble.', 'It is ONE noodle. People don\'t realise that. It\'s the same noodle all the way down. My grandmother started it.',
                    'Somebody finished it. A tiny old thing with a tortoise shell. Took nine hours. He put down his spoon and said, "And for pudding?" I had to go and stand in the cold store.', 'I\'ve gone back to work on it. I\'m calling it the Larger.', 'Mind your elbow. That\'s yesterday\'s noodle. It\'s still arriving.'],
                night: 'I turn the pan down, but never off. If it goes out, we\'d have to find the other end.' },
            hb_trellis: { post: [97, 47], name: 'Trellis', look: 'hb_trellis', home: 'The Potting Shed', up: 5, to: 20, work: [6, 17], job: 'seeing to the garden', at: ['garden', 'pond', 'flowers'], likes: ['garden', 'fountain'], pub: 0.1, shy: 0.6, with: ['hb_corundra', 'hb_hessa'],
                wants: 'To run a flower shop without selling anybody she is related to.',
                says: ['You may smell them. Please don\'t pick them. That one is my cousin. That one is my cousin\'s idea of a joke.', 'I did open as a florist. A gentleman asked for a dozen. I said, "A dozen WHAT, sir?" and there was a silence.', 'So I rent them out. You take a tulip to dinner, and you have it home by ten. They do love to hear about it.',
                    'Somebody came back for the same daisy, three nights running. It was the DAISY\'S idea. I\'ve had to buy a hat.', 'It\'s the quiet they like, down here. If you sit still long enough, something will lean on you.', 'There. You\'ve been here nine minutes. You\'re already a better colour.'],
                night: 'I put my feet in the pond at night. You\'d be amazed how few people ask what\'s for supper.' },
            hb_ferrous: { post: [54, 56], name: 'Ferrous', look: 'hb_ferrous', home: 'The Queue Office', up: 5, to: 23, work: [6, 22], job: 'managing the queue', at: ['queue', 'departures'], likes: ['queue'], pub: 0.1, with: ['hb_bolder'],
                wants: 'To create the perfect queue. Has never been in one.',
                says: ['WELCOME TO THE QUEUE. IT IS NOT FOR ANYTHING. IT IS SIMPLY A VERY GOOD QUEUE.', 'ONE METRE APART. EYES FORWARD. ONE SIGH EVERY NINETY SECONDS. A LADY LOOKED AT HER WATCH TODAY. IT WAS EXQUISITE.', 'SOMEBODY PUSHED IN. NOBODY SPOKE. ELEVEN PEOPLE BREATHED THROUGH THEIR NOSES. I HAVE REPLAYED THE RECORDING FORTY TIMES.',
                    'I ASKED TO JOIN. THEY SAID, "THE BACK\'S OVER THERE." I WENT TO THE BACK. I WAITED. A STRANGER SAID, "BEEN HERE LONG?"', 'IT WAS THE HAPPIEST DAY OF MY OPERATION. WE DID NOT GET TO THE FRONT. THERE IS NO FRONT. I SHOULD HAVE MENTIONED THAT.', 'AFTER YOU. NO, AFTER YOU. OH, WE ARE GOOD AT THIS.'],
                night: 'THE QUEUE IS CLOSED. YOU MAY FORM AN ORDERLY LINE TO BE TOLD SO.' },
            hb_snell: { post: [43, 48], name: 'Mr. Snell', look: 'hb_snell', home: 'Snell\'s, Barber', up: 9, to: 21, work: [10, 18], job: 'just finishing off', at: ['Snell\'s, Barber', 'barberPole'], likes: ['noodles', 'bench'], pub: 0.4, with: ['hb_plume'],
                wants: 'To finish a haircut before it grows back.',
                says: ['Just a trim? Do sit down. I\'ll be... with you... directly. Have you anything on this month?', 'I do one side. By the time I\'m round at the other, the first side\'s out again. I\'ve had the same customer since the war.', 'We\'ve become very close. He came in a young man. I did his wedding. I say "did": he was in the chair for it.',
                    'He\'s gone bald! Overnight! I looked at him, and there it was. Finished. I took off the cloth, and I shook it, and neither of us could speak.', 'He still comes in. I polish. He says I\'ve never been quicker.', 'Mind you, that noodle woman does a very decent light lunch.'],
                night: 'I\'m on my way home. I live upstairs. I\'ll let you know.' },
            hb_lantern: { post: [79, 48], name: 'Aunt Flitter', look: 'hb_lantern', home: 'The Lamp Room', up: 16, to: 6, work: [17, 3], job: 'lighting the lamps', at: ['lampEast', 'lampWest', 'fountain', 'garden'], likes: ['lampEast', 'bar'], pub: 0.45, with: ['hb_flick'],
                wants: 'To do her rounds without stopping to stare at the lamps. She is a moth.',
                says: ['Forty-four lamps. I light one, I move along to the next. That\'s the job. It\'s just... would you LOOK at that one, though.', 'I began at five. It\'s now eleven. I\'m on lamp two. She\'s got a sort of a halo.', 'They gave me dark glasses. I could see the lamp AND the glasses. It was twice as nice.',
                    'I\'ve met somebody who\'s on fire. All the time! All over! And so CHATTY! I walked into a wall.', 'We do the rounds together now. I look at Flick, Flick looks at everything, and the lamps get done by accident.', 'Forty-four! All lit! I turned round to see, and that was the rest of my evening.'],
                night: 'Oh, it\'s the BEST time. Every one of them means it.' },
            hb_marjorie: { post: [59, 43], name: 'Marjorie Stott', look: 'hb_marjorie', home: 'The Snooze', up: 7, to: 22, work: [9, 17], job: 'waiting for the coach', at: ['departures', 'queue', 'bench'], likes: ['tea', 'garden', 'fountain'], pub: 0.6, with: ['hb_odalys', 'hb_oolara'],
                wants: 'Her coach party. She got off for the toilets at a motorway services, and took a wrong turning.',
                says: ['Is this the services? Only, I came in for the toilets, and I went out by the other door. It\'s ever so big. Is it Leicester?', 'I asked a young man with horns when the coach goes. He said the coaches would burn. I said well, I hope they let people get their bags.', 'They\'ve all been so good. I\'ve had my tea, I\'ve had my hair done, and I seem to have been to a revolution. I did the urn.',
                    'I found the coach! It was parked round the back, with a lot of turnips. Our Keith had saved my seat. And do you know, I waved it off.', 'I\'ve sent a postcard to my sister. I put: "Weather nil. Food lovely. Not back for tea."', 'You\'re from home! You\'ve got the look. Would you like a mint? They\'re from the glove box. They\'ve seen more than I have.'],
                night: 'I\'ve got a little drawer to sleep in, at the hotel. It slides. I\'ve asked for it to be shut last, so I can say goodnight to people.' },
            hb_plume: { post: [66, 43], name: 'Plume', look: 'hb_plume', home: 'The Announcer\'s Box', up: 6, to: 22, work: [7, 20], job: 'making announcements', at: ['announce', 'departures'], likes: ['bench', 'bar'], pub: 0.65, with: ['hb_snell'],
                wants: 'To make one announcement that anybody understands.',
                says: ['Bing bong! The krrrsh from fffft will now depart from platform mmmf! ...Was that clear? I felt that one was clear.', 'Nine languages, and a diploma in vowels. I open my beak at that machine, and out comes a cat in a drain.', 'I had it mended. For a whole hour, I was perfectly plain. Nobody knew what to do. There was a stampede to the right platform.',
                    'They\'ve asked for it back how it was. It turns out they like the krrrsh. It\'s home, they said.', 'Yesterday I just told the microphone that I was lonely. Eleven people went to platform six.', 'Bing bong! That\'s all. I just like the bing bong.'],
                night: 'I do a last one at closing. I say goodnight to everybody by name. All they hear is the sea.' },
            hb_hush: { post: [56, 52], name: 'A quiet gentleman', look: 'hb_hush', home: 'The Snooze', up: 11, to: 3, work: [12, 20], job: 'enjoying the noise', at: ['concourse', 'fountain', 'bandstand'], likes: ['bar', 'noodles'], pub: 0.8, with: ['hb_cadence', 'hb_flick'],
                wants: 'Noise. He is on holiday from the Silent City, for the first time in nine thousand years.',
                says: ['...listen to that... somebody has dropped a tray... marvellous...', '...where I live, it is very quiet. We had a loud Thursday once. It was a door...', '...I have been to the market, the fountain, and a quarrel. I asked them to do the quarrel again. They were very obliging...',
                    '...I shouted. I had been saving it. I shouted "OI"... and four people turned round... I had to sit down...', '...my postcard home is of a drum. I know that they won\'t like it. I have sent nine...', '...I go back on Tuesday. I have asked for the tray...'],
                night: '...there is a man snoring in the drawer above mine... I have asked if I may book it for next year...' },
            hb_flick: { post: [74, 50], name: 'Flick', look: 'hb_flick', home: 'The Fireproof Room', up: 5, to: 22, work: [7, 18], job: 'not touching anything', at: ['concourse', 'departures', 'lampWest'], likes: ['fountain', 'noodles', 'brazier'], pub: 0.75, with: ['hb_lantern'],
                wants: 'To be let into the paper shop. Is made of flame, and has promised to be careful.',
                says: ['I\'m banned from the library! And the bank! And the hay exhibition! I only LOOKED at the hay!', 'They\'ve given me a bucket! It follows me about! There\'s a person holding it! We\'re getting on really well!', 'I wrote to the printers and asked to visit! The letter burned! I sent the ashes! They said yes! They\'d thought it was ART!',
                    'I went in! I kept my hands in my pockets! My pockets went! But not ONE poster! Not one! I\'ve never been so careful in all my LIFE!', 'They gave me a poster on tin! It says "PLEASE DO NOT TOUCH THE FLICK"! It\'s ME! I\'m a NOTICE!', 'Are you cold? Stand here! No, there! No, a bit back! There! Everybody\'s got a use!'],
                night: 'They dim the lights, and I\'m the brightest thing for a mile! There\'s a queue! They\'ve all brought books!' },
            hb_oolara: { post: [70, 38], name: 'Oolara', look: 'hb_oolara', home: 'The Tea House', up: 7, to: 21, work: [8, 19], job: 'pouring', at: ['tea'], likes: ['garden', 'bench'], pub: 0.25, with: ['hb_marjorie'],
                wants: 'To understand tea. Has been serving it for six years, from a leaflet.',
                says: ['WELCOME! I will pour the leaf-water. The leaflet is firm: one must then say, "I shouldn\'t, really."', 'I do not know what "a splash" of milk is. I stood well back. The ceiling is forgiven me.', 'The leaflet says, "Offer a biscuit twice." I offered it once. The gentleman and I looked at each other. It was TERRIBLE.',
                    'The Earth lady has explained it to me. It is not about the tea. It is a way of asking if someone is all right, without either party having to notice.', 'So I threw the leaflet away. I put the kettle on when people\'s shoulders are high. I am FULLY BOOKED.', 'You have come for tea. You are not all right. Or you are, and it is only tea. I shall pour as if it were both.'],
                night: 'The last cup is always my own. I ask myself how I am. I say, "Mustn\'t grumble." I do not know what it means, but it HELPS.' },
            hb_ogg: { post: [73, 48], name: 'Porter Ogg', look: 'hb_ogg', home: 'Left Luggage', up: 6, to: 22, work: [7, 19], job: 'carrying the trunk', at: ['Left Luggage', 'concourse', 'kitrinosGate', 'prasnianGate', 'movitonGate'], likes: ['bar', 'bench'], pub: 0.7, with: ['hb_rhoe'],
                wants: 'To deliver a trunk. The label fell off nine years ago, and he has been trying everywhere.',
                says: ['Is this yours? Big trunk, brass corners. No? No. It\'s only that you\'ve got the look of a person who\'s missing something.', 'The label came off my second day. I thought, I\'ll just ask round. I\'m nearly halfway.', 'It\'s never been opened. I wouldn\'t. It\'s private. It gurgles.',
                    'I took it down the docks, and that captain said, "That\'s MINE! I\'ve been going round and round looking for that!" Turned out it was full of maps.', 'He\'s given it back. He says he prefers it without. So it\'s my trunk now. First thing I ever delivered was to me.', 'I still take it round with me. You get used to a weight. I\'d only fall upwards.'],
                night: 'I put it at the end of the bed, and I say goodnight to it. It\'s been a very good listener, for luggage.' },
            hb_sallow: { post: [48, 48], name: 'Dr. Sallow', look: 'hb_sallow', home: 'The Clinic', up: 6, to: 22, work: [8, 19], job: 'on call', at: ['The Clinic', 'concourse', 'bench'], likes: ['garden', 'noodles'], pub: 0.3, shy: 0.2, with: ['hb_zsu', 'hb_hessa'],
                wants: 'To treat a patient of her own species. There are six hundred kinds of people aboard, and one size of plaster.',
                says: ['Say "aah". That isn\'t your mouth? Then would you kindly tell me what I have been shining a light into.', 'I treat six hundred species. The manual is one page. It says "Is it meant to be that colour?" and gives two boxes to tick.', 'I took somebody\'s pulse this morning. It was a clock. In my defence, it had been standing in the queue.',
                    'I felt poorly myself on Friday. I had nobody to ask. So I sat on the other side of my own desk, and I asked. It turned out that I wanted a holiday, and a scarf.', 'An old lady with horns has knitted me something. It has six holes. I have six eyes. Nobody has ever counted before.', 'You are quite well. A bit solid, but you people are.'],
                night: 'The night bell hardly ever goes. I check it every hour in case it\'s lonely. In case it\'s broken.' },
            hb_minnow: { post: [63, 49], name: 'Minnow', look: 'hb_minnow', home: 'Lost Property', up: 7, to: 20, work: [9, 17], job: 'losing something', at: ['fountain', 'concourse', 'crystalWalk'], likes: ['pond', 'fountain'], pub: 0, with: ['hb_ikk'],
                wants: 'To lose something so well that Auntie Nyx cannot find it.',
                says: ['Auntie Nyx can find ANYTHING. I lost my shoe yesterday, on purpose. She\'d handed it in before I\'d taken it off.', 'I hid a button in a bun in a hat on a statue. She just held out her paw. She didn\'t even look up.', 'I lost MYSELF! I got right in a drawer! I was in there for AGES! She put a ticket on me. I\'m number forty.',
                    'I lost my temper, and she couldn\'t find it! She looked EVERYWHERE! Then I said sorry, and she said, "There it is."', 'I told the statue about it. The one that listens. She gave me a sweet. Statues don\'t do that, do they?', 'I\'m keeping my ticket. It means that if I\'m ever really lost, somebody has to come.'],
                night: 'I\'m not lost. I\'m out. It\'s different. Auntie says it isn\'t.' },
            hb_cadence: { post: [18, 47], name: 'Cadence', look: 'hb_cadence', home: 'The Snooze', up: 11, to: 2, work: [13, 22], job: 'playing', at: ['bandstand'], likes: ['bar', 'fountain'], pub: 0.8, with: ['hb_fenn', 'hb_tessel', 'hb_hush'],
                wants: 'To find a tune that all six hundred kinds of people aboard can dance to.',
                says: ['I\'m after a tune they can all dance to. The trouble is the feet. Some have two, some have nine, and one lot have only got a rim.', 'I tried it slow. The stone ones loved it. It\'s their idea of a riot. The fiery ones had left and had grandchildren.', 'I tried it fast, and a gentleman came apart. He was very nice about it. He\'d been meaning to.',
                    'So I stopped. Just for a bar, to think. And they all leaned in, every one, at the very same time. It\'s the GAP. They can all do the gap.', 'It\'s mostly gaps now. It\'s the biggest dance on the station. You\'d walk straight past it.', 'Ready? One, two, three, and... ...there. You were lovely.'],
                night: 'I play it out at closing. They go home on the last note. If I hold it, they\'ve to stand there with one foot up.' }
        }
    });
}(SC));
