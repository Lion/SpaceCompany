/*
 * Towns: code-drawn buildings, street furniture and ground for hand-made towns
 * (layouts in data/towns.js, built by world/maps.js).
 *
 * Buildings are painted from a spec (width, storeys, wall, windows, roof, door,
 * signs, extras) in 3/4 view with 4-5 tone, hue-shifted shading: cool, dark
 * shadows and warm lights. Sprites are painted on first use: a building is
 * registered with Town.building(name, spec) and drawn when Art.get(name) asks.
 * Props are 'tp_<kind>' (e.g. tp_stallVeg), painted the same way.
 * Art.paintGround paints a town's ground materials into the baked terrain.
 */
var Town = (function () {
    'use strict';

    /* ---------- Colour ---------- */
    function C(hex) { if (Array.isArray(hex)) return hex; return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }
    function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); }
    function mix(a, b, t) { return [clamp(a[0] + (b[0] - a[0]) * t), clamp(a[1] + (b[1] - a[1]) * t), clamp(a[2] + (b[2] - a[2]) * t)]; }
    function mul(a, k) { return [clamp(a[0] * k), clamp(a[1] * k), clamp(a[2] * k)]; }
    var COOL = [44, 36, 92], WARM = [255, 236, 190];
    // Shade a colour: k < 1 darkens towards a cool purple, k > 1 lightens towards a warm cream
    function tone(c, k) {
        c = C(c);
        if (k < 1) return mix(mul(c, k), COOL, (1 - k) * 0.38);
        return mix(mul(c, 1 + (k - 1) * 0.6), WARM, (k - 1) * 0.55);
    }
    // Five tones from one colour: [deep shadow, shadow, base, light, highlight]
    function ramp(c) { c = C(c); return [tone(c, 0.48), tone(c, 0.72), c, tone(c, 1.18), tone(c, 1.36)]; }

    /* ---------- Randomness ---------- */
    function rng(seed) {
        var s = (seed >>> 0) || 1;
        return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    }
    function hash(x, y, s) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function vnoise(x, y, s) {
        var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    function strSeed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

    /* ---------- A pixel buffer ---------- */
    function Buf(w, h) {
        this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); this.glows = [];
    }
    Buf.prototype.set = function (x, y, c, a) {
        x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
        var i = (y * this.w + x) * 4, d = this.d;
        if (a === undefined || a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; return; }
        if (!d[i + 3]) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = clamp(a * 255); return; }
        d[i] = clamp(d[i] + (c[0] - d[i]) * a); d[i + 1] = clamp(d[i + 1] + (c[1] - d[i + 1]) * a); d[i + 2] = clamp(d[i + 2] + (c[2] - d[i + 2]) * a);
    };
    Buf.prototype.get = function (x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; var i = (y * this.w + x) * 4; return this.d[i + 3] ? [this.d[i], this.d[i + 1], this.d[i + 2]] : null; };
    Buf.prototype.rect = function (x, y, w, h, c, a) { c = C(c); for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) this.set(xx, yy, c, a); };
    Buf.prototype.shade = function (x, y, k) { var c = this.get(x, y); if (c) this.set(x, y, tone(c, k)); };
    Buf.prototype.shadeRect = function (x, y, w, h, k) { for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) this.shade(xx, yy, k); };
    Buf.prototype.clear = function (x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.d[(y * this.w + x) * 4 + 3] = 0; };
    Buf.prototype.opaque = function (x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; };
    // A dark outline just inside the silhouette, in a deep version of the colour it wraps
    Buf.prototype.outline = function (k) {
        var w = this.w, h = this.h, d = this.d, src = new Uint8ClampedArray(d);
        function op(x, y) { return x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 100; }
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
            if (!op(x, y)) continue;
            if (op(x - 1, y) && op(x + 1, y) && op(x, y - 1) && op(x, y + 1)) continue;
            var i = (y * w + x) * 4, c = tone([src[i], src[i + 1], src[i + 2]], k || 0.38);
            d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
        }
    };
    Buf.prototype.canvas = function () {
        var c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
        var g = c.getContext('2d'), id = g.createImageData(this.w, this.h); id.data.set(this.d); g.putImageData(id, 0, 0);
        c._glows = this.glows;
        return c;
    };

    /* ---------- A tiny 3x5 font for signs ---------- */
    var GLYPHS = {
        A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'],
        E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'],
        I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
        M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
        Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
        U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], W: ['10001', '10001', '10101', '11011', '10001'], X: ['101', '101', '010', '101', '101'],
        Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'], '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
        '2': ['110', '001', '010', '100', '111'], '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'],
        '6': ['011', '100', '110', '101', '010'], '7': ['111', '001', '010', '010', '010'], '8': ['010', '101', '010', '101', '010'], '9': ['010', '101', '011', '001', '110'],
        '&': ['010', '101', '010', '101', '011'], '-': ['00', '00', '11', '00', '00'], '.': ['0', '0', '0', '0', '1'], '\'': ['1', '1', '0', '0', '0'], '!': ['1', '1', '1', '0', '1'],
        ' ': ['00', '00', '00', '00', '00'], '/': ['001', '001', '010', '100', '100']
    };
    // Alien script: every letter becomes a made-up 3x5 glyph (the same one each time)
    function alienize(s) { return s.split('').map(function (ch) { return ch === ' ' ? ' ' : '\u0001' + ch; }).join(''); }
    function glyphFor(ch) {
        if (GLYPHS[ch]) return GLYPHS[ch];
        var code = ch.charCodeAt(0), rows = [];
        for (var r = 0; r < 5; r++) { var row = ''; for (var k = 0; k < 3; k++) row += hash(code, r * 3 + k, 7) > (r === 0 || r === 4 ? 0.35 : 0.55) ? '1' : '0'; rows.push(row); }
        rows[2] = rows[2].replace(/^0(.)0$/, '1$11');
        return rows;
    }
    function textWidth(s) { var n = 0; for (var i = 0; i < s.length; i++) { if (s[i] === '\u0001') continue; n += (s[i - 1] === '\u0001' ? 3 : (GLYPHS[s[i]] || GLYPHS[' '])[0].length) + 1; } return Math.max(0, n - 1); }
    function text(b, s, x, y, c) {
        c = C(c);
        for (var i = 0; i < s.length; i++) {
            if (s[i] === '\u0001') continue;
            var g = s[i - 1] === '\u0001' ? glyphFor(String.fromCharCode(s.charCodeAt(i) + 300)) : (GLYPHS[s[i]] || GLYPHS[' ']);
            for (var r = 0; r < 5; r++) for (var k = 0; k < g[r].length; k++) if (g[r][k] === '1') b.set(x + k, y + r, c);
            x += g[0].length + 1;
        }
    }

    /* ---------- Palettes ---------- */
    var GLASS_LIT = [C('#fff3b8'), C('#ffd877'), C('#f0a848'), C('#c87a3a')];
    var GLASS_DARK = [C('#7ea6c8'), C('#4d7398'), C('#34507a'), C('#253a5c')];
    var IRON = ramp('#3a3848'), STONE = ramp('#a49c8c'), WOOD = ramp('#8a5a3a'), MOSS = ramp('#6f8a3a');

    /* ------------------------------------------------------------------ *
     * Walls
     * ------------------------------------------------------------------ */
    function wallTexture(b, spec, x0, y0, w, h, r) {
        var R = ramp(spec.wallCol), mat = spec.wall, x, y;
        for (y = y0; y < y0 + h; y++) for (x = x0; x < x0 + w; x++) {
            var c = R[2], lx = x - x0, ly = y - y0;
            if (mat === 'brick') {
                var row = Math.floor(ly / 4), by = ly % 4, bx = (lx + (row % 2) * 4) % 8;
                var id = hash(Math.floor((lx + (row % 2) * 4) / 8), row, spec.seed);
                if (by === 3 || bx === 7) c = mix(R[1], C(spec.mortar || '#b8a894'), 0.35);
                else {
                    c = id < 0.12 ? R[1] : id > 0.86 ? R[3] : R[2];
                    if (id > 0.97) c = tone(R[2], 0.6);
                    if (by === 0) c = tone(c, 1.08);
                }
            } else if (mat === 'stone') {
                var srow = Math.floor(ly / 5), sy = ly % 5, off = Math.floor(hash(srow, 3, spec.seed) * 7);
                var sw = 6 + Math.floor(hash(Math.floor((lx + off) / 7), srow, spec.seed + 1) * 3);
                var sx = (lx + off) % 7, sid = hash(Math.floor((lx + off) / 7), srow, spec.seed);
                if (sy === 4 || sx === 6) c = mix(R[0], R[1], 0.5);
                else {
                    c = mix(sid < 0.25 ? R[1] : sid > 0.75 ? R[3] : R[2], R[2], 0.4);
                    if (sy === 0 || sx === 0) c = tone(c, 1.08);
                    if (sw && hash(x, y, 9) > 0.93) c = tone(c, 0.9);
                }
            } else if (mat === 'wood') {
                var py = ly % 4;
                c = py === 3 ? R[0] : py === 0 ? R[3] : R[2];
                if (py !== 3 && hash(Math.floor((lx + Math.floor(ly / 4) * 13) / 19), Math.floor(ly / 4), spec.seed) > 0.9 && (lx + Math.floor(ly / 4) * 13) % 19 === 0) c = R[1];
                if (py !== 3 && hash(x, y, spec.seed) > 0.95) c = tone(c, 0.92);
            } else {
                // Plaster (and the panels of timber framing): soft, uneven, a little grubby
                var n = vnoise(x / 6, y / 5, spec.seed) * 0.6 + vnoise(x / 2, y / 2, spec.seed + 3) * 0.4;
                c = n < 0.3 ? tone(R[2], 0.92) : n > 0.72 ? tone(R[2], 1.05) : R[2];
                if (hash(x, y, spec.seed + 5) > 0.97) c = tone(c, 0.9);
            }
            b.set(x, y, c);
        }
        // Plaster falling off to show the bricks behind, and the odd crack
        if (mat === 'plaster' || mat === 'timber') {
            var patches = 1 + Math.floor(r() * 2);
            for (var p = 0; p < patches; p++) {
                var px0 = x0 + 2 + Math.floor(r() * (w - 12)), py0 = y0 + 3 + Math.floor(r() * (h - 10)), pw = 5 + Math.floor(r() * 4), ph = 4 + Math.floor(r() * 3);
                var BR = ramp(spec.brickCol || '#a8604a');
                for (y = py0; y < py0 + ph; y++) for (x = px0; x < px0 + pw; x++) {
                    var e = Math.abs(x - px0 - pw / 2) / (pw / 2) + Math.abs(y - py0 - ph / 2) / (ph / 2);
                    if (e > 1.1 + hash(x, y, 4) * 0.4) continue;
                    var brow = Math.floor((y - py0) / 3), bb = (y - py0) % 3 === 2 || (x - px0 + brow * 3) % 6 === 5;
                    b.set(x, y, bb ? R[1] : (hash(x >> 2, brow, 7) > 0.5 ? BR[2] : BR[1]));
                }
            }
            if (r() < 0.7) {
                var cx = x0 + 3 + Math.floor(r() * (w - 6)), cy = y0 + 2 + Math.floor(r() * 6);
                for (var k = 0; k < 7; k++) { b.set(cx, cy, R[0]); cx += r() < 0.5 ? 1 : 0; cy++; if (r() < 0.3) cx--; }
            }
        }
    }

    // Timber framing: posts at the ends and between bays, a beam at each floor, braces
    function timberFrame(b, spec, x0, y0, w, floors, bays) {
        var T = ramp(spec.beamCol || '#4a3428');
        function beam(x, y, ww, hh) { for (var yy = y; yy < y + hh; yy++) for (var xx = x; xx < x + ww; xx++) b.set(xx, yy, (xx === x && ww > 1) || yy === y ? T[2] : T[1]); }
        floors.forEach(function (f) {
            beam(x0, f.y - 2, w, 2);
            bays.forEach(function (bx, i) { if (i) beam(bx - 1, f.y, 2, f.h); });
            beam(x0, f.y, 2, f.h); beam(x0 + w - 2, f.y, 2, f.h);
            if (f.upper) [0, bays.length - 1].forEach(function (i, n) {
                // A pair of braces in the end panels, leaning in towards the middle
                var bx = bays[i], nx = i + 1 < bays.length ? bays[i + 1] : x0 + w;
                var mid = Math.round((bx + nx) / 2), half = 5;
                var gx0 = n === 0 ? bx + 2 : mid + half + 1, gx1 = n === 0 ? mid - half - 1 : nx - 2;
                if (gx1 - gx0 < 2) return;
                for (var t = 0; t < f.h - 1; t++) {
                    var u = t / (f.h - 2), xx = Math.round(n === 0 ? gx0 + u * (gx1 - gx0) : gx1 - u * (gx1 - gx0));
                    b.set(xx, f.y + f.h - 1 - t, T[1]); b.set(xx + (n === 0 ? 1 : -1), f.y + f.h - 1 - t, T[2]);
                }
            });
        });
    }

    /* ------------------------------------------------------------------ *
     * Windows and doors
     * ------------------------------------------------------------------ */
    function windowAt(b, spec, x, y, w, h, opt, r) {
        var F = ramp(spec.trimCol || '#e8e0cc'), lit = opt.lit, G = lit ? GLASS_LIT : GLASS_DARK;
        var arch = opt.style === 'arch', round = opt.style === 'round';
        // Lintel and sill
        if (!round) {
            b.rect(x - 1, y - 2, w + 2, 2, STONE[3]); b.rect(x - 1, y - 1, w + 2, 1, STONE[2]);
            if (arch) { b.rect(x - 1, y - 3, w + 2, 1, STONE[3]); }
            b.rect(x - 1, y + h, w + 2, 1, STONE[4]); b.rect(x - 1, y + h + 1, w + 2, 1, STONE[1]);
            b.rect(x - 1, y + h + 2, w + 2, 1, tone(C(spec.wallCol), 0.7), 0.6);
        }
        // Frame and glass
        for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
            var px = x + xx, py = y + yy;
            if (arch && yy < 2 && (xx < 2 - yy || xx >= w - 2 + yy)) continue;
            var rd = 0;
            if (round) { var dx = xx - (w - 1) / 2, dy = yy - (h - 1) / 2; rd = Math.sqrt(dx * dx + dy * dy); if (rd > w / 2 + 0.2) continue; }
            var edge = round ? rd > w / 2 - 1.2 : xx === 0 || yy === 0 || xx === w - 1 || yy === h - 1 || (arch && yy < 3 && (xx <= 2 - yy || xx >= w - 3 + yy));
            if (edge) { b.set(px, py, xx === 0 || yy === 0 ? F[3] : F[1]); continue; }
            var t = (yy - 1) / Math.max(1, h - 2), c = G[t < 0.25 ? 0 : t < 0.55 ? 1 : t < 0.85 ? 2 : 3];
            if (!lit && (xx + yy) % 7 === 0 && yy < h - 2) c = G[0];        // a reflection streak
            if (lit && hash(xx, yy, opt.seed || 1) > 0.9) c = G[Math.min(3, (t < 0.5 ? 1 : 2))];
            b.set(px, py, c);
        }
        // Mullions: a cross (sash windows), or two uprights for wide ones
        var midX = x + Math.floor(w / 2), midY = y + Math.floor(h * 0.48);
        if (!round) {
            for (var my = y + 1; my < y + h - 1; my++) b.set(midX, my, F[2]);
            if (w >= 11) for (var my2 = y + 1; my2 < y + h - 1; my2++) { b.set(x + Math.floor(w / 4), my2, F[2]); b.set(x + Math.floor(3 * w / 4), my2, F[2]); }
            for (var mx = x + 1; mx < x + w - 1; mx++) b.set(mx, midY, F[2]);
        } else { for (var m2 = x + 1; m2 < x + w - 1; m2++) b.set(m2, midY, F[2]); for (var m3 = y + 1; m3 < y + h - 1; m3++) b.set(midX, m3, F[2]); }
        // Curtains in lit rooms, and a silhouette now and then
        if (lit && !round && opt.curtain) {
            var cc = ramp(opt.curtain);
            for (var cy = y + 1; cy < y + h - 1; cy++) { b.set(x + 1, cy, cy % 2 ? cc[2] : cc[1]); b.set(x + w - 2, cy, cy % 2 ? cc[1] : cc[2]); if (cy < y + 4) { b.set(x + 2, cy, cc[2]); b.set(x + w - 3, cy, cc[2]); } }
        }
        if (lit && opt.plant && !round) { b.set(x + 2, y + h - 3, C('#4b8a3a')); b.set(x + 3, y + h - 4, C('#6cb04a')); b.set(x + 3, y + h - 3, C('#4b8a3a')); b.rect(x + 2, y + h - 2, 3, 1, C('#b06a48')); }
        if (lit) b.glows.push([x + w / 2, y + h / 2, Math.max(w, h) * 2.6]);
        // Shutters
        if (opt.shutters && !round) {
            var S = ramp(opt.shutters);
            [x - 4, x + w + 1].forEach(function (sx) {
                for (var sy = y; sy < y + h; sy++) for (var k = 0; k < 3; k++) b.set(sx + k, sy, (sy - y) % 2 ? S[1] : (k === 0 ? S[3] : S[2]));
                b.rect(sx, y + h, 3, 1, S[0], 0.5);
            });
        }
        // A flower box under the sill
        if (opt.flowers) {
            var BX = ramp(opt.boxCol || '#7a4a30'), fl = [C('#e85a6a'), C('#ffd85a'), C('#f2f2f2'), C('#c86ad8'), C('#ff8a4a')];
            b.rect(x - 1, y + h + 2, w + 2, 2, BX[2]); b.rect(x - 1, y + h + 3, w + 2, 1, BX[1]);
            for (var fx = x - 1; fx < x + w + 1; fx++) {
                b.set(fx, y + h + 1, hash(fx, y, 3) > 0.45 ? C('#4b8a3a') : C('#6cb04a'));
                if (hash(fx, y, 4) > 0.5) b.set(fx, y + h, fl[Math.floor(hash(fx, y, opt.seed || 5) * fl.length)]);
                if (hash(fx, y, 6) > 0.75) b.set(fx, y + h + 2, C('#3a6a2a'));
            }
        }
    }

    function doorAt(b, spec, x, y, w, h, opt) {
        var D = ramp(opt.col || '#5a3a2a'), F = ramp(spec.trimCol || '#e8e0cc');
        // Frame (stone surround), panel door, glass transom, step
        b.rect(x - 2, y - 2, w + 4, h + 2, STONE[2]); b.rect(x - 2, y - 2, w + 4, 1, STONE[3]); b.rect(x - 2, y - 2, 1, h + 2, STONE[3]);
        b.rect(x + w + 1, y - 2, 1, h + 2, STONE[1]);
        if (opt.arch) for (var a = 0; a < 3; a++) { b.clear(x - 2 + a, y - 2 + (2 - a)); }
        b.rect(x - 1, y - 1, w + 2, h + 1, F[1]);
        var ty = y;
        if (h >= 15) {
            for (var tx = x; tx < x + w; tx++) { b.set(tx, y, GLASS_LIT[1]); b.set(tx, y + 1, GLASS_LIT[2]); }
            b.set(x + Math.floor(w / 2), y, F[2]); b.set(x + Math.floor(w / 2), y + 1, F[2]);
            b.rect(x, y + 2, w, 1, F[1]); ty = y + 3;
            b.glows.push([x + w / 2, y + 1, 14]);
        }
        for (var yy = ty; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) {
            var lx = xx - x, ly = yy - ty, c = D[2];
            if (opt.double && lx === Math.floor(w / 2)) c = D[0];
            else if (lx === 0) c = D[1];
            else if ((ly === 2 || ly === (y + h - ty) - 3) && lx > 0 && lx < w - 1) c = D[1];
            else if (ly === 3 && lx > 0 && lx < w - 1) c = D[3];
            else if (opt.glass && ly > 2 && ly < 8 && lx > 1 && lx < w - 2) c = GLASS_LIT[(ly < 5) ? 1 : 2];
            b.set(xx, yy, c);
        }
        if (opt.glass) b.glows.push([x + w / 2, ty + 5, 16]);
        b.set(x + w - 2 - (opt.double ? Math.floor(w / 2) - 1 : 0), ty + Math.floor((y + h - ty) / 2), C('#f2d36b'));
        // Step
        b.rect(x - 3, y + h, w + 6, 2, STONE[3]); b.rect(x - 3, y + h + 1, w + 6, 1, STONE[1]);
        b.rect(x - 3, y + h, w + 6, 1, STONE[4]);
    }

    // A wall lantern (glows at night)
    function lantern(b, x, y, f) {
        b.rect(x, y, 3, 1, IRON[1]); b.set(x + 1, y + 1, IRON[2]);
        b.rect(x, y + 2, 3, 4, IRON[1]); b.set(x + 1, y + 3, f ? C('#fff4c0') : C('#ffd877')); b.set(x + 1, y + 4, C('#ffb84a'));
        b.glows.push([x + 1, y + 3, 26, 1]);
    }

    /* ------------------------------------------------------------------ *
     * Roofs
     * ------------------------------------------------------------------ */
    // Fill a region of roof with the material's pattern. inside(x, y) limits it.
    function roofTexture(b, spec, x0, y0, w, h, inside) {
        var R = ramp(spec.roofCol), mat = spec.roof || 'tile', seed = spec.seed;
        for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) {
            if (inside && !inside(x, y)) continue;
            var ly = y - y0, c = R[2];
            if (mat === 'slate') {
                var row = Math.floor(ly / 4), ry = ly % 4, rx = (x + (row % 2) * 3) % 6;
                var id = hash(Math.floor((x + (row % 2) * 3) / 6), row, seed);
                c = ry === 0 ? R[0] : rx === 0 ? R[1] : (id < 0.2 ? R[1] : id > 0.85 ? R[3] : R[2]);
                if (ry === 1 && rx !== 0) c = tone(c, 1.1);
            } else if (mat === 'metal') {
                var sx = x % 5;
                c = sx === 0 ? R[3] : sx === 1 ? R[4] : sx === 4 ? R[1] : R[2];
                if (ly % 14 === 0) c = R[1];
                if (hash(x, y >> 2, seed) > 0.96) c = tone(C('#a8603a'), 0.9);   // a rust streak
            } else if (mat === 'thatch') {
                var n = hash(x, Math.floor(y / 3), seed), band = ly % 7;
                c = n < 0.3 ? R[1] : n > 0.75 ? R[3] : R[2];
                if (band === 0) c = R[1]; if (band === 1) c = R[3];
            } else if (mat === 'shingle') {
                var srow = Math.floor(ly / 3), sy = ly % 3, sxx = (x + (srow % 2) * 2) % 4;
                c = sy === 0 ? R[0] : sxx === 0 ? R[1] : sy === 1 ? R[3] : R[2];
                if (hash(Math.floor((x + (srow % 2) * 2) / 4), srow, seed) > 0.85 && sy) c = tone(c, 0.86);
            } else {
                // Clay tiles: rows of rounded tiles, each with a lit top and a shadowed lip
                var trow = Math.floor(ly / 4), ty = ly % 4, tx = (x + (trow % 2) * 2) % 4;
                var tid = hash(Math.floor((x + (trow % 2) * 2) / 4), trow, seed);
                c = tid < 0.15 ? R[1] : tid > 0.88 ? R[3] : R[2];
                if (ty === 0) c = R[0];
                else if (ty === 1) c = tone(c, 1.12);
                if (ty === 3 && (tx === 0 || tx === 3)) c = R[1];
                if (tx === 0 && ty === 1) c = R[1];
            }
            // Moss creeping across the lower roof
            if (spec.moss && ty !== 0 && vnoise(x / 4, y / 3, seed + 21) > 0.74 - (ly / h) * 0.12) c = mix(c, MOSS[hash(x, y, 3) > 0.5 ? 2 : 3], 0.65);
            b.set(x, y, c);
        }
        // Light falls on the upper roof; the lower roof is darker
        for (var y2 = y0; y2 < y0 + h; y2++) {
            var k = 1.1 - ((y2 - y0) / Math.max(1, h)) * 0.26;
            if (Math.abs(k - 1) > 0.02) for (var x2 = x0; x2 < x0 + w; x2++) if (!inside || inside(x2, y2)) b.shade(x2, y2, k);
        }
    }

    function chimney(b, spec, x, y, h, f) {
        var B = ramp(spec.chimneyCol || '#9a5a44');
        for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + 6; xx++) {
            var row = Math.floor((yy - y) / 3), brick = (yy - y) % 3 === 2 || (xx - x + row * 2) % 4 === 3;
            b.set(xx, yy, brick ? B[1] : (xx === x ? B[3] : xx === x + 5 ? B[1] : B[2]));
        }
        b.rect(x - 1, y, 8, 2, STONE[3]); b.rect(x - 1, y + 1, 8, 1, STONE[1]);
        b.rect(x + 1, y - 2, 2, 2, C('#8a5a3a')); b.rect(x + 3, y - 2, 2, 2, C('#7a4a2a'));
        if (spec.smoke) {
            var puffs = f ? [[2, -6, 2], [0, -10, 3]] : [[3, -5, 2], [1, -9, 2], [-1, -12, 3]];
            puffs.forEach(function (p, i) { b.rect(x + p[0], y + p[1], p[2] + 1, p[2], C('#e8e8f0'), 0.55 - i * 0.12); });
        }
    }

    function dormer(b, spec, x, y, lit) {
        var W = ramp(spec.wallCol), R = ramp(spec.roofCol), F = ramp(spec.trimCol || '#e8e0cc');
        // Little gabled box sticking out of the roof
        b.rect(x, y + 4, 11, 9, W[2]); b.rect(x, y + 4, 1, 9, W[3]); b.rect(x + 10, y + 4, 1, 9, W[1]);
        for (var k = 0; k < 6; k++) { b.rect(x - 1 + k, y + 4 - k, 13 - k * 2, 1, k === 5 ? R[4] : k % 2 ? R[2] : R[3]); }
        b.rect(x - 1, y + 4, 13, 1, R[0]);
        b.rect(x + 2, y + 6, 7, 6, F[2]);
        b.rect(x + 3, y + 7, 5, 4, lit ? GLASS_LIT[1] : GLASS_DARK[2]); b.rect(x + 3, y + 7, 5, 1, lit ? GLASS_LIT[0] : GLASS_DARK[1]);
        b.set(x + 5, y + 7, F[2]); b.set(x + 5, y + 8, F[2]); b.set(x + 5, y + 9, F[2]); b.set(x + 5, y + 10, F[2]);
        b.rect(x, y + 13, 11, 1, R[0], 0.7);
        if (lit) b.glows.push([x + 5, y + 9, 22]);
    }

    /* ------------------------------------------------------------------ *
     * Signs, awnings and extras
     * ------------------------------------------------------------------ */
    function fasciaSign(b, s, x, y, w) {
        var B = ramp(s.col || '#2a3a4a'), txt = (s.text || '').toUpperCase(); if (s.alien) txt = alienize(txt); var tw = textWidth(txt);
        var h = 9;
        b.rect(x, y, w, h, B[2]); b.rect(x, y, w, 1, B[3]); b.rect(x, y + h - 1, w, 1, B[0]); b.rect(x, y, 1, h, B[3]); b.rect(x + w - 1, y, 1, h, B[1]);
        b.rect(x + 1, y + 1, w - 2, 1, B[1]);
        var tx = x + Math.floor((w - tw) / 2);
        text(b, txt, tx, y + 2, tone(C(s.textCol || '#f2d36b'), 0.6));
        text(b, txt, tx, y + 2, C(s.textCol || '#f2d36b'));
        // Gold edging dots
        b.set(x + 2, y + 4, C(s.textCol || '#f2d36b')); b.set(x + w - 3, y + 4, C(s.textCol || '#f2d36b'));
    }
    // A sign hanging from an iron bracket, with a picture on it
    function hangingSign(b, s, x, y, toLeft) {
        var B = ramp(s.col || '#3a2a20');
        var bx = toLeft ? x - 11 : x;
        b.rect(bx, y, 12, 1, IRON[2]); b.set(toLeft ? x : x, y + 1, IRON[1]);
        b.set(toLeft ? x - 1 : x + 1, y + 1, IRON[1]);
        var sx = toLeft ? x - 11 : x + 2;
        b.set(sx + 1, y + 1, IRON[1]); b.set(sx + 8, y + 1, IRON[1]);
        b.rect(sx, y + 2, 10, 9, B[2]); b.rect(sx, y + 2, 10, 1, B[3]); b.rect(sx, y + 10, 10, 1, B[0]); b.rect(sx + 9, y + 2, 1, 9, B[1]);
        b.rect(sx + 1, y + 3, 8, 7, C(s.bg || '#e8d8a8'));
        icon(b, s.icon, sx + 1, y + 3);
    }
    // 8x7 pictures for hanging signs and stalls
    function icon(b, name, x, y) {
        var P = function (dx, dy, c, w, h) { b.rect(x + dx, y + dy, w || 1, h || 1, C(c)); };
        if (name === 'anvil') { P(1, 2, '#3a3a48', 6, 2); P(0, 2, '#3a3a48'); P(3, 4, '#3a3a48', 2, 1); P(2, 5, '#3a3a48', 4, 1); P(2, 2, '#6a6a7a', 4, 1); P(6, 0, '#ff8a3a'); P(5, 1, '#ffd85a'); }
        else if (name === 'mug') { P(1, 1, '#f2f2e8', 4, 1); P(1, 2, '#e8a838', 4, 4); P(5, 3, '#c88a2a', 2, 1); P(6, 3, '#c88a2a', 1, 2); P(2, 3, '#ffd06a', 1, 2); }
        else if (name === 'cup') { P(1, 3, '#f2f2f2', 5, 3); P(6, 3, '#d8d8d8', 1, 2); P(0, 6, '#c8c8d0', 7, 1); P(2, 0, '#c8c8d0'); P(3, 1, '#c8c8d0'); P(2, 4, '#a85a3a', 3, 1); }
        else if (name === 'loaf') { P(1, 2, '#c8843a', 6, 4); P(2, 1, '#e0a050', 4, 1); P(2, 3, '#e8b868', 1, 1); P(4, 3, '#e8b868'); P(1, 5, '#8a5a2a', 6, 1); }
        else if (name === 'letter') { P(0, 1, '#f2f2e8', 8, 5); P(1, 2, '#c8c8c0'); P(2, 3, '#c8c8c0'); P(3, 4, '#c8c8c0', 2, 1); P(5, 3, '#c8c8c0'); P(6, 2, '#c8c8c0'); P(6, 1, '#e05a4f'); }
        else if (name === 'rocket') { P(3, 0, '#e05a4f', 2, 1); P(3, 1, '#f2f2f2', 2, 4); P(2, 4, '#e05a4f', 1, 2); P(5, 4, '#e05a4f', 1, 2); P(3, 5, '#ffb84a', 2, 1); P(3, 6, '#ffd85a', 2, 1); P(3, 2, '#5aa8d8'); }
        else if (name === 'fish') { P(1, 2, '#8ab0c8', 5, 3); P(0, 3, '#8ab0c8'); P(6, 1, '#6a90a8'); P(6, 5, '#6a90a8'); P(6, 3, '#6a90a8'); P(2, 2, '#1a1c2c'); P(2, 4, '#c8e0f0', 3, 1); }
        else if (name === 'book') { P(1, 1, '#4a6aa8', 6, 5); P(1, 1, '#6a8ac8', 6, 1); P(1, 6, '#f2f2e8', 6, 1); P(4, 1, '#2a4a88', 1, 5); }
        else if (name === 'star') { P(3, 0, '#f2c14e', 2, 6); P(1, 2, '#f2c14e', 6, 2); P(2, 4, '#f2c14e'); P(5, 4, '#f2c14e'); P(3, 2, '#ffe88a', 2, 2); }
        else if (name === 'veg') { P(0, 3, '#e05a4f', 2, 2); P(2, 2, '#6cb04a', 3, 3); P(5, 3, '#ff8a3a', 3, 2); P(2, 1, '#8ad06a'); P(6, 2, '#4b8a3a'); }
        else if (name === 'key') { P(0, 2, '#f2c14e', 3, 3); P(1, 3, '#e8d8a8'); P(3, 3, '#f2c14e', 5, 1); P(6, 4, '#f2c14e'); P(4, 4, '#f2c14e'); }
    }
    // A vertical sign board running down the facade (the Chef RPG look)
    function verticalSign(b, s, x, y, h) {
        var B = ramp(s.col || '#2a3a4a'), txt = (s.text || '').toUpperCase();
        b.rect(x, y, 7, h, B[2]); b.rect(x, y, 1, h, B[3]); b.rect(x + 6, y, 1, h, B[0]); b.rect(x, y, 7, 1, B[3]); b.rect(x, y + h - 1, 7, 1, B[0]);
        b.rect(x - 1, y + 2, 1, 2, IRON[1]); b.rect(x - 1, y + h - 4, 1, 2, IRON[1]);
        var ty = y + 2;
        for (var i = 0; i < txt.length && ty + 5 < y + h; i++) {
            var one = s.alien ? alienize(txt[i]) : txt[i], gw = textWidth(one);
            text(b, one, x + Math.floor((7 - gw) / 2), ty, C(s.textCol || '#f2d36b'));
            ty += 6;
        }
    }
    function awning(b, a, x, y, w) {
        var A = ramp(a.col || '#c8483a'), S2 = ramp(a.stripe || '#f2ead8'), h = a.h || 7;
        for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
            var stripe = Math.floor(xx / 3) % 2, c = stripe ? S2[2] : A[2];
            var t = yy / h;
            if (t > 0.7) c = tone(c, 0.86); else if (t < 0.2) c = tone(c, 1.1);
            b.set(x + xx, y + yy, c);
        }
        b.rect(x, y, w, 1, A[0]);
        // Scalloped edge
        for (var sx = 0; sx < w; sx++) {
            var sc = sx % 3 === 1;
            b.set(x + sx, y + h, sc ? (Math.floor(sx / 3) % 2 ? S2[1] : A[1]) : A[0]);
            if (sc) b.set(x + sx, y + h + 1, Math.floor(sx / 3) % 2 ? S2[1] : A[1]);
        }
        // Its shadow on the wall below
        for (var sx2 = 0; sx2 < w; sx2++) { b.shade(x + sx2, y + h + 2, 0.7); b.shade(x + sx2, y + h + 3, 0.82); }
        b.rect(x, y, 1, h + 1, A[0]); b.rect(x + w - 1, y, 1, h + 1, A[0]);
    }
    function drainpipe(b, x, y0, y1) {
        var P = ramp('#6a7080');
        for (var y = y0; y < y1; y++) { b.set(x, y, P[3]); b.set(x + 1, y, P[1]); }
        for (var yb = y0 + 4; yb < y1; yb += 9) { b.rect(x - 1, yb, 4, 1, P[0]); }
        b.rect(x - 1, y0, 4, 2, P[2]); b.rect(x - 1, y1 - 2, 4, 2, P[1]);
    }
    function acUnit(b, x, y) {
        var A = ramp('#c8ccd4');
        b.rect(x, y, 11, 8, A[2]); b.rect(x, y, 11, 1, A[4]); b.rect(x, y + 7, 11, 1, A[0]); b.rect(x + 10, y, 1, 8, A[1]);
        for (var k = 0; k < 5; k++) b.rect(x + 1, y + 2 + k, 5, 1, k % 2 ? A[1] : A[3]);
        b.rect(x + 7, y + 2, 3, 3, A[1]); b.set(x + 8, y + 3, A[0]);
        b.rect(x + 1, y + 8, 2, 2, A[0]); b.rect(x + 8, y + 8, 2, 2, A[0]);
    }
    function dish(b, x, y) {
        var D = ramp('#d8dce6');
        b.rect(x + 2, y, 5, 1, D[3]); b.rect(x + 1, y + 1, 7, 1, D[2]); b.rect(x, y + 2, 9, 2, D[2]); b.rect(x + 1, y + 4, 7, 1, D[1]); b.rect(x + 2, y + 5, 5, 1, D[0]);
        b.set(x + 4, y + 2, D[0]); b.set(x + 6, y - 1, IRON[2]); b.set(x + 5, y, IRON[2]);
        b.rect(x + 4, y + 6, 1, 3, IRON[2]); b.rect(x + 2, y + 9, 5, 1, IRON[1]);
    }
    function ivy(b, x, y0, y1, w, seed) {
        var L = ramp('#4b7a3a');
        for (var y = y0; y < y1; y++) for (var xx = 0; xx < w; xx++) {
            var t = (y1 - y) / (y1 - y0), n = vnoise((x + xx) / 3, y / 3, seed);
            if (n > 0.32 + t * 0.55 + (xx / w) * 0.25) b.set(x + xx, y, n > 0.75 ? L[3] : n > 0.55 ? L[2] : L[1]);
        }
    }
    function balcony(b, x, y, w, seed) {
        b.rect(x - 1, y + 7, w + 2, 2, STONE[3]); b.rect(x - 1, y + 8, w + 2, 1, STONE[1]); b.rect(x - 1, y + 9, w + 2, 1, tone(STONE[1], 0.7), 0.6);
        b.rect(x - 1, y, w + 2, 1, IRON[2]);
        for (var xx = x - 1; xx < x + w + 1; xx += 2) b.rect(xx, y + 1, 1, 6, IRON[1]);
        b.rect(x - 1, y + 4, w + 2, 1, IRON[0]);
        // Pots
        var fl = ['#e85a6a', '#f2f2f2', '#ffd85a'];
        [x + 1, x + w - 4].forEach(function (px, i) { b.rect(px, y + 4, 3, 3, C('#b06a48')); b.rect(px - 1, y + 1, 5, 3, C('#4b8a3a')); b.set(px, y + 1, C(fl[(seed + i) % 3])); b.set(px + 2, y + 2, C(fl[(seed + i + 1) % 3])); });
    }
    function clockFace(b, x, y) {
        var r = 6;
        for (var yy = -r; yy <= r; yy++) for (var xx = -r; xx <= r; xx++) {
            var d = Math.sqrt(xx * xx + yy * yy);
            if (d > r + 0.4) continue;
            b.set(x + xx, y + yy, d > r - 1 ? C('#c8a040') : d > r - 1.8 ? C('#3a3448') : C('#f2ecd8'));
        }
        b.rect(x, y - 4, 1, 4, C('#2a2438')); b.rect(x, y, 3, 1, C('#2a2438')); b.set(x, y, C('#c8a040'));
        [[0, -5], [5, 0], [0, 5], [-5, 0]].forEach(function (p) { b.set(x + p[0], y + p[1], C('#3a3448')); });
    }

    /* ------------------------------------------------------------------ *
     * A building
     *  spec: { w (tiles), h (footprint rows), storeys, wall, wallCol, trimCol, roof, roofCol,
     *          roofStyle ('gable' | 'front' | 'mansard' | 'flat'), win ('sash' | 'arch' | 'tall'),
     *          lit (0-1), door: { at (bay index), col, double, glass }, shop: { goods },
     *          sign: { text, col, textCol }, hang: { icon }, vsign: { text }, awning: { col, stripe },
     *          chimneys, dormers, smoke, shutters, flowers, ivy, pipe, ac, dish, balcony, clock,
     *          cupola, passage: [from, to] (tile columns of an archway), joinL, joinR, seed }
     * ------------------------------------------------------------------ */
    function paintBuilding(spec, frame) {
        var W = spec.w * 16, H = (spec.h + 1) * 16 + (spec.extraTop || 0) + (spec.roofExtra === undefined ? 8 : spec.roofExtra);
        var b = new Buf(W, H), r = rng(spec.seed * 7 + 1);
        var plinth = 3, storeys = spec.storeys || 2;
        var floorH = spec.floorH || [spec.shop || spec.groundH ? 26 : 24, 22, 22];
        var wx0 = spec.joinL ? 0 : 2, wx1 = W - (spec.joinR ? 0 : 2), ww = wx1 - wx0;
        var floors = [], yb = H - plinth;
        for (var s = 0; s < storeys; s++) { var fh = floorH[Math.min(s, floorH.length - 1)]; floors.push({ y: yb - fh, h: fh, upper: s > 0, idx: s }); yb -= fh + (s < storeys - 1 ? 2 : 0); }
        var wallTop = yb, style = spec.roofStyle || 'gable';
        var roofTop = spec.extraTop ? spec.extraTop - 2 : 2;
        if (style === 'flat') roofTop = Math.max(roofTop, wallTop - 10);

        // Bays (window columns): roughly one per 16-20 px of wall
        var nb = spec.bays || Math.max(1, Math.round(ww / 18)), bays = [];
        for (var k = 0; k < nb; k++) bays.push(wx0 + Math.round(ww * k / nb));
        function bayMid(i) { var a = bays[i], z = i + 1 < nb ? bays[i + 1] : wx1; return Math.round((a + z) / 2); }
        var passage = spec.passage ? [spec.passage[0] * 16, (spec.passage[1] + 1) * 16] : null;

        /* Walls */
        wallTexture(b, spec, wx0, wallTop, ww, H - wallTop - plinth, r);
        if (spec.wall === 'timber') timberFrame(b, spec, wx0, wallTop, ww, floors.filter(function (f) { return f.upper || spec.timberGround; }), bays);
        // Floor bands (string courses) between storeys
        floors.forEach(function (f) {
            if (!f.upper) return;
            var T = ramp(spec.bandCol || spec.trimCol || '#d8ccb0');
            if (spec.wall !== 'timber') { b.rect(wx0, f.y + f.h, ww, 1, T[3]); b.rect(wx0, f.y + f.h + 1, ww, 1, T[1]); }
        });
        // Plinth
        for (var px = wx0; px < wx1; px++) for (var py = H - plinth; py < H; py++) b.set(px, py, py === H - plinth ? STONE[3] : (px + (py % 2) * 3) % 7 === 0 ? STONE[0] : STONE[1]);
        // Shadow under the eaves, and grime rising from the ground
        for (var sy = 0; sy < 5; sy++) for (var sx2 = wx0; sx2 < wx1; sx2++) b.shade(sx2, wallTop + sy, 0.62 + sy * 0.08);
        for (var gy = 0; gy < 6; gy++) for (var gx = wx0; gx < wx1; gx++) if (hash(gx, gy, spec.seed) > gy * 0.15) b.shade(gx, H - plinth - 1 - gy, 0.9 + gy * 0.015);
        // Ends of a detached building: a lit left corner, a shaded right corner
        if (!spec.joinL) for (var ly = wallTop; ly < H; ly++) b.shade(wx0, ly, 1.14);
        if (!spec.joinR) for (var ry = wallTop; ry < H; ry++) { b.shade(wx1 - 1, ry, 0.72); b.shade(wx1 - 2, ry, 0.86); }

        /* Ground floor: door, shop front or windows */
        var g = floors[0], doorBay = spec.door && spec.door.at !== undefined ? spec.door.at : Math.floor(nb / 2);
        if (spec.door === false) doorBay = -1;
        var litP = spec.lit === undefined ? 0.5 : spec.lit;
        var curtains = ['#c84a4a', '#4a7ac8', '#d8b04a', '#7ab04a', '#c87ab0', '#e8e0d0'];
        function winOpt(seedK) {
            var rr = hash(seedK, spec.seed, 31);
            return { lit: rr < litP, curtain: hash(seedK, spec.seed, 32) < 0.6 ? curtains[Math.floor(hash(seedK, spec.seed, 33) * curtains.length)] : null,
                plant: hash(seedK, spec.seed, 34) > 0.7, shutters: spec.shutters, flowers: spec.flowers && hash(seedK, spec.seed, 35) < 0.8, style: spec.win === 'arch' || spec.win === 'round' ? spec.win : null, seed: seedK, boxCol: spec.boxCol };
        }
        if (spec.shop) {
            // A shop front: big display windows either side of the door, a fascia sign over them
            var sfx = wx0 + 3, sfw = ww - 6, sfy = g.y + 10, sfh = g.h - 12;
            var Fr = ramp(spec.shop.frame || spec.trimCol || '#3a4a5a');
            b.rect(sfx - 1, sfy - 1, sfw + 2, sfh + 2, Fr[1]); b.rect(sfx - 1, sfy - 1, sfw + 2, 1, Fr[3]);
            var dmid = bayMid(Math.max(0, doorBay)), dw = 9;
            for (var yy = sfy; yy < sfy + sfh; yy++) for (var xx = sfx; xx < sfx + sfw; xx++) {
                if (Math.abs(xx - dmid) < dw / 2 + 1) continue;
                var t = (yy - sfy) / sfh;
                b.set(xx, yy, GLASS_LIT[t < 0.3 ? 0 : t < 0.7 ? 1 : 2]);
            }
            // Goods on display
            goods(b, spec.shop.goods || 'jars', sfx, sfy, sfw, sfh, dmid, dw, spec.seed);
            for (var mx = sfx; mx < sfx + sfw; mx += 8) if (Math.abs(mx - dmid) > dw / 2 + 1) for (var my = sfy; my < sfy + sfh; my++) b.set(mx, my, Fr[2]);
            b.rect(sfx - 1, sfy + sfh, sfw + 2, 2, Fr[1]); b.rect(sfx - 1, sfy + sfh, sfw + 2, 1, Fr[3]);
            b.glows.push([sfx + sfw * 0.25, sfy + sfh / 2, 40]); b.glows.push([sfx + sfw * 0.75, sfy + sfh / 2, 40]);
            doorAt(b, spec, dmid - Math.floor(dw / 2), g.y + g.h - 17, dw, 17, { col: spec.door && spec.door.col || '#3a5a4a', glass: true });
            if (spec.sign) fasciaSign(b, spec.sign, sfx - 1, g.y + 1, sfw + 2);
        } else {
            for (var i = 0; i < nb; i++) {
                var mid = bayMid(i);
                if (passage && mid >= passage[0] - 4 && mid < passage[1] + 4) continue;
                if (i === doorBay) {
                    var dW = spec.door && spec.door.double ? 12 : 8, dH = Math.min(18, g.h - 4);
                    doorAt(b, spec, mid - Math.floor(dW / 2), g.y + g.h - dH, dW, dH, { col: spec.door && spec.door.col, double: spec.door && spec.door.double, glass: spec.door && spec.door.glass, arch: spec.win === 'arch' });
                    if (spec.lantern !== false && mid + Math.floor(dW / 2) + 6 < wx1) lantern(b, mid + Math.floor(dW / 2) + 3, g.y + g.h - dH + 2, frame);
                } else {
                    var wwid = spec.win === 'tall' ? 8 : spec.win === 'round' ? 10 : 9, wh = spec.win === 'tall' ? 14 : spec.win === 'round' ? 10 : 11;
                    windowAt(b, spec, mid - Math.floor(wwid / 2), g.y + g.h - wh - 7, wwid, wh, winOpt(i));
                }
            }
            if (spec.sign) {
                var sw = Math.min(ww - 8, textWidth(spec.sign.alien ? alienize(spec.sign.text.toUpperCase()) : spec.sign.text.toUpperCase()) + 8);
                fasciaSign(b, spec.sign, Math.round((wx0 + wx1 - sw) / 2), g.y + 1, sw);
            }
        }
        /* Upper floors */
        floors.forEach(function (f) {
            if (!f.upper) return;
            for (var i = 0; i < nb; i++) {
                var mid = bayMid(i), wwid = spec.win === 'tall' ? 8 : spec.win === 'round' ? 10 : 9, wh = spec.win === 'tall' ? 14 : spec.win === 'round' ? 10 : 11;
                if (spec.clock && i === Math.floor(nb / 2) && f.idx === storeys - 1) { clockFace(b, mid, f.y + 10); continue; }
                var uo = winOpt(i + f.idx * 17); if (spec.upperWin) uo.style = spec.upperWin;
                windowAt(b, spec, mid - Math.floor(wwid / 2), f.y + 5, wwid, wh, uo);
                if (spec.balcony && f.idx === 1 && i === (spec.balcony.at !== undefined ? spec.balcony.at : nb - 1)) balcony(b, mid - 7, f.y + f.h - 12, 14, spec.seed);
            }
        });
        /* Archway through the building */
        if (passage) {
            var ax0 = passage[0] + 1, ax1 = passage[1] - 1, ah = Math.min(g.h + 2, 26), aTop = H - ah;
            for (var ay = aTop - 3; ay < H; ay++) for (var axx = ax0 - 3; axx < ax1 + 3; axx++) {
                var inner = axx >= ax0 && axx < ax1, rr2 = (ax1 - ax0) / 2, cxa = (ax0 + ax1) / 2;
                var archY = aTop + rr2 * 0.55 - Math.sqrt(Math.max(0, rr2 * rr2 - Math.pow(axx + 0.5 - cxa, 2))) * 0.55;
                if (inner && ay >= archY) {
                    // Looking through: a dark tunnel, lighter towards the far end
                    var depth = (ay - archY) / (H - archY);
                    b.set(axx, ay, mix(C('#1e1a2e'), C('#5a5268'), Math.max(0, depth * 0.8 - 0.2)));
                } else if (ay >= archY - 3 && ay < H && (axx < ax0 || axx >= ax1 || ay < archY)) {
                    if (axx >= ax0 - 3 && axx < ax1 + 3 && ay >= archY - 3) b.set(axx, ay, ((axx + ay) % 4 === 0) ? STONE[1] : (ay < archY ? STONE[3] : STONE[2]));
                }
            }
            for (var axk = ax0; axk < ax1; axk++) b.rect(axk, H - 1, 1, 1, C('#8a8274'));
        }

        /* Wall extras */
        if (spec.pipe !== undefined) drainpipe(b, spec.pipe === 'left' ? wx0 + 1 : wx1 - 4, wallTop + 1, H - 1);
        if (spec.ac) acUnit(b, spec.ac === 'left' ? wx0 + 3 : wx1 - 15, floors[Math.min(1, storeys - 1)].y + 4);
        if (spec.ivy) ivy(b, spec.ivy === 'right' ? wx1 - 14 : wx0, wallTop + 6, H - plinth, 14, spec.seed);
        if (spec.hang) hangingSign(b, spec.hang, spec.hang.side === 'left' ? wx0 + 2 : wx1 - 3, floors[0].y + 2, spec.hang.side !== 'left');
        if (spec.vsign) verticalSign(b, spec.vsign, spec.vsign.side === 'left' ? wx0 + 1 : wx1 - 9, wallTop + 4, Math.min(H - wallTop - 14, 6 * spec.vsign.text.length + 4));
        if (spec.awning) awning(b, spec.awning, wx0 + 1, floors[0].y + (spec.shop ? 0 : 1) + (spec.sign && spec.shop ? 9 : 0), ww - 2);
        if (spec.portico) portico(b, spec, bayMid(doorBay), floors[0], H);
        if (spec.sculpture) sculpture(b, spec.sculpture, spec.sculptureAt !== undefined ? Math.round(spec.sculptureAt * W) : Math.round(W / 2), floors[0].y - 3, frame);

        /* Roof */
        var R = ramp(spec.roofCol), eaveY = wallTop - 1;
        if (style === 'flat') {
            // A parapet and cornice; on top, the flat roof with its clutter
            var C2 = ramp(spec.trimCol || '#d8ccb0');
            for (var fy = roofTop; fy < eaveY - 3; fy++) for (var fx = wx0; fx < wx1; fx++) b.set(fx, fy, hash(fx, fy, spec.seed) > 0.85 ? R[1] : (fy - roofTop) % 6 === 0 ? R[1] : R[2]);
            b.rect(wx0, roofTop, ww, 2, C2[3]); b.rect(wx0, roofTop + 2, ww, 1, C2[1]);
            b.rect(wx0 - (spec.joinL ? 0 : 1), eaveY - 3, ww + (spec.joinL ? 0 : 1) + (spec.joinR ? 0 : 1), 4, C2[2]); b.rect(wx0, eaveY - 3, ww, 1, C2[4]); b.rect(wx0, eaveY, ww, 1, C2[0]);
            if (spec.roofAc !== false) acUnit(b, wx0 + 6 + Math.floor(r() * Math.max(1, ww - 30)), roofTop + 2);
        } else {
            var x0r = 0, x1r = W, rTop = roofTop;
            var inside = null;
            if (style === 'front') {
                // Gable end facing the street: roof surfaces either side of a tall triangle of wall
                roofTexture(b, spec, x0r, rTop, W, eaveY - rTop + 1, null);
                var apexX = W / 2, baseY = eaveY + 1, apexY = rTop + 2, half = ww / 2 - 1;
                for (var ty = apexY; ty <= baseY; ty++) {
                    var span = (ty - apexY) / (baseY - apexY) * half;
                    for (var tx = Math.ceil(apexX - span); tx < apexX + span; tx++) b.set(tx, ty, ramp(spec.wallCol)[(tx < apexX) ? 2 : 2]);
                }
                wallTexture(b, spec, wx0, apexY, ww, baseY - apexY, rng(spec.seed + 9));
                // clip the texture back to the triangle, re-laying roof outside it
                for (var ty2 = apexY; ty2 <= baseY; ty2++) {
                    var span2 = (ty2 - apexY) / (baseY - apexY) * half;
                    for (var tx2 = wx0; tx2 < wx1; tx2++) if (tx2 < apexX - span2 - 0.5 || tx2 >= apexX + span2 + 0.5) b.clear(tx2, ty2);
                }
                roofTexture(b, spec, x0r, rTop, W, eaveY - rTop + 1, function (x, y) { return !b.opaque(x, y); });
                // Barge boards along the gable
                var T = ramp(spec.trimCol || '#e8e0cc');
                for (var ty3 = apexY - 1; ty3 <= baseY; ty3++) {
                    var span3 = (ty3 - apexY + 1) / (baseY - apexY + 1) * (half + 2);
                    b.set(Math.round(apexX - span3) - 1, ty3, T[3]); b.set(Math.round(apexX - span3), ty3, T[2]);
                    b.set(Math.round(apexX + span3), ty3, T[1]); b.set(Math.round(apexX + span3) - 1, ty3, T[2]);
                }
                // A window in the gable
                windowAt(b, spec, Math.round(apexX) - 4, apexY + Math.round((baseY - apexY) * 0.42), 9, 9, { lit: hash(5, spec.seed, 1) < litP, style: spec.gableWin || 'round', seed: 99 });
                b.rect(wx0, eaveY - 1, ww, 1, R[0]);
                for (var shy = 0; shy < 3; shy++) for (var shx = Math.round(apexX - half); shx < apexX + half; shx++) b.shade(shx, baseY + 1 + shy, 0.75 + shy * 0.08);
            } else if (style === 'dome') {
                // A round dome (Ool-Kanar): scaled like a shell, lit from the top left, with an ornament on top
                var dcx = W / 2, drx = W / 2 - 0.5, dry = eaveY - rTop + 2;
                var inDome = function (x, y) { var dx = (x + 0.5 - dcx) / drx, dy = (y + 0.5 - (eaveY + 1)) / dry; return dy <= 0 && dx * dx + dy * dy <= 1; };
                roofTexture(b, spec, 0, rTop - 2, W, eaveY - rTop + 3, inDome);
                for (var dy0 = rTop - 2; dy0 <= eaveY; dy0++) for (var dx0 = 0; dx0 < W; dx0++) {
                    if (!inDome(dx0, dy0)) continue;
                    var ux = (dx0 + 0.5 - dcx) / drx, uy = (dy0 + 0.5 - (eaveY + 1)) / dry, uz = Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy));
                    var lit = -ux * 0.45 - uy * 0.35 + uz * 0.5;
                    b.shade(dx0, dy0, 0.72 + lit * 0.42);
                    if (ux * ux + uy * uy > 0.9) b.shade(dx0, dy0, 0.8);
                }
                // Ribs
                [-0.5, 0, 0.5].forEach(function (f) { for (var ry2 = rTop; ry2 <= eaveY; ry2++) { var t2 = (eaveY + 1 - ry2) / dry, rx2 = Math.round(dcx + f * drx * Math.sqrt(Math.max(0, 1 - t2 * t2))); if (inDome(rx2, ry2)) b.set(rx2, ry2, tone(R[2], f < 0 ? 1.2 : f > 0 ? 0.8 : 1.05)); } });
                var orn = ramp(spec.ornCol || '#f2c14e');
                b.rect(Math.round(dcx) - 1, rTop - 6, 3, 4, orn[2]); b.set(Math.round(dcx) - 1, rTop - 6, orn[4]); b.set(Math.round(dcx), rTop - 8, orn[3]); b.set(Math.round(dcx), rTop - 7, orn[2]);
                b.rect(0, eaveY - 1, W, 1, R[0]);
            } else {
                // Side gable (ridge along the street) or mansard
                var mans = style === 'mansard';
                roofTexture(b, spec, x0r, rTop + 2, W, eaveY - rTop - 1, null);
                // Ridge cap
                var Rr = ramp(spec.ridgeCol || spec.roofCol);
                b.rect(x0r, rTop, W, 2, Rr[3]); b.rect(x0r, rTop, W, 1, Rr[4]); b.rect(x0r, rTop + 2, W, 1, Rr[0]);
                for (var rx = 2; rx < W; rx += 6) b.set(rx, rTop + 1, Rr[1]);
                if (mans) {
                    // A steeper lower slope, with a moulding between
                    var my2 = rTop + Math.round((eaveY - rTop) * 0.4);
                    b.rect(x0r, my2, W, 1, ramp(spec.trimCol || '#e8e0cc')[3]); b.rect(x0r, my2 + 1, W, 1, R[0]);
                    for (var my3 = my2 + 2; my3 < eaveY; my3++) for (var mx3 = x0r; mx3 < x1r; mx3++) b.shade(mx3, my3, 0.9);
                }
                // Free-standing ends are hipped: the end of the roof slopes away, lit on the left, shaded on the right
                var rh = eaveY - rTop, hipW = spec.hip === false ? 0 : Math.min(Math.round(W * 0.22), Math.round(rh * 0.7));
                [[!spec.joinL, 1], [!spec.joinR, -1]].forEach(function (end) {
                    if (!end[0]) return;
                    for (var hy = rTop; hy < eaveY; hy++) {
                        var inset = Math.round((eaveY - hy) / rh * hipW);
                        for (var hx = 0; hx < inset; hx++) {
                            var xx = end[1] > 0 ? hx : W - 1 - hx;
                            if (hy < rTop + 3 && hx < inset - 1) { b.clear(xx, hy); continue; }
                            b.shade(xx, hy, end[1] > 0 ? 1.12 : 0.7);
                        }
                        var lx = end[1] > 0 ? inset : W - 1 - inset;
                        b.set(lx, hy, end[1] > 0 ? R[4] : R[0]);
                        if (end[1] > 0) b.set(lx + 1, hy, R[1]); else b.set(lx - 1, hy, R[3]);
                    }
                    if (!hipW) for (var e1 = rTop; e1 < eaveY; e1++) { b.set(end[1] > 0 ? 0 : W - 1, e1, R[0]); b.set(end[1] > 0 ? 1 : W - 2, e1, R[1]); }
                });
            }
            // Eaves: a fascia board and gutter
            var Tr = ramp(spec.trimCol || '#e8e0cc');
            b.rect(0, eaveY - 1, W, 1, R[0]); b.rect(0, eaveY, W, 1, Tr[3]); b.rect(0, eaveY + 1, W, 1, Tr[1]); b.rect(0, eaveY + 2, W, 1, Tr[0]);
            if (!spec.joinL) { b.clear(0, eaveY + 1); }
            if (!spec.joinR) { b.clear(W - 1, eaveY + 1); }
        }
        // Rooftop features
        var chim = spec.chimneys || 0;
        for (var c = 0; c < chim; c++) {
            var cxp = chim === 1 ? (spec.chimneyAt !== undefined ? spec.chimneyAt * W : W * 0.78) : (c === 0 ? W * 0.16 : W * 0.8);
            chimney(b, spec, Math.round(cxp) - 3, roofTop - 2 + (style === 'flat' ? 0 : 0), Math.min(10, wallTop - roofTop - 4), frame && c === 0);
        }
        if (spec.dormers && style !== 'flat' && style !== 'front') {
            for (var dd = 0; dd < spec.dormers; dd++) {
                var dxp = Math.round(W * (dd + 1) / (spec.dormers + 1)) - 5;
                dormer(b, spec, dxp, Math.max(roofTop + 3, eaveY - 17), hash(dd, spec.seed, 41) < litP);
            }
        }
        if (spec.dish) dish(b, spec.dish === 'left' ? 6 : W - 16, roofTop + 4);
        if (spec.cupola) cupola(b, spec, Math.round(W / 2), roofTop, frame);
        if (spec.eye) bigEye(b, Math.round(W / 2), Math.round((roofTop + wallTop) / 2) + 2, frame);

        b.outline(0.36);
        // A soft ambient line where the walls meet the ground
        for (var bx = wx0; bx < wx1; bx++) b.shade(bx, H - 1, 0.7);
        return b.canvas();
    }

    // A columned porch with a pediment over the door (the hall)
    function portico(b, spec, cx, g, H) {
        var S = STONE, T = ramp(spec.trimCol || '#f2ead8'), w = spec.portico.w || 34, x0 = cx - Math.floor(w / 2), top = g.y - 4;
        // Pediment
        for (var k = 0; k < 7; k++) b.rect(x0 + k * 2 + 1, top - k, w - k * 4 - 2, 1, k === 6 ? T[4] : T[k % 2 ? 2 : 3]);
        for (var k2 = 0; k2 < 7; k2++) { b.set(x0 + k2 * 2, top - k2, T[4]); b.set(x0 + w - 1 - k2 * 2, top - k2, T[1]); }
        b.rect(x0 + 10, top - 3, w - 20, 3, ramp(spec.wallCol)[1]);
        b.rect(x0 - 1, top + 1, w + 2, 3, T[3]); b.rect(x0 - 1, top + 1, w + 2, 1, T[4]); b.rect(x0 - 1, top + 3, w + 2, 1, T[0]);
        // Columns, with shadow behind
        var n = spec.portico.columns || 4;
        for (var c = 0; c < n; c++) {
            var cx2 = x0 + 2 + Math.round(c * (w - 6) / (n - 1));
            if (Math.abs(cx2 - cx) < 7 && n > 2 && c > 0 && c < n - 1) continue;
            for (var y = top + 4; y < H - 3; y++) { b.set(cx2, y, T[4]); b.set(cx2 + 1, y, T[3]); b.set(cx2 + 2, y, T[2]); b.set(cx2 + 3, y, T[1]); b.shade(cx2 + 4, y, 0.72); }
            b.rect(cx2 - 1, top + 4, 6, 2, T[3]); b.rect(cx2 - 1, H - 5, 6, 2, T[2]);
        }
        // Wide steps
        b.rect(x0 - 2, H - 3, w + 4, 1, S[4]); b.rect(x0 - 2, H - 2, w + 4, 1, S[2]); b.rect(x0 - 4, H - 1, w + 8, 1, S[1]);
    }
    // A big painted sign-sculpture over a shop (a teapot, a loaf, a rocket, an anvil)
    function sculpture(b, kind, cx, by, f) {
        function P(x, y, w, h, c) { b.rect(cx + x, by + y, w, h, C(c)); }
        if (kind === 'teapot') {
            for (var y = -12; y <= 0; y++) for (var x = -9; x <= 9; x++) { var d = (x * x) / 81 + Math.pow((y + 6) / 6.5, 2); if (d <= 1) b.set(cx + x, by + y, x < -3 ? C('#f2f2f2') : x < 4 ? C('#d8dce8') : C('#a8acc0')); }
            P(-2, -15, 4, 3, '#a8acc0'); P(-1, -16, 2, 1, '#e05a4f'); P(9, -9, 4, 2, '#a8acc0'); P(12, -11, 2, 3, '#a8acc0'); P(-13, -9, 4, 5, '#a8acc0'); P(-12, -8, 2, 3, '#d8dce8');
            P(-6, -7, 12, 2, '#5a8ac8'); P(-4, -9, 2, 2, '#e05a4f'); P(2, -9, 2, 2, '#e05a4f');
            if (f) { P(13, -15, 2, 2, '#ffffff'); P(14, -18, 2, 2, '#e8e8f0'); } else { P(14, -14, 2, 2, '#ffffff'); P(13, -17, 3, 2, '#e8e8f0'); }
        } else if (kind === 'loaf') {
            for (var y2 = -10; y2 <= 0; y2++) for (var x2 = -12; x2 <= 12; x2++) { var d2 = (x2 * x2) / 144 + Math.pow((y2 + 4) / 6.5, 2); if (d2 <= 1) b.set(cx + x2, by + y2, y2 < -6 ? C('#e8b868') : y2 < -2 ? C('#d0944a') : C('#a86a30')); }
            [-7, -2, 3, 8].forEach(function (x) { P(x, -8, 1, 3, '#f8e0a8'); P(x + 1, -7, 1, 2, '#f8e0a8'); });
        } else if (kind === 'rocket') {
            P(-2, -22, 4, 2, '#e05a4f'); P(-3, -20, 6, 14, '#f2f2f2'); P(-3, -20, 2, 14, '#ffffff'); P(2, -20, 1, 14, '#c8ccd8'); P(-1, -16, 2, 2, '#5aa8d8');
            P(-6, -9, 3, 5, '#e05a4f'); P(3, -9, 3, 5, '#e05a4f'); P(-2, -6, 4, 2, '#8a8aa0');
            P(-2, -4, 4, 2, f ? '#ffd85a' : '#ff9a3a'); P(-1, -2, 2, 2, f ? '#ff9a3a' : '#ffd85a');
            b.glows.push([cx, by - 2, 20]);
        } else if (kind === 'anvil') {
            P(-10, -9, 20, 4, '#4a4a58'); P(-10, -9, 20, 1, '#8a8a9a'); P(-14, -8, 4, 2, '#4a4a58'); P(-5, -5, 10, 3, '#3a3a48'); P(-7, -2, 14, 2, '#2a2a38');
        }
    }

    // The Great Eye: a huge carved eye, its pupil glowing
    function bigEye(b, cx, cy, f) {
        var G = ramp('#f2c14e');
        for (var y = -7; y <= 7; y++) for (var x = -14; x <= 14; x++) {
            var lens = Math.abs(y) <= 7 * (1 - Math.pow(x / 14.5, 2));
            if (!lens) continue;
            var edge = Math.abs(y) > 7 * (1 - Math.pow(x / 14.5, 2)) - 1.3;
            var d = Math.sqrt(x * x + y * y);
            b.set(cx + x, cy + y, edge ? G[1] : d < 2 ? C('#fff8e0') : d < 4.5 ? C(f ? '#5af0c8' : '#3ad8b0') : d < 6 ? C('#1a6a5a') : C('#f2ecd8'));
        }
        b.set(cx - 1, cy - 2, C('#ffffff'));
        b.glows.push([cx, cy, 60, 1]);
    }

    // A little bell tower on the ridge (the hall)
    function cupola(b, spec, cx, top, f) {
        var W2 = ramp(spec.trimCol || '#e8e0cc'), R = ramp(spec.cupolaCol || '#4a7a6a');
        var y = top - 14;
        if (y < 0) y = 0;
        // Spire
        for (var k = 0; k < 7; k++) b.rect(cx - k, y + k, k * 2 + 1, 1, k < 2 ? R[3] : (k % 2 ? R[2] : R[1]));
        b.set(cx, y - 1, C('#f2c14e'));
        b.rect(cx - 6, y + 7, 13, 1, R[0]);
        // Open belfry with a bell
        b.rect(cx - 5, y + 8, 11, 7, W2[2]); b.rect(cx - 5, y + 8, 1, 7, W2[3]); b.rect(cx + 5, y + 8, 1, 7, W2[1]);
        b.rect(cx - 3, y + 9, 7, 5, C('#2a2438'));
        b.rect(cx - 1, y + 10, 3, 3, C('#c8a040')); b.set(cx - 1, y + 10, C('#f2d36b')); b.set(cx, y + 13, C('#8a6a2a'));
        b.rect(cx - 6, y + 15, 13, 2, W2[1]);
    }

    // Goods behind a shop window
    function goods(b, kind, x, y, w, h, dmid, dw, seed) {
        for (var xx = x + 1; xx < x + w - 1; xx++) {
            if (Math.abs(xx - dmid) < dw / 2 + 2) continue;
            var k = hash(xx, 1, seed), shelfY = y + h - 3;
            b.set(xx, shelfY + 1, C('#7a5a3a'));
            if (kind === 'bread') { if (xx % 5 < 4) { b.set(xx, shelfY, C(k > 0.5 ? '#c8843a' : '#e0a050')); if (xx % 5 > 0 && xx % 5 < 3) b.set(xx, shelfY - 1, C('#e8b868')); } }
            else if (kind === 'tools') { if (xx % 3 === 0) { b.rect(xx, y + 2, 1, h - 6, C('#6a4a34')); b.set(xx, y + 2, C('#9aa2b4')); } }
            else if (kind === 'books') { b.rect(xx, shelfY - 3 - Math.floor(k * 2), 1, 3 + Math.floor(k * 2), C(['#c84a4a', '#4a7ac8', '#d8b04a', '#4a8a5a'][Math.floor(k * 4)])); }
            else { if (xx % 4 < 3) { b.rect(xx, shelfY - 2, 1, 2, C(['#c84a4a', '#e8a838', '#6cb04a', '#c87ab0'][Math.floor(k * 4)])); b.set(xx, shelfY - 3, C('#d8d8e0')); } if (xx % 4 < 3 && h > 10) b.rect(xx, y + 3, 1, 2, C(['#e8a838', '#c84a4a', '#5aa8d8'][Math.floor(hash(xx, 2, seed) * 3)])); }
        }
    }

    /* ------------------------------------------------------------------ *
     * Street furniture, stalls and nature ('tp_<kind>'): [w, h] canvas, drawn by fn(b, f, r)
     * ------------------------------------------------------------------ */
    var PROPS = {};
    function prop(name, w, h, fn, frames, noOutline) { PROPS[name] = { w: w, h: h, fn: fn, frames: frames || 1, noOutline: noOutline }; }

    // An ornate iron lamp post with a glass lantern
    prop('lamp', 12, 40, function (b, f) {
        var I = IRON;
        b.rect(4, 36, 4, 4, I[1]); b.rect(3, 38, 6, 2, I[0]); b.rect(4, 36, 4, 1, I[3]);
        b.rect(5, 12, 2, 24, I[2]); b.rect(5, 12, 1, 24, I[3]);
        b.rect(4, 24, 4, 1, I[1]); b.rect(4, 14, 4, 1, I[1]);
        // Lantern
        b.rect(2, 3, 8, 1, I[1]); b.rect(3, 2, 6, 1, I[2]); b.rect(5, 0, 2, 2, I[2]);
        b.rect(2, 4, 8, 7, I[1]);
        b.rect(3, 4, 6, 6, f ? C('#fff6c8') : C('#ffe49a')); b.rect(3, 8, 6, 2, C('#ffc860')); b.rect(5, 4, 2, 6, C('#fffbe0'));
        b.rect(2, 11, 8, 1, I[0]); b.rect(4, 12, 4, 1, I[1]);
        b.glows.push([6, 7, 46, 1]);
    }, 2);
    prop('lampDouble', 20, 42, function (b, f) {
        var I = IRON;
        b.rect(8, 38, 4, 4, I[1]); b.rect(7, 40, 6, 2, I[0]);
        b.rect(9, 8, 2, 30, I[2]); b.rect(9, 8, 1, 30, I[3]);
        b.rect(3, 9, 14, 1, I[2]); b.set(2, 10, I[2]); b.set(17, 10, I[2]); b.rect(9, 4, 2, 4, I[2]); b.set(10, 3, I[3]);
        [0, 12].forEach(function (x) {
            b.rect(x + 1, 11, 6, 1, I[1]); b.rect(x, 12, 8, 7, I[1]); b.rect(x + 1, 12, 6, 6, f ? C('#fff6c8') : C('#ffe49a')); b.rect(x + 1, 16, 6, 2, C('#ffc860')); b.rect(x + 3, 12, 2, 6, C('#fffbe0'));
            b.rect(x + 2, 19, 4, 1, I[0]);
            b.glows.push([x + 4, 15, 40, 1]);
        });
    }, 2);
    prop('bench', 32, 18, function (b) {
        var Wd = ramp('#9a6a42'), I = IRON;
        b.rect(1, 2, 30, 2, Wd[3]); b.rect(1, 4, 30, 1, Wd[1]); b.rect(1, 5, 30, 2, Wd[2]); b.rect(1, 7, 30, 1, Wd[1]);
        b.rect(0, 10, 32, 2, Wd[3]); b.rect(0, 12, 32, 1, Wd[1]); b.rect(0, 13, 32, 1, Wd[0]);
        [2, 28].forEach(function (x) { b.rect(x, 1, 2, 17, I[1]); b.set(x, 1, I[3]); b.rect(x - 1, 16, 4, 2, I[0]); });
        b.rect(15, 8, 2, 2, I[1]);
    });
    prop('planter', 16, 18, function (b, f, r) {
        b.rect(1, 9, 14, 9, STONE[2]); b.rect(1, 9, 14, 2, STONE[3]); b.rect(1, 16, 14, 2, STONE[1]); b.rect(1, 9, 1, 9, STONE[3]); b.rect(14, 9, 1, 9, STONE[1]);
        b.rect(2, 9, 12, 1, C('#4a3a2a'));
        flowerClump(b, 8, 9, 7, r, ['#e85a6a', '#ffd85a', '#f2f2f2', '#c86ad8']);
    });
    prop('pot', 12, 16, function (b, f, r) {
        b.rect(2, 9, 8, 7, C('#b06a48')); b.rect(2, 9, 8, 1, C('#d08a68')); b.rect(3, 15, 6, 1, C('#7a4a30')); b.rect(9, 10, 1, 6, C('#8a5038'));
        flowerClump(b, 6, 9, 5, r, ['#f2f2f2', '#e85a6a', '#ffd85a']);
    });
    prop('crate', 16, 16, function (b) {
        var Wd = ramp('#b07a48');
        b.rect(1, 3, 14, 13, Wd[2]); b.rect(1, 3, 14, 1, Wd[4]); b.rect(1, 3, 1, 13, Wd[3]); b.rect(14, 3, 1, 13, Wd[1]); b.rect(1, 15, 14, 1, Wd[0]);
        b.rect(2, 8, 12, 1, Wd[1]); b.rect(2, 9, 12, 1, Wd[3]);
        for (var k = 0; k < 10; k++) { b.set(3 + k, 4 + Math.floor(k * 0.4), Wd[1]); b.set(3 + k, 10 + Math.floor(k * 0.4), Wd[1]); }
    });
    prop('crates', 32, 26, function (b) {
        var Wd = ramp('#b07a48'), W2 = ramp('#9a6a3a');
        function box(x, y, w, h, R) { b.rect(x, y, w, h, R[2]); b.rect(x, y, w, 1, R[4]); b.rect(x, y, 1, h, R[3]); b.rect(x + w - 1, y, 1, h, R[1]); b.rect(x, y + h - 1, w, 1, R[0]); b.rect(x + 1, y + Math.floor(h / 2), w - 2, 1, R[1]); }
        box(1, 12, 14, 14, Wd); box(15, 13, 15, 13, W2); box(7, 1, 13, 12, Wd);
        b.rect(16, 14, 13, 3, C('#6cb04a')); b.set(18, 13, C('#8ad06a')); b.set(22, 13, C('#8ad06a')); b.set(26, 13, C('#8ad06a'));
    });
    prop('barrel', 14, 18, function (b) {
        var Wd = ramp('#9a6238'), I = IRON;
        for (var y = 2; y < 18; y++) { var bulge = (y > 4 && y < 15) ? 0 : 1; b.rect(1 + bulge, y, 12 - bulge * 2, 1, Wd[2]); b.set(1 + bulge, y, Wd[3]); b.set(12 - bulge, y, Wd[1]); b.set(11 - bulge, y, Wd[1]); b.set(5, y, Wd[1]); b.set(9, y, Wd[1]); }
        b.rect(2, 1, 10, 3, Wd[3]); b.rect(3, 2, 8, 1, Wd[1]);
        [4, 9, 14].forEach(function (y) { b.rect(1, y, 12, 1, I[2]); b.set(2, y, I[3]); });
    });
    prop('barrels', 30, 20, function (b) {
        var Wd = ramp('#9a6238'), I = IRON;
        [[0, 4], [9, 2], [17, 5]].forEach(function (p, i) {
            var x = p[0], y0 = p[1];
            for (var y = y0; y < 20; y++) { b.rect(x + 1, y, 11, 1, i === 1 ? Wd[3] : Wd[2]); b.set(x + 1, y, Wd[3]); b.set(x + 11, y, Wd[1]); b.set(x + 5, y, Wd[1]); }
            b.rect(x + 2, y0 - 1, 9, 3, Wd[3]); b.rect(x + 3, y0, 7, 1, Wd[1]);
            [y0 + 3, y0 + 9].forEach(function (yy) { if (yy < 20) b.rect(x + 1, yy, 11, 1, I[2]); });
        });
    });
    prop('sacks', 18, 16, function (b) {
        var S = ramp('#c8b080');
        [[0, 5, 9], [7, 3, 10]].forEach(function (p) {
            var x = p[0], y = p[1], w = p[2];
            for (var yy = y + 2; yy < 16; yy++) { var t = (yy - y - 2) / (14 - y), ins = t < 0.25 ? 1 : t > 0.9 ? 1 : 0; for (var xx = x + ins; xx < x + w - ins; xx++) b.set(xx, yy, xx === x + ins ? S[3] : xx >= x + w - ins - 2 ? S[1] : (t > 0.75 ? S[1] : S[2])); }
            b.rect(x + 3, y, w - 6, 2, S[3]); b.rect(x + 3, y + 2, w - 6, 1, C('#8a6a3a')); b.set(x + 2, y - 1, S[3]); b.set(x + w - 3, y - 1, S[2]);
            b.rect(x + 2, y + 6, w - 4, 2, S[3]); b.set(x + 3, y + 7, C('#a8603a')); b.set(x + 4, y + 7, C('#a8603a'));
        });
    });
    // A red pillar box
    prop('postbox', 12, 22, function (b) {
        var R = ramp('#d0383a');
        b.rect(2, 4, 8, 16, R[2]); b.rect(2, 4, 2, 16, R[3]); b.rect(9, 4, 1, 16, R[1]);
        b.rect(1, 2, 10, 3, R[3]); b.rect(2, 1, 8, 1, R[4]); b.rect(1, 4, 10, 1, R[0]);
        b.rect(3, 8, 6, 1, C('#1a1420')); b.rect(4, 11, 4, 3, C('#f2ead8')); b.rect(1, 19, 10, 3, C('#2a2430'));
    });
    // A red telephone box
    prop('phonebox', 16, 38, function (b) {
        var R = ramp('#c8302e');
        b.rect(1, 6, 14, 30, R[2]); b.rect(1, 6, 2, 30, R[3]); b.rect(13, 6, 2, 30, R[1]);
        b.rect(0, 3, 16, 3, R[3]); b.rect(2, 1, 12, 2, R[2]); b.rect(3, 0, 10, 1, R[4]);
        b.rect(3, 4, 10, 2, C('#1a1420')); b.rect(4, 4, 8, 1, C('#f2ead8'));
        for (var yy = 0; yy < 3; yy++) for (var xx = 0; xx < 3; xx++) b.rect(4 + xx * 3, 9 + yy * 7, 2, 6, GLASS_LIT[yy === 0 ? 0 : 1]);
        b.rect(1, 36, 14, 2, STONE[1]);
        b.glows.push([8, 16, 30]);
    });
    prop('menuBoard', 12, 18, function (b) {
        var Wd = ramp('#8a5a3a');
        b.rect(1, 1, 10, 14, Wd[2]); b.rect(2, 2, 8, 11, C('#2a3430'));
        [4, 6, 9, 11].forEach(function (y, i) { b.rect(3, y, i % 2 ? 4 : 6, 1, C('#e8e8e0')); });
        b.set(8, 6, C('#f2d36b')); b.set(8, 11, C('#f2d36b'));
        b.rect(1, 15, 2, 3, Wd[1]); b.rect(9, 15, 2, 3, Wd[1]);
    });
    prop('signpost', 18, 30, function (b) {
        var Wd = ramp('#8a5a3a');
        b.rect(8, 6, 3, 24, Wd[2]); b.rect(8, 6, 1, 24, Wd[3]);
        b.rect(1, 5, 15, 6, Wd[3]); b.rect(1, 5, 15, 1, Wd[4]); b.rect(1, 10, 15, 1, Wd[1]); b.set(16, 7, Wd[3]); b.set(16, 8, Wd[3]); b.set(17, 8, Wd[2]);
        b.rect(3, 13, 13, 5, Wd[2]); b.rect(3, 17, 13, 1, Wd[0]); b.set(2, 15, Wd[2]);
        text(b, 'FARM', 3, 6, Wd[0]);
        b.rect(5, 15, 9, 1, Wd[0]);
        b.rect(6, 28, 7, 2, C('#4a7a3a'));
    });
    prop('hydrant', 10, 14, function (b) { var R = ramp('#d0a030'); b.rect(2, 3, 6, 10, R[2]); b.rect(2, 3, 2, 10, R[3]); b.rect(1, 2, 8, 2, R[3]); b.rect(3, 0, 4, 2, R[1]); b.rect(0, 6, 2, 3, R[1]); b.rect(8, 6, 2, 3, R[1]); b.rect(1, 13, 8, 1, R[0]); });
    prop('bin', 12, 16, function (b) { var G = ramp('#4a6a4a'); b.rect(1, 3, 10, 13, G[2]); b.rect(1, 3, 2, 13, G[3]); b.rect(10, 3, 1, 13, G[1]); b.rect(0, 1, 12, 3, G[3]); b.rect(0, 1, 12, 1, G[4]); [6, 10].forEach(function (y) { b.rect(1, y, 10, 1, G[1]); }); b.rect(4, 0, 4, 1, G[1]); });
    prop('bollard', 8, 12, function (b) { b.rect(1, 3, 6, 9, IRON[2]); b.rect(1, 3, 2, 9, IRON[3]); b.rect(0, 2, 8, 2, IRON[3]); b.rect(2, 1, 4, 1, IRON[2]); b.rect(1, 11, 6, 1, IRON[0]); });
    prop('anvil', 20, 18, function (b, f) {
        var Wd = ramp('#7a5034');
        b.rect(4, 9, 12, 9, Wd[2]); b.rect(4, 9, 12, 1, Wd[3]); b.rect(4, 9, 1, 9, Wd[3]); b.rect(15, 9, 1, 9, Wd[1]);
        var I = ramp('#4a4a58');
        b.rect(2, 3, 16, 3, I[2]); b.rect(2, 3, 16, 1, I[4]); b.rect(0, 4, 3, 1, I[2]); b.rect(6, 6, 8, 3, I[1]); b.rect(5, 8, 10, 1, I[0]);
        if (f) { b.set(9, 1, C('#ffd85a')); b.set(12, 0, C('#ff8a3a')); } else { b.set(7, 0, C('#ff8a3a')); b.set(11, 2, C('#ffd85a')); }
    }, 2);
    prop('cart', 40, 28, function (b) {
        var Wd = ramp('#9a6a42');
        b.rect(4, 6, 28, 12, Wd[2]); b.rect(4, 6, 28, 2, Wd[4]); b.rect(4, 12, 28, 1, Wd[1]); b.rect(4, 17, 28, 1, Wd[0]);
        b.rect(6, 2, 24, 5, C('#d8b84a')); b.rect(7, 1, 22, 1, C('#e8d070')); for (var x = 7; x < 29; x += 3) b.set(x, 3, C('#b8983a'));
        b.rect(32, 13, 8, 2, Wd[1]);
        [[8, 14], [24, 14]].forEach(function (p) { var cx = p[0], cy = p[1] + 6; for (var y = -7; y <= 7; y++) for (var x = -7; x <= 7; x++) { var d = Math.sqrt(x * x + y * y); if (d <= 7.2 && d > 5.6) b.set(cx + x, cy + y, Wd[0]); else if (d < 1.5) b.set(cx + x, cy + y, Wd[1]); else if (d <= 5.6 && (x === 0 || y === 0)) b.set(cx + x, cy + y, Wd[1]); } });
    });
    prop('hay', 20, 16, function (b) {
        var H = ramp('#d8b84a');
        b.rect(1, 3, 18, 13, H[2]); b.rect(1, 3, 18, 2, H[3]); b.rect(1, 14, 18, 2, H[1]);
        for (var x = 2; x < 18; x++) for (var y = 5; y < 14; y++) if (hash(x, y, 7) > 0.7) b.set(x, y, hash(x, y, 8) > 0.5 ? H[3] : H[1]);
        b.rect(5, 3, 1, 13, C('#8a6a2a')); b.rect(14, 3, 1, 13, C('#8a6a2a'));
    });
    prop('fence', 16, 16, function (b) {
        var Wd = ramp('#a87a4a');
        [1, 13].forEach(function (x) { b.rect(x, 2, 3, 14, Wd[2]); b.rect(x, 2, 1, 14, Wd[3]); b.rect(x, 1, 3, 1, Wd[4]); });
        b.rect(0, 5, 16, 2, Wd[3]); b.rect(0, 7, 16, 1, Wd[1]); b.rect(0, 10, 16, 2, Wd[3]); b.rect(0, 12, 16, 1, Wd[1]);
    });
    prop('well', 30, 34, function (b) {
        var Wd = ramp('#8a5a3a'), R = ramp('#a8503a');
        b.rect(3, 18, 24, 16, STONE[2]);
        for (var y = 18; y < 34; y++) for (var x = 3; x < 27; x++) { var row = Math.floor((y - 18) / 4); if ((y - 18) % 4 === 3 || (x + row * 3) % 7 === 0) b.set(x, y, STONE[1]); else if ((y - 18) % 4 === 0) b.set(x, y, STONE[3]); }
        b.rect(5, 16, 20, 4, C('#1e1a2e')); b.rect(3, 15, 24, 1, STONE[4]);
        b.rect(4, 4, 2, 13, Wd[2]); b.rect(24, 4, 2, 13, Wd[2]);
        for (var k = 0; k < 6; k++) b.rect(1 + k * 0, 4 - 0, 0, 0, R[2]);
        for (var k2 = 0; k2 < 5; k2++) b.rect(2 + k2 * 2, 4 - k2, 26 - k2 * 4, 1, k2 % 2 ? R[2] : R[3]);
        b.rect(1, 4, 28, 1, R[0]); b.rect(6, 9, 18, 1, Wd[1]); b.rect(14, 9, 2, 5, C('#c8b080')); b.rect(13, 13, 4, 3, Wd[2]);
    });
    prop('telescope', 18, 26, function (b) {
        var B = ramp('#c8a040');
        for (var k = 0; k < 12; k++) b.rect(2 + k, 9 - Math.floor(k * 0.6), 3, 3, k < 2 ? B[1] : B[2 + (k % 2)]);
        b.rect(1, 9, 3, 4, B[1]); b.rect(13, 1, 4, 4, B[3]);
        b.rect(8, 12, 2, 12, IRON[2]); b.set(4, 24, IRON[1]); b.set(13, 24, IRON[1]); for (var t = 0; t < 5; t++) { b.set(8 - t, 14 + t * 2, IRON[1]); b.set(9 + t, 14 + t * 2, IRON[1]); }
    });
    // Washing line between two posts
    prop('washing', 48, 34, function (b, f) {
        var Wd = ramp('#8a6a4a');
        [1, 45].forEach(function (x) { b.rect(x, 4, 2, 30, Wd[2]); b.rect(x, 4, 1, 30, Wd[3]); b.rect(x - 1, 3, 4, 2, Wd[1]); });
        for (var x = 3; x < 45; x++) b.set(x, 6 + Math.round(Math.sin((x - 3) / 42 * Math.PI) * 3), C('#e8e8e0'));
        var cloth = [['#e85a6a', 6, 9, 9], ['#f2f2f2', 15, 7, 11], ['#5a8ac8', 24, 10, 8], ['#ffd85a', 33, 6, 7]];
        cloth.forEach(function (c, i) {
            var x0 = c[1], y0 = 7 + Math.round(Math.sin((x0 + c[2] / 2 - 3) / 42 * Math.PI) * 3), R2 = ramp(c[0]);
            for (var yy = 0; yy < c[3]; yy++) for (var xx = 0; xx < c[2]; xx++) {
                var sway = f && yy > c[3] / 2 ? 1 : 0;
                b.set(x0 + xx + sway, y0 + yy, xx === 0 ? R2[3] : xx === c[2] - 1 ? R2[1] : (yy === c[3] - 1 ? R2[1] : R2[2]));
            }
            b.set(x0 + 1, y0, C('#c8a040')); b.set(x0 + c[2] - 2, y0, C('#c8a040'));
        });
    }, 2);
    // Market stalls: a counter of goods under a striped or tiled canopy
    function stall(kind) {
        return function (b, f) {
            var Wd = ramp('#8a5a3a'), A = ramp(kind.col), S2 = ramp(kind.stripe || '#f2ead8');
            var W2 = 48;
            // Posts
            [2, 44].forEach(function (x) { b.rect(x, 12, 2, 28, Wd[1]); b.set(x, 12, Wd[3]); });
            // Back shelf with goods
            b.rect(4, 18, 40, 2, Wd[2]); goodsRow(b, kind.back, 5, 15, 38, kind.seed);
            // Counter
            b.rect(1, 26, 46, 14, Wd[2]); b.rect(1, 26, 46, 2, Wd[4]); b.rect(1, 28, 46, 1, Wd[1]);
            for (var x = 2; x < 46; x += 6) b.rect(x, 29, 1, 11, Wd[1]);
            b.rect(1, 39, 46, 1, Wd[0]);
            // Crates of produce on the counter
            goodsRow(b, kind.front, 3, 21, 42, kind.seed + 1);
            // Canopy
            for (var y = 0; y < 11; y++) for (var x2 = 0; x2 < W2; x2++) {
                var stripe = kind.tiled ? ((Math.floor(y / 3) + Math.floor((x2 + (Math.floor(y / 3) % 2) * 2) / 4)) % 2) : Math.floor(x2 / 4) % 2;
                var c = kind.tiled ? (y % 3 === 0 ? A[1] : A[2 + (stripe ? 0 : 1) - 1 + 1]) : (stripe ? S2[2] : A[2]);
                if (y < 2) c = tone(c, 1.12); if (y > 8) c = tone(c, 0.88);
                b.set(x2, y, c);
            }
            for (var sx = 0; sx < W2; sx++) { var sc = sx % 4 === 1 || sx % 4 === 2; if (sc) b.set(sx, 11, kind.tiled ? A[0] : (Math.floor(sx / 4) % 2 ? S2[1] : A[1])); b.set(sx, 0, A[0]); }
            // The sign on the canopy
            if (kind.sign) { var tw = textWidth(kind.sign); b.rect(24 - Math.ceil(tw / 2) - 2, 2, tw + 4, 7, C('#2a2a3a')); text(b, kind.sign, 24 - Math.ceil(tw / 2), 3, C('#f2d36b')); }
            // Hanging things
            (kind.hang || []).forEach(function (h, i) { var hx = 8 + i * 6 + (f && i % 2 ? 1 : 0); b.rect(hx, 12, 1, 2, C('#e8e8e0')); b.rect(hx - 1, 14, 3, 5, C(h)); b.set(hx - 1, 14, tone(C(h), 1.2)); });
            b.rect(0, 12, 48, 1, A[0], 0.5);
        };
    }
    function goodsRow(b, kinds, x, y, w, seed) {
        var n = Math.floor(w / 9);
        for (var i = 0; i < n; i++) {
            var kind = kinds[i % kinds.length], bx = x + i * 9 + Math.floor((w - n * 9) / 2), Wd = ramp('#b07a48');
            b.rect(bx, y + 3, 8, 5, Wd[2]); b.rect(bx, y + 3, 8, 1, Wd[4]); b.rect(bx, y + 7, 8, 1, Wd[0]); b.rect(bx + 7, y + 3, 1, 5, Wd[1]);
            var P = { tomato: ['#e0483a', '#ff7a5a'], cabbage: ['#5a9a3a', '#8ad06a'], carrot: ['#f08a2a', '#ffb05a'], aubergine: ['#6a3a8a', '#9a6aba'], apple: ['#d8403a', '#8ad06a'], lemon: ['#f2d34a', '#fff08a'],
                fish: ['#8ab0c8', '#d8e8f0'], bread: ['#c8843a', '#e8b868'], flower: ['#e85a6a', '#ffd85a'], cheese: ['#f2c84a', '#fff0a0'], potato: ['#b08a5a', '#d0aa7a'], jar: ['#c84a4a', '#f2f2f2'] }[kind] || ['#c84a4a', '#f2f2f2'];
            for (var k = 0; k < 7; k++) {
                var gx = bx + k, gy = y + 1 + (k % 2), c0 = C(P[0]), c1 = C(P[1]);
                b.set(gx, gy, (k + seed) % 3 === 0 ? c1 : c0); b.set(gx, gy + 1, c0); b.set(gx, gy + 2, tone(c0, 0.75));
                if (kind === 'cabbage' || kind === 'carrot') b.set(gx, gy - 1, C(kind === 'carrot' ? '#6cb04a' : '#8ad06a'));
                if (kind === 'flower' && k % 2) b.set(gx, gy - 1, C('#4b8a3a'));
            }
        }
    }
    prop('stallVeg', 48, 40, stall({ col: '#3a8a5a', stripe: '#f2ead8', back: ['apple', 'lemon', 'potato'], front: ['tomato', 'cabbage', 'carrot', 'aubergine'], sign: 'FRESH', seed: 1 }), 2);
    prop('stallFish', 48, 40, stall({ col: '#3a6aa8', stripe: '#f2f2f2', back: ['jar', 'lemon'], front: ['fish', 'fish', 'lemon', 'fish'], sign: 'FISH', seed: 2, hang: ['#8ab0c8', '#8ab0c8', '#d8e8f0'] }), 2);
    prop('stallBread', 48, 40, stall({ col: '#c8483a', stripe: '#f2ead8', back: ['bread', 'jar', 'bread'], front: ['bread', 'cheese', 'bread', 'jar'], sign: 'BAKERY', seed: 3 }), 2);
    prop('stallFlower', 48, 40, stall({ col: '#a85a9a', tiled: true, back: ['flower', 'flower'], front: ['flower', 'flower', 'flower', 'flower'], sign: 'FLOWERS', seed: 4 }), 2);
    prop('stallMeat', 48, 40, stall({ col: '#8a3a3a', tiled: true, back: ['jar', 'cheese'], front: ['cheese', 'jar', 'cheese', 'potato'], sign: 'BUTCHER', seed: 5, hang: ['#c8604a', '#b8503a', '#c8604a', '#a8403a', '#c8604a'] }), 2);

    // Nature: trees, bushes, tall grass, flowers, mushrooms, logs, ruins
    function blob(b, cx, cy, rx, ry, R, seed, light) {
        for (var y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (var x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
            var dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.sqrt(dx * dx + dy * dy) + (vnoise(x / 2.2, y / 2.2, seed) - 0.5) * 0.45;
            if (d > 1) continue;
            // Light from the top left
            var l = (-dx * 0.55 - dy * 0.75) * 0.5 + 0.5 - d * 0.25 + (vnoise(x / 3, y / 3, seed + 1) - 0.5) * 0.5;
            if (light) l += light;
            b.set(x, y, l > 0.62 ? R[4] : l > 0.45 ? R[3] : l > 0.26 ? R[2] : l > 0.1 ? R[1] : R[0]);
        }
    }
    prop('treeOak', 52, 64, function (b, f, r) {
        var T = ramp('#6a4a34'), L = ramp(r() > 0.5 ? '#4f8a3a' : '#5a9440');
        // Trunk and roots
        for (var y = 34; y < 62; y++) { var w = y > 56 ? 10 + (y - 56) : 8; var x0 = 26 - Math.floor(w / 2); for (var x = x0; x < x0 + w; x++) b.set(x, y, x < x0 + 2 ? T[3] : x > x0 + w - 3 ? T[1] : T[2]); }
        b.rect(20, 61, 12, 2, T[1]); b.rect(18, 62, 3, 1, T[0]); b.rect(31, 62, 3, 1, T[0]);
        for (var k = 0; k < 6; k++) { b.set(19 - k, 38 - k, T[2]); b.set(20 - k, 38 - k, T[1]); b.set(32 + k, 40 - k, T[2]); }
        // Canopy: several overlapping clumps
        var sway = f ? 1 : 0;
        [[18, 26, 14, 12], [34, 24, 14, 12], [26, 30, 16, 10], [26, 14, 16, 13], [14, 18, 9, 8], [38, 16, 10, 9]].forEach(function (c, i) { blob(b, c[0] + (i > 2 ? sway : 0), c[1], c[2], c[3], L, 17 + i * 5 + Math.floor(r() * 3)); });
        // Leaf texture: little clusters of dark and light pixels
        for (var n = 0; n < 160; n++) { var lx = Math.floor(r() * 52), ly = Math.floor(r() * 44); if (b.opaque(lx, ly) && b.opaque(lx, ly + 1)) { b.set(lx, ly, r() > 0.5 ? L[4] : L[1]); } }
    }, 2);
    prop('treePine', 32, 60, function (b, f, r) {
        var T = ramp('#6a4a34'), L = ramp('#2f6a4a');
        b.rect(14, 46, 5, 14, T[2]); b.rect(14, 46, 1, 14, T[3]); b.rect(18, 46, 1, 14, T[1]); b.rect(12, 58, 9, 2, T[1]);
        for (var tier = 0; tier < 5; tier++) {
            var top = 2 + tier * 9, hgt = 14, wid = 6 + tier * 3;
            for (var y = 0; y < hgt; y++) {
                var hw = Math.floor(wid * (y + 2) / hgt);
                for (var x = -hw; x <= hw; x++) {
                    var xx = 16 + x + (f && tier < 2 ? 1 : 0), yy = top + y;
                    var edge = y === hgt - 1 || Math.abs(x) === hw;
                    var l = (-x / (hw + 1)) * 0.5 + 0.4 - y / hgt * 0.5 + (hash(xx, yy, 3) - 0.5) * 0.3;
                    b.set(xx, yy, edge ? L[0] : l > 0.45 ? L[4] : l > 0.22 ? L[3] : l > 0 ? L[2] : L[1]);
                }
                if (y === hgt - 1) for (var x2 = -hw; x2 <= hw; x2 += 3) b.set(16 + x2, top + y + 1, L[0]);
            }
        }
    }, 2);
    prop('bush', 26, 20, function (b, f, r) {
        var L = ramp(r() > 0.5 ? '#4f8a3a' : '#3f7a4a');
        blob(b, 9, 12, 8, 7, L, 31); blob(b, 17, 11, 8, 8, L, 37); blob(b, 13, 8, 7, 6, L, 41, 0.1);
        if (r() > 0.5) for (var k = 0; k < 6; k++) { var x = 3 + Math.floor(r() * 20), y = 3 + Math.floor(r() * 13); if (b.opaque(x, y)) b.set(x, y, C(r() > 0.5 ? '#e85a6a' : '#f2f2f2')); }
    });
    prop('hedge', 16, 22, function (b, f, r) {
        var L = ramp('#3f7a3a');
        for (var y = 4; y < 22; y++) for (var x = 0; x < 16; x++) {
            var n = vnoise(x / 3, y / 3, 61), l = 0.62 - (y - 4) / 18 * 0.5 + (n - 0.5) * 0.5;
            if (y < 6 && hash(x, y, 2) > 0.6) continue;
            b.set(x, y, l > 0.55 ? L[4] : l > 0.4 ? L[3] : l > 0.22 ? L[2] : l > 0.08 ? L[1] : L[0]);
        }
    });
    prop('tallGrass', 16, 16, function (b, f, r) {
        var G = ramp('#8aa83a');
        for (var k = 0; k < 9; k++) {
            var x = 2 + Math.floor(r() * 12), hgt = 6 + Math.floor(r() * 8), lean = (r() - 0.5) * 0.6 + (f ? 0.25 : 0);
            for (var y = 0; y < hgt; y++) b.set(Math.round(x + lean * y), 15 - y, y > hgt - 3 ? G[4] : y > hgt / 2 ? G[3] : G[1]);
        }
    }, 2, true);
    prop('tallGrassAlien', 16, 16, function (b, f, r) {
        var G = ramp(r() > 0.5 ? '#b8508a' : '#8a5ac8');
        for (var k = 0; k < 8; k++) {
            var x = 2 + Math.floor(r() * 12), hgt = 5 + Math.floor(r() * 8), lean = (r() - 0.5) * 0.8 + (f ? 0.25 : 0);
            for (var y = 0; y < hgt; y++) b.set(Math.round(x + lean * y), 15 - y, y > hgt - 3 ? G[4] : y > hgt / 2 ? G[3] : G[1]);
            if (k % 3 === 0) b.set(Math.round(x + lean * hgt), 15 - hgt, C('#ffe080'));
        }
    }, 2, true);
    prop('sprouts', 16, 12, function (b, f, r) {
        for (var k = 0; k < 5; k++) { var x = 2 + Math.floor(r() * 12), hgt = 3 + Math.floor(r() * 5); b.rect(x, 12 - hgt, 1, hgt, C('#6a8a5a')); b.rect(x - 1, 11 - hgt, 3, 2, C(k % 2 ? '#7af0d0' : '#ffd060')); b.set(x, 11 - hgt, C('#ffffff')); }
    }, 1, true);
    prop('flowers', 16, 12, function (b, f, r) { flowerClump(b, 8, 11, 7, r, [['#f2f2f2', '#ffd85a'], ['#e85a6a', '#ffb0c0'], ['#c86ad8', '#f2f2f2']][Math.floor(r() * 3)]); }, 1, true);
    prop('mushrooms', 14, 12, function (b, f, r) {
        [[3, 6, 4], [8, 4, 5], [11, 8, 3]].forEach(function (m) {
            var x = m[0], y = m[1], w = m[2];
            b.rect(x, y + 1, 1, 12 - y - 1, C('#e8dcc8'));
            b.rect(x - Math.floor(w / 2), y, w, 2, C('#c8784a')); b.rect(x - Math.floor(w / 2) + 1, y - 1, w - 2, 1, C('#e0985a')); b.set(x, y, C('#f2d0a0'));
        });
    });
    prop('log', 40, 18, function (b) {
        var T = ramp('#7a5a3e');
        for (var x = 4; x < 36; x++) for (var y = 4; y < 15; y++) { var t = (y - 4) / 11; b.set(x, y, t < 0.2 ? T[3] : t > 0.8 ? T[1] : (hash(x, y >> 1, 3) > 0.8 ? T[1] : T[2])); }
        for (var y2 = 4; y2 < 15; y2++) for (var x2 = 0; x2 < 6; x2++) { var d = Math.hypot(x2 - 4, (y2 - 9.5) * 0.9); if (d < 5.6) b.set(x2 + 1, y2, d < 1.5 ? T[1] : d < 3 ? C('#c8a070') : d < 4.4 ? C('#b08a5a') : T[3]); }
        for (var m = 0; m < 30; m++) { var mx = 8 + (m * 7) % 26, my = 4 + (m * 3) % 4; b.set(mx, my, MOSS[m % 2 ? 2 : 3]); }
        b.rect(30, 1, 2, 4, T[2]); b.rect(31, 0, 3, 1, C('#6cb04a'));
    });
    prop('ruin', 32, 26, function (b, f, r) {
        function block(x, y, w, h) { for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) b.set(xx, yy, yy === y ? STONE[4] : xx === x + w - 1 || yy === y + h - 1 ? STONE[1] : (hash(xx, yy, 5) > 0.8 ? STONE[3] : STONE[2])); }
        block(2, 14, 12, 8); block(14, 16, 10, 6); block(4, 6, 8, 8); block(24, 18, 7, 6); block(6, 0, 5, 6);
        for (var k = 0; k < 40; k++) { var x = Math.floor(r() * 32), y = Math.floor(r() * 26); if (b.opaque(x, y) && !b.opaque(x, y - 1)) b.set(x, y, MOSS[3]); else if (b.opaque(x, y) && r() > 0.7) b.set(x, y, MOSS[2]); }
    });
    prop('rocks', 20, 12, function (b) { blob(b, 7, 7, 6, 4, STONE, 71, 0.05); blob(b, 15, 8, 4, 3, STONE, 73); });
    prop('boat', 64, 26, function (b) {
        var H = ramp('#3a6a9a'), Wd = ramp('#a87a4a');
        for (var y = 6; y < 22; y++) { var inset = Math.max(0, Math.round(Math.pow((y - 6) / 16, 2) * 8)); for (var x = 2 + inset; x < 62 - inset; x++) { var t = (y - 6) / 16; b.set(x, y, t < 0.12 ? C('#f2f2f2') : t < 0.2 ? H[3] : t > 0.8 ? H[0] : H[2]); } }
        b.rect(4, 6, 56, 4, Wd[2]); b.rect(6, 7, 52, 2, Wd[1]); for (var x2 = 8; x2 < 58; x2 += 6) b.rect(x2, 6, 1, 4, Wd[0]);
        b.rect(30, 0, 2, 7, Wd[2]); b.rect(26, 3, 10, 3, C('#c84a4a'));
        text(b, 'GUS', 20, 13, C('#f2f2f2'));
        b.rect(0, 22, 64, 4, C('#2a5a8a'), 0.35);
    });
    prop('nets', 22, 14, function (b) { var N = ramp('#5a6a5a'); for (var y = 2; y < 14; y++) for (var x = 1; x < 21; x++) { var d = Math.abs(x - 11) / 10 + (13 - y) / 12; if (d > 1.1) continue; b.set(x, y, (x + y) % 3 === 0 ? N[3] : N[1]); } b.set(6, 6, C('#e05a4f')); b.set(15, 8, C('#e05a4f')); });
    prop('lobsterPots', 26, 16, function (b) { [[0, 4], [12, 2]].forEach(function (p) { var W2 = ramp('#8a6a4a'); for (var y = p[1]; y < 16; y++) for (var x = p[0]; x < p[0] + 13; x++) { if ((x + y) % 3 === 0 || y === p[1] || y === 15) b.set(x, y, (y === p[1]) ? W2[3] : W2[1]); } b.rect(p[0], p[1], 13, 1, W2[3]); }); });
    prop('flowerBed', 32, 14, function (b, f, r) {
        b.rect(0, 6, 32, 8, C('#5a3a2a')); b.rect(0, 6, 32, 1, C('#7a5a3a'));
        for (var x = 2; x < 31; x += 4) flowerClump(b, x, 9, 3, r, [['#e85a6a', '#ffb0c0'], ['#ffd85a', '#fff0a0'], ['#f2f2f2', '#ffd85a'], ['#c86ad8', '#f2f2f2']][(x >> 2) % 4]);
        for (var x2 = 0; x2 < 32; x2++) { b.set(x2, 13, STONE[hash(x2, 1, 2) > 0.5 ? 2 : 3]); }
    });
    prop('statue', 32, 46, function (b) {
        // A stone figure on a plinth, looking up: the Hartley rocket pioneer
        var S = ramp('#b8b4a8');
        b.rect(4, 32, 24, 14, S[2]); b.rect(4, 32, 24, 2, S[4]); b.rect(4, 32, 2, 14, S[3]); b.rect(26, 32, 2, 14, S[1]); b.rect(2, 43, 28, 3, S[1]);
        b.rect(9, 37, 14, 4, C('#c8a040')); text(b, 'GUS', 11, 37, C('#5a4020'));
        b.rect(12, 18, 8, 14, S[2]); b.rect(12, 18, 2, 14, S[3]); b.rect(18, 18, 2, 14, S[1]);
        b.rect(13, 10, 6, 8, S[3]); b.rect(14, 8, 4, 3, S[3]); b.rect(18, 4, 2, 10, S[2]); b.rect(19, 2, 2, 3, S[3]);
        b.rect(10, 22, 2, 6, S[2]); b.rect(20, 12, 3, 2, S[1]);
    });
    prop('fountain', 48, 32, function (b, f) {
        var S = ramp('#b8b0a0'), Wt = ramp('#5aa8d8');
        // Round basin
        for (var y = 8; y < 32; y++) for (var x = 0; x < 48; x++) {
            var dx = (x - 23.5) / 23.5, dy = (y - 21) / 10.5, d = dx * dx + dy * dy;
            if (d > 1) continue;
            var c = d > 0.72 ? (y < 21 ? S[3] : S[1]) : d > 0.6 ? S[4] : (y < 18 ? Wt[2] : Wt[1]);
            if (d <= 0.6 && hash(x, y + f, 3) > 0.94) c = C('#d8f0ff');
            if (d > 0.72 && y > 26) c = S[0];
            b.set(x, y, c);
        }
        // Middle column and bowl
        b.rect(21, 6, 6, 14, S[2]); b.rect(21, 6, 2, 14, S[3]); b.rect(26, 6, 1, 14, S[1]);
        b.rect(15, 4, 18, 4, S[3]); b.rect(15, 4, 18, 1, S[4]); b.rect(16, 7, 16, 1, S[1]);
        b.rect(22, 0, 4, 4, Wt[3]);
        // Spray
        var sp = f ? 1 : 0;
        [[18 - sp, 8], [29 + sp, 8], [16 - sp, 11], [31 + sp, 11], [14, 14 + sp], [33, 14 + sp]].forEach(function (p) { b.set(p[0], p[1], C('#e8f8ff')); b.set(p[0], p[1] + 1, Wt[3]); });
        b.set(23, f ? 0 : 1, C('#ffffff')); b.set(25, f ? 1 : 0, C('#ffffff'));
    }, 2);
    // Wooden steps up a cliff are part of the ground; their posts and rails are props
    prop('railPost', 6, 22, function (b) { var Wd = ramp('#8a5a3a'); b.rect(1, 2, 4, 20, Wd[2]); b.rect(1, 2, 1, 20, Wd[3]); b.rect(4, 2, 1, 20, Wd[1]); b.rect(0, 0, 6, 3, Wd[3]); b.rect(0, 0, 6, 1, Wd[4]); });
    prop('lighthouse', 48, 104, function (b, f) {
        var Wt = ramp('#f2ece0'), R = ramp('#c8403a');
        // Tapering striped tower
        for (var y = 30; y < 100; y++) {
            var hw = 9 + Math.floor((y - 30) / 70 * 6), band = Math.floor((y - 30) / 12) % 2;
            for (var x = -hw; x < hw; x++) { var Rm = band ? R : Wt, l = -x / hw; b.set(24 + x, y, l > 0.5 ? Rm[3] : l > -0.3 ? Rm[2] : l > -0.75 ? Rm[1] : Rm[0]); }
        }
        // Door and windows
        b.rect(21, 86, 6, 14, C('#4a3a3a')); b.rect(21, 86, 6, 1, STONE[3]); b.glows.push([24, 90, 18]);
        [50, 70].forEach(function (y) { b.rect(22, y, 4, 6, GLASS_LIT[1]); b.rect(22, y, 4, 1, GLASS_LIT[0]); b.glows.push([24, y + 3, 18]); });
        // Gallery and lantern room
        b.rect(12, 26, 24, 4, IRON[2]); b.rect(12, 26, 24, 1, IRON[3]); for (var x2 = 12; x2 < 36; x2 += 3) b.rect(x2, 22, 1, 4, IRON[1]); b.rect(12, 22, 24, 1, IRON[2]);
        b.rect(16, 10, 16, 13, IRON[1]); b.rect(17, 11, 14, 11, f ? C('#fff8c8') : C('#ffe89a')); b.rect(23, 11, 2, 11, IRON[1]); b.rect(17, 16, 14, 1, IRON[1]);
        for (var k = 0; k < 8; k++) b.rect(16 + k, 9 - k, 16 - k * 2, 1, k < 2 ? R[1] : R[2]);
        b.rect(23, 0, 2, 2, IRON[2]);
        b.glows.push([24, 16, 150, 1]);
        b.rect(10, 100, 28, 4, STONE[1]); b.rect(10, 100, 28, 1, STONE[3]);
    }, 2);

    /* Ool-Kanar */
    prop('lampOrb', 14, 40, function (b, f) {
        var S = ramp('#4a3a6a');
        b.rect(5, 36, 4, 4, S[1]); b.rect(4, 38, 6, 2, S[0]);
        for (var y = 10; y < 36; y++) { var x = 6 + Math.round(Math.sin((y - 10) / 26 * Math.PI) * 2); b.set(x, y, S[3]); b.set(x + 1, y, S[2]); }
        for (var y2 = 0; y2 < 11; y2++) for (var x2 = 0; x2 < 11; x2++) { var dx = x2 - 5, dy = y2 - 5, d = Math.sqrt(dx * dx + dy * dy); if (d > 5.3) continue; b.set(x2 + 1, y2, d < 1.8 ? C('#f8fff8') : d < 3.5 ? C(f ? '#9affe0' : '#7af0d0') : d < 4.6 ? C('#3ac8a8') : C('#2a8a78')); }
        b.set(4, 2, C('#ffffff'));
        b.glows.push([6, 5, 52, 1]);
    }, 2);
    prop('treeAlien', 44, 56, function (b, f, r) {
        var T = ramp('#5a3a5a'), L = ramp(r() > 0.5 ? '#c8506a' : '#b8486a');
        for (var y = 26; y < 54; y++) { var w = 5 + Math.round(Math.abs(Math.sin(y / 5)) * 2); var x0 = 22 - Math.floor(w / 2) + Math.round(Math.sin(y / 7) * 2); for (var x = x0; x < x0 + w; x++) b.set(x, y, x === x0 ? T[3] : x === x0 + w - 1 ? T[1] : T[2]); }
        b.rect(16, 53, 13, 2, T[1]);
        [[22, 16, 16, 11], [12, 22, 9, 7], [32, 21, 10, 8], [22, 9, 11, 8]].forEach(function (c, i) { blob(b, c[0] + (i === 3 && f ? 1 : 0), c[1], c[2], c[3], L, 211 + i * 7 + Math.floor(r() * 5)); });
        // Glowing seed pods hanging from the canopy
        for (var k = 0; k < 7; k++) { var px = 8 + Math.floor(r() * 28), py = 20 + Math.floor(r() * 10); if (!b.opaque(px, py - 2)) continue; b.rect(px, py, 2, 3, C(f && k % 2 ? '#fff0a0' : '#ffd060')); b.set(px, py, C('#fff8d0')); b.glows.push([px + 1, py + 1, 14]); }
    }, 2);
    prop('mushroomGlow', 22, 30, function (b, f) {
        var S = ramp('#e8dcd0'), Cp = ramp('#7a4ac8');
        b.rect(9, 14, 5, 16, S[2]); b.rect(9, 14, 1, 16, S[3]); b.rect(13, 14, 1, 16, S[1]); b.rect(7, 28, 9, 2, S[1]);
        for (var y = 0; y < 14; y++) for (var x = 0; x < 22; x++) { var dx = (x - 10.5) / 10.5, dy = (y - 13) / 13; if (dx * dx + dy * dy > 1) continue; var l = -dx * 0.4 - dy * 0.5; b.set(x, y, y > 11 ? Cp[0] : l > 0.55 ? Cp[4] : l > 0.3 ? Cp[3] : l > 0 ? Cp[2] : Cp[1]); }
        [[5, 7], [11, 4], [16, 8], [8, 10], [14, 11]].forEach(function (p) { b.rect(p[0], p[1], 2, 2, C(f ? '#d8fff8' : '#a8f8e8')); });
        b.glows.push([11, 8, 40, 1]);
    }, 2);
    prop('crystals', 20, 22, function (b) {
        var P = ramp('#e070c8');
        [[4, 10, 4], [9, 2, 5], [14, 8, 4]].forEach(function (c) { var x = c[0], top = c[1], w = c[2]; for (var y = top; y < 22; y++) { var hw = Math.min(w, Math.floor((y - top) * 0.8) + 1); for (var xx = -hw; xx < hw; xx++) b.set(x + xx + 2, y, xx < -hw / 2 ? P[4] : xx < 0 ? P[3] : xx < hw / 2 ? P[2] : P[1]); } });
        b.glows.push([10, 12, 26]);
    });
    prop('pods', 26, 18, function (b) {
        var P = ramp('#5a8aa8');
        [[0, 6, 12], [12, 4, 13]].forEach(function (p) { for (var y = p[1]; y < 18; y++) for (var x = 0; x < p[2]; x++) { var dx = (x - p[2] / 2 + 0.5) / (p[2] / 2), dy = (y - (p[1] + 18) / 2) / ((18 - p[1]) / 2); if (dx * dx + dy * dy > 1) continue; b.set(p[0] + x, y, -dx - dy > 0.6 ? P[4] : -dx - dy > 0 ? P[3] : dx + dy > 0.8 ? P[1] : P[2]); } b.rect(p[0] + 2, p[1] + 6, p[2] - 4, 1, C('#f2c14e')); });
    });
    prop('stallMoss', 48, 40, stall({ col: '#3aa890', tiled: true, back: ['cabbage', 'jar'], front: ['cabbage', 'cabbage', 'lemon', 'cabbage'], sign: '\u0001M\u0001O\u0001S\u0001S', seed: 6, hang: ['#6cb04a', '#8ad06a', '#6cb04a'] }), 2);
    prop('stallGlow', 48, 40, stall({ col: '#7a4ac8', stripe: '#f0d8ff', back: ['flower', 'jar'], front: ['aubergine', 'lemon', 'aubergine', 'flower'], sign: '\u0001G\u0001L\u0001O', seed: 7, hang: ['#a8f8e8', '#ffd060', '#a8f8e8', '#ffd060'] }), 2);
    prop('stallCoral', 48, 40, stall({ col: '#e0706a', stripe: '#fff0e0', back: ['apple', 'tomato'], front: ['apple', 'potato', 'tomato', 'apple'], sign: '\u0001F\u0001R\u0001U', seed: 8 }), 2);
    prop('welcome', 48, 48, function (b, f) {
        // The First Welcome: a one-eyed figure with open arms over a round pool
        var S = ramp('#7ad8b8'), Wt = ramp('#5ac8d8');
        for (var y = 26; y < 48; y++) for (var x = 0; x < 48; x++) { var dx = (x - 23.5) / 23.5, dy = (y - 38) / 10, d = dx * dx + dy * dy; if (d > 1) continue; var c = d > 0.72 ? (y < 38 ? S[3] : S[1]) : d > 0.6 ? S[4] : (y < 35 ? Wt[2] : Wt[1]); if (d <= 0.6 && hash(x, y + f, 3) > 0.94) c = C('#e8ffff'); if (d > 0.72 && y > 44) c = S[0]; b.set(x, y, c); }
        b.rect(19, 18, 10, 16, S[2]); b.rect(19, 18, 2, 16, S[3]); b.rect(27, 18, 2, 16, S[1]);
        for (var k = 0; k < 9; k++) { b.rect(10 + k, 16 - Math.floor(k / 2), 2, 3, S[3]); b.rect(36 - k, 16 - Math.floor(k / 2), 2, 3, S[1]); }
        for (var y2 = 2; y2 < 18; y2++) for (var x2 = 16; x2 < 32; x2++) { var dx2 = (x2 - 23.5) / 8, dy2 = (y2 - 10) / 8; if (dx2 * dx2 + dy2 * dy2 > 1) continue; b.set(x2, y2, -dx2 - dy2 > 0.5 ? S[4] : -dx2 - dy2 > -0.3 ? S[3] : S[2]); }
        for (var y3 = 6; y3 < 14; y3++) for (var x3 = 19; x3 < 29; x3++) { var dd = Math.hypot(x3 - 23.5, (y3 - 9.5) * 1.3); if (dd < 4.6) b.set(x3, y3, dd < 1.5 ? C('#1a2a3a') : dd < 3 ? C(f ? '#5af0c8' : '#3ad8b0') : C('#f2ecd8')); }
        var sp = f ? 1 : 0;
        [[14 - sp, 30], [33 + sp, 30], [12, 33 + sp], [35, 33 + sp]].forEach(function (p) { b.set(p[0], p[1], C('#e8ffff')); b.set(p[0], p[1] + 1, Wt[3]); });
    }, 2);
    prop('ship', 96, 56, function (b, f) {
        // Captain Zorl's ship, a fat coral-coloured hull on three legs
        var H = ramp('#d88a6a'), M = ramp('#8a8aa8');
        [[16, 40], [46, 44], [78, 40]].forEach(function (l) { b.rect(l[0], l[1], 3, 56 - l[1] - 2, M[1]); b.rect(l[0] - 3, 54, 9, 2, M[0]); });
        for (var y = 8; y < 44; y++) for (var x = 0; x < 96; x++) {
            var dx = (x - 47.5) / 47.5, dy = (y - 28) / 16, d = dx * dx + dy * dy; if (d > 1) continue;
            var l = -dx * 0.35 - dy * 0.6;
            b.set(x, y, l > 0.55 ? H[4] : l > 0.25 ? H[3] : l > -0.2 ? H[2] : l > -0.5 ? H[1] : H[0]);
            if (Math.abs(y - 30) < 1 && d < 0.95) b.set(x, y, M[2]);
        }
        for (var k = 0; k < 6; k++) { var wx = 24 + k * 9; b.rect(wx, 20, 5, 5, GLASS_LIT[1]); b.rect(wx, 20, 5, 1, GLASS_LIT[0]); b.set(wx + 4, 24, GLASS_LIT[3]); b.glows.push([wx + 2, 22, 18]); }
        for (var y2 = 0; y2 < 12; y2++) for (var x2 = 36; x2 < 60; x2++) { var dx2 = (x2 - 47.5) / 12, dy2 = (y2 - 12) / 11; if (dx2 * dx2 + dy2 * dy2 > 1) continue; b.set(x2, y2, -dx2 - dy2 > 0.6 ? C('#d8f8ff') : C('#6ac8e8')); }
        b.rect(6, 34, 6, 4, C(f ? '#ffd060' : '#ff9a4a')); b.rect(84, 34, 6, 4, C(f ? '#ff9a4a' : '#ffd060'));
        text(b, alienize('ZORL'), 40, 34, C('#3a2a3a'));
    }, 2);

    function flowerClump(b, cx, by, rad, r, cols) {
        var G = ramp('#4b8a3a');
        for (var k = 0; k < rad * 3; k++) {
            var x = Math.round(cx + (r() - 0.5) * rad * 2), y = by - Math.floor(r() * 4);
            b.set(x, y, G[r() > 0.5 ? 2 : 3]); b.set(x, y + 1, G[1]);
        }
        for (var k2 = 0; k2 < rad * 1.6; k2++) {
            var fx = Math.round(cx + (r() - 0.5) * rad * 1.8), fy = by - 2 - Math.floor(r() * 4), col = cols[Math.floor(r() * cols.length)];
            col = Array.isArray(col) ? col : [col, col];
            b.set(fx, fy, C(col[0])); b.set(fx + 1, fy, C(col[0])); b.set(fx, fy - 1, C(col[0])); b.set(fx + 1, fy - 1, C(col[1]));
        }
    }

    function paintProp(name) {
        var def = PROPS[name]; if (!def) return null;
        var frames = [];
        for (var f = 0; f < def.frames; f++) {
            var b = new Buf(def.w, def.h), r = rng(strSeed(name));
            def.fn(b, f, r);
            if (!def.noOutline) b.outline(0.4);
            frames.push(b.canvas());
        }
        return frames;
    }

    /* ------------------------------------------------------------------ *
     * Registration with Art
     * ------------------------------------------------------------------ */
    var SPECS = {};
    if (typeof Art !== 'undefined') {
        Art.lazy('tb_', function (name) {
            var spec = SPECS[name]; if (!spec) return null;
            return [paintBuilding(spec, 0), paintBuilding(spec, 1)];
        });
        Art.lazy('tp_', function (name) {
            // Variants: tp_treeOak#3 paints the same prop with another seed
            var base = name.split('#')[0].slice(3), v = name.split('#')[1];
            var def = PROPS[base]; if (!def) return null;
            if (!v) return paintProp(base);
            var frames = [];
            for (var f = 0; f < def.frames; f++) { var b = new Buf(def.w, def.h); def.fn(b, f, rng(strSeed(name) + +v * 977)); if (!def.noOutline) b.outline(0.4); frames.push(b.canvas()); }
            return frames;
        });
    }

    /* ------------------------------------------------------------------ *
     * Ground: paving materials, kerbs, moss, puddles, steps and cliffs,
     * painted into the baked terrain (d is its RGBA data, PW x PH art px)
     * ------------------------------------------------------------------ */
    function paintGround(map, d, PW, PH, ART) {
        var T = map.ground, pal = T.palette || {}, rows = T.rows, X0 = T.x0 * ART, Y0 = T.y0 * ART;
        function gc(lx, ly) { var row = rows[ly]; return row ? (row[lx] || ' ') : ' '; }
        function kind(ch) { return /[A-Z]/.test(ch) ? 's' : ch === '^' ? 'c' : ch; }
        var PAVED = { c: 1, s: 1, t: 1, o: 1, '=': 1, w: 1 };
        function set(x, y, c) { if (x < 0 || y < 0 || x >= PW || y >= PH) return; var i = (y * PW + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
        function get(x, y) { var i = (y * PW + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }
        function shadePx(x, y, k) { if (x < 0 || y < 0 || x >= PW || y >= PH) return; var i = (y * PW + x) * 4; if (!d[i + 3]) return; var c = tone([d[i], d[i + 1], d[i + 2]], k); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
        var RC = ramp(pal.cobble || '#8e8676'), RS = ramp(pal.slab || '#c2b6a0'), RT = ramp(pal.tile || '#c8a888'), RT2 = ramp(pal.tile2 || '#b89878');
        var RO = ramp(pal.ring || '#a89c88'), RW = ramp(pal.steps || '#9a6a42'), RE = ramp(pal.cliff || '#5e4434'), RB = ramp(pal.boards || '#a07a50');
        var MO = ramp(pal.moss || '#6f8a3a'), GR = ramp(pal.grass || '#5a9a3a'), PUD = ramp(pal.puddle || '#6a7a98');
        // The ringed plaza: an ellipse over the 'o' cells
        var oMinX = 1e9, oMaxX = -1, oMinY = 1e9, oMaxY = -1;
        for (var ly = 0; ly < T.H; ly++) for (var lx = 0; lx < T.W; lx++) if (gc(lx, ly) === 'o') { oMinX = Math.min(oMinX, lx); oMaxX = Math.max(oMaxX, lx); oMinY = Math.min(oMinY, ly); oMaxY = Math.max(oMaxY, ly); }
        var ocx = X0 + (oMinX + oMaxX + 1) * ART / 2, ocy = Y0 + (oMinY + oMaxY + 1) * ART / 2, orx = (oMaxX - oMinX + 1) * ART / 2, ory = (oMaxY - oMinY + 1) * ART / 2;

        function cobble(X, Y, near) {
            var row = Math.floor(Y / 5), yy = Y % 5, off = Math.floor(hash(row, 0, 41) * 7);
            var sw = 6 + Math.floor(hash(Math.floor((X + off) / 6), row, 40) * 2);
            var seg = Math.floor((X + off) / 6), xx = (X + off) % 6, id = hash(seg, row, 42);
            if (yy === 4 || xx === 5) {
                // The gaps between stones: dark, with moss where it's damp and near the grass
                var mossy = vnoise(X / 9, Y / 9, 43) > 0.8 - near * 0.5;
                return mossy ? MO[hash(X, Y, 44) > 0.5 ? 1 : 2] : mix(RC[0], RC[1], 0.45);
            }
            var c = mix(RC[id < 0.2 ? 1 : id > 0.8 ? 3 : 2], RC[2], 0.45);
            if (id > 0.96) c = mix(c, C('#9a7a64'), 0.5);
            if (yy === 0 && xx > 0 && xx < 4) c = tone(c, 1.1);
            if (yy === 3) c = tone(c, 0.9);
            if ((xx === 0 || xx === 4) && (yy === 0 || yy === 3)) c = mix(c, RC[0], 0.4);
            // Big, soft light and dark patches so a road isn't one flat texture
            var pn = vnoise(X / 26, Y / 20, 45);
            if (pn > 0.66) c = tone(c, 1.05); else if (pn < 0.3) c = tone(c, 0.94);
            return sw ? c : c;
        }
        function slab(X, Y) {
            var row = Math.floor(Y / 8), yy = Y % 8, off = (row % 2) * 5, sw = 10;
            var seg = Math.floor((X + off) / sw), xx = (X + off) % sw, id = hash(seg, row, 51);
            if (yy === 7 || xx === sw - 1) return RS[1];
            var c = RS[id < 0.2 ? 1 : id > 0.8 ? 3 : 2];
            c = mix(c, RS[2], 0.35);
            if (yy === 0 || xx === 0) c = tone(c, 1.1);
            if (yy === 6) c = tone(c, 0.94);
            // Worn smooth in places, and the odd crack
            if (vnoise(X / 9, Y / 9, 52) > 0.7) c = tone(c, 1.05);
            if (id > 0.9 && Math.abs((xx - 2) - (yy * 0.9)) < 0.6) c = RS[0];
            return c;
        }
        function tiles(X, Y) {
            var tx = Math.floor(X / 8), ty = Math.floor(Y / 8), xx = X % 8, yy = Y % 8, id = hash(tx, ty, 61);
            if (xx === 7 || yy === 7) return mix(RT[1], RT2[0], 0.5);
            var R = (tx + ty) % 2 ? RT : RT2, c = R[id < 0.2 ? 1 : id > 0.85 ? 3 : 2];
            c = mix(c, R[2], 0.4);
            if (xx === 0 || yy === 0) c = tone(c, 1.1);
            if (id > 0.93 && xx > 4 && yy > 4) c = R[1];      // a chipped corner
            return c;
        }
        function ring(X, Y) {
            var dx = (X + 0.5 - ocx) / orx, dy = (Y + 0.5 - ocy) / ory, n = Math.sqrt(dx * dx + dy * dy);
            if (n > 1) return null;
            var dist = n * orx, band = 4.6, ri = Math.floor(dist / band), rr = dist - ri * band;
            if (n > 0.95) return n > 0.985 ? RS[1] : RS[3];      // a border of pale stone
            if (dist < 7) return dist < 5.5 ? (dist < 1.5 ? RO[4] : RO[3]) : RO[0];
            if (rr < 1) return mix(mix(RO[0], RO[1], 0.5), MO[1], vnoise(X / 8, Y / 8, 71) > 0.78 ? 0.6 : 0);
            var ang = Math.atan2(dy, dx), nseg = Math.max(8, Math.round(2 * Math.PI * dist / 5.2));
            var f = ((ang + Math.PI) / (2 * Math.PI)) * nseg + ri * 0.5, si = Math.floor(f), fr = f - si;
            if (fr < 1 / 5.2) return RO[0];
            var id = hash(si, ri, 72), c = mix(RO[id < 0.2 ? 1 : id > 0.8 ? 3 : 2], RO[2], 0.5);
            if (ri % 4 === 3) c = mix(c, RT[2], 0.3);
            if (rr < 2) c = tone(c, 1.06); else if (rr > band - 1) c = tone(c, 0.93);
            return c;
        }
        function steps(X, Y, lx, ly) {
            var yy = Y % 5, left = gc(lx - 1, ly) !== '=', right = gc(lx + 1, ly) !== '=', xx = X - (X0 + lx * ART);
            if ((left && xx < 2) || (right && xx > ART - 3)) return xx === 0 || xx === ART - 1 ? RW[0] : RW[1];   // the stringers
            var c = yy === 0 ? RW[3] : yy === 4 ? RW[0] : yy === 3 ? RW[1] : RW[2];
            if (yy && yy < 3 && hash(Math.floor(X / 9), Math.floor(Y / 5), 81) > 0.7) c = tone(c, 0.92);
            if (yy === 1 && X % 9 === 2) c = RW[1];
            return c;
        }
        function boards(X, Y) {
            var xx = X % 4, plank = Math.floor(X / 4), seam = (Y + Math.floor(hash(plank, 0, 91) * 16)) % 16;
            var c = xx === 3 ? RB[0] : xx === 0 ? RB[3] : RB[2];
            if (seam === 0 && xx !== 3) c = RB[1];
            if (seam === 2 && xx === 1) c = IRON[2];
            return c;
        }
        // How close a paved pixel is to bare ground (for moss, weeds and grass spilling over)
        function nearGrass(lx, ly, fx, fy) {
            var k = 0;
            if (fx < 3 && !PAVED[kind(gc(lx - 1, ly))]) k = Math.max(k, 1 - fx / 3);
            if (fx > ART - 4 && !PAVED[kind(gc(lx + 1, ly))]) k = Math.max(k, 1 - (ART - 1 - fx) / 3);
            if (fy < 3 && !PAVED[kind(gc(lx, ly - 1))] && gc(lx, ly - 1) !== '#') k = Math.max(k, 1 - fy / 3);
            if (fy > ART - 4 && !PAVED[kind(gc(lx, ly + 1))]) k = Math.max(k, 1 - (ART - 1 - fy) / 3);
            return k;
        }

        for (var ty = 0; ty < T.H; ty++) for (var tx = 0; tx < T.W; tx++) {
            var ch = kind(gc(tx, ty));
            if (!PAVED[ch] && ch !== '#') continue;
            for (var fy = 0; fy < ART; fy++) for (var fx = 0; fx < ART; fx++) {
                var X = X0 + tx * ART + fx, Y = Y0 + ty * ART + fy, c, near = 0;
                if (ch === '#') { c = cliff(X, Y, tx, ty, fx, fy); if (c) set(X, Y, c); continue; }
                near = nearGrass(tx, ty, fx, fy);
                if (ch === 'c') c = cobble(X, Y, near);
                else if (ch === 's') c = slab(X, Y);
                else if (ch === 't') c = tiles(X, Y);
                else if (ch === 'o') c = ring(X, Y) || cobble(X, Y, near);
                else if (ch === '=') c = steps(X, Y, tx, ty);
                else if (ch === 'w') c = boards(X, Y);
                // Grass spilling over the edge, weeds in the cracks
                if (near > 0 && ch !== '=' && ch !== 'w') {
                    var gh = hash(X, Y, 101);
                    if (gh < near * 0.55) c = GR[gh < near * 0.2 ? 3 : 2];
                    else if (gh < near * 0.7) c = MO[2];
                }
                set(X, Y, c);
            }
            // Kerbs: the edge of a raised pavement where it meets the road below
            if (ch === 's' || ch === 't') {
                var below = kind(gc(tx, ty + 1));
                if (below === 'c' || below === 'o') for (var kx = 0; kx < ART; kx++) {
                    var KX = X0 + tx * ART + kx, KY = Y0 + ty * ART + ART - 3;
                    set(KX, KY, RS[4]); set(KX, KY + 1, (KX % 12 === 0) ? RS[0] : RS[2]); set(KX, KY + 2, RS[1]);
                    shadePx(KX, KY + 3, 0.72); shadePx(KX, KY + 4, 0.86);
                }
                var above = kind(gc(tx, ty - 1));
                if (above === 'c') for (var kx2 = 0; kx2 < ART; kx2++) { var AX = X0 + tx * ART + kx2, AY = Y0 + ty * ART; set(AX, AY, RS[4]); set(AX, AY + 1, RS[3]); shadePx(AX, AY - 1, 0.7); }
            }
        }
        // Weed tufts growing out of the cracks
        for (var n = 0; n < T.W * T.H * 0.6; n++) {
            var wx = Math.floor(hash(n, 1, 111) * T.W), wy = Math.floor(hash(n, 2, 111) * T.H), wc = kind(gc(wx, wy));
            if (wc !== 'c' && wc !== 's' && wc !== 'o') continue;
            var px = X0 + wx * ART + 2 + Math.floor(hash(n, 3, 111) * 12), py = Y0 + wy * ART + 3 + Math.floor(hash(n, 4, 111) * 12);
            var edge = nearGrass(wx, wy, px - X0 - wx * ART, py - Y0 - wy * ART);
            if (hash(n, 5, 111) > 0.25 + edge * 0.6) continue;
            set(px, py, MO[1]); set(px - 1, py - 1, GR[3]); set(px + 1, py - 1, GR[2]); set(px, py - 2, GR[3]); if (hash(n, 6, 111) > 0.5) { set(px + 2, py - 2, GR[3]); set(px - 2, py, MO[1]); }
        }
        // Drain covers in the road
        for (var ty2 = 0; ty2 < T.H; ty2++) for (var tx2 = 0; tx2 < T.W; tx2++) {
            if (gc(tx2, ty2) !== 'c' || hash(tx2, ty2, 121) > 0.035) continue;
            var DX = X0 + tx2 * ART + 4, DY = Y0 + ty2 * ART + 5;
            for (var yy = 0; yy < 6; yy++) for (var xx = 0; xx < 8; xx++) set(DX + xx, DY + yy, (xx === 0 || yy === 0) ? IRON[3] : (xx === 7 || yy === 5) ? IRON[0] : (xx % 2 ? IRON[0] : IRON[1]));
        }
        // Puddles after the rain: a few smooth pools, dark with sky reflected, a lit far edge
        if (T.puddles) for (var ty3 = 0; ty3 < T.H; ty3++) for (var tx3 = 0; tx3 < T.W; tx3++) {
            var pc = kind(gc(tx3, ty3));
            if (pc !== 'c' && pc !== 'o' && pc !== 's' && pc !== 't') continue;
            for (var fy2 = 0; fy2 < ART; fy2++) for (var fx2 = 0; fx2 < ART; fx2++) {
                var PX = X0 + tx3 * ART + fx2, PY = Y0 + ty3 * ART + fy2;
                var th = 1 - T.puddles * 0.28;
                var pv = function (x, y) { return vnoise(x / 15, y / 8, 131); };
                var v = pv(PX, PY);
                if (v < th) continue;
                var base = get(PX, PY), up = pv(PX, PY - 1) >= th, dn = pv(PX, PY + 1) >= th;
                var col = mix(tone(base, 0.62), PUD[1], 0.55);
                if (!up) col = mix(base, PUD[3], 0.5);            // far edge catches the sky
                else if (!dn) col = tone(base, 0.55);            // near edge: a dark lip
                else if (PY % 3 === 0 && hash(Math.floor(PX / 4), PY, 134) > 0.6 && pv(PX, PY - 2) >= th) col = mix(col, PUD[3], 0.55);   // the sky, rippled
                set(PX, PY, col);
            }
        }
        // Buildings sit in their own shadow: a dark band along the ground in front of each one
        for (var ty5 = 0; ty5 < T.H; ty5++) for (var tx5 = 0; tx5 < T.W; tx5++) {
            var L5 = gc(tx5, ty5);
            if (!/[A-Z]/.test(L5) || gc(tx5, ty5 + 1) === L5) continue;
            for (var sy5 = 0; sy5 < 4; sy5++) for (var sx5 = 0; sx5 < ART; sx5++) shadePx(X0 + tx5 * ART + sx5, Y0 + (ty5 + 1) * ART + sy5, 0.66 + sy5 * 0.08);
        }
        // A cliff face: a lip of grass, then layered earth with stones and roots, darker as it goes down
        function cliff(X, Y, lx, ly, fx, fy) {
            var top = ly; while (gc(lx, top - 1) === '#') top--;
            var bot = ly; while (gc(lx, bot + 1) === '#') bot++;
            var depth = (ly - top) * ART + fy, hgt = (bot - top + 1) * ART, t = depth / hgt;
            var lip = 3 + Math.floor(hash(X >> 1, top, 141) * 3);
            if (depth < lip) return depth === lip - 1 ? GR[0] : GR[depth === 0 ? 3 : 2];
            if (depth < lip + 2 && hash(X, top, 142) > 0.6) return GR[1];        // roots of the grass hanging over
            var strata = vnoise(X / 14, Y / 3.5, 143), streak = vnoise(X / 2.5, Y / 9, 144);
            var k = 1.04 - t * 0.42 + (strata - 0.5) * 0.24 + (streak - 0.5) * 0.18;
            var c = k > 1.05 ? RE[3] : k > 0.88 ? RE[2] : k > 0.7 ? RE[1] : RE[0];
            // Stones poking out
            var sv = vnoise(X / 3.2, Y / 2.6, 145);
            if (sv > 0.8) c = sv > 0.9 ? STONE[3] : STONE[1];
            else if (sv > 0.77) c = RE[0];
            // Roots
            if (Math.abs(vnoise(X / 6, Y / 18, 146) - 0.5) < 0.025 && t < 0.7) c = RE[0];
            // The ends of a cliff run curve away into the ground
            var endL = gc(lx - 1, ly) !== '#' && gc(lx - 1, ly) !== '=', endR = gc(lx + 1, ly) !== '#' && gc(lx + 1, ly) !== '=';
            if (endL && fx < 2) c = fx === 0 ? RE[0] : tone(c, 0.8);
            if (endR && fx > ART - 3) c = fx === ART - 1 ? RE[0] : tone(c, 0.7);
            if (depth > hgt - 2) c = RE[0];
            return c;
        }
        // Shadow at the foot of every cliff, and beside the steps
        for (var ty4 = 0; ty4 < T.H; ty4++) for (var tx4 = 0; tx4 < T.W; tx4++) {
            var c4 = gc(tx4, ty4);
            if ((c4 === '#' || c4 === '=') && gc(tx4, ty4 + 1) !== '#' && gc(tx4, ty4 + 1) !== '=') {
                for (var sy = 0; sy < 6; sy++) for (var sx = 0; sx < ART; sx++) shadePx(X0 + tx4 * ART + sx, Y0 + (ty4 + 1) * ART + sy, 0.58 + sy * 0.07);
            }
        }
    }
    if (typeof Art !== 'undefined') Art.paintGround = paintGround;

    return {
        C: C, tone: tone, ramp: ramp, mix: mix, hash: hash, vnoise: vnoise, rng: rng, strSeed: strSeed,
        building: function (name, spec) { SPECS[name] = spec; },
        spec: function (name) { return SPECS[name]; },
        props: PROPS,
        paintBuilding: paintBuilding,
        paintProp: paintProp
    };
}());
