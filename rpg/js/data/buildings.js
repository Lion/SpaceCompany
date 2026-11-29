/*
 * Buildings the player can place.
 *   cost:      base cost; each extra copy costs 35% more (unless unique)
 *   rate:      resources produced per second, anywhere in the game
 *   footprint: [width, height] in tiles, anchored on the bottom row.
 *              Even widths extend right of the anchor tile, odd widths are centred.
 *   sprite:    sprite name; animSpeed: frames per second for its 2-frame animation
 *   glow:      light colour at night ('A' is replaced with alpha), glowRadius in world units
 *   use:       what happens when the player interacts with it (see actions.js)
 */
(function (SC) {
    'use strict';

    SC.data.buildings = {
        miner: {
            name: 'Miner', desc: 'Digs Metal on its own.',
            cost: { metal: 8, wood: 4 }, rate: { metal: 0.5 },
            footprint: [2, 1], sprite: 'miner', animSpeed: 5, glow: 'rgba(255,190,110,A)', glowRadius: 52
        },
        lumber: {
            name: 'Lumber Mill', desc: 'Saws Wood on its own.',
            cost: { metal: 10, wood: 6 }, rate: { wood: 0.5 },
            footprint: [2, 1], sprite: 'lumber', animSpeed: 7, glow: 'rgba(255,190,110,A)', glowRadius: 52
        },
        gemdrill: {
            name: 'Gem Drill', desc: 'Grinds out Gems slowly.',
            cost: { metal: 20, gem: 6 }, rate: { gem: 0.3 },
            footprint: [2, 1], sprite: 'gemdrill', animSpeed: 2, glow: 'rgba(255,190,110,A)', glowRadius: 52
        },
        lab: {
            name: 'Lab', desc: 'Produces Science. Research happens inside.',
            cost: { metal: 25, wood: 15, gem: 10 }, rate: { science: 0.4 },
            footprint: [3, 2], sprite: 'lab', animSpeed: 1.3, glow: 'rgba(120,190,255,A)', glowRadius: 70, use: 'lab'
        },
        pad: {
            name: 'Launch Pad', desc: 'Somewhere to build a rocket.',
            cost: { metal: 40, wood: 20, gem: 15 }, rate: {}, unique: true,
            footprint: [3, 3], sprite: 'pad', animSpeed: 0, glow: 'rgba(255,190,110,A)', glowRadius: 52, use: 'pad'
        }
    };
}(SC));
