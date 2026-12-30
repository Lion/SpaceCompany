/* The Galactic Core: the Overlord's household. (See europa.js for the fields, docs/worlds/OUTER.md for the plan.) */
(function (SC) {
    'use strict';
    SC.data.worlds = SC.data.worlds || {};
    SC.data.worlds.core = {
        folk: {
            co_usher: { name: 'The Usher', look: 'co_usher', home: 'The Cloakroom', up: 6, to: 23, work: [7, 22], job: 'announcing you', at: ['carpetFoot', 'The Cloakroom'], likes: ['arches', 'pond'], pub: 0, shy: 0.3, with: [],
                wants: 'To announce somebody with a really long title. Everybody who gets this far has worn theirs out.',
                says: ['Whom shall I say is calling? Is that all of it? No "Breaker of", nothing "of the Nine"? ...I shall do what I can with my eyebrows.', 'The last visitor was announced as "The Undying". It was a very short stay.', 'One comes such a long way down the galaxy to stand at the end of a carpet. I always think someone should take your coat.',
                    'I practise in the cloakroom. "Pray silence for..." and then I name the coats.', 'I have announced nine hundred conquerors, and His Immensity has never once asked after them. He asked after you. He asked if you had eaten.', 'I have prepared a card for you. It says "A Friend". I know. But I have done it in the big lettering.'],
                night: 'There is no night here. There is only a point at which one takes one\'s gloves off.' },
            co_goose: { name: 'The Last Goose', look: 'co_goose', home: 'The Goose House', up: 5, to: 21, work: [6, 20], job: 'governing', at: ['pond', 'pondEdge', 'arches'], likes: ['pond', 'carpetFoot'], pub: 0, shy: 0.7, with: ['co_usher'],
                wants: 'Nothing. It is a goose. It has all of this. (Described, never quoted.)',
                says: ['It\'s a goose. According to the plaque, it is also a civilisation.', 'The goose looks at you for some time. You feel that you\'ve been assessed, and that the assessment is on file.', 'You offer it a crumb. It accepts, in the manner of one signing a treaty.', 'It walks to the edge of the pond, looks out at the black hole, and honks once. The black hole does not come any closer.',
                    'The goose has moved over, slightly. There\'s now room on the bank for two.', 'It hisses at the Overlord\'s tower, on principle, then tucks its head under its wing.'],
                night: 'The goose is asleep, standing on one leg. The other leg is on watch.' },
            overlord: { home: 'The Tower', up: 0, to: 0, job: 'being everywhere, and also here', at: ['post'], likes: [], with: ['co_usher'], stays: true, night: null }
        }
    };
}(SC));
