/*
 * The simulation step: production, regrowth, harvesting and movement.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE;

    SC.update = function (dt) {
        S.time += dt;
        var m = SC.map(), RES = SC.data.resources;

        // Machines produce everywhere, even on the other map
        for (var mid in S.buildings) {
            S.buildings[mid].forEach(function (b) {
                var rate = SC.data.buildings[b.type].rate;
                for (var r in rate) {
                    SC.gain(r, rate[r] * dt, true);
                    b.acc = (b.acc || 0) + rate[r] * dt;
                    if (b.acc >= 1 && mid === S.map) {
                        b.acc -= 1;
                        rt.floaters.push({ x: (b.x + 0.5) * TILE, y: b.y * TILE, text: '+1 ' + RES[r].name, t: 0, color: RES[r].color });
                    }
                }
            });
        }

        // Regrow harvested nodes
        S.nodes[S.map].forEach(function (n, i) {
            if (n.hp <= 0 && S.time >= n.regrowAt) n.hp = SC.data.nodes[m.nodes[i].type].hp;
        });

        // Harvesting
        if (rt.action) {
            rt.action.t += dt;
            if (rt.action.t >= rt.action.dur) {
                var node = m.nodes[rt.action.i], st = S.nodes[S.map][rt.action.i], def = SC.data.nodes[node.type];
                var amount = SC.harvestYield();
                SC.gain(def.gives, amount);
                SC.addXp(3);
                rt.floaters.push({ x: (node.x + 0.5) * TILE, y: node.y * TILE, text: '+' + amount + ' ' + RES[def.gives].name, t: 0, color: RES[def.gives].color });
                st.hp--;
                if (st.hp <= 0) { st.regrowAt = S.time + def.regrow; rt.action = null; }
                else rt.action = { i: rt.action.i, t: 0, dur: SC.harvestTime() };
                SC.checkQuest();
            }
        }

        // Movement: keys take priority over a tap-to-move route
        if (!SC.dialogue.open && !rt.panelOpen) {
            var keys = rt.keys;
            var vx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
            var vy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
            if (vx || vy) { rt.path = null; rt.pathTarget = null; }
            if (!vx && !vy && rt.path && rt.path.length) {
                var nxt = rt.path[0], tx = (nxt.x + 0.5) * TILE, ty = (nxt.y + 0.5) * TILE;
                var ddx = tx - S.player.x, ddy = ty - S.player.y, dist = Math.hypot(ddx, ddy);
                if (dist < 3) { S.player.x = tx; S.player.y = ty; rt.path.shift(); }
                else { vx = ddx / dist; vy = ddy / dist; }
                if (!rt.path.length) {
                    rt.path = null;
                    if (rt.pathTarget) { var tgt = rt.pathTarget; rt.pathTarget = null; SC.interact(tgt); }
                }
            }
            if (vx || vy) {
                rt.action = null;
                var len = Math.hypot(vx, vy), sp = 130 * dt;
                vx = vx / len * sp; vy = vy / len * sp;
                S.player.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
                moveAxis(vx, 0); moveAxis(0, vy);
                S.player.moving = true;
            } else S.player.moving = false;
        }

        rt.floaters = rt.floaters.filter(function (f) { f.t += dt; return f.t < 1.4; });
    };

    // Axis-separated collision against blocked tiles, using a small box at the feet
    function moveAxis(dx, dy) {
        var nx = S.player.x + dx, ny = S.player.y + dy, hw = 8, top = 2, bottom = 10;
        var x0 = Math.floor((nx - hw) / TILE), x1 = Math.floor((nx + hw) / TILE);
        var y0 = Math.floor((ny + top) / TILE), y1 = Math.floor((ny + bottom) / TILE);
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (SC.blocked(x, y)) return;
        S.player.x = nx; S.player.y = ny;
    }

    // Machines keep working while the game is closed (capped at an hour)
    SC.applyOfflineProgress = function () {
        var away = Math.min(3600, (Date.now() - (S.savedAt || Date.now())) / 1000);
        if (away <= 5) return false;
        var before = JSON.stringify(S.res);
        for (var m in S.buildings) S.buildings[m].forEach(function (b) {
            var rate = SC.data.buildings[b.type].rate;
            for (var r in rate) SC.gain(r, rate[r] * away, true);
        });
        return JSON.stringify(S.res) !== before;
    };
}(SC));
