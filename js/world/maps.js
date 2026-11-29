/*
 * Builds playable maps from the recipes in data/maps.js.
 * Tile kinds: 0 grass, 1 water, 2 sand, 3 dirt, 10 ground (planets and moons), 11 space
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
        var map = { id: id, name: def.name, W: W, H: H, tiles: tiles, nodes: [], spawn: def.spawn, look: def.look || {} };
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
        setNpcs(map, def);
        return map;
    }

    // People on a map: def.npcs (a list) or def.npc (one). map.npc is the first, for convenience.
    function setNpcs(map, def) {
        map.npcs = def.npcs || (def.npc ? [def.npc] : []);
        map.npc = map.npcs[0] || null;
    }

    /*
     * Ground floating in space (the Moon, planets, asteroids). The shape is one
     * round blob, or several overlapping ones (look.blobs: [x, y, radius]).
     * Ground that can't be walked to from the landing site is removed, so
     * everything on the map is reachable.
     */
    function planet(id, def) {
        var W = def.W, H = def.H, tiles = [], r = U.rng(def.seed), look = def.look || {};
        var blobs = look.blobs || null;
        for (var y = 0; y < H; y++) {
            tiles.push([]);
            for (var x = 0; x < W; x++) {
                var solid;
                if (look.rect) {
                    // A station deck: a plain rectangle
                    solid = x >= look.rect[0] && y >= look.rect[1] && x <= look.rect[2] && y <= look.rect[3];
                } else if (blobs) {
                    var best = 9;
                    blobs.forEach(function (b) { best = Math.min(best, Math.hypot(x - b[0], (y - b[1]) * 1.15) / b[2]); });
                    solid = best + (U.noise(x / 3, y / 3, def.seed % 97) - 0.5) * 0.5 < 1;
                } else {
                    var dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
                    solid = Math.sqrt(dx * dx + dy * dy) + (U.noise(x / 4, y / 4, 9) - 0.5) * 0.25 <= 0.93;
                }
                tiles[y].push(solid ? 10 : 11);
            }
        }
        // Keep only ground connected to the landing site
        var keep = new Uint8Array(W * H), q = [def.spawn.x + def.spawn.y * W];
        tiles[def.spawn.y][def.spawn.x] = 10; keep[q[0]] = 1;
        while (q.length) {
            var cur = q.pop(), cx = cur % W, cy = (cur / W) | 0;
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
                var nx = cx + d[0], ny = cy + d[1], id2 = nx + ny * W;
                if (nx >= 0 && ny >= 0 && nx < W && ny < H && !keep[id2] && tiles[ny][nx] === 10) { keep[id2] = 1; q.push(id2); }
            });
        }
        for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) if (!keep[xx + yy * W]) tiles[yy][xx] = 11;

        var map = { id: id, name: def.name, W: W, H: H, tiles: tiles, nodes: [], spawn: def.spawn, craters: [], look: look };
        for (var c = 0; c < (look.craters || 0); c++) map.craters.push({ x: 4 + r() * (W - 8), y: 4 + r() * (H - 8), r: 0.8 + r() * 2.2 });
        var fixed = [def.spawn, def.lander].concat(def.npcs || [def.npc]).filter(Boolean);
        def.nodes.forEach(function (spec) {
            var tries = 0, placed = 0;
            while (placed < spec.count && tries++ < 3000) {
                var x = Math.floor(r() * W), y2 = Math.floor(r() * H);
                if (tiles[y2][x] !== 10 || (spec.region && !spec.region(x, y2, W, H))) continue;
                if (fixed.some(function (f) { return Math.abs(x - f.x) < 4 && Math.abs(y2 - (f.y - 1)) < 3; })) continue;
                // Leave a gap around every node so paths never get sealed off
                var ok = map.nodes.every(function (n) { return Math.abs(n.x - x) > 1 || Math.abs(n.y - y2) > 1; });
                if (ok) { map.nodes.push({ type: spec.type, x: x, y: y2 }); placed++; }
            }
        });
        if (def.lander) map.lander = def.lander;
        setNpcs(map, def);
        return map;
    }

    var GENERATORS = { island: island, planet: planet };

    SC.MAPS = {};
    Object.keys(SC.data.maps).forEach(function (id) {
        var def = SC.data.maps[id];
        SC.MAPS[id] = GENERATORS[def.generator](id, def);
    });
}(SC));
