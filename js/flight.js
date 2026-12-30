/*
 * Flying: take-off, the scene on the way to somewhere new, and landing. Any tap or key gets on with it.
 *
 *   SC.fly(to, after)    go there from the pad or the lander you're at. (SC.travel is the plain fade underneath)
 *   SC.flight            null, or the flight: phase ('up', 'dark', 'scene', 'down'), t (how long for), ship, x and y (where
 *                        its engines stand, in px of the art), h (how high it is), power (0 to 1), shake, shot
 *
 * Nothing is saved between take-off and landing: close the page and you're back beside the pad, with the fuel.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, $ = SC.$, T = SC.TILE, K = 24 / T, html = document.documentElement, F = null, idle = 0;
    var UP = 5.6, LIGHT = 1.5, DOWN = 3, OUT = 0.5;      // seconds: until it's gone; before it leaves the ground; to land; then you get out

    // The ship on the pad gets grander as you do
    SC.shipNow = function () { return S.flags.starship ? 'starshipBig' : S.flags.wanderer ? 'wanderer' : 'rocket'; };
    SC.padShip = function (b) { var f = SC.data.buildings.pad.footprint; return { x: (b.x - Math.floor((f[0] - 1) / 2) + f[0] / 2) * 24, y: (b.y + 0.5) * 24 - 46 }; };
    function stand(map) {
        var pad = (S.buildings[map] || []).filter(function (b) { return b.type === 'pad'; })[0], m = SC.MAPS[map], q;
        if (pad && S.rocket) { q = SC.padShip(pad); q.ship = SC.shipNow(); q.pad = true; return q; }
        return m.lander ? { x: (m.lander.x + 0.5) * 24, y: (m.lander.y + 0.5) * 24, ship: 'lander' } : null;
    }
    function go(phase) { F.phase = phase; F.t = 0; idle = 0; }
    function fade(on) { $('fade').classList.toggle('on', on); }
    function at(map) { var q = stand(map); F.there = !!q; if (q) { F.x = q.x; F.y = q.y; F.on = q.ship; F.pad = !!q.pad; } }

    SC.fly = function (to, after) {
        if (SC.flight) return;
        F = SC.flight = { to: to, from: S.map, after: after, ship: SC.shipNow(), first: !S.flags['visited_' + to] && !!SC.data.flights[to], h: 0, power: 0, shake: 0, aboard: true, smoke: SC.smoke(), look: { x: S.player.x, y: S.player.y } };
        rt.path = rt.action = rt.buildMode = rt.follow = null; html.classList.add('flying');
        // Have everything ready for when it's wanted
        Pixels.whenLoaded(F.first ? ['ships', 'space'] : ['ships'], function () { if (F) F.ready = true; }); Pixels.whenLoaded(Pixels.pages(to), function () { });
        at(S.map); if (SC.noise) SC.noise();        // (the cats have views on rockets)
        if (SC.reducedMotion || !F.there) { go('dark'); fade(true); } else go('up');
    };
    SC.skipFlight = function (all) {
        if (!F) return;
        if (F.phase === 'up' && F.t > 0.7) { go('dark'); fade(true); }
        else if (F.phase === 'scene' && (all || !SC.dialogue.open)) { quiet(); endScene(); }
        else if (F.phase === 'down' && F.t > 0.3) land();
    };
    function quiet() { var d = SC.dialogue; d.queue = []; d.onDone = null; d.open = false; d.asking = null; $('dialogue').classList.remove('open'); }

    /* ---------- The scene ---------- */

    function scene() {
        var D = SC.data.flights[F.to]; go('scene'); F.shot = 'leave'; fade(false); html.classList.add('scene'); SC.flightArt.start(F);
        $('flightName').textContent = SC.MAPS[F.to].name; $('flightUnder').textContent = D.under;
        SC.say(SC.data.FOREMAN, D.lines.map(function (l) { return { who: l[0] === 'you' ? 'You' : 'Radio: ' + SC.data.FOREMAN, look: l[0] === 'you' ? 'player' : 'foreman', say: l[1], shot: l[2] }; }), endScene);
    }
    function endScene() { if (!F || F.phase !== 'scene') return; go('dark'); F.seen = true; fade(true); }
    $('flightSkip').addEventListener('click', function (e) { e.stopPropagation(); SC.skipFlight(true); });

    /* ---------- Coming down ---------- */

    function arrive() {
        html.classList.remove('scene'); F.landed = true; var name = SC.MAPS[F.to].name; SC.arrive(F.to); at(F.to); F.smoke = SC.smoke(); F.power = 0;
        if (!F.seen) SC.toast(name);
        fade(false); F.look = null; rt.look = null; if (SC.reducedMotion || !F.there) return land(); F.h = 999; F.aboard = true; go('down');
    }
    function land() {
        var after = F.after; F = SC.flight = null; html.classList.remove('flying', 'scene'); SC.ui.dirtyQuest = true; SC.save(); if (after) after();
    }

    SC.tickFlight = function (dt) {
        if (!F) return; F.t += dt; var t = F.t, v = SC.view;
        if (F.phase === 'up') {
            var fly = Math.max(0, t - LIGHT); F.h = 9 * fly * fly + 5.5 * fly * fly * fly; F.power = SC.util.clamp((t - 0.8) / 0.8, 0, 1); F.shake = F.power * Math.max(0, 1 - F.h / 420);
            if (t > 0.8 && !F.lit) { F.lit = true; SC.soundCall('ignite', 1); }
            // Look at the ship, then up after it, until it gets away
            var k = 1 - Math.exp(-3.4 * dt), tx = F.x / K, ty = (F.y - (F.pad ? 62 : 24) - Math.min(F.h * 0.5, 150)) / K; F.look.x += (tx - F.look.x) * k; F.look.y += (ty - F.look.y) * k; rt.look = F.look;
            if (t > UP) { go('dark'); fade(true); }
        } else if (F.phase === 'dark') {
            F.power = Math.max(0, F.power - dt); if (t < (SC.reducedMotion ? 0.05 : 0.95)) return;
            if (F.first && !F.seen && !F.landed) { if (F.ready || t > 8) { if (F.ready) scene(); else F.seen = true; } } else arrive();
        } else if (F.phase === 'scene') {
            // It moves on by itself, if you let it
            var d = SC.dialogue; if (d.now && d.now.shot) F.shot = d.now.shot; html.classList.toggle('arriving', F.shot === 'arrive');
            if (d.open && d.shown >= d.line.length) { idle += dt; if (idle > 2 + d.line.length * 0.035 && !document.hidden) { idle = 0; SC.advanceDialogue(); } } else idle = 0;
        } else if (F.phase === 'down') {
            if (!F.top) F.top = v.h / v.scale * K * 0.62 + 90; var q = SC.util.clamp((t - 0.25) / (DOWN - 0.25), 0, 1); F.h = F.top * Math.pow(1 - q, 2.1); F.power = q < 1 ? 0.55 + 0.35 * q : Math.max(0, F.power - dt * 5); F.shake = q < 1 ? 0.35 * q : Math.max(0, F.shake - dt * 2);
            rt.look = { x: F.x / K, y: (F.y - (F.pad ? 40 : 10)) / K };
            if (q === 1 && !F.down) { F.down = true; F.shake = 0.9; SC.soundCall('clunk', 1.4); }
            if (t > DOWN + 0.3) F.aboard = false;       // out you get
            if (t > DOWN + OUT) land();
        }
    };
}(SC));
