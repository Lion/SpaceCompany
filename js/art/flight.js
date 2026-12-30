/*
 * Fire, smoke, and the view on the way to somewhere new. All in px of the art, like render.js.
 *
 *   SC.fire(g, x, y, w, long, t, kind)   a rocket's flame, pointing down from (x, y). kind: 'fire', 'blue' or 'teal'
 *   SC.smoke()                           a lot of smoke: { add, step, draw, count }
 *   SC.flightArt.draw(F, dt)             one frame of the scene (F: the flight, see js/flight.js)
 */
(function (SC) {
    'use strict';

    var hash = SC.util.hash, clamp = SC.util.clamp;
    function canvasOf(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

    /* ---------- Smoke: round puffs in three tones, drawn in layers so that they join into clouds ---------- */

    var discs = {};
    function disc(r, col) {
        var k = r + col, c = discs[k]; if (c) return c; c = discs[k] = canvasOf(r * 2, r * 2); var g = c.getContext('2d'); g.fillStyle = col;
        for (var y = 0; y < r * 2; y++) { var h = Math.round(Math.sqrt(Math.max(0, r * r - (y + 0.5 - r) * (y + 0.5 - r)))); g.fillRect(r - h, y, h * 2, 1); } return c;
    }
    function put(g, x, y, r, col) { r = Math.round(r); if (r > 0) g.drawImage(disc(r, col), Math.round(x) - r, Math.round(y) - r); }
    SC.smoke = function () {
        var all = [];
        return {
            count: function () { return all.length; },
            // o: x, y, vx, vy, r (how big it gets), life, slow (how fast it stops), hot (how long it glows), c: [edge, body, light]
            add: function (o) { if (all.length < 240) { o.t = 0; all.push(o); } },
            step: function (dt) {
                for (var i = all.length - 1; i >= 0; i--) {
                    var p = all[i], f = Math.exp(-(p.slow || 1.5) * dt); p.t += dt; if (p.t > p.life) { all.splice(i, 1); continue; }
                    p.vx *= f; p.vy = p.vy * f + (p.rise || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
                    if (p.floor !== undefined && p.y > p.floor) p.y = p.floor;
                }
            },
            draw: function (g, ox, oy) {
                [0, 1, 2].forEach(function (layer) {
                    all.forEach(function (p) {
                        var k = p.t / p.life, r = p.r * (k < 0.3 ? 0.35 + k * 2.2 : k < 0.6 ? 1 : 1 - (k - 0.6) * 2.3), c = p.t < (p.hot || 0) * 0.5 ? ['#f08a3c', '#ffd36a', '#fff6c8'] : p.t < (p.hot || 0) ? ['#b8503c', '#f08a4a', '#ffc46a'] : p.c, x = p.x - ox, y = p.y - oy;
                        if (layer === 0) put(g, x, y, r + 1, c[0]); else if (layer === 1) put(g, x, y - 0.5, r, c[1]); else if (r > 3) put(g, x - r * 0.24, y - r * 0.32, r * 0.58, c[2]);
                    });
                });
            }
        };
    };

    /* ---------- Fire ---------- */

    var HOT = { fire: ['#d8482f', '#f98a36', '#ffd25e', '#fffbe0'], blue: ['#3558c8', '#4f9cf0', '#a4e4ff', '#ffffff'], teal: ['#167a8c', '#2fc4b4', '#9cf8dc', '#ffffff'] };
    SC.fire = function (g, x, y, w, long, t, kind) {
        if (long < 2 || w < 1) return; var C = HOT[kind || 'fire'], f = Math.floor(t * 22), n = Math.round(long * (0.88 + 0.2 * hash(f, 3, 9)));
        [[1, 1, 0], [0.72, 0.8, 1], [0.44, 0.58, 2], [0.2, 0.36, 3]].forEach(function (q) {
            g.fillStyle = C[q[2]]; var L = Math.round(n * q[1]);
            for (var i = 0; i < L; i += 2) {
                var k = i / L, wide = w * q[0] * (k < 0.18 ? 0.72 + k * 1.9 : Math.pow(1 - (k - 0.18) / 0.82, 0.75) * 1.06), wob = Math.round((hash(f, i >> 2, q[2]) - 0.5) * 3 * k);
                var h = Math.max(1, Math.round(wide)); g.fillRect(Math.round(x) - h + wob, Math.round(y) + i, h * 2, 2);
            }
        });
        // Sparks that have got away from it
        for (var s = 0; s < 5; s++) { var a = (t * 2.4 + hash(s, 1, 4)) % 1; g.fillStyle = C[a < 0.5 ? 2 : 1]; g.fillRect(Math.round(x + (hash(s, f >> 3, 5) - 0.5) * w * 2.4), Math.round(y + n * (0.5 + a * 0.8)), 2, 2); }
    };
    SC.ships = {      // where the engines are, how wide the flame is, and what it burns
        rocket: { jets: [[0, 7, 9]], kind: 'fire', high: 84 }, wanderer: { jets: [[-36, 5, 5], [36, 5, 5], [0, 8, 9]], kind: 'blue', high: 90 },
        starshipBig: { jets: [[-34, 5, 5], [34, 5, 5], [0, 8, 9]], kind: 'teal', high: 90 }, lander: { jets: [[0, 4, 7]], kind: 'fire', high: 40 }
    };
    SC.jets = function (g, ship, x, y, power, long, t) { var s = SC.ships[ship]; s.jets.forEach(function (j) { SC.fire(g, x + j[0], y + j[1], j[2] * (0.6 + 0.4 * power), Math.min(long, (20 + j[2] * 7) * power), t + j[0], s.kind); }); };

    /* ---------- The way there ---------- */

    var canvas = SC.$('flightView'), out = canvas.getContext('2d', { alpha: false }), buf = canvasOf(1, 1), g = buf.getContext('2d', { alpha: false }), Z = 2, W = 0, H = 0, sky = null, smoke = SC.smoke(), was = '', since = 0, puff = 0, T = 0;
    function box(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
    function size() {
        var dpr = Math.min(window.devicePixelRatio || 1, 3), w = window.innerWidth, h = window.innerHeight, css = Math.min(w, h) < 560 ? 1.8 : w > 2000 ? 3 : 2, z = Math.max(1, Math.round(css * dpr));
        if (canvas.width === Math.round(w * dpr) && canvas.height === Math.round(h * dpr) && Z === z) return;
        Z = z; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); W = buf.width = Math.ceil(canvas.width / Z); H = buf.height = Math.ceil(canvas.height / Z); sky = null;
    }
    // Three depths of stars, falling past. long: how far each one smears
    function stars(at, long, tint) {
        for (var d = 0; d < 3; d++) for (var i = 0, n = Math.round(W * H / (d ? 2600 : 1500)); i < n; i++) {
            var x = Math.floor(hash(i, d, 31) * W), y = (hash(i, d, 32) * (H + 60) + at * [5, 14, 34][d]) % (H + 60) - 30, L = Math.max(1, Math.round(long * [0.4, 0.8, 1.4][d])); box(x, y - L + 1, 1, L, d === 2 ? '#ffffff' : d ? (tint || '#c9d2ff') : '#7f8ad0');
            if (d === 2 && long < 3 && i % 3 === 0) { box(x - 1, y, 3, 1, '#ffffff'); box(x, y - 1, 1, 3, '#ffffff'); }
        }
    }
    // Through the Stargate: rings of colour, coming at you
    var TUNNEL = ['#150a34', '#241254', '#3a1b78', '#56279a', '#7a3ab4', '#a455c4', '#cf78c8', '#f3a6c8'];
    function tunnel(t) {
        var cx = W / 2, cy = H * 0.4, most = Math.hypot(W, H) * 0.62, R = [];
        for (var i = 0; i < 13; i++) { var k = (i + (t * 1.5) % 1) / 13; R.push([most * Math.pow(k, 1.9), (i - Math.floor(t * 1.5)) & 7]); }
        box(0, 0, W, H, TUNNEL[0]);
        R.reverse().forEach(function (q) {
            var r = q[0], c = TUNNEL[q[1]]; g.fillStyle = c; var ox = Math.sin(t * 0.9 + r * 0.02) * r * 0.05;
            for (var y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y += 2) { var h = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy))); h += Math.sin(y * 0.11 + t * 5) * Math.min(3, r * 0.03); g.fillRect(Math.round(cx + ox - h), y, Math.round(h * 2), 2); }
        });
    }
    // The Dog Star's dog
    var DOG = [[-62, -10], [-48, -22], [-38, -10], [-10, -14], [30, -12], [50, -30], [34, 4], [40, 30], [24, 30], [20, 6], [-14, 8], [-12, 32], [-27, 31], [-28, 2], [-44, 0], [-62, -10]];
    function dog(t) {
        var n = Math.min(DOG.length - 1, t * 5), x = Math.round(W / 2), y = Math.round(H * 0.17);
        for (var i = 0; i < n; i++) { var a = DOG[i], b = DOG[i + 1], f = Math.min(1, n - i), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * f; for (var j = 3; j < L - 2; j += 3) box(x + a[0] + (b[0] - a[0]) * f * j / L, y + a[1] + (b[1] - a[1]) * f * j / L, 1, 1, '#9fb0f5'); }
        for (i = 0; i <= n; i++) { box(x + DOG[i][0] - 1, y + DOG[i][1], 3, 1, '#ffffff'); box(x + DOG[i][0], y + DOG[i][1] - 1, 1, 3, '#ffffff'); }
        if (n >= DOG.length - 1) { box(x - 48, y - 14, 2, 2, '#fff6cf'); if (Math.sin(t * 7) > 0) box(x + 53, y - 34, 2, 2, '#fff6cf'); }
    }
    function ease(k) { k = clamp(k, 0, 1); return 1 - Math.pow(1 - k, 3); }

    SC.flightArt = {
        start: function (F) { sky = null; smoke = SC.smoke(); was = ''; since = 0; T = 0; F.from = F.from || 'earth'; },
        draw: function (F, dt) {
            size(); var D = SC.data.flights[F.to], shot = F.shot || 'leave', still = SC.reducedMotion, i, name = F.ship, high, x, y, bob;
            if (still) dt = 0; if (shot !== was) { was = shot; since = still ? 3 : 0; smoke = SC.smoke(); } since += dt; T += dt;
            var C = D.sky || ['#090a22', '#0f1233', '#181c49', '#232963']; if (!sky) sky = SC.paintSky(C, W, H, 40 + F.to.length);
            g.globalAlpha = 1; if (D.way === 'gate' && shot === 'cruise') tunnel(T); else { g.drawImage(sky, 0, 0); stars(T * (shot === 'cruise' ? D.way === 'fast' ? 16 : 3 : 0.35), shot === 'cruise' ? D.way === 'fast' ? 26 : 4 : 1); }
            bob = Math.round(Math.sin(T * 1.7) * 2); high = SC.ships[name].high;
            if (shot === 'leave') {
                Pixels.draw(g, 'gl_' + F.from, Math.round(W / 2 + 8), Math.round(H * 0.62 + 6 + 34 * ease(since / 9)), 0);
                x = Math.round(W / 2 - 6); y = Math.round(H * (0.62 - 0.12 * ease(since / 3.4))); trail(name, x, y, dt, 1); body(name, x, y, 1);
            } else if (shot === 'cruise') {
                if (D.dog) dog(since);
                var past = [].concat(D.past || []);
                past.forEach(function (n, j) { if (past.length > 1) return; drift(n, since / 11, W / 2 + (W > 330 ? 92 : W * 0.33), j); });
                if (past.length > 1) for (i = 0; i < 12; i++) rock(past[i % past.length], i, i % 2);
                x = Math.round(W / 2 + Math.sin(T * 0.8) * 3) - (D.past && past.length < 2 ? 12 : 0); y = Math.round(H * 0.36 + high * 0.72 + bob);
                if (past.length > 1) x += Math.round(Math.sin(T * 1.3) * W * 0.12);
                trail(name, x, y, dt, 0.7); body(name, x, y, 0.8);
                if (past.length > 1) for (i = 12; i < 16; i++) rock(past[1 + i % 2], i, 2);
            } else {
                var e = ease(since / 5), gx = Math.round(W / 2 + (W > 330 ? 20 : 6)), gy = Math.round(H * 0.56 + 40 * (1 - e));
                if (D.body) Pixels.draw(g, D.body, Math.round(gx - 62), Math.round(gy - 84 + 12 * (1 - e)), 0);
                Pixels.draw(g, 'gl_' + F.to, gx, gy, 0);
                if (F.to === 'hub') for (i = 0; i < Math.ceil(W / 54) + 1; i++) Pixels.draw(g, i % 3 === 1 ? 'fl_barge' : 'fl_saucer', Math.round(((i * 54 + T * 3) % (W + 60)) - 30), Math.round(gy + 52 + Math.sin(T * 1.5 + i) * 1.5), 0);
                var s = ease(since / 7); x = Math.round(gx - (W > 330 ? 190 : 58) * (1 - s * 0.3)); y = Math.round((W > 330 ? H * (0.17 + s * 0.33) : H * (0.36 + s * 0.09)) + bob); trail('lander', x, y, dt, 0.4); body('lander', x, y, 0.55);
            }
            out.imageSmoothingEnabled = false; out.drawImage(buf, 0, 0, W, H, 0, 0, W * Z, H * Z);
        }
    };
    function body(name, x, y, power) { SC.jets(g, name, x, y, power, 200, T); Pixels.draw(g, name, x, y, 0); Pixels.glow(g, name, x, y); }
    function trail(name, x, y, dt, power) {
        smoke.step(dt); puff += dt * 26 * power; while (puff > 1) { puff--; smoke.add({ x: x + (Math.random() - 0.5) * 8, y: y + 34 + Math.random() * 16, vx: (Math.random() - 0.5) * 16, vy: 90 + Math.random() * 40, r: 4 + Math.random() * 5, life: 1 + Math.random() * 0.7, slow: 0.5, c: ['#4d4b86', '#8d8fc4', '#c3c8ea'] }); } smoke.draw(g, 0, 0);
    }
    function drift(n, k, x) { if (k > 1) return; Pixels.draw(g, n, Math.round(x + Math.sin(k * 7) * 7), Math.round(-26 + (H * 0.78) * k), 0); }
    function rock(n, i, layer) { var k = (T * [0.05, 0.09, 0.2][layer] + hash(i, 2, 61)) % 1; Pixels.draw(g, n, Math.round(hash(i, Math.floor(T * [0.05, 0.09, 0.2][layer] + hash(i, 2, 61)), 62) * W), Math.round(k * (H + 80) - 40), 0); }
}(SC));
