/*
 * sheets.js
 * Sprites that come on packed sheets.
 * The manifest (assets/pixel/manifest.js) says where each one is. Sheets are plain images, one set per place,
 * loaded when you get there. The game never reads their pixels back, so it also runs
 * from file:// (where it couldn't).
 *
 * A sprite is { k: pixels per tile, f: frames, s: ground shadow, g: night glow, pts: marked points, p: page }
 * and a frame is [sheet, x, y, w, h, offset x, offset y], with offsets from the
 * sprite's anchor: the middle of the bottom row of tiles it stands on.
 *
 *   SpriteSheets(DATA, DIR, T, half, crisp)
 *     T: drawing units per tile   half: size of shadow and glow pictures next to the sprite's   crisp: never smooth
 */
function SpriteSheets(DATA, DIR, T, half, crisp) {
    'use strict';

    var missing = {}, pages = {};   // page -> { imgs, ready, waiting }
    var EMPTY = document.createElement('canvas'); EMPTY.width = EMPTY.height = 1;

    // Which sheets each place needs, besides 'common'
    var PLACES = {
        apartment: ['rooms'], station: ['rooms'], office: ['rooms'], earth: ['hartley', 'folk', 'earth', 'ships'], pub: ['rooms', 'hartley', 'folk'],
        moon: ['camps', 'moon'], venus: ['camps', 'venus'], mars: ['camps', 'mars'], belt: ['camps', 'belt'], europa: ['camps', 'europa'], titan: ['camps', 'titan'],
        sol: ['sol'], proxima: ['stars', 'ooli'], barnard: ['stars', 'barnard'], sirius: ['stars', 'sirius'], hub: ['hub', 'hubtown', 'hubgrown', 'hubfolk'], core: ['stars', 'core']
    };
    var KEEP = { common: true, ui: true };

    function loadPage(name) {
        var p = pages[name]; if (p) return p;
        p = pages[name] = { imgs: [], ready: false, waiting: [], left: 0 };
        var files = DATA.pages[name] || []; p.left = files.length;
        function done() { if (--p.left <= 0) { p.ready = true; p.waiting.forEach(function (f) { f(); }); p.waiting = []; } }
        files.forEach(function (f, i) {
            var im = new Image(); p.imgs[i] = im;
            im.onload = function () { if (im.decode) im.decode().then(done, done); else done(); };
            // (a sheet that doesn't come is asked for twice more: a blip shouldn't leave a world without its houses)
            var tries = 0, src = DIR + f + (SC.VERSION ? '?v=' + SC.VERSION : '');
            im.onerror = function () { if (++tries < 3) { setTimeout(function () { im.src = src + (SC.VERSION ? '&again=' + tries : ''); }, 600 * tries); return; } console.warn('Could not load ' + f); p.imgs[i] = EMPTY; done(); };
            im.src = src;
        });
        if (!files.length) p.ready = true;
        return p;
    }
    function whenLoaded(names, cb) {
        var wait = names.map(loadPage).filter(function (p) { return !p.ready; }), n = wait.length;
        if (!n) return cb();
        wait.forEach(function (p) { p.waiting.push(function () { if (!--n) cb(); }); });
    }
    function placePages(map) { return ['common', 'ui'].concat((SC.data.worlds[map] || {}).sheets || (SC.data.maps[map] || {}).sheets || PLACES[map] || []).filter(function (p) { return DATA.pages[p]; }); }
    // Get a place's art ready, then let go of what the last place used (to save memory on phones)
    var current = null;
    function enter(map, cb) {
        current = map; var want = placePages(map);
        whenLoaded(want, function () {
            if (current === map) Object.keys(pages).forEach(function (n) {
                if (want.indexOf(n) >= 0 || KEEP[n] || !pages[n].ready) return;
                pages[n].imgs.forEach(function (im) { if (im.src) im.removeAttribute('src'); }); delete pages[n];
            });
            if (cb) cb();
        });
    }

    // Several looks for one thing, picked by where it stands
    var VARIANTS = { tree: ['tree0', 'tree3', 'tree1', 'tree0', 'tree2', 'tree3', 'tree2', 'tree0', 'tree4'], oil: ['oil0', 'oil1', 'oil2'] };
    function pick(name, seed) { var v = VARIANTS[name]; return v ? v[Math.abs(seed || 0) % v.length] : name; }

    // The sprite, or null while its sheet is still on its way
    function sprite(name) {
        var s = DATA.sprites[name]; if (!s) return null;
        var p = pages[s.p] || loadPage(s.p); if (!p.ready) return null;
        return s;
    }
    function blit(ctx, s, f, x, y, k) {
        var u = T / (s.k * (k || 1));
        ctx.drawImage(pages[s.p].imgs[f[0]] || EMPTY, f[1], f[2], f[3], f[4], x + f[5] * u, y + f[6] * u, f[3] * u, f[4] * u);
    }
    // Draw with the sprite's anchor at (x, y). flip: mirrored
    function draw(ctx, name, x, y, frame, flip) {
        var s = sprite(name); if (!s) { if (!missing[name] && !DATA.sprites[name]) { missing[name] = true; console.warn('No art called ' + name); } return null; }
        if (flip) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); blit(ctx, s, s.f[(frame || 0) % s.f.length], 0, 0); ctx.restore(); }
        else blit(ctx, s, s.f[(frame || 0) % s.f.length], x, y);
        return s;
    }
    function shadow(ctx, name, x, y) { var s = sprite(name); if (s && s.s) blit(ctx, s, s.s[0], x, y, half); }
    function glow(ctx, name, x, y) { var s = sprite(name); if (s && s.g) blit(ctx, s, s.g[0], x, y, half); }

    // A sprite fitted into a box of w x h pixels (for icons, portraits and the build menu)
    function fit(g, name, w, h, frame) {
        var s = sprite(name); if (!s) return false;
        var f = s.f[(frame || 0) % s.f.length], k = Math.min(w / f[3], h / f[4]);
        if (crisp) k = k >= 1 ? Math.floor(k) : k;
        g.imageSmoothingEnabled = !crisp; g.imageSmoothingQuality = 'high';
        g.drawImage(pages[s.p].imgs[f[0]], f[1], f[2], f[3], f[4], Math.round((w - f[3] * k) / 2), Math.round((h - f[4] * k) / 2), f[3] * k, f[4] * k);
        return true;
    }
    // The part of a sheet a sprite sits on, as CSS (the resource icons)
    function css(name, size) {
        var s = DATA.sprites[name]; if (!s) return null;
        var f = s.f[0], file = DATA.pages[s.p][f[0]], k = size / Math.max(f[3], f[4]);
        return 'background-image:url(' + DIR + file + ');width:' + (f[3] * k).toFixed(2) + 'px;height:' + (f[4] * k).toFixed(2) + 'px;background-position:' + (-f[1] * k).toFixed(2) + 'px ' + (-f[2] * k).toFixed(2) + 'px;background-size:' + (sheetW(s.p, f[0]) * k).toFixed(2) + 'px auto';
    }
    function sheetW(p, i) { return (DATA.sheetW && DATA.sheetW[p]) ? DATA.sheetW[p][i] : 1024; }

    // How far a sprite reaches above its anchor, in drawing units (for labels and markers)
    function height(name) { var s = DATA.sprites[name]; if (!s) return T; return -s.f[0][6] * T / s.k; }

    /*
     * Characters. Sheets are 48 frames: for each of down, up, left and right, eight
     * steps of walking and then four of standing (three breaths and a blink).
     */
    var ROW = { down: 0, up: 1, left: 2, right: 3 };
    function charFrame(dir, moving, time, seed) {
        var r = (ROW[dir] || 0) * 12;
        if (moving) return r + Math.floor(time * 13 + (seed || 0)) % 8;
        var t = time * 0.42 + (seed || 0) * 0.37, b = t % 1;
        if ((time * 0.31 + (seed || 0) * 0.77) % 1 < 0.035) return r + 11;
        return r + 8 + (b < 0.35 ? 0 : b < 0.5 ? 1 : b < 0.85 ? 2 : 1);
    }

    return {
        enter: enter, pages: placePages, loaded: function (map) { return placePages(map).every(function (p) { return pages[p] && pages[p].ready; }); },
        has: function (name) { return !!DATA.sprites[name]; },
        sprite: sprite, draw: draw, shadow: shadow, glow: glow, fit: fit, css: css, height: height, pick: pick, charFrame: charFrame, blit: blit,
        page: function (name) { return (DATA.sprites[name] || {}).p; }, image: function (s, f) { return pages[s.p].imgs[f[0]]; }, whenLoaded: whenLoaded, names: function () { return Object.keys(DATA.sprites); }
    };
}
