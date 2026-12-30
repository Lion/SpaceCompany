/*
 * The first flight to each world: a short scene on the way (js/flight.js plays it, js/art/flight.js draws it).
 *
 *   under:  what it says under the world's name when you get there
 *   sky:    four colours, dark to light, for the way there
 *   past:   what drifts past the window: a sprite, or a list of them that keeps coming
 *   way:    'stars' (as they are), 'fast' (between stars) or 'gate' (through the Stargate)
 *   dog:    you'll see
 *   lines:  [who, what they say, shot]. who: 'iris' (on the radio) or 'you'. shot: leave, cruise or arrive
 *
 * Read docs/VOICE.md first. Iris's quests speak to you again as soon as you land: don't tell those jokes here.
 */
(function (SC) {
    'use strict';

    SC.data.flights = {
        moon: {
            under: 'Population: one robot', past: 'fl_umbrella',
            lines: [
                ['iris', 'You\'ve left the ground! Mr. Pemberton says that needs a permit. I said it\'s a bit late, he\'d have to jump.', 'leave'],
                ['you', 'I can see the chip shop, Iris. I can see ALL the chip shops.', 'leave'],
                ['iris', 'Rocketry for Beginners stops here. Page forty just says "Well done" and has a drawing of a sunset.', 'cruise'],
                ['you', 'An umbrella\'s just gone past.', 'cruise'],
                ['iris', 'Mo will be over the... he\'ll be very pleased.', 'cruise'],
                ['you', 'There it is. It\'s so quiet. I keep wanting to take my shoes off.', 'arrive']
            ]
        },
        venus: {
            under: 'Cloudy, with some melting', past: 'fl_cream',
            lines: [
                ['iris', 'There\'s sun cream in the glovebox. It\'s factor fifty. Venus is about factor nine thousand.', 'leave'],
                ['you', 'We\'ve got a glovebox?', 'cruise'],
                ['iris', 'We HAD a glovebox. Did you leave it open?', 'cruise'],
                ['you', 'It looks like custard.', 'arrive'],
                ['iris', 'You hold on to that thought. All the way down.', 'arrive']
            ]
        },
        mars: {
            under: 'Twinned with nowhere. It has asked', past: 'fl_bag',
            lines: [
                ['iris', 'The professionals take seven months to get to Mars. I\'ve had a look at their route. They keep stopping to be careful.', 'leave'],
                ['you', 'I\'ve finished the sandwiches.', 'cruise'],
                ['iris', 'You\'ve been gone four minutes.', 'cruise'],
                ['you', 'They were very good sandwiches.', 'cruise'],
                ['you', 'It\'s red, Iris. Properly red. It looks like it\'s just remembered something it said at a party.', 'arrive']
            ]
        },
        belt: {
            under: 'Mind your head', past: ['fl_rock0', 'fl_rock1', 'fl_rock2', 'fl_rock1'],
            lines: [
                ['iris', 'Now, the Belt is a million rocks, all of them moving. So I\'ve fitted a bell.', 'leave'],
                ['you', 'Like on a bicycle?', 'leave'],
                ['iris', 'It IS off a bicycle. Ring it on the corners.', 'cruise'],
                ['you', '...Ding.', 'cruise'],
                ['iris', 'Did they move?', 'arrive'],
                ['you', 'One did. I think it was being polite.', 'arrive']
            ]
        },
        europa: {
            under: 'Skating inevitable', past: 'fl_mug',
            lines: [
                ['iris', 'Half a billion miles, and I can see from here that you\'ve left your porch light on.', 'leave'],
                ['you', 'I\'ve tried the cup holder. It holds the cup beautifully.', 'cruise'],
                ['iris', 'And the tea?', 'cruise'],
                ['you', 'The tea\'s gone its own way.', 'cruise'],
                ['you', 'It\'s a whole world of ice, with cracks in. Like the windscreen, the year I used the kettle.', 'arrive']
            ]
        },
        titan: {
            under: 'Fog until further notice', past: 'fl_form', body: 'sky_saturn',
            lines: [
                ['iris', 'I\'ve had the tax office on. They want to know which planet you live on.', 'leave'],
                ['you', 'Tell them I\'m between planets.', 'cruise'],
                ['iris', 'I did. It turns out there\'s a form for that. I\'ve sent it on.', 'cruise'],
                ['you', 'Saturn\'s really got the rings! I thought they put those on so you could tell which one it was.', 'arrive']
            ]
        },
        sol: {
            under: 'No shade available', sky: ['#1c0a18', '#34111d', '#561b20', '#7c2c22'],
            lines: [
                ['iris', 'Blinds down, hat on, and nothing chocolate in your pockets.', 'leave'],
                ['you', 'How do you mean, nothing?', 'leave'],
                ['iris', 'Oh, for goodness\' sake.', 'cruise'],
                ['you', 'It\'s all right, it isn\'t in my pocket any more. It\'s more of a trouser matter.', 'cruise'],
                ['you', 'So that\'s the Sun. It\'s very sure of itself, up close.', 'arrive']
            ]
        },
        proxima: {
            under: 'Four light years from the nearest chip shop', way: 'fast',
            lines: [
                ['you', 'That\'s the whole solar system behind me. It all fits in the back window.', 'leave'],
                ['iris', 'Mirror, signal, manoeuvre. I know there\'s nobody there. Signal anyway.', 'leave'],
                ['iris', 'You\'re going faster than your own headlights now. Don\'t switch them on, you\'ll run into them.', 'cruise'],
                ['you', 'Is that how it works?', 'cruise'],
                ['iris', 'I\'ve read the chapter twice. It\'s mostly an apology.', 'cruise'],
                ['you', 'There are lights down there, Iris. Somebody\'s left the landing light on. Actually on. For landing.', 'arrive']
            ]
        },
        barnard: {
            under: 'Quiet, please', way: 'fast', past: 'fl_book',
            lines: [
                ['you', 'Six light years. It\'s all right, I\'ve brought a book.', 'leave'],
                ['iris', 'Which one?', 'leave'],
                ['you', 'How to fly this. I thought it was about time.', 'cruise'],
                ['iris', 'It\'s a small star, and terribly old. So go in gently. You wouldn\'t hoot outside a bungalow.', 'cruise'],
                ['you', 'There\'s a whole city. All the lights are on, and nothing\'s moving.', 'arrive'],
                ['iris', 'Might just be a Sunday.', 'arrive']
            ]
        },
        sirius: {
            under: 'Brightest star in the sky, and it knows', way: 'fast', dog: true,
            lines: [
                ['iris', 'Sirius. The Dog Star. I\'ve looked into it, and there isn\'t a dog. I\'ve written to somebody.', 'leave'],
                ['you', 'I think I can see where the confusion came from.', 'cruise'],
                ['you', 'It\'s very bright, though. I can see it with my eyes shut.', 'cruise'],
                ['iris', 'Then shut them harder.', 'cruise'],
                ['you', 'The whole place glitters. I feel I should have wiped my feet.', 'arrive']
            ]
        },
        hub: {
            under: 'Please have your documents ready', way: 'gate', past: 'fl_satsuma',
            lines: [
                ['iris', 'So you go in the ring at this end, and come out in the middle of everything. I\'ve tested it with a satsuma.', 'leave'],
                ['you', 'What happened to the satsuma?', 'cruise'],
                ['iris', 'We don\'t know yet. Keep an eye out.', 'cruise'],
                ['you', 'There are hundreds of ships here, Iris, from everywhere there is. And they\'re all in a queue.', 'arrive'],
                ['iris', 'Oh, thank goodness. Civilisation.', 'arrive']
            ]
        },
        core: {
            under: 'You are here. Everything else is further out', way: 'gate', past: 'fl_fern',
            lines: [
                ['iris', 'My map stops here. It used to say "Here be dragons". Somebody\'s crossed that out and put "No such luck".', 'leave'],
                ['you', 'If I\'m not back by Sunday, will you water the office fern?', 'cruise'],
                ['iris', 'It\'s plastic.', 'cruise'],
                ['you', '...I\'ve been watering it for six years.', 'cruise'],
                ['you', 'It\'s a hole. It\'s a hole in everything, with a very nice edge.', 'arrive'],
                ['iris', 'Then stay on the edge. And ring me when you\'re down.', 'arrive']
            ]
        }
    };
}(SC));
