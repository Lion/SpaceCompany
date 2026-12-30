/*
 * The cats of the valley. home: the tile they live by. way: how they behave (see js/cats.js).
 * first: the first time you stroke them; again: after that, in turn; gone: they moved before you got there.
 * Lines work as in SC.say (js/ui/dialogue.js).
 */
(function (SC) {
    'use strict';

    SC.data.cats = [
        { id: 'otto', name: 'Otto', look: 'catOtto', way: 'friend', home: [168, 100],     // Norwegian forest cat, black and white; loves everybody
            first: ['A magnificent black and white cat strolls over and headbutts your shin. His collar says OTTO.', 'He is built like a small sofa, and purrs like a large generator.',
                { ask: [['Stroke Otto.', ['Otto closes his eyes. You have made his day. To be fair, everything makes his day.']],
                    ['Shake his paw. Professionally.', ['Otto offers the paw. It is an excellent handshake: warm, firm, slightly damp.', 'You appear to have hired him.']],
                    ['Explain that you are very busy.', ['Otto sits on your foot. You are no longer very busy.']]] }],
            gone: ['Otto has popped off somewhere. He will be back. He is always back.'],
            again: [
                ['Otto leans on you with his full weight. This is what love is. It is also what pins and needles are.'],
                ['Otto rolls over to show you his enormous fluffy tummy.', { ask: [['Rub the tummy.', ['It is not a trap. It is simply a tummy. What a cat.']], ['It\'s a trap.', ['Otto looks at you with such gentle disappointment that you rub the tummy anyway.']]] }],
                ['Norwegian forest cats were bred for ice, snow and long voyages with Vikings.', 'Otto was bred for this exact patch of sunshine.'],
                ['Otto brings you a leaf. It is a very good leaf. You put it in your pocket, for the Moon.'],
                ['Prrrrrrrrrrrrrrrr.', 'The rocket makes less noise.']] },

        { id: 'mario', name: 'Mario', look: 'catMario', way: 'rascal', home: [43, 50],     // ginger, up to something
            first: ['A ginger cat is sitting very innocently outside the fishmonger\'s. His collar says MARIO.', 'There is a fish tail sticking out of his mouth.',
                { ask: [['"Is that a stolen fish?"', ['Mario swallows. What fish?']],
                    ['"I didn\'t see anything."', ['Mario gives you a slow blink. You are an accomplice now.']],
                    ['Stroke him.', ['He allows it, for exactly four seconds. Then he remembers he is wanted by the authorities.']]] }],
            gone: ['Mario was here a second ago. So was your sandwich.'],
            again: [
                ['Mario lets you scratch his chin. While you are busy, a paw goes into your pocket.', 'You are now missing one button. You will never see it again.'],
                ['There is a mug on the harbour wall. Mario looks at the mug. Mario looks at you.', { ask: [['"Mario. No."', ['Mario. Yes.', 'Splash.']], ['"Go on, then."', ['Splash.', 'Where\'s the fun in that? He looks almost hurt.']], ['Move the mug.', ['You move the mug to safety. Mario pushes your other glove into the sea instead.']]] }],
                ['Mario has somebody\'s kipper, somebody\'s sock and nobody\'s forgiveness.'],
                ['People keep asking if he is the lost cat from the posters. He has started answering to "Biscuit" at mealtimes.'],
                ['He headbutts your hand, just the once, then looks around to check that nobody saw.']] },

        { id: 'nova', name: 'Nova', look: 'catNova', way: 'mother', home: [66, 26],     // tortoiseshell; mum to Mario and Cosmo
            first: ['A small tortoiseshell cat trots over and looks you up and down. Her collar says NOVA.', 'She licks her paw and tidies a bit of your spacesuit. You had something on it.',
                { ask: [['Stroke Nova.', ['She purrs, and then checks you\'ve eaten.']],
                    ['"Are you Mario\'s mum?"', ['Nova sighs. It is the sigh of someone who has had a word with the fishmonger. Again.']],
                    ['"I can wash myself, thank you."', ['Nova looks at your helmet. Nova looks at you. Nova carries on washing.']]] }],
            gone: ['Nova has gone to check on the children. They are both fully grown.'],
            again: [
                ['Nova headbutts your knee, which is as far up as she goes.'],
                ['She has two kittens: Mario, who is into everything, and Cosmo, who is under everything.'],
                ['Cosmo lives up by the lake these days, where it\'s quiet. Nova visits on Sundays and brings a mouse.', 'If you see her, stand still and let her come to you.'],
                ['Nova sits on your boots and watches the square, like a very small mayor.'],
                ['You tell Nova about the rocket. She listens politely, and washes your thumb. You feel you\'ve been told to wrap up warm.']] },

        { id: 'cosmo', name: 'Cosmo', look: 'catCosmo', way: 'shy', home: [156, 42],     // grey tortoiseshell; skittish
            first: ['You keep perfectly still. A smoky grey tortoiseshell cat creeps out, one paw at a time. Her collar says COSMO.', 'She sniffs your glove. The entire valley holds its breath.',
                { ask: [['Hold out a hand. Slowly.', ['She presses her head into it, for one second. It is the best second of your week.']],
                    ['Whisper: "Hello, Cosmo."', ['One ear goes round to look at you. The other stays on duty.']],
                    ['Do absolutely nothing.', ['An expert. Cosmo relaxes by nearly four per cent.']]] }],
            gone: ['A grey blur, and she\'s gone. You are, apparently, terrifying.', 'Perhaps if you stood still for a bit, she would come to you.'],
            again: [
                ['Cosmo comes back for another stroke, then is frightened by a leaf, then is embarrassed about the leaf.'],
                ['She has decided you are furniture. It\'s a promotion.'],
                ['She purrs so quietly that you only feel it.'],
                ['A duck quacks. Cosmo is in the next county. A moment later she is back, as though nothing happened.'],
                ['She slow-blinks at you. You slow-blink back. That\'s a contract, that is.']] },

        { id: 'luna', name: 'Luna', look: 'catLuna', way: 'quiet', home: [26, 65], den: 'Moon Cottage',     // grey, folded ears; Tallie's. Lazy, hates noise, hopeless with birds
            first: ['A round grey cat with folded ears is curled up asleep on the garden path. Her collar has studs on it, and a tag: LUNA.', 'One copper eye opens. It asks, quite politely, whether you were planning to be loud.',
                { ask: [['Stroke her, quietly.', ['Her fur is like a very expensive slipper. She goes back to sleep around your hand.']],
                    ['Whisper that you\'re just passing.', ['Luna thinks this is an excellent plan and hopes you\'ll go through with it.']],
                    ['Ask about the bird.', ['What bird? She has never seen a bird. She was stretching, in that direction, at speed.']]] }],
            gone: ['Luna has gone somewhere quieter.'],
            again: [
                ['Luna rolls over in her sleep. It\'s the most exercise she has planned.'],
                ['There\'s a sparrow on the path. It has brought its lunch. It seems to feel quite safe.'],
                ['Your boot squeaks. Both her ears would go flat, if they weren\'t already.'],
                ['She lets out a purr, listens to it, and turns it down a bit.'],
                ['You sit beside her and say nothing for a while. She shuffles over until one paw is on your glove. That\'s as loud as she gets.']] },

        { id: 'molly', name: 'Molly', look: 'catMolly', way: 'lump', home: [74, 48],     // black and white, ample; loves food
            first: ['Lying across the doorway of the chip shop is a large black and white cat. Her collar says MOLLY. It has been let out twice.', 'Customers are stepping over her. She has not noticed, or has, and doesn\'t mind.',
                { ask: [['Stroke Molly.', ['There is a great deal of Molly, and all of it is soft.']],
                    ['Offer her a chip.', ['The chip is gone. You did not see it go. You count your fingers.']],
                    ['"Excuse me, could I get past?"', ['Molly considers this. Molly has finished considering this. No.']]] }],
            gone: ['Molly has moved! No, wait. That was a trick of the light.'],
            again: [
                ['Molly opens one eye to see whether you are food. You are not. She forgives you.'],
                ['There\'s a sign round her neck: "I HAVE BEEN FED". Somebody has added: "TWICE". Somebody else: "THIS IS LIES. LOVE, MOLLY".'],
                ['She rolls over. This takes a while. You both have a little rest afterwards.'],
                ['Molly once chased a gull. She got as far as the thought.'],
                ['You mention kippers. Every single part of Molly stays where it is, except the ears.']] }
    ];
}(SC));
