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
    SC.blocked = function (x, y) { return !SC.walkableTile(SC.tileAt(x, y)) || taken(x, y); };
    function taken(x, y) { var e = SC.entityAt(x, y); return !!e && !e.npc; }      // (you can walk through people and cats: nobody can shut you in)
    // Is somebody standing there? Not somewhere to put you down
    SC.occupied = function (x, y) { var e = SC.entityAt(x, y); return !!e && !!e.npc && !e.npc.cat; };
    // Are your feet touching this tile?
    SC.underfoot = function (x, y) { var p = S.player; return x >= Math.floor((p.x - 9) / TILE) && x <= Math.floor((p.x + 9) / TILE) && y >= Math.floor((p.y + 1) / TILE) && y <= Math.floor((p.y + 11) / TILE); };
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
        if (e.kind === 'npc') return e.npc.cat ? 'Stroke' : 'Talk';
        if (e.kind === 'wild') return SC.wildLabel(e.w);
        if (e.kind === 'prop' && e.prop.kind === 'plot') return SC.plotLabel(e.prop);
        if (e.kind === 'prop') return e.prop.label || (e.prop.kind === 'cache' ? 'Open' : 'Inspect');
        if (e.kind === 'lander') return 'Rocket';
        var use = SC.data.buildings[e.b.type].use;
        if (use === 'lab') return 'Enter Lab';
        if (use === 'warehouse') return 'Storage';
        if (use === 'pad') return S.rocket ? 'Launch' : 'Launch Pad';
        return 'Open ' + SC.tier(e.b).name;
    };

    // ...and as a picture (the sprite act_<icon>), which is what floats over it
    var ICONS = [[/^(Read|Check email)/, 'read'], [/^(Look|Inspect|Watch)/, 'look'], [/^(Leave|Go |Board|Back )/, 'door'], [/^Browse/, 'bag'], [/^(Drink|Order|Make coffee)/, 'mug'], [/^Start a song/, 'music'], [/^Bus/, 'bus'], [/^Chop/, 'axe'], [/^(Mine|Chip|Break|Harvest)/, 'pick'], [/^Collect/, 'drop'], [/^Talk/, 'talk'], [/^Stroke/, 'pet'], [/^(Rocket|Launch)/, 'rocket'], [/^Enter Lab/, 'flask'], [/^Storage/, 'box']];
    SC.iconFor = function (e) {
        if (e.kind === 'wild') return SC.wildIcon(e.w);
        if (e.kind === 'prop' && e.prop.kind === 'plot') return SC.plotStage(e.prop) % 3 ? 'look' : SC.plotStage(e.prop) ? 'hand' : 'spade';
        if (e.kind === 'prop' && e.prop.kind === 'cache') return 'chest';
        if (e.kind === 'building' && !/^(lab|warehouse|pad)$/.test(SC.data.buildings[e.b.type].use)) return 'gear';
        var text = SC.promptFor(e); for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(text)) return ICONS[i][1];
        return 'hand';
    };
    // The tiles something stands on
    SC.tilesOf = function (e) {
        if (e.kind === 'building') return SC.footprint(e.b.type, e.b.x, e.b.y);
        if (e.kind !== 'prop') return [{ x: e.x, y: e.y }];
        var p = e.prop, out = []; for (var y = p.y - (p.footprint[1] || 1) + 1; y <= p.y; y++) for (var x = p.x; x < p.x + p.footprint[0]; x++) out.push({ x: x, y: y });
        return out;
    };
    /*
     * What a tap at (x, y) means, in world units, if not just the ground. You can tap any part of
     * a thing's picture (the top of a signpost, a roof) or the bubble over it, and small things
     * have some room around them. size: how big a target should be at least
     */
    SC.pick = function (x, y, size) {
        return turnFor(pick(x, y, size), function (o) { var b = SC.boxOf(o); return b && x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1; });
    };
    // Two people in the same spot: when you've just heard from one, it's the other's turn
    function turnFor(e, there) {
        if (!e || !e.npc || e.npc.cat || e.npc !== SC.rt.spoke) return e;
        var ns = SC.map().npcs; for (var i = 0; i < ns.length; i++) { var o = ns[i], q = { kind: 'npc', npc: o, x: o.x, y: o.y }; if (o !== e.npc && !o.cat && o.x >= 0 && (!o.life || o.life.show >= 1) && there(q)) return q; }
        return e;
    }
    function pick(x, y, size) {
        var T = TILE, tx = Math.floor(x / T), ty = Math.floor(y / T), pr = SC.rt.prompt, best = null, score = 1e9, seen = [];
        if (pr && Math.abs(x - pr.x) < Math.max(14, size / 2) && Math.abs(y - pr.y) < Math.max(14, size / 2)) { var now = SC.nearbyTarget(); if (now) return now; }
        var here = SC.entityAt(tx, ty), big = here && SC.interactable(here) && SC.boxOf(here); if (big && big.x1 - big.x0 < 40) return here;
        for (var cy = ty - 1; cy <= ty + 7; cy++) for (var cx = tx - 6; cx <= tx + 6; cx++) {
            var e = SC.entityAt(cx, cy); if (!SC.interactable(e)) continue;
            var key = e.prop || e.b || e.npc || e; if (seen.indexOf(key) >= 0) continue; seen.push(key);
            var b = SC.boxOf(e); if (!b) continue;
            // Trees and rocks stand close together with ground between them, so they have to be hit squarely
            var node = e.kind === 'node', w = b.x1 - b.x0, h = b.y1 - b.y0, mx = node ? -w * 0.2 : Math.max(4, (size - w) / 2), my = node ? -h * 0.1 : Math.max(4, (size - h) / 2);
            var dx = Math.max(b.x0 - x, x - b.x1, 0), dy = Math.max(b.y0 - y, y - b.y1, 0); if (x < b.x0 - mx || x > b.x1 + mx || y < b.y0 - my || y > b.y1 + my) continue;
            // On the picture beats near it, unless it's a building and there's something small just by your finger
            var off = Math.hypot(dx, dy), cat = e.npc && e.npc.cat, small = w < 40 && !node && !cat, s = off ? (off < 8 && small ? 300 : 2000) + off : (small ? 200 : w < 40 ? 500 : 1000) - (b.y1 - y) / 10;
            // The very tile you tapped: one of your machines beats a tree or a cat that's in the way of it
            if (big && key === (here.prop || here.b || here.npc || here)) s = here.b ? 150 : 400;
            if (s < score) { score = s; best = e; }
        }
        // Something passing through
        (SC.rt.wild || []).forEach(function (w) { var o = { kind: 'wild', w: w, x: w.x, y: w.y }, b = SC.boxOf(o), m = Math.max(6, (size - 14) / 2); if (!b || x < b.x0 - m || x > b.x1 + m || y < b.y0 - m || y > b.y1 + m) return; var s = 180 + Math.hypot(x - (b.x0 + b.x1) / 2, y - (b.y0 + b.y1) / 2); if (s < score) { score = s; best = o; } });
        if (best && best.w) return best;
        if (!best) return big ? here : null;
        // Go for the nearest part of it
        var tiles = SC.tilesOf(best).sort(function (a, b) { return Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty); });
        return (best.npc ? best : SC.entityAt(tiles[0].x, tiles[0].y)) || best;
    }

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
            var e = SC.entityAt(p.x + dx, p.y + dy);
            if (!SC.interactable(e) || (!dx && !dy && !e.npc)) continue;      // (you can be standing where somebody is)
            var score = (dx === face[0] && dy === face[1]) ? 0 : (Math.abs(dx) + Math.abs(dy));
            if (e.npc && e.npc.cat) score += 3;      // a cat at your heels doesn't come between you and anyone else
            if (score < bestScore) { best = e; bestScore = score; }
        }
        (SC.rt.wild || []).forEach(function (w) { var d = Math.hypot(w.fx + 0.5 - S.player.x / TILE, w.fy + 0.5 - S.player.y / TILE); if (d < 1.5 && d + 0.3 < bestScore) { best = { kind: 'wild', w: w, x: w.x, y: w.y }; bestScore = d + 0.3; } });
        return turnFor(best, function (o) { return o.x === best.x && o.y === best.y; });
    };

    // The shortest walk to a tile where goal(x, y) is true, as a list of tiles, or null. Diagonal
    // steps are allowed, but not through the gap between two corners or across the corner of anything
    var STEPS = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [-1, 1, 14], [1, -1, 14], [-1, -1, 14]];
    SC.findPath = function (sx, sy, goal) {
        var m = SC.map(), W = m.W, H = m.H, start = sx + sy * W;
        var prev = new Int32Array(W * H).fill(-1), cost = new Int32Array(W * H).fill(1e9), wall = new Int8Array(W * H).fill(-1), lists = [[start]];
        function open(x, y) { if (x < 0 || y < 0 || x >= W || y >= H) return false; var i = x + y * W; if (wall[i] < 0) wall[i] = SC.blocked(x, y) ? 1 : SC.occupied(x, y) ? 2 : 0; return wall[i] !== 1; }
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
                var s = STEPS[k], nx = x + s[0], ny = y + s[1], id = nx + ny * W, n;
                if (!open(nx, ny) || cost[id] <= (n = c + s[2] + (wall[id] === 2 ? 24 : 0)) ||      // round people if there's room, through them if not
                    (k > 3 && (!open(nx, y) || !open(x, ny)))) continue;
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
            for (var ty = Math.floor((y + 1) / T); ty <= Math.floor((y + 11) / T); ty++) for (var tx = Math.floor((x - 9) / T); tx <= Math.floor((x + 9) / T); tx++) if (SC.blocked(tx, ty) || SC.occupied(tx, ty)) return false;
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
