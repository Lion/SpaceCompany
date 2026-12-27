/*
 * render.js
 * Draws the world: water or sky, the painted ground (art/terrain.js), then everything
 * standing on it from back to front, then light, weather and labels.
 * World units are 32 per tile. Art is rendered at 96 pixels per tile and drawn smoothly
 * at whatever scale suits the screen.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE, U = SC.util, hash = U.hash;
    var canvas = SC.$('world'), ctx = canvas.getContext('2d', { alpha: false });
    var view = SC.view = { w: 0, h: 0, dpr: 1, scale: 1, camX: 0, camY: 0 };
    SC.mouse = { tx: -1, ty: -1 };
    SC.canvas = canvas;
    var DAY_LENGTH = 240;      // seconds for a full day on Earth
    var FONT = '"Nunito", system-ui, sans-serif';

    function resize() {
        view.dpr = Math.min(window.devicePixelRatio || 1, 2);
        view.w = window.innerWidth; view.h = window.innerHeight;
        // Tile size on screen: a whole number of device pixels, so chunks of ground meet exactly
        var css = Math.min(view.w, view.h) < 560 ? 44 : view.w > 2000 ? 72 : 56, m = SC.map && SC.map();
        // Rooms are small: move in until one fills the screen
        view.room = m && (m.look || {}).room ? m.id : null;
        if (view.room) css = U.clamp(Math.min(view.w / (m.W + 0.4), view.h / (m.H + 1.4)), css, css * 1.6);
        view.scale = Math.round(css * view.dpr) / view.dpr / TILE;
        canvas.width = Math.round(view.w * view.dpr); canvas.height = Math.round(view.h * view.dpr);
        vignette = null; sky = null;
    }

    /* ---------- Small painted helpers, made once ---------- */

    var vignette = null, sky = null, glowCache = {};
    function canvasOf(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
    // A soft round light, in one colour
    function softLight(rgb) {
        var c = glowCache[rgb]; if (c) return c;
        c = glowCache[rgb] = canvasOf(128, 128); var g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        [[0, 1], [0.12, 0.86], [0.3, 0.5], [0.55, 0.18], [0.8, 0.04], [1, 0]].forEach(function (s) { r.addColorStop(s[0], 'rgba(' + rgb + ',' + s[1] + ')'); });
        g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c;
    }
    function light(g, x, y, r, rgb, a) { if (a <= 0.004) return; g.globalAlpha = Math.min(1, a); g.drawImage(softLight(rgb), x - r, y - r, r * 2, r * 2); }
    // One soft shadow under everyone's feet
    function footShadow(x, y, r, a) { ctx.globalAlpha = a; ctx.drawImage(softLight('24,20,52'), x - r, y - r * 0.55, r * 2, r * 1.1); ctx.globalAlpha = 1; }

    window.addEventListener('resize', resize);
    resize();

    /* ---------- Day, night and weather ---------- */

    // Now and then a light shower drifts over the valley (?weather=rain or ?weather=clear to force it)
    var FORCE_WEATHER = (/[?&]weather=(rain|clear)/.exec(location.search) || [])[1] || null;
    SC.raining = function () {
        if (S.map !== 'earth' || SC.reducedMotion || FORCE_WEATHER === 'clear') return 0;
        if (FORCE_WEATHER === 'rain') return 1;
        var period = Math.floor(S.time / 80), t = (S.time % 80) / 80;
        if (hash(period, 3, 91) > 0.25) return 0;
        return Math.min(1, Math.min(t, 1 - t) * 6);
    };
    SC.darkness = function () {
        if (S.map !== 'earth' || SC.reducedMotion) return 0;
        var phase = (S.time % DAY_LENGTH) / DAY_LENGTH;
        var lightNow = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
        return U.clamp((0.42 - lightNow) / 0.42, 0, 1) * 0.6;
    };
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    /*
     * The colour of the air: everything on screen is multiplied by it, and lamps add
     * to it. Earth runs through a day; every other world has its own.
     *   air: [far side, near side] of the light   lamps: how much lamps and windows show (0-1)
     */
    function mood(m) {
        var look = m.look || {};
        if (look.room) return { a: look.air || [150, 148, 176], b: look.air2 || look.air || [150, 148, 176], lamps: 0.85 };
        if (m.id !== 'earth') return { a: look.air || [236, 236, 250], b: look.air2 || [205, 208, 236], lamps: look.lamps === undefined ? 0.5 : look.lamps };
        if (SC.reducedMotion) return { a: [255, 255, 255], b: [255, 255, 255], lamps: 0 };
        var ph = (S.time % DAY_LENGTH) / DAY_LENGTH, L = 0.5 + 0.5 * Math.cos(ph * Math.PI * 2), n = SC.darkness() / 0.6;
        var dusk = U.clamp(1 - Math.abs(L - 0.46) / 0.26, 0, 1), eve = ph < 0.5, day = [255, 255, 255];
        var a = mix(day, eve ? [255, 196, 138] : [255, 214, 190], dusk * 0.8), b = mix(day, eve ? [214, 150, 176] : [190, 190, 236], dusk * 0.75);
        a = mix(a, [86, 104, 178], n); b = mix(b, [66, 78, 152], n);
        var r = SC.raining(); if (r) { a = mix(a, [a[0] * 0.72, a[1] * 0.80, a[2] * 0.92], r); b = mix(b, [b[0] * 0.70, b[1] * 0.78, b[2] * 0.92], r); }
        return { a: a, b: b, lamps: Math.max(n, dusk * 0.35, r * 0.45) };
    }

    /* ---------- Things in the world ---------- */

    function drawSprite(name, x, y, frame) { return Art.draw(ctx, name, x, y, frame); }
    // Where a thing with this footprint is anchored: the middle of its bottom row of tiles
    function anchor(p) { return { x: (p.x + (p.footprint || [1, 1])[0] / 2) * TILE, y: (p.y + 0.5) * TILE }; }
    function buildingAnchor(type, x, y) { var f = SC.data.buildings[type].footprint || [1, 1], x0 = x - Math.floor((f[0] - 1) / 2); return { x: (x0 + f[0] / 2) * TILE, y: (y + 0.5) * TILE }; }

    // Plants lean in the breeze: more in a gust, and when somebody brushes past
    var SWAY = { tree: 0.016, sunflowers: 0.05, flowersA: 0.05, flowersB: 0.05, flowersC: 0.05, tuft: 0.07, tuft2: 0.07, wheat: 0.06, carrots: 0.04, bush: 0.012, bushBerry: 0.012, potPlant: 0.02, scarecrow: 0.008, nPlant: 0.006 };
    function swayOf(name) { var a = SWAY[name]; if (a !== undefined) return a; if (/^tree/.test(name)) return 0.016; if (/^(moss|pods|reed|fern)/.test(name)) return 0.03; return 0; }
    function drawSwaying(name, x, y, frame, time, amp, kick) {
        if (!amp || SC.reducedMotion) return drawSprite(name, x, y, frame);
        var gust = 0.6 + 0.6 * Math.max(0, Math.sin(time * 0.35 + x * 0.004)), s = Math.sin(time * 1.7 + x * 0.021 + y * 0.013) * amp * gust + (kick || 0);
        ctx.save(); ctx.transform(1, 0, s, 1, -s * y, 0); var r = drawSprite(name, x, y, frame); ctx.restore(); return r;
    }
    function brush(x, y) {
        if (!S.player.moving) return 0;
        var dx = x - S.player.x, dy = y - S.player.y - 6, d = Math.hypot(dx, dy); return d < 26 ? (dx >= 0 ? 1 : -1) * 0.16 * (1 - d / 26) : 0;
    }

    function facing(npc) {
        var dx = S.player.x - (npc.x + 0.5) * TILE, dy = S.player.y - (npc.y + 0.5) * TILE;
        if (Math.hypot(dx, dy) > 4 * TILE) return 'down';
        return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    SC.nodeSprite = function (n, st, i) { var def = SC.data.nodes[n.type]; return st.hp <= 0 ? def.spriteDone : Art.pick(def.sprite, i); };

    // Buildings move only while they're working
    function buildingFrame(b, time) {
        if (SC.reducedMotion) return 0;
        var st = rt.status.get(b); if (st && st !== 'ok' && st !== 'idle') return 0;
        return Math.floor(time * Math.max(5, (SC.tier(b).animSpeed || 0) * 1.6) + b.x * 1.7);
    }
    SC.buildingIcon = function (type, tier) { return SC.data.buildings[type].tiers[tier || 0].sprite; };

    function drawBuilding(b, time, ghost) {
        var a = buildingAnchor(b.type, b.x, b.y), name = SC.tier(b).sprite, bob = SC.reducedMotion ? 0 : Math.sin(time * 4) * 1.6;
        drawSprite(name, a.x, a.y, ghost ? 0 : buildingFrame(b, time));
        if (ghost) return;
        // The starship takes shape on the Star Forge as parts are added
        var parts = b.type === 'starforge' ? Object.keys(S.forge || {}).length : 0;
        if (parts) drawSprite('starship' + parts, a.x, a.y - 30, Math.floor(time * 4));
        if (b.type === 'pad' && S.rocket) drawSprite('rocket', a.x, a.y - TILE * 0.9, SC.reducedMotion ? 0 : Math.floor(time * 8));
        var st = rt.status.get(b);
        if (st === 'noPower' || st === 'noInput' || st === 'full') drawSprite('alert', a.x, a.y - Art.height(name) - 5 + bob, 0);
    }

    /* ---------- Particles: smoke, leaves, dust, sparks ---------- */

    var puffs = [];
    function puff(o) { if (puffs.length < 260 && !SC.reducedMotion) { o.t = 0; puffs.push(o); } }
    function stepPuffs(dt) {
        for (var i = puffs.length - 1; i >= 0; i--) { var p = puffs[i]; p.t += dt; if (p.t > p.life) { puffs.splice(i, 1); continue; } p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.g) p.vy += p.g * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; } }
    }
    function drawPuffs(front) {
        puffs.forEach(function (p) {
            if (!!p.front !== front) return;
            var k = p.t / p.life, r = p.r0 + (p.r1 - p.r0) * k, a = p.a * (p.fade ? Math.min(1, k * 6) : 1) * (1 - k);
            if (p.chip) { ctx.globalAlpha = Math.min(1, a * 1.6); ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * (p.spin || 0)); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6, 0, 0, 7); ctx.fill(); ctx.restore(); }
            else { ctx.globalAlpha = a; ctx.drawImage(softLight(p.c), p.x - r, p.y - r, r * 2, r * 2); }
        });
        ctx.globalAlpha = 1;
    }
    // Smoke from a marked point of a sprite, now and then
    function smokeFrom(s, x, y, dt, seed, dark) {
        if (!s || !s.pts || SC.reducedMotion) return;
        s.pts.forEach(function (p) {
            if (p[0] !== 'smoke' || Math.random() > dt * (p[6] < 0 ? 1.6 : 2.4)) return;
            var big = p[6] > 0 ? 1.5 : p[6] < 0 ? 0.55 : 1;
            puff({ x: x + p[1] * TILE + (Math.random() - 0.5) * 3, y: y + p[2] * TILE, vx: 5 + Math.random() * 5, vy: -(13 + Math.random() * 6), r0: 4 * big, r1: 17 * big, life: 3 + Math.random(), a: 0.5, c: dark || '244,240,246', fade: true, front: true });
        });
    }
    var CHIPS = { tree: ['#7cc452', '#5fae48', '#a5673c'], rock: ['#b7b2ba', '#8e8a95', '#ff9a5a'], crystal: ['#8fe2ff', '#ffffff'], oil: ['#2c2838'], lunarite: ['#dfe8ff', '#a8b6e8'], vent: ['#ffe27a'], tiore: ['#c39cff'], silica: ['#ff8f7a'], goldrock: ['#ffcf4a'], silverrock: ['#eef2f8'], icecrystal: ['#cff3ff', '#ffffff'], flare: ['#ffb02e', '#ff7a1e'], exotic: ['#5ff0c8'], meteor: ['#c79cff', '#5b4a72'] };
    function chips(type, x, y) { var c = CHIPS[type] || ['#ddd']; for (var i = 0; i < 9; i++) puff({ x: x + (Math.random() - 0.5) * 12, y: y - 8 - Math.random() * 12, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 60, g: 210, r0: 2.4, r1: 1.4, life: 0.55 + Math.random() * 0.25, a: 1, c: c[i % c.length], chip: true, spin: 8, front: true }); }

    var ambient = { birds: [], nextBird: 8, motes: [], lastAction: null, step: 0 };
    function updateAmbient(dt, m, vw, vh) {
        if (SC.reducedMotion) { ambient.birds = []; ambient.motes = []; return; }
        if (m.id === 'earth' && SC.darkness() < 0.2 && !SC.raining()) {
            ambient.nextBird -= dt;
            if (ambient.nextBird <= 0) {
                ambient.nextBird = 18 + Math.random() * 22;
                var y = (4 + Math.random() * (m.H - 8)) * TILE, dir = Math.random() < 0.5 ? 1 : -1;
                for (var i = 0; i < 3; i++) ambient.birds.push({ x: dir > 0 ? view.camX - 40 - i * 26 : view.camX + vw + 40 + i * 26, y: U.clamp(y, view.camY + 40, view.camY + vh - 80) + (i % 2) * 16 - i * 5, vx: dir * (70 + Math.random() * 10), t: Math.random() });
            }
        }
        ambient.birds.forEach(function (b) { b.x += b.vx * dt; b.t += dt; });
        ambient.birds = ambient.birds.filter(function (b) { return b.x > view.camX - 300 && b.x < view.camX + vw + 300; });
        while (ambient.motes.length < 22) ambient.motes.push({ x: view.camX + Math.random() * vw, y: view.camY + Math.random() * vh, t: Math.random() * 10 });
        ambient.motes.forEach(function (p) { p.t += dt; p.x += Math.sin(p.t * 0.8) * 6 * dt + 4 * dt; p.y += Math.cos(p.t * 0.6) * 4 * dt; });
        ambient.motes = ambient.motes.filter(function (p) { return p.x > view.camX - 20 && p.x < view.camX + vw + 20 && p.y > view.camY - 20 && p.y < view.camY + vh + 20; });
        // Dust at your heels
        if (S.player.moving) { ambient.step += dt; if (ambient.step > 0.19) { ambient.step = 0; puff({ x: S.player.x + (Math.random() - 0.5) * 6, y: S.player.y + 9, vx: 0, vy: -5, r0: 3, r1: 8, life: 0.5, a: 0.30, c: m.look && m.look.puff || '244,226,190' }); } }
        // Each swing of the tool throws something up
        var act = rt.action; if (act) { var hits = Math.floor(act.t / act.dur * 2 + 0.35); if (ambient.lastAction !== act) { ambient.lastAction = act; ambient.hits = 0; } if (hits > ambient.hits) { ambient.hits = hits; var nd = m.nodes[act.i]; ambient.shake = { i: act.i, t: 0.22 }; chips(nd.type, (nd.x + 0.5) * TILE, (nd.y + 0.5) * TILE); } }
        if (ambient.shake) { ambient.shake.t -= dt; if (ambient.shake.t <= 0) ambient.shake = null; }
    }

    /* ---------- Water and sky ---------- */

    // Two layers of rippled light sliding over each other, painted once
    var ripple = null;
    function makeRipple() {
        var n = 256, c = canvasOf(n, n), g = c.getContext('2d'), id = g.createImageData(n, n), d = id.data, P = [];
        for (var i = 0; i < 34; i++) P.push([hash(i, 1, 5) * n, hash(i, 2, 5) * n]);
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
            var a = 1e9, b = 1e9;
            for (i = 0; i < P.length; i++) { var dx = Math.abs(x - P[i][0]), dy = Math.abs(y - P[i][1]) * 1.55; dx = Math.min(dx, n - dx); dy = Math.min(dy, n * 1.55 - dy); var q = Math.sqrt(dx * dx + dy * dy); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
            var v = Math.max(0, 1 - (b - a) / 7), k = (y * n + x) * 4; d[k] = 235; d[k + 1] = 255; d[k + 2] = 252; d[k + 3] = v * v * 118;
        }
        g.putImageData(id, 0, 0); return c;
    }
    function water(time, vw, vh) {
        var g = ctx.createLinearGradient(0, view.camY, 0, view.camY + vh); g.addColorStop(0, '#46b4d6'); g.addColorStop(1, '#3aa0cc'); ctx.fillStyle = g; ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
        if (!ripple) ripple = ctx.createPattern(makeRipple(), 'repeat');
        var t = SC.reducedMotion ? 0 : time;
        [[0.62, t * 5, t * 2.2, 0.55], [0.40, -t * 4, t * 3.1, 0.38]].forEach(function (L) { ripple.setTransform(new DOMMatrix([L[0], 0, 0, L[0], L[1], L[2]])); ctx.globalAlpha = L[3]; ctx.fillStyle = ripple; ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8); });
        ctx.globalAlpha = 1;
    }
    function waterInView(m, x0, y0, x1, y1) {
        for (var y = Math.max(0, Math.floor(y0 / TILE)); y <= Math.min(m.H - 1, y1 / TILE); y++) for (var x = Math.max(0, Math.floor(x0 / TILE)); x <= Math.min(m.W - 1, x1 / TILE); x++) { var t = m.tiles[y][x]; if (t === 1 || t === 2 || t === 14) return true; }
        return x1 > m.W * TILE || y1 > m.H * TILE || x0 < 0 || y0 < 0;
    }
    // Waves breathing in and out along the shore
    function surf(chunks, time) {
        ctx.lineJoin = 'round';
        chunks.forEach(function (c) {
            if (!c.foam) return;
            ctx.save(); ctx.clip(c.clip, 'evenodd');
            var t = SC.reducedMotion ? 0.3 : time * 0.22, i;
            for (i = 0; i < 2; i++) { var ph = (t + i * 0.5) % 1, k = Math.sin(ph * Math.PI); ctx.strokeStyle = 'rgba(255,255,255,' + (0.42 * k).toFixed(3) + ')'; ctx.lineWidth = 1 + 1.6 * k; ctx.stroke(c.foam[ph < 0.45 ? 2 : 1]); }
            ctx.strokeStyle = 'rgba(255,255,255,.62)'; ctx.lineWidth = 3.4 + Math.sin(t * 6.28) * 1.2; ctx.stroke(c.foam[0]); ctx.restore();
        });
    }

    // Space: deep colour, soft nebulae and stars, painted once per place, drifting slowly as you walk
    function makeSky(m) {
        var look = m.look || {}, w = Math.min(1600, view.w * 1.25), h = Math.min(1200, view.h * 1.25), c = canvasOf(w, h), g = c.getContext('2d'), cols = look.nebula || ['70,60,160', '30,110,150'], i;
        g.fillStyle = look.sky || '#070817'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
        for (i = 0; i < 16; i++) { var r = (0.16 + hash(i, 1, m.W) * 0.26) * w; light(g, hash(i, 2, m.W) * w, hash(i, 3, m.W) * h, r, cols[i % cols.length], look.cloudy ? 0.30 : 0.13); }
        if (look.stars !== false) for (i = 0; i < w * h / 2600; i++) { var x = hash(i, 4, m.W) * w, y = hash(i, 5, m.W) * h, b = hash(i, 6, m.W), s = b > 0.985 ? 7 : b > 0.93 ? 3.6 : 1.7; light(g, x, y, s, b > 0.6 ? '255,250,240' : '190,215,255', 0.35 + b * 0.6); }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return c;
    }
    function space(m, vw, vh) {
        if (!sky || sky.id !== m.id) sky = { id: m.id, c: makeSky(m) };
        var c = sky.c, ox = view.camX * 0.94, oy = view.camY * 0.94, W = c.width / view.scale, H = c.height / view.scale;
        for (var y = Math.floor((view.camY - oy) / H) * H + oy; y < view.camY + vh; y += H) for (var x = Math.floor((view.camX - ox) / W) * W + ox; x < view.camX + vw; x += W) ctx.drawImage(c, x, y, W + 0.5, H + 0.5);
        // The planet, sun or whatever hangs in this sky
        var look = m.look || {}, b = look.skyBody; if (b) { var s = Art.sprite(b.sprite); if (s) { var bx = view.camX + vw * b.x - (view.camX - m.W * TILE / 2) * 0.10, by = view.camY + vh * b.y - (view.camY - m.H * TILE / 2) * 0.10; ctx.save(); ctx.translate(bx, by); if (b.glow) { ctx.globalCompositeOperation = 'lighter'; light(ctx, 0, 0, 330 * (b.s || 1), b.glow, 0.75); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } ctx.scale(b.s || 1, b.s || 1); Art.draw(ctx, b.sprite, 0, 0); ctx.restore(); } }
    }

    /* ---------- Labels ---------- */

    function pill(x, y, w, h, fill, r) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r === undefined ? h / 2 : r); ctx.fill(); }
    function label(text, x, y, bg, fg) {
        ctx.font = '700 9.5px ' + FONT; var w = ctx.measureText(text).width + 15; ctx.globalAlpha = 0.25; pill(x - w / 2, y + 1.5, w, 16, '#1c1836'); ctx.globalAlpha = 1;
        pill(x - w / 2, y, w, 16, bg || '#fffaf0'); ctx.beginPath(); ctx.moveTo(x - 4, y + 15.5); ctx.lineTo(x + 4, y + 15.5); ctx.lineTo(x, y + 20); ctx.closePath(); ctx.fill();
        ctx.fillStyle = fg || '#4a3a55'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 8.6); ctx.textAlign = 'left';
    }

    /* ---------- A frame ---------- */

    var lm = canvasOf(8, 8), lctx = lm.getContext('2d'), lastRender = 0, fades = {}, loading = null;
    SC.render = function (time) {
        var m = SC.map(), look = m.look || {}, dt = Math.min(0.1, time - (lastRender || time)); lastRender = time;
        var s = view.scale, vw = view.w / s, vh = view.h / s, mw = m.W * TILE, mh = m.H * TILE, k = view.dpr * s, i;
        if ((look.room ? m.id : null) !== view.room) { resize(); return SC.render(time); }
        if (!Art.loaded(m.id)) { if (loading !== m.id) { loading = m.id; Art.enter(m.id); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1a1430'; ctx.fillRect(0, 0, canvas.width, canvas.height); return; }
        loading = null;
        // On a phone the quest panel covers the bottom, so look a little further down
        view.camX = mw < vw ? (mw - vw) / 2 : U.clamp(S.player.x - vw / 2, 0, mw - vw);
        view.camY = mh < vh ? (mh - vh) / 2 : U.clamp(S.player.y - 10 - vh / 2, 0, mh - vh);
        view.camX = Math.round(view.camX * k) / k; view.camY = Math.round(view.camY * k) / k;
        ctx.setTransform(k, 0, 0, k, -Math.round(view.camX * k), -Math.round(view.camY * k));
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = view.dpr < 1.5 ? 'medium' : 'low'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        var X0 = view.camX, Y0 = view.camY, X1 = X0 + vw, Y1 = Y0 + vh;
        if (m.id === 'earth') { if (waterInView(m, X0, Y0, X1, Y1)) water(time, vw, vh); } else if (look.room) { ctx.fillStyle = look.sky || '#191526'; ctx.fillRect(X0 - 4, Y0 - 4, vw + 8, vh + 8); } else space(m, vw, vh);
        var chunks = Terrain.draw(ctx, m, { x: X0, y: Y0, w: vw, h: vh, k: k });
        if (m.id === 'earth') surf(chunks, time);
        updateAmbient(dt, m, vw, vh); stepPuffs(dt);

        /* Everything standing on the ground, back to front.
         * Each entry: y to sort by, name and place of its sprite (for its shadow, glow and lights), and how to draw it. */
        var list = [], cx0 = X0 / TILE - 4, cx1 = X1 / TILE + 4, cy0 = Y0 / TILE - 2, cy1 = Y1 / TILE + 6;
        m.nodes.forEach(function (n, i) {
            if (n.x < cx0 || n.x > cx1 || n.y < cy0 || n.y > cy1) return;
            var st = S.nodes[S.map][i]; if (st && st.gone) return;
            var name = SC.nodeSprite(n, st, i), x = (n.x + 0.5) * TILE, y = (n.y + 0.5) * TILE;
            list.push({ y: n.y * TILE + 28, n: name, x: x, ay: y, tall: n.type === 'tree' && st.hp > 0, draw: function () {
                var sh = ambient.shake && ambient.shake.i === i ? Math.sin(ambient.shake.t * 60) * 0.06 * ambient.shake.t / 0.22 : 0;
                drawSwaying(name, x, y, SC.reducedMotion ? 0 : Math.floor(time * 6 + i), time, swayOf(name) || (sh ? 0.0001 : 0), sh);
                if (SC.data.nodes[n.type].sparkle && st.hp > 0 && !SC.reducedMotion) twinkle(x + (hash(i, 1, 3) - 0.5) * 18, y - 10 - hash(i, 2, 3) * 14, time * 1.1 + i * 1.7);
            } });
        });
        S.buildings[S.map].forEach(function (b) {
            var a = buildingAnchor(b.type, b.x, b.y), name = SC.tier(b).sprite, st = rt.status.get(b), on = !st || st === 'ok' || st === 'idle';
            if (a.x < X0 - 160 || a.x > X1 + 160 || a.y < Y0 - 60 || a.y > Y1 + 260) return;
            list.push({ y: b.y * TILE + 28 - (b.type === 'pad' ? 40 : 0), n: name, x: a.x, ay: a.y, off: !on, tall: true, draw: function () { drawBuilding(b, time); if (on) smokeFrom(Art.sprite(name), a.x, a.y, dt, b.x); } });
        });
        (m.props || []).forEach(function (p, i) {
            if (p.hideFlag && S.flags[p.hideFlag]) return;
            var fp = p.footprint || [1, 1]; if (p.x + fp[0] < cx0 || p.x > cx1 || p.y < cy0 || p.y > cy1) return;
            var a = anchor(p), name = p.sprite, opened = p.kind === 'cache' && SC.found(S.map, i);
            if (opened && Art.has(name + 'Open')) name += 'Open'; if (p.doneFlag && S.flags[p.doneFlag]) name = p.doneSprite;
            if (p.id === 'bed' && S.flags.inBed) name = 'bedAsleep';
            list.push({ y: p.kind === 'rug' ? -1 : p.y * TILE + (p.holes ? 34 : p.pass ? 25 : 27), n: name, x: a.x, ay: a.y, tall: p.tall && !p.holes, draw: function () {
                var amp = swayOf(name), bob = name === 'boatMabel' && !SC.reducedMotion ? Math.sin(time * 1.3) * 1.6 : p.kind === 'questItem' && !SC.reducedMotion ? Math.sin(time * 3) * 2 - 2 : 0;
                drawSwaying(name, a.x, a.y + bob, SC.reducedMotion ? 0 : Math.floor(time * 7 + i), time, amp, amp && p.pass ? brush(a.x, a.y) : 0);
                smokeFrom(Art.sprite(name), a.x, a.y, dt, i);
                if ((p.kind === 'lore' || p.kind === 'cache' || p.kind === 'questItem') && !opened && !SC.found(S.map, i)) twinkle(a.x, a.y - Math.min(70, Art.height(name)) - 4, time * 0.9 + i, 1.5);
            } });
        });
        m.npcs.forEach(function (npc) {
            var fx = npc.fx !== undefined ? npc.fx : npc.x, fy = npc.fy !== undefined ? npc.fy : npc.y; if (fx < cx0 || fx > cx1 || fy < cy0 || fy > cy1) return;
            var x = (fx + 0.5) * TILE, y = (fy + 0.5) * TILE + 9, seed = npc.x * 7 + npc.y * 3, near = Math.hypot(S.player.x - x, S.player.y - y) < 2 * TILE;
            // Wanderers walk where they're heading; everyone else faces you once you've met
            var dir = npc.wander ? (npc.moving ? npc.dir : near ? facing(npc) : npc.dir || 'down') : (npc.id === 'ada' ? S.flags.talked : S.flags['met_' + npc.id] || !npc.intro) ? facing(npc) : 'down';
            list.push({ y: fy * TILE + 28, foot: [x, y, 13], draw: function () {
                var name = 'c_' + (npc.look || 'foreman'); drawSprite(name, x, y, Art.charFrame(dir || 'down', npc.moving && !SC.reducedMotion, SC.reducedMotion ? 0 : time, seed));
                var wants = npc.id === 'ada' ? S.quest === 0 && !S.flags.talked : npc.id === 'adaOffice' ? SC.inPrologue() && (S.prologue || 0) === SC.data.prologueStep('ada') : !!npc.intro && !S.flags['met_' + npc.id];
                var side = npc.quests && SC.sideMarker(npc);
                if (wants || side) drawSprite(side === 'new' ? 'markerQuest' : side === 'ready' ? 'markerReady' : 'marker', x, y - Art.height(name) - 3 + (SC.reducedMotion ? 0 : Math.sin(time * 3.4 + seed) * 2), 0);
            } });
        });
        if (m.lander) { var lx = (m.lander.x + 0.5) * TILE, ly = (m.lander.y + 0.5) * TILE; list.push({ y: m.lander.y * TILE + 28, n: 'lander', x: lx, ay: ly, draw: function () { drawSprite('lander', lx, ly); } }); }
        var px = S.player.x, py = S.player.y + 9, who = SC.inPrologue && SC.inPrologue() && Art.has('c_playerCasual') ? 'player' + 'Casual' : 'player';
        if (!S.flags.inBed) list.push({ y: S.player.y + 12, foot: [px, py, 13], draw: function () {
            if (rt.action) {
                var tool = m.nodes[rt.action.i] && m.nodes[rt.action.i].type === 'tree' ? 'axe' : 'pick', q = (rt.action.t / rt.action.dur * 2) % 1, f = [0, 0, 1, 2, 2, 3, 4, 4, 5, 5][Math.floor(q * 10)];
                drawSprite('c_player_' + tool, px, py, { down: 0, up: 6, left: 12, right: 18 }[S.player.dir] + f);
            } else drawSprite('c_' + who, px, py, Art.charFrame(S.player.dir, S.player.moving && !SC.reducedMotion, SC.reducedMotion ? 0 : time, 0));
        } });
        else if (!SC.reducedMotion) { var bed = (m.props || []).filter(function (p) { return p.id === 'bed'; })[0]; if (bed) list.push({ y: 1e6, draw: function () { for (var z = 0; z < 3; z++) { var q = (time * 0.4 + z / 3) % 1; ctx.globalAlpha = Math.sin(q * Math.PI); ctx.fillStyle = '#fff'; ctx.font = '800 ' + (8 + q * 7) + 'px ' + FONT; ctx.fillText('z', bed.x * TILE + 24 + q * 14, bed.y * TILE - 34 - q * 26); } ctx.globalAlpha = 1; } }); }
        list.sort(function (a, b) { return a.y - b.y; });

        // One soft shadow each, all on the ground before anything is drawn on top
        var md = mood(m), lamps = md.lamps, shade = m.id === 'earth' ? 1 - lamps * 0.35 - SC.raining() * 0.3 : 1; ctx.globalAlpha = shade;
        list.forEach(function (d) { if (d.n) Art.shadow(ctx, d.n, d.x, d.ay); else if (d.foot) { footShadow(d.foot[0], d.foot[1], d.foot[2], 0.62 * shade); ctx.globalAlpha = shade; } });
        ctx.globalAlpha = 1; drawPuffs(false);
        list.forEach(function (d) {
            // Step behind something big and it turns see-through
            if (d.tall && d.y > S.player.y + 12) {
                var sp = Art.sprite(d.n), hid = false; if (sp) { var f = sp.f[0], u = TILE / sp.k; hid = px > d.x + f[5] * u + 6 && px < d.x + (f[5] + f[3]) * u - 6 && py - 14 > d.ay + f[6] * u + 6; }
                var key = d.x + ',' + d.ay, v = fades[key] || 0; v = U.clamp(v + (hid ? dt : -dt) * 5, 0, 1); if (v > 0) fades[key] = v; else delete fades[key];
                if (v > 0) { ctx.globalAlpha = 1 - 0.55 * v; d.draw(); ctx.globalAlpha = 1; return; }
            }
            d.draw();
        });
        drawPuffs(true);

        // Birds, with their shadows on the ground
        ambient.birds.forEach(function (b) { footShadow(b.x + 10, b.y + 70, 7, 0.4); ctx.save(); ctx.translate(b.x, b.y); if (b.vx < 0) ctx.scale(-1, 1); drawSprite('bird', 0, 0, Math.floor(b.t * 10)); ctx.restore(); });

        /* Light: everything is multiplied by a small, soft picture of the light in the scene */
        clouds(m, time, vw, vh, lamps);
        var white = md.a[0] > 253 && md.a[1] > 253 && md.b[0] > 253 && lamps < 0.02;
        if (!white) {
            var q = 7, W = Math.ceil(view.w / q) + 2, H = Math.ceil(view.h / q) + 2; if (lm.width !== W || lm.height !== H) { lm.width = W; lm.height = H; }
            lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.globalAlpha = 1;
            var dir = (look.light && look.light.from) || 'topleft', ag = lctx.createLinearGradient(/right/.test(dir) ? W : 0, 0, /right/.test(dir) ? 0 : /top$/.test(dir) ? 0 : W, /top/.test(dir) ? H : 0), css = function (c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; };
            ag.addColorStop(0, css(md.a)); ag.addColorStop(1, css(md.b)); lctx.fillStyle = ag; lctx.fillRect(0, 0, W, H);
            lctx.setTransform(s / q, 0, 0, s / q, -X0 * s / q, -Y0 * s / q); lctx.globalCompositeOperation = 'lighter';
            if (lamps > 0.01) {
                list.forEach(function (d, i) { var sp = d.n && !d.off && Art.sprite(d.n); if (!sp || !sp.pts) return; sp.pts.forEach(function (p) { if (p[0] === 'light') light(lctx, d.x + p[1] * TILE, d.ay + p[2] * TILE, p[4] * TILE * (p[5] === 'fire' && !SC.reducedMotion ? 1 + 0.05 * Math.sin(time * 11 + d.x) + 0.04 * Math.sin(time * 17) : 1), LIGHT[p[5]] || p[5], lamps * (p[5] === 'win' ? 0.55 : 0.9)); }); });
                if (!look.room) light(lctx, px, py - 14, 70, '255,236,200', lamps * 0.36);
                fireflies(m, time, lamps, true);
            }
            if (look.room) roomLights(look, time);
            ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lm, X0, Y0, W * q / s, H * q / s); ctx.globalCompositeOperation = 'source-over';
        }
        // Then what glows by itself: windows, lamps, screens and hot metal
        if (lamps > 0.02) {
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = look.room ? 0.42 : m.id === 'earth' ? Math.min(1, lamps) : lamps * 0.75;
            list.forEach(function (d) { if (d.n && !d.off) Art.glow(ctx, d.n, d.x, d.ay); });
            ctx.globalAlpha = 1;
            list.forEach(function (d) { var sp = d.n && !d.off && Art.sprite(d.n); if (sp && sp.pts) sp.pts.forEach(function (p) { if (p[0] === 'beam') beam(d.x + p[1] * TILE, d.ay + p[2] * TILE, time, lamps); }); });
            fireflies(m, time, lamps, false); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        }
        if (look.shaft) shaft(look.shaft);
        weather(m, time, X0, Y0, vw, vh, lamps);
        // A gentle darkening to the corners pulls the eye to the middle
        if (!vignette || vignette.k !== m.id) { var vc = canvasOf(view.w / 8, view.h / 8), vg = vc.getContext('2d'), rr = Math.hypot(vc.width, vc.height) / 2, gr = vg.createRadialGradient(vc.width / 2, vc.height / 2, rr * 0.55, vc.width / 2, vc.height / 2, rr); gr.addColorStop(0, 'rgba(24,14,44,0)'); gr.addColorStop(1, 'rgba(24,14,44,' + (look.vignette || 0.30) + ')'); vg.fillStyle = gr; vg.fillRect(0, 0, vc.width, vc.height); vignette = { k: m.id, c: vc }; }
        ctx.drawImage(vignette.c, X0 - 1, Y0 - 1, vw + 2, vh + 2);
        overlays(m, time);
    };

    var LIGHT = { win: '255,190,110', lamp: '255,212,140', fire: '255,146,70' };

    function twinkle(x, y, t, big) {
        if (SC.reducedMotion) return; var q = t % 1.6; if (q > 0.6) return; var a = Math.sin(q / 0.6 * Math.PI), r = 5.5 * a * (big || 1);
        ctx.globalAlpha = a; ctx.fillStyle = '#fffbe2'; ctx.beginPath(); for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4, rr = i % 2 ? r * 0.22 : r; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
    function fireflies(m, time, a, map) {
        if (m.id !== 'earth' || SC.reducedMotion || a < 0.5) return;
        m.nodes.forEach(function (n, i) {
            if (n.type !== 'tree' || i % 2) return; var x = (n.x + 0.5) * TILE + Math.sin(time * 0.7 + i) * 26, y = n.y * TILE + Math.cos(time * 0.9 + i * 2) * 18, k = Math.max(0, Math.sin(time * 1.6 + i * 5)); if (x < view.camX - 20 || y < view.camY - 20 || x > view.camX + view.w / view.scale + 20 || y > view.camY + view.h / view.scale + 20) return;
            if (map) light(lctx, x, y, 22, '220,240,120', k * 0.5); else { light(ctx, x, y, 5, '235,255,140', k); }
        });
    }
    // The lighthouse's beam sweeps round over the bay
    function beam(x, y, time, a) {
        var an = SC.reducedMotion ? -0.4 : time * 0.55;
        for (var i = 0; i < 2; i++) { var t = an + i * Math.PI, c = Math.cos(t), s = Math.sin(t) * 0.72, L = 420, nx = -s, ny = c, g = ctx.createLinearGradient(x, y, x + c * L, y + s * L), v = a * (0.24 + 0.1 * Math.abs(c)); g.addColorStop(0, 'rgba(255,240,190,' + v + ')'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + nx * 3, y + ny * 3); ctx.lineTo(x + c * L + nx * 62, y + s * L + ny * 62); ctx.lineTo(x + c * L - nx * 62, y + s * L - ny * 62); ctx.lineTo(x - nx * 3, y - ny * 3); ctx.closePath(); ctx.fill(); }
        light(ctx, x, y, 46, '255,240,190', a * 0.9);
    }
    function roomLights(look, time) {
        (look.lights || []).forEach(function (L) {
            if (L.flag && (L.off ? S.flags[L.flag] : !S.flags[L.flag])) return;
            var a = L.a * (L.flicker && !SC.reducedMotion ? 0.85 + 0.15 * Math.sin(time * 13 + Math.sin(time * 5)) : 1); light(lctx, L.x * TILE, L.y * TILE, L.r * TILE * 1.25, /rgba\((\d+,\d+,\d+)/.exec(L.color)[1], Math.min(1, a * 1.5));
        });
    }
    function shaft(sh) {
        ctx.globalCompositeOperation = 'lighter'; var g = ctx.createLinearGradient(0, 2 * TILE, 0, 8 * TILE); g.addColorStop(0, sh.color.replace('A', sh.a)); g.addColorStop(1, sh.color.replace('A', '0')); ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(sh.x * TILE, 2 * TILE); ctx.lineTo((sh.x + sh.w) * TILE, 2 * TILE); ctx.lineTo((sh.x + sh.w + 1.5) * TILE, 8 * TILE); ctx.lineTo((sh.x + 0.5) * TILE, 8 * TILE); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    }
    // Cloud shadows drifting across the valley by day
    function clouds(m, time, vw, vh, lamps) {
        if (m.id !== 'earth' || SC.reducedMotion || lamps > 0.5) return;
        for (var i = 0; i < 6; i++) {
            var span = m.W * TILE + 900, x = ((time * 12 + i * 611) % span) - 450, y = (i * 977) % (m.H * TILE), r = 190 + (i * 53) % 120; if (x + r * 1.8 < view.camX || x - r * 1.8 > view.camX + vw || y + r < view.camY || y - r > view.camY + vh) continue;
            ctx.globalAlpha = 0.19 * (1 - lamps * 2); for (var j = 0; j < 3; j++) ctx.drawImage(softLight('26,34,92'), x - r + (j - 1) * r * 0.75, y - r * 0.6 + (j % 2) * r * 0.2, r * 2, r * 1.2); ctx.globalAlpha = 1;
        }
    }
    function weather(m, time, X0, Y0, vw, vh, lamps) {
        var look = m.look || {}, rain = SC.raining(), i;
        if (look.haze) { ctx.fillStyle = look.haze; ctx.fillRect(X0 - 4, Y0 - 4, vw + 8, vh + 8); }
        if (look.clouds && !SC.reducedMotion) for (i = 0; i < 7; i++) { var span = vw + 700, x = X0 + ((time * (9 + i * 2) + i * 311 - X0 * 0.2) % span + span) % span - 350, y = Y0 + ((i * 197 - Y0 * 0.2) % vh + vh) % vh, r = 170 + i * 22; ctx.globalAlpha = 0.16; ctx.drawImage(softLight(look.clouds[i % look.clouds.length].join(',')), x - r * 1.5, y - r * 0.55, r * 3, r * 1.1); }
        ctx.globalAlpha = 1;
        // Light from this world's star washing in from its side
        var L = look.light;
        if (L && !look.room) {
            var g = L.from === 'left' ? ctx.createLinearGradient(X0, 0, X0 + vw, 0) : L.from === 'right' ? ctx.createLinearGradient(X0 + vw, 0, X0, 0) : L.from === 'top' ? ctx.createLinearGradient(0, Y0, 0, Y0 + vh) : L.from === 'topleft' ? ctx.createLinearGradient(X0, Y0, X0 + vw, Y0 + vh) : ctx.createLinearGradient(X0 + vw, Y0, X0, Y0 + vh), a = L.a * (1 - lamps * (m.id === 'earth' ? 1 : 0)) * 0.9;
            if (a > 0.01) { g.addColorStop(0, L.color.replace('A', a.toFixed(3))); g.addColorStop(0.5, L.color.replace('A', '0')); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(X0 - 4, Y0 - 4, vw + 8, vh + 8); ctx.globalCompositeOperation = 'source-over'; }
        }
        if (rain > 0.01) {
            var n = Math.round(vw * vh / 2600 * rain); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(226,238,255,' + (0.42 * rain).toFixed(3) + ')'; ctx.lineWidth = 1.1; ctx.beginPath();
            for (i = 0; i < n; i++) { var sp = 0.8 + hash(i, 3, 71) * 0.4, wx = hash(i, 1, 71) * vw * 1.3 - time * 46 * sp, wy = hash(i, 2, 71) * vh * 1.3 + time * 480 * sp, dx = ((wx - X0) % vw + vw) % vw + X0, dy = ((wy - Y0) % vh + vh) % vh + Y0; ctx.moveTo(dx, dy); ctx.lineTo(dx - 1.6, dy + 15); }
            ctx.stroke(); ctx.lineWidth = 0.9; ctx.beginPath();
            for (i = 0; i < n / 2; i++) { var ph = time * 2.6 + hash(i, 4, 72) * 10, c = Math.floor(ph), fr = ph - c; if (fr > 0.5) continue; var sx = X0 + hash(i, c, 73) * vw, sy = Y0 + hash(i, c, 74) * vh, rr = 1 + fr * 9; ctx.moveTo(sx + rr, sy); ctx.ellipse(sx, sy, rr, rr * 0.5, 0, 0, 7); }
            ctx.stroke();
        }
        // Pollen by day on Earth, dust everywhere else
        if (look.dust !== 'none' && !rain) { ctx.fillStyle = look.dust || '#fffbe0'; ambient.motes.forEach(function (p) { ctx.globalAlpha = (0.35 + 0.35 * Math.sin(p.t * 1.7)) * (m.id === 'earth' ? 1 - lamps : 0.8); ctx.beginPath(); ctx.arc(p.x, p.y, 1.1, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1; }
    }

    function overlays(m, time) {
        // Harvest progress: a little ring over what you're working on
        if (rt.action) {
            var nd = m.nodes[rt.action.i], nx = (nd.x + 0.5) * TILE, ny = (nd.y + 0.5) * TILE - Math.min(64, Art.height(SC.nodeSprite(nd, S.nodes[S.map][rt.action.i], rt.action.i))) - 12, q = Math.min(1, rt.action.t / rt.action.dur);
            ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(40,28,60,.55)'; ctx.beginPath(); ctx.arc(nx, ny, 8, 0, 7); ctx.stroke(); ctx.lineWidth = 3.6; ctx.strokeStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(nx, ny, 8, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); ctx.stroke();
        }
        // Build ghost with every tile it needs marked
        var mouse = SC.mouse;
        if (rt.buildMode && mouse.tx >= 0) {
            var ok = SC.canPlace(rt.buildMode, mouse.tx, mouse.ty);
            SC.footprint(rt.buildMode, mouse.tx, mouse.ty).forEach(function (t) { ctx.globalAlpha = 0.42; pill(t.x * TILE + 1.5, t.y * TILE + 1.5, TILE - 3, TILE - 3, ok ? '#7dffb0' : '#ff6b7a', 7); });
            ctx.globalAlpha = 0.75; drawBuilding({ type: rt.buildMode, x: mouse.tx, y: mouse.ty }, time, true); ctx.globalAlpha = 1;
            if (!ok) label(SC.placeProblem(rt.buildMode, mouse.tx, mouse.ty), mouse.tx * TILE + 16, (mouse.ty + 1) * TILE + 6, '#c23b52', '#fff');
        }
        // What you can do here, just above the thing
        var tgt = !SC.dialogue.open && !rt.panelOpen && !rt.buildMode && !rt.action ? SC.nearbyTarget() : null;
        if (tgt) {
            var x = tgt.x * TILE + 16, top = 44, base = (tgt.y + 0.5) * TILE;
            if (tgt.kind === 'node') { var tn = m.nodes[tgt.i]; x = (tn.x + 0.5) * TILE; base = (tn.y + 0.5) * TILE; top = Art.height(SC.nodeSprite(tn, S.nodes[S.map][tgt.i], tgt.i)); }
            else if (tgt.kind === 'building') { var ba = buildingAnchor(tgt.b.type, tgt.b.x, tgt.b.y); x = ba.x; base = ba.y; top = Art.height(SC.tier(tgt.b).sprite) + (tgt.b.type === 'pad' && S.rocket ? 40 : 0); }
            else if (tgt.kind === 'prop' && tgt.prop) { var pa = anchor(tgt.prop); x = pa.x; base = pa.y; top = Art.height(tgt.prop.sprite); }
            else if (tgt.kind === 'npc') top = 62;
            // Never off the top of the screen, or a long way from tall buildings' doors
            label((rt.touchUsed ? 'Tap · ' : 'E · ') + SC.promptFor(tgt), x, Math.max(view.camY + 8, base - Math.min(top, 96) - 22));
        }
        ctx.font = '800 11px ' + FONT; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        rt.floaters.forEach(function (f) { ctx.globalAlpha = Math.min(1, (1 - f.t / 1.4) * 1.6); ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(44,30,62,.85)'; ctx.strokeText(f.text, f.x, f.y - f.t * 24); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - f.t * 24); });
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
    }

    // Screen position to tile
    SC.toTile = function (clientX, clientY) { return { x: Math.floor((clientX / view.scale + view.camX) / TILE), y: Math.floor((clientY / view.scale + view.camY) / TILE) }; };
}(SC));
