/*
 * Game state and saving.
 *
 * SC.S is the single saved state object. It is never replaced, only reset in
 * place, so other files can safely hold a reference to it.
 *
 * Saves carry a version number. Older saves are migrated step by step, then
 * normalised against a fresh state so fields added by new content (new maps,
 * new nodes) are filled in instead of breaking old saves.
 */
(function (SC) {
    'use strict';

    var SAVE_KEY = 'spaceCompanyRpg';
    var VERSION = 3;
    // Earlier save slots, newest first, so a player's spike progress carries over
    var LEGACY_KEYS = ['spaceCompanyRpgSpike.v2'];

    function freshNodes(mapId) {
        return SC.MAPS[mapId].nodes.map(function (n) { return { hp: SC.data.nodes[n.type].hp, regrowAt: 0 }; });
    }

    function freshState() {
        var spawn = SC.MAPS.earth.spawn, s = {
            v: VERSION,
            map: 'earth',
            player: { x: (spawn.x + 0.5) * SC.TILE, y: (spawn.y + 0.5) * SC.TILE, dir: 'down' },
            res: {}, seen: {}, xp: 0, level: 1,
            quest: 0, flags: {},
            unlocked: [], unseenUnlocks: [],
            buildings: {}, nodes: {},
            rocket: false,
            time: 0,
            savedAt: Date.now()
        };
        Object.keys(SC.MAPS).forEach(function (id) { s.buildings[id] = []; s.nodes[id] = freshNodes(id); });
        return s;
    }

    // Migrations from version n to n + 1
    var MIGRATIONS = {
        // The spike's saves were version 1 (stored under spaceCompanyRpgSpike.v2)
        1: function (s) { s.v = 2; return s; },
        // Version 3 is the first save of the full game; nothing to change in the data
        2: function (s) { s.v = 3; return s; }
    };

    // Fill anything missing (new maps, nodes added to a map) from a fresh state
    function normalise(s) {
        var fresh = freshState();
        Object.keys(fresh).forEach(function (k) { if (s[k] === undefined) s[k] = fresh[k]; });
        Object.keys(SC.MAPS).forEach(function (id) {
            if (!Array.isArray(s.buildings[id])) s.buildings[id] = [];
            var nodes = Array.isArray(s.nodes[id]) ? s.nodes[id] : [];
            var want = fresh.nodes[id];
            if (nodes.length !== want.length) {
                // The map's layout changed: keep what lines up, refresh the rest
                s.nodes[id] = want.map(function (n, i) { return nodes[i] && typeof nodes[i].hp === 'number' ? nodes[i] : n; });
            }
        });
        if (!SC.MAPS[s.map]) s.map = 'earth';
        return s;
    }

    function readSlot(key) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }

    function load() {
        var s = readSlot(SAVE_KEY);
        if (!s) {
            for (var i = 0; i < LEGACY_KEYS.length && !s; i++) s = readSlot(LEGACY_KEYS[i]);
        }
        if (!s || typeof s.v !== 'number' || s.v > VERSION) return null;
        while (s.v < VERSION) {
            if (!MIGRATIONS[s.v]) return null;
            s = MIGRATIONS[s.v](s);
        }
        return normalise(s);
    }

    SC.S = load() || freshState();

    SC.save = function () {
        SC.S.savedAt = Date.now();
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(SC.S)); } catch (e) { /* private mode: play without saving */ }
    };

    // Start over: clear the save and reset SC.S in place
    SC.resetState = function () {
        try {
            localStorage.removeItem(SAVE_KEY);
            LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
        } catch (e) { /* ignore */ }
        var fresh = freshState();
        Object.keys(SC.S).forEach(function (k) { delete SC.S[k]; });
        Object.keys(fresh).forEach(function (k) { SC.S[k] = fresh[k]; });
    };

    SC.SAVE_VERSION = VERSION;
}(SC));
