/*
 * What you need from the village on the way to the Moon, and the words for it (js/errands.js). Each one stands
 * between you and a building:
 *
 *   who:     who to see               quest: during which quest (its number in data/quests.js)
 *   gives:   the building it unlocks  after: research that has to be done as well, before it's in the Build menu
 *   talk:    what's said. If it needs something (a find, or coins), `ask` is said first, then `reminder`, then `talk`
 *   sent:    in later lives they half remember you, and have sent it up on the bus. Iris says this instead
 */
(function (SC) {
    'use strict';

    SC.data.errands = {
        drill: { who: 'bram', quest: 2, gives: 'miner', got: 'A drill bit',
            talk: ['Busy.', { me: 'Iris says you could make a drill bit. For a miner.' }, 'Could.', '...', 'You any good with words?', { me: 'Some of them.' }, 'There\'s this line. "The hammer falls, the iron sings." Needs another one after it. It\'s for a friend.',
                { ask: [['"And sparks fly up like tiny wings."', ['Wings.', 'Hm. Excuse me. Something in my eye. Iron. It\'s usually iron.']],
                    ['"I wish I had some other things."', ['So does he. My friend. That\'s the trouble with it. It\'s true.']],
                    ['"Ow."', ['...That\'s the best one yet. It\'s got everything in it.']]] },
                'Here. Drill bit. Did it while you were thinking. Pointy end goes down.', 'No charge. You never heard any poetry.'],
            sent: ['Bram\'s sent a drill bit up on the bus. I hadn\'t asked him for one. The label says "You again", and then he\'s crossed out "again".'] },

        class3: { who: 'okafor', quest: 4, gives: 'lab', got: 'Class 3, on Tuesdays', needs: 'catch',
            ask: ['A laboratory, dear? How lovely. And who\'s going to be in it?', { me: 'Me. Mostly.' }, 'Ah.', 'Class 3 want a project. That\'s twenty-five scientists, and they bring their own lunch.', 'They\'ll need something to look at. Not a picture. Something that moves, and would like to be let go afterwards.'],
            reminder: 'Something that moves, dear. The road\'s full of them. You\'ll want a net, and a quiet way of walking.',
            talk: ['Oh, well done. {A}. Gather round, Class 3. We look with our eyes.', 'Gavin. Those aren\'t your eyes.', { ask: [['What have they found out?', ['They\'ve written it up already. "It was good." That\'s more than I had out of them last term.']], ['Is it all right?', ['It\'s being admired by twenty-five people at once, dear. I\'d give anything.']], ['Do I get a gold star?', ['You may have a silver one. Gold\'s for people who wipe their boots.']]] },
                'I\'ll send them up to you on Tuesdays. Do count them in, count them out, and write both numbers down.', 'And now we let it go. We always let them go. It\'s the best part of the lesson.'],
            sent: ['There are twenty-five children at the gate, with packed lunches. Mrs. Okafor says it\'s Tuesday, and you\'d know what it was about. It\'s Thursday.'] },

        shelves: { who: 'mo', quest: 5, gives: 'warehouse', after: 'storage', got: 'Shelving, umbrellas included', coins: 20,
            ask: ['Shelving! For a warehouse! I\'ve got just the thing! It\'s holding the umbrellas up!', { me: 'I only need the shelves.' }, 'They come as a set. If you take the shelves away, it\'s just umbrellas. I\'ve seen it. I\'ve BEEN it.', 'Twenty coins, the lot! No coins? Turn your pockets out! I buy anything off the road. I collect. Not on purpose.'],
            talk: ['Sold! Sixty shelves and eleven umbrellas!', 'Whatever you do, don\'t pull out the blue one. It\'s the only one that knows what it\'s doing.'],
            sent: ['Mo\'s sent sixty shelves. There\'s no bill. There\'s a note: "I dreamed you bought these and I was SO HAPPY." There are eleven umbrellas as well.'] },

        permit: { who: 'pemberton', quest: 9, gives: 'pad', after: 'rocketry', got: 'Form 12, stamped', page: 'form12',
            talk: ['You\'ll be from the farm. I\'ve been expecting you. I\'ve been expecting you in writing.', 'Form 12. "Application to Leave the Parish, Vertically." I\'ll need to ask you some questions. Nobody enjoys this part except me.', 'Question four. Will it be noisy?',
                { ask: [['Yes.', ['Thank you. You\'d be surprised how many people put "a bit".']], ['Only at first.', ['I have written "yes, then no". It\'s the nicest answer I\'ve had to that one.']], ['I\'ll do it quietly.', ['They all say that. The brass band said that.']]] },
                'Question nineteen. Do you intend to come back?', { ask: [['Of course.', ['Good. It\'s a different form if you don\'t. It\'s longer, and I always find it a bit much.']], ['I hope so.', ['There isn\'t a box for that. I\'ll draw one.']], ['Did the last one?', ['...That\'s an odd thing to ask. What last one?']]] },
                'Now, then. I\'ll just open a new file, under "Farm", and... oh.', 'There\'s one here already. The same farm. The same form. All nineteen pages, in pencil. It was approved.', { me: 'When?' }, 'Forty-one years ago. A Mr. Augustus Hartley. He never came to collect it.',
                'There\'s a box for that, too. "Reason for not proceeding." He\'s put one word.', '"Mabel."', '...', 'It\'s transferable. To family. I\'ve never wanted to stamp a thing so much in my life.', 'There. You may go up. The regulations don\'t say a word about coming down. But do.'],
            late: ['You\'ll be from the farm. You\'ve built the thing already, I see. I can see it from my conservatory.', 'It\'s quite all right. I went to refuse you, and found it had already been approved. Forty-one years ago. A Mr. Augustus Hartley. He never came to collect it.', '"Reason for not proceeding." He\'s put one word. "Mabel."', 'I\'ve stamped it over to you. Do come down again, when you go up.'],
            sent: ['An envelope came, from Mr. Pemberton. It\'s Form 12, stamped, all nineteen pages. We hadn\'t applied. There\'s a sticky note: "I seem to have done this already. Do come down."'] }
    };

    // Somewhere to take L-7's number. Nobody suggests it
    SC.data.tellHer = ['An old stone by the mill pond, carved with a heart: "G + M".', 'You tell it the number. Nine hundred and four thousand, one hundred and six.', 'You feel a bit daft. Then you stand there for rather longer than you meant to.', 'The flowers are fresh. They were fresh last time, as well.'];

    // The day of the first launch: who comes to watch, and what they say while they're waiting
    SC.data.crowd = {
        okafor: 'Twenty-five children, all facing the same way. I\'ve never seen it before. Do go up slowly, dear. I\'d like it to last.',
        pip: 'Is it going NOW? Is it going now? I\'ve been to the toilet and EVERYTHING.',
        bram: 'Checked your bolts. Nine hundred. All good. ...Come back.',
        mo: 'I\'ve brought umbrellas, in case any of it comes off! You\'re all right! They\'re not for you! They\'re for underneath you!',
        tom: 'The cows wanted to see. I said it\'d be standing room only. They said that was their favourite.',
        ned: 'Gus always said there\'d be a rocket on this field. Sixty years I told him he was daft. I\'ve brought his cap, so he can see.',
        pemberton: 'I have worked out how loud it\'s going to be. I\'ve brought a second hat.',
        folk30_66: 'Luna\'s at home, under the bed. I said I\'d tell her all about it, very quietly.',
        folk60_51: 'I\'ve launched eleven boats, and you break a bottle on every one. I\'ve brought the bottle. It\'s empty. I was nervous for you.',
        robin: 'I\'ve set the Hall clock by you, so you\'d better go on time. ...Or be late. I could always move the hands.',
        citizen0: 'I brought everybody up on the bus. I stopped at the gate. Well. We\'ve stopped, and that\'s where the gate is now.',
        citizen3: 'There was a sweepstake on what time you\'d go. I didn\'t put in for it. They\'ve just handed me an envelope.',
        citizen9: 'These are for you. They\'re forget-me-nots. It isn\'t a hint. It\'s just what was left.',
        citizen10: 'You\'re going past the Moon, aren\'t you? I\'ve one here from Pip. No stamp. I\'ll let it go, this once.',
        citizen13: 'I\'ve packed you a first aid kit. It\'s a plaster and a postcard. Use the postcard.'
    };

    // The Moon. L-7 can't give you the plans until somebody tells it that its fortnight is up
    var GUS = { who: 'Gus, on the tape', look: 'tape' };
    // (somebody else in the room with him)
    function far(t) { return { who: 'A voice, further off', look: GUS.look, say: t }; }
    function gus(t) { return { who: GUS.who, look: GUS.look, say: t }; }
    SC.data.posting = {
        orders: ['You open the drawer marked "ROCKS, C CONTINUED". Behind a great many rocks, there\'s a single sheet of paper.', '"ORDERS FOR UNIT L-7. Two weeks. Count the rocks. All of them, please, she\'ll check. Stop where you are until I tell you to come home."', '"I\'ll ring you myself, on the fourteenth day. - Gus Hartley. P.S. Wrap up."',
            'Great-Uncle Gus. That\'s his writing, all right. If he ever did ring, it would have come in at the big dish. That\'s in the crater, away to the north-east.'],
        dish: ['There\'s a little brass door at the foot of the big dish. Behind it is a tape machine, still going round, and a bulb marked "MESSAGES". The bulb isn\'t lit.', 'You give it a tap. It isn\'t that there aren\'t any messages. It\'s that the bulb\'s gone.', 'The counter says 42. You\'ll have to wind the tape back by hand.'],
        tape: [gus('Is this on? L-7? It\'s Gus. That\'s your fourteen days, lad. Time to come home.'), far('Ask it how many rocks.'), gus('She says, how many rocks?'), far('And tell it to wrap up.'), gus('It\'s a robot, love.'), far('It\'s the MOON, Gus.'),
            'You wind it on. The next one\'s a year later, to the day.', gus('Hello, L-7. I said I\'d ring. ...It\'s only me, this time.'), 'There\'s one for every year.',
            gus('Nine years, that is. The permit\'s still down at the Hall. I went and had a look at the door.'), gus('Twenty-two. I could pop up for an afternoon. That\'s the trouble. I know what I\'m like with an afternoon.'), 'The last one is very faint.',
            gus('Forty-one. There\'s somebody coming to have the farm. They\'ll be up. They usually are.'), gus('If you can hear this: she\'d have liked the number. Whatever it is. ...Time to come home, lad.'), 'You put the tape in your pocket. It hardly weighs anything.'],
        home: ['You have a tape. I do not have a tape player. I AM a tape player. One moment.', '...', '"Time to come home."', '...', 'He called on the fourteenth day.', { me: 'And every year after that. The bulb had gone.' }, 'I have changed eleven bulbs in this post. I did not know about that one. It was not in the log.', 'I have had this down as "forgotten". I will amend it.',
            'There is a question on the tape. I have the answer ready. Nine hundred and four thousand, one hundred and six.', { ask: [['I think she\'d have been pleased.', ['Then I am pleased. I had been wondering who it was for.']], ['Would you like to go home?', ['I have thought about it for four seconds. That is a long time, for me.']], ['She told you to wrap up.', ['Yes. I have saved that in nine places.', 'Ten.']]] },
            'The posting is over. I find that I would like to stay. It is not the same. Before, I was left here. Now I live here.', 'These are yours: plans for a Lunarite Excavator. And if you see her, would you tell her the number?'],
        // Next time round, it has a line in its log that it didn't write
        again: ['BEEP. Hello, human. I am L-7, survey unit. I was sent here for two weeks, forty-one years ago.', 'Query. There is a line in my log that I did not write. It says: "About to be told something nice."',
            { ask: [['"Time to come home."', ['...', 'Yes. That was it. I had been keeping a space for it.']], ['You did ever so well.', ['That goes in nine places. There is already something in all nine. It is the same thing.']]] },
            'The posting is over, then. I will stay, I think. I have the feeling that I have thought about it before.', 'The plans for the Excavator are by the door. They have your name on them. I do not know your name. It is right, though.']
    };
}(SC));
