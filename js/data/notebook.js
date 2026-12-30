/*
 * Gus's notebook: a page for each world, in his own words. It stays with you from one life to the next, and so
 * does whatever you've read in it. How the whole story goes: docs/GUS.md.
 *
 *   id, title
 *   when:   what opens the page. (Nothing hints at the pages you haven't got)
 *   lines:  what's written on it from the start
 *   notes:  what he wrote about places on that world: { landmark's id: [this life, the next one, ...] }. You find the
 *           first by looking at the landmark, and one more each time you look at it in a new life
 *   wild:   the world whose animals and finds he wrote about on this page (js/data/wild.js)
 */
(function (SC) {
    'use strict';

    SC.data.notebook = [
        { id: 'cover', title: 'Inside the cover', when: 'book', lines: [
            'Your name is written inside the cover, in pencil. It\'s been rubbed out and written in again so many times that the paper\'s nearly gone through.',
            '"For whoever gets the farm. I\'ve written down what\'s out there, and what I was doing instead of looking at it. Start with the road. - Gus"'] },
        { id: 'earth', title: 'Hartley', when: 'book', wild: 'earth', lines: ['"Everything I ever wanted was either up there or down here. You can\'t do both. I\'ve checked."'],
            notes: {
                plaza: ['The fountain. I said six o\'clock. It was twenty past, because of a rocket. She\'d waited. She never said a word about it. I\'d sooner she had.',
                    'Got there at ten to six, this time. Stood about like a lemon. She came at twenty past and said, "Have you been waiting?" I\'ve never been so happy to be cold.'],
                well: ['Started carving a J, so she\'d ask me who J was. She didn\'t ask. It took me most of a year to turn it into a G.',
                    'She told me today she\'d seen the J. She\'d gone round for a week being nice to Joan.'],
                initials: ['Told her I only carved it to test the chisel. She said it was a good chisel, then, and to leave it.'],
                telescope: ['She had one look and said, "It\'s very far." I said that was the point. She said, "Yes." I thought we were talking about the Moon.',
                    'She said, "It\'s very far," and this time I said, "Then I\'ll stop here." She laughed. She said I was a terrible liar. I was.'],
                bottle: ['Found my own bottle. Aged nine, and so sure of himself. I read it twice and put it back. He ought to have his go.'],
                signature: ['One little star for each time I went. The big one\'s for the night I stopped in.'],
                workshop: ['Built it. Took it apart. Built it. The model\'s the only one that never left the ground. It\'s the only one she liked.'],
                pierBench: ['Mabel says the end of the pier\'s far enough for anybody. We argued it out here for whole summers. I let her win. Then I noticed she\'d been right.'],
                form12: ['Filled in all nineteen pages. They approved it. I had my coat on to go and fetch it, and she was coming up the lane the other way. So I walked her home.']
            } },
        { id: 'moon', title: 'The Moon', when: 'moon', wild: 'moon', lines: [
            '"Day 14. Rang L-7 to say come home. No answer. I\'ll try again next year, on the day."',
            '"I could go up and fetch him. The permit\'s sat there. But I know me. I\'d go for an afternoon."',
            '"Mabel brings the tea out when I ring. She doesn\'t say anything. She puts two sugars in, and it\'s only one on other days."'],
            notes: {
                l7home: ['Thirty-odd goes, and it was always me who went. Then I thought: send a machine, for a fortnight, and be home for tea. So he\'s sitting up there because of me. That\'s mine to carry.',
                    'I looked at the lander for a long time today, in my head. Then I went in. It was fish.'],
                ledge: ['Sat here for a week, one time. You can cover Hartley with your thumb. I kept taking my thumb away again.'],
                flag: ['The footprint isn\'t mine. Mine are all over by the crater, going round and round. That\'s what it looks like when somebody\'s making up his mind.']
            } }
    ];
}(SC));
