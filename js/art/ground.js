/*
 * The ground, painted in pieces as you walk.
 *
 * The map is still tiles, but you never see them: each kind of ground is
 * blurred into a soft field and its outline traced (marching squares), so
 * shores, paths and paving flow. Everything scattered on top (stones, tufts,
 * ripples in the sand) is placed by hashing its position, so neighbouring
 * pieces always meet.
 *
 *   Ground.piece(map, cx, cy)  -> a canvas PIECE units square (transparent over space)
 *   Ground.shore(map)          -> rings just off the shore, for the moving foam
 *   Ground.sky(map, w, h)      -> what's beyond the edge of a world
 *
 * To restyle a world, edit its entry in WORLDS (colours, and `marks`, which
 * paints its own pattern).
 */
var Ground = (function () {
    'use strict';

    var P = Paint, PIECE = 128, T = 16, SUB = 4;   // units per piece, units per tile, field samples per tile

    function hash(x, y, s) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function noise(x, y, s) {
        var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v;
    }

    /* ---------- Outlines ---------- */

    // Trace where field f (NW x NH samples, step units apart, starting at o) crosses level
    function trace(f, NW, NH, step, o, level) {
        var next = new Map(), at = function (i, j) { return f[j * NW + i]; }, TB = { 1: ['LT'], 2: ['TR'], 3: ['LR'], 4: ['RB'], 5: ['LT', 'RB'], 6: ['TB'], 7: ['LB'], 8: ['BL'], 9: ['BT'], 10: ['TR', 'BL'], 11: ['BR'], 12: ['RL'], 13: ['RT'], 14: ['TL'] };
        for (var j = 0; j < NH - 1; j++) for (var i = 0; i < NW - 1; i++) {
            var k = (at(i, j) > level ? 1 : 0) | (at(i + 1, j) > level ? 2 : 0) | (at(i + 1, j + 1) > level ? 4 : 0) | (at(i, j + 1) > level ? 8 : 0);
            if (!k || k === 15) continue;
            var e = { T: 2 * (j * NW + i), B: 2 * ((j + 1) * NW + i), L: 2 * (j * NW + i) + 1, R: 2 * (j * NW + i + 1) + 1 };
            TB[k].forEach(function (s) { next.set(e[s[0]], e[s[1]]); });
        }
        function pt(id) {
            var c = id >> 1, i = c % NW, j = (c / NW) | 0, a = at(i, j), t;
            if (id & 1) { t = (level - a) / (at(i, j + 1) - a); return [o + i * step, o + (j + t) * step]; }
            t = (level - a) / (at(i + 1, j) - a); return [o + (i + t) * step, o + j * step];
        }
        var loops = [];
        next.forEach(function (_, start) {
            if (!next.has(start)) return;
            var pts = [], id = start;
            while (next.has(id)) { pts.push(pt(id)); var n = next.get(id); next.delete(id); id = n; }
            if (pts.length < 4) return;
            var L = { pts: pts, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, p: new Path2D() };
            pts.forEach(function (q) { L.x0 = Math.min(L.x0, q[0]); L.x1 = Math.max(L.x1, q[0]); L.y0 = Math.min(L.y0, q[1]); L.y1 = Math.max(L.y1, q[1]); });
            var N = pts.length, m0 = [(pts[N - 1][0] + pts[0][0]) / 2, (pts[N - 1][1] + pts[0][1]) / 2];
            L.p.moveTo(m0[0], m0[1]);
            for (var q = 0; q < N; q++) { var a2 = pts[q], b2 = pts[(q + 1) % N]; L.p.quadraticCurveTo(a2[0], a2[1], (a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2); }
            L.p.closePath();
            loops.push(L);
        });
        return loops;
    }
    // Outlines cut into short open lengths, so only the ones on screen need drawing each frame
    function lengths(loops) {
        var out = [];
        loops.forEach(function (L) {
            var N = L.pts.length;
            for (var i = 0; i < N; i += 14) {
                var q = L.pts[i], S = { p: new Path2D(), x0: q[0], x1: q[0], y0: q[1], y1: q[1] }, b;
                b = L.pts[(i + 1) % N]; S.p.moveTo((q[0] + b[0]) / 2, (q[1] + b[1]) / 2);
                for (var j = i + 1; j <= Math.min(i + 14, N); j++) { q = L.pts[j % N]; b = L.pts[(j + 1) % N]; S.p.quadraticCurveTo(q[0], q[1], (q[0] + b[0]) / 2, (q[1] + b[1]) / 2); S.x0 = Math.min(S.x0, q[0], b[0]); S.x1 = Math.max(S.x1, q[0], b[0]); S.y0 = Math.min(S.y0, q[1], b[1]); S.y1 = Math.max(S.y1, q[1], b[1]); }
                out.push(S);
            }
        });
        return out;
    }
    var PAD = 2;
    // A mask of tiles, softened: blur is how round corners get, rough how ragged the edge is
    function fieldOf(map, has, blur, rough, seed) {
        var NW = (map.W + PAD * 2) * SUB + 1, NH = (map.H + PAD * 2) * SUB + 1, a = new Float32Array(NW * NH), b = new Float32Array(NW * NH), i, j, k;
        for (j = 0; j < NH; j++) for (i = 0; i < NW; i++) {
            var tx = Math.max(0, Math.min(map.W - 1, Math.floor((i + 0.5) / SUB) - PAD)), ty = Math.max(0, Math.min(map.H - 1, Math.floor((j + 0.5) / SUB) - PAD));
            a[j * NW + i] = has(map.tiles[ty][tx], tx, ty) ? 1 : 0;
        }
        for (var pass = 0; pass < 2; pass++) {
            for (j = 0; j < NH; j++) { var s = 0, n = 2 * blur + 1; for (k = -blur; k <= blur; k++) s += a[j * NW + Math.max(0, Math.min(NW - 1, k))]; for (i = 0; i < NW; i++) { b[j * NW + i] = s / n; s += a[j * NW + Math.min(NW - 1, i + blur + 1)] - a[j * NW + Math.max(0, i - blur)]; } }
            for (i = 0; i < NW; i++) { var s2 = 0; for (k = -blur; k <= blur; k++) s2 += b[Math.max(0, Math.min(NH - 1, k)) * NW + i]; for (j = 0; j < NH; j++) { a[j * NW + i] = s2 / (2 * blur + 1); s2 += b[Math.min(NH - 1, j + blur + 1) * NW + i] - b[Math.max(0, j - blur) * NW + i]; } }
        }
        if (rough) for (j = 0; j < NH; j++) for (i = 0; i < NW; i++) { var q = j * NW + i; if (a[q] > 0.02 && a[q] < 0.98) a[q] += (noise(i / 3.1, j / 3.1, seed || 5) - 0.5) * rough + (noise(i / 9, j / 9, (seed || 5) + 1) - 0.5) * rough; }
        for (i = 0; i < NW; i++) a[i] = a[(NH - 1) * NW + i] = 0;
        for (j = 0; j < NH; j++) a[j * NW] = a[j * NW + NW - 1] = 0;
        return { f: a, NW: NW, NH: NH };
    }
    function outline(F, level) { return trace(F.f, F.NW, F.NH, T / SUB, -PAD * T, level); }
    // Big soft shapes of light and dark, from noise alone
    function drifts(map, size, level, seed, stretch) {
        var st = 8, NW = Math.ceil((map.W + 4) * T / st), NH = Math.ceil((map.H + 4) * T / st), f = new Float32Array(NW * NH);
        for (var j = 1; j < NH - 1; j++) for (var i = 1; i < NW - 1; i++) f[j * NW + i] = noise(i * st / size / (stretch || 1), j * st / size, seed) * 0.72 + noise(i * st / size * 2.3, j * st / size * 2.3, seed + 3) * 0.28;
        return trace(f, NW, NH, st, -2 * T, level);
    }

    /* ---------- One piece being painted ---------- */

    function Piece(map, x0, y0) {
        var R = P.R, c = P.canvas(PIECE * R, PIECE * R), g = c.getContext('2d');
        g.scale(R, R); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round';
        this.c = c; this.g = g; this.x0 = x0; this.y0 = y0; this.x1 = x0 + PIECE; this.y1 = y0 + PIECE; this.map = map; this.b = new P.Brush(g, 3);
    }
    var K = Piece.prototype;
    K.fill = function (loops, col, a, dx, dy) {
        var g = this.g, me = this, any = false, p = new Path2D();
        dx = dx || 0; dy = dy || 0;
        loops.forEach(function (L) { if (L.x1 + dx > me.x0 - 2 && L.x0 + dx < me.x1 + 2 && L.y1 + dy > me.y0 - 2 && L.y0 + dy < me.y1 + 2) { p.addPath(L.p); any = true; } });
        if (!any) return null;
        g.save(); g.translate(dx, dy); g.globalAlpha = a === undefined ? 1 : a; g.fillStyle = col; g.fill(p, 'evenodd'); g.restore();
        return p;
    };
    K.clip = function (loops, fn) {
        var me = this, p = new Path2D(), any = false;
        loops.forEach(function (L) { if (L.x1 > me.x0 - 2 && L.x0 < me.x1 + 2 && L.y1 > me.y0 - 2 && L.y0 < me.y1 + 2) { p.addPath(L.p); any = true; } });
        if (!any) return;
        this.g.save(); this.g.clip(p, 'evenodd'); fn.call(this); this.g.restore();
    };
    K.stroke = function (loops, col, w, a, dx, dy) {
        var g = this.g, me = this; g.save(); g.translate(dx || 0, dy || 0); g.globalAlpha = a === undefined ? 1 : a; g.strokeStyle = col; g.lineWidth = w;
        loops.forEach(function (L) { if (L.x1 > me.x0 - 9 && L.x0 < me.x1 + 9 && L.y1 > me.y0 - 20 && L.y0 < me.y1 + 9) g.stroke(L.p); }); g.restore();
    };
    // Visit every cell of a grid that could touch this piece; the brush is reseeded so neighbours agree
    K.cells = function (size, seed, fn, reach, sizeY) {
        var m = reach || size, sy = sizeY || size, b = this.b;
        for (var j = Math.floor((this.y0 - m) / sy); j * sy < this.y1 + m; j++) for (var i = Math.floor((this.x0 - m) / size); i * size < this.x1 + m; i++) {
            b.r = P.rng(Math.imul(i + 7919, 73856093) ^ Math.imul(j + 104729, 19349663) ^ Math.imul(seed, 83492791)); b.r();
            fn.call(this, b, (i + b.r()) * size, (j + b.r()) * sy, i, j);
        }
    };
    // Walk along outlines: fn(brush, x, y, nx, ny) every so often, (nx, ny) pointing out
    K.along = function (loops, every, seed, fn, reach) {
        var me = this, b = this.b, m = reach || 6;
        loops.forEach(function (L, li) {
            if (L.x1 < me.x0 - m || L.x0 > me.x1 + m || L.y1 < me.y0 - m || L.y0 > me.y1 + m) return;
            for (var i = 0; i < L.pts.length; i += every) {
                var q = L.pts[i]; if (q[0] < me.x0 - m || q[0] > me.x1 + m || q[1] < me.y0 - m || q[1] > me.y1 + m) continue;
                var a = L.pts[(i + L.pts.length - 1) % L.pts.length], c = L.pts[(i + 1) % L.pts.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1;
                b.r = P.rng((Math.imul(Math.round(q[0] * 8), 73856093) ^ Math.imul(Math.round(q[1] * 8), 19349663)) + seed); b.r();
                fn.call(me, b, q[0], q[1], -dy / l, dx / l);
            }
        });
    };
    K.tile = function (x, y) { var r = this.map.tiles[Math.floor(y / T)]; return r ? r[Math.floor(x / T)] : undefined; };
    K.on = function (x, y, kinds) { return kinds.indexOf(this.tile(x, y)) >= 0; };

    /* ---------- Little marks ---------- */

    function tuft(b, x, y, s, cols, lean) { var n = 3 + (b.r() * 2 | 0); for (var i = 0; i < n; i++) { var a = -1.57 + (i - (n - 1) / 2) * 0.42 + (lean || 0) + b.j(0.12), l = s * (0.8 + b.r() * 0.5); b.dab(x + Math.cos(a) * l / 2 + (i - n / 2) * 0.5, y + Math.sin(a) * l / 2, l, s * 0.24, a, b.pick(cols)); } }
    function daisy(b, x, y, s, petal, eye) { b.line([[x + 0.2, y + s * 2.6], [x, y]], '#5b8a43', 0.5, { a: 0.8 }); var o = b.r() * 2; for (var i = 0; i < 5; i++) b.dot(x + Math.cos(o + i * 1.257) * s, y + Math.sin(o + i * 1.257) * s * 0.9, s * 0.72, petal); b.dot(x, y, s * 0.6, eye); }
    function stone(b, x, y, w, h, col, o) {
        var s = b.blob([[x - w * 0.5, y + h * 0.1], [x - w * 0.36, y - h * 0.42], [x + w * 0.08, y - h * 0.52], [x + w * 0.42, y - h * 0.3], [x + w * 0.5, y + h * 0.18], [x + w * 0.3, y + h * 0.5], [x - w * 0.3, y + h * 0.5]], Math.min(w, h) * 0.07);
        return b.form(s, col, o || { d: h * 0.3, tex: 0.3, edge: 0.3 });
    }
    function softShade(g, x, y, rx, ry, col, a) { var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, P.alpha(col, a)); gr.addColorStop(0.55, P.alpha(col, a * 0.6)); gr.addColorStop(1, P.alpha(col, 0)); g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore(); }

    /*
     * Paving, one pattern per people:
     *   cobble (Hartley), petal (Ool-Kanar), slab (the Silent City), sun (Brightspire), flag (camps)
     */
    var PAVE = {
        cobble: function (k, cols, line) {
            k.cells(400, 1, function () {}, 0);
            var g = k.g, b = k.b, RH = 7.6;
            for (var j = Math.floor(k.y0 / RH) - 1; j * RH < k.y1 + 2; j++) {
                // Each row is laid in a run of uneven stones, restarted every 96 units so pieces agree
                for (var run = Math.floor(k.x0 / 96) - 1; run * 96 < k.x1 + 16; run++) {
                    b.r = P.rng(run * 7919 + j * 104729 + 31); var x = run * 96, end = x + 96;
                    while (x < end - 1) {
                        var w = 8 + b.r() * 5.5; if (end - x - w < 7) w = end - x;
                        var yy = j * RH + Math.sin(x * 0.05 + j) * 0.8, c = b.pick(cols), e = b.r();
                        var pts = [[x + 0.7, yy + 1.4], [x + w * 0.3, yy + 0.5], [x + w * 0.75, yy + 0.6], [x + w - 0.6, yy + 1.5], [x + w - 0.4, yy + RH * 0.6], [x + w - 1.1, yy + RH - 0.8], [x + w * 0.5, yy + RH - 0.4], [x + 1, yy + RH - 0.8], [x + 0.4, yy + RH * 0.5]];
                        var jx = b.j(0.3), jy = b.j(0.3); pts.forEach(function (q) { q[0] += b.j(0.25); q[1] += b.j(0.25); });
                        if (x + w > k.x0 - 1 && x < k.x1 + 1) {
                            var s = P.curve(pts); g.fillStyle = c; g.fill(s.p);
                            // One lit edge and one shaded edge: enough to read as a stone
                            b.line([[x + 1.6, yy + RH - 1.5], [x + w * 0.5, yy + RH - 1], [x + w - 1.4, yy + RH - 1.8]], P.dark(c, 0.3), 0.9, { a: 0.5 });
                            b.line([[x + 1.6 + jx, yy + 1.9 + jy], [x + w * 0.45, yy + 1.3], [x + w * 0.7, yy + 1.5]], P.lite(c, 0.7), 0.8, { a: 0.75 });
                            if (e < 0.3) b.line([[x + w * 0.3, yy + 3.4], [x + w * 0.62, yy + 3.9]], P.dark(c, 0.2), 0.6, { a: 0.5 });
                        }
                        x += w;
                    }
                }
            }
        },
        // Overlapping round scales, like a fish or a flower: Ool-Kanar
        petal: function (k, cols, line) {
            var b = k.b, S = 13, H = 7.4, g = k.g;
            for (var j = Math.ceil(k.y1 / H) + 2; j * H > k.y0 - 16; j--) for (var i = Math.floor(k.x0 / S) - 1; i * S < k.x1 + S; i++) {
                b.r = P.rng(i * 7919 + j * 104729 + 57); var x = (i + (j & 1) * 0.5) * S + S / 2, y = j * H, c = b.pick(cols);
                g.fillStyle = P.mix(line, c, 0.35); g.beginPath(); g.ellipse(x, y + 0.7, S * 0.53, H * 1.3, 0, 0, 7); g.fill();
                g.fillStyle = c; g.beginPath(); g.ellipse(x + b.j(0.15), y, S * 0.5, H * 1.22 + b.j(0.2), 0, 0, 7); g.fill();
                b.line([[x - S * 0.38, y + H * 0.62], [x - S * 0.14, y + H * 1.02], [x + S * 0.12, y + H * 1.08]], P.lite(c, 0.6), 0.8, { a: 0.55 });
                if (b.r() < 0.16) b.dot(x, y + H * 0.62, 1.2, P.lite(c, 0.5), 0.7);
            }
        },
        // Big worn slabs with frost in the joints
        slab: function (k, cols, line) {
            var b = k.b, H = 16, W = 24;
            for (var j = Math.floor(k.y0 / H) - 1; j * H < k.y1 + 2; j++) for (var i = Math.floor(k.x0 / W) - 1; i * W < k.x1 + W; i++) {
                b.r = P.rng(i * 7919 + j * 104729 + 83); var x = i * W + (j & 1) * 11, y = j * H, c = b.pick(cols);
                b.form(b.rect(x + 0.6, y + 0.6, W - 1.2 + b.j(0.3), H - 1.2, 1.8, 0.4), c, { d: 1, sh: 0.25, li: 0.3, tex: 0.5, ang: 0.1, edge: 0 });
                if (b.r() < 0.4) { var cx = x + 5 + b.r() * 12; b.line([[cx, y + 1], [cx + b.j(2), y + 6], [cx + 2 + b.j(3), y + 10], [cx + b.j(4), y + 15]], P.dark(c, 0.45), 0.6, { a: 0.6 }); }
                if (b.r() < 0.22) for (var s = 0; s < 6; s++) { var a = s * 1.047; b.line([[x + 12, y + 8], [x + 12 + Math.cos(a) * 4.6, y + 8 + Math.sin(a) * 3.8]], '#dff2ff', 0.55, { a: 0.45 }); }
            }
        },
        // Pale overlapping fans, and here and there one that's a little sunrise: Brightspire
        sun: function (k, cols, line) {
            var b = k.b, S = 32, H = 9, g = k.g;
            for (var j = Math.floor(k.y0 / H) - 1; j * H < k.y1 + 20; j++) for (var i = Math.floor(k.x0 / S) - 1; i * S < k.x1 + S; i++) {
                b.r = P.rng(i * 7919 + j * 104729 + 19); var x = (i + (j & 1) * 0.5) * S + S / 2, y = j * H, sun = b.r() < 0.09;
                [[1, 0], [0.74, 1], [0.48, 2], [0.22, 3]].forEach(function (q) {
                    g.fillStyle = sun ? [cols[0], '#f8d48e', '#f3b968', '#8fd0cb'][q[1]] : [cols[0], cols[1], cols[0], cols[2]][q[1]]; g.beginPath(); g.ellipse(x, y, S / 2 * q[0], 16 * q[0], 0, Math.PI, 0); g.fill();
                    g.strokeStyle = line; g.globalAlpha = sun ? 0.5 : 0.34; g.lineWidth = 0.7; g.beginPath(); g.ellipse(x, y, S / 2 * q[0], 16 * q[0], 0, Math.PI, 0); g.stroke(); g.globalAlpha = 1;
                });
            }
        },
        // Flat stones laid loosely on the ground, with the ground showing between: the camps
        flag: function (k, cols, line) {
            var b = k.b, H = 11.2;
            for (var j = Math.floor(k.y0 / H) - 1; j * H < k.y1 + 4; j++) for (var run = Math.floor(k.x0 / 96) - 1; run * 96 < k.x1 + 16; run++) {
                b.r = P.rng(run * 7919 + j * 104729 + 13); var x = run * 96 + (j & 1) * 6, end = x + 96;
                while (x < end - 2) {
                    var w = 11 + b.r() * 9; if (end - x - w < 9) w = end - x; var c = b.pick(cols), y = j * H + b.j(0.6), h = H - 1.4;
                    if (x + w > k.x0 - 2 && x < k.x1 + 2) b.form(b.blob([[x + 1.6, y + h * 0.24], [x + w * 0.3, y + 0.5], [x + w * 0.76, y + 0.7], [x + w - 1.4, y + h * 0.3], [x + w - 1.2, y + h * 0.76], [x + w * 0.7, y + h - 0.2], [x + w * 0.26, y + h], [x + 1.2, y + h * 0.74]], 0.5), c, { d: 1.5, sh: 0.26, li: 0.45, tex: 0.5, edge: 0.25 }); else b.r();
                    x += w;
                }
            }
        }
    };

    /* ---------- The worlds ---------- */

    function craters(k, W) {
        (k.map.craters || []).forEach(function (c, i) {
            var x = c.x * T, y = c.y * T, r = c.r * T, b = k.b, g = k.g; if (x + r * 1.4 < k.x0 || x - r * 1.4 > k.x1 || y + r < k.y0 || y - r > k.y1) return;
            b.r = P.rng(i * 911 + 5);
            var rim = b.ell(x, y, r * 1.12, r * 0.78, r * 0.05), bowl = b.ell(x, y + r * 0.03, r * 0.92, r * 0.6, r * 0.05);
            g.save(); g.translate(0, r * 0.07); b.flat(rim, W.dark, 0.4); g.restore(); b.flat(rim, W.lit, 0.9);
            b.flat(bowl, W.dark); b.within(bowl, function () { g.save(); g.translate(r * 0.05, r * 0.17); b.flat(b.ell(x, y, r * 0.9, r * 0.56, r * 0.05), W.base); g.translate(0, r * 0.14); b.flat(b.ell(x, y, r * 0.76, r * 0.42, r * 0.05), W.lit, 0.5); g.restore(); });
            for (var s = 0; s < r / 3; s++) { var a = b.r() * 6.28, q = r * (1.15 + b.r() * 0.35); stone(b, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.72, 2 + b.r() * 2.4, 1.6 + b.r() * 1.4, W.rock); }
        });
    }
    function pebbles(k, W, seed, every, chance) { k.cells(every, seed, function (b, x, y) { if (b.r() > chance) return; var n = 1 + (b.r() * 3 | 0); for (var i = 0; i < n; i++) { var w = 1.6 + b.r() * 2.6; b.oval(x + i * 3 + 0.4, y + b.j(1.2) + w * 0.3, w * 0.6, w * 0.3, W.dark, 0.35); stone(b, x + i * 3, y + b.j(1.2), w, w * 0.75, W.rock); } }, 10); }

    var WORLDS = {
        // The Moon: chalky lavender, with ink-blue in the hollows
        regolith: { base: '#b5afc9', lit: '#d3cddc', dark: '#8a84ad', rock: '#c5bfd3', cliff: ['#8d86ac', '#5f5988', '#39355f'], shadow: '#3a356a',
            marks: function (k, W) {
                craters(k, W); pebbles(k, W, 61, 30, 0.5);
                k.cells(26, 62, function (b, x, y) { if (b.r() < 0.5) b.line([[x - 6, y], [x, y - 0.8], [x + 6, y + 0.3]], W.lit, 1, { a: 0.6 }); else b.dot(x, y, 0.8, W.dark, 0.6); });
            } },
        // Venus: saffron, marbled like endpapers
        venus: { base: '#e2a546', lit: '#f3c566', dark: '#bf7a35', rock: '#c98a48', cliff: ['#b86a34', '#863f33', '#54263a'], shadow: '#6e2c34',
            marks: function (k, W) {
                k.cells(44, 71, function (b, x, y) { var n = 3 + b.r() * 3 | 0, w = 16 + b.r() * 14; for (var i = 0; i < n; i++) { var yy = y + i * 3.1; b.line([[x - w, yy + Math.sin(x + i) * 2], [x - w * 0.3, yy - 2.4], [x + w * 0.3, yy + 2], [x + w, yy - 1 + b.j(1)]], i % 2 ? W.lit : W.dark, 1.5 - i * 0.15, { a: 0.42 }); } }, 46);
                k.cells(58, 72, function (b, x, y) { if (b.r() > 0.36) return; var s = 5 + b.r() * 6, o = b.ell(x, y, s, s * 0.55, 0.7); b.flat(b.ell(x, y + 0.7, s + 1.6, s * 0.55 + 1.3, 0.6), W.dark, 0.8); b.flat(o, '#f7e07a'); b.within(o, function () { b.oval(x - s * 0.2, y - s * 0.12, s * 0.5, s * 0.2, '#fff4b0', 0.9); b.dot(x + s * 0.4, y + s * 0.1, 0.9, '#fffbe0'); }); }, 14);
                craters(k, W); pebbles(k, W, 73, 38, 0.4);
            } },
        // Mars: rose terracotta combed into dunes
        mars: { base: '#d3724e', lit: '#e8946a', dark: '#a84a45', rock: '#b85a48', cliff: ['#a84844', '#7a2f43', '#481f40'], shadow: '#5a2148',
            marks: function (k, W) {
                k.cells(40, 81, function (b, x, y) { if (noise(x / 90, y / 90, 8) < 0.42) return; for (var i = 0; i < 4; i++) { var w = 13 - i * 1.8, yy = y + i * 3.4, xx = x + i * 1.5; b.line([[xx - w, yy + 1.6], [xx - w * 0.4, yy - 1.2], [xx + w * 0.2, yy - 1], [xx + w, yy + 1.8]], W.lit, 1.3, { a: 0.75 }); b.line([[xx - w + 1, yy + 2.6], [xx - w * 0.3, yy + 0.2], [xx + w * 0.3, yy + 0.4], [xx + w - 1, yy + 2.9]], W.dark, 0.9, { a: 0.45 }); } }, 30);
                craters(k, W); pebbles(k, W, 82, 32, 0.45);
            } },
        // The Belt: plum rock with seams of gold
        asteroid: { base: '#7d6a7c', lit: '#9b8694', dark: '#54465f', rock: '#8f7a88', cliff: ['#5a4a62', '#3a2e4a', '#221a34'], shadow: '#251a3c',
            marks: function (k, W) {
                k.cells(34, 91, function (b, x, y) { var s = 5 + b.r() * 9, a = b.r() * 6; var f = b.poly([0, 1, 2, 3, 4].map(function (i) { var t = a + i * 1.257; return [x + Math.cos(t) * s * (0.8 + b.r() * 0.4), y + Math.sin(t) * s * 0.6]; }), 1.2); b.flat(f, b.r() < 0.5 ? W.lit : W.dark, 0.35); }, 18);
                k.cells(60, 92, function (b, x, y) { if (b.r() > 0.5) return; var q = [[x, y]]; for (var i = 1; i < 5; i++) q.push([x + i * 6, y + b.j(4) + i * 1.4]); b.line(q, '#f3bd5a', 1.1, { a: 0.75 }); b.line([q[2], [q[2][0] + 4, q[2][1] - 5]], '#f3bd5a', 0.7, { a: 0.6 }); }, 34);
                craters(k, W); pebbles(k, W, 93, 26, 0.55);
            } },
        // Europa: milk-blue ice crazed with rust-pink cracks
        ice: { base: '#bfe0e6', lit: '#e6f6f3', dark: '#8fbfd4', rock: '#d6eef0', cliff: ['#8cc3d8', '#5b93bd', '#34608f'], shadow: '#37659a',
            marks: function (k, W) {
                k.cells(72, 101, function (b, x, y) { var a = b.r() * 3.14, L = 30 + b.r() * 46, q = [], c = Math.cos(a), s = Math.sin(a) * 0.7, bow = b.j(12); for (var i = -4; i <= 4; i++) { var t = i / 4, z = bow * (1 - t * t); q.push([x + c * L * t - s * z + b.j(1.5), y + s * L * t + c * z + b.j(1.5)]); } b.line(q, W.lit, 4.6, { a: 0.8 }); b.line(q, '#d98f86', 1.7, { a: 0.75 }); b.line(q.map(function (z) { return [z[0] + 1.6, z[1] + 1.2]; }), '#b9706f', 0.7, { a: 0.5 }); }, 80);
                k.cells(30, 102, function (b, x, y) { if (b.r() < 0.4) { b.line([[x - 5, y + 1], [x, y - 0.6], [x + 6, y]], '#ffffff', 1.2, { a: 0.8 }); b.line([[x - 1, y + 2.4], [x + 5, y + 1.8]], '#ffffff', 0.8, { a: 0.7 }); } });
                craters(k, W); pebbles(k, W, 103, 44, 0.35);
            } },
        // Titan: burnt sienna dusk, with teal methane puddles
        titan: { base: '#b3683a', lit: '#cf8748', dark: '#824238', rock: '#96543c', cliff: ['#7c3f38', '#53283a', '#301a36'], shadow: '#3e1c3c',
            marks: function (k, W) {
                k.cells(30, 111, function (b, x, y) { var w = 13 + b.r() * 12; b.line([[x - w, y + 1], [x - w * 0.3, y - 1.4], [x + w * 0.4, y + 1.2], [x + w, y - 0.4]], b.r() < 0.55 ? W.lit : W.dark, 1.7, { a: 0.45 }); }, 28, 15);
                k.cells(74, 112, function (b, x, y) { if (b.r() > 0.42) return; var s = 8 + b.r() * 8, q = b.blob([[x - s, y], [x - s * 0.5, y - s * 0.42], [x + s * 0.3, y - s * 0.34], [x + s, y - s * 0.05], [x + s * 0.7, y + s * 0.36], [x - s * 0.2, y + s * 0.4]], 0.8); k.g.lineWidth = 2.4; k.g.strokeStyle = W.dark; k.g.stroke(q.p); b.flat(q, '#2f7479'); b.within(q, function () { b.oval(x, y + s * 0.2, s * 0.8, s * 0.2, '#56a29a', 0.8); b.line([[x - s * 0.5, y - s * 0.1], [x + s * 0.1, y - s * 0.16]], '#e2f2d2', 0.8, { a: 0.8 }); }); }, 20);
                craters(k, W); pebbles(k, W, 113, 34, 0.45);
            } },
        // Proxima: crimson earth under coral moss, with teal shoots
        proxima: { base: '#a83f5c', lit: '#c65a6a', dark: '#742a56', rock: '#8c3a5c', cliff: ['#7a2f58', '#4e2150', '#2c1540'], shadow: '#3a1448',
            marks: function (k, W) {
                k.cells(26, 121, function (b, x, y) { if (noise(x / 80, y / 80, 12) < 0.45) return; for (var i = 0; i < 6; i++) b.oval(x + b.j(9), y + b.j(5), 1.6 + b.r() * 1.8, 1.1 + b.r(), b.pick(['#e07a78', '#d4607a', '#f09a84']), 0.55); }, 12);
                k.cells(30, 122, function (b, x, y) { if (!k.on(x, y, [10]) || b.r() > 0.42) return; tuft(b, x, y, 4.6, ['#3fb3a2', '#6fd0b0', '#2a8a90']); if (b.r() < 0.4) b.dot(x + b.j(2), y - 4.6, 1, '#ffd9a0'); });
                pebbles(k, W, 123, 46, 0.3);
            } },
        // Barnard's World: midnight frost, drawn in fern patterns
        barnard: { base: '#4d5f93', lit: '#6a80b2', dark: '#364576', rock: '#6f86b6', cliff: ['#3a4a7c', '#26315f', '#161c42'], shadow: '#151c4a',
            marks: function (k, W) {
                k.cells(54, 131, function (b, x, y) { if (b.r() > 0.62) return; var a = b.r() * 6.28, L = 12 + b.r() * 9, c = Math.cos(a), s = Math.sin(a) * 0.75; b.line([[x, y], [x + c * L, y + s * L]], '#b9d4f4', 0.8, { a: 0.5 }); for (var i = 1; i < 6; i++) [-1, 1].forEach(function (d) { var t = i / 6, l = (1 - t) * L * 0.5; b.line([[x + c * L * t, y + s * L * t], [x + c * L * t + Math.cos(a + d * 0.9) * l, y + s * L * t + Math.sin(a + d * 0.9) * l * 0.75]], '#b9d4f4', 0.6, { a: 0.42 }); }); }, 26);
                craters(k, W); pebbles(k, W, 132, 36, 0.4);
            } },
        // Sirius Prime: warm white sand with pale turquoise shade
        sirius: { base: '#ecdfc6', lit: '#fbf4e2', dark: '#c3cfcf', rock: '#dcd3c4', cliff: ['#a8c4cc', '#7396b4', '#4c6596'], shadow: '#56709c',
            marks: function (k, W) {
                k.cells(40, 141, function (b, x, y) { if (b.r() > 0.6) return; for (var i = 0; i < 3; i++) { k.g.strokeStyle = i % 2 ? '#f3c98a' : '#a9d3d0'; k.g.globalAlpha = 0.5; k.g.lineWidth = 0.9; k.g.beginPath(); k.g.ellipse(x, y, 6 + i * 3.4, 3.6 + i * 2.1, 0, Math.PI * 1.05, Math.PI * 1.95); k.g.stroke(); } k.g.globalAlpha = 1; }, 16);
                k.cells(30, 142, function (b, x, y) { if (k.on(x, y, [10]) && b.r() < 0.3) tuft(b, x, y, 4.4, ['#5fb0b4', '#8fd0c4', '#f0b45e']); });
                pebbles(k, W, 143, 42, 0.35);
            } },
        // The Core: black glass, veined with magenta
        'void': { base: '#372058', lit: '#4e2e74', dark: '#231342', rock: '#5a3a86', cliff: ['#2c1748', '#1b0e34', '#0d0620'], shadow: '#0a0420',
            marks: function (k, W) {
                k.cells(64, 151, function (b, x, y) { var q = [[x, y]], a = b.r() * 6.28; for (var i = 0; i < 6; i++) { a += b.j(0.7); q.push([q[i][0] + Math.cos(a) * 9, q[i][1] + Math.sin(a) * 6]); } b.line(q, '#c0459c', 2.6, { a: 0.25 }); b.line(q, '#ff8ac0', 0.9, { a: 0.75 }); b.line([q[3], [q[3][0] + b.j(9), q[3][1] + b.j(9)]], '#ff8ac0', 0.6, { a: 0.6 }); }, 60);
                k.cells(26, 152, function (b, x, y) { b.dot(x, y, 0.5 + b.r() * 0.5, b.pick(['#ffd6f0', '#a98af0', '#ffb070']), 0.5); });
                craters(k, W);
            } },
        // A station deck: enamel plates with brass inlay. The Sol Center is sun-warm; the Hub is night-blue.
        station: { deck: true, base: '#a5806e', lit: '#cba27c', dark: '#6e4c5a', rock: '#8f7a78', cliff: ['#6a4a48', '#3f2c3c', '#241a2c'], shadow: '#2e1a30', brass: '#f0b45a' },
        hub: { deck: true, base: '#5a5aa0', lit: '#7d7ac4', dark: '#3a3878', rock: '#5a5a90', cliff: ['#34326c', '#211f4e', '#12102e'], shadow: '#121038', brass: '#e8c37a' }
    };
    function worldOf(map) { return WORLDS[map.id === 'hub' ? 'hub' : (map.look || {}).ground] || null; }

    function deckMarks(k, W) {
        var S = 32, b = k.b, g = k.g, map = k.map, rect = map.look.rect || [0, 0, map.W, map.H], cx = (rect[0] + rect[2] + 1) / 2 * T, cy = (rect[1] + rect[3] + 1) / 2 * T;
        for (var j = Math.floor(k.y0 / S) - 1; j * S < k.y1; j++) for (var i = Math.floor(k.x0 / S) - 1; i * S < k.x1; i++) {
            b.r = P.rng(i * 7919 + j * 104729 + 9); var x = i * S, y = j * S, c = b.pick([W.base, P.mix(W.base, W.lit, 0.3), P.mix(W.base, W.dark, 0.25)]);
            b.form(b.rect(x + 0.5, y + 0.5, S - 1, S - 1, 3, 0.2), c, { d: 1.2, tex: 0.5, ang: 0.2, edge: 0, li: 0.3, sh: 0.3 });
            [[4, 4], [28, 4], [4, 28], [28, 28]].forEach(function (q) { b.dot(x + q[0], y + q[1] + 0.3, 0.8, W.dark, 0.7); b.dot(x + q[0], y + q[1], 0.6, W.brass, 0.85); });
            if (b.r() < 0.12) for (var v = 0; v < 4; v++) b.line([[x + 9, y + 10 + v * 4], [x + 23, y + 10 + v * 4]], W.dark, 1.5, { even: true, a: 0.7 });
        }
        // A great inlaid sun (or star) in the middle of the deck
        var R0 = Math.min(rect[2] - rect[0], rect[3] - rect[1]) * T * 0.3;
        g.save(); g.translate(cx, cy); g.scale(1, 0.8); g.strokeStyle = W.brass; g.lineWidth = 1.6; g.globalAlpha = 0.75;
        [1, 0.93, 0.5].forEach(function (q) { g.beginPath(); g.arc(0, 0, R0 * q, 0, 7); g.stroke(); });
        for (var s = 0; s < 24; s++) { var a = s * Math.PI / 12, r1 = s % 2 ? R0 * 0.8 : R0 * 0.9; g.beginPath(); g.moveTo(Math.cos(a - 0.05) * R0 * 0.53, Math.sin(a - 0.05) * R0 * 0.53); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a + 0.05) * R0 * 0.53, Math.sin(a + 0.05) * R0 * 0.53); g.closePath(); g.fillStyle = W.brass; g.globalAlpha = s % 2 ? 0.35 : 0.6; g.fill(); }
        g.restore(); g.globalAlpha = 1;
        // An embassy's floor for each faction: a medallion in their colours, under their envoy
        (map.npcs || []).forEach(function (n) {
            var E = EMBASSY[n.id]; if (!E) return; var x = n.x * T + 8, y = n.y * T + 13, r = 50; if (x + r < k.x0 || x - r > k.x1 || y + r < k.y0 || y - r > k.y1) return;
            b.r = P.rng(P.seedOf(n.id)); g.save(); g.translate(x, y); g.scale(1, 0.72); [[r, W.brass], [r * 0.95, E[0]], [r * 0.74, W.brass], [r * 0.71, E[1]], [r * 0.4, E[2]]].forEach(function (q) { g.fillStyle = q[1]; g.beginPath(); g.arc(0, 0, q[0], 0, 7); g.fill(); });
            var N = E[3], q; for (var i = 0; i < N; i++) { q = i / N * 6.283; g.fillStyle = E[2]; g.save(); g.rotate(q); g.beginPath(); if (E[4] === 'spike') { g.moveTo(r * 0.42, -4.6); g.lineTo(r * 0.68, 0); g.lineTo(r * 0.42, 4.6); } else if (E[4] === 'dot') g.arc(r * 0.56, 0, 3.8, 0, 7); else if (E[4] === 'wave') g.ellipse(r * 0.56, 0, 7, 3, 0.7, 0, 7); else if (E[4] === 'bar') g.rect(r * 0.44, -2.4, r * 0.24, 4.8); else { g.moveTo(r * 0.44, 0); g.lineTo(r * 0.56, -4); g.lineTo(r * 0.68, 0); g.lineTo(r * 0.56, 4); } g.closePath(); g.fill(); g.fillStyle = W.brass; g.beginPath(); g.arc(r * 0.845, 0, 1.6, 0, 7); g.fill(); g.restore(); }
            g.restore(); for (i = 0; i < 40; i++) { q = b.r() * 6.283; var d = b.r() * r * 0.9; b.line([[x + Math.cos(q) * d - 5, y + Math.sin(q) * d * 0.72], [x + Math.cos(q) * d + 5, y + Math.sin(q) * d * 0.72 - 1]], b.r() < 0.5 ? '#fff0dc' : '#2a1c50', 0.9, { a: 0.12 }); }
        });
    }
    var EMBASSY = {
        carnelian: ['#8c2f3a', '#c9503c', '#f0a45a', 9, 'spike'], prasnian: ['#1f5a54', '#3f8f6c', '#f0cc6a', 8, 'bar'], hyacinite: ['#4f3a94', '#8468cc', '#dccaff', 10, 'gem'],
        kitrinos: ['#a8702c', '#e8b444', '#fff0b4', 12, 'dot'], moviton: ['#28507c', '#4a8fb4', '#aee8ec', 9, 'wave'], nyx: ['#2c2468', '#4a3f94', '#e8e0ff', 7, 'gem']
    };

    /* ---------- What each map needs, worked out once ---------- */

    var LAND = [0, 2, 3, 12, 13, 14, 10], GRASS = [0, 3, 12, 13];
    function has(l) { return function (t) { return l.indexOf(t) >= 0; }; }
    function prepare(map) {
        if (map._ground) return map._ground;
        var D = map._ground = {}, town = map.town, sd = P.seedOf(map.id) % 5000;
        function tch(x, y) { if (!town) return ' '; var r = town.rows[y - town.y0]; return (r && r[x - town.x0]) || ' '; }
        D.tch = tch;
        if (map.look && map.look.ground) {
            var W = worldOf(map);
            D.land = outline(fieldOf(map, function (t) { return t !== 11 && t !== 14; }, W.deck ? 1 : 3, W.deck ? 0 : 0.5, 9), 0.5);
            if (!W.deck) { D.lit = drifts(map, 80, 0.6, sd + 21, 1.7); D.dim = drifts(map, 95, 0.62, sd + 47, 1.7); D.glow = drifts(map, 46, 0.72, sd + 33, 1.8); }
        } else {
            var sea = fieldOf(map, has(LAND.filter(function (t) { return t !== 14; })), 3, 0.35, 9), far = fieldOf(map, has(LAND), 8, 0.25, 11);
            D.land = outline(sea, 0.5); D.wet = outline(sea, 0.36); D.rings = [0.4, 0.3, 0.21, 0.13].map(function (l) { return lengths(outline(sea, l)); });
            D.shoal = outline(far, 0.3); D.mid = outline(far, 0.14); D.deep = outline(far, 0.03);
            D.grass = outline(fieldOf(map, has(GRASS), 3, 0.5, 19), 0.5);
            D.dirt = outline(fieldOf(map, function (t, x, y) { return t === 3 && tch(x, y) !== 'f'; }, 2, 0.5, 29), 0.42);
            D.lit = drifts(map, 90, 0.57, 121); D.dim = drifts(map, 105, 0.6, 147); D.glow = drifts(map, 44, 0.7, 133);
        }
        var pf = fieldOf(map, has([12]), 2, 0.12, 39); D.pave = outline(pf, 0.45);
        if (town) {
            D.square = outline(fieldOf(map, function (t, x, y) { return t === 12 && tch(x, y) === 's'; }, 2, 0.1, 49), 0.45);
            D.farm = outline(fieldOf(map, function (t, x, y) { return tch(x, y) === 'f'; }, 1, 0.3, 59), 0.5);
            D.cliff = outline(fieldOf(map, function (t, x, y) { return t === 13; }, 1, 0.16, 69), 0.5);
        }
        return D;
    }

    /* ---------- Painting a piece ---------- */

    var EARTH = { grass: '#8ab552', lit: '#a9c95c', glow: '#bfd66a', dim: '#6da356', lip: '#4d8452', blade: ['#a9cb62', '#c0d873', '#6fa04e'], bladeDim: ['#5a934f', '#7fb258', '#4d8650'],
        sand: '#f0d9a4', sandLit: '#f9e9bf', sandDim: '#dcb880', dirt: '#dfb078', dirtLit: '#edc792', dirtDim: '#bd8560', shadow: '#1f4a62',
        sea: ['#2a7f9e', '#3795ab', '#4fb0b4', '#7ccbc0'] };

    function earth(k, D) {
        var E = EARTH, g = k.g, b = k.b, map = k.map;
        // The sea: bands of colour, paler towards the shore
        g.fillStyle = E.sea[0]; g.fillRect(k.x0, k.y0, PIECE, PIECE);
        k.fill(D.deep, E.sea[1]); k.fill(D.mid, E.sea[2]); k.fill(D.shoal, E.sea[3], 0.75);
        k.cells(34, 11, function (b, x, y) { var w = 8 + b.r() * 14; b.line([[x - w, y + b.j(1)], [x, y - 1], [x + w, y + b.j(1)]], b.r() < 0.5 ? '#9adccb' : '#1f7296', 1 + b.r() * 1.4, { a: 0.18 }); }, 26, 12);
        // Sand
        k.fill(D.wet, '#a8d6bd', 0.7); k.fill(D.land, '#c99e6c', 1, 0, 1.2); k.fill(D.land, E.sand);
        k.clip(D.land, function () {
            k.fill(D.lit, E.sandLit, 0.6); k.fill(D.dim, E.sandDim, 0.3);
            k.cells(24, 12, function (b, x, y) { if (!k.on(x, y, [2])) return; var h = b.r(); if (h < 0.5) { b.line([[x - 6, y + 0.6], [x - 1, y - 0.7], [x + 5, y + 0.6]], E.sandDim, 0.9, { a: 0.7 }); b.line([[x - 4, y + 2.6], [x + 1, y + 1.5], [x + 6, y + 2.5]], E.sandLit, 0.9, { a: 0.9 }); } else if (h < 0.62) { b.oval(x, y, 1.9, 1.4, '#f3a58c'); for (var i = -2; i < 3; i++) b.line([[x, y + 1.2], [x + i * 0.8, y - 1.1]], '#fbd3bc', 0.35); } else if (h < 0.7) stone(b, x, y, 4, 3, '#c9b8a8'); });
        });
        // Turf stands a little proud of the sand
        k.fill(D.grass, E.lip, 1, 0, 1.8); k.fill(D.grass, E.grass);
        k.clip(D.grass, function () {
            k.fill(D.lit, E.lit, 0.75); k.fill(D.dim, E.dim, 0.7); k.fill(D.glow, E.glow, 0.45);
            // Long dry-brush sweeps, then clumps of blades where the meadow is thickest
            k.cells(20, 13, function (b, x, y) { var w = 5 + b.r() * 7, c = b.pick([E.lit, E.dim, E.grass, E.glow]); for (var i = 0; i < 4; i++) b.line([[x - w + b.j(2), y + i * 0.9], [x, y - 0.8 + i * 0.9], [x + w + b.j(2), y + 0.4 + i * 0.9]], c, 0.7, { a: 0.28 }); }, 14);
            k.cells(13, 14, function (b, x, y) { if (!k.on(x, y, [0])) return; var n = noise(x / 60, y / 60, 81); if (b.r() > n * 1.15 - 0.12) return; tuft(b, x, y, 3 + b.r() * 1.8, n > 0.6 ? E.bladeDim : E.blade); });
            k.cells(23, 15, function (b, x, y) {
                if (!k.on(x, y, [0])) return; var n = noise(x / 74, y / 74, 91), h = b.r(); if (n < 0.52 || h > 0.75) return;
                var sort = Math.floor(noise(x / 160, y / 160, 95) * 4), c = [['#fff6e6', '#f2b53c'], ['#f7a6a0', '#fff0c8'], ['#ffd65e', '#e2842e'], ['#b9a5ec', '#fff0c8']][sort];
                for (var i = 0; i < 1 + h * 4; i++) daisy(b, x + b.j(7), y + b.j(4), 0.85 + b.r() * 0.35, c[0], c[1]);
            }, 10);
        });
        k.along(D.grass, 1, 5, function (b, x, y, nx, ny) { if (b.r() < 0.75) tuft(b, x - nx * 0.8, y - ny * 0.8 + 1, 2.6 + b.r() * 1.8, ny > 0.3 ? ['#5c9550', '#7bb055', '#4f8a50'] : E.blade, nx * 0.5); });
        // Trodden earth
        k.fill(D.dirt, E.dirtDim, 1, 0, -1); k.fill(D.dirt, E.dirt);
        k.clip(D.dirt, function () {
            k.fill(D.lit, E.dirtLit, 0.7); k.fill(D.dim, E.dirtDim, 0.28);
            k.cells(17, 16, function (b, x, y) { var h = b.r(), w = 5 + b.r() * 6; if (h < 0.6) b.line([[x - w, y + b.j(1)], [x, y - 0.6], [x + w, y + b.j(1)]], h < 0.3 ? E.dirtLit : E.dirtDim, 1.2, { a: 0.5 }); else if (h < 0.74) stone(b, x, y, 2.6 + b.r() * 2, 2 + b.r(), '#d3bda0'); }, 14);
        });
        k.along(D.dirt, 1, 7, function (b, x, y, nx, ny) { if (b.r() < 0.6) tuft(b, x + nx * 0.6, y + ny * 0.6 + 1.2, 2.4 + b.r() * 1.7, E.blade, -nx * 0.5); });
    }

    function space(k, D) {
        var W = worldOf(k.map), g = k.g, b = k.b, H = W.deck ? 20 : 17;
        // The side of the world, seen from the front: strata going down into the dark
        k.fill(D.land, W.cliff[2], 1, 0, H); k.fill(D.land, W.cliff[2], 1, 0, H * 0.8); k.fill(D.land, W.cliff[1], 1, 0, H * 0.66); k.fill(D.land, W.cliff[1], 1, 0, H * 0.45); k.fill(D.land, W.cliff[0], 1, 0, H * 0.34); k.fill(D.land, W.cliff[0], 1, 0, H * 0.16);
        k.along(D.land, 1, 21, function (b, x, y, nx, ny) { if (ny < 0.25) return; if (W.deck) { if (b.r() < 0.5) b.dot(x, y + H * 0.36, 0.9, W.brass, 0.8); return; } var l = H * (0.4 + b.r() * 0.6); b.line([[x, y + 1], [x + b.j(1.4), y + l * 0.5], [x + b.j(2), y + l]], b.r() < 0.5 ? W.cliff[2] : P.lite(W.cliff[0], 0.3), 0.8 + b.r(), { a: 0.5 }); if (b.r() < 0.3) stone(b, x, y + H * 0.7 + b.r() * 6, 5 + b.r() * 4, 4 + b.r() * 3, W.cliff[1]); }, 30);
        k.fill(D.land, W.base);
        k.clip(D.land, function () {
            if (W.deck) { deckMarks(k, W); return; }
            k.fill(D.lit, W.lit, 0.6); k.fill(D.dim, W.dark, 0.35); k.fill(D.glow, W.lit, 0.4);
            k.cells(22, 17, function (b, x, y) { var w = 6 + b.r() * 9, c = b.pick([W.lit, W.dark, W.base]); for (var i = 0; i < 4; i++) b.line([[x - w + b.j(2), y + i], [x, y - 0.8 + i], [x + w + b.j(2), y + 0.4 + i]], c, 0.8, { a: 0.24 }); }, 16);
            W.marks(k, W);
        });
        k.stroke(D.land, W.deck ? W.brass : W.lit, W.deck ? 1.8 : 1.4, 0.8, 0, 0.4);
    }

    function paved(k, D, sq) {
        var S = STREETS[(k.map.town && k.map.town.civ) || (k.map.def_civ)] || null;
        var W0 = worldOf(k.map), kind = S ? S.kind : 'flag', base = W0 ? P.mix(W0.lit, '#fff4e4', 0.34) : '#e8d8b8';
        var cols = S ? S.cols : [base, P.mix(base, W0 ? W0.lit : base, 0.5), P.lite(base, 0.3)], line = S ? S.line : W0 ? W0.dark : '#8a7454';
        if (S) { k.fill(D.pave, line, 0.9, 0, -0.9); k.fill(D.pave, line); } else k.fill(D.pave, line, 0.55);
        k.clip(D.pave, function () {
            PAVE[kind](k, cols, line);
            if (S && S.square && D.square) k.clip(D.square, function () { this.g.fillStyle = S.sqLine || line; this.g.fillRect(k.x0, k.y0, PIECE, PIECE); PAVE[S.sqKind || kind](k, S.square, S.sqLine || line); });
            k.fill(D.lit, '#fff3cf', 0.1); k.fill(D.dim, '#8a5a78', 0.05);
        });
        if (S && S.square && D.square) { k.stroke(D.square, S.sqLine || line, 3.6, 1); k.stroke(D.square, P.lite(S.square[0], 0.4), 2, 1); }
    }
    var STREETS = {
        hartley: { kind: 'cobble', cols: ['#e9cf9f', '#e2c492', '#eed8ae', '#dbbd90', '#e6c8a4'], line: '#b8946c', square: ['#f1dcc0', '#ecd2b4', '#f4e4cc', '#e8cbb4', '#efd3bf'], sqLine: '#c39c84' },
        ooli: { kind: 'petal', cols: ['#d8848a', '#cf7884', '#e0948e', '#c96f82'], line: '#8a3f66', square: ['#f0b09a', '#eaa294', '#f4bea4', '#e6988f'], sqLine: '#b05c74' },
        barnard: { kind: 'slab', cols: ['#7286b4', '#697dac', '#7c92bf', '#6276a4'], line: '#3a4a80' },
        sirius: { kind: 'sun', cols: ['#faf1dc', '#f4e6c8', '#f2dcb0'], line: '#cdb184' }
    };

    /* Town features: banks between terraces, steps, boards and tilled earth */
    function townGround(k, D) {
        var map = k.map, t = map.town, civ = t.civ, g = k.g, b = k.b, alien = civ !== 'hartley';
        var rock = alien ? ['#8e4a78', '#6e3868', '#b0688a'] : ['#b98f74', '#a07864', '#cda686'], gap = alien ? '#3a1c4c' : '#6a4a58', lip = alien ? ['#e58a9a', '#c8587e', '#f4b0a0'] : ['#8ab552', '#6a9f50', '#b4cf62'];
        var soil = alien ? ['#7a2f52', '#94405c', '#5a2148'] : ['#9a6548', '#b27c58', '#7a4a42'];
        k.fill(D.farm, soil[2], 1, 0, 1); k.fill(D.farm, soil[0]);
        k.clip(D.farm, function () { for (var y = Math.floor(k.y0 / 5.33) - 1; y * 5.33 < k.y1 + 6; y++) for (var x = Math.floor(k.x0 / 20) - 1; x * 20 < k.x1 + 20; x++) { b.r = P.rng(x * 911 + y * 37 + 4); var yy = y * 5.33 + 1; b.line([[x * 20 - 3, yy + b.j(0.5)], [x * 20 + 10, yy + b.j(0.7)], [x * 20 + 23, yy + b.j(0.5)]], soil[1], 2.6, { a: 0.95 }); b.line([[x * 20, yy + 2.3], [x * 20 + 12, yy + 2.5], [x * 20 + 21, yy + 2.2]], soil[2], 1.3, { a: 0.7 }); } });
        // A bank: boulders stacked under an overhanging lip
        k.clip(D.cliff, function () {
            g.fillStyle = gap; g.fillRect(k.x0, k.y0, PIECE, PIECE);
            var RW = 13, RH = 9;
            for (var j = Math.floor(k.y0 / RH) - 1; j * RH < k.y1 + RH; j++) for (var i = Math.floor(k.x0 / RW) - 1; i * RW < k.x1 + RW; i++) {
                var x = (i + (j & 1) * 0.5) * RW + 6, y = j * RH + 5; if (k.tile(x, y) !== 13 && k.tile(x - 6, y) !== 13 && k.tile(x + 6, y) !== 13) continue;
                b.r = P.rng(i * 7919 + j * 104729 + 71);
                stone(b, x + b.j(1.2), y + b.j(0.8), RW * (0.94 + b.r() * 0.16), RH * (0.98 + b.r() * 0.14), b.pick(rock), { d: 2.2, tex: 0.5, edge: 0.35, sh: 0.45, li: 0.45 });
            }
        });
        for (var ty = Math.floor(k.y0 / T) - 1; ty <= k.y1 / T + 1; ty++) for (var tx = Math.floor(k.x0 / T) - 1; tx <= k.x1 / T + 1; tx++) {
            var ch = D.tch(tx, ty), X = tx * T, Y = ty * T, i, q;
            b.r = P.rng(tx * 7919 + ty * 104729 + 91);
            if (ch === '#') {
                if (D.tch(tx, ty - 1) !== '#') {
                    // The lip of turf, hanging over
                    for (i = 0; i < 7; i++) { var lx = X + i * 2.5 + b.j(0.8), ll = 3.4 + b.r() * 3; b.dab(lx, Y + ll / 2 + 0.4, ll + 2, 1.6, 1.57 + b.j(0.2), i % 3 ? lip[1] : lip[0]); }
                    b.line([[X - 2, Y + 0.6], [X + 8, Y + b.j(0.7)], [X + 18, Y + 0.6]], lip[2], 2.2);
                }
                if (D.tch(tx, ty + 1) !== '#') { softShade(g, X + 8, Y + 16, 15, 5.4, '#301e50', 0.4); if (b.r() < 0.4) { var px = X + b.r() * 14; if (b.r() < 0.5) stone(b, px, Y + 16, 6 + b.r() * 3, 4 + b.r() * 2, b.pick(rock)); else tuft(b, px, Y + 18, 5, alien ? ['#3fb3a2', '#6fd0b0'] : ['#5a934f', '#7fb258', '#9cc65c']); } }
            } else if (ch === '=') {
                var first = D.tch(tx, ty - 1) !== '=', L = D.tch(tx - 1, ty) !== '=', Rr = D.tch(tx + 1, ty) !== '=', st = alien ? ['#c98a9a', '#7a4470', '#eab0a8'] : ['#e2c294', '#a67c62', '#f4dcb2'];
                for (i = 0; i < 3; i++) { var sy = Y + i * 5.333; g.fillStyle = st[1]; g.fillRect(X, sy, 16.05, 5.4); g.fillStyle = st[0]; g.fillRect(X, sy, 16.05, 3.6); b.line([[X - 1, sy + 0.5], [X + 8, sy + 0.4 + b.j(0.2)], [X + 17, sy + 0.5]], st[2], 1, { a: 0.9 }); if (b.r() < 0.5) b.line([[X + b.r() * 8, sy + 2.2], [X + 8 + b.r() * 7, sy + 2.4]], st[1], 0.6, { a: 0.4 }); }
                if (L) { for (q = 0; q < 2; q++) stone(b, X - 0.6, Y + 4 + q * 8, 6.5, 9, rock[2], { d: 1.8, edge: 0.4 }); }
                if (Rr) { for (q = 0; q < 2; q++) stone(b, X + 16.6, Y + 4 + q * 8, 6.5, 9, rock[0], { d: 1.8, edge: 0.4 }); }
            } else if (ch === 'w') {
                var vert = D.tch(tx, ty - 1) === 'w' || D.tch(tx, ty + 1) === 'w', wood = alien ? ['#8f7ac0', '#7c68b0', '#a08cd0'] : ['#c99a6a', '#bd8c5e', '#d6aa78'], wd = alien ? '#3c2c70' : '#6e4a44';
                var eB = D.tch(tx, ty + 1) !== 'w', eL = D.tch(tx - 1, ty) !== 'w', eR = D.tch(tx + 1, ty) !== 'w', eT = D.tch(tx, ty - 1) !== 'w';
                if (eB) { g.fillStyle = 'rgba(24,40,84,.3)'; g.fillRect(X, Y + 16, 16.05, 4); if ((tx & 1) === 0) b.form(b.rect(X + 2, Y + 14, 4, 9, 1), wd, {}); g.fillStyle = wd; g.fillRect(X, Y + 15, 16.05, 2.4); }
                g.fillStyle = wd; g.fillRect(X, Y, 16.05, 16.05);
                for (i = 0; i < 4; i++) { var c = b.pick(wood), sL = eL ? -0.8 + b.j(0.7) : 0, sR = eR ? 16.8 + b.j(0.7) : 16.05; if (vert && !(!eT && !eB && !eL && !eR && false)) { g.fillStyle = c; g.fillRect(X + sL, Y + i * 4 + 0.25, sR - sL, 3.4); g.fillStyle = P.lite(c, 0.5); g.globalAlpha = 0.6; g.fillRect(X + sL, Y + i * 4 + 0.25, sR - sL, 0.7); g.globalAlpha = 1; b.line([[X + 2, Y + i * 4 + 2.1 + b.j(0.4)], [X + 8 + b.j(4), Y + i * 4 + 2.4]], P.dark(c, 0.3), 0.4, { a: 0.6 }); } else { g.fillStyle = c; g.fillRect(X + i * 4 + 0.25, Y - (eT ? 0.8 : 0) + b.j(0.3), 3.4, 16.4); g.fillStyle = P.lite(c, 0.5); g.globalAlpha = 0.6; g.fillRect(X + i * 4 + 0.25, Y, 0.7, 16); g.globalAlpha = 1; } }
                if (vert && (ty & 1) && (eL || eR)) { [eL ? -1 : null, eR ? 15 : null].forEach(function (ox) { if (ox === null) return; b.form(b.rect(X + ox - 0.6, Y - 3, 3.4, 9, 1), alien ? '#6a54a4' : '#a0704e', { edge: 0.5 }); b.oval(X + ox + 1.1, Y - 2.8, 1.8, 1, alien ? '#c8b4f0' : '#e6c090'); }); }
            }
        }
        k.along(D.pave, 2, 9, function (b, x, y, nx, ny) { if (!alien && b.r() < 0.55) tuft(b, x + nx, y + ny + 1, 2.4 + b.r() * 1.5, EARTH.blade, -nx * 0.4); else if (alien && b.r() < 0.3) tuft(b, x + nx, y + ny + 1, 3, ['#3fb3a2', '#6fd0b0', '#2a8a90']); });
    }

    /* ---------- Rooms: a doll's house with the front off ---------- */

    var ROOMS = {
        apartment: function (k, map) { floorBoards(k, map, ['#a8765a', '#9c6b54', '#b4826a', '#a27058'], '#6e4648'); wall(k, map, '#8fa398', function (b, x, y) { b.line([[x, y + 4], [x, y + 9]], '#7a9084', 0.8, { a: 0.7 }); for (var i = 0; i < 4; i++) b.dot(x + Math.cos(i * 1.57) * 1.2, y + 3 + Math.sin(i * 1.57) * 1.1, 0.9, '#c3cbb2', 0.8); }, '#e8dcc4'); },
        station: function (k, map) { slabs(k, map, ['#b9b4bd', '#b0abb6', '#c2bdc4'], '#8c8798', 16); wall(k, map, '#e4e0d2', function (b, x, y, i, j) { }, '#3d7f8e', true); tracks(k, map); },
        office: function (k, map) { slabs(k, map, ['#65708f', '#5d6888', '#6c7796'], '#4a5474', 16, true); wall(k, map, '#cfc9bb', function (b, x, y, i) { if (i % 3 === 0) b.line([[x, y - 8], [x, y + 10]], '#b9b2a4', 0.6, { a: 0.7 }); }, '#8b8494'); }
    };
    function floorBoards(k, map, cols, line) {
        var g = k.g, b = k.b; g.fillStyle = line; g.fillRect(k.x0, k.y0, PIECE, PIECE);
        for (var j = Math.floor(k.y0 / 6.4) - 1; j * 6.4 < k.y1; j++) for (var i = Math.floor(k.x0 / 48) - 1; i * 48 < k.x1 + 48; i++) {
            b.r = P.rng(i * 7919 + j * 104729 + 3); var x = i * 48 + (j * 17 % 48), y = j * 6.4, c = b.pick(cols);
            b.form(b.rect(x + 0.3, y + 0.3, 47.4, 5.8, 0.6, 0.2), c, { d: 0.7, tex: 0.7, ang: 0, edge: 0, li: 0.3, sh: 0.25 });
            b.line([[x + 6 + b.r() * 10, y + 3], [x + 24, y + 2.6 + b.j(0.8)], [x + 40, y + 3.2]], P.dark(c, 0.3), 0.5, { a: 0.5 }); b.dot(x + 2, y + 3, 0.5, line); b.dot(x + 45.6, y + 3, 0.5, line);
        }
    }
    function slabs(k, map, cols, line, S, soft) {
        var g = k.g, b = k.b; g.fillStyle = line; g.fillRect(k.x0, k.y0, PIECE, PIECE);
        for (var j = Math.floor(k.y0 / S) - 1; j * S < k.y1; j++) for (var i = Math.floor(k.x0 / S) - 1; i * S < k.x1; i++) { b.r = P.rng(i * 7919 + j * 104729 + 5); b.form(b.rect(i * S + (soft ? 0.1 : 0.4), j * S + (soft ? 0.1 : 0.4), S - (soft ? 0.2 : 0.8), S - (soft ? 0.2 : 0.8), soft ? 0.2 : 1, 0.1), b.pick(cols), { d: soft ? 0.4 : 0.8, tex: soft ? 1.4 : 0.6, ang: (i + j) % 2 ? 0.8 : -0.8, edge: 0, li: 0.2, sh: 0.2 }); }
    }
    function wall(k, map, col, motif, rail, tiles) {
        var g = k.g, b = k.b, W = map.W * T, H = map.H * T, TOP = '#3a2f4c';
        g.fillStyle = col; g.fillRect(16, 7, W - 32, 25);
        if (tiles) for (var j = 0; j < 4; j++) for (var x = 16; x < W - 16; x += 8) { b.r = P.rng(x * 31 + j); b.form(b.rect(x + (j & 1) * 4 + 0.3, 8 + j * 4.6 + 0.3, 7.4, 4, 0.6, 0.1), b.pick(['#efeadc', '#e8e2d2', '#f4f0e4']), { d: 0.6, tex: 0, edge: 0 }); }
        else for (var i = 0, xx = 20; xx < W - 16; xx += 8, i++) { b.r = P.rng(i + 77); motif(b, xx + (i % 2 ? 0 : 0), i % 2 ? 12 : 17, i); }
        g.fillStyle = rail; g.fillRect(16, 27, W - 32, 5); g.fillStyle = P.lite(rail, 0.6); g.fillRect(16, 27, W - 32, 1); g.fillStyle = P.dark(rail, 0.4); g.fillRect(16, 31, W - 32, 1);
        var sh = g.createLinearGradient(0, 32, 0, 42); sh.addColorStop(0, 'rgba(40,26,70,.38)'); sh.addColorStop(1, 'rgba(40,26,70,0)'); g.fillStyle = sh; g.fillRect(16, 32, W - 32, 10);
        // The cut tops of the walls
        var tr = map._track; g.fillStyle = TOP; g.fillRect(8, -2, W - 16, 9); g.fillRect(8, 0, 8, tr ? tr[0] : H - 8); g.fillRect(W - 16, 0, 8, tr ? tr[0] : H - 8); if (!tr) g.fillRect(8, H - 16, W - 16, 9);
        g.fillStyle = P.lite(TOP, 0.18); g.fillRect(9.5, -1, W - 19, 2); g.fillStyle = P.dark(TOP, 0.5); g.fillRect(15, 6, W - 30, 1.2);
    }
    function tracks(k, map) {
        var t = map._track; if (!t) return; var g = k.g, b = k.b, W = map.W * T, y0 = t[0];
        g.fillStyle = '#4a4356'; g.fillRect(0, y0, W, 40);
        for (var x = 0; x < W; x += 9) { b.r = P.rng(x + 9); for (var q = 0; q < 7; q++) stone(b, x + b.r() * 9, y0 + 5 + b.r() * 32, 2.6, 2, b.pick(['#6a6172', '#5c5468', '#7c7284'])); b.form(b.rect(x + 1, y0 + 9, 5, 26, 0.6), '#7a5548', {}); }
        [13, 29].forEach(function (yy) { g.fillStyle = '#33304a'; g.fillRect(0, y0 + yy + 1, W, 2.4); g.fillStyle = '#c9c6d4'; g.fillRect(0, y0 + yy - 0.6, W, 1.8); });
        g.fillStyle = '#8c8798'; g.fillRect(8, y0 - 1, W - 16, 5); g.fillStyle = '#f0c04a'; g.fillRect(8, y0 - 5, W - 16, 3); for (x = 10; x < W - 12; x += 6) b.dot(x, y0 - 3.6, 0.8, '#fbe09a');
    }

    function piece(map, cx, cy) {
        var k = new Piece(map, cx * PIECE, cy * PIECE), look = map.look || {};
        if (look.room) {
            var y = map.tiles.findIndex(function (r) { return r[0] === 22; }); if (y >= 0) map._track = [y * T];
            // Nothing is painted outside the walls (the tracks run on through them)
            k.g.save(); k.g.beginPath(); k.g.rect(8, -2, map.W * T - 16, (y >= 0 ? y * T : map.H * T - 7) + 2); if (y >= 0) k.g.rect(0, y * T, map.W * T, 40); k.g.clip();
            (ROOMS[map.id] || ROOMS.office)(k, map); k.g.restore();
        } else {
            var D = prepare(map);
            if (look.ground) space(k, D); else earth(k, D);
            paved(k, D);
            if (map.town) townGround(k, D);
        }
        k.b.tooth(0.2);
        return k.c;
    }

    /* ---------- Beyond the edge ---------- */

    // Every sky is a painting: a wash, drifts of colour, stars, and whatever hangs there
    var SKIES = {
        moon: { a: '#12163c', b: '#27305f', wisp: ['#3b4a86', '#5a4a86'], stars: 1, body: 'earth' },
        venus: { a: '#a85a34', b: '#f0b060', wisp: ['#f6cc80', '#d98448', '#ffe2a0'], stars: 0 },
        mars: { a: '#2a1440', b: '#6a2f50', wisp: ['#8a4258', '#4a2456'], stars: 0.8, body: 'moons' },
        belt: { a: '#140f2e', b: '#2c2148', wisp: ['#4a3560', '#6a4a5a'], stars: 1.2, body: 'rocks' },
        europa: { a: '#0f1a44', b: '#28427a', wisp: ['#3d64a0', '#7a5a8a'], stars: 1, body: 'jupiter' },
        titan: { a: '#4a2238', b: '#b8643c', wisp: ['#d8864a', '#8a4040', '#eaa860'], stars: 0, body: 'saturn' },
        sol: { a: '#6a1c2c', b: '#e8682e', wisp: ['#ff9a40', '#c83a34', '#ffc860'], stars: 0, body: 'sun' },
        proxima: { a: '#2a0c38', b: '#6e1f4c', wisp: ['#a03058', '#4a1a60'], stars: 0.9, body: 'redstar' },
        barnard: { a: '#080c2a', b: '#18204e', wisp: ['#24407a', '#1c5a7a'], stars: 1.4, body: 'dimstar' },
        sirius: { a: '#5a90c8', b: '#bfe0ea', wisp: ['#e8f4ee', '#fbe6c0', '#90c0e0'], stars: 0, body: 'twins' },
        hub: { a: '#0f0a30', b: '#2c1c5c', wisp: ['#4a2f8a', '#7a3f8c', '#2a5a9a'], stars: 1.4, body: 'galaxy' },
        core: { a: '#070214', b: '#240a3a', wisp: ['#5a1a6a', '#8a2a5a'], stars: 1.6, body: 'hole' }
    };
    var BODIES = {
        earth: function (b, x, y, r) { ball(b, x, y, r, '#3f8fb8', function () { for (var i = 0; i < 7; i++) b.flat(b.ell(x + b.j(r * 0.8), y + b.j(r * 0.8), r * (0.16 + b.r() * 0.2), r * (0.1 + b.r() * 0.18), r * 0.05), b.pick(['#84b65a', '#a9c06a', '#6fa85c'])); for (i = 0; i < 8; i++) { var yy = y + b.j(r * 0.9), xx = x + b.j(r * 0.5); b.line([[xx - r * 0.4, yy], [xx, yy - r * 0.04], [xx + r * 0.35, yy + r * 0.05]], '#fdf8ea', r * 0.09, { a: 0.9 }); } }); },
        jupiter: function (b, x, y, r) { ball(b, x, y, r, '#e9c79a', function () { var c = ['#c9825e', '#f4dcb4', '#b86a58', '#ecc08a', '#f8e8c8', '#d49468']; for (var i = 0; i < 13; i++) { var yy = y - r + i * r * 0.16; b.line([[x - r * 1.1, yy + r * 0.12], [x - r * 0.3, yy - r * 0.02 + b.j(r * 0.03)], [x + r * 0.3, yy + r * 0.03], [x + r * 1.1, yy - r * 0.08]], c[i % 6], r * (0.08 + b.r() * 0.08), { a: 0.85 }); } b.oval(x + r * 0.28, y + r * 0.34, r * 0.24, r * 0.13, '#c05a4a'); b.oval(x + r * 0.26, y + r * 0.33, r * 0.15, r * 0.07, '#e08a68'); }); },
        saturn: function (b, x, y, r) { var g = b.g; g.globalAlpha = 0.75; function ring(a0, a1) { [[1.9, '#f0c890'], [1.66, '#c98a5a'], [1.5, '#f6dcae']].forEach(function (q) { g.strokeStyle = q[1]; g.lineWidth = r * 0.13; g.beginPath(); g.ellipse(x, y, r * q[0], r * q[0] * 0.3, -0.35, a0, a1); g.stroke(); }); } ring(Math.PI, Math.PI * 2); g.globalAlpha = 1; ball(b, x, y, r, '#e8b478', function () { for (var i = 0; i < 9; i++) b.line([[x - r, y - r + i * r * 0.24 + r * 0.3], [x, y - r + i * r * 0.24], [x + r, y - r + i * r * 0.24 - r * 0.3]], i % 2 ? '#f6d49c' : '#d0905c', r * 0.1, { a: 0.6 }); }); g.globalAlpha = 0.9; ring(0, Math.PI); g.globalAlpha = 1; },
        sun: function (b, x, y, r) { r *= 1.7; halo(b, x, y, r * 2.4, '#ffd070', 0.7); for (var i = 0; i < 26; i++) { var a = i / 26 * 6.28 + b.j(0.08), l = r * (1.12 + b.r() * 0.34); b.dab(x + Math.cos(a) * l, y + Math.sin(a) * l, r * 0.5, r * 0.06, a + b.j(0.3), i % 2 ? '#ffb648' : '#ffe08a', 0.8); } b.flat(b.ell(x, y, r, r, r * 0.01), '#ffcf5a'); b.within(b.ell(x, y, r, r, 0), function () { for (var i = 0; i < 70; i++) b.dab(x + b.j(r), y + b.j(r), r * 0.34, r * 0.05, b.r() * 6, b.pick(['#fff0b0', '#ffb03a', '#ffe088', '#ff9a38']), 0.55); }); },
        redstar: function (b, x, y, r) { halo(b, x, y, r * 3, '#ff6a50', 0.6); b.flat(b.ell(x, y, r, r, r * 0.01), '#f4694e'); b.within(b.ell(x, y, r, r, 0), function () { for (var i = 0; i < 60; i++) b.dab(x + b.j(r), y + b.j(r), r * 0.36, r * 0.06, b.r() * 6, b.pick(['#ffb488', '#e04a48', '#ff8a60']), 0.5); }); },
        dimstar: function (b, x, y, r) { r *= 0.42; halo(b, x, y, r * 4, '#d8506a', 0.4); b.flat(b.ell(x, y, r, r, 0.1), '#e8745e'); b.oval(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.5, '#ffb890', 0.8); },
        twins: function (b, x, y, r) { halo(b, x, y, r * 3, '#fff6d8', 0.9); b.dot(x, y, r * 0.9, '#fffdf2'); halo(b, x - r * 2.2, y + r, r * 1.6, '#ffe2b0', 0.8); b.dot(x - r * 2.2, y + r, r * 0.42, '#fff8e8'); },
        moons: function (b, x, y, r) { ball(b, x, y, r * 0.34, '#d8a890'); ball(b, x - r * 1.5, y + r * 0.6, r * 0.18, '#b88a90'); },
        rocks: function (b, x, y, r) { for (var i = 0; i < 16; i++) stone(b, b.r() * b.W, b.r() * b.H, r * (0.1 + b.r() * 0.34), r * (0.08 + b.r() * 0.24), b.pick(['#5a4866', '#4a3a58', '#6e5a70']), { d: r * 0.06, edge: 0 }); },
        galaxy: function (b, x, y, r) { b.g.save(); b.g.translate(x, y); b.g.rotate(-0.4); b.g.scale(1.7, 0.7); halo(b, 0, 0, r * 1.7, '#8a5ad0', 0.6); for (var arm = 0; arm < 3; arm++) for (var i = 0; i < 90; i++) { var t = i / 90, a = arm * 2.094 + t * 5.4, q = r * (0.12 + t * 1.35); b.dot(Math.cos(a) * q + b.j(r * 0.13), Math.sin(a) * q + b.j(r * 0.13), r * (0.008 + b.r() * 0.028), b.pick(['#ffe8c0', '#c8b0ff', '#ff9ac8', '#9ad0ff']), 0.85 * (1 - t * 0.6)); } halo(b, 0, 0, r * 0.6, '#fff0d0', 1); b.g.restore(); },
        hole: function (b, x, y, r) { var g = b.g; halo(b, x, y, r * 3.2, '#d8408a', 0.5); function disc(a0, a1) { for (var i = 0; i < 9; i++) { g.strokeStyle = ['#ffe6b0', '#ffc070', '#ff8a5a', '#f0567a', '#b83a90'][Math.min(4, i / 1.8 | 0)]; g.globalAlpha = 0.85 - i * 0.06; g.lineWidth = r * 0.085; g.beginPath(); g.ellipse(x, y, r * (1.25 + i * 0.13), r * (1.25 + i * 0.13) * 0.3, -0.22, a0, a1); g.stroke(); } g.globalAlpha = 1; } disc(Math.PI, Math.PI * 2); g.strokeStyle = '#ffd89a'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(x, y, r * 1.02, 0, 7); g.stroke(); b.dot(x, y, r * 0.98, '#05010f'); disc(0, Math.PI); }
    };
    function halo(b, x, y, r, col, a) { var g = b.g, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, P.alpha(col, a)); gr.addColorStop(0.35, P.alpha(col, a * 0.42)); gr.addColorStop(1, P.alpha(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    function ball(b, x, y, r, col, detail) {
        var s = b.ell(x, y, r, r, r * 0.006); halo(b, x, y, r * 1.5, P.lite(col, 0.4), 0.35); b.flat(s, col);
        b.within(s, function () {
            if (detail) detail(); else for (var i = 0; i < 9; i++) b.oval(x + b.j(r * 0.8), y + b.j(r * 0.8), r * 0.16, r * 0.13, P.dark(col, 0.25), 0.7);
            var g = b.g, q = new Path2D(); q.rect(x - r * 2, y - r * 2, r * 4, r * 4); q.arc(x - r * 0.42, y - r * 0.36, r * 1.12, 0, 7); g.globalAlpha = 0.62; g.fillStyle = P.mix('#1c1548', P.dark(col, 0.8), 0.35); g.fill(q, 'evenodd');
            q = new Path2D(); q.rect(x - r * 2, y - r * 2, r * 4, r * 4); q.arc(x - r * 0.22, y - r * 0.18, r * 1.06, 0, 7); g.globalAlpha = 0.62; g.fill(q, 'evenodd'); g.globalAlpha = 1;
        });
    }
    // w, h in pixels. The body sits up in the light's corner.
    function sky(map, w, h) {
        var S = SKIES[map.id] || SKIES.moon, c = P.canvas(w, h), g = c.getContext('2d'), b = new P.Brush(g, 41), i;
        b.W = w; b.H = h; var u = Math.min(w, h);
        var gr = g.createLinearGradient(0, 0, w * 0.2, h); gr.addColorStop(0, S.a); gr.addColorStop(1, S.b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (i = 0; i < 60; i++) { var x = b.r() * w, y = b.r() * h, L = u * (0.14 + b.r() * 0.3); b.line([[x - L, y + L * 0.22], [x - L * 0.3, y + b.j(L * 0.1)], [x + L * 0.4, y - L * 0.08], [x + L, y - L * 0.26]], b.pick(S.wisp), u * (0.02 + b.r() * 0.06), { a: 0.13 }); }
        for (i = 0; i < w * h / 5200 * S.stars; i++) { var s = b.r(); b.dot(b.r() * w, b.r() * h, s > 0.96 ? u * 0.0035 : u * (0.0009 + s * 0.0012), b.pick(['#fff6de', '#ffffff', '#cfe0ff', '#ffd9c0']), 0.5 + b.r() * 0.5); }
        if (S.stars) for (i = 0; i < 9; i++) { var sx = b.r() * w, sy = b.r() * h, q = u * (0.007 + b.r() * 0.008); [0, 1.571].forEach(function (a) { b.dab(sx, sy, q * 2.6, q * 0.16, a, '#fff8e4', 0.9); }); b.dot(sx, sy, q * 0.26, '#ffffff'); }
        if (S.body) BODIES[S.body](b, w * 0.84, h * 0.2, u * 0.13);
        b.tooth(0.2);
        return c;
    }

    return { PIECE: PIECE, piece: piece, sky: sky, prepare: prepare, worldOf: worldOf, EARTH: EARTH, hash: hash, noise: noise, tuft: tuft, daisy: daisy, stone: stone, soft: softShade, halo: halo,
        shore: function (map) { return map.look && (map.look.ground || map.look.room) ? null : prepare(map).rings; },
        shadowOf: function (map) { if (map.look && map.look.room) return '#2a1c48'; var W = worldOf(map); return W ? W.shadow : EARTH.shadow; } };
}());
