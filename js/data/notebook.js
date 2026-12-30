/*
 * Gus's notebook. It stays with you from one life to the next, and so does whatever you've read in it.
 * What really happened, and the rules for telling it: docs/STORY.md.
 *
 *   pages:    a page for each world, in his own words
 *     lines:  what's written across the page: from the start, or once SC.openPage(id) has been called (`later`)
 *     notes:  what he wrote about something there: { id: [this life, the next one, ...] }. SC.note(id) finds the
 *             first, and one more in each new life. Landmarks do it by themselves when you look at them
 *     wild:   the world whose animals and finds are on this page (js/data/wild.js)
 *   margins:  what you've pencilled in yourself. Questions only, and only about things you've already seen.
 *             Nobody ever answers one. when(k, S): k(id) is whether you've read that note
 */
(function (SC) {
    'use strict';

    SC.data.notebook = [
        { id: 'cover', title: 'Inside the cover', lines: [
            'Your name\'s on the inside of the cover, in pencil. It\'s been rubbed out and written in again so many times that the paper has nearly gone through.',
            '"For whoever gets the farm. I\'ve put down what\'s out there, and what I was doing instead of looking at it. - Gus"'] },
        { id: 'earth', title: 'Hartley', wild: 'earth', lines: ['"Everything I ever wanted was either up there or down here. You can\'t do both. I\'ve checked."'],
            notes: {
                plaza: ['I said six o\'clock. It was twenty past, because of a rocket. She\'d waited. She never said a word about it. I\'d sooner she had.',
                    'Got here at ten to six, this time. Stood about like a lemon. She came round the corner on the stroke and said, "Have you been waiting?" I\'ve never been so happy to be cold.'],
                well: ['Started carving a J, so she\'d ask me who J was. She didn\'t ask. It took me most of a year to turn it into a G.',
                    'She told me today that she\'d seen the J. She\'d gone round for a week being nice to Joan.'],
                initials: ['Told her I\'d only carved it to test the chisel. She said it was a good chisel, then, and to leave it.'],
                telescope: ['She had one look, and said, "It\'s very far." I said that was the point. She said, "Yes." I thought we were talking about the Moon.',
                    'She said, "It\'s very far," and this time I said, "Then I\'ll stop here." She laughed. She said I was a terrible liar. I was, that time.'],
                bottle: ['Found my own bottle. Aged nine, and so sure of himself. Read it twice and put it back. He ought to have his go.'],
                signature: ['A little one for each time I went. The big one\'s for the night I stopped in.'],
                workshop: ['Changed the padlock. I put the number on it that I\'d least like to forget. Now I have to look at it every time I want a spanner.'],
                pierBench: ['She says the end of the pier\'s far enough for anybody. We argued it out here for whole summers. No. That\'s not right. It was the one summer.'],
                form12: ['Nineteen pages, and they approved it. I had my coat on to go and fetch it. She was coming up the lane the other way. So I took my coat off.'],
                shed: ['Took the engine out on a Tuesday. It\'s the best thing I ever built, and I\'ve built forty-odd. She said, "What\'s the second seat for?"']
            } },
        { id: 'moon', title: 'The Moon', wild: 'moon', later: [
            '"Day 14. Rang L-7 to say come home. No answer. Mabel says it\'ll have lost count and be too proud to say."',
            '"I ring every year, on the day. I still can\'t make the one cup."',
            '"I could go up and fetch him. The permit\'s sat there. But I know what I\'m like. I\'d go for an afternoon."'],
            notes: {
                l7home: ['She asked what it\'s like up there, and I told her. She said, "And how would you know?" So I\'ve sent something up to count the rocks. Then she can ask somebody sensible.',
                    'She\'d guessed it at nine hundred thousand. I said don\'t be daft. I wish I could ring somebody.'],
                ledge: ['Sat here for a week, one time. You can cover Hartley with your thumb. I kept taking my thumb away again.'],
                flag: ['The footprint isn\'t one of mine. Mine are over by the crater, going round and round. That\'s what it looks like when a man\'s making up his mind.'],
                moonrover: ['Left the keys in. Then I thought, I\'ll only be needing them again. Then I thought, there\'s your trouble, Gus.']
            } }
    ];

    SC.data.margins = {
        earth: [
            { when: function (k) { return k('signature') && !k('shed'); }, say: 'Forty-one little stars. He told everybody he\'d never been further than Truro.' },
            { when: function (k) { return k('workshop') && !k('shed'); }, say: 'What wouldn\'t he want to forget?' },
            { when: function (k) { return k('form12') && !k('shed'); }, say: 'He had a rocket. He had a permit. What did he do all summer?' },
            { when: function (k, S) { return wild(S, 'comet') && !k('signature'); }, say: '"The nights I stayed in"? How many didn\'t he?' },
            { when: function (k) { return k('shed'); }, say: 'Day 32.' }],
        moon: [
            { when: function (k, S) { return wild(S, 'spoon'); }, say: 'If he never came up here, how did his teaspoon?' },
            { when: function (k, S) { return S.flags.l7home && !S.flags.told; }, say: '904,106. Somebody ought to tell her.' },
            { when: function (k, S) { return S.flags.told; }, say: '904,106. Told her.' },
            { when: function (k) { return k('l7home') && k('signature'); }, say: 'Forty-one years. Forty-one stars. That can\'t be the same forty-one.' }]
    };
    function wild(S, id) { return !!((S.meta.book || {}).wild || {})[id]; }
}(SC));
