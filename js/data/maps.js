/*
 * Map recipes. world/maps.js turns each into tiles and node positions.
 *   generator: 'island' (land surrounded by water) or 'planet' (ground floating in space)
 *   seed:      fixed so the same map is generated every time
 *   nodes:     what to scatter, how many, and where (region(x, y, W, H) -> bool)
 *   clearing:  area around the base kept free of nodes, centred on base
 *   features:  extras such as the dirt plaza and the path east
 *   npc:       the person who lives there: { x, y, id, name, look, intro, unlocks, idle }
 *              intro is said the first time you talk to them, and unlocks their buildings
 *   lander:    where the rocket sets down (tile coordinates); you arrive next to it
 *   travel:    { fuel or cost, research, flag } what flying there costs, and the research
 *              (or story flag) that puts it on the map. Places only appear once they can be reached.
 *   npcs:      several people instead of one (same fields as npc; faction: their faction id)
 *   look:      how a planet is drawn: ground texture, sky colour, dust colour,
 *              stars, a planet or the Sun in the sky (body), crater count,
 *              blob layout, or a rectangular station deck (rect)
 */
(function (SC) {
    'use strict';

    SC.data.maps = {
        // The prologue: a dingy apartment, the station, and the office where it all started
        // (and ended). Furniture is fixed props: 'task' (part of the prologue),
        // 'flavour' (something to say) or 'deco'.
        apartment: {
            name: 'Flat 4B, Grey Street', generator: 'room', W: 14, H: 10, seed: 2,
            spawn: { x: 1, y: 3 },
            // A dingy morning: dim, a cold light from the window, the lamp and the TV
            look: { room: true, floor: 'wood', wall: 'wallpaper', sky: '#14141e', dust: 'none', dim: 0.32,
                lights: [{ x: 12.5, y: 6.6, r: 3.5, color: 'rgba(255,200,120,A)', a: 0.55 }, { x: 9.5, y: 4.2, r: 2.6, color: 'rgba(120,170,255,A)', a: 0.45, flicker: true },
                    { x: 3.5, y: 2.6, r: 1.6, color: 'rgba(255,90,80,A)', a: 0.35, flag: 'aAlarm', off: true }],
                shaft: { x: 9, w: 2, color: 'rgba(170,200,255,A)', a: 0.16 } },
            nodes: [],
            props: [
                { x: 4, y: 1, kind: 'flavour', sprite: 'calendar', label: 'Read', lines: ['MONDAY. Circled in red: "RENT DUE".', 'Every Monday is circled in red. So is one Thursday, with "LEAVE EARLY??" next to it. You didn\'t.'] },
                { x: 6, y: 1, kind: 'flavour', sprite: 'nPicture', label: 'Look', lines: ['A faded photo of you, aged eight, and Great-Uncle Gus, squinting through his old telescope at the night sky.', 'You haven\'t called him in years.'] },
                { x: 9, y: 1, footprint: [2, 1], kind: 'flavour', sprite: 'windowRain', label: 'Look outside', lines: ['Rain. Grey buildings. A grey pigeon on a grey ledge, eating something grey.', 'Somewhere above the clouds there\'s a sky. You haven\'t seen it in weeks.'] },
                { x: 1, y: 3, footprint: [1, 2], kind: 'flavour', id: 'bed', sprite: 'bedBlue', label: 'Look', lines: ['Your bed. Lumpy, creaky, and the only thing in this flat that has ever hugged you.', 'No. Monday waits for no one.'] },
                { x: 2, y: 2, kind: 'task', id: 'alarm', sprite: 'alarm', label: 'Turn off alarm', doneFlag: 'aAlarm', doneSprite: 'alarmOff' },
                { x: 4, y: 2, kind: 'flavour', sprite: 'nBookshelf', label: 'Look', lines: ['Books you mean to read one day. "Rocketry for Beginners" is on top. Its spine has never been cracked.'] },
                { x: 7, y: 2, kind: 'flavour', sprite: 'fridge', label: 'Open', lines: ['Half a lemon, a jar of mustard, and a light that comes on as if it\'s proud of them.', 'Breakfast of champions.'] },
                { x: 8, y: 2, footprint: [2, 1], kind: 'task', id: 'dishes', sprite: 'sink', label: 'Wash up', doneFlag: 'aDishes', doneSprite: 'sinkClean' },
                { x: 12, y: 2, kind: 'task', id: 'plant', sprite: 'plantSad', label: 'Water plant', doneFlag: 'aPlant', doneSprite: 'nPlant' },
                { x: 1, y: 6, kind: 'deco', sprite: 'nRadiator' },
                { x: 9, y: 7, footprint: [3, 3], kind: 'rug', sprite: 'rugWorn' },
                { x: 9, y: 4, footprint: [2, 1], kind: 'flavour', sprite: 'tv', label: 'Watch', lines: ['The morning news: "...and tonight\'s launch of the first private rocket to the Moon has been CANCELLED due to budget cuts..."', 'You switch it off.'] },
                { x: 9, y: 7, footprint: [2, 1], kind: 'deco', sprite: 'sofa' },
                { x: 12, y: 5, kind: 'task', id: 'fish', sprite: 'fishbowl', label: 'Feed fish' },
                { x: 12, y: 7, kind: 'deco', sprite: 'lamp' },
                { x: 5, y: 6, kind: 'deco', sprite: 'nTable' },
                { x: 4, y: 6, kind: 'deco', sprite: 'nChair' },
                { x: 6, y: 8, kind: 'rug', sprite: 'doormat' },
                // Once read, the letter goes in your pocket (hideFlag removes it from the floor)
                { x: 6, y: 8, kind: 'task', id: 'letter', sprite: 'letter', label: 'Read letter', hideFlag: 'aLetter' },
                { x: 6, y: 9, kind: 'task', id: 'aptDoor', sprite: 'nDoor', label: 'Leave' }
            ]
        },
        station: {
            name: 'Grey Street Station', generator: 'room', W: 22, H: 12, seed: 3, tracks: [9, 10],
            spawn: { x: 2, y: 6 },
            look: { room: true, floor: 'platform', wall: 'tiles', sky: '#14141e', dust: 'none', dim: 0.12,
                lights: [{ x: 5, y: 3, r: 4, color: 'rgba(255,240,200,A)', a: 0.3 }, { x: 11, y: 3, r: 4, color: 'rgba(255,240,200,A)', a: 0.3 }, { x: 17, y: 3, r: 4, color: 'rgba(255,240,200,A)', a: 0.3 }] },
            nodes: [],
            props: [
                { x: 4, y: 1, kind: 'flavour', sprite: 'rocketPoster', label: 'Read', lines: ['A faded poster of a rocket climbing into a starry sky.', '"THE FUTURE IS UP THERE." Someone has scribbled underneath: "not for us lol".'] },
                { x: 11, y: 1, kind: 'flavour', sprite: 'clock', label: 'Look', lines: ['8:14. It\'s been 8:14 for a while. The clock is on strike. It\'s the only thing here that is on time.'] },
                { x: 16, y: 1, footprint: [2, 1], kind: 'flavour', sprite: 'timetable', label: 'Read', lines: ['DEPARTURES: 8:15 Business District (on time, apparently). 8:30 Business District (cancelled). 8:45 The Countryside (who goes there?)'] },
                { x: 2, y: 3, kind: 'task', id: 'ticket', sprite: 'ticketMachine', label: 'Buy ticket' },
                { x: 8, y: 4, footprint: [2, 1], kind: 'flavour', sprite: 'bench', label: 'Look', lines: ['A bench. Someone has carved "GET OUT WHILE YOU CAN" into it. Someone else has carved "seconded".'] },
                { x: 14, y: 4, footprint: [2, 1], kind: 'deco', sprite: 'bench' },
                { x: 12, y: 7, kind: 'flavour', sprite: 'pigeon', label: 'Look', lines: ['A pigeon. It looks at you, then at your briefcase, then at you. It has a nicer coat than you do.'] },
                { x: 6, y: 10, footprint: [10, 2], kind: 'task', id: 'train', sprite: 'train', label: 'Board the train' }
            ],
            npc: { x: 18, y: 5, id: 'busker', name: 'Busker', look: 'busker',
                idle: 'He\'s playing an old song about flying to the Moon. You drop a coin in his hat. He winks.' }
        },
        office: {
            name: 'Monday Corp, Floor 12', generator: 'room', W: 18, H: 13, seed: 1,
            spawn: { x: 4, y: 6 },
            look: { room: true, floor: 'carpet', wall: 'office', sky: '#14141e', dust: 'none', dim: 0.18,
                lights: [{ x: 4.5, y: 5, r: 2.2, color: 'rgba(120,190,255,A)', a: 0.4 }, { x: 6, y: 4, r: 5, color: 'rgba(255,245,220,A)', a: 0.25 }, { x: 13, y: 8, r: 5, color: 'rgba(255,245,220,A)', a: 0.25 }] },
            nodes: [],
            props: [
                { x: 4, y: 1, footprint: [2, 1], kind: 'task', id: 'window', sprite: 'window', label: 'Look outside' },
                { x: 11, y: 1, footprint: [2, 1], kind: 'deco', sprite: 'window' },
                { x: 8, y: 1, kind: 'flavour', sprite: 'clock', label: 'Look', lines: ['7:43 PM. The clock has said 7:43 PM for about three years.'] },
                { x: 15, y: 1, kind: 'flavour', sprite: 'poster', label: 'Read', lines: ['A poster of a kitten hanging from a branch. "HANG IN THERE."', 'You have been hanging in there for six years. So has the kitten. It must be a cat by now. Nobody has checked.'] },
                { x: 3, y: 5, footprint: [2, 1], kind: 'task', id: 'computer', sprite: 'deskMine', label: 'Check email' },
                { x: 8, y: 5, footprint: [2, 1], kind: 'flavour', sprite: 'desk', label: 'Look', lines: ['Dave\'s desk. A mug that says "World\'s Okayest Employee". He bought it himself. He had to appeal.'] },
                { x: 3, y: 9, footprint: [2, 1], kind: 'flavour', sprite: 'desk', label: 'Look', lines: ['An empty desk. Its owner quit last month to "find themselves". Lucky.'] },
                { x: 8, y: 9, footprint: [2, 1], kind: 'flavour', sprite: 'desk', label: 'Look', lines: ['A sticky note on the monitor: "Synergise the deliverables!!!" A second one, in the same handwriting: "what does this mean".'] },
                { x: 12, y: 6, footprint: [2, 1], kind: 'deco', sprite: 'deskOn' },
                { x: 15, y: 2, kind: 'task', id: 'coffee', sprite: 'coffee', label: 'Make coffee' },
                { x: 1, y: 6, kind: 'task', id: 'printer', sprite: 'printer', label: 'Use printer' },
                { x: 1, y: 9, kind: 'task', id: 'cabinet', sprite: 'cabinet', label: 'File report' },
                { x: 9, y: 6, kind: 'deco', sprite: 'officeChair' },
                { x: 4, y: 10, kind: 'deco', sprite: 'officeChair' },
                { x: 9, y: 10, kind: 'deco', sprite: 'officeChair' },
                { x: 12, y: 7, kind: 'deco', sprite: 'officeChair' },
                { x: 16, y: 6, kind: 'flavour', sprite: 'cooler', label: 'Drink', lines: ['You drink a paper cup of water. It\'s the best thing that will happen to you before lunch.'] },
                { x: 1, y: 2, kind: 'deco', sprite: 'nPlant' },
                { x: 16, y: 11, kind: 'deco', sprite: 'nPlant' },
                { x: 16, y: 9, kind: 'deco', sprite: 'nBookshelf' },
                { x: 8, y: 12, footprint: [2, 1], kind: 'task', id: 'door', sprite: 'door', label: 'Leave' }
            ],
            npc: { x: 14, y: 7, id: 'adaOffice', name: 'Iris', look: 'irisOffice' }
        },
        // The Rocket & Anchor, on the harbour front in Hartley
        pub: {
            name: 'The Rocket & Anchor', generator: 'room', W: 18, H: 11, seed: 4,
            spawn: { x: 9, y: 9 },
            look: { room: true, floor: 'wood', wall: 'pub', sky: '#14141e', dust: 'none', dim: 0.24,
                lights: [{ x: 4.5, y: 3.5, r: 4.6, color: 'rgba(255,150,70,A)', a: 0.6, flicker: true }, { x: 13, y: 3, r: 4.4, color: 'rgba(255,214,130,A)', a: 0.45 }, { x: 5, y: 7.5, r: 2.6, color: 'rgba(255,200,110,A)', a: 0.45 },
                    { x: 10, y: 7, r: 2.6, color: 'rgba(255,200,110,A)', a: 0.45 }, { x: 14.5, y: 8, r: 2.8, color: 'rgba(255,200,110,A)', a: 0.45 }] },
            nodes: [],
            props: [
                { x: 11, y: 1, footprint: [6, 1], kind: 'deco', sprite: 'barShelf' },
                { x: 10, y: 4, footprint: [7, 1], kind: 'counter', id: 'bar', npc: 'peg', sprite: 'bar', label: 'Order a ginger beer' },
                { x: 3, y: 2, footprint: [3, 1], kind: 'flavour', sprite: 'hearth', label: 'Warm up', lines: ['The fire crackles. Your spacesuit steams gently. It smells of kippers.'] },
                { x: 7, y: 1, kind: 'flavour', sprite: 'dartboard', label: 'Play darts', lines: ['You throw three darts. One hits the board, one hits the wall, and one is still going.', '"That\'s the club record," says somebody.'] },
                { x: 1, y: 1, kind: 'flavour', sprite: 'shipWheel', label: 'Look', lines: ['The wheel of the Persistence. "SHE SANK TWICE," says the brass plate. "WE WERE VERY PROUD."'] },
                { x: 4, y: 7, footprint: [2, 1], kind: 'deco', sprite: 'pubRound' }, { x: 9, y: 7, footprint: [2, 1], kind: 'deco', sprite: 'pubRound' }, { x: 14, y: 8, footprint: [2, 1], kind: 'deco', sprite: 'pubRound' },
                { x: 6, y: 7, kind: 'deco', sprite: 'stool' }, { x: 11, y: 8, kind: 'deco', sprite: 'stool' }, { x: 11, y: 5, kind: 'deco', sprite: 'stool' }, { x: 13, y: 5, kind: 'deco', sprite: 'stool' }, { x: 13, y: 8, kind: 'deco', sprite: 'stool' },
                { x: 1, y: 6, footprint: [2, 1], kind: 'song', id: 'piano', sprite: 'piano', label: 'Start a song' },
                { x: 8, y: 1, footprint: [2, 1], kind: 'flavour', sprite: 'trophyFish', label: 'Look', lines: ['A very large, very surprised fish. The plaque says "HE STARTED IT". Underneath: "NO I DIDN\'T".'] },
                { x: 6, y: 5, footprint: [3, 3], kind: 'rug', sprite: 'pubRug' },
                { x: 5, y: 9, footprint: [2, 1], kind: 'deco', sprite: 'pubRound' }, { x: 7, y: 9, kind: 'deco', sprite: 'stool' }, { x: 14, y: 9, kind: 'deco', sprite: 'stool' },
                { x: 1, y: 9, kind: 'deco', sprite: 'casks' }, { x: 16, y: 9, kind: 'deco', sprite: 'casks' },
                { x: 9, y: 10, kind: 'way', id: 'pubDoor', sprite: 'nDoor', label: 'Go out', to: { map: 'earth', x: 60, y: 48 } }
            ],
            npcs: [
                { x: 13, y: 3, id: 'peg', name: 'Peg, the landlady', look: 'landlady', rumours: [
                    'You\'re the one with the rockets! Every time you launch, a tankard falls off that shelf. I\'ve started taking bets on which. First ginger beer\'s on the house.',
                    'There is NOT a trapdoor behind the old fish cellars, and it does NOT lead to a secret cove. My gran told me that every single day, whether I\'d asked or not.',
                    'Your Great-Uncle Gus sat in that corner every Thursday, looking up. We thought he was a visionary. Turned out there was a damp patch shaped like Wales. But he was that as well.',
                    'If you\'re walking out to the lake, look for the old telescope on the hill. Gus carried it up there himself. Then he remembered the tripod.',
                    'Count the stones on the moor for me. I always get seven. My sister gets six. We haven\'t spoken since 2009.'] },
                { x: 3, y: 6, id: 'pubPianist', name: 'Loveday', look: 'villager4', idle: 'I know four songs. Three of them are the same song.' },
                { x: 5, y: 6, id: 'pubBo', name: 'Bosun Hicks', look: 'fisher1', idle: 'There I was, forty miles out, waves like houses, wind like a brass band... and this seagull lands on me, looks me dead in the eye, and says "is that cheese?"' },
                { x: 8, y: 7, id: 'pubSal', name: 'Sal', look: 'fisher3', idle: 'I voted for the rockets. My husband voted against. We\'re very happy. He lives in the shed.' },
                { x: 11, y: 6, id: 'pubTom', name: 'Big Tom', look: 'fisher2', quests: ['lobster'], before: 'Bring me something nobody\'s ever done and I\'ll bet you a pasty on it.', idle: 'Gerald sleeps on my bed now. He\'s got his own bucket. He\'s got his own STAPLER.' },
                { x: 4, y: 9, id: 'pubFlo', name: 'Flo', look: 'hartleyCitizen0', quests: ['manners'], idle: 'I\'m not listening in. I\'m just sitting very near, very quietly, with a notebook.' },
                { x: 3, y: 7, id: 'pubFiddle', name: 'The fiddler\'s cousin', look: 'fiddler', idle: 'I don\'t play the fiddle. I\'m only here to look like someone who might stop him.' },
                { x: 15, y: 7, id: 'pubJen', name: 'Jenna', look: 'hartleyCitizen4', idle: 'The stargazy pie\'s looking at me. I ordered it an hour ago. Now it knows my name.' }
            ]
        },
        // Drawn by hand: see data/valley.js. origin and shift are what this map used to be, for older saves (see state.js)
        earth: {
            name: 'The Valley', generator: 'valley', W: 216, H: 138, seed: 1337,
            spawn: { x: 172, y: 98 },
            npc: { x: 169, y: 96, id: 'ada', name: 'Foreman Iris', look: 'foreman' },
            // Names for the map, each shown once you've been near it
            places: [{ x: 60, y: 57, name: 'The Strand' }, { x: 69, y: 20, name: 'Hall Square' }, { x: 172, y: 104, name: 'Launch Site' }, { x: 137, y: 60, name: 'Crossroads' }, { x: 94, y: 88, name: 'Hartley Light' }, { x: 37, y: 68, name: 'West Quay' },
                { x: 34, y: 14, name: "Tom's Farm" }, { x: 46, y: 26, name: 'The Green' }, { x: 158, y: 38, name: 'The Lake House' }, { x: 170, y: 34, name: 'Telescope Hill' }, { x: 100, y: 57, name: 'The Six Sisters' }, { x: 21, y: 71, name: "Gus's Cove" }],
            travel: { fuel: 0 }
        },
        moon: {
            name: 'The Moon', generator: 'planet', W: 40, H: 30, seed: 4242,
            spawn: { x: 20, y: 16 }, lander: { x: 20, y: 14 },
            look: { ground: 'regolith', sky: '#05060f', dust: '#c9ccd6', stars: true, earth: true, craters: 14 },
            nodes: [ { type: 'lunarite', count: 16 } ],
            npc: { x: 23, y: 15, id: 'l7', name: 'Unit L-7', look: 'robot',
                intro: ['BEEP. Hello, human. I am L-7, survey unit. I was sent here for two weeks, forty-one years ago.', { ask: [['I\'m so sorry.', ['Apology logged. It is the first item in the log since the word \'log\'.']], ['What have you been doing?', ['Counting the rocks. There are nine hundred and four thousand, one hundred and six. You are standing on one. Now I must start again.']], ['Nice place you\'ve got.', ['Thank you. I moved that rock from there to there. In March.']]] }, 'The ground here is rich in Lunarite. I have drawn up plans for a Lunarite Excavator. I have drawn them up eleven times. This is the good one.', 'Excavators only work here on the Moon. Place one on open ground.'],
                unlocks: ['excavator'],
                idle: 'Survey continues. Lunarite: plentiful. Company: improved. Rocks: nine hundred and four thousand, one hundred and SEVEN.' },
            travel: { fuel: 20 }
        },
        venus: {
            name: 'Venus', generator: 'planet', W: 42, H: 30, seed: 777,
            spawn: { x: 21, y: 16 }, lander: { x: 21, y: 14 },
            look: { ground: 'venus', sky: '#3b2410', dust: '#ffd98a', stars: false, craters: 6, haze: 'rgba(255,190,90,0.10)' },
            nodes: [ { type: 'vent', count: 12 } ],
            npc: { x: 18, y: 15, id: 'vega', name: 'Dr. Vega', look: 'scientist',
                intro: ['You actually came! I\'m Dr. Vega. Don\'t take your helmet off. Don\'t lean on that. Don\'t breathe near that.', { ask: [['What happens if I do?', ['Do you remember Dr. Simmons?', { me: 'No.' }, 'Exactly.']], ['How long have you been here?', ['Nine years, or four tents, whichever\'s shorter.']]] }, 'See the yellow vents? Pure Methane, bubbling up from below. It burns hot, and it smells like a betrayal.', 'Here are my plans for a Methane Pump. It has to sit right next to a vent.'],
                unlocks: ['methanepump'],
                idle: 'Mind the vents. And the acid rain. And the heat, the pressure and the chair. The chair\'s just wobbly. Otherwise it\'s lovely.' },
            travel: { fuel: 40, research: 'venus' }
        },
        mars: {
            name: 'Mars', generator: 'planet', W: 48, H: 32, seed: 4040,
            spawn: { x: 24, y: 17 }, lander: { x: 24, y: 15 },
            look: { ground: 'mars', sky: '#140a0c', dust: '#e9a37a', stars: true, craters: 12 },
            nodes: [
                { type: 'tiore',  count: 12, region: function (x, y, W) { return x < W * 0.55; } },
                { type: 'silica', count: 10, region: function (x, y, W) { return x > W * 0.45; } }
            ],
            npc: { x: 27, y: 16, id: 'mara', name: 'Commander Mara', look: 'commander',
                intro: ['Welcome to Mars. Commander Mara. You\'re four minutes early. We\'ll wait.', '...', '...', 'Welcome to Mars.', { ask: [['Did we really need to do that?', ['This colony has survived nine years on punctuality and potatoes.']], ['Permission to come aboard?', ['Granted. I like this one. Write that down, somebody.']]] }, 'The purple rocks to the west are Titanium. The red crystals to the east are almost pure Silicon.', 'Take these: plans for a Titanium Drill and a Silicon Extractor. Both only work here on Mars. I\'ve laminated them.'],
                unlocks: ['tidrill', 'smelter'],
                idle: 'Titanium for strength, Silicon for brains, laminating for everything else.' },
            travel: { fuel: 60, research: 'mars' }
        },
        belt: {
            name: 'The Asteroid Belt', generator: 'planet', W: 54, H: 30, seed: 9191,
            spawn: { x: 13, y: 16 }, lander: { x: 13, y: 14 },
            look: { ground: 'asteroid', sky: '#03030a', dust: '#b9b3a8', stars: true, craters: 22,
                blobs: [[13, 15, 8], [24, 12, 6], [33, 17, 7], [43, 13, 7], [24, 21, 5]] },
            nodes: [
                { type: 'goldrock',   count: 10, region: function (x, y, W) { return x > W * 0.34; } },
                { type: 'silverrock', count: 10, region: function (x, y, W) { return x > W * 0.34; } }
            ],
            npc: { x: 10, y: 15, id: 'sol', name: 'Prospector Sol', look: 'prospector',
                intro: ['Well I\'ll be! Visitors! Hold on. Let me find my other boot.', 'Name\'s Sol. I\'ve been prospecting these rocks since before your Foreman was born. I\'ve struck gold four times and struck my own foot nine.', { ask: [['Aren\'t you lonely out here?', ['Lonely? I\'ve got Rock. And Little Rock. And Sheila.']], ['What do you eat?', ['Beans.', { me: 'What else?' }, '...What do you mean, else?']]] }, 'Gold and Silver, out east across the rocks. More than a body could carry. I\'ve tried. I sort of drifted.', 'You\'ll want a proper Asteroid Miner. Here, I scratched the plans on a napkin. Ignore the gravy. No, wait: that bit IS the plan.'],
                unlocks: ['astminer'],
                idle: 'Watch your step out there. It\'s a long way down. Well, it\'s a long way in every direction, but down\'s the one people mind.' },
            travel: { fuel: 80, research: 'asteroids' }
        },

        /* ---------- The outer solar system ---------- */
        europa: {
            name: 'Europa', generator: 'planet', W: 46, H: 32, seed: 5150,
            spawn: { x: 23, y: 17 }, lander: { x: 23, y: 15 },
            look: { ground: 'ice', sky: '#03050c', dust: '#e6f6ff', stars: true, craters: 10, body: 'jupiter' },
            nodes: [ { type: 'icecrystal', count: 16 } ],
            npc: { x: 20, y: 16, id: 'juno', name: 'Diver Juno', look: 'diver',
                intro: ['Ahoy! Diver Juno. I swim in the ocean under this ice.', { ask: [['There\'s an ocean?', ['THANK you! Everyone else says \'no there isn\'t\' and I say \'then why am I WET?\'']], ['What\'s down there?', ['Dark. Cold. Something enormous that hums. I call it Graham.']], ['Isn\'t it cold?', ['It\'s fine once you\'re in! That\'s what I tell people! There are no other people!']]] }, 'Ice is easy: chip it off those blue crystals. Hydrogen comes from up there. See Jupiter? It\'s mostly Hydrogen, and showing off.', 'Have these: an Ice Drill, and a Gas Skimmer that reaches all the way up into Jupiter\'s clouds.'],
                unlocks: ['icedrill', 'skimmer'],
                idle: 'If you hear singing under the ice, it\'s not me. I don\'t sing. It\'s Graham. He\'s flat.' },
            travel: { cost: { fuel: 100 }, research: 'jupiter' }
        },
        titan: {
            name: 'Titan', generator: 'planet', W: 48, H: 32, seed: 6262,
            spawn: { x: 24, y: 17 }, lander: { x: 24, y: 15 },
            look: { ground: 'titan', sky: '#2a1608', dust: '#ffbf7a', stars: false, craters: 16, haze: 'rgba(255,150,60,0.12)', clouds: [[214, 120, 50], [255, 186, 110]] },
            nodes: [ { type: 'meteor', count: 12 } ],
            npc: { x: 27, y: 16, id: 'hale', name: 'Professor Hale', look: 'professor',
                intro: ['Oh good, a pilot. Professor Hale. I study the rocks that fall out of Titan\'s sky.', { me: 'Is that dangerous?' }, 'Only the once. Step left.', { me: 'Why?' }, 'THUD.', '...That\'s why.', 'They\'re not from round here. Meteorite, I call it: dense, strange and terribly useful. Rather like my students.', 'I\'ve drawn up a Helium Collector for Saturn\'s air, and a Crusher for the Meteorite. Mind your fingers. I\'ve only got the plans because I minded nine of mine.'],
                unlocks: ['heliumcollector', 'crusher'],
                idle: 'Every rock out there fell from somewhere. One day I\'d like to know where. And whether they\'d stop.' },
            travel: { cost: { fuel: 120, hydrogen: 30 }, research: 'saturn' }
        },
        sol: {
            name: 'The Sol Center', generator: 'planet', W: 44, H: 30, seed: 1111,
            spawn: { x: 14, y: 16 }, lander: { x: 14, y: 14 },
            look: { ground: 'station', sky: '#1a0602', dust: '#ffd59a', stars: false, craters: 0, body: 'sun', rect: [3, 4, 31, 25] },
            nodes: [ { type: 'flare', count: 8, region: function (x, y, W) { return x > W * 0.42; } } ],
            npc: { x: 11, y: 15, id: 'helios', name: 'Keeper Helios', look: 'keeper',
                intro: ['Halt! Who goes... oh. A visitor. Forgive me. I have been practising \'halt\' for six hundred years. How was it?', { ask: [['Terrifying.', ['You are kind. I was going to add a spear.']], ['A bit quiet.', ['I shall work on it. I have time.']]] }, 'I am Keeper Helios. This station was built to harvest the Sun itself. Then everyone left. There was a rota. I am still on it.', 'With Hydrogen and the Sun\'s heat we can make Plasma. With Plasma we can build something enormous. Here are the plans.'],
                unlocks: ['heater', 'dyson'],
                idle: 'The Sun has burned for four and a half billion years. It can spare a little for us. I always say please.' },
            travel: { cost: { fuel: 150, hydrogen: 60, helium: 30 }, research: 'sol' }
        },

        /* ---------- Other stars (the starship gets you here) ---------- */
        proxima: {
            name: 'Proxima b', generator: 'planet', W: 48, H: 32, seed: 4243, interstellar: true,
            spawn: { x: 24, y: 17 }, lander: { x: 24, y: 15 },
            look: { ground: 'proxima', sky: '#12040a', dust: '#ff9a8a', stars: true, craters: 14,
                body: { color: [255, 120, 90], core: [255, 200, 170], r: 70, x: 'left', y: 'top' } },
            nodes: [ { type: 'exotic', count: 12 } ],
            npc: { x: 21, y: 16, id: 'ooli', name: 'Envoy Ooli', look: 'envoy',
                intro: ['GREETINGS, SMALL TRAVELLER! Was that too loud? I have been saving it.', 'You are the first visitors from the yellow star! I am Ooli, envoy of the People of the Red Sun. I have a speech. It is four hours long.', { ask: [['I\'d love to hear it.', ['You WOULD? Nobody has ever... I have not actually written the middle. I did not think I would get this far.']], ['Is there a shorter one?', ['Yes! It goes: \'Hello.\' I prefer the long one, but the Council has notes.']]] }, 'You seek the green glowing stones? Exotic Matter. It bends space a little. We use it for everything. Mostly for getting things down from high shelves.', 'Take these plans: an Extractor to pull it from the ground, and a Beacon. Build the Beacon and this world will welcome your company.'],
                unlocks: ['extractor', 'beaconProxima'],
                idle: 'Our sun never sets here. One side always day, one side always night. It makes bedtime very political.' },
            travel: { cost: { antimatter: 40 }, research: 'proxima' }
        },
        barnard: {
            name: 'Barnard\'s World', generator: 'planet', W: 48, H: 32, seed: 6060, interstellar: true,
            spawn: { x: 24, y: 17 }, lander: { x: 24, y: 15 },
            look: { ground: 'barnard', sky: '#03040a', dust: '#a8b8ff', stars: true, craters: 18,
                blobs: [[16, 16, 10], [30, 13, 8], [38, 20, 7], [24, 23, 6]],
                body: { color: [200, 70, 60], core: [255, 150, 120], r: 30, x: 'right', y: 'top' } },
            nodes: [ { type: 'exotic', count: 12 }, { type: 'icecrystal', count: 8 } ],
            npc: { x: 27, y: 16, id: 'watcher', name: 'The Watcher', look: 'watcher',
                intro: ['...you can see me? Few can. Most walk straight through. It tickles...', '...I have watched this cold world for a very long time. I have seen empires rise. I have seen them fall. I have seen a rock, over there. It is still there...', { ask: [['Do you ever sleep?', ['...I closed my eyes once. I missed an ice age. I was furious...']], ['What are you watching for?', ['...I have forgotten. But it would be embarrassing to stop now...']]] }, '...Barnard\'s Star is old and dim, but it has seen everything. The Exotic Matter here runs deep...', '...raise your Beacon, traveller. Its light will feed your fires: Plasma and Antimatter will come easier...'],
                unlocks: ['beaconBarnard'],
                idle: '...I watched your rocket leave Earth, you know. It was very small. You had left the indicator on...' },
            travel: { cost: { antimatter: 60 }, research: 'barnard' }
        },
        sirius: {
            name: 'Sirius Prime', generator: 'planet', W: 50, H: 32, seed: 9999, interstellar: true,
            spawn: { x: 25, y: 17 }, lander: { x: 25, y: 15 },
            look: { ground: 'sirius', sky: '#060a1c', dust: '#e8f0ff', stars: true, craters: 8,
                body: { color: [170, 210, 255], core: [255, 255, 255], r: 90, x: 'right', y: 'bottom', twin: true } },
            nodes: [ { type: 'exotic', count: 14 }, { type: 'meteor', count: 6 } ],
            npc: { x: 22, y: 16, id: 'ember', name: 'Ember', look: 'ember',
                intro: ['Hello hello HELLO! A visitor! I\'m Ember! I\'m on fire! It\'s fine! It\'s meant to be like that!', { ask: [['Can I shake your hand?', ['You can ONCE!']], ['Do you ever slow down?', ['I slowed down in the spring! I HATED it!']]] }, 'Twin stars, brilliant days and plenty of Exotic Matter! Everyone thinks so fast here! I\'ve already had this conversation! You were lovely!', 'Here: plans for a Beacon. With Sirius on your side your scientists will think twice as fast!'],
                unlocks: ['beaconSirius'],
                idle: 'Do you ever look up and wonder who\'s looking back? It\'s me! I\'m looking back! Hi!' },
            travel: { cost: { antimatter: 100 }, research: 'sirius' }
        },

        /* ---------- The galaxy (through the Stargate) ---------- */
        hub: {
            name: 'The Galactic Hub', generator: 'planet', W: 44, H: 32, seed: 2020, interstellar: true,
            spawn: { x: 22, y: 17 }, lander: { x: 22, y: 15 },
            look: { ground: 'station', sky: '#05020e', dust: '#c8b8ff', stars: true, craters: 0, body: 'galaxy', rect: [11, 8, 33, 24] },
            nodes: [],
            npcs: [
                { x: 19, y: 16, id: 'nyx', name: 'Gatekeeper Nyx', look: 'nyx',
                    intro: ['Welcome to the Galactic Hub, traveller. Every Stargate in the galaxy leads here. So do most wrong turnings.', 'Five great factions keep embassies on this station. Each rewards a useful friend. None of them is speaking to the others. There was an incident with a fridge.', 'Earn their trust with tribute. And if you become a friend of enough of them... the Overlord may agree to see you.'],
                    idle: 'The factions squabble. The Overlord watches. I keep the gates, and the lost property. Is this your glove?' },
                { x: 14, y: 12, id: 'carnelian', name: 'Envoy of the Carnelian Resistance', look: 'carnelian', faction: 'carnelian',
                    intro: ['You. Newcomer. The Prasnians would have you bow. We would have you fight. There is also a form.', 'Bring us what we need and we will teach you to work like a rebel: fast and hard.'],
                    idle: 'Down with the Empire. Meetings on Wednesdays. Bring a chair.' },
                { x: 22, y: 10, id: 'prasnian', name: 'Envoy of the Prasnian Empire', look: 'prasnian', faction: 'prasnian',
                    intro: ['Kneel. Or nod. Or... just stop doing that with your face. You stand before the Prasnian Empire, ruler of this galaxy.', 'Your Dyson Sphere impressed the Emperor. He has asked for one in gold. Tribute will earn you power. Real power.'],
                    idle: 'Order is the natural state of the stars. Please stand behind the yellow line.' },
                { x: 30, y: 12, id: 'hyacinite', name: 'Envoy of the Hyacinite Congregation', look: 'hyacinite', faction: 'hyacinite',
                    intro: ['Welcome, seeker. The Hyacinite Congregation asks only one thing of its friends: curiosity. Why? Exactly. You\'re a natural.', 'Share your research with us, and we will share ours. Knowledge grows when it is given away.'],
                    idle: 'Every answer is the start of a better question. We have not had lunch since 1702.' },
                { x: 14, y: 21, id: 'kitrinos', name: 'Envoy of the Kitrinos Corporation', look: 'kitrinos', faction: 'kitrinos',
                    intro: ['A new client! Kitrinos Corporation: we own a third of everything you can see.', 'Invest with us and your storage, your output, your margins... all go up.'],
                    idle: 'Time is money. This chat has been added to your account.' },
                { x: 30, y: 21, id: 'moviton', name: 'Envoy of the Moviton Syndicate', look: 'moviton', faction: 'moviton',
                    intro: ['Psst. Over here. No, don\'t LOOK at me. The Moviton Syndicate. We move things. Fast, and quietly. You didn\'t used to be standing there.', 'Help us out and your flights will cost a lot less. Nobody needs to know.'],
                    idle: 'Every route has a shortcut, if you know who to ask. You didn\'t ask me. I wasn\'t here. Have a biscuit.' }
            ],
            travel: { cost: { exotic: 30 }, flag: 'stargate' }
        },
        core: {
            name: 'The Galactic Core', generator: 'planet', W: 46, H: 32, seed: 6666, interstellar: true,
            spawn: { x: 23, y: 25 }, lander: { x: 23, y: 23 },
            look: { ground: 'void', sky: '#020006', dust: '#d8a0ff', stars: true, craters: 10, body: 'blackhole',
                blobs: [[23, 24, 8], [13, 26, 5], [33, 26, 5]] },
            nodes: [ { type: 'exotic', count: 10 } ],
            npc: { x: 23, y: 19, id: 'overlord', name: 'The Overlord', look: 'overlord',
                intro: ['SO. THE LITTLE COMPANY FROM THE YELLOW STAR REACHES THE HEART OF THE GALAXY. Did you find it all right? The signs are dreadful.',
                    'I have watched a thousand civilisations climb this far. Few are worth keeping. One was mostly geese.',
                    'You may ASCEND: give up everything you have built, and begin again, stronger. I will pay you in Dark Matter.',
                    'Spend it on my gifts. They will follow you into every life. Speak to me when you are ready. I am not going anywhere. I am, technically, everywhere.'],
                idle: 'Well? Eternity is not going to spend itself.' },
            travel: { cost: { exotic: 100, antimatter: 100 }, flag: 'allied3' }
        }
    };

    /*
     * Light on each world: from the side its star (or Jupiter) is on, in its colour.
     * from: left, right, top, topleft or topright. vignette: how dark the screen edges get.
     */
    var LIGHT = {
        earth:   { from: 'topright', color: 'rgba(255,240,200,A)', a: 0.10, vignette: 0.26 },
        moon:    { from: 'left',     color: 'rgba(215,225,255,A)', a: 0.14 },
        venus:   { from: 'top',      color: 'rgba(255,200,110,A)', a: 0.16 },
        mars:    { from: 'right',    color: 'rgba(255,165,110,A)', a: 0.15 },
        belt:    { from: 'topleft',  color: 'rgba(255,240,210,A)', a: 0.12 },
        europa:  { from: 'topright', color: 'rgba(255,185,120,A)', a: 0.18 },
        titan:   { from: 'top',      color: 'rgba(255,165,90,A)',  a: 0.14 },
        sol:     { from: 'right',    color: 'rgba(255,150,60,A)',  a: 0.32 },
        proxima: { from: 'topleft',  color: 'rgba(255,110,90,A)',  a: 0.22 },
        barnard: { from: 'topright', color: 'rgba(220,90,80,A)',   a: 0.14, vignette: 0.42 },
        sirius:  { from: 'right',    color: 'rgba(200,225,255,A)', a: 0.24 },
        hub:     { from: 'top',      color: 'rgba(190,160,255,A)', a: 0.14 },
        core:    { from: 'top',      color: 'rgba(255,140,200,A)', a: 0.18, vignette: 0.45 }
    };
    /*
     * Camps on the solar system's worlds: props placed relative to the landing site
     * (after the map has grown), and paths of paving between them. Items that would
     * land on someone, or on each other, are skipped.
     */
    function item(dx, dy, sprite, fp, more) { var o = { dx: dx, dy: dy, sprite: sprite, footprint: fp || [1, 1], kind: 'deco' }; for (var k in more || {}) o[k] = more[k]; return o; }
    function say(lines) { return { kind: 'flavour', label: 'Look', lines: lines }; }
    var CAMPS = {
        moon: { paving: { a: '#7c7e86', b: '#76787f', line: '#5a5c64', fleck: '#8e9098' }, paths: [[-10, 1, 9, 2]],
            items: [item(0, -1, 'landingPad', [3, 1], { kind: 'rug', dy: -2 }),
                item(-8, -3, 'dome', [2, 1], say(['L-7\'s survey dome. Inside: one chair, one desk, forty-one years of very tidy notes.'])),
                item(-11, 0, 'dome', [2, 1]), item(8, -4, 'dish', [1, 1], say(['A dish antenna, still pointed at Earth. It\'s been listening for 41 years.'])),
                item(6, 3, 'solar', [1, 1]), item(7, 3, 'solar', [1, 1]), item(8, 3, 'solar', [1, 1]),
                item(-4, 4, 'crate'), item(-3, 4, 'crate'), item(-9, 4, 'mast', [1, 1]), item(10, 0, 'lampPost'), item(-6, 0, 'lampPost')] },
        venus: { paving: { a: '#8a6a3a', b: '#846436', line: '#5a4424', fleck: '#a07c48' }, paths: [[-9, 1, 8, 2]],
            items: [item(0, -1, 'landingPad', [3, 1], { kind: 'rug', dy: -2 }),
                item(-7, -3, 'tent2', [3, 2], say(['Dr. Vega\'s pressure tent. A sign: "DO NOT OPEN THE FLAP. I MEAN IT. ACID."'])),
                item(-7, 5, 'tent', [3, 2]), item(7, -4, 'mast', [1, 1], say(['A weather mast. Wind: 350 km/h. Temperature: 465 degrees. Forecast: same again tomorrow.'])),
                item(6, 4, 'crate'), item(7, 4, 'crate'), item(9, 0, 'lampPost'), item(-4, 3, 'lampPost')] },
        mars: { paving: { a: '#8a5a44', b: '#84543e', line: '#5a3424', fleck: '#a06a50' }, paths: [[-12, 1, 12, 2], [-1, -8, 0, 7]],
            items: [item(0, -1, 'landingPad', [3, 1], { kind: 'rug', dy: -2 }),
                item(-8, -4, 'dome', [2, 1], say(['Habitat 1: the Commander\'s quarters. Very neat. A photo of Earth is pinned above the bunk.'])),
                item(-11, -1, 'dome', [2, 1], say(['Habitat 2: the bunkhouse. Somebody is snoring.'])),
                item(-6, 5, 'dome', [2, 1]), item(6, -5, 'greenhouse', [2, 1], say(['The greenhouse. Potatoes. Rows and rows of potatoes. Someone has named every one.'])),
                item(9, -2, 'dish', [1, 1]), item(5, 4, 'solar', [1, 1]), item(6, 4, 'solar', [1, 1]), item(7, 4, 'solar', [1, 1]), item(8, 4, 'solar', [1, 1]),
                item(-3, -5, 'lampPost'), item(3, 5, 'lampPost'), item(11, 4, 'crate'), item(-10, 4, 'mast', [1, 1])],
            citizens: [{ id: 'priya', look: 'scientist', name: 'Colonist Priya', quests: ['heaters'], idle: 'First Martian-grown potato salad tonight. You\'re invited. Bring your own fork.' },
                { id: 'mbot', look: 'robot', name: 'Maintenance Bot', idle: 'BEEP. Spare parts for sale. BEEP.', trades: [{ give: { lunarite: 30 }, get: { titanium: 10 } }, { give: { methane: 30 }, get: { silicon: 12 } }] },
                { id: 'theo', look: 'busker', name: 'Colonist Theo', quests: ['roverPart', 'tea'], idle: 'I was a barista on Earth. Now I\'m a barista on MARS. Career growth!' }] },
        belt: { paving: { a: '#5a544c', b: '#565048', line: '#3a3530', fleck: '#6a645c' }, paths: [],
            items: [item(0, -1, 'landingPad', [3, 1], { kind: 'rug', dy: -2 }),
                item(-7, -3, 'tentTorn', [3, 2], say(['Sol\'s tent. It has more patches than tent.'])),
                item(-4, 2, 'campfire', [2, 1], say(['A campfire. In space. Sol says not to ask how.'])),
                item(5, 3, 'barrels', [3, 1]), item(6, -3, 'crate'), item(7, -3, 'crate'), item(7, -2, 'crate'),
                item(8, 1, 'signpost', [1, 1], say(['"SOL\'S CLAIM. KEEP OFF. THIS MEANS YOU." Underneath, smaller: "unless you brought beans"']))] },
        europa: { paving: { a: '#9ab8c8', b: '#94b2c2', line: '#7090a4', fleck: '#b8d4e2' }, paths: [[-9, 1, 9, 2]],
            items: [item(0, -1, 'landingPad', [3, 1], { kind: 'rug', dy: -2 }),
                item(-7, -3, 'bIgloo', [3, 2], say(['Juno\'s igloo. Warmer than it looks. There\'s a wetsuit drying by the door.'])),
                item(7, -3, 'bIglooSmall', [2, 2]), item(6, 4, 'mast', [1, 1]), item(-5, 4, 'crate'), item(-4, 4, 'crate'), item(9, 3, 'dish', [1, 1]), item(-9, 2, 'lampPost')] },
        titan: { paving: { a: '#6a4a2e', b: '#64462c', line: '#40281a', fleck: '#7e5a38' }, paths: [[-9, 1, 9, 2]],
            items: [item(0, -1, 'landingPad', [3, 1], { kind: 'rug', dy: -2 }),
                item(-7, -3, 'tent2', [3, 2], say(['Professor Hale\'s field lab. Every surface is covered in labelled rocks.'])),
                item(7, -3, 'tent', [3, 2]), item(-4, 3, 'lampPost'), item(4, 3, 'lampPost'), item(7, 4, 'crate'), item(8, 4, 'crate'),
                item(-8, 3, 'barrels', [3, 1]), item(10, 0, 'dish', [1, 1])] }
    };
    Object.keys(CAMPS).forEach(function (id) { SC.data.maps[id].camp = CAMPS[id]; });
    // Each faction on the Hub has its carpet and standards. You can walk right through: they change nothing but the view
    SC.data.embassies = ['nyx', 'carnelian', 'prasnian', 'hyacinite', 'kitrinos', 'moviton'];

    // Alien cities around other stars: generated around the landing site (see world/maps.js)
    SC.data.maps.proxima.city = { civ: 'ooli', w: 74, h: 48, bw: 10, bh: 7, street: 2, citizens: 30 };
    SC.data.maps.barnard.city = { civ: 'barnard', w: 60, h: 40, bw: 10, bh: 7, street: 2, citizens: 16 };
    SC.data.maps.sirius.city = { civ: 'sirius', w: 74, h: 48, bw: 10, bh: 7, street: 2, citizens: 26 };

    Object.keys(LIGHT).forEach(function (id) {
        var d = SC.data.maps[id]; d.look = d.look || {};
        d.look.light = LIGHT[id]; if (LIGHT[id].vignette) d.look.vignette = LIGHT[id].vignette;
    });

    /*
     * Bigger worlds (to explore): each map is scaled up about its centre. Landing
     * sites, people, asteroid shapes and station decks move with it, harvestable
     * things scale with the area, and `shift` records how far the landing site
     * moved so older saves can move their buildings to match (see state.js).
     */
    // The worlds with alien cities are the biggest: a reward for getting that far
    var GROW = { moon: 1.7, venus: 1.7, mars: 1.9, belt: 1.7, europa: 1.7, titan: 1.7, sol: 1.3,
        proxima: 2.6, barnard: 2.3, sirius: 2.6, hub: 1.2, core: 1.6 };
    // Earlier sizes, oldest first, so older saves can move their buildings to match (see state.js)
    SC.data.mapGrowHistory = { earth: [1.5], moon: [1.4], venus: [1.4], mars: [1.4], belt: [1.4], europa: [1.4], titan: [1.4],
        proxima: [1.4, 2.0], barnard: [1.4, 1.8], sirius: [1.4, 2.0], core: [1.4] };
    // Where the landing site ends up for a given growth factor
    SC.data.mapShiftFor = function (id, k) {
        var o = SC.data.maps[id].origin, nW = Math.round(o.W * k), nH = Math.round(o.H * k);
        return { x: Math.round((o.spawn.x - o.W / 2) * k + nW / 2) - o.spawn.x, y: Math.round((o.spawn.y - o.H / 2) * k + nH / 2) - o.spawn.y };
    };
    function grow(def, k) {
        var W = def.W, H = def.H, nW = Math.round(W * k), nH = Math.round(H * k);
        def.origin = { W: W, H: H, spawn: { x: def.spawn.x, y: def.spawn.y } };
        function sx(x) { return (x - W / 2) * k + nW / 2; }
        function sy(y) { return (y - H / 2) * k + nH / 2; }
        function pt(p) { if (!p) return p; var o = {}; for (var key in p) o[key] = p[key]; o.x = Math.round(sx(p.x)); o.y = Math.round(sy(p.y)); return o; }
        var oldSpawn = def.spawn;
        def.spawn = pt(def.spawn); def.base = pt(def.base); def.lander = pt(def.lander);
        if (def.npc) def.npc = pt(def.npc);
        if (def.npcs) def.npcs = def.npcs.map(pt);
        var look = def.look || {};
        if (look.blobs) look.blobs = look.blobs.map(function (b) { return [sx(b[0]), sy(b[1]), b[2] * k]; });
        if (look.rect) look.rect = [Math.round(sx(look.rect[0])), Math.round(sy(look.rect[1])), Math.round(sx(look.rect[2])), Math.round(sy(look.rect[3]))];
        def.nodes.forEach(function (n) { n.count = Math.round(n.count * k * k); });
        def.shift = { x: def.spawn.x - oldSpawn.x, y: def.spawn.y - oldSpawn.y };
        def.W = nW; def.H = nH;
    }
    Object.keys(GROW).forEach(function (id) { grow(SC.data.maps[id], GROW[id]); });
    // The valley was 48 x 36 tiles, then twice that, until it was drawn afresh: `moved` is how far
    // the landing site went from there
    var E = SC.data.maps.earth;
    E.origin = { W: 48, H: 36, spawn: { x: 23, y: 19 } }; E.shift = SC.data.mapShiftFor('earth', 2.0);
    E.moved = { x: E.spawn.x - 23 - E.shift.x, y: E.spawn.y - 19 - E.shift.y };
}(SC));