/* The Asteroid Belt: who lives there. (The lie of the land is in docs/plans/inner-worlds.md; how to read this is in moon.js.) */
(function (SC) {
    'use strict';
    SC.data.worldFolk = SC.data.worldFolk || {};
    SC.data.worldFolk.belt = {
        sol: { life: { home: 'Sol\'s tent', up: 6, to: 22, work: [8, 18], job: 'prospecting, sitting down', at: ['post'], likes: ['solFire', 'boatView'], pub: 0, 'with': ['mags'],
            night: 'That light, away over there? That\'s Mags. Dreadful woman. I\'d not sleep a wink if it went out.' } },
        mags: { name: 'Mags Dunmore', look: 'w_mags', wants: 'To go on throwing Sol\'s boot past his window without being found out.', voice: 'Gruff. Every insult is a kindness with its collar turned up.',
            before: ['You\'ve come from Sol\'s side. I can smell the beans.', 'Forty years I\'ve lived across from that man. He\'s wrong about gold, he\'s wrong about rocks, and he\'s never once been late with a birthday card.'],
            says: ['He\'ll have told you about his boot. Going round and round out there. Nobody\'s ever asked him what brings it back.', 'Nothing brings it back. It drifts off, same as anything would. I go out with a net, and I throw it past his window again. Every nine weeks.', 'Don\'t you dare tell him. He puts the kettle on for it. You should see his daft face.',
                'My arm\'s not what it was. Last time it nearly went in at the window. He thought it was coming HOME.', 'He came over on Sunday. All those bridges, on one boot. He said he\'d brought my net back. I never told him I had a net.', 'So he\'s known all along, the old fool. We didn\'t mention it. We had beans.'],
            quests: ['oldRow'], life: { home: 'Mags\'s place', up: 6, to: 22, work: [8, 17], job: 'digging, crossly', at: ['post', 'magsDig'], likes: ['magsLamp', 'shelfEdge'], shy: 0.4, 'with': ['sol'],
                night: 'That\'s his lamp, over there. It goes out at ten. Then I can put mine out.' } },
        tansy: { name: 'Tansy Quick', look: 'w_tansy', wants: 'To join up every rock in the Belt. Has done ten, of about two million.', voice: 'Brisk, pencil behind the ear, permanently measuring.',
            says: ['I built the bridges. All of them. Don\'t lean on that one. Lean on that one.', 'There are about two million rocks out here, and I\'ve joined up ten. People say, "When will you be done?" I tell them, "After lunch."', 'It isn\'t the building. It\'s that they will keep MOVING. I measure up, I cut the plank, I turn round, and it\'s gone to Jupiter.',
                'I\'ve never lost a bridge. One of them goes somewhere else now, that\'s all.', 'There\'s a little rock out past the end with nobody on it. I\'ve had my eye on it. It just looked left out.', 'I\'ve done it! Number eleven! I walked across, I stood on it for a bit, and I walked back. That\'s all they want.', 'Mind the third plank. There\'s nothing wrong with it. I want to see if you count.'],
            life: { home: 'The bridge yard', up: 5, to: 21, work: [6, 18], job: 'measuring a gap', at: ['planks', 'bridgeWest', 'bridgeEast', 'bridgeNorth'], likes: ['eleven', 'henGate'], 'with': ['idris', 'barnaby'],
                night: 'I walk them all, last thing, and count the planks. Nobody\'s ever pinched one. But you\'d want to know.' } },
        barnaby: { name: 'Barnaby Fitch', look: 'w_barnaby', wants: 'To name one rock after somebody he loves. It isn\'t encouraged.', voice: 'Junior civil servant. Conscientious, inky, running out of ideas.',
            says: ['Registry of Rocks. Every one has to have a name, by law. I\'ve got as far as "Abacus".', 'This one\'s Nigel. That\'s Nigel B. That\'s Nigel with a silent K. It was a long afternoon.', 'Mr. Sol calls his ones Little Rock, and Sheila. You can\'t just CALL a rock something. There\'s a procedure.', 'I looked up the file on Sheila. It\'s all in order. He\'s filled it in beautifully. He\'s drawn her.',
                'I\'ve never named one after anybody. It isn\'t encouraged. Today I got as far as "M, U, M", and then I put my arm over it.', 'It\'s official! Rock 40,117: "Mum". She asked if it was a nice one. I said it\'s very solid, and it won\'t be told.', 'Would you like one? There\'s a small one going past at ten. You\'d have to be quick with the spelling.'],
            life: { home: 'The Registry of Rocks', up: 8, to: 23, work: [9, 17], job: 'naming a rock', at: ['registryDesk', 'The Registry of Rocks'], likes: ['nigelEdge', 'henGate', 'sheila'], shy: 0.3, 'with': ['tansy'],
                night: 'I can\'t sleep till I\'ve done ten more. And don\'t say "count sheep". That\'s how we got Nigel.' } },
        idris: { name: 'Idris Vole', look: 'w_idris', wants: 'For the hens to stay because they like it.', voice: 'Whispers, so as not to alarm the hens.',
            says: ['Keep your voice down. They\'ve only just found out they\'re in space.', 'There isn\'t an "up" out here, so they lay in every direction. I collect the eggs in a hat. I wear the hat.', 'That\'s Gladys, that\'s Dilys, and that\'s Admiral Beak. She got out once. She did two orbits, and came back with a LOOK.',
                'They can fly, you know. Properly. It was only ever the weight of things that stopped them. You should have seen their faces.', 'I thought they\'d go. I left the gate open and I said, "Go on, then." They went all the way round the rock, and came in for their tea.', 'So it isn\'t a farm any more. It\'s some hens and me, by choice.', 'Have an egg. Have two. Hold on to them, though. They still think they\'re going somewhere.'],
            life: { home: 'The hen house', up: 4, to: 20, work: [5, 17], job: 'reassuring a hen', at: ['henYard', 'henGate'], likes: ['henEdge', 'bridgeNorth'], shy: 0.5, 'with': ['tansy'],
                night: 'They roost on the underneath. I say goodnight to the ground. They know who I mean.' } }
    };
}(SC));
