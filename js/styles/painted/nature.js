/*
 * Everything that grows, and everything you harvest: trees, rocks, crystals,
 * seeps and vents, crops, flowers, and the alien flora of the far worlds.
 * All are registered with Painted.def (see art.js); sizes are in art units.
 */
(function () {
    'use strict';

    var P = Paint, G = Ground, def = Painted.def;

    /* ---------- Trees ---------- */

    // A crown built the way you'd paint it: dark mass, middle greens, then sunlit leaves on top
    function crown(p, lobes, col, o) {
        o = o || {}; if (o.loose !== 0) { lobes = lobes.map(function (l) { return [l[0] + p.j(l[2] * 0.13), l[1] + p.j(l[2] * 0.13), l[2] * (1 + p.j(0.07))]; }); col = P.vary(col, p.j(0.022), p.j(0.008), p.j(5)); } var g = p.g, dk = P.dark(col, 0.5), md = P.dark(col, 0.18), lt = P.lite(col, 0.38), hi = P.lite(col, 0.7), leaf = o.leaf || 3.4, x0 = 1e9, y0 = 1e9, y1 = -1e9;
        lobes.forEach(function (l) { x0 = Math.min(x0, l[0]); y0 = Math.min(y0, l[1] - l[2]); y1 = Math.max(y1, l[1] + l[2]); });
        // A ragged edge of leaves all round, so the outline isn't a cloud of circles
        lobes.forEach(function (l) { var n = Math.round(l[2] * 2.6); for (var i = 0; i < n; i++) { var a = i / n * 6.283 + p.j(0.15); p.dab(l[0] + Math.cos(a) * l[2] * 0.96, l[1] + Math.sin(a) * l[2] * 0.9, leaf * 1.2, leaf * 0.42, a + p.j(0.9), Math.sin(a) > 0.1 ? dk : md); } });
        lobes.forEach(function (l) { p.flat(p.ell(l[0], l[1], l[2], l[2] * 0.93, l[2] * 0.05), dk); });
        lobes.forEach(function (l) { p.flat(p.ell(l[0] - l[2] * 0.1, l[1] - l[2] * 0.16, l[2] * 0.9, l[2] * 0.8, l[2] * 0.06), md); });
        lobes.forEach(function (l) { p.flat(p.ell(l[0] - l[2] * 0.18, l[1] - l[2] * 0.3, l[2] * 0.72, l[2] * 0.58, l[2] * 0.08), col); });
        lobes.forEach(function (l) {
            var n = Math.round(l[2] * l[2] * 0.62);
            for (var i = 0; i < n; i++) { var a = p.r() * 6.283, q = Math.sqrt(p.r()) * 0.95, dx = Math.cos(a) * q, dy = Math.sin(a) * q, up = -dy * 0.8 - dx * 0.5 + p.j(0.3); p.dab(l[0] + dx * l[2], l[1] + dy * l[2] * 0.92, leaf * (0.8 + p.r() * 0.4), leaf * 0.36, 0.5 + p.j(1.1), up > 0.62 ? hi : up > 0.22 ? lt : up > -0.2 ? col : up > -0.6 ? md : dk, 0.9); }
        });
    }
    function trunk(p, x, y, h, w, col, bend) {
        var b = bend || 0; p.form(p.blob([[x - w, y - h * 0.5], [x - w * 0.8 + b, y - h], [x + w * 0.8 + b, y - h], [x + w, y - h * 0.5], [x + w * 1.25, y - 1.6], [x + w * 2.3, y + 0.6], [x + w * 0.5, y + 0.2], [x - w * 0.4, y + 0.9], [x - w * 2.2, y + 0.4], [x - w * 1.2, y - 1.8]]), col, { ang: 1.5, tex: 0.9, d: w * 0.8 });
        for (var i = 0; i < 4; i++) p.line([[x + p.j(w * 0.7), y - h * 0.2 - i * h * 0.17], [x + p.j(w * 0.7), y - h * 0.32 - i * h * 0.17]], P.dark(col, 0.5), 0.5, { a: 0.6 });
    }
    var TREES = [
        // A round oak, a taller oak, an old leaning one, a fir, and an apple tree
        function (p) { trunk(p, 20, 44, 17, 2.6, '#8c5c46'); crown(p, [[10.5, 25, 7.4], [30, 25.5, 7], [20, 27.5, 8], [14, 16, 8], [27, 16.6, 7.6], [20.5, 11.6, 7.4]], '#6da24c'); },
        function (p) { trunk(p, 20, 44, 19, 2.3, '#946450', 0.8); crown(p, [[12.4, 27, 6.4], [28, 26, 6.6], [20, 21, 8.8], [14, 15, 6.4], [26.4, 13.6, 6.8], [20, 7.6, 5.6]], '#8fb551'); },
        function (p) { trunk(p, 19, 44, 16, 3, '#7e5548', 1.8); crown(p, [[9.6, 27, 6.6], [18, 28.6, 7], [31.4, 23.4, 7.4], [12.6, 18.6, 7], [23, 16, 9.6], [29.4, 13.4, 5.6]], '#5a9560'); },
        function (p) {
            trunk(p, 20, 44, 9, 2.2, '#7a5046'); var c = '#3f7f6c';
            for (var t = 0; t < 4; t++) { var y = 37 - t * 8.4, w = 14 - t * 3, top = y - 13 + t * 0.6, pts = [[20, top]]; for (var i = 0; i <= 6; i++) { var x = 20 + w - i * w / 3; pts.push([x + p.j(0.6), y + (i % 2 ? -1.8 : 1.4) - Math.abs(x - 20) * -0.05 + p.j(0.4)]); } p.form(p.poly(pts, 1.2, 0.9), P.lite(c, t * 0.07), { d: 3.4, sh: 0.5, li: 0.3, ang: 1.2, edge: 0.2 }); for (i = 0; i < 16 - t * 3; i++) { var xx = 20 + p.j(w * 0.85), k = Math.abs(xx - 20) / w, yy = y - 1 - p.r() * 6 * (1 - k); p.dab(xx, yy, 3.6, 0.9, 1.57 + (xx - 20) * -0.05, xx < 21 ? P.pickLight ? c : P.lite(c, 0.4) : P.dark(c, 0.25), 0.85); } }
        },
        function (p) { trunk(p, 20, 44, 18, 2.3, '#93614a', -0.6); crown(p, [[11, 25, 7], [29, 24.6, 7], [20, 25.6, 8], [15.4, 16.4, 7], [25.4, 15.4, 7.2], [20, 11, 5.6]], '#7aaa4a'); [[10, 23], [16.4, 28.6], [24, 21.4], [30.6, 27], [18, 14.6], [27.4, 13], [12.8, 17.6]].forEach(function (a) { p.form(p.ell(a[0], a[1], 1.75, 1.7, 0.1), '#e2553f', { d: 0.8, li: 0.6, tex: 0, edge: 0.4 }); p.dot(a[0] - 0.6, a[1] - 0.6, 0.45, '#ffd8b8'); }); }
    ];
    var TREE = { x: 20, y: 44, sh: [1.5, -0.4, 14.5, 5], top: 3 };
    def('tree', 40, 47, function (p, f, v) { TREES[[0, 1, 2, 3, 0, 4, 1, 3, 2, 1, 0, 3, 4, 2][v]](p); }, Object.assign({ variants: 14 }, TREE));
    // Town trees: 0 oak, 1 tall oak, 2 fir (as the town plans call them)
    var TOWN_TREES = [[TREES[0], TREES[2]], [TREES[1], blossom], [TREES[3], TREES[3]]];
    Painted.make('tp_tree#', function (n) { return [40, 47, function (p, f, v) { TOWN_TREES[+n][v](p); }, Object.assign({ variants: 2, sway: 1 }, TREE)]; });
    function blossom(p) { trunk(p, 20, 44, 18, 2.4, '#7a4c4c', 0.8); crown(p, [[11, 25, 7], [29, 24, 7.4], [20, 26, 7.6], [15, 16.4, 7.4], [26, 14.6, 7.2], [20, 10.6, 5.4]], '#eea0a4', { leaf: 2.8 }); }
    def('stump', 20, 15, function (p) { p.form(p.blob([[4, 13], [4.6, 7], [6, 5], [14, 5], [15.4, 7], [16, 13], [18, 14], [10, 14.6], [2, 14]]), '#8c5c46', { ang: 1.5, tex: 0.9 }); p.form(p.ell(10, 5.4, 5, 2.5, 0.2), '#e4bd8c', { d: 0.6, edge: 0.4 }); p.g.strokeStyle = '#bd8a60'; p.g.lineWidth = 0.4; [1, 2.2, 3.4].forEach(function (r) { p.g.beginPath(); p.g.ellipse(10, 5.4, r, r * 0.48, 0, 0, 7); p.g.stroke(); }); p.dab(15.6, 8, 4, 1.3, -0.9, '#8fb551'); p.dab(16.4, 9, 3.4, 1.1, -0.3, '#a9cb62'); }, { x: 10, y: 13, sh: [0, 0, 8, 2.6] });

    /* ---------- Rocks and crystals ---------- */

    // One big split boulder with its shoulder against another, and a seam of something worth having.
    // Planes, not pebbles: a lit top, a shadowed flank, and ore running along the break.
    function heap(p, col, vein, o) {
        o = o || {}; var J = function (a) { return a + p.j(1); }, lt = P.lite(col, 0.42), dk = P.dark(col, 0.42), flip = p.r() < 0.5;
        p.g.save(); if (flip) { p.g.translate(30, 0); p.g.scale(-1, 1); }
        function boulder(pts, top, seam) {
            var b = p.poly(pts, 1.8, 0.6); p.form(b, col, { sh: 0.3, li: 0, d: 3, tex: 0.9, edge: 0 });
            p.within(b, function () {
                p.form(p.poly(top, 1, 0.5), lt, { sh: 0.1, li: 0.4, d: 1.2, tex: 0.7, edge: 0 });
                p.flat(p.poly([[b.x1 - (b.x1 - b.x0) * 0.3, b.y0 - 2], [b.x1 + 4, b.y0], [b.x1 + 4, b.y1 + 2], [b.x1 - (b.x1 - b.x0) * 0.42, b.y1 + 2]], 1), dk, 0.42);
                // The seam: a ragged ribbon of facets
                seam.forEach(function (q, i) { var s = q[2] * (o.s || 1), f = p.poly([[q[0] - s, q[1] + s * 0.5], [q[0] - s * 0.4, q[1] - s * 0.7], [q[0] + s * 0.7, q[1] - s * 0.8], [q[0] + s * 1.1, q[1] + s * 0.2], [q[0] + s * 0.1, q[1] + s * 0.8]], 0.3); p.form(f, i % 2 ? vein : P.dark(vein, 0.14), { d: 0.9, li: 0.8, tex: 0, edge: 0.7 }); p.flat(p.poly([[q[0] - s * 0.3, q[1] - s * 0.5], [q[0] + s * 0.6, q[1] - s * 0.6], [q[0], q[1]]], 0.2), P.lite(vein, 0.8), 0.95); });
            });
            p.g.strokeStyle = P.dark(col, 0.9); p.g.lineWidth = 0.6; p.g.globalAlpha = 0.55; p.g.stroke(b.p); p.g.globalAlpha = 1;
        }
        boulder([[19, 25], [18.4, 16], [J(22), 11.6], [27, J(14)], [28.6, 21], [27.4, 25.6]], [[17, 15], [22, 10], [29, 13], [26, 16.4], [20.4, 17]], [[22.4, 20.4, 1.7], [25, 18.6, 1.3]]);
        boulder([[2.4, 25.6], [1.8, J(17)], [5.4, J(9.6)], [11.4, J(5.4)], [18, J(7.6)], [21.6, 14.4], [22, 25.8], [12, 27]], [[0, 17], [5, 9], [11.4, 4], [19, 7], [16.4, 11], [9.4, 13], [4.4, 18.6]], [[8, J(19.6), 2.2], [11.6, J(17), 2.6], [15.6, J(18.6), 2], [18.4, J(15.4), 1.6]]);
        [[4, 26.6, 5, 3.4], [23, 27, 4.4, 3]].forEach(function (q) { G.stone(p, q[0] + p.j(1.4), q[1], q[2], q[3], P.lite(col, 0.1)); }); p.g.restore();
    }
    function rubble(p, col, vein) { [[6, 8.6, 5, 4], [12.4, 9.6, 6.4, 4.6], [17.4, 8.4, 4, 3.2], [9, 11.6, 3.6, 2.6]].forEach(function (q, i) { G.stone(p, q[0], q[1], q[2], q[3], i % 2 ? P.lite(col, 0.1) : col); }); if (vein) { p.dot(12, 9, 0.8, vein); p.dot(6.4, 8, 0.6, vein); } }
    // A cluster of prisms: [x, base y, height, width, lean]
    var CLUSTER = [[8, 25, 13, 5, -0.3], [23, 25, 12, 4.8, 0.32], [11.6, 26, 19, 6, -0.12], [19.6, 26, 21, 6.6, 0.12], [15.4, 27, 15, 5.4, 0], [5.4, 27, 7, 3.6, -0.42], [25.6, 27, 6.6, 3.4, 0.46]];
    function prisms(p, col, o) {
        o = o || {}; var lt = P.lite(col, 0.45), hi = P.lite(col, 0.8), dk = P.dark(col, 0.42), base = o.base;
        (o.list || CLUSTER).forEach(function (q) {
            var x = q[0], y = q[1], h = q[2] * (1 + p.j(0.07)), w = q[3] / 2, dx = (q[4] + p.j(0.03)) * h, k = 0.24 * h, X = x + dx;
            var body = p.poly([[x - w, y], [X - w, y - h + k], [X - w * 0.1, y - h], [X + w, y - h + k * 1.2], [x + w, y]], 0.5, 0.2); p.form(body, col, { sh: 0, li: 0, tex: 0.5, ang: 1.5, edge: 0 });
            p.within(body, function () {
                p.flat(p.poly([[X + w * 0.25, y - h + k * 1.6], [X + w * 1.4, y - h + k], [x + w * 1.4, y + 1], [x + w * 0.25, y + 1]], 0.1), dk, 0.75);
                p.flat(p.poly([[X - w * 1.3, y - h + k], [X - w * 0.45, y - h + k * 1.5], [x - w * 0.45, y + 1], [x - w * 1.3, y + 1]], 0.1), lt, 0.85);
                p.flat(p.poly([[X - w * 1.2, y - h + k], [X - w * 0.1, y - h - 1], [X + w * 1.2, y - h + k * 1.2], [X + w * 0.25, y - h + k * 1.7], [X - w * 0.45, y - h + k * 1.6]], 0.1), hi, 0.9);
                p.line([[X - w * 0.1, y - h + k * 2.4], [x - w * 0.05, y - 2]], hi, 0.5, { a: 0.6 });
            });
            p.g.strokeStyle = P.dark(col, 0.8); p.g.lineWidth = 0.5; p.g.globalAlpha = 0.55; p.g.stroke(body.p); p.g.globalAlpha = 1;
        });
        if (base) [[8, 27, 6, 4], [15, 28.4, 8, 4], [22.4, 27.4, 6.6, 4]].forEach(function (q) { G.stone(p, q[0], q[1], q[2], q[3], base); });
    }
    function shards(p, col, base) { [[6, 11, 4.4, 2.4, -0.4], [11, 12, 5.6, 2.8, 0.1], [16, 11.4, 3.8, 2.2, 0.5]].forEach(function (q) { prisms(p, col, { list: [q] }); }); [[5, 12.4, 4, 2.6], [13.4, 13, 5, 2.8]].forEach(function (q) { G.stone(p, q[0], q[1], q[2], q[3], base); }); }
    var HEAP = { variants: 4, x: 15, y: 26, sh: [0.5, -0.6, 13.5, 4.4], top: 6 }, BITS = { x: 11, y: 12, sh: [0, 0, 8.5, 2.4] };
    function ore(name, col, vein, o) { def(name, 30, 31, function (p) { heap(p, col, vein, o); }, HEAP); def(name + 'Done', 22, 15, function (p) { rubble(p, P.dark(col, 0.1), vein); }, BITS); }
    function gemNode(name, col, base, glow) { def(name, 31, 32, function (p) { prisms(p, col, { base: base }); }, { variants: 4, x: 15.5, y: 28.4, sh: [0, -0.4, 13, 4], top: 4, glow: glow ? [[15, 16, glow, P.lite(col, 0.2), 0.6]] : undefined }); def(name + 'Done', 22, 16, function (p) { shards(p, col, base); }, BITS); }
    ore('rock', '#a39aa2', '#e08a52');
    gemNode('crystal', '#3fb8bd', '#8f98a4', 26);
    gemNode('lunarite', '#a9b8f2', '#a49fbe', 30);
    ore('tiore', '#8d5a72', '#c39cf0', { s: 1.15 });
    gemNode('silica', '#f0785c', '#9a4a48', 26);
    ore('goldrock', '#6d5a70', '#f7c04a', { s: 1.12 });
    ore('silverrock', '#665a7c', '#e4ecf4', { s: 1.12 });
    gemNode('icecrystal', '#7fd0ea', '#cfe8ee', 28);
    gemNode('exoticnode', '#3fdcb0', '#5a3f78', 40);
    def('meteor', 30, 28, function (p) { p.form(p.blob([[3, 20], [5, 10], [12, 4.6], [21, 6], [27, 13], [26, 22], [18, 26], [8, 25.4]], 0.6), '#54406c', { d: 5, sh: 0.55, li: 0.4, tex: 0.9 }); [[10, 12, 3.4], [19, 11, 2.6], [15.4, 18.6, 3], [22.6, 18, 2], [8, 20, 1.8]].forEach(function (q) { p.oval(q[0], q[1], q[2], q[2] * 0.8, '#33244c'); p.oval(q[0] + 0.4, q[1] + 0.6, q[2] * 0.7, q[2] * 0.5, '#a678f0'); p.oval(q[0] + 0.4, q[1] + 0.7, q[2] * 0.35, q[2] * 0.25, '#f0dcff'); }); }, Object.assign({ glow: [[15, 15, 24, '#b98cff', 0.6]] }, HEAP));
    def('meteorDone', 22, 15, function (p) { rubble(p, '#54406c', '#a678f0'); }, BITS);
    // Oil: a black pool with a rainbow on it
    function pool(p, dk, sheen, rim, bubbles) {
        p.form(p.blob([[2, 11], [6, 5.4], [14, 3], [24, 4.6], [30, 9.6], [27, 15.6], [16, 18], [6, 16.4]], 0.4), rim, { d: 1.6, edge: 0.3 });
        var s = p.blob([[4.6, 11], [8, 6.8], [15, 5], [23, 6.4], [27.4, 10.4], [24.4, 14.4], [16, 16], [8, 14.8]], 0.4); p.flat(s, dk); p.within(s, function () { sheen.forEach(function (c, i) { p.line([[7 + i * 1.6, 12.6 - i * 1.5], [15, 9.4 - i * 1.1], [24, 9 - i * 0.6]], c, 1.3 - i * 0.1, { a: 0.75 }); }); p.oval(11, 8, 3, 0.8, '#ffffff', 0.35); });
        (bubbles || []).forEach(function (b) { p.form(p.ell(b[0], b[1], b[2], b[2] * 0.85, 0.05), P.lite(dk, 0.25), { d: 0.8, li: 0.7, edge: 0.6 }); p.dot(b[0] - b[2] * 0.35, b[1] - b[2] * 0.35, b[2] * 0.25, '#fff', 0.9); });
    }
    def('oil', 32, 20, function (p) { pool(p, '#2a2238', ['#7a4a9c', '#3f7ab0', '#4fb0a0', '#e0a85a'], '#8a7a5a', [[19, 11.4, 2.2], [12.6, 13, 1.4]]); }, { x: 16, y: 15, sh: null }); def('oilDone', 32, 20, function (p) { p.form(p.blob([[6, 12], [10, 8], [16, 7], [24, 9], [25, 13], [16, 15]], 0.4), '#7d6a58', { d: 1, sh: 0.5 }); p.oval(15, 11.4, 4, 1.4, '#2a2238', 0.8); }, { x: 16, y: 15, sh: null });
    def('vent', 30, 24, function (p) { p.form(p.blob([[2, 21], [7, 12], [10, 7], [15, 5.6], [20, 7], [23, 12.6], [28, 21], [15, 23]], 0.4), '#a8643e', { d: 3.4, tex: 0.9 }); p.oval(15, 8.4, 5, 2.3, '#5a2638'); p.oval(15, 8.9, 3.8, 1.5, '#ffd65a'); [[8, 15], [21.6, 14.6], [13, 18.6]].forEach(function (q) { p.dab(q[0], q[1], 5, 1.4, 1.2, '#f2cf55', 0.9); }); }, { x: 15, y: 21, sh: [0, 0, 13, 3.6], glow: [[15, 7, 24, '#ffd65a', 0.6]], smoke: [[15, 5, '#f8e08a', 0.9]] }); def('ventDone', 30, 24, function (p) { p.form(p.blob([[2, 21], [7, 13], [11, 9.6], [19, 9.6], [23, 13.6], [28, 21], [15, 23]], 0.4), '#9a5c40', { d: 3.4, tex: 0.9 }); p.oval(15, 11, 4.4, 1.9, '#4a2234'); }, { x: 15, y: 21, sh: [0, 0, 13, 3.6] });
    def('flare', 26, 30, function (p, f) { p.form(p.ell(13, 26, 8.6, 3, 0.3), '#7a4a4a', { edge: 0.4 }); p.oval(13, 25.6, 6, 1.8, '#ffdf80'); var w = Math.sin(f * 1.57) * 1.4; p.form(p.blob([[6, 24], [5, 16], [8.6 - w, 11], [9.6, 13.4], [13 + w, 2.4], [16.4, 12], [18.4 + w, 9], [21, 16.6], [20, 24], [13, 26]], 0.2), '#ff8a34', { d: 2, sh: 0.2, edge: 0.2 }); p.flat(p.blob([[8.6, 24], [8.4, 18.6], [13 + w * 0.5, 9], [17.4, 18], [17.4, 24], [13, 25.4]], 0.2), '#ffd35a'); p.flat(p.ell(13, 21.6, 2.8, 3.6), '#fffbe0'); }, { x: 13, y: 26, frames: 4, sh: [0, 0, 9, 2.8], glow: [[13, 17, 34, '#ffab4a', 0.9]] });
    def('flareDone', 26, 30, function (p) { p.form(p.ell(13, 26, 8.6, 3, 0.3), '#6a4248', { edge: 0.4 }); p.oval(13, 25.7, 5.6, 1.5, '#3a2234'); p.dot(11, 25.6, 0.7, '#ff8a4a'); p.dot(15, 26, 0.5, '#ffb45a'); }, { x: 13, y: 26, sh: [0, 0, 9, 2.8] });

    /* ---------- Flowers, bushes and the kitchen garden ---------- */

    var DECO = {
        0: [18, 24, function (p) { [[6, 11, -0.2], [12.4, 8, 0.15]].forEach(function (q, i) { var x = q[0], y = q[1]; p.line([[9 + q[2] * 6, 22], [x + 0.4, 15], [x, y]], '#5f9048', 1, { even: true }); p.dab(x + 2.4, 17.4, 5.6, 1.7, -0.4, '#7fae52'); p.dab(x - 2.2, 16.4, 5, 1.6, 3.5, '#6fa04e'); for (var k = 0; k < 11; k++) p.dab(x + Math.cos(k * 0.571) * 3.1, y + Math.sin(k * 0.571) * 3, 3.2, 0.95, k * 0.571, k % 2 ? '#f8c23e' : '#ffd968'); p.form(p.ell(x, y, 2, 1.9), '#8a4f3c', { d: 0.6, edge: 0.3 }); }); }],
        1: [18, 20, function (p) { G.tuft(p, 9, 18, 6.6, ['#6fa04e', '#8fbe5c', '#5a934f']); [[5, 9], [9.4, 6.4], [13.4, 9.6], [7.6, 12.6]].forEach(function (q, i) { p.line([[9, 17.6], [q[0], q[1]]], '#5f9048', 0.6, { even: true }); for (var k = 0; k < 5; k++) p.dot(q[0] + Math.cos(k * 1.257 + i) * 1.5, q[1] + Math.sin(k * 1.257 + i) * 1.4, 1.15, i % 2 ? '#f59a92' : '#fff0dc'); p.dot(q[0], q[1], 0.95, '#f0b43c'); }); }],
        2: [22, 19, function (p) { crown(p, [[7, 12, 4.6], [15.4, 12, 4.7], [11.2, 8.6, 5.2]], '#7aa84e', { leaf: 2.4 }); [[7, 9], [13, 6.4], [16, 12]].forEach(function (q) { p.dot(q[0], q[1], 0.85, '#f59a92'); }); }],
        3: [16, 14, function (p) { G.tuft(p, 5, 12.4, 6.8, ['#6fa04e', '#8fbe5c', '#a9cb62']); G.tuft(p, 10.6, 13, 7.6, ['#5a934f', '#7fb258', '#a9cb62']); }]
    };
    Painted.make('tp_deco#', function (n) { var d = DECO[n]; return d && [d[0], d[1], d[2], { sway: n === '2' ? 0.5 : 2.2, sh: n === '3' ? null : [0, -0.6, d[0] * 0.36, 2] }]; });
    // The Ooli's garden: the same plants, dreamt differently
    var OMOSS = { 2: [22, 19, function (p) { crown(p, [[7, 12, 4.6], [15.4, 12, 4.7], [11.2, 8.6, 5.2]], '#2f9a94', { leaf: 2.4 }); [[7, 9], [13, 6], [16, 11.6], [10, 13]].forEach(function (q) { p.dot(q[0], q[1], 1.1, '#ffd9a0'); p.dot(q[0] - 0.3, q[1] - 0.3, 0.4, '#fff'); }); }], 3: [16, 16, function (p) { G.tuft(p, 5, 14, 7, ['#2a8a90', '#3fb3a2', '#6fd0b0']); G.tuft(p, 10.6, 14.6, 8.6, ['#2a8a90', '#3fb3a2', '#8fe0c0']); p.dot(4, 6.4, 1, '#ffb8a0'); p.dot(12, 5, 1.2, '#ffd9a0'); }] };
    Painted.make('tb_tp_deco#', function (n) { var d = OMOSS[n.charAt(0)]; return d && [d[0], d[1], d[2], { sway: 1.4, sh: [0, -0.6, d[0] * 0.36, 2] }]; });

    var CROPS = {
        cabbage: [18, 16, function (p) { p.form(p.blob([[1.6, 10], [4, 5.6], [9, 4], [14, 5.6], [16.4, 10], [13, 13.6], [5, 13.6]], 0.4), '#5f9f68', { d: 1.6 }); [[5, 9.6, 3.6, '#7ab872'], [12.8, 9.4, 3.6, '#74b06e']].forEach(function (q) { p.form(p.ell(q[0], q[1], q[2], 3, 0.3), q[3], { d: 0.9 }); }); p.form(p.ell(9, 8.6, 4.2, 3.8, 0.2), '#b8d98a', { d: 1.3, li: 0.6 }); p.line([[9, 12], [8.8, 8], [7.4, 6]], '#e6f2c0', 0.7); p.line([[9, 9.6], [11.2, 7]], '#e6f2c0', 0.5); }],
        carrots: [18, 17, function (p) { [[4.6, 13], [9, 14], [13.6, 12.8]].forEach(function (q, i) { p.form(p.ell(q[0], q[1], 1.9, 1.5, 0.1), '#ee7f38', { d: 0.6, li: 0.6 }); for (var k = 0; k < 5; k++) { var a = -1.57 + (k - 2) * 0.32; p.line([[q[0], q[1] - 1], [q[0] + Math.cos(a) * 5, q[1] - 1 + Math.sin(a) * 5], [q[0] + Math.cos(a) * 8 + (k - 2) * 0.7, q[1] + Math.sin(a) * 8.6]], k % 2 ? '#6fa84e' : '#8fc45c', 1); } }); }],
        wheat: [18, 25, function (p) { for (var i = 0; i < 8; i++) { var x = 2 + i * 2 + p.j(0.5), t = 6 + (i % 3) * 1.8 + p.r(), l = (i - 3.5) * 0.35; p.line([[x, 23.6], [x + l * 0.4, 14], [x + l, t]], i % 2 ? '#c99a3e' : '#dcb04a', 0.7, { even: true }); for (var k = 0; k < 4; k++) { p.dab(x + l - 0.8, t + k * 1.6, 2.4, 0.8, -1, '#f2ca62'); p.dab(x + l + 0.8, t + k * 1.6 + 0.4, 2.4, 0.8, -2.1, '#e2b04c'); } p.dab(x + l, t - 1.4, 2.6, 0.7, -1.57, '#ffe08a'); } }]
    };
    Object.keys(CROPS).forEach(function (k) { var d = CROPS[k]; def('tp_' + k, d[0], d[1], d[2], { sway: k === 'wheat' ? 3 : 1, sh: [0, -1, 7.4, 2.2] }); });
    def('tp_hedge', 19, 23, function (p) { p.form(p.poly([[1.6, 7], [17.4, 7], [17.8, 21], [1.2, 21]], 2.6, 0.6), '#5f974c', { d: 3 }); crown(p, [[4.6, 8, 3.9], [14.4, 8, 4], [9.4, 6.4, 4.4]], '#74a84e', { leaf: 2.2 }); for (var i = 0; i < 26; i++) p.dab(2.4 + p.r() * 14, 10 + p.r() * 10, 2.4, 0.8, 0.5 + p.j(1), p.pick(['#4f8a4c', '#74a84e', '#8fbe5c']), 0.85); [[5, 12], [12.6, 15], [8.6, 18]].forEach(function (q) { p.dot(q[0], q[1], 0.9, '#fff0dc'); }); }, { y: 21, sh: [0, 0, 9.6, 2.6] });

    /* ---------- Trees of other worlds ---------- */

    // Proxima: branching coral with lamps of fruit
    def('tree_ooli', 38, 46, function (p, f, v) {
        var c = ['#e8705e', '#c85a94', '#f0955c'][v];
        function arm(x, y, a, l, w, d) { var X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; p.form(p.limb(x, y, X, Y, w, w * 0.78), d % 2 ? P.lite(c, 0.12) : c, { d: w * 0.7, li: 0.5, edge: 0.4 }); if (d < 3) { arm(X, Y, a - 0.52 + p.j(0.12), l * 0.74, w * 0.74, d + 1); arm(X, Y, a + 0.5 + p.j(0.12), l * 0.7, w * 0.74, d + 1); } else { p.form(p.ell(X, Y - 0.6, w * 1.7, w * 1.7, 0.1), p.r() < 0.45 ? '#ffd98a' : P.lite(c, 0.45), { d: 0.8, li: 0.7, edge: 0.4 }); } }
        p.form(p.ell(19, 43, 6.4, 2.2, 0.3), P.dark(c, 0.3), {}); arm(19, 42.6, -1.57, 13, 2.7, 0); G.tuft(p, 12, 44, 5, ['#3fb3a2', '#6fd0b0', '#2a8a90']); G.tuft(p, 26, 44.4, 4.6, ['#3fb3a2', '#2a8a90']);
    }, { x: 19, y: 43, variants: 3, sway: 0.6, sh: [0, 0, 11, 3.8], glow: [[19, 14, 24, '#ffb890', 0.35]], top: 4 });
    // Barnard's World: trees that froze mid-breath
    def('tree_barnard', 36, 46, function (p, f, v) {
        var c = '#4f68a4'; trunk(p, 18, 43, 20, 2, '#3a4a80', v ? 1 : -1);
        for (var i = 0; i < 9; i++) { var a = -2.75 + i * 0.29, l = 14 + (i % 3) * 3.4 - Math.abs(i - 4) * 0.8, x = 18 + Math.cos(a) * l, y = 26 + Math.sin(a) * l; p.line([[18, 28], [18 + Math.cos(a) * l * 0.5, 26 + Math.sin(a) * l * 0.62], [x, y]], '#5f78b4', 1.5, { taper: 'end' }); for (var k = 0; k < 4; k++) { var t = 0.45 + k * 0.17; [-1, 1].forEach(function (d) { p.dab(18 + Math.cos(a) * l * t + d * 1.4, 27 + Math.sin(a) * l * t, 4.6, 1.3, a + d * 0.8, k % 2 ? '#cfe6ff' : '#9fc0ee', 0.95); }); } p.dot(x, y, 0.9, '#ffffff'); }
        [[10, 30], [14, 27], [24, 29], [27, 26]].forEach(function (q) { p.dab(q[0], q[1], 4.6, 1, 1.57, '#e2f2ff', 0.8); });
    }, { x: 18, y: 43, variants: 2, sh: [0, 0, 9.6, 3.2], glow: [[18, 18, 22, '#a8d0ff', 0.35]], top: 6 });
    // Sirius: topiary spheres of gold and turquoise
    def('tree_sirius', 34, 46, function (p, f, v) { trunk(p, 17, 43, 26, 1.5, '#d8b890'); var cs = [['#4fb0b0', '#f2b25a', '#7fc8bc'], ['#f2b25a', '#ee9a6c', '#4fb0b0']][v]; [[17, 31, 7.6], [17, 19.4, 6], [17, 10.4, 4.4]].forEach(function (q, i) { crown(p, [q], cs[i], { leaf: 2.2 }); }); p.dot(17, 4.6, 1.5, '#fff4c8'); }, { x: 17, y: 43, variants: 2, sway: 0.6, sh: [0, 0, 9, 3], top: 3 });
    def('tp_pods', 20, 21, function (p, f, v) { p.line([[10, 19], [9.4, 12], [10, 7]], '#2a8a90', 1.4, { even: true }); [[5, 9, '#f08a6a'], [14.6, 6.6, '#f7b45a'], [8.6, 5, '#e8648a'], [14, 13.4, '#f7b45a']].forEach(function (q, i) { p.line([[9.8, 15], [q[0], q[1] + 2]], '#3fb3a2', 0.8, { even: true }); p.form(p.ell(q[0], q[1], 2.5, 2.9, 0.1), q[2], { d: 1, li: 0.7, edge: 0.4 }); p.dot(q[0] - 0.7, q[1] - 0.9, 0.6, '#fff4e0'); }); p.dab(6, 16.6, 5, 1.6, 3.7, '#3fb3a2'); p.dab(13.4, 17, 5, 1.6, -0.5, '#6fd0b0'); }, { y: 19, sway: 1, sh: [0, 0, 7, 2.2], glow: [[10, 8, 16, '#ffb070', 0.4]] });

    Painted.kit = { crown: crown, trunk: trunk, prisms: prisms, heap: heap };
}());
