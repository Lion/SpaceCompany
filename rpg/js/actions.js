/*
 * Things the player does: harvest, talk, open buildings (research, storage,
 * the rocket, upgrades, demolishing), travel and build.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE, U = SC.util;
    var RES = SC.data.resources;

    SC.interact = function (e) {
        if (!e) return;
        // Face it
        var p = SC.playerTile();
        var dx = e.x - p.x, dy = e.y - p.y;
        S.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

        if (e.kind === 'node') {
            var nd = SC.data.nodes[SC.map().nodes[e.i].type];
            if (nd.requires && !SC.researched(nd.requires)) { SC.say(SC.data.FOREMAN, nd.locked()); return; }
            if (S.nodes[S.map][e.i].hp <= 0) return;
            rt.action = { i: e.i, t: 0, dur: SC.harvestTime() };
        } else if (e.kind === 'npc') {
            talkToForeman();
        } else if (e.kind === 'lander') {
            SC.openPanel('Lunar lander', 'Your ride home. Earth\'s machines kept working while you were away.',
                [{ label: 'Fly back to Earth', primary: true, run: function () { SC.closePanel(); SC.travel('earth'); } }]);
        } else {
            openBuilding(e.b);
        }
    };

    function talkToForeman() {
        var F = SC.data.FOREMAN;
        if (S.quest === 0) {
            S.flags.talked = true;
            SC.say(F, ['Boss! Welcome to the valley.',
                'Right now the Space Company is one field, a few trees and some rocks. That\'s it.',
                'Let\'s change that. Grab a pickaxe and bring in 5 Metal from the grey rocks and 5 Wood from the trees.'], SC.checkQuest);
            return;
        }
        var q = SC.currentQuest();
        SC.say(F, [(q && q.hint) || 'Keep going, boss. I\'ll hold the fort.']);
    }

    /* ---------- Describing things ---------- */

    function amounts(map, suffix) {
        return Object.keys(map || {}).map(function (r) { return U.fmt(map[r]) + ' ' + RES[r].name + (suffix || ''); }).join(', ');
    }
    function costHtml(cost, mult) {
        return Object.keys(cost).map(function (r) {
            var need = Math.ceil(cost[r] * (mult || 1));
            return '<span class="' + (SC.have(r) < need ? 'short' : '') + '">' + need + ' ' + RES[r].name + '</span>';
        }).join(', ');
    }
    SC.costHtml = costHtml;
    // Explain why a cost can't be paid yet, if it's bigger than storage allows
    function capNote(cost, mult) {
        var over = SC.overCap(cost, mult);
        return over.length ? '<div class="note">Needs more storage than you have: raise ' + over.map(function (r) { return RES[r].name; }).join(' and ') + ' storage at the Warehouse.</div>' : '';
    }
    function tierStats(t) {
        var lines = [];
        if (t.produce) lines.push('Makes ' + amounts(t.produce, '/s'));
        if (t.consume) lines.push('Uses ' + amounts(t.consume, '/s'));
        if (t.power) lines.push('Needs ' + U.fmt(t.power) + ' Energy/s');
        if (t.capacity) lines.push('Stores ' + amounts(t.capacity) + ' more');
        return lines.join(' · ');
    }
    var STATUS_TEXT = {
        ok: '<span class="ok">Working</span>',
        idle: '',
        noPower: '<span class="bad">Stopped: not enough Energy</span>',
        noInput: null,   // filled in per building
        full: null
    };
    function statusText(b) {
        var st = rt.status.get(b), t = SC.tier(b);
        if (!st) return '';
        if (st === 'noInput') {
            var short = Object.keys(t.consume || {}).filter(function (r) { return SC.have(r) < t.consume[r] * 0.05; });
            return '<span class="bad">Stopped: needs ' + short.map(function (r) { return RES[r].name; }).join(' and ') + '</span>';
        }
        if (st === 'full') return '<span class="warn">Paused: ' + Object.keys(t.produce).map(function (r) { return RES[r].name; }).join(' and ') + ' storage full</span>';
        return STATUS_TEXT[st] || '';
    }

    /* ---------- Building panels ---------- */

    function openBuilding(b) {
        var def = SC.data.buildings[b.type], t = SC.tier(b);
        var rows = [];

        rows.push({ html: '<p>' + def.desc + '</p><p class="stats">' + tierStats(t) + '</p>' });
        if (t.produce || t.consume || t.power) rows.push({ live: function () { return '<p class="status">' + statusText(b) + '</p>'; } });

        if (def.use && USES[def.use]) USES[def.use](b, rows);

        // Upgrade, once the research for it is done
        var nt = SC.nextTier(b);
        if (nt && SC.canUpgrade(b)) {
            rows.push({
                title: 'Upgrade to ' + nt.name,
                live: function () { return '<span class="stats">' + tierStats(nt) + '</span><br>Costs ' + costHtml(nt.upgradeCost) + capNote(nt.upgradeCost); },
                button: { label: 'Upgrade', enabled: function () { return SC.canAfford(nt.upgradeCost); }, run: function () { if (SC.upgradeBuilding(b)) refresh(); } }
            });
        }

        rt.panelRefresh = function () { openBuilding(b); };
        SC.openPanel(t.name, rows, [{ label: 'Demolish', danger: true, run: function () {
            if (!confirm('Demolish this ' + t.name + '? You get half its building cost back.')) return;
            SC.demolish(b); SC.closePanel();
        } }]);
    }
    function refresh() { if (rt.panelRefresh) rt.panelRefresh(); }

    // Extra sections for buildings with a special use
    var USES = {
        lab: function (b, rows) {
            var available = Object.keys(SC.data.research).filter(SC.researchAvailable);
            rows.push({ heading: 'Research' });
            if (!available.length) rows.push({ html: '<p class="muted">' + (S.research.length ? 'Nothing new to research right now. More will open up as you progress.' : '') + '</p>' });
            available.forEach(function (id) {
                var R = SC.data.research[id];
                rows.push({
                    title: R.name,
                    live: function () { return R.desc + '<br>Costs ' + costHtml(R.cost); },
                    button: { label: 'Research', enabled: function () { return SC.canAfford(R.cost); }, run: function () { if (SC.doResearch(id)) refresh(); } }
                });
            });
            if (S.research.length) rows.push({ html: '<p class="muted small">Researched: ' + S.research.map(function (id) { return SC.data.research[id].name; }).join(', ') + '</p>' });
        },
        warehouse: function (b, rows) {
            rows.push({ heading: 'Storage' });
            rows.push({ html: '<p class="muted small">Raising a limit doubles it, and costs a full store of that resource.</p>' });
            SC.data.resourceOrder.forEach(function (r) {
                if (!S.seen[r] || RES[r].cap === null || r === 'energy') return;
                rows.push({
                    title: RES[r].name,
                    live: function () {
                        var cost = SC.storageUpgradeCost(r);
                        return U.fmt(SC.have(r)) + ' / ' + U.fmt(SC.cap(r)) + ' &rarr; ' + U.fmt(SC.cap(r) * 2) + '<br>Costs ' + costHtml(cost);
                    },
                    button: { label: 'Raise', enabled: function () { return SC.canAfford(SC.storageUpgradeCost(r)); }, run: function () { if (SC.upgradeStorage(r)) refresh(); } }
                });
            });
        },
        pad: function (b, rows) {
            var P = SC.data.projects.rocket;
            rows.push({ heading: 'Rocket' });
            if (!S.rocket) {
                rows.push({
                    title: 'Assemble rocket',
                    live: function () { return 'Costs ' + costHtml(P.cost) + capNote(P.cost); },
                    button: { label: 'Assemble', enabled: function () { return SC.canAfford(P.cost); }, run: function () {
                        SC.spend(P.cost); S.rocket = true; SC.addXp(10); SC.toast('Rocket assembled'); SC.ui.dirtyQuest = true; refresh();
                    } }
                });
            } else {
                var fuel = {}; fuel.fuel = P.launchFuel;
                rows.push({
                    title: 'Launch to the Moon',
                    live: function () { return 'The rocket is assembled. Launching burns ' + costHtml(fuel) + '.'; },
                    button: { label: 'Launch', primary: true, enabled: function () { return SC.canAfford(fuel); }, run: function () {
                        SC.spend(fuel); SC.closePanel(); S.flags.launched = true; SC.travel('moon', function () { SC.checkQuest(); });
                    } }
                });
            }
        }
    };

    /* ---------- Travel ---------- */

    // The nearest open tile to (x, y) on the current map that connects to
    // open ground, so the player never lands inside something and gets stuck
    SC.safeSpot = function (x, y) {
        var m = SC.map();
        function open(tx, ty) {
            if (tx < 1 || ty < 1 || tx >= m.W - 1 || ty >= m.H - 1 || SC.blocked(tx, ty)) return false;
            var n = 0;
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!SC.blocked(tx + d[0], ty + d[1])) n++; });
            return n >= 2;
        }
        for (var r = 0; r < Math.max(m.W, m.H); r++) {
            for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
                if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
                if (open(x + dx, y + dy)) return { x: x + dx, y: y + dy };
            }
        }
        return { x: x, y: y };
    };

    // If a save left the player standing inside something, move them out
    SC.unstick = function () {
        var p = SC.playerTile();
        if (!SC.blocked(p.x, p.y)) return;
        var sp = SC.safeSpot(p.x, p.y);
        S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE;
    };

    SC.travel = function (to, after) {
        var fade = SC.$('fade');
        fade.classList.add('on');
        setTimeout(function () {
            S.map = to;
            var sp = SC.MAPS[to].spawn;
            // Coming home, land beside the launch pad (just in front of it)
            var pad = (S.buildings[to] || []).filter(function (b) { return b.type === 'pad'; })[0];
            if (pad) sp = { x: pad.x, y: pad.y + 1 };
            sp = SC.safeSpot(sp.x, sp.y);
            S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE; S.player.dir = 'down';
            rt.path = null; rt.action = null; rt.buildMode = null;
            SC.toast(SC.MAPS[to].name);
            fade.classList.remove('on');
            SC.save();
            if (after) after();
        }, SC.reducedMotion ? 50 : 950);
    };

    /* ---------- Building ---------- */

    // Why a building can't go here, or null if it can
    SC.placeProblem = function (type, x, y) {
        var p = SC.playerTile(), def = SC.data.buildings[type], tiles = SC.footprint(type, x, y);
        var clear = tiles.every(function (t) { return !SC.blocked(t.x, t.y) && SC.tileAt(t.x, t.y) !== 2 && !(p.x === t.x && p.y === t.y); });
        if (!clear) return 'Needs open ground';
        if (def.placeNear) {
            var m = SC.map();
            var near = tiles.some(function (t) {
                return m.nodes.some(function (n) { return n.type === def.placeNear && Math.abs(n.x - t.x) <= 1 && Math.abs(n.y - t.y) <= 1; });
            });
            if (!near) return 'Must be next to ' + (def.placeNear === 'oil' ? 'an oil seep' : 'a ' + def.placeNear);
        }
        return null;
    };
    SC.canPlace = function (type, x, y) { return !SC.placeProblem(type, x, y); };

    SC.placeBuilding = function (type, x, y) {
        var def = SC.data.buildings[type];
        var problem = SC.placeProblem(type, x, y);
        if (problem) { if (def.placeNear) SC.toast(problem); return false; }
        var mult = SC.buildCostMult(type);
        if (!SC.canAfford(def.cost, mult)) return false;
        SC.spend(def.cost, mult);
        S.buildings[S.map].push({ type: type, x: x, y: y, acc: 0, tier: 0 });
        SC.addXp(5);
        rt.floaters.push({ x: (x + 0.5) * TILE, y: y * TILE, text: def.name + ' built', t: 0, color: '#ffd27a' });
        if (def.unique) S.unlocked.splice(S.unlocked.indexOf(type), 1);
        SC.ui.dirtyBuild = true;
        SC.checkQuest();
        return true;
    };
}(SC));
