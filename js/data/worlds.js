/*
 * Worlds drawn by hand. Each has one file, js/data/worlds/<map id>.js, which calls SC.world(id, {...}) with
 * everything about the place: the lie of the land, what stands on it, who lives there and how they spend their
 * days, what they say, what there is to dig, and what it sounds like. docs/WORLDS.md explains it, with an example.
 *
 *   js/world/valley.js   the pen that draws the plan        js/lives.js   acts out the people
 *   js/art/ground.js     the ground (art: {...})            js/sound.js   what you hear (sound: {...})
 *
 * A map with no world here is still made from its recipe in data/maps.js. Earth's plan is in data/valley.js,
 * and its people in data/lives.js: they're put together at the end of this file.
 */
(function (SC) {
    'use strict';

    SC.data.worlds = {};
    function merge(into, from) { Object.keys(from || {}).forEach(function (k) { into[k] = from[k] && typeof from[k] === 'object' && !Array.isArray(from[k]) && into[k] ? Object.assign({}, into[k], from[k]) : from[k]; }); }
    function xy(p) { return { x: p[0], y: p[1] }; }

    SC.world = function (id, W) {
        var def = SC.data.maps[id], old = def.spawn; W.id = id; SC.data.worlds[id] = W;
        // Things that belong to the whole game, kept in the world's file so that it's all in one place
        merge(SC.data.voices, W.voices); merge(SC.data.sideQuests, W.sideQuests); merge(SC.data.buildings, W.machines); merge(SC.data.nodes, W.nodes);
        Object.keys(W.rooms || {}).forEach(function (k) { SC.data.maps[k] = Object.assign({ generator: 'room', world: id, nodes: [] }, W.rooms[k]); });
        if (!W.ground) return;

        def.generator = 'drawn'; def.W = W.W; def.H = W.H; def.nodes = []; def.spawn = xy(W.spawn); def.lander = W.lander && xy(W.lander); if (W.names) def.places = W.names;
        def.look = Object.assign({}, def.look, W.look); delete def.city; delete def.camp; delete def.base; delete def.pois;
        // How far the landing site has gone, so that older saves can follow it (see state.js)
        W.moved = W.moved || { x: def.spawn.x - old.x, y: def.spawn.y - old.y };

        // The people. Whoever was already here (data/maps.js) keeps their name, look and introduction
        var known = {}, people = W.people || {}; (def.npcs || [def.npc]).filter(Boolean).forEach(function (n) { known[n.id] = n; });
        W.lives = {};
        def.npcs = Object.keys(people).filter(function (k) { return people[k].post; }).map(function (k) {
            var P = people[k], n = Object.assign({}, known[k]); delete known[k];
            ['name', 'look', 'quests', 'trades', 'intro', 'unlocks', 'idle', 'faction', 'rumours'].forEach(function (f) { if (P[f] !== undefined) n[f] = P[f]; });
            n.x = P.post[0]; n.y = P.post[1]; n.id = k; if (P.says) n.cast = P; if (P.home) W.lives[k] = P;
            return n;
        }).concat(Object.keys(known).map(function (k) { return Object.assign({}, known[k], { x: known[k].x + W.moved.x, y: known[k].y + W.moved.y }); }));
        def.npc = def.npcs[0];
    };
    // The world a map belongs to: its own, or the one a room is in
    SC.worldOf = function (id) { return SC.data.worlds[id] || SC.data.worlds[(SC.data.maps[id] || {}).world] || null; };
    // A kind of deposit, as this world has it
    SC.depositOf = function (kind, id) { var W = SC.worldOf(id); return (W && W.deposits && W.deposits[kind]) || SC.data.deposits[kind]; };

    /* ---------- Earth ---------- */

    SC.data.maps.pub.world = 'earth';
    SC.data.worlds.earth = Object.assign({ id: 'earth', civ: 'hartley', outside: 'sea', lives: SC.data.lives, places: SC.data.places, food: SC.data.food, day: { length: 240, starts: 12 },
        pub: { house: 'The Rocket & Anchor', open: [11, 1], room: 11 },
        indoors: [{ house: 'The Rocket & Anchor', map: 'pub', out: [60, 48], door: [9, 9], middle: [8, 5], spots: [[13, 5], [11, 7], [5, 9], [15, 9], [12, 9], [15, 5], [6, 3], [8, 3], [16, 8], [16, 6]] }] }, SC.data.valley);
}(SC));
