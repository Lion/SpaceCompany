/*
 * Builds playable maps from the recipes in data/maps.js.
 * Tile kinds: 0 grass, 1 water, 2 sand, 3 dirt, 10 ground (planets and moons), 11 space,
 * 20 floor, 21 wall and 22 railway track (indoors)
 */
(function (SC) {
    'use strict';

    var U = SC.util;

    /*
     * Points of interest (landmarks and supply caches) from def.pois, placed on
     * open ground well away from the landing site. Placed before harvestable
     * nodes so nodes keep clear of them.
     */
    function placePois(map, def, isGround) {
        var r = U.rng(def.seed + 99), W = map.W, H = map.H, from = def.base || def.spawn;
        var minDist = Math.min(W, H) * 0.28;
        map.props = [];
        (def.pois || []).forEach(function (spec) {
            var n = spec.kind === 'cache' ? spec.count : 1, tries = 0;
            while (n > 0 && tries++ < 4000) {
                var x = 2 + Math.floor(r() * (W - 4)), y = 2 + Math.floor(r() * (H - 4));
                if (Math.hypot(x - from.x, y - from.y) < minDist) continue;
                var fw = (spec.footprint || [1, 1])[0], ok = true;
                for (var dy = -1; dy <= 1 && ok; dy++) for (var dx = -1; dx <= fw; dx++) if (!isGround(x + dx, y + dy)) { ok = false; break; }
                if (!ok || map.props.some(function (p) { return Math.abs(p.x - x) < 5 && Math.abs(p.y - y) < 4; })) continue;
                var prop = { x: x, y: y, kind: spec.kind, sprite: spec.sprite, footprint: spec.footprint || [1, 1] };
                if (spec.kind === 'lore') { prop.id = spec.id; prop.name = spec.name; prop.lines = spec.lines; prop.reward = spec.reward; }
                else prop.loot = spec.loot;
                map.props.push(prop);
                n--;
            }
        });
        (def.props || []).forEach(function (p) { map.props.push(p); });   // fixed props (the office)
    }
    function nearProp(map, x, y) {
        return (map.props || []).some(function (p) { return x >= p.x - 1 && x <= p.x + p.footprint[0] && Math.abs(y - p.y) <= 1; });
    }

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
        // Ponds out in the countryside, with sandy shores
        if (f.lakes) {
            var lr = U.rng(def.seed + 7), made = 0, lt = 0;
            while (made < f.lakes && lt++ < 400) {
                var lx = 6 + lr() * (W - 12), ly = 6 + lr() * (H - 12), rad = 2 + lr() * 1.8;
                if (Math.hypot(lx - cx, ly - cy) < 17) continue;
                var clear = true;
                for (var yy0 = Math.floor(ly - rad - 2); yy0 <= ly + rad + 2 && clear; yy0++) for (var xx0 = Math.floor(lx - rad * 1.4 - 2); xx0 <= lx + rad * 1.4 + 2; xx0++) {
                    if (!tiles[yy0] || tiles[yy0][xx0] !== 0) { clear = false; break; }
                }
                if (!clear) continue;
                for (var yy1 = Math.floor(ly - rad - 1); yy1 <= ly + rad + 1; yy1++) for (var xx1 = Math.floor(lx - rad * 1.4 - 1); xx1 <= lx + rad * 1.4 + 1; xx1++) {
                    var dd = Math.hypot((xx1 - lx) / 1.4, yy1 - ly) + (U.noise(xx1 / 2, yy1 / 2, 51) - 0.5) * 0.9;
                    if (dd < rad) tiles[yy1][xx1] = 1; else if (dd < rad + 1 && tiles[yy1][xx1] === 0) tiles[yy1][xx1] = 2;
                }
                made++;
            }
        }
        placePois(map, def, function (x, y) { return tiles[y] && tiles[y][x] === 0 && (Math.abs(x - cx) >= def.clearing.rx || Math.abs(y - cy) >= def.clearing.ry); });
        function free(x, y) {
            if (tiles[y][x] !== 0) return false;
            if (Math.abs(x - cx) < def.clearing.rx && Math.abs(y - cy) < def.clearing.ry) return false;
            for (var i = 0; i < map.nodes.length; i++) if (Math.abs(map.nodes[i].x - x) < 2 && Math.abs(map.nodes[i].y - y) < 2) return false;
            return !nearProp(map, x, y);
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
        placePois(map, def, function (x, y) { return tiles[y] && tiles[y][x] === 10 && !fixed.some(function (f) { return Math.abs(x - f.x) < 4 && Math.abs(y - f.y) < 4; }); });
        def.nodes.forEach(function (spec) {
            var tries = 0, placed = 0;
            while (placed < spec.count && tries++ < 3000) {
                var x = Math.floor(r() * W), y2 = Math.floor(r() * H);
                if (tiles[y2][x] !== 10 || (spec.region && !spec.region(x, y2, W, H))) continue;
                if (fixed.some(function (f) { return Math.abs(x - f.x) < 4 && Math.abs(y2 - (f.y - 1)) < 3; })) continue;
                // Leave a gap around every node so paths never get sealed off
                var ok = !nearProp(map, x, y2) && map.nodes.every(function (n) { return Math.abs(n.x - x) > 1 || Math.abs(n.y - y2) > 1; });
                if (ok) { map.nodes.push({ type: spec.type, x: x, y: y2 }); placed++; }
            }
        });
        if (def.lander) map.lander = def.lander;
        setNpcs(map, def);
        return map;
    }

    // A room: walls all round (two tiles tall at the top), floor inside, and fixed props
    function room(id, def) {
        var W = def.W, H = def.H, tiles = [];
        for (var y = 0; y < H; y++) {
            tiles.push([]);
            for (var x = 0; x < W; x++) {
                var wall = y < 2 || y === H - 1 || x === 0 || x === W - 1;
                // Railway tracks run right through the side walls
                var track = def.tracks && y >= def.tracks[0] && y <= def.tracks[1];
                tiles[y].push(track ? 22 : wall ? 21 : 20);
            }
        }
        var map = { id: id, name: def.name, W: W, H: H, tiles: tiles, nodes: [], spawn: def.spawn, look: def.look || {}, props: [] };
        (def.props || []).forEach(function (p) {
            var o = {}; for (var k in p) o[k] = p[k];
            o.footprint = p.footprint || [1, 1];
            map.props.push(o);
        });
        setNpcs(map, def);
        return map;
    }

    var GENERATORS = { island: island, planet: planet, room: room };

    SC.MAPS = {};
    Object.keys(SC.data.maps).forEach(function (id) {
        var def = SC.data.maps[id];
        SC.MAPS[id] = GENERATORS[def.generator](id, def);
    });
}(SC));
