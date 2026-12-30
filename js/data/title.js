/*
 * The title screen's words, and the name on it.
 *
 * To change the name of the game on the title screen, change `name`. The logo is built from it: a space or a capital
 * in the middle starts a new word ('SpaceDude' is SPACE and DUDE), and the first A is the rocket.
 */
(function (SC) {
    'use strict';
    SC.data.title = {
        name: 'SpaceDude',

        start: 'Start game', go: 'Continue', fresh: 'New game',
        ask: 'Start again from the very beginning? You won\'t be able to go back to the game you have now.', keep: 'Keep my game', again: 'Start again',

        // Where you left off: "Level 7, in the valley." and then a word about it. Nothing here may give away what's to come
        where: {
            bed: ['Still in bed.', 'The alarm would like a word.'],
            apartment: ['At the flat.', 'It\'s still Monday.'],
            station: ['At the station.', 'The 8:15 is on its way, in theory.'],
            office: ['At your desk.', 'The printer has been asking after you.'],
            earth: ['in the valley.', 'Iris has started a list.'],
            shed: ['in the workshop.', 'You were only going to have a quick look.'],
            pub: ['in the Rocket & Anchor.', 'It\'s nearly your round.'],
            moon: ['on the Moon.', 'L-7 has recorded your absence.'],
            venus: ['on Venus.', 'Bring a coat you don\'t like.'],
            mars: ['on Mars.', 'Commander Mara has you down for 09:00.'],
            belt: ['in the Asteroid Belt.', 'Sol has kept you some beans.'],
            europa: ['on Europa.', 'Juno can be heard from here.'],
            titan: ['on Titan.', 'Professor Hale is still mid-sentence.'],
            sol: ['at the Sol Center.', 'Your tea will not have gone cold.'],
            proxima: ['on Proxima b.', 'Your place in the queue is safe.'],
            baths: ['in the Slow Baths.', 'Everyone admires your wrinkly fingers.'],
            barnard: ['on Barnard\'s World.', 'Nobody has said anything. It was lovely.'],
            ballroom: ['at a very old dance.', 'Mind the gap in the waltz.'],
            sirius: ['on Sirius Prime.', 'Somebody has left all the lights on.'],
            snuffers: ['in the Snuffer\'s Arms.', 'At least, you think it is.'],
            hub: ['at the Galactic Hub.', 'Your umbrella has been handed in.'],
            core: ['at the Galactic Core.', 'There are biscuits. They\'re being counted.']
        }
    };
}(SC));
