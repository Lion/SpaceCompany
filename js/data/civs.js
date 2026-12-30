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
            names: ['Ellie', 'Sam', 'Mrs. Pike', 'Joe', 'Nan', 'Harry', 'Rosa', 'Mr. Finch'],
            chatter: ['Gus\'s heir, are you? He was a funny one. Always looking up.', 'Rockets, they say! At Gus\'s farm! Well, so long as they stay on that side of the river.',
                'Lovely weather for it. For what? Oh, anything really.', 'Try the pies at the tea room. Don\'t try the soup.',
                'Bram\'s the best blacksmith for fifty miles. He\'s also the only one.', 'My boy wants to be an astronaut now. Thanks for that.',
                'Is it true you used to work in an office? You poor thing.', 'Best view in Hartley? The end of the Long Pier. Or the lighthouse. Or my kitchen.', 'They say there\'s an old smugglers\' tunnel under the west quay. They say a lot of things.',
                'Fore Street\'s murder on the knees. Take the steps, they\'re worse.', 'The bus goes from the top of the village. When it feels like it.', 'Tide\'s coming in. Or going out. One of the two.'],
            houseLines: ['A cottage with roses round the door.', 'Somebody is baking. It smells wonderful.', 'A dog barks at you from inside, then wags its tail.',
                'The tea house. A sign says "PIES - TEA - GOSSIP".', 'Through the window: a kitchen table covered in jigsaw pieces.'],
            plaza: { name: 'The village green', lines: ['The village green, with a fountain someone built for the old king\'s jubilee.', 'Carved into the rim, smaller: "GUS WOZ ERE".'] },
            palace: { name: 'Hartley Hall', lines: ['Hartley Hall: the village hall, the library and the polling station, all in one creaky old building.', 'A notice on the door: "SPACE CLUB - THURSDAYS - ALL WELCOME".'] },
            loot: { metal: 25, wood: 25, gem: 6 },
            givers: [
                { id: 'tom', name: 'Farmer Tom', look: 'villager1', quests: ['firewood', 'fence'], idle: 'Fences mended, fire lit. Life\'s good.' },
                { id: 'pip', name: 'Pip', look: 'child', quests: ['biscuit'], idle: 'Biscuit sleeps on my bed now. He snores!', near: 'plaza' },
                { id: 'bram', name: 'Bram the blacksmith', look: 'villager2', quests: ['ore', 'pickaxe'], idle: 'Treat that pickaxe well. It\'ll treat you well.' },
                { id: 'okafor', name: 'Mrs. Okafor', look: 'villager4', quests: ['stargazer', 'postcard'], idle: 'The class has started a space club. You\'re the guest of honour.', near: 'plaza' },
                { id: 'ned', name: 'Old Ned', look: 'elder', quests: ['gusStory'], idle: 'Gus used to say the stars owed him money. Go and collect, eh?' },
                { id: 'mo', name: 'Mo, the General Store', look: 'villager3', near: 'market', idle: 'Mo\'s General Store: if we don\'t have it, you don\'t need it.',
                    trades: [{ give: { wood: 20 }, get: { metal: 12 } }, { give: { metal: 20 }, get: { wood: 15 } }, { give: { metal: 40 }, get: { gem: 8 } }, { give: { gem: 10 }, get: { metal: 30 } }] }
            ]
        },
        ooli: {
            name: 'Ool-Kanar', buildings: ['bHouseA', 'bHouseB', 'bHouseC', 'bHouseRed', 'bShop', 'bTeahouse', 'bTower', 'bHouseWood'],
            paving: { a: '#9a6a62', b: '#8e6058', line: '#6a4038', fleck: '#b07a70' },
            names: ['Ilik', 'Mo-Ra', 'Teeb', 'Ossa', 'Kib', 'Una', 'Zorl', 'Pell', 'Yub', 'Grenna'],
            chatter: ['Welcome, welcome! Have you tried the moss bread? Everyone should try the moss bread.',
                'You are the one from the yellow star? You are so... small. In a nice way!',
                'My cousin says your ships run on Antimatter. My cousin says a lot of things.',
                'The sun never sets here. We have a word for "night", but nobody knows what it means.',
                'I am late for the market. I am always late for the market.',
                'We carved the statue in the plaza for visitors like you. It took four hundred years. Do you like it?',
                'Mind the puddles. They are not puddles.',
                'Trade is good since you came. Very good. Please come more.'],
            houseLines: ['A round little house with a coral roof. Someone inside is humming.', 'A shop. The sign says "OPEN" in seven languages, none of them yours.',
                'The door has a knocker shaped like a single eye. It blinks at you.', 'Through the window, a family of Ooli are eating dinner. They wave.'],
            plaza: { name: 'The First Welcome', lines: ['A fountain in the shape of a one-eyed figure with open arms.', 'The plaque reads: "TO WHOEVER COMES NEXT. YOU ARE WELCOME HERE."'] },
            palace: { name: 'The Great Eye', lines: ['The Great Eye: a jade palace where the Council of the Red Sun meets.', 'Its doors are always open. Inside, a hundred one-eyed councillors argue about moss bread.'] },
            loot: { exotic: 6, titanium: 60, gold: 20 },
            givers: [
                { id: 'kib', name: 'Merchant Kib', look: 'ooliCitizen1', near: 'market', idle: 'Kib\'s Exotic Emporium! Best prices on this side of the red sun!',
                    trades: [{ give: { titanium: 60 }, get: { exotic: 4 } }, { give: { gold: 30 }, get: { exotic: 3 } }, { give: { exotic: 5 }, get: { antimatter: 3 } }] },
                { id: 'teeb', name: 'Teeb', look: 'ooliCitizen3', quests: ['mossbread'], idle: 'Moss bread is the best bread. Do you have bread where you are from?' },
                { id: 'ossa', name: 'Archivist Ossa', look: 'ooliCitizen4', quests: ['firstWelcome', 'greetings'], idle: 'The archive grows. Thank you, traveller.', near: 'plaza' },
                { id: 'zorl', name: 'Captain Zorl', look: 'ooliCitizen5', quests: ['zorlCargo'], idle: 'My ship flies again. The fleet thanks you.' }
            ]
        },
        barnard: {
            name: 'The Silent City', lamp: 'lamp_barnard', buildings: ['rWide', 'rTower', 'rHouse', 'rSmall'],
            paving: { a: '#4a5674', b: '#46526e', line: '#2e3850', fleck: '#5e6a88' },
            names: ['An echo', 'A memory', 'A flicker', 'A whisper', 'A shade'],
            chatter: ['...we are still here... we were always here...', '...do you remember the music? there used to be music...',
                '...the star grew dim, and we grew quiet...', '...the Watcher keeps us. the Watcher keeps everything...',
                '...you are very bright. it hurts a little. it is nice...', '...walk softly. the city is sleeping...'],
            houseLines: ['An overgrown ruin. Frost has grown over everything, like a blanket.', 'A tower, half-swallowed by ice. Something inside glows, very faintly.',
                'The door is gone. Inside, a table is still set for dinner, frozen solid.'],
            plaza: { name: 'The Empty Square', lines: ['A great fountain, frozen mid-splash, a thousand years ago.', 'Around its rim, carved names. The Watcher\'s is the last.'] },
            palace: { name: 'The Hall of Echoes', lines: ['A vast hall, roof fallen in, full of frozen light.', 'If you stand very still, you can hear a thousand voices, very faintly, still talking.'] },
            loot: { exotic: 10, ice: 60, meteorite: 20 },
            givers: [
                { id: 'dancer', name: 'A dancer', look: 'barnardCitizen2', quests: ['musicBox'], idle: '...we dance again... slowly... in the cold...' },
                { id: 'mason', name: 'A mason', look: 'barnardCitizen3', quests: ['fountainIce'], idle: '...the fountain flows... in our memory...', near: 'plaza' }
            ]
        },
        sirius: {
            name: 'Brightspire', lamp: 'lamp_sirius', buildings: ['bIgloo', 'bIglooSmall', 'bIglooBrick', 'bTower', 'bTeahouse', 'bHut'],
            paving: { a: '#e8dcb8', b: '#e0d4ae', line: '#b8a878', fleck: '#f8f0d8' },
            names: ['Spark', 'Cinder', 'Glow', 'Flicker', 'Blaze', 'Ash', 'Wick', 'Kindle'],
            chatter: ['Two suns! Two sunrises! Two breakfasts! You should live here.', 'Is it true you are mostly made of water? That sounds dreadful.',
                'Stand closer, you look cold. Everyone from outside looks cold.', 'We build in white so the suns have something to shine on.',
                'Ember talks about you all the time. ALL the time.', 'Careful, the pavement is warm. Well. Hot. It\'s hot.',
                'My grandmother was a supernova. Long story.'],
            houseLines: ['A gleaming white dome, warm to the touch.', 'A tall white tower. Light pours out of every window.',
                'A sign on the door: "PLEASE KNOCK. DO NOT TOUCH. WE ARE ON FIRE."'],
            plaza: { name: 'The Twin Sun Fountain', lines: ['A fountain of liquid light, splashing gold.', 'Ember\'s people say that if you make a wish here, both suns hear it.'] },
            palace: { name: 'The Spire of Dawn', lines: ['The tallest tower in Brightspire, built to catch both sunrises.', 'At the top, they say, it is never dark. Not even for a moment.'] },
            loot: { exotic: 12, meteorite: 30, plasma: 15 },
            givers: [
                { id: 'sparkKid', name: 'Spark', look: 'siriusCitizen1', quests: ['emberPet'], idle: 'Flicker says hello. Well, Flicker says "fwoosh". It means hello.' },
                { id: 'cinder', name: 'Cinder, the lamplighter', look: 'siriusCitizen2', quests: ['cinderLamps'], idle: 'Every lamp lit. Every one!', near: 'plaza' },
                { id: 'wick', name: 'Wick\'s Wares', look: 'siriusCitizen3', near: 'market', idle: 'Wick\'s Wares! Hot deals! Literally!',
                    trades: [{ give: { meteorite: 30 }, get: { exotic: 5 } }, { give: { plasma: 20 }, get: { antimatter: 4 } }, { give: { exotic: 6 }, get: { plasma: 25 } }] }
            ]
        }
    };
}(SC));
