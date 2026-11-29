/*
 * Resources.
 *   short: shorter name for the resource panel (optional)
 *   cap:   starting storage limit (raise it at the Warehouse); null means no limit
 *   order: the order they appear in the HUD once discovered
 */
(function (SC) {
    'use strict';

    SC.data.resources = {
        metal:    { name: 'Metal',       color: '#b8c4d6', cap: 50 },
        wood:     { name: 'Wood',        color: '#c58b4a', cap: 50 },
        gem:      { name: 'Gems',        color: '#7ee0ff', cap: 50 },
        charcoal: { name: 'Charcoal',    color: '#8a8a96', cap: 50 },
        oil:      { name: 'Oil',         color: '#5a5f6e', cap: 50 },
        energy:   { name: 'Energy',      color: '#ffd166', cap: 100 },   // raised by Batteries, not the Warehouse
        science:  { name: 'Science',     color: '#b69cff', cap: null },
        fuel:     { name: 'Rocket Fuel', short: 'Fuel', color: '#ff7b6b', cap: 50 },
        lunarite: { name: 'Lunarite',    color: '#d9e6ff', cap: 50 },
        methane:  { name: 'Methane',     color: '#f2d36b', cap: 50 },
        titanium: { name: 'Titanium',    color: '#c39cff', cap: 50 },
        silicon:  { name: 'Silicon',     color: '#ff8f7a', cap: 50 },
        gold:     { name: 'Gold',        color: '#ffcf4a', cap: 50 },
        silver:   { name: 'Silver',      color: '#dfe6ee', cap: 50 },
        ice:      { name: 'Ice',         color: '#a8e6ff', cap: 50 },
        hydrogen: { name: 'Hydrogen',    color: '#8fd8ff', cap: 50 },
        helium:   { name: 'Helium',      color: '#ffb8e8', cap: 50 },
        meteorite:{ name: 'Meteorite',   color: '#b48cff', cap: 50 },
        plasma:   { name: 'Plasma',      color: '#ff9a4a', cap: 50 },
        antimatter: { name: 'Antimatter', color: '#ff6bd6', cap: 50 },
        exotic:   { name: 'Exotic Matter', short: 'Exotic', color: '#5ff0c8', cap: 50 }
    };

    SC.data.resourceOrder = ['metal', 'wood', 'gem', 'charcoal', 'oil', 'energy', 'science', 'fuel',
        'lunarite', 'methane', 'titanium', 'silicon', 'gold', 'silver',
        'ice', 'hydrogen', 'helium', 'meteorite', 'plasma', 'antimatter', 'exotic'];

    // Raising a storage cap at the Warehouse costs a full store of that resource,
    // plus some Metal for the shelving (as in the classic game). Doubles the cap.
    SC.data.storageUpgradeCost = function (r, cap) {
        if (r === 'metal') return { metal: cap };
        if (r === 'fuel') return { metal: cap, oil: Math.ceil(cap * 0.5) };
        var cost = {}; cost[r] = cap; cost.metal = Math.ceil(cap * 0.4);
        return cost;
    };
}(SC));
