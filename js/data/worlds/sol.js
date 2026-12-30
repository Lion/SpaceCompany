/* The Sol Center: Helios, and the other name on the rota. (The plan of the place: docs/worlds/OUTER.md. How it's drawn: docs/WORLDS.md.) */
(function (SC) {
    'use strict';
    SC.world('sol', {
        W: 66, H: 82, seed: 1111, civ: null, sheets: ['sol'],
        spawn: [32, 68], lander: [32, 66],
        keep: [[10, 1, 55, 54]], keepText: 'Not in the hall. Keeper Helios has only just done the floor',
        names: [{ x: 32, y: 66, name: 'The Pad' }, { x: 32, y: 40, name: 'The Hall' }, { x: 32, y: 22, name: 'The Balcony' }, { x: 18, y: 45, name: 'The West Wing' }, { x: 46, y: 45, name: 'The East Wing' }, { x: 14, y: 66, name: 'The Works Deck' }],
        art: { pave: ['#3a2630', '#8a6450', '#96705a', '#7e5a4a', '#c0987a'], square: ['#7c4a2c', '#d89a50', '#e4aa5c', '#cc8c46', '#ffd88c'], kind: 'deck',
            // Underfoot: brass arrows all the way to the Sun, and its rays wherever you're meant to stop and look
            paving: function (x, y, C) { var u = Math.abs(x - 780), v = (((y - u * 0.6) % 48) + 48) % 48; return v < 3 ? C[4] : v < 6 ? C[0] : v < 26 ? C[1] : C[3]; },
            squares: function (x, y, C) { var dx = x - 780, dy = (y - (y > 720 ? 1066 : 540)) * (y > 720 ? 1 : 1.9), d = Math.sqrt(dx * dx + dy * dy), a = (Math.atan2(dy, dx) / Math.PI * 12 + 24) % 1, r = d % 96; return r < 4 ? C[4] : r < 6 ? C[0] : d < 40 ? C[4] : Math.abs(a - 0.5) < 0.24 ? C[2] : C[1]; } },
        air: { body: ['sky_sun', 0.5, -2], night: [255, 226, 200] },
        day: { length: 240, starts: 12, dark: 0 }, late: [20, 8],
        words: { toWork: 'on the way to be on duty', stroll: 'on an inspection', sleep: 'off to shut the blinds', eat: 'after the good mug' },
        snores: ['You knock. The blinds are down. A very old voice says, "Halt," in its sleep, and is pleased with it.', 'You knock. Nobody. The Sun looks at you round the side of the building, as if it had been asked to keep an ear out.'],
        food: [{ at: 'The Canteen', from: 6, to: 20 }],
        places: { hall: [32, 44], balcony: [32, 21], canteen: [16, 47], garden: [45, 47], rota: [35, 56] },

        ground: function (pen) {
            var p = [], a;
            /* The works deck where you land, the hall, a wing each side of it, and the Balcony in front of the Sun */
            pen.area('.', [[10, 56], [54, 56], [58, 60], [58, 74], [53, 79], [11, 79], [6, 74], [6, 60]], 0); pen.rect('.', 26, 22, 38, 58); pen.area('.', [[14, 38], [51, 38], [54, 41], [54, 49], [51, 52], [14, 52], [11, 49], [11, 41]], 0);
            for (a = 0; a <= 24; a++) p.push([32.5 + Math.cos(a * Math.PI / 12) * 19, 22.5 + Math.sin(a * Math.PI / 12) * 9]); pen.area('.', p, 0);
            p = []; for (a = 0; a <= 24; a++) p.push([32.5 + Math.cos(a * Math.PI / 12) * 15.5, 22.5 + Math.sin(a * Math.PI / 12) * 6.6]); pen.area('s', p, 0);
            pen.rect('c', 29, 29, 35, 62); pen.rect('c', 14, 45, 51, 48); pen.area('s', [[29, 40], [35, 40], [37, 42], [37, 47], [35, 49], [29, 49], [27, 47], [27, 42]], 0);
        },
        things: function (pen) {
            var put = pen.put, house = pen.house;
            function look(s, x, y, fp, lines, label) { put(s, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(s, x, y, fp, id, name, lines, reward) { put(s, x, y, { fp: fp, kind: 'lore', id: id, name: name, lines: lines, reward: reward }); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: { plasma: 8, hydrogen: 30 } }); }

            /* ---------- The Balcony: a crown of mirrors round the edge of the Sun ---------- */
            [[14, 23], [17, 19], [23, 16], [41, 16], [47, 19], [49, 23]].forEach(function (p) { put('so_mirror', p[0], p[1], { fp: [2, 1], tall: true }); });
            put('so_bench', 23, 21, { fp: [2, 1] }); put('so_bench', 41, 21, { fp: [2, 1] });
            lore('so_bench', 31, 17, [3, 1], 'sunSeat', 'The front row', ['A bench, a hundred thousand rows from the back. You sit down. It\'s like having the whole sky read to you.', 'Scratched under the armrest, very neatly: "K. WAS HERE. (WEDNESDAYS.)"'], { plasma: 6 });
            put('so_bigsun', 32, 9, { fp: [1, 1], floats: true, pass: true, kind: 'rug' });
            put('so_gate', 29, 29, { fp: [7, 1], tall: true, holes: ['29,29', '31,29', '32,29', '33,29', '35,29'], label: 'Look', lines: ['A brass hoop, as tall as a house, on the way to the Balcony. Stamped round it: "PLEASE DO NOT LOOK DIRECTLY AT THE EXHIBIT".'] });

            /* ---------- The hall ---------- */
            put('so_pipes', 18, 43, { fp: [2, 1] }); put('so_pipes', 23, 43, { fp: [2, 1] }); put('so_pipes', 44, 43, { fp: [2, 1] }); put('so_pipes', 49, 43, { fp: [2, 1] });
            [32, 36, 39, 51, 54, 57].forEach(function (y) { put('so_pillar', 27, y); put('so_pillar', 37, y); });
            put('so_orrery', 31, 44, { fp: [3, 1], kind: 'lore', id: 'orrery', name: 'The orrery', lines: ['The planets, in brass, going round a brass Sun. It\'s been oiled every day for six hundred years.', 'If you look very closely at the third one, somebody\'s painted on a tiny field, and something in the field that might be a rocket.'], reward: { helium: 15 } });
            lore('so_rota', 34, 55, [2, 1], 'rota', 'The rota', ['THE ROTA. Monday, Helios. Tuesday, Helios. It goes on like that for six hundred years.', 'One Wednesday, right at the start, is in a different colour. It says "Kevin". Someone\'s drawn a small, careful box round it.'], { hydrogen: 20 });
            lore('terminal', 24, 57, [1, 1], 'terminal', 'An old terminal', ['A control terminal, still running after all these years.', 'The last log entry: "Evacuation complete. Keeper Helios has refused to leave. He says it\'s his turn on the rota."']);

            /* ---------- West: where everybody used to eat, and where somebody waits for the dark ---------- */
            house('so_canteen', 13, 43, { fp: [5, 3], name: 'The Canteen', lines: ['Four hundred chairs, all tucked in. One mug, on the draining board, still warm.', 'The menu says "WEDNESDAY: PIE". It\'s been Wednesday on there since they left.'] });
            house('so_night', 20, 43, { fp: [3, 2], name: 'The Night Office', lines: ['The Night Office. There\'s a peg with a torch on it, a peg with a lanyard on it, and a window with the blind down, just in case.'] });
            [[14, 49], [17, 49], [20, 49], [14, 51], [17, 51], [20, 51]].forEach(function (p) { put('so_table', p[0], p[1], { fp: [2, 1] }); });
            /* ---------- East: the Lodge, and the lockers ---------- */
            house('so_lodge', 41, 43, { fp: [3, 2], name: 'The Keeper\'s Lodge', lines: ['The Keeper\'s Lodge. The only door on the station with a mat. The mat says "HALT". Under it, smaller: "or do come in".'] });
            lore('so_lockers', 46, 43, [3, 1], 'lockers', 'Four lockers', ['Four lockers. Three are empty. The green one says "KEVIN", and it\'s still locked.', 'Through the slots you can see a sun hat, a postcard rack, and a lunch box marked "WEDNESDAY".'], { plasma: 6 });
            [[41, 50], [44, 51], [47, 51], [50, 49]].forEach(function (p) { put('so_planter', p[0], p[1], { fp: [2, 1] }); }); put('so_bench', 46, 49, { fp: [2, 1] });

            /* ---------- The works deck. The Sun comes up through the grilles ---------- */
            [[7, 72], [57, 72], [7, 62], [57, 62]].forEach(function (p) { put('so_grille', p[0], p[1], { pass: true, kind: 'rug' }); });
            put('so_pillar', 12, 57); put('so_pillar', 52, 57); cache(12, 77); cache(53, 42);
            pen.scatter('flare', 7, [[7, 59], [15, 59], [15, 78], [7, 78]], { gap: 1 }); pen.scatter('flare', 7, [[49, 59], [58, 59], [58, 78], [49, 78]], { gap: 1 });
        },
        sound: { beds: { deep: 0.45, vents: 0.35 }, calls: { flarewash: [2, 0.6] }, steps: { '.': 'metal', c: 'metal', s: 'stone' }, near: [{ at: [33, 44], far: 9, calls: { tick: [60, 0.5] } }, { at: [32, 14], far: 24, beds: { gale: 0.4 } }],
            make: { calls: { flarewash: function (k, t, v, out) { k.puff('pink', 'lowpass', 520, 0.6, t, 1.2, 2.6, v * 0.35, out); k.ping('sine', 74, 60, t, 1, 2.4, v * 0.08, out); } } } },

        /* ---------- Who lives here ---------- */
        people: {
            helios: { post: [29, 63], home: 'The Keeper\'s Lodge', up: 5, to: 23, work: [6, 18], job: 'on duty, as per the rota', at: ['post'], likes: ['balcony', 'canteen'], pub: 0, with: ['so_porter'],
                night: 'The clock says it is night. The Sun has not been told. I have never known how to raise it with him.' },
            so_porter: { post: [21, 45], name: 'The Night Porter', look: 'so_porter', home: 'The Night Office', up: 17, to: 9, work: [20, 7], job: 'waiting for it to get dark', at: ['The Night Office', 'balcony', 'canteen'], likes: ['canteen', 'balcony'], pub: 0, with: ['helios'],
                wants: 'To start its shift. The shift begins at sunset, and the station is parked beside the Sun.',
                says: ['GOOD EVENING. IT IS NOT EVENING. I AM PRACTISING. MY SHIFT BEGINS AT SUNSET.', 'I HAVE A TORCH. I HAVE A LANYARD. I HAVE A SMALL FLASK. I HAVE BEEN VERY NEARLY ON DUTY FOR SIX HUNDRED YEARS.', 'MR. HELIOS SAYS HE HAS NEVER HAD A NIGHT OFF. I SAY NOTHING. I FEEL IT WOULD COME ACROSS AS AN ACCUSATION.',
                    'YOU SHUT THE BLIND IN MY OFFICE. FOR ONE MINUTE IT WAS DARK. I CHECKED BOTH DOORS. THEY WERE LOCKED. IT WAS EVERYTHING I HAD HOPED.', 'MR. HELIOS NOW COMES BY AT NINE AND STANDS IN FRONT OF THE WINDOW. HE IS QUITE BROAD. WE CALL IT DUSK.', 'ALL IS WELL. ALL HAS ALWAYS BEEN WELL. I SHALL PUT THAT IN THE BOOK.'],
                night: 'STRICTLY SPEAKING, THIS IS MY BUSY TIME. MIND THE TORCH. IT HAS NEVER BEEN ON.' }
        }
    });
}(SC));
