/*
 * Questions about the world: what is on a tile, what can be walked on,
 * what the player can interact with, and how to walk somewhere.
 */
(function (SC) {
    'use strict';

    var S = SC.S, TILE = SC.TILE;

    SC.tileAt = function (x, y) {
        var m = SC.map();
        if (x < 0 || y < 0 || x >= m.W || y >= m.H) return -1;
        return m.tiles[y][x];
    };
    SC.walkableTile = function (t) { return t === 0 || t === 2 || t === 3 || t === 10 || t === 12 || t === 14 || t === 20; };

    // Tiles covered by a building of this type anchored at (x, y)
    SC.footprint = function (type, x, y) {
        var f = SC.data.buildings[type].footprint || [1, 1], x0 = x - Math.floor((f[0] - 1) / 2), out = [];
        for (var yy = y - f[1] + 1; yy <= y; yy++) for (var xx = x0; xx < x0 + f[0]; xx++) out.push({ x: xx, y: yy });
        return out;
    };
    function inFootprint(b, x, y) {
        var f = SC.data.buildings[b.type].footprint || [1, 1], x0 = b.x - Math.floor((f[0] - 1) / 2);
        return x >= x0 && x < x0 + f[0] && y <= b.y && y > b.y - f[1];
    }

    // Which props stand on each tile, rebuilt when props come and go. Rugs, tall grass and
    // the like (pass) can be walked over, and so can archways through buildings (holes).
    function propGrid(m) {
        var ps = m.props || [];
        if (m._grid && m._gridN === ps.length) return m._grid;
        var grid = {};
        ps.forEach(function (p, i) {
            if (p.kind === 'rug' || p.pass) return;
            for (var yy = p.y - (p.footprint[1] || 1) + 1; yy <= p.y; yy++) for (var xx = p.x; xx < p.x + p.footprint[0]; xx++) {
                if (p.holes && p.holes.indexOf(xx + ',' + yy) >= 0) continue;
                var k = yy * m.W + xx;
                (grid[k] || (grid[k] = [])).push(i);
            }
        });
        m._grid = grid; m._gridN = ps.length;
        return grid;
    }

    // Which harvestable thing is on each tile (they never move)
    function nodeGrid(m) {
        if (!m._nodes) { m._nodes = {}; m.nodes.forEach(function (n, i) { m._nodes[n.y * m.W + n.x] = i; }); }
        return m._nodes;
    }

    SC.entityAt = function (x, y) {
        var m = SC.map();
        if (x < 0 || y < 0 || x >= m.W || y >= m.H) return null;
        var ns = S.nodes[S.map], i = nodeGrid(m)[y * m.W + x];
        if (i !== undefined && !(ns[i] && ns[i].gone)) return { kind: 'node', i: i, x: x, y: y };
        var bs = S.buildings[S.map];
        for (var j = 0; j < bs.length; j++) if (inFootprint(bs[j], x, y)) return { kind: 'building', b: bs[j], x: x, y: y };
        var ps = m.props || [], cell = propGrid(m)[y * m.W + x];
        if (cell) for (var ci = 0; ci < cell.length; ci++) {
            var pi = cell[ci], p = ps[pi];
            if (p.hideFlag && S.flags[p.hideFlag]) continue;   // picked up
            // Tall props (the train) are approached from their top row; town buildings from where you stand
            return { kind: 'prop', prop: p, index: pi, x: x, y: p.tall ? y : p.y - (p.footprint[1] || 1) + 1 };
        }
        for (var k = 0; k < m.npcs.length; k++) if (m.npcs[k].x === x && m.npcs[k].y === y) return { kind: 'npc', npc: m.npcs[k], x: x, y: y };
        if (m.lander && m.lander.x === x && m.lander.y === y) return { kind: 'lander', x: x, y: y };
        return null;
    };
    SC.blocked = function (x, y) { return !SC.walkableTile(SC.tileAt(x, y)) || !!SC.entityAt(x, y); };
    SC.playerTile = function () { return { x: Math.floor(S.player.x / TILE), y: Math.floor(S.player.y / TILE) }; };

    SC.interactable = function (e) {
        if (!e) return false;
        if (e.kind === 'node') return S.nodes[S.map][e.i].hp > 0;
        if (e.kind === 'building') return true; // every building can be opened
        if (e.kind === 'prop') return e.prop.kind !== 'deco' && (e.prop.kind !== 'cache' || !SC.found(S.map, e.index));
        return true;
    };
    SC.promptFor = function (e) {
        if (e.kind === 'node') {
            var nd = SC.data.nodes[SC.map().nodes[e.i].type];
            return nd.requires && !SC.researched(nd.requires) ? nd.lockedLabel || 'Inspect' : nd.label;
        }
        if (e.kind === 'npc') return 'Talk';
        if (e.kind === 'prop') return e.prop.label || (e.prop.kind === 'cache' ? 'Open' : 'Inspect');
        if (e.kind === 'lander') return 'Rocket';
        var use = SC.data.buildings[e.b.type].use;
        if (use === 'lab') return 'Enter Lab';
        if (use === 'warehouse') return 'Storage';
        if (use === 'pad') return S.rocket ? 'Launch' : 'Launch Pad';
        return 'Open ' + SC.tier(e.b).name;
    };

    // The thing you would interact with: adjacent, preferring the one you face
    SC.nearbyTarget = function () {
        // In bed, the only thing within reach is that alarm clock
        if (S.flags.inBed) {
            var m0 = SC.map(), ai = (m0.props || []).findIndex(function (p) { return p.id === 'alarm'; });
            if (ai >= 0) return { kind: 'prop', prop: m0.props[ai], index: ai, x: m0.props[ai].x, y: m0.props[ai].y };
        }
        var p = SC.playerTile(), best = null, bestScore = 9;
        var face = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[S.player.dir];
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            var e = SC.entityAt(p.x + dx, p.y + dy);
            if (!SC.interactable(e)) continue;
            var score = (dx === face[0] && dy === face[1]) ? 0 : (Math.abs(dx) + Math.abs(dy));
            if (score < bestScore) { best = e; bestScore = score; }
        }
        return best;
    };

    // The shortest walk to a tile where goal(x, y) is true, as a list of tiles, or null. Diagonal
    // steps are allowed, but not through the gap between two corners or across the corner of anything
    var STEPS = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [-1, 1, 14], [1, -1, 14], [-1, -1, 14]];
    SC.findPath = function (sx, sy, goal) {
        var m = SC.map(), W = m.W, H = m.H, start = sx + sy * W;
        var prev = new Int32Array(W * H).fill(-1), cost = new Int32Array(W * H).fill(1e9), wall = new Int8Array(W * H).fill(-1), lists = [[start]];
        function open(x, y) { if (x < 0 || y < 0 || x >= W || y >= H) return false; var i = x + y * W; if (wall[i] < 0) wall[i] = SC.blocked(x, y) ? 1 : 0; return !wall[i]; }
        cost[start] = 0;
        // lists[c] holds the tiles that can be reached at a cost of c: nearest first
        for (var c = 0; c < lists.length; c++) for (var head = 0, list = lists[c] || []; head < list.length; head++) {
            var cur = list[head], x = cur % W, y = (cur / W) | 0; if (cost[cur] !== c) continue;
            if (goal(x, y)) {
                var path = [];
                while (cur !== start) { path.unshift({ x: cur % W, y: (cur / W) | 0 }); cur = prev[cur]; }
                return path;
            }
            for (var k = 0; k < 8; k++) {
                var s = STEPS[k], nx = x + s[0], ny = y + s[1], id = nx + ny * W, n = c + s[2];
                if (!open(nx, ny) || cost[id] <= n || (k > 3 && (!open(nx, y) || !open(x, ny)))) continue;
                cost[id] = n; prev[id] = cur; (lists[n] = lists[n] || []).push(id);
            }
        }
        return null;
    };

    // Is there room to walk in a straight line between two points (in world units)?
    function clearWalk(ax, ay, bx, by) {
        var T = SC.TILE, n = Math.ceil(Math.hypot(bx - ax, by - ay) / 4);
        for (var i = 1; i <= n; i++) {
            var x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
            for (var ty = Math.floor((y + 1) / T); ty <= Math.floor((y + 11) / T); ty++) for (var tx = Math.floor((x - 9) / T); tx <= Math.floor((x + 9) / T); tx++) if (SC.blocked(tx, ty)) return false;
        }
        return true;
    }
    // Set off for the nearest tile where goal(x, y) is true, then use target if there is one. The
    // route keeps only its turns, so on open ground you walk straight there, whatever the angle
    SC.walkTo = function (goal, target) {
        // Start from the tile your feet are in: against the foot of a wall, your middle is in the wall's
        var T = SC.TILE, path = SC.findPath(Math.floor(S.player.x / T), Math.floor((S.player.y + 6) / T), goal), out = [], ax = S.player.x, ay = S.player.y;
        for (var i = 0; path && i < path.length;) {
            var j = Math.min(path.length - 1, i + 40);
            while (j > i && !clearWalk(ax, ay, (path[j].x + 0.5) * T, (path[j].y + 0.5) * T)) j--;
            out.push(path[j]); ax = (path[j].x + 0.5) * T; ay = (path[j].y + 0.5) * T; i = j + 1;
        }
        SC.rt.path = path && out; SC.rt.pathTarget = path && target || null; SC.rt.stuck = SC.rt.tries = 0;
        if (path && !out.length) { SC.rt.path = SC.rt.pathTarget = null; if (target) SC.interact(target); }     // already there
        return !!path;
    };
}(SC));
