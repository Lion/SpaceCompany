/* The Galactic Core: the Overlord's household. (The plan of the place: docs/worlds/OUTER.md. How it's drawn: docs/WORLDS.md.) */
(function (SC) {
    'use strict';
    SC.world('core', {
        W: 90, H: 78, seed: 6666, civ: null, sheets: ['stars', 'core'],
        spawn: [44, 67], lander: [44, 65],
        keep: [[28, 0, 61, 54], [2, 12, 27, 35]], keepText: 'Not on the carpet. HE WOULD SAY SOMETHING',
        names: [{ x: 44, y: 65, name: 'The Pad' }, { x: 44, y: 40, name: 'The Carpet' }, { x: 44, y: 16, name: 'The Tower' }, { x: 15, y: 49, name: 'The Clockmakers' }, { x: 74, y: 49, name: 'The Chairmakers' }, { x: 14, y: 24, name: 'The Geese' }, { x: 74, y: 24, name: 'Nobody Yet' }],
        art: { square: ['#54104c', '#8c2470', '#9c2e7c', '#7c1c64', '#d060a8'], pave: ['#2a1c4c', '#4c3a80', '#58468c', '#443274', '#7c68b4'], water: ['#1a1450', '#28206c', '#3c3490', '#6a60c0', '#c4b8f4'], green: ['#3c4c78', '#4c6088', '#5c749a', '#88a4bc'], boards: ['#241640', '#5a4488', '#6c549c', '#947cc0'], decor: 'core',
            // Everything here leans towards the hole: the carpet's woven in rings round it, and the glass on either side runs down into it
            squares: function (x, y, C) { var dx = x - 1068, dy = y - 190, d = Math.sqrt(dx * dx + dy * dy) % 44; return d < 3 ? C[4] : d < 6 ? C[0] : d < 25 ? C[1] : d < 28 ? C[3] : C[2]; },
            paving: function (x, y, C) { var u = (x - 1068) / (y + 260) * 150, f = u - Math.floor(u), n = Math.floor(u); return f < 0.1 ? C[4] : f < 0.2 ? C[0] : C[1 + ((n % 3) + 3) % 3]; } },
        air: { body: ['sky_blackhole', 0.5, -2], night: [220, 204, 246] }, look: { craters: 0 },
        day: { length: 240, starts: 12, dark: 0 }, late: [21, 6],
        words: { stroll: 'pacing, with purpose', home: 'going to see to the coats', eat: 'after a biscuit' },
        snores: ['You knock. Behind the counter, nine hundred coats breathe in, and out.', 'You knock. A single honk, muffled by feathers. You\'ve been told.'],
        food: [{ at: 'biscuits', from: 6, to: 22 }],
        places: { carpetFoot: [44, 54], arches: [20, 52], pond: [15, 28], pondEdge: [21, 27], biscuits: [49, 24] },

        ground: function (pen) {
            pen.area('.', [[28, 60], [36, 56], [52, 56], [61, 60], [62, 68], [56, 75], [33, 75], [27, 68]], 1.4);      // where you land
            pen.rect('.', 38, 18, 50, 58); pen.area('.', [[30, 16], [36, 13], [53, 13], [59, 16], [62, 20], [57, 25], [32, 25], [27, 20]], 1);      // the carpet's way up, and the Tower's rock
            /* The four islands */
            pen.area('.', [[4, 46], [12, 41], [22, 42], [27, 48], [24, 56], [13, 58], [5, 54]], 1.4); pen.area('.', [[62, 48], [67, 42], [78, 41], [85, 47], [84, 55], [75, 58], [65, 56]], 1.4);
            pen.area('.', [[4, 21], [11, 15], [21, 15], [27, 22], [24, 31], [13, 34], [5, 30]], 1.4); pen.area('.', [[62, 23], [67, 16], [78, 15], [85, 21], [84, 30], [75, 34], [65, 31]], 1.4);
            pen.area('g', [[7, 22], [12, 18], [20, 18], [24, 23], [22, 29], [13, 31], [7, 28]], 0.8, '.'); pen.area('r', [[10, 22], [18, 21], [20, 25], [16, 28], [10, 27]], 0.4, '.g');
            [[24, 49], [24, 24]].forEach(function (b) { pen.rect('c', b[0], b[1], 37, b[1] + 1, '~'); }); [[51, 49], [51, 24]].forEach(function (b) { pen.rect('c', b[0], b[1], 66, b[1] + 1, '~'); });
            /* The carpet, up three flights */
            pen.rect('c', 40, 20, 48, 60, '.'); pen.rect('s', 42, 18, 46, 61); [44, 33].forEach(function (y) { pen.rect('#', 38, y, 50, y); pen.rect('=', 42, y, 46, y); });
        },
        things: function (pen) {
            var put = pen.put, house = pen.house;
            function look(s, x, y, fp, lines, label) { put(s, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(s, x, y, fp, id, name, lines, reward, o) { put(s, x, y, Object.assign({ fp: fp, kind: 'lore', id: id, name: name, lines: lines, reward: reward }, o)); }
            function cache(x, y) { put('chest', x, y, { kind: 'cache', loot: { exotic: 20, antimatter: 10 } }); }

            /* ---------- The carpet and the Tower ---------- */
            put('co_hole', 44, 11, { floats: true, pass: true, kind: 'rug' });
            house('co_tower', 42, 16, { fp: [5, 3], name: 'The Tower', lines: ['The Tower. It goes up for eleven miles. There\'s a bell push, and a small card: "PLEASE RING. IT IS LONELY AT THE TOP."'] });
            [[56, 0], [50, 0], [41, 1], [36, 1], [30, 2], [25, 2]].forEach(function (p) { put('co_pillar' + p[1], 39, p[0]); put('co_pillar' + p[1], 49, p[0]); });
            [[37, 19], [51, 19], [33, 17], [55, 17]].forEach(function (p) { put('co_brazier', p[0], p[1]); }); put('co_brazier', 41, 59); put('co_brazier', 47, 59);
            look('co_biscuits', 48, 21, [2, 1], ['A silver plate of biscuits, a pot of tea, and one cup.', 'There\'s a second cup, too, behind the pot, as if somebody\'s hoping not to seem to be hoping.'], 'Look');
            house('co_cloak', 33, 60, { fp: [3, 2], name: 'The Cloakroom', lines: ['The Cloakroom. Nine hundred conquerors\' coats. The tickets start at one, and the last one in the roll is just the next one.'] });

            /* ---------- What they left ---------- */
            put('co_archNew', 54, 60, { fp: [3, 1], kind: 'lore', id: 'archNew', name: 'A gate, not finished yet', lines: ['A new gate, half folded. HE\'s doing this one himself. There\'s a trowel, which isn\'t how it works at all, and a mug.', 'The sign on it is meant to be your company. It says "SPAEC", and there he ran out of sign. You find you don\'t mind.'], reward: { exotic: 15 } });
            put('co_archClock', 20, 47, { fp: [3, 1], tall: true, holes: ['21,47'], label: 'Look', lines: ['"HERE CAME THE CLOCKMAKERS, WHO KNEW EXACTLY WHEN." It stops there, mid-sentence, on the hour.'] });
            lore('co_clock', 9, 49, [1, 1], 'clockmakers', 'The last clock', ['One of them\'s still going. Everybody else\'s stopped at the same second, and this one just carried on.', 'You hold your ear to it. It isn\'t ticking. It\'s counting.'], { antimatter: 8 }); [[13, 47], [6, 52], [15, 53], [11, 44], [18, 51], [7, 47], [11, 55], [16, 45]].forEach(function (p) { put('co_clock', p[0], p[1]); });
            put('co_archChair', 65, 47, { fp: [3, 1], tall: true, holes: ['66,47'], label: 'Look', lines: ['"HERE CAME THE CHAIRMAKERS, WHO THOUGHT WE ALL LOOKED TIRED."'] });
            lore('co_chair', 78, 49, [1, 1], 'chairmakers', 'A good chair', ['They crossed a galaxy, looked upon the end of all things, and made it a chair.', 'You sit in it. It fits. It would fit anyone. That was their whole idea.'], { exotic: 10 }); [[73, 47], [81, 51], [75, 54], [70, 53], [76, 45], [80, 46], [72, 50], [78, 53], [68, 50]].forEach(function (p) { put('co_chair', p[0], p[1]); });
            put('co_archGoose', 22, 21, { fp: [3, 1], tall: true, holes: ['23,21'], label: 'Look', lines: ['"HERE CAME THE GEESE." There\'s nothing else on it. There are some beak marks.'] });
            house('co_goosehouse', 8, 19, { fp: [2, 1], name: 'The Goose House', lines: ['A very large nest, with a very small flag. The seat of government. There\'s straw in it, and a treaty, and the treaty\'s mostly straw.'] });
            look('co_basin', 12, 31, [1, 1], ['A basin of something that was water when it was put there. It\'s kept very clean.']);
            lore('co_plaque', 20, 30, [1, 1], 'geese', 'A plaque', ['"THE GREAT AND SOVEREIGN REPUBLIC OF THE GEESE. Population:" and then a number that\'s been scratched out and replaced, again and again, all the way down to one.'], { exotic: 10 });
            lore('monolith', 74, 22, [1, 1], 'throne', 'A dark pillar', ['A pillar of something darker than space itself.', 'Names are carved into it. Thousands of them. The newest one, still glowing, is yours. They\'ve spelt it wrong.']);
            look('co_plaque', 68, 27, [1, 1], ['"RESERVED." There\'s nothing on this island yet. Somebody\'s swept it.']);
            cache(82, 27); cache(9, 54);
            pen.scatter('exotic', 7, [[65, 20], [82, 18], [82, 31], [68, 32]]); pen.scatter('exotic', 5, [[6, 47], [24, 49], [22, 56], [8, 56]]); pen.scatter('exotic', 5, [[66, 49], [84, 47], [82, 56], [68, 56]]);
            pen.scatter('exotic', 4, [[28, 62], [36, 62], [36, 74], [30, 74]]); pen.scatter('exotic', 4, [[52, 63], [61, 63], [58, 74], [52, 74]]);
        },
        sound: { beds: { deep: 0.7 }, calls: { abyss: [1.4, 0.7] }, steps: { '.': 'dust', g: 'grass', c: 'stone', s: 'carpet', '=': 'stone', w: 'wood' }, near: [{ at: [15, 25], far: 13, calls: { honk: [2.5, 0.7], lap: [10, 0.4] } }, { at: [12, 50], far: 12, calls: { tick: [50, 0.7] } }],
            make: { calls: {
                abyss: function (k, t, v, out) { k.ping('sine', 55, 41, t, 1.6, 4, v * 0.2, out); k.ping('sine', 110, 82, t + 0.4, 1.4, 3, v * 0.06, out); },
                honk: function (k, t, v, out) { k.ping('sawtooth', 340, 420, t, 0.02, 0.16, v * 0.05, out); k.ping('square', 170, 215, t, 0.02, 0.18, v * 0.03, out); } } } },

        /* ---------- Who lives here ---------- */
        people: {
            // (first in the list is whoever you came to see)
            overlord: { post: [44, 19] },
            co_usher: { post: [41, 56], name: 'The Usher', look: 'co_usher', home: 'The Cloakroom', up: 6, to: 23, work: [7, 22], job: 'announcing you', at: ['carpetFoot', 'The Cloakroom'], likes: ['arches', 'biscuits', 'pond'], pub: 0, shy: 0.1, with: ['co_goose'],
                wants: 'To announce somebody with a really long title. Everybody who gets this far has worn theirs out.',
                says: ['Whom shall I say is calling? Is that all of it? No "Breaker of", nothing "of the Nine"? ...I shall do what I can with my eyebrows.', 'The last visitor was announced as "The Undying". It was a very short stay.', 'One comes such a long way down the galaxy to stand at the end of a carpet. I always think someone should take your coat.',
                    'I practise in the cloakroom. "Pray silence for..." and then I name the coats.', 'I have announced nine hundred conquerors, and His Immensity has never once asked after them. He asked after you. He asked if you had eaten.', 'I have prepared a card for you. It says "A Friend". I know. But I have done it in the big lettering.'],
                night: 'There is no night here. There is only a point at which one takes one\'s gloves off.' },
            co_goose: { post: [20, 28], name: 'The Last Goose', look: 'co_goose', home: 'The Goose House', up: 5, to: 21, work: [6, 20], job: 'governing', at: ['pond', 'pondEdge', 'arches'], likes: ['pond', 'biscuits', 'carpetFoot'], pub: 0, shy: 0.2, with: ['co_usher'],
                wants: 'Nothing. It is a goose. It has all of this. (Described, never quoted.)',
                says: ['It\'s a goose. According to the plaque, it is also a civilisation.', 'The goose looks at you for some time. You feel that you\'ve been assessed, and that the assessment is on file.', 'You offer it a crumb. It accepts, in the manner of one signing a treaty.', 'It walks to the edge of the pond, looks out at the black hole, and honks once. The black hole does not come any closer.',
                    'The goose has moved over, slightly. There\'s now room on the bank for two.', 'It hisses at the Overlord\'s tower, on principle, then tucks its head under its wing.'],
                night: 'The goose is asleep, standing on one leg. The other leg is on watch.' }
        }
    });
}(SC));
