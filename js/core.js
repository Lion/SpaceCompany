/*
 * core.js
 * The shared namespace every other file adds to. Plain scripts (no modules,
 * no build step) so the game runs when index.html is opened straight from disk.
 *
 * Load order matters and lives in index.html: core, art, data, world, state,
 * rules, actions, sim, render, ui, input, main.
 */
var SC = window.SC = window.SC || {};

(function (SC) {
    'use strict';

    SC.TILE = 32;   // world units per tile (art is rendered at 96px per tile)
    // Less movement on the screen: whatever your device asks for, until you say otherwise in the menu
    var calm = null; try { calm = localStorage.getItem('spaceCompanyCalm'); } catch (e) { /* private browsing */ }
    SC.reducedMotion = calm ? calm === 'on' : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    SC.toggleCalm = function () { SC.reducedMotion = !SC.reducedMotion; try { localStorage.setItem('spaceCompanyCalm', SC.reducedMotion ? 'on' : 'off'); } catch (e) { /* private browsing */ } };
    SC.data = {};
    SC.$ = function (id) { return document.getElementById(id); };

    // Runtime state that is never saved
    SC.rt = {
        action: null,        // current harvest { i, t, dur }
        path: null,          // tap-to-move route
        pathTarget: null,    // thing to interact with when the route ends
        buildMode: null,     // building type being placed
        byHand: false,       // placing it by touch (see ui/place.js)
        look: null,          // where the view is centred, when it isn't on you
        floaters: [],        // floating "+1 Metal" text
        keys: {},            // keys held down
        touchUsed: false,
        panelOpen: false,
        panelRefresh: null,  // re-renders the open panel after an action
        status: new Map(),   // building -> 'ok' | 'noPower' | 'noInput' | 'full' | 'idle' (from the last tick)
        floatAt: new Map(),  // building -> when it last showed a '+N' floater
        net: {},             // resource -> net change per second (smoothed)
        shortage: false      // whether we've already warned about a power shortage
    };

    // Which parts of the HUD need redrawing
    SC.ui = { dirtyResources: true, dirtyQuest: true, dirtyBuild: true, pulse: {} };

    // The dialogue box (see ui/dialogue.js)
    SC.dialogue = { open: false, queue: [], who: '', line: '', shown: 0, onDone: null };

    SC.util = {
        clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
        hash: function (x, y, s) {
            var h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0;
            h = (h ^ (h >>> 13)) * 1274126177;
            return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
        },
        // Two more used by hand-made towns, kept exactly so their trees and flowers stay put
        hash32: function (x, y, s) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
        seedOf: function (str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
        noise: function (x, y, s) {
            var hash = SC.util.hash;
            var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
            var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
            var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
            return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
        },
        rng: function (seed) {
            var s = seed % 2147483647; if (s <= 0) s += 2147483646;
            return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
        },
        // Rounded, not cut off: 49.98 shows as 50 (and counts as 50, see SC.enough)
        fmt: function (n) { return n >= 100 ? Math.round(n).toString() : (Math.round(n * 10) / 10).toString().replace(/\.0$/, ''); },
        costText: function (cost, mult) {
            return Object.keys(cost).map(function (r) { return Math.ceil(cost[r] * (mult || 1)) + ' ' + SC.data.resources[r].name; }).join(', ');
        }
    };
}(SC));
