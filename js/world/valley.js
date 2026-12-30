/*
 * Builds a map from a drawing: the valley on Earth (data/valley.js), and every other world that
 * has a plan (js/data/worlds/, explained in docs/WORLDS.md).
 *
 * The plan is given a pen, and lays down ground (coast, river, roads, terraces, quays) and
 * then what stands on it, all in map tiles. Ground kinds:
 *     ~ sea, or space on a world that floats in it              r river, stream, lake or harbour water
 *     : sand                   . grass         d dirt road or track     f farmland
 *     c paving (streets, quays, piers, stone bridges)                   s paving of a square
 *     # a bank or cliff between terraces    = steps up a bank           w boards (a jetty)
 * and, away from Earth, where . is the plain ground of the place:
 *     g planted ground (moss, lawn, whatever grows there)     q a second kind of water, where a world has two (`cold` in its art)
 */
(function (SC) {
    'use strict';

    var U = SC.util, TILE_OF = { '~': 1, 'r': 1, ':': 2, '.': 0, 'd': 3, 'f': 3, 'c': 12, 's': 12, '=': 12, '#': 13, 'w': 14 },
        // Away from Earth: 10 is the ground of the place, 11 is space
        OUT_THERE = { '~': 11, 'r': 1, 'q': 1, ':': 2, '.': 10, 'g': 10, 'd': 3, 'f': 3, 'c': 12, 's': 12, '=': 12, '#': 13, 'w': 14 };

    SC.drawWorld = function (id, def) {
        var W = def.W, H = def.H, g = [], x, y, plan = SC.data.worlds[id], tileOf = plan.outside === 'sea' ? TILE_OF : OUT_THERE;
        for (y = 0; y < H; y++) { g.push([]); for (x = 0; x < W; x++) g[y].push('~'); }
        var map = { id: id, name: def.name, W: W, H: H, tiles: null, nodes: [], props: [], npcs: (def.npcs || [def.npc]).slice(), spawn: def.spawn, look: def.look || {}, reserved: [], problems: [], ore: {}, kinds: {}, craters: [] };
        map.npc = map.npcs[0];
        var r = U.rng(def.seed), occ = {}, hedges = {}, people = 0, civ = SC.data.civs[plan.civ] || {}, garden = Object.assign({ hedge: 'hd', lone: 'topiary', slabs: ['slabA', 'slabB', 'slabH'], shrub: 'topiary', flowers: ['fl_tulipR', 'fl_cosmosW'] }, plan.garden);
        if (def.lander) map.lander = def.lander;
        map.npcs.concat([def.spawn], def.lander || []).forEach(function (n) { occ[n.x + ',' + n.y] = 'person'; });

        function inside(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }
        function at(x, y) { return inside(x, y) ? g[y][x] : '~'; }
        function set(ch, x, y, only) { if (inside(x, y) && (!only || only.indexOf(g[y][x]) >= 0)) g[y][x] = ch; }
        function inPoly(pts, x, y) {
            var q = false;
            for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
                var a = pts[i], b = pts[j];
                if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) q = !q;
            }
            return q;
        }
        // A smooth line through a list of points
        function curve(pts) {
            var out = [], n = pts.length;
            function P(i) { return pts[Math.max(0, Math.min(n - 1, i))]; }
            for (var i = 0; i < n - 1; i++) {
                var a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), steps = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 3);
                for (var k = 0; k < steps; k++) {
                    var t = k / steps, t2 = t * t, t3 = t2 * t;
                    out.push([0, 1].map(function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); }));
                }
            }
            out.push(pts[n - 1]); return out;
        }

        var pen = {
            W: W, H: H, at: at, rand: r, noise: U.noise,
            // A filled shape. wob: how many tiles its edge wanders by. only: the kinds of ground it may cover
            area: function (ch, pts, wob, only) {
                for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
                    var ox = wob ? (U.noise(x / 5, y / 5, 31) - 0.5) * 2 * wob : 0, oy = wob ? (U.noise(x / 5, y / 5, 32) - 0.5) * 2 * wob : 0;
                    if (inPoly(pts, x + 0.5 + ox, y + 0.5 + oy)) set(ch, x, y, only);
                }
            },
            rect: function (ch, x0, y0, x1, y1, only) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) set(ch, x, y, only); },
            // A road, a stream or a pier: a smooth line, `wide` tiles across
            line: function (ch, pts, wide, only) {
                curve(pts).forEach(function (p) {
                    var x0 = Math.round(p[0] - wide / 2), y0 = Math.round(p[1] - wide / 2);
                    for (var y = y0; y < y0 + wide; y++) for (var x = x0; x < x0 + wide; x++) set(ch, x, y, only);
                });
            },
            // A bank along a line, with no gaps to slip through at the corners
            bank: function (pts, only) {
                var last = null;
                curve(pts).forEach(function (p) {
                    var x = Math.round(p[0]), y = Math.round(p[1]);
                    if (last && last[0] !== x && last[1] !== y) set('#', x, last[1], only);
                    set('#', x, y, only); last = [x, y];
                });
            },
            // Sand where grass meets the sea, wider in some places than others
            beach: function () {
                var hits = [];
                for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
                    if (g[y][x] !== '.') continue;
                    var reach = 0.8 + U.noise(x / 9, y / 9, 41) * 3.4, near = false;
                    for (var dy = -4; dy <= 4 && !near; dy++) for (var dx = -4; dx <= 4; dx++) if (inside(x + dx, y + dy) && g[y + dy][x + dx] === '~' && Math.hypot(dx, dy) <= reach) { near = true; break; }
                    if (near) hits.push([x, y]);
                }
                hits.forEach(function (h) { g[h[1]][h[0]] = ':'; });
            },

            free: function (x, y, w, h, near) {
                for (var yy = y - (h || 1) + 1; yy <= y; yy++) for (var xx = x; xx < x + (w || 1); xx++) if (!inside(xx, yy) || occ[xx + ',' + yy] || (near ? near.indexOf(g[yy][xx]) < 0 : false)) return false;
                return true;
            },
            /*
             * Something to stand on the ground, its front row at y. o: { fp: [w, h], pass, kind, label,
             * lines, name, id, loot, reward, glow, floats (on water) ... }. A list of sprites: one is picked.
             */
            put: function (sprite, x, y, o) {
                o = o || {};
                var fp = o.fp || [1, 1], p = { x: x, y: y, footprint: fp, kind: o.kind || (o.lines ? 'flavour' : 'deco'), sprite: Array.isArray(sprite) ? sprite[Math.floor(U.hash32(x, y, 5) * sprite.length)] : sprite };
                for (var yy = y - fp[1] + 1; yy <= y; yy++) for (var xx = x; xx < x + fp[0]; xx++) {
                    var t = at(xx, yy), k = xx + ',' + yy;
                    if ((occ[k] && !(o.kind === 'rug' && occ[k] === 'person')) || (o.floats ? 'rq~'.indexOf(t) < 0 : 'rq~#'.indexOf(t) >= 0)) { map.problems.push(p.sprite + ' at ' + x + ',' + y + ' (' + (occ[k] || t) + ')'); return null; }
                }
                ['label', 'lines', 'name', 'id', 'loot', 'reward', 'glow', 'pass', 'tall', 'to', 'flag', 'needs'].forEach(function (k) { if (o[k] !== undefined) p[k] = o[k]; });
                if (o.lines && !o.label && p.kind === 'flavour') p.label = 'Look';
                if (!o.pass) for (yy = y - fp[1] + 1; yy <= y; yy++) for (xx = x; xx < x + fp[0]; xx++) if (!o.holes || o.holes.indexOf(xx + ',' + yy) < 0) occ[xx + ',' + yy] = p.sprite;
                map.props.push(p); return p;
            },
            // A building: its left-hand front tile, then how many tiles wide and deep it stands
            house: function (sprite, x, y, o) {
                o = o || {}; o.fp = o.fp || [3, 3]; o.tall = true; if (!o.lines && civ.houseLines) o.lines = [civ.houseLines[U.seedOf(sprite + x) % civ.houseLines.length]]; if (!o.lines && o.kind !== 'way') map.problems.push('nothing to say about ' + sprite);
                return pen.put(sprite, x, y, o);
            },
            /*
             * A house with a garden: a low hedge round it, stepping stones from the front door to the gap in
             * the hedge, and on from there to the nearest street. x, y: the house's left-hand front tile. o also takes:
             *   front: rows between the door and the street, the last being the hedge    left, right: tiles either side
             *   sides: which side hedges to grow ('l', 'r', 'lr')     edge: 'hedge', or 'flowers' for a row of them instead
             *   gate: 's' (at the front), 'e' or 'w' (at the side)    door: which of the house's tiles the door is on
             *   path: the kind of ground the way to the street is     flowers: [by the door, along the front]
             *   shrub: what stands in the corners by the house        grow: things for the lawn, left to right
             *   lawn: ground to lay inside the hedge ('g')
             * With a `gate` in the world's own `garden`, there's one across the path, and people walk through it.
             * The world's own `garden` says which sprites to use for the hedge, the stepping stones and so on
             */
            home: function (sprite, x, y, o) {
                var f = o.front || 3, L = x - (o.left === undefined ? 1 : o.left), R = x + 2 + (o.right === undefined ? 1 : o.right), B = y + f, door = x + (o.door === undefined ? 1 : o.door);
                var sides = o.sides || '', gate = o.gate || 's', walk = o.path || 'c', xx, yy, mine = {}, stones = {}, fl = o.flowers || garden.flowers, slab = garden.slabs, lawnOf = o.lawn || garden.lawn, grow = (o.grow || []).slice();
                var made = pen.house(sprite, x, y, { name: o.name, lines: o.lines });
                var gx = gate === 's' ? door : gate === 'e' ? R : L, gy = gate === 's' ? B : y + 1;
                for (yy = y - 2; yy <= B; yy++) for (xx = L; xx <= R; xx++) mine[xx + ',' + yy] = true;
                for (yy = y + 1; yy <= gy; yy++) stones[door + ',' + yy] = gate === 's' ? (yy % 2 ? slab[0] : slab[1]) : slab[2];
                for (xx = Math.min(door, gx); xx <= Math.max(door, gx); xx++) if (gate !== 's') stones[xx + ',' + gy] = slab[2];
                if (lawnOf) for (yy = y + 1; yy <= B; yy++) for (xx = L; xx <= R; xx++) set(lawnOf, xx, yy, '.');
                function lawn(x, y) { return '.g'.indexOf(at(x, y)) >= 0 && !occ[x + ',' + y] && !stones[x + ',' + y]; }
                function hedge(x, y) { if (lawn(x, y)) { pen.put('hedge', x, y); hedges[x + ',' + y] = map.props[map.props.length - 1]; } }
                // From the gate, the shortest way to a street
                var from = [gx + (gate === 'e' ? 1 : gate === 'w' ? -1 : 0), gy + (gate === 's' ? 1 : 0)], q = [from], came = {}, end = null; came[from] = from;
                while (q.length && !end) {
                    var p = q.shift(); if ('cds='.indexOf(at(p[0], p[1])) >= 0) { end = p; break; }
                    [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(function (d) {
                        var n = [p[0] + d[0], p[1] + d[1]];
                        if (!came[n] && !mine[n] && !occ[n] && '.:gcds='.indexOf(at(n[0], n[1])) >= 0) { came[n] = p; q.push(n); }
                    });
                }
                if (!end) map.problems.push('no way to ' + (o.name || sprite));
                while (end && end !== from) { end = came[end]; set(walk, end[0], end[1], '.:g'); }
                Object.keys(stones).forEach(function (k) { var c = k.split(',').map(Number); if ('.g'.indexOf(at(c[0], c[1])) >= 0) { pen.put(stones[k], c[0], c[1], { pass: true, kind: 'rug' }); occ[k] = 'path'; } });
                if (garden.gate && gate === 's' && o.edge !== 'flowers' && stones[door + ',' + B]) { delete occ[door + ',' + B]; pen.put(garden.gate, door, B, { pass: true }); occ[door + ',' + B] = 'path'; }
                for (xx = L; xx <= R; xx++) if (o.edge === 'flowers') { if (lawn(xx, B)) pen.put(fl[1], xx, B, { pass: true }); } else hedge(xx, B);
                for (yy = y; yy < B; yy++) { if (sides.indexOf('l') >= 0) hedge(L, yy); if (sides.indexOf('r') >= 0) hedge(R, yy); }
                // By the wall: flowers each side of the door, shrubs at the corners. Then flowers along the path, and lawn
                for (yy = y + 1; yy < B; yy++) for (xx = L; xx <= R; xx++) {
                    if (!lawn(xx, yy)) continue;
                    var d = Math.abs(xx - door);
                    if (yy === y + 1) { if (d === 1) pen.put(fl[0], xx, yy, { pass: true }); else if (d === 2) pen.put(o.shrub || garden.shrub, xx, yy); }
                    else if (yy === B - 1 && d === 1 && gate === 's') pen.put(xx > door && o.mail ? o.mail : fl[1], xx, yy, { pass: !(xx > door && o.mail) });
                    else if (grow.length) { var s = grow.shift(); if (s !== '-') pen.put(s, xx, yy, { pass: /^fl_/.test(s) }); }
                }
                return made;
            },
            // A row of hedge that joins up with any other
            hedgerow: function (x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (!occ[x + ',' + y] && at(x, y) !== '~') { pen.put('hedge', x, y); hedges[x + ',' + y] = map.props[map.props.length - 1]; } },
            // A crater, r tiles across from the middle (worlds without air)
            crater: function (x, y, r) { map.craters.push({ x: x, y: y, r: r }); },
            // Someone with something to say, and nowhere to go
            folk: function (look, name, x, y) { if (occ[x + ',' + y]) map.problems.push(name + ' at ' + x + ',' + y); map.npcs.push({ x: x, y: y, id: 'folk' + x + '_' + y, name: name, look: look }); occ[x + ',' + y] = name; },
            person: function (id, x, y) {
                var g0 = civ.givers.filter(function (q) { return q.id === id; })[0];
                if (occ[x + ',' + y]) map.problems.push(id + ' at ' + x + ',' + y);
                map.npcs.push({ x: x, y: y, id: g0.id, name: g0.name, look: g0.look, quests: g0.quests, trades: g0.trades }); occ[x + ',' + y] = id;
            },
            // Harvestable things (or just trees and bushes) scattered in a shape, never touching so there's always a way through
            scatter: function (what, count, pts, o) {
                o = o || {}; var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), n = 0, tries = 0, gap = o.gap === undefined ? 1 : o.gap, on = o.on || '.';
                var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
                while (n < count && tries++ < count * 30) {
                    var x = Math.floor(x0 + r() * (x1 - x0)), y = Math.floor(y0 + r() * (y1 - y0)), ok = inPoly(pts, x + 0.5, y + 0.5) && inside(x, y);
                    if (ok && (map.ore[x + ',' + y] || (o.not && x >= o.not[0] && x <= o.not[2] && y >= o.not[1] && y <= o.not[3]))) ok = false;
                    for (var dy = -gap; dy <= gap && ok; dy++) for (var dx = -gap; dx <= gap; dx++) if (occ[(x + dx) + ',' + (y + dy)] || on.indexOf(at(x + dx, y + dy)) < 0) { if (o.pass && (dx || dy)) continue; ok = false; break; }
                    if (!ok) continue;
                    if (SC.data.nodes[what]) { map.nodes.push({ type: what, x: x, y: y }); occ[x + ',' + y] = what; }
                    else pen.put(what, x, y, { pass: o.pass });
                    n++;
                }
            },
            /*
             * A deposit (data/nodes.js): ground of one kind, with outcrops of `what` to dig by hand, mostly along
             * its top edge so there's room for machines below. rich: how much of it is rich ground, 0 to 1
             */
            deposit: function (kind, what, count, pts, o) {
                o = o || {}; var q = U.rng(def.seed + Math.round(pts[0][0] * 31 + pts[0][1])), mine = [], n = 0, tries = 0, gap = o.gap === undefined ? 2 : o.gap, seed = 200 + pts[0][0];
                for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
                    var ox = (U.noise(x / 4, y / 4, seed) - 0.5) * 2.4, oy = (U.noise(x / 4, y / 4, seed + 1) - 0.5) * 2.4;
                    if ((g[y][x] === '.' || g[y][x] === 'g') && inPoly(pts, x + 0.5 + ox, y + 0.5 + oy)) mine.push([x, y, U.noise(x / 2.6, y / 2.6, seed + 2)]);
                }
                var best = mine.slice().sort(function (a, b) { return b[2] - a[2]; }).slice(0, Math.round(mine.length * (o.rich || 0)));
                mine.forEach(function (t) { map.ore[t[0] + ',' + t[1]] = { kind: kind, rich: best.indexOf(t) >= 0, deep: 0 }; });
                // How many tiles in from the edge, up to 4 (the ground is barer in the middle)
                for (var pass = 0; pass < 4; pass++) mine.filter(function (t) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(function (d) { var o = map.ore[(t[0] + d[0]) + ',' + (t[1] + d[1])]; return o && o.deep >= pass; }); }).forEach(function (t) { map.ore[t[0] + ',' + t[1]].deep = pass + 1; });
                while (n < count && tries++ < 4000) {
                    var t = mine[Math.floor(Math.pow(q(), o.spread ? 1 : 1.9) * mine.length)], ok = true;
                    for (var dy = -gap; dy <= gap && ok; dy++) for (var dx = -gap; dx <= gap; dx++) if (occ[(t[0] + dx) + ',' + (t[1] + dy)]) { ok = false; break; }
                    if (!ok) continue; map.nodes.push({ type: what, x: t[0], y: t[1], big: true }); occ[t[0] + ',' + t[1]] = what; n++;
                }
                if (n < count) map.problems.push(kind + ' deposit: room for only ' + n + ' of ' + count);
            },
            // Places where something wells up on its own, well apart. The first `rich` of them give more
            seeps: function (what, count, rich, pts) {
                var q = U.rng(def.seed + pts[0][0]), xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys), n = 0;
                for (var tries = 0; n < count && tries < 4000; tries++) {
                    var x = Math.floor(x0 + q() * (x1 - x0)), y = Math.floor(y0 + q() * (y1 - y0)), ok = inPoly(pts, x + 0.5, y + 0.5);
                    for (var dy = -2; dy <= 2 && ok; dy++) for (var dx = -2; dx <= 2; dx++) if (occ[(x + dx) + ',' + (y + dy)] || (Math.abs(dx) < 2 && Math.abs(dy) < 2 && '.g'.indexOf(at(x + dx, y + dy)) < 0)) { ok = false; break; }
                    if (!ok) continue; map.nodes.push({ type: what, x: x, y: y, rich: n < rich }); occ[x + ',' + y] = what; n++;
                }
                if (n < count) map.problems.push(what + ': room for only ' + n + ' of ' + count);
            },
            // People out and about: they wander the paving
            citizens: function (count, x0, y0, x1, y1) {
                for (var n = people, tries = 0; n < people + count && tries < 6000; tries++) {
                    var x = x0 + Math.floor(r() * (x1 - x0)), y = y0 + Math.floor(r() * (y1 - y0));
                    if ('cs'.indexOf(at(x, y)) < 0 || occ[x + ',' + y]) continue;
                    occ[x + ',' + y] = 'citizen';
                    map.npcs.push({ x: x, y: y, id: 'citizen' + n, name: SC.data.casts.hartley[n % SC.data.casts.hartley.length].name, cast: SC.data.casts.hartley[n % SC.data.casts.hartley.length], look: SC.data.lives['citizen' + n].look, wander: true }); n++;
                }
                people = n;
            }
        };

        plan.ground(pen);
        plan.things(pen);
        // Each piece of hedge takes the shape that joins its neighbours
        Object.keys(hedges).forEach(function (k) { var c = k.split(',').map(Number); var n = ((hedges[c[0] + ',' + (c[1] - 1)] ? 1 : 0) + (hedges[(c[0] + 1) + ',' + c[1]] ? 2 : 0) + (hedges[c[0] + ',' + (c[1] + 1)] ? 4 : 0) + (hedges[(c[0] - 1) + ',' + c[1]] ? 8 : 0)); hedges[k].sprite = n ? garden.hedge + n : garden.lone; });

        map.tiles = g.map(function (row) { return row.map(function (c) { return tileOf[c]; }); });
        map.town = { x0: 0, y0: 0, W: W, H: H, civ: plan.civ, palette: {}, rows: g.map(function (row) { return row.join(''); }) };
        ['village', 'site', 'stops', 'start', 'harbour', 'keep', 'keepText'].forEach(function (k) { map[k] = plan[k]; });
        if (plan.keep) map.reserved = plan.keep;       // (nothing gets lost in the middle of town, either)
        for (var k in map.ore) map.kinds[map.ore[k].kind] = true;
        // Everybody has to have somewhere to stand
        if (plan.people) map.npcs.forEach(function (n) { if ('.:gcds=fw'.indexOf(at(n.x, n.y)) < 0) map.problems.push(n.name + ' at ' + n.x + ',' + n.y + ' is standing on ' + at(n.x, n.y)); });
        map.paving = civ.paving;
        return map;
    };
}(SC));
