/*
 * Art styles.
 * The game (rules, maps, people, saves) is the same in every style; a style is only
 * how it's drawn. Each one lives in its own folder, js/styles/<id>/, with a stylesheet
 * in css/styles/, and nothing of it is loaded until it's chosen. To retire a style,
 * delete its folder, its stylesheet and its line in STYLES.
 *
 * The last file of a style calls SC.addStyle(id, pack). A pack has:
 *   view                          { w, h, dpr, scale, camX, camY }: the camera, kept up to date by render
 *   enter(map, done)              get the art for a place ready, then call done
 *   leave()                       optional: let go of anything big when another style takes over
 *   resize()                      the window changed, or this style has just been put on
 *   render(time)                  draw one frame of the world
 *   portrait(canvas, look, face)  who's talking (face: 0 at rest, 1 talking, 2 blinking); sets the canvas's size
 *   buildingIcon(type)            a canvas with a building's picture, for the build menu
 *   resourceIcon(id)              HTML for a resource's icon, or null
 *   ink(colour)                   optional: a colour that reads as text on this style's panels
 *
 * Things in the world are called by plain names ('h_bakery', 'stall_veg', 'tree0'). A style that
 * calls something by another name keeps its own list (see styles/painted/names.js).
 */
(function (SC) {
    'use strict';

    var KEY = 'spaceCompanyRpg.style';
    var STYLES = [
        { id: 'blender', name: '3D', files: ['../../../assets/art/manifest', '../sheets', 'art', 'looks', 'terrain', 'render'] },
        { id: 'painted', name: 'Painted', files: ['paint', 'art', 'ground', 'people', 'nature', 'houses', 'props', 'machines', 'icons', 'names', 'render'] },
        { id: 'pixel', name: 'Pixel', files: ['../../../assets/pixel/manifest', '../sheets', 'art', 'ground', 'render'] }
    ];
    var packs = {}, loading = {}, wanted = null, current = null;

    // Shared by every style
    SC.canvas = SC.$('world');
    SC.mouse = { tx: -1, ty: -1 };
    SC.DAY_LENGTH = 240;      // seconds for a full day on Earth

    // Now and then a light shower drifts over the valley (?weather=rain or ?weather=clear to force it)
    var S = SC.S, U = SC.util, FORCE_WEATHER = (/[?&]weather=(rain|clear)/.exec(location.search) || [])[1] || null;
    SC.raining = function () {
        if (S.map !== 'earth' || SC.reducedMotion || FORCE_WEATHER === 'clear') return 0;
        if (FORCE_WEATHER === 'rain') return 1;
        var period = Math.floor(S.time / 80), t = (S.time % 80) / 80;
        if (U.hash(period, 3, 91) > 0.25) return 0;
        return Math.min(1, Math.min(t, 1 - t) * 6);
    };
    SC.darkness = function () {
        if (S.map !== 'earth' || SC.reducedMotion) return 0;
        var phase = (S.time % SC.DAY_LENGTH) / SC.DAY_LENGTH;
        return U.clamp((0.42 - (0.5 + 0.5 * Math.cos(phase * Math.PI * 2))) / 0.42, 0, 1) * 0.6;
    };
    // The prologue happens in work clothes: Iris only wears the hard hat once she's quit
    SC.lookOf = function (look) {
        var room = SC.inPrologue();
        return look === 'foreman' && room ? 'irisOffice' : look === 'player' && room ? 'playerCasual' : look;
    };

    /* ---------- Loading ---------- */

    function styleOf(id) { return STYLES.filter(function (s) { return s.id === id; })[0]; }
    function loadScripts(style, done, failed) {
        var left = style.files.length;
        style.files.forEach(function (f) {
            var s = document.createElement('script'); s.async = false;   // fetched together, run in order
            s.src = 'js/styles/' + style.id + '/' + f + '.js';
            s.onload = function () { if (!--left) done(); }; s.onerror = failed;
            document.head.appendChild(s);
        });
    }
    function loadSheet(style, done) {
        var id = 'css-' + style.id, l = document.getElementById(id);
        if (l) return done();
        l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.media = 'not all'; l.href = 'css/styles/' + style.id + '.css';
        l.onload = l.onerror = function () { l.onload = l.onerror = null; done(); }; document.head.appendChild(l);
    }
    function load(style, done, failed) {
        if (packs[style.id]) return done();
        if (loading[style.id]) { loading[style.id].push([done, failed]); return; }
        loading[style.id] = [[done, failed]];
        var n = 2;
        function end(which) { var q = loading[style.id]; if (!q) return; delete loading[style.id]; q.forEach(function (f) { f[which](); }); }
        function part() { if (!--n) end(packs[style.id] ? 0 : 1); }
        loadScripts(style, part, function () { end(1); }); loadSheet(style, part);
    }
    SC.addStyle = function (id, pack) { packs[id] = pack; };

    function wear(id) {
        if (current && current !== id && packs[current].leave) packs[current].leave();
        current = id; SC.style = id; SC.view = packs[id].view;
        STYLES.forEach(function (s) { var l = document.getElementById('css-' + s.id); if (l) l.media = s.id === id ? 'all' : 'not all'; });
        document.documentElement.setAttribute('data-style', id);
        packs[id].resize();
        SC.ui.dirtyResources = SC.ui.dirtyQuest = SC.ui.dirtyBuild = true;
        showButton();
    }

    /*
     * Change style. The old one keeps drawing, and the game keeps running, until the new
     * one is ready; then they swap between two frames. Nothing in the save is touched.
     */
    SC.setStyle = function (id, done) {
        var style = styleOf(id); if (!style) return;
        wanted = id; showButton();
        load(style, function () {
            if (wanted !== id) return;   // changed your mind while it was loading
            packs[id].enter(S.map, function () {
                if (wanted !== id) return;
                if (current !== id) wear(id);
                wanted = null; showButton();
                try { localStorage.setItem(KEY, id); } catch (e) { /* private browsing */ }
                if (done) done();
            });
        }, function () {
            if (wanted !== id) return;
            wanted = null; showButton();
            if (current) SC.toast('Couldn\'t load that art style. Check your connection and try again.');
            else if (id !== STYLES[0].id) SC.setStyle(STYLES[0].id, done);
        });
    };
    SC.nextStyle = function () {
        var i = STYLES.indexOf(styleOf(wanted || current)); SC.setStyle(STYLES[(i + 1) % STYLES.length].id);
    };
    SC.styles = STYLES;

    // The style to start in: ?style=, then the last one chosen, then the first
    SC.startStyle = function (done) {
        var asked = (/[?&]style=([a-z]+)/.exec(location.search) || [])[1], kept = null;
        try { kept = localStorage.getItem(KEY); } catch (e) { /* private browsing */ }
        SC.setStyle((styleOf(asked) || styleOf(kept) || STYLES[0]).id, done);
    };

    /* ---------- What the rest of the game asks for ---------- */

    SC.render = function (time) { packs[current].render(time); };
    SC.toTile = function (clientX, clientY) { var v = SC.view; return { x: Math.floor((clientX / v.scale + v.camX) / SC.TILE), y: Math.floor((clientY / v.scale + v.camY) / SC.TILE) }; };
    SC.buildingIcon = function (type) { return packs[current].buildingIcon(type); };
    SC.resourceIcon = function (id) { return packs[current].resourceIcon(id); };
    SC.portrait = function (canvas, look, face) { packs[current].portrait(canvas, look, face); };
    SC.ink = function (colour) { return packs[current].ink ? packs[current].ink(colour) : colour; };
    window.addEventListener('resize', function () { if (current) packs[current].resize(); });

    /* ---------- The switch ---------- */

    var box = SC.$('styles');
    STYLES.forEach(function (s) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; b.setAttribute('data-id', s.id); box.appendChild(b);
        b.addEventListener('click', function () { SC.setStyle(s.id); b.blur(); });
    });
    function showButton() {
        Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
            var id = b.getAttribute('data-id'); b.setAttribute('aria-pressed', String(id === current)); b.classList.toggle('loading', id === wanted && id !== current);
        });
    }
}(SC));
