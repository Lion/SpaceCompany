/*
 * The Moon: two halves that never met. (How to read this: docs/WORLDS.md. Why it's like this: docs/plans/inner-worlds.md.)
 *
 * The Long Rille, a crack with nothing at the bottom, runs from edge to edge. You land in the south, on L-7's side.
 * Over a plank bridge is Little Rille, where four people have a tea table facing the Earth. In the north-east is the
 * Big Quiet, a crater with a dish in it. The other way over the crack is a neck of solid ground, below the crater.
 */
(function (SC) {
    'use strict';
    SC.world('moon', {
        W: 96, H: 72, seed: 4242, civ: null, sheets: ['camps', 'moon'],
        spawn: [48, 56], lander: [48, 54], keep: [[15, 9, 37, 29]], keepText: 'Not on Little Rille. They only just got it tidy',
        names: [{ x: 48, y: 54, name: 'Landing Site' }, { x: 26, y: 52, name: 'The Survey Post' }, { x: 28, y: 20, name: 'Little Rille' }, { x: 72, y: 18, name: 'The Big Quiet' }],
        look: { craters: 0 }, art: { dirt: ['#7f86ac', '#8b92b6', '#959cbf', '#a9b0cd'] },
        deposits: { lunarite: { name: 'the blue drift', keep: 'Excavators', look: {
            ground: ['#8089b8', '#9099c6', '#a2abd4', '#c3cbea'], bit: ['#5f6ab0', '#9cb0ec', '#e6eeff'], rich: ['#4a4fa8', '#8fa4ff', '#ffffff'],
            lumps: ['#33307a', '#5a68c0', '#8496e2', '#b6c6fa', '#ffffff'], best: ['#2c2a80', '#5570ee', '#7fb4ff', '#c6ecff', '#ffffff'], shards: true } } },
        machines: { excavator: { on: 'lunarite', desc: 'Digs Lunarite out of the Moon. Goes on a blue drift.' } },
        nodes: { lunarite: { big: { hp: 6, sprite: 'lunariteBig', spriteDone: 'lunariteBigDone' } } },

        ground: function (pen) {
            pen.area('.', [[7, 21], [14, 9], [28, 3], [46, 5], [60, 2], [78, 4], [90, 13], [93, 30], [91, 46], [93, 56], [83, 66], [66, 69], [48, 67], [30, 69], [14, 63], [5, 51], [8, 36]], 2.6);
            // The Long Rille, and a neck of ground across it
            pen.line('~', [[-2, 41], [8, 39], [20, 35], [32, 38], [44, 36], [56, 39], [68, 35], [82, 38], [98, 34]], 3);
            pen.rect('.', 75, 31, 79, 43, '~'); pen.rect('.', 36, 38, 42, 42, '~'); pen.rect('.', 36, 31, 42, 34, '~'); pen.rect('w', 38, 34, 39, 38, '~');
            // The Big Quiet: a ring wall, with ways in from the south and the west
            pen.bank([[58, 16], [61, 9], [68, 6], [77, 7], [84, 11], [86, 18], [84, 25], [77, 29], [68, 29], [61, 25], [58, 16]], '.');
            pen.rect('.', 74, 26, 78, 31, '#'); pen.rect('.', 56, 15, 61, 19, '#');
            pen.area('d', [[60, 14], [66, 13], [70, 16], [73, 22], [78, 25], [76, 28], [66, 27], [61, 23]], 1.2, '.');
            // The ledge nobody knows about, over the edge in the south-east
            pen.bank([[80, 69], [79, 62], [83, 57], [94, 55]], '.');
            // Feet have worn these in eleven years, and wheels in forty-one
            pen.line('c', [[28, 23], [33, 28], [39, 35]], 2, '.'); pen.line('c', [[39, 38], [40, 46], [47, 57]], 2, '.');
            pen.line('c', [[24, 57], [34, 58], [48, 58]], 2, '.'); pen.area('c', [[21, 17], [31, 17], [33, 20], [31, 24], [26, 25], [19, 24], [19, 20]], 0.5, '.');
            pen.line('d', [[33, 20], [46, 20], [57, 17]], 2, '.'); pen.line('d', [[52, 57], [64, 54], [74, 48], [77, 38], [76, 30]], 2, '.');
            [[14, 47, 3], [55, 63, 2.6], [88, 48, 2.2], [50, 11, 3.4], [12, 26, 2.2], [66, 45, 1.8], [36, 63, 2], [46, 29, 2.2], [89, 25, 1.6], [9, 56, 1.7]].forEach(function (c) { pen.crater(c[0], c[1], c[2]); });
        },
        things: function (pen) {
            var put = pen.put;
            function each(list, sprite, o) { list.forEach(function (p) { put(sprite, p[0], p[1], o); }); }
            function look(sprite, x, y, fp, lines, label) { put(sprite, x, y, { fp: fp, lines: lines, label: label }); }
            function lore(sprite, x, y, id, name, lines, o) { o = o || {}; put(sprite, x, y, { fp: o.fp, kind: 'lore', id: id, name: name, lines: lines, reward: o.reward }); }
            function sign(x, y, lines) { put('signpost', x, y, { label: 'Read', lines: lines }); }
            put('landingPadUp', 47, 55, { fp: [3, 1], kind: 'rug', pass: true });

            /* ===== Little Rille ===== */
            pen.house('m_listen', 21, 16, { fp: [3, 2], name: 'The listening hut', lines: ['A round-roofed hut with an ear at each end. A card in the window: "OPEN. PLEASE COME IN QUIETLY. OR DON\'T COME IN, QUIETLY."'] });
            pen.house('m_studio', 27, 16, { fp: [3, 2], name: 'The studio', lines: ['Winnie\'s studio. A print of the Earth hangs by the door. Somebody has ringed one small house in Peru, and written "SORRY".'] });
            pen.house('m_van', 19, 22, { fp: [3, 2], name: 'The ice cream van', lines: ['"TAIT\'S ICES. MIND THAT CHILD." Under it, on a card: "ANY CHILD. PLEASE."'] });
            pen.house('m_cupboard', 32, 20, { fp: [1, 1], name: 'The broom cupboard', lines: ['A very small, very clean shed. The doormat has its own doormat.'] });
            look('m_teatable', 25, 21, [2, 1], ['A tea table, with four chairs, all on the same side. They face the Earth. The cups are tied down.']);
            look('m_camera', 30, 18, [1, 1], ['A camera on a tripod, pointing at the Earth. A note on the shutter: "WAITING FOR PERU".']);
            each([[24, 24], [19, 19], [33, 23], [35, 32]], 'm_lamp'); each([[25, 16], [25, 15], [18, 22], [33, 20]], 'crate'); each([[27, 13], [28, 13], [29, 13]], 'solar'); put('barrels', 21, 13, { fp: [3, 1] }); put('dish', 30, 15); put('mast', 20, 15);
            put('m_prints', 28, 24, { fp: [3, 1], lines: ['Winnie\'s photographs, pegged out to dry. In every one of them, somewhere, somebody is blinking. She\'s drawn a small arrow.'] }); look('bench', 21, 25, [2, 1], ['A bench, facing nothing in particular. It\'s Beryl\'s. She says that\'s the best direction for listening.']);
            sign(41, 33, ['"LITTLE RILLE. Population 4." Somebody very neat has added: "and 9 billion, 2 hundred million grains".', 'The other side says "NOTHING THAT WAY". It points straight at L-7\'s front door.']);

            /* ===== L-7's side ===== */
            pen.house('m_survey', 23, 54, { fp: [3, 2], name: 'The survey post', lines: ['L-7\'s survey post. Inside: one chair, one desk, and forty-one years of very tidy notes. The chair has never been sat in. It\'s for visitors.'] });
            look('m_cabinets', 28, 54, [2, 1], ['Filing cabinets, out in the open. There\'s no weather to speak of. The drawers say "ROCKS, A TO C", "ROCKS, C TO C" and "ROCKS, C CONTINUED".']);
            lore('m_rock1', 24, 60, 'rock412', 'Rock 412', ['A smallish rock. The tag says "412". Somebody has swept round it, very carefully.', 'Rock 411 is right next to it. It looks as if it knows.']);
            put('m_rock0', 22, 60); put('m_rock2', 26, 62); put('m_rock0', 30, 61); put('m_rock1', 33, 55); put('m_rock2', 28, 60);
            each([[33, 60], [45, 53], [53, 55], [21, 56]], 'm_lamp'); put('solar', 19, 54); put('solar', 20, 54); put('mast', 31, 51); each([[42, 60], [43, 60]], 'crate');
            sign(52, 59, ['"SURVEY POST: west." "BLUE DRIFT: east. 1 (ONE) LARGE DEPOSIT." "BRIDGE: north-west. NOT MINE. ORIGIN UNKNOWN."', 'It\'s all in the same small, square handwriting. At the bottom: "WELCOME. (41 YEARS.)"']);

            /* ===== The Big Quiet ===== */
            put('m_dish', 70, 17, { fp: [2, 1], tall: true, name: 'The big dish', kind: 'lore', id: 'bigDish', lines: ['The big dish, pointed at the Earth. You put your ear to the base.', 'A very long way off, a man is reading out the tides. He sounds as if he has a biscuit he\'s waiting to get back to.'], reward: { lunarite: 10 } });
            sign(73, 32, ['"THE BIG QUIET. PLEASE KEEP IT."']); put('m_lamp', 73, 20); put('m_lamp', 68, 20);
            put('m_crawl', 62, 24, { fp: [2, 1], kind: 'passage', label: 'Crawl in', id: 'crawl', to: { x: 85, y: 61 }, lines: ['A gap at the foot of the ring wall, just wide enough. There are stars at the other end. There shouldn\'t be.', 'You crawl for a good while, mostly downhill...'] });

            /* ===== Out and about ===== */
            lore('flag', 17, 61, 'flag', 'An old flag', ['A flag, bleached white by fifty years of sunlight.', 'Next to it is a single footprint. Next to that is a small sign: "PLEASE KEEP OFF THE FOOTPRINT".']);
            look('m_rope', 19, 62, [2, 1], ['The footprint, roped off. You compare it with your own boot. Theirs is a bit bigger. You try not to mind.']);
            lore('rover', 72, 62, 'moonrover', 'An abandoned rover', ['An abandoned lunar rover. The keys are still in it.', 'It doesn\'t start. There\'s a parking ticket on the windscreen.'], { fp: [2, 1] });
            lore('m_deckchair', 87, 61, 'ledge', 'The best seat on the Moon', ['A ledge, over the edge of everything, and one deckchair. The whole Earth is hanging there like a lamp.', 'Under the chair: a flask, still warm, and a label in Beryl\'s handwriting. "Thursdays."'], { reward: { lunarite: 20 } });
            put('m_crawl', 83, 60, { fp: [2, 1], kind: 'passage', label: 'Crawl back', to: { x: 63, y: 22 } });
            [[8, 48], [52, 8], [90, 20], [82, 13], [89, 58]].forEach(function (p) { put('chest', p[0], p[1], { kind: 'cache', loot: { lunarite: 15, metal: 30 } }); });

            /* ===== What there is to dig ===== */
            pen.deposit('lunarite', 'lunarite', 9, [[56, 46], [69, 47], [71, 53], [66, 60], [57, 60], [54, 53]], { rich: 0.12 });        // the blue drift, right beside the yard
            pen.deposit('lunarite', 'lunarite', 8, [[63, 12], [69, 9], [79, 10], [83, 16], [82, 23], [74, 24], [73, 20], [67, 20]], { rich: 0.36 });      // in the Big Quiet: further off, and richer
            pen.deposit('lunarite', 'lunarite', 4, [[9, 40], [18, 41], [17, 46], [9, 46]], { rich: 0.1 });
            var all = [[8, 6], [90, 6], [90, 66], [8, 66]]; pen.scatter('lunarite', 14, all, { not: [40, 48, 56, 62] });
            pen.scatter(['rk_moon0', 'rk_moon1', 'rk_moon2'], 26, all, { not: [36, 44, 60, 66] });
        },

        day: { length: 240, starts: 12, dark: 0 },
        places: { drift: [55, 57], cabinets: [29, 56], bigDish: [70, 19], teaTable: [26, 23], rilleEdge: [33, 32], camera: [30, 20], vanHatch: [20, 24], bridge: [38, 43] },
        food: [{ at: 'teaTable', from: 7, to: 10 }, { at: 'vanHatch', from: 11, to: 20 }], words: { eat: 'after an ice cream' },
        snores: ['You knock. Sound doesn\'t carry here. You wave at the door instead.', 'A small sign has been turned round. "ASLEEP. LOW GRAVITY. PLEASE DON\'T SLAM ANYTHING."'],
        people: {
            l7: { post: [51, 56], home: 'The survey post', up: 5, to: 23, work: [5, 22], job: 'surveying', at: ['post'], likes: ['drift', 'cabinets'], shy: 0.3, stays: { until: 'neighbours', area: [0, 40, 95, 71] }, 'with': ['dot'],
                night: 'It is night in the log. Outside, it is the same. I have drawn a small moon in the margin, so that I know.' },
            beryl: { post: [24, 18], name: 'Beryl Stanhope', look: 'w_beryl', wants: 'To hear what Thursday\'s tide is going to do. The reader always fades out on Wednesday.', voice: 'Hushed. Treats silence as a hobby, with standards.',
                before: ['I came here for the quiet. It\'s very good quiet. I\'ve been keeping notes. Yesterday\'s was a bit thin.', 'I can get the tide times on the big dish. High water, ten past four. I\'ve nothing to moor, but I like to be ready.'],
                says: ['He always fades out before he gets to Thursday. The man who reads the tides. In eleven years I have never known what Thursday\'s going to do.', 'I\'ve written to him. I put, "Dear Sir, would you start with Thursday?"',
                    'He did! He said, "And for a listener a long way off: Thursday, fair." I had to turn him down for a minute.', 'Thursday was fair. We don\'t have weather, but I put my good hat on for it.', 'Hush a moment. ...No, nothing. That\'s what I like about it.'],
                quests: ['neighbours'], home: 'The listening hut', up: 6, to: 22, work: [9, 17], job: 'listening', at: ['post', 'bigDish'], likes: ['teaTable', 'rilleEdge'], shy: 0.4, 'with': ['winnie'],
                    night: 'I leave the set on low when I turn in. It\'s only hiss. But it\'s hiss from home.' },
            winnie: { post: [29, 19], name: 'Winnie Oduya', look: 'w_winnie', wants: 'One photograph of everybody on Earth, with nobody blinking.', voice: 'A school photographer: chins up, budge in, lovely.',
                says: ['I\'m taking a photograph of everybody. All of them, at once. You\'d think it would be easy. They\'re all in the one place.', 'Eight billion people, and there\'s always one who blinks.', 'I asked them all to hold still at noon. Then a very nice lady in Peru explained that it isn\'t noon everywhere. I\'ve had to sit down.',
                    'I\'ve stopped asking them to smile. I wait until the clouds move, and there they all are, getting on with it. It\'s the best one I\'ve ever taken.', 'That\'s the trouble with holding the camera. I\'m not in any of them.', 'Beryl took one of me, with the Earth behind. It\'s mostly Beryl\'s thumb. I\'ve never looked so happy. It\'s over my bed.'],
                home: 'The studio', up: 7, to: 23, work: [10, 18], job: 'waiting for Peru', at: ['camera', 'The studio'], likes: ['teaTable', 'rilleEdge', 'bigDish'], 'with': ['beryl', 'fergus'],
                    night: 'The dark half\'s the best half. You can see who\'s left the landing light on.' },
            fergus: { post: [21, 23], name: 'Fergus Tait', look: 'w_fergus', wants: 'A queue. A proper one, with somebody at the front who can\'t decide.', voice: 'Gentle, white-coated, wistful about wafers.',
                says: ['There\'s no air up here, so nobody can hear the chimes. I go round to each door and hum it.', 'I\'ve got vanilla, and I\'ve got what used to be strawberry. It\'s the cold. It all ends up as vanilla with a past.', 'What I miss is a queue. With a wee lad at the front, breathing on the glass, who hasn\'t made up his mind.',
                    'On Sunday Beryl stood at the hatch for ten whole minutes, choosing. She has vanilla. She\'s always had vanilla. She was doing it for me.', 'Then Winnie came and stood behind Beryl, and Dot stood behind Winnie. That\'s THREE. I kept them waiting on purpose. Nobody minded.', 'Dot doesn\'t eat ice cream. Dot only joined on to tidy up the end.', 'Take your time. There\'s nobody behind you. But stand as if there is.'],
                home: 'The ice cream van', up: 8, to: 22, work: [10, 18], job: 'on his pitch', at: ['vanHatch'], likes: ['teaTable', 'rilleEdge', 'camera'], 'with': ['winnie'],
                    night: 'I park facing the Earth, last thing. It\'s always summer on half of them.' },
            dot: { post: [31, 21], name: 'Dot', look: 'w_dot', wants: 'To get the Moon clean. Was only sent to do one window.', voice: 'Third person, clipped, disapproving of dust. Tuts in full stops.',
                says: ['Dot. Cleaning. Wipe your feet. Not ON it. BEFORE it.', 'Dot was sent to clean one window. Window done. Then Dot looked through the window. There was a whole Moon out there. In THAT state.', 'Dot swept from there to there. Then a rocket landed on it. Dot isn\'t naming names. It was orange.',
                    'L-7 counts the dust. Dot sweeps up the dust. L-7 says that was four million and twelve, and could Dot please put it back.', 'We\'ve come to an arrangement. L-7 counts it INTO the dustpan. It takes all day. It\'s the nicest day Dot\'s ever had.', 'Dot hasn\'t told the others about L-7. Nobody asked. Dot was cleaning.', 'Dot found a footprint with a sign next to it. Dot has left the footprint. Dot has polished the sign.', 'Mind the wet floor. It isn\'t wet. Dot can dream.'],
                home: 'The broom cupboard', up: 4, to: 23, work: [5, 21], job: 'sweeping the Moon', at: ['teaTable', 'rilleEdge', 'vanHatch', 'bridge', 'bigDish'], likes: ['drift'], shy: 0.5, 'with': ['l7'],
                    night: 'Dot doesn\'t sleep. Dot goes on standby next to the broom, so the broom isn\'t on its own.' }
        },
        sideQuests: {
            neighbours: { title: 'The lights over the crack', type: 'talk', target: 'l7', requires: { visited: 'moon' },
                intro: ['You came over the bridge. From the south? There\'s nothing in the south.', { ask: [['There\'s a robot.', ['A robot? But there\'s only the light. It goes on at five and off at eleven. We thought it was a star with a job.']], ['There\'s somebody there, you know.', ['There can\'t be. We\'d have heard. I\'d have heard. I listen for a LIVING.']]] },
                    'Eleven years. Would you ask if it\'d like to come to tea? Quietly. I wouldn\'t want to startle it.'],
                reminder: 'The robot, south of the crack. Tea. We\'ve put out a fifth cup, in case.',
                targetLines: ['BEEP. Query. You have come from the north. There is nothing in the north. There are four rocks, numbers five to eight. They move about.', { me: 'They\'re people, L-7.' }, '...', 'I had them down as rocks for eleven years. I have been waving to be polite.',
                    { ask: [['They\'ve asked you to tea.', ['I do not drink tea. I should like to be asked again, please, more slowly.']], ['They\'ve been waving back.', ['I have that in the log. "Rock six, waving. Cause unknown." I will amend the cause.']]] }, 'Please tell them yes. Please tell them I will bring a chair. I have one that has never been used.'],
                thanks: ['It said yes?', 'I\'ve put my hat on. Is that too much? It\'s a robot. It\'s a robot who waved. I\'ll keep the hat.', 'Here, have some Lunarite. We\'ve been using it as a doorstop.'], reward: { lunarite: 40 }, xp: 15 }
        },
        sound: { beds: { deep: 0.45 }, steps: { '.': 'dust', d: 'dust', c: 'stone', w: 'wood' }, near: [
            { at: [24, 54], far: 9, calls: { blip: [7, 0.7] } }, { at: [70, 17], far: 13, beds: { room: 0.3 }, calls: { moonHiss: [14, 0.8] } }, { at: [22, 15], far: 8, calls: { moonHiss: [9, 0.6] } }, { at: [20, 22], far: 9, hours: [10, 18], calls: { moonChime: [3, 0.7] } }],
            make: { calls: {
                // The radio, between stations; and the ice cream van, being hummed
                moonHiss: function (k, t, v, o) { k.puff('white', 'bandpass', k.rnd(900, 1900), 3, t, 0.12, k.rnd(0.3, 0.7), v * 0.07, o); if (Math.random() < 0.4) k.ping('sine', 520, 560, t + 0.2, 0.05, 0.4, v * 0.02, o); },
                moonChime: function (k, t, v, o) { [523, 659, 784, 659, 880, 784].forEach(function (h, i) { k.ping('sine', h / 2, h / 2, t + i * 0.24, 0.05, 0.24, v * 0.04, o); }); } } } }
    });
}(SC));
