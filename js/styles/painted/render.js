/*
 * Rendering.
 * World units are 32 per tile; paintings are in art units, 16 per tile. R is
 * how many device pixels an art unit gets: always a whole number, and every
 * sprite is painted at exactly that size, so nothing is ever scaled.
 *
 * Each frame, back to front:
 *   the sky (or sea), the painted ground, foam and glints, soft shadows,
 *   everything standing on the ground sorted by depth, then light: one small
 *   light map multiplied over the picture, and a little bloom on top.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE, U = SC.util, P = Paint;
    var canvas = SC.canvas, ctx = canvas.getContext('2d', { alpha: false });
    var view = { w: 0, h: 0, dpr: 1, scale: 1, camX: 0, camY: 0 };

    var DAY_LENGTH = SC.DAY_LENGTH;
    var FONT = '"Grandstander", "Nunito", system-ui, sans-serif';
    var R = 3, CX = 0, CY = 0, W = 0, H = 0;   // art scale, camera and canvas size, in device pixels

    var sized = null;
    // On a slow machine, paint fewer pixels rather than drop frames: sharpness steps down
    // (never below one pixel per CSS pixel) if frames keep coming late
    var drop = (function () { try { return +sessionStorage.getItem('spaceCompanyRpg.drop') || 0; } catch (e) { return 0; } }()), late = 0, counted = 0, lastFrame = 0;
    function watchSpeed(now) {
        var dt = now - lastFrame; lastFrame = now;
        if (dt > 0.25 || dt <= 0 || document.hidden) return;   // away, or just arrived somewhere
        counted++; if (dt > 0.026) late++;
        if (counted < 100) return;
        if (late > 65 && view.dpr > 1) { drop += 2; try { sessionStorage.setItem('spaceCompanyRpg.drop', drop); } catch (e) { /* ignore */ } resize(); }
        late = counted = 0;
    }
    function resize() {
        view.dpr = Math.min(window.devicePixelRatio || 1, 2);
        view.w = window.innerWidth; view.h = window.innerHeight;
        var artPx = Math.max(2, Math.round(view.dpr * (view.w < 640 ? 2.5 : 3))), m = SC.map && SC.map();
        // Rooms are small: move in until they fill the screen, so you can see what everything is
        if (m && m.look && m.look.room) while (artPx < 4.9 * view.dpr && (artPx + 1) * m.W * 16 < view.w * view.dpr * 0.94 && (artPx + 1) * m.H * 16 < view.h * view.dpr * 0.88) artPx++;
        sized = m && m.id;
        // The same zoom with fewer pixels, if this machine needs it
        var zoom = artPx / (2 * view.dpr); artPx = Math.max(Math.min(artPx, Math.ceil(2 * zoom)), artPx - drop); view.dpr = artPx / (2 * zoom);
        view.scale = artPx / (2 * view.dpr);
        R = artPx;
        W = canvas.width = Math.round(view.w * view.dpr); H = canvas.height = Math.round(view.h * view.dpr);
        if (P.R !== R) { Painted.scale(R); pieces.clear(); }
        skies = {}; vignettes = {};
        lightMap.width = Math.ceil(W / 8); lightMap.height = Math.ceil(H / 8);
    }

    /* ---------- The ground, in painted pieces ---------- */

    var pieces = new Map(), skies = {}, vignettes = {}, lightMap = P.canvas(1, 1), lctx = lightMap.getContext('2d');
    function groundPiece(m, cx, cy) {
        var key = m.id + ',' + cx + ',' + cy, c = pieces.get(key);
        if (c) { pieces.delete(key); pieces.set(key, c); return c; }
        c = Ground.piece(m, cx, cy); pieces.set(key, c);
        // Forget the pieces we haven't seen for longest
        var keep = Math.max(24, Math.ceil(W / (Ground.PIECE * R) + 3) * Math.ceil(H / (Ground.PIECE * R) + 3) + 6);
        while (pieces.size > keep) pieces.delete(pieces.keys().next().value);
        return c;
    }
    function drawGround(m) {
        var S0 = Ground.PIECE * R, x0 = Math.floor(CX / S0), y0 = Math.floor(CY / S0), x1 = Math.floor((CX + W) / S0), y1 = Math.floor((CY + H) / S0), mx = Math.floor((m.W * 16 - 1) / Ground.PIECE), my = Math.floor((m.H * 16 + 24) / Ground.PIECE), painted = 0, x, y;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        for (y = Math.max(0, y0); y <= Math.min(my, y1); y++) for (x = Math.max(0, x0); x <= Math.min(mx, x1); x++) {
            if (!pieces.has(m.id + ',' + x + ',' + y)) painted++;
            ctx.drawImage(groundPiece(m, x, y), x * S0 - CX, y * S0 - CY);
        }
        // Paint one piece ahead of where you're walking, when there's time
        if (!painted) for (y = Math.max(0, y0 - 1); y <= Math.min(my, y1 + 1); y++) for (x = Math.max(0, x0 - 1); x <= Math.min(mx, x1 + 1); x++) if (!pieces.has(m.id + ',' + x + ',' + y)) { groundPiece(m, x, y); return; }
    }
    function drawSky(m) {
        var look = m.look || {};
        if (look.room) { ctx.fillStyle = '#1b1430'; ctx.fillRect(0, 0, W, H); return; }
        if (!look.ground) { ctx.fillStyle = Ground.EARTH.sea[0]; ctx.fillRect(0, 0, W, H); return; }
        // Only if you can see any: most of the time the ground fills the screen
        var X0 = Math.floor(CX / R / 16), X1 = Math.floor((CX + W) / R / 16), Y0 = Math.floor(CY / R / 16) - 2, Y1 = Math.floor((CY + H) / R / 16), seen = false;
        for (var ty = Y0; ty <= Y1 && !seen; ty++) for (var tx = X0 - 1; tx <= X1 + 1; tx++) { var row = m.tiles[ty], tt = row ? row[tx] : undefined; if (tt === undefined ? (tx >= X0 && tx <= X1 && ty >= Y0 + 2) : tt === 11 || tt === 14) { seen = true; break; } }
        if (!seen) return;
        var sky = skies[m.id] || (skies[m.id] = Ground.sky(m, W * 0.6, H * 0.6));
        // Far away things barely move as you walk
        var fx = Math.max(0, Math.min(1, CX / Math.max(1, m.W * 16 * R - W))), fy = Math.max(0, Math.min(1, CY / Math.max(1, m.H * 16 * R - H)));
        ctx.imageSmoothingEnabled = true; ctx.drawImage(sky, -fx * W * 0.12, -fy * H * 0.12, W * 1.12, H * 1.12);
    }

    /* ---------- Water ---------- */

    function units() { ctx.setTransform(R, 0, 0, R, -CX, -CY); }
    function drawWater(m, time) {
        var rings = Ground.shore(m); if (!rings) return;
        var ax0 = CX / R, ay0 = CY / R, ax1 = ax0 + W / R, ay1 = ay0 + H / R, t = SC.reducedMotion ? 0.3 : time * 0.16;
        units(); ctx.lineJoin = 'round';
        // Foam breathes out from the shore, ring after ring
        rings.forEach(function (loops, i) {
            var k = (t - i * 0.23) % 1; if (k < 0) k += 1; var a = Math.sin(Math.PI * k) * (0.75 - i * 0.15); if (a < 0.03) return;
            var p = null; loops.forEach(function (L) { if (L.x1 < ax0 || L.x0 > ax1 || L.y1 < ay0 || L.y0 > ay1) return; (p = p || new Path2D()).addPath(L.p); }); if (!p) return;
            ctx.strokeStyle = '#f3fff2'; if (!i) { ctx.setLineDash([]); ctx.globalAlpha = a * 0.3; ctx.lineWidth = 2.6; ctx.stroke(p); } ctx.globalAlpha = a; ctx.lineWidth = i ? 0.7 : 1.1; ctx.setLineDash(i ? [9 + i * 3, 5, 4, 7] : [26, 3]); ctx.stroke(p);
        });
        ctx.setLineDash([]);
        // Glints and wavelets that come and go
        ctx.fillStyle = '#f0fff4';
        var x0 = Math.max(0, Math.floor(ax0 / 16)), x1 = Math.min(m.W - 1, Math.ceil(ax1 / 16)), y0 = Math.max(0, Math.floor(ay0 / 16)), y1 = Math.min(m.H - 1, Math.ceil(ay1 / 16)), boards = [];
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
            var tl = m.tiles[y][x]; if (tl === 14) { boards.push([x, y]); continue; } if (tl !== 1) continue;
            var h = Ground.hash(x, y, 4), s = SC.reducedMotion ? h : Math.sin(time * (0.7 + h * 0.6) + h * 40); if (s < 0.45) continue;
            var a2 = (s - 0.45) * 1.3, px = x * 16 + h * 10, py = y * 16 + Ground.hash(x, y, 9) * 14, w = 4 + h * 5;
            ctx.globalAlpha = a2 * 0.75; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + w * 0.5, py - 1.5, px + w, py); ctx.quadraticCurveTo(px + w * 0.5, py - 0.6, px, py); ctx.fill();
        }
        ctx.globalAlpha = 1;
        // The jetty stands above the water: put its boards back on top
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        boards.forEach(function (b) { var S0 = Ground.PIECE, cx = Math.floor(b[0] * 16 / S0), cy = Math.floor(b[1] * 16 / S0), c = pieces.get(m.id + ',' + cx + ',' + cy); if (c) ctx.drawImage(c, (b[0] * 16 - cx * S0) * R, (b[1] * 16 - cy * S0) * R, 16 * R, 16 * R, b[0] * 16 * R - CX, b[1] * 16 * R - CY, 16 * R, 16 * R); });
    }

    /* ---------- Sprites ---------- */

    // Some things look different on different worlds: 'lampPost@moon' is used on the Moon if there is one
    function pic(name, frame, seed) {
        var m = SC.map(), k = name + '@' + (m.def_civ || (m.town && m.town.civ) || m.id);
        return Painted.get(Painted.has(k) ? k : name, frame, seed);
    }
    // What this style calls a thing on the map. A town's barrels are in the town's own colours
    function nameOf(p, m) { return p.sprite === 'barrels' ? (m.town ? m.town.civ + '_' : '') + 'bBarrels' : PaintedNames[p.sprite] || p.sprite; }
    // Draw a sprite standing at (x, y) art units. o: alpha, lean (shear), sx, sy (squash), up (lifted)
    function put(sp, x, y, o) {
        if (!sp) return;
        var X = Math.round(x * R - CX), Y = Math.round((y - (o && o.up || 0)) * R - CY), lit = night > 0.05 && sp.lit && !(o && o.unlit) ? Painted.litOf(sp) : null;
        if (o && o.alpha !== undefined) ctx.globalAlpha = o.alpha;
        if (o && (o.lean || o.sx || o.sy)) ctx.setTransform(o.sx || 1, 0, -(o.lean || 0), o.sy || 1, X, Y); else ctx.setTransform(1, 0, 0, 1, X, Y);
        ctx.drawImage(sp.c, -Math.round(sp.x * R), -Math.round(sp.y * R));
        if (lit) { ctx.globalAlpha *= Math.min(1, night * 1.4); ctx.drawImage(lit.c, -Math.round(sp.x * R), -Math.round(sp.y * R)); }
        ctx.globalAlpha = 1;
    }
    var softBlob = (function () { var c = P.canvas(64, 64), g = c.getContext('2d'); return { get: function (col) { if (softBlob[col]) return softBlob[col]; c = P.canvas(64, 64); g = c.getContext('2d'); var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, P.alpha(col, 1)); gr.addColorStop(0.5, P.alpha(col, 0.82)); gr.addColorStop(0.78, P.alpha(col, 0.34)); gr.addColorStop(1, P.alpha(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (softBlob[col] = c); } }; }());
    // The one soft shadow each thing gets
    function shadow(sp, x, y, a) {
        if (!sp || !sp.sh) return; var s = sp.sh, w = s[2] * 2 * R, h = s[3] * 2 * R;
        ctx.globalAlpha = a; ctx.drawImage(softBlob.get(shadowCol), (x + s[0]) * R - CX - w / 2, (y + s[1]) * R - CY - h / 2, w, h); ctx.globalAlpha = 1;
    }
    var cloud = null;
    function cloudBlob() { if (cloud) return cloud; cloud = P.canvas(120, 46); var g = cloud.getContext('2d'); [[60, 22, 78, 40], [28, 26, 52, 32], [92, 25, 54, 34]].forEach(function (q) { g.drawImage(softBlob.get('#24406e'), q[0] - q[2] / 2, q[1] - q[3] / 2, q[2], q[3]); }); return cloud; }
    var shadowCol = '#1f4a62';

    var lights = [], night = 0;
    function light(x, y, r, col, a) { lights.push([x, y, r, col, a]); }
    function spriteLights(sp, x, y, time, k) { (sp.glow || []).forEach(function (G, i) { light(x - sp.x + G[0], y - sp.y + G[1], G[2], G[3] || '#ffc070', (G[4] || 0.8) * (k || 1) * (SC.reducedMotion ? 1 : 0.94 + 0.06 * Math.sin(time * 5 + x + i * 2))); }); }
    // Smoke, painted as soft puffs that rise and drift; no memory needed, it's all in the clock
    var puffs = {};
    function puff(col) { return puffs[col + R] || (puffs[col + R] = P.sprite(14, 14, function (p) { p.form(p.join(p.ell(7, 7.4, 4.6, 4.2, 0.4), p.ell(4.6, 8.4, 2.8, 2.6, 0.3), p.ell(9.8, 8.4, 2.8, 2.6, 0.3), p.ell(7.6, 4.6, 3, 2.8, 0.3)), col, { edge: 0, d: 2, li: 0.6, sh: 0.2 }); }, { x: 7, y: 7 })); }
    function smoke(sp, x, y, time, rate) {
        if (SC.reducedMotion) return;
        (sp.smoke || []).forEach(function (q, i) {
            var sprite = puff(q[2] || '#ece6e2'), size = q[3] || 1;
            for (var k = 0; k < 5; k++) {
                var t = (time * 0.2 * (rate || 1) + k / 5 + i * 0.37 + x * 0.013) % 1, s = (0.25 + t * 0.75) * size, px = x - sp.x + q[0] + Math.sin(t * 4 + k * 2 + x) * 2 * t + t * 6, py = y - sp.y + q[1] - t * 17 * size;
                ctx.globalAlpha = 0.7 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)); ctx.setTransform(s, 0, 0, s, px * R - CX, py * R - CY); ctx.drawImage(sprite.c, -sprite.x * R, -sprite.y * R);
            }
            ctx.globalAlpha = 1;
        });
    }

    /* ---------- Weather and time ---------- */

    function daylight() { return 0.5 + 0.5 * Math.cos((S.time % DAY_LENGTH) / DAY_LENGTH * Math.PI * 2); }
    // The colour of the air on each world, and how dark it is (0-1): lamps show up against it
    var AIR = {
        moon: ['#dfe2ff', 0.35], venus: ['#ffeccb', 0.15], mars: ['#ffe4d2', 0.25], belt: ['#c9c2e6', 0.5], europa: ['#e6f0ff', 0.25], titan: ['#f2c49a', 0.45], sol: ['#ffd9b0', 0.3],
        proxima: ['#ffd0cc', 0.4], barnard: ['#aab6ee', 0.8], sirius: ['#ffffff', 0.1], hub: ['#d2c8f8', 0.5], core: ['#c4aef0', 0.7], apartment: ['#8f8cb8', 0.8], station: ['#cdc8e4', 0.5], office: ['#a9abd2', 0.7]
    };
    function air(m) {
        if (m.id !== 'earth') { var A = AIR[m.id] || ['#ffffff', 0]; return A; }
        var d = SC.reducedMotion ? 1 : daylight(), n = SC.darkness() / 0.6, setting = (S.time % DAY_LENGTH) < DAY_LENGTH / 2, gold = U.clamp((0.84 - d) / 0.42, 0, 1);
        var c = P.mix('#ffffff', setting ? '#ffbf8c' : '#ffd2cc', gold * 0.8);
        if (n > 0) c = P.mix(c, '#4f63b4', Math.min(1, n * 1.25));
        return [c, n];
    }

    /* ---------- Things in the air ---------- */

    // What drifts about on each world: colour(s), how it moves, how big
    var MOTES = {
        earth: { cols: ['#fff6cf', '#fffbe8'], n: 22, vy: -2, s: 0.5 }, moon: { cols: ['#f0ecff'], n: 16, vy: 0.6, s: 0.5 }, venus: { cols: ['#fff0b4', '#ffd880'], n: 34, vy: -3, vx: 9, s: 0.7 }, mars: { cols: ['#ffc09a', '#f09a74'], n: 34, vx: 16, vy: 1, s: 0.6 },
        belt: { cols: ['#f3bd5a', '#d8cbe0'], n: 20, vy: 0.4, s: 0.5 }, europa: { cols: ['#ffffff'], n: 46, vy: 7, vx: 3, s: 0.7 }, titan: { cols: ['#ffcf90', '#e89a5a'], n: 40, vy: 4, vx: -7, s: 0.7 }, sol: { cols: ['#ffe08a', '#ff9a4a'], n: 44, vy: -14, s: 0.7 },
        proxima: { cols: ['#ffb8c0', '#8ff0d8', '#ffdca0'], n: 38, vy: -4, s: 0.9 }, barnard: { cols: ['#dcf0ff', '#a8c8ff'], n: 52, vy: 5, vx: -2, s: 0.7 }, sirius: { cols: ['#ffd98a', '#ffffff', '#a0e4e8'], n: 40, vy: -6, s: 0.8 }, hub: { cols: ['#e8c37a', '#b0a0ff'], n: 26, vy: -2, s: 0.6 }, core: { cols: ['#ff9ad0', '#ffd890', '#b090ff'], n: 48, vy: -8, s: 0.7 }
    };
    var motes = [], birds = [], nextBird = 6, moteMap = null;
    function updateAir(dt, m) {
        if (SC.reducedMotion) { birds = []; motes = []; return; }
        var ax = CX / R, ay = CY / R, aw = W / R, ah = H / R, M = MOTES[m.id];
        if (moteMap !== m.id) { moteMap = m.id; motes = []; birds = []; }
        if (m.id === 'earth' && SC.darkness() < 0.2 && !SC.raining()) {
            nextBird -= dt;
            if (nextBird <= 0) { nextBird = 14 + Math.random() * 18; var y = ay + Math.random() * ah * 0.8, d = Math.random() < 0.5 ? 1 : -1, n = 2 + Math.floor(Math.random() * 3); for (var i = 0; i < n; i++) birds.push({ x: d > 0 ? ax - 20 - i * 13 : ax + aw + 20 + i * 13, y: y + (i % 2) * 9 - i * 3, vx: d * (36 + Math.random() * 5), t: Math.random() * 3 }); }
        }
        birds.forEach(function (b) { b.x += b.vx * dt; b.t += dt; b.y += Math.sin(b.t * 1.3) * 2 * dt; });
        birds = birds.filter(function (b) { return b.x > ax - 90 && b.x < ax + aw + 90; });
        if (!M) return;
        while (motes.length < M.n) motes.push({ x: ax + Math.random() * aw, y: ay + Math.random() * ah, t: Math.random() * 10, c: M.cols[Math.floor(Math.random() * M.cols.length)], s: M.s * (0.6 + Math.random() * 0.8) });
        motes.forEach(function (q) { q.t += dt; q.x += (Math.sin(q.t * 0.8) * 3 + (M.vx || 0) * q.s) * dt; q.y += (Math.cos(q.t * 0.6) * 2 + M.vy * q.s) * dt; if (q.x < ax - 8) q.x += aw + 16; else if (q.x > ax + aw + 8) q.x -= aw + 16; if (q.y < ay - 8) q.y += ah + 16; else if (q.y > ay + ah + 8) q.y -= ah + 16; });
    }

    /* ---------- People ---------- */

    // People turn to look at you once you've met
    function faceTowardPlayer(npc) {
        var dx = S.player.x - (npc.x + 0.5) * TILE, dy = S.player.y - (npc.y + 0.5) * TILE;
        if (Math.hypot(dx, dy) > 4 * TILE) return 'down';
        return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    // What you wear depends on where you are
    function playerLook() { var m = SC.map(); return m.look && m.look.room ? 'playerOffice' : m.id === 'earth' || !m.look.ground ? 'player' : 'playerSpace'; }
    function lookOf(look) { return look === 'player' ? playerLook() : SC.lookOf(look); }
    function pose(look, dir, moving, seed, time) {
        if (moving && !SC.reducedMotion) return Painted.character(look, dir, 'walk', Math.floor(time * 11 + seed) % 8);
        var blink = !SC.reducedMotion && (time * 0.31 + seed * 0.37) % 1 > 0.955;
        return Painted.character(look, dir, 'idle', blink ? 1 : 0);
    }
    // Standing still, everyone breathes
    function breath(moving, seed, time) { return moving || SC.reducedMotion ? null : { sy: 1 + Math.sin(time * 2.3 + seed) * 0.013, sx: 1 - Math.sin(time * 2.3 + seed) * 0.007 }; }

    /* ---------- Buildings and nodes ---------- */

    function nodeSprite(n, st, i) { var def = SC.data.nodes[n.type]; return pic(st.hp <= 0 ? def.spriteDone : def.sprite, 0, i); }
    function buildingFrame(b, time) {
        if (SC.reducedMotion) return 0;
        var st = rt.status.get(b); if (st && st !== 'ok' && st !== 'idle') return 0;
        return Math.floor(time * (SC.tier(b).animSpeed || 0));
    }
    function buildingFoot(type, x, y) { var f = SC.data.buildings[type].footprint || [1, 1], x0 = x - Math.floor((f[0] - 1) / 2); return { x: x0 * 16 + f[0] * 8, y: y * 16 + 15 }; }
    function drawBuilding(b, time, alpha) {
        var sp = Painted.get(SC.tier(b).sprite, buildingFrame(b, time)), f = buildingFoot(b.type, b.x, b.y), st = alpha === undefined && rt.status.get(b), going = !st || st === 'ok';
        if (!sp) return;
        put(sp, f.x, f.y, alpha !== undefined ? { alpha: alpha } : { unlit: !going && st !== 'idle', alpha: fadeFor(b, sp, f.x, f.y) });
        if (alpha === undefined) {
            if (b.type === 'starforge') { var parts = Object.keys(S.forge || {}).length; if (parts) put(Painted.get('starship' + parts, SC.reducedMotion ? 0 : time * 4), f.x, f.y - (sp.deck || 12)); }
            if (b.type === 'pad' && S.rocket) put(Painted.get('rocket', 0), f.x, f.y - (sp.deck || 14));
            if (going) smoke(sp, f.x, f.y, time, 1.4);
            // A marker over buildings that have stopped (no power, missing inputs, storage full)
            if (st === 'noPower' || st === 'noInput' || st === 'full') put(Painted.get('alert'), f.x, f.y - sp.y + (sp.top || 0) - 2, { up: SC.reducedMotion ? 0 : Math.abs(Math.sin(time * 3)) * 2 });
        }
        return sp;
    }

    // Tall things you're standing behind turn glassy, so you never lose yourself
    var fades = new Map();
    function fadeFor(key, sp, x, y) {
        var px = S.player.x / 2, py = (S.player.y + 11) / 2, hide = sp && py < y - 3 && sp.y > 26 && px > x - sp.x + sp.w * 0.12 && px < x - sp.x + sp.w * 0.88 && py > y - sp.y + 14, a = fades.get(key), to = hide ? 0.5 : 1;
        if (a === undefined) { if (to === 1) return 1; a = 1; }
        a += (to - a) * 0.16; if (to === 1 && a > 0.99) { fades.delete(key); return 1; }
        fades.set(key, a); return a;
    }
    function wind(time, x) { return SC.reducedMotion ? 0 : (Math.sin(time * 0.9 + x * 0.021) * 0.6 + Math.sin(time * 2.1 + x * 0.05) * 0.4) * 0.018 * (1 + SC.raining() * 1.4); }
    var CHIPS = { tree: ['#e8bf86', '#8fbf5a'], rock: ['#d0c4c0', '#e8925a'], crystal: ['#a8f0ec', '#e8ffff'] };

    /* ---------- The frame ---------- */

    var lastRender = 0;
    function render(time) {
        watchSpeed(time);
        var m = SC.map();
        if (sized !== m.id && ((m.look && m.look.room) || !sized || (SC.MAPS[sized].look || {}).room)) resize();
        var look = m.look || {}, dt = Math.min(0.1, time - (lastRender || time)); lastRender = time;
        var s = view.scale, vw = view.w / s, vh = view.h / s, mw = m.W * TILE, mh = m.H * TILE;
        // Rooms sit in the middle of the screen; everywhere else the camera follows you to the edges
        view.camX = mw < vw ? (mw - vw) / 2 : U.clamp(S.player.x - vw / 2, 0, mw - vw);
        view.camY = mh < vh ? (mh - vh) / 2 : U.clamp(S.player.y - vh / 2, 0, mh - vh);
        CX = Math.round(view.camX / 2 * R); CY = Math.round(view.camY / 2 * R);
        view.camX = CX / R * 2; view.camY = CY / R * 2;
        shadowCol = Ground.shadowOf(m);
        var A = air(m); night = A[1]; lights.length = 0;

        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
        drawSky(m); drawGround(m); drawWater(m, time);

        /* What's standing in view, with where its foot is */
        var list = [], tx0 = CX / R / 16 - 4, tx1 = (CX + W) / R / 16 + 4, ty0 = CY / R / 16 - 1, ty1 = (CY + H) / R / 16 + 6;
        m.nodes.forEach(function (n, i) {
            if (n.x < tx0 || n.x > tx1 || n.y < ty0 || n.y > ty1) return;
            var st = S.nodes[S.map][i]; if (st && st.gone) return;
            var sp = nodeSprite(n, st, i); if (!sp) return; var x = n.x * 16 + 8, y = n.y * 16 + 14, def = SC.data.nodes[n.type], hit = rt.action && rt.action.i === i && rt.action.t / rt.action.dur;
            list.push({ y: y, sp: sp, x: x, draw: function () {
                var lean = def.sway && st.hp > 0 ? wind(time, x) : 0, sq = null;
                if (hit > 0.5 && hit < 0.85 && !SC.reducedMotion) lean += Math.sin(hit * 90) * 0.035 * (0.85 - hit) * 3;
                put(sp, x, y, { lean: lean, alpha: def.sway ? fadeFor(n, sp, x, y) : 1 });
                spriteLights(sp, x, y, time);
                if (def.sparkle && st.hp > 0 && !SC.reducedMotion) twinkle(x - sp.x + sp.w * (0.3 + Ground.hash(i, 2, 5) * 0.4), y - sp.y + sp.h * (0.25 + Ground.hash(i, 3, 5) * 0.3), time * 0.45 + i * 0.37);
            } });
        });
        S.buildings[S.map].forEach(function (b) {
            var f = buildingFoot(b.type, b.x, b.y); if (f.x / 16 < tx0 - 2 || f.x / 16 > tx1 + 2 || b.y < ty0 || b.y > ty1 + 3) return;
            var sp = Painted.get(SC.tier(b).sprite, 0), def = SC.data.buildings[b.type], st = rt.status.get(b);
            list.push({ y: f.y, sp: sp, x: f.x, draw: function () { drawBuilding(b, time); if (st && st !== 'ok' && st !== 'idle') return; if (sp && sp.glow) spriteLights(sp, f.x, f.y, time); else if (def.glow) light(f.x, f.y - 10, (def.glowRadius || 52) / 2, rgbaHex(def.glow), 0.8); } });
        });
        (m.props || []).forEach(function (p, i) {
            if (/^(rug|std)_/.test(p.sprite)) return;     // this Hub has its carpets and banners painted into the floor
            if (p.hideFlag && S.flags[p.hideFlag]) return;
            if (p.x + p.footprint[0] < tx0 || p.x > tx1 || p.y < ty0 || p.y > ty1 + 4) return;
            var frame = SC.reducedMotion ? 0 : Math.floor(time * 4 + i * 1.7), name = nameOf(p, m) + (p.kind === 'cache' && SC.found(S.map, i) ? 'Open' : '');
            if (p.doneFlag && S.flags[p.doneFlag]) name = PaintedNames[p.doneSprite] || p.doneSprite;
            var sp = pic(name, frame, p.x * 7 + p.y * 13), x = p.x * 16 + p.footprint[0] * 8, y = p.y * 16 + 15; if (!sp) return;
            if (p.kind === 'rug' || sp.flat) { put(sp, x, y); return; }
            list.push({ y: y - (sp.wall ? 40 : p.pass ? 3 : 0), sp: sp, x: x, wall: sp.wall, draw: function () {
                var a = p.pass || sp.wall ? 1 : fadeFor(p, sp, x, y);
                put(sp, x, y, { alpha: a, lean: sp.sway ? wind(time, x) * sp.sway : 0 });
                spriteLights(sp, x, y, time); if (sp.smoke) smoke(sp, x, y, time, 1);
                // A sparkle over things you haven't looked at yet
                if ((p.kind === 'lore' || p.kind === 'cache') && !SC.found(S.map, i) && !SC.reducedMotion) twinkle(x, y - sp.y + (sp.top || 0) - 3, time * 0.6 + i * 0.21, 1.6);
            } });
        });
        m.npcs.forEach(function (npc) {
            var nfx = npc.fx !== undefined ? npc.fx : npc.x, nfy = npc.fy !== undefined ? npc.fy : npc.y; if (nfx < tx0 || nfx > tx1 || nfy < ty0 || nfy > ty1) return;
            // Wanderers walk where they're heading; everyone else faces you once you've met
            var facing = npc.wander ? (npc.moving ? npc.dir : (Math.hypot(S.player.x - (npc.x + 0.5) * TILE, S.player.y - (npc.y + 0.5) * TILE) < 2 * TILE ? faceTowardPlayer(npc) : npc.dir || 'down'))
                : (npc.id === 'ada' ? S.flags.talked : S.flags['met_' + npc.id]) ? faceTowardPlayer(npc) : 'down';
            var seed = npc.x * 7 + npc.y * 3, sp = pose(lookOf(npc.look || 'foreman'), facing || 'down', npc.moving, seed, time), x = nfx * 16 + 8, y = nfy * 16 + 14;
            list.push({ y: y, sp: sp, x: x, draw: function () {
                put(sp, x, y, breath(npc.moving, seed, time));
                if (npc.look === 'overlord') light(x, y - 24, 46, '#ff8ad0', 0.7); else if (/^(sirius|ember)/.test(npc.look)) light(x, y - 16, 20, '#ffc070', 0.45); else if (/^(barnard|watcher)/.test(npc.look)) light(x, y - 14, 22, '#a8d0ff', 0.5);
                // A marker over people you haven't spoken to yet
                var wantsYou = npc.id === 'ada' ? S.quest === 0 && !S.flags.talked : npc.id === 'adaOffice' ? SC.inPrologue() && (S.prologue || 0) === SC.data.prologueStep('ada') : !!npc.intro && !S.flags['met_' + npc.id];
                var side = npc.quests && SC.sideMarker(npc);
                if (wantsYou || side) list.over.push(function () { put(Painted.get(side === 'new' ? 'markerQuest' : side === 'ready' ? 'markerReady' : 'marker'), x, y - sp.y - (npc.look === 'overlord' ? 0 : 0) + 2, { up: SC.reducedMotion ? 0 : Math.abs(Math.sin(time * 2.6)) * 2.4 }); });
            } });
        });
        list.over = [];
        if (m.lander) { var L0 = Painted.get('lander', 0), lx = m.lander.x * 16 + 8, ly = m.lander.y * 16 + 15; list.push({ y: ly, sp: L0, x: lx, draw: function () { put(L0, lx, ly, { alpha: fadeFor(m, L0, lx, ly) }); spriteLights(L0, lx, ly, time); } }); }

        /* You */
        var mine = playerLook(), px = S.player.x / 2, py = (S.player.y + 11) / 2, act = rt.action, me;
        if (act) {
            var q = act.t / act.dur, af = q < 0.3 ? 0 : q < 0.45 ? 1 : q < 0.68 ? 2 : 3, kind = SC.map().nodes[act.i].type;
            me = Painted.character(mine, S.player.dir, 'act', af + 4 * (kind === 'tree' ? 1 : /oil|vent|flare/.test(kind) ? 2 : S.perks && Object.keys(S.perks).length ? 3 : 0));
        } else me = pose(mine, S.player.dir, S.player.moving, 0, time);
        var bed = S.flags.inBed && (m.props || []).filter(function (p) { return p.id === 'bed'; })[0];
        // Swinging a tool, you lean in front of what you're hitting
        list.push({ y: bed ? bed.y * 16 + 16 : py + (act && S.player.dir !== 'up' ? 4 : 0), sp: bed ? null : me, x: px, draw: function () {
            if (bed) {
                // Asleep: a head on the pillow, the covers up to the chin
                var bx = bed.x * 16 + 8, bs = Painted.get('sleeper', 0); put(bs, bx, bed.y * 16 + 15, { up: SC.reducedMotion ? 0 : Math.sin(time * 1.6) * 0.35 });
                if (!SC.reducedMotion) [0, 1, 2].forEach(function (z) { var t = (time * 0.35 + z / 3) % 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.sin(t * Math.PI); ctx.fillStyle = '#f4ecff'; ctx.font = '700 ' + (4 + t * 5) * R * 0.8 + 'px ' + FONT; ctx.fillText('z', (bx + 5 + t * 8) * R - CX, (bed.y * 16 - 13 - t * 13) * R - CY); ctx.globalAlpha = 1; });
                return;
            }
            put(me, px, py, act ? null : breath(S.player.moving, 0, time));
            light(px, py - 10, 34, '#ffe6bc', 0.34);
            if (act) chips(m.nodes[act.i], act.t / act.dur);
        } });

        list.sort(function (a, b) { return a.y - b.y; });
        var sa = 0.5 * (1 - night * 0.35); ctx.setTransform(1, 0, 0, 1, 0, 0);
        list.forEach(function (d) { if (d.sp && !d.wall) shadow(d.sp, d.x, d.y, sa); });
        list.forEach(function (d) { d.draw(); });

        /* The air: clouds' shadows, birds, whatever drifts */
        updateAir(dt, m); ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (m.id === 'earth' && !SC.reducedMotion && night < 0.6) for (var ci = 0; ci < 5; ci++) {
            var span = m.W * 16 + 500, cx = ((time * 6 + ci * 331) % span) - 250, cy = (ci * 487) % (m.H * 16), cr = 90 + (ci * 53) % 60, cwide = cr * 5 * R, chigh = cr * 1.9 * R, cX = cx * R - CX - cwide / 2, cY = cy * R - CY - chigh / 2;
            if (cX > W || cY > H || cX + cwide < 0 || cY + chigh < 0) continue;
            ctx.globalAlpha = 0.1 * (1 - night / 0.6); ctx.drawImage(cloudBlob(), cX, cY, cwide, chigh);
        }
        ctx.globalAlpha = 1;
        birds.forEach(function (b) {
            var bi = Painted.get('bird', b.t * 7), d = b.vx < 0 ? -1 : 1; ctx.globalAlpha = 0.2; ctx.drawImage(softBlob.get('#24406e'), b.x * R - CX - 4 * R, (b.y + 40) * R - CY, 8 * R, 3 * R); ctx.globalAlpha = 1;
            ctx.setTransform(d, 0, 0, 1, b.x * R - CX, b.y * R - CY); ctx.drawImage(bi.c, -bi.x * R, -bi.y * R); ctx.setTransform(1, 0, 0, 1, 0, 0);
        });
        relight(m, A, time, look);
        motes.forEach(function (q) { var a = 0.35 + 0.35 * Math.sin(q.t * 1.7); if (m.id === 'earth') a *= 1 - night; if (a < 0.03) return; ctx.globalAlpha = a; ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x * R - CX, q.y * R - CY, q.s * R, 0, 7); ctx.fill(); });
        ctx.globalAlpha = 1;
        fireflies(m, time); rainfall(m, time); vignette(m, A);

        list.over.forEach(function (fn) { fn(); });
        overlays(m, time);
    };

    function rgbaHex(c) { var v = /(\d+),\s*(\d+),\s*(\d+)/.exec(c); return v ? '#' + [1, 2, 3].map(function (i) { return ('0' + (+v[i]).toString(16)).slice(-2); }).join('') : '#ffc070'; }
    // A four-pointed glint that opens and closes
    function twinkle(x, y, t, size) {
        var k = Math.sin((t % 1) * Math.PI * 3.2); if ((t % 1) > 0.32 || k <= 0) return; var r = 3.4 * (size || 1) * k * R, X = x * R - CX, Y = y * R - CY;
        ctx.setTransform(1, 0, 0, 1, X, Y); ctx.fillStyle = '#fffbe2'; ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.12, -r * 0.12, r * 0.8, 0); ctx.quadraticCurveTo(r * 0.12, r * 0.12, 0, r); ctx.quadraticCurveTo(-r * 0.12, r * 0.12, -r * 0.8, 0); ctx.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r); ctx.fill(); ctx.globalAlpha = 1;
    }
    // Bits that fly off what you're harvesting
    function chips(n, q) {
        if (!n || q < 0.45 || SC.reducedMotion) return; var t = (q - 0.45) / 0.55, gives = SC.data.nodes[n.type].gives, cols = CHIPS[n.type] || [SC.data.resources[gives].color, P.lite(SC.data.resources[gives].color, 0.6)], x = n.x * 16 + 8, y = n.y * 16 + 5;
        for (var i = 0; i < 8; i++) { var a = -2.9 + i * 0.36 + Ground.hash(i, rt.action.i, 3) * 0.3, v = 11 + Ground.hash(i, 7, 3) * 9, X = x + Math.cos(a) * v * t, Y = y + Math.sin(a) * v * t + 17 * t * t; ctx.setTransform(1, 0, 0, 1, X * R - CX, Y * R - CY); ctx.rotate(i + t * 7); ctx.globalAlpha = Math.min(1, (1 - t) * 2.4); ctx.fillStyle = cols[i % 2]; ctx.fillRect(-R, -R * 0.7, R * 2, R * 1.4); }
        ctx.globalAlpha = 1;
    }

    /* ---------- Light ---------- */

    // One small picture of the light, stretched over everything and multiplied in
    function relight(m, A, time, look) {
        var lw = lightMap.width, lh = lightMap.height, amb = A[0], k = R / 8;
        (look.lights || []).forEach(function (L) { if (L.flag && (L.off ? S.flags[L.flag] : !S.flags[L.flag])) return; light(L.x * 16, L.y * 16, L.r * 16, rgbaHex(L.color), L.a * 1.3 * (L.flicker && !SC.reducedMotion ? 0.85 + 0.15 * Math.sin(time * 13 + Math.sin(time * 5)) : 1)); });
        if (night > 0.04 || amb !== '#ffffff') {
            lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.globalAlpha = 1; lctx.fillStyle = amb; lctx.fillRect(0, 0, lw, lh);
            if (SC.raining()) { lctx.fillStyle = P.alpha('#7f8fc0', 0.4 * SC.raining()); lctx.fillRect(0, 0, lw, lh); }
            if (night > 0.04) {
                lctx.globalCompositeOperation = 'lighter';
                lights.forEach(function (L) { var r = L[2] * 1.25 * k, x = L[0] * k - CX / 8, y = L[1] * k - CY / 8; if (x + r < 0 || y + r < 0 || x - r > lw || y - r > lh) return; lctx.globalAlpha = Math.min(1, L[4] * Math.min(1, night * 1.3)); lctx.drawImage(softGlow(L[3]), x - r, y - r, r * 2, r * 2); });
                lctx.globalAlpha = 1;
            }
            if (!look.room) { lctx.globalCompositeOperation = 'source-over'; lctx.drawImage(vignetteOf(m, lw, lh), 0, 0); }
            ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lightMap, 0, 0, lw * 8, lh * 8);
            // ...and a breath of bloom around each lamp
            if (night > 0.04) { ctx.globalCompositeOperation = 'lighter'; lights.forEach(function (L) { var r = L[2] * 0.62 * R, x = L[0] * R - CX, y = L[1] * R - CY; if (x + r < 0 || y + r < 0 || x - r > W || y - r > H) return; if (L[4] * night < 0.16) return; ctx.globalAlpha = Math.min(1, 0.2 * L[4] * night); ctx.drawImage(softGlow(L[3]), x - r, y - r, r * 2, r * 2); }); }
            ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        }
        if (look.shaft) {
            var sh = look.shaft; units(); ctx.globalCompositeOperation = 'lighter'; var g0 = ctx.createLinearGradient(0, 26, 0, 128); g0.addColorStop(0, sh.color.replace('A', sh.a * 1.5)); g0.addColorStop(1, sh.color.replace('A', '0')); ctx.fillStyle = g0;
            ctx.beginPath(); ctx.moveTo(sh.x * 16 + 3, 26); ctx.lineTo((sh.x + sh.w) * 16 - 3, 26); ctx.lineTo((sh.x + sh.w + 1) * 16, 128); ctx.lineTo((sh.x - 0.6) * 16, 128); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
        }
    }
    var glows = {};
    function softGlow(col) { if (glows[col]) return glows[col]; var c = P.canvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, P.alpha(col, 1)); gr.addColorStop(0.3, P.alpha(col, 0.62)); gr.addColorStop(0.65, P.alpha(col, 0.2)); gr.addColorStop(1, P.alpha(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (glows[col] = c); }
    function fireflies(m, time) {
        if (m.id !== 'earth' || night < 0.15 || SC.reducedMotion || SC.raining()) return; ctx.globalCompositeOperation = 'lighter';
        m.nodes.forEach(function (n, i) { if (n.type !== 'tree' || i % 2) return; var x = (n.x * 16 + 8 + Math.sin(time * 0.7 + i) * 14) * R - CX, y = (n.y * 16 - 2 + Math.cos(time * 0.9 + i * 2) * 9) * R - CY; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) return; var a = Math.max(0, Math.sin(time * 1.6 + i * 5)) * night; if (a < 0.05) return; ctx.globalAlpha = a; ctx.drawImage(softGlow('#d8f07a'), x - 6 * R, y - 6 * R, 12 * R, 12 * R); ctx.fillStyle = '#fbffd0'; ctx.beginPath(); ctx.arc(x, y, R * 0.7, 0, 7); ctx.fill(); });
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    function rainfall(m, time) {
        var rain = SC.raining(); if (rain < 0.01) return;
        var aw = W / R, ah = H / R, n = Math.round(aw * ah / 620 * rain), ax = CX / R, ay = CY / R; units(); ctx.strokeStyle = '#eaf4ff'; ctx.lineCap = 'round';
        ctx.globalAlpha = 0.42 * (1 - night * 0.4); ctx.lineWidth = 0.5; ctx.beginPath();
        for (var i = 0; i < n; i++) { var sp = 0.8 + U.hash(i, 3, 71) * 0.4, wx = U.hash(i, 1, 71) * aw * 1.3 - time * 24 * sp, wy = U.hash(i, 2, 71) * ah * 1.3 + time * 270 * sp, x = ((wx - ax) % aw + aw) % aw + ax, y = ((wy - ay) % ah + ah) % ah + ay; ctx.moveTo(x, y); ctx.lineTo(x - 0.9, y + 7 * sp); }
        ctx.stroke(); ctx.globalAlpha = 0.6 * rain; ctx.lineWidth = 0.45;
        // Rings where the drops land
        for (var j = 0; j < n / 3; j++) { var ph = time * 2.2 + U.hash(j, 4, 72) * 10, cy = Math.floor(ph), fr = ph - cy; if (fr > 0.5) continue; ctx.beginPath(); ctx.globalAlpha = 0.6 * rain * (1 - fr * 2); ctx.ellipse(ax + U.hash(j, cy, 73) * aw, ay + U.hash(j, cy, 74) * ah, 0.6 + fr * 5, 0.3 + fr * 2.4, 0, 0, 7); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    // The corners of the picture fall away a little. Part of the light, when there's a light map to put it in.
    function vignetteOf(m, w, h) {
        var key = m.id + w, v = vignettes[key]; if (v) return v;
        v = vignettes[key] = P.canvas(w, h); var g = v.getContext('2d'), r = Math.hypot(w, h) / 2, gr = g.createRadialGradient(w / 2, h / 2, r * 0.62, w / 2, h / 2, r * 1.08), c = P.dark(shadowCol, 0.3), a = (m.look && m.look.vignette || 0.3) * 0.62;
        gr.addColorStop(0, P.alpha(c, 0)); gr.addColorStop(1, P.alpha(c, a)); g.fillStyle = gr; g.fillRect(0, 0, w, h); return v;
    }
    function vignette(m, A) { if ((m.look && m.look.room) || night > 0.04 || A[0] !== '#ffffff') return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(vignetteOf(m, W, H), 0, 0); }

    /* ---------- Labels, and what you're building ---------- */

    // A little paper tag. x is its middle, y its bottom, in art units.
    function tag(text, x, y, col, ink, key) {
        var k = view.dpr, f = Math.max(12.5, 8.6 * view.scale) * k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = '600 ' + f + 'px ' + FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        var kw = key ? f * 1.45 : 0, w = ctx.measureText(text).width + f * 1.3 + kw, h = f * 1.75, X = Math.round(Math.max(6, Math.min(W - w - 6, x * R - CX - w / 2))), Y = Math.round(y * R - CY - h), px = Math.max(X + h / 2, Math.min(X + w - h / 2, x * R - CX));
        ctx.fillStyle = 'rgba(40,24,64,.3)'; round(X + k, Y + 2.5 * k, w, h, h * 0.42); ctx.fill();
        ctx.fillStyle = col || '#fff8e8'; round(X, Y, w, h, h * 0.42); ctx.moveTo(px - 5 * k, Y + h - 1); ctx.lineTo(px, Y + h + 5 * k); ctx.lineTo(px + 5 * k, Y + h - 1); ctx.fill();
        if (key) { ctx.fillStyle = '#e8764a'; round(X + f * 0.4, Y + h * 0.16, h * 0.68, h * 0.68, h * 0.2); ctx.fill(); ctx.fillStyle = '#fff8e8'; ctx.textAlign = 'center'; ctx.fillText(key, X + f * 0.4 + h * 0.34, Y + h * 0.54); ctx.textAlign = 'left'; }
        ctx.fillStyle = ink || '#4a3048'; ctx.fillText(text, X + f * 0.65 + kw, Y + h * 0.54);
    }
    function round(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

    function overlays(m, time) {
        if (rt.action) {
            // Harvest progress: a little dial that fills
            var nd = m.nodes[rt.action.i], ns = nodeSprite(nd, S.nodes[S.map][rt.action.i], rt.action.i), k = rt.action.t / rt.action.dur, dx = (nd.x * 16 + 8) * R - CX, dy = (nd.y * 16 + 14 - (ns ? ns.y - (ns.top || 0) : 16) - 5) * R - CY; ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = 'rgba(40,24,64,.35)'; ctx.beginPath(); ctx.arc(dx, dy + R * 0.6, 4.6 * R, 0, 7); ctx.fill(); ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.arc(dx, dy, 4.4 * R, 0, 7); ctx.fill(); ctx.fillStyle = '#e8764a'; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.arc(dx, dy, 3.4 * R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.closePath(); ctx.fill();
        }
        // Build ghost with every tile it needs outlined
        var mouse = SC.mouse;
        if (rt.buildMode && mouse.tx >= 0) {
            var ok = SC.canPlace(rt.buildMode, mouse.tx, mouse.ty), gc = ok ? '#7fd694' : '#ee6a5a'; units();
            SC.footprint(rt.buildMode, mouse.tx, mouse.ty).forEach(function (t) { ctx.globalAlpha = 0.4; ctx.fillStyle = gc; round(t.x * 16 + 0.8, t.y * 16 + 0.8, 14.4, 14.4, 3); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 0.9; ctx.stroke(); });
            drawBuilding({ type: rt.buildMode, x: mouse.tx, y: mouse.ty, tier: 0 }, time, 0.75);
            if (!ok) tag(SC.placeProblem(rt.buildMode, mouse.tx, mouse.ty), mouse.tx * 16 + 8, mouse.ty * 16 + 34, '#fbe0d6', '#a8323a');
        }
        // Interaction prompt, just above the thing's sprite
        var tgt = !SC.dialogue.open && !rt.panelOpen && !rt.buildMode && !rt.action ? SC.nearbyTarget() : null;
        if (tgt) {
            var x = tgt.x * 16 + 8, y = tgt.y * 16 - 8, sp;
            if (tgt.kind === 'node') { sp = nodeSprite(m.nodes[tgt.i], S.nodes[S.map][tgt.i], tgt.i); if (sp) y = m.nodes[tgt.i].y * 16 + 14 - sp.y + (sp.top || 0); }
            else if (tgt.kind === 'building') { var f = buildingFoot(tgt.b.type, tgt.b.x, tgt.b.y); sp = Painted.get(SC.tier(tgt.b).sprite, 0); x = f.x; if (sp) y = f.y - sp.y + (sp.top || 0) - (tgt.b.type === 'pad' && S.rocket ? 34 : 0); }
            else if (tgt.kind === 'prop') { sp = pic(nameOf(tgt.prop, m), 0, tgt.prop.x * 7 + tgt.prop.y * 13); x = tgt.prop.x * 16 + tgt.prop.footprint[0] * 8; if (sp) y = tgt.prop.y * 16 + 15 - sp.y + (sp.top || 0); if (tgt.prop.tall || (sp && sp.y > 60)) { y = Math.max(y, S.player.y / 2 - 26); if (tgt.prop.footprint[0] > 3) x = Math.max(tgt.prop.x * 16 + 10, Math.min(tgt.prop.x * 16 + tgt.prop.footprint[0] * 16 - 10, S.player.x / 2)); } }
            else if (tgt.kind === 'npc') { y = tgt.y * 16 + 14 - (tgt.npc.look === 'overlord' ? 47 : 30); var sd = tgt.npc.quests && SC.sideMarker(tgt.npc); if (sd || (tgt.npc.intro && !S.flags['met_' + tgt.npc.id]) || (tgt.npc.id === 'ada' && !S.flags.talked)) y -= 11; }
            else if (tgt.kind === 'lander') { sp = Painted.get('lander'); if (sp) y = tgt.y * 16 + 15 - sp.y; }
            tag(SC.promptFor(tgt), x, Math.max(y - 1, CY / R + 14), null, null, rt.touchUsed ? null : 'E');
        }
        // Floating text
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        rt.floaters.forEach(function (f) {
            var fs = Math.max(13, 9.6 * view.scale) * view.dpr, X = f.x / 2 * R - CX, Y = (f.y / 2 - f.t * 13) * R - CY; ctx.font = '700 ' + fs + 'px ' + FONT; ctx.globalAlpha = Math.min(1, (1.4 - f.t) * 1.6);
            ctx.strokeStyle = '#3f2848'; ctx.lineWidth = fs * 0.24; ctx.strokeText(f.text, X, Y); ctx.fillStyle = P.lite(/^#/.test(f.color) ? f.color : '#ffd27a', 0.35); ctx.fillText(f.text, X, Y);
        });
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
    }

    /* ---------- What the game asks a style for (see js/styles.js) ---------- */

    SC.addStyle('painted', {
        view: view, resize: resize, render: render,
        enter: function (map, done) { Painted.ready(done); },
        leave: function () { pieces.clear(); skies = {}; vignettes = {}; fades.clear(); },
        portrait: function (c, look, face) {
            var size = Math.round(116 * Math.min(window.devicePixelRatio || 1, 2)); if (c.width !== size) c.width = c.height = size;
            c.getContext('2d').drawImage(Painted.portrait(lookOf(look), size, face), 0, 0);
        },
        buildingIcon: function (type) {
            // Painted at the menu's own size, whatever the size of the building
            var sp = Painted.get(SC.data.buildings[type].tiers[0].sprite, 0), px = 112, c = P.canvas(px, px), g = c.getContext('2d'), k = Math.min((px - 6) / sp.c.width, (px - 6) / sp.c.height, 1.6);
            g.imageSmoothingQuality = 'high'; g.drawImage(sp.c, (px - sp.c.width * k) / 2, (px - sp.c.height * k) / 2, sp.c.width * k, sp.c.height * k);
            return c;
        },
        resourceIcon: function (id) { var url = Painted.icon(id); return url && '<img class="res-icon" src="' + url + '" alt="">'; },
        ink: function (colour) { return P.dark(colour, 0.85); }
    });
}(SC));
