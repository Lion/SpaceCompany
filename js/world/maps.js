/*
 * Builds playable maps from the recipes in data/maps.js. (Worlds drawn by hand: see world/valley.js.)
 * Tile kinds: 0 grass, 1 water, 2 sand, 3 dirt, 10 ground (planets and moons), 11 space, 12 paving (camps and cities),
 * 20 floor, 21 wall and 22 railway track (indoors)
 */
(function (SC) {
    'use strict';

    // The next person in a town's cast (data/voices.js), and the next thing to say about a stall or a house (dealt out in turn, so they don't repeat)
    function cast(civ, n) { var list = SC.data.casts[civ]; return list[n % list.length]; }
    var dealt = {};
    function deal(civ, what) { var list = what === 'stalls' ? SC.data.stalls[civ] : SC.data.civs[civ].houseLines.concat(SC.data.moreHouses[civ] || []), k = civ + what; dealt[k] = (dealt[k] || 0) + 1; return list[(dealt[k] - 1) % list.length]; }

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
        // A village (Hartley) and the track that leads to it
        map.props = []; map.reserved = []; setNpcs(map, def); map.npcs = map.npcs.slice();
        if (def.city && SC.data.towns && SC.data.towns[def.city.civ]) buildTown(map, def, tiles, [def.spawn, def.base, def.npc].filter(Boolean), U.rng(def.seed + 501));
        else if (def.city) buildCity(map, def, tiles, [def.spawn, def.base, def.npc].filter(Boolean), U.rng(def.seed + 501), 0);
        var villageProps = map.props;
        // Ponds out in the countryside, with sandy shores
        if (f.lakes) {
            var lr = U.rng(def.seed + 7), made = 0, lt = 0;
            while (made < f.lakes && lt++ < 400) {
                var lx = 6 + lr() * (W - 12), ly = 6 + lr() * (H - 12), rad = 2 + lr() * 1.8;
                if (Math.hypot(lx - cx, ly - cy) < 17 || inReserved(map, Math.round(lx), Math.round(ly))) continue;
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
        placePois(map, def, function (x, y) { return tiles[y] && tiles[y][x] === 0 && !inReserved(map, x, y) && (Math.abs(x - cx) >= def.clearing.rx || Math.abs(y - cy) >= def.clearing.ry); });
        map.props = villageProps.concat(map.props);
        function free(x, y) {
            if (tiles[y][x] !== 0) return false;
            if (Math.abs(x - cx) < def.clearing.rx && Math.abs(y - cy) < def.clearing.ry) return false;
            for (var i = 0; i < map.nodes.length; i++) if (Math.abs(map.nodes[i].x - x) < 2 && Math.abs(map.nodes[i].y - y) < 2) return false;
            return !nearProp(map, x, y) && !inReserved(map, x, y);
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
    function inReserved(map, x, y) {
        return (map.reserved || []).some(function (r) { return x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]; });
    }

    // Footprints of city buildings, by their base sprite (most are 48 px wide)
    var CITY_FOOTPRINT = { rWide: [6, 2], rHouse: [4, 3], bIglooSmall: [2, 2], bHut: [3, 2] };

    /*
     * An alien city around the landing site: a grid of streets (paving, tile 12) and
     * blocks of houses, plazas, markets and parks. Blocks near the landing site stay
     * open as the spaceport. Citizens wander the streets.
     */
    function buildCity(map, def, tiles, fixed, r, ground) {
        var C = def.city, civ = SC.data.civs[C.civ], W = map.W, H = map.H, G = ground === undefined ? 10 : ground;
        var centre = C.at ? { x: Math.round(C.at.fx * W), y: Math.round(C.at.fy * H) } : def.spawn;
        var x0 = Math.max(2, centre.x - Math.floor(C.w / 2)), y0 = Math.max(2, centre.y - Math.floor(C.h / 2));
        var x1 = Math.min(W - 3, x0 + C.w - 1), y1 = Math.min(H - 3, y0 + C.h - 1);
        var px = C.bw + C.street, py = C.bh + C.street, occ = {};
        // Trim to whole blocks, with a street all the way round
        x1 = x0 + Math.floor((x1 - x0 + 1 - C.street) / px) * px + C.street - 1;
        y1 = y0 + Math.floor((y1 - y0 + 1 - C.street) / py) * py + C.street - 1;
        map.reserved.push([x0 - 1, y0 - 1, x1 + 1, y1 + 1]);
        map.paving = civ.paving; map.def_civ = C.civ;
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
            var street = (x - x0) % px < C.street || (y - y0) % py < C.street;
            tiles[y][x] = street ? 12 : G;
        }
        fixed.forEach(function (f) { occ[f.x + ',' + f.y] = true; });
        function free(x, y, fw, fh) {
            for (var yy = y - fh + 1; yy <= y; yy++) for (var xx = x; xx < x + fw; xx++) {
                if (occ[xx + ',' + yy] || !tiles[yy] || (tiles[yy][xx] !== G && tiles[yy][xx] !== 12)) return false;
                if (fixed.some(function (f) { return Math.abs(f.x - xx) <= 1 && Math.abs(f.y - yy) <= 1; })) return false;
            }
            return true;
        }
        function put(p) {
            p.footprint = p.footprint || [1, 1];
            if (!free(p.x, p.y, p.footprint[0], p.footprint[1])) return false;
            for (var yy = p.y - p.footprint[1] + 1; yy <= p.y; yy++) for (var xx = p.x; xx < p.x + p.footprint[0]; xx++) occ[xx + ',' + yy] = true;
            map.props.push(p);
            return true;
        }
        function pick(list) { return list[Math.floor(r() * list.length)]; }
        var blocks = [];
        for (var by = y0 + C.street; by + C.bh - 1 <= y1; by += py) for (var bx = x0 + C.street; bx + C.bw - 1 <= x1; bx += px) {
            var near = fixed.some(function (f) { return f.x >= bx && f.x < bx + C.bw && f.y >= by && f.y < by + C.bh; });
            blocks.push({ x: bx, y: by, w: C.bw, h: C.bh, port: near, d: Math.hypot(bx + C.bw / 2 - centre.x, by + C.bh / 2 - centre.y) });
        }
        // The main plaza nearest the middle, and the palace (or hall) right next to it
        var open = blocks.filter(function (b) { return !b.port; }).sort(function (a, b) { return a.d - b.d; });
        var mainPlaza = open[0], palace = civ.palace ? open[1] : null;
        var caches = 0, signed = false;
        blocks.forEach(function (b) {
            var type = b.port ? 'port' : b === mainPlaza ? 'plaza' : b === palace ? 'palace' : (function () { var v = r(); return v < 0.5 ? 'houses' : v < 0.62 ? 'plaza' : v < 0.8 ? 'market' : 'park'; }());
            function pave() { for (var yy = b.y; yy < b.y + b.h; yy++) for (var xx = b.x; xx < b.x + b.w; xx++) tiles[yy][xx] = 12; }
            b.type = type;
            if (type === 'palace') {
                pave();
                put({ x: b.x + Math.floor(b.w / 2) - 2, y: b.y + b.h - 2, footprint: [4, 3], kind: 'lore', id: 'palace', name: civ.palace.name, lines: civ.palace.lines, sprite: C.civ + '_bTemple' });
                put({ x: b.x, y: b.y + b.h - 1, kind: 'deco', sprite: civ.lamp || 'lampPost' }); put({ x: b.x + b.w - 1, y: b.y + b.h - 1, kind: 'deco', sprite: civ.lamp || 'lampPost' });
                put({ x: b.x + 1, y: b.y + 1, kind: 'deco', sprite: 'tree_' + C.civ }); put({ x: b.x + b.w - 2, y: b.y + 1, kind: 'deco', sprite: 'tree_' + C.civ });
                return;
            }
            if (type === 'port') {
                pave();
                if (signed) return;
                signed = true;
                put({ x: b.x + 1, y: b.y + 1, kind: 'flavour', sprite: 'signpost', label: 'Read', lines: ['"WELCOME TO ' + civ.name.toUpperCase() + '." Below, in what looks like freshly painted letters: "VISITORS FROM SOL: THIS WAY."'] });
            } else if (type === 'houses') {
                // Two rows of houses, backing onto each other
                [b.y + b.h - 1, b.y + 2].forEach(function (rowY, row) {
                    for (var hx = b.x + (row ? 1 : 0); hx < b.x + b.w;) {
                        var base = pick(civ.buildings), fp = CITY_FOOTPRINT[base] || [3, 2];
                        if (fp[1] > 2 && row) { hx++; continue; }
                        if (hx + fp[0] > b.x + b.w) break;
                        put({ x: hx, y: rowY, footprint: fp, kind: 'flavour', sprite: C.civ + '_' + base, label: 'Look', lines: [(r(), deal(C.civ, 'houses'))] });
                        hx += fp[0] + 1 + Math.floor(r() * 2);
                    }
                });
                // Gaps between houses: trees, lamps, barrels, and now and then a supply cache
                for (var k = 0; k < 5; k++) {
                    var tx = b.x + Math.floor(r() * b.w), ty = b.y + Math.floor(r() * b.h);
                    var what = r();
                    if (what < 0.4) put({ x: tx, y: ty, kind: 'deco', sprite: 'tree_' + C.civ });
                    else if (what < 0.7) put({ x: tx, y: ty, kind: 'deco', sprite: civ.lamp || 'lampPost' });
                    else if (caches < 4 && what < 0.85) { if (put({ x: tx, y: ty, kind: 'cache', sprite: 'chest', loot: civ.loot })) caches++; }
                    else put({ x: tx, y: ty, kind: 'deco', sprite: C.civ + '_bBarrels', footprint: [3, 1] });
                }
            } else if (type === 'plaza') {
                pave();
                var fx = b.x + Math.floor(b.w / 2) - 1, fy = b.y + Math.floor(b.h / 2);
                if (b === mainPlaza) put({ x: fx, y: fy, footprint: [2, 1], kind: 'lore', id: 'plaza', name: civ.plaza.name, lines: civ.plaza.lines, sprite: 'fountain_' + C.civ });
                else put({ x: fx, y: fy, footprint: [2, 1], kind: 'deco', sprite: 'fountain_' + C.civ });
                put({ x: b.x + 1, y: fy, footprint: [2, 1], kind: 'deco', sprite: 'bench' });
                put({ x: b.x + b.w - 3, y: fy, footprint: [2, 1], kind: 'deco', sprite: 'bench' });
                put({ x: b.x, y: b.y, kind: 'deco', sprite: civ.lamp || 'lampPost' }); put({ x: b.x + b.w - 1, y: b.y + b.h - 1, kind: 'deco', sprite: civ.lamp || 'lampPost' });
            } else if (type === 'market') {
                pave();
                [[1, 2], [5, 2], [1, 5], [5, 5]].forEach(function (o) {
                    if (r() < 0.85) put({ x: b.x + o[0], y: b.y + o[1], footprint: [4, 1], kind: 'flavour', sprite: C.civ + '_bAwning', label: 'Browse', lines: [(r(), deal(C.civ, 'stalls'))] });
                });
                put({ x: b.x + b.w - 1, y: b.y, kind: 'deco', sprite: 'crate' });
            } else {
                for (var t = 0; t < 7; t++) put({ x: b.x + Math.floor(r() * b.w), y: b.y + 1 + Math.floor(r() * (b.h - 1)), kind: 'deco', sprite: 'tree_' + C.civ });
                if (caches < 4 && put({ x: b.x + Math.floor(r() * b.w), y: b.y + Math.floor(r() * b.h), kind: 'cache', sprite: 'chest', loot: civ.loot })) caches++;
            }
        });
        // A sign at the way in, if nobody lands here (the village)
        if (!signed) for (var sx = Math.floor((x0 + x1) / 2), t0 = 0; t0 < 6; t0++, sx++) {
            if (put({ x: sx, y: y1 + 1, kind: 'flavour', sprite: 'signpost', label: 'Read', lines: ['"' + civ.name.toUpperCase() + '. Please drive carefully." Someone has added: "and launch carefully".'] })) break;
        }
        map.npcs = map.npcs || [];
        // People with jobs for you, standing by the plaza or the market
        (civ.givers || []).forEach(function (g, gi) {
            var want = blocks.filter(function (b) { return b.type === (g.near || 'houses'); });
            if (!want.length) want = blocks.filter(function (b) { return !b.port; });
            for (var tries2 = 0; tries2 < 400; tries2++) {
                var b = want[(gi + tries2) % want.length], side = tries2 % 4;
                var gx = side < 2 ? b.x + Math.floor(r() * b.w) : (side === 2 ? b.x - 1 : b.x + b.w);
                var gy = side >= 2 ? b.y + Math.floor(r() * b.h) : (side === 0 ? b.y - 1 : b.y + b.h);
                if (!tiles[gy] || tiles[gy][gx] !== 12 || occ[gx + ',' + gy]) continue;
                if (fixed.some(function (f) { return Math.abs(f.x - gx) <= 1 && Math.abs(f.y - gy) <= 1; })) continue;
                occ[gx + ',' + gy] = true;
                map.npcs.push({ x: gx, y: gy, id: g.id, name: g.name, look: g.look, quests: g.quests, trades: g.trades });
                return;
            }
        });
        // A track from the village down to the farm
        if (C.track && def.base) {
            for (var ty = y1 + 1; ty < def.base.y - 3; ty++) {
                var tx = Math.round((x0 + x1) / 2 + Math.sin(ty * 0.35) * 2);
                for (var dx2 = 0; dx2 < 2; dx2++) if (tiles[ty] && tiles[ty][tx + dx2] === 0) tiles[ty][tx + dx2] = 3;
            }
        }
        // Citizens out and about
        var placed = 0, tries = 0;
        while (placed < C.citizens && tries++ < 2000) {
            var cx = x0 + Math.floor(r() * (x1 - x0)), cy = y0 + Math.floor(r() * (y1 - y0));
            if (tiles[cy][cx] !== 12 || occ[cx + ',' + cy] || fixed.some(function (f) { return Math.abs(f.x - cx) <= 2 && Math.abs(f.y - cy) <= 2; })) continue;
            occ[cx + ',' + cy] = true;
            map.npcs.push({ x: cx, y: cy, id: 'citizen' + placed, name: (r(), r(), cast(C.civ, placed).name), cast: cast(C.civ, placed), look: C.civ + 'Citizen' + (placed % 6), wander: true });
            placed++;
        }
    }

    /*
     * A hand-made town (data/towns.js): the ground layer sets the tiles, each
     * lettered lot becomes a building,
     * and the things layer places street furniture, stalls, nature, caches, lore
     * and the people with jobs. Citizens wander the paving.
     */
    var GROUND_TILE = { '~': 1, ':': 2, '.': 0, ',': 0, 'd': 3, 'f': 3, '#': 13, 'w': 14 };
    var GROUND_TILE_PLANET = { '~': 11, ':': 10, '.': 10, ',': 10, 'd': 10, 'f': 10, '#': 13, 'w': 14 };
    function buildTown(map, def, tiles, fixed, r) {
        var C = def.city, civ = SC.data.civs[C.civ], T = SC.data.towns[C.civ], W = map.W, H = map.H;
        var TH = T.ground.length, TW = 0;
        T.ground.forEach(function (row) { TW = Math.max(TW, row.length); });
        var centre = C.at ? { x: Math.round(C.at.fx * W), y: Math.round(C.at.fy * H) } : def.spawn;
        var x0 = T.at ? T.at.x : T.anchor ? def.spawn.x - T.anchor.x : Math.max(0, Math.min(W - TW, centre.x - Math.floor(TW / 2)));
        var y0 = T.at ? T.at.y : T.anchor ? def.spawn.y - T.anchor.y : Math.max(0, Math.min(H - TH, centre.y - Math.floor(TH / 2)));
        var GT = def.generator === 'planet' ? GROUND_TILE_PLANET : GROUND_TILE;
        var isFixed = function (x, y) { return fixed.some(function (f) { return f.x === x && f.y === y; }); };
        function gch(lx, ly) { var row = T.ground[ly] || ''; return row[lx] || ' '; }
        function tch(lx, ly) { var row = T.things[ly] || ''; return row[lx] || '.'; }
        map.town = { x0: x0, y0: y0, W: TW, H: TH, civ: C.civ, palette: T.palette || {}, rows: T.ground };
        map.ground = map.town;
        map.paving = T.paving || civ.paving;
        // Squares ('s') are paved in their own colour
        if (T.square) map.pavingAt = function (x, y) { return gch(x - x0, y - y0) === 's' ? T.square : null; };
        map.reserved.push([x0 - 1, y0 - 1, x0 + TW, y0 + TH]);
        var occ = {};
        fixed.forEach(function (f) { occ[f.x + ',' + f.y] = true; });
        for (var ly = 0; ly < TH; ly++) for (var lx = 0; lx < TW; lx++) {
            var ch = gch(lx, ly), X = x0 + lx, Y = y0 + ly;
            if (ch === ' ' || X < 0 || Y < 0 || X >= W || Y >= H) continue;
            // Lots stand on grass (or the planet's ground); archways through them are paved
            tiles[Y][X] = /[A-Z]/.test(ch) ? GT['.'] : GT[ch] !== undefined ? GT[ch] : 12;
        }
        // Buildings: one per lettered lot, drawn centred on the lot and standing on its bottom row
        var lots = {};
        for (var ly2 = 0; ly2 < TH; ly2++) for (var lx2 = 0; lx2 < TW; lx2++) {
            var L = gch(lx2, ly2);
            if (!/[A-Z]/.test(L)) continue;
            var lot = lots[L] || (lots[L] = { x0: lx2, y0: ly2, x1: lx2, y1: ly2 });
            lot.x0 = Math.min(lot.x0, lx2); lot.y0 = Math.min(lot.y0, ly2); lot.x1 = Math.max(lot.x1, lx2); lot.y1 = Math.max(lot.y1, ly2);
        }
        Object.keys(lots).sort().forEach(function (L) {
            var lot = lots[L], spec = T.lots[L] || {}, w = lot.x1 - lot.x0 + 1, h = lot.y1 - lot.y0 + 1, holes = [];
            for (var yy = lot.y0; yy <= lot.y1; yy++) for (var xx = lot.x0; xx <= lot.x1; xx++) {
                var c0 = gch(xx, yy);
                if (c0 === '^') { holes.push((x0 + xx) + ',' + (y0 + yy)); tiles[y0 + yy][x0 + xx] = 12; }
            }
            var p = { x: x0 + lot.x0, y: y0 + lot.y1, footprint: [w, h], kind: 'flavour', sprite: spec.sprite, label: 'Look', name: spec.name, lines: spec.lines || [deal(C.civ, 'houses')], tall: true, glow: spec.glow !== false };
            if (holes.length) p.holes = holes;
            if (spec.id) {
                var lore = civ[spec.id] || {};
                p.kind = 'lore'; p.id = spec.id; p.name = spec.name || lore.name; p.lines = spec.lines || lore.lines; delete p.label;
            }
            map.props.push(p);
            for (var y3 = lot.y0; y3 <= lot.y1; y3++) for (var x3 = lot.x0; x3 <= lot.x1; x3++) occ[(x0 + x3) + ',' + (y0 + y3)] = true;
        });
        // Things: street furniture, stalls, nature, secrets, and the people with jobs
        var TH2 = {}, seen = {};
        [SC.data.townThings, T.legend || {}].forEach(function (src) { for (var k in src) TH2[k] = src[k]; });
        for (var ly3 = 0; ly3 < TH; ly3++) for (var lx3 = 0; lx3 < TW; lx3++) {
            var c = tch(lx3, ly3), X3 = x0 + lx3, Y3 = y0 + ly3;
            if (c === '.' || c === ' ' || seen[lx3 + ',' + ly3]) continue;
            if (/[1-9]/.test(c)) {
                var g = (civ.givers || [])[+c - 1];
                if (g) { map.npcs.push({ x: X3, y: Y3, id: g.id, name: g.name, look: g.look, quests: g.quests, trades: g.trades }); occ[X3 + ',' + Y3] = true; }
                continue;
            }
            var d = TH2[c]; if (!d) continue;
            var fp = d.fp || [1, 1], onFixed = false;
            for (var fy0 = 0; fy0 < fp[1]; fy0++) for (var fx0 = 0; fx0 < fp[0]; fx0++) if (isFixed(X3 + fx0, Y3 + fy0)) onFixed = true;
            if (onFixed && !d.rug) continue;
            for (var oy = 0; oy < fp[1]; oy++) for (var ox = 0; ox < fp[0]; ox++) seen[(lx3 + ox) + ',' + (ly3 + oy)] = true;
            // Several looks for the same thing (trees, flowers): picked by position
            var spr = d.variants ? d.variants[Math.floor(U.hash32(X3, Y3, 5) * d.variants.length)] : d.sprite;
            if (spr === 'fenceV' && (tch(lx3 - 1, ly3) === 'f' || tch(lx3 + 1, ly3) === 'f')) spr = 'fenceVs';   // turning off a row of fence
            var q = { x: X3, y: Y3 + fp[1] - 1, footprint: fp, kind: d.kind || (d.rug ? 'rug' : d.lines ? 'flavour' : 'deco'), sprite: spr };
            ['label', 'lines', 'name', 'id', 'loot', 'reward', 'glow'].forEach(function (k) { if (d[k] !== undefined) q[k] = d[k]; });
            if (d.pass) q.pass = true;
            if (d.plaza) { q.kind = 'lore'; q.id = 'plaza'; q.name = civ.plaza.name; q.lines = civ.plaza.lines; }
            map.props.push(q);
            if (!d.pass && !d.rug) for (var oy2 = 0; oy2 < fp[1]; oy2++) for (var ox2 = 0; ox2 < fp[0]; ox2++) occ[(X3 + ox2) + ',' + (q.y - oy2)] = true;
        }
        // Wild grass (','): tufts and flowers you can walk through
        var wild = T.wild || [];
        if (wild.length) for (var ly4 = 0; ly4 < TH; ly4++) for (var lx4 = 0; lx4 < TW; lx4++) {
            if (gch(lx4, ly4) !== ',' || tch(lx4, ly4) !== '.') continue;
            var X4 = x0 + lx4, Y4 = y0 + ly4, hv = U.hash32(X4, Y4, 77);
            if (isFixed(X4, Y4) || hv > 0.45) continue;
            map.props.push({ x: X4, y: Y4, footprint: [1, 1], kind: 'deco', pass: true, sprite: wild[Math.floor(hv / 0.45 * wild.length)] });
        }
        // A track from the town down to the farm, from the middle of the way out of town
        if (C.track && def.base) {
            var exits = [];
            for (var lx5 = 0; lx5 < TW; lx5++) if (gch(lx5, TH - 1) === 'c' || gch(lx5, TH - 1) === 'd') exits.push(lx5);
            var mid = exits.length ? x0 + exits[Math.floor(exits.length / 2)] : x0 + Math.floor(TW / 2);
            for (var ty = y0 + TH; ty < def.base.y - 3; ty++) {
                var tx = Math.round(mid - 1 + Math.sin((ty - y0 - TH) * 0.6) * 1);
                for (var dx2 = 0; dx2 < 3; dx2++) if (tiles[ty] && tiles[ty][tx + dx2] === 0) tiles[ty][tx + dx2] = 3;
            }
        }
        // Citizens out and about on the paving
        var placed = 0, tries = 0;
        while (placed < (C.citizens || 0) && tries++ < 4000) {
            var cx = x0 + Math.floor(r() * TW), cy = y0 + Math.floor(r() * TH);
            if (!tiles[cy] || tiles[cy][cx] !== 12 || occ[cx + ',' + cy] || !/[cs]/.test(gch(cx - x0, cy - y0))) continue;
            occ[cx + ',' + cy] = true;
            map.npcs.push({ x: cx, y: cy, id: 'citizen' + placed, name: (r(), r(), cast(C.civ, placed).name), cast: cast(C.civ, placed), look: C.civ + 'Citizen' + (placed % 6), wander: true });
            placed++;
        }
    }

    // A camp: props placed relative to the landing site, and paths between them
    function buildCamp(map, def, tiles, fixed) {
        var C = def.camp, sx = def.spawn.x, sy = def.spawn.y, occ = {}, minX = sx, minY = sy, maxX = sx, maxY = sy;
        map.paving = C.paving;
        (C.paths || []).forEach(function (p) {
            for (var y = sy + p[1]; y <= sy + p[3]; y++) for (var x = sx + p[0]; x <= sx + p[2]; x++) {
                if (tiles[y] && tiles[y][x] === 10) tiles[y][x] = 12;
            }
        });
        C.items.forEach(function (it) {
            var x = sx + it.dx, y = sy + it.dy, fp = it.footprint || [1, 1];
            if (it.sprite === 'landingPad' && def.lander) { x = def.lander.x - 1; y = def.lander.y; }
            for (var yy = y - fp[1] + 1; yy <= y; yy++) for (var xx = x; xx < x + fp[0]; xx++) {
                if (!tiles[yy] || (tiles[yy][xx] !== 10 && tiles[yy][xx] !== 12) || occ[xx + ',' + yy]) return;
                if (it.kind !== 'rug' && fixed.some(function (f) { return f.x === xx && f.y === yy; })) return;
            }
            if (it.kind !== 'rug') for (var y2 = y - fp[1] + 1; y2 <= y; y2++) for (var x2 = x; x2 < x + fp[0]; x2++) occ[x2 + ',' + y2] = true;
            var p = { x: x, y: y, footprint: fp, kind: it.kind, sprite: it.sprite };
            if (it.lines) { p.lines = it.lines; p.label = it.label; }
            map.props.push(p);
            minX = Math.min(minX, x); minY = Math.min(minY, y - fp[1]); maxX = Math.max(maxX, x + fp[0]); maxY = Math.max(maxY, y);
        });
        map.reserved.push([minX - 2, minY - 2, maxX + 2, maxY + 2]);
        // People about the camp, wandering its paths
        (C.citizens || []).forEach(function (c, i) {
            for (var t = 0; t < 200; t++) {
                var x = sx - 10 + ((i * 7 + t * 13) % 21), y = sy - 8 + ((i * 5 + t * 7) % 17);
                if (!tiles[y] || tiles[y][x] !== 12 || occ[x + ',' + y] || fixed.some(function (f) { return Math.abs(f.x - x) <= 1 && Math.abs(f.y - y) <= 1; })) continue;
                occ[x + ',' + y] = true;
                map.npcs.push({ x: x, y: y, id: c.id || 'camper' + i, name: c.name, look: c.look, quests: c.quests, trades: c.trades, wander: !c.quests && !c.trades });
                return;
            }
        });
    }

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
        // Cities and camps first, so landmarks and harvestable things keep clear of them
        map.props = []; map.reserved = []; setNpcs(map, def); map.npcs = map.npcs.slice();
        if (def.city && SC.data.towns && SC.data.towns[def.city.civ]) buildTown(map, def, tiles, fixed, U.rng(def.seed + 501));
        else if (def.city) buildCity(map, def, tiles, fixed, U.rng(def.seed + 501));
        if (def.camp) buildCamp(map, def, tiles, fixed);
        // No craters across the streets
        map.craters = map.craters.filter(function (c) {
            return !(map.reserved || []).some(function (rr) { return c.x + c.r >= rr[0] && c.x - c.r <= rr[2] && c.y + c.r >= rr[1] && c.y - c.r <= rr[3]; });
        });
        var settled = map.props;
        placePois(map, def, function (x, y) { return tiles[y] && tiles[y][x] === 10 && !inReserved(map, x, y) && !fixed.some(function (f) { return Math.abs(x - f.x) < 4 && Math.abs(y - f.y) < 4; }); });
        map.props = settled.concat(map.props);
        def.nodes.forEach(function (spec) {
            var tries = 0, placed = 0;
            while (placed < spec.count && tries++ < 3000) {
                var x = Math.floor(r() * W), y2 = Math.floor(r() * H);
                if (tiles[y2][x] !== 10 || (spec.region && !spec.region(x, y2, W, H))) continue;
                if (fixed.some(function (f) { return Math.abs(x - f.x) < 4 && Math.abs(y2 - (f.y - 1)) < 3; })) continue;
                // Leave a gap around every node so paths never get sealed off
                var ok = !inReserved(map, x, y2) && !nearProp(map, x, y2) && map.nodes.every(function (n) { return Math.abs(n.x - x) > 1 || Math.abs(n.y - y2) > 1; });
                if (ok) { map.nodes.push({ type: spec.type, x: x, y: y2 }); placed++; }
            }
        });
        if (def.lander) map.lander = def.lander;
        // Carpets and standards for the embassies (just for show: nothing is blocked)
        if (id === 'hub') map.npcs.forEach(function (n) {
            if ((SC.data.embassies || []).indexOf(n.id) < 0) return;
            map.props.push({ x: n.x, y: n.y, footprint: [1, 1], kind: 'rug', pass: true, sprite: 'rug_' + n.id });
            [-1, 1].forEach(function (d) { map.props.push({ x: n.x + d, y: n.y - 1, footprint: [1, 1], kind: 'deco', pass: true, sprite: 'std_' + n.id }); });
        });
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

    var GENERATORS = { drawn: SC.drawWorld, planet: planet, room: room };

    SC.MAPS = {};
    Object.keys(SC.data.maps).forEach(function (id) {
        var def = SC.data.maps[id];
        SC.MAPS[id] = GENERATORS[def.generator](id, def);
    });
}(SC));
