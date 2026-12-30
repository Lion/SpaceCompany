/*
 * render.js
 * Draws the world. The whole scene, light and weather included, is drawn on a small canvas
 * where one pixel is one pixel of the art (24 to a tile), then scaled up by a whole number,
 * so nothing is ever blurred and every pixel on screen is the same size. Only lettering is
 * drawn at full size, on top.
 * World units are 32 per tile; 'px' here always means pixels of the art: world * 0.75.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE, U = SC.util, hash = U.hash, P = 24, K = P / TILE, SHADE = '#221230';
    var canvas = SC.canvas, screen = canvas.getContext('2d', { alpha: false });
    var view = { w: 0, h: 0, dpr: 1, scale: 1, camX: 0, camY: 0 };
    var FONT = '"Valley", "Trebuchet MS", sans-serif';
    function canvasOf(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

    var buf = canvasOf(1, 1), ctx = buf.getContext('2d', { alpha: false }), lm = canvasOf(1, 1), lctx = lm.getContext('2d', { alpha: false }), gm = canvasOf(1, 1), gctx = gm.getContext('2d'), first = null;
    var Z = 2, W = 0, H = 0, CX = 0, CY = 0, sky = null;     // screen pixels per px, size of the view and the camera, in px
    function resize() {
        view.dpr = Math.min(window.devicePixelRatio || 1, 3); view.w = window.innerWidth; view.h = window.innerHeight;
        var m = SC.map && SC.map(), css = Math.min(view.w, view.h) < 560 ? 1.8 : view.w > 2000 ? 3 : 2;
        Z = Math.max(1, Math.round(css * view.dpr));
        // Rooms are small: move in until one fills the screen
        view.room = m && (m.look || {}).room ? m.id : null;
        if (view.room) while (Z < css * 2 * view.dpr && (Z + 1) * (m.W + 0.2) * P <= view.w * view.dpr && (Z + 1) * (m.H + 0.6) * P <= view.h * view.dpr) Z++;
        view.scale = Z * K / view.dpr;
        canvas.width = Math.round(view.w * view.dpr); canvas.height = Math.round(view.h * view.dpr);
        W = Math.ceil(canvas.width / Z) + 2; H = Math.ceil(canvas.height / Z) + 2;
        [buf, lm, gm].forEach(function (c) { c.width = W; c.height = H; }); sky = null;
        ctx.imageSmoothingEnabled = lctx.imageSmoothingEnabled = false;
        var real = window.devicePixelRatio || 1; document.documentElement.style.setProperty('--px', Math.max(1, Math.round(real * 2)) / real + 'px');   // the panels' lettering: see pixel.css
    }

    /* ---------- The light in each place ---------- */

    // air: what everything is multiplied by; lamps: how much windows and lamps show (0-1); sky: dark to light, for the space around it
    var AIR = {
        apartment: { air: [176, 166, 196], lamps: 0.8 }, station: { air: [226, 218, 226], lamps: 0.6 }, office: { air: [196, 198, 222], lamps: 0.7 },
        moon: { air: [246, 246, 255], lamps: 0.4, sky: ['#0a0c26', '#11153a', '#1a1f50', '#262b68'], body: ['sky_earth', 0.84, 0.2] },
        venus: { air: [255, 246, 222], lamps: 0.4, sky: ['#a84f2e', '#c46a35', '#dd8a42', '#f0ab58'], stars: false },
        mars: { air: [255, 240, 226], lamps: 0.45, sky: ['#1e0d20', '#32142c', '#4b1c38', '#6b2a42'] },
        belt: { air: [240, 230, 236], lamps: 0.6, sky: ['#0b0819', '#141029', '#20193b', '#2f2450'] },
        europa: { air: [244, 248, 255], lamps: 0.45, sky: ['#08112f', '#0f1d49', '#182c66', '#254386'], body: ['sky_jupiter', 0.86, 0.16] },
        titan: { air: [248, 238, 208], lamps: 0.6, sky: ['#4a3a22', '#64502a', '#806835', '#9c8142'], stars: false, body: ['sky_saturn', 0.16, 0.18] },
        sol: { air: [255, 226, 200], lamps: 0.6, sky: ['#2c0c14', '#4d1519', '#7c261d', '#b04a24'], body: ['sky_sun', 0.93, 0.5] },
        proxima: { air: [255, 240, 236], lamps: 0.5, sky: ['#220a2a', '#38103a', '#54194a', '#762a58'], body: ['sky_redsun', 0.14, 0.16] },
        barnard: { air: [206, 214, 248], lamps: 0.85, sky: ['#080a26', '#0f133c', '#1a1f56', '#2a2f76'], body: ['sky_barnard', 0.84, 0.16] },
        sirius: { air: [255, 253, 246], lamps: 0.25, sky: ['#14205c', '#1e3180', '#2d48a4', '#4666c6'], body: ['sky_sirius', 0.86, 0.84] },
        hub: { air: [226, 220, 250], lamps: 0.8, sky: ['#0e0728', '#190d42', '#291560', '#3f2084'], body: ['sky_galaxy', 0.12, 0.7] },
        core: { air: [220, 204, 246], lamps: 0.9, sky: ['#070216', '#12062c', '#240c49', '#3f1468'], body: ['sky_blackhole', 0.5, 0.12] }
    };
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    var airs = {};
    function air(id) { return airs[id] || (airs[id] = Object.assign({}, AIR[id] || (AIR.moon), ((SC.data.worlds[id] || {}).air || (SC.data.maps[id] || {}).air))); }
    function mood(m) {
        if (m.id !== 'earth') {
            // A world's own `air` changes any of this. If it has nights (day.dark), it gets darker, and the lamps come up
            var A = air(m.id), dark = SC.darkness() / 0.6; if (!dark) return A;
            return { air: mix(A.air, A.night || [92, 100, 178], dark), lamps: Math.max(A.lamps, dark), dark: dark };
        }
        if (SC.reducedMotion) return { air: [255, 255, 255], lamps: 0 };
        var ph = (S.time % SC.DAY_LENGTH) / SC.DAY_LENGTH, L = 0.5 + 0.5 * Math.cos(ph * Math.PI * 2), n = SC.darkness() / 0.6, dusk = U.clamp(1 - Math.abs(L - 0.46) / 0.26, 0, 1), rain = SC.raining();
        var a = mix(mix([255, 255, 255], ph < 0.5 ? [255, 198, 158] : [240, 206, 226], dusk * 0.8), [92, 100, 178], n);
        if (rain) a = mix(a, [a[0] * 0.74, a[1] * 0.82, a[2] * 0.94], rain);
        return { air: a, lamps: Math.max(n, dusk * 0.35, rain * 0.45) };
    }
    // A pool of light in flat steps
    var pools = {};
    function pool(rgb, r) {
        r = Math.max(2, Math.round(r / 2) * 2); var k = rgb + r, c = pools[k]; if (c) return c;
        c = pools[k] = canvasOf(r * 2, r * 2); var g = c.getContext('2d'), id = g.createImageData(r * 2, r * 2), d = id.data, q = rgb.split(',');
        for (var y = 0; y < r * 2; y++) for (var x = 0; x < r * 2; x++) { var t = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r, a = t < 0.16 ? 1 : t < 0.30 ? 0.78 : t < 0.46 ? 0.56 : t < 0.62 ? 0.36 : t < 0.80 ? 0.19 : t < 1 ? 0.07 : 0, o = (y * r * 2 + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = a * 255; }
        g.putImageData(id, 0, 0); return c;
    }
    function light(g, x, y, r, rgb, a) { if (a <= 0.01) return; var c = pool(rgb, r); g.globalAlpha = Math.min(1, a); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); g.globalAlpha = 1; }
    var LIGHT = { win: '255,190,110', lamp: '255,206,130', fire: '255,146,70' };
    function toRgb(c) { if (LIGHT[c]) return LIGHT[c]; if (c && c.charAt(0) === '#') { var n = parseInt(c.slice(1), 16); return (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); } return c; }

    /* ---------- Drawing in px ---------- */

    function box(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
    function put(name, x, y, frame) { first = first || [name, x, y, frame]; return Pixels.draw(ctx, name, Math.round(x) - CX, Math.round(y) - CY, frame); }
    // Leaning by whole pixels: the picture in three bands, the top one furthest over
    function lean(name, x, y, frame, by) {
        var s = Pixels.sprite(name); if (!s) return; by = Math.round(by); if (!by) return put(name, x, y, frame);
        var f = s.f[(frame || 0) % s.f.length], im = Pixels.image(s, f), X = Math.round(x) - CX + f[5], Y = Math.round(y) - CY + f[6], h1 = Math.round(f[4] * 0.42), h2 = Math.round(f[4] * 0.72), half = by > 0 ? Math.floor(by / 2) : Math.ceil(by / 2);
        ctx.drawImage(im, f[1], f[2], f[3], h1, X + by, Y, f[3], h1); ctx.drawImage(im, f[1], f[2] + h1, f[3], h2 - h1, X + half, Y + h1, f[3], h2 - h1); ctx.drawImage(im, f[1], f[2] + h2, f[3], f[4] - h2, X, Y + h2, f[3], f[4] - h2);
    }
    // Standing in a pool (a room's `wade`: ovals of water, [x, y, how wide, how deep] in tiles): what's under the water isn't drawn
    function wading(x, y) { return (SC.map().wade || []).some(function (q) { return Math.pow((x / P - q[0]) / q[2], 2) + Math.pow(((y - 7) / P - q[1]) / q[3], 2) < 1; }); }
    function person(name, x, y, frame) {
        if (!wading(x, y)) return put(name, x, y, frame);
        var X = Math.round(x) - CX, Y = Math.round(y) - CY; ctx.save(); ctx.beginPath(); ctx.rect(X - 40, Y - 80, 80, 78); ctx.clip(); put(name, x, y + 9, frame); ctx.restore();
        var c = PixelGround.ground((SC.worldOf(S.map) || {}).id || S.map).water; ctx.fillStyle = c ? 'rgb(' + c[4].map(Math.round) + ')' : '#d9f7f2'; ctx.fillRect(X - 11, Y - 2, 22, 1); ctx.fillRect(X - 8, Y, 16, 1);
    }
    function footShadow(x, y, w) { x = Math.round(x) - CX; y = Math.round(y) - CY; ctx.fillStyle = 'rgba(30,22,66,.35)'; ctx.fillRect(x - w + 1, y - 2, w * 2 - 2, 4); ctx.fillRect(x - w, y - 1, w * 2, 2); }
    function anchor(p) { return { x: (p.x + (p.footprint || [1, 1])[0] / 2) * P, y: (p.y + 0.5) * P }; }
    function buildingAnchor(type, x, y) { var f = SC.data.buildings[type].footprint || [1, 1]; return { x: (x - Math.floor((f[0] - 1) / 2) + f[0] / 2) * P, y: (y + 0.5) * P }; }
    function nodeName(n, st, i) { var def = SC.nodeDef(n); return st.hp <= 0 ? def.spriteDone : Pixels.pick(def.sprite, i); }
    function boxOf(e) {
        var m = SC.map(), x = (e.x + 0.5) * P, y = (e.y + 0.5) * P, name, a;
        if (e.kind === 'wild') { var wy = (e.w.fy - (e.w.z || 0) + 0.5) * P + 4, wx = (e.w.fx + 0.5) * P; return { x0: (wx - 9) / K, y0: (wy - 14) / K, x1: (wx + 9) / K, y1: (wy + 4) / K }; }
        if (e.kind === 'node') name = nodeName(m.nodes[e.i], S.nodes[S.map][e.i], e.i);
        else if (e.kind === 'building') { a = buildingAnchor(e.b.type, e.b.x, e.b.y); name = SC.tier(e.b).sprite; }
        else if (e.kind === 'prop') { a = anchor(e.prop); name = e.prop.sprite; }
        else if (e.kind === 'npc') { name = 'c_' + SC.lookOf(e.npc.look); if (e.npc.fx !== undefined) { x = (e.npc.fx + 0.5) * P; y = (e.npc.fy + 0.5) * P; } y += 7; }
        else name = 'lander';
        if (a) { x = a.x; y = a.y; }
        var s = Pixels.sprite(name); if (!s) return { x0: (x - P / 2) / K, y0: (y - P / 2) / K, x1: (x + P / 2) / K, y1: (y + P / 2) / K };
        var f = s.f[0], u = P / s.k; return { x0: (x + f[5] * u) / K, y0: (y + f[6] * u) / K, x1: (x + (f[5] + f[3]) * u) / K, y1: (y + (f[6] + f[4]) * u) / K };
    }
    var SWAY = /^(tree|sunflowers|flowers|tuft|wheat|carrots|moss|pods|reed|fern|bush|wish)/;
    function wind(x, y, time) { if (SC.reducedMotion) return 0; var s = Math.sin(time * 1.3 + x * 0.02 + y * 0.013) * (0.7 + 0.5 * Math.sin(time * 0.31 + x * 0.005)); return s > 0.72 ? 1 : s < -0.86 ? -1 : 0; }
    function brush(x, y) { var dx = x - S.player.x * K, dy = y - S.player.y * K - 5; return S.player.moving && Math.hypot(dx, dy) < 18 ? (dx >= 0 ? 2 : -2) : 0; }
    function facing(npc) {
        var dx = S.player.x - (npc.x + 0.5) * TILE, dy = S.player.y - (npc.y + 0.5) * TILE; if (Math.hypot(dx, dy) > 4 * TILE) return 'down';
        return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }

    /* ---------- Smoke, chips and dust: little squares ---------- */

    var bits = [];
    function bit(o) { if (bits.length < 260 && !SC.reducedMotion) { o.t = 0; bits.push(o); } }
    function stepBits(dt) { for (var i = bits.length - 1; i >= 0; i--) { var p = bits[i]; p.t += dt; if (p.t > p.life) { bits.splice(i, 1); continue; } p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.g) p.vy += p.g * dt; } }
    function drawBits() {
        bits.forEach(function (p) {
            var k = p.t / p.life, r, x = p.x - CX, y = p.y - CY;
            if (p.chip) return box(x, y, p.r, p.r, p.c);
            // A puff grows, then breaks up
            r = Math.round(p.r * (0.5 + k)); if (k < 0.7) { box(x - r, y - r + 1, r * 2, r * 2 - 2, p.c); box(x - r + 1, y - r, r * 2 - 2, r * 2, p.c); box(x - r + 1, y + r - 2, r * 2 - 2, 1, p.d); } else { box(x - r, y - 1, 2, 2, p.c); box(x + r - 2, y - r + 1, 2, 2, p.c); box(x, y + r - 3, 2, 2, p.d); }
        });
    }
    function smokeFrom(s, x, y, dt) {
        if (!s || !s.pts || SC.reducedMotion) return;
        s.pts.forEach(function (p) { if (p[0] !== 'smoke' || Math.random() > dt * 1.7) return; bit({ x: x + p[1] * P + (Math.random() - 0.5) * 2, y: y + p[2] * P, vx: 3 + Math.random() * 3, vy: -9 - Math.random() * 4, r: p[6] > 0 ? 4 : p[6] < 0 ? 2 : 3, life: 2 + Math.random(), c: '#eee9f2', d: '#c3bdd4' }); });
    }
    var CHIPS = { tree: ['#86cd5a', '#4f9d4a', '#a06c48'], rock: ['#c4c2d0', '#8d8a9e', '#ff9a5a'], crystal: ['#8fe2ff', '#ffffff'], oil: ['#2c2838', '#574f6e'], lunarite: ['#dfe8ff', '#a8b6e8'], vent: ['#ffe27a'], tiore: ['#c39cff'], silica: ['#ff8f7a'], goldrock: ['#ffcf4a'], silverrock: ['#eef2f8'], icecrystal: ['#cff3ff', '#ffffff'], flare: ['#ffb02e', '#ff7a1e'], exotic: ['#5ff0c8'], meteor: ['#c79cff', '#5b4a72'] };
    function chips(type, x, y) { var c = CHIPS[type] || ['#ddd']; for (var i = 0; i < 9; i++) bit({ x: x + (Math.random() - 0.5) * 9, y: y - 6 - Math.random() * 9, vx: (Math.random() - 0.5) * 66, vy: -22 - Math.random() * 44, g: 160, r: 1 + (i % 2), life: 0.5 + Math.random() * 0.25, c: c[i % c.length], chip: true }); }

    var birds = [], nextBird = 8, step = 0, swing = null, shake = null, motes = [];
    function ambient(dt, m) {
        if (SC.reducedMotion) { birds = []; motes = []; return; }
        var flock = m.id === 'earth' ? 'bird' : (SC.data.worlds[m.id] || {}).flock;       // (a world's own: a sprite with eight frames)
        if (flock && SC.darkness() < 0.2 && !SC.raining() && (nextBird -= dt) <= 0) {
            nextBird = 18 + Math.random() * 22; var y = CY + 20 + Math.random() * Math.max(20, H - 60), dir = Math.random() < 0.5 ? 1 : -1;
            var speed = dir * (52 + Math.random() * 7);
            for (var i = 0; i < 3; i++) birds.push({ x: dir > 0 ? CX - 20 - i * 25 : CX + W + 20 + i * 25, y: y + (i % 2) * 15 - i * 4, vx: speed, t: Math.random() });
        }
        birds = birds.filter(function (b) { b.x += b.vx * dt; b.t += dt; return b.x > CX - 200 && b.x < CX + W + 200; });
        while (motes.length < 18) motes.push({ x: CX + Math.random() * W, y: CY + Math.random() * H, t: Math.random() * 10 });
        motes = motes.filter(function (p) { p.t += dt; p.x += (Math.sin(p.t * 0.8) * 5 + 3) * dt; p.y += Math.cos(p.t * 0.6) * 3 * dt; return p.x > CX - 9 && p.x < CX + W + 9 && p.y > CY - 9 && p.y < CY + H + 9; });
        if (S.player.moving && (step += dt) > 0.2) { step = 0; bit({ x: S.player.x * K + (Math.random() - 0.5) * 5, y: S.player.y * K + 8, vy: -3, r: 2, life: 0.4, c: DUST[m.id] || '#efe2c4', d: DUST[m.id] || '#d9c49c' }); }
        var act = rt.action; if (act) { if (!swing || swing.a !== act) swing = { a: act, n: 0 }; var n = Math.floor(act.t / act.dur * 2 + 0.35); if (n > swing.n) { swing.n = n; var nd = m.nodes[act.i]; shake = { i: act.i, t: 0.24 }; chips(nd.type, (nd.x + 0.5) * P, (nd.y + 0.5) * P); } }
        if (shake && (shake.t -= dt) <= 0) shake = null;
    }
    var DUST = { moon: '#d6d9e8', venus: '#fbd28a', mars: '#f0ab78', belt: '#b3a5a0', europa: '#ffffff', titan: '#e6d07e', sol: '#a58a80', proxima: '#f7d4cd', barnard: '#dde6fa', sirius: '#ffffff', hub: '#9a8edc', core: '#d3c4ee', apartment: '#d8c29c', station: '#e6e0ea', office: '#c6cfe2' };

    /* ---------- Space ---------- */

    // Clouds of colour in four flat tones and a scatter of stars, painted once per place
    function makeSky(m) { var A = air(m.id); return paintSky(A.sky || ['#0a0c26', '#11153a', '#1a1f50', '#262b68'], Math.ceil(W * 1.15), Math.ceil(H * 1.15), m.W, A.stars === false); }
    function paintSky(C, w, h, seed, noStars) {
        var c = canvasOf(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, cols = C.map(function (q) { return toRgb(q).split(','); }), n = PixelGround.noise, i;
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var v = n(x / 130 + seed, y / 90, 201) * 0.6 + n(x / 48, y / 34, 202) * 0.28 + n(x / 14, y / 10, 203) * 0.12, q = cols[v > 0.66 ? 3 : v > 0.555 ? 2 : v > 0.45 ? 1 : 0], o = (y * w + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }
        g.putImageData(id, 0, 0);
        if (!noStars) for (i = 0; i < w * h / 900; i++) { var sx = Math.floor(hash(i, 4, seed) * w), sy = Math.floor(hash(i, 5, seed) * h), b = hash(i, 6, seed); g.fillStyle = b > 0.9 ? '#ffffff' : b > 0.55 ? '#c9d2ff' : C[3]; g.fillRect(sx, sy, 1, 1); if (b > 0.965) { g.fillStyle = '#9fb0f5'; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3); g.fillStyle = '#ffffff'; g.fillRect(sx, sy, 1, 1); } }
        return c;
    }
    function space(m, time) {
        if (!sky || sky.id !== m.id) sky = { id: m.id, c: makeSky(m) };
        var c = sky.c, mw = Math.max(1, m.W * P - W), mh = Math.max(1, m.H * P - H), fx = U.clamp(CX / mw, 0, 1), fy = U.clamp(CY / mh, 0, 1); ctx.drawImage(c, -Math.round(fx * (c.width - W)), -Math.round(fy * (c.height - H)));
        var A = air(m.id), b = A.body; if (b) Pixels.draw(ctx, b[0], Math.round(W * b[1] - (fx - 0.5) * 60), Math.round(H * b[2] - (fy - 0.5) * 60));
        if (A.stars !== false && !SC.reducedMotion) for (var i = 0; i < 14; i++) { var t = time * 0.5 + i * 0.37, n = Math.floor(t), k = t - n; if (k > 0.5) continue; var x = Math.floor(hash(i, n, 210) * W), y = Math.floor(hash(i, n, 211) * H); box(x, y, 1, 1, '#ffffff'); if (k > 0.12 && k < 0.38) { box(x - 1, y, 3, 1, '#dfe6ff'); box(x, y - 1, 1, 3, '#dfe6ff'); } }
    }

    /* ---------- Taking off and landing (js/flight.js) ---------- */

    // On Earth it's smoke. Anywhere else it's whatever the ground's made of
    function dustOf(m) {
        if (m.id === 'earth') return ['#8f86a8', '#d9d3e2', '#fbf8ff'];
        var c = toRgb(DUST[m.id] || '#d6d9e8').split(',').map(Number); function q(t, to) { return 'rgb(' + mix(c, to, t).map(Math.round) + ')'; } return [q(0.45, [70, 50, 110]), q(0.12, [90, 70, 120]), q(0.4, [255, 255, 255])];
    }
    var due = 0;
    function rocket(F, m, dt, time) {
        var s = SC.ships[F.on], C = dustOf(m), low = Math.max(0, 1 - F.h / 130), x = Math.round(F.x), y = Math.round(F.y - F.h), big = F.on === 'lander' ? 0.62 : 1;
        F.smoke.step(dt); due += dt * (F.phase === 'up' && F.power < 0.05 ? 14 : F.power * (30 + 50 * low));
        while (due > 1) {
            due--; var side = Math.random() < 0.5 ? -1 : 1;
            if (F.power < 0.05) F.smoke.add({ x: x + side * (12 + Math.random() * 14), y: F.y + 6, vx: side * (14 + Math.random() * 20), vy: -4, rise: -9, r: 4 + Math.random() * 3, life: 1.1, c: ['#b9b6d0', '#e9e7f4', '#ffffff'] });      // steam, while it thinks about it
            else if (Math.random() < low) F.smoke.add({ x: F.x + side * (8 + Math.random() * 16) * big, y: F.y + 10 + Math.random() * 10, vx: side * (60 + Math.random() * 210) * F.power * big, vy: (Math.random() - 0.62) * 50, slow: 2.1, rise: -11 - Math.random() * 12, r: (8 + Math.random() * 11) * big, life: 1.6 + Math.random() * 1.9, hot: m.id === 'earth' ? 0.32 : 0.16, c: C });
            else if (F.h > 120 && (m.id === 'earth' || Math.random() < 0.4)) F.smoke.add({ x: x + (Math.random() - 0.5) * 12, y: y + 56 + Math.random() * 20, vx: (Math.random() - 0.5) * 26, vy: 46 + Math.random() * 40, slow: 1.4, rise: -5, r: (6 + Math.random() * 7) * big, life: 1.3 + Math.random() * 1.3, hot: 0.3, c: C });
        }
        // Its shadow stays behind
        if (F.h < 400) { var k = 1 - F.h / 400, w = Math.round((F.on === 'lander' ? 20 : 30) * (0.4 + 0.6 * k)); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#1e1642'; for (var i = -3; i <= 3; i++) { var hw = Math.round(w * Math.sqrt(1 - i * i / 16)); ctx.fillRect(x - hw - CX, Math.round(F.y) + i + 6 - CY, hw * 2, 1); } ctx.globalAlpha = 1; }
        // Smoke in front of the ship, once there's enough of it to hide in
        Pixels.draw(ctx, F.on, x - CX, y - CY, 0); F.smoke.draw(ctx, CX, CY);
    }
    // The fire's drawn after the light, so it's as bright at midnight as at noon
    function burn(F, time) {
        if (F.power <= 0.03) return; var x = Math.round(F.x) - CX, y = Math.round(F.y - F.h) - CY; SC.jets(ctx, F.on, x, y, F.power, F.h + 16, time);
        ctx.globalCompositeOperation = 'lighter'; light(ctx, x, y + 26, 84, '255,150,70', F.power * 0.3 * (0.85 + 0.15 * Math.sin(time * 37))); ctx.globalCompositeOperation = 'source-over';
    }
    SC.paintSky = paintSky;

    /* ---------- A frame ---------- */

    var lastRender = 0, loading = null, fades = {}, texts = [];
    function twinkle(x, y, t) { if (SC.reducedMotion) return; var q = t % 1.6; if (q > 0.6) return; x = Math.round(x) - CX; y = Math.round(y) - CY; var r = q < 0.15 || q > 0.45 ? 1 : q < 0.25 || q > 0.35 ? 2 : 3; box(x - r, y, r * 2 + 1, 1, '#fff6cf'); box(x, y - r, 1, r * 2 + 1, '#fff6cf'); if (r > 1) box(x - 1, y - 1, 3, 3, '#ffffff'); }
    function render(time) {
        var m = SC.map(), look = m.look || {}, dt = Math.min(0.1, time - (lastRender || time)); lastRender = time;
        if ((look.room ? m.id : null) !== view.room) resize();
        if (!Pixels.loaded(m.id)) { if (loading !== m.id) { loading = m.id; Pixels.enter(m.id); } screen.fillStyle = '#1a1430'; screen.fillRect(0, 0, canvas.width, canvas.height); return; }
        loading = null; texts = [];
        // The camera, to the nearest screen pixel; the rest of a px is made up when it's scaled up
        var vw = view.w / view.scale, vh = view.h / view.scale, mw = m.W * TILE, mh = m.H * TILE;
        var eye = rt.look || S.player;
        view.camX = mw < vw ? (mw - vw) / 2 : U.clamp(eye.x - vw / 2, 0, mw - vw);
        view.camY = mh < vh ? (mh - vh) / 2 - (look.room ? 5 : 0) : U.clamp(eye.y - 10 - vh / 2, 0, mh - vh);
        var fly = SC.flight && SC.flight.there && SC.flight.phase !== 'scene' ? SC.flight : null, jolt = fly && fly.shake ? fly.shake : 0; if (jolt) { view.camX += Math.round((Math.random() - 0.5) * 5 * jolt) / K; view.camY += Math.round((Math.random() - 0.5) * 5 * jolt) / K; }
        var sx = Math.round(view.camX * K * Z), sy = Math.round(view.camY * K * Z); view.camX = sx / Z / K; view.camY = sy / Z / K;
        CX = Math.floor(sx / Z); CY = Math.floor(sy / Z);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        if (look.room) { ctx.fillStyle = '#1b1430'; ctx.fillRect(0, 0, W, H); } else if (m.id === 'earth') { ctx.fillStyle = '#2f7fc0'; ctx.fillRect(0, 0, W, H); } else space(m, time);
        var beat = SC.reducedMotion ? 1 : [0, 1, 2, 3, 3, 2, 1, 0][Math.floor(time * 2.6) % 8];
        PixelGround.draw(ctx, m, CX, CY, W, H, function (c, x, y) { if (c.foam) ctx.drawImage(c.foam[beat], x, y); });
        if (m.id === 'earth' || SC.data.worlds[m.id]) glints(m, time);
        ambient(dt, m); stepBits(dt);

        /* Everything standing on the ground, back to front: y to sort by, n: sprite (for its shadow, glow and lights), draw */
        var list = [], cx0 = CX / P - 5, cx1 = (CX + W) / P + 5, cy0 = CY / P - 2, cy1 = (CY + H) / P + 8, anim = SC.reducedMotion ? 0 : time;
        m.nodes.forEach(function (n, i) {
            if (n.x < cx0 || n.x > cx1 || n.y < cy0 || n.y > cy1) return; var st = S.nodes[S.map][i]; if (st && st.gone) return;
            var name = nodeName(n, st, i), x = (n.x + 0.5) * P, y = (n.y + 0.5) * P;
            list.push({ y: n.y * P + 21, n: name, x: x, ay: y, tall: n.type === 'tree' && st.hp > 0, draw: function () {
                var hit = shake && shake.i === i ? (Math.floor(shake.t * 30) % 2 ? 1 : -1) : 0;
                lean(name, x + (hit && !SWAY.test(name) ? hit : 0), y, Math.floor(anim * 6 + i), SWAY.test(name) ? hit * 2 || wind(x, y, time) : 0);
                if (SC.data.nodes[n.type].sparkle && st.hp > 0) twinkle(x + (hash(i, 1, 3) - 0.5) * 13, y - 8 - hash(i, 2, 3) * 10, time * 1.1 + i * 1.7);
            } });
        });
        S.buildings[S.map].forEach(function (b) {
            var a = buildingAnchor(b.type, b.x, b.y), name = SC.tier(b).sprite, st = rt.status.get(b), on = !st || st === 'ok' || st === 'idle'; if (b.x < cx0 || b.x > cx1 || b.y < cy0 || b.y > cy1) return;
            list.push({ y: b.y * P + 21 - (b.type === 'pad' ? 60 : 0), n: name, x: a.x, ay: a.y, off: !on, tall: true, draw: function () { building(b, time); if (on) smokeFrom(Pixels.sprite(name), a.x, a.y, dt); } });
            // Your ship, standing on its pad
            if (b.type === 'pad' && S.rocket && !(fly && fly.pad)) { var sh = SC.padShip(b), sn = SC.shipNow(); list.push({ y: b.y * P + 21 - 59, n: sn, x: sh.x, ay: sh.y, tall: true, draw: function () { put(sn, sh.x, sh.y); } }); }
        });
        (m.props || []).forEach(function (p, i) {
            if (p.hideFlag && S.flags[p.hideFlag]) return; var fp = p.footprint || [1, 1]; if (p.x + fp[0] < cx0 || p.x > cx1 || p.y < cy0 || p.y > cy1) return;
            var a = anchor(p), name = p.sprite, opened = p.kind === 'cache' && SC.found(S.map, i);
            if (opened && Pixels.has(name + 'Open')) name += 'Open'; if (p.doneFlag && S.flags[p.doneFlag]) name = p.doneSprite; if (p.kind === 'plot') name = 'wl_plot' + SC.plotStage(p); if (p.id === 'bed' && S.flags.inBed) name = 'bedAsleep';
            list.push({ y: p.kind === 'rug' ? -1 : p.y * P + (p.holes ? 26 : p.pass ? 19 : 20), n: name, x: a.x, ay: a.y, off: !SC.lightOn(p), baked: PixelGround.still(p), tall: p.tall && !p.holes, draw: function () {
                var bob = SC.reducedMotion ? 0 : name === 'boatMabel' ? Math.round(Math.sin(time * 1.3)) : p.kind === 'questItem' ? Math.round(Math.sin(time * 3)) - 1 : 0;
                lean(name, a.x, a.y + bob, Math.floor(anim * 7 + i), SWAY.test(name) ? (p.pass && brush(a.x, a.y)) || wind(a.x, a.y, time) : 0); smokeFrom(Pixels.sprite(name), a.x, a.y, dt);
                if ((p.kind === 'lore' || p.kind === 'cache' || p.kind === 'questItem') && !opened && !SC.found(S.map, i)) twinkle(a.x, a.y - Math.min(52, Pixels.height(name)) - 3, time * 0.9 + i);
            } });
        });
        m.npcs.forEach(function (npc) {
            if (npc.life && npc.life.show <= 0) return; var seen = npc.life ? npc.life.show : 1;
            var fx = npc.fx !== undefined ? npc.fx : npc.x, fy = npc.fy !== undefined ? npc.fy : npc.y; if (fx < cx0 || fx > cx1 || fy < cy0 || fy > cy1) return;
            var x = Math.round((fx + 0.5) * P), y = Math.round((fy + 0.5) * P) + 7, seed = npc.x * 7 + npc.y * 3, near = Math.hypot(S.player.x * K - x, S.player.y * K - y) < 2 * P;
            // Wanderers walk where they're heading; everyone else faces you once you've met
            var dir = npc.cat ? npc.dir || 'down' : npc.wander || npc.life ? (npc.moving || (npc.life && npc.life.chat) ? npc.dir : near ? facing(npc) : npc.dir || 'down') : (npc.id === 'ada' ? S.flags.talked : S.flags['met_' + npc.id] || !npc.intro) ? facing(npc) : 'down';
            list.push({ y: fy * P + 21, foot: [x, y, 7], draw: function () {
                var name = 'c_' + (npc.look || 'foreman'), mood = SC.mood(npc); if (npc.z) y -= Math.round(npc.z * P); ctx.globalAlpha = seen; person(name, x, y, Pixels.charFrame(dir || 'down', npc.moving && !SC.reducedMotion, anim, npc.life ? npc.name.length : seed)); ctx.globalAlpha = 1;
                if (mood && rt.promptFor !== npc) put(mood, x, y - Pixels.height(name) - 2 + (SC.reducedMotion ? 0 : Math.round(Math.sin(time * 2.6 + npc.name.length))), 0);
                var wants = npc.id === 'ada' ? S.quest === 0 && !S.flags.talked : npc.id === 'adaOffice' ? SC.inPrologue() && (S.prologue || 0) === SC.data.prologueStep('ada') : (!!npc.intro && !S.flags['met_' + npc.id]) || SC.errandBusy(npc) || SC.robinWaiting(npc), side = SC.sideMarker(npc);
                if ((wants || side) && !(rt.promptFor === npc)) put(side === 'new' ? 'markerQuest' : side === 'ready' ? 'markerReady' : 'marker', x, y - Pixels.height(name) - 2 + (SC.reducedMotion ? 0 : Math.round(Math.sin(time * 3.4 + seed) * 1.5)), 0);
            } });
        });
        if (m.sparrow) (function (b) { var x = Math.round((b.x + 0.5) * P), y = Math.round((b.y + 0.5) * P) + 6; list.push({ y: b.y * P + 20, foot: [x, y, 3], draw: function () { Pixels.draw(ctx, 'sparrow', x - CX, y - Math.round(b.z * P) - CY, b.z > 0 ? 2 + Math.floor(b.t * 14) % 4 : Math.floor(b.t * 1.6) % 3 === 1 ? 1 : 0, b.away); } }); }(m.sparrow));
        (rt.wild || []).forEach(function (w) {
            var d = SC.data.wild[w.k], x = Math.round((w.fx + 0.5) * P), y = Math.round((w.fy + 0.5) * P) + 6, dig = d.how === 'dig', name = 'wl_' + (dig ? SC.data.digSprite[S.map] : w.k), f = d.move && !SC.reducedMotion ? Math.floor(w.t * (d.move === 'fly' ? 9 : w.moving ? 8 : 1.5)) % 2 : 0;
            list.push({ y: w.fy * P + 20, foot: d.move ? [x, y, 3] : undefined, draw: function () { if (d.move) Pixels.draw(ctx, name, x - CX, y - Math.round(w.z * P) - CY, f, !!w.left); else put(name, x, y, 0); if (!w.missed && !known(w.k)) twinkle(x, y - 16 - Math.round(w.z * P), time * 0.9 + w.hx); } });
        });
        if (m.lander && !(fly && !fly.pad)) { var lx = (m.lander.x + 0.5) * P, ly = (m.lander.y + 0.5) * P; list.push({ y: m.lander.y * P + 21, n: 'lander', x: lx, ay: ly, draw: function () { put('lander', lx, ly); } }); }
        var px = Math.round(S.player.x * K), py = Math.round(S.player.y * K) + 7;
        if (fly && fly.aboard) { /* you're in it */ }
        else if (!S.flags.inBed) list.push({ y: S.player.y * K + 9, foot: [px, py, 7], draw: function () {
            if (rt.action) { var nd = m.nodes[rt.action.i], q = (rt.action.t / rt.action.dur * 2) % 1; put('c_' + SC.lookOf('player') + '_' + (nd && nd.type === 'tree' ? 'axe' : 'pick'), px, py, { down: 0, up: 6, left: 12, right: 18 }[S.player.dir] + [0, 0, 1, 2, 2, 3, 4, 4, 5, 5][Math.floor(q * 10)]); }
            else person('c_' + SC.lookOf('player'), px, py, Pixels.charFrame(S.player.dir, S.player.moving && !SC.reducedMotion, anim, 0));
        } });
        else if (!SC.reducedMotion) { var bed = (m.props || []).filter(function (p) { return p.id === 'bed'; })[0]; if (bed) for (var z = 0; z < 3; z++) { var bq = (time * 0.4 + z / 3) % 1; texts.push({ t: 'z', x: bed.x * P + 18 + bq * 10, y: bed.y * P - 26 - bq * 20, a: Math.sin(bq * Math.PI), s: 7 + bq * 6 }); } }
        list.sort(function (a, b) { return a.y - b.y; });

        // One flat shadow each, all on the ground before anything is drawn on top
        list.forEach(function (d) { if (d.n) d.baked || Pixels.shadow(ctx, d.n, Math.round(d.x) - CX, Math.round(d.ay) - CY); else if (d.foot && !(m.wade && wading(d.foot[0], d.foot[1]))) footShadow(d.foot[0], d.foot[1], d.foot[2]); });
        list.forEach(function (d) {
            first = null;
            // Step behind something big and it turns see-through
            if (d.tall && d.y > S.player.y * K + 9) {
                var sp = Pixels.sprite(d.n), hid = false; if (sp) { var f = sp.f[0]; hid = px > d.x + f[5] + 4 && px < d.x + f[5] + f[3] - 4 && py - 10 > d.ay + f[6] + 4; }
                var key = d.x + ',' + d.ay, v = U.clamp((fades[key] || 0) + (hid ? dt : -dt) * 5, 0, 1); if (v > 0) fades[key] = v; else delete fades[key];
                if (v > 0) { ctx.globalAlpha = 1 - 0.55 * v; d.draw(); ctx.globalAlpha = 1; d.first = first; d.seen = 1 - 0.55 * v; return; }
            }
            d.draw(); d.first = first;
        });
        drawBits(); if (fly) rocket(fly, m, dt, time);
        birds.forEach(function (b) { footShadow(b.x, b.y + 50, 3); Pixels.draw(ctx, (SC.data.worlds[m.id] || {}).flock || 'bird', Math.round(b.x) - CX, Math.round(b.y) - CY, Math.floor(b.t * 8), b.vx < 0); });

        /* Light: the whole picture is multiplied by a picture of the light, then what shines is added */
        var md = mood(m), lamps = md.lamps, outer = m.id !== 'earth' && !look.room;   // out there, daylight is always on: lamps only tint it
        lctx.globalCompositeOperation = 'source-over'; lctx.globalAlpha = 1; lctx.fillStyle = 'rgb(' + md.air.map(Math.round) + ')'; lctx.fillRect(0, 0, W, H);
        clouds(m, time, lamps); lctx.globalCompositeOperation = 'lighter';
        if (lamps > 0.02) {
            list.forEach(function (d) { var sp = d.n && !d.off && Pixels.sprite(d.n); if (sp && sp.pts) sp.pts.forEach(function (p) { if (p[0] === 'light') light(lctx, d.x + p[1] * P - CX, d.ay + p[2] * P - CY, p[4] * P * (p[5] === 'fire' && !SC.reducedMotion ? 1 + 0.06 * Math.round(Math.sin(time * 9 + d.x)) : 1), toRgb(p[5]), lamps * (p[5] === 'win' ? 0.42 : 0.7) * (outer ? 0.45 + 0.55 * (md.dark || 0) : 1)); }); });
            if (m.id === 'earth') light(lctx, px - CX, py - 10 - CY, 46, '255,226,190', lamps * 0.35);
        }
        if (fly && fly.power > 0) { var fl = 0.85 + 0.15 * Math.sin(time * 31) * Math.sin(time * 17); light(lctx, fly.x - CX, fly.y - fly.h + 24 - CY, 190, '255,176,96', fly.power * fl); light(lctx, fly.x - CX, fly.y - CY, 150, '255,190,120', fly.power * fl * Math.max(0, 1 - fly.h / 260)); }
        (look.lights || []).forEach(function (L) { if (L.flag && (L.off ? S.flags[L.flag] : !S.flags[L.flag])) return; light(lctx, L.x * P - CX, L.y * P - CY, L.r * P * 1.2, /rgba\((\d+,\d+,\d+)/.exec(L.color)[1], Math.min(1, L.a * 0.95 * (L.flicker && !SC.reducedMotion && Math.sin(time * 13 + Math.sin(time * 5)) > 0.8 ? 0.7 : 1))); });
        // Indoors, light stops at the walls
        if (look.room) { lctx.globalCompositeOperation = 'source-over'; lctx.fillStyle = 'rgb(' + md.air.map(function (v) { return Math.round(v * 0.9); }) + ')'; var rl = P - CX, rt2 = -CY, rr = (m.W - 1) * P - CX, rb = (m.H - 1) * P - CY; lctx.fillRect(0, 0, W, rt2); lctx.fillRect(0, 0, rl, H); lctx.fillRect(rr, 0, W, H); lctx.fillRect(0, rb, W, H); }
        ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lm, 0, 0);
        if (lamps > 0.02) {
            // Lit windows go on a layer of their own, so whoever stands in front of one hides it
            gctx.globalCompositeOperation = 'source-over'; gctx.clearRect(0, 0, W, H);
            list.forEach(function (d) {
                var f = d.first, x = Math.round(d.x) - CX, y = Math.round(d.ay) - CY; gctx.globalAlpha = d.seen || 1; gctx.globalCompositeOperation = 'destination-out';
                if (d.n) Pixels.draw(gctx, d.n, x, y, 0); else if (f) Pixels.draw(gctx, f[0], Math.round(f[1]) - CX, Math.round(f[2]) - CY, f[3]);
                if (d.n && !d.off) { gctx.globalCompositeOperation = 'source-over'; Pixels.glow(gctx, d.n, x, y); }
            });
            gctx.globalAlpha = 1; var shine = Math.min(1, lamps * (m.id === 'earth' ? 0.85 : 0.5 + 0.35 * (md.dark || 0)));
            ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = shine; ctx.drawImage(gm, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = shine * 0.2; ctx.drawImage(gm, 0, 0); ctx.globalAlpha = 1;
            list.forEach(function (d) { var sp = d.n && !d.off && Pixels.sprite(d.n); if (sp && sp.pts) sp.pts.forEach(function (p) { if (p[0] === 'beam') beam(d.x + p[1] * P - CX, d.ay + p[2] * P - CY, time, lamps); }); });
            fireflies(m, time, lamps);
        }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        if (fly) burn(fly, time);
        weather(m, time, look, lamps); marks(m, time); goal(time);
        // Up to full size, then the lettering
        screen.setTransform(1, 0, 0, 1, 0, 0); screen.globalAlpha = 1; screen.imageSmoothingEnabled = false; screen.drawImage(buf, 0, 0, W, H, CX * Z - sx, CY * Z - sy, W * Z, H * Z);
        letters(sx, sy);
    }

    function building(b, time, ghost) {
        var a = buildingAnchor(b.type, b.x, b.y), T = SC.tier(b), st = !ghost && rt.status.get(b), run = !ghost && !SC.reducedMotion && (!st || st === 'ok' || st === 'idle');
        put(T.sprite, a.x, a.y, run ? Math.floor(time * Math.max(5, (T.animSpeed || 0) * 1.6) + b.x * 1.7) : 0); if (ghost) return;
        var parts = b.type === 'starforge' ? Object.keys(S.forge || {}).length : 0; if (parts) put('starship' + parts, a.x, a.y - 22, Math.floor(time * 4));
        if (st === 'noPower' || st === 'noInput' || st === 'full') put('alert', a.x, a.y - Pixels.height(T.sprite) - 3 + (SC.reducedMotion ? 0 : Math.round(Math.sin(time * 4) * 1.4)), 0);
    }
    // Glints that come and go on the water
    function glints(m, time) {
        if (SC.reducedMotion) return; var A = m.id === 'earth' ? null : PixelGround.ground(m.id).water, hi = A ? 'rgb(' + A[4].map(Math.round) + ')' : '#d9f7f2', lo = A ? 'rgb(' + A[3].map(Math.round) + ')' : '#b8ecec';
        for (var y = Math.max(0, Math.floor(CY / P)); y <= Math.min(m.H - 1, (CY + H) / P); y++) for (var x = Math.max(0, Math.floor(CX / P)); x <= Math.min(m.W - 1, (CX + W) / P); x++) {
            if (m.tiles[y][x] !== 1) continue; var h = hash(x, y, 4), s = Math.sin(time * (0.8 + h * 0.6) + h * 40); if (s < 0.6) continue;
            var X = x * P + Math.floor(h * 14) - CX, Y = y * P + Math.floor(hash(x, y, 9) * 20) - CY, w = s > 0.85 ? 6 : 4; box(X, Y, w, 1, hi); if (s > 0.85) { box(X - 1, Y + 1, 2, 1, lo); box(X + w - 1, Y + 1, 2, 1, lo); }
        }
    }
    function clouds(m, time, lamps) {
        if (m.id !== 'earth' || SC.reducedMotion || lamps > 0.5) return; lctx.globalCompositeOperation = 'multiply'; lctx.globalAlpha = 1 - lamps * 2; lctx.fillStyle = '#c3cfee';
        for (var i = 0; i < 5; i++) { var span = m.W * P + 700, x = Math.round((time * 8 + i * 460) % span) - 350 - CX, y = (i * 733) % (m.H * P) - CY, w = 150 + (i * 40) % 90; if (x + w * 1.6 < 0 || x - w > W || y + 90 < 0 || y - 60 > H) continue; lctx.beginPath(); [[0, 0, 1, 40], [-0.5, 12, 0.6, 28], [0.55, 10, 0.7, 30]].forEach(function (q) { for (var r = -q[3]; r < q[3]; r += 2) { var hw = Math.round(Math.sqrt(1 - r * r / (q[3] * q[3])) * w * q[2] * 0.7); lctx.rect(Math.round(x + q[0] * w) - hw, y + q[1] + r, hw * 2, 2); } }); lctx.fill('nonzero'); }
        lctx.globalAlpha = 1;
    }
    function fireflies(m, time, a) {
        if (m.id !== 'earth' || SC.reducedMotion || a < 0.5) return; ctx.globalAlpha = 1;
        m.nodes.forEach(function (n, i) { if (n.type !== 'tree' || i % 2) return; var x = Math.round((n.x + 0.5) * P + Math.sin(time * 0.7 + i) * 20) - CX, y = Math.round(n.y * P + Math.cos(time * 0.9 + i * 2) * 14) - CY, k = Math.sin(time * 1.6 + i * 5); if (k < 0.2 || x < -9 || y < -9 || x > W + 9 || y > H + 9) return; light(ctx, x, y, 8, '120,150,40', k * 0.8); box(x, y, 1, 1, '#f4ffb0'); });
    }
    function beam(x, y, time, a) {
        var an = SC.reducedMotion ? -0.4 : time * 0.55; ctx.fillStyle = 'rgb(255,226,150)';
        for (var i = 0; i < 2; i++) for (var j = 0; j < 3; j++) { var t = an + i * Math.PI, c = Math.cos(t), s = Math.sin(t) * 0.72, L = 330 - j * 80, w = 46 - j * 12; ctx.globalAlpha = a * 0.11; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + c * L - s * w, y + s * L + c * w); ctx.lineTo(x + c * L + s * w, y + s * L - c * w); ctx.closePath(); ctx.fill(); }
        light(ctx, x, y, 30, '255,226,150', a * 0.8);
    }
    // Banks of fog rolling through, where a world has some (fog: { rgb: 'r,g,b', a: how thick, 0 to 1 }): flat shapes with ragged edges
    var bankOf = {};
    function fogBank(rgb, k) {
        var id = rgb + k, c = bankOf[id]; if (c) return c; var w = 250 + k * 50, h = 74 + k * 12; c = bankOf[id] = canvasOf(w, h); var g = c.getContext('2d'); g.fillStyle = 'rgb(' + rgb + ')';
        for (var y = 0; y < h; y += 2) { var t = (y - h / 2) / (h / 2), r = Math.sqrt(Math.max(0, 1 - t * t)) * (w / 2 - 26), l = Math.round(r + PixelGround.noise(y / 9, k, 231) * 26), q = Math.round(r + PixelGround.noise(y / 9, k + 9, 232) * 26); g.fillRect(w / 2 - l, y, l + q, 2); }
        return c;
    }
    function fog(m, time) {
        var F = (SC.data.worlds[m.id] || {}).fog; if (!F) return; var t = SC.reducedMotion ? 0 : time;
        for (var i = 0; i < 9; i++) { var c = fogBank(F.rgb, i % 3), w = W + 700, h = H + 260, x = ((i * 397 + t * (5 + i % 4 * 2) - CX) % w + w) % w - 350, y = ((i * 211 + Math.sin(t * 0.1 + i) * 14 - CY) % h + h) % h - 130; ctx.globalAlpha = F.a * (0.6 + (i % 3) * 0.2); ctx.drawImage(c, Math.round(x), Math.round(y)); }
        ctx.globalAlpha = 1;
    }
    function weather(m, time, look, lamps) {
        fog(m, time);
        var rain = SC.raining(), i, n;
        if (look.shaft) { var q = look.shaft; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = q.color.replace('A', q.a * 0.5); for (i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo((q.x + i * 0.3) * P - CX, 2 * P - CY); ctx.lineTo((q.x + q.w - i * 0.3) * P - CX, 2 * P - CY); ctx.lineTo((q.x + q.w + 1.5 - i * 0.5) * P - CX, 7.5 * P - CY); ctx.lineTo((q.x + 0.5 + i * 0.5) * P - CX, 7.5 * P - CY); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
        if (rain > 0.01) {
            n = Math.round(W * H / 1300 * rain); for (i = 0; i < n; i++) { var v = 0.8 + hash(i, 3, 71) * 0.4, x = ((hash(i, 1, 71) * W * 1.3 - time * 40 * v - CX) % W + W) % W, y = ((hash(i, 2, 71) * H * 1.3 + time * 380 * v - CY) % H + H) % H; box(x, y, 1, 5, '#a9c8ee'); box(x - 1, y + 5, 1, 3, '#a9c8ee'); }
            for (i = 0; i < n / 2; i++) { var ph = time * 2.6 + hash(i, 4, 72) * 10, c = Math.floor(ph); if (ph - c > 0.4) continue; var a = Math.floor(hash(i, c, 73) * W), b = Math.floor(hash(i, c, 74) * H), r = ph - c > 0.2 ? 3 : 1; box(a - r, b, 1, 1, '#d4e6fa'); box(a + r, b, 1, 1, '#d4e6fa'); box(a - r + 1, b - 1, r * 2 - 1, 1, '#d4e6fa'); }
        }
        if (look.dust !== 'none' && !rain && lamps < 0.9) motes.forEach(function (p) { if (Math.sin(p.t * 1.7) > 0) box(p.x - CX, p.y - CY, 1, 1, look.dust && /^#/.test(look.dust) ? look.dust : '#fff6cf'); });
    }

    // What the game marks on the world: progress, where a building would go, and the name of what's in reach
    // A pin where you're walking to. It drops in when you pick a spot, then bobs until you get there
    var pinKey = '', pinAt = 0;
    function goal(time) {
        var end = rt.path && rt.path[rt.path.length - 1]; if (!end || rt.follow) { pinKey = ''; return; }
        var key = end.x + ',' + end.y; if (key !== pinKey) { pinKey = key; pinAt = time; }
        var x = Math.round((end.x + 0.5) * P) - CX, y = Math.round((end.y + 0.5) * P) + 3 - CY, t = time - pinAt, up = SC.reducedMotion ? 2 : t < 0.18 ? Math.round((1 - t / 0.18) * 12) + 2 : 2 + Math.round((1 + Math.sin(t * 5)) * 1.2), w = up > 4 ? 2 : 4;
        ctx.fillStyle = 'rgba(38,24,74,.4)'; ctx.fillRect(x - w, y - 1, w * 2, 4); ctx.fillRect(x - w - 2, y, 2, 2); ctx.fillRect(x + w, y, 2, 2);
        Pixels.draw(ctx, 'pin', x, y + 1 - up, 0);
    }
    function known(k) { return !!((S.meta.book || {}).wild || {})[k]; }
    // The bit of skill (js/wild.js): a bar, the bright part, and a mark going to and fro
    function skillBar(o) {
        var w = 60, x = Math.round(o.x * K) - CX - w / 2, y = Math.round(o.y * K) - CY - 34, z0 = Math.round((o.mid - o.w0 / 2) * w), zw = Math.max(3, Math.round(o.w0 * w)), hit = o.flash > 0;
        box(x - 3, y - 1, w + 6, 10, SHADE); box(x - 2, y - 2, w + 4, 12, SHADE); box(x - 2, y, w + 4, 8, '#5b4a72'); box(x, y + 1, w, 6, hit ? (o.good ? '#2f7f5c' : '#8a3246') : '#43345a');
        box(x + z0, y + 1, zw, 6, '#ffb52e'); box(x + z0, y + 1, zw, 1, '#ffe08a'); box(x + z0 + Math.round(zw * 0.3), y + 1, Math.max(2, Math.round(zw * 0.4)), 6, '#fff3d9');
        var p = x + Math.round(o.pos * w); box(p - 2, y - 3, 4, 14, SHADE); box(p - 1, y - 2, 2, 12, '#ffffff');
        for (var i = 0; o.need > 1 && i < o.need; i++) { var q = x + w / 2 - o.need * 4 + i * 8; box(q, y + 12, 6, 6, SHADE); box(q + 1, y + 13, 4, 4, i < o.hits ? '#ffb52e' : '#5b4a72'); }
        if (hit && o.good) texts.push({ t: o.star ? 'Perfect' : 'Good', x: x + CX + w / 2, y: y + CY - 10, tag: '#2f7f5c', ink: '#fff' });
        else if (o.age < 1.6 && !(S.meta.book && S.meta.book.wild)) texts.push({ t: rt.touchUsed ? 'Tap!' : 'E!', x: x + CX + w / 2, y: y + CY - 10, tag: '#3a2348', ink: '#fff3d9' });
    }
    function marks(m, time) {
        if (rt.skill) skillBar(rt.skill);
        if (rt.action) {
            var nd = m.nodes[rt.action.i], nx = Math.round((nd.x + 0.5) * P) - CX, ny = Math.round((nd.y + 0.5) * P - Math.min(48, Pixels.height(nodeName(nd, S.nodes[S.map][rt.action.i], rt.action.i)))) - 11 - CY, q = Math.min(1, rt.action.t / rt.action.dur);
            box(nx - 12, ny, 24, 6, SHADE); box(nx - 11, ny - 1, 22, 8, SHADE); box(nx - 11, ny + 1, 22, 4, '#5b4a72'); box(nx - 11, ny + 1, Math.round(22 * q), 4, '#ffb52e'); box(nx - 11, ny + 1, Math.round(22 * q), 1, '#ffe08a');
        }
        var mouse = SC.mouse;
        // Where a digging machine can go lights up, and rich ground in gold
        (rt.buildMode && SC.placesFor(rt.buildMode) || []).forEach(function (t) {
            var x = t.x * P - CX, y = t.y * P - CY; if (x < -P || y < -P || x > W || y > H) return;
            ctx.globalAlpha = (t.rich ? 0.42 : 0.2) + (SC.reducedMotion ? 0 : Math.sin(time * 3) * 0.06); box(x + 1, y + 1, P - 2, P - 2, t.rich ? '#ffd24a' : '#c9ffd9'); ctx.globalAlpha = 1;
        });
        if (rt.buildMode && mouse.tx >= 0) {
            var ok = SC.canPlace(rt.buildMode, mouse.tx, mouse.ty), col = ok ? '#7dffb0' : '#ff6b7a';
            SC.footprint(rt.buildMode, mouse.tx, mouse.ty).forEach(function (t) { var x = t.x * P - CX, y = t.y * P - CY; ctx.globalAlpha = 0.35; box(x + 1, y + 1, P - 2, P - 2, col); ctx.globalAlpha = 1; [[1, 1, 5, 1], [1, 1, 1, 5], [P - 6, 1, 5, 1], [P - 2, 1, 1, 5], [1, P - 2, 5, 1], [1, P - 6, 1, 5], [P - 6, P - 2, 5, 1], [P - 2, P - 6, 1, 5]].forEach(function (r) { box(x + r[0], y + r[1], r[2], r[3], col); }); });
            ctx.globalAlpha = 0.75; building({ type: rt.buildMode, x: mouse.tx, y: mouse.ty }, time, true); ctx.globalAlpha = 1;
            var more = ok ? Math.round((SC.richness({ type: rt.buildMode, x: mouse.tx, y: mouse.ty }, S.map) - 1) * 100) : 0;
            if (more) texts.push({ t: (SC.data.buildings[rt.buildMode].over ? 'Gusher: +' : 'Rich ground: +') + more + '%', x: (mouse.tx + 0.5) * P, y: (mouse.ty + 1) * P + 10, tag: '#2f7f5c', ink: '#fff' });
            if (!ok) texts.push({ t: SC.placeProblem(rt.buildMode, mouse.tx, mouse.ty), x: (mouse.tx + 0.5) * P, y: (mouse.ty + 1) * P + 10, tag: '#c23b52', ink: '#fff' });
        }
        var tgt = !SC.dialogue.open && !rt.panelOpen && !rt.buildMode && !rt.action && !rt.skill && !SC.flight ? SC.nearbyTarget() : null;
        rt.prompt = null; rt.promptFor = tgt && tgt.npc;
        if (tgt) {
            var x = (tgt.x + 0.5) * P, top = 33, base = (tgt.y + 0.5) * P;
            if (tgt.kind === 'node') { var tn = m.nodes[tgt.i]; x = (tn.x + 0.5) * P; base = (tn.y + 0.5) * P; top = Pixels.height(nodeName(tn, S.nodes[S.map][tgt.i], tgt.i)); }
            else if (tgt.kind === 'building') { var ba = buildingAnchor(tgt.b.type, tgt.b.x, tgt.b.y); x = ba.x; base = ba.y; top = Pixels.height(SC.tier(tgt.b).sprite) + 0; }
            else if (tgt.kind === 'prop' && tgt.prop) { var pa = anchor(tgt.prop); x = pa.x; base = pa.y; top = Pixels.height(tgt.prop.sprite); }
            else if (tgt.kind === 'npc') { top = tgt.npc.cat ? 24 : 46; if (tgt.npc.fx !== undefined) { x = (tgt.npc.fx + 0.5) * P; base = (tgt.npc.fy + 0.5) * P; } }
            else if (tgt.kind === 'wild') { top = 16 + Math.round((tgt.w.z || 0) * P); x = (tgt.w.fx + 0.5) * P; base = (tgt.w.fy + 0.5) * P; }
            var py = Math.max(CY + 24, base - Math.min(top, 72) - 1), bob = SC.reducedMotion ? 0 : Math.round(Math.sin(time * 4));
            rt.prompt = { x: x / K, y: (py - 11) / K };
            Pixels.draw(ctx, 'act_' + SC.iconFor(tgt), Math.round(x) - CX, Math.round(py) - CY + bob, 0);
            if (!rt.touchUsed) texts.push({ t: 'E', s: 8, x: x + 15, y: py - 5, tag: '#3a2348', ink: '#fff3d9' });
        }
        rt.floaters.forEach(function (f) { if (f.wild) { ctx.globalAlpha = Math.min(1, (1.4 - f.t) * 3); Pixels.draw(ctx, 'wl_' + f.wild, Math.round(f.x * K) - CX, Math.round(f.y * K) + 13 - CY, 1); ctx.globalAlpha = 1; return; } if (f.heart) { Pixels.draw(ctx, 'heart', Math.round(f.x * K + Math.sin(f.t * 7 + f.heart) * 2) - CX, Math.round((f.y - f.t * 24) * K) - CY, 0); return; } texts.push({ t: f.text, x: f.x * K, y: (f.y - f.t * 24) * K, a: Math.min(1, (1 - f.t / 1.4) * 1.6), ink: f.color }); });
    }
    function letters(sx, sy) {
        var g = screen, D = view.dpr; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        texts.forEach(function (t) {
            var x = Math.round(t.x * Z - sx), y = Math.round(t.y * Z - sy), n = Math.max(1, Math.round(t.s && t.s < 9 ? D * 1.5 : D * 2), Math.round(Z * 0.6)), fs = 8 * n; g.font = fs + 'px ' + FONT; var wide = g.measureText(t.t).width - n; g.globalAlpha = t.a === undefined ? 1 : Math.max(0, t.a);
            if (t.tag) { var u = Math.max(1, Math.round(Z)), w = Math.ceil((wide / 2 + 4 * u) / u) * u, h = Math.ceil(fs * 0.72 / u) * u; g.fillStyle = SHADE; g.fillRect(x - w, y - h + u, w * 2, h * 2 - u * 2); g.fillRect(x - w + u, y - h, w * 2 - u * 2, h * 2); if (t.tail) { g.fillRect(x - 3 * u, y + h, 6 * u, u); g.fillRect(x - 2 * u, y + h + u, 4 * u, u); } g.fillStyle = t.tag; g.fillRect(x - w + u, y - h + u, w * 2 - u * 2, h * 2 - u * 2); if (t.tail) g.fillRect(x - 2 * u, y + h - u, 4 * u, 2 * u); g.fillStyle = 'rgba(58,35,72,.18)'; g.fillRect(x - w + u, y + h - u * 2, w * 2 - u * 2, u); g.fillStyle = t.ink; g.fillText(t.t, x - Math.floor(wide / 2), y + 4 * n - (n >> 1)); }
            else { if (g.globalAlpha < 0.3) return; g.globalAlpha = 1; x -= Math.floor(wide / 2); y += 3 * n; g.fillStyle = SHADE; for (var k = 0; k < 9; k++) if (k !== 4) g.fillText(t.t, x + (k % 3 - 1) * n, y + (Math.floor(k / 3) - 1) * n); g.fillStyle = t.ink || '#fff'; g.fillText(t.t, x, y); }
        });
        g.globalAlpha = 1;
    }

    /* ---------- What the game asks for (see js/view.js) ---------- */

    SC.setArt({
        view: view, resize: resize, render: render, enter: Pixels.enter, box: boxOf,
        portrait: function (c, look) {
            if (c.width !== 56) c.width = c.height = 56; c.look = look;
            var g = c.getContext('2d'); g.clearRect(0, 0, 56, 56); Pixels.whenLoaded([Pixels.page('p_' + look)], function () { if (c.look === look) Pixels.fit(g, 'p_' + look, 56, 56); });      // (unless somebody else is talking by the time it arrives)
        },
        buildingIcon: function (type) {
            var name = SC.data.buildings[type].tiers[0].sprite, c = canvasOf(56, 56);
            Pixels.whenLoaded([Pixels.page(name)], function () { var s = Pixels.sprite(name), f = s.f[0], g = c.getContext('2d'), n = Math.max(56, Math.ceil(Math.max(f[3], f[4]) / 2) * 2); c.width = c.height = n; g = c.getContext('2d'); g.drawImage(Pixels.image(s, f), f[1], f[2], f[3], f[4], Math.floor((n - f[3]) / 2), Math.floor((n - f[4]) / 2), f[3], f[4]); });
            return c;
        },
        resourceIcon: function (id) { var css = Pixels.css('i_' + id, 22); return css && '<span class="res-icon"><span style="' + css + '"></span></span>'; }
    });
}(SC));
