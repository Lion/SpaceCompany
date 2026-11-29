/*
 * Builds playable maps from the recipes in data/maps.js.
 * Tile kinds: 0 grass, 1 water, 2 sand, 3 dirt, 10 regolith, 11 space (edge of the Moon)
 */
(function (SC) {
    'use strict';

    var U = SC.util;

    function island(id, def) {
        var W = def.W, H = def.H, tiles = [], r = U.rng(def.seed);
        for (var y = 0; y < H; y++) {
            tiles.push([]);
            for (var x = 0; x < W; x++) {
                var dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
                var d = Math.sqrt(dx * dx + dy * dy) + (U.noise(x / 5, y / 5, 3) - 0.5) * 0.35;
                tiles[y].push(d > 0.95 ? 1 : d > 0.86 ? 2 : 0);
            }
        }
        var map = { id: id, name: def.name, W: W, H: H, tiles: tiles, nodes: [], spawn: def.spawn };
        var cx = def.base.x, cy = def.base.y;
        var f = def.features || {};
        // A dirt plaza around the base, and a path east that hints at where the crystals are
        if (f.plaza) for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
            if (tiles[py][px] === 0 && Math.pow((px - cx) / f.plaza.rx, 2) + Math.pow((py - cy) / f.plaza.ry, 2) < 1) tiles[py][px] = 3;
        }
        if (f.pathEast) for (var qx = cx + 4; qx < W - 4; qx++) {
            var qy = Math.round(cy + Math.sin(qx * 0.45) * 1.6);
            if (tiles[qy][qx] === 0) tiles[qy][qx] = 3;
            if (tiles[qy + 1] && tiles[qy + 1][qx] === 0 && qx % 3 === 0) tiles[qy + 1][qx] = 3;
        }
        function free(x, y) {
            if (tiles[y][x] !== 0) return false;
            if (Math.abs(x - cx) < def.clearing.rx && Math.abs(y - cy) < def.clearing.ry) return false;
            for (var i = 0; i < map.nodes.length; i++) if (Math.abs(map.nodes[i].x - x) < 2 && Math.abs(map.nodes[i].y - y) < 2) return false;
            return true;
        }
        def.nodes.forEach(function (spec) {
            var n = spec.count, tries = 0;
            while (n > 0 && tries++ < 4000) {
                var x = Math.floor(r() * W), y = Math.floor(r() * H);
                if ((spec.region && !spec.region(x, y, W, H)) || !free(x, y)) continue;
                map.nodes.push({ type: spec.type, x: x, y: y });
                n--;
            }
        });
        if (def.npc) map.npc = def.npc;
        return map;
    }

    function moon(id, def) {
        var W = def.W, H = def.H, tiles = [], r = U.rng(def.seed);
        for (var y = 0; y < H; y++) {
            tiles.push([]);
            for (var x = 0; x < W; x++) {
                var dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
                var d = Math.sqrt(dx * dx + dy * dy) + (U.noise(x / 4, y / 4, 9) - 0.5) * 0.25;
                tiles[y].push(d > 0.93 ? 11 : 10);
            }
        }
        var map = { id: id, name: def.name, W: W, H: H, tiles: tiles, nodes: [], spawn: def.spawn, craters: [] };
        for (var c = 0; c < def.craters; c++) map.craters.push({ x: 4 + r() * (W - 8), y: 4 + r() * (H - 8), r: 0.8 + r() * 2.2 });
        def.nodes.forEach(function (spec) {
            var tries = 0, placed = 0;
            while (placed < spec.count && tries++ < 3000) {
                var x = Math.floor(r() * W), yy = Math.floor(r() * H);
                if (tiles[yy][x] !== 10) continue;
                if (Math.abs(x - def.spawn.x) < 4 && Math.abs(yy - (def.spawn.y - 1)) < 3) continue;
                var ok = map.nodes.every(function (n) { return Math.abs(n.x - x) > 1 || Math.abs(n.y - yy) > 1; });
                if (ok) { map.nodes.push({ type: spec.type, x: x, y: yy }); placed++; }
            }
        });
        if (def.lander) map.lander = def.lander;
        return map;
    }

    var GENERATORS = { island: island, moon: moon };

    SC.MAPS = {};
    Object.keys(SC.data.maps).forEach(function (id) {
        var def = SC.data.maps[id];
        SC.MAPS[id] = GENERATORS[def.generator](id, def);
    });
}(SC));
