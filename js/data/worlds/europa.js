/*
 * Europa: who lives at Camp Ear, and what they say. (docs/worlds/OUTER.md has the plan of the place.)
 *
 *   folk: { id: { name, look, home, up, to, work, job, at, likes, food..., with, shy, pub, wants, says, night } }
 * The daily-life fields mean what they mean in data/lives.js; wants and says what they mean in data/voices.js.
 */
(function (SC) {
    'use strict';
    SC.data.worlds = SC.data.worlds || {};
    SC.data.worlds.europa = {
        folk: {
            juno: { home: 'Juno\'s igloo', up: 6, to: 22, work: [7, 20], job: 'about to go in', at: ['post'], likes: ['jetty', 'balcony'], pub: 0.6, with: ['eu_osric'],
                night: 'He sings LOWER at night! It\'s so his voice doesn\'t wake the SMALL ones! I haven\'t MET the small ones!' },
            eu_osric: { name: 'Dr. Osric Penhale', look: 'eu_osric', home: 'The Listening Hut', up: 7, to: 23, work: [8, 19], job: 'not hearing anything', at: ['The Listening Hut', 'horns', 'jetty'], likes: ['crackWalk', 'fire'], pub: 0.5, shy: 0.5, with: ['juno'],
                wants: 'An explanation for the hum that is not Graham. Has written "the fridge" in the log for three years.',
                says: ['There is no Graham. There is a hum, at thirty-one hertz, and it is the fridge.', 'I unplugged the fridge. The hum carried on. I have ordered a different fridge.', 'The new fridge came. It hums in F. The other one hums in D. They harmonise. It proves nothing.',
                    'I took both fridges outside and sat on the ice in the quiet. It wasn\'t quiet. It asked me something. I said "pardon?"', 'I\'ve changed the log. It now says "Graham (provisional)". Don\'t tell Juno. I couldn\'t bear the volume.', 'Listen. No, lower than that. That\'s him being provisional.'],
                night: 'I leave the headphones on when I go to bed. For science. He does a sort of lullaby. For science.' },
            eu_bettany: { name: 'Bettany Frost', look: 'eu_bettany', home: 'The Galley', up: 5, to: 21, work: [6, 18], job: 'cooking against the clock', at: ['The Galley', 'fire'], likes: ['fire', 'camp'], pub: 0.7, with: ['eu_tam'],
                wants: 'To get one hot dinner from the pan to the plate before it freezes.',
                says: ['It\'s hot when it leaves the pan. It\'s hot halfway to the plate. Then you could skate on it.', 'I\'ve moved the plates nearer. I\'ve moved the table nearer. Everybody\'s eating in the oven now. It\'s a squeeze, but nobody\'s complained.', 'Forty-one degrees, that custard, when it landed! Tam cried. Then the tears froze. Then we had a bit of a job on.',
                    'I\'ve given in, and I\'ve put it on the menu: "Everything On A Stick". I\'ve never been so busy.', 'Today it\'s gravy. You\'ll want to go at it from the side.', 'Lick it once to see. Not TWICE, or we\'ll need the warm spoon.'],
                night: 'I bank the stove up last thing and leave the door open a crack. There\'s always somebody who says they were only passing.' },
            eu_yusuf: { name: 'Yusuf Skerry', look: 'eu_yusuf', home: 'The Tractor Shed', up: 6, to: 22, work: [7, 17], job: 'going the long way round', at: ['The Tractor Shed', 'tractor', 'iceTrack', 'ridgeRoad'], likes: ['balcony', 'fire'], pub: 0.75, with: ['eu_marit'],
                wants: 'To turn right. The snow tractor only goes left.',
                says: ['She only turns left, my tractor. So wherever I\'m going, I\'ve been everywhere else first.', 'Marit wanted ice fetched from just over there, on the right. I set off on Monday. I\'ve seen some wonderful things.', 'I had the steering apart. There\'s nothing wrong with it. She just prefers it.',
                    'I tried her in reverse. Going backwards, left IS right! I got to the shed door in a minute. I didn\'t know what to do with the afternoon.', 'I\'ve gone back to forwards. It turns out I like the long way. You see people.', 'If you need a lift, say so by Thursday, and be somewhere to the left.'],
                night: 'I switch her lamps off, and she ticks for an hour while she cools. I tell people it\'s metal. It\'s chatting.' },
            eu_marit: { name: 'Old Marit', look: 'eu_marit', home: 'The Carving Yard', up: 7, to: 21, work: [8, 17], job: 'taking away the bits that aren\'t it', at: ['yard', 'garden'], likes: ['garden', 'balcony'], pub: 0.35, shy: 0.6, with: ['eu_yusuf'],
                wants: 'To carve a person who keeps still. Everybody shivers.',
                says: ['Stand there. Don\'t shiver. You\'ve shivered. That\'s your chin gone.', 'I did the cook in March. She was laughing. I had to put it in as two mouths.', 'I\'ve started doing chairs. A chair doesn\'t ask if you\'ve got its good side.', 'Yusuf went by on that tractor, so slowly, and on such a long bend, that I got the whole of him. Both sides. He never knew.',
                    'He\'s at the end of the garden. He\'s waving. In fifty years he\'ll be a puddle, but he\'ll be a friendly one.', 'I don\'t sign them. The ice knows. And I\'ve put my initials under the hats.'],
                night: 'They look better by lamplight. We all do. Mind the heron, he\'s sharp.' },
            eu_tam: { name: 'Tam Winnick', look: 'eu_tam', home: 'The Hut on Legs', up: 7, to: 21, work: [8, 17], job: 'counting creaks', at: ['crackWalk', 'bridge', 'icePosts', 'jetty'], likes: ['fire', 'garden'], pub: 0.3, with: ['eu_bettany'],
                wants: 'Not to be frightened of the ice. Is the camp\'s ice inspector, on day nine of a two-year post.',
                says: ['Did you hear that? That was a creak. I\'m writing it down. I\'ve had four hundred since breakfast.', 'Juno says the cracks are only the ice stretching. I said, "Why\'s it stretching?" Juno said, "Why do YOU stretch?" I\'ve not slept since.', 'I sleep with a whistle. If I go through, I\'ll blow it. I tried it out, and something underneath whistled back.',
                    'I\'ve given the creaks names. Doris is by the bridge. She\'s not dangerous. She just wants somebody to know she\'s there.', 'It\'s nine miles thick where we\'re standing. I looked it up. I wish I\'d looked it up FIRST.', 'Doris went off just now, and I said "bless you". I think I might be all right here.'],
                night: 'I like it when there\'s two lamps on. One\'s a lamp. Two\'s a place.' }
        }
    };
}(SC));
