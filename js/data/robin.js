/*
 * Robin, who has come to mend the Hall clock (js/robin.js, docs/STORY.md). Never "he" or "she": nobody in the game says,
 * and nobody says about you either. One conversation at a time, as things happen; in between, there's data/voices.js.
 *   when: what has to have happened. The first one starts by itself, when you walk past
 */
(function (SC) {
    'use strict';
    SC.data.robin = [
        { when: function (S) { return S.quest >= 1; }, lines: ['You. Yes. Hold this, would you? Don\'t let go of it.', { me: 'What is it?' }, 'Tuesday. This clock keeps the whole week in one spring, and I\'ve just got to the middle.',
            { ask: [['What\'s wrong with the clock?', ['Nothing. It keeps perfect time. It just isn\'t the time it is here.']], ['How long do I hold it for?', ['Oh, you could have let go ages ago. I wanted to see how long you\'d last. That was very good.']], ['I\'m from the farm.', ['You\'re the ROCKET. I\'d pictured somebody taller. And slightly on fire.']]] },
            'I\'m Robin. I\'ve come to mend it. It\'s about a week\'s work.'] },
        { when: function (S) { return S.quest >= 4; }, lines: ['Hello, Tuesday.', { me: 'Has it been a week?' }, 'It has. I\'ve found another thing wrong with it. It\'s very small. I had to look quite hard.',
            { ask: [['How long will that take?', ['About a week.']], ['Do you want it to be finished?', ['That\'s a big question to ask somebody up a ladder.']], ['Do you need a hand?', ['It\'s got two. ...Sorry. I\'ve been saving that since Penzance. Yes. Hold the ladder.']]] },
            'They\'ve given me the room at the rectory with the crooked window. I haven\'t told them it\'s crooked. I\'m worried they\'d ask me to mend it, and then I\'d have done it.'] },
        { when: function (S) { return S.quest >= 14 && !!S.flags.visited_moon; }, lines: ['I stopped the clock. The night you went. Everybody was looking up, and I thought, well, somebody should write down when.', { me: 'What time was it?' }, 'I didn\'t write it down. I was looking up.',
            { ask: [['I brought you a bit of the Moon.', ['You can\'t give me that.', '...I\'m keeping it. I\'m just saying that you can\'t.']], ['You could come, next time.', ['I get dizzy on the third rung. You go. Tell me about it slowly.']], ['I looked for Hartley, from up there.', ['Did you? What time was it?', '...That\'s the nicest thing anybody\'s ever done with a clock.']]] },
            'It\'s going again now. There\'s something not right with the chime, mind. I\'d say about a week.'] }
    ];
}(SC));
