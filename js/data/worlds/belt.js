/*
 * The Asteroid Belt: neighbours. (How to read this: docs/WORLDS.md. Why it's like this: docs/plans/inner-worlds.md.)
 *
 * Rocks in the dark, joined up by Tansy's bridges. You land on the Doormat, with Sol's Claim to the west of it. North is
 * Nigel, with the Registry on it, and Hen Rock beyond; east is the Middling, where all the bridges meet, then Silver
 * Shelf, and last of all Mags's Patch, right across the Belt from Sol. One bridge goes nowhere, and one, the longest and
 * narrowest, goes to rock number eleven.
 */
(function (SC) {
    'use strict';
    SC.world('belt', {
        W: 144, H: 84, seed: 9191, civ: null, sheets: ['camps', 'belt'],
        spawn: [30, 48], lander: [30, 46], keep: [[3, 34, 16, 58], [26, 9, 48, 26], [54, 5, 78, 21], [111, 51, 134, 70]], keepText: 'Not on somebody\'s rock. Ask first. (They\'ll say no.)',
        names: [{ x: 30, y: 46, name: 'The Doormat' }, { x: 10, y: 46, name: 'Sol\'s Claim' }, { x: 37, y: 18, name: 'Nigel' }, { x: 66, y: 13, name: 'Hen Rock' }, { x: 69, y: 46, name: 'The Middling' }, { x: 105, y: 29, name: 'Silver Shelf' }, { x: 122, y: 60, name: 'Mags\'s Patch' }],
        look: { craters: 0 }, art: { dirt: ['#5c5060', '#685c6a', '#746876', '#8c808a'] },
        deposits: { lode: { name: 'the glittery ground', keep: 'Asteroid Miners', look: {
            ground: ['#6a5c6c', '#77697a', '#85778a', '#a497a6'], bit: ['#6c6a88', '#b8c0d8', '#ffffff'], rich: ['#85471f', '#eda23c', '#ffe08a'],
            lumps: ['#3a3a62', '#7785a6', '#a9b4cc', '#d6dcea', '#ffffff'], best: ['#5a3018', '#b5681f', '#f0a02e', '#ffd45e', '#fff3b8'] } } },
        machines: { astminer: { on: 'lode', desc: 'Chews through asteroids for Gold and Silver. Goes on glittery ground.' } },
        nodes: { goldrock: { big: { hp: 6, sprite: 'goldrockBig', spriteDone: 'goldrockBigDone' } }, silverrock: { big: { hp: 6, sprite: 'silverrockBig', spriteDone: 'silverrockBigDone' } } },

        ground: function (pen) {
            function rock(x, y, rx, ry, wob) { var p = []; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, k = 0.9 + pen.noise(i * 1.7, x + y, 11) * 0.24; p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } pen.area('.', p, wob === undefined ? 1.6 : wob); }
            rock(30, 48, 17, 12); rock(10, 46, 8, 9); rock(37, 18, 12, 9); rock(66, 13, 12, 9); rock(69, 46, 19, 13); rock(105, 29, 17, 11); rock(122, 60, 12, 10); rock(96, 74, 6, 5, 0.8);
            pen.line('~', [[49, 34], [48, 47], [49, 60]], 4, '.');
            // A bridge starts and ends square: any ragged edge is levelled off first
            function bridge(x0, y0, x1, y1) { var up = y1 - y0 > x1 - x0; for (var t = up ? y0 : x0; t <= (up ? y1 : x1); t++) { var c = up ? [[x0, t], [x1, t]] : [[t, y0], [t, y1]], k = c.map(function (p) { return pen.at(p[0], p[1]); }).join(''); c.forEach(function (p) { pen.rect(/[.d]/.test(k) ? '.' : 'w', p[0], p[1], p[0], p[1], '~'); }); } }
            // The bridges: straight, as Tansy likes them, with a corner where the other rock had moved
            bridge(15, 46, 22, 47); bridge(33, 22, 34, 42); bridge(45, 16, 58, 17); bridge(42, 47, 56, 48); bridge(66, 18, 67, 38);
            bridge(84, 45, 101, 46); bridge(100, 34, 101, 46); bridge(116, 33, 117, 57);
            bridge(118, 25, 129, 26);                                                     // (it used to go somewhere)
            pen.line('w', [[72, 54], [72, 74]], 1, '~'); bridge(72, 74, 93, 74);              // to number eleven
            // Paths
            pen.line('d', [[22, 47], [30, 50], [43, 48]], 2, '.'); pen.line('d', [[33, 41], [32, 49]], 2, '.'); pen.line('d', [[34, 24], [36, 21], [45, 17]], 2, '.'); pen.line('d', [[56, 17], [63, 16], [67, 20]], 2, '.');
            pen.line('d', [[54, 48], [61, 46], [67, 45], [76, 45], [86, 46]], 2, '.'); pen.line('d', [[67, 36], [67, 45]], 2, '.'); pen.line('d', [[68, 46], [72, 56]], 2, '.'); pen.line('d', [[101, 36], [104, 32], [112, 31], [117, 36]], 2, '.'); pen.line('d', [[117, 53], [119, 58]], 2, '.');
            [[24, 41, 2.2], [40, 54, 1.8], [80, 53, 2.4], [55, 40, 1.8], [96, 24, 2], [128, 65, 1.6], [28, 15, 1.5], [74, 9, 1.4], [6, 41, 1.4]].forEach(function (c) { pen.crater(c[0], c[1], c[2]); });
        },
        things: function (pen) {
            var put = pen.put;
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward }); }
            function sign(x, y, lines) { put('signpost', x, y, { label: 'Read', lines: lines }); }
            put('landingPadUp', 29, 47, { fp: [3, 1], kind: 'rug', pass: true });

            /* ===== The Doormat, and Sol's Claim ===== */
            sign(34, 50, ['"SOL: west." "THE REGISTRY and THE HENS: north." "EVERYWHERE ELSE: east."', 'And in a different hand: "MIND THE GAPS. THERE\'S A LOT OF GAP."']); each([[25, 45], [36, 45]], 'b_lamp'); each([[22, 52], [23, 52]], 'crate');
            pen.house('tentTorn', 7, 43, { fp: [3, 2], name: 'Sol\'s tent', lines: ['Sol\'s tent. It has more patches than tent. One boot stands outside, polished. There\'s a space next to it, also polished.'] });
            put('campfire', 11, 46, { fp: [2, 1], lines: ['A campfire. In space. Sol says not to ask how.'] }); put('barrels', 5, 47, { fp: [3, 1] }); each([[12, 42], [13, 42]], 'crate');
            sign(16, 44, ['"SOL\'S CLAIM. KEEP OFF. THIS MEANS YOU." Underneath, smaller: "unless you brought beans".']); put('b_lamp', 14, 48);
            lore('b_shack', 8, 53, 'shack', 'A prospector\'s shack', ['A prospector\'s shack: an old landing capsule, bolted straight onto the rock where it fell.', 'Sol\'s old place, judging by the tower of empty bean tins. They\'ve been sorted by vintage.'], { fp: [2, 1] }); put('b_tins', 11, 53, { fp: [2, 1] });
            lore('b_sheila', 5, 50, 'sheila', 'Sheila', ['A rock in a sun hat. Somebody has given her a very good face.', 'You say hello. You wait. You say goodbye. You feel, on the whole, that it went well.']);

            /* ===== Nigel, and Hen Rock ===== */
            pen.house('b_registry', 35, 16, { fp: [3, 2], name: 'The Registry of Rocks', lines: ['The Registry of Rocks. Opening hours, a coat of arms, and a letterbox marked "OBJECTIONS". Somebody has posted a pebble.'] });
            put('b_desk', 39, 19, { fp: [2, 1], lines: ['Barnaby\'s desk. Forms, a stamp and a list: "Nigel. Nigel B. Knigel." It stops at a blot, where he\'d gone to have a lie down.'] });
            [[30, 18, 'NIGEL B'], [43, 14, 'NIGEL (THE SMALL ONE)'], [42, 21, 'NOT NIGEL. (It isn\'t. I checked. I was so pleased.)'], [31, 13, 'KNIGEL']].forEach(function (p, i) { put('b_tag' + i % 2, p[0], p[1], { lines: ['A rock, with a label tied to it: "' + p[2] + '".'] }); });
            each([[33, 20], [40, 15]], 'b_lamp'); sign(36, 22, ['"YOU ARE STANDING ON NIGEL. HE DOESN\'T MIND. (Form 9, \'Minding\'.)"']);
            pen.house('b_coop', 64, 11, { fp: [3, 2], name: 'The hen house', lines: ['The hen house. Perches along the walls, perches along the ceiling, and, in the corner, one small bed with an egg on the pillow.'] });
            each([[61, 13], [70, 14], [68, 9]], 'b_hen0'); each([[69, 17], [60, 9]], 'b_hen1'); put('b_hen2', 72, 11, { lines: ['Admiral Beak. She turns one eye on you, then the other. You find yourself standing up straighter.'] });
            put('b_trough', 68, 12, { fp: [2, 1] }); put('b_lamp', 60, 15); sign(62, 18, ['"HENS. PLEASE SHUT THE GATE. (There isn\'t a gate. Please shut it anyway. It helps them.)"']);

            /* ===== The Middling ===== */
            pen.house('b_yard', 59, 40, { fp: [3, 2], name: 'The bridge yard', lines: ['Tansy\'s yard. A chart covers the whole wall: two million dots. Ten of them are joined up. She\'s gone over the line twice, to make it look like more.'] });
            look('b_planks', 63, 40, [2, 1], ['A stack of planks. Each one says how long it is, and then, crossed out, how long it needed to be.']); each([[65, 47], [57, 45], [77, 43], [69, 38]], 'b_lamp');
            sign(70, 48, ['"DOORMAT: west." "HENS: north." "SILVER SHELF, and Mags, if you must: east."', 'There\'s a fourth arm on the post, pointing south. It says "I\'LL LET YOU KNOW".']); look('b_cart', 79, 47, [2, 1], ['An ore cart, full to the top. A note: "SOL\'S. HANDS OFF." Another note: "MINE. HANDS OFF. - M." They\'re both dated 1987.']);

            /* ===== Silver Shelf, and across to Mags ===== */
            each([[103, 34], [114, 34]], 'b_lamp'); look('b_giftbridge', 117, 28, [1, 1], ['"BRIDGE 7. FORMERLY TO: BRIAN. NOW TO: PLEASE ASK." It goes out a good long way. Then it doesn\'t.']);
            pen.house('b_mags', 121, 58, { fp: [3, 2], name: 'Mags\'s place', lines: ['Mags\'s place: the back half of a ship called the Good Riddance. There\'s a net by the door, worn smooth at the handle, and a very big shelf of birthday cards.'] });
            put('b_lamp', 114, 60, { lines: ['A lamp on a post, at the very edge, turned to face west. All the way across the Belt, there\'s another one, facing back.'] }); put('barrels', 126, 61, { fp: [3, 1] }); look('b_cart', 125, 66, [2, 1], ['Mags\'s ore cart. It says "SECOND BIGGEST STRIKE IN THE BELT" on the side. You can tell what it cost her, to paint that.']); put('campfire', 118, 65, { fp: [2, 1] }); put('b_lamp', 127, 57);
            sign(119, 55, ['"M. DUNMORE. NO HAWKERS. NO VISITORS. NO SOL."', 'The last line has been painted out, and painted back in, a great many times.']);

            /* ===== Number eleven ===== */
            lore('b_boots', 97, 73, 'eleven', 'Rock number eleven', ['The smallest rock in the Belt, at the end of the longest bridge. There\'s nothing here. It\'s nice.', 'Well. Nearly nothing. There\'s one old boot. It must have come down on the way past. You leave it by the bridge, where somebody\'s bound to find it.'], { reward: { gold: 15, silver: 15 } }); put('bench', 95, 72, { fp: [2, 1] });

            // Rocks that nobody has joined up yet
            [[50, 32], [18, 22], [88, 12], [54, 66], [36, 70], [132, 42], [138, 14], [108, 52], [86, 60], [20, 74], [130, 78], [6, 14], [110, 68], [82, 30], [50, 4]].forEach(function (p, i) { put('b_float' + i % 3, p[0], p[1], { fp: [2, 1], floats: true }); });
            [[40, 42], [73, 17], [83, 40], [112, 22], [128, 54], [27, 19], [58, 37]].forEach(function (p) { put('chest', p[0], p[1], { kind: 'cache', loot: { gold: 10, silver: 10 } }); });

            /* ===== What there is to dig ===== */
            pen.deposit('lode', 'goldrock', 3, [[36, 45], [44, 45], [44, 54], [37, 54]], { rich: 0.1 });                              // a first bit, right by where you land
            pen.deposit('lode', 'goldrock', 7, [[71, 36], [83, 38], [86, 43], [78, 44], [71, 43]], { rich: 0.3 }); pen.deposit('lode', 'goldrock', 6, [[73, 48], [85, 49], [81, 57], [74, 57]], { rich: 0.2 });
            pen.deposit('lode', 'silverrock', 9, [[92, 22], [102, 19], [114, 20], [116, 27], [106, 29], [94, 30]], { rich: 0.34 }); pen.deposit('lode', 'silverrock', 4, [[55, 48], [64, 49], [65, 56], [57, 54]], { rich: 0.08 });
            pen.scatter('silverrock', 5, [[16, 38], [36, 38], [36, 58], [16, 58]], { not: [23, 42, 37, 53] }); pen.scatter('goldrock', 6, [[90, 20], [122, 20], [122, 40], [90, 40]], {}); pen.scatter('silverrock', 5, [[50, 34], [88, 34], [88, 58], [50, 58]], {}); pen.scatter('goldrock', 3, [[118, 60], [132, 60], [130, 70], [118, 70]], {});
            pen.scatter(['rk_belt0', 'rk_belt1', 'rk_belt2'], 30, [[2, 4], [136, 4], [136, 80], [2, 80]], { not: [22, 40, 44, 56] });
        },

        day: { length: 240, starts: 12, dark: 0 },
        places: { solFire: [12, 47], boatView: [14, 50], magsTable: [119, 66], magsDig: [124, 67], magsLamp: [115, 61], shelfEdge: [115, 36], planks: [64, 41], bridgeWest: [55, 47], bridgeEast: [86, 45], bridgeNorth: [67, 36], eleven: [96, 75], henGate: [61, 17], henYard: [67, 14], henEdge: [72, 14], registryDesk: [39, 20], nigelEdge: [43, 17], sheila: [6, 51] },
        food: [{ at: 'solFire', from: 6, to: 22 }, { at: 'magsTable', from: 6, to: 22 }, { at: 'henYard', from: 5, to: 20 }, { at: 'registryDesk', from: 8, to: 21 }, { at: 'planks', from: 5, to: 21 }], words: { eat: 'after an egg' },
        snores: ['You knock. A voice says "closed for beans", and turns over.', 'You knock. The whole rock gives a sort of sigh. You decide it was the person inside.'],
        people: {
            sol: { post: [27, 50], home: 'Sol\'s tent', up: 6, to: 22, work: [8, 18], job: 'prospecting, sitting down', at: ['post'], likes: ['solFire', 'boatView'], pub: 0, 'with': ['mags'],
                night: 'That light, away over there? That\'s Mags. Dreadful woman. I\'d not sleep a wink if it went out.' },
            mags: { post: [120, 62], name: 'Mags Dunmore', look: 'w_mags', wants: 'To go on throwing Sol\'s boot past his window without being found out.', voice: 'Gruff. Every insult is a kindness with its collar turned up.',
                before: ['You\'ve come from Sol\'s side. I can smell the beans.', 'Forty years I\'ve lived across from that man. He\'s wrong about gold, he\'s wrong about rocks, and he\'s never once been late with a birthday card.'],
                says: ['He\'ll have told you about his boot. Going round and round out there. Nobody\'s ever asked him what brings it back.', 'Nothing brings it back. It drifts off, same as anything would. I go out with a net, and I throw it past his window again. Every nine weeks.', 'Don\'t you dare tell him. He puts the kettle on for it. You should see his daft face.',
                    'My arm\'s not what it was. Last time it nearly went in at the window. He thought it was coming HOME.', 'He came over on Sunday. All those bridges, on one boot. He said he\'d brought my net back. I never told him I had a net.', 'So he\'s known all along, the old fool. We didn\'t mention it. We had beans.'],
                quests: ['oldRow'], home: 'Mags\'s place', up: 6, to: 22, work: [8, 17], job: 'digging, crossly', at: ['post', 'magsDig'], likes: ['magsLamp', 'shelfEdge'], shy: 0.4, 'with': ['sol'],
                    night: 'That\'s his lamp, over there. It goes out at ten. Then I can put mine out.' },
            tansy: { post: [62, 42], name: 'Tansy Quick', look: 'w_tansy', wants: 'To join up every rock in the Belt. Has done ten, of about two million.', voice: 'Brisk, pencil behind the ear, permanently measuring.',
                says: ['I built the bridges. All of them. Don\'t lean on that one. Lean on that one.', 'There are about two million rocks out here, and I\'ve joined up ten. People say, "When will you be done?" I tell them, "After lunch."', 'It isn\'t the building. It\'s that they will keep MOVING. I measure up, I cut the plank, I turn round, and it\'s gone to Jupiter.',
                    'I\'ve never lost a bridge. One of them goes somewhere else now, that\'s all.', 'There\'s a little rock out past the end with nobody on it. I\'ve had my eye on it. It just looked left out.', 'I\'ve done it! Number eleven! I walked across, I stood on it for a bit, and I walked back. That\'s all they want.', 'Mind the third plank. There\'s nothing wrong with it. I want to see if you count.'],
                home: 'The bridge yard', up: 5, to: 21, work: [6, 18], job: 'measuring a gap', at: ['planks', 'bridgeWest', 'bridgeEast', 'bridgeNorth'], likes: ['eleven', 'henGate'], 'with': ['idris', 'barnaby'],
                    night: 'I walk them all, last thing, and count the planks. Nobody\'s ever pinched one. But you\'d want to know.' },
            barnaby: { post: [37, 20], name: 'Barnaby Fitch', look: 'w_barnaby', wants: 'To name one rock after somebody he loves. It isn\'t encouraged.', voice: 'Junior civil servant. Conscientious, inky, running out of ideas.',
                says: ['Registry of Rocks. Every one has to have a name, by law. I\'ve got as far as "Abacus".', 'This one\'s Nigel. That\'s Nigel B. That\'s Nigel with a silent K. It was a long afternoon.', 'Mr. Sol calls his ones Little Rock, and Sheila. You can\'t just CALL a rock something. There\'s a procedure.', 'I looked up the file on Sheila. It\'s all in order. He\'s filled it in beautifully. He\'s drawn her.',
                    'I\'ve never named one after anybody. It isn\'t encouraged. Today I got as far as "M, U, M", and then I put my arm over it.', 'It\'s official! Rock 40,117: "Mum". She asked if it was a nice one. I said it\'s very solid, and it won\'t be told.', 'Would you like one? There\'s a small one going past at ten. You\'d have to be quick with the spelling.'],
                home: 'The Registry of Rocks', up: 8, to: 23, work: [9, 17], job: 'naming a rock', at: ['registryDesk', 'The Registry of Rocks'], likes: ['nigelEdge', 'henGate', 'sheila'], shy: 0.3, 'with': ['tansy'],
                    night: 'I can\'t sleep till I\'ve done ten more. And don\'t say "count sheep". That\'s how we got Nigel.' },
            idris: { post: [64, 15], name: 'Idris Vole', look: 'w_idris', wants: 'For the hens to stay because they like it.', voice: 'Whispers, so as not to alarm the hens.',
                says: ['Keep your voice down. They\'ve only just found out they\'re in space.', 'There isn\'t an "up" out here, so they lay in every direction. I collect the eggs in a hat. I wear the hat.', 'That\'s Gladys, that\'s Dilys, and that\'s Admiral Beak. She got out once. She did two orbits, and came back with a LOOK.',
                    'They can fly, you know. Properly. It was only ever the weight of things that stopped them. You should have seen their faces.', 'I thought they\'d go. I left the gate open and I said, "Go on, then." They went all the way round the rock, and came in for their tea.', 'So it isn\'t a farm any more. It\'s some hens and me, by choice.', 'Have an egg. Have two. Hold on to them, though. They still think they\'re going somewhere.'],
                home: 'The hen house', up: 4, to: 20, work: [5, 17], job: 'reassuring a hen', at: ['henYard', 'henGate'], likes: ['henEdge', 'bridgeNorth'], shy: 0.5, 'with': ['tansy'],
                    night: 'They roost on the underneath. I say goodnight to the ground. They know who I mean.' }
        },
        sideQuests: {
            oldRow: { title: 'A message for Sol', type: 'talk', target: 'sol', requires: { visited: 'belt' },
                intro: ['You\'re going back that way, are you? You can take a message to that old fool.', { me: 'What shall I say?' }, 'Tell him his lamp was four minutes late on Tuesday.', { ask: [['Is that a complaint?', ['It\'s an OBSERVATION. I observed it. For four minutes. In my coat.']], ['You were worried about him.', ['I was NOT. I was up. I was up, and dressed, and halfway over the bridge.']]] }, 'And tell him his beans are a disgrace. In that order.'],
                reminder: 'Late lamp. Dreadful beans. Sol, on the far side. Don\'t make it sound nice.',
                targetLines: ['From MAGS? What\'s she want? Is she all right?', { me: 'Your lamp was four minutes late on Tuesday. And your beans are a disgrace.' }, 'She was WATCHING?', '...I\'d dropped the matches. Four minutes. She counted.',
                    { ask: [['She said it was an observation.', ['Forty years, and that\'s the kindest thing she\'s ever observed.']], ['She\'d got her coat on.', ['Had she. The big one? With the collar? ...Well, I\'ll be.']]] }, 'You tell that dreadful woman it won\'t happen again. And give her these. No, don\'t say they\'re from me. She\'ll know. They\'re beans.'],
                thanks: ['...', 'He\'s put a RIBBON on the tin. The old fool. ...Give it here. Careful with it.', 'Take some of this gold, and don\'t go telling anybody I smiled. It was wind.'], reward: { gold: 25, silver: 25 }, xp: 15 }
        },
        sound: { beds: { deep: 0.45 }, steps: { '.': 'gravel', d: 'gravel', w: 'wood' }, near: [
            { at: [12, 46], far: 8, beds: { hearth: 0.45 }, calls: { crackle: [40, 0.6] } }, { at: [119, 65], far: 8, beds: { hearth: 0.45 }, calls: { crackle: [40, 0.6] } }, { at: [66, 12], far: 12, hours: [5, 21], calls: { beltCluck: [22, 0.9] } }, { at: [37, 16], far: 8, hours: [9, 17], calls: { tick: [30, 0.4], clunk: [5, 0.7] } }, { at: [61, 40], far: 9, hours: [6, 18], calls: { beltHammer: [7, 0.8] } }, { at: [122, 25], far: 9, calls: { creak: [10, 0.9] } }, { at: [82, 73], far: 14, calls: { creak: [8, 0.7] } }],
            make: { calls: {
                beltCluck: function (k, t, v, o) { var h = k.rnd(420, 560), n = 1 + Math.random() * 4 | 0; for (var i = 0; i <= n; i++) k.ping('triangle', h, i === n ? h * 1.7 : h * 0.8, t + i * 0.17, 0.008, i === n ? 0.2 : 0.06, v * 0.06, o); },
                beltHammer: function (k, t, v, o) { for (var i = 0; i < 3; i++) { k.ping('triangle', 320, 180, t + i * 0.34, 0.002, 0.08, v * 0.14, o); k.puff('white', 'bandpass', 1800, 2, t + i * 0.34, 0.001, 0.03, v * 0.12, o); } } } } }
    });
}(SC));
