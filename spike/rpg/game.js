/*
 * Space Company: RPG spike
 * A throwaway prototype exploring the game as a top-down 2D RPG:
 * walk around, harvest by hand, take quests from the Foreman, place
 * machines that keep producing, research rocketry and fly to the Moon.
 *
 * Self-contained: no assets, no dependencies, its own save slot.
 */
(function () {
    'use strict';

    var TILE = 32;
    var SAVE_KEY = 'spaceCompanyRpgSpike.v1';
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------ *
     * Data
     * ------------------------------------------------------------------ */

    var RESOURCES = {
        metal:    { name: 'Metal',    color: '#b8c4d6' },
        wood:     { name: 'Wood',     color: '#c58b4a' },
        gem:      { name: 'Gems',     color: '#7ee0ff' },
        science:  { name: 'Science',  color: '#b69cff' },
        lunarite: { name: 'Lunarite', color: '#d9e6ff' }
    };

    var NODE_TYPES = {
        tree:     { label: 'Chop tree',   gives: 'wood',     hp: 4, regrow: 25 },
        rock:     { label: 'Mine rock',   gives: 'metal',    hp: 4, regrow: 30 },
        crystal:  { label: 'Mine crystal', gives: 'gem',     hp: 3, regrow: 40 },
        lunarite: { label: 'Mine lunarite', gives: 'lunarite', hp: 3, regrow: 35 }
    };

    var BUILDINGS = {
        miner:    { name: 'Miner',        desc: 'Digs Metal on its own.',      cost: { metal: 8, wood: 4 },              rate: { metal: 0.5 } },
        lumber:   { name: 'Lumber Mill',  desc: 'Saws Wood on its own.',       cost: { metal: 10, wood: 6 },             rate: { wood: 0.5 } },
        gemdrill: { name: 'Gem Drill',    desc: 'Grinds out Gems slowly.',     cost: { metal: 20, gem: 6 },              rate: { gem: 0.3 } },
        lab:      { name: 'Lab',          desc: 'Produces Science. Research happens inside.', cost: { metal: 25, wood: 15, gem: 10 }, rate: { science: 0.4 } },
        pad:      { name: 'Launch Pad',   desc: 'Somewhere to build a rocket.', cost: { metal: 40, wood: 20, gem: 15 },  rate: {}, unique: true }
    };

    var ROCKET_COST = { metal: 80, gem: 30 };
    var ROCKETRY_COST = { science: 20 };

    /* ------------------------------------------------------------------ *
     * Utilities
     * ------------------------------------------------------------------ */

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function hash(x, y, s) {
        var h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0;
        h = (h ^ (h >>> 13)) * 1274126177;
        return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    }
    function smooth(t) { return t * t * (3 - 2 * t); }
    function noise(x, y, s) {
        var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
        var u = smooth(xf), v = smooth(yf);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    function rng(seed) {
        var s = seed % 2147483647; if (s <= 0) s += 2147483646;
        return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    }
    function fmt(n) { return n >= 100 ? Math.floor(n).toString() : (Math.floor(n * 10) / 10).toString().replace(/\.0$/, ''); }
    function costText(cost, mult) {
        return Object.keys(cost).map(function (r) { return Math.ceil(cost[r] * (mult || 1)) + ' ' + RESOURCES[r].name; }).join(', ');
    }

    /* ------------------------------------------------------------------ *
     * Maps
     * ------------------------------------------------------------------ */

    // Tile kinds: 0 grass, 1 water, 2 sand, 10 regolith, 11 space (edge of the Moon)
    function buildEarth() {
        var W = 48, H = 36, tiles = [], r = rng(1337);
        for (var y = 0; y < H; y++) {
            tiles.push([]);
            for (var x = 0; x < W; x++) {
                var dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
                var d = Math.sqrt(dx * dx + dy * dy) + (noise(x / 5, y / 5, 3) - 0.5) * 0.35;
                tiles[y].push(d > 0.95 ? 1 : d > 0.86 ? 2 : 0);
            }
        }
        var map = { id: 'earth', name: 'The Valley', W: W, H: H, tiles: tiles, nodes: [], spawn: { x: 23, y: 19 } };
        var cx = 23, cy = 18;
        function free(x, y) {
            if (tiles[y][x] !== 0) return false;
            if (Math.abs(x - cx) < 5 && Math.abs(y - cy) < 4) return false;
            for (var i = 0; i < map.nodes.length; i++) if (Math.abs(map.nodes[i].x - x) < 2 && Math.abs(map.nodes[i].y - y) < 2) return false;
            return true;
        }
        function place(type, n, region) {
            var tries = 0;
            while (n > 0 && tries++ < 4000) {
                var x = Math.floor(r() * W), y = Math.floor(r() * H);
                if (!region(x, y) || !free(x, y)) continue;
                map.nodes.push({ type: type, x: x, y: y });
                n--;
            }
        }
        place('tree', 34, function (x) { return x < W * 0.62; });
        place('rock', 18, function (x, y) { return y > H * 0.35; });
        place('crystal', 10, function (x) { return x > W * 0.72; });
        map.npc = { x: 21, y: 16, name: 'Foreman Ada' };
        return map;
    }

    function buildMoon() {
        var W = 40, H = 30, tiles = [], r = rng(4242);
        for (var y = 0; y < H; y++) {
            tiles.push([]);
            for (var x = 0; x < W; x++) {
                var dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
                var d = Math.sqrt(dx * dx + dy * dy) + (noise(x / 4, y / 4, 9) - 0.5) * 0.25;
                tiles[y].push(d > 0.93 ? 11 : 10);
            }
        }
        var map = { id: 'moon', name: 'The Moon', W: W, H: H, tiles: tiles, nodes: [], spawn: { x: 20, y: 16 }, craters: [] };
        for (var c = 0; c < 14; c++) map.craters.push({ x: 4 + r() * (W - 8), y: 4 + r() * (H - 8), r: 0.8 + r() * 2.2 });
        var tries = 0;
        while (map.nodes.length < 16 && tries++ < 3000) {
            var x = Math.floor(r() * W), yy = Math.floor(r() * H);
            if (tiles[yy][x] !== 10) continue;
            if (Math.abs(x - 20) < 4 && Math.abs(yy - 15) < 3) continue;
            var ok = map.nodes.every(function (n) { return Math.abs(n.x - x) > 1 || Math.abs(n.y - yy) > 1; });
            if (ok) map.nodes.push({ type: 'lunarite', x: x, y: yy });
        }
        map.lander = { x: 20, y: 14 };
        return map;
    }

    var MAPS = { earth: buildEarth(), moon: buildMoon() };

    /* ------------------------------------------------------------------ *
     * State
     * ------------------------------------------------------------------ */

    function freshState() {
        return {
            v: 1,
            map: 'earth',
            player: { x: (MAPS.earth.spawn.x + 0.5) * TILE, y: (MAPS.earth.spawn.y + 0.5) * TILE, dir: 'down' },
            res: {}, seen: {}, xp: 0, level: 1,
            quest: 0, flags: {},
            unlocked: [], unseenUnlocks: [],
            buildings: { earth: [], moon: [] },
            nodes: { earth: MAPS.earth.nodes.map(function (n) { return { hp: NODE_TYPES[n.type].hp, regrowAt: 0 }; }),
                     moon: MAPS.moon.nodes.map(function (n) { return { hp: NODE_TYPES[n.type].hp, regrowAt: 0 }; }) },
            rocket: false,
            time: 0,
            savedAt: Date.now()
        };
    }

    var S = load() || freshState();

    function load() {
        try {
            var raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return null;
            var s = JSON.parse(raw);
            if (!s || s.v !== 1) return null;
            return s;
        } catch (e) { return null; }
    }
    function save() {
        S.savedAt = Date.now();
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* private mode: play without saving */ }
    }

    /* ------------------------------------------------------------------ *
     * Rules
     * ------------------------------------------------------------------ */

    function map() { return MAPS[S.map]; }
    function have(r) { return S.res[r] || 0; }
    function gain(r, n, quiet) {
        if (n <= 0) return;
        var first = !S.seen[r];
        S.res[r] = have(r) + n;
        S.seen[r] = true;
        if (first) { ui.dirtyResources = true; if (!quiet) toast('New resource: ' + RESOURCES[r].name); }
        if (!quiet) ui.pulse[r] = true;
    }
    function buildingCount(type) {
        var c = 0;
        for (var m in S.buildings) S.buildings[m].forEach(function (b) { if (b.type === type) c++; });
        return c;
    }
    function buildCostMult(type) { return Math.pow(1.35, buildingCount(type)); }
    function canAfford(cost, mult) {
        for (var r in cost) if (have(r) < Math.ceil(cost[r] * (mult || 1))) return false;
        return true;
    }
    function spend(cost, mult) {
        for (var r in cost) S.res[r] = have(r) - Math.ceil(cost[r] * (mult || 1));
    }
    function xpForNext() { return 10 + (S.level - 1) * 8; }
    function addXp(n) {
        S.xp += n;
        while (S.xp >= xpForNext()) {
            S.xp -= xpForNext();
            S.level++;
            toast('Level ' + S.level + '! You harvest faster and carry more.');
        }
    }
    function harvestTime() { return 1.1 * Math.pow(0.88, S.level - 1); }
    function harvestYield() { return 1 + Math.floor((S.level - 1) / 2); }
    function unlock(type) {
        if (S.unlocked.indexOf(type) !== -1) return;
        S.unlocked.push(type);
        S.unseenUnlocks.push(type);
        ui.dirtyBuild = true;
    }

    /* ------------------------------------------------------------------ *
     * Quests
     * ------------------------------------------------------------------ */

    var FOREMAN = 'Foreman Ada';
    var QUESTS = [
        { title: 'Report to the Foreman', obj: function () { return 'Walk over to Foreman Ada and talk to her (E, or tap her).'; },
          done: function () { return !!S.flags.talked; } },
        { title: 'First haul', obj: function () { return 'Bring in 5 Metal from grey rocks and 5 Wood from trees. ' + Math.min(5, Math.floor(have('metal'))) + '/5 Metal, ' + Math.min(5, Math.floor(have('wood'))) + '/5 Wood.'; },
          progress: function () { return (Math.min(5, have('metal')) + Math.min(5, have('wood'))) / 10; },
          done: function () { return have('metal') >= 5 && have('wood') >= 5; },
          complete: function () {
              unlock('miner');
              say(FOREMAN, ['Nice haul! Swinging a pickaxe all day won\'t get us to space, though.',
                  'I\'ve drawn up plans for a Miner. Open the Build menu and put one down anywhere on open ground.']);
          } },
        { title: 'Automate it', obj: function () { return 'Open the Build menu (B) and place a Miner.'; },
          done: function () { return buildingCount('miner') > 0; },
          complete: function () {
              unlock('lumber');
              say(FOREMAN, ['That\'s the spirit. It\'ll keep digging while you do other things.',
                  'There are glittering crystals somewhere east of the valley. Gems. Bring back 10 and I\'ll have more designs for you.']);
          } },
        { title: 'Something shiny', obj: function () { return 'Find the crystals east of the valley and collect 10 Gems. ' + Math.min(10, Math.floor(have('gem'))) + '/10.'; },
          progress: function () { return Math.min(10, have('gem')) / 10; },
          done: function () { return have('gem') >= 10; },
          complete: function () {
              unlock('gemdrill'); unlock('lab');
              say(FOREMAN, ['Gems! With these we can build a Lab.', 'Science is how we get out of this valley. Build one.']);
          } },
        { title: 'Think bigger', obj: function () { return 'Build a Lab.'; },
          done: function () { return buildingCount('lab') > 0; },
          complete: function () {
              say(FOREMAN, ['The Lab is up. Let it gather Science, then go inside and research Rocketry.']);
          } },
        { title: 'Rocketry', obj: function () { return 'Visit your Lab and research Rocketry (' + costText(ROCKETRY_COST) + ').'; },
          progress: function () { return Math.min(1, have('science') / ROCKETRY_COST.science); },
          done: function () { return !!S.flags.rocketry; },
          complete: function () {
              unlock('pad');
              say(FOREMAN, ['Rocketry! I\'ve always wanted to say that.', 'Build a Launch Pad somewhere with a bit of room.']);
          } },
        { title: 'A place to launch', obj: function () { return 'Build a Launch Pad.'; },
          done: function () { return buildingCount('pad') > 0; },
          complete: function () {
              say(FOREMAN, ['Now assemble a rocket on the pad. It\'ll take a lot of Metal and Gems.']);
          } },
        { title: 'Liftoff', obj: function () { return S.rocket ? 'The rocket is ready. Use the Launch Pad to launch.' : 'Assemble a rocket at the Launch Pad (' + costText(ROCKET_COST) + ').'; },
          done: function () { return !!S.flags.launched; },
          complete: function () {
              say('Radio: ' + FOREMAN, ['...Boss? Can you hear me? You made it. You\'re standing on the Moon!',
                  'Look around for Lunarite. This whole place is made of it. Bring back 10.']);
          } },
        { title: 'One small step', obj: function () { return 'Mine 10 Lunarite on the Moon. ' + Math.min(10, Math.floor(have('lunarite'))) + '/10.'; },
          progress: function () { return Math.min(10, have('lunarite')) / 10; },
          done: function () { return have('lunarite') >= 10; },
          complete: function () {
              say('Radio: ' + FOREMAN, ['Ten Lunarite. The Space Company isn\'t one field anymore.',
                  'That\'s as far as this spike goes. Thanks for playing!'], function () { showEnd(); });
          } }
    ];

    function checkQuest() {
        var q = QUESTS[S.quest];
        if (!q || !q.done()) return;
        S.quest++;
        addXp(6);
        if (q.complete) q.complete();
        toast('Quest complete: ' + q.title);
        ui.dirtyQuest = true;
    }

    /* ------------------------------------------------------------------ *
     * World queries
     * ------------------------------------------------------------------ */

    function tileAt(x, y) {
        var m = map();
        if (x < 0 || y < 0 || x >= m.W || y >= m.H) return -1;
        return m.tiles[y][x];
    }
    function walkableTile(t) { return t === 0 || t === 2 || t === 10; }
    function entityAt(x, y) {
        var m = map();
        for (var i = 0; i < m.nodes.length; i++) if (m.nodes[i].x === x && m.nodes[i].y === y) return { kind: 'node', i: i, x: x, y: y };
        var bs = S.buildings[S.map];
        for (var j = 0; j < bs.length; j++) if (bs[j].x === x && bs[j].y === y) return { kind: 'building', b: bs[j], x: x, y: y };
        if (m.npc && m.npc.x === x && m.npc.y === y) return { kind: 'npc', x: x, y: y };
        if (m.lander && m.lander.x === x && m.lander.y === y) return { kind: 'lander', x: x, y: y };
        return null;
    }
    function blocked(x, y) { return !walkableTile(tileAt(x, y)) || !!entityAt(x, y); }
    function playerTile() { return { x: Math.floor(S.player.x / TILE), y: Math.floor(S.player.y / TILE) }; }

    function interactable(e) {
        if (!e) return false;
        if (e.kind === 'node') return S.nodes[S.map][e.i].hp > 0;
        if (e.kind === 'building') return e.b.type === 'lab' || e.b.type === 'pad';
        return true;
    }
    function promptFor(e) {
        if (e.kind === 'node') return NODE_TYPES[map().nodes[e.i].type].label;
        if (e.kind === 'npc') return 'Talk';
        if (e.kind === 'lander') return 'Fly home';
        if (e.b.type === 'lab') return 'Enter Lab';
        if (e.b.type === 'pad') return S.rocket ? 'Launch' : 'Launch Pad';
        return '';
    }

    // The thing you would interact with: adjacent, preferring the one you face
    function nearbyTarget() {
        var p = playerTile(), best = null, bestScore = 9;
        var face = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[S.player.dir];
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            var e = entityAt(p.x + dx, p.y + dy);
            if (!interactable(e)) continue;
            var score = (dx === face[0] && dy === face[1]) ? 0 : (Math.abs(dx) + Math.abs(dy));
            if (score < bestScore) { best = e; bestScore = score; }
        }
        return best;
    }

    /* ------------------------------------------------------------------ *
     * Pathfinding (tap to move)
     * ------------------------------------------------------------------ */

    function findPath(sx, sy, goal) {
        var m = map(), W = m.W, H = m.H;
        var prev = new Int32Array(W * H).fill(-1), seen = new Uint8Array(W * H), q = [sx + sy * W];
        seen[sx + sy * W] = 1;
        while (q.length) {
            var cur = q.shift(), x = cur % W, y = (cur / W) | 0;
            if (goal(x, y)) {
                var path = [];
                while (cur !== sx + sy * W) { path.unshift({ x: cur % W, y: (cur / W) | 0 }); cur = prev[cur]; }
                return path;
            }
            var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (var k = 0; k < 4; k++) {
                var nx = x + nb[k][0], ny = y + nb[k][1], id = nx + ny * W;
                if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[id] || blocked(nx, ny)) continue;
                seen[id] = 1; prev[id] = cur; q.push(id);
            }
        }
        return null;
    }

    /* ------------------------------------------------------------------ *
     * Actions
     * ------------------------------------------------------------------ */

    var action = null;      // current harvest
    var path = null, pathTarget = null;
    var buildMode = null;   // building type being placed

    function interact(e) {
        if (!e) return;
        // face it
        var p = playerTile();
        var dx = e.x - p.x, dy = e.y - p.y;
        S.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

        if (e.kind === 'node') {
            if (S.nodes[S.map][e.i].hp <= 0) return;
            action = { i: e.i, t: 0, dur: harvestTime() };
        } else if (e.kind === 'npc') {
            talkToForeman();
        } else if (e.kind === 'lander') {
            openPanel('Lunar lander', 'Your ride home. Earth\'s machines kept working while you were away.',
                [{ label: 'Fly back to Earth', primary: true, run: function () { travel('earth'); } }]);
        } else if (e.b.type === 'lab') {
            openLab();
        } else if (e.b.type === 'pad') {
            openPad();
        }
    }

    function talkToForeman() {
        if (S.quest === 0) {
            S.flags.talked = true;
            say(FOREMAN, ['Boss! Welcome to the valley.',
                'Right now the Space Company is one field, a few trees and some rocks. That\'s it.',
                'Let\'s change that. Grab a pickaxe and bring in 5 Metal from the grey rocks and 5 Wood from the trees.'], checkQuest);
            return;
        }
        var lines = {
            1: 'Grey rocks give Metal, trees give Wood. Walk up to one and press E, or just tap it.',
            2: 'Press B, pick the Miner, then click a free patch of grass.',
            3: 'The crystals are out east, past the rocks. Follow the coast.',
            4: 'Labs need Metal, Wood and Gems. Your machines will get you there.',
            5: 'The Lab collects Science by itself. Pop inside once there\'s enough for Rocketry.',
            6: 'Any open patch of grass will do for the pad.',
            7: 'Rockets are hungry. Build more Miners and Gem Drills if you\'re short.'
        };
        say(FOREMAN, [lines[S.quest] || 'Keep going, boss. I\'ll hold the fort.']);
    }

    function openLab() {
        if (S.flags.rocketry) {
            openPanel('Lab', 'Rocketry is researched. More research would go here in a real build.', []);
            return;
        }
        if (S.quest < 5) {
            openPanel('Lab', 'The Lab is collecting Science. Nothing to research yet.', []);
            return;
        }
        openPanel('Lab: Rocketry', 'Work out how to throw things into space. Costs ' + costText(ROCKETRY_COST) + '.',
            [{ label: 'Research', primary: true, disabled: !canAfford(ROCKETRY_COST), run: function () {
                spend(ROCKETRY_COST); S.flags.rocketry = true; addXp(8); closePanel(); toast('Researched Rocketry'); checkQuest();
            } }]);
    }

    function openPad() {
        if (!S.rocket) {
            openPanel('Launch Pad', 'Assemble a rocket here. Costs ' + costText(ROCKET_COST) + '.',
                [{ label: 'Assemble rocket', primary: true, disabled: !canAfford(ROCKET_COST), run: function () {
                    spend(ROCKET_COST); S.rocket = true; addXp(10); closePanel(); toast('Rocket assembled'); ui.dirtyQuest = true;
                } }]);
        } else {
            openPanel('Launch Pad', 'The rocket is fuelled and waiting.',
                [{ label: 'Launch to the Moon', primary: true, run: function () {
                    closePanel(); S.flags.launched = true; travel('moon', function () { checkQuest(); });
                } }]);
        }
    }

    function travel(to, after) {
        var fade = document.getElementById('fade');
        fade.classList.add('on');
        setTimeout(function () {
            S.map = to;
            var sp = MAPS[to].spawn;
            S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE; S.player.dir = 'down';
            path = null; action = null; buildMode = null;
            toast(MAPS[to].name);
            fade.classList.remove('on');
            save();
            if (after) after();
        }, reducedMotion ? 50 : 950);
    }

    function placeBuilding(type, x, y) {
        var def = BUILDINGS[type];
        if (blocked(x, y) || tileAt(x, y) === 2) return false;
        var p = playerTile();
        if (p.x === x && p.y === y) return false;
        var mult = def.unique ? 1 : buildCostMult(type);
        if (!canAfford(def.cost, mult)) return false;
        spend(def.cost, mult);
        S.buildings[S.map].push({ type: type, x: x, y: y, acc: 0 });
        addXp(5);
        floaters.push({ x: (x + 0.5) * TILE, y: y * TILE, text: def.name + ' built', t: 0, color: '#ffd27a' });
        if (def.unique) { S.unlocked.splice(S.unlocked.indexOf(type), 1); }
        ui.dirtyBuild = true;
        checkQuest();
        return true;
    }

    /* ------------------------------------------------------------------ *
     * Simulation
     * ------------------------------------------------------------------ */

    var floaters = [];
    var keys = {};

    function update(dt) {
        S.time += dt;
        var m = map();

        // Machines produce everywhere, even on the other map
        for (var mid in S.buildings) {
            S.buildings[mid].forEach(function (b) {
                var rate = BUILDINGS[b.type].rate;
                for (var r in rate) {
                    gain(r, rate[r] * dt, true);
                    b.acc = (b.acc || 0) + rate[r] * dt;
                    if (b.acc >= 1 && mid === S.map) {
                        b.acc -= 1;
                        floaters.push({ x: (b.x + 0.5) * TILE, y: b.y * TILE, text: '+1 ' + RESOURCES[r].name, t: 0, color: RESOURCES[r].color });
                    }
                }
            });
        }

        // Regrow harvested nodes
        S.nodes[S.map].forEach(function (n, i) {
            if (n.hp <= 0 && S.time >= n.regrowAt) n.hp = NODE_TYPES[m.nodes[i].type].hp;
        });

        // Harvesting
        if (action) {
            action.t += dt;
            if (action.t >= action.dur) {
                var node = m.nodes[action.i], st = S.nodes[S.map][action.i], def = NODE_TYPES[node.type];
                var amount = harvestYield();
                gain(def.gives, amount);
                addXp(3);
                floaters.push({ x: (node.x + 0.5) * TILE, y: node.y * TILE, text: '+' + amount + ' ' + RESOURCES[def.gives].name, t: 0, color: RESOURCES[def.gives].color });
                st.hp--;
                if (st.hp <= 0) { st.regrowAt = S.time + def.regrow; action = null; }
                else action = { i: action.i, t: 0, dur: harvestTime() };
                checkQuest();
            }
        }

        // Movement
        if (!dialogue.open && !panelOpen) {
            var vx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
            var vy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
            if (vx || vy) { path = null; pathTarget = null; }
            if (!vx && !vy && path && path.length) {
                var nxt = path[0], tx = (nxt.x + 0.5) * TILE, ty = (nxt.y + 0.5) * TILE;
                var ddx = tx - S.player.x, ddy = ty - S.player.y, dist = Math.hypot(ddx, ddy);
                if (dist < 3) { S.player.x = tx; S.player.y = ty; path.shift(); }
                else { vx = ddx / dist; vy = ddy / dist; }
                if (!path.length) {
                    path = null;
                    if (pathTarget) { var tgt = pathTarget; pathTarget = null; interact(tgt); }
                }
            }
            if (vx || vy) {
                action = null;
                var len = Math.hypot(vx, vy), sp = 130 * dt;
                vx = vx / len * sp; vy = vy / len * sp;
                S.player.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
                moveAxis(vx, 0); moveAxis(0, vy);
                S.player.moving = true;
            } else S.player.moving = false;
        }

        floaters = floaters.filter(function (f) { f.t += dt; return f.t < 1.4; });
    }

    // Axis-separated collision against blocked tiles, using a small box at the feet
    function moveAxis(dx, dy) {
        var nx = S.player.x + dx, ny = S.player.y + dy, hw = 8, top = 2, bottom = 10;
        var x0 = Math.floor((nx - hw) / TILE), x1 = Math.floor((nx + hw) / TILE);
        var y0 = Math.floor((ny + top) / TILE), y1 = Math.floor((ny + bottom) / TILE);
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (blocked(x, y)) return;
        S.player.x = nx; S.player.y = ny;
    }

    /* ------------------------------------------------------------------ *
     * Rendering
     * ------------------------------------------------------------------ */

    var canvas = document.getElementById('world');
    var ctx = canvas.getContext('2d');
    var view = { w: 0, h: 0, dpr: 1, scale: 1, camX: 0, camY: 0 };
    var mouse = { x: 0, y: 0, tx: -1, ty: -1, inside: false };

    function resize() {
        view.dpr = Math.min(window.devicePixelRatio || 1, 2);
        view.w = window.innerWidth; view.h = window.innerHeight;
        // Zoom in on small screens less, so more of the world fits
        view.scale = view.w < 640 ? 1.25 : 1.6;
        canvas.width = Math.round(view.w * view.dpr); canvas.height = Math.round(view.h * view.dpr);
    }
    window.addEventListener('resize', resize);
    resize();

    function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
    function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    function poly(pts, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); }
    function shadow(x, y, w) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.35, 0, 0, Math.PI * 2); ctx.fill(); }

    function drawTile(t, x, y, px, py, time) {
        var v = hash(x, y, 7);
        if (t === 0) {
            rect(px, py, TILE + 0.6, TILE + 0.6, v < 0.33 ? '#4f9a4a' : v < 0.66 ? '#54a24e' : '#4a9445');
            if (v > 0.8) { rect(px + 8, py + 10, 2, 4, '#6fbf5e'); rect(px + 20, py + 20, 2, 3, '#6fbf5e'); }
            if (v > 0.93) { circle(px + 14, py + 16, 2, '#f2d36b'); }
        } else if (t === 2) {
            rect(px, py, TILE + 0.6, TILE + 0.6, v < 0.5 ? '#d9c38c' : '#d2bb83');
        } else if (t === 1) {
            rect(px, py, TILE + 0.6, TILE + 0.6, '#2d6fa8');
            var w = Math.sin(time * 1.5 + x * 0.7 + y * 0.4);
            if (w > 0.6) rect(px + 6, py + 12 + w * 3, 12, 2, '#5b9bd1');
        } else if (t === 10) {
            rect(px, py, TILE + 0.6, TILE + 0.6, v < 0.33 ? '#8d8f98' : v < 0.66 ? '#868892' : '#93959e');
            if (v > 0.85) circle(px + 10 + v * 10, py + 18, 2, '#6f717a');
        } else if (t === 11) {
            rect(px, py, TILE + 0.6, TILE + 0.6, '#05060f');
            if (v > 0.8) rect(px + v * 28, py + hash(x, y, 2) * 28, 1.5, 1.5, 'rgba(255,255,255,.8)');
        }
    }

    function drawNode(n, st, px, py, time) {
        var cx = px + 16;
        if (n.type === 'tree') {
            if (st.hp <= 0) { shadow(cx, py + 26, 8); rect(px + 12, py + 20, 8, 7, '#7a4a22'); rect(px + 12, py + 20, 8, 2, '#a0703e'); return; }
            shadow(cx, py + 28, 11);
            rect(px + 13, py + 16, 6, 13, '#7a4a22');
            circle(cx, py + 10, 12, '#2f7a34'); circle(cx - 6, py + 14, 8, '#2f7a34'); circle(cx + 6, py + 14, 8, '#2a6e2f');
            circle(cx - 3, py + 6, 6, '#3f9645');
        } else if (n.type === 'rock') {
            if (st.hp <= 0) { shadow(cx, py + 26, 8); poly([px + 9, py + 27, px + 13, py + 22, px + 21, py + 22, px + 24, py + 27], '#6c7280'); return; }
            shadow(cx, py + 27, 12);
            poly([px + 4, py + 27, px + 8, py + 13, px + 16, py + 7, px + 25, py + 11, px + 29, py + 27], '#7d8494');
            poly([px + 8, py + 13, px + 16, py + 7, px + 25, py + 11, px + 18, py + 15], '#9aa1b0');
            rect(px + 11, py + 18, 3, 3, '#d9a25b'); rect(px + 20, py + 21, 3, 2, '#d9a25b'); rect(px + 17, py + 13, 2, 2, '#e9c27c');
        } else if (n.type === 'crystal' || n.type === 'lunarite') {
            var a = n.type === 'crystal' ? ['#5fd4ff', '#9b7bff', '#d6f6ff'] : ['#c9d7f2', '#9fb0d6', '#ffffff'];
            if (st.hp <= 0) { shadow(cx, py + 26, 7); poly([px + 11, py + 27, px + 14, py + 21, px + 18, py + 23, px + 21, py + 27], a[1]); return; }
            shadow(cx, py + 27, 11);
            var g = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2 + n.x);
            ctx.globalAlpha = 0.25 + g * 0.2; circle(cx, py + 16, 13, a[0]); ctx.globalAlpha = 1;
            poly([px + 7, py + 27, px + 9, py + 14, px + 13, py + 27], a[1]);
            poly([px + 12, py + 27, px + 16, py + 4, px + 21, py + 27], a[0]);
            poly([px + 19, py + 27, px + 24, py + 12, px + 26, py + 27], a[1]);
            poly([px + 15, py + 10, px + 16, py + 4, px + 17, py + 10], a[2]);
        }
    }

    function drawBuilding(b, px, py, time) {
        var cx = px + 16, t = reducedMotion ? 0 : time;
        shadow(cx, py + 28, 14);
        if (b.type === 'miner') {
            rect(px + 4, py + 18, 24, 11, '#5a5f6b'); rect(px + 4, py + 18, 24, 3, '#767c8a');
            rect(px + 13, py + 2, 6, 18, '#e3a03a'); rect(px + 10, py + 2, 12, 3, '#c9842a');
            var d = Math.sin(t * 6) * 2; rect(px + 14, py + 22 + d, 4, 8, '#c7ccd6');
        } else if (b.type === 'lumber') {
            rect(px + 4, py + 14, 24, 15, '#8a5a2c'); poly([px + 2, py + 15, px + 16, py + 4, px + 30, py + 15], '#a8423a');
            ctx.save(); ctx.translate(px + 24, py + 22); ctx.rotate(t * 4);
            circle(0, 0, 5, '#cfd5df'); rect(-1, -5, 2, 10, '#8b93a3'); ctx.restore();
        } else if (b.type === 'gemdrill') {
            rect(px + 6, py + 16, 20, 13, '#4b3f7a'); rect(px + 6, py + 16, 20, 3, '#6a5aa8');
            var bob = Math.sin(t * 3) * 2;
            poly([px + 12, py + 14 + bob, px + 16, py + 3 + bob, px + 20, py + 14 + bob], '#5fd4ff');
        } else if (b.type === 'lab') {
            rect(px + 3, py + 16, 26, 13, '#dfe6ef'); circle(cx, py + 16, 11, '#f2f6fb'); rect(px + 3, py + 16, 26, 2, '#c5cfdc');
            rect(px + 12, py + 20, 8, 9, '#3a6ea5'); circle(cx, py + 12, 4, '#7fd0ff');
            if (Math.sin(t * 3) > 0) circle(cx, py + 4, 2, '#ff6b6b');
        } else if (b.type === 'pad') {
            rect(px + 1, py + 8, 30, 22, '#9aa0aa'); for (var i = 0; i < 4; i++) rect(px + 2 + i * 8, py + 27, 4, 3, '#f2c14e');
            rect(px + 1, py + 8, 30, 2, '#b8bec7');
            if (S.rocket) {
                rect(px + 12, py - 26, 8, 40, '#f4f6fa'); poly([px + 12, py - 26, px + 16, py - 36, px + 20, py - 26], '#e05a4f');
                poly([px + 12, py + 6, px + 6, py + 14, px + 12, py + 12], '#e05a4f'); poly([px + 20, py + 6, px + 26, py + 14, px + 20, py + 12], '#e05a4f');
                circle(cx, py - 14, 3, '#5fb6ff');
            }
        }
    }

    function drawPerson(x, y, dir, moving, time, palette, swing) {
        var bob = moving && !reducedMotion ? Math.abs(Math.sin(time * 10)) * 2 : 0;
        var step = moving && !reducedMotion ? Math.sin(time * 10) * 3 : 0;
        shadow(x, y + 12, 9);
        rect(x - 6, y + 3, 4, 9 + (step > 0 ? -1 : 0), palette.legs); rect(x + 2, y + 3, 4, 9 + (step < 0 ? -1 : 0), palette.legs);
        rect(x - 7, y - 8 - bob, 14, 13, palette.suit);
        if (dir === 'up') rect(x - 5, y - 7 - bob, 10, 8, palette.pack);
        rect(x - 6, y - 20 - bob, 12, 12, palette.helmet);
        if (dir === 'down') rect(x - 4, y - 16 - bob, 8, 5, palette.visor);
        if (dir === 'left') rect(x - 6, y - 16 - bob, 5, 5, palette.visor);
        if (dir === 'right') rect(x + 1, y - 16 - bob, 5, 5, palette.visor);
        if (palette.hat) rect(x - 7, y - 22 - bob, 14, 4, palette.hat);
        if (swing !== undefined) {
            var ang = -1.2 + Math.sin(swing * Math.PI) * 1.8, side = dir === 'left' ? -1 : 1;
            ctx.save(); ctx.translate(x + 6 * side, y - 4 - bob); ctx.rotate(ang * side);
            rect(-1, -12, 2, 12, '#8a5a2c'); rect(-5, -13, 10, 3, '#c7ccd6'); ctx.restore();
        }
    }
    var PLAYER_LOOK = { suit: '#e9853a', legs: '#5a3a2a', helmet: '#f1f3f7', visor: '#5fd4ff', pack: '#b9652a' };
    var FOREMAN_LOOK = { suit: '#3a6ea5', legs: '#2a3550', helmet: '#f0c9a0', visor: '#3a2a20', pack: '#2c5584', hat: '#f2c14e' };

    function render(time) {
        var m = map();
        var s = view.scale, vw = view.w / s, vh = view.h / s;
        var mw = m.W * TILE, mh = m.H * TILE;
        view.camX = mw < vw ? (mw - vw) / 2 : clamp(S.player.x - vw / 2, 0, mw - vw);
        view.camY = mh < vh ? (mh - vh) / 2 : clamp(S.player.y - vh / 2, 0, mh - vh);

        ctx.setTransform(view.dpr * s, 0, 0, view.dpr * s, -view.camX * view.dpr * s, -view.camY * view.dpr * s);
        ctx.fillStyle = m.id === 'moon' ? '#05060f' : '#2d6fa8';
        ctx.fillRect(view.camX, view.camY, vw, vh);

        var x0 = Math.max(0, Math.floor(view.camX / TILE)), y0 = Math.max(0, Math.floor(view.camY / TILE));
        var x1 = Math.min(m.W - 1, Math.ceil((view.camX + vw) / TILE)), y1 = Math.min(m.H - 1, Math.ceil((view.camY + vh) / TILE));
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) drawTile(m.tiles[y][x], x, y, x * TILE, y * TILE, time);

        if (m.craters) m.craters.forEach(function (c) {
            ctx.fillStyle = 'rgba(40,42,50,.35)'; ctx.beginPath(); ctx.ellipse(c.x * TILE, c.y * TILE, c.r * TILE, c.r * TILE * 0.7, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(200,202,210,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(c.x * TILE, c.y * TILE - 2, c.r * TILE, c.r * TILE * 0.7, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        });

        // Base clearing marker on Earth
        if (m.id === 'earth') { ctx.fillStyle = 'rgba(214,190,130,.35)'; ctx.beginPath(); ctx.ellipse(23 * TILE, 18 * TILE, 4.5 * TILE, 3 * TILE, 0, 0, Math.PI * 2); ctx.fill(); }

        // Y-sorted drawables
        var list = [];
        m.nodes.forEach(function (n, i) { list.push({ y: n.y * TILE + 28, draw: function () { drawNode(n, S.nodes[S.map][i], n.x * TILE, n.y * TILE, time); } }); });
        S.buildings[S.map].forEach(function (b) { list.push({ y: b.y * TILE + 28, draw: function () { drawBuilding(b, b.x * TILE, b.y * TILE, time); } }); });
        if (m.npc) list.push({ y: m.npc.y * TILE + 28, draw: function () {
            var nx = (m.npc.x + 0.5) * TILE, ny = (m.npc.y + 0.5) * TILE;
            drawPerson(nx, ny, 'down', false, time, FOREMAN_LOOK);
            if (S.quest === 0) { // quest marker
                var b = reducedMotion ? 0 : Math.sin(time * 4) * 2;
                rect(nx - 6, ny - 44 + b, 12, 14, '#f2c14e'); rect(nx - 1, ny - 41 + b, 2, 6, '#3a2a10'); rect(nx - 1, ny - 34 + b, 2, 2, '#3a2a10');
            }
        } });
        if (m.lander) list.push({ y: m.lander.y * TILE + 28, draw: function () {
            var lx = m.lander.x * TILE, ly = m.lander.y * TILE;
            shadow(lx + 16, ly + 28, 14);
            rect(lx + 6, ly + 8, 20, 14, '#d8dde6'); rect(lx + 10, ly + 11, 12, 6, '#5fb6ff');
            rect(lx + 3, ly + 20, 3, 9, '#b8bec7'); rect(lx + 26, ly + 20, 3, 9, '#b8bec7'); rect(lx + 1, ly + 28, 7, 2, '#b8bec7'); rect(lx + 24, ly + 28, 7, 2, '#b8bec7');
            poly([lx + 6, ly + 8, lx + 16, ly + 1, lx + 26, ly + 8], '#e9853a');
        } });
        var swing = action ? (action.t / action.dur) : undefined;
        list.push({ y: S.player.y + 12, draw: function () { drawPerson(S.player.x, S.player.y, S.player.dir, S.player.moving, time, PLAYER_LOOK, swing); } });
        list.sort(function (a, b) { return a.y - b.y; });
        list.forEach(function (d) { d.draw(); });

        // Harvest progress
        if (action) {
            var n = m.nodes[action.i];
            rect(n.x * TILE + 4, n.y * TILE - 6, 24, 4, 'rgba(0,0,0,.5)');
            rect(n.x * TILE + 4, n.y * TILE - 6, 24 * (action.t / action.dur), 4, '#ffd27a');
        }

        // Build ghost
        if (buildMode && mouse.tx >= 0) {
            var p = playerTile();
            var ok = !blocked(mouse.tx, mouse.ty) && tileAt(mouse.tx, mouse.ty) !== 2 && !(p.x === mouse.tx && p.y === mouse.ty);
            ctx.globalAlpha = 0.6;
            drawBuilding({ type: buildMode }, mouse.tx * TILE, mouse.ty * TILE, time);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = ok ? '#7dffb0' : '#ff6b7a'; ctx.lineWidth = 2;
            ctx.strokeRect(mouse.tx * TILE + 1, mouse.ty * TILE + 1, TILE - 2, TILE - 2);
        }

        // Interaction prompt
        var tgt = !dialogue.open && !panelOpen && !buildMode && !action ? nearbyTarget() : null;
        if (tgt) {
            var label = (touchUsed ? 'Tap · ' : 'E · ') + promptFor(tgt);
            ctx.font = '600 9px "Exo 2", system-ui, sans-serif';
            var w = ctx.measureText(label).width + 10, lx = tgt.x * TILE + 16 - w / 2, ly = tgt.y * TILE - 16;
            if (tgt.kind === 'building' && tgt.b.type === 'pad' && S.rocket) ly -= 36;
            rect(lx, ly, w, 13, 'rgba(10,14,30,.85)');
            ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, lx + 5, ly + 7);
        }

        // Floating text
        ctx.font = '700 10px "Exo 2", system-ui, sans-serif'; ctx.textAlign = 'center';
        floaters.forEach(function (f) {
            ctx.globalAlpha = 1 - f.t / 1.4;
            ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(f.text, f.x + 1, f.y - f.t * 24 + 1);
            ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - f.t * 24);
        });
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
    }

    /* ------------------------------------------------------------------ *
     * UI (DOM overlay)
     * ------------------------------------------------------------------ */

    var ui = { dirtyResources: true, dirtyQuest: true, dirtyBuild: true, pulse: {} };
    var $ = function (id) { return document.getElementById(id); };

    function toast(text) {
        var el = document.createElement('div');
        el.className = 'toast'; el.textContent = text;
        $('toasts').appendChild(el);
        setTimeout(function () { el.remove(); }, 3300);
    }

    function renderResources() {
        var root = $('resources'), order = ['metal', 'wood', 'gem', 'science', 'lunarite'];
        if (ui.dirtyResources) {
            root.innerHTML = order.filter(function (r) { return S.seen[r]; }).map(function (r) {
                return '<span class="res panel" id="res_' + r + '"><i style="background:' + RESOURCES[r].color + '"></i>' +
                    RESOURCES[r].name + ' <span id="resv_' + r + '"></span><small id="resr_' + r + '"></small></span>';
            }).join('');
            ui.dirtyResources = false;
        }
        order.forEach(function (r) {
            if (!S.seen[r]) return;
            $('resv_' + r).textContent = fmt(have(r));
            var rate = 0;
            for (var m in S.buildings) S.buildings[m].forEach(function (b) { rate += BUILDINGS[b.type].rate[r] || 0; });
            $('resr_' + r).textContent = rate ? '+' + fmt(rate) + '/s' : '';
            if (ui.pulse[r] && !reducedMotion) {
                var el = $('res_' + r); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
            }
        });
        ui.pulse = {};
    }

    function renderQuest() {
        var q = QUESTS[S.quest], el = $('quest');
        if (!q) { el.innerHTML = '<h2>Quest</h2><div class="title">All done</div><div class="obj">You reached the end of the spike.</div>'; return; }
        var prog = q.progress ? q.progress() : null;
        el.innerHTML = '<h2>Quest</h2><div class="title">' + q.title + '</div><div class="obj">' + q.obj() + '</div>' +
            (prog !== null ? '<div class="bar"><span style="width:' + Math.round(prog * 100) + '%"></span></div>' : '');
    }

    function renderLevel() {
        $('level').innerHTML = '<div class="row"><b>Level ' + S.level + '</b><small>' + Math.floor(S.xp) + ' / ' + xpForNext() + ' XP</small></div>' +
            '<div class="bar"><span style="width:' + Math.round(S.xp / xpForNext() * 100) + '%"></span></div>';
    }

    function iconCanvas(type) {
        var c = document.createElement('canvas'); c.width = 76; c.height = 76;
        var g = c.getContext('2d'), old = ctx;
        ctx = g; ctx.setTransform(2, 0, 0, 2, 3, type === 'pad' ? 3 : 4);
        drawBuilding({ type: type }, 0, 0, 0);
        ctx = old;
        return c;
    }

    function renderBuild() {
        var btn = $('buildBtn');
        btn.style.display = S.unlocked.length || buildingCount('miner') ? 'inline-flex' : 'none';
        var menu = $('buildMenu');
        if (!menu.classList.contains('open')) return;
        menu.innerHTML = '';
        S.unlocked.forEach(function (type) {
            var def = BUILDINGS[type], mult = def.unique ? 1 : buildCostMult(type);
            var b = document.createElement('button');
            b.className = 'bm-item'; b.type = 'button'; b.setAttribute('role', 'menuitem');
            b.disabled = !canAfford(def.cost, mult);
            var costHtml = Object.keys(def.cost).map(function (r) {
                var need = Math.ceil(def.cost[r] * mult);
                return '<span class="' + (have(r) < need ? 'short' : '') + '">' + need + ' ' + RESOURCES[r].name + '</span>';
            }).join(', ');
            var isNew = S.unseenUnlocks.indexOf(type) !== -1;
            b.appendChild(iconCanvas(type));
            var info = document.createElement('div');
            info.innerHTML = '<div class="bm-name">' + def.name + (isNew ? '<span class="bm-new">New</span>' : '') + '</div>' +
                '<div class="bm-desc">' + def.desc + '</div><div class="bm-cost">' + costHtml + '</div>';
            b.appendChild(info);
            b.addEventListener('click', function () { buildMode = type; toggleBuildMenu(false); toast('Click open ground to place a ' + def.name + ' (Esc to cancel)'); });
            menu.appendChild(b);
        });
        S.unseenUnlocks = [];
    }

    function toggleBuildMenu(force) {
        var menu = $('buildMenu');
        var open = force !== undefined ? force : !menu.classList.contains('open');
        menu.classList.toggle('open', open);
        $('buildBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { buildMode = null; renderBuild(); var first = menu.querySelector('button:not(:disabled)'); if (first) first.focus(); }
    }
    $('buildBtn').addEventListener('click', function () { toggleBuildMenu(); });

    // Dialogue with a typewriter effect
    var dialogue = { open: false, queue: [], who: '', line: '', shown: 0, onDone: null };
    function say(who, lines, onDone) {
        dialogue.queue = lines.slice(); dialogue.who = who; dialogue.onDone = onDone || null;
        dialogue.open = true; action = null; path = null;
        $('dialogue').classList.add('open');
        drawPortrait(who);
        nextLine();
    }
    function nextLine() {
        if (!dialogue.queue.length) {
            dialogue.open = false; $('dialogue').classList.remove('open');
            var cb = dialogue.onDone; dialogue.onDone = null; ui.dirtyQuest = true;
            if (cb) cb();
            return;
        }
        dialogue.line = dialogue.queue.shift(); dialogue.shown = reducedMotion ? dialogue.line.length : 0;
        $('dlgWho').textContent = dialogue.who;
        $('dlgMore').textContent = dialogue.queue.length ? 'Continue: Space, Enter or tap' : 'Close: Space, Enter or tap';
    }
    function advanceDialogue() {
        if (dialogue.shown < dialogue.line.length) dialogue.shown = dialogue.line.length;
        else nextLine();
    }
    $('dialogue').addEventListener('click', advanceDialogue);
    function drawPortrait() {
        var c = $('portrait'), g = c.getContext('2d'), old = ctx;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 72, 72);
        ctx = g; ctx.setTransform(2.6, 0, 0, 2.6, 0, 0);
        drawPerson(14, 22, 'down', false, 0, FOREMAN_LOOK);
        ctx = old;
    }

    // Action panels (Lab, Launch Pad, lander)
    var panelOpen = false;
    function openPanel(title, text, buttons) {
        var el = $('actionPanel');
        el.innerHTML = '<h3>' + title + '</h3><p>' + text + '</p><div class="row-btns"></div>';
        var row = el.querySelector('.row-btns');
        buttons.concat([{ label: 'Close', run: closePanel }]).forEach(function (b) {
            var btn = document.createElement('button');
            btn.type = 'button'; btn.className = 'btn' + (b.primary ? ' primary' : ''); btn.textContent = b.label; btn.disabled = !!b.disabled;
            btn.addEventListener('click', b.run);
            row.appendChild(btn);
        });
        el.classList.add('open'); panelOpen = true; action = null; path = null;
        var first = row.querySelector('button:not(:disabled)'); if (first) first.focus();
    }
    function closePanel() { $('actionPanel').classList.remove('open'); panelOpen = false; }

    function showEnd() {
        var built = 0; for (var m in S.buildings) built += S.buildings[m].length;
        openPanel('End of the spike', 'You went from one field to the Moon. Level ' + S.level + ', ' + built + ' machines built. ' +
            'In a full game the Moon would open its own machines, research and the next destination.',
            [{ label: 'Play again', run: function () { reset(true); } }]);
    }

    function reset(skipConfirm) {
        if (!skipConfirm && !confirm('Start the spike over? Your progress here will be lost.')) return;
        try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
        S = freshState(); action = null; path = null; buildMode = null; closePanel();
        dialogue.open = false; $('dialogue').classList.remove('open');
        ui.dirtyResources = ui.dirtyQuest = ui.dirtyBuild = true;
        $('buildMenu').classList.remove('open');
    }
    $('resetBtn').addEventListener('click', function () { reset(false); });

    /* ------------------------------------------------------------------ *
     * Input
     * ------------------------------------------------------------------ */

    var touchUsed = false;
    window.addEventListener('keydown', function (e) {
        if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        keys[e.code] = true;
        if (dialogue.open && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) { e.preventDefault(); advanceDialogue(); return; }
        if (e.code === 'Escape') { buildMode = null; toggleBuildMenu(false); closePanel(); return; }
        if (panelOpen) return;
        if (e.code === 'KeyB' && $('buildBtn').style.display !== 'none') { toggleBuildMenu(); return; }
        if ((e.code === 'KeyE' || e.code === 'Space') && !buildMode) { e.preventDefault(); interact(nearbyTarget()); }
        if (/^Arrow/.test(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', function (e) { keys[e.code] = false; });
    window.addEventListener('blur', function () { keys = {}; });

    function toTile(clientX, clientY) {
        var wx = clientX / view.scale + view.camX, wy = clientY / view.scale + view.camY;
        return { x: Math.floor(wx / TILE), y: Math.floor(wy / TILE) };
    }
    canvas.addEventListener('pointermove', function (e) {
        var t = toTile(e.clientX, e.clientY); mouse.tx = t.x; mouse.ty = t.y;
    });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); buildMode = null; });
    canvas.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') touchUsed = true;
        if (dialogue.open) { advanceDialogue(); return; }
        if (panelOpen) return;
        toggleBuildMenu(false);
        var t = toTile(e.clientX, e.clientY); mouse.tx = t.x; mouse.ty = t.y;
        if (buildMode) {
            if (placeBuilding(buildMode, t.x, t.y)) buildMode = null;
            return;
        }
        var p = playerTile();
        var e2 = entityAt(t.x, t.y);
        if (e2 && interactable(e2)) {
            if (Math.abs(e2.x - p.x) <= 1 && Math.abs(e2.y - p.y) <= 1) { interact(e2); return; }
            path = findPath(p.x, p.y, function (x, y) { return Math.abs(x - e2.x) <= 1 && Math.abs(y - e2.y) <= 1; });
            pathTarget = path ? e2 : null;
        } else if (!blocked(t.x, t.y)) {
            path = findPath(p.x, p.y, function (x, y) { return x === t.x && y === t.y; });
            pathTarget = null;
        }
        action = null;
    });

    /* ------------------------------------------------------------------ *
     * Loop
     * ------------------------------------------------------------------ */

    // Machines keep working while the tab is closed (capped at an hour)
    (function offline() {
        var away = Math.min(3600, (Date.now() - (S.savedAt || Date.now())) / 1000);
        if (away > 5 && S.v) {
            var before = JSON.stringify(S.res);
            for (var m in S.buildings) S.buildings[m].forEach(function (b) {
                var rate = BUILDINGS[b.type].rate;
                for (var r in rate) gain(r, rate[r] * away, true);
            });
            if (JSON.stringify(S.res) !== before) setTimeout(function () { toast('Your machines kept working while you were away'); }, 400);
        }
    })();

    var last = performance.now(), uiTimer = 0, saveTimer = 0;
    function frame(now) {
        var dt = Math.min(0.1, (now - last) / 1000); last = now;
        update(dt);
        if (dialogue.open && dialogue.shown < dialogue.line.length) {
            dialogue.shown = Math.min(dialogue.line.length, dialogue.shown + dt * 60);
            $('dlgText').textContent = dialogue.line.slice(0, Math.floor(dialogue.shown));
        } else if (dialogue.open) $('dlgText').textContent = dialogue.line;
        render(now / 1000);
        uiTimer += dt; saveTimer += dt;
        if (uiTimer > 0.2 || ui.dirtyQuest) {
            uiTimer = 0;
            renderResources(); renderLevel();
            if (ui.dirtyQuest || QUESTS[S.quest] && QUESTS[S.quest].progress) { renderQuest(); ui.dirtyQuest = false; }
            if (ui.dirtyBuild) { renderBuild(); ui.dirtyBuild = false; }
            checkQuest();
        }
        if (saveTimer > 5) { saveTimer = 0; save(); }
        requestAnimationFrame(frame);
    }
    window.addEventListener('beforeunload', save);

    // Expose a tiny handle for testing and debugging in the console
    window.spike = { state: function () { return S; }, nodes: function () { return map().nodes; }, gain: gain, travel: travel, checkQuest: checkQuest, placeBuilding: placeBuilding };

    // First visit: the Foreman calls you over
    if (S.quest === 0 && !S.flags.greeted) {
        S.flags.greeted = true;
        setTimeout(function () { say(FOREMAN, ['Over here, boss! Come and see me. I\'m just to your left.']); }, 600);
    }
    requestAnimationFrame(frame);
})();
