/*
 * The simulation step: production, regrowth, harvesting and movement.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE;

    /*
     * Production for every building on every map, for dt seconds.
     *  1. Energy producers run first (if they have their inputs).
     *  2. The grid: if there isn't enough Energy for every machine that needs
     *     power, they all stop (as in the classic game).
     *  3. Everything else runs if it has power, inputs and room to store output.
     * Each building's status is kept in rt.status for the HUD and panels.
     */
    SC.produce = function (dt, quiet) {
        var RES = SC.data.resources, status = rt.status, all = [];
        for (var mid in S.buildings) S.buildings[mid].forEach(function (b) { all.push({ b: b, map: mid, t: SC.tier(b) }); });
        var before = {}; Object.keys(S.res).forEach(function (r) { before[r] = S.res[r]; });

        function hasInputs(t) {
            for (var r in (t.consume || {})) if (SC.have(r) < t.consume[r] * dt) return false;
            return true;
        }
        function outputsFull(t) {
            var outs = Object.keys(t.produce || {});
            return outs.length > 0 && outs.every(SC.isFull);
        }
        function run(e) {
            var t = e.t;
            for (var c in (t.consume || {})) S.res[c] = Math.max(0, SC.have(c) - t.consume[c] * dt);
            var rich = SC.richness(e.b, e.map);
            for (var r in (t.produce || {})) {
                var got = SC.gain(r, t.produce[r] * SC.prodMult(r) * rich * dt, true);
                e.b.acc = (e.b.acc || 0) + got;
                // At most one floater a second per building, so big producers don't flood the screen
                var last = rt.floatAt.get(e.b) || -9;
                if (!quiet && e.b.acc >= 1 && e.map === S.map && S.time - last >= 0.9) {
                    var whole = Math.floor(e.b.acc);
                    e.b.acc -= whole; rt.floatAt.set(e.b, S.time);
                    rt.floaters.push({ x: (e.b.x + 0.5) * TILE, y: e.b.y * TILE, text: '+' + SC.util.fmt(whole) + ' ' + RES[r].name, t: 0, color: RES[r].color });
                } else if (quiet || e.map !== S.map) e.b.acc -= Math.floor(e.b.acc);
            }
            status.set(e.b, 'ok');
        }

        // 1. Energy producers
        all.forEach(function (e) {
            if (!(e.t.produce && e.t.produce.energy)) return;
            if (!hasInputs(e.t)) status.set(e.b, 'noInput');
            else if (outputsFull(e.t)) status.set(e.b, 'full');
            else run(e);
        });

        // 2. The grid
        var demand = 0;
        all.forEach(function (e) { if (e.t.power && !(e.t.produce && e.t.produce.energy)) demand += e.t.power; });
        // The grid trips when it can't cover demand, and only switches back on once two
        // seconds' worth of Energy has built up, so machines don't flicker on and off
        if (rt.gridOn === undefined) rt.gridOn = true;
        var stock = SC.have('energy');
        if (demand === 0) rt.gridOn = true;
        else if (rt.gridOn && stock < demand * dt) rt.gridOn = false;
        else if (!rt.gridOn && stock >= Math.min(demand * 2, SC.cap('energy') * 0.9)) rt.gridOn = true;
        var powered = rt.gridOn;
        if (demand > 0 && powered) S.res.energy = stock - demand * dt;
        if (!quiet && !powered && S.time - (rt.shortageAt || -99) > 30) {
            rt.shortageAt = S.time;
            SC.toast('Power shortage! Machines that need Energy have stopped until the grid recovers.');
        }

        // 3. Everything else: machines that use things run first and ones that only make
        //    things run last, so a store being emptied and refilled ends the tick full
        all.slice().sort(function (a, b) { return (a.t.consume ? 0 : 1) - (b.t.consume ? 0 : 1); }).forEach(function (e) {
            var t = e.t;
            if (t.produce && t.produce.energy) return;
            if (!t.produce && !t.consume) { status.set(e.b, 'idle'); return; }
            if (t.power && !powered) { status.set(e.b, 'noPower'); return; }
            if (!hasInputs(t)) { status.set(e.b, 'noInput'); return; }
            if (outputsFull(t)) { status.set(e.b, 'full'); return; }
            run(e);
        });

        // Smoothed net change per second, for the HUD
        if (!quiet && dt > 0) {
            Object.keys(S.res).forEach(function (r) {
                var inst = (S.res[r] - (before[r] || 0)) / dt;
                rt.net[r] = (rt.net[r] || 0) * 0.92 + inst * 0.08;
            });
        }
    };

    // How fast you walk, in world units a second: roads, streets and boardwalks are quicker than grass
    SC.pace = function () { var p = SC.playerTile(), t = SC.tileAt(p.x, p.y); return t === 3 || t === 12 || t === 14 ? 182 : 130; };

    SC.update = function (dt) {
        S.time += dt;
        var m = SC.map(), RES = SC.data.resources;

        SC.produce(dt, false);

        // Regrow harvested nodes
        S.nodes[S.map].forEach(function (n, i) {
            if (n.gone) return;
            if (n.hp <= 0 && S.time >= n.regrowAt) n.hp = SC.nodeDef(m.nodes[i]).hp;
        });

        // Harvesting
        if (rt.action) {
            rt.action.t += dt;
            if (rt.action.t >= rt.action.dur) {
                var node = m.nodes[rt.action.i], st = S.nodes[S.map][rt.action.i], def = SC.data.nodes[node.type];
                var amount = SC.harvestYield(), got = SC.gain(def.gives, amount);
                SC.addXp(3);
                rt.floaters.push({ x: (node.x + 0.5) * TILE, y: node.y * TILE, t: 0,
                    text: got > 0 ? '+' + Math.round(got) + ' ' + RES[def.gives].name : RES[def.gives].name + ' storage full', color: got > 0 ? RES[def.gives].color : '#ff9a8a' });
                st.hp--;
                if (st.hp <= 0) { st.regrowAt = S.time + def.regrow; rt.action = null; }
                else rt.action = { i: rt.action.i, t: 0, dur: SC.harvestTime() };
                SC.checkQuest();
            }
        }

        // Movement: keys take priority over a tap-to-move route
        if (!SC.dialogue.open && !rt.panelOpen && !S.flags.inBed) {
            var keys = rt.keys, pace = SC.pace() * SC.perkEffect('walkSpeed') * dt;
            var vx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
            var vy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
            if (vx || vy) { rt.path = null; rt.pathTarget = null; }
            else if (rt.follow) { var way = steer(rt.follow, dt); if (way) { vx = way[0]; vy = way[1]; } }
            if (!rt.path) rt.squeeze = false;
            if (!vx && !vy && rt.path && rt.path.length) {
                var nxt = rt.path[0], tx = (nxt.x + 0.5) * TILE, ty = (nxt.y + 0.5) * TILE;
                var ddx = tx - S.player.x, ddy = ty - S.player.y, dist = Math.hypot(ddx, ddy);
                // Arrive if this frame's step would reach it: on slow frames a step can jump right over the spot
                if (dist < Math.max(3, pace)) { S.player.x = tx; S.player.y = ty; rt.path.shift(); }
                else { vx = ddx / dist; vy = ddy / dist; }
                if (!rt.path.length) {
                    rt.path = null;
                    if (rt.pathTarget) { var tgt = rt.pathTarget; rt.pathTarget = null; SC.interact(tgt); }
                }
            }
            if (vx || vy) {
                rt.action = null;
                var len = Math.hypot(vx, vy), sp = pace;
                if (rt.follow && !rt.path) sp = Math.min(sp, len);      // (don't step past the finger)
                vx = vx / len * sp; vy = vy / len * sp;
                // Face the way you're mostly going. Near a true diagonal, don't flick between the two
                var side = /left|right/.test(S.player.dir), lean = Math.abs(vx) * (side ? 1.15 : 1) > Math.abs(vy) * (side ? 1 : 1.15);
                S.player.dir = lean ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
                var wasX = S.player.x, wasY = S.player.y;
                if (!move(vx, vy)) { move(vx, 0); move(0, vy); }
                // Somebody has wandered into the way: find another way round
                if (rt.path) {
                    rt.stuck = Math.hypot(S.player.x - wasX, S.player.y - wasY) < sp * 0.2 ? (rt.stuck || 0) + dt : 0;
                    if (rt.stuck > 0.3) replan();
                }
                S.player.moving = true;
            } else S.player.moving = false;
        } else rt.follow = null;

        // Citizens and colonists wander their streets and paths, a tile at a time
        var pt = SC.playerTile();
        (m.npcs || []).forEach(function (n) {
            if (n.cat || n.life || !n.wander) return;
            if (n.fx === undefined) { n.fx = n.x; n.fy = n.y; n.wait = Math.random() * 3; }
            // Glide towards the current tile
            n.fx += Math.max(-dt * 2.5, Math.min(dt * 2.5, n.x - n.fx)); n.fy += Math.max(-dt * 2.5, Math.min(dt * 2.5, n.y - n.fy));
            n.moving = Math.abs(n.x - n.fx) > 0.02 || Math.abs(n.y - n.fy) > 0.02;
            if (n.moving || SC.dialogue.open) return;
            n.wait -= dt;
            if (n.wait > 0) return;
            n.wait = 0.4 + Math.random() * (Math.random() < 0.3 ? 4 : 1.2);
            var dirs = [[1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down'], [0, -1, 'up']];
            // Mostly keep going the same way, sometimes turn
            if (n.dir && Math.random() < 0.7) dirs.sort(function (a) { return a[2] === n.dir ? -1 : 1; });
            else dirs.sort(function () { return Math.random() - 0.5; });
            for (var k = 0; k < 4; k++) {
                var nx = n.x + dirs[k][0], ny = n.y + dirs[k][1];
                if (SC.tileAt(nx, ny) !== 12 || SC.blocked(nx, ny) || SC.entityAt(nx, ny) || (nx === pt.x && ny === pt.y)) continue;
                n.x = nx; n.y = ny; n.dir = dirs[k][2];
                break;
            }
        });

        SC.tickLives(dt);
        SC.tickCats(dt);
        rt.floaters = rt.floaters.filter(function (f) { f.t += dt; return f.t < 1.4; });
    };

    // After your finger: straight there if you can, round things if you can't, and along the edge of
    // them if going round is a long way. Returns which way to step, or nothing if it has set a route
    function steer(f, dt) {
        var v = SC.view, x = f.x / v.scale + v.camX, y = f.y / v.scale + v.camY, dx = x - S.player.x, dy = y - S.player.y, dist = Math.hypot(dx, dy);
        // Under your finger is near enough, and small wobbles don't set you off again
        f.there = dist < (f.there ? 24 : 10);
        if (f.there) { rt.path = null; f.think = 0; return null; }
        f.think = (f.think || 0) - dt;
        if (f.think <= 0) {
            f.think = 0.2; rt.path = null; f.straight = SC.clearWalk(S.player.x, S.player.y, x, y);
            if (!f.straight) {
                var tx = Math.floor(x / TILE), ty = Math.floor(y / TILE), r = 0, open = false;
                for (; r < 4 && !open; r++) for (var b = -r; b <= r; b++) for (var a = -r; a <= r; a++) if (!SC.blocked(tx + a, ty + b)) open = true;
                r--; var long = 0, px = S.player.x, py = S.player.y;
                if (open && SC.walkTo(function (X, Y) { return Math.abs(X - tx) <= r && Math.abs(Y - ty) <= r; })) (rt.path || []).forEach(function (q) { var qx = (q.x + 0.5) * TILE, qy = (q.y + 0.5) * TILE; long += Math.hypot(qx - px, qy - py); px = qx; py = qy; });
                else { f.straight = true; f.think = 0.6; }
                if (long > dist * 2.5 + 8 * TILE) { rt.path = null; f.straight = true; f.think = 0.6; }
            }
        }
        return f.straight ? [dx, dy] : null;
    }

    // Somebody's in the way: go round them, or stop beside them if they're standing on the spot
    // itself. If they're blocking the only way through, wait a few seconds for them to move
    function replan() {
        var path = rt.path, target = rt.pathTarget, tries = (rt.tries || 0) + 1, end = path[path.length - 1], tiles = target ? SC.tilesOf(target) : [end];
        function within(d) { return function (x, y) { return tiles.some(function (q) { return Math.abs(x - q.x) <= d && Math.abs(y - q.y) <= d; }); }; }
        if (!target && SC.walkTo(within(0))) return;
        // Nobody's on the spot, they're just in the only way to it: squeeze past
        if (!target && !SC.entityAt(end.x, end.y)) { rt.squeeze = true; if (SC.walkTo(within(0))) return; rt.squeeze = false; }
        if (SC.walkTo(within(1), target)) return;
        if (tries < 8) { rt.path = path; rt.pathTarget = target; rt.stuck = -0.5; rt.tries = tries; }
    }

    // Take a step unless something's in the way, using a small box at the feet. Says whether it did
    function move(dx, dy) {
        var nx = S.player.x + dx, ny = S.player.y + dy, hw = 8, top = 2, bottom = 10;
        var x0 = Math.floor((nx - hw) / TILE), x1 = Math.floor((nx + hw) / TILE);
        var y0 = Math.floor((ny + top) / TILE), y1 = Math.floor((ny + bottom) / TILE);
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (SC.blocked(x, y)) return false;
        S.player.x = nx; S.player.y = ny; return true;
    }

    // Machines keep working while the game is closed (capped at an hour),
    // using the same production rules in one-second steps
    SC.applyOfflineProgress = function () {
        var away = Math.min(3600, (Date.now() - (S.savedAt || Date.now())) / 1000);
        if (away <= 5) return false;
        var before = JSON.stringify(S.res);
        for (var t = 0; t < away; t += 1) SC.produce(Math.min(1, away - t), true);
        return JSON.stringify(S.res) !== before;
    };
}(SC));
