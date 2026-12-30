/*
 * terrain.js
 * The ground. Tiles say what is where; this paints it as layers with smooth,
 * wandering edges, like cut felt laid on a model: sand under paving under turf.
 * It's painted in chunks at screen resolution the first time they're seen,
 * and kept while they're nearby.
 */
var RenderedGround = (function () {
    'use strict';

    var T = 32, CH = 8, N = 5;                 // world units per tile, tiles per chunk, outline samples per tile
    var U = SC.util, hash = U.hash;

    /*
     * What each place is made of.
     *   ground: the patch underfoot   pave / square: streets and squares   rock: cliff pieces   lip: what hangs over the edge
     *   decals: small things lying about   side: the colours of the rock under a floating world, top to bottom
     */
    var SETS = {
        earth: { ground: 'g_grass', sand: 'g_sand', dirt: 'g_dirt', pave: 'g_setts', square: 'g_flags', field: 'g_furrow', boards: 'g_boards', rock: 'cliff', rocks: 4, lip: 'lip', bank: 'bank', step: 'step',
            edge: '#5d983a', dark: '#5e5146', post: '#7a5236', decals: ['tuft2', 'tuft', 'tuft2', 'flowersA', 'flowersC', 'tuft2', 'flowersB'] },
        room: { room: true }
    };
    // Worlds out in space: the pieces are named after the world; [rock at the bottom of the edge, rock at the top], sunny and shady washes, kerb
    function world(w, bottom, top, sunny, shady, kerb, more) {
        var o = { ground: 'g_' + w, pave: 'pv_' + w, rock: 'rk_' + w, rocks: 3, crater: 'cr_' + w, decals: ['dc_' + w + '0', 'dc_' + w + '1', 'dc_' + w + '2'], sparse: 0.035, side: [bottom, top], sunny: sunny, shady: shady, kerb: kerb, dark: 'rgb(' + top + ')', post: kerb };
        for (var k in more || {}) o[k] = more[k]; return o;
    }
    SETS.moon = world('moon', [30, 32, 58], [120, 126, 148], [255, 255, 255], [70, 76, 130], '#8f95a8');
    SETS.venus = world('venus', [74, 34, 24], [176, 120, 60], [255, 250, 200], [200, 90, 60], '#c8954c');
    SETS.mars = world('mars', [44, 14, 26], [142, 66, 46], [255, 190, 130], [120, 30, 50], '#a8573a');
    SETS.belt = world('belt', [18, 14, 26], [92, 82, 76], [255, 230, 190], [40, 30, 70], '#6d6258');
    SETS.europa = world('europa', [22, 52, 104], [140, 192, 226], [255, 255, 255], [70, 140, 210], '#8fbedb');
    SETS.titan = world('titan', [26, 20, 22], [100, 84, 52], [240, 214, 130], [40, 66, 62], '#84714a');
    SETS.sol = world('sol', [24, 12, 16], [120, 88, 70], [255, 220, 170], [90, 30, 20], '#8a6a58', { deck: true, crater: null });
    SETS.hub = world('hub', [16, 10, 38], [84, 76, 130], [220, 210, 255], [50, 30, 110], '#5f588e', { deck: true, crater: null });
    SETS.proxima = world('ooli', [52, 26, 62], [168, 122, 152], [255, 232, 200], [140, 80, 140], '#c79a94', { square: 'sq_ooli', field: 'fd_ooli', dirt: 'rgba(255,236,212,.5)', boards: 'bd_ooli', post: '#6a55a8', lip: 'lipO', bank: 'bankO', step: 'stepO', town: true });
    SETS.barnard = world('barnard', [22, 28, 66], [112, 126, 172], [255, 255, 255], [96, 116, 186], '#8590b4', { town: true });
    SETS.sirius = world('sirius', [44, 54, 118], [160, 172, 214], [255, 250, 225], [96, 118, 200], '#d8b060', { town: true });
    SETS.core = world('core', [18, 10, 36], [104, 88, 140], [255, 214, 255], [54, 26, 96], '#7d6ca0');
    function setFor(m) { return RenderedLooks(m).room ? SETS.room : SETS[m.id] || SETS.moon; }

    /* ---------- Outlines ---------- */

    // How strongly a point belongs to a layer (0-1): a smooth blend of the tiles round it, plus a little wander
    function sm(t) { return t * t * (3 - 2 * t); }
    function outline(m, x0, y0, w, h, inside, level, wander, seed) {
        // Samples cover the window plus a border that always counts as outside, so every loop closes
        var nx = w * N + 1, ny = h * N + 1, f = new Float32Array((nx + 2) * (ny + 2)), W = nx + 2, i, j;
        var mem = new Float32Array((w + 3) * (h + 3));
        for (j = 0; j < h + 3; j++) for (i = 0; i < w + 3; i++) {
            var tx = Math.max(0, Math.min(m.W - 1, x0 + i - 1)), ty = Math.max(0, Math.min(m.H - 1, y0 + j - 1));
            mem[j * (w + 3) + i] = inside(m.tiles[ty][tx], tx, ty) ? 1 : 0;
        }
        for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
            var u = i / N + 0.5, v = j / N + 0.5, iu = Math.floor(u), iv = Math.floor(v), fu = sm(u - iu), fv = sm(v - iv), q = iv * (w + 3) + iu;
            var a = mem[q] * (1 - fu) * (1 - fv) + mem[q + 1] * fu * (1 - fv) + mem[q + w + 3] * (1 - fu) * fv + mem[q + w + 4] * fu * fv;
            if (wander && a > 0 && a < 1) a += (U.noise((x0 + i / N) * 1.7, (y0 + j / N) * 1.7, seed) - 0.5) * wander;
            f[(j + 1) * W + i + 1] = a - level;
        }
        for (i = 0; i < W; i++) { f[i] = -1; f[(ny + 1) * W + i] = -1; }
        for (j = 0; j < ny + 2; j++) { f[j * W] = -1; f[j * W + W - 1] = -1; }
        // Marching squares, joined up into loops
        var next = new Map(), pts = new Map();
        function edge(ax, ay, bx, by) {
            var va = f[ay * W + ax], vb = f[by * W + bx], t = va / (va - vb), key = (Math.min(ay, by) * W + Math.min(ax, bx)) * 2 + (ax === bx ? 1 : 0);
            if (!pts.has(key)) pts.set(key, [(x0 + (ax - 1 + (bx - ax) * t) / N) * T, (y0 + (ay - 1 + (by - ay) * t) / N) * T]);
            return key;
        }
        for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) {
            var A = f[j * W + i] > 0, B = f[j * W + i + 1] > 0, C = f[(j + 1) * W + i + 1] > 0, D = f[(j + 1) * W + i] > 0;
            if (A === B && B === C && C === D) continue;
            var top = A !== B ? edge(i, j, i + 1, j) : 0, right = B !== C ? edge(i + 1, j, i + 1, j + 1) : 0, bottom = D !== C ? edge(i, j + 1, i + 1, j + 1) : 0, left = A !== D ? edge(i, j, i, j + 1) : 0;
            // Walk with the inside on the right hand
            var code = (A ? 8 : 0) | (B ? 4 : 0) | (C ? 2 : 0) | (D ? 1 : 0), S = [];
            switch (code) {
                case 1: S = [[left, bottom]]; break; case 2: S = [[bottom, right]]; break; case 3: S = [[left, right]]; break; case 4: S = [[right, top]]; break;
                case 5: S = [[left, top], [right, bottom]]; break; case 6: S = [[bottom, top]]; break; case 7: S = [[left, top]]; break; case 8: S = [[top, left]]; break;
                case 9: S = [[top, bottom]]; break; case 10: S = [[top, right], [bottom, left]]; break; case 11: S = [[top, right]]; break; case 12: S = [[right, left]]; break;
                case 13: S = [[right, bottom]]; break; case 14: S = [[bottom, left]]; break;
            }
            S.forEach(function (s) { next.set(s[0], s[1]); });
        }
        var path = new Path2D(), loops = [];
        while (next.size) {
            var start = next.keys().next().value, cur = start, loop = [];
            while (next.has(cur)) { loop.push(pts.get(cur)); var nk = next.get(cur); next.delete(cur); cur = nk; }
            if (loop.length < 3) continue;
            loops.push(loop);
            // Rounded through the midpoints
            var L = loop.length, mid = function (p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }, m0 = mid(loop[L - 1], loop[0]);
            path.moveTo(m0[0], m0[1]);
            for (i = 0; i < L; i++) { var mm = mid(loop[i], loop[(i + 1) % L]); path.quadraticCurveTo(loop[i][0], loop[i][1], mm[0], mm[1]); }
            path.closePath();
        }
        path.loops = loops; path.any = loops.length > 0;
        return path;
    }

    /* ---------- Patches ---------- */

    var patterns = {};
    function pattern(g, name, px) {
        var key = name + px, p = patterns[key]; if (p) return p;
        var s = Rendered.sprite(name); if (!s) return null;
        var n = s.tile || 6, c = document.createElement('canvas'); c.width = c.height = n * px;
        var cg = c.getContext('2d'), f = s.f[0]; cg.imageSmoothingEnabled = true; cg.imageSmoothingQuality = 'high'; var im = Rendered.image(s, f);
        // Once a little too big, so the rim stays solid, then once exactly
        cg.drawImage(im, f[1], f[2], f[3], f[4], -3, -3, c.width + 6, c.height + 6); cg.drawImage(im, f[1], f[2], f[3], f[4], 0, 0, c.width, c.height);
        p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(T / px)); return (patterns[key] = p);
    }
    function fillWith(g, name, px, path, fallback) { g.fillStyle = pattern(g, name, px) || fallback || '#888'; if (path) g.fill(path); }
    function shift(g, dx, dy, fn) { g.save(); g.translate(dx, dy); fn(); g.restore(); }

    // A soft wash of colour over the ground, from a function of position
    function wash(g, x0, y0, w, h, step, fn) {
        var c = document.createElement('canvas'); c.width = w * step; c.height = h * step; var cg = c.getContext('2d'), id = cg.createImageData(c.width, c.height), d = id.data, any = false;
        for (var j = 0; j < c.height; j++) for (var i = 0; i < c.width; i++) {
            var v = fn(x0 + (i + 0.5) / step, y0 + (j + 0.5) / step); if (!v || v[3] <= 0) continue;
            var k = (j * c.width + i) * 4; d[k] = v[0]; d[k + 1] = v[1]; d[k + 2] = v[2]; d[k + 3] = v[3] * 255; any = true;
        }
        if (!any) return; cg.putImageData(id, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, x0 * T, y0 * T, w * T, h * T);
    }
    // Distance (in tiles, up to max) from a point to the nearest tile matching test
    function near(m, x, y, test, max) {
        var best = max, tx = Math.floor(x), ty = Math.floor(y), r = Math.ceil(max);
        for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) {
            var X = tx + i, Y = ty + j; if (X < 0 || Y < 0 || X >= m.W || Y >= m.H || !test(m.tiles[Y][X])) continue;
            var dx = Math.max(X - x, 0, x - X - 1), dy = Math.max(Y - y, 0, y - Y - 1), q = Math.hypot(dx, dy); if (q < best) best = q;
        }
        return best;
    }

    /* ---------- One chunk ---------- */

    function groundChar(m, x, y) { var G = m.town; if (!G) return ' '; var r = G.rows[y - G.y0]; return (r && r[x - G.x0]) || ' '; }

    function bake(m, cx, cy, px) {
        var c = document.createElement('canvas'); c.width = c.height = CH * px;
        var g = c.getContext('2d'), k = px / T, S = setFor(m), x0 = cx * CH, y0 = cy * CH;
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.setTransform(k, 0, 0, k, -x0 * T * k, -y0 * T * k);
        var B = { m: m, g: g, S: S, px: px, x0: x0, y0: y0, X: x0 - 2, Y: y0 - 2, W: CH + 4, H: CH + 4, foam: null };
        if (S.room) room(B); else if (m.id === 'earth') island(B); else floating(B);
        // Shadows of things that never move or change
        (m.props || []).forEach(function (p) { if (still(p) && p.x > x0 - 7 && p.x < x0 + CH + 7 && p.y > y0 - 3 && p.y < y0 + CH + 7) Rendered.shadow(g, p.sprite, (p.x + (p.footprint || [1, 1])[0] / 2) * T, (p.y + 0.5) * T); });
        var clip = new Path2D(); clip.rect(x0 * T, y0 * T, CH * T, CH * T);
        if (B.foam) for (var y = y0; y < y0 + CH; y++) for (var x = x0; x < x0 + CH; x++) if (m.tiles[y] && m.tiles[y][x] === 14) clip.rect(x * T, y * T, T, T);
        return { c: c, foam: B.foam, clip: clip };
    }
    function still(p) { return !p.hideFlag && !p.doneFlag && p.kind !== 'cache' && p.sprite !== 'boatMabel'; }
    function path(B, inside, level, wander, seed) { return outline(B.m, B.X, B.Y, B.W, B.H, inside, level, wander, seed); }

    // Turf (or any raised layer): a soft shadow, a dark side, the top, and a lit rim
    function raised(B, p, name, edge, lift, fallback) {
        var g = B.g; if (!p.any) return;
        g.save(); g.shadowColor = 'rgba(38,26,48,.42)'; g.shadowBlur = 7 * B.px / T; g.shadowOffsetY = (lift + 2) * B.px / T; g.shadowOffsetX = 1.2 * B.px / T; g.fillStyle = edge; g.fill(p); g.restore();
        shift(g, 0, lift, function () { g.fillStyle = edge; g.fill(p); });
        fillWith(g, name, B.px, p, fallback);
        g.save(); g.clip(p); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,215,.26)'; g.stroke(p); g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,215,.10)'; g.stroke(p); g.restore();
    }
    // Something sunk into the ground: shaded along its top edge
    function sunk(B, p, name, fallback, a) {
        var g = B.g; if (!p.any) return; fillWith(g, name, B.px, p, fallback);
        g.save(); g.clip(p); shift(g, 0, 1.5, function () { g.lineWidth = 7; g.strokeStyle = 'rgba(50,28,30,' + (a || 0.16) + ')'; g.stroke(p); g.lineWidth = 3; g.stroke(p); }); g.restore();
    }

    function island(B) {
        var m = B.m, g = B.g, S = B.S;
        var wet = function (x, y) { return m.tiles[y] && m.tiles[y][x] === 1; }, land = function (t, x, y) { return t !== 1 && !(t === 14 && (wet(x, y - 1) || wet(x, y + 1) || wet(x - 1, y) || wet(x + 1, y))); }, isPave = function (t) { return t === 12; };
        // Shallows: paler and greener towards the shore
        wash(g, B.X, B.Y, B.W, B.H, 4, function (x, y) { var d = near(m, x, y, function (t) { return t !== 1 && t !== 14; }, 3); return d >= 3 ? null : [150, 238, 220, 0.62 * Math.pow(1 - d / 3, 1.6)]; });
        var shore = path(B, land, 0.5, 0.34, 30);
        if (shore.any && shore.loops) {
            // Wet sand, seen through the last of the water
            g.save(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(214,178,122,.30)'; g.lineWidth = 26; g.stroke(shore); g.strokeStyle = 'rgba(220,186,130,.45)'; g.lineWidth = 13; g.stroke(shore); g.restore();
            fillWith(g, S.sand, B.px, shore, '#f1dcae');
            g.save(); g.clip(shore); g.strokeStyle = 'rgba(168,118,66,.20)'; g.lineWidth = 30; g.stroke(shore); g.strokeStyle = 'rgba(168,118,66,.24)'; g.lineWidth = 12; g.stroke(shore); g.restore();
            var coast = false; for (var yy = B.Y; yy < B.Y + B.H && !coast; yy++) for (var xx = B.X; xx < B.X + B.W; xx++) if (m.tiles[yy] && m.tiles[yy][xx] === 1) { coast = true; break; }
            if (coast) B.foam = [shore, path(B, land, 0.30, 0.42, 31), path(B, land, 0.12, 0.36, 33)];
        }
        var gc = function (ch) { return function (t, x, y) { return groundChar(m, x, y) === ch; }; };
        sunk(B, path(B, function (t, x, y) { return t === 3 && groundChar(m, x, y) !== 'f'; }, 0.34, 0.30, 32), S.dirt, '#cf9f69');
        sunk(B, path(B, gc('f'), 0.45, 0.10, 34), S.field, '#7c4f30', 0.3);
        sunk(B, path(B, isPave, 0.34, 0.20, 35), S.pave, '#cdbb9d');
        var sq = path(B, function (t, x, y) { return groundChar(m, x, y) === 's' && t === 12; }, 0.5, 0.0, 36);
        if (sq.any) { fillWith(g, S.square, B.px, sq, '#e6d8bd'); g.save(); g.lineWidth = 4; g.strokeStyle = 'rgba(96,72,52,.45)'; g.stroke(sq); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,248,228,.5)'; shift(g, -0.6, -1.2, function () { g.stroke(sq); }); g.restore(); }
        var turf = path(B, function (t) { return t === 0 || t === 13; }, 0.5, 0.30, 37);
        raised(B, turf, S.ground, S.edge, 3.2, '#7fc04f');
        if (turf.any) { g.save(); g.clip(turf);
            // Sunny and shady patches, so a big meadow isn't one flat green
            wash(g, B.X, B.Y, B.W, B.H, 2, function (x, y) { var n = U.noise(x / 6, y / 6, 61) * 0.65 + U.noise(x / 2.4, y / 2.4, 62) * 0.35; return n > 0.52 ? [255, 236, 120, (n - 0.52) * 0.62] : [18, 96, 92, (0.52 - n) * 0.72]; });
            g.restore(); }
        details(B, function (t) { return t === 0; });
        banks(B); boards(B);
    }

    // Small things lying about, and tufts along the edges of the turf
    function details(B, on) {
        var m = B.m, S = B.S, g = B.g; if (!S.decals) return;
        for (var y = B.Y; y < B.Y + B.H; y++) for (var x = B.X; x < B.X + B.W; x++) {
            if (!m.tiles[y] || !on(m.tiles[y][x])) continue;
            var patch = U.noise(x / 4.5, y / 4.5, 71), n = hash(x, y, 72) < 0.10 + patch * 0.5 ? 1 : 0;
            if (S.sparse) n = hash(x, y, 72) < S.sparse ? 1 : 0;
            for (var i = 0; i < n; i++) {
                var dx = 0.15 + hash(x, y, 80 + i) * 0.7, dy = 0.15 + hash(x, y, 90 + i) * 0.7, name = S.decals[Math.floor(hash(x, y, 95 + i) * S.decals.length)];
                if (/flower/.test(name) && patch < 0.5) name = 'tuft2';
                var s = 0.55 + hash(x, y, 99 + i) * 0.4; if (S.sparse) s += 0.15;
                g.save(); g.translate((x + dx) * T, (y + dy) * T); g.scale(hash(x, y, 101) > 0.5 ? s : -s, s); g.globalAlpha = S.sparse ? 1 : 0.92; if (S.sparse) Rendered.shadow(g, name, 0, 0); Rendered.draw(g, name, 0, 0); g.restore();
            }
        }
    }

    // Banks and cliffs between terraces: stacked stones with turf hanging over the top
    function banks(B) {
        var m = B.m, g = B.g, S = B.S, is = function (x, y) { return m.tiles[y] && m.tiles[y][x] === 13; };
        var body = path(B, function (t) { return t === 13; }, 0.42, 0.12, 41);
        if (!body.any) return;
        // The bank's shadow on the ground at its foot
        g.save(); g.shadowColor = 'rgba(30,20,50,.55)'; g.shadowBlur = 12 * B.px / T; g.shadowOffsetY = 7 * B.px / T; g.shadowOffsetX = 4 * B.px / T; g.fillStyle = S.dark; g.fill(body); g.restore();
        if (S.bank) { var side = path(B, function (t, x, y) { return t === 13 && !is(x - 1, y) && !is(x + 1, y) && (is(x, y - 1) || is(x, y + 1)); }, 0.42, 0.12, 41); if (side.any) fillWith(g, S.ground, B.px, side, S.dark); }
        for (var y = B.Y - 1; y < B.Y + B.H + 1; y++) for (var x = B.X - 1; x < B.X + B.W + 1; x++) {
            if (!is(x, y)) continue;
            var thin = !is(x - 1, y) && !is(x + 1, y);
            if (thin && (is(x, y - 1) || is(x, y + 1))) {
                // A bank running away from you: tumbled rocks and plants, never the same twice running
                var bv = S.bank + ((y * 5 + Math.floor(hash(x, y >> 2, 48) * 4)) % 4); g.save(); g.translate((x + 0.5 + (hash(x, y, 49) - 0.5) * 0.14) * T, (y + 0.5) * T); g.scale(hash(x, y, 50) > 0.5 ? 1.12 : -1.12, 1.12); Rendered.shadow(g, bv, 0, 0); Rendered.draw(g, bv, 0, 0); g.restore(); continue;
            }
            var v = Math.floor(hash(x, y, 44) * S.rocks); g.save(); g.translate((x + 0.5) * T, (y + 0.92) * T); if (hash(x, y, 46) > 0.5) g.scale(-1, 1); if (thin) g.scale(0.92, 0.92); Rendered.draw(g, S.rock + v, 0, 0); g.restore();
            // Darker towards the foot, lighter at the top
            if (!thin) { var foot = !is(x, y + 1); if (foot) { var gr = g.createLinearGradient(0, y * T, 0, (y + 1) * T); gr.addColorStop(0, 'rgba(40,24,50,0)'); gr.addColorStop(1, 'rgba(40,24,50,.34)'); g.fillStyle = gr; g.fillRect(x * T, y * T, T + 0.5, T); } }
        }
        // Turf hanging over the top
        for (y = B.Y - 1; y < B.Y + B.H + 1; y++) for (x = B.X - 1; x < B.X + B.W + 1; x++) if (is(x, y) && !is(x, y - 1) && (is(x - 1, y) || is(x + 1, y))) { var h2 = hash(x, y, 43); g.save(); g.translate((x + 0.5) * T, (y + 0.02) * T); g.scale(h2 > 0.5 ? 1 : -1, 1); Rendered.draw(g, S.lip + Math.floor(h2 * 3), 0, 0); g.restore(); }
        // Steps up them
        for (var y2 = B.Y - 1; y2 < B.Y + B.H + 1; y2++) for (var x2 = B.X - 1; x2 < B.X + B.W + 1; x2++) if (groundChar(m, x2, y2) === '=') {
            Rendered.draw(g, S.step, (x2 + 0.5) * T, (y2 + 0.5) * T);
            [[-1, 0], [1, 1]].forEach(function (d) {
                if (groundChar(m, x2 + d[0], y2) === '=') return;
                var X = (x2 + d[1]) * T, gr = g.createLinearGradient(X, 0, X - d[0] * 11, 0); gr.addColorStop(0, 'rgba(40,24,50,.5)'); gr.addColorStop(1, 'rgba(40,24,50,0)'); g.fillStyle = gr; g.fillRect(d[0] < 0 ? X : X - 11, y2 * T, 11, T);
            });
        }
    }

    // Jetties, bridges and boardwalks
    function boards(B) {
        var m = B.m, g = B.g, S = B.S, is = function (x, y) { return m.tiles[y] && m.tiles[y][x] === 14; }, seen = false;
        for (var y = B.Y; y < B.Y + B.H; y++) for (var x = B.X; x < B.X + B.W; x++) {
            if (!is(x, y)) continue; seen = true;
            var X = x * T, Y = y * T, up = is(x, y - 1), dn = is(x, y + 1), lf = is(x - 1, y), rt = is(x + 1, y), vert = (up || dn) && !(lf && rt && !(up && dn));
            if (!dn) { g.fillStyle = 'rgba(20,40,80,.30)'; g.fillRect(X, Y + T, T, 9); g.fillStyle = S.post; if (!lf) g.fillRect(X + 2, Y + T - 2, 5, 13); if (!rt) g.fillRect(X + T - 7, Y + T - 2, 5, 13); g.fillStyle = 'rgba(40,22,30,.55)'; g.fillRect(X, Y + T - 1, T, 4); }
            else if (!rt) { g.fillStyle = 'rgba(20,40,80,.22)'; g.fillRect(X + T, Y, 6, T); }
            g.save(); g.beginPath(); g.rect(X, Y, T + 0.3, T + 0.3); g.clip();
            if (vert) fillWith(g, S.boards, B.px, null); else { g.translate(X, Y); g.rotate(Math.PI / 2); g.translate(-X, -Y - T); fillWith(g, S.boards, B.px, null); }
            g.fillRect(X - T, Y - T, T * 3, T * 3); g.restore();
            g.fillStyle = 'rgba(255,240,210,.22)'; if (!up) g.fillRect(X, Y, T, 1.5); g.fillStyle = S.post;
            if (vert || !lf || !rt) { if (!lf) rail(g, X + 1, Y, T, S.post, y); if (!rt) rail(g, X + T - 5, Y, T, S.post, y); }
            if (!vert) { if (!up) railH(g, X, Y, T, S.post, x); if (!dn) railH(g, X, Y + T - 5, T, S.post, x); }
        }
        return seen;
    }
    function rail(g, x, y, h, c, n) { g.fillStyle = 'rgba(30,18,28,.35)'; g.fillRect(x + 1.5, y, 4, h + 0.4); g.fillStyle = c; g.fillRect(x, y, 4, h + 0.4); g.fillStyle = 'rgba(255,235,205,.35)'; g.fillRect(x, y, 1.4, h + 0.4); if (n % 2 === 0) post(g, x + 2, y + 12, c); }
    function railH(g, x, y, w, c, n) { g.fillStyle = 'rgba(30,18,28,.35)'; g.fillRect(x, y + 1.5, w + 0.4, 4); g.fillStyle = c; g.fillRect(x, y, w + 0.4, 4); g.fillStyle = 'rgba(255,235,205,.35)'; g.fillRect(x, y, w + 0.4, 1.4); if (n % 2 === 0) post(g, x + 12, y + 2, c); }
    function post(g, x, y, c) { g.fillStyle = 'rgba(30,18,28,.4)'; g.beginPath(); g.ellipse(x + 1.5, y + 1, 4.6, 3.6, 0, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(x - 3.6, y - 7, 7.2, 7); g.beginPath(); g.ellipse(x, y, 3.6, 2.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,238,214,.5)'; g.beginPath(); g.ellipse(x, y - 7, 3.6, 2.6, 0, 0, 7); g.fill(); }


    // A world floating in space: solid ground with a thick, rocky edge that falls away into the dark
    function floating(B) {
        var m = B.m, g = B.g, S = B.S, solid = function (t) { return t !== 11 && t !== 14; }, isSpace = function (x, y) { var r = m.tiles[y]; return !r || r[x] === undefined || r[x] === 11 || r[x] === 14; };
        B.Y -= 2; B.H += 2;                         // the rock hanging below the edge reaches down into the next tiles
        var top = path(B, solid, 0.5, S.deck ? 0 : 0.34, 30); if (!top.any) return;
        // Layers of rock, darkest at the bottom
        var D = S.deck ? 34 : S.lip ? 40 : 58, cols = S.side, n = 14;
        for (var i = 0; i < n; i++) { var q = i / (n - 1), c = [0, 1, 2].map(function (k) { return Math.round(cols[0][k] + (cols[1][k] - cols[0][k]) * q); }); shift(g, 0, D * (1 - q), function () { g.globalAlpha = i === 0 ? 0.55 : 1; g.fillStyle = 'rgb(' + c + ')'; g.fill(top); g.globalAlpha = 1; }); }
        // Real rock along every edge that faces you
        for (var row = S.lip ? 0 : 1; row >= 0; row--) for (var y = B.Y - 1; y < B.Y + B.H; y++) for (var x = B.X - 1; x < B.X + B.W + 1; x++) {
            if (isSpace(x, y) || !isSpace(x, y + 1)) continue;
            var h = hash(x, y, 43 + row); g.save(); g.translate((x + 0.5) * T, (y + 1.78 + row * 0.62) * T); if (!S.deck) { g.scale(h > 0.5 ? 1 : -1, 1); if (row) g.scale(0.92, 0.9); }
            if (!row || !S.deck) { if (row && isSpace(x - 1, y) !== isSpace(x + 1, y)) { g.restore(); continue; } Rendered.draw(g, S.rock + (S.deck ? 0 : Math.floor(hash(x, y, 47 + row) * 3)), 0, 0); }
            g.restore();
            if (row) { var dk = g.createLinearGradient(0, (y + 1.5) * T, 0, (y + 2.6) * T); }
        }
        // The top: what you walk on
        g.save(); g.shadowColor = 'rgba(10,6,26,.6)'; g.shadowBlur = 7 * B.px / T; g.shadowOffsetY = 4 * B.px / T; g.fillStyle = 'rgb(' + cols[1] + ')'; g.fill(top); g.restore();
        fillWith(g, S.ground, B.px, top, '#999');
        g.save(); g.clip(top); g.lineWidth = 3.2; g.strokeStyle = 'rgba(255,255,255,.34)'; g.stroke(top); g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.12)'; g.stroke(top);
        if (!S.deck) wash(g, B.X, B.Y, B.W, B.H, 2, function (x, y) { var n = U.noise(x / 6, y / 6, 61) * 0.65 + U.noise(x / 2.4, y / 2.4, 62) * 0.35; return n > 0.52 ? S.sunny.concat((n - 0.52) * 0.7) : S.shady.concat((0.52 - n) * 0.9); });
        g.restore();
        // Craters, then streets
        (m.craters || []).forEach(function (c) { var x = (c.x + 0.5) * T, y = (c.y + 0.5) * T; if (S.crater && c.x + c.r * 1.5 > B.X && c.x - c.r * 1.5 < B.X + B.W && c.y + c.r * 1.5 > B.Y && c.y - c.r * 1.5 < B.Y + B.H) { g.save(); g.clip(top); g.translate(x, y); g.scale(c.r * 0.92, c.r * 0.92); g.globalAlpha = 0.92; Rendered.draw(g, S.crater, 0, 0); g.restore(); } });
        var gc = function (ch) { return function (t, x, y) { return groundChar(m, x, y) === ch && t !== 11; }; };
        if (S.field && m.town) { var fd = path(B, gc('f'), 0.45, 0.3, 34); sunk(B, fd, S.field, '#4ab498', 0.2); var dt = path(B, gc('d'), 0.4, 0.3, 35); if (dt.any) { g.save(); g.clip(dt); g.fillStyle = S.dirt; g.fillRect((B.X - 1) * T, (B.Y - 1) * T, (B.W + 2) * T, (B.H + 2) * T); g.lineWidth = 5; g.strokeStyle = 'rgba(80,20,50,.16)'; g.stroke(dt); g.restore(); } }
        var street = path(B, function (t) { return t === 12; }, 0.5, S.town ? 0.06 : 0.16, 35);
        if (street.any) {
            // Kerbstones round the paving
            g.save(); g.lineJoin = 'round'; g.shadowColor = 'rgba(20,10,40,.4)'; g.shadowBlur = 5 * B.px / T; g.shadowOffsetY = 2 * B.px / T; g.lineWidth = 6; g.strokeStyle = S.kerb; g.stroke(street); g.restore(); g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.35)'; shift(g, 0, -1.6, function () { g.stroke(street); }); g.restore();
            fillWith(g, S.pave, B.px, street, S.kerb); g.save(); g.clip(street); g.lineWidth = 5; g.strokeStyle = 'rgba(30,14,46,.16)'; g.stroke(street); g.restore();
            var sq = S.square && path(B, function (t, x, y) { return t === 12 && groundChar(m, x, y) === 's'; }, 0.5, 0, 36); if (sq && sq.any) { fillWith(g, S.square, B.px, sq, S.kerb); g.save(); g.lineWidth = 4; g.strokeStyle = S.kerb; g.stroke(sq); g.restore(); }
        }
        if (!S.deck) details(B, function (t) { return t === 10; });
        if (S.lip) banks(B); boards(B);
    }

    // Indoors: a doll's house with the front taken off. A floor, a back wall you look at, thick cut walls round it
    var ROOMS = {
        apartment: { floor: 'g_wood', wall: ['#7f9a86', '#6c8a76'], band: '#efe3c8', stripe: 'rgba(255,240,205,.16)', trim: '#8a5a3c', cut: '#d9c7a4' },
        station: { floor: 'g_platform', wall: ['#f3e6cc', '#e6d5b6'], band: '#3f9a94', tiles: 'rgba(150,120,90,.20)', trim: '#2f7f7a', cut: '#8f8a92' },
        office: { floor: 'g_carpet', wall: ['#dfe4ee', '#cdd4e2'], band: '#8f9cb4', trim: '#5f6f94', cut: '#aab4c8' }
    };
    function room(B) {
        var m = B.m, g = B.g, R = ROOMS[m.id] || ROOMS.office, W = m.W, H = m.H, x0 = T, x1 = (W - 1) * T, y1 = (H - 1) * T, tr = null, i;
        for (i = 0; i < H; i++) if (m.tiles[i][Math.floor(W / 2)] === 22) { if (tr === null) tr = i; }
        // The walls' cut tops
        g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26 * B.px / T; g.shadowOffsetY = 12 * B.px / T; g.fillStyle = R.cut; rr(g, T * 0.5, -T * 0.42, W * T - T, H * T + T * 0.04, 12); g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,.28)'; rr(g, T * 0.5, -T * 0.42, W * T - T, H * T + T * 0.04, 12); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke();
        // Floor
        g.fillStyle = pattern(g, R.floor, B.px) || '#a8784e'; g.fillRect(x0, 2 * T, x1 - x0, y1 - 2 * T);
        if (tr !== null) {
            // The platform's edge, and the track beyond it
            var ty = tr * T; g.fillStyle = '#3a3640'; g.fillRect(0, ty, W * T, 2 * T); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, ty, W * T, 9);
            for (i = Math.floor(B.x0 * 2); i < Math.min(W, B.x0 + CH + 1) * 2; i++) { g.fillStyle = '#6a5040'; rr(g, i * T / 2 + 2, ty + 14, 9, 42, 2); g.fill(); g.fillStyle = 'rgba(255,230,200,.2)'; g.fillRect(i * T / 2 + 2, ty + 14, 9, 2); }
            [20, 46].forEach(function (d) { g.fillStyle = '#c3ccdb'; g.fillRect(0, ty + d, W * T, 4); g.fillStyle = '#5c6378'; g.fillRect(0, ty + d + 4, W * T, 3); });
            g.fillStyle = '#ffc93a'; g.fillRect(x0, ty - 15, x1 - x0, 6); g.fillStyle = '#efe7da'; g.fillRect(x0, ty - 6, x1 - x0, 6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x0, ty - 6, x1 - x0, 1.5);
        }
        // The back wall
        var wg = g.createLinearGradient(0, 0, 0, 2 * T); wg.addColorStop(0, R.wall[1]); wg.addColorStop(1, R.wall[0]); g.fillStyle = wg; g.fillRect(x0, 0, x1 - x0, 2 * T);
        if (R.stripe) { g.fillStyle = R.stripe; for (i = 0; i < (W - 2) * 2; i++) g.fillRect(x0 + i * T / 2, 0, T / 4, 2 * T); }
        if (R.tiles) { g.strokeStyle = R.tiles; g.lineWidth = 1; g.beginPath(); for (i = 0; i <= 8; i++) { g.moveTo(x0, i * 8); g.lineTo(x1, i * 8); } for (var j = 0; j < 8; j++) for (i = 0; i < W * 2; i++) { var tx = x0 + i * 16 + (j % 2) * 8; if (tx < x1) { g.moveTo(tx, j * 8); g.lineTo(tx, j * 8 + 8); } } g.stroke(); }
        g.fillStyle = R.band; g.fillRect(x0, 2 * T - 17, x1 - x0, 17); g.fillStyle = R.trim; g.fillRect(x0, 2 * T - 20, x1 - x0, 3); g.fillRect(x0, 2 * T - 5, x1 - x0, 5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x0, 2 * T - 5, x1 - x0, 1.4); g.fillStyle = R.trim; g.fillRect(x0, 0, x1 - x0, 4);
        // Soft corners
        function shade(ax, ay, bx, by, x, y, w, h, a) { var q = g.createLinearGradient(ax, ay, bx, by); q.addColorStop(0, 'rgba(30,16,46,' + a + ')'); q.addColorStop(1, 'rgba(30,16,46,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); }
        shade(0, 2 * T, 0, 2.9 * T, x0, 2 * T, x1 - x0, T, 0.42); shade(x0, 0, x0 + T, 0, x0, 0, T, y1, 0.34); shade(x1, 0, x1 - T, 0, x1 - T, 0, T, y1, 0.34); if (tr === null) shade(0, y1, 0, y1 - T * 0.7, x0, y1 - T * 0.7, x1 - x0, T * 0.7, 0.26);
    }
    function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

    /* ---------- Chunks on screen ---------- */

    var chunks = new Map(), LIMIT = 60, lastMap = null, stamp = 0;
    function draw(ctx, m, view, budget) {
        var px = Math.round(view.k * T); if (lastMap !== m.id + px) { chunks.clear(); if (lastMap && lastMap !== m.id + px) patterns = {}; lastMap = m.id + px; }
        var x0 = Math.floor(view.x / (CH * T)), y0 = Math.floor(view.y / (CH * T)), x1 = Math.floor((view.x + view.w) / (CH * T)), y1 = Math.floor((view.y + view.h) / (CH * T)), out = []; stamp++;
        for (var y = Math.max(0, y0); y <= Math.min(Math.ceil(m.H / CH) - 1, y1); y++) for (var x = Math.max(0, x0); x <= Math.min(Math.ceil(m.W / CH) - 1, x1); x++) {
            var c = get(m, x, y, px); out.push(c); ctx.imageSmoothingEnabled = false; ctx.drawImage(c.c, x * CH * T, y * CH * T, CH * T, CH * T);
        }
        ctx.imageSmoothingEnabled = true;
        // Get the next ones ready before they're needed: one a frame
        if (budget !== 0) for (var r = 0; r < 1; r++) {
            var todo = null;
            for (y = Math.max(0, y0 - 1); y <= Math.min(Math.ceil(m.H / CH) - 1, y1 + 1) && !todo; y++) for (x = Math.max(0, x0 - 1); x <= Math.min(Math.ceil(m.W / CH) - 1, x1 + 1); x++) if (!chunks.has(x + ',' + y)) { todo = [x, y]; break; }
            if (todo) get(m, todo[0], todo[1], px);
        }
        if (chunks.size > LIMIT) { var old = Array.from(chunks.entries()).sort(function (a, b) { return a[1].t - b[1].t; }); for (var i = 0; i < old.length && chunks.size > LIMIT - 8; i++) if (old[i][1].t !== stamp) chunks.delete(old[i][0]); }
        return out;
    }
    function get(m, x, y, px) { var key = x + ',' + y, c = chunks.get(key); if (!c) { c = bake(m, x, y, px); chunks.set(key, c); } c.t = stamp; return c; }

    return { still: still, draw: draw, SETS: SETS, clear: function () { chunks.clear(); patterns = {}; }, chunk: CH, outline: outline, raised: raised };
}());
