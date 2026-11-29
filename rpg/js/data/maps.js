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
 *   travel:    { fuel, research } what flying there costs, and the research that
 *              puts it on the map. Places only appear once they can be reached.
 *   look:      how a planet is drawn: ground texture, sky colour, dust colour,
 *              stars, Earth in the sky, crater count, blob layout
 */
(function (SC) {
    'use strict';

    SC.data.maps = {
        earth: {
            name: 'The Valley', generator: 'island', W: 48, H: 36, seed: 1337,
            spawn: { x: 23, y: 19 }, base: { x: 23, y: 18 }, clearing: { rx: 5, ry: 4 },
            features: { plaza: { rx: 4.6, ry: 3.2 }, pathEast: true },
            nodes: [
                { type: 'tree',    count: 34, region: function (x, y, W) { return x < W * 0.62; } },
                { type: 'rock',    count: 18, region: function (x, y, W, H) { return y > H * 0.35; } },
                { type: 'crystal', count: 10, region: function (x, y, W) { return x > W * 0.72; } },
                // Oil seeps along the south coast (added last so earlier nodes keep their places)
                { type: 'oil',     count: 7,  region: function (x, y, W, H) { return y > H * 0.66; } }
            ],
            npc: { x: 21, y: 16, id: 'ada', name: 'Foreman Ada', look: 'foreman' },
            travel: { fuel: 0 }
        },
        moon: {
            name: 'The Moon', generator: 'planet', W: 40, H: 30, seed: 4242,
            spawn: { x: 20, y: 16 }, lander: { x: 20, y: 14 },
            look: { ground: 'regolith', sky: '#05060f', dust: '#c9ccd6', stars: true, earth: true, craters: 14 },
            nodes: [ { type: 'lunarite', count: 16 } ],
            npc: { x: 23, y: 15, id: 'l7', name: 'Unit L-7', look: 'robot',
                intro: ['BEEP. Hello, human. I am L-7, survey unit. I have been waiting 41 years for company.',
                    'The ground here is rich in Lunarite. I have drawn up plans for a Lunarite Excavator. Uploading now.',
                    'Excavators only work here on the Moon. Place one on open ground.'],
                unlocks: ['excavator'],
                idle: 'Survey continues. Lunarite reserves: plentiful. Company: improved.' },
            travel: { fuel: 20 }
        },
        venus: {
            name: 'Venus', generator: 'planet', W: 42, H: 30, seed: 777,
            spawn: { x: 21, y: 16 }, lander: { x: 21, y: 14 },
            look: { ground: 'venus', sky: '#3b2410', dust: '#ffd98a', stars: false, craters: 6, haze: 'rgba(255,190,90,0.10)' },
            nodes: [ { type: 'vent', count: 12 } ],
            npc: { x: 18, y: 15, id: 'vega', name: 'Dr. Vega', look: 'scientist',
                intro: ['You actually came! I\'m Dr. Vega. I\'ve been studying these clouds from orbit for years.',
                    'See the yellow vents? Pure Methane, bubbling up from below. It burns hot.',
                    'Here are my plans for a Methane Pump. It has to sit right next to a vent.'],
                unlocks: ['methanepump'],
                idle: 'Mind the vents. And the acid rain. And the heat. Otherwise it\'s lovely here.' },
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
                intro: ['Welcome to Mars, Space Company. Commander Mara. I run what passes for a colony here.',
                    'The purple rocks to the west are Titanium. The red crystals to the east are almost pure Silicon.',
                    'Take these: plans for a Titanium Drill and a Silicon Extractor. Both only work here on Mars.'],
                unlocks: ['tidrill', 'smelter'],
                idle: 'Titanium for strength, Silicon for brains. That\'s how you build a real spaceship.' },
            travel: { fuel: 60, research: 'mars' }
        },
        belt: {
            name: 'The Asteroid Belt', generator: 'planet', W: 54, H: 30, seed: 9191,
            spawn: { x: 13, y: 16 }, lander: { x: 13, y: 14 },
            look: { ground: 'asteroid', sky: '#03030a', dust: '#b9b3a8', stars: true, craters: 22,
                blobs: [[13, 15, 8], [24, 12, 6], [33, 17, 7], [43, 13, 7], [24, 21, 5]] },
            nodes: [
                { type: 'goldrock',   count: 10, region: function (x, y, W) { return x > 18; } },
                { type: 'silverrock', count: 10, region: function (x, y, W) { return x > 18; } }
            ],
            npc: { x: 10, y: 15, id: 'sol', name: 'Prospector Sol', look: 'prospector',
                intro: ['Well I\'ll be. Visitors! Name\'s Sol. Been prospecting these rocks since before your Foreman was born.',
                    'Gold and Silver, out east across the rocks. More than a body could carry.',
                    'You\'ll want a proper Asteroid Miner. Here, I scratched the plans out on a napkin.'],
                unlocks: ['astminer'],
                idle: 'Watch your step out there. It\'s a long way down. Well, it\'s a long way in every direction.' },
            travel: { fuel: 80, research: 'asteroids' }
        }
    };
}(SC));
