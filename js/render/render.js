/*
 * Rendering.
 * World units are 32 per tile; art is 16px per tile, so one art pixel is
 * 2 world units. The camera scale is chosen so one art pixel is a whole
 * number of device pixels, which keeps the pixel art crisp.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE, U = SC.util;
    var canvas = SC.$('world'), ctx = canvas.getContext('2d');
    var view = SC.view = { w: 0, h: 0, dpr: 1, scale: 1, camX: 0, camY: 0 };
    SC.mouse = { tx: -1, ty: -1 };
    SC.canvas = canvas;

    var terrain = {};          // baked terrain canvas per map
    var deepWater = {};        // per map: tiles fully surrounded by water
    var DAY_LENGTH = 240;      // seconds for a full day on Earth
    var ambient = { birds: [], nextBird: 8, motes: [] };
    var FX = Art.fx || {};
    // Things that give off light: [x, y] in the sprite, radius, colour, strength, radius of the pool on the ground
    var GLOWS = {
        lampPost: [5, 4, 46, 'rgba(255,214,140,A)', 0.55, 40],
        dome: [16, 18, 34, 'rgba(255,210,130,A)', 0.35, 0],
        mast: [6, 1, 18, 'rgba(255,90,90,A)', 0.5, 0],
        campfire: [8, 8, 70, 'rgba(255,150,70,A)', 0.7, 0]
    };

    function resize() {
        view.dpr = Math.min(window.devicePixelRatio || 1, 2);
        view.w = window.innerWidth; view.h = window.innerHeight;
        var cssPerArt = view.w < 640 ? 2.5 : 3;
        var artPx = Math.max(2, Math.round(view.dpr * cssPerArt));
        view.scale = artPx / (2 * view.dpr);
        canvas.width = Math.round(view.w * view.dpr); canvas.height = Math.round(view.h * view.dpr);
    }
    window.addEventListener('resize', resize);
    resize();

    function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

    // Draw a sprite with its bottom edge on a tile's bottom, centred horizontally
    function drawOnTile(img, tx, ty) {
        if (!img) return;
        var ax = tx * 16 + Math.floor((16 - img.width) / 2), ay = ty * 16 + 15 - img.height;
        ctx.drawImage(img, ax * 2, ay * 2, img.width * 2, img.height * 2);
    }
    // How many empty rows a sprite has at the bottom (pack sprites sit in padded cells),
    // measured once, so shadows land under what you actually see
    function baseInset(img) {
        if (img._inset !== undefined) return img._inset;
        var n = 0;
        try {
            var g = img.getContext ? img.getContext('2d') : null;
            if (g) {
                var d = g.getImageData(0, 0, img.width, img.height).data;
                outer: for (var y = img.height - 1; y >= 0; y--) { for (var x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3] > 40) break outer; n++; }
            }
        } catch (e) { n = 0; }
        img._inset = Math.min(n, img.height - 1);
        return img._inset;
    }
    // A soft contact shadow on the ground: centre x and ground line in art pixels, half-width in art pixels
    function contactShadow(ax, ay, hw, alpha) {
        // With cast shadows on, objects get those instead (no oval as well);
        // the ovals come back at night on Earth, when nothing casts a shadow
        if (sun && sun.a > 0.01) return;
        var a = alpha || 0.3;
        ctx.fillStyle = 'rgba(8,6,18,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(ax * 2, ay * 2, hw * 2, Math.max(3, hw * 0.55), 0, 0, Math.PI * 2); ctx.fill();
    }

    /* ---------- Cast shadows (FX.shadows) ----------
     * Every object outdoors casts a soft shadow shaped like its own silhouette,
     * sheared away from the light. Shadows are drawn into one layer first and
     * composited at a single opacity, so overlapping shadows don't double up.
     */
    var shadowLayer = null, shadowCtx = null, sun = null;
    // A blurred silhouette of a sprite at twice its resolution, cached on the sprite
    function silhouette(img) {
        if (img._sil !== undefined) return img._sil;
        var P = 4, w = img.width * 2 + P * 2, h = img.height * 2 + P * 2;
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d');
        g.imageSmoothingEnabled = false; g.drawImage(img, P, P, img.width * 2, img.height * 2);
        try {
            var id = g.getImageData(0, 0, w, h), d = id.data, a = new Float32Array(w * h), b = new Float32Array(w * h);
            for (var i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 40 ? 1 : 0;
            // Three box-blur passes (radius 3) each way: soft edges, solid middle
            for (var pass = 0; pass < 3; pass++) {
                for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var s1 = 0; for (var k = -3; k <= 3; k++) { var xx = x + k; if (xx >= 0 && xx < w) s1 += a[y * w + xx]; } b[y * w + x] = s1 / 7; }
                for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) { var s2 = 0; for (var k2 = -3; k2 <= 3; k2++) { var yy = y2 + k2; if (yy >= 0 && yy < h) s2 += b[yy * w + x2]; } a[y2 * w + x2] = s2 / 7; }
            }
            // Darkest where the object meets the ground, fading towards the shadow's tip
            // (the top of the sprite becomes the far end once the silhouette is flipped)
            for (var j = 0; j < w * h; j++) {
                var fade = 0.25 + 0.75 * Math.pow((j / w | 0) / h, 1.4);
                d[j * 4] = 10; d[j * 4 + 1] = 8; d[j * 4 + 2] = 24; d[j * 4 + 3] = Math.min(255, a[j] * 300 * fade);
            }
            g.putImageData(id, 0, 0);
        } catch (e) { return (img._sil = null); }
        img._sil = c; c._pad = P;
        return c;
    }
    // Where the light comes from on this map: shear (shadow lean per unit of height) and squash
    function sunFor(m, time) {
        var look = m.look || {};
        if (!FX.shadows) return null;
        // Indoors: short, soft shadows from the ceiling light, straight down
        if (look.room) return { shear: 0.08, squash: 0.16, a: 0.2 };
        if (m.id === 'earth') {
            var phase = (S.time % DAY_LENGTH) / DAY_LENGTH, ang = phase * Math.PI * 2;
            var dark = SC.darkness();
            // The sun swings across the sky: shadows lean one way in the morning and the
            // other in the evening, a little longer then than at noon, and fade at night
            return { shear: Math.sin(ang) * 0.38, squash: 0.2 + 0.12 * (1 - Math.max(0, Math.cos(ang))), a: 0.24 * (1 - dark / 0.6) };
        }
        var from = (look.light && look.light.from) || 'topleft';
        var shear = { left: 0.36, right: -0.36, top: 0, topleft: 0.26, topright: -0.26 }[from];
        return { shear: shear === undefined ? 0.2 : shear, squash: from === 'top' ? 0.28 : 0.24, a: 0.26 };
    }
    // Queue an object's shadow: img drawn with its top-left at (ax, ay) art px, standing on baseY
    function castShadow(img, ax, ay, baseY) {
        if (!sun || !img || sun.a <= 0.01) return;
        var sil = silhouette(img); if (!sil) return;
        var P = sil._pad, bx = ax * 2 - P, by = ay * 2 - P, base = baseY * 2;
        // Flip the silhouette about its base, squash it and lean it away from the light
        shadowCtx.save();
        shadowCtx.transform(1, 0, -sun.shear, -sun.squash, sun.shear * base, base * (1 + sun.squash));
        shadowCtx.drawImage(sil, bx, by);
        shadowCtx.restore();
    }

    function drawShadow(tx, ty) {
        var sh = Art.get('shadow');
        ctx.drawImage(sh, (tx * 16 + 1) * 2, (ty * 16 + 12) * 2, sh.width * 2, sh.height * 2);
    }

    // Now and then a light shower drifts over the valley (?weather=rain or ?weather=clear to force it)
    var FORCE_WEATHER = (/[?&]weather=(rain|clear)/.exec(location.search) || [])[1] || null;
    SC.raining = function () {
        if (S.map !== 'earth' || SC.reducedMotion || FORCE_WEATHER === 'clear') return 0;
        if (FORCE_WEATHER === 'rain') return 1;
        var period = Math.floor(S.time / 80), t = (S.time % 80) / 80;
        if (U.hash(period, 3, 91) > 0.25) return 0;
        return Math.min(1, Math.min(t, 1 - t) * 6);
    };

    SC.darkness = function () {
        if (S.map !== 'earth' || SC.reducedMotion) return 0;
        var phase = (S.time % DAY_LENGTH) / DAY_LENGTH;
        var light = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
        return U.clamp((0.42 - light) / 0.42, 0, 1) * 0.6;
    };

    function isDeep(m, x, y) {
        if (!deepWater[m.id]) {
            var grid = [];
            for (var yy = 0; yy < m.H; yy++) { grid.push([]); for (var xx = 0; xx < m.W; xx++) {
                var deep = m.tiles[yy][xx] === 1;
                for (var oy = -2; oy <= 2 && deep; oy++) for (var ox = -2; ox <= 2 && deep; ox++) {
                    var t = (m.tiles[yy + oy] || [])[xx + ox];
                    if (t !== undefined && t !== 1) deep = false;
                }
                grid[yy].push(deep);
            } }
            deepWater[m.id] = grid;
        }
        return deepWater[m.id][y][x];
    }

    // A prop's sprite, centred on its footprint and standing on its bottom row
    function drawProp(p, img) {
        var ox = Math.round(p.x * 16 + p.footprint[0] * 8 - img.width / 2), oy = p.y * 16 + 16 - img.height;
        // A soft contact shadow under anything standing on the floor (not on the walls or rugs)
        if (p.kind !== 'rug' && !p.tall && !p.pass && p.y > 1 && SC.tileAt(p.x, p.y) !== 21) contactShadow(p.x * 16 + p.footprint[0] * 8, p.y * 16 + 14 - baseInset(img), Math.min(p.footprint[0] * 8 - 1, img.width / 2), 0.28);
        ctx.drawImage(img, ox * 2, oy * 2, img.width * 2, img.height * 2);
        return { x: ox, y: oy };
    }

    // A character, breathing gently while they stand still (FX.breathe):
    // every couple of seconds the head and shoulders sink by one pixel
    function drawCharacter(img, ax, ay, moving, seed, time) {
        var b = FX.breathe && !moving && !SC.reducedMotion && Math.sin(time * 2.4 + seed) > 0.35 ? 1 : 0;
        if (!b) { ctx.drawImage(img, ax * 2, ay * 2, 32, 40); return; }
        ctx.drawImage(img, 0, 12, 16, 8, ax * 2, (ay + 12) * 2, 32, 16);
        ctx.drawImage(img, 0, 0, 16, 12, ax * 2, (ay + b) * 2, 32, 24);
    }

    // People turn to look at you once you've met
    function faceTowardPlayer(npc) {
        var dx = S.player.x - (npc.x + 0.5) * TILE, dy = S.player.y - (npc.y + 0.5) * TILE;
        if (Math.hypot(dx, dy) > 4 * TILE) return 'down';
        return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }

    function nodeSprite(n, st, time, i) {
        var def = SC.data.nodes[n.type];
        if (st.hp <= 0) return Art.get(def.spriteDone);
        var frame = 0;
        if (def.sway && !SC.reducedMotion) frame = Math.floor(time * 0.9 + i * 0.37) % 2;
        if (def.sparkle && !SC.reducedMotion && Math.sin(time * 2.5 + i * 1.7) > 0.92) frame = 1;
        return Art.get(def.sprite, frame, i);
    }

    // Buildings animate only while they're working
    function buildingFrame(b, time) {
        if (SC.reducedMotion) return 0;
        var st = rt.status.get(b);
        if (st && st !== 'ok' && st !== 'idle') return 0;
        return Math.floor(time * (SC.tier(b).animSpeed || 0)) % 2;
    }

    // Top-left of a building's sprite in art pixels, centred over its footprint
    function buildingOrigin(type, x, y, img) {
        var f = SC.data.buildings[type].footprint || [1, 1], x0 = x - Math.floor((f[0] - 1) / 2);
        return { x: Math.round(x0 * 16 + f[0] * 8 - img.width / 2), y: y * 16 + 16 - img.height };
    }

    function drawBuildingSprite(b, time, alpha) {
        if (alpha !== undefined) ctx.globalAlpha = alpha;
        var img = Art.get(SC.tier(b).sprite, buildingFrame(b, time));
        var o = buildingOrigin(b.type, b.x, b.y, img);
        if (alpha === undefined) {
            var fp = SC.data.buildings[b.type].footprint || [1, 1];
            contactShadow(o.x + img.width / 2, b.y * 16 + 14 - baseInset(img), Math.min(img.width / 2 + 1, fp[0] * 8 + 1), 0.32);
        }
        ctx.drawImage(img, o.x * 2, o.y * 2, img.width * 2, img.height * 2);
        // A red marker over buildings that have stopped (no power, missing inputs, storage full)
        var st = alpha === undefined && rt.status.get(b);
        if (st === 'noPower' || st === 'noInput' || st === 'full') {
            var mk = Art.get('alert'), bob = SC.reducedMotion ? 0 : (Math.sin(time * 4) > 0 ? 1 : 0);
            if (mk) ctx.drawImage(mk, (o.x + Math.round(img.width / 2) - 3) * 2, (o.y - mk.height - 1 - bob) * 2, mk.width * 2, mk.height * 2);
        }
        // The starship takes shape on the Star Forge as parts are added
        var parts = b.type === 'starforge' && alpha === undefined ? Object.keys(S.forge || {}).length : 0;
        if (parts) {
            var ship = Art.get('starship' + parts, SC.reducedMotion ? 0 : Math.floor(time * 4) % 2);
            if (ship) ctx.drawImage(ship, (o.x + Math.round((img.width - ship.width) / 2)) * 2, (o.y + 6) * 2, ship.width * 2, ship.height * 2);
        }
        if (b.type === 'pad' && S.rocket && alpha === undefined) {
            var r = Art.get('rocket', SC.reducedMotion ? 0 : Math.floor(time * 8) % 2);
            ctx.drawImage(r, (o.x + Math.round((img.width - r.width) / 2)) * 2, (o.y + Math.round(img.height / 2) - r.height + 4) * 2, r.width * 2, r.height * 2);
        }
        ctx.globalAlpha = 1;
    }
    SC.buildingIcon = function (type, tier) { return Art.get(SC.data.buildings[type].tiers[tier || 0].sprite, 0); };

    function updateAmbient(dt, m) {
        if (SC.reducedMotion) { ambient.birds = []; ambient.motes = []; return; }
        if (m.id === 'earth' && SC.darkness() < 0.2 && !SC.raining()) {
            ambient.nextBird -= dt;
            if (ambient.nextBird <= 0) {
                ambient.nextBird = 18 + Math.random() * 22;
                var y = (4 + Math.random() * (m.H - 8)) * TILE, dir = Math.random() < 0.5 ? 1 : -1;
                for (var i = 0; i < 3; i++) ambient.birds.push({ x: dir > 0 ? -40 - i * 18 : m.W * TILE + 40 + i * 18, y: y + (i % 2) * 12 - i * 4, vx: dir * (70 + Math.random() * 10), t: Math.random() });
            }
        }
        ambient.birds.forEach(function (b) { b.x += b.vx * dt; b.t += dt; });
        ambient.birds = ambient.birds.filter(function (b) { return b.x > -80 && b.x < m.W * TILE + 80; });
        // Drifting pollen by day / dust on the Moon
        while (ambient.motes.length < 18) ambient.motes.push({ x: view.camX + Math.random() * (view.w / view.scale), y: view.camY + Math.random() * (view.h / view.scale), t: Math.random() * 10 });
        ambient.motes.forEach(function (p) { p.t += dt; p.x += Math.sin(p.t * 0.8) * 6 * dt + 4 * dt; p.y += Math.cos(p.t * 0.6) * 4 * dt; });
        ambient.motes = ambient.motes.filter(function (p) {
            return p.x > view.camX - 20 && p.x < view.camX + view.w / view.scale + 20 && p.y > view.camY - 20 && p.y < view.camY + view.h / view.scale + 20;
        });
    }

    var lastRender = 0;
    SC.render = function (time) {
        var m = SC.map();
        var dt = Math.min(0.1, time - (lastRender || time)); lastRender = time;
        var s = view.scale, vw = view.w / s, vh = view.h / s;
        var mw = m.W * TILE, mh = m.H * TILE;
        var k = view.dpr * s;
        view.camX = mw < vw ? (mw - vw) / 2 : U.clamp(S.player.x - vw / 2, 0, mw - vw);
        view.camY = mh < vh ? (mh - vh) / 2 : U.clamp(S.player.y - vh / 2, 0, mh - vh);
        // Snap the camera to whole art pixels so nothing shimmers while walking
        view.camX = Math.round(view.camX / 2) * 2; view.camY = Math.round(view.camY / 2) * 2;

        ctx.setTransform(k, 0, 0, k, -Math.round(view.camX * k), -Math.round(view.camY * k));
        ctx.imageSmoothingEnabled = false;

        // Water (Earth) or the sky (everywhere else) underneath the baked terrain
        var waterTile = Art.get('water', 0), look = m.look || {};
        ctx.fillStyle = look.sky || (waterTile ? '#6fd0e8' : '#2f6fae');
        ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
        var x0 = Math.max(0, Math.floor(view.camX / TILE)), y0 = Math.max(0, Math.floor(view.camY / TILE));
        var x1 = Math.min(m.W - 1, Math.ceil((view.camX + vw) / TILE)), y1 = Math.min(m.H - 1, Math.ceil((view.camY + vh) / TILE));
        if (m.id === 'earth') {
            for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
                if (m.tiles[y][x] !== 1 && m.tiles[y][x] !== 2) continue;
                var hsh = U.hash(x, y, 4);
                if (waterTile) {
                    // Pack water: plain tiles with an occasional glint that comes and goes
                    ctx.drawImage(waterTile, x * TILE, y * TILE, TILE, TILE);
                    if (!SC.reducedMotion && m.tiles[y][x] === 1 && Math.sin(time * 1.3 + hsh * 40) > 0.8) {
                        var gx = x * TILE + 4 + Math.floor(hsh * 10) * 2, gy = y * TILE + 6 + Math.floor(U.hash(x, y, 9) * 8) * 2;
                        rect(gx, gy, 6, 2, 'rgba(255,255,255,.75)'); rect(gx + 2, gy - 2, 2, 2, 'rgba(255,255,255,.5)');
                    }
                    continue;
                }
                if (m.tiles[y][x] !== 1) continue;
                if (isDeep(m, x, y)) rect(x * TILE, y * TILE, TILE, TILE, '#2a64a0');
                var off = SC.reducedMotion ? 4 : Math.floor(time * 2.5 + hsh * 16) % 16;
                rect(x * TILE + off * 2, y * TILE + (3 + Math.floor(hsh * 9)) * 2, 6, 2, '#5f9fdc');
                if (hsh > 0.5) rect(x * TILE + ((off + 8) % 16) * 2, y * TILE + (10 + Math.floor(hsh * 4)) * 2, 4, 2, '#4f8fcf');
            }
        }
        if (!terrain[m.id]) terrain[m.id] = Art.bakeTerrain(m);
        var sx = Math.max(0, Math.floor(view.camX / 2)), sy = Math.max(0, Math.floor(view.camY / 2));
        var sw = Math.min(terrain[m.id].width - sx, Math.ceil(vw / 2) + 2), sh = Math.min(terrain[m.id].height - sy, Math.ceil(vh / 2) + 2);
        if (sw > 0 && sh > 0) ctx.drawImage(terrain[m.id], sx, sy, sw, sh, sx * 2, sy * 2, sw * 2, sh * 2);

        // Y-sorted world objects
        var list = [];
        m.nodes.forEach(function (n, i) {
            var st = S.nodes[S.map][i];
            if (st && st.gone) return;
            list.push({ y: n.y * TILE + 28, shadow: function () {
                var spr = nodeSprite(n, st, time, i); if (!spr) return;
                castShadow(spr, n.x * 16 + Math.floor((16 - spr.width) / 2), n.y * 16 + 15 - spr.height, n.y * 16 + 15 - baseInset(spr));
            }, draw: function () {
                var spr = nodeSprite(n, st, time, i);
                if (spr) contactShadow(n.x * 16 + 8, n.y * 16 + 14 - baseInset(spr), Math.min(8, spr.width / 2 - 2), 0.3);
                drawOnTile(spr, n.x, n.y);
            } });
        });
        S.buildings[S.map].forEach(function (b) {
            list.push({ y: b.y * TILE + 28, shadow: function () {
                var img = Art.get(SC.tier(b).sprite, buildingFrame(b, time)), o = buildingOrigin(b.type, b.x, b.y, img);
                castShadow(img, o.x, o.y, b.y * 16 + 15 - baseInset(img));
            }, draw: function () { drawBuildingSprite(b, time); } });
        });
        // Landmarks, supply caches and furniture: centred on their footprint, standing on its bottom row
        // Rugs lie flat on the floor, under everything else
        (m.props || []).forEach(function (p) { if (p.kind === 'rug') { var rg = Art.get(p.sprite); if (rg) drawProp(p, rg); } });
        // Only what's on screen (towns have hundreds of props); big sprites reach a few tiles up and out
        var cullX0 = view.camX / TILE - 4, cullX1 = (view.camX + vw) / TILE + 4, cullY0 = view.camY / TILE - 1, cullY1 = (view.camY + vh) / TILE + 9;
        (m.props || []).forEach(function (p, i) {
            if (p.kind === 'rug' || (p.hideFlag && S.flags[p.hideFlag])) return;
            if (p.x + p.footprint[0] < cullX0 || p.x > cullX1 || p.y < cullY0 || p.y > cullY1) return;
            list.push({ y: p.y * TILE + 27, shadow: function () {
                if (p.y <= 1 || SC.tileAt(p.x, p.y) === 21) return;
                var img = Art.get(p.sprite + (p.kind === 'cache' && SC.found(S.map, i) ? 'Open' : '')) || Art.get(p.sprite);
                if (p.doneFlag && S.flags[p.doneFlag]) img = Art.get(p.doneSprite) || img;
                if (!img) return;
                castShadow(img, Math.round(p.x * 16 + p.footprint[0] * 8 - img.width / 2), p.y * 16 + 16 - img.height, p.y * 16 + 15 - baseInset(img));
            }, draw: function () {
                var opened = p.kind === 'cache' && SC.found(S.map, i);
                if (p.doneFlag && S.flags[p.doneFlag]) { var dn = Art.get(p.doneSprite, SC.reducedMotion ? 0 : Math.floor(time * 2 + i) % 2); if (dn) { drawProp(p, dn); return; } }
                var img = Art.get(p.sprite + (opened ? 'Open' : ''), SC.reducedMotion ? 0 : Math.floor(time * 2 + i) % 2) || Art.get(p.sprite);
                if (!img) return;
                var o = drawProp(p, img), ox = o.x, oy = o.y;
                // A sparkle over things you haven't looked at yet
                if ((p.kind === 'lore' || p.kind === 'cache') && !SC.found(S.map, i) && !SC.reducedMotion && Math.sin(time * 3 + i * 2) > 0.6) {
                    rect((ox + Math.round(img.width / 2)) * 2, (oy - 4) * 2, 2, 6, 'rgba(255,240,170,.9)'); rect((ox + Math.round(img.width / 2) - 2) * 2, (oy - 2) * 2, 6, 2, 'rgba(255,240,170,.9)');
                }
            } });
        });
        m.npcs.forEach(function (npc) {
            var nfx = npc.fx !== undefined ? npc.fx : npc.x, nfy = npc.fy !== undefined ? npc.fy : npc.y;
            list.push({ y: nfy * TILE + 28, shadow: function () {
                var ax = Math.round(nfx * 16), ay = Math.round(nfy * 16) + 15 - 19;
                castShadow(Art.character(npc.look || 'foreman', 'down', 0), ax, ay, ay + 18);
            }, draw: function () {
            // Wanderers walk where they're heading; everyone else faces you once you've met
            var facing = npc.wander ? (npc.moving ? npc.dir : (Math.hypot(S.player.x - (npc.x + 0.5) * TILE, S.player.y - (npc.y + 0.5) * TILE) < 2 * TILE ? faceTowardPlayer(npc) : npc.dir || 'down'))
                : (npc.id === 'ada' ? S.flags.talked : S.flags['met_' + npc.id]) ? faceTowardPlayer(npc) : 'down';
            var img = Art.character(npc.look || 'foreman', facing || 'down', npc.moving && !SC.reducedMotion ? Math.floor(time * 8) % 4 : 0);
            var ax = Math.round(nfx * 16), ay = Math.round(nfy * 16) + 15 - 19;
            contactShadow(ax + 8, ay + 18, 6, 0.3);
            drawCharacter(img, ax, ay, npc.moving, (npc.x * 7 + npc.y * 3) * 0.37, time);
            // A marker over people you haven't spoken to yet
            var wantsYou = npc.id === 'ada' ? S.quest === 0 && !S.flags.talked
                : npc.id === 'adaOffice' ? SC.inPrologue() && (S.prologue || 0) === SC.data.prologueStep('ada')
                : !!npc.intro && !S.flags['met_' + npc.id];
            var side = npc.quests && SC.sideMarker(npc);
            if (wantsYou || side) {
                var bob = SC.reducedMotion ? 0 : (Math.sin(time * 4) > 0 ? 1 : 0);
                var mk = side === 'new' ? Art.get('markerQuest', bob) : side === 'ready' ? Art.get('markerReady', bob) : Art.get('marker');
                ctx.drawImage(mk, (ax + 5) * 2, (ay - 11 - bob) * 2, mk.width * 2, mk.height * 2);
            }
        } }); });
        if (m.lander) list.push({ y: m.lander.y * TILE + 28, draw: function () { contactShadow(m.lander.x * 16 + 8, m.lander.y * 16 + 15, 9, 0.34); drawOnTile(Art.get('lander'), m.lander.x, m.lander.y); } });

        var frame = S.player.moving && !SC.reducedMotion ? Math.floor(time * 8) % 4 : 0;
        list.push({ y: S.player.y + 12, shadow: function () {
            if (S.flags.inBed) return;
            var ax = Math.round(S.player.x / 2) - 8, ay = Math.round((S.player.y + 11) / 2) - 18;
            castShadow(Art.character('player', S.player.dir, frame), ax, ay, ay + 18);
        }, draw: function () {
            // Asleep in bed: just a head on the pillow, the body under the covers
            var bed = S.flags.inBed && (m.props || []).filter(function (p) { return p.id === 'bed'; })[0];
            if (bed) {
                var bimg = Art.get(bed.sprite), head = Art.character('player', 'down', 0);
                var bx = Math.round(bed.x * 16 + 8 - bimg.width / 2), by = bed.y * 16 + 16 - bimg.height;
                ctx.drawImage(bimg, bx * 2, by * 2, bimg.width * 2, bimg.height * 2);
                var breathe = SC.reducedMotion ? 0 : (Math.sin(time * 2) > 0 ? 1 : 0);
                ctx.drawImage(head, 0, 0, 16, 11, (bx) * 2, (by + 1 + breathe) * 2, 32, 22);
                ctx.drawImage(bimg, 0, 13, bimg.width, bimg.height - 13, bx * 2, (by + 13) * 2, bimg.width * 2, (bimg.height - 13) * 2);
                if (!SC.reducedMotion && Math.sin(time * 1.5) > 0) { ctx.fillStyle = '#e8ecf2'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('z', (bx + 14) * 2, (by - 1 - Math.floor((time * 4) % 4)) * 2); }
                return;
            }
            var img = Art.character('player', S.player.dir, frame);
            var ax = Math.round(S.player.x / 2) - 8, ay = Math.round((S.player.y + 11) / 2) - 18;
            var shd = Art.get('shadow');
            if (!(sun && sun.a > 0.01)) ctx.drawImage(shd, (ax + 1) * 2, (ay + 16) * 2, shd.width * 2, shd.height * 2);
            drawCharacter(img, ax, ay, S.player.moving, 0, time);
            if (rt.action) {
                var pick = Art.get('pick', rt.action.t / rt.action.dur < 0.55 ? 0 : 1);
                var left = S.player.dir === 'left' || S.player.dir === 'up';
                ctx.save();
                ctx.translate((ax + (left ? 4 : 12)) * 2, (ay + 6) * 2);
                if (left) ctx.scale(-1, 1);
                ctx.drawImage(pick, 0, 0, pick.width * 2, pick.height * 2);
                ctx.restore();
            }
        } });
        list.sort(function (a, b) { return a.y - b.y; });
        sun = sunFor(m, time);
        if (sun) {
            if (!shadowLayer) { shadowLayer = document.createElement('canvas'); shadowCtx = shadowLayer.getContext('2d'); }
            if (shadowLayer.width !== canvas.width || shadowLayer.height !== canvas.height) { shadowLayer.width = canvas.width; shadowLayer.height = canvas.height; }
            shadowCtx.setTransform(1, 0, 0, 1, 0, 0); shadowCtx.clearRect(0, 0, shadowLayer.width, shadowLayer.height);
            shadowCtx.setTransform(k, 0, 0, k, -Math.round(view.camX * k), -Math.round(view.camY * k));
            shadowCtx.imageSmoothingEnabled = true;
            // Halve: silhouettes are at 2x art resolution, i.e. one unit per world unit
            list.forEach(function (d) { if (d.shadow) d.shadow(); });
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = sun.a;
            ctx.drawImage(shadowLayer, 0, 0); ctx.restore();
        }
        list.forEach(function (d) { d.draw(); });

        // Birds (with their shadows on the ground)
        updateAmbient(dt, m);
        ambient.birds.forEach(function (b) {
            var img = Art.get('bird', Math.floor(b.t * 6) % 2);
            ctx.globalAlpha = 0.25; rect(Math.round(b.x / 2) * 2 + 2, Math.round((b.y + 60) / 2) * 2, 6, 2, '#0a0e1e'); ctx.globalAlpha = 1;
            ctx.save(); ctx.translate(Math.round(b.x / 2) * 2, Math.round(b.y / 2) * 2);
            if (b.vx < 0) ctx.scale(-1, 1);
            ctx.drawImage(img, 0, 0, img.width * 2, img.height * 2); ctx.restore();
        });

        // Night: darken the world, then add warm lights
        // Indoor lighting: a dim room, a shaft of window light, and glowing lamps and screens
        if (look.dim) {
            ctx.fillStyle = 'rgba(14,12,30,' + look.dim + ')';
            ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
            // Light stays inside the room
            ctx.save(); ctx.beginPath(); ctx.rect(TILE, TILE, (m.W - 2) * TILE, (m.H - 2) * TILE); ctx.clip();
            ctx.globalCompositeOperation = 'lighter';
            if (look.shaft) {
                var sh = look.shaft, g0 = ctx.createLinearGradient(0, 2 * TILE, 0, 8 * TILE);
                g0.addColorStop(0, sh.color.replace('A', sh.a)); g0.addColorStop(1, sh.color.replace('A', '0'));
                ctx.fillStyle = g0; ctx.beginPath();
                ctx.moveTo(sh.x * TILE, 2 * TILE); ctx.lineTo((sh.x + sh.w) * TILE, 2 * TILE); ctx.lineTo((sh.x + sh.w + 1.5) * TILE, 8 * TILE); ctx.lineTo((sh.x + 0.5) * TILE, 8 * TILE); ctx.closePath(); ctx.fill();
            }
            (look.lights || []).forEach(function (L) {
                if (L.flag && (L.off ? S.flags[L.flag] : !S.flags[L.flag])) return;
                var a = L.a * (L.flicker && !SC.reducedMotion ? 0.8 + 0.2 * Math.sin(time * 13 + Math.sin(time * 5)) : 1);
                var gx = L.x * TILE, gy = L.y * TILE, gr = L.r * TILE, gl = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
                gl.addColorStop(0, L.color.replace('A', a.toFixed(3))); gl.addColorStop(1, L.color.replace('A', '0'));
                ctx.fillStyle = gl; ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
            });
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();
        }

        var dark = SC.darkness();

        // Cloud shadows drifting across the valley by day
        if (m.id === 'earth' && !SC.reducedMotion && dark < 0.35) {
            for (var ci = 0; ci < 5; ci++) {
                var span = m.W * TILE + 600, cxw = ((time * 14 + ci * 431) % span) - 300, cyw = ((ci * 977) % (m.H * TILE));
                var crad = 150 + (ci * 53) % 110;
                if (cxw + crad < view.camX || cxw - crad > view.camX + vw || cyw + crad < view.camY || cyw - crad > view.camY + vh) continue;
                var cg = ctx.createRadialGradient(cxw, cyw, 0, cxw, cyw, crad);
                cg.addColorStop(0, 'rgba(20,30,60,' + (0.16 * (1 - dark / 0.35)).toFixed(3) + ')'); cg.addColorStop(1, 'rgba(20,30,60,0)');
                ctx.save(); ctx.translate(cxw, cyw); ctx.scale(1.6, 1); ctx.translate(-cxw, -cyw);
                ctx.fillStyle = cg; ctx.fillRect(cxw - crad, cyw - crad, crad * 2, crad * 2); ctx.restore();
            }
        }
        if (dark > 0.01) {
            ctx.fillStyle = 'rgba(12, 18, 52,' + dark.toFixed(3) + ')';
            ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
            ctx.globalCompositeOperation = 'lighter';
            var glow = function (gx, gy, r, col, a) {
                var g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
                g.addColorStop(0, col.replace('A', (a * dark).toFixed(3))); g.addColorStop(1, col.replace('A', '0'));
                ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
            };
            S.buildings.earth.forEach(function (b) {
                var def = SC.data.buildings[b.type], st = rt.status.get(b);
                if (!def.glow || (st && st !== 'ok' && st !== 'idle')) return;
                glow((b.x + 0.5) * TILE, (b.y + 0.4) * TILE, def.glowRadius || 52, def.glow, def.glowRadius > 60 ? 0.75 : 0.6);
            });
            glow(S.player.x, S.player.y - 8, 60, 'rgba(255,235,190,A)', 0.55);
            // Fireflies near trees
            m.nodes.forEach(function (n, i) {
                if (n.type !== 'tree' || i % 3) return;
                var fx = (n.x + 0.5) * TILE + Math.sin(time * 0.7 + i) * 18, fy = n.y * TILE + Math.cos(time * 0.9 + i * 2) * 12;
                if (Math.sin(time * 3 + i * 5) > 0.2) { glow(fx, fy, 10, 'rgba(255,240,140,A)', 1.4); rect(Math.round(fx / 2) * 2, Math.round(fy / 2) * 2, 2, 2, 'rgba(255,245,170,' + dark.toFixed(2) + ')'); }
            });
            ctx.globalCompositeOperation = 'source-over';
        }

        // Warm pools of light around lamps and lit machines (FX.glow): always out in
        // space, where the sky is black, and as night falls on Earth
        if (FX.glow && !look.room) {
            var gl = m.id === 'earth' ? dark * 1.4 : 0.55;
            if (gl > 0.02) {
                ctx.globalCompositeOperation = 'lighter';
                var pool = function (gx, gy, r, col, a) {
                    var g2 = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
                    g2.addColorStop(0, col.replace('A', (a * gl).toFixed(3))); g2.addColorStop(0.4, col.replace('A', (a * gl * 0.45).toFixed(3))); g2.addColorStop(1, col.replace('A', '0'));
                    ctx.fillStyle = g2; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
                };
                var flick = SC.reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 9);
                (m.props || []).forEach(function (p) {
                    var L = GLOWS[p.sprite]; if (!L) return;
                    var img = Art.get(p.sprite); if (!img) return;
                    var ox = Math.round(p.x * 16 + p.footprint[0] * 8 - img.width / 2), oy = p.y * 16 + 16 - img.height;
                    pool((ox + L[0]) * 2, (oy + L[1]) * 2, L[2], L[3], L[4] * flick);
                    // ...and a little light on the ground below a lamp
                    if (L[5]) pool((ox + L[0]) * 2, (p.y * 16 + 15) * 2, L[5], L[3], L[4] * 0.5 * flick);
                });
                // Lit windows, shop fronts, lanterns and street lamps in towns (glow points painted with the sprite)
                (m.props || []).forEach(function (p, i) {
                    if (!p.glow && p.sprite.indexOf('t') !== 0) return;
                    if (p.x + p.footprint[0] < view.camX / TILE - 3 || p.x > (view.camX + vw) / TILE + 3 || p.y < view.camY / TILE - 1 || p.y > (view.camY + vh) / TILE + 8) return;
                    var img = Art.get(p.sprite); if (!img || !img._glows || !img._glows.length) return;
                    var ox = Math.round(p.x * 16 + p.footprint[0] * 8 - img.width / 2), oy = p.y * 16 + 16 - img.height;
                    var fl = SC.reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(time * 7 + i * 1.3);
                    img._glows.forEach(function (G) {
                        pool((ox + G[0]) * 2, (oy + G[1]) * 2, G[2] * (G[3] ? 1 : 1.35), 'rgba(255,190,100,A)', (G[3] ? 0.6 : 0.75) * fl);
                        if (G[3]) pool((ox + G[0]) * 2, (p.y * 16 + 15) * 2, G[2] * 0.9, 'rgba(255,190,110,A)', 0.3 * fl);
                    });
                });
                if (m.id !== 'earth') S.buildings[S.map].forEach(function (b) {
                    var def = SC.data.buildings[b.type], st = rt.status.get(b);
                    if (!def.glow || (st && st !== 'ok' && st !== 'idle')) return;
                    pool((b.x + 0.5) * TILE, (b.y + 0.4) * TILE, def.glowRadius || 52, def.glow, 0.35);
                });
                ctx.globalCompositeOperation = 'source-over';
            }
        }

        // Venus's thick, glowing air
        if (look.haze) { ctx.fillStyle = look.haze; ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8); }

        if (!look.room) {
            // Light from the world's star (or Jupiter), washing in from one side of the screen
            var L = look.light;
            if (L) {
                var X0 = view.camX, Y0 = view.camY, X1 = X0 + vw, Y1 = Y0 + vh, lg;
                if (L.from === 'left') lg = ctx.createLinearGradient(X0, 0, X1, 0);
                else if (L.from === 'right') lg = ctx.createLinearGradient(X1, 0, X0, 0);
                else if (L.from === 'top') lg = ctx.createLinearGradient(0, Y0, 0, Y1);
                else if (L.from === 'topleft') lg = ctx.createLinearGradient(X0, Y0, X1, Y1);
                else lg = ctx.createLinearGradient(X1, Y0, X0, Y1);   // top-right
                lg.addColorStop(0, L.color.replace('A', L.a)); lg.addColorStop(0.55, L.color.replace('A', (L.a * 0.25).toFixed(3))); lg.addColorStop(1, L.color.replace('A', '0'));
                ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg; ctx.fillRect(X0 - 4, Y0 - 4, vw + 8, vh + 8);
                ctx.globalCompositeOperation = 'source-over';
            }
            // Colour grade (FX.grade): warm light from the star's side, cool shade on the
            // far side, mixed in with soft-light so it tints without washing out
            if (FX.grade) {
                var GX0 = view.camX, GY0 = view.camY, GX1 = GX0 + vw, GY1 = GY0 + vh;
                var fr = (L && L.from) || 'topleft', gg;
                if (fr === 'left') gg = ctx.createLinearGradient(GX0, 0, GX1, 0);
                else if (fr === 'right') gg = ctx.createLinearGradient(GX1, 0, GX0, 0);
                else if (fr === 'top') gg = ctx.createLinearGradient(0, GY0, 0, GY1);
                else if (fr === 'topright') gg = ctx.createLinearGradient(GX1, GY0, GX0, GY1);
                else gg = ctx.createLinearGradient(GX0, GY0, GX1, GY1);
                var warm = look.grade || (m.id === 'earth' ? 'rgba(255,205,130,A)' : 'rgba(255,190,140,A)');
                var ga = 0.42 * (1 - dark);
                gg.addColorStop(0, warm.replace('A', ga.toFixed(3))); gg.addColorStop(0.5, 'rgba(128,128,128,0)'); gg.addColorStop(1, 'rgba(40,60,150,' + (ga * 0.9).toFixed(3) + ')');
                ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = gg; ctx.fillRect(GX0 - 4, GY0 - 4, vw + 8, vh + 8);
                ctx.globalCompositeOperation = 'source-over';
            }
            // A soft vignette pulls the eye to the middle
            var vcx = view.camX + vw / 2, vcy = view.camY + vh / 2, vr = Math.hypot(vw, vh) / 2;
            var vg = ctx.createRadialGradient(vcx, vcy, vr * 0.55, vcx, vcy, vr);
            vg.addColorStop(0, 'rgba(6,4,16,0)'); vg.addColorStop(1, 'rgba(6,4,16,' + (look.vignette || 0.32) + ')');
            ctx.fillStyle = vg; ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
        }

        // A passing shower: an overcast tint, streaks of rain and little splashes
        var rain = SC.raining();
        if (rain > 0.01) {
            ctx.fillStyle = 'rgba(40,52,84,' + (0.16 * rain).toFixed(3) + ')';
            ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
            var nDrops = Math.round(vw * vh / 2600 * rain);
            ctx.fillStyle = 'rgba(214,226,255,' + (0.42 * (1 - dark * 0.5)).toFixed(3) + ')';
            for (var di = 0; di < nDrops; di++) {
                var hx = U.hash(di, 1, 71), hy = U.hash(di, 2, 71), sp = 0.8 + U.hash(di, 3, 71) * 0.4;
                var wx = hx * vw * 1.3 - time * 40 * sp, wy = hy * vh * 1.3 + time * 520 * sp;
                var dx = ((wx - view.camX) % vw + vw) % vw + view.camX, dy = ((wy - view.camY) % vh + vh) % vh + view.camY;
                dx = Math.round(dx / 2) * 2; dy = Math.round(dy / 2) * 2;
                ctx.fillRect(dx, dy, 2, 10); ctx.fillRect(dx - 2, dy + 10, 2, 4);
            }
            // Splashes on the ground
            ctx.fillStyle = 'rgba(230,238,255,' + (0.5 * rain).toFixed(3) + ')';
            for (var si = 0; si < nDrops / 3; si++) {
                var ph = time * 3 + U.hash(si, 4, 72) * 10, cyc = Math.floor(ph), fr = ph - cyc;
                if (fr > 0.35) continue;
                var sx0 = view.camX + U.hash(si, cyc, 73) * vw, sy0 = view.camY + U.hash(si, cyc, 74) * vh;
                sx0 = Math.round(sx0 / 2) * 2; sy0 = Math.round(sy0 / 2) * 2;
                ctx.fillRect(sx0 - 4, sy0 - 2, 2, 2); ctx.fillRect(sx0 + 4, sy0 - 2, 2, 2); ctx.fillRect(sx0, sy0, 2, 2);
            }
        }

        // Pollen by day on Earth, dust everywhere else
        if (look.dust !== 'none') ambient.motes.forEach(function (p) {
            ctx.globalAlpha = (look.dust ? 0.35 : 0.55) * (1 - dark);
            rect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, 2, 2, look.dust || '#f6f1c8');
        });
        ctx.globalAlpha = 1;

        // Harvest progress
        if (rt.action) {
            var nd = m.nodes[rt.action.i];
            rect(nd.x * TILE + 4, nd.y * TILE - 8, 24, 4, 'rgba(10,14,30,.75)');
            rect(nd.x * TILE + 4, nd.y * TILE - 8, Math.round(24 * (rt.action.t / rt.action.dur) / 2) * 2, 4, '#ffd27a');
        }

        // Build ghost with every tile it needs outlined
        var mouse = SC.mouse;
        if (rt.buildMode && mouse.tx >= 0) {
            var ok = SC.canPlace(rt.buildMode, mouse.tx, mouse.ty);
            drawBuildingSprite({ type: rt.buildMode, x: mouse.tx, y: mouse.ty }, time, 0.65);
            ctx.strokeStyle = ok ? '#7dffb0' : '#ff6b7a'; ctx.lineWidth = 2;
            SC.footprint(rt.buildMode, mouse.tx, mouse.ty).forEach(function (t) { ctx.strokeRect(t.x * TILE + 1, t.y * TILE + 1, TILE - 2, TILE - 2); });
            if (!ok) {
                var why = SC.placeProblem(rt.buildMode, mouse.tx, mouse.ty);
                ctx.font = '600 9px "Exo 2", system-ui, sans-serif';
                var ww = ctx.measureText(why).width + 10, wx = mouse.tx * TILE + 16 - ww / 2, wy = (mouse.ty + 1) * TILE + 4;
                rect(wx, wy, ww, 13, 'rgba(60,10,20,.9)');
                ctx.fillStyle = '#ffd6d6'; ctx.textBaseline = 'middle'; ctx.fillText(why, wx + 5, wy + 7);
            }
        }

        // Interaction prompt, just above the thing's sprite
        var tgt = !SC.dialogue.open && !rt.panelOpen && !rt.buildMode && !rt.action ? SC.nearbyTarget() : null;
        if (tgt) {
            var label = (rt.touchUsed ? 'Tap · ' : 'E · ') + SC.promptFor(tgt);
            ctx.font = '600 9px "Exo 2", system-ui, sans-serif';
            var w = ctx.measureText(label).width + 10, lx = tgt.x * TILE + 16 - w / 2, ly = tgt.y * TILE - 20;
            if (tgt.kind === 'node') {
                var tn = m.nodes[tgt.i], ns = nodeSprite(tn, S.nodes[S.map][tgt.i], time, tgt.i), sprH = ns ? ns.height : 16;
                ly = (tn.y * 16 + 16 - sprH) * 2 - 16; lx = tn.x * TILE + 16 - w / 2;
            }
            if (tgt.kind === 'building') {
                var bimg = SC.buildingIcon(tgt.b.type, tgt.b.tier), bo = buildingOrigin(tgt.b.type, tgt.b.x, tgt.b.y, bimg);
                lx = (bo.x + bimg.width / 2) * 2 - w / 2; ly = bo.y * 2 - 16 - (tgt.b.type === 'pad' && S.rocket ? 20 : 0);
            }
            rect(lx, ly, w, 13, 'rgba(10,14,30,.88)');
            ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, lx + 5, ly + 7);
        }

        // Floating text
        ctx.font = '700 10px "Exo 2", system-ui, sans-serif'; ctx.textAlign = 'center';
        rt.floaters.forEach(function (f) {
            ctx.globalAlpha = 1 - f.t / 1.4;
            ctx.fillStyle = 'rgba(10,14,30,.7)'; ctx.fillText(f.text, f.x + 1, f.y - f.t * 24 + 1);
            ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - f.t * 24);
        });
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
    };

    // Screen position to tile
    SC.toTile = function (clientX, clientY) {
        var wx = clientX / view.scale + view.camX, wy = clientY / view.scale + view.camY;
        return { x: Math.floor(wx / TILE), y: Math.floor(wy / TILE) };
    };
}(SC));
