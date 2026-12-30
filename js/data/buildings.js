/*
 * Buildings the player can place.
 *   cost:      base cost; each extra copy costs 35% more (unless unique)
 *   footprint: [width, height] in tiles, anchored on the bottom row.
 *              Even widths extend right of the anchor tile, odd widths are centred.
 *   on:        the kind of deposit it has to stand on (data/nodes.js)
 *   over:      a node type it stands right on top of, one to each (e.g. pumps on oil seeps)
 *   placeNear: a node type the building must be placed next to (e.g. methane pumps by vents)
 *   maps:      where it can be built (map ids); leave out for Earth only, 'any' for everywhere
 *   use:       what happens when the player opens it (see actions.js); every
 *              building can be inspected, upgraded and demolished
 *   glow:      light colour at night ('A' is replaced with alpha), glowRadius in world units
 *   tiers:     the building's levels. Each tier can have:
 *     name, sprite, animSpeed (2-frame animation, frames per second)
 *     produce:  resources made per second
 *     consume:  resources used per second (it stops without them)
 *     power:    energy used per second (it stops when the grid runs dry)
 *     capacity: extra storage it adds (e.g. batteries add energy storage)
 *     upgradeCost / requires: cost and research needed to upgrade to this tier
 *   bonus:     a Wonder's permanent boost to production, { resource: multiplier }
 */
(function (SC) {
    'use strict';

    var WARM = 'rgba(255,190,110,A)', COOL = 'rgba(120,190,255,A)';

    SC.data.buildings = {
        miner: {
            desc: 'Digs Metal on its own. Goes on the ore bank.', on: 'ore', cost: { metal: 8, wood: 4 }, footprint: [2, 1], glow: WARM, glowRadius: 52,
            tiers: [
                { name: 'Miner', sprite: 'miner', animSpeed: 5, produce: { metal: 0.5 } },
                { name: 'Heavy Drill', sprite: 'miner2', animSpeed: 8, produce: { metal: 2 }, power: 1,
                  upgradeCost: { metal: 60, gem: 20, oil: 10 }, requires: 'machines' }
            ]
        },
        lumber: {
            desc: 'Saws Wood on its own. Goes in the wood.', on: 'wood', cost: { metal: 10, wood: 6 }, footprint: [2, 1], glow: WARM, glowRadius: 52,
            tiers: [
                { name: 'Lumber Mill', sprite: 'lumber', animSpeed: 7, produce: { wood: 0.5 } },
                { name: 'Laser Cutter', sprite: 'lumber2', animSpeed: 9, produce: { wood: 2 }, power: 1,
                  upgradeCost: { metal: 60, gem: 30, oil: 10 }, requires: 'machines' }
            ]
        },
        gemdrill: {
            desc: 'Grinds out Gems slowly. Goes in the crystal hollow.', on: 'gem', cost: { metal: 20, gem: 6 }, footprint: [2, 1], glow: WARM, glowRadius: 52,
            tiers: [
                { name: 'Gem Drill', sprite: 'gemdrill', animSpeed: 2, produce: { gem: 0.3 } },
                { name: 'Advanced Gem Drill', sprite: 'gemdrill2', animSpeed: 4, produce: { gem: 1.2 }, power: 1.5,
                  upgradeCost: { metal: 80, gem: 30, oil: 15 }, requires: 'machines' }
            ]
        },
        woodburner: {
            desc: 'Burns Wood into Charcoal.', cost: { metal: 10, wood: 5 }, footprint: [2, 1], glow: 'rgba(255,140,60,A)', glowRadius: 56,
            tiers: [
                { name: 'Woodburner', sprite: 'woodburner', animSpeed: 6, consume: { wood: 1 }, produce: { charcoal: 0.5 } },
                { name: 'Furnace', sprite: 'woodburner2', animSpeed: 9, consume: { wood: 3 }, produce: { charcoal: 2 }, power: 1,
                  upgradeCost: { metal: 60, wood: 40, oil: 10 }, requires: 'machines' }
            ]
        },
        engine: {
            desc: 'Burns Charcoal to make Energy.', cost: { metal: 25, gem: 10 }, footprint: [3, 1], glow: WARM, glowRadius: 60,
            tiers: [
                { name: 'Charcoal Engine', sprite: 'engine', animSpeed: 6, consume: { charcoal: 0.5 }, produce: { energy: 2 } }
            ]
        },
        solar: {
            desc: 'Makes Energy from sunlight, no fuel needed.', cost: { metal: 30, gem: 25 }, footprint: [1, 1], maps: 'any',
            tiers: [
                { name: 'Solar Panel', sprite: 'solar', animSpeed: 0.5, produce: { energy: 1 } }
            ]
        },
        battery: {
            desc: 'Stores 100 more Energy.', cost: { metal: 40, gem: 20 }, footprint: [1, 1], maps: 'any', glow: 'rgba(125,255,138,A)', glowRadius: 30,
            tiers: [
                { name: 'Battery', sprite: 'battery', animSpeed: 1, capacity: { energy: 100 } }
            ]
        },
        pump: {
            desc: 'Pumps Oil. One goes on top of each oil seep.', cost: { metal: 20, gem: 10 }, footprint: [1, 1], over: 'oil',
            glow: WARM, glowRadius: 40,
            tiers: [
                { name: 'Small Pump', sprite: 'pump', animSpeed: 4, produce: { oil: 0.4 } },
                { name: 'Pumpjack', sprite: 'pump2', animSpeed: 6, produce: { oil: 1.5 }, power: 1,
                  upgradeCost: { metal: 80, gem: 30, oil: 20 }, requires: 'machines' }
            ]
        },
        lab: {
            desc: 'Produces Science. Research happens inside.', cost: { metal: 25, wood: 15, gem: 10 }, footprint: [3, 2], use: 'lab',
            glow: COOL, glowRadius: 70,
            tiers: [
                { name: 'Lab', sprite: 'lab', animSpeed: 1.3, produce: { science: 0.4 } },
                { name: 'Research Lab', sprite: 'lab2', animSpeed: 2, produce: { science: 1.5 }, power: 1,
                  upgradeCost: { metal: 120, wood: 80, gem: 60 }, requires: 'labs' }
            ]
        },
        warehouse: {
            desc: 'Raise how much of each resource you can store.', cost: { metal: 40, wood: 30 }, footprint: [3, 2], unique: true, use: 'warehouse',
            glow: WARM, glowRadius: 60,
            tiers: [ { name: 'Warehouse', sprite: 'warehouse', animSpeed: 0.8 } ]
        },
        chemplant: {
            desc: 'Refines Oil and Charcoal into Rocket Fuel.', cost: { metal: 120, gem: 50, oil: 20 }, footprint: [3, 2],
            glow: 'rgba(255,120,110,A)', glowRadius: 64,
            tiers: [
                { name: 'Chemical Plant', sprite: 'chemplant', animSpeed: 3, consume: { oil: 1, charcoal: 1 }, produce: { fuel: 0.3 }, power: 1 },
                { name: 'Fuel Refinery', sprite: 'chemplant2', animSpeed: 5, consume: { oil: 2, methane: 1 }, produce: { fuel: 1.2 }, power: 4,
                  upgradeCost: { metal: 400, titanium: 60, silicon: 40 }, requires: 'fuelRefining' }
            ]
        },
        pad: {
            desc: 'Somewhere to build a rocket.', cost: { metal: 40, wood: 20, gem: 15 }, footprint: [7, 5], unique: true, use: 'pad',
            glow: WARM, glowRadius: 52,
            tiers: [ { name: 'Launch Pad', sprite: 'pad', animSpeed: 0 } ]
        },

        /* ---------- The inner solar system ---------- */
        excavator: {
            desc: 'Digs Lunarite out of the Moon.', cost: { metal: 80, lunarite: 20 }, footprint: [2, 1], maps: ['moon'],
            glow: COOL, glowRadius: 52,
            tiers: [
                { name: 'Lunarite Excavator', sprite: 'excavator', animSpeed: 5, produce: { lunarite: 0.4 } },
                { name: 'Lunarite Drill', sprite: 'excavator2', animSpeed: 8, produce: { lunarite: 1.5 }, power: 1.5,
                  upgradeCost: { metal: 160, titanium: 25 }, requires: 'spaceMachines' }
            ]
        },
        methanepump: {
            desc: 'Draws Methane from a vent. Must be built next to one.', cost: { metal: 90, lunarite: 30 }, footprint: [1, 1], maps: ['venus'], placeNear: 'vent',
            glow: 'rgba(255,220,120,A)', glowRadius: 40,
            tiers: [
                { name: 'Methane Pump', sprite: 'methanepump', animSpeed: 4, produce: { methane: 0.4 } },
                { name: 'Methane Extractor', sprite: 'methanepump2', animSpeed: 6, produce: { methane: 1.5 }, power: 1,
                  upgradeCost: { metal: 140, titanium: 25, lunarite: 40 }, requires: 'spaceMachines' }
            ]
        },
        methanestation: {
            desc: 'Burns Methane for a lot of Energy. Works anywhere.', cost: { metal: 100, gem: 40, lunarite: 40 }, footprint: [3, 1], maps: 'any',
            glow: 'rgba(255,200,90,A)', glowRadius: 60,
            tiers: [
                { name: 'Methane Power Station', sprite: 'methanestation', animSpeed: 6, consume: { methane: 0.6 }, produce: { energy: 6 } }
            ]
        },
        tidrill: {
            desc: 'Drills Titanium from the Martian rock.', cost: { metal: 120, lunarite: 50, methane: 20 }, footprint: [2, 1], maps: ['mars'],
            glow: 'rgba(200,150,255,A)', glowRadius: 56,
            tiers: [
                { name: 'Titanium Drill', sprite: 'tidrill', animSpeed: 3, produce: { titanium: 0.3 } },
                { name: 'Titanium Excavator', sprite: 'tidrill2', animSpeed: 5, produce: { titanium: 1.2 }, power: 2,
                  upgradeCost: { metal: 200, silicon: 40, titanium: 40 }, requires: 'spaceMachines' }
            ]
        },
        smelter: {
            desc: 'Bakes Silicon out of Martian sand.', cost: { metal: 120, lunarite: 30, methane: 40 }, footprint: [3, 1], maps: ['mars'],
            glow: 'rgba(255,140,110,A)', glowRadius: 56,
            tiers: [
                { name: 'Silicon Extractor', sprite: 'smelter', animSpeed: 6, produce: { silicon: 0.3 } },
                { name: 'Silicon Refinery', sprite: 'smelter2', animSpeed: 9, produce: { silicon: 1.2 }, power: 2,
                  upgradeCost: { metal: 200, titanium: 40, silicon: 40 }, requires: 'spaceMachines' }
            ]
        },
        astminer: {
            desc: 'Chews through asteroids for Gold and Silver.', cost: { metal: 200, titanium: 50, silicon: 40 }, footprint: [3, 1], maps: ['belt'],
            glow: 'rgba(255,210,110,A)', glowRadius: 56,
            tiers: [
                { name: 'Asteroid Miner', sprite: 'astminer', animSpeed: 5, produce: { gold: 0.15, silver: 0.2 } },
                { name: 'Asteroid Rig', sprite: 'astminer2', animSpeed: 8, produce: { gold: 0.6, silver: 0.8 }, power: 2,
                  upgradeCost: { titanium: 80, silicon: 60, gold: 20 }, requires: 'spaceMachines' }
            ]
        },

        /* ---------- The outer solar system ---------- */
        icedrill: {
            desc: 'Cuts blocks of Ice out of Europa\'s frozen crust.', cost: { metal: 300, titanium: 60, silicon: 30 }, footprint: [2, 1], maps: ['europa'],
            glow: COOL, glowRadius: 52,
            tiers: [
                { name: 'Ice Drill', sprite: 'icedrill', animSpeed: 5, produce: { ice: 0.4 } },
                { name: 'Ice Quarry', sprite: 'icedrill2', animSpeed: 8, produce: { ice: 1.6 }, power: 3,
                  upgradeCost: { titanium: 120, gold: 30, meteorite: 20 }, requires: 'outerMachines' }
            ]
        },
        skimmer: {
            desc: 'Skims Hydrogen from Jupiter\'s clouds, high overhead.', cost: { metal: 300, titanium: 80, gold: 20 }, footprint: [1, 1], maps: ['europa'],
            glow: 'rgba(140,210,255,A)', glowRadius: 48,
            tiers: [
                { name: 'Gas Skimmer', sprite: 'skimmer', animSpeed: 3, produce: { hydrogen: 0.4 } },
                { name: 'Gas Siphon', sprite: 'skimmer2', animSpeed: 5, produce: { hydrogen: 1.6 }, power: 3,
                  upgradeCost: { titanium: 120, silver: 40, meteorite: 20 }, requires: 'outerMachines' }
            ]
        },
        heliumcollector: {
            desc: 'Collects Helium from Saturn\'s atmosphere.', cost: { metal: 400, titanium: 80, hydrogen: 40 }, footprint: [1, 1], maps: ['titan'],
            glow: 'rgba(255,170,230,A)', glowRadius: 48,
            tiers: [
                { name: 'Helium Collector', sprite: 'heliumcollector', animSpeed: 3, produce: { helium: 0.3 } },
                { name: 'Helium Siphon', sprite: 'heliumcollector2', animSpeed: 5, produce: { helium: 1.2 }, power: 3,
                  upgradeCost: { titanium: 150, silver: 50, ice: 60 }, requires: 'outerMachines' }
            ]
        },
        crusher: {
            desc: 'Breaks down the strange rocks that fall on Titan into Meteorite.', cost: { metal: 400, silicon: 80, ice: 40 }, footprint: [3, 1], maps: ['titan'],
            glow: 'rgba(190,150,255,A)', glowRadius: 56,
            tiers: [
                { name: 'Meteorite Crusher', sprite: 'crusher', animSpeed: 6, produce: { meteorite: 0.2 }, power: 2 },
                { name: 'Meteorite Refinery', sprite: 'crusher2', animSpeed: 9, produce: { meteorite: 0.8 }, power: 5,
                  upgradeCost: { titanium: 160, gold: 60, helium: 40 }, requires: 'outerMachines' }
            ]
        },
        heater: {
            desc: 'Heats Hydrogen into Plasma with the Sun\'s help. Needs a lot of power.', cost: { metal: 600, titanium: 120, helium: 40 }, footprint: [3, 1], maps: ['sol'],
            glow: 'rgba(255,150,70,A)', glowRadius: 64,
            tiers: [
                { name: 'Plasma Heater', sprite: 'heater', animSpeed: 8, consume: { hydrogen: 0.5 }, produce: { plasma: 0.15 }, power: 5 },
                { name: 'Plasma Furnace', sprite: 'heater2', animSpeed: 12, consume: { hydrogen: 1.5 }, produce: { plasma: 0.6 }, power: 12,
                  upgradeCost: { titanium: 200, meteorite: 60, helium: 60 }, requires: 'outerMachines' }
            ]
        },
        // The Dyson Assembly grows in place as segments are added (see actions.js)
        dyson: {
            desc: 'Assembles Dyson segments into a structure around the Sun.', cost: { metal: 800, titanium: 150, silicon: 100 }, footprint: [3, 2], maps: ['sol'],
            unique: true, use: 'dyson', glow: 'rgba(255,210,120,A)', glowRadius: 80,
            tiers: [
                { name: 'Dyson Assembly', sprite: 'dyson', animSpeed: 1 },
                { name: 'Dyson Ring', sprite: 'dyson2', animSpeed: 2, produce: { energy: 40 }, segments: 10 },
                { name: 'Dyson Sphere', sprite: 'dyson3', animSpeed: 3, produce: { energy: 250 }, segments: 25 }
            ]
        },
        /* ---------- Interstellar ---------- */
        amdrive: {
            desc: 'Smashes Plasma and Ice together into Antimatter. Very hungry for power.', cost: { metal: 1000, titanium: 200, meteorite: 60 }, footprint: [3, 1], maps: ['sol'],
            glow: 'rgba(255,110,214,A)', glowRadius: 64,
            tiers: [
                { name: 'Antimatter Drive', sprite: 'amdrive', animSpeed: 8, consume: { plasma: 0.2, ice: 0.5 }, produce: { antimatter: 0.1 }, power: 15 },
                { name: 'Antimatter Reactor', sprite: 'amdrive2', animSpeed: 12, consume: { plasma: 0.6, ice: 1.5 }, produce: { antimatter: 0.4 }, power: 40,
                  upgradeCost: { titanium: 300, meteorite: 120, exotic: 30 }, requires: 'containment' }
            ]
        },
        starforge: {
            desc: 'A shipyard hot enough to forge a starship. Open it to build the ship, part by part.', cost: { metal: 2000, titanium: 400, meteorite: 150, plasma: 50 },
            footprint: [4, 3], maps: ['sol'], unique: true, use: 'forge', glow: 'rgba(255,170,90,A)', glowRadius: 90,
            tiers: [ { name: 'Star Forge', sprite: 'starforge', animSpeed: 3 } ]
        },
        extractor: {
            desc: 'Pulls Exotic Matter out of alien ground. Works on any world around another star.', cost: { metal: 1200, titanium: 200, antimatter: 10 }, footprint: [1, 1],
            maps: ['proxima', 'barnard', 'sirius'], glow: 'rgba(95,240,200,A)', glowRadius: 50,
            tiers: [
                { name: 'Exotic Extractor', sprite: 'extractor', animSpeed: 4, produce: { exotic: 0.15 }, power: 5 },
                { name: 'Exotic Siphon', sprite: 'extractor2', animSpeed: 7, produce: { exotic: 0.6 }, power: 15,
                  upgradeCost: { titanium: 300, antimatter: 30, exotic: 40 }, requires: 'containment' }
            ]
        },
        // Beacons claim a star system for the company; each one boosts production everywhere
        beaconProxima: {
            desc: 'Claims Alpha Centauri. Titanium, Silicon, Gold and Silver come in 50% faster everywhere.', cost: { metal: 2000, exotic: 40, antimatter: 20 },
            footprint: [1, 1], maps: ['proxima'], unique: true, bonus: { titanium: 1.5, silicon: 1.5, gold: 1.5, silver: 1.5 }, glow: 'rgba(255,120,100,A)', glowRadius: 70,
            tiers: [ { name: 'Alpha Centauri Beacon', sprite: 'beacon', animSpeed: 2 } ]
        },
        beaconBarnard: {
            desc: 'Claims Barnard\'s Star. Plasma and Antimatter come in 50% faster everywhere.', cost: { metal: 2500, exotic: 60, antimatter: 30 },
            footprint: [1, 1], maps: ['barnard'], unique: true, bonus: { plasma: 1.5, antimatter: 1.5 }, glow: 'rgba(140,170,255,A)', glowRadius: 70,
            tiers: [ { name: 'Barnard\'s Beacon', sprite: 'beacon2', animSpeed: 2 } ]
        },
        beaconSirius: {
            desc: 'Claims Sirius. Science comes in twice as fast, and Energy 50% faster.', cost: { metal: 3000, exotic: 80, antimatter: 40 },
            footprint: [1, 1], maps: ['sirius'], unique: true, bonus: { science: 2, energy: 1.5 }, glow: 'rgba(220,240,255,A)', glowRadius: 70,
            tiers: [ { name: 'Sirius Beacon', sprite: 'beacon3', animSpeed: 2 } ]
        },
        stargate: {
            desc: 'A ring that folds space. Where it leads, nobody knows yet.', cost: { exotic: 200, antimatter: 100, meteorite: 300, titanium: 1000 },
            footprint: [4, 3], maps: ['sol'], unique: true, glow: 'rgba(95,240,200,A)', glowRadius: 110,
            tiers: [ { name: 'Stargate', sprite: 'stargate', animSpeed: 4 } ]
        },

        // Wonders: huge one-off buildings on Earth that boost production everywhere
        preciousWonder: {
            desc: 'A monument of Gold and Gems. Gems, Gold and Silver come in 50% faster everywhere.', cost: { gem: 400, gold: 150, silver: 150, metal: 800 },
            footprint: [4, 3], unique: true, wonder: true, bonus: { gem: 1.5, gold: 1.5, silver: 1.5 }, glow: 'rgba(255,220,120,A)', glowRadius: 90,
            tiers: [ { name: 'Precious Wonder', sprite: 'wonder_precious', animSpeed: 1 } ]
        },
        techWonder: {
            desc: 'A great computer of Silicon and Gold. Science comes in 50% faster.', cost: { silicon: 300, gold: 150, ice: 150, metal: 1000 },
            footprint: [4, 3], unique: true, wonder: true, bonus: { science: 1.5 }, glow: COOL, glowRadius: 90,
            tiers: [ { name: 'Tech Wonder', sprite: 'wonder_tech', animSpeed: 1.5 } ]
        },
        energyWonder: {
            desc: 'A reactor that tames Helium. Every Energy producer makes 25% more.', cost: { helium: 200, titanium: 300, meteorite: 100, metal: 1200 },
            footprint: [4, 3], unique: true, wonder: true, bonus: { energy: 1.25 }, glow: 'rgba(125,255,138,A)', glowRadius: 90,
            tiers: [ { name: 'Energetic Wonder', sprite: 'wonder_energy', animSpeed: 1.5 } ]
        }
    };

    // Every building's display name is its first tier's name
    Object.keys(SC.data.buildings).forEach(function (id) { SC.data.buildings[id].name = SC.data.buildings[id].tiers[0].name; });

    // Can this building go on that map?
    SC.data.buildableOn = function (type, mapId) {
        var maps = SC.data.buildings[type].maps;
        if (maps === 'any') return true;
        return (maps || ['earth']).indexOf(mapId) !== -1;
    };
}(SC));
