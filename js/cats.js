/*
 * The cats (what they're like and what happens when you stroke them is in data/cats.js).
 * They live in the valley and mind their own business, each in their own way:
 *   friend   comes to say hello if you pass near home
 *   rascal   wanders, and bolts after causing trouble
 *   mother   wanders, and comes over if you're close
 *   shy      runs from anyone walking near. Stand still for a bit, and she'll come to you
 *   lump     lies across the chip shop's doorway, and does not move. People step over her
 * A hello is short: after a few seconds, or a stroke, they go home and leave you alone for a couple of minutes.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, T = SC.TILE, DIRS = [[1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down'], [0, -1, 'up']], still = 0;

    function free(x, y) { return SC.walkableTile(SC.tileAt(x, y)) && !SC.entityAt(x, y); }
    function cats(m) {
        if (m.cats) return m.cats;
        m.cats = SC.data.cats.map(function (c) {
            // The free spot nearest to home. (Molly has hers whoever's standing there: they can move)
            var spot = c.way === 'lump' ? c.home : null; for (var r = 0; r < 12 && !spot; r++) for (var y = c.home[1] - r; y <= c.home[1] + r && !spot; y++) for (var x = c.home[0] - r; x <= c.home[0] + r; x++) if (free(x, y)) { spot = [x, y]; break; }
            var n = { id: 'cat_' + c.id, cat: c.id, name: c.name, look: c.look, way: c.way, x: spot[0], y: spot[1], fx: spot[0], fy: spot[1] - (c.way === 'lump' ? 0.55 : 0), hx: spot[0], hy: spot[1], wait: 1, dir: c.way === 'lump' ? 'right' : 'down' };
            m.npcs.push(n); return n;
        });
        return m.cats;
    }
    // One step that brings it closer to (or further from) somewhere
    function step(n, x, y, away, range) {
        var best = null, d0 = Math.hypot(n.x - x, n.y - y), pt = SC.playerTile(), bd = away ? d0 - 0.5 : d0;
        DIRS.forEach(function (d) {
            var nx = n.x + d[0], ny = n.y + d[1], q = Math.hypot(nx - x, ny - y);
            if (!free(nx, ny) || (nx === pt.x && ny === pt.y) || (range && Math.hypot(nx - n.hx, ny - n.hy) > range)) return;
            if (away ? q > bd : q < bd) { bd = q; best = d; }
        });
        if (best) { n.x += best[0]; n.y += best[1]; n.dir = best[2]; }
        return !!best;
    }
    function look(n, dx, dy) { n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }

    SC.tickCats = function (dt) {
        if (S.map !== 'earth') return;
        still = S.player.moving ? 0 : still + dt;
        cats(SC.map()).forEach(function (n) {
            if (n.way === 'lump') return;      // (right up against the door)
            var px = S.player.x / T - 0.5, py = S.player.y / T - 0.5, dx = px - n.fx, dy = py - n.fy, d = Math.hypot(dx, dy);
            var scared = n.way === 'shy' && still < 0.3 && d < 4, v = (n.bolt > 0 || scared ? 6 : n.way === 'friend' && d > 3 ? 4.2 : 2) * dt;
            n.bolt = Math.max(0, (n.bolt || 0) - dt);
            n.fx += Math.max(-v, Math.min(v, n.x - n.fx)); n.fy += Math.max(-v, Math.min(v, n.y - n.fy));
            n.moving = Math.abs(n.x - n.fx) > 0.02 || Math.abs(n.y - n.fy) > 0.02;
            if (SC.dialogue.open) return;
            n.bored = Math.max(0, (n.bored || 0) - dt);
            // Saying hello: up to 4 seconds beside you, or 8 trying to catch you up
            if (n.hello) { n.hello += d < 1.7 ? dt * 2 : dt; if (n.hello > 8) enough(n); }
            if (n.moving || d > 40) return;
            if (n.bolt > 0 || scared) { step(n, px, py, true, 16); return; }
            var comes = n.bored > 0 ? 0 : n.way === 'friend' ? 5 : n.way === 'mother' ? 3 : n.way === 'shy' && still > 1.5 ? 8 : 0;
            if (d < comes && Math.hypot(px - n.hx, py - n.hy) < (n.way === 'shy' ? 16 : 7)) {
                n.hello = n.hello || 0.01;
                // (towards you, or round whatever's in the way)
                if (d > 1.6) { if (step(n, px, py, false, 18) || step(n, n.x + Math.random() * 6 - 3, n.y + Math.random() * 6 - 3, false, 18)) return; } else { look(n, dx, dy); if (n.way === 'friend' && Math.random() < dt * 0.25) heart(n); return; }
            }
            n.hello = 0;
            if (Math.hypot(n.x - n.hx, n.y - n.hy) > 5 && (step(n, n.hx, n.hy) || step(n, n.x + Math.random() * 6 - 3, n.y + Math.random() * 6 - 3))) return;      // off home
            n.wait -= dt; if (n.wait > 0) return; n.wait = 1 + Math.random() * 4;
            if (Math.random() < 0.35) { n.dir = 'down'; return; }                    // a little sit down
            var a = Math.random() * 6.3; step(n, n.hx + Math.cos(a) * 5, n.hy + Math.sin(a) * 5, false, 7);
        });
    };
    function enough(n) { n.hello = 0; n.bored = n.way === 'shy' ? 30 : 120 + Math.random() * 60; }
    function heart(n) { rt.floaters.push({ x: (n.fx + 0.5) * T, y: (n.fy + 0.1) * T, t: 0, heart: 1 + Math.random() * 6 }); }

    SC.petCat = function (n) {
        var c = SC.data.cats.filter(function (q) { return q.id === n.cat; })[0], key = 'cat_' + c.id, times = S.flags[key] || 0;
        // She was here a moment ago
        if (Math.hypot(S.player.x / T - 0.5 - n.fx, S.player.y / T - 0.5 - n.fy) > 2.3) return SC.say('You', c.gone || [c.name + ' has wandered off.'], null, 'player');
        if (n.way !== 'lump') look(n, S.player.x / T - 0.5 - n.fx, S.player.y / T - 0.5 - n.fy);
        S.flags[key] = times + 1;
        SC.say(c.name, times ? c.again[(times - 1) % c.again.length] : c.first, function () {
            for (var i = 0; i < 3; i++) heart(n);
            enough(n);
            if (n.way === 'rascal') n.bolt = 2.5;
            if (!times) { SC.addXp(5); SC.toast('You\'ve met ' + c.name); SC.ui.dirtyQuest = true; }
        }, c.look);
    };
}(SC));
