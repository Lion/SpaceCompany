/*
 * Things the player does: harvest, talk, use buildings, travel, build.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE;

    SC.interact = function (e) {
        if (!e) return;
        // Face it
        var p = SC.playerTile();
        var dx = e.x - p.x, dy = e.y - p.y;
        S.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

        if (e.kind === 'node') {
            if (S.nodes[S.map][e.i].hp <= 0) return;
            rt.action = { i: e.i, t: 0, dur: SC.harvestTime() };
        } else if (e.kind === 'npc') {
            talkToForeman();
        } else if (e.kind === 'lander') {
            SC.openPanel('Lunar lander', 'Your ride home. Earth\'s machines kept working while you were away.',
                [{ label: 'Fly back to Earth', primary: true, run: function () { SC.travel('earth'); } }]);
        } else {
            var use = SC.data.buildings[e.b.type].use;
            if (use && USES[use]) USES[use](e.b);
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

    // What each usable building does
    var USES = {
        lab: function () {
            var R = SC.data.research.rocketry;
            if (S.flags.rocketry) { SC.openPanel('Lab', 'Rocketry is researched. More research is coming.', []); return; }
            if (S.quest < 5) { SC.openPanel('Lab', 'The Lab is collecting Science. Nothing to research yet.', []); return; }
            SC.openPanel('Lab: ' + R.name, R.desc + ' Costs ' + SC.util.costText(R.cost) + '.',
                [{ label: 'Research', primary: true, disabled: !SC.canAfford(R.cost), run: function () {
                    SC.spend(R.cost); S.flags.rocketry = true; SC.addXp(8); SC.closePanel(); SC.toast('Researched ' + R.name); SC.checkQuest();
                } }]);
        },
        pad: function () {
            var P = SC.data.projects.rocket;
            if (!S.rocket) {
                SC.openPanel('Launch Pad', 'Assemble a rocket here. Costs ' + SC.util.costText(P.cost) + '.',
                    [{ label: 'Assemble rocket', primary: true, disabled: !SC.canAfford(P.cost), run: function () {
                        SC.spend(P.cost); S.rocket = true; SC.addXp(10); SC.closePanel(); SC.toast('Rocket assembled'); SC.ui.dirtyQuest = true;
                    } }]);
            } else {
                SC.openPanel('Launch Pad', 'The rocket is fuelled and waiting.',
                    [{ label: 'Launch to the Moon', primary: true, run: function () {
                        SC.closePanel(); S.flags.launched = true; SC.travel('moon', function () { SC.checkQuest(); });
                    } }]);
            }
        }
    };

    SC.travel = function (to, after) {
        var fade = SC.$('fade');
        fade.classList.add('on');
        setTimeout(function () {
            S.map = to;
            var sp = SC.MAPS[to].spawn;
            S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE; S.player.dir = 'down';
            rt.path = null; rt.action = null; rt.buildMode = null;
            SC.toast(SC.MAPS[to].name);
            fade.classList.remove('on');
            SC.save();
            if (after) after();
        }, SC.reducedMotion ? 50 : 950);
    };

    SC.canPlace = function (type, x, y) {
        var p = SC.playerTile();
        return SC.footprint(type, x, y).every(function (t) {
            return !SC.blocked(t.x, t.y) && SC.tileAt(t.x, t.y) !== 2 && !(p.x === t.x && p.y === t.y);
        });
    };

    SC.placeBuilding = function (type, x, y) {
        var def = SC.data.buildings[type];
        if (!SC.canPlace(type, x, y)) return false;
        var mult = SC.buildCostMult(type);
        if (!SC.canAfford(def.cost, mult)) return false;
        SC.spend(def.cost, mult);
        S.buildings[S.map].push({ type: type, x: x, y: y, acc: 0 });
        SC.addXp(5);
        rt.floaters.push({ x: (x + 0.5) * TILE, y: y * TILE, text: def.name + ' built', t: 0, color: '#ffd27a' });
        if (def.unique) S.unlocked.splice(S.unlocked.indexOf(type), 1);
        SC.ui.dirtyBuild = true;
        SC.checkQuest();
        return true;
    };
}(SC));
