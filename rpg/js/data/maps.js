/*
 * Map recipes. world/maps.js turns each into tiles and node positions.
 *   generator: 'island' (land surrounded by water) or 'moon' (regolith inside space)
 *   seed:      fixed so the same map is generated every time
 *   nodes:     what to scatter, how many, and where (region(x, y, W, H) -> bool)
 *   clearing:  area around the base kept free of nodes, centred on base
 *   features:  extras such as the dirt plaza and the path east
 *   npc / lander: fixed characters and vehicles (tile coordinates)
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
            npc: { x: 21, y: 16, name: 'Foreman Ada', look: 'foreman' }
        },
        moon: {
            name: 'The Moon', generator: 'moon', W: 40, H: 30, seed: 4242,
            spawn: { x: 20, y: 16 }, craters: 14,
            nodes: [ { type: 'lunarite', count: 16 } ],
            lander: { x: 20, y: 14 }
        }
    };
}(SC));
