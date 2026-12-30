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
            chatter: ['You\'re Gus\'s heir? He was a funny one. Always looking up. Walked into the harbour twice.', 'Rockets! At Gus\'s farm! I said to my sister, whatever next. And she said, two rockets.', 'Lovely weather for it. For what? Don\'t push me.', 'Try the pies at the tea room. Don\'t try the soup. We\'ve lost good people to the soup.', 'Bram\'s the best blacksmith for fifty miles. He\'s the only blacksmith for fifty miles. He\'s still a bit smug about it.', 'My boy wants to be an astronaut now. He wanted to be a dentist. I\'d told EVERYONE he was going to be a dentist.', 'Is it true you used to work in an office? You poor thing. Did they feed you?', 'I don\'t gossip. But if I did, you\'d want to sit down.', 'There\'s no smugglers\' tunnel under the west quay. My uncle told me that. He\'s the one who doesn\'t smuggle.', 'Fore Street\'s murder on the knees. Take the steps instead: they finish you off quicker.', 'The bus goes from the top of the village. When it feels like it. It\'s had a hard life.', 'Tide\'s coming in. Or going out. I\'ve lived here sixty years and I\'ve never liked to ask.'],
            houseLines: ['A cottage with roses round the door.', 'Somebody is baking. It smells wonderful.', 'A dog barks at you from inside, then wags its tail.',
                'The tea house. A sign says "PIES - TEA - GOSSIP".', 'Through the window: a kitchen table covered in jigsaw pieces.'],
            plaza: { name: 'The village green', lines: ['The village green, with a fountain someone built for the old king\'s jubilee.', 'Carved into the rim, smaller: "GUS WOZ ERE".'] },
            palace: { name: 'Hartley Hall', lines: ['Hartley Hall: the village hall, the library and the polling station, all in one creaky old building.', 'A notice on the door: "SPACE CLUB - THURSDAYS - ALL WELCOME".'] },
            loot: { metal: 25, wood: 25, gem: 6 },
            givers: [
                { id: 'tom', name: 'Farmer Tom', look: 'villager1', quests: ['firewood', 'fence', 'marrow'], before: 'Morning. Or afternoon. I go by the cows, and they\'re not speaking to me.', idle: 'The cows have got Sundays off now. And a pension. I haven\'t got a pension.' },
                { id: 'pip', name: 'Pip', look: 'child', quests: ['biscuit', 'cats'], before: 'I\'m going to be an astronaut. Or a cat. I haven\'t decided.', idle: 'Biscuit sleeps on my bed now. He snores in CAT!', near: 'plaza' },
                { id: 'bram', name: 'Bram the blacksmith', look: 'villager2', quests: ['ore', 'pickaxe'], before: 'Busy.', idle: 'How\'s Susan?' },
                { id: 'okafor', name: 'Mrs. Okafor', look: 'villager4', quests: ['stargazer', 'postcard', 'overdue'], idle: 'The space club meets on Thursdays. We\'ve launched a hamster\'s hat. The hamster is thrilled; he hated that hat.', near: 'plaza' },
                { id: 'ned', name: 'Old Ned', look: 'elder', quests: ['gusStory'], idle: 'Gus used to say the stars owed him money. So did he. So did everybody, come to think of it.' },
                { id: 'mo', name: 'Mo, the General Store', look: 'villager3', quests: ['queue'], near: 'market', idle: 'Mo\'s General Store! If we don\'t have it, you don\'t need it. If you do need it, that\'s a you problem.',
                    trades: [{ give: { wood: 20 }, get: { metal: 12 } }, { give: { metal: 20 }, get: { wood: 15 } }, { give: { metal: 40 }, get: { gem: 8 } }, { give: { gem: 10 }, get: { metal: 30 } }] }
            ]
        },
        ooli: {
            name: 'Ool-Kanar', buildings: ['bHouseA', 'bHouseB', 'bHouseC', 'bHouseRed', 'bShop', 'bTeahouse', 'bTower', 'bHouseWood'],
            paving: { a: '#9a6a62', b: '#8e6058', line: '#6a4038', fleck: '#b07a70' },
            names: ['Ilik', 'Mo-Ra', 'Teeb', 'Ossa', 'Kib', 'Una', 'Zorl', 'Pell', 'Yub', 'Grenna'],
            chatter: ['Welcome, welcome! Have you tried the moss bread? You have not? Everyone! THEY HAVE NOT TRIED THE MOSS BREAD!', 'You are from the yellow star? You are so small! And you have a SPARE eye! How practical!', 'My cousin says your ships run on Antimatter. My cousin also says he is a doctor. He has a hat.', 'The sun never sets here. We have a word for \'night\'. We think it is a kind of soup.', 'I am late for the market. I have been late since I was born. My mother still mentions it.', 'We carved the statue in the plaza for visitors like you. It took four hundred years. Do you like it? Say you like it.', 'Mind the puddles. They are not puddles. That one is my aunt.', 'Trade is good since you came! Before, we sold things only to ourselves. The profits were confusing.'],
            houseLines: ['A round little house with a coral roof. Someone inside is humming.', 'A shop. The sign says "OPEN" in seven languages, none of them yours.',
                'The door has a knocker shaped like a single eye. It blinks at you.', 'Through the window, a family of Ooli are eating dinner. They wave.'],
            plaza: { name: 'The First Welcome', lines: ['A fountain in the shape of a one-eyed figure with open arms.', 'The plaque reads: "TO WHOEVER COMES NEXT. YOU ARE WELCOME HERE."'] },
            palace: { name: 'The Great Eye', lines: ['The Great Eye: a jade palace where the Council of the Red Sun meets.', 'Its doors are always open. Inside, a hundred one-eyed councillors argue about moss bread.'] },
            loot: { exotic: 6, titanium: 60, gold: 20 },
            givers: [
                { id: 'kib', name: 'Merchant Kib', look: 'ooliCitizen1', near: 'market', idle: 'Kib\'s Exotic Emporium! Best prices this side of the red sun! Do not ask about the other side! They are cheaper!',
                    trades: [{ give: { titanium: 60 }, get: { exotic: 4 } }, { give: { gold: 30 }, get: { exotic: 3 } }, { give: { exotic: 5 }, get: { antimatter: 3 } }] },
                { id: 'teeb', name: 'Teeb', look: 'ooliCitizen3', quests: ['mossbread', 'smalltalk'], idle: 'Mustn\'t grumble! MUSTN\'T GRUMBLE! I say it to everyone! They are very worried about me!' },
                { id: 'ossa', name: 'Archivist Ossa', look: 'ooliCitizen4', quests: ['firstWelcome', 'greetings'], idle: 'The archive grows. I have written you down as "nice, damp".', near: 'plaza' },
                { id: 'zorl', name: 'Captain Zorl', look: 'ooliCitizen5', quests: ['zorlCargo'], idle: 'My ship flies again! I have hit only one moon! It was a DIFFERENT moon!' }
            ]
        },
        barnard: {
            name: 'The Silent City', lamp: 'lamp_barnard', buildings: ['rWide', 'rTower', 'rHouse', 'rSmall'],
            paving: { a: '#4a5674', b: '#46526e', line: '#2e3850', fleck: '#5e6a88' },
            names: ['An echo', 'A memory', 'A flicker', 'A whisper', 'A shade'],
            chatter: ['...we are still here. We were always here. It is quite a small city...', '...do you remember the music? There used to be music. And a man who talked through it...', '...the star grew dim, and we grew quiet. Except Aldous. Nothing works on Aldous...', '...the Watcher keeps us. The Watcher keeps everything. You should see the cupboard...', '...you are very bright. It hurts a little. It is nice. Do not stop...', '...walk softly. The city is sleeping. It gets terribly cross if you wake it...'],
            houseLines: ['An overgrown ruin. Frost has grown over everything, like a blanket.', 'A tower, half-swallowed by ice. Something inside glows, very faintly.',
                'The door is gone. Inside, a table is still set for dinner, frozen solid.'],
            plaza: { name: 'The Empty Square', lines: ['A great fountain, frozen mid-splash, a thousand years ago.', 'Around its rim, carved names. The Watcher\'s is the last.'] },
            palace: { name: 'The Hall of Echoes', lines: ['A vast hall, roof fallen in, full of frozen light.', 'If you stand very still, you can hear a thousand voices, very faintly, still talking.'] },
            loot: { exotic: 10, ice: 60, meteorite: 20 },
            givers: [
                { id: 'dancer', name: 'A dancer', look: 'barnardCitizen2', quests: ['musicBox'], idle: '...we dance again. Slowly. Aldous is counting out loud...' },
                { id: 'mason', name: 'A mason', look: 'barnardCitizen3', quests: ['fountainIce'], idle: '...the fountain flows. It is very relaxing. I now need the lavatory. I have not needed it for a thousand years...', near: 'plaza' }
            ]
        },
        sirius: {
            name: 'Brightspire', lamp: 'lamp_sirius', buildings: ['bIgloo', 'bIglooSmall', 'bIglooBrick', 'bTower', 'bTeahouse', 'bHut'],
            paving: { a: '#e8dcb8', b: '#e0d4ae', line: '#b8a878', fleck: '#f8f0d8' },
            names: ['Spark', 'Cinder', 'Glow', 'Flicker', 'Blaze', 'Ash', 'Wick', 'Kindle'],
            chatter: ['Two suns! Two sunrises! Two breakfasts! You should live here!', 'Is it true you\'re mostly WATER? How do you not just... fall down?', 'Stand closer, you look cold! Not that close! Your sleeve! YOUR SLEEVE!', 'We build in white so that we can see where we\'ve been standing.', 'Ember talks about you ALL the time. We\'ve asked her to have a different topic on Thursdays.', 'Careful, the pavement\'s warm. Well: hot. Well: that\'s lava. That\'s my mistake.', 'My grandmother was a supernova. You couldn\'t take her anywhere twice.'],
            houseLines: ['A gleaming white dome, warm to the touch.', 'A tall white tower. Light pours out of every window.',
                'A sign on the door: "PLEASE KNOCK. DO NOT TOUCH. WE ARE ON FIRE."'],
            plaza: { name: 'The Twin Sun Fountain', lines: ['A fountain of liquid light, splashing gold.', 'Ember\'s people say that if you make a wish here, both suns hear it.'] },
            palace: { name: 'The Spire of Dawn', lines: ['The tallest tower in Brightspire, built to catch both sunrises.', 'At the top, they say, it is never dark. Not even for a moment.'] },
            loot: { exotic: 12, meteorite: 30, plasma: 15 },
            givers: [
                { id: 'sparkKid', name: 'Spark', look: 'siriusCitizen1', quests: ['emberPet'], idle: 'Flicker says "fwoosh"! It means hello! Or it means the curtains! Is it the curtains?' },
                { id: 'cinder', name: 'Cinder, the lamplighter', look: 'siriusCitizen2', quests: ['cinderLamps'], idle: 'Every lamp lit! Every one! I assume!', near: 'plaza' },
                { id: 'wick', name: 'Wick\'s Wares', look: 'siriusCitizen3', near: 'market', idle: 'Wick\'s Wares! Hot deals! Use the tongs!',
                    trades: [{ give: { meteorite: 30 }, get: { exotic: 5 } }, { give: { plasma: 20 }, get: { antimatter: 4 } }, { give: { exotic: 6 }, get: { plasma: 25 } }] }
            ]
        }
    };
}(SC));
