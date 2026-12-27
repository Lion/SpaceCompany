/*
 * Small helpers for the hand-made towns (data/towns.js, built by world/maps.js).
 *
 * Towns use the same pack art as the rest of the game. This file only adds:
 *  - roof recolours of the pack buildings, so a street of the same few houses
 *    doesn't look like a row of clones ('tb_<sprite>~<degrees>'), each with a
 *    warm glow point at its door for night time;
 *  - a few chunky props the packs don't have (fences, hedges, crops, a boat,
 *    a lighthouse, nets, a gate arch), drawn flat with a dark outline to match
 *    ('tp_<name>');
 *  - the town ground that isn't plain grass, sand or paving: cliffs, steps,
 *    boardwalks and farmland, painted into the baked terrain.
 * Sprites are painted the first time they're drawn (Art.lazy).
 */
var Town = (function () {
    'use strict';

    function hash(x, y, s) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function strSeed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function rgb(hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }
    function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    var INK = [26, 28, 44];

    // A dark outline round everything drawn, like the pack sprites
    function outline(c) {
        var g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), px = d.data, out = new Uint8ClampedArray(px);
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
            var i = (y * w + x) * 4; if (px[i + 3]) continue;
            if ((x > 0 && px[i - 1]) || (x < w - 1 && px[i + 7]) || (y > 0 && px[i - w * 4 + 3]) || (y < h - 1 && px[i + w * 4 + 3])) { out[i] = INK[0]; out[i + 1] = INK[1]; out[i + 2] = INK[2]; out[i + 3] = 255; }
        }
        d.data.set(out); g.putImageData(d, 0, 0);
        return c;
    }
    function draw(w, h, fn, f) {
        var c = canvas(w, h), g = c.getContext('2d');
        fn(function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x, y, ww || 1, hh || 1); }, f || 0);
        return outline(c);
    }

    /* ---------- Roof recolours of the pack buildings ---------- */

    function hsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
        if (mx !== mn) {
            var dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
            h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h /= 6;
        }
        return [h, s, l];
    }
    function fromHsl(h, s, l) {
        function f(p, q, t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
        if (!s) return [l * 255, l * 255, l * 255];
        var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
        return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
    }
    // The roof is the strongest colour in the top part of the sprite: shift just that hue
    function recolourRoof(src, deg, sat) {
        var w = src.width, h = src.height, c = canvas(w, h), g = c.getContext('2d');
        g.drawImage(src, 0, 0);
        var id = g.getImageData(0, 0, w, h), d = id.data, bins = new Array(12).fill(0), top = Math.round(h * 0.62);
        for (var y = 0; y < top; y++) for (var x = 0; x < w; x++) {
            var i = (y * w + x) * 4; if (d[i + 3] < 200) continue;
            var t = hsl(d[i], d[i + 1], d[i + 2]); if (t[1] > 0.38 && t[2] > 0.2 && t[2] < 0.85) bins[Math.floor(t[0] * 12) % 12]++;
        }
        var best = bins.indexOf(Math.max.apply(null, bins)), hue0 = (best + 0.5) / 12;
        for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) {
            var j = (y2 * w + x2) * 4; if (!d[j + 3]) continue;
            var u = hsl(d[j], d[j + 1], d[j + 2]), dh = Math.abs(u[0] - hue0); dh = Math.min(dh, 1 - dh);
            // Only the roof: that hue, saturated, and in the upper part (walls of the same colour lower down stay)
            if (dh > 0.07 || u[1] < 0.3 || y2 > top + 4) continue;
            var o = fromHsl((u[0] + deg / 360 + 1) % 1, Math.min(1, u[1] * (sat || 0.85)), u[2]);
            d[j] = o[0]; d[j + 1] = o[1]; d[j + 2] = o[2];
        }
        g.putImageData(id, 0, 0);
        return c;
    }
    // A warm light at the door of each building after dark: the darkest opening near the bottom middle
    function doorGlow(img) {
        var w = img.width, h = img.height, g = img.getContext ? img.getContext('2d') : null, best = null;
        if (g) {
            var d = g.getImageData(0, 0, w, h).data;
            for (var y = h - 3; y > h * 0.45; y--) for (var x = Math.round(w * 0.2); x < w * 0.8; x++) {
                var i = (y * w + x) * 4; if (d[i + 3] < 200) continue;
                var lum = d[i] + d[i + 1] + d[i + 2];
                if (lum < 120 && (!best || lum < best.lum - 30 || (Math.abs(lum - best.lum) <= 30 && Math.abs(x - w / 2) < Math.abs(best.x - w / 2)))) best = { x: x, y: y, lum: lum };
            }
        }
        return best ? [[best.x, best.y - 2, 22, true]] : [[Math.round(w / 2), h - 8, 22, true]];
    }

    /* ---------- Chunky props the packs don't have ---------- */

    var WOOD = ['#5a3a24', '#8a5a3a', '#a8703a', '#c8904a'], LEAF = ['#2e6a3a', '#3f8a3e', '#5aa84a', '#86c85a'];
    var PROPS = {
        fence: [16, 16, function (px) {
            px(0, 6, 16, 2, WOOD[2]); px(0, 6, 16, 1, WOOD[3]); px(0, 11, 16, 2, WOOD[2]); px(0, 11, 16, 1, WOOD[3]);
            [1, 12].forEach(function (x) { px(x, 3, 3, 13, WOOD[1]); px(x, 3, 1, 13, WOOD[2]); px(x, 3, 3, 1, WOOD[3]); });
        }],
        fenceV: [16, 16, function (px) {
            px(7, 0, 2, 16, WOOD[2]); px(7, 0, 1, 16, WOOD[3]);
            px(6, 4, 4, 12, WOOD[1]); px(6, 4, 1, 12, WOOD[2]); px(6, 4, 4, 1, WOOD[3]);
        }],
        hedge: [16, 20, function (px) {
            px(0, 4, 16, 16, LEAF[1]); px(0, 15, 16, 5, LEAF[0]);
            [[1, 2, 6], [7, 1, 7], [12, 3, 4]].forEach(function (b) { px(b[0], b[1], b[2], 5, LEAF[1]); px(b[0] + 1, b[1], b[2] - 2, 2, LEAF[2]); });
            [[2, 7], [9, 6], [5, 10], [12, 9]].forEach(function (p) { px(p[0], p[1], 3, 2, LEAF[2]); px(p[0] + 1, p[1], 1, 1, LEAF[3]); });
        }],
        cabbage: [16, 14, function (px) {
            px(2, 4, 12, 9, LEAF[1]); px(1, 6, 14, 5, LEAF[1]); px(4, 3, 8, 2, LEAF[2]); px(5, 5, 6, 5, '#a8d870'); px(6, 6, 4, 3, '#c8e890');
            px(3, 10, 3, 2, LEAF[0]); px(10, 10, 3, 2, LEAF[0]);
        }],
        carrots: [16, 14, function (px) {
            [[2, 2], [7, 0], [12, 3]].forEach(function (p) { px(p[0], p[1], 2, 8, LEAF[2]); px(p[0] - 1, p[1] + 2, 4, 2, LEAF[1]); px(p[0], p[1], 1, 1, LEAF[3]); px(p[0] - 1, 10, 4, 3, '#e07a2a'); px(p[0], 10, 2, 1, '#f8a050'); });
        }],
        wheat: [16, 20, function (px) {
            for (var i = 0; i < 5; i++) { var x = 1 + i * 3, y = (i % 2) * 2; px(x, y + 5, 1, 15 - y, '#b8902a'); px(x - 1, y, 3, 6, '#e8c050'); px(x, y, 1, 2, '#f8e088'); }
        }],
        hay: [20, 14, function (px) {
            px(0, 2, 20, 12, '#d8b048'); px(0, 2, 20, 2, '#f0d070'); px(0, 11, 20, 3, '#a88028');
            for (var x = 2; x < 20; x += 4) px(x, 4, 1, 7, '#b89030');
            px(5, 2, 2, 12, '#8a5a3a'); px(13, 2, 2, 12, '#8a5a3a');
        }],
        scarecrow: [18, 28, function (px) {
            px(8, 6, 2, 22, WOOD[1]); px(1, 11, 16, 2, WOOD[1]); px(1, 11, 16, 1, WOOD[2]);
            px(5, 10, 8, 10, '#5a7ab8'); px(5, 10, 8, 2, '#7a9ad8'); px(7, 13, 4, 2, '#e8c050');
            px(6, 3, 6, 6, '#f0d8a0'); px(7, 5, 1, 1, '#1a1c2c'); px(10, 5, 1, 1, '#1a1c2c');
            px(3, 2, 12, 2, '#a8703a'); px(6, 0, 6, 3, '#c8904a');
        }],
        nets: [32, 24, function (px) {
            px(1, 2, 3, 22, WOOD[1]); px(28, 2, 3, 22, WOOD[1]); px(1, 2, 30, 2, WOOD[2]);
            for (var y = 5; y < 20; y += 3) px(4, y, 24, 1, '#c8b890');
            for (var x = 6; x < 28; x += 3) px(x, 4, 1, 16 - (x % 6), '#c8b890');
            px(10, 12, 3, 3, '#e05a4f'); px(20, 9, 3, 3, '#e05a4f');
        }],
        post: [8, 14, function (px) { px(1, 2, 6, 12, WOOD[1]); px(1, 2, 2, 12, WOOD[2]); px(1, 1, 6, 2, WOOD[3]); px(1, 5, 6, 1, '#c8b890'); }],
        boat: [48, 22, function (px) {
            px(2, 10, 44, 7, '#3a7ac8'); px(5, 17, 38, 3, '#2a5a98'); px(0, 8, 48, 3, '#f2f2e9'); px(10, 20, 28, 2, '#1e3e70');
            px(6, 12, 36, 1, '#5a9ae0'); px(18, 1, 2, 9, WOOD[1]); px(20, 2, 10, 6, '#f2e8d0'); px(20, 2, 10, 1, '#ffffff');
            px(30, 12, 8, 4, '#f2e8d0'); px(31, 13, 2, 2, '#e05a4f'); px(34, 13, 2, 2, '#e05a4f');
        }],
        // Hartley Light: red and white, with a lamp that turns
        lighthouse: [30, 76, function (px, f) {
            for (var y = 14; y < 70; y++) { var wv = 14 + Math.floor((y - 14) / 8); px(15 - Math.floor(wv / 2), y, wv, 1, Math.floor((y - 14) / 10) % 2 ? '#f2f2e9' : '#d8483e'); }
            for (var y2 = 14; y2 < 70; y2++) { var w2 = 14 + Math.floor((y2 - 14) / 8); px(15 - Math.floor(w2 / 2), y2, 2, 1, 'rgba(255,255,255,0.5)'); px(15 + Math.ceil(w2 / 2) - 3, y2, 3, 1, 'rgba(0,0,30,0.22)'); }
            px(2, 68, 26, 8, '#8a867a'); px(2, 68, 26, 2, '#b8b4a8'); px(12, 61, 6, 8, '#3a2a22');
            px(8, 12, 14, 3, '#3a3e4c'); px(10, 4, 10, 8, f ? '#fff4c0' : '#ffd870'); px(10, 4, 2, 8, '#fffbe8'); px(9, 3, 12, 1, '#3a3e4c'); px(14, 4, 1, 8, '#3a3e4c');
            px(9, 0, 12, 3, '#d8483e'); px(14, 0, 2, 1, '#3a3e4c'); px(17, 30, 3, 4, '#3a6a9a'); px(12, 48, 3, 4, '#3a6a9a');
        }, 2],
        // A stone arch over a lane (walk under it)
        arch: [80, 42, function (px) {
            var ST = ['#5a5a66', '#8a867a', '#a8a498', '#c8c4b8'];
            [[0, 18], [62, 18]].forEach(function (p) {
                px(p[0], 8, p[1], 34, ST[1]); px(p[0], 8, p[1], 2, ST[3]); px(p[0] + p[1] - 3, 10, 3, 32, ST[0]); px(p[0], 10, 2, 32, ST[2]);
                for (var y = 14; y < 42; y += 7) px(p[0] + 2, y, p[1] - 5, 1, ST[0]);
            });
            px(0, 0, 80, 10, ST[1]); px(0, 0, 80, 2, ST[3]); px(0, 8, 80, 2, ST[0]); px(30, 1, 20, 7, '#3a5a8a'); px(31, 2, 18, 5, '#5a8ac8');
            [34, 38, 42, 46].forEach(function (x) { px(x, 3, 2, 3, '#f2d36b'); });
            px(18, 10, 4, 4, ST[2]); px(58, 10, 4, 4, ST[2]); px(18, 10, 2, 2, ST[1]);
        }],
        // Ool-Kanar: a glass sky-bridge rail post and a crystal lamp
        orb: [12, 30, function (px, f) { px(5, 10, 2, 20, '#4a3a6a'); px(3, 27, 6, 3, '#2a2040'); px(2, 1, 8, 8, f ? '#c8fff0' : '#7af0d0'); px(3, 2, 3, 3, '#f0fffa'); px(1, 9, 10, 2, '#4a3a6a'); }, 2],
        pods: [16, 18, function (px, f) { px(7, 6, 2, 12, '#5a2a6a'); [[1, 4], [9, 1], [4, 10], [10, 9]].forEach(function (p, i) { px(p[0], p[1], 5, 5, i % 2 ? '#e0706a' : '#c8506a'); px(p[0] + 1, p[1] + 1, 2, 2, f && i % 2 ? '#fff0a0' : '#ffb0a0'); }); }, 2]
    };
    function paintProp(name) {
        var def = PROPS[name]; if (!def) return null;
        var frames = [];
        for (var f = 0; f < (def[3] || 1); f++) frames.push(draw(def[0], def[1], def[2], f));
        // Where the lit ones shine at night: [x, y, radius, light on the ground too]
        var G = { lighthouse: [[15, 8, 70, false]], orb: [[6, 5, 30, true]] }[name];
        if (G) frames.forEach(function (fr) { fr._glows = G; });
        return frames;
    }

    /* ---------- Registration with Art ---------- */

    if (typeof Art !== 'undefined') {
        Art.lazy('tb_', function (name) {
            // tb_<sprite>~<degrees>[~<saturation>]
            var parts = name.slice(3).split('~'), src = Art.get(parts[0]);
            if (!src) return null;
            var img = parts[1] && +parts[1] ? recolourRoof(src, +parts[1], parts[2] ? +parts[2] : 0.85) : (function () { var c = canvas(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0); return c; }());
            img._glows = doorGlow(img);
            return [img];
        });
        // tp_<prop>, or tp_<pack sprite>#<n>: one variant (trees) or one frame (ground flowers) of a pack sprite
        Art.lazy('tp_', function (name) {
            var n = name.slice(3), v = n.split('#');
            if (v.length < 2) return paintProp(n);
            if (!Art.get(v[0])) return null;
            if (v[0] === 'tree') return [Art.get('tree', 0, +v[1]), Art.get('tree', 1, +v[1])];
            return [Art.get(v[0], +v[1])];
        });
    }

    /* ---------- Ground: cliffs, steps, boardwalks and farmland ---------- */

    function paintGround(map, d, PW, PH, ART) {
        var T = map.town; if (!T) return;
        var rows = T.rows, P = T.palette || {};
        function gc(lx, ly) { var r = rows[ly]; return r ? (r[lx] || ' ') : ' '; }
        function set(x, y, c, a) { if (x < 0 || y < 0 || x >= PW || y >= PH) return; var i = (y * PW + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a === undefined ? 255 : a; }
        function shade(x, y, k) { if (x < 0 || y < 0 || x >= PW || y >= PH) return; var i = (y * PW + x) * 4; if (!d[i + 3]) return; d[i] = Math.min(255, d[i] * k); d[i + 1] = Math.min(255, d[i + 1] * k); d[i + 2] = Math.min(255, d[i + 2] * k); }
        function mixC(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
        var cliff = (P.cliff || ['#4a3a34', '#6e5a4c', '#8e7862', '#ac967c']).map(rgb), lip = (P.lip || ['#3f8a3e', '#5aa84a', '#86c85a']).map(rgb);
        var wood = (P.boards || ['#5a3a24', '#8a5a3a', '#a8703a', '#c8904a']).map(rgb), soil = (P.soil || ['#6a4428', '#8a5a34']).map(rgb);
        for (var ly = 0; ly < T.H; ly++) for (var lx = 0; lx < T.W; lx++) {
            var ch = gc(lx, ly), X = (T.x0 + lx) * ART, Y = (T.y0 + ly) * ART;
            if (ch === '#') {
                // A rocky bank, like the pack's cliffs: a grass lip, rounded stones with dark gaps, a dark foot
                var topRun = gc(lx, ly - 1) !== '#', foot = gc(lx, ly + 1) !== '#', k0 = topRun ? 0 : 1;
                for (var py = 0; py < ART; py++) for (var px = 0; px < ART; px++) {
                    var gx = (T.x0 + lx) * ART + px, yy = k0 * ART + py, band = Math.floor(yy / 6), by0 = yy % 6;
                    // Stones in each band: widths 5-9 px, staggered by band
                    var sx0 = gx + band * 7, sw = 5 + Math.floor(hash(band, Math.floor(sx0 / 8), 41) * 4), sp = sx0 % sw, sh = hash(band, Math.floor(sx0 / sw), 43), col;
                    if (topRun && py < 2) col = py === 0 ? lip[2] : lip[1];
                    else if (topRun && py < 4 && hash(gx, ly, 47) > 0.55) col = lip[0];
                    else if (topRun && py < 4) col = INK;
                    else if (foot && py >= ART - 2) col = cliff[0];
                    else if (by0 === 5 || sp === 0) col = cliff[0];
                    else if (by0 === 0 || sp === 1) col = cliff[3];
                    else if (by0 === 4 || sp === sw - 1) col = cliff[1];
                    else col = sh > 0.6 ? cliff[2] : sh > 0.25 ? mixC(cliff[2], cliff[1], 0.4) : mixC(cliff[2], cliff[3], 0.3);
                    set(X + px, Y + py, col);
                }
            } else if (ch === '=') {
                // Wooden steps up the bank
                for (var qy = 0; qy < ART; qy++) for (var qx = 0; qx < ART; qx++) {
                    var st = qy % 4, c2 = st === 0 ? wood[3] : st === 3 ? wood[0] : wood[2];
                    if ((qx === 0 && gc(lx - 1, ly) !== '=') || (qx === ART - 1 && gc(lx + 1, ly) !== '=')) c2 = INK;
                    else if ((qx === 1 && gc(lx - 1, ly) !== '=') || (qx === ART - 2 && gc(lx + 1, ly) !== '=')) c2 = wood[1];
                    set(X + qx, Y + qy, c2);
                }
            } else if (ch === 'w') {
                // Boards: planks across the way you walk, posts at the corners, a shadow on the water
                var vert = gc(lx, ly - 1) === 'w' || gc(lx, ly + 1) === 'w';
                var horiz = gc(lx - 1, ly) === 'w' || gc(lx + 1, ly) === 'w';
                for (var by = 0; by < ART; by++) for (var bx = 0; bx < ART; bx++) {
                    var along = vert && !horiz ? by : bx, plank = along % 4, c3 = plank === 3 ? wood[0] : plank === 0 ? wood[3] : (hash(lx * 4 + Math.floor(along / 4), ly, 9) > 0.5 ? wood[2] : wood[1]);
                    var edgeL = bx === 0 && gc(lx - 1, ly) !== 'w', edgeR = bx === ART - 1 && gc(lx + 1, ly) !== 'w', edgeT = by === 0 && gc(lx, ly - 1) !== 'w', edgeB = by === ART - 1 && gc(lx, ly + 1) !== 'w';
                    if (edgeL || edgeR || edgeT || edgeB) c3 = INK;
                    set(X + bx, Y + by, c3);
                }
                if (gc(lx, ly + 1) !== 'w') for (var wx = 0; wx < ART; wx++) for (var wy = 0; wy < 3; wy++) { var ii = ((Y + ART + wy) * PW + X + wx) * 4; if (ii < d.length && d[ii + 3]) shade(X + wx, Y + ART + wy, 0.7 + wy * 0.1); else set(X + wx, Y + ART + wy, [30, 60, 100], 90 - wy * 25); }
                if ((lx + ly) % 2 === 0 && (gc(lx - 1, ly) !== 'w' || gc(lx + 1, ly) !== 'w')) {
                    var postX = gc(lx - 1, ly) !== 'w' ? X : X + ART - 3;
                    for (var pp = 0; pp < 5; pp++) { set(postX, Y + 10 + pp, INK); set(postX + 1, Y + 10 + pp, wood[1]); set(postX + 2, Y + 10 + pp, INK); }
                }
            } else if (ch === 'f') {
                // Farmland: dug rows
                for (var fy = 0; fy < ART; fy++) for (var fx = 0; fx < ART; fx++) {
                    var r4 = fy % 4;
                    if (r4 === 0) set(X + fx, Y + fy, soil[1]); else if (r4 === 3) set(X + fx, Y + fy, soil[0]);
                }
            }
        }
    }

    return { hash: hash, strSeed: strSeed, paintGround: paintGround, props: PROPS };
}());
if (typeof Art !== 'undefined') Art.paintGround = Town.paintGround;
