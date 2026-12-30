/*
 * The title picture: Hartley across the water at dusk, the rocket on its headland, and the cats on the harbour wall.
 * Sprites are from tools/pixel/art/title.py; the sky, the sea and everything that moves are drawn here.
 *
 *   SC.titleArt(canvas) gives
 *     size(w, h, dpr, top)   fit it to the window (top: how far down the logo starts, in CSS pixels)
 *     draw(t)                one frame, t seconds after the start
 *     launch(t)              the rocket in the name takes off
 *     box                    where the wall starts and how big a pixel is, for laying out the buttons
 *
 * It only needs assets/pixel/title.js and its one small sheet, so it's up before the rest of the game has loaded.
 */
(function (SC) {
    'use strict';

    var SKY = ['#ffe2a2', '#ffc582', '#f79d78', '#e57880', '#c25c88', '#964a8a', '#6d3c86', '#4c307a', '#352868', '#262057', '#1c1946'];
    var SKY_AT = [0.035, 0.085, 0.145, 0.215, 0.295, 0.385, 0.485, 0.60, 0.73, 0.88];
    var SEA = ['#d98088', '#a95e8e', '#7a4a8c', '#57407f', '#403675', '#312d68', '#28265a'], SEA_AT = [0.05, 0.14, 0.27, 0.43, 0.62, 0.84];
    var LIT = '#ffd670', PALE = '#fff0b0';
    function hash(x, y) { return SC.util.hash(x, y, 71); }
    function layer(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

    SC.titleArt = function (canvas) {
        var ctx = canvas.getContext('2d'), DATA = window.TITLE_DATA.sprites, sheet = new Image(), ready = false, still = SC.reducedMotion;
        var W = 0, H = 0, Z = 1, L = null, buf = layer(1, 1), g = buf.getContext('2d'), sky, land, near, stars, wins, smokes, lamps, glints, gone = null, me = { box: null, launch: function (t) { gone = t; } };
        sheet.onload = function () { ready = true; if (W) paint(); if (me.onready) me.onready(); };
        sheet.src = (document.documentElement.getAttribute('data-home') || '') + 'assets/pixel/' + window.TITLE_DATA.pages.title[0] + '?v=' + (document.documentElement.getAttribute('data-version') || '');

        function put(c, name, x, y, f) { var q = DATA[name].f[f || 0]; c.drawImage(sheet, q[1], q[2], q[3], q[4], Math.round(x) + q[5], Math.round(y) + q[6], q[3], q[4]); }
        function dot(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }

        /* ---------- The name ---------- */

        var words = SC.data.title.name.match(/[A-Z]?[^A-Z\s]+|[A-Z]+/g) || [], spaced = /\s/.test(SC.data.title.name), firstA = true;
        words = words.map(function (w) { return w.toUpperCase().split('').map(function (ch) { if (ch === 'A' && firstA) { firstA = false; return 'tl_rocket'; } return DATA['tl_' + ch] ? 'tl_' + ch : null; }).filter(Boolean); });
        // How far along to the next letter: the outlines share an edge
        function wide(n) { return n === 'tl_rocket' ? 22 : DATA[n].f[0][3] - 1; }
        function long(w) { return w.reduce(function (a, n) { return a + wide(n); }, 1); }
        function logo(top) {
            var gap = spaced ? 9 : 1, all = words.reduce(function (a, w) { return a + long(w) + gap; }, -gap), out = [], y = top;
            var rows = W > H && all <= W - 24 ? [words] : words.map(function (w) { return [w]; });
            rows.forEach(function (row, i) {
                var x = Math.round((W - row.reduce(function (a, w) { return a + long(w) + gap; }, -gap)) / 2); y += (i ? 25 : 26);
                row.forEach(function (w) { w.forEach(function (n) { out.push({ n: n, x: x - (n === 'tl_rocket' ? -2 : DATA[n].f[0][5]), y: y }); x += wide(n); }); x += gap; });
            });
            return { letters: out, foot: y + 5 };
        }

        /* ---------- Laying it out ---------- */

        // Phones upright, phones on their side, tablets and desks: how big a pixel is, and what goes where
        me.size = function (w, h, dpr, top) {
            var tall = h > w * 1.1, fit = tall ? Math.min(w / 186, h / 330) : Math.min(w / 330, h / (h < 560 ? 186 : 240));
            Z = Math.max(1, Math.floor(fit * dpr + 0.01)); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); W = Math.ceil(canvas.width / Z); H = Math.ceil(canvas.height / Z); buf.width = W; buf.height = H; ctx.imageSmoothingEnabled = false;
            var css = Z / dpr, wall = tall ? H - Math.round(Math.max(236 / css, H * 0.33)) : H - Math.round(Math.max(110 / css, Math.min(H * 0.25, 74)));
            var hz = wall - Math.round(tall ? Math.min(84, Math.max(44, H * 0.13)) : Math.max(30, Math.min(66, H * 0.2)));
            var rx = tall ? W - Math.max(40, W * 0.22) : W < 440 ? W - 42 : W - Math.round(W * 0.22), quay = tall ? Math.max(114, W * 0.52) : Math.min(237, Math.round(W * 0.35));
            var room = rx - 58 - quay, mid = Math.round(W / 2);
            L = { tall: tall, wall: wall, hz: hz, rx: Math.round(rx), vx: Math.round(quay) - 93, sun: tall ? mid + 8 : Math.round(quay + room / 2) + 6, light: room > 64 ? Math.round(quay + Math.min(46, room * 0.42)) : null, lamp: W > 330 && H > 215 ? W - 17 : null,
                cat: tall ? Math.round(W * 0.27) : Math.round(mid - Math.max(66, W * 0.25)), luna: tall ? Math.round(W * 0.56) : Math.round(mid + W * 0.12), tea: tall ? Math.round(W * 0.83) : Math.round(mid + W * 0.12) + 40, pot: W > 330 ? Math.round(W * 0.08) : null,
                moon: tall ? [Math.round(W * 0.13), Math.max(15, Math.round(top / css) - 8)] : [Math.round(rx) - 66, Math.round(hz * 0.5)] };
            L.logo = logo(Math.round(top / css) + (tall ? Math.round((hz - 150) * 0.12) : Math.max(0, Math.round(hz * 0.1 - 6))));
            me.box = { wall: wall * css, css: css, tall: tall };
            if (ready) paint();
        };

        /* ---------- What stays put ---------- */

        // Bands of colour with long broken edges, the way the sky does it
        function bands(c, cols, at, y0, y1, depth) {
            for (var y = y0; y < y1; y++) {
                var run = 0, was = -1;
                for (var x = 0; x <= W; x++) {
                    var k = -1;
                    if (x < W) { var q = depth(x, y), r = y >> 1, s = (x + hash(r, 3) * 40) / 17, i = Math.floor(s); q += (hash(i, r) * (1 - (s - i)) + hash(i + 1, r) * (s - i) - 0.5) * 0.034; k = 0; while (k < at.length && q > at[k]) k++; }
                    if (k !== was) { if (was >= 0) dot(c, run, y, x - run, 1, cols[was]); run = x; was = k; }
                }
            }
        }
        function paint() {
            var hz = L.hz, c, x, i, seaH = L.wall - hz;
            sky = layer(W, H); c = sky.getContext('2d');
            bands(c, SKY, SKY_AT, 0, hz + 1, function (x, y) { var u = (x - L.sun) / Math.max(W, 260); return (hz - y) / Math.max(hz, 150) + u * u * 0.55; });
            put(c, 'tt_moon', L.moon[0], L.moon[1]);
            stars = []; for (i = 0; i < W * hz / 420; i++) { x = Math.floor(hash(i, 1) * W); var y = Math.floor(hash(i, 2) * hz * 0.72), d = y / hz; if (hash(i, 3) < d * 1.1 || Math.hypot(x - L.moon[0], y - L.moon[1]) < 16) continue; stars.push({ x: x, y: y, big: hash(i, 4) < 0.1 && d < 0.5, from: hash(i, 5) < 0.4 ? -9 : hash(i, 6) * 50 + d * 30, p: hash(i, 7) * 6.3, warm: hash(i, 8) < 0.3 }); }

            land = layer(W, H); c = land.getContext('2d');
            // hills beyond hills
            [['#a4578c', 7, 26, 0.021, 4], ['#7c4588', 3, 22, 0.034, 9]].forEach(function (h) { for (x = 0; x < W; x++) { var u = Math.abs(x - L.sun) / 240, t = Math.round(h[1] + Math.min(1, u) * h[2] + Math.sin(x * h[3] + h[4]) * 5 + Math.sin(x * h[3] * 2.7 + h[4]) * 2.4 - Math.max(0, 1 - u * 6) * 14); if (t > 0) dot(c, x, hz - t, 1, t + 1, h[0]); } });
            bands(c, SEA, SEA_AT, hz, L.wall + 2, function (x, y) { var u = (x - L.sun) / Math.max(W, 260); return (y - hz) / seaH * 0.9 + Math.abs(u) * 0.16; });
            // Each piece of land, and itself again upside down in the water
            var far = hz + 5, by = hz + Math.round(Math.min(16, seaH * 0.24));
            function shore(name, x, y) { var q = DATA[name].f[0], w = q[3], deep = Math.min(seaH - (y - hz) - 2, Math.round(q[4] * 0.34)); for (var j = 0; j < deep; j++) { var from = q[2] + (-q[6]) - 1 - Math.floor(j * 2.4); if (from < q[2]) break; c.globalAlpha = 0.5 * (1 - j / deep) + 0.08; c.drawImage(sheet, q[1], from, w, 1, x + q[5] + Math.round(Math.sin(j * 1.3) * (j > 3 ? 1.4 : 0)), y + j, w, 1); } c.globalAlpha = 1; put(c, name, x, y); dot(c, x + q[5] + 3, y, w - 6, 1, '#e9a6a4'); }
            if (L.light !== null) shore('tt_light', L.light, far + 1);
            shore('tt_head', L.rx + 54, far); put(c, 'tt_rocket', L.rx, far - 41); shore('tt_village', L.vx, by);
            L.far = far; L.by = by;

            wins = []; smokes = []; lamps = [];
            [['tt_village', L.vx, by], ['tt_head', L.rx + 54, far], ['tt_light', L.light, far + 1]].forEach(function (q) { if (q[1] !== null) (DATA[q[0]].pts || []).forEach(function (p, i) {
                var x = q[1] + p[1], y = q[2] + p[2]; if (x < -4 || x > W + 4) return;
                if (p[0] === 'win') wins.push({ x: x, y: y, w: p[3], h: p[4], from: 3 + hash(i, 21) * 90 }); if (p[0] === 'smoke') smokes.push({ x: x, y: y, p: hash(i, 22) * 5 }); if (p[0] === 'lamp') lamps.push({ x: x, y: y, sea: q[2] }); if (p[0] === 'red') L.red = [x, y]; if (p[0] === 'beam') L.beam = [x, y]; if (p[0] === 'pad') L.pad = [x, y];
            }); });
            lamps.push({ x: L.rx, y: far - 66, sea: far + 2, big: true });
            glints = []; for (i = 0; i < W * seaH / 60; i++) { y = Math.pow(hash(i, 31), 0.8); var sun = hash(i, 32) < 0.45, sp = sun ? (0.05 + y * 0.16) * Math.min(W, 420) : W; x = sun ? L.sun + (hash(i, 33) + hash(i, 34) - 1) * sp : hash(i, 33) * W; glints.push({ x: x, y: hz + 2 + y * (seaH - 3), w: 2 + Math.round(y * 5 + hash(i, 35) * 3), p: hash(i, 36) * 6.3, s: 0.5 + hash(i, 37) * 0.9, sun: sun, d: y }); }

            near = layer(W, H); c = near.getContext('2d');
            var q = DATA.tt_wall.f[0]; for (x = -(W % 96 >> 1) - 20; x < W; x += 96) { put(c, 'tt_wall', x, L.wall); for (y = L.wall + q[4]; y < H; y += q[4] - 11) c.drawImage(sheet, q[1], q[2] + 11, q[3], q[4] - 11, x, y, q[3], q[4] - 11); }
            // it gets darker towards the bottom, a course at a time
            for (y = L.wall + 35, i = 0; y < H; y += 24, i++) { c.globalAlpha = 0.2; dot(c, 0, y, W, H - y, '#1a1240'); } c.globalAlpha = 1;
            if (L.pot !== null) put(c, 'tt_geranium', L.pot, L.wall + 2);
            if (L.lamp !== null) put(c, 'tt_lamp', L.lamp, L.wall + 3);
            put(c, 'tt_tea', L.tea, L.wall + 2);
        }

        /* ---------- What moves ---------- */

        function halo(x, y, r, a) { g.globalCompositeOperation = 'lighter'; [1, 0.62, 0.32].forEach(function (k) { g.globalAlpha = a; g.fillStyle = '#ffb45a'; disc(x, y, Math.round(r * k)); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        function disc(x, y, r) { for (var j = -r; j <= r; j++) { var w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } }

        me.draw = function (t) {
            if (!ready || !sky) return; if (still) t = 95;
            var i, q, k;
            g.drawImage(sky, 0, 0);
            stars.forEach(function (s) { if (t < s.from) return; k = still ? 1 : Math.sin(t * 1.3 + s.p); if (t - s.from < 0.5 && !still) { dot(g, s.x - 1, s.y, 3, 1, '#fff'); dot(g, s.x, s.y - 1, 1, 3, '#fff'); return; } dot(g, s.x, s.y, 1, 1, k < -0.72 ? '#8f86c0' : s.warm ? '#ffe9c4' : '#e6e4ff'); if (s.big && k > -0.3) { g.globalAlpha = 0.45; dot(g, s.x - 1, s.y, 3, 1, '#cfc8ff'); dot(g, s.x, s.y - 1, 1, 3, '#cfc8ff'); g.globalAlpha = 1; } });
            // now and then, one falls
            if (!still) { q = t % 19 - 8; if (q > 0 && q < 0.7) { var n = Math.floor(t / 19), fx = W * (0.25 + hash(n, 41) * 0.6) - q * 90, fy = L.logo.foot * 0.5 + hash(n, 42) * 30 + q * 38; for (i = 0; i < 9; i++) { g.globalAlpha = 1 - i / 9; dot(g, fx + i * 2, fy - i * 0.85, 2, 1, '#fff6dc'); } g.globalAlpha = 1; } }
            [[0, 0.32, 1.1], [1, 0.2, 0.7], [2, 0.43, 1.5], [3, 0.37, 0.9]].forEach(function (c, i) { var f = DATA['tt_cloud' + c[0]].f[0], span = W + f[3] + 20; put(g, 'tt_cloud' + c[0], ((hash(i, 51) * span + t * c[2]) % span) - f[3] / 2 - 10, L.hz - c[1] * Math.min(L.hz * 0.8, 150) + 8); });
            if (!still) for (i = 0; i < 3; i++) { q = (t * 7 + i * 13) % (W + 120) - 60; put(g, 'tt_gull', q - i * 9, L.hz - 62 - i * 7 + Math.sin(t * 0.6 + i * 2) * 5, (Math.floor(t * 4 + i * 1.7) % 12) < 4 ? Math.floor(t * 4 + i * 1.7) % 4 : 1); }
            g.drawImage(land, 0, 0);

            // the lighthouse goes round
            if (L.beam) { var a = t * 0.7, cx = Math.cos(a), len = Math.round(cx * Math.min(W * 0.4, 150)), bx = L.beam[0] + 0, by = L.beam[1]; if (still) len = -90; g.globalAlpha = 0.16; g.fillStyle = PALE; for (i = 3; i < Math.abs(len); i++) { k = Math.round(i * 0.07); g.fillRect(bx + (len > 0 ? i : -i), by - k, 1, k * 2 + 1); } g.globalAlpha = 1; if (Math.abs(cx) < 0.2 && !still) halo(bx, by, 9, 0.2); }
            wins.forEach(function (w) { if (t > w.from) { dot(g, w.x, w.y, w.w, w.h, LIT); dot(g, w.x, w.y, w.w, 1, PALE); } });
            smokes.forEach(function (s) { for (i = 0; i < 3; i++) { q = ((still ? 2 : t) * 0.32 + s.p + i / 3) % 1; k = q < 0.3 ? 1 : q < 0.7 ? 2 : 3; g.globalAlpha = 0.55 * (1 - q); dot(g, s.x + Math.sin(q * 5 + s.p) * 2 + q * 5, s.y - q * 17, k, k, '#d8c4e4'); } g.globalAlpha = 1; });
            if (L.red && (still || t % 1.8 < 0.9)) { dot(g, L.red[0] - 1, L.red[1], 3, 2, '#ff6a5e'); halo(L.red[0], L.red[1], 4, 0.16); }
            // the rocket lets off a little steam
            if (L.pad) for (i = 0; i < 5; i++) { q = ((still ? 1.3 : t) * 0.3 + i / 5) % 1; g.globalAlpha = 0.6 * (1 - q); k = 2 + Math.round(q * 3); dot(g, L.pad[0] + (i % 2 ? 1 : -1) * (5 + q * 20) - k / 2, L.pad[1] - 2 - q * 7, k, k - 1, '#efdcec'); } g.globalAlpha = 1;

            glints.forEach(function (w) { k = Math.sin(t * w.s + w.p); if (k < (w.sun ? -0.1 : 0.45)) return; q = Math.max(1, Math.round(w.w * (0.5 + k * 0.5))); dot(g, w.x - q / 2 + Math.sin(t * 0.4 + w.p) * 2, w.y, q, 1, w.sun ? (w.d < 0.3 ? '#ffe2a2' : w.d < 0.7 ? '#ffb884' : '#e88c8c') : w.d < 0.35 ? '#e8a0a4' : '#7668ae'); });
            // every lamp again, in pieces, in the water
            lamps.forEach(function (l, n) { var deep = l.big ? 22 : 11; for (i = 1; i < deep; i += 2) { if (l.sea + i >= L.wall) break; k = Math.sin(t * 1.7 + i * 1.1 + n); q = i < 4 ? 2 : k > 0 ? 3 : 1; g.globalAlpha = 0.85 * (1 - i / deep); dot(g, l.x + k * (0.6 + i * 0.08) - q / 2, l.sea + i, q, 1, LIT); } g.globalAlpha = 1; });

            var bob = still ? 0 : Math.round(Math.sin(t * 1.1) * 0.8), seaH = L.wall - L.hz;
            if (L.light !== null) put(g, 'tt_yacht', L.light + (L.rx - 58 - L.light) * 0.55 + (still ? 0 : Math.sin(t * 0.05) * 8), L.hz + seaH * 0.3 + (still ? 0 : Math.round(Math.sin(t * 0.9 + 2) * 0.7)));
            put(g, 'tt_boat', L.tall ? W * 0.66 : L.vx + 40, L.hz + seaH * (L.tall ? 0.5 : 0.52) + bob);

            g.drawImage(near, 0, 0);
            if (L.lamp !== null) halo(L.lamp, L.wall - 61, 26, 0.09 + (still ? 0 : 0.01 * Math.sin(t * 5)));
            // steam off the tea
            for (i = 0; i < 3; i++) { q = ((still ? 1 : t) * 0.4 + i / 3) % 1; g.globalAlpha = 0.6 * (1 - q); dot(g, L.tea + 1 + Math.sin(q * 6 + i * 2) * 1.6, L.wall - 14 - q * 11, q < 0.5 ? 2 : 1, 2, '#f3e4f0'); } g.globalAlpha = 1;
            // Luna breathes. Mario's tail goes, an ear goes, and once in a while he looks round to see if you're still there
            put(g, 'tt_luna', L.luna, L.wall + 5, still ? 0 : [0, 0, 1, 2, 2, 1][Math.floor(t * 1.5) % 6]);
            q = t % 23; k = still ? 1 : q > 15 && q < 17.6 ? (q > 16.2 && q < 16.4 ? 11 : 10) : (q > 6 && q < 6.2) || (q > 6.4 && q < 6.6) ? 8 : Math.floor(t * 3.2) % 16 < 8 ? Math.floor(t * 3.2) % 8 : 0;
            put(g, 'tt_cat', L.cat, L.wall + 2, k);

            L.logo.letters.forEach(function (l, n) {
                var y = l.y; if (l.n !== 'tl_rocket') return put(g, l.n, l.x, y);
                if (gone !== null && !still) { q = Math.max(0, t - gone); y -= Math.round(q * q * 260 + (q > 0 ? 1 : 0)); if (q < 0.9) for (i = 0; i < 9; i++) { k = 3 + (i + Math.floor(t * 20)) % 4; g.globalAlpha = Math.max(0, 0.9 - q); dot(g, l.x + 9 + (i - 4) * (2 + q * 9) - k / 2, l.y + 1 + (i % 3) * 3 + q * 8, k, k, i % 2 ? '#fff0dc' : '#e8c4d4'); } g.globalAlpha = 1; }
                if (y > -40) { put(g, l.n, l.x, y, still ? 0 : Math.floor(t * 9) % 3); if (gone !== null && !still) { dot(g, l.x + 7, y + 5, 4, 9 + Math.floor(t * 30) % 5, '#ffbd5a'); dot(g, l.x + 8, y + 3, 2, 8, '#fff8c8'); } }
            });
            ctx.imageSmoothingEnabled = false; ctx.drawImage(buf, 0, 0, W * Z, H * Z);
        };
        me.letters = function () { return L.logo.letters.map(function (l) { return l.n.slice(3); }); };
        return me;
    };
}(SC));
