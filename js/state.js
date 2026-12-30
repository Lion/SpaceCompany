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
    var VERSION = 16;
    // Earlier save slots, newest first, so a player's spike progress carries over
    var LEGACY_KEYS = ['spaceCompanyRpgSpike.v2'];

    function freshNodes(mapId) {
        return SC.MAPS[mapId].nodes.map(function (n) { return { hp: SC.nodeDef(n).hp, regrowAt: 0 }; });
    }

    function freshState() {
        // A new game starts at home, in the apartment (the prologue)
        var spawn = SC.MAPS.apartment.spawn, s = {
            v: VERSION,
            map: 'apartment',
            player: { x: (spawn.x + 0.5) * SC.TILE, y: (spawn.y + 0.5) * SC.TILE, dir: 'down' },
            res: {}, seen: {}, caps: {}, xp: 0, level: 1,
            quest: 0, flags: { inBed: true }, research: [],   // a new game starts asleep
            unlocked: [], unseenUnlocks: [],
            buildings: {}, nodes: {},
            rocket: false,
            forge: {},            // starship parts forged at the Star Forge
            factions: {},         // reputation with each galactic faction
            found: {},            // landmarks inspected and caches opened, per map
            laid: {},             // which worlds are already as they're drawn now (see layOut)
            seenMap: {},          // how much of each map has been seen (see ui/map.js)
            coins: 0, finds: {}, plots: [0, 0, 0, 0, 0, 0],      // what's in your bag (js/wild.js), and the vegetable patch (js/farm.js)
            side: {}, sideData: {}, perks: {}, bonds: {},   // side quests (see sidequests.js)
            // Kept across rebirths: Dark Matter, Overlord upgrades and how many lives so far
            meta: { darkMatter: 0, upgrades: {}, rebirths: 0, earned: 0 },
            time: 0,
            savedAt: Date.now()
        };
        Object.keys(SC.MAPS).forEach(function (id) { s.buildings[id] = []; s.nodes[id] = freshNodes(id); });
        Object.keys(SC.data.worlds).forEach(function (id) { if (SC.data.worlds[id].moved) s.laid[id] = true; });
        return s;
    }

    // Migrations from version n to n + 1
    var MIGRATIONS = {
        // The spike's saves were version 1 (stored under spaceCompanyRpgSpike.v2)
        1: function (s) { s.v = 2; return s; },
        // Version 3 is the first save of the full game; nothing to change in the data
        2: function (s) { s.v = 3; return s; },
        // Version 4 (Earth chapter): storage caps, research, building tiers, a longer quest chain
        3: function (s) {
            s.caps = s.caps || {};
            s.research = s.research || [];
            for (var m in s.buildings) s.buildings[m].forEach(function (b) { b.tier = b.tier || 0; });
            // Old chain: 0-4 unchanged, 5 Rocketry, 6 Launch Pad, 7 Liftoff, 8 Moon, 9 done.
            // Players who had reached Rocketry pick the new Earth chapter up at Storage;
            // players already on the Moon keep their place.
            var q = s.quest || 0;
            if (q >= 5 && q <= 7) {
                s.quest = 5;
                if (s.flags && s.flags.rocketry) s.research.push('storage');
                s.rocket = false; // the rocket now needs fuel and a bigger build
            } else if (q === 8) s.quest = 12;
            else if (q >= 9) s.quest = 13;
            if (s.quest >= 12) s.research = ['storage', 'energy', 'oil', 'machines', 'rocketry'];
            s.v = 4;
            return s;
        },
        // Version 5 (inner solar system): new worlds are filled in by normalise(). Players
        // who finished the old ending (quest 13) carry straight on with the Moonbase quest.
        4: function (s) {
            s.flags = s.flags || {};
            if ((s.quest || 0) >= 12) s.flags.visited_moon = true;
            s.v = 5;
            return s;
        },
        // Version 6 (outer solar system): new worlds come from normalise(). Players who
        // finished the inner solar system (quest 22) carry on with the Jupiter Expedition.
        5: function (s) { s.v = 6; return s; },
        // Version 7 (interstellar): starship parts. Players who finished the Dyson Sphere
        // (quest 32) carry on with Antimatter.
        6: function (s) {
            s.flags = s.flags || {};
            if ((s.quest || 0) >= 32) s.flags.dysonSphere = true;
            s.forge = s.forge || {};
            s.v = 7;
            return s;
        },
        // Version 8 (the galaxy): faction reputation and Dark Matter come from normalise()
        7: function (s) { s.v = 8; return s; },
        // Version 9 (bigger worlds and the office prologue): maps grew around their centres,
        // so buildings (and the player) move with them. Existing players skip the prologue.
        8: function (s) {
            Object.keys(s.buildings || {}).forEach(function (id) {
                // The shift as it was in version 9 (maps have grown again since)
                var hist = SC.data.mapGrowHistory[id];
                var sh = hist ? SC.data.mapShiftFor(id, hist[0]) : SC.data.maps[id] && SC.data.maps[id].shift;
                if (!sh) return;
                s.buildings[id].forEach(function (b) { b.x += sh.x; b.y += sh.y; });
                if (s.map === id && s.player) { s.player.x += sh.x * SC.TILE; s.player.y += sh.y * SC.TILE; }
            });
            s.flags = s.flags || {};
            s.flags.prologueDone = true;
            s.v = 9;
            return s;
        },
        // Version 10 (the apartment and station): the prologue gained five steps at the
        // start, so anyone part-way through the office keeps their place
        9: function (s) {
            if (s.flags && !s.flags.prologueDone) s.prologue = (s.prologue || 0) + 5;
            s.v = 10;
            return s;
        },
        // Version 11 (camps and alien cities): the worlds with cities grew again, so
        // buildings there move with them; landmarks and caches on the worlds that
        // gained camps or cities were laid out afresh, so those discoveries reset
        10: function (s) {
            Object.keys(SC.data.mapGrowHistory).forEach(function (id) {
                var hist = SC.data.mapGrowHistory[id];
                if (hist.length < 2) return;   // only the worlds that grew in version 11
                var old = SC.data.mapShiftFor(id, hist[0]), now = SC.data.mapShiftFor(id, hist[1]);
                var dx = now.x - old.x, dy = now.y - old.y;
                (s.buildings && s.buildings[id] || []).forEach(function (b) { b.x += dx; b.y += dy; });
                if (s.map === id && s.player) { s.player.x += dx * SC.TILE; s.player.y += dy * SC.TILE; }
            });
            ['moon', 'venus', 'mars', 'belt', 'europa', 'titan', 'proxima', 'barnard', 'sirius'].forEach(function (id) { if (s.found) delete s.found[id]; });
            s.v = 11;
            return s;
        },
        // Version 12 (side quests, the village, much bigger worlds): every world that grew
        // moves its buildings (and the player) with it; landmarks there were laid out afresh
        11: function (s) {
            Object.keys(SC.data.mapGrowHistory).forEach(function (id) {
                var hist = SC.data.mapGrowHistory[id], old = SC.data.mapShiftFor(id, hist[hist.length - 1]), now = SC.data.maps[id].shift;
                var dx = now.x - old.x, dy = now.y - old.y;
                (s.buildings && s.buildings[id] || []).forEach(function (b) { b.x += dx; b.y += dy; });
                if (s.map === id && s.player) { s.player.x += dx * SC.TILE; s.player.y += dy * SC.TILE; }
                if (s.found) delete s.found[id];
            });
            s.v = 12;
            return s;
        },
        // Version 13 (hand-made towns): Hartley and Ool-Kanar were rebuilt, so discoveries on
        // Earth and Proxima b (which count props by position) start afresh, anyone standing
        // in either town steps back to the landing site rather than inside a new building, and
        // any machine that now stands on a house, a bank or the water moves to open ground nearby
        12: function (s) {
            // (Both have been laid out again since: Earth in version 14, Proxima b in version 16)
            ['proxima'].forEach(function (id) {
                if (s.found) delete s.found[id];
                if (s.map === id && s.player && SC.MAPS[id]) { var sp = SC.MAPS[id].spawn; s.player.x = (sp.x + 0.5) * SC.TILE; s.player.y = (sp.y + 0.5) * SC.TILE; }
            });
            s.v = 13;
            return s;
        },
        // Version 14 (the big valley): Earth was drawn afresh, with the launch site a long way from
        // Hartley. Machines move with the landing site (any that end up outside the fence, or on
        // top of something, go to open ground inside it), and everything there to find starts afresh
        13: function (s) {
            var mv = SC.data.maps.earth.moved, m = SC.MAPS.earth;
            (s.buildings && s.buildings.earth || []).forEach(function (b) { b.x += mv.x; b.y += mv.y; });
            if (s.buildings && s.buildings.earth) moveOutOfTown(m, s.buildings.earth);
            if (s.map === 'earth' && s.player) { s.player.x = (m.spawn.x + 0.5) * SC.TILE; s.player.y = (m.spawn.y + 0.5) * SC.TILE; }
            if (s.found) delete s.found.earth;
            if (s.nodes) delete s.nodes.earth;
            Object.keys(s.sideData || {}).forEach(function (id) {
                var q = SC.data.sideQuests[id];
                if (q && q.item && q.item.map === 'earth' && !s.sideData[id].got) delete s.sideData[id].item;
            });
            s.v = 14;
            return s;
        },
        // Version 15 (deposits): what there is to dig on Earth was laid out again. Machines stay where
        // they are, on a deposit or not, and keep working (unless something solid now stands there)
        14: function (s) {
            if (s.buildings && s.buildings.earth) moveOutOfTown(SC.MAPS.earth, s.buildings.earth);
            if (s.nodes) delete s.nodes.earth;
            s.v = 15;
            return s;
        },
        // Version 16 (the other worlds): every world with a plan of its own (js/data/worlds) was laid out afresh.
        // Machines go with the landing site, `moved` tiles from where it was, and off anything that's in the way.
        // Landmarks that are still there (by id, or by `renamed`) stay found; the rest, and the fog, start afresh
        // (layOut, below, does the moving, one world at a time)
        15: function (s) { s.laid = {}; s.v = 16; return s; }
    };
    // Where the landmarks were on each world before version 16: S.found remembers them by their place in the list
    SC.data.landmarksWere = {
        moon: { 12: 'flag', 13: 'moonrover' },
        venus: { 8: 'probe' },
        mars: { 14: 'marsrover', 15: 'marsflag' },
        belt: { 8: 'shack' },
        europa: { 8: 'icehole' },
        titan: { 9: 'monolith' },
        sol: { 0: 'terminal' },
        proxima: { 4: 'palace', 6: 'ruins', 32: 'wishTree', 79: 'plaza', 103: 'edge', 159: 'oldStone', 203: 'statue' },
        barnard: { 32: 'palace', 51: 'plaza', 85: 'wreck' },
        sirius: { 98: 'plaza', 126: 'palace', 200: 'spire' },
        hub: { 0: 'starmap' },
        core: { 0: 'throne' }
    };

    // (the same footprint as SC.footprint; saves load before world/query.js)
    function tilesUnder(b, x, y) {
        var d = SC.data.buildings[b.type], f = (d && d.footprint) || [1, 1], x0 = x - Math.floor((f[0] - 1) / 2), out = [];
        if (d) for (var yy = y - f[1] + 1; yy <= y; yy++) for (var xx = x0; xx < x0 + f[0]; xx++) out.push({ x: xx, y: yy });
        return out;
    }

    // Move machines off anything a rebuilt world put where they stood, to the nearest open ground
    // (inside the launch site, on Earth; clear of the town, or whatever a world's plan says to keep clear of, elsewhere)
    function moveOutOfTown(m, bs) {
        if (!m || !m.town) return;
        var taken = {}, people = (m.npcs || []).concat([m.spawn, m.lander]).filter(Boolean);
        (m.props || []).forEach(function (p) {
            if (p.kind === 'rug' || p.pass) return;
            for (var yy = p.y - p.footprint[1] + 1; yy <= p.y; yy++) for (var xx = p.x; xx < p.x + p.footprint[0]; xx++) taken[xx + ',' + yy] = true;
        });
        people.forEach(function (n) { taken[n.x + ',' + n.y] = true; });
        var tiles = tilesUnder;
        function open(t) { var row = m.tiles[t.y]; return !!row && [0, 3, 10, 12].indexOf(row[t.x]) >= 0 && !taken[t.x + ',' + t.y]; }
        function fits(t) { return m.site ? t.x >= m.site[0] && t.x <= m.site[2] && t.y >= m.site[1] && t.y <= m.site[3] : !(m.keep || []).some(function (k) { return t.x >= k[0] && t.x <= k[2] && t.y >= k[1] && t.y <= k[3]; }); }
        var stuck = bs.filter(function (b) { return !tiles(b, b.x, b.y).every(function (t) { return open(t) && fits(t); }); });
        bs.forEach(function (b) { if (stuck.indexOf(b) < 0) tiles(b, b.x, b.y).forEach(function (t) { taken[t.x + ',' + t.y] = true; }); });
        stuck.forEach(function (b) {
            for (var r = 1; r < 90; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
                if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
                var ts = tiles(b, b.x + dx, b.y + dy);
                // Clear of the town itself, so it doesn't land in someone's garden
                if (!ts.every(function (t) { return open(t) && fits(t); })) continue;
                b.x += dx; b.y += dy;
                ts.forEach(function (t) { taken[t.x + ',' + t.y] = true; });
                return;
            }
        });
    }

    // The launch pad has grown since it was built: if it doesn't fit where it is, it goes to the nearest place it does
    function roomForPad(s) {
        var m = SC.MAPS.earth, bs = s.buildings.earth, pad = bs.filter(function (b) { return b.type === 'pad'; })[0]; if (!pad) return;
        var full = {}, S0 = m.site; function key(t) { return t.x + ',' + t.y; }
        (m.props || []).forEach(function (p) { if (p.kind !== 'rug' && !p.pass) for (var y = p.y - p.footprint[1] + 1; y <= p.y; y++) for (var x = p.x; x < p.x + p.footprint[0]; x++) full[x + ',' + y] = true; });
        bs.forEach(function (b) { if (b !== pad) tilesUnder(b, b.x, b.y).forEach(function (t) { full[key(t)] = true; }); });
        function fits(x, y, ore) { return tilesUnder(pad, x, y).every(function (t) { return !full[key(t)] && [0, 3, 10, 12].indexOf((m.tiles[t.y] || [])[t.x]) >= 0 && t.x >= S0[0] && t.x <= S0[2] && t.y >= S0[1] && t.y <= S0[3] && !(ore && m.ore && m.ore[key(t)]); }); }
        if (fits(pad.x, pad.y)) return;
        for (var r = 1; r < 60; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && fits(pad.x + dx, pad.y + dy, true)) { pad.x += dx; pad.y += dy; return; }
    }

    // Is this building still waiting on an errand in the village? (js/errands.js)
    function waiting(s, type) { var E = SC.data.errands; return Object.keys(E).some(function (id) { return E[id].gives === type && s.quest <= E[id].quest && !(s.flags || {})['errand_' + id]; }); }

    // Fill anything missing (new maps, nodes added to a map) from a fresh state
    function normalise(s) {
        var fresh = freshState();
        Object.keys(fresh).forEach(function (k) { if (s[k] === undefined) s[k] = fresh[k]; });
        Object.keys(SC.MAPS).forEach(function (id) {
            if (!Array.isArray(s.buildings[id])) s.buildings[id] = [];
            var nodes = Array.isArray(s.nodes[id]) ? s.nodes[id] : [];
            var want = fresh.nodes[id];
            // (a world with nothing to harvest, like the Galactic Hub, still needs its empty list)
            if (!Array.isArray(s.nodes[id]) || nodes.length !== want.length) {
                // The map's layout changed: keep what lines up, refresh the rest
                s.nodes[id] = want.map(function (n, i) { return nodes[i] && typeof nodes[i].hp === 'number' ? nodes[i] : n; });
            }
        });
        if (!SC.MAPS[s.map]) s.map = 'earth';
        // Everything research has unlocked belongs in the build menu (unique buildings only until built)
        (s.research || []).forEach(function (id) {
            var R = SC.data.research[id];
            (R && R.unlocks || []).forEach(function (type) {
                var built = Object.keys(s.buildings).some(function (m) { return s.buildings[m].some(function (b) { return b.type === type; }); });
                if (s.unlocked.indexOf(type) === -1 && !waiting(s, type) && !(SC.data.buildings[type].unique && built)) s.unlocked.push(type);
            });
        });
        for (var m in s.buildings) s.buildings[m] = s.buildings[m].filter(function (b) { return SC.data.buildings[b.type]; });
        roomForPad(s);
        return s;
    }

    // Worlds are laid out afresh one at a time, as each is drawn by hand: s.laid says which of them this save has moved into
    function layOut(s) {
        s.laid = s.laid || {};      // (worlds still to be drawn aren't in it, so they're moved when they are)
        Object.keys(SC.data.worlds).forEach(function (id) {
            var W = SC.data.worlds[id], m = SC.MAPS[id], mv = W.moved, bs = s.buildings && s.buildings[id], was = SC.data.landmarksWere[id] || [], found = s.found && s.found[id], kept = {};
            if (!mv || s.laid[id]) return;       // (Earth, a world that hasn't changed, or one that's been done)
            s.laid[id] = true;
            if (bs) { bs.forEach(function (b) { b.x += mv.x; b.y += mv.y; }); moveOutOfTown(m, bs); }
            if (s.map === id && s.player) { s.player.x = (m.spawn.x + 0.5) * SC.TILE; s.player.y = (m.spawn.y + 0.5) * SC.TILE; s.player.dir = 'down'; }
            if (found) {
                Object.keys(found).forEach(function (i) { var name = was[i]; name = (W.renamed || {})[name] || name; m.props.forEach(function (p, j) { if (name && p.id === name && p.kind === 'lore') kept[j] = true; }); });
                s.found[id] = kept;
            }
            if (s.nodes) delete s.nodes[id];
            if (s.seenMap) delete s.seenMap[id];
            // What people were halfway through saying, and lost things that haven't been picked up yet
            Object.keys(s.flags || {}).forEach(function (k) { if (k.indexOf('chat_' + id + '_') === 0) delete s.flags[k]; });
            Object.keys(s.sideData || {}).forEach(function (k) { var q = SC.data.sideQuests[k]; if (q && q.item && q.item.map === id && !s.sideData[k].got) delete s.sideData[k].item; });
        });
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
        return normalise(layOut(s));
    }

    var loaded = load();
    SC.hasSave = !!loaded;      // (for the title screen)
    SC.S = loaded || freshState();

    SC.save = function () {
        if (SC.moving) return; // (js/moving.js)
        if (SC.flight && !SC.flight.landed) return;     // (js/flight.js)
        if (SC.onTitle) return;     // not playing yet: nothing has changed, and time here is time away
        SC.S.savedAt = Date.now();
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(SC.S)); } catch (e) { /* private mode: play without saving */ }
    };

    // Start over: clear the save and reset SC.S in place. keepMeta carries Dark Matter
    // and Overlord upgrades into the new life (rebirth); a plain restart wipes everything.
    SC.resetState = function (keepMeta) {
        var meta = keepMeta ? SC.S.meta : null;
        try {
            localStorage.removeItem(SAVE_KEY);
            LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
        } catch (e) { /* ignore */ }
        var fresh = freshState();
        Object.keys(SC.S).forEach(function (k) { delete SC.S[k]; });
        Object.keys(fresh).forEach(function (k) { SC.S[k] = fresh[k]; });
        if (meta) {
            // A new life wakes up back at the office desk (skipping the apartment and the station)
            var sp = SC.MAPS.office.spawn;
            SC.S.meta = meta; SC.S.map = 'office'; SC.S.prologue = SC.data.prologueStep('clockin'); SC.S.flags.inBed = false;
            ['aAlarm', 'aPlant', 'aDishes', 'aFish', 'aLetter', 'aLeft', 'sTicket', 'sTrain'].forEach(function (k) { SC.S.flags[k] = true; });
            SC.S.player = { x: (sp.x + 0.5) * SC.TILE, y: (sp.y + 0.5) * SC.TILE, dir: 'up' };
            applyLifePerks(SC.S);
        }
    };

    // Harvestable things now sitting under a building (after maps grew) are cleared away
    SC.clearUnderBuildings = function () {
        Object.keys(SC.MAPS).forEach(function (id) {
            var bs = SC.S.buildings[id] || [], ns = SC.S.nodes[id] || [];
            SC.MAPS[id].nodes.forEach(function (n, i) {
                if (!ns[i]) return;
                ns[i].gone = bs.some(function (b) {
                    return SC.footprint(b.type, b.x, b.y).some(function (t) { return t.x === n.x && t.y === n.y; });
                });
            });
        });
    };

    // Overlord upgrades that shape the start of each new life
    function applyLifePerks(s) {
        var up = s.meta.upgrades || {};
        if (up.vaults) Object.keys(SC.data.resources).forEach(function (r) {
            var def = SC.data.resources[r];
            if (def.cap !== null && r !== 'energy') s.caps[r] = def.cap * 4;
        });
        if (up.headStart) {
            ['miner', 'lumber', 'lab'].forEach(function (t) { if (s.unlocked.indexOf(t) === -1) s.unlocked.push(t); });
            ['metal', 'wood', 'gem'].forEach(function (r) { s.res[r] = 50; s.seen[r] = true; });
        }
        if (up.blueprints) ['storage', 'energy'].forEach(function (id) {
            s.research.push(id);
            (SC.data.research[id].unlocks || []).forEach(function (t) { if (s.unlocked.indexOf(t) === -1) s.unlocked.push(t); });
        });
    }

    SC.SAVE_VERSION = VERSION;
}(SC));
