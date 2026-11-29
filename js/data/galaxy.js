/*
 * The galaxy: factions (reputation, tributes and what friendship earns you)
 * and the Overlord's upgrades, bought with Dark Matter and kept across rebirths.
 *
 * Factions: reputation goes up by paying tributes to a faction's envoy at the
 * Galactic Hub. Friendly (at FRIENDLY) and Allied (at ALLIED) each grant effects
 * (Allied keeps Friendly's effects, and replaces any effect they share):
 *   bonus:        production multipliers, { resource: x }
 *   harvestSpeed: how much faster you harvest by hand
 *   harvestYield: how much more you get per swing
 *   capMult:      storage multiplier for everything
 *   travelMult:   multiplier on flight costs
 */
(function (SC) {
    'use strict';

    SC.data.FRIENDLY = 25;
    SC.data.ALLIED = 60;

    SC.data.factions = {
        carnelian: {
            name: 'Carnelian Resistance', color: '#ff6b5a',
            desc: 'Fierce rebels who hate the powers that be. They reward people who get their hands dirty.',
            tributes: [
                { name: 'Titanium for the cause', cost: { titanium: 300 }, rep: 10 },
                { name: 'Meteorite shot', cost: { meteorite: 100 }, rep: 10 },
                { name: 'Antimatter charges', cost: { antimatter: 20 }, rep: 20 }
            ],
            friendly: { text: 'Harvest by hand 50% faster', harvestSpeed: 1.5 },
            allied: { text: 'Get three times as much from every swing', harvestYield: 3 }
        },
        prasnian: {
            name: 'Prasnian Empire', color: '#ffcf4a',
            desc: 'The rulers of the galaxy, for now. They admire great structures and the power to run them.',
            tributes: [
                { name: 'Silver for the treasury', cost: { silver: 300 }, rep: 10 },
                { name: 'Plasma for the fleet', cost: { plasma: 60 }, rep: 10 },
                { name: 'Exotic Matter for the throne', cost: { exotic: 30 }, rep: 20 }
            ],
            friendly: { text: 'Energy +25% everywhere', bonus: { energy: 1.25 } },
            allied: { text: 'Energy and Plasma +50% everywhere', bonus: { energy: 1.5, plasma: 1.5 } }
        },
        hyacinite: {
            name: 'Hyacinite Congregation', color: '#b69cff',
            desc: 'A society that worships knowledge. Anyone who shares their love of science is welcome.',
            tributes: [
                { name: 'Research notes', cost: { science: 3000 }, rep: 10 },
                { name: 'Silicon for their computers', cost: { silicon: 300 }, rep: 10 },
                { name: 'Exotic Matter samples', cost: { exotic: 30 }, rep: 20 }
            ],
            friendly: { text: 'Science +50% everywhere', bonus: { science: 1.5 } },
            allied: { text: 'Science doubled everywhere', bonus: { science: 2 } }
        },
        kitrinos: {
            name: 'Kitrinos Corporation', color: '#ffe27a',
            desc: 'A private company that grew bigger than most empires. Profit is all that matters.',
            tributes: [
                { name: 'An investment of Metal', cost: { metal: 3000 }, rep: 10 },
                { name: 'A tanker of Rocket Fuel', cost: { fuel: 200 }, rep: 10 },
                { name: 'Precious metals', cost: { gold: 200, silver: 200 }, rep: 20 }
            ],
            friendly: { text: 'Metal, Wood and Gems doubled everywhere', bonus: { metal: 2, wood: 2, gem: 2 } },
            allied: { text: 'Double the storage of everything', capMult: 2 }
        },
        moviton: {
            name: 'Moviton Syndicate', color: '#8fd8ff',
            desc: 'Smugglers and conquerors who play every side. They know the fastest routes between the stars.',
            tributes: [
                { name: 'Rocket Fuel, no questions asked', cost: { fuel: 300 }, rep: 10 },
                { name: 'Hydrogen and Helium', cost: { hydrogen: 200, helium: 100 }, rep: 10 },
                { name: 'Antimatter, unmarked', cost: { antimatter: 25 }, rep: 20 }
            ],
            friendly: { text: 'Flights cost 25% less', travelMult: 0.75 },
            allied: { text: 'Flights cost half as much', travelMult: 0.5 }
        }
    };

    // Bought from the Overlord with Dark Matter; kept forever, across every rebirth
    SC.data.overlordUpgrades = {
        industry:   { name: 'Dark Industry', desc: 'All production +20% per level.', max: 5, cost: function (lvl) { return 15 * (lvl + 1); } },
        strongArms: { name: 'The Overlord\'s Grip', desc: 'Harvest twice as much by hand per level.', max: 3, cost: function (lvl) { return 10 * (lvl + 1); } },
        thrift:     { name: 'Thrift', desc: 'Buildings cost 10% less per level.', max: 3, cost: function (lvl) { return 15 * (lvl + 1); } },
        headStart:  { name: 'Head Start', desc: 'Start each new life with Miners, Lumber Mills and Labs unlocked, and 50 Metal, Wood and Gems.', max: 1, cost: function () { return 15; } },
        blueprints: { name: 'Old Blueprints', desc: 'Start each new life with Storage and Basic Energy already researched.', max: 1, cost: function () { return 20; } },
        vaults:     { name: 'Vaults', desc: 'Start each new life with four times the storage.', max: 1, cost: function () { return 25; } }
    };
}(SC));
