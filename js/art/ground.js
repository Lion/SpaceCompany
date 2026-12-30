/*
 * ground.js
 * The ground, worked out one pixel at a time: 24 pixels to a tile.
 * Each pixel first finds out which layer it belongs to (water, sand, dirt, paving, turf...)
 * from the tiles round it, with a little wander so edges aren't straight; then it takes a
 * colour from that layer's own small palette. Layers meet with rims, drops and one flat shadow.
 * It's painted in pieces of 8x8 tiles, once, when they first come into view.
 */
var PixelGround = (function () {
    'use strict';

    var P = 24, CH = 8, SIZE = P * CH;
    var U = SC.util, hash = U.hash, noise = U.noise;
    var M = 6, UP = 62;                            // extra pixels worked out round a piece, and above it (cliffs hang down)

    /* ---------- Colour ---------- */

    function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
    function pal(list) { return list.map(rgb); }
    var SHADE = [38, 24, 74];
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function shaded(c, t) { return mix(c, SHADE, t); }

    /*
     * Each world. ground: [shade, base, light, bright]; pave: [joint, stone, stone, stone, light];
     * rock: the drop under a floating world, light to dark; mark: how the ground is textured.
     */
    var WORLDS = {
        moon: { ground: ['#969cbe', '#a5abc9', '#b3b9d2', '#d6d9e8'], pave: ['#565b82', '#7d83a8', '#868cb0', '#757ba1', '#a5abc9'], rock: ['#7d83a8', '#5f6590', '#454a75', '#2f3259'], kind: 'flags' },
        venus: { ground: ['#d28a45', '#e09b4e', '#eaab5d', '#fbd28a'], pave: ['#8a4a34', '#b97445', '#c4804c', '#ad693f', '#e09b4e'], rock: ['#b0653c', '#8a4a34', '#663330', '#46222c'], kind: 'flags' },
        mars: { ground: ['#c25f42', '#d06f4a', '#da8055', '#f0ab78'], pave: ['#6e2f35', '#9c4c40', '#a85645', '#90443c', '#c96f52'], rock: ['#a04a3e', '#7c3639', '#592633', '#3a1a2b'], kind: 'flags' },
        belt: { ground: ['#75676f', '#83747a', '#918285', '#b3a5a0'], pave: ['#3d3445', '#5a4e5a', '#645762', '#514652', '#83747a'], rock: ['#665863', '#4c4150', '#352d3f', '#221d2f'], kind: 'flags' },
        europa: { ground: ['#b5daf1', '#c8e6f7', '#d6edfa', '#f6fdff'], pave: ['#5f93c0', '#8dbbdc', '#98c5e3', '#82b1d5', '#c8e6f7'], rock: ['#8fc3e6', '#679dcd', '#4676ae', '#2f5188'], kind: 'flags', cracks: '#8cc0e6' },
        titan: { ground: ['#b19244', '#bfa04c', '#cbae58', '#e6d07e'], pave: ['#4e4330', '#75643c', '#806e43', '#6a5a37', '#a08a50'], rock: ['#7f6a3d', '#5f5036', '#443a30', '#2c2729'], kind: 'flags' },
        sol: { ground: ['#533f49', '#5e4850', '#695156', '#8c6d66'], rock: ['#7c5a52', '#543d47', '#3a2a39', '#251b2b'], kind: 'deck', deck: true, lamp: '#ffb347' },
        hub: { ground: ['#423a7c', '#4a4188', '#534994', '#7468b8'], rock: ['#665aa8', '#453b7d', '#302858', '#1e193c'], kind: 'deck', deck: true, lamp: '#7df0e0' },
        proxima: { ground: ['#d08ea3', '#dc9fae', '#e5aeb7', '#f7d4cd'], pave: ['#8f5b80', '#d99a97', '#e3a89f', '#cf8d8f', '#f5c9b8'], rock: ['#b06f97', '#87507f', '#5f3767', '#3d244b'], kind: 'cobbles', square: ['#a56a86', '#f0c0ac', '#f7cdb6', '#e8b2a2', '#ffe2cc'], field: ['#2d7f82', '#3f9d94', '#5cbfa8', '#8be0c0'], dirt: ['#e5b3a4', '#efc4b0', '#f8d6c0'], boards: ['#4a3b85', '#6a57ad', '#7d6ac0', '#a593dc'], turf: true },
        barnard: { ground: ['#94a4d6', '#a3b2df', '#b2c0e7', '#dde6fa'], pave: ['#46538c', '#6b7bb6', '#7484bf', '#6171ab', '#98a8d8'], rock: ['#7586bd', '#566499', '#3d4777', '#282e55'], kind: 'flags', cracks: '#7f91ca' },
        sirius: { ground: ['#cbd4f3', '#d9e0f8', '#e4e9fb', '#ffffff'], pave: ['#c69a52', '#f3e2ba', '#f8eac8', '#ecd7aa', '#fff7e0'], rock: ['#b2bfe8', '#8797d0', '#6070ae', '#434f88'], kind: 'flags' },
        core: { ground: ['#725e9c', '#7e6aa8', '#8b77b4', '#b19fd4'], pave: ['#392a5e', '#594785', '#63508f', '#503e7a', '#7e6aa8'], rock: ['#624f8f', '#483870', '#322651', '#1f1836'], kind: 'flags' }
    };
    var EARTH = {
        ground: pal(['#58a84c', '#6fbd52', '#7fc958', '#a2de6c']), drop: pal(['#3f7f45', '#2e6242']), rim: rgb('#c9f08a'),
        sand: pal(['#dfbd85', '#f2d8a2', '#f7e0ae', '#fff1cf']), wet: pal(['#c99b68', '#b98a5e']), dirt: pal(['#ba8656', '#d09f6a', '#d9ab74', '#efcb95']),
        pave: pal(['#8d7a6e', '#c4b196', '#d0bea2', '#b8a48b', '#e6d8bc']), square: pal(['#a08a72', '#e2d1ac', '#ebdcba', '#d6c39e', '#f8edd2']), field: pal(['#5f3b2e', '#7a4d36', '#946141', '#ab7850']),
        water: pal(['#2f7fc0', '#3d97cf', '#58b5dc', '#83d3e4', '#b8ecec']), boards: pal(['#5f3c33', '#a06c48', '#b98255', '#d8a572']), kind: 'setts', edge: rgb('#6b5a52')
    };
    var ROOMS = {
        apartment: { floor: pal(['#7b4a38', '#a4694a', '#b27653', '#c48a61']), wall: pal(['#6f8f86', '#7fa094', '#5a7873']), band: pal(['#d8c29c', '#f0dfba', '#fff3d6']), trim: rgb('#7a4a3a'), cut: rgb('#e8d6b4'), kind: 'planks' },
        station: { floor: pal(['#8f8598', '#b5abb8', '#c2b9c4', '#d2cad2']), wall: pal(['#e0cba6', '#f0dfbe', '#c9b08c']), band: pal(['#2f7f7c', '#46a39a', '#74c8b8']), trim: rgb('#28605f'), cut: rgb('#a49cab'), kind: 'tiles', tiles: true },
        pub: { floor: pal(['#5a3434', '#7f4e3a', '#8d5a42', '#a87050']), wall: pal(['#c9a878', '#ecd3a0', '#5c3640']), band: pal(['#3d2338', '#5c3640', '#7f4e48']), trim: rgb('#2f1b30'), cut: rgb('#8a5a44'), kind: 'planks' },
        shed: { floor: pal(['#4f3a34', '#75553f', '#84624a', '#9c7859']), wall: pal(['#8a7258', '#a48a6a', '#5f4a40']), band: pal(['#5f4a40', '#7a6250', '#967b60']), trim: rgb('#3d2c30'), cut: rgb('#6f5644'), kind: 'planks' },
        office: { floor: pal(['#66739c', '#7583ab', '#7f8db4', '#8b99bf']), wall: pal(['#c6cfe2', '#d8dfee', '#aab5cf']), band: pal(['#7f8cb0', '#98a5c6', '#b8c3dc']), trim: rgb('#55628c'), cut: rgb('#b6c0d6'), kind: 'carpet' }
    };
    /*
     * A world drawn by hand can change any of these, and add its own (`art` in js/data/worlds/<id>.js):
     *   sand, dirt, field, square, boards: as on Earth (spine: boards are ribs, not planks)    water: five tones, deep to foam (cold: the same, for the other kind)    green: planted ground, four tones
     *   bank: { v, rock, n, lip, step }: the sprites for a bank. Without them it's drawn from `rock`
     *   lip: four tones, dark to light: paving meets the water in a smooth rim of glass instead of cut stone
     *   kind: how `pave` is laid: 'flags', 'setts', 'cobbles', 'plates' (bolted deck), 'duckboards' or 'sinter' (ground melted
     *         flat, like a crust), 'scales' or 'bigScales' (grown: a sixth colour in `pave` is for the odd polyp); squareKind: the same for `square`. Plates and duckboards keep to the tiles exactly
     *   paving, squares, floor: a pattern of its own for `c`, `s` and `.`, in place of stones: function (x, y, colours, noise) gives back one of the colours
     *   decor: what the bits lying about on the ground are called ('dc_' + decor + 0, 1 and 2), or false for none
     */
    // A room on another world brings its own (`art` on the room: the same things as here, as hex)
    var painted = {};
    function roomArt(id) {
        var a = (SC.data.maps[id] || {}).art; if (!a) return null; if (painted[id]) return painted[id];
        var o = painted[id] = {}; for (var k in a) o[k] = Array.isArray(a[k]) ? pal(a[k]) : /^#/.test(a[k]) ? rgb(a[k]) : a[k]; return o;
    }
    var ready = {};
    function world(id) {
        if (id === 'earth') return EARTH; if (ready[id]) return ready[id];
        var w = Object.assign({}, WORLDS[id] || WORLDS.moon, (SC.data.worlds[id] || {}).art), o = ready[id] = {};
        for (var k in w) o[k] = Array.isArray(w[k]) ? pal(w[k]) : /^#/.test(w[k]) ? rgb(w[k]) : w[k];
        return o;
    }

    /* ---------- Textures: a colour for the pixel at (x, y) ---------- */

    // Small marks scattered on a loose grid. Calls fn(dx, dy, h) with the place inside the mark
    function mark(x, y, cw, ch, seed, chance, fn) {
        var cx = Math.floor(x / cw), cy = Math.floor(y / ch), h = hash(cx, cy, seed); if (h > chance) return null;
        var ox = Math.floor(hash(cx, cy, seed + 1) * (cw - 5)), oy = Math.floor(hash(cx, cy, seed + 2) * (ch - 4));
        return fn(x - cx * cw - ox, y - cy * ch - oy, h / chance);
    }
    // Which of three tones a stretch of ground is in: big soft shapes with ragged, never dithered, edges
    function patch(x, y, seed) { return noise(x / 118, y / 118, seed) * 0.62 + noise(x / 41, y / 41, seed + 1) * 0.28 + noise(x / 9, y / 9, seed + 2) * 0.10; }
    function grass(x, y, G) {
        var n = patch(x, y, 61), t = n > 0.57 ? 2 : n > 0.36 ? 1 : 0, lift = 0;
        // Blades, in little fans
        lift = mark(x, y, 11, 8, 21, 0.62, function (dx, dy, h) {
            if (dy < 0 || dy > 3 || dx < 0 || dx > 4) return 0;
            if (h < 0.55) return (dy === 0 && (dx === 0 || dx === 4)) || (dy === 1 && (dx === 1 || dx === 3)) || (dy === 2 && dx === 2) ? -1 : (dy === 1 && dx === 0) || (dy === 0 && dx === 3) ? 1 : 0;
            return dx === 1 && dy < 3 ? 1 : dx === 2 && dy > 0 && dy < 3 ? -1 : 0;
        }) || 0;
        return G[Math.max(0, Math.min(3, t + lift))];
    }
    function sand(x, y, S) {
        var n = patch(x, y, 81), t = n > 0.56 ? 2 : 1;
        var d = mark(x, y, 19, 9, 31, 0.55, function (dx, dy, h) { if (dy === 0 && dx >= 0 && dx < 3 + h * 5) return -1; if (dy === 1 && dx >= 1 && dx < 2 + h * 4) return 1; return 0; }) || 0;
        var p = mark(x, y, 37, 31, 35, 0.4, function (dx, dy) { return dx >= 0 && dx < 2 && dy >= 0 && dy < 2 ? (dy ? -1 : 2) : 0; }) || 0;
        return S[Math.max(0, Math.min(3, t + d + p))];
    }
    function dirt(x, y, D) {
        var n = patch(x, y, 91), t = n > 0.54 ? 2 : 1, last = D.length - 1;
        var p = mark(x, y, 15, 12, 41, 0.5, function (dx, dy, h) { if (dx < 0 || dy < 0) return 0; if (h < 0.5) return dy === 0 && dx < 2 ? 1 : dy === 1 && dx < 3 ? -1 : 0; return dy === 0 && dx < 4 ? -1 : 0; }) || 0;
        return D[Math.max(0, Math.min(last, t + p))];
    }
    function dust(x, y, W) {
        var G = W.ground, n = patch(x, y, 101), t = n > 0.57 ? 2 : n > 0.36 ? 1 : 0;
        if (W.cracks) { var v = Math.abs(noise(x / 34, y / 26, 111) - 0.5) + Math.abs(noise(x / 8, y / 8, 112) - 0.5) * 0.05; if (v < 0.013) return W.cracks; if (v < 0.030 && noise(x / 34, (y + 1) / 26, 111) > noise(x / 34, y / 26, 111)) return G[3]; }
        var p = mark(x, y, 17, 13, 45, 0.55, function (dx, dy, h) {
            if (dx < 0 || dy < 0) return 0;
            if (h < 0.35) return dy === 0 && dx > 0 && dx < 4 ? -1 : dy === 1 && (dx === 0 || dx === 4) ? -1 : dy === 2 && dx > 0 && dx < 4 ? 1 : 0;   // a tiny crater
            if (h < 0.7) return dy === 0 && dx < 2 ? 1 : dy === 1 && dx < 3 ? -1 : 0;                                                                 // a pebble
            return dy === 0 && dx < 3 + h * 4 ? -1 : 0;
        }) || 0;
        return G[Math.max(0, Math.min(3, t + p))];
    }
    // Stones laid in rows: rh high, about rw wide, each row its own bond
    function laid(x, y, C, rh, rw, seed, round) {
        var r = Math.floor(y / rh), fy = y - r * rh, off = Math.floor(hash(r, 1, seed) * rw), X = x + off, i = Math.floor(X / rw), fx = X - i * rw;
        var cut = Math.floor(hash(i, r, seed + 1) * rw * 0.36), cutN = Math.floor(hash(i + 1, r, seed + 1) * rw * 0.36);
        if (fx < cut) { i--; fx += rw; cutN = cut; cut = Math.floor(hash(i, r, seed + 1) * rw * 0.36); }
        var w = rw + cutN - cut; fx -= cut;
        if (fy === rh - 1 || fx === w - 1) return C[0];
        if (round && (fy === 0 || fy === rh - 2) && (fx === 0 || fx === w - 2)) return C[0];
        if (fy === 0 && fx > 0 && fx < w - 2) return C[4];
        var h = hash(i, r, seed + 2), c = C[1 + Math.floor(h * 3)];
        if (h > 0.9 && fy === (rh >> 1) && fx > 2 && fx < 5) return C[0];
        return c;
    }
    // Deposits: grass worn through to what's underneath, in ragged patches that thin out towards the edge.
    // show: how readily it shows through   bit, rich: the flecks in it, and where it's rich
    var LODE = {
        ore:  { show: -0.05, lumps: ['#4a2a2c', '#8a4632', '#c46d42', '#f0a566', '#ffd9a0'], best: ['#5a3018', '#b5681f', '#f0a02e', '#ffd45e', '#fff3b8'], ground: pal(['#8d7058', '#9f8064', '#b0916f', '#cbae8a']), bit: pal(['#7a4a38', '#c4703f', '#eda262']), rich: pal(['#85471f', '#eda23c', '#ffe08a']) },
        gem:  { show: -0.05, lumps: ['#2f3a72', '#3f6fb8', '#63b0e6', '#a5e2fb', '#f0fdff'], best: ['#3a2f80', '#5f7be0', '#8fd6ff', '#d6f7ff', '#ffffff'], shards: true, ground: pal(['#7c8a86', '#8f9d96', '#a3b0a6', '#c4cebf']), bit: pal(['#5f7c92', '#79bfe0', '#d3f4ff']), rich: pal(['#4f6a9c', '#8fdcff', '#ffffff']) },
        wood: { show: -0.13, ground: pal(['#6b7a44', '#7a8650', '#8a925b', '#a5a86e']), bit: pal(['#5f6338', '#a87a42', '#cf9f58']), rich: pal(['#6b4a2c', '#d08a3f', '#f4bd62']), litter: true },
oil:  { show: 0, ground: pal(['#4a4636', '#565440', '#66644a', '#7a7a54']), bit: pal(['#3c3a36', '#4a463e', '#8a866c']), rich: pal(['#2a2530', '#3a3440', '#8fa0c0']) }
    };
    // The same for a deposit on another world, from its `look`
    var lodes = {};
    function lodeOf(kind, id) {
        var key = kind + '|' + id, D = lodes[key], L; if (D) return D;
        L = kind === 'oil' ? null : (SC.depositOf(kind, id) || {}).look; if (!L) return (lodes[key] = LODE[kind] || LODE.ore);
        D = lodes[key] = Object.assign({}, L, { show: L.show === undefined ? -0.05 : L.show }); ['ground', 'bit', 'rich'].forEach(function (k) { D[k] = pal(L[k]); }); return D;
    }
    // How far through the turf it shows at a pixel: above 0 it's bare. deep: tiles in from the edge
    function worn(x, y, D, deep) { return noise(x / 44, y / 30, 141) * 0.6 + noise(x / 15, y / 11, 142) * 0.28 + noise(x / 5, y / 4, 143) * 0.12 + Math.min(deep, 3) * 0.075 - 0.665 + D.show; }
    function stainOf(type) { var k = 'stain|' + type; if (!lodes[k]) { var L = SC.data.nodes[type].stain, D = lodes[k] = { show: 0 }; ['ground', 'bit', 'rich'].forEach(function (q) { D[q] = pal(L[q]); }); } return lodes[k]; }
    function lode(x, y, D, rich, bare, G) {
        var C = rich ? D.rich : D.bit, S = D.ground, f = mark(x, y, rich ? 12 : 23, rich ? 10 : 17, 131, rich ? 0.8 : 0.5, function (dx, dy, h) {
            if (dx < 0 || dy < 0) return 0; var w = h > 0.5 ? 4 : 3;
            return dy === 0 && dx > 0 && dx < w - 1 ? 3 : dy === 1 && dx < w ? (dx === 0 ? 3 : 2) : dy === 2 && dx < w ? 1 : 0;
        }) || 0;
        if (D.lumps) f = 0;      // (they're lying about in the open: see lumps)
        if (f && (bare > 0 || D.litter || (rich && bare > -0.12))) return C[f - 1];
        if (bare <= 0) return bare > -0.022 ? G[0] : null;
        if (bare < 0.012) return S[0];
        var n = noise(x / 21, y / 13, 121), t = (n > 0.6 ? 2 : 1) + (mark(x, y, 15, 11, 135, 0.5, function (dx, dy) { return dx < 0 || dy < 0 ? 0 : dy === 0 && dx < 3 ? 1 : dy === 1 && dx < 4 ? -1 : 0; }) || 0);
        return S[Math.max(0, Math.min(3, t))];
    }
    function furrow(x, y, F) { var fy = ((y % 8) + 8) % 8, w = hash(Math.floor(x / 5), Math.floor(y / 8), 51); return fy < 2 ? F[0] : fy === 2 ? F[1] : fy === 3 ? F[3] : fy === 4 && w > 0.6 ? F[3] : fy === 7 ? F[1] : w > 0.85 && fy === 5 ? F[1] : F[2]; }
    function deck(x, y, W) {
        var G = W.ground, X = Math.floor(x / 48), Y = Math.floor(y / 48), fx = x - X * 48, fy = y - Y * 48, h = hash(X, Y, 55), t = h > 0.7 ? 2 : h > 0.2 ? 1 : 0;
        if (h > 0.45 && h < 0.6) { X = Math.floor(x / 24); Y = Math.floor(y / 24); fx = (x - X * 24); fy = (y - Y * 24); if (fx === 23 || fy === 23) return G[0]; if (fy === 0 || fx === 0) return G[2]; return G[1]; }
        if (fx === 47 || fy === 47) return shaded(G[0], 0.45); if (fy === 0 || fx === 0) return G[Math.min(3, t + 1)];
        if ((fx === 4 || fx === 42) && (fy === 4 || fy === 42)) return G[3]; if ((fx === 4 || fx === 42) && (fy === 5 || fy === 43)) return shaded(G[0], 0.35);
        if (h > 0.86 && fx > 12 && fx < 36 && fy > 14 && fy < 34 && fy % 4 === 2) return shaded(G[0], 0.3);
        return G[t];
    }
    // Frozen splashes, each one set before the next came down on it, with its last ripple still in it. C as for paving
    var drops = {}, dropsAt = null, dropsNow = null;
    function splash(x, y, C) {
        var X = x + 7 * (noise(x / 20, y / 20, 151) - 0.5), Y = y + 7 * (noise(x / 20, y / 20, 152) - 0.5), a = Math.floor(X / 25), b = Math.floor(Y / 17), key = a + ',' + b;
        if (key !== dropsAt) {
            dropsAt = key; dropsNow = drops[key];
            if (!dropsNow) {
                dropsNow = drops[key] = [];
                for (var j = b - 2; j < b + 4; j++) for (var i = a - 2; i < a + 4; i++) { var r = 15 + hash(i, j, 155) * 14; dropsNow.push([i * 25 + hash(i, j, 153) * 18 - 9, j * 17 + hash(i, j, 154) * 12 - 6, r, hash(i, j, 156), hash(i, j, 157)]); }
                dropsNow.sort(function (p, q) { return q[4] - p[4]; });
            }
        }
        for (var n = 0; n < dropsNow.length; n++) {
            var D = dropsNow[n], dx = (X - D[0]) / D[2], dy = (Y - D[1]) / (D[2] * 0.68), d = Math.sqrt(dx * dx + dy * dy), e = 1.5 / D[2]; if (d >= 1 + 1.3 * e) continue;
            var low = dx * 0.5 + dy * 0.86, t = D[3] < 0.6 ? 2 : D[3] < 0.8 ? 1 : 3;
            if (d >= 1) { if (low > 0.35) return C[0]; continue; }
            if (d > 1 - e && low < -0.1) return C[t + 1];
            if (D[3] > 0.35 && Math.abs(d - 0.56) < e * 0.55) { if (low < -0.3) return C[t + 1]; if (low > 0.3) return C[t - 1]; }
            return C[t];
        }
        return C[2];
    }
    // Something that grew: overlapping scales, lit along the lip, with here and there a little flower of a creature
    function scales(x, y, C, w, h) {
        var row = Math.floor(y / h), r = w / 2, k, R, off, a, dx, dy, d;
        for (k = -1; k < 2; k++) {                                                              // each row lies over the one below it
            R = row + k; off = (R & 1) * r; a = Math.floor((x - off) / w); dx = x + 0.5 - off - (a + 0.5) * w; dy = y + 0.5 - R * h; d = dy < 0 ? Math.abs(dx) : Math.sqrt(dx * dx + dy * dy);
            if (d <= r || k === 1) break;
        }
        if (d > r - 1.1) return C[0]; if (d > r - 2.4 && dy > 0) return dx < r * 0.35 ? C[4] : C[2];
        var n = hash(a, R, 83), far = Math.abs(dx) + Math.abs(dy - h * 0.62);
        if (n > 0.95 && far < 2.6) return far < 1.1 ? C[4] : C[5] || C[2];
        return dy < h * 0.45 ? C[3] : C[n < 0.3 ? 2 : 1];
    }
    // Bolted deck plates, two tiles square; some are cut in half, and the odd one is a grating. C is a paving: [joint, three tones, light]
    function plates(x, y, C) {
        var X = Math.floor(x / 48), Y = Math.floor(y / 48), fx = x - X * 48, fy = y - Y * 48, h = hash(X, Y, 161), c = C[h > 0.7 ? 2 : h > 0.25 ? 1 : 3], w = 48, t = 48, k = hash(X, Y, 162);
        if (k < 0.14) { t = 24; fy %= 24; } else if (k < 0.28) { w = 24; fx %= 24; }
        if (fx === w - 1 || fy === t - 1) return C[0]; if (fx === 0 || fy === 0) return mix(c, C[4], 0.6);
        var bx = fx === 4 || fx === w - 6, by = fy === 4 || fy === t - 6;
        if (bx && by) return C[4]; if (bx && (fy === 5 || fy === t - 5)) return mix(c, C[0], 0.7);
        if (k > 0.84) {      // a grating, let into the middle
            if (fx < 9 || fx > 37 || fy < 9 || fy > 37) return c; if (fx === 9 || fy === 9) return C[0]; if (fx === 37 || fy === 37) return mix(c, C[4], 0.5);
            return fy % 4 === 1 || fx % 14 === 9 ? c : fy % 4 === 2 ? mix(c, C[0], 0.3) : mix(c, C[0], 0.75);
        }
        // Tread: short raised dashes, leaning one way and then the other
        if (k > 0.5 && k < 0.68 && fx > 8 && fx < 38 && fy > 8 && fy < 38) { var u = (fx - 9) % 10, v = (fy - 9) % 10, o = ((Math.floor((fx - 9) / 10) + Math.floor((fy - 9) / 10)) & 1) ? 6 - v : v; if (u === o + 1 && v > 1 && v < 6) return mix(c, C[4], 0.35); }
        return c;
    }
    // Slats across a frame, one to a tile, with the dark showing between them
    function duckboards(x, y, C) {
        var X = Math.floor(x / 24), Y = Math.floor(y / 6), fx = x - X * 24, fy = y - Y * 6, h = hash(X, Y, 163), c = C[h > 0.7 ? 2 : h > 0.25 ? 1 : 3];
        if (fy === 5 || fx === 23) return C[0]; if (fy === 4) return mix(c, C[0], 0.45);
        if ((fx === 3 || fx === 19) && fy === 2) return mix(c, C[0], 0.65);
        return fy === 0 ? mix(c, C[4], 0.6) : c;
    }
    // Ground melted flat and left to set: a smooth crust in big uneven pours, darker where they meet, with a few bubbles in it
    function sinter(x, y, C) {
        var wx = x + (noise(x / 13, y / 13, 165) - 0.5) * 12, wy = y + (noise(x / 13, y / 13, 166) - 0.5) * 12, X = Math.floor(wx / 64), Y = Math.floor(wy / 56), i, j, one = 1e9, two = 1e9;
        for (j = -1; j < 2; j++) for (i = -1; i < 2; i++) { var px = (X + i + 0.2 + hash(X + i, Y + j, 167) * 0.6) * 64 - wx, py = (Y + j + 0.2 + hash(X + i, Y + j, 168) * 0.6) * 56 - wy, d = Math.sqrt(px * px + py * py); if (d < one) { two = one; one = d; } else if (d < two) two = d; }
        var e = two - one; if (e < 1.6) return mix(C[0], C[3], 0.35); if (e < 6) return C[3];
        var m = mark(x, y, 26, 22, 169, 0.3, function (dx, dy) { return dy === 0 && (dx === 0 || dx === 1) ? 1 : dy === 1 && (dx === 0 || dx === 1) ? 2 : 0; });
        return m === 1 ? C[3] : m === 2 ? mix(C[1], C[4], 0.45) : C[patch(x, y, 170) > 0.52 ? 2 : 1];
    }
    var MADE = { plates: plates, duckboards: duckboards, sinter: sinter, splash: splash, scales: function (x, y, C) { return scales(x, y, C, 16, 6); }, bigScales: function (x, y, C) { return scales(x, y, C, 24, 9); } };
    function exact(kind) { return kind === 'plates' || kind === 'duckboards'; }
    function stoneOf(kind, x, y, C) { return MADE[kind] ? MADE[kind](x, y, C) : kind === 'setts' ? laid(x, y, C, 7, 11, 71, true) : kind === 'cobbles' ? laid(x, y, C, 8, 10, 73, true) : laid(x, y, C, 12, 20, 75, false); }

    /* ---------- One piece ---------- */

    var VOID = 0, SAND = 1, DIRT = 2, FIELD = 3, PAVE = 4, SQUARE = 5, TOP = 6, BANK = 7, POOL = 8, GREEN = 9;
    function groundChar(m, x, y) { var G = m.town; if (!G) return ' '; var r = G.rows[y - G.y0]; return (r && r[x - G.x0]) || ' '; }

    function bake(m, cx, cy) {
        var earth = m.id === 'earth', W = world(m.id), X0 = cx * SIZE - M, Y0 = cy * SIZE - UP, w = SIZE + M * 2, h = SIZE + UP + M, i, j;
        var tx0 = Math.floor(X0 / P) - 2, ty0 = Math.floor(Y0 / P) - 2, tw = Math.ceil(w / P) + 6, th = Math.ceil(h / P) + 6;
        var tileAt = function (x, y) { var r = m.tiles[y]; return r && r[x] !== undefined ? r[x] : earth ? 1 : 11; };
        // How much of a layer there is round each pixel: a smooth blend of the four nearest tiles
        var wander = new Float32Array(w * h); for (j = 0; j < h; j++) for (i = 0; i < w; i++) wander[j * w + i] = (noise((X0 + i) / 17, (Y0 + j) / 17, 131) - 0.5) + (noise((X0 + i) / 6, (Y0 + j) / 6, 132) - 0.5) * 0.45;
        function layer(test) {
            var occ = new Uint8Array(tw * th), any = false, all = true;
            for (var y = 0; y < th; y++) for (var x = 0; x < tw; x++) { var v = test(tileAt(tx0 + x, ty0 + y), tx0 + x, ty0 + y) ? 1 : 0; occ[y * tw + x] = v; if (v) any = true; else all = false; }
            return { any: any, all: all, at: function (px, py, wob) {
                if (!any) return -1; if (all) return 2;
                var u = (px + 0.5) / P - 0.5 - tx0, v = (py + 0.5) / P - 0.5 - ty0, a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv);
                var k = b * tw + a, top = occ[k] + (occ[k + 1] - occ[k]) * fu, bot = occ[k + tw] + (occ[k + tw + 1] - occ[k + tw]) * fu, r = top + (bot - top) * fv;
                return r <= 0 || r >= 1 ? r : r + wander[(py - Y0) * w + (px - X0)] * wob;
            } };
        }
        var wet = function (x, y) { return tileAt(x, y) === 1; };
        // On another world: boards with nothing under them, and boards over water
        function off(x, y) { return tileAt(x, y - 1) === 11 || tileAt(x, y + 1) === 11 || tileAt(x - 1, y) === 11 || tileAt(x + 1, y) === 11 || tileAt(x, y - 2) === 11 || tileAt(x, y + 2) === 11 || tileAt(x - 2, y) === 11 || tileAt(x + 2, y) === 11; }
        function over(x, y) { return wet(x, y - 1) || wet(x, y + 1) || wet(x - 1, y) || wet(x + 1, y) || wet(x, y - 2) || wet(x, y + 2) || wet(x - 2, y) || wet(x + 2, y); }
        var land = earth ? layer(function (t, x, y) { return t !== 1 && !(t === 14 && (wet(x, y - 1) || wet(x, y + 1) || wet(x - 1, y) || wet(x + 1, y) || wet(x, y - 2) || wet(x, y + 2) || wet(x - 2, y) || wet(x + 2, y))); }) : layer(function (t, x, y) { return t !== 11 && !(t === 14 && (!m.kinds || off(x, y))); });
        var L = {
            dirt: layer(function (t, x, y) { return earth ? t === 3 && groundChar(m, x, y) !== 'f' : groundChar(m, x, y) === 'd' && t !== 11; }), field: layer(function (t, x, y) { return groundChar(m, x, y) === 'f' && t !== 11; }),
            pave: layer(function (t) { return t === 12; }), square: layer(function (t, x, y) { return t === 12 && groundChar(m, x, y) === 's'; }), turf: layer(function (t) { return earth && (t === 0 || t === 13); }), bank: layer(function (t) { return t === 13; }),
            pool: layer(function (t, x, y) { return !earth && (t === 1 || (t === 14 && over(x, y))); }), beach: layer(function (t) { return !earth && t === 2; }), green: layer(function (t, x, y) { return !earth && t === 10 && !!W.green && groundChar(m, x, y) === 'g'; })
        };
        // Deposits: the kind here, and how far in from its edge, blended between tiles
        var ore = m.ore, near = {};
        if (ore) for (var oy = -1; oy < th; oy++) for (var ox = -1; ox < tw; ox++) { var od = ore[(tx0 + ox) + ',' + (ty0 + oy)]; if (od) near[(tx0 + ox) + ',' + (ty0 + oy)] = od; }
        var someOre = Object.keys(near).length > 0;
        // Oil seeps stain the ground round them, gushers further
        var seeps = earth || m.kinds ? m.nodes.filter(function (n) { return (n.type === 'oil' || SC.data.nodes[n.type].stain) && n.x > tx0 - 3 && n.x < tx0 + tw + 3 && n.y > ty0 - 3 && n.y < ty0 + th + 3; }) : [];
        function stained(x, y) {
            var most = -9, rich = false, what = 'oil'; seeps.forEach(function (n) { var d = (n.rich ? 1.2 : 0.72) - Math.hypot(x - (n.x + 0.5) * P, (y - (n.y + 0.62) * P) * 1.35) / P; if (d > most) { most = d; rich = n.rich; what = n.type; } });
            return most > -1 && { D: what === 'oil' ? LODE.oil : stainOf(what), rich: false, bare: (most + (noise(x / 11, y / 8, 145) - 0.5) * 1.1 + (noise(x / 4, y / 3, 146) - 0.5) * 0.3) * 0.105 };
        }
        function bared(x, y) {
            var u = (x + 0.5) / P - 0.5, v = (y + 0.5) / P - 0.5, a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, deep = 0, rich = 0, kind = null, most = 0;
            for (var q = 0; q < 4; q++) { var o = near[(a + (q & 1)) + ',' + (b + (q >> 1))], w = (q & 1 ? fu : 1 - fu) * (q >> 1 ? fv : 1 - fv); if (!o) { deep -= w * 3; continue; } deep += w * o.deep; if (o.rich) rich += w; if (w > most) { most = w; kind = o.kind; } }
            if (!kind) return kind; var D = lodeOf(kind, m.id); return { D: D, rich: rich > 0.5, bare: worn(x, y, D, deep) };
        }
        // 1 for paving at the water's edge, 2 for water beside paving
        var cuts = {}, chill = {};
        function quay(x, y) {
            var k = x + ',' + y; if (cuts[k] !== undefined) return cuts[k];
            var t = tileAt(x, y), r = 0; if (t === 12 || t === 1) for (var b = -1; b < 2 && !r; b++) for (var a = -1; a < 2; a++) if (tileAt(x + a, y + b) === (t === 12 ? 1 : 12)) { r = t === 12 ? 1 : 2; break; }
            return (cuts[k] = r);
        }
        // 1. What each pixel is
        var mat = new Uint8Array(w * h), shore = new Float32Array(w * h), deep = L.pool.any ? new Float32Array(w * h) : null;
        for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
            var x = X0 + i, y = Y0 + j, k = j * w + i, v = land.at(x, y, W.deck ? 0 : 0.42), cut = earth ? quay(Math.floor(x / P), Math.floor(y / P)) : 0;
            // Quays, piers and bridges are cut stone: they meet the water in a straight line, and it's deep there
            if (cut === 1) v = Math.max(v, 1); else if (cut === 2) v = Math.min(v, 0.08);
            shore[k] = v; if (v < 0.5) continue;
            var q = earth ? SAND : TOP;
            if (L.dirt.any && L.dirt.at(x, y, 0.4) > (earth ? 0.36 : 0.42)) q = DIRT;
            if (L.field.any && L.field.at(x, y, 0.12) > 0.46) q = FIELD;
            if (L.pave.any && exact(W.kind) ? tileAt(Math.floor(x / P), Math.floor(y / P)) === 12 : L.pave.any && L.pave.at(x, y, earth ? 0.22 : 0.12) > (earth ? 0.36 : 0.5)) q = PAVE;
            if (L.square.any && L.square.at(x, y, 0) > 0.5) q = SQUARE;
            if (earth && L.turf.any && L.turf.at(x, y, 0.4) > 0.5) q = TOP;
            if (L.beach.any && q === TOP && L.beach.at(x, y, 0.4) > 0.5) q = SAND;
            if (L.green.any && q === TOP && L.green.at(x, y, 0.3) > 0.5) q = GREEN;
            if (deep) { cut = quay(Math.floor(x / P), Math.floor(y / P)); v = L.pool.at(x, y, 0.42); if (cut === 1) v = 0; else if (cut === 2) v = Math.max(v, 0.92); if (v > 0.5) { q = POOL; deep[k] = v; } }
            if (L.bank.any && L.bank.at(x, y, 0.12) > 0.42) q = BANK;
            if (cut === 1 && q !== SQUARE) q = PAVE;
            mat[k] = q;
        }
        // 2. Its colour
        var id = new ImageData(SIZE, SIZE), d = id.data, craters = (m.craters || []).filter(function (c) { return !W.deck && (c.x + 3 + c.r) * P > X0 && (c.x - c.r - 3) * P < X0 + w && (c.y + 3 + c.r) * P > Y0 && (c.y - c.r - 3) * P < Y0 + h; });
        var paveC = W.pave, foam = earth && land.any && !land.all ? [0, 1, 2, 3].map(function () { return new ImageData(SIZE, SIZE); }) : null;
        for (j = UP; j < UP + SIZE; j++) for (i = M; i < M + SIZE; i++) {
            k = j * w + i; x = X0 + i; y = Y0 + j; q = mat[k]; var c = null, up = mat[k - w], dn = mat[k + w], lf = mat[k - 1], rt = mat[k + 1], o = ((j - UP) * SIZE + (i - M)) * 4;
            if (q === VOID) c = earth ? wharf(x, y) || sea(x, y, shore[k], W, k) : cliff(i, j, x, y);
            else if (q === POOL) c = wharf(x, y) || pond(x, y, 1 - deep[k], k);
            else if (q === GREEN) { c = grass(x, y, W.green); if (dn !== GREEN || lf !== GREEN || rt !== GREEN) c = shaded(W.green[0], 0.22); else if (up !== GREEN) c = W.green[3]; }
            else if (q === SAND) { c = sand(x, y, W.sand || EARTH.sand); if (earth && shore[k] < 0.60) c = W.wet[shore[k] < 0.55 ? 1 : 0]; }
            else if (q === DIRT) c = dirt(x, y, W.dirt || W.ground);
            else if (q === FIELD) c = furrow(x, y, W.field || EARTH.field);
            else if (q === PAVE) { c = W.paving ? W.paving(x, y, paveC, noise) : stoneOf(W.kind, x, y, paveC); if (up !== PAVE && up !== SQUARE && up !== TOP + (earth ? 0 : 9)) c = paveC[0]; else if ((lf !== PAVE && lf !== SQUARE) || (rt !== PAVE && rt !== SQUARE) || (dn !== PAVE && dn !== SQUARE)) c = paveC[0]; }
            else if (q === SQUARE) { c = W.squares ? W.squares(x, y, W.square || paveC, noise) : MADE[W.squareKind] ? MADE[W.squareKind](x, y, W.square || paveC) : laid(x, y, W.square || paveC, 12, 16, 77, false); if (up !== SQUARE || lf !== SQUARE || rt !== SQUARE || dn !== SQUARE) c = (W.square || paveC)[0]; else if (mat[k - 2 * w] !== SQUARE || mat[k - 2] !== SQUARE || mat[k + 2] !== SQUARE || mat[k + 2 * w] !== SQUARE) c = (W.square || paveC)[4]; }
            else if (q === BANK) c = shaded(W.ground[0], 0.45);
            else {
                c = earth ? grass(x, y, W.ground) : W.floor ? W.floor(x, y, W.ground, noise) : W.kind === 'deck' ? deck(x, y, W) : dust(x, y, W);
                var seam = (someOre && bared(x, y)) || (seeps.length && stained(x, y)); if (seam) c = lode(x, y, seam.D, seam.rich, seam.bare, W.ground) || c;
                for (var n = 0; n < craters.length; n++) c = crater(craters[n], x, y, c, W);
                if (earth) { if (dn !== TOP && dn !== BANK) c = W.drop[0]; else if (up !== TOP && up !== BANK) c = W.rim; else if (lf !== TOP || rt !== TOP) c = lf !== BANK && rt !== BANK ? W.ground[0] : c; }
                else if (dn === POOL) c = W.ground[0]; else if (up === POOL || lf === POOL || rt === POOL) c = W.ground[3];
                else if (dn === VOID) c = W.ground[3]; else if (up === VOID || lf === VOID || rt === VOID) c = W.ground[3]; else if (up === PAVE || lf === PAVE || rt === PAVE) c = W.ground[0];
            }
            // Turf stands a little proud: its side, then the shadow it drops
            if (earth && q !== TOP && q !== BANK) {
                if (up === TOP || mat[k - 2 * w] === TOP) c = W.drop[1];
                else if (mat[k - 3 * w] === TOP || mat[k - 4 * w] === TOP || mat[k - 5 * w] === TOP || (lf === TOP || mat[k - 2] === TOP)) c = shaded(c, 0.30);
            }
            // A coping of pale stone along the edge of a quay
            if (earth && (q === PAVE || q === SQUARE)) { if (!dn || !up || !lf || !rt) c = paveC[0]; else if (!mat[k + 5 * w] || !mat[k - 5 * w] || !mat[k - 5] || !mat[k + 5]) c = !mat[k + 5 * w] !== !mat[k - 5 * w] ? ((x % 12) + 12) % 12 === 0 ? paveC[0] : paveC[4] : ((y % 12) + 12) % 12 === 0 ? paveC[0] : paveC[4]; else if (!mat[k + 6 * w] || !mat[k - 6 * w] || !mat[k - 6] || !mat[k + 6]) c = paveC[0]; }
            // (and round a pool on another world)
            if (deep && (q === PAVE || q === SQUARE)) { if (dn === POOL || up === POOL || lf === POOL || rt === POOL) c = paveC[0]; else if (mat[k + 4 * w] === POOL || mat[k - 4 * w] === POOL || mat[k - 4] === POOL || mat[k + 4] === POOL) c = paveC[4]; else if (mat[k + 5 * w] === POOL || mat[k - 5 * w] === POOL || mat[k - 5] === POOL || mat[k + 5] === POOL) c = paveC[0]; }
            // Splashes ran over the edge as they froze: a lip along the ice, and its shadow
            if (W.kind === 'splash' && q === SAND) {
                var hang = 4 + Math.round(3 * Math.abs(Math.sin(x / 5.3)) + 3 * noise(x / 7, 0, 158)), far = 1; while (far < hang + 5 && mat[k - far * w] === SAND) far++;
                if (far < hang + 5 && mat[k - far * w] !== BANK) c = far < 2 ? paveC[4] : far < hang ? W.ground[2] : far === hang ? paveC[3] : W.sand[0];
            }
            // A bank's shadow on the ground at its foot
            if (q !== BANK && q !== VOID && (mat[k - 5 * w] === BANK || mat[k - 9 * w] === BANK || mat[k - 4] === BANK)) c = shaded(c, 0.34);
            if (!c) continue;
            d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
            if (foam && q === VOID && tileAt(Math.floor(x / P), Math.floor(y / P)) !== 14) surf(o, x, y, shore[k]);
        }
        // The rock (or the hull) hanging below the edge of a floating world
        function cliff(i, j, x, y) {
            var depth = W.deck ? 26 : 46, e;
            for (e = 1; e <= depth + 12; e++) if (j - e >= 0 && mat[(j - e) * w + i]) break;
            var ragged = W.deck ? 0 : Math.floor(noise(x / 16, 3, 141) * 20 - 8 + (hash(Math.floor(x / 4), 5, 142) - 0.5) * 4), D = depth + ragged;
            if (e > D) return null;
            if (!W.deck) {   // it narrows as it goes down
                var s = Math.floor(e * 0.24), a = i - s, b = i + s, r = (j - e) * w;
                if (a >= 0 && !mat[r + a]) return null; if (b < w && !mat[r + b]) return null;
            }
            var R = W.rock;
            if (W.deck) {
                if (e < 2) return R[0]; if (e < 4) return R[3]; var fx = ((x % 48) + 48) % 48;
                if (e > 20) return e > 24 ? null : R[3]; if (fx === 0 || e === 12) return R[3]; if (e === 4 || e === 13) return R[0];
                if (e > 6 && e < 9 && fx > 20 && fx < 27) return W.lamp; return e < 12 ? R[1] : R[2];
            }
            if (e === 1) return R[3];
            if (e >= D - 1) return R[3];
            var rh = 9, row = Math.floor((e + noise(x / 9, 2, 143) * 5) / rh), fy = (e + noise(x / 9, 2, 143) * 5) - row * rh, cw = 13, off = Math.floor(hash(row, 1, 144) * cw), ci = Math.floor((x + off) / cw), fx2 = (x + off) - ci * cw + Math.floor(noise(y / 5, 4, 145) * 3), tone = e / D * 2.7 + (hash(ci, row, 146) - 0.5) * 0.9;
            if (fy < 1 || fx2 === 0) return R[Math.min(3, Math.floor(tone) + 1)]; if (fy < 2.2 && fx2 > 1 && fx2 < cw - 3) return R[Math.max(0, Math.floor(tone) - 1)];
            return R[Math.max(0, Math.min(3, Math.floor(tone)))];
        }
        // The face of a quay, seen from the south, or the dark arch under a bridge
        function wharf(x, y) {
            var tx = Math.floor(x / P), ty = Math.floor(y / P), fy = y - ty * P; if (fy > 15 || tileAt(tx, ty) !== 1 || tileAt(tx, ty - 1) !== 12) return null;
            var a = tx, b = tx, n = ty - 1; while (tileAt(a - 1, ty) === 1 && tx - a < 7) a--; while (tileAt(b + 1, ty) === 1 && b - tx < 7) b++; while (tileAt(tx, n) === 12 && ty - n < 7) n--;
            if (tileAt(tx, n) === 1 && b - a < 6) { var hw = (b - a + 1) * P / 2 - 5, dx = (x + 0.5 - (a + b + 1) * P / 2) / hw, r = dx * dx + Math.pow((fy - 14) / 11, 2); if (r < 1) return fy > 10 ? shaded((W.water || EARTH.water)[0], 0.55) : [38, 28, 66]; if (r < 1.35 && fy < 13) return paveC[3]; }
            var A = W.water || EARTH.water; if (fy > 12) return shaded(A[1], 0.45);
            if (fy === 12) return shaded(A[0], 0.6);
            if (W.lip) return W.lip[fy < 1 ? 0 : fy < 4 ? 3 : fy < 6 ? 2 : fy < 10 ? 1 : 0];
            var c = W.kind === 'scales' ? paveC[[0, 2, 4, 1, 1, 3][((x % 6) + 6) % 6]] : laid(x, y, paveC, 6, 13, 79, false); return shaded(c, fy < 2 ? 0.55 : fy > 9 ? 0.52 : 0.3);
        }
        function sea(x, y, v, W, k) {
            var A = W.water, n = v + (noise(x / 7, y / 5, 151) - 0.5) * 0.12, far = patch(x, y, 155), t = n > 0.30 ? 3 : n > 0.10 ? 2 : far > 0.5 ? 1 : 0;
            if (v > 0.44) return A[4];
            if (mat[k - w]) return shaded(A[3], 0.4);
            // Little waves
            var wv = mark(x, y, 23, 11, 61, 0.42, function (dx, dy, h) { var L = 4 + h * 6; return dy === 0 && dx >= 1 && dx < L ? 1 : dy === 1 && (dx === 0 || dx === Math.floor(L)) ? 1 : 0; }) || 0;
            return A[Math.min(4, t + wv)];
        }
        // Water on another world, in its own colours. Some have two kinds (`q` on the plan: painted with `cold`)
        function cold(tx, ty) { var k = tx + ',' + ty; if (chill[k] === undefined) { chill[k] = false; for (var b = -1; b < 2; b++) for (var a = -1; a < 2; a++) if (groundChar(m, tx + a, ty + b) === 'q') chill[k] = true; } return chill[k]; }
        function pond(x, y, v, k) {
            var A = W.cold && cold(Math.floor(x / P), Math.floor(y / P)) ? W.cold : W.water || EARTH.water, n = v + (noise(x / 7, y / 5, 151) - 0.5) * 0.12; if (v > 0.44) return A[4]; if (mat[k - w] !== POOL || mat[k - 2 * w] !== POOL) return shaded(A[1], 0.35);
            var t = n > 0.30 ? 3 : n > 0.10 ? 2 : patch(x, y, 155) > 0.5 ? 1 : 0, wv = mark(x, y, 23, 11, 61, 0.42, function (dx, dy, h) { var L = 4 + h * 6; return dy === 0 && dx >= 1 && dx < L ? 1 : dy === 1 && (dx === 0 || dx === Math.floor(L)) ? 1 : 0; }) || 0;
            return A[Math.min(4, t + wv)];
        }
        // Foam in four steps, running up the beach and back
        function surf(o, x, y, v) {
            for (var f = 0; f < 4; f++) { var at = [0.40, 0.31, 0.22, 0.12][f], th = [0.055, 0.04, 0.03, 0.02][f]; if (v > at && v < at + th && noise(x / 5, y / 5, 160 + f) > 0.30 + f * 0.09) { var D = foam[f].data; D[o] = 240; D[o + 1] = 255; D[o + 2] = 250; D[o + 3] = 255; } }
        }
        function crater(c, x, y, was, W) {
            var dx = (x - (c.x + 0.5) * P) / (c.r * P * 0.92), dy = (y - (c.y + 0.5) * P) / (c.r * P * 0.70), r = Math.hypot(dx, dy) + (noise(x / 9, y / 9, 171) - 0.5) * 0.16; if (r > 1.12) return was;
            var G = W.ground; if (r > 0.98) return dy < 0 ? G[3] : G[0]; if (r > 0.84) return dy < 0 ? shaded(G[0], 0.34) : G[3]; if (dy < -0.25 + (r > 0.62 ? 0.3 : 0)) return shaded(G[0], 0.22); return r < 0.4 ? G[1] : G[0];
        }

        var cv = document.createElement('canvas'); cv.width = cv.height = SIZE; var g = cv.getContext('2d'); g.putImageData(id, 0, 0); g.imageSmoothingEnabled = false; g.translate(-cx * SIZE, -cy * SIZE);
        var B = { m: m, g: g, W: W, x0: cx * CH - 2, y0: cy * CH - 2, x1: cx * CH + CH + 2, y1: cy * CH + CH + 3, earth: earth, tile: tileAt };
        scatter(B); if (L.bank.any) banks(B); boards(B);
        (m.props || []).forEach(function (p) { if (still(p) && p.x > B.x0 - 6 && p.x < B.x1 + 5 && p.y > B.y0 - 2 && p.y < B.y1 + 6) Pixels.shadow(g, p.sprite, (p.x + (p.footprint || [1, 1])[0] / 2) * P, (p.y + 0.5) * P); });
        return { c: cv, foam: foam && foam.map(function (f) { var a = document.createElement('canvas'); a.width = a.height = SIZE; a.getContext('2d').putImageData(f, 0, 0); return a; }) };
    }
    function still(p) { return !p.hideFlag && !p.doneFlag && p.kind !== 'cache' && !/^(boatMabel|sailboat|fall)$/.test(p.sprite); }

    // What a deposit is made of, lying on the ground: thick in the middle and where it's rich, a few strays at the edge
    var LUMPS = [[' 11 ', '1432', '1321', ' 11 '], [' 111 ', '14431', '13321', '12211', ' 000 '], ['  111 ', ' 14431', '143321', '133211', '122110', ' 0000 '], [' 1111  ', '1444311', '1433321', '1333211', '1221110', ' 00000 ']];
    var SHARDS = [[' 4 ', '131', '121', ' 1 '], ['  4 ', ' 131', '1321', '1321', ' 11 '], ['  41  ', ' 1431 ', ' 14321', '143321', '133211', ' 0110 '], ['   41  ', '  1431 ', ' 14321 ', ' 143211', '1433211', '1332110', ' 01100 ']];
    function lumps(g, m, x, y) {
        var o = m.ore[x + ',' + y], D = lodeOf(o.kind, m.id), N = 3, S = P / N; if (!D.lumps) return;
        var C = o.rich ? D.best : D.lumps, art = D.shards ? SHARDS : LUMPS;
        for (var b = 0; b < N; b++) for (var a = 0; a < N; a++) {
            var u = x * N + a, v = y * N + b, h = hash(u, v, 161), thick = 0.16 + Math.min(o.deep, 4) * 0.15 + (o.rich ? 0.22 : 0) + (noise(u / 5, v / 5, 162) - 0.5) * 0.7;
            if (h > thick) continue;
            var big = Math.max(0, Math.min(3, Math.floor(hash(u, v, 163) * 2 + Math.min(o.deep, 3) * 0.45 + (o.rich ? 0.8 : 0)))), A = art[big];
            var X = x * P + Math.round(a * S + hash(u, v, 164) * 5 - 1), Y = y * P + Math.round(b * S + hash(u, v, 165) * 5 - 1), flip = hash(u, v, 166) > 0.5;
            g.fillStyle = 'rgba(30,24,40,.34)'; g.fillRect(X + 1, Y + A.length - 1, A[0].length, 2);
            for (var j = 0; j < A.length; j++) for (var i = 0; i < A[j].length; i++) { var c = A[j][flip ? A[j].length - 1 - i : i]; if (c !== ' ') { g.fillStyle = C[+c]; g.fillRect(X + i, Y + j, 1, 1); } }
        }
    }

    // Flowers in the meadows; stones and bits on the other worlds
    var PETALS = [['#fff6e6', '#ffcf4a'], ['#ff9fb4', '#fff1c4'], ['#ffd75e', '#e8863a'], ['#b9a2f5', '#fff1c4'], ['#ff7f6b', '#ffe08a']];
    function scatter(B) {
        var m = B.m, g = B.g;
        for (var y = B.y0; y < B.y1; y++) for (var x = B.x0; x < B.x1; x++) {
            if (B.tile(x, y) !== (B.earth ? 0 : 10) || (m.look || {}).room) continue;
            if (m.ore && m.ore[x + ',' + y]) { lumps(g, m, x, y); continue; }
            if (!B.earth && B.W.green && groundChar(m, x, y) === 'g') { if (hash(x, y, 72) < 0.22) tuft(g, x * P + 3 + Math.floor(hash(x, y, 80) * 14), y * P + 4 + Math.floor(hash(x, y, 90) * 14), B.W.green); continue; }
            if (!B.earth) { if (!B.W.deck && B.W.decor !== false && hash(x, y, 72) < 0.04) { var n = Math.floor(hash(x, y, 95) * 3); Pixels.draw(g, 'dc_' + (B.W.decor || (m.id === 'proxima' ? 'ooli' : m.id)) + n, Math.floor((x + 0.5) * P), Math.floor((y + 0.6) * P)); } continue; }
            var patch2 = noise(x / 4.5, y / 4.5, 71); if (hash(x, y, 72) > 0.05 + patch2 * 0.32) continue;
            var X = x * P + 3 + Math.floor(hash(x, y, 80) * 14), Y = y * P + 4 + Math.floor(hash(x, y, 90) * 14), col = PETALS[Math.floor(noise(x / 7, y / 7, 77) * 4.99)];
            if (patch2 < 0.48) { tuft(g, X, Y, B.W.ground); continue; }
            var many = 1 + Math.floor(hash(x, y, 96) * 3); for (var i = 0; i < many; i++) flower(g, X + [0, 6, -3][i], Y + [0, 3, 6][i], col, B.W.ground);
        }
    }
    function dot(g, x, y, c, w, h) { g.fillStyle = typeof c === 'string' ? c : 'rgb(' + c.map(Math.round) + ')'; g.fillRect(x, y, w || 1, h || 1); }
    function flower(g, x, y, c, G) { dot(g, x + 1, y + 3, G[0], 1, 3); dot(g, x + 2, y + 5, G[0]); dot(g, x, y + 1, c[0], 3, 1); dot(g, x + 1, y, c[0], 1, 3); dot(g, x + 1, y + 1, c[1]); dot(g, x - 1, y + 4, shaded(G[0], 0.2), 5, 0); }
    function tuft(g, x, y, G) { var D = shaded(G[0], 0.18); dot(g, x, y + 2, D, 1, 3); dot(g, x + 2, y, D, 1, 5); dot(g, x + 4, y + 1, D, 1, 4); dot(g, x + 1, y + 1, G[3], 1, 4); dot(g, x + 3, y + 2, G[3], 1, 3); dot(g, x + 1, y + 5, D, 4, 1); }

    // Banks between terraces, from the sheets: stones, tumbled rocks where they run away from you, turf over the top, steps
    function banks(B) {
        var K = B.W.bank || (B.earth ? { v: 'bank', rock: 'cliff', n: 4, lip: 'lip', step: 'step' } : m0(B) ? { v: 'bankO', rock: 'rk_ooli', n: 3, lip: 'lipO', step: 'stepO' } : null); if (!K) return crags(B);
        var g = B.g, m = B.m, is = function (x, y) { return B.tile(x, y) === 13; }, x, y;
        for (y = B.y0 - 1; y < B.y1; y++) for (x = B.x0 - 1; x < B.x1; x++) {
            if (!is(x, y)) continue; var thin = !is(x - 1, y) && !is(x + 1, y);
            if (thin && (is(x, y - 1) || is(x, y + 1))) { var bv = K.v + ((y * 5 + Math.floor(hash(x, y >> 2, 48) * 4)) % 4); Pixels.shadow(g, bv, (x + 0.5) * P, (y + 0.5) * P); Pixels.draw(g, bv, (x + 0.5) * P, (y + 0.5) * P, 0, hash(x, y, 50) > 0.5); continue; }
            Pixels.draw(g, K.rock + Math.floor(hash(x, y, 44) * K.n), (x + 0.5) * P, Math.round((y + 0.92) * P), 0, hash(x, y, 46) > 0.5);
        }
        for (y = B.y0 - 1; y < B.y1; y++) for (x = B.x0 - 1; x < B.x1; x++) if (is(x, y) && !is(x, y - 1) && (is(x - 1, y) || is(x + 1, y))) { var h = hash(x, y, 43); Pixels.draw(g, K.lip + Math.floor(h * 3), (x + 0.5) * P, y * P, 0, h > 0.5); }
        for (y = B.y0 - 1; y < B.y1; y++) for (x = B.x0 - 1; x < B.x1; x++) if (groundChar(m, x, y) === '=') Pixels.draw(g, K.step, (x + 0.5) * P, (y + 0.5) * P);
    }
    function m0(B) { return B.m.id === 'proxima'; }
    // ...and where a world has no sprites for them, cut straight out of its own rock: a lit top, a rough face, steps
    function crags(B) {
        var g = B.g, m = B.m, R = B.W.rock, G = B.W.ground, C = B.W.pave || G, is = function (x, y) { return B.tile(x, y) === 13; }, x, y, i, j;
        for (y = B.y0 - 1; y < B.y1; y++) for (x = B.x0 - 1; x < B.x1; x++) {
            var X = x * P, Y = y * P;
            if (groundChar(m, x, y) === '=') { for (i = 0; i < 4; i++) { dot(g, X, Y + i * 6, C[Math.min(4, 4 - (i >> 1))] || C[3], P, 4); dot(g, X, Y + i * 6 + 4, C[0], P, 2); } continue; }
            if (!is(x, y)) continue; var face = !is(x, y + 1), top = 10, tall = face ? P - 2 : P;
            for (j = 0; j < tall; j++) for (i = 0; i < P; i++) {
                var u = X + i, v = Y + j, wob = Math.floor(noise(u / 5, v / 5, 171) * 5), edgeL = !is(x - 1, y) && i < 2 + wob * 0.6, edgeR = !is(x + 1, y) && i > P - 3 - wob * 0.6; if (edgeL || edgeR) continue;
                var c, e = j - (P - 14) + wob; if (face && e > 0) c = R[Math.max(0, Math.min(3, (e < 2 ? 0 : 1) + (hash(Math.floor((u + (v >> 2) * 3) / 7), v >> 2, 172) > 0.6 ? 1 : 0) + (e > 11 ? 1 : 0)))];
                else c = !is(x, y - 1) && j < 2 + (wob >> 1) ? G[3] : mix(G[noise(u / 9, v / 9, 173) > 0.5 ? 1 : 0], R[0], 0.45);
                dot(g, u, v, c);
            }
        }
    }

    // Jetties, bridges and boardwalks
    function boards(B) {
        var g = B.g, C = B.W.boards || EARTH.boards, is = function (x, y) { return B.tile(x, y) === 14; };
        for (var y = B.y0; y < B.y1; y++) for (var x = B.x0; x < B.x1; x++) {
            if (!is(x, y)) continue;
            var X = x * P, Y = y * P, up = is(x, y - 1), dn = is(x, y + 1), lf = is(x - 1, y), rt = is(x + 1, y), vert = (up || dn) && !(lf && rt && !(up && dn)), i;
            if (B.W.spine) for (i = 0; i < 3; i++) {                            // not planks: ribs, with a ridge down the middle
                var a = i * 8, ridge = vert ? lf && rt : up && dn; if (vert) { dot(g, X, Y + a, C[0], P, 8); dot(g, X, Y + a, C[1], P, 6); dot(g, X, Y + a + 1, C[2], P, 2); if (ridge) { dot(g, X + 6, Y + a, C[2], 12, 7); dot(g, X + 7, Y + a + 1, C[3], 7, 3); } }
                else { dot(g, X + a, Y, C[0], 8, P); dot(g, X + a, Y, C[1], 6, P); dot(g, X + a + 1, Y, C[2], 2, P); if (ridge) { dot(g, X + a, Y + 6, C[2], 7, 12); dot(g, X + a + 1, Y + 7, C[3], 3, 7); } }
            }
            else for (i = 0; i < 4; i++) { var t = hash(vert ? x : x * 4 + i, vert ? y * 4 + i : y, 181), c = C[t > 0.6 ? 2 : 1]; if (vert) { dot(g, X, Y + i * 6, c, P, 6); dot(g, X, Y + i * 6, C[3], P, 1); dot(g, X, Y + i * 6 + 5, C[0], P, 1); } else { dot(g, X + i * 6, Y, c, 6, P); dot(g, X + i * 6, Y, C[3], 1, P); dot(g, X + i * 6 + 5, Y, C[0], 1, P); } }
            if (!dn) { g.fillStyle = 'rgba(30,22,66,.34)'; g.fillRect(X, Y + P, P, 7); dot(g, X, Y + P - 1, C[0], P, 3); if (!lf) dot(g, X + 1, Y + P, C[0], 4, 9); if (!rt) dot(g, X + P - 5, Y + P, C[0], 4, 9); }
            if (vert) { if (!lf) rail(X, Y, 3, P); if (!rt) rail(X + P - 3, Y, 3, P); } else { if (!lf) rail(X, Y, 3, P); if (!rt) rail(X + P - 3, Y, 3, P); if (!up) rail(X, Y, P, 3); if (!dn) rail(X, Y + P - 3, P, 3); }
            if ((vert ? y : x) % 2 === 0) { if (vert ? !lf : !up) post(X + (vert ? 0 : 10), Y + (vert ? 8 : 0)); if (vert ? !rt : !dn) post(X + (vert ? P - 4 : 10), Y + (vert ? 8 : P - 4)); }
        }
        function rail(x, y, w, h) { dot(g, x, y, C[2], w, h); dot(g, x, y, C[3], w > h ? w : 1, w > h ? 1 : h); dot(g, w > h ? x : x + w - 1, w > h ? y + h - 1 : y, C[0], w > h ? w : 1, w > h ? 1 : h); }
        function post(x, y) { dot(g, x - 1, y - 6, C[0], 6, 10); dot(g, x, y - 5, C[1], 4, 8); dot(g, x, y - 5, C[3], 4, 2); }
    }

    /* ---------- Indoors: a doll's house with the front taken off ---------- */

    function room(m, cx, cy) {
        var cv = document.createElement('canvas'); cv.width = cv.height = SIZE; var g = cv.getContext('2d'), R = ROOMS[m.id] || roomArt(m.id) || ROOMS.office, W = m.W * P, H = m.H * P, tr = null, x, y, i; g.translate(-cx * SIZE, -cy * SIZE); g.imageSmoothingEnabled = false;
        for (i = 0; i < m.H; i++) if (m.tiles[i][m.W >> 1] === 22 && tr === null) tr = i;
        var F = R.floor, x0 = P, x1 = W - P, y1 = H - P, dark = 'rgb(' + shaded(R.cut, 0.45).map(Math.round) + ')';
        dot(g, 10, -8, dark, W - 20, H + 2); dot(g, 11, -7, R.cut, W - 22, H); dot(g, 11, -7, mix(R.cut, [255, 255, 255], 0.5), W - 22, 1); dot(g, x0 - 1, 0, dark, x1 - x0 + 2, y1 + 1);
        for (y = 2 * P; y < y1; y++) for (x = Math.max(x0, cx * SIZE); x < Math.min(x1, (cx + 1) * SIZE); x++) {
            if (y < cy * SIZE || y >= (cy + 1) * SIZE) continue; var c;
            if (R.kind === 'planks') { var r = Math.floor(y / 8), fy = y % 8, off = Math.floor(hash(r, 1, 191) * 48), b = Math.floor((x + off) / 48), h = hash(b, r, 192); c = fy === 7 || (x + off) % 48 === 0 ? F[0] : fy === 0 ? F[3] : hash(Math.floor((x + off) / 9), y, 193) > 0.93 ? F[1] : h > 0.5 ? F[2] : F[1]; }
            else if (R.kind === 'splash') c = splash(x, y, F);
            else if (R.kind === 'tiles') { var a = x % P, e = y % P, t = (Math.floor(x / P) + Math.floor(y / P)) % 2; c = a === 23 || e === 23 ? F[0] : a === 0 || e === 0 ? F[3] : F[1 + t]; }
            else { var s = (Math.floor(x / 48) + Math.floor(y / 48)) % 2; c = hash(x >> 1, y >> 1, 195) > 0.88 ? F[3] : hash(x >> 1, y >> 1, 196) > 0.88 ? F[0] : F[1 + s]; if (x % 48 === 0 || y % 48 === 0) c = F[0]; }
            if (y < 2 * P + 7) c = shaded(c, 0.42); else if (x < x0 + 5 || x > x1 - 6) c = shaded(c, 0.28);
            dot(g, x, y, c);
        }
        if (tr !== null) {
            var ty = tr * P; dot(g, 0, ty, '#2d2840', W, 2 * P); dot(g, 0, ty, '#1c182c', W, 7);
            for (i = 0; i < m.W * 2; i++) { dot(g, i * 12 + 2, ty + 10, '#5a4148', 7, 32); dot(g, i * 12 + 2, ty + 10, '#7c5c58', 7, 1); }
            [15, 34].forEach(function (d) { dot(g, 0, ty + d, '#d6deea', W, 1); dot(g, 0, ty + d + 1, '#99a4bd', W, 2); dot(g, 0, ty + d + 3, '#4d5270', W, 1); });
            for (i = x0; i < x1; i += 6) dot(g, i, ty - 11, '#ffcf4a', 4, 4); dot(g, x0, ty - 5, '#f6ecd8', x1 - x0, 5); dot(g, x0, ty - 1, '#a08f94', x1 - x0, 1);
        }
        var A = R.wall, D = R.band; dot(g, x0, 0, A[1], x1 - x0, 2 * P);
        if (R.tiles) for (y = 0; y < 36; y += 6) { dot(g, x0, y + 5, A[2], x1 - x0, 1); for (x = x0 + (y % 12 ? 6 : 0); x < x1; x += 12) dot(g, x, y, A[2], 1, 6); }
        else if (m.id === 'apartment') for (x = x0; x < x1; x += 12) { dot(g, x, 0, A[0], 6, 2 * P); for (y = 6; y < 34; y += 12) { dot(g, x + 8, y, D[2], 2, 1); dot(g, x + 8, y + 1, A[0], 2, 1); } }
        else for (x = x0; x < x1; x += 48) { dot(g, x, 0, A[2], 1, 2 * P); dot(g, x + 1, 0, D[2], 1, 2 * P); }
        dot(g, x0, 0, R.trim, x1 - x0, 3); dot(g, x0, 2 * P - 13, R.trim, x1 - x0, 1); dot(g, x0, 2 * P - 12, D[2], x1 - x0, 1); dot(g, x0, 2 * P - 11, D[1], x1 - x0, 7); dot(g, x0, 2 * P - 4, D[0], x1 - x0, 1); dot(g, x0, 2 * P - 3, R.trim, x1 - x0, 3);
        (m.props || []).forEach(function (p) { if (still(p)) Pixels.shadow(g, p.sprite, (p.x + (p.footprint || [1, 1])[0] / 2) * P, (p.y + 0.5) * P); });
        return { c: cv };
    }

    /* ---------- Pieces on screen ---------- */

    var pieces = new Map(), LIMIT = 90, lastMap = null;
    function get(m, x, y) {
        var k = x + ',' + y, c = pieces.get(k); if (c) { pieces.delete(k); pieces.set(k, c); return c; }
        c = (m.look || {}).room ? room(m, x, y) : bake(m, x, y); pieces.set(k, c); while (pieces.size > LIMIT) pieces.delete(pieces.keys().next().value); return c;
    }
    // Everything in view, given in pixels; then the next piece along, one a frame, before it's needed
    function draw(ctx, m, vx, vy, vw, vh, each) {
        if (lastMap !== m.id) { pieces.clear(); lastMap = m.id; }
        var x0 = Math.floor(vx / SIZE), y0 = Math.floor(vy / SIZE), x1 = Math.floor((vx + vw) / SIZE), y1 = Math.floor((vy + vh) / SIZE), mx = Math.ceil(m.W / CH) - 1, my = Math.ceil((m.H + 3) / CH) - 1, x, y, fresh = false;
        if ((m.look || {}).room) y0 = Math.min(y0, -1);
        for (y = Math.max((m.look || {}).room ? -1 : 0, y0); y <= Math.min(my, y1); y++) for (x = Math.max(0, x0); x <= Math.min(mx, x1); x++) { if (!pieces.has(x + ',' + y)) fresh = true; var c = get(m, x, y); ctx.drawImage(c.c, x * SIZE - vx, y * SIZE - vy); if (each) each(c, x * SIZE - vx, y * SIZE - vy); }
        if (!fresh && !(m.look || {}).room) for (y = Math.max(0, y0 - 1); y <= Math.min(my, y1 + 1); y++) for (x = Math.max(0, x0 - 1); x <= Math.min(mx, x1 + 1); x++) if (!pieces.has(x + ',' + y)) { get(m, x, y); return; }
    }

    return { lode: function (k, id) { return mix(lodeOf(k, id).ground[1], world(id || 'earth').ground[1], 0.4); }, P: P, draw: draw, still: still, clear: function () { pieces.clear(); lastMap = null; }, ground: function (id) { return world(id); }, noise: noise };
}());
