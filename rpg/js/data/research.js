/*
 * The research tree (done at the Lab), and one-off projects (like the rocket).
 *   requires: research that must be done first. Research only shows up in
 *             the Lab once everything it requires is done.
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
        }
    };

    SC.data.projects = {
        rocket: { name: 'Rocket', cost: { metal: 150, gem: 60 }, launchFuel: 20 }
    };
}(SC));
