/*
 * The Moon: who lives there. (The lie of the land is in docs/plans/inner-worlds.md.)
 *
 *   look:  their picture (tools/pixel/art/inner_people.py)      wants, voice, says, before: as in data/voices.js
 *   life:  how they spend their days, as in data/lives.js
 *
 * L-7 thought it was alone here. So did the other four. They're 300 metres apart, with a crack in between.
 */
(function (SC) {
    'use strict';
    SC.data.worldFolk = SC.data.worldFolk || {};
    SC.data.worldFolk.moon = {
        l7: { life: { home: 'The survey post', up: 5, to: 23, work: [5, 22], job: 'surveying', at: ['post'], likes: ['drift', 'cabinets'], shy: 0.3, 'with': ['dot'],
            night: 'It is night in the log. Outside, it is the same. I have drawn a small moon in the margin, so that I know.' } },
        beryl: { name: 'Beryl Stanhope', look: 'w_beryl', wants: 'To hear what Thursday\'s tide is going to do. The reader always fades out on Wednesday.', voice: 'Hushed. Treats silence as a hobby, with standards.',
            before: ['I came here for the quiet. It\'s very good quiet. I\'ve been keeping notes. Yesterday\'s was a bit thin.', 'I can get the tide times on the big dish. High water, ten past four. I\'ve nothing to moor, but I like to be ready.'],
            says: ['He always fades out before he gets to Thursday. The man who reads the tides. In eleven years I have never known what Thursday\'s going to do.', 'I\'ve written to him. I put, "Dear Sir, would you start with Thursday?"',
                'He did! He said, "And for a listener a long way off: Thursday, fair." I had to turn him down for a minute.', 'Thursday was fair. We don\'t have weather, but I put my good hat on for it.', 'Hush a moment. ...No, nothing. That\'s what I like about it.'],
            quests: ['neighbours'], life: { home: 'The listening hut', up: 6, to: 22, work: [9, 17], job: 'listening', at: ['post', 'bigDish'], likes: ['teaTable', 'rilleEdge'], shy: 0.4, 'with': ['winnie'],
                night: 'I leave the set on low when I turn in. It\'s only hiss. But it\'s hiss from home.' } },
        winnie: { name: 'Winnie Oduya', look: 'w_winnie', wants: 'One photograph of everybody on Earth, with nobody blinking.', voice: 'A school photographer: chins up, budge in, lovely.',
            says: ['I\'m taking a photograph of everybody. All of them, at once. You\'d think it would be easy. They\'re all in the one place.', 'Eight billion people, and there\'s always one who blinks.', 'I asked them all to hold still at noon. Then a very nice lady in Peru explained that it isn\'t noon everywhere. I\'ve had to sit down.',
                'I\'ve stopped asking them to smile. I wait until the clouds move, and there they all are, getting on with it. It\'s the best one I\'ve ever taken.', 'That\'s the trouble with holding the camera. I\'m not in any of them.', 'L-7 took one of me, with the Earth behind. It\'s mostly thumb. I didn\'t know L-7 had a thumb. It\'s over my bed.'],
            life: { home: 'The studio', up: 7, to: 23, work: [10, 18], job: 'waiting for Peru', at: ['camera', 'The studio'], likes: ['teaTable', 'rilleEdge', 'bigDish'], 'with': ['beryl', 'fergus'],
                night: 'The dark half\'s the best half. You can see who\'s left the landing light on.' } },
        fergus: { name: 'Fergus Tait', look: 'w_fergus', wants: 'A queue. A proper one, with somebody at the front who can\'t decide.', voice: 'Gentle, white-coated, wistful about wafers.',
            says: ['There\'s no air up here, so nobody can hear the chimes. I go round to each door and hum it.', 'I\'ve got vanilla, and I\'ve got what used to be strawberry. It\'s the cold. It all ends up as vanilla with a past.', 'What I miss is a queue. With a wee lad at the front, breathing on the glass, who hasn\'t made up his mind.',
                'L-7 came. L-7 stood there for an hour and ten minutes. L-7 had decided straight away. L-7 just liked being in it.', 'Then Beryl stood behind L-7, and Winnie stood behind Beryl. That\'s THREE. I kept them waiting on purpose. Nobody minded.', 'Dot doesn\'t eat ice cream. Dot follows the van about, hoping I\'ll drop one.', 'Take your time. There\'s nobody behind you. But stand as if there is.'],
            life: { home: 'The ice cream van', up: 8, to: 22, work: [10, 18], job: 'on his pitch', at: ['vanHatch'], likes: ['teaTable', 'rilleEdge', 'drift'], 'with': ['winnie'],
                night: 'I park facing the Earth, last thing. It\'s always summer on half of them.' } },
        dot: { name: 'Dot', look: 'w_dot', wants: 'To get the Moon clean. Was only sent to do one window.', voice: 'Third person, clipped, disapproving of dust. Tuts in full stops.',
            says: ['Dot. Cleaning. Wipe your feet. Not ON it. BEFORE it.', 'Dot was sent to clean one window. Window done. Then Dot looked through the window. There was a whole Moon out there. In THAT state.', 'Dot swept from there to there. Then a rocket landed on it. Dot isn\'t naming names. It was orange.',
                'L-7 counts the dust. Dot sweeps up the dust. L-7 says that was four million and twelve, and could Dot please put it back.', 'We\'ve come to an arrangement. L-7 counts it INTO the dustpan. It takes all day. It\'s the nicest day Dot\'s ever had.', 'Dot found a footprint with a sign next to it. Dot has left the footprint. Dot has polished the sign.', 'Mind the wet floor. It isn\'t wet. Dot can dream.'],
            life: { home: 'The broom cupboard', up: 4, to: 23, work: [5, 21], job: 'sweeping the Moon', at: ['teaTable', 'rilleEdge', 'vanHatch', 'bridge', 'bigDish'], likes: ['drift'], shy: 0.5, 'with': ['l7'],
                night: 'Dot doesn\'t sleep. Dot goes on standby next to the broom, so the broom isn\'t on its own.' } }
    };
}(SC));
