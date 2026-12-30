/* Titan: who lives at Camp Sidestep, and what they say. (The plan of the place: docs/worlds/OUTER.md. How it's drawn: docs/WORLDS.md.) */
(function (SC) {
    'use strict';
    SC.world('titan', {
        W: 132, H: 94, seed: 6262, civ: null, sheets: ['camps', 'titan'],
        spawn: [92, 53], lander: [92, 51],
        keep: [[34, 18, 66, 55]], keepText: 'Not in the camp. The washing\'s out',
        names: [{ x: 92, y: 51, name: 'The Pad' }, { x: 56, y: 46, name: 'Camp Sidestep' }, { x: 36, y: 22, name: 'Lake Marmalade' }, { x: 43, y: 22, name: 'The Point' }, { x: 92, y: 16, name: 'The Letters' }, { x: 92, y: 74, name: 'The Dunes' }, { x: 30, y: 60, name: 'The River' }],
        deposits: { meteorite: { name: 'the fall', keep: 'Crushers', look: {
            ground: ['#86563c', '#946244', '#a0704e', '#c0906a'], bit: ['#5a3c5c', '#8a64ac', '#c8a0e6'], rich: ['#4a2c6c', '#a878dc', '#f0d8fa'],
            lumps: ['#22143c', '#443070', '#6a4e9c', '#9a78c8', '#dcc4f4'], best: ['#2c1450', '#5c38a0', '#9468dc', '#c8a0ff', '#ffffff'] } } },
        machines: { crusher: { on: 'meteorite', desc: 'Breaks down the strange rocks that fall on Titan into Meteorite. Goes where they\'ve fallen thickest.' } },
        art: { ground: ['#b47a40', '#c48a4a', '#d29a56', '#efbf7c'], pave: ['#4a3440', '#8a6c6c', '#947474', '#7c6064', '#b49490'], rock: ['#90603c', '#6c4634', '#4a3230', '#2e2228'], water: ['#5c2c34', '#743a38', '#94503c', '#c07c4c', '#ffd49a'], sand: ['#d09c5a', '#e4b46c', '#efc47e', '#ffe0a8'], dirt: ['#94603a', '#a46c42', '#b0784a', '#cc9866'], square: ['#34303c', '#4e6462', '#587070', '#425856', '#7c9892'], boards: ['#4a2e24', '#8a5e34', '#a87844', '#cca060'], decor: 'orange',
            // Underfoot at the camp: strips of runway with holes in, and rubber matting under the umbrella
            paving: function (x, y, C) { var b = ((y % 12) + 12) % 12, X = x + Math.floor(y / 12) * 31, a = ((X % 72) + 72) % 72, h = ((X % 8) + 8) % 8; if (b === 11 || a === 71) return C[0]; if (b === 0) return C[4]; if (b > 3 && b < 8 && h > 1 && h < 6 && !((b === 4 || b === 7) && (h === 2 || h === 5))) return C[0]; return C[1 + (Math.floor(X / 72) + Math.floor(y / 12) & 1)]; },
            squares: function (x, y, C) { var a = ((x % 6) + 6) % 6, b = ((y % 6) + 6) % 6, X = ((x % 48) + 48) % 48, Y = ((y % 48) + 48) % 48; if (X === 47 || Y === 47) return C[0]; return (a === 1 || a === 2) && b === 1 ? C[4] : (a === 1 || a === 2) && b === 2 ? C[3] : C[1]; } },
        day: { length: 300, starts: 12, dark: 0.4 }, late: [21, 5], air: { sky: ['#4a2a1c', '#63391f', '#804e28', '#9c6a36'], night: [176, 140, 120] }, look: { craters: 0 },
        fog: { rgb: '255,196,120', a: 0.17 },
        words: { toPub: 'off to the warm room', pub: 'keeping warm by the dryers', stroll: 'out in the fog', eat: 'after a bit of toast' },
        snores: ['You knock. Something falls out of the sky and lands a yard to the left. Whoever\'s asleep in there doesn\'t even turn over.', 'You knock. From inside comes a long, orange sort of snore.', 'You knock. A muffled voice says, "Step left," and goes back to sleep.'],
        pub: { house: 'The Laundry', open: [17, 0], room: 6 }, food: [{ at: 'stove', from: 6, to: 22 }],
        places: { camp: [57, 47], stove: [54, 50], shore: [48, 40], point: [44, 25], jetty: [37, 38], perch: [63, 46], duneTop: [80, 60], line: [47, 51], letters: [92, 22], letterY: [110, 21], monolith: [104, 70] },

        ground: function (pen) {
            pen.area('.', [[8, 16], [24, 4], [70, 3], [108, 5], [126, 20], [128, 56], [120, 84], [84, 91], [40, 90], [12, 80], [4, 50]], 3);
            /* Lake Marmalade, with a beach, a river out of it, and the Point */
            pen.area(':', [[8, 22], [24, 7], [58, 6], [69, 15], [65, 30], [50, 38], [30, 41], [11, 38], [6, 30]], 1.4, '.');
            pen.area('r', [[11, 22], [26, 9], [56, 8], [66, 16], [62, 28], [48, 35], [30, 38], [14, 35], [9, 29]], 1.6, ':.');
            pen.line('r', [[28, 37], [32, 50], [28, 64], [34, 78], [33, 95]], 4, '.:'); pen.line('.', [[52, 40], [47, 30], [43, 23]], 7, 'r:'); pen.area('.', [[37, 19], [47, 19], [48, 26], [38, 26]], 1, 'r:');
            pen.rect('w', 24, 58, 36, 60, 'r'); pen.rect('w', 37, 27, 38, 41, 'r:'); pen.rect('w', 34, 27, 41, 28, 'r');
            /* The camp's one street, and the ways out of it */
            pen.area('c', [[43, 44], [64, 44], [64, 48], [43, 48]], 0, '.:'); pen.area('s', [[51, 48], [58, 48], [58, 51], [51, 51]], 0, '.c');
            pen.line('d', [[64, 47], [78, 49], [91, 54]], 3, '.'); pen.line('d', [[50, 40], [49, 34], [44, 25]], 2, '.:'); pen.line('d', [[43, 47], [36, 55], [38, 59], [22, 59], [16, 66]], 2, '.'); pen.line('d', [[88, 50], [88, 38], [84, 24]], 2, '.'); pen.line('d', [[94, 56], [96, 64], [104, 70]], 2, '.'); pen.line('d', [[43, 46], [37, 42]], 2, '.:');
        },
        things: function (pen) {
            var put = pen.put, house = pen.house;
            function look(s, x, y, fp, lines, label) { put(s, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(s, x, y, fp, id, name, lines, reward, o) { put(s, x, y, Object.assign({ fp: fp, kind: 'lore', id: id, name: name, lines: lines, reward: reward }, o)); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: { meteorite: 10, helium: 15 } }); }
            put('landingPad', 91, 51, { fp: [3, 1], kind: 'rug', pass: true });

            /* ---------- The camp ---------- */
// Shoulder to shoulder along one side of a lane, with pipes between; everything they're in the middle of along the other
            house('ti_boathouse', 43, 43, { fp: [3, 2], name: 'The Boathouse', lines: ['The Boathouse. A list on the door: "THINGS THAT FLOAT". It starts very confidently, and it\'s nearly all crossed out.'] });
            house('ti_laundry', 47, 43, { fp: [3, 2], name: 'The Laundry', lines: ['Two machines, going round and round. The soap powder\'s called "Nearly".', 'It\'s the warmest room on Titan. Everyone\'s always just bringing in one sock.'] });
            house('ti_hut', 51, 43, { fp: [3, 2], name: 'The Student Hut', lines: ['It\'s the crate the lab came in, on its side, with the parachute still on. There\'s a timetable pinned up inside, and a very small mortar board.'] });
            house('ti_lab', 55, 43, { fp: [3, 2], name: 'The field lab', lines: ['Professor Hale\'s lab. Nine dents, nine patches. Every rock on the shelves has a label, and every label says who it missed.'] });
            house('ti_perch', 61, 43, { fp: [2, 2], name: 'The Perch', lines: ['A round room up a mast, with a ramp that stops in mid air. At the very end somebody\'s written "HERE" and then, in different ink, "PROBABLY".'] });
            put('ti_tube', 46, 42); put('ti_tube', 50, 42); put('ti_tube', 54, 42);
            look('ti_wings', 63, 44, [1, 1], ['A pair of wings, canvas and cane, on a stand. The label says "ONE SIZE FITS ALL. FLAP."', 'You give them one small flap. Both your feet leave the ground. You put them back very carefully.']);
            put('ti_stove', 54, 48); put('ti_seats', 51, 50, { fp: [2, 1] }); put('ti_seats', 56, 50, { fp: [2, 1] });
            put('ti_nets', 45, 45, { fp: [1, 1] }); put('ti_basket', 49, 45); look('ti_desk', 53, 45, [1, 1], ['An exam paper, on a desk, in the fog. "Question 1. LOOK UP." There isn\'t a question 2.']); look('ti_bench', 58, 45, [1, 1], ['Rocks, set out on a bench in order of size. The labels say "near", "nearer" and "hat".']); put('ti_canes', 62, 45, { fp: [1, 1] });
            look('ti_line', 45, 50, [4, 1], ['Washing on a line. It was all white this morning. Now it\'s a sunset with sleeves.']);
            put('crate', 43, 48); put('ti_tanks', 49, 50); put('ti_scrap', 50, 52); put('crate', 52, 52); put('barrels', 53, 52, { fp: [3, 1] }); put('ti_tanks', 57, 52); put('ti_scrap', 60, 49); put('crate', 61, 49); put('crate', 62, 49); put('ti_tanks', 63, 49); put('dish', 59, 43); put('ti_nets', 43, 50, { fp: [1, 1] }); put('ti_tanks', 41, 45); put('crate', 41, 46);
            look('signpost', 78, 47, [1, 1], ['"CAMP SIDESTEP: this way. If you hear a whistling, one pace left." The sign itself has been moved one pace left.']);
            look('signpost', 86, 36, [1, 1], ['"THE LETTERS: north. Please don\'t stand on the O. It isn\'t finished."']);
            look('signpost', 98, 62, [1, 1], ['"THE DUNES. There\'s a way through. There isn\'t a way straight through."']);
            [[44, 48], [50, 48], [59, 48], [64, 45], [72, 49], [82, 49], [46, 30], [51, 39], [36, 57], [22, 57], [90, 40], [86, 28], [97, 58], [106, 71]].forEach(function (p) { put('ti_lamp', p[0], p[1]); });

            /* ---------- The lake ---------- */
            house('ti_foghorn', 41, 22, { fp: [2, 2], name: 'The Foghorn', lines: ['The Foghorn. It says one word, but it says it to everybody.', 'By the door is a chair, a flask, and a crossword. Half the answers are in somebody else\'s writing. It\'s very wet writing.'] });
            put('ti_boat', 32, 31, { fp: [4, 1], floats: true }); look('ti_post', 40, 41, [1, 1], ['A red post, with a picture of a match on it, crossed out. The sea past this post is lighter fuel. The sky is not keen either.']);
            lore('ti_mast', 37, 23, [1, 1], 'mast', 'The Possibly', ['The top of a mast, sticking up out of the lake. The flag says "OH".', 'This was the Possibly. The next one was the Presumably. The one by the jetty\'s the Probably. She\'s getting closer.'], { helium: 20 }, { floats: true });
            lore('ti_clock', 15, 44, [1, 1], 'sandClock', 'A stopped clock', ['A clock, up to its middle in the beach. It stopped at ten past four.', 'On the back: "Presented to Class of Hale, for Punctuality." Then nine names, and nine pairs of running footprints.'], { meteorite: 10 });

            /* ---------- The Letters: what the rocks have spelt, and what the Professor said back ---------- */
            var F = { S: ['.###', '#...', '#...', '.##.', '...#', '...#', '###.'], O: ['.##.', '#..#', '#..#', '#..#', '#..#', '#..#', '.##.'], R: ['###.', '#..#', '#..#', '###.', '#.#.', '#..#', '#..#'], Y: ['#..#', '#..#', '#..#', '.##.', '.##.', '.##.', '.##.'] };
            'SORRY'.split('').forEach(function (ch, i) { F[ch].forEach(function (row, y) { row.split('').forEach(function (q, x) { if (q === '#') put('ti_impact', 72 + i * 8 + x + (x > 1 ? 1 : 0), 10 + y + (y > 3 ? 1 : 0), { pass: true, kind: 'rug' }); }); }); });
            var f = { A: ['.#.', '#.#', '###', '#.#', '#.#'], T: ['###', '.#.', '.#.', '.#.', '.#.'], H: ['#.#', '#.#', '###', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], L: ['#..', '#..', '#..', '#..', '###'], R: ['##.', '#.#', '##.', '#.#', '#.#'], I: ['#', '#', '#', '#', '#'], G: ['.##', '#..', '#.#', '#.#', '.##'], '\'': ['#', '#', '.', '.', '.'], ' ': ['..', '..', '..', '..', '..'] };
            [['THAT\'S', 91, 24], ['ALL RIGHT', 91, 31]].forEach(function (w) { var X = w[1]; w[0].split('').forEach(function (ch) { f[ch].forEach(function (row, y) { row.split('').forEach(function (q, x) { if (q === '#') put(['ti_white0', 'ti_white1', 'ti_white2'], X + x, w[2] + y, { pass: true, kind: 'rug' }); }); }); X += f[ch][0].length + 1; }); });
            lore('ti_impact', 110, 19, [1, 1], 'letterY', 'The bottom of the Y', ['A crater, still warm. It\'s the very last bit of the Y. Whoever threw it was careful to get it straight.', 'You say "that\'s all right" out loud, to nobody. A minute later, a very small rock lands next to your foot. It feels like a full stop.'], { meteorite: 15 });
            lore('ti_kite', 119, 36, [1, 1], 'kite', 'A kite', ['A kite, stuck in the sand. There\'s a note tied to its tail: "IF IT CAN, YOU CAN." It\'s in Wren\'s handwriting. It\'s addressed to Wren.'], { helium: 20 });

            /* ---------- The dunes, and what stands in the middle of them ---------- */
            lore('monolith', 104, 68, [1, 1], 'monolith', 'A black monolith', ['A perfectly smooth black slab, taller than you. It isn\'t made of anything Professor Hale recognises.', 'When you touch it, your radio plays three notes, then "your call is important to us".']);
            pen.deposit('meteorite', 'meteor', 9, [[100, 41], [118, 41], [121, 54], [104, 58]], { rich: 0.15 });
            pen.deposit('meteorite', 'meteor', 10, [[84, 72], [96, 70], [98, 82], [86, 84]], { rich: 0.45 });
            for (var y = 61; y < 90; y += 4) for (var x = 60 + (y % 8 === 5 ? 0 : 5); x < 124; x += 3) { var gap = (x - 60 + y * 3) % 12 < 3 || pen.noise(x / 9, y / 5, 9) > 0.66; if (!gap && Math.hypot(x + 1 - 104, (y - 69) * 1.2) > 6 && pen.free(x, y + 1, 3, 3, '.')) put(['ti_dune0', 'ti_dune1', 'ti_dune2'], x, y, { fp: [3, 1] }); }
            lore('ti_geode', 14, 70, [1, 1], 'geode', 'A geode that chimes', ['A rock, split open like an egg, and purple all through. When the wind goes over it, it plays a chord.', 'It\'s the same chord as the Foghorn, but it means something different by it.'], { meteorite: 12, helium: 12 });
            cache(116, 80); cache(24, 82); cache(116, 18); cache(62, 86);
            pen.scatter('meteor', 7, [[42, 62], [58, 60], [56, 84], [42, 84]]); pen.scatter('meteor', 6, [[8, 48], [22, 50], [22, 64], [10, 64]]);
            pen.scatter(['ti_rock0', 'ti_rock1', 'ti_rock2'], 16, [[40, 62], [58, 60], [58, 88], [40, 88]]); pen.scatter(['ti_rock0', 'ti_rock2'], 9, [[8, 46], [26, 66], [28, 86], [12, 80]]); pen.scatter(['ti_rock0', 'ti_rock1'], 7, [[70, 24], [84, 26], [84, 44], [76, 42]]);
        },

        sound: { beds: { gale: 0.28, deep: 0.3 }, calls: { thud: [1.1, 0.5] }, steps: { '.': 'sand', ':': 'sand', d: 'dirt', c: 'stone', s: 'stone', w: 'wood' }, water: { beds: { water: 0.4 }, calls: { lap: [14, 0.5] } },
            near: [{ at: [41, 22], far: 46, calls: { foghorn: [1.5, 0.9] } }, { at: [8, 10], far: 60, calls: { reply: [1.1, 0.5] } }, { at: [53, 48], far: 9, beds: { hearth: 0.6 }, calls: { crackle: [40, 0.6] } }, { at: [48, 44], far: 8, beds: { machines: 0.35 } }, { at: [14, 70], far: 12, calls: { chime: [9, 0.7] } }],
            make: { calls: {
                thud: function (k, t, v, out) { k.ping('sine', 110, 34, t, 0.004, 0.5, v * 0.3, out); k.puff('pink', 'lowpass', 320, 0.8, t, 0.01, 0.3, v * 0.5, out); },
                foghorn: function (k, t, v, out) { k.ping('sawtooth', 98, 92, t, 0.12, 1.7, v * 0.05, out); k.ping('sine', 98, 92, t, 0.12, 1.8, v * 0.2, out); k.ping('sine', 147, 138, t, 0.12, 1.6, v * 0.08, out); },
                reply: function (k, t, v, out) { k.ping('sine', 88, 90, t, 0.3, 2.2, v * 0.14, out); k.ping('sine', 132, 135, t + 0.05, 0.3, 2, v * 0.05, out); },
                chime: function (k, t, v, out) { [440, 554, 660, 880].forEach(function (q, i) { k.ping('sine', q, q, t + i * 0.09, 0.01, 1.4, v * 0.05, out); }); } } } },

        /* ---------- Who lives here ---------- */
        people: {
            hale: { post: [86, 51], home: 'The field lab', up: 7, to: 23, work: [8, 20], job: 'lecturing, from slightly to the left', at: ['post'], likes: ['letters', 'shore'], pub: 0.3, with: ['ti_posy'],
                night: 'Night lectures are compulsory. There\'s nobody here, I know. That\'s why there\'s so little marking.' },
            ti_fergus: { post: [44, 24], name: 'Fergus Oake', look: 'ti_fergus', home: 'The Foghorn', up: 10, to: 2, work: [12, 0], job: 'on the foghorn', at: ['The Foghorn', 'point'], likes: ['shore', 'stove'], pub: 0.4, shy: 0.3, with: ['ti_dilys'],
                wants: 'To find out who is answering the foghorn.',
                says: ['I blow the horn on the hour. Then, about a minute later, somebody blows back. There\'s nobody over there. I\'ve checked the list.', 'They say it\'s an echo. I did two short and a long. I got back two short, a long, and a sort of a cough.', 'I asked them, on the horn, what they wanted. It took all morning. They said, "WHAT DO YOU WANT?" Well. Nobody\'d asked me that in years.',
                    'We do the crossword now. I give them the clue at noon. The answers come in with the tide. They\'re very good on rivers.', 'I\'ve stopped wondering who it is. If I knew who it was, I\'d have to dust.', 'That\'s them now. Six letters. "Friend", I expect. It usually fits.'],
                night: 'Fog\'s thicker after dark. You\'d not think it could be, but it makes the effort.' },
            ti_dilys: { post: [37, 42], name: 'Captain Dilys Marsh', look: 'ti_dilys', home: 'The Boathouse', up: 5, to: 21, work: [6, 16], job: 'nearly setting off', at: ['jetty', 'The Boathouse'], likes: ['shore', 'point', 'stove'], pub: 0.65, with: ['ti_fergus'],
                wants: 'To be the first person to sail across Lake Marmalade. Has not yet floated.',
                says: ['Nobody\'s ever sailed that lake. It\'s liquid methane. It\'s half as thick as water, so a boat needs to be twice as hopeful.', 'I launched her on Tuesday. She went straight down, with great dignity. I was in a queue behind my own hat.', 'I\'ve made her wider. She\'s now wider than she is long. She\'s less of a boat and more of a rumour of a floor.',
                    'She floats! She\'s floating! Nobody say anything! Nobody BREATHE!', 'I went out as far as the rope, looked at the other side, and came home for my tea. It\'ll keep. It\'s nice to have somewhere left to go.', 'No matches past the red post. I shan\'t say it twice. The last lake heard it once.'],
                night: 'I\'m only checking the knots. She pulls, at night. I think she can hear that horn.' },
            ti_wren: { post: [64, 46], name: 'Wren Addlestone', look: 'ti_wren', home: 'The Perch', up: 6, to: 21, work: [8, 16], job: 'waiting for a bit of wind', at: ['perch', 'duneTop'], likes: ['duneTop', 'shore', 'camp'], pub: 0.45, with: ['ti_gil'],
                wants: 'To fly, by flapping. On Titan this is entirely possible, which has taken away the excuse.',
                says: ['The air\'s that thick here, and you weigh so little, that you could fly by flapping. That\'s physics. I\'ve built the wings. I\'m just doing up my boots.', 'I\'ve been doing up my boots since the spring. They\'re very well done up.', 'It\'s not the falling. You fall at a stroll here. It\'s that everybody\'s so NICE about it. They\'ve brought chairs.',
                    'I went at four in the morning, when nobody was looking. I flapped. I went up! I went over the lab! I waved at the Professor, and she gave me a C.', 'I go most days now. You can see the whole word from up there. It really does say sorry.', 'You could borrow them. They\'re by the ladder. They fit anybody who\'s stopped arguing.'],
                night: 'I don\'t fly after dark. I tried it, and I came down in what turned out to be the soup.' },
            ti_gil: { post: [48, 46], name: 'Gil Tansy', look: 'ti_gil', home: 'The Laundry', up: 6, to: 22, work: [7, 18], job: 'getting it nearly white', at: ['The Laundry', 'line'], likes: ['stove', 'camp'], pub: 0.55, with: ['ti_wren'],
                wants: 'One white shirt, on a moon where everything turns orange.',
                says: ['It goes on the line white. I turn round to get a peg. It\'s orange. I\'ve got nine pegs, and I\'ve never used the tenth.', 'I tried washing it in the dark, so it wouldn\'t notice.', 'I dyed one orange, to see what would happen. It went a different orange. It was showing off.',
                    'The Professor asked for her white coat back. I handed her an orange coat and a very white envelope. In the envelope was an apology.', 'I\'ve got it! Everything\'s orange. The sky, the sand, the tea. So if everything\'s orange, orange is what white IS. I\'ve done it. I\'ve been brilliant for years.', 'Mind that sheet. It\'s spotless. You\'ll have to take my word for which one.'],
                night: 'I bring it all in at sundown. If you leave a vest out overnight here, it comes back with opinions.' },
            ti_posy: { post: [52, 46], name: 'Posy Thrupp', look: 'ti_posy', home: 'The Student Hut', up: 8, to: 23, work: [9, 18], job: 'on a field trip', at: ['letters', 'letterY', 'camp'], likes: ['stove', 'monolith'], pub: 0.6, with: ['hale'],
                wants: 'An A. Is the Professor\'s tenth student, and has not been told the course finished three years ago.',
                says: ['I\'m Student Ten. I was late to register. I\'ve been to every lecture since. It\'s a very small class. It\'s me.', 'She\'s given me a B for flinching. I\'m not flinching, I\'m taking notes with my whole body.', 'I found the timetable. The course ended three years ago. I put it back under the rock. It\'s a really good rock.',
                    'I told her I knew. She said, "And you came anyway?" and wrote something down. She wouldn\'t show me. She stepped left, and she was smiling.', 'A minus! The minus is for my hat.', 'My next essay\'s on who\'s throwing them. I think it\'s somebody who missed, a long time ago, and hasn\'t got over it.'],
                night: 'I read by helmet lamp till one lands. If it\'s a big one, that\'s the end of the chapter.' }
        }
    });
}(SC));
