/*
 * Builds the valley on Earth from the plan in data/valley.js.
 *
 * The plan is a drawing: it gets a pen, and lays down ground (coast, river, roads,
 * terraces, quays) and then what stands on it, all in map tiles. Ground kinds:
 *     ~ sea                    r river, stream or harbour water
 *     : sand                   . grass         d dirt road or track     f farmland
 *     c paving (streets, quays, piers, stone bridges)                   s paving of a square
 *     # a bank or cliff between terraces    = steps up a bank           w boards (a jetty)
 */
(function (SC) {
    'use strict';

    var U = SC.util, TILE_OF = { '~': 1, 'r': 1, ':': 2, '.': 0, 'd': 3, 'f': 3, 'c': 12, 's': 12, '=': 12, '#': 13, 'w': 14 };

    SC.makeValley = function (id, def) {
        var W = def.W, H = def.H, g = [], x, y;
        for (y = 0; y < H; y++) { g.push([]); for (x = 0; x < W; x++) g[y].push('~'); }
        var map = { id: id, name: def.name, W: W, H: H, tiles: null, nodes: [], props: [], npcs: (def.npcs || [def.npc]).slice(), spawn: def.spawn, look: def.look || {}, reserved: [], problems: [] };
        map.npc = map.npcs[0];
        var r = U.rng(def.seed), occ = {}, civ = SC.data.civs.hartley, plan = SC.data.valley;
        map.npcs.concat([def.spawn]).forEach(function (n) { occ[n.x + ',' + n.y] = 'person'; });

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
                    if (occ[k] || (o.floats ? 'r~'.indexOf(t) < 0 : 'r~#'.indexOf(t) >= 0)) { map.problems.push(p.sprite + ' at ' + x + ',' + y + ' (' + (occ[k] || t) + ')'); return null; }
                }
                ['label', 'lines', 'name', 'id', 'loot', 'reward', 'glow', 'pass', 'tall', 'to', 'flag', 'needs'].forEach(function (k) { if (o[k] !== undefined) p[k] = o[k]; });
                if (o.lines && !o.label && p.kind === 'flavour') p.label = 'Look';
                if (!o.pass) for (yy = y - fp[1] + 1; yy <= y; yy++) for (xx = x; xx < x + fp[0]; xx++) if (!o.holes || o.holes.indexOf(xx + ',' + yy) < 0) occ[xx + ',' + yy] = p.sprite;
                map.props.push(p); return p;
            },
            // A building: its left-hand front tile, then how many tiles wide and deep it stands
            house: function (sprite, x, y, o) {
                o = o || {}; o.fp = o.fp || [3, 3]; o.tall = true; o.lines = o.lines || [civ.houseLines[U.seedOf(sprite + x) % civ.houseLines.length]];
                return pen.put(sprite, x, y, o);
            },
            /*
             * A house with a garden: walls or a fence round it, a gate, and a path from the gate to the
             * front door and on to the nearest street. x, y: the house's left-hand front tile. o also takes:
             *   front: rows between the door and the street, the last being the wall    left, right: tiles either side
             *   sides: which side walls to build ('l', 'r', 'lr')    edge: gwall, fence or hedge
             *   gate: 's' (at the front, under the path), 'e' or 'w' (at the side)      arch: a sprite over the gate
             *   door: which of the house's tiles the door is on       path: the kind of ground
             *   grow: what's in it, filling the free tiles from the back; '-' leaves a gap, a list is [sprite, tiles wide, ground]
             */
            home: function (sprite, x, y, o) {
                var f = o.front || 3, L = x - (o.left === undefined ? 1 : o.left), R = x + 2 + (o.right === undefined ? 1 : o.right), B = y + f, door = x + (o.door === undefined ? 1 : o.door);
                var sides = o.sides || '', edge = o.edge || 'gwall', gate = o.gate || 's', walk = o.path || 'c', xx, yy, mine = {};
                var made = pen.house(sprite, x, y, { name: o.name, lines: o.lines });
                function fence(s, fx, fy) { if (at(fx, fy) === '.' && !occ[fx + ',' + fy]) pen.put(s, fx, fy); }
                var upright = { gwall: 'gwallV', fence: 'fenceVs', hedge: 'hedge' }[edge], gx = gate === 's' ? door : gate === 'e' ? R : L, gy = gate === 's' ? B : y + 1;
                for (yy = y - 2; yy <= B; yy++) for (xx = L; xx <= R; xx++) mine[xx + ',' + yy] = true;
                // The path: from the door to the gate, then the shortest way to a street
                for (yy = y + 1; yy <= gy; yy++) set(walk, door, yy, '.');
                for (xx = Math.min(door, gx); xx <= Math.max(door, gx); xx++) set(walk, xx, gy, '.');
                var from = [gx + (gate === 'e' ? 1 : gate === 'w' ? -1 : 0), gy + (gate === 's' ? 1 : 0)], q = [from], came = {}, end = null; came[from] = from;
                while (q.length && !end) {
                    var p = q.shift(); if ('cds='.indexOf(at(p[0], p[1])) >= 0) { end = p; break; }
                    [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(function (d) {
                        var n = [p[0] + d[0], p[1] + d[1]];
                        if (!came[n] && !mine[n] && !occ[n] && '.:cds='.indexOf(at(n[0], n[1])) >= 0) { came[n] = p; q.push(n); }
                    });
                }
                if (!end) map.problems.push('no way to ' + (o.name || sprite));
                while (end && end !== from) { end = came[end]; set(walk, end[0], end[1], '.:'); }
                if (gate === 's') pen.put(o.arch || 'ggate', gx, gy, { pass: true });
                for (xx = L; xx <= R; xx++) if (xx !== gx || gate !== 's') fence(edge, xx, B);
                for (yy = y - 1; yy < B; yy++) { if (sides.indexOf('l') >= 0 && !(gate === 'w' && yy === gy)) fence(upright, L, yy); if (sides.indexOf('r') >= 0 && !(gate === 'e' && yy === gy)) fence(upright, R, yy); }
                // What's in the garden, back to front
                var grow = (o.grow || []).slice(), cells = [];
                for (yy = y + 1; yy < B; yy++) for (xx = L; xx <= R; xx++) cells.push([xx, yy]);
                cells.forEach(function (c) {
                    if (!grow.length || at(c[0], c[1]) !== '.' || occ[c]) return;
                    var g0 = grow[0], s = Array.isArray(g0) ? g0[0] : g0, wide = Array.isArray(g0) ? g0[1] : 1, k;
                    for (k = 0; k < wide; k++) if (at(c[0] + k, c[1]) !== '.' || occ[(c[0] + k) + ',' + c[1]] || c[0] + k > R) return;
                    grow.shift(); if (s === '-') return;
                    if (Array.isArray(g0) && g0[2]) for (k = 0; k < wide; k++) set(g0[2], c[0] + k, c[1]);
                    pen.put(s, c[0], c[1], { fp: [wide, 1], pass: /^(tuft|flowers)/.test(s) });
                });
                return made;
            },
            person: function (id, x, y) {
                var g0 = civ.givers.filter(function (q) { return q.id === id; })[0];
                if (occ[x + ',' + y]) map.problems.push(id + ' at ' + x + ',' + y);
                map.npcs.push({ x: x, y: y, id: g0.id, name: g0.name, look: g0.look, idle: g0.idle, quests: g0.quests, trades: g0.trades }); occ[x + ',' + y] = id;
            },
            // Harvestable things (or just trees and bushes) scattered in a shape, never touching so there's always a way through
            scatter: function (what, count, pts, o) {
                o = o || {}; var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), n = 0, tries = 0, gap = o.gap === undefined ? 1 : o.gap, on = o.on || '.';
                var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
                while (n < count && tries++ < count * 30) {
                    var x = Math.floor(x0 + r() * (x1 - x0)), y = Math.floor(y0 + r() * (y1 - y0)), ok = inPoly(pts, x + 0.5, y + 0.5) && inside(x, y);
                    for (var dy = -gap; dy <= gap && ok; dy++) for (var dx = -gap; dx <= gap; dx++) if (occ[(x + dx) + ',' + (y + dy)] || on.indexOf(at(x + dx, y + dy)) < 0) { if (o.pass && (dx || dy)) continue; ok = false; break; }
                    if (!ok) continue;
                    if (SC.data.nodes[what]) { map.nodes.push({ type: what, x: x, y: y }); occ[x + ',' + y] = what; }
                    else pen.put(what, x, y, { pass: o.pass });
                    n++;
                }
            },
            // People out and about: they wander the paving
            citizens: function (count, x0, y0, x1, y1) {
                for (var n = 0, tries = 0; n < count && tries < 6000; tries++) {
                    var x = x0 + Math.floor(r() * (x1 - x0)), y = y0 + Math.floor(r() * (y1 - y0));
                    if ('cs'.indexOf(at(x, y)) < 0 || occ[x + ',' + y]) continue;
                    occ[x + ',' + y] = 'citizen';
                    map.npcs.push({ x: x, y: y, id: 'citizen' + n, name: civ.names[n % civ.names.length], look: 'hartleyCitizen' + (n % 6), idle: civ.chatter[n % civ.chatter.length], wander: true }); n++;
                }
            }
        };

        plan.ground(pen);
        plan.things(pen);

        map.tiles = g.map(function (row) { return row.map(function (c) { return TILE_OF[c]; }); });
        map.town = { x0: 0, y0: 0, W: W, H: H, civ: 'hartley', palette: {}, rows: g.map(function (row) { return row.join(''); }) };
        map.village = plan.village; map.site = plan.site; map.stops = plan.stops;
        map.paving = civ.paving;
        return map;
    };
}(SC));
