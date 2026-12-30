/*
 * view.js
 * Between the game and its art. The rest of the game never draws anything itself: it asks
 * for what's here. js/art/render.js does the drawing, and calls SC.setArt(art) with:
 *   view                          { w, h, dpr, scale, camX, camY }: the camera, kept up to date by render
 *   enter(map, done)              get the art for a place ready, then call done
 *   resize()                      the window changed
 *   render(time)                  draw one frame of the world
 *   portrait(canvas, look, face)  who's talking (face: 0 at rest, 1 talking, 2 blinking); sets the canvas's size
 *   box(e)                        where something's picture is, in world units (for tapping it)
 *   buildingIcon(type)            a canvas with a building's picture, for the build menu
 *   resourceIcon(id)              HTML for a resource's icon, or null
 * It also decides what time of day it is and when it rains.
 */
(function (SC) {
    'use strict';

    var art = null;
    SC.canvas = SC.$('world');
    SC.mouse = { tx: -1, ty: -1 };
    SC.DAY_LENGTH = 240;      // seconds for a full day on Earth

    // Now and then a light shower drifts over the valley (?weather=rain or ?weather=clear to force it)
    var S = SC.S, U = SC.util, FORCE_WEATHER = (/[?&]weather=(rain|clear)/.exec(location.search) || [])[1] || null;
    SC.raining = function (where) {
        where = where || S.map; var often = where === 'earth' ? 0.25 : (SC.data.worlds[where] || {}).rain; if (!often || SC.reducedMotion || FORCE_WEATHER === 'clear') return 0;       // (rain: how much of the time it falls, 0 to 1)
        if (FORCE_WEATHER === 'rain') return 1;
        var period = Math.floor(S.time / 80), t = (S.time % 80) / 80;
        if (U.hash(period, 3, 91) > often) return 0;
        return Math.min(1, Math.min(t, 1 - t) * 6);
    };
    // How dark it is, 0 to 0.6. Other worlds only have a night if theirs says so (day: { dark: 0 to 1 })
    SC.darkness = function () {
        var D = SC.dayOf(S.map), much = S.map === 'earth' ? 1 : SC.data.worlds[S.map] && D.dark || 0; if (!much || SC.reducedMotion) return 0;
        var phase = SC.hour() / 24 - 0.5;
        return U.clamp((0.42 - (0.5 + 0.5 * Math.cos(phase * Math.PI * 2))) / 0.42, 0, 1) * 0.6 * much;
    };
    // The prologue happens in work clothes: Iris only wears the hard hat once she's quit, and you only wear the
    // space suit in space
    SC.lookOf = function (look) {
        var room = SC.inPrologue(); if (look === 'foreman') return room ? 'irisOffice' : look; if (look !== 'player') return look;
        return room ? 'playerCasual' : (S.map === 'earth' || SC.data.maps[S.map].room || S.map === 'pub' || S.map === 'shed') && !(SC.flight && SC.flight.phase === 'scene') ? 'playerEarth' : look;
    };

    SC.setArt = function (a) { art = a; SC.view = a.view; };
    // Get the place the player is in ready to draw, then start
    SC.startView = function (done) {
        art.resize();
        art.enter(S.map, function () { document.documentElement.classList.add('ready'); done(); });
    };
    SC.render = function (time) { art.render(time); };
    SC.toTile = function (clientX, clientY) { var v = SC.view; return { x: Math.floor((clientX / v.scale + v.camX) / SC.TILE), y: Math.floor((clientY / v.scale + v.camY) / SC.TILE) }; };
    SC.buildingIcon = function (type) { return art.buildingIcon(type); };
    SC.resourceIcon = function (id) { return art.resourceIcon(id); };
    SC.boxOf = function (e) { return art.box(e); };      // the picture of a thing, in world units: { x0, y0, x1, y1 }
    SC.portrait = function (canvas, look, face) { art.portrait(canvas, look, face); };
    window.addEventListener('resize', function () { art.resize(); });
}(SC));
