/*
 * Who lives out there: camps on the solar system's worlds, and whole alien cities
 * around other stars (a reward for getting that far).
 *
 * Cities (def.city on a map) are generated around the landing site: a grid of
 * streets, with blocks of houses, plazas, markets and parks. Citizens wander the
 * streets and chat. Each civilisation has its own buildings (sprites '<civ>_<base>',
 * drawn in tools/pixel/art).
 *
 * Camps (def.camp) are hand-placed: props relative to the landing site, and
 * paths (rectangles of paving) between them.
 *
 * givers: people who stand still with side quests (ids in data/sidequests.js)
 * and/or trades ({ give, get }), placed by the plaza or the market.
 */
(function (SC) {
    'use strict';

    SC.data.civs = {
        // The fishing village across the river from Great-Uncle Gus's farm (its layout is in data/valley.js)
        hartley: {
            name: 'Hartley', buildings: ['bHouseA', 'bHouseB', 'bHouseC', 'bHouseRed', 'bHouseWood', 'bTeahouse', 'bShop'],
            paving: { a: '#b8a07a', b: '#ae9670', line: '#8a7454', fleck: '#cab490' },
            houseLines: ['A cottage with roses round the door.', 'Somebody is baking. It smells wonderful.', 'A dog barks at you from inside, then wags its tail.',
                'The tea house. A sign says "PIES - TEA - GOSSIP".', 'Through the window: a kitchen table covered in jigsaw pieces.'],
            plaza: { name: 'The village green', lines: ['The village green, with a fountain someone built for the old king\'s jubilee.', 'Carved into the rim, smaller: "GUS WOZ ERE".'] },
            palace: { name: 'Hartley Hall', lines: ['Hartley Hall: the village hall, the library and the polling station, all in one creaky old building.', 'A notice on the door: "SPACE CLUB - THURSDAYS - ALL WELCOME".'] },
            loot: { metal: 25, wood: 25, gem: 6 },
            givers: [
                { id: 'tom', name: 'Farmer Tom', look: 'villager1', quests: ['firewood', 'fence', 'marrow'] },
                { id: 'pip', name: 'Pip', look: 'child', quests: ['biscuit', 'cats'], near: 'plaza' },
                { id: 'bram', name: 'Bram the blacksmith', look: 'villager2', quests: ['ore', 'pickaxe'] },
                { id: 'okafor', name: 'Mrs. Okafor', look: 'villager4', quests: ['stargazer', 'postcard', 'overdue'], near: 'plaza' },
                { id: 'ned', name: 'Old Ned', look: 'elder', quests: ['gusStory'] },
                { id: 'mo', name: 'Mo, the General Store', look: 'villager3', quests: ['queue'], near: 'market',
                    trades: [{ give: { wood: 20 }, get: { metal: 12 } }, { give: { metal: 20 }, get: { wood: 15 } }, { give: { metal: 40 }, get: { gem: 8 } }, { give: { gem: 10 }, get: { metal: 30 } }] }
            ]
        },
        ooli: {
            name: 'Ool-Kanar', buildings: ['bHouseA', 'bHouseB', 'bHouseC', 'bHouseRed', 'bShop', 'bTeahouse', 'bTower', 'bHouseWood'],
            paving: { a: '#9a6a62', b: '#8e6058', line: '#6a4038', fleck: '#b07a70' },
            houseLines: ['A round little house with a coral roof. Someone inside is humming.', 'A shop. The sign says "OPEN" in seven languages, none of them yours.',
                'The door has a knocker shaped like a single eye. It blinks at you.', 'Through the window, a family of Ooli are eating dinner. They wave.'],
            plaza: { name: 'The First Welcome', lines: ['A fountain in the shape of a one-eyed figure with open arms.', 'The plaque reads: "TO WHOEVER COMES NEXT. YOU ARE WELCOME HERE."'] },
            palace: { name: 'The Great Eye', lines: ['The Great Eye: a jade palace where the Council of the Red Sun meets.', 'Its doors are always open. Inside, a hundred one-eyed councillors argue about moss bread.'] },
            loot: { exotic: 6, titanium: 60, gold: 20 },
            givers: [
                { id: 'kib', name: 'Merchant Kib', look: 'ooliCitizen1', near: 'market',
                    trades: [{ give: { titanium: 60 }, get: { exotic: 4 } }, { give: { gold: 30 }, get: { exotic: 3 } }, { give: { exotic: 5 }, get: { antimatter: 3 } }] },
                { id: 'teeb', name: 'Teeb', look: 'ooliCitizen3', quests: ['mossbread', 'smalltalk'] },
                { id: 'ossa', name: 'Archivist Ossa', look: 'ooliCitizen4', quests: ['firstWelcome', 'greetings'], near: 'plaza' },
                { id: 'zorl', name: 'Captain Zorl', look: 'ooliCitizen5', quests: ['zorlCargo'] }
            ]
        },
        barnard: {
            name: 'The Silent City', lamp: 'lamp_barnard', buildings: ['rWide', 'rTower', 'rHouse', 'rSmall'],
            paving: { a: '#4a5674', b: '#46526e', line: '#2e3850', fleck: '#5e6a88' },
            houseLines: ['An overgrown ruin. Frost has grown over everything, like a blanket.', 'A tower, half-swallowed by ice. Something inside glows, very faintly.',
                'The door is gone. Inside, a table is still set for dinner, frozen solid.'],
            plaza: { name: 'The Empty Square', lines: ['A great fountain, frozen mid-splash, a thousand years ago.', 'Around its rim, carved names. The Watcher\'s is the last.'] },
            palace: { name: 'The Hall of Echoes', lines: ['A vast hall, roof fallen in, full of frozen light.', 'If you stand very still, you can hear a thousand voices, very faintly, still talking.'] },
            loot: { exotic: 10, ice: 60, meteorite: 20 },
            givers: [
                { id: 'dancer', name: 'A dancer', look: 'barnardCitizen2', quests: ['musicBox'] },
                { id: 'mason', name: 'A mason', look: 'barnardCitizen3', quests: ['fountainIce'], near: 'plaza' }
            ]
        },
        sirius: {
            name: 'Brightspire', lamp: 'lamp_sirius', buildings: ['bIgloo', 'bIglooSmall', 'bIglooBrick', 'bTower', 'bTeahouse', 'bHut'],
            paving: { a: '#e8dcb8', b: '#e0d4ae', line: '#b8a878', fleck: '#f8f0d8' },
            houseLines: ['A gleaming white dome, warm to the touch.', 'A tall white tower. Light pours out of every window.',
                'A sign on the door: "PLEASE KNOCK. DO NOT TOUCH. WE ARE ON FIRE."'],
            plaza: { name: 'The Twin Sun Fountain', lines: ['A fountain of liquid light, splashing gold.', 'Ember\'s people say that if you make a wish here, both suns hear it.'] },
            palace: { name: 'The Spire of Dawn', lines: ['The tallest tower in Brightspire, built to catch both sunrises.', 'At the top, they say, it is never dark. Not even for a moment.'] },
            loot: { exotic: 12, meteorite: 30, plasma: 15 },
            givers: [
                { id: 'sparkKid', name: 'Spark', look: 'siriusCitizen1', quests: ['emberPet'] },
                { id: 'cinder', name: 'Cinder, the lamplighter', look: 'siriusCitizen2', quests: ['cinderLamps'], near: 'plaza' },
                { id: 'wick', name: 'Wick\'s Wares', look: 'siriusCitizen3', near: 'market',
                    trades: [{ give: { meteorite: 30 }, get: { exotic: 5 } }, { give: { plasma: 20 }, get: { antimatter: 4 } }, { give: { exotic: 6 }, get: { plasma: 25 } }] }
            ]
        }
    };
}(SC));
