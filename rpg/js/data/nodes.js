/*
 * Harvestable things in the world.
 *   label:  interaction prompt
 *   gives:  resource gained per swing
 *   hp:     swings before it is used up
 *   regrow: seconds until it comes back
 *   sprite / spriteDone: sprite names (Art.get)
 */
(function (SC) {
    'use strict';

    SC.data.nodes = {
        tree:     { label: 'Chop tree',     gives: 'wood',     hp: 4, regrow: 25, sprite: 'tree',     spriteDone: 'stump',        sway: true },
        rock:     { label: 'Mine rock',     gives: 'metal',    hp: 4, regrow: 30, sprite: 'rock',     spriteDone: 'rockDone' },
        crystal:  { label: 'Mine crystal',  gives: 'gem',      hp: 3, regrow: 40, sprite: 'crystal',  spriteDone: 'crystalDone',  sparkle: true },
        lunarite: { label: 'Mine lunarite', gives: 'lunarite', hp: 3, regrow: 35, sprite: 'lunarite', spriteDone: 'lunariteDone', sparkle: true }
    };
}(SC));
