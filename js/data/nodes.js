/*
 * Harvestable things in the world.
 *   label:  interaction prompt
 *   gives:  resource gained per swing
 *   hp:     swings before it is used up
 *   regrow: seconds until it comes back
 *   sprite / spriteDone: sprite names
 *   called: how a message puts it ("Goes on an oil seep")     rich: how a rich one looks, if it's a seep
 *   big:    { hp, sprite, spriteDone } for a full-size outcrop, the kind that stands on a deposit
 *   requires: research needed before it can be harvested; until then the
 *             player can only inspect it (lockedLabel / locked dialogue)
 */
(function (SC) {
    'use strict';

    SC.data.nodes = {
        tree:     { label: 'Chop tree',     gives: 'wood',     hp: 4, regrow: 25, sprite: 'tree',     spriteDone: 'stump',        sway: true },
        rock:     { label: 'Mine rock',     gives: 'metal',    hp: 4, regrow: 30, sprite: 'rock',     spriteDone: 'rockDone', big: { hp: 8, sprite: 'oreRock', spriteDone: 'oreRockDone' } },
        crystal:  { label: 'Mine crystal',  gives: 'gem',      hp: 3, regrow: 40, sprite: 'crystal',  spriteDone: 'crystalDone',  sparkle: true, big: { hp: 6, sprite: 'gemRock', spriteDone: 'gemRockDone' } },
        oil:      { label: 'Collect oil',   gives: 'oil',      hp: 5, regrow: 30, sprite: 'oil',      spriteDone: 'oilDone',      sparkle: true,
                    requires: 'oil', lockedLabel: 'Inspect', called: 'an oil seep', rich: { sprite: 'oilGusher', spriteDone: 'oilGusherDone' },
                    locked: function () {
                        return SC.buildingCount('lab') ? ['Black, sticky and smelly. That\'s crude oil!', 'Research Oil Processing at the Lab and we can put it to work.']
                            : ['Black, sticky and smelly. Some kind of oil?', 'We\'ll need a Lab to work out what it\'s good for.'];
                    } },
        lunarite: { label: 'Mine lunarite', gives: 'lunarite', hp: 3, regrow: 35, sprite: 'lunarite', spriteDone: 'lunariteDone', sparkle: true },
        vent:     { label: 'Collect methane', gives: 'methane', hp: 4, regrow: 30, sprite: 'vent',     spriteDone: 'ventDone',     sparkle: true },
        tiore:    { label: 'Mine titanium', gives: 'titanium', hp: 4, regrow: 40, sprite: 'tiore',    spriteDone: 'tioreDone' },
        silica:   { label: 'Mine silicon',  gives: 'silicon',  hp: 3, regrow: 40, sprite: 'silica',   spriteDone: 'silicaDone',   sparkle: true },
        goldrock: { label: 'Mine gold',     gives: 'gold',     hp: 3, regrow: 50, sprite: 'goldrock', spriteDone: 'goldrockDone', sparkle: true },
        silverrock: { label: 'Mine silver', gives: 'silver',   hp: 3, regrow: 45, sprite: 'silverrock', spriteDone: 'silverrockDone', sparkle: true },
        icecrystal: { label: 'Chip ice',    gives: 'ice',      hp: 4, regrow: 35, sprite: 'icecrystal', spriteDone: 'icecrystalDone', sparkle: true },
        flare:      { label: 'Collect plasma', gives: 'plasma', hp: 2, regrow: 60, sprite: 'flare', spriteDone: 'flareDone', sparkle: true },
        exotic:     { label: 'Harvest exotic matter', gives: 'exotic', hp: 3, regrow: 70, sprite: 'exoticnode', spriteDone: 'exoticnodeDone', sparkle: true },
        meteor:     { label: 'Break meteorite', gives: 'meteorite', hp: 3, regrow: 60, sprite: 'meteor', spriteDone: 'meteorDone', sparkle: true }
    };
    // How a particular one is: a full-size outcrop, or the ordinary kind
    SC.nodeDef = function (n) { var d = SC.data.nodes[n.type]; return n.big && d.big ? Object.assign({}, d, d.big) : n.rich && d.rich ? Object.assign({}, d, d.rich) : d; };

    /*
     * Deposits: ground that's rich in something. A machine with `on` (data/buildings.js) has to stand
     * on its own kind, and nothing else may. They never run out. Rich ground gives RICH more
     *   name: where it is, for messages     keep: who it's for
 * Other worlds have theirs in their own files (`deposits`), where they also say how the ground looks (`look`)
     */
    SC.data.RICH = 0.5;
    SC.data.deposits = {
        ore:  { name: 'the ore bank',       keep: 'Miners' },
        gem:  { name: 'the crystal hollow', keep: 'Gem Drills' },
        wood: { name: 'the wood',           keep: 'Lumber Mills' }
    };
}(SC));
