/*
 * Mars: Colony One. (How to read this: docs/WORLDS.md. Why it's like this: docs/plans/inner-worlds.md.)
 *
 * The Long Gash, a canyon you can walk along, runs right across the north. The old river leaves it in the middle, winds
 * south past the landing site and gives out among the dunes: its bed is the best road on Mars. The colony is west of the
 * landing site, through the arch: a square with a clock, the mess to the north of it, the coffee hatch to the east,
 * habitats to the south. Titanium is by the yard, on this side of the river; Silicon is over on the other.
 */
(function (SC) {
    'use strict';
    SC.world('mars', {
        W: 132, H: 92, seed: 4040, civ: null, sheets: ['camps', 'mars'],
        spawn: [72, 58], lander: [72, 56], keep: [[17, 43, 55, 66]], keepText: 'Not in the colony. There is a form, and the answer on it is no',
        names: [{ x: 72, y: 56, name: 'Landing Site' }, { x: 37, y: 55, name: 'Colony One' }, { x: 62, y: 72, name: 'The Purple Bank' }, { x: 103, y: 54, name: 'The Red Glass' }, { x: 60, y: 17, name: 'The Long Gash' }, { x: 104, y: 17, name: 'The Dig' }, { x: 108, y: 78, name: 'The Dunes' }],
        look: { craters: 0 },
        art: { kind: 'plates', squareKind: 'sinter', pave: ['#5d4654', '#94808a', '#9e8a92', '#8a7682', '#c4b0b2'], square: ['#b98266', '#dba682', '#e4b28e', '#d5a07c', '#f4d2ac'], dirt: ['#d0815a', '#dd9468', '#e6a578', '#f6c496'], sand: ['#cc7850', '#dc8c5e', '#e69c6c', '#f6bd8c'] },
        deposits: {
            titanium: { name: 'the purple bank', keep: 'Titanium Drills', look: { ground: ['#8a4a5c', '#985868', '#a86876', '#c48a92'], bit: ['#6a3a6a', '#b48ac8', '#ecd8ff'], rich: ['#5a3a80', '#c0a0f0', '#ffffff'], lumps: ['#3a2048', '#7a4a8c', '#a878c0', '#d4b0ea', '#faeaff'], best: ['#2f1b5e', '#7058c8', '#a090f0', '#d8d0ff', '#ffffff'] } },
            silicon: { name: 'the red glass', keep: 'Silicon Extractors', look: { ground: ['#d89a68', '#e2ac78', '#ecbf8c', '#f8dcb0'], bit: ['#a8503c', '#ff8f6a', '#ffe0c0'], rich: ['#a03a3c', '#ff7a5a', '#fff0d8'], lumps: ['#7a2434', '#c84438', '#f07850', '#ffb488', '#fff0d8'], best: ['#701c3c', '#d83048', '#ff6a5a', '#ffb0a0', '#ffffff'], shards: true } } },
        machines: { tidrill: { on: 'titanium', desc: 'Drills Titanium from the Martian rock. Goes on a purple bank.' }, smelter: { on: 'silicon', desc: 'Bakes Silicon out of Martian sand. Goes on the red glass.' } },
        nodes: { tiore: { big: { hp: 8, sprite: 'tioreBig', spriteDone: 'tioreBigDone' } }, silica: { big: { hp: 6, sprite: 'silicaBig', spriteDone: 'silicaBigDone' } } },

        ground: function (pen) {
            pen.area('.', [[5, 12], [20, 4], [48, 6], [70, 3], [98, 5], [120, 3], [128, 16], [127, 40], [129, 62], [123, 80], [104, 88], [80, 85], [58, 89], [34, 86], [14, 87], [5, 72], [7, 50], [3, 30]], 2.8);
            // The Long Gash: two walls, and a floor between them
            pen.bank([[-2, 14], [14, 11], [30, 12], [48, 10], [66, 12], [84, 9], [102, 11], [118, 9], [134, 12]], '.');
            pen.bank([[-2, 26], [14, 27], [30, 24], [46, 27], [62, 24], [78, 25]], '.'); pen.bank([[90, 25], [104, 27], [118, 24], [134, 27]], '.');
            // The old river, out of the canyon and away to the dunes, between its banks
            var bed = [[12, 20], [34, 18], [56, 19], [74, 17], [84, 21], [85, 32], [79, 41], [85, 50], [88, 60], [83, 70], [92, 78], [106, 80]];
            pen.line('d', bed, 4, '.'); pen.line('d', [[84, 19], [96, 18], [112, 17], [124, 19]], 3, '.');
            pen.bank([[78, 25], [80, 32], [74, 40], [78, 47]], '.'); pen.bank([[90, 25], [91, 33], [86, 41], [90, 47]], '.');
            // Dunes, where it gave out
            pen.area(':', [[92, 70], [108, 67], [124, 70], [122, 80], [104, 87], [88, 83], [87, 77]], 2, '.d');
            // A mesa in the north-east, with a way up
            pen.bank([[100, 36], [108, 32], [122, 33], [125, 41], [118, 46], [106, 45], [100, 41], [100, 36]], '.');
            pen.rect('=', 110, 43, 111, 47, '#');
            // Down into the canyon from the colony, and up out of it on the far side
            pen.rect('=', 38, 24, 39, 29, '#'); pen.rect('=', 60, 9, 61, 13, '#'); pen.rect('=', 114, 22, 115, 27, '#');
            // The colony: two terraces, back to back with a square between them. Somebody had a ruler
            pen.rect('c', 20, 50, 50, 51, '.'); pen.rect('c', 23, 62, 51, 63, '.'); pen.rect('c', 20, 52, 30, 57, '.'); pen.rect('s', 31, 52, 44, 57, '.'); pen.rect('c', 45, 52, 50, 57, '.');
            pen.rect('c', 35, 58, 36, 61, '.'); pen.rect('c', 20, 58, 22, 63, '.'); pen.rect('c', 51, 55, 71, 56, '.'); pen.line('c', [[34, 50], [35, 42], [39, 36], [39, 29]], 2, '.'); pen.line('c', [[70, 55], [73, 59]], 3, '.');
            pen.line('d', [[73, 59], [80, 60], [87, 58], [96, 56]], 2, '.'); pen.line('d', [[72, 60], [69, 64], [64, 70]], 2, '.'); pen.line('d', [[111, 48], [108, 53], [100, 56]], 2, '.');
            pen.rect('.', 82, 57, 91, 61, '#');
            // A cave with no way in from above
            pen.bank([[118, 2], [117, 6], [119, 10]], '.'); pen.rect('~', 123, 9, 127, 10, '.');
            [[12, 58, 2.6], [60, 34, 3], [94, 40, 2.2], [120, 56, 3], [48, 79, 3.4], [12, 78, 2.4], [80, 74, 2], [26, 34, 2], [106, 60, 1.6], [90, 6, 1.7], [60, 45, 1.8]].forEach(function (c) { pen.crater(c[0], c[1], c[2]); });
        },
        things: function (pen) {
            var put = pen.put;
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward }); }
            function sign(x, y, lines) { put('signpost', x, y, { label: 'Read', lines: lines }); }
            put('landingPadUp', 71, 57, { fp: [3, 1], kind: 'rug', pass: true });

            /* ===== The yard, and the road in ===== */
            each([[68, 53], [76, 53], [60, 53], [64, 58]], 'a_lamp'); each([[67, 59], [67, 60], [68, 60]], 'crate'); put('barrels', 76, 60, { fp: [3, 1] });
            sign(69, 58, ['"COLONY ONE: 300 metres west." "PURPLE BANK: south-west." "RED GLASS: east, over the river." "RIVER: 3 billion years ago."']);
            look('a_speed', 58, 53, [1, 1], ['A speed limit. "4". It\'s the only one on the planet, and somebody has put flowers round it.']);
            put('a_archA', 53, 54, { fp: [1, 1], lines: ['"COLONY ONE". The paint\'s still wet. It has been still wet for nine years. It\'s the dust.'] }); put('a_archB', 53, 57);
            look('a_rover', 52, 61, [3, 1], ['Hettie\'s rover, Duchess. Six wheels, one dent, and a sticker on the back: "MY OTHER CAR IS ON EARTH".']);

            /* ===== The top terrace: greenhouse, command post, mess, surgery and radio, joined up by tunnels ===== */
            pen.house('a_shed', 21, 49, { fp: [2, 2], name: 'The potting shed', lines: ['Priya\'s potting shed: a camp bed, a lamp and a shelf of thrillers. They\'re all marked at the exciting bits, for reading aloud.'] });
            pen.house('a_green', 24, 49, { fp: [5, 2], name: 'The greenhouse', lines: ['The greenhouse. Potatoes. Rows and rows of potatoes. Each has a small wooden sign with a name on it. The one marked "Keith" is empty.'] });
            pen.house('a_command', 30, 49, { fp: [3, 2], name: 'The command post', lines: ['The command post. Very neat. Through the window: a photo of Earth, a made bed, and a party hat, still in its packet.'] });
            pen.house('a_mess', 36, 49, { fp: [5, 3], name: 'The mess', lines: ['The mess, where all eleven of them fit, if nobody breathes out. A poster: "FUN. 1900 TO 1915. PLEASE WIPE YOUR FEET."'] });
            pen.house('a_surgery', 42, 49, { fp: [3, 2], name: 'The surgery', lines: ['Dr. Vane\'s surgery. "OPEN. DO COME IN. EVEN IF IT\'S NOTHING. ESPECIALLY IF IT\'S NOTHING. (Closed 0300 to 0305.)"'] });
            pen.house('a_radio', 46, 49, { fp: [3, 2], name: 'The radio hut', lines: ['The radio hut. A card in the window says "ON AIR". Under it, a smaller card: "Listening, mostly."'] });
            each([[23, 49], [29, 49], [41, 49], [45, 49]], 'a_tube');
            each([[24, 46], [26, 46]], 'a_beds', { fp: [2, 1] }); each([[30, 46], [31, 46], [32, 46], [43, 46], [44, 46]], 'solar'); put('dish', 46, 45); put('mast', 20, 47); each([[21, 46], [22, 46]], 'a_tank'); each([[37, 45], [38, 45]], 'crate'); put('barrels', 39, 45, { fp: [3, 1] }); each([[50, 48], [50, 49]], 'crate');

            /* ===== The square, and what goes on in it ===== */
            put('a_clock', 37, 54, { lines: ['The colony clock. It\'s right. It\'s always right. Twice a day, somebody comes out to check that it still is.'] });
            pen.house('a_coffee', 45, 54, { fp: [3, 1], name: 'The coffee hatch', lines: ['"THE AIRLOCK. Coffee. Espresso. Coffee." The menu has been crossed out, all but the word "HOT". That\'s been underlined.'] });
            each([[32, 53], [41, 57]], 'bench', { fp: [2, 1] }); each([[31, 57], [44, 52], [23, 53], [50, 58]], 'a_lamp'); each([[34, 57], [38, 57], [41, 53], [48, 53]], 'a_planter'); put('crate', 49, 53); put('crate', 49, 54);
            look('a_swing', 25, 55, [2, 1], ['A swing. In this gravity, one good push lasts until teatime. There are two grooves worn in the dust, a long way apart.']);
            put('a_beds', 21, 54, { fp: [2, 1] }); put('a_beds', 21, 56, { fp: [2, 1] }); put('a_washing', 28, 54, { fp: [2, 1] }); put('barrels', 24, 58, { fp: [3, 1] }); each([[29, 58], [30, 58]], 'solar'); each([[38, 59], [39, 59], [43, 59]], 'crate'); each([[47, 59], [48, 59]], 'a_tank'); put('dish', 33, 59);

            /* ===== The bottom terrace: where people live ===== */
            pen.house('a_pump', 24, 61, { fp: [3, 2], name: 'The pump house', lines: ['Wilf\'s pump house. Out of the wall, once a minute, comes a drip. There\'s a chair set out in front of it.'] });
            pen.house('a_habB', 28, 61, { fp: [4, 2], name: 'The Albrights\' habitat', lines: ['Habitat 3. Bunting, a scooter, and a drawing in the window labelled "EARTH (NOT PROVED)".'] });
            pen.house('a_charge', 33, 61, { fp: [2, 2], name: 'The charging shed', lines: ['The Maintenance Bot\'s charging shed. "BOLTS. WASHERS. GASKETS." And in chalk, very small, as if hoping not to be noticed: "sonnets".'] });
            pen.house('a_habA', 37, 61, { fp: [4, 2], name: 'The bunkhouse', lines: ['Habitat 2: the bunkhouse. Three pairs of boots, for two people. Nobody\'s ever liked to ask.'] });
            pen.house('a_habC', 42, 61, { fp: [4, 2], name: 'The long habitat', lines: ['Constance\'s habitat. There\'s a balloon tied to the roof. A tag on the string says "SIGN OUT / SIGN IN". It\'s been signed out once.'] });
            pen.house('a_garage', 47, 61, { fp: [4, 2], name: 'The garage', lines: ['Hettie\'s garage. A chalkboard: "FASTEST LAP: 1 hr 52 min (H. BROCK)". "SECOND FASTEST: 9 min (JUNE, SKIPPING)".'] });
            each([[27, 61], [32, 61], [41, 61], [46, 61]], 'a_tube');
            look('a_puddle', 23, 64, [1, 1], ['A wooden tray of dried mud with a small footprint in it. The label says "SUNDAY". It\'s been varnished.']);
            look('a_paint', 31, 64, [1, 1], ['Tins and tins of paint. "Brick". "Rust". "Brick (Evening)". One empty jar stands apart from the rest. The label says "SKY".']);
            each([[27, 64], [40, 64], [46, 64]], 'a_planter'); each([[34, 64], [52, 64]], 'a_lamp'); put('a_washing', 42, 65, { fp: [2, 1] }); each([[36, 64], [37, 64], [49, 64]], 'crate'); put('barrels', 50, 65, { fp: [3, 1] });
            sign(41, 33, ['"THE LONG GASH: down the steps. THE DIG: down, right, and keep going." A postscript, in purple: "MIND WHERE YOU TREAD. THAT\'S HISTORY."']);

            /* ===== The Long Gash ===== */
            pen.house('a_digtent', 106, 16, { fp: [3, 2], name: 'The dig tent', lines: ['Edda\'s tent. A drawing is pinned to the flap: a tall, noble figure in a tremendous coat. The coat has been crossed out.'] });
            look('a_trench', 99, 21, [3, 1], ['A neat trench, strung into squares. The labels read "OLD", "OLDER", "OLDEST" and "MY SANDWICH, TUESDAY".']); put('a_lamp', 105, 20); each([[109, 21], [110, 21]], 'crate'); put('campfire', 103, 15, { fp: [2, 1] });
            put('a_crack', 111, 13, { fp: [2, 1], kind: 'passage', label: 'Squeeze through', id: 'crack', to: { x: 121, y: 8 }, lines: ['A crack in the canyon wall, behind the tent. It glows a bit. It\'s cold, and there\'s a smell you\'d forgotten: it\'s water.', 'You breathe in, turn sideways, and go through...'] });
            put('a_crack', 118, 6, { fp: [2, 1], kind: 'passage', label: 'Squeeze back out', to: { x: 111, y: 15 } });
            lore('a_cup', 121, 6, 'cup', 'A small stone cup', ['A cave of ice, blue all the way down. In the middle, on a flat stone, there\'s a little cup.', 'There\'s a dent in the rim, just where you\'d put your thumb. It\'s a good fit. You put it back exactly where it was.'], { reward: { titanium: 20, silicon: 20 } });
            each([[118, 5], [119, 5]], 'a_ice'); sign(84, 26, ['"THE OLD RIVER. NO FISHING." And under it: "We live in hope. - W. Garside"']);

            /* ===== Out and about ===== */
            lore('a_face', 112, 40, 'marsHill', 'A hill with a face', ['You know that face. It\'s Mr. Pemberton, from Planning. He\'s a hundred feet high, he\'s two billion years old, and he\'s disappointed in you.', 'Somebody\'s left a form at the foot of him. It\'s been filled in, in red. "Hill. Proposed: another coat."'], { fp: [5, 2] });
            lore('rover', 118, 62, 'marsrover', 'A dusty rover', ['A little six-wheeled rover, covered in red dust.', 'Scratched on a panel, its last message: "My battery is low and it\'s getting dark."', 'Someone from the colony has knitted it a blanket.'], { fp: [2, 1] });
            lore('flag', 74, 80, 'marsflag', 'A colony marker', ['A marker planted by Commander Mara\'s first crew: "Mars Colony One. Population: 4."', 'Someone has crossed out the 4 and written 5. Then 6. Then 11. Then "11 and a potato".']);
            lore('bench', 110, 82, 'riverEnd', 'Where the river stopped', ['The last bend of the river. It got this far, three billion years ago, and thought better of it.', 'There\'s a bench, facing the dunes. On the back of it: "WILF\'S. SIT AS LONG AS YOU LIKE. IT\'LL NOT RAIN."'], { fp: [2, 1], reward: { silicon: 15 } });
            [[95, 74], [102, 72], [112, 73], [119, 75], [98, 80], [115, 79], [104, 85], [91, 81]].forEach(function (p) { put('a_dune', p[0], p[1], { fp: [2, 1], pass: true, kind: 'rug' }); });
            [[8, 34], [64, 6], [124, 30], [105, 41], [10, 68], [40, 83], [121, 78], [22, 21]].forEach(function (p) { put('chest', p[0], p[1], { kind: 'cache', loot: { titanium: 15, silicon: 15 } }); });

            /* ===== What there is to dig ===== */
            pen.deposit('titanium', 'tiore', 9, [[59, 64], [69, 65], [72, 70], [69, 78], [59, 79], [55, 73]], { rich: 0.12 });         // the Purple Bank, south-west of the yard
            pen.deposit('titanium', 'tiore', 6, [[8, 40], [14, 39], [14, 52], [8, 51]], { rich: 0.34 });                               // out behind the colony: further off, and richer
            pen.deposit('silicon', 'silica', 9, [[95, 49], [108, 49], [113, 55], [109, 60], [98, 60], [93, 55]], { rich: 0.12 });      // the Red Glass, over the river
            pen.deposit('silicon', 'silica', 6, [[110, 35], [121, 35], [123, 41], [118, 44], [109, 43]], { rich: 0.36 });              // up on the mesa
            var all = [[6, 5], [126, 5], [126, 86], [6, 86]], not = [17, 38, 80, 67];
            pen.scatter('tiore', 11, [[6, 28], [72, 28], [72, 86], [6, 86]], { not: not }); pen.scatter('silica', 11, [[88, 28], [126, 28], [126, 68], [88, 68]], {});
            pen.scatter(['rk_mars0', 'rk_mars1', 'rk_mars2'], 44, all, { not: not });
        },

        day: { length: 300, starts: 12, dark: 0 },
        places: { square: [39, 55], clock: [36, 55], coffee: [46, 55], swing: [27, 56], gate: [52, 55], garage: [48, 62], yardRoad: [62, 55], greenhouseEnd: [28, 51], pump: [25, 63], pond: [22, 62], riverBend: [82, 52], surgeryStep: [43, 51], paintPots: [32, 63], marsHill: [111, 42], sunset: [19, 57], trench: [100, 22], digTable: [108, 18], canyonView: [113, 19], mast: [48, 51] },
        food: [{ at: 'The mess', from: 6, to: 21 }, { at: 'coffee', from: 6, to: 17 }, { at: 'digTable', from: 7, to: 21 }, { at: 'trench', from: 7, to: 21 }],
        pub: { house: 'The mess', open: [18, 23], room: 9 }, words: { toPub: 'off to have some fun', pub: 'having fun, until 1915', eat: 'after a potato' },
        snores: ['You knock. Somebody mumbles, "...form 12..." and goes quiet.', 'The airlock hums a low, sleepy note. You\'d swear it was in there with them, under the covers.'],
        people: {
            mara: { post: [69, 56], home: 'The command post', up: 5, to: 22, work: [6, 19], job: 'on duty', at: ['post'], likes: ['square', 'clock'], shy: 0.4, 'with': ['theo'],
                night: 'I am off duty. I have been off duty for eleven minutes. I do not know where to put my hands.' },
            priya: { post: [27, 51], name: 'Colonist Priya', quests: ['heaters'], look: 'w_priya', home: 'The potting shed', up: 5, to: 21, work: [6, 18], job: 'among the potatoes', at: ['post', 'greenhouseEnd'], likes: ['square', 'swing'], 'with': ['wilf'],
                night: 'I\'ve just tucked them in. Yes, all of them. Edward wanted a glass of water. He\'s in it.' },
            theo: { post: [47, 55], name: 'Colonist Theo', quests: ['roverPart', 'tea'], look: 'w_theo', home: 'The bunkhouse', up: 5, to: 21, work: [6, 17], job: 'warming a cup', at: ['post'], likes: ['square', 'gate', 'pond'], 'with': ['hettie', 'constance'],
                night: 'I don\'t serve after nine. If you have one now you\'ll be up all night. I had one. At six. In MARCH.' },
            mbot: { post: [33, 63], name: 'Maintenance Bot', trades: [{ give: { lunarite: 30 }, get: { titanium: 10 } }, { give: { methane: 30 }, get: { silicon: 12 } }], look: 'w_mbot', home: 'The charging shed', up: 4, to: 0, work: [8, 18], job: 'selling parts, and looking at the horizon', at: ['post'], likes: ['riverBend', 'clock', 'swing'], shy: 0.2, 'with': ['june'],
                night: 'BEEP. "The dark comes down like a dust sheet." BEEP. It needs work. BEEP. So does the dark.' },
            anselm: { post: [44, 51], name: 'Dr. Vane', look: 'w_anselm', wants: 'One interesting patient. Everybody on Mars is in perfect health.', voice: 'A kind bedside manner with nobody in the bed.',
                says: ['Any aches? Pains? Nothing behind the ear? People forget behind the ear.', 'Nine years, and not one of them\'s been ill. It\'s the potatoes. It\'s been a very difficult time for me.', 'Commander Mara had a cough in the spring. I\'d got my coat on and everything. It was a crumb.',
                    'I\'ve started on the robot. It says it has a feeling it can\'t name. I\'ve put it down as damp.', 'June fell off a rock! It\'s a graze, and it\'s a BEAUTY. I\'ve used every plaster I own. You can hardly see her.', 'She\'s better. I\'m pleased. Of course I\'m pleased. I\'d only just got the stickers out.', 'Would you show me your tongue? No reason. It\'s nice to be shown one.'],
                home: 'The surgery', up: 7, to: 23, work: [8, 18], job: 'waiting for somebody to be ill', at: ['surgeryStep', 'The surgery', 'square'], likes: ['coffee', 'swing'], 'with': ['wilf'],
                    night: 'I leave the door open and the light on, and I cough now and then, to set an example.' },
            hettie: { post: [50, 63], name: 'Hettie Brock', look: 'w_hettie', wants: 'To be caught speeding. Her rover does four miles an hour.', voice: 'A racing driver, commentating on herself, very slowly.',
                says: ['Nought to four miles an hour in eleven minutes. You\'ll want to hold on to your hat.', 'They\'ve put a gate on the colony road. I can see it coming for half an hour. The TENSION.', 'I\'ve taken out the heater, the ashtray and the spare seat. That\'s four and a QUARTER.', 'I\'ve asked the Commander for a speed limit. How am I meant to break it, if we haven\'t got one?',
                    'She\'s put up a sign! "4". I went past at four and a quarter, and she stepped out from behind a rock and gave me a TICKET. I slept with it under my pillow.', 'June overtook me this morning. On foot. I let her have the corner.', 'Want a lift? It\'s quicker to walk. But if you walk, nobody does the engine noises.'],
                home: 'The bunkhouse', up: 6, to: 22, work: [7, 17], job: 'warming up the engine', at: ['garage', 'gate', 'yardRoad'], likes: ['coffee', 'riverBend'], 'with': ['theo'],
                    night: 'I\'ve put a blanket on her bonnet. I gave one to that old rover out in the dust, as well. It\'s not ours. It just looked cold.' },
            wilf: { post: [26, 63], name: 'Wilf Garside', look: 'w_wilf', wants: 'A puddle. Comes from Manchester, and misses the rain.', voice: 'Slow, northern, damp at heart.',
                says: ['Look at that sky. Not one cloud. Nine years of lovely weather. I don\'t know how folk stand it.', 'I do the well. It\'s ice, two hundred foot down. I melt it, the Commander counts it, and Priya gives it to a potato.', 'I\'ve put in for a bucket of water. For a puddle. There\'s a form. "Purpose of puddle". I\'ve written, "Looking at."',
                    'It\'s been approved. One puddle, eight inches across, Sunday. I\'ve cleaned my boots for it. I know. But you do.', 'It lasted four minutes. June jumped in it. She\'d never seen one. She asked if she\'d hurt it.', 'I\'ve kept the mud, in a tray. You can still see her foot.', 'I thought I felt a spot, then. No. It was only you, talking.'],
                home: 'The pump house', up: 5, to: 21, work: [6, 16], job: 'at the well', at: ['pump', 'pond'], likes: ['greenhouseEnd', 'riverBend', 'square'], 'with': ['anselm', 'priya'],
                    night: 'I\'ve a tape of rain on a shed roof. It sends me straight off. Then I wake up and run to fetch the washing in.' },
            june: { post: [28, 57], name: 'June Albright', look: 'w_june', wants: 'Evidence. Was born on Mars, and thinks Earth has been made up.', voice: 'Eight years old, and cross-examining.',
                says: ['I was born here. I\'ve never been to Earth. I\'ve seen pictures of it. I can draw as well.', 'They say there\'s a thing called the sea, and it\'s wet, and it goes on for ever, and nobody put it there. And who says so? Grown-ups.', 'And cows. All right. Do a cow. ...That isn\'t a noise.',
                    'Mr. Garside says that in Manchester water falls out of the sky. For nothing. And people go INDOORS. So I don\'t know who to believe any more.', 'There was a puddle! I stood in it! It went all round my foot, and then it put itself back! I think there might be a sea.', 'I\'ve decided. I believe in the sea, and rain, and my gran. I\'m still not having cows.', 'If you\'re from Earth, what does it smell of? ...You had to think about it. I\'m writing that down.'],
                home: 'The Albrights\' habitat', up: 7, to: 20, work: [9, 15], job: 'asking questions', at: ['square', 'coffee', 'pump', 'greenhouseEnd'], likes: ['swing', 'gate', 'riverBend'], 'with': ['mbot', 'caspian'],
                    night: 'I\'m allowed up till the Earth goes down. It\'s that dot. Dad says everybody\'s on it. They must be ever so squashed.' },
            caspian: { post: [30, 63], name: 'Caspian Albright', look: 'w_caspian', wants: 'Something blue. He\'s the colony\'s decorator, and they only sent red.', voice: 'An artist, in paint-chart names.',
                says: ['They sent nine hundred tins of paint, and it\'s all red. You may have noticed some of my work. It\'s the planet.', 'It isn\'t all the one red. That\'s "Brick". That\'s "Rust". That big one\'s "Embarrassment". I named them. There was time.', 'I mixed a blue, once. June said, "What\'s that?" I said, "It\'s the sky, at home." She said, "What, all of it?"',
                    'There\'s one jar left. I\'ve been saving it for the right thing. It\'s been six years. Nothing\'s been good enough.', 'I\'ve used it. June\'s bedroom ceiling. The whole jar. She lay on the floor and looked at it till teatime.', 'So that\'s me out of blue. I\'m doing that hill next, in "Rust". It won\'t show. But I\'ll know.', 'Mind your sleeve, it\'s wet. ...There. You\'ve got "Brick" on your elbow. You carry it well.'],
                home: 'The Albrights\' habitat', up: 8, to: 23, work: [9, 17], job: 'on the second coat', at: ['paintPots', 'marsHill', 'gate'], likes: ['swing', 'coffee', 'sunset'], 'with': ['june', 'constance'],
                    night: 'The sunsets here are blue. Did you know? A little blue one, every night. I only come out to see how it\'s done.' },
            edda: { post: [102, 19], name: 'Edda Lindqvist', look: 'w_edda', wants: 'Proof that somebody lived here first.', voice: 'Breathless archaeologist. Leaps to conclusions, and labels them.',
                says: ['Don\'t step there! That\'s the Middle Period! Step there. That\'s only last Tuesday.', 'I\'ve found a button. Under nine feet of dust! Do you know what this means? They had COATS.', 'A second button! A great tailoring people! I\'ve written forty pages. I\'ve drawn them in hats.', 'There\'s been a setback. I was doing up my coat.',
                    'I\'ve crossed out "tailoring". I\'ve left in "cared very much about small round things". That still stands. It\'s just me.', 'But then there\'s this. It was under everything. A little stone cup. It isn\'t mine. I\'ve checked all my cups.', 'I put it back where I found it, behind the crack in the wall. Somebody set that down and meant to come back for it.'],
                home: 'The dig tent', up: 6, to: 22, work: [7, 18], job: 'in the Middle Period', at: ['trench', 'digTable'], likes: ['canyonView', 'coffee'], shy: 0.5, 'with': ['rufus'],
                    night: 'I don\'t dig after dark. I just sit on the edge, and say goodnight into it. In case.' },
            rufus: { post: [49, 51], name: 'Rufus Marlow', look: 'w_rufus', wants: 'To court somebody on Earth, with twenty minutes between each word and the next.', voice: 'Radio announcer. Warm, unhurried; has had to be.',
                says: ['I do the radio to Earth. It\'s twenty minutes there and twenty minutes back. I said good morning at nine. I\'m expecting one any time now.', 'There\'s somebody on the night shift at the other end. We\'ve been talking for two years. That\'s about sixty sentences.', 'I told her a joke on Monday. When I sent it, I was quite sure of it. It was a long forty minutes.',
                    'She LAUGHED! It came through while I was reading out the dust levels. The Commander says I\'ve never read them so well.', 'I\'ve asked her something. I shan\'t say what. It went at ten past four. It\'ll be about as far as the Moon by now.', 'She said yes! But she said it too soon. I worked it out. It wasn\'t an answer. She\'d asked me the same thing, and they\'d crossed on the way.', 'This is Radio Mars, and here\'s one for the night shift. She\'ll hear it in twenty minutes. I like to watch it go.'],
                home: 'The radio hut', up: 8, to: 1, work: [9, 19], job: 'waiting for good morning', at: ['mast', 'The radio hut'], likes: ['sunset', 'coffee', 'square'], shy: 0.3, 'with': ['edda'],
                    night: 'Radio Mars, closing down. Goodnight to all eleven of you. I can see ten from here.' },
            constance: { post: [40, 55], name: 'Constance Abara', look: 'w_constance', wants: 'To have some fun. Runs the Fun Committee, and has never had any.', voice: 'Worried, minuted, precise about enjoyment.',
                says: ['Constance Abara, Fun Committee. Fun isn\'t until 1900. If you\'re having any now, could you put it somewhere safe?', 'We had a balloon. It was very popular. It\'s in a locked drawer, so that nothing happens to it.', 'Somebody laughed last week at 1917. We\'ve been over and over it. We think it was relief.', 'I\'ve never had any myself. I\'m usually holding the clipboard.',
                    'Rufus put a record on, and Theo took the clipboard off me, and I DANCED. With a mechanic. It was nearly half past.', 'It\'s in the minutes. "The Chair enjoyed herself." They took a vote on it. Even the robot put its hand up.', 'I let the balloon out on Sundays now. It likes the window.'],
                home: 'The long habitat', up: 7, to: 22, work: [9, 19], job: 'preparing some fun', at: ['The mess', 'square', 'clock'], likes: ['coffee', 'swing'], 'with': ['theo', 'caspian'],
                    night: 'I\'m only checking nobody\'s been left out. That\'s all the job is, really. I wish somebody had said.' }
        },
        sound: { beds: { gale: 0.32, deep: 0.3 }, steps: { '.': 'dust', d: 'sand', ':': 'sand', c: 'metal', s: 'stone', '=': 'stone' }, near: [
            { at: [25, 61], far: 7, calls: { drip: [16, 1] } }, { at: [47, 48], far: 8, calls: { blip: [12, 0.8], marsMorse: [4, 0.7] } }, { at: [26, 48], far: 7, beds: { vents: 0.3 } }, { at: [38, 48], far: 9, hours: [18, 23], calls: { talk: [30, 0.45], glass: [8, 0.4] } }, { at: [46, 54], far: 7, hours: [6, 17], beds: { vents: 0.25 }, calls: { glass: [6, 0.5] } }, { at: [48, 61], far: 9, hours: [7, 17], calls: { clunk: [14, 0.6] } }, { at: [34, 61], far: 6, calls: { blip: [8, 0.6] } }, { at: [121, 7], far: 12, calls: { drip: [20, 1] } }],
            make: { calls: { marsMorse: function (k, t, v, o) { for (var i = 0, at = t, n = 4 + Math.random() * 5 | 0; i < n; i++) { var L = Math.random() < 0.4 ? 0.2 : 0.07; k.ping('sine', 700, 700, at, 0.005, L, v * 0.03, o); at += L + 0.09; } } } } }
    });
}(SC));
