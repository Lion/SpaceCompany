/*
 * Harvestable things in the world.
 *   label:  interaction prompt
 *   gives:  resource gained per swing
 *   hp:     swings before it is used up
 *   regrow: seconds until it comes back
 *   sprite / spriteDone: sprite names (Art.get)
 *   requires: research needed before it can be harvested; until then the
 *             player can only inspect it (lockedLabel / locked dialogue)
 */
(function (SC) {
    'use strict';

    SC.data.nodes = {
        tree:     { label: 'Chop tree',     gives: 'wood',     hp: 4, regrow: 25, sprite: 'tree',     spriteDone: 'stump',        sway: true },
        rock:     { label: 'Mine rock',     gives: 'metal',    hp: 4, regrow: 30, sprite: 'rock',     spriteDone: 'rockDone' },
        crystal:  { label: 'Mine crystal',  gives: 'gem',      hp: 3, regrow: 40, sprite: 'crystal',  spriteDone: 'crystalDone',  sparkle: true },
        oil:      { label: 'Collect oil',   gives: 'oil',      hp: 5, regrow: 30, sprite: 'oil',      spriteDone: 'oilDone',      sparkle: true,
                    requires: 'oil', lockedLabel: 'Inspect',
                    locked: function () {
                        return SC.buildingCount('lab') ? ['Black, sticky and smelly. That\'s crude oil!', 'Research Oil Processing at the Lab and we can put it to work.']
                            : ['Black, sticky and smelly. Some kind of oil?', 'We\'ll need a Lab to work out what it\'s good for.'];
                    } },
        lunarite: { label: 'Mine lunarite', gives: 'lunarite', hp: 3, regrow: 35, sprite: 'lunarite', spriteDone: 'lunariteDone', sparkle: true }
    };
}(SC));
