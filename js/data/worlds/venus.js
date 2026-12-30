/* Venus: who lives there. (The lie of the land is in docs/plans/inner-worlds.md; how to read this is in moon.js.) */
(function (SC) {
    'use strict';
    SC.data.worldFolk = SC.data.worldFolk || {};
    SC.data.worldFolk.venus = {
        vega: { life: { home: 'Dr. Vega\'s tent', up: 6, to: 23, work: [7, 20], job: 'standing well back', at: ['post'], likes: ['cactus', 'stepsTop'], 'with': ['nadia'],
            night: 'I read to him at bedtime. Trevor. He likes the ones where somebody comes home in one piece.' } },
        ines: { name: 'Ines Calloway', look: 'w_ines', wants: 'To go up in her own balloon. Is terrified of heights.', voice: 'A daring aviator, until the word "up".',
            says: ['I crossed the Andes in this balloon. With my eyes shut. People clapped. I heard them.', 'She\'s held down by nine ropes. You only need three. I\'d rather not go into why it\'s nine.', 'It\'s lovely up there, they say. Cool. A nice breeze. It\'s only thirty miles, straight... I\'ve come over a bit funny just telling you.',
                'I let out a foot of rope this morning. A whole foot! I could see over Mungo\'s wall! He\'s got a bath back there!', 'Two feet of rope. I opened one eye. Do you know, it\'s all GOLD up there? Nobody told me. They only ever said "high".', 'I\'ve taken a rope off. That leaves eight. Eight\'s a perfectly good number of ropes.', 'One day you\'ll come by, and there\'ll be eight ropes and a note. Not today. It\'s a bit... tall, today.'],
            life: { home: 'The balloon', up: 8, to: 23, work: [9, 16], job: 'checking the ropes', at: ['ropes', 'post'], likes: ['stepsTop', 'lavaView', 'lines'], 'with': ['mungo'],
                night: 'I sleep in the basket. She sways. So I sleep on the floor of the basket, and I hold on to the floor.' } },
        mungo: { name: 'Mungo Rusk', look: 'w_mungo', wants: 'To give somebody back two socks. The same two.', voice: 'A courteous old-school launderer, resigned to loss. Speaks in tickets.',
            before: ['Shirts are Thursday. What\'s left of them.', 'It\'s acid, the rain. I hung out a three-piece suit on Monday. By teatime it was a bow tie.'],
            says: ['Socks, two. A pair. I\'ve written it on the ticket, and I\'ve underlined "pair".', 'Dr. Vega came to collect them. She put them on, and she looked at both her feet, and she said, "Mungo, I\'d forgotten they went together."', 'People are very good about it. They say, "Is this mine?" and I say, "It is now."', 'I\'ve had a request for a whole pair of trousers. I don\'t want to get ahead of myself.', 'Now then. What have you got on, and how fond of it are you?'],
            quests: ['oddSock'], life: { home: 'The laundry', up: 5, to: 21, work: [6, 18], job: 'doing his best with the shirts', at: ['post', 'lines'], likes: ['lavaView', 'stepsTop'], 'with': ['ines'],
                night: 'I never hang out at night. You can hear it, though. The rain, going through the pegs.' } },
        nadia: { name: 'Nadia Peel', look: 'w_nadia', wants: 'To know which of the two tents is the real one. Has mended all of both.', voice: 'Talks round a mouthful of pins. Practical, and wise by accident.',
            says: ['Hold this. No, the corner. That WAS the corner. Hold this.', 'Dr. Vega\'s tent. I\'ve replaced the roof, the walls, the floor and the door. She says it\'s lasted wonderfully.', 'I kept all the old pieces, and I sewed them back together, to see. So now there are two of that tent, and they\'ve both got a good case.',
                'I live in the old one. It lets the rain in, but it remembers everything.', 'Somebody asked me which is the real one. I said, "Whichever you\'re warm in." They wrote it down. I only meant the stove.', 'Patch number four thousand today. I did it in red. You should mark things.', 'Give us your elbow. There\'s a hole on its way. I can always tell. They go quiet first.'],
            life: { home: 'The other tent', up: 6, to: 22, work: [8, 18], job: 'on patch 4,001', at: ['Dr. Vega\'s tent', 'post', 'The laundry'], likes: ['lines', 'ropes', 'stepsTop'], shy: 0.3, 'with': ['vega', 'sunniva'],
                night: 'I can\'t thread a needle in this light. So I\'m just sitting here, worrying at a hem.' } },
        sunniva: { name: 'Sunniva Frost', look: 'w_sunniva', wants: 'A window with a view. Has the window.', voice: 'Dreamy, slow. Holds everything up to the light.',
            says: ['It\'s all sand and heat, this planet. It\'s only ever been one good breath away from being a vase.', 'I\'m making a window. A big one. I\'ve got the glass, and I\'ve got the frame. I\'m only short of a view.', 'That way\'s fog. That way\'s fog as well, but I prefer it. There\'s more going on.',
                'I made a garden instead. Dr. Vega comes to look at it. She never says a word. She goes home, and I can hear her being encouraging at the cactus.', 'The fog lifted! For about a minute. There was a MOUNTAIN there. All this time. It must have thought I was so rude.', 'I\'ve put the window in. It faces the mountain. You can\'t see it, but we both know.', 'Breathe on this? There. That\'s you, that is. I\'ll put you out with the tulips.'],
            life: { home: 'The glasshouse', up: 9, to: 1, work: [10, 20], job: 'at the kiln', at: ['kiln', 'glassGarden'], likes: ['window', 'columns'], shy: 0.6, 'with': ['nadia'],
                night: 'Glass sings when it cools. Listen. That\'s the tulips. They only know the end of it.' } }
    };
}(SC));
