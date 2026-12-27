/*
 * The paint box: everything in the game is painted with these few tools, in
 * code, at the exact resolution of the player's screen.
 *
 * Coordinates are "art units": 16 to a tile, so a sprite is described once and
 * painted crisply at any size. Paint.R is how many device pixels one unit gets.
 *
 *   Paint.sprite(w, h, fn, opts)  -> a sprite: { c: canvas, w, h, x, y }
 *       fn(p) paints with the brush p. (x, y) is the point that stands on the
 *       ground (default: bottom middle, one unit up).
 *   p.ell / p.blob / p.poly / p.rect / p.limb   make shapes, a little uneven, as if cut by hand
 *   p.form(shape, colour, opts)   paints a solid: base, a shadow side, a lit side, brush marks
 *   p.flat, p.line, p.dabs        plain fills, tapering strokes, clusters of marks
 *
 * Colours are mixed in OKLCH: shadows cool towards violet and lights warm
 * towards yellow, which is what keeps the paintings from looking computed.
 */
var Paint = (function () {
    'use strict';

    /* ---------- Colour ---------- */

    var lchCache = {}, outCache = {};
    function lch(c) {
        if (typeof c !== 'string') return c;
        if (lchCache[c]) return lchCache[c];
        var n = parseInt(c.slice(1), 16), v = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (x) { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
        var l = Math.cbrt(0.4122214708 * v[0] + 0.5363325363 * v[1] + 0.0514459929 * v[2]), m = Math.cbrt(0.2119034982 * v[0] + 0.6806995451 * v[1] + 0.1073969566 * v[2]), s = Math.cbrt(0.0883024619 * v[0] + 0.2817188376 * v[1] + 0.6299787005 * v[2]);
        var a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
        return (lchCache[c] = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, b), Math.atan2(b, a) * 180 / Math.PI]);
    }
    function hex(o) {
        var k = o[0].toFixed(3) + o[1].toFixed(3) + o[2].toFixed(0);
        if (outCache[k]) return outCache[k];
        var h = o[2] * Math.PI / 180, a = o[1] * Math.cos(h), b = o[1] * Math.sin(h);
        var l = Math.pow(o[0] + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(o[0] - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(o[0] - 0.0894841775 * a - 1.291485548 * b, 3);
        var rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
        return (outCache[k] = '#' + rgb.map(function (x) {
            x = Math.max(0, Math.min(1, x)); x = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
            return ('0' + Math.round(x * 255).toString(16)).slice(-2);
        }).join(''));
    }
    function towards(h, to, max) { var d = ((to - h + 540) % 360) - 180; return h + Math.max(-max, Math.min(max, d)); }
    var SHADE_HUE = 288, LIGHT_HUE = 92;
    function dark(c, t) { var o = lch(c); return hex([o[0] * (1 - 0.5 * t), o[1] * (1 - 0.3 * t) + 0.02 * t, o[1] < 0.012 ? SHADE_HUE : towards(o[2], SHADE_HUE, 30 * t)]); }
    function lite(c, t) { var o = lch(c); return hex([o[0] + (1 - o[0]) * 0.62 * t, o[1] * (1 - 0.3 * t) + 0.012 * t, o[1] < 0.012 ? LIGHT_HUE : towards(o[2], LIGHT_HUE, 18 * t)]); }
    function mix(a, b, t) {
        var A = lch(a), B = lch(b), ha = A[2] * Math.PI / 180, hb = B[2] * Math.PI / 180;
        var x = A[1] * Math.cos(ha) * (1 - t) + B[1] * Math.cos(hb) * t, y = A[1] * Math.sin(ha) * (1 - t) + B[1] * Math.sin(hb) * t;
        return hex([A[0] * (1 - t) + B[0] * t, Math.hypot(x, y), Math.atan2(y, x) * 180 / Math.PI]);
    }
    function vary(c, dl, dc, dh) { var o = lch(c); return hex([Math.max(0, Math.min(1, o[0] + dl)), Math.max(0, o[1] + dc), o[2] + dh]); }
    function alpha(c, a) { var n = parseInt(c.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

    /* ---------- Chance, the same every time ---------- */

    function rng(seed) {
        var s = (seed >>> 0) || 1;
        return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    function seedOf(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

    function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

    // A tile of paper tooth: laid over everything painted, so flat colour never looks flat
    var grainTile = null;
    function grain() {
        if (grainTile) return grainTile;
        var n = 128, c = canvas(n, n), g = c.getContext('2d'), id = g.createImageData(n, n), r = rng(77), a = [], i, x, y;
        for (i = 0; i < n * n; i++) a.push(r());
        for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
            // Two sizes of tooth: single specks, and soft clumps three pixels across
            var s = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) s += a[((y + dy + n) % n) * n + (x + dx + n) % n];
            var v = (s / 9 - 0.5) * 2.2 + (a[y * n + x] - 0.5) * 0.5, k = (y * n + x) * 4;
            id.data[k] = id.data[k + 1] = v > 0 ? 255 : 20; id.data[k + 2] = v > 0 ? 235 : 60; id.data[k + 3] = Math.min(255, Math.abs(v) * 120);
        }
        g.putImageData(id, 0, 0);
        return (grainTile = c);
    }

    /* ---------- Shapes ---------- */

    function Shape() { this.p = new Path2D(); this.x0 = this.y0 = 1e9; this.x1 = this.y1 = -1e9; }
    Shape.prototype.see = function (x, y) { if (x < this.x0) this.x0 = x; if (y < this.y0) this.y0 = y; if (x > this.x1) this.x1 = x; if (y > this.y1) this.y1 = y; };
    // A smooth closed curve through points
    function curve(pts, open) {
        var s = new Shape(), n = pts.length, i;
        s.p.moveTo(pts[0][0], pts[0][1]);
        for (i = 0; i < (open ? n - 1 : n); i++) {
            var a = pts[open ? Math.max(0, i - 1) : (i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[open ? Math.min(n - 1, i + 2) : (i + 2) % n];
            s.p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
        }
        for (i = 0; i < n; i++) s.see(pts[i][0], pts[i][1]);
        if (!open) s.p.closePath();
        return s;
    }

    /* ---------- The brush ---------- */

    function Brush(g, seed) { this.g = g; this.r = rng(seed || 1); }
    var B = Brush.prototype;
    B.j = function (a) { return (this.r() - 0.5) * 2 * a; };
    B.pick = function (l) { return l[Math.floor(this.r() * l.length)]; };

    // An ellipse that isn't quite: wob is how uneven, in units
    B.ell = function (cx, cy, rx, ry, wob) {
        var n = Math.max(7, Math.min(16, Math.round((rx + ry) * 0.8))), pts = [], off = this.r() * 6, w = wob === undefined ? Math.min(rx, ry) * 0.05 : wob;
        for (var i = 0; i < n; i++) { var t = off + i / n * Math.PI * 2, k = this.j(w); pts.push([cx + Math.cos(t) * (rx + k), cy + Math.sin(t) * (ry + k)]); }
        return curve(pts);
    };
    B.blob = function (pts, wob) { var me = this; return curve(wob ? pts.map(function (q) { return [q[0] + me.j(wob), q[1] + me.j(wob)]; }) : pts); };
    // Straight-sided, with softened corners and edges that bow a touch
    B.poly = function (pts, round, bow) {
        var s = new Shape(), n = pts.length, r = round === undefined ? 0.8 : round, w = bow === undefined ? 0.25 : bow;
        for (var i = 0; i < n; i++) {
            var a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
            var la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, ra = Math.min(r, la / 2.2), rc = Math.min(r, lc / 2.2);
            var p0 = [b[0] + (a[0] - b[0]) / la * ra, b[1] + (a[1] - b[1]) / la * ra], p1 = [b[0] + (c[0] - b[0]) / lc * rc, b[1] + (c[1] - b[1]) / lc * rc];
            if (!i) s.p.moveTo(p0[0], p0[1]);
            else { var k = Math.min(w, la * 0.03); s.p.quadraticCurveTo((a[0] + b[0]) / 2 + this.j(k), (a[1] + b[1]) / 2 + this.j(k), p0[0], p0[1]); }
            s.p.quadraticCurveTo(b[0], b[1], p1[0], p1[1]);
            s.see(b[0], b[1]);
        }
        s.p.closePath();
        return s;
    };
    B.rect = function (x, y, w, h, round, bow) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], round, bow); };
    // A tapering limb from one point to another
    B.limb = function (x0, y0, x1, y1, w0, w1) {
        var a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), cx = Math.cos(a), cy = Math.sin(a); w1 = w1 === undefined ? w0 : w1;
        return curve([[x0 + nx * w0, y0 + ny * w0], [(x0 + x1) / 2 + nx * (w0 + w1) / 2, (y0 + y1) / 2 + ny * (w0 + w1) / 2], [x1 + nx * w1, y1 + ny * w1], [x1 + cx * w1, y1 + cy * w1], [x1 - nx * w1, y1 - ny * w1],
            [(x0 + x1) / 2 - nx * (w0 + w1) / 2, (y0 + y1) / 2 - ny * (w0 + w1) / 2], [x0 - nx * w0, y0 - ny * w0], [x0 - cx * w0, y0 - cy * w0]]);
    };
    B.join = function () { var s = new Shape(); for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; s.p.addPath(a.p); s.see(a.x0, a.y0); s.see(a.x1, a.y1); } return s; };

    B.flat = function (s, col, a) { var g = this.g; if (a !== undefined) g.globalAlpha = a; g.fillStyle = col; g.fill(s.p); g.globalAlpha = 1; return s; };
    B.within = function (s, fn) { var g = this.g; g.save(); g.clip(s.p); fn.call(this, this); g.restore(); return s; };

    /*
     * Paint a solid shape. opts:
     *   sh: how deep the shadow side is (0-1)   li: how bright the lit side is
     *   d:  how far round the shadow comes, in units   ang: which way the brush went
     *   tex: how much the brush shows   edge: a thin dark rim that separates it from its neighbours
     *   shade / light: use these colours for the two sides
     */
    B.form = function (s, col, o) {
        o = o || {};
        var g = this.g, w = s.x1 - s.x0, h = s.y1 - s.y0, m = Math.min(w, h), me = this;
        var d = o.d === undefined ? Math.min(3.2, m * 0.2) : o.d, sh = o.sh === undefined ? 0.42 : o.sh, li = o.li === undefined ? 0.4 : o.li, tex = o.tex === undefined ? 0.5 : o.tex;
        var dk = o.shade || dark(col, sh), lt = o.light || lite(col, li);
        g.fillStyle = col; g.fill(s.p);
        g.save(); g.clip(s.p);
        // Brush marks: broad strokes in close colours, all going roughly one way
        if (tex) {
            var n = Math.min(60, Math.round(w * h / 14 * tex) + 2), ang = o.ang === undefined ? -0.5 : o.ang;
            for (var i = 0; i < n; i++) {
                var bx = s.x0 + this.r() * w, by = s.y0 + this.r() * h, L = (1.5 + this.r() * 3.5) * Math.max(0.6, Math.min(1.7, m / 14)), an = ang + this.j(0.35);
                g.globalAlpha = 0.16 + this.r() * 0.22; g.strokeStyle = this.r() < 0.5 ? mix(col, lt, 0.6) : mix(col, dk, 0.45); g.lineWidth = 0.5 + this.r() * Math.min(1.6, m / 9); g.lineCap = 'round';
                g.beginPath(); g.moveTo(bx - Math.cos(an) * L, by - Math.sin(an) * L); g.quadraticCurveTo(bx + this.j(0.6), by + this.j(0.6), bx + Math.cos(an) * L, by + Math.sin(an) * L); g.stroke();
            }
            g.globalAlpha = 1;
        }
        // The shadow side: whatever a copy of the shape, slid towards the light, doesn't cover
        function crescent(dx, dy, c, a) {
            var P = new Path2D(); P.rect(s.x0 - 9, s.y0 - 9, w + 18, h + 18);
            P.addPath(s.p, new DOMMatrix([1, 0, 0, 1, dx, dy]));
            g.globalAlpha = a; g.fillStyle = c; g.fill(P, 'evenodd'); g.globalAlpha = 1;
        }
        if (sh && d) { crescent(-d * 0.55 + me.j(0.1), -d, dk, 0.5); crescent(-d * 0.28, -d * 0.5, dk, 0.75); }
        if (li && d) { crescent(d * 0.22, d * 0.42, lt, 0.55); crescent(d * 0.1, d * 0.18, lite(col, li * 1.5), 0.6); }
        if (o.edge !== 0) { g.strokeStyle = dark(col, 0.9); g.globalAlpha = o.edge || 0.5; g.lineWidth = 0.6; g.stroke(s.p); g.globalAlpha = 1; }
        g.restore();
        return s;
    };

    // A stroke that swells in the middle and tapers at the ends (or starts fat: taper 'end')
    B.line = function (pts, col, w, o) {
        o = o || {};
        var g = this.g, q = [], i, n = pts.length;
        // Sample the curve through the points
        for (i = 0; i < n - 1; i++) for (var k = 0; k < 6; k++) {
            var t = k / 6, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)], t2 = t * t, t3 = t2 * t;
            q.push([0, 1].map(function (z) { return 0.5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t2 + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t3); }));
        }
        q.push(pts[n - 1]);
        var L = [], R = [], N = q.length;
        for (i = 0; i < N; i++) {
            var u = q[Math.max(0, i - 1)], v = q[Math.min(N - 1, i + 1)], an = Math.atan2(v[1] - u[1], v[0] - u[0]), tt = i / (N - 1);
            var ww = w / 2 * (o.even ? 1 : o.taper === 'end' ? Math.pow(1 - tt, 0.6) : 0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, Math.max(0, 0.08 + tt * 0.84))));
            L.push([q[i][0] - Math.sin(an) * ww, q[i][1] + Math.cos(an) * ww]); R.unshift([q[i][0] + Math.sin(an) * ww, q[i][1] - Math.cos(an) * ww]);
        }
        g.beginPath(); L.concat(R).forEach(function (z, i) { if (i) g.lineTo(z[0], z[1]); else g.moveTo(z[0], z[1]); }); g.closePath();
        g.globalAlpha = o.a === undefined ? 1 : o.a; g.fillStyle = col; g.fill(); g.globalAlpha = 1;
        if (o.even || o.taper === 'end') { g.beginPath(); g.fillStyle = col; g.globalAlpha = o.a === undefined ? 1 : o.a; g.arc(pts[0][0], pts[0][1], w / 2, 0, 7); if (o.even) { g.moveTo(pts[n - 1][0], pts[n - 1][1]); g.arc(pts[n - 1][0], pts[n - 1][1], w / 2, 0, 7); } if (o.a === undefined || o.a === 1) g.fill(); g.globalAlpha = 1; }
    };
    B.dot = function (x, y, r, col, a) { var g = this.g; g.globalAlpha = a === undefined ? 1 : a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * 0.95, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
    B.oval = function (x, y, rx, ry, col, a, rot) { var g = this.g; g.globalAlpha = a === undefined ? 1 : a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); g.globalAlpha = 1; };
    // A single leaf-shaped touch of the brush
    B.dab = function (x, y, len, wid, ang, col, a) {
        var g = this.g, c = Math.cos(ang), s = Math.sin(ang);
        g.globalAlpha = a === undefined ? 1 : a; g.fillStyle = col; g.beginPath(); g.moveTo(x - c * len / 2, y - s * len / 2);
        g.quadraticCurveTo(x - s * wid, y + c * wid, x + c * len / 2, y + s * len / 2); g.quadraticCurveTo(x + s * wid * 0.8, y - c * wid * 0.8, x - c * len / 2, y - s * len / 2); g.fill(); g.globalAlpha = 1;
    };
    // Paper tooth over what has been painted so far, and nowhere else
    B.tooth = function (a, w, h) {
        var g = this.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(grain(), 'repeat');
        g.fillRect(0, 0, w || g.canvas.width, h || g.canvas.height); g.restore();
    };

    var api = {
        R: 3, dark: dark, lite: lite, mix: mix, vary: vary, alpha: alpha, lch: lch, hex: hex, rng: rng, seedOf: seedOf, canvas: canvas, grain: grain, Brush: Brush, curve: curve,
        sprite: function (w, h, fn, o) {
            o = o || {};
            var R = o.R || api.R, c = canvas(w * R, h * R), g = c.getContext('2d'), p = new Brush(g, o.seed || 7);
            g.scale(R, R); g.lineJoin = 'round'; p.w = w; p.h = h;
            var sp = { c: c, w: w, h: h, x: o.x === undefined ? w / 2 : o.x, y: o.y === undefined ? h - 1 : o.y };
            fn(p, sp);
            if (o.tooth !== 0) p.tooth(o.tooth || 0.16);
            return sp;
        }
    };
    return api;
}());
