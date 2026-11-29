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
    var SAVE_KEY = 'spaceCompanyRpgSpike.v2';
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

    // Tile kinds: 0 grass, 1 water, 2 sand, 3 dirt, 10 regolith, 11 space (edge of the Moon)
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
        // A dirt plaza around the base, and a path east that hints at where the crystals are
        for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
            if (tiles[py][px] === 0 && Math.pow((px - cx) / 4.6, 2) + Math.pow((py - cy) / 3.2, 2) < 1) tiles[py][px] = 3;
        }
        for (var qx = cx + 4; qx < W - 4; qx++) {
            var qy = Math.round(cy + Math.sin(qx * 0.45) * 1.6);
            if (tiles[qy][qx] === 0) tiles[qy][qx] = 3;
            if (tiles[qy + 1] && tiles[qy + 1][qx] === 0 && qx % 3 === 0) tiles[qy + 1][qx] = 3;
        }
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
    function walkableTile(t) { return t === 0 || t === 2 || t === 3 || t === 10; }

    // Buildings cover more than one tile: [width, height] in tiles, anchored on the
    // bottom row. Even widths extend right of the anchor tile, odd widths are centred.
    var FOOTPRINT = { miner: [2, 1], lumber: [2, 1], gemdrill: [2, 1], lab: [3, 2], pad: [3, 3] };
    function footprint(type, x, y) {
        var f = FOOTPRINT[type] || [1, 1], x0 = x - Math.floor((f[0] - 1) / 2), out = [];
        for (var yy = y - f[1] + 1; yy <= y; yy++) for (var xx = x0; xx < x0 + f[0]; xx++) out.push({ x: xx, y: yy });
        return out;
    }
    function inFootprint(b, x, y) {
        var f = FOOTPRINT[b.type] || [1, 1], x0 = b.x - Math.floor((f[0] - 1) / 2);
        return x >= x0 && x < x0 + f[0] && y <= b.y && y > b.y - f[1];
    }
    function entityAt(x, y) {
        var m = map();
        for (var i = 0; i < m.nodes.length; i++) if (m.nodes[i].x === x && m.nodes[i].y === y) return { kind: 'node', i: i, x: x, y: y };
        var bs = S.buildings[S.map];
        for (var j = 0; j < bs.length; j++) if (inFootprint(bs[j], x, y)) return { kind: 'building', b: bs[j], x: x, y: y };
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

    function canPlace(type, x, y) {
        var p = playerTile();
        return footprint(type, x, y).every(function (t) {
            return !blocked(t.x, t.y) && tileAt(t.x, t.y) !== 2 && !(p.x === t.x && p.y === t.y);
        });
    }

    function placeBuilding(type, x, y) {
        var def = BUILDINGS[type];
        if (!canPlace(type, x, y)) return false;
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
     * World units are 32 per tile; art is 16px per tile, so one art pixel
     * is 2 world units. The camera scale is chosen so one art pixel is a
     * whole number of device pixels, which keeps the pixel art crisp.
     * ------------------------------------------------------------------ */

    var canvas = document.getElementById('world');
    var ctx = canvas.getContext('2d');
    var view = { w: 0, h: 0, dpr: 1, scale: 1, camX: 0, camY: 0 };
    var mouse = { x: 0, y: 0, tx: -1, ty: -1, inside: false };
    var terrain = {};          // baked terrain canvas per map
    var deepWater = {};        // per map: tiles fully surrounded by water
    var DAY_LENGTH = 240;      // seconds for a full day on Earth
    var SPRITE_FOR = { miner: 'miner', lumber: 'lumber', gemdrill: 'gemdrill', lab: 'lab', pad: 'pad' };
    var ambient = { birds: [], nextBird: 8, motes: [] };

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
    function drawOnTile(img, tx, ty, lift) {
        if (!img) return;
        var ax = tx * 16 + Math.floor((16 - img.width) / 2), ay = ty * 16 + 15 - img.height - (lift || 0);
        ctx.drawImage(img, ax * 2, ay * 2, img.width * 2, img.height * 2);
    }
    function drawShadow(tx, ty) {
        var sh = Art.get('shadow');
        ctx.drawImage(sh, (tx * 16 + 1) * 2, (ty * 16 + 12) * 2, sh.width * 2, sh.height * 2);
    }

    function darkness() {
        if (S.map !== 'earth' || reducedMotion) return 0;
        var phase = (S.time % DAY_LENGTH) / DAY_LENGTH;
        var light = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
        return clamp((0.42 - light) / 0.42, 0, 1) * 0.6;
    }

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

    function nodeSprite(n, st, time, i) {
        var done = st.hp <= 0;
        if (n.type === 'tree') return done ? Art.get('stump') : Art.get('tree', reducedMotion ? 0 : Math.floor(time * 0.9 + i * 0.37) % 2, i);
        if (n.type === 'rock') return Art.get(done ? 'rockDone' : 'rock');
        var sparkle = !reducedMotion && Math.sin(time * 2.5 + i * 1.7) > 0.92 ? 1 : 0;
        return Art.get(done ? n.type + 'Done' : n.type, sparkle);
    }

    function buildingFrame(type, time) {
        if (reducedMotion) return 0;
        var speed = { miner: 5, lumber: 7, gemdrill: 2, lab: 1.3, pad: 0 }[type] || 0;
        return Math.floor(time * speed) % 2;
    }

    // Top-left of a building's sprite in art pixels, centred over its footprint
    function buildingOrigin(type, x, y, img) {
        var f = FOOTPRINT[type] || [1, 1], x0 = x - Math.floor((f[0] - 1) / 2);
        return { x: Math.round(x0 * 16 + f[0] * 8 - img.width / 2), y: y * 16 + 16 - img.height };
    }

    function drawBuildingSprite(b, time, alpha) {
        if (alpha !== undefined) ctx.globalAlpha = alpha;
        var img = Art.get(SPRITE_FOR[b.type], buildingFrame(b.type, time));
        var o = buildingOrigin(b.type, b.x, b.y, img);
        ctx.drawImage(img, o.x * 2, o.y * 2, img.width * 2, img.height * 2);
        if (b.type === 'pad' && S.rocket && alpha === undefined) {
            var r = Art.get('rocket', reducedMotion ? 0 : Math.floor(time * 8) % 2);
            ctx.drawImage(r, (o.x + Math.round((img.width - r.width) / 2)) * 2, (o.y + Math.round(img.height / 2) - r.height + 4) * 2, r.width * 2, r.height * 2);
        }
        ctx.globalAlpha = 1;
    }

    function updateAmbient(dt, m) {
        if (reducedMotion) { ambient.birds = []; ambient.motes = []; return; }
        if (m.id === 'earth' && darkness() < 0.2) {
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
        while (ambient.motes.length < 18) ambient.motes.push({ x: view.camX + Math.random() * (view.w / view.scale), y: view.camY + Math.random() * (view.h / view.scale), t: Math.random() * 10, s: 0.5 + Math.random() });
        ambient.motes.forEach(function (p) { p.t += dt; p.x += Math.sin(p.t * 0.8) * 6 * dt + 4 * dt; p.y += Math.cos(p.t * 0.6) * 4 * dt; });
        ambient.motes = ambient.motes.filter(function (p) {
            return p.x > view.camX - 20 && p.x < view.camX + view.w / view.scale + 20 && p.y > view.camY - 20 && p.y < view.camY + view.h / view.scale + 20;
        });
    }

    var lastRender = 0;
    function render(time) {
        var m = map();
        var dt = Math.min(0.1, time - (lastRender || time)); lastRender = time;
        var s = view.scale, vw = view.w / s, vh = view.h / s;
        var mw = m.W * TILE, mh = m.H * TILE;
        var k = view.dpr * s;
        view.camX = mw < vw ? (mw - vw) / 2 : clamp(S.player.x - vw / 2, 0, mw - vw);
        view.camY = mh < vh ? (mh - vh) / 2 : clamp(S.player.y - vh / 2, 0, mh - vh);
        // Snap the camera to whole art pixels so nothing shimmers while walking
        view.camX = Math.round(view.camX / 2) * 2; view.camY = Math.round(view.camY / 2) * 2;

        ctx.setTransform(k, 0, 0, k, -Math.round(view.camX * k), -Math.round(view.camY * k));
        ctx.imageSmoothingEnabled = false;

        // Water (Earth) or space (Moon) underneath the baked terrain
        var waterTile = Art.get('water', 0);
        ctx.fillStyle = m.id === 'moon' ? '#05060f' : (waterTile ? '#6fd0e8' : '#2f6fae');
        ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
        var x0 = Math.max(0, Math.floor(view.camX / TILE)), y0 = Math.max(0, Math.floor(view.camY / TILE));
        var x1 = Math.min(m.W - 1, Math.ceil((view.camX + vw) / TILE)), y1 = Math.min(m.H - 1, Math.ceil((view.camY + vh) / TILE));
        if (m.id === 'earth') {
            for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
                if (m.tiles[y][x] !== 1 && m.tiles[y][x] !== 2) continue;
                var hsh = hash(x, y, 4);
                if (waterTile) {
                    // Pack water: plain tiles with an occasional glint that comes and goes
                    var glint = !reducedMotion && Math.sin(time * 1.3 + hsh * 40) > 0.85 ? 1 : 0;
                    ctx.drawImage(Art.get('water', glint), x * TILE, y * TILE, TILE, TILE);
                    continue;
                }
                if (m.tiles[y][x] !== 1) continue;
                if (isDeep(m, x, y)) rect(x * TILE, y * TILE, TILE, TILE, '#2a64a0');
                var off = reducedMotion ? 4 : Math.floor(time * 2.5 + hsh * 16) % 16;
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
            list.push({ y: n.y * TILE + 28, draw: function () { if (!Art.icon('wood')) drawShadow(n.x, n.y); drawOnTile(nodeSprite(n, st, time, i), n.x, n.y); } });
        });
        S.buildings[S.map].forEach(function (b) {
            list.push({ y: b.y * TILE + 28, draw: function () { drawBuildingSprite(b, time); } });
        });
        if (m.npc) list.push({ y: m.npc.y * TILE + 28, draw: function () {
            var img = Art.character('foreman', 'down', 0);
            var ax = m.npc.x * 16, ay = m.npc.y * 16 + 15 - 19;
            drawShadow(m.npc.x, m.npc.y);
            ctx.drawImage(img, ax * 2, ay * 2, 32, 40);
            if (S.quest === 0) {
                var bob = reducedMotion ? 0 : (Math.sin(time * 4) > 0 ? 1 : 0);
                var mk = Art.get('marker');
                ctx.drawImage(mk, (ax + 5) * 2, (ay - 11 - bob) * 2, mk.width * 2, mk.height * 2);
            }
        } });
        if (m.lander) list.push({ y: m.lander.y * TILE + 28, draw: function () { drawShadow(m.lander.x, m.lander.y); drawOnTile(Art.get('lander'), m.lander.x, m.lander.y); } });

        var frame = S.player.moving && !reducedMotion ? Math.floor(time * 8) % 4 : 0;
        list.push({ y: S.player.y + 12, draw: function () {
            var img = Art.character('player', S.player.dir, frame);
            var ax = Math.round(S.player.x / 2) - 8, ay = Math.round((S.player.y + 11) / 2) - 18;
            var shd = Art.get('shadow');
            ctx.drawImage(shd, (ax + 1) * 2, (ay + 16) * 2, shd.width * 2, shd.height * 2);
            ctx.drawImage(img, ax * 2, ay * 2, 32, 40);
            if (action) {
                var pick = Art.get('pick', action.t / action.dur < 0.55 ? 0 : 1);
                var left = S.player.dir === 'left' || S.player.dir === 'up';
                ctx.save();
                ctx.translate((ax + (left ? 4 : 12)) * 2, (ay + 6) * 2);
                if (left) ctx.scale(-1, 1);
                ctx.drawImage(pick, 0, 0, pick.width * 2, pick.height * 2);
                ctx.restore();
            }
        } });
        list.sort(function (a, b) { return a.y - b.y; });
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
        var dark = darkness();
        if (dark > 0.01) {
            ctx.fillStyle = 'rgba(12, 18, 52,' + dark.toFixed(3) + ')';
            ctx.fillRect(view.camX - 4, view.camY - 4, vw + 8, vh + 8);
            ctx.globalCompositeOperation = 'lighter';
            function glow(x, y, r, col, a) {
                var g = ctx.createRadialGradient(x, y, 0, x, y, r);
                g.addColorStop(0, col.replace('A', (a * dark).toFixed(3))); g.addColorStop(1, col.replace('A', '0'));
                ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
            }
            S.buildings.earth.forEach(function (b) {
                var bx = (b.x + 0.5) * TILE, by = (b.y + 0.4) * TILE;
                glow(bx, by, b.type === 'lab' ? 70 : 52, b.type === 'lab' ? 'rgba(120,190,255,A)' : 'rgba(255,190,110,A)', b.type === 'lab' ? 0.75 : 0.6);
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

        // Pollen by day, dust on the Moon
        ambient.motes.forEach(function (p) {
            ctx.globalAlpha = (m.id === 'moon' ? 0.35 : 0.55) * (1 - dark);
            rect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, 2, 2, m.id === 'moon' ? '#c9ccd6' : '#f6f1c8');
        });
        ctx.globalAlpha = 1;

        // Harvest progress
        if (action) {
            var nd = m.nodes[action.i];
            rect(nd.x * TILE + 4, nd.y * TILE - 8, 24, 4, 'rgba(10,14,30,.75)');
            rect(nd.x * TILE + 4, nd.y * TILE - 8, Math.round(24 * (action.t / action.dur) / 2) * 2, 4, '#ffd27a');
        }

        // Build ghost
        if (buildMode && mouse.tx >= 0) {
            var p = playerTile();
            var ok = canPlace(buildMode, mouse.tx, mouse.ty);
            drawBuildingSprite({ type: buildMode, x: mouse.tx, y: mouse.ty }, time, 0.65);
            ctx.strokeStyle = ok ? '#7dffb0' : '#ff6b7a'; ctx.lineWidth = 2;
            footprint(buildMode, mouse.tx, mouse.ty).forEach(function (t) { ctx.strokeRect(t.x * TILE + 1, t.y * TILE + 1, TILE - 2, TILE - 2); });
        }

        // Interaction prompt
        var tgt = !dialogue.open && !panelOpen && !buildMode && !action ? nearbyTarget() : null;
        if (tgt) {
            var label = (touchUsed ? 'Tap · ' : 'E · ') + promptFor(tgt);
            ctx.font = '600 9px "Exo 2", system-ui, sans-serif';
            var w = ctx.measureText(label).width + 10, lx = tgt.x * TILE + 16 - w / 2, ly = tgt.y * TILE - 20;
            var sprH = 16;
            if (tgt.kind === 'node') { var ns = nodeSprite(map().nodes[tgt.i], S.nodes[S.map][tgt.i], time, tgt.i); sprH = ns ? ns.height : 16; ly = (map().nodes[tgt.i].y * 16 + 16 - sprH) * 2 - 16; lx = map().nodes[tgt.i].x * TILE + 16 - w / 2; }
            if (tgt.kind === 'building') {
                var bimg = Art.get(SPRITE_FOR[tgt.b.type], 0), bo = buildingOrigin(tgt.b.type, tgt.b.x, tgt.b.y, bimg);
                lx = (bo.x + bimg.width / 2) * 2 - w / 2; ly = bo.y * 2 - 16 - (tgt.b.type === 'pad' && S.rocket ? 20 : 0);
            }
            rect(lx, ly, w, 13, 'rgba(10,14,30,.88)');
            ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, lx + 5, ly + 7);
        }

        // Floating text
        ctx.font = '700 10px "Exo 2", system-ui, sans-serif'; ctx.textAlign = 'center';
        floaters.forEach(function (f) {
            ctx.globalAlpha = 1 - f.t / 1.4;
            ctx.fillStyle = 'rgba(10,14,30,.7)'; ctx.fillText(f.text, f.x + 1, f.y - f.t * 24 + 1);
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
                var ico = Art.icon(r);
                return '<span class="res panel" id="res_' + r + '">' + (ico ? '<img class="res-icon" src="' + ico + '" alt="">' : '<i style="background:' + RESOURCES[r].color + '"></i>') +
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
            '<div class="bar"><span style="width:' + Math.round(S.xp / xpForNext() * 100) + '%"></span></div>' +
            '<button type="button" class="restart" title="Start the spike over">Restart spike</button>';
    }

    function iconCanvas(type) {
        var c = document.createElement('canvas'); c.width = 76; c.height = 76;
        var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
        var img = Art.get(SPRITE_FOR[type], 0);
        var k = Math.floor(60 / Math.max(img.width, img.height));
        g.drawImage(img, Math.round((76 - img.width * k) / 2), Math.round((76 - img.height * k) / 2), img.width * k, img.height * k);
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
        var c = $('portrait'), g = c.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 72, 72); g.imageSmoothingEnabled = false;
        var face = Art.portrait();
        if (face) g.drawImage(face, 0, 0, face.width, face.height, 0, 0, 72, 72);
        else g.drawImage(Art.character('foreman', 'down', 0), 0, 0, 16, 12, 4, 6, 64, 48);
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
    $('level').addEventListener('click', function (e) { if (e.target.classList.contains('restart')) reset(false); });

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

    // Start once the sprites (and the CC0 atlas, if present) are ready
    Art.ready(function () {
        // First visit: the Foreman calls you over
        if (S.quest === 0 && !S.flags.greeted) {
            S.flags.greeted = true;
            setTimeout(function () { say(FOREMAN, ['Over here, boss! Come and see me. I\'m just to your left.']); }, 600);
        }
        ui.dirtyResources = true;
        requestAnimationFrame(frame);
    });
})();
