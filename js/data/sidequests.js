/*
 * Side quests: optional jobs for the people you meet, for while your machines
 * tick away. Givers stand still with a gold "?" over them; once you've done
 * the job, a green tick shows where to hand it in.
 *
 *   type 'deliver': bring them resources (cost), which they take
 *   type 'fetch':   find a lost thing (item: { map, sprite, name }) and bring it back.
 *                   It appears somewhere out in the world once you accept
 *   type 'find':    discover a landmark (landmark: its id, on map)
 *   type 'talk':    take a message to someone (target: their npc id), then come back
 *
 *   requires: { quest: main quest index reached, flag, visited: map id }
 *   reward:   resources; rewardFlag: a lasting perk (see SC.perk); xp
 *   intro / reminder / thanks: what the giver says
 */
(function (SC) {
    'use strict';

    SC.data.sideQuests = {
        /* ---------- Hartley, the village on Earth ---------- */
        firewood: { title: 'Firewood for Tom', type: 'deliver', cost: { wood: 20 }, requires: { quest: 2 },
            intro: ['You\'re the one who took over Gus\'s farm? Good to meet you.', 'Gus always kept me in firewood. Could you spare 20 Wood before the cold sets in?'],
            reminder: '20 Wood, when you have it. No rush. Well, a bit of a rush. It\'s cold.',
            thanks: ['Ah, that\'s grand. Here, take some Metal for your trouble. Found it ploughing.'], reward: { metal: 30 }, xp: 8 },
        fence: { title: 'Mending fences', type: 'deliver', cost: { wood: 40, metal: 20 }, requires: { quest: 3 }, after: 'firewood',
            intro: ['Something\'s been knocking my fences down. I blame your rockets. Well, I will once you have rockets.', 'Bring me 40 Wood and 20 Metal and I\'ll mend them.'],
            reminder: '40 Wood and 20 Metal for the fences, if you please.',
            thanks: ['Good as new. Have these Gems: my grandmother found them in the well, and I\'ve no use for shiny things.'], reward: { gem: 20 }, xp: 12 },
        biscuit: { title: 'Where\'s Biscuit?', type: 'fetch', requires: { quest: 1 },
            item: { map: 'earth', sprite: 'questCat', name: 'Biscuit the cat', at: [28, 81] },
            intro: ['Have you seen Biscuit? My cat? He\'s orange and round and he\'s been gone since yesterday!', 'He likes watching the gulls, up on the west cliff. I\'m not allowed that high on my own. Please find him!'],
            reminder: 'Biscuit is orange and round. He goes up on the west cliff to watch the gulls. Take the steps from the west quay!',
            thanks: ['BISCUIT! You found him! He smells of fish.', 'I drew you a picture of a rocket. And some Gems I found. Biscuit says thank you too.'], reward: { gem: 12 }, xp: 10 },
        ore: { title: 'Fuel for the forge', type: 'deliver', cost: { metal: 30 }, requires: { quest: 2 },
            intro: ['Bram. Blacksmith. You\'re Gus\'s heir.', 'My forge is hungry and the old mine\'s dried up. 30 Metal and I\'ll make it worth your while.'],
            reminder: '30 Metal. The forge is waiting.',
            thanks: ['Good iron. Here, take some timber off my hands, it\'s cluttering the yard.'], reward: { wood: 40 }, xp: 8 },
        pickaxe: { title: 'A proper pickaxe', type: 'deliver', cost: { metal: 60, gem: 20 }, requires: { quest: 4 }, after: 'ore',
            intro: ['That pickaxe of yours is a disgrace. Gus\'s, was it? He never sharpened it once.', 'Bring me 60 Metal and 20 Gems and I\'ll make you a real one.'],
            reminder: '60 Metal and 20 Gems for the new pickaxe.',
            thanks: ['There. Balanced, sharp, gem-tipped. You\'ll harvest a good deal faster with that.'], rewardFlag: 'betterPick', rewardText: 'A gem-tipped pickaxe: harvest 25% faster', xp: 15 },
        stargazer: { title: 'Gus\'s telescope', type: 'find', landmark: 'telescope', map: 'earth', requires: { quest: 2 },
            intro: ['You must be Gus\'s great-niece, or nephew, or... anyway. I\'m Mrs. Okafor. I teach at the school.', 'Gus used to bring the children out to look through his telescope. It\'s still up on Telescope Hill, by the lake, if the wind hasn\'t had it. Would you go and see?'],
            reminder: 'Telescope Hill: over the bridge, then north-east at the crossroads.',
            thanks: ['It\'s still there! I\'ll bring the class out on Friday.', 'Here, the children collected these for "the space person". That\'s you.'], reward: { gem: 20 }, xp: 12 },
        postcard: { title: 'A postcard for Iris', type: 'talk', target: 'ada', requires: { quest: 3 },
            targetLines: ['A postcard? For me? From... Mrs. Okafor\'s class?', '"Dear Foreman Iris, please take us to space. Love, Class 3." That\'s... oh, that\'s nice. Tell them maybe one day.'],
            intro: ['Could you give this to your foreman? The children wrote her a postcard.'],
            reminder: 'The postcard is for Foreman Iris, back at the farm.',
            thanks: ['She liked it? Oh, they\'ll be thrilled. Here, a little something from the school fund.'], reward: { metal: 25, wood: 25 }, xp: 10 },
        gusStory: { title: 'The old well', type: 'find', landmark: 'well', map: 'earth', requires: { quest: 1 },
            intro: ['Gus and Mabel. Courted at the old crossroads well, they did, halfway between his farm and her house. Sixty years ago.', 'Go and see it. Every farm needs to know where its water comes from.'],
            reminder: 'The well\'s at the crossroads, over the bridge. Stone, round, can\'t miss it.',
            thanks: ['You found it. Did you see the carving? G and M. He never stopped missing her.', 'Here. He left this with me for whoever came next.'], reward: { gem: 10, metal: 20 }, xp: 10 },

        /* ---------- Mars Colony One ---------- */
        heaters: { title: 'Warm potatoes', type: 'deliver', cost: { methane: 40 }, requires: { visited: 'mars' },
            intro: ['The greenhouse heaters are running on fumes. Literally.', 'If you could spare 40 Methane, the potatoes would thank you. I would thank you. The potatoes would mostly just grow.'],
            reminder: '40 Methane for the greenhouse heaters.',
            thanks: ['Toasty! Have some Titanium: we dug it out making the foundations.'], reward: { titanium: 30 }, xp: 15 },
        roverPart: { title: 'A missing part', type: 'fetch', requires: { visited: 'mars' },
            item: { map: 'mars', sprite: 'questGear', name: 'a rover gear' },
            intro: ['Our rover dropped a gear somewhere out in the dust. Without it, no deliveries. Without deliveries, no coffee.', 'Could you find it? It\'s shiny. Unlike everything else here.'],
            reminder: 'A shiny gear, somewhere out in the red dust.',
            thanks: ['THE GEAR. Coffee is saved. Here, Silicon, we have loads.'], reward: { silicon: 30 }, xp: 15 },

        /* ---------- Ool-Kanar, Proxima b ---------- */
        mossbread: { title: 'Lost lunch', type: 'fetch', requires: { visited: 'proxima' },
            item: { map: 'proxima', sprite: 'questBread', name: 'Teeb\'s moss bread' },
            intro: ['I dropped my moss bread on the way back from the crystal fields and now I am HUNGRY.', 'Please find it! It is green and fluffy. Well, it was fluffy.'],
            reminder: 'My moss bread! Out past the city, by the green crystals!',
            thanks: ['MY BREAD! Still mostly fluffy. Here, take some shiny stones, I have lots.'], reward: { exotic: 8 }, xp: 15 },
        firstWelcome: { title: 'The First Welcome', type: 'find', landmark: 'plaza', map: 'proxima', requires: { visited: 'proxima' },
            intro: ['I am Ossa, keeper of the archive. Every visitor must see the First Welcome. It is tradition.', 'Find the fountain in the great plaza and read what it says.'],
            reminder: 'The fountain in the great plaza. Read the plaque.',
            thanks: ['Now you are truly welcome. Take this, for the archive thanks you.'], reward: { exotic: 6, gold: 20 }, xp: 15 },
        greetings: { title: 'Greetings to the Watcher', type: 'talk', target: 'watcher', requires: { visited: 'proxima', quest: 38 }, after: 'firstWelcome',
            targetLines: ['...greetings? from the People of the Red Sun? ...it has been so long since anyone sent greetings...', '...tell them... the Watcher remembers them. tell them thank you...'],
            intro: ['The old archives speak of a Watcher on the dim star. If you go there, carry our greetings?'],
            reminder: 'Carry our greetings to the Watcher on Barnard\'s World.',
            thanks: ['The Watcher remembers us! The archive will sing of this. Take these, with our gratitude.'], reward: { exotic: 20, antimatter: 5 }, xp: 25 },
        zorlCargo: { title: 'Zorl\'s cargo', type: 'deliver', cost: { titanium: 150, silicon: 80 }, requires: { visited: 'proxima' },
            intro: ['Captain Zorl, merchant fleet. My ship needs a new hull and nobody on this world makes good Titanium.', '150 Titanium and 80 Silicon. I pay in Antimatter.'],
            reminder: '150 Titanium and 80 Silicon. Antimatter on delivery.',
            thanks: ['Fine metal, little one. As promised.'], reward: { antimatter: 15 }, xp: 20 },

        /* ---------- The Silent City, Barnard's World ---------- */
        musicBox: { title: 'The music box', type: 'fetch', requires: { visited: 'barnard' },
            item: { map: 'barnard', sprite: 'questMusicBox', name: 'a frozen music box' },
            intro: ['...there was a music box... it played the song we danced to... before the cold...', '...it is out in the ice, beyond the city... will you find it?...'],
            reminder: '...the music box... out in the ice...',
            thanks: ['...oh... oh, the song... we remember now...', '...take these... we have no more use for them... only the song...'], reward: { exotic: 12, ice: 50 }, xp: 20 },
        fountainIce: { title: 'The frozen fountain', type: 'deliver', cost: { ice: 80 }, requires: { visited: 'barnard' },
            intro: ['...the fountain in the square... it froze mid-splash, long ago...', '...bring ice, and we will carve it into water again. 80 Ice...'],
            reminder: '...80 Ice, for the fountain...',
            thanks: ['...it flows... in our memory, it flows...'], reward: { exotic: 10, meteorite: 20 }, xp: 18 },

        /* ---------- Brightspire, Sirius Prime ---------- */
        emberPet: { title: 'A runaway spark', type: 'fetch', requires: { visited: 'sirius' },
            item: { map: 'sirius', sprite: 'questEmber', name: 'Flicker the spark' },
            intro: ['My pet spark, Flicker, ran off! Sparks love to roll about in the crystal fields.', 'Please bring Flicker home before something catches fire. Something else, I mean.'],
            reminder: 'Flicker is a little flame, out in the crystal fields!',
            thanks: ['FLICKER! Bad spark! Good spark. Thank you!', 'Here, some Plasma. Flicker made it. Don\'t ask how.'], reward: { plasma: 25 }, xp: 20 },
        cinderLamps: { title: 'Lamps for Brightspire', type: 'deliver', cost: { plasma: 30 }, requires: { visited: 'sirius' },
            intro: ['Brightspire\'s street lamps are running low. Very embarrassing, for a city of fire people.', 'Could you spare 30 Plasma?'],
            reminder: '30 Plasma for the street lamps.',
            thanks: ['Brightspire shines again! Take this Meteorite, we use it for doorstops.'], reward: { meteorite: 40, exotic: 6 }, xp: 18 }
    };

    // Lasting perks from side quests
    SC.data.perks = {
        betterPick: { harvestSpeed: 1.25 }
    };
}(SC));
