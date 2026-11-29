/*
 * The research tree (done at the Lab), and one-off projects (like the rocket).
 *   requires: research that must be done first. Research only shows up in
 *             the Lab once everything it requires is done.
 *   requiresFlag: a story flag that must be set too (e.g. having visited a planet)
 *   unlocks:  buildings added to the build menu
 *   done:     shown in the Lab once researched
 */
(function (SC) {
    'use strict';

    SC.data.research = {
        storage: {
            name: 'Storage', cost: { science: 10 }, unlocks: ['warehouse'],
            desc: 'Plans for a Warehouse, so you can store more of everything.'
        },
        energy: {
            name: 'Basic Energy', cost: { science: 25 }, unlocks: ['woodburner', 'engine'],
            desc: 'Burn Wood into Charcoal, and Charcoal into Energy.'
        },
        oil: {
            name: 'Oil Processing', cost: { science: 40 }, requires: ['energy'], unlocks: ['pump'],
            desc: 'Collect oil from the seeps on the coast, and build pumps next to them.'
        },
        solar: {
            name: 'Solar Panels', cost: { science: 60 }, requires: ['energy'], unlocks: ['solar'],
            desc: 'Energy from sunlight, with no fuel to keep topped up.'
        },
        batteries: {
            name: 'Batteries', cost: { science: 80 }, requires: ['energy'], unlocks: ['battery'],
            desc: 'Store more Energy for when demand spikes.'
        },
        machines: {
            name: 'Resource Machines', cost: { science: 80 }, requires: ['energy', 'oil'],
            desc: 'Upgrade your Miners, Lumber Mills, Gem Drills, Woodburners and Pumps. Upgraded machines need power.'
        },
        labs: {
            name: 'Better Labs', cost: { science: 100 }, requires: ['machines'],
            desc: 'Upgrade Labs into Research Labs that produce Science much faster.'
        },
        rocketry: {
            name: 'Rocketry', cost: { science: 150 }, requires: ['machines'], unlocks: ['pad', 'chemplant'],
            desc: 'Work out how to throw things into space: a Launch Pad, and a Chemical Plant to make Rocket Fuel.'
        },
        // The inner solar system. These only appear once you've been to the Moon.
        venus: {
            name: 'Venus Exploration', cost: { science: 250, lunarite: 40 }, requires: ['rocketry'], requiresFlag: 'moonbase',
            desc: 'Plot a course to Venus, under the clouds. Lets the rocket fly there.'
        },
        mars: {
            name: 'Mars Exploration', cost: { science: 400, methane: 40 }, requires: ['venus'], requiresFlag: 'visited_venus',
            desc: 'Plot a course to the red planet. Lets the rocket fly there.'
        },
        asteroids: {
            name: 'Asteroid Mining', cost: { science: 600, titanium: 40, silicon: 40 }, requires: ['mars'], requiresFlag: 'visited_mars',
            desc: 'Plot a course into the Asteroid Belt, where the rocks are full of Gold and Silver.'
        },
        spaceMachines: {
            name: 'Space Machines', cost: { science: 500, titanium: 30 }, requires: ['mars'], requiresFlag: 'visited_mars',
            desc: 'Upgrade your Excavators, Methane Pumps, Titanium Drills, Silicon Extractors and Asteroid Miners. Upgraded machines need power.'
        },
        // The outer solar system. These appear once The Wanderer is built.
        fuelRefining: {
            name: 'Fuel Refining', cost: { science: 800, methane: 100 }, requires: ['asteroids'], requiresFlag: 'wanderer',
            desc: 'Upgrade Chemical Plants into Fuel Refineries, which make Rocket Fuel four times as fast. The Wanderer is thirsty.'
        },
        jupiter: {
            name: 'Jupiter Expedition', cost: { science: 1000, titanium: 60, gold: 20 }, requires: ['asteroids'], requiresFlag: 'wanderer',
            desc: 'Plot a course for Europa, the frozen moon of Jupiter.'
        },
        wonders: {
            name: 'Wonders', cost: { science: 1200, gold: 40, ice: 40 }, requires: ['jupiter'], requiresFlag: 'visited_europa', unlocks: ['preciousWonder'],
            desc: 'Plans for huge monuments that make the whole company better at something.'
        },
        saturn: {
            name: 'Saturn Expedition', cost: { science: 1500, hydrogen: 60 }, requires: ['jupiter'], requiresFlag: 'visited_europa',
            desc: 'Plot a course for Titan, the hazy moon of Saturn.'
        },
        outerMachines: {
            name: 'Deep Space Machines', cost: { science: 2000, meteorite: 30 }, requires: ['saturn'], requiresFlag: 'visited_titan',
            desc: 'Upgrade Ice Drills, Gas Skimmers, Helium Collectors, Meteorite Crushers and Plasma Heaters. They need plenty of power.'
        },
        sol: {
            name: 'Sol Center', cost: { science: 2500, helium: 60, meteorite: 30 }, requires: ['saturn'], requiresFlag: 'visited_titan',
            desc: 'Plot a course for the Sol Center, the old research station right next to the Sun.'
        },
        // Interstellar. These appear once the Dyson Sphere is complete.
        antimatter: {
            name: 'Antimatter', cost: { science: 3000, plasma: 40 }, requires: ['sol'], requiresFlag: 'dysonSphere', unlocks: ['amdrive'],
            desc: 'Make Antimatter from Plasma and Ice at the Sol Center. The only fuel that can cross the gap between stars.'
        },
        starForge: {
            name: 'The Star Forge', cost: { science: 3500, antimatter: 20 }, requires: ['antimatter'], unlocks: ['starforge'],
            desc: 'Plans for a shipyard at the Sol Center that can build a starship.'
        },
        proxima: {
            name: 'Alpha Centauri', cost: { science: 4000, antimatter: 30 }, requires: ['starForge'], requiresFlag: 'starship',
            desc: 'Plot a course for Proxima b, around the nearest star to the Sun.'
        },
        containment: {
            name: 'Antimatter Containment', cost: { science: 4500, exotic: 30 }, requires: ['proxima'], requiresFlag: 'visited_proxima',
            desc: 'Upgrade Antimatter Drives into Reactors, and Exotic Extractors into Siphons.'
        },
        barnard: {
            name: 'Barnard\'s Star', cost: { science: 5000, exotic: 40 }, requires: ['proxima'], requiresFlag: 'visited_proxima',
            desc: 'Plot a course for Barnard\'s Star, a dim red star six light years away.'
        },
        sirius: {
            name: 'Sirius', cost: { science: 6000, exotic: 60 }, requires: ['barnard'], requiresFlag: 'visited_barnard',
            desc: 'Plot a course for Sirius, the brightest star in Earth\'s night sky.'
        }
    };

    SC.data.projects = {
        rocket: { name: 'Rocket', cost: { metal: 150, gem: 60 }, launchFuel: 20 },
        // The finale of the inner solar system: a ship that can reach the outer planets
        wanderer: { name: 'The Wanderer', cost: { titanium: 80, silicon: 60, gold: 40, silver: 40, fuel: 80 } },
        // One piece of the Dyson structure, added at the Dyson Assembly on the Sol Center
        dysonSegment: { name: 'Dyson Segment', cost: { titanium: 40, silicon: 30, gold: 10, ice: 20, plasma: 4 } },
        // The starship, forged part by part at the Star Forge
        starship: [
            { id: 'hull',    name: 'Hull',             desc: 'Meteorite plating over a Titanium frame.', cost: { titanium: 400, meteorite: 120 } },
            { id: 'shields', name: 'Shields',          desc: 'Keeps the dust between stars from tearing her apart.', cost: { silicon: 300, gold: 150, plasma: 40 } },
            { id: 'engine',  name: 'Antimatter Engine', desc: 'The only engine that can reach another star in one lifetime.', cost: { antimatter: 40, helium: 200, titanium: 200 } },
            { id: 'nav',     name: 'Star Charts',      desc: 'A navigation computer with a map of the nearest stars.', cost: { silicon: 200, silver: 200, science: 1500 } }
        ]
    };
}(SC));
