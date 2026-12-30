/*
 * Hartley's people living their lives (who they are is in data/lives.js).
 *
 * Nobody follows a timetable. Everybody gets tired, hungry and lonely as the day goes on. Whenever they finish
 * something they weigh up what to do next, and the strongest pull wins: work in working hours, food when they're
 * hungry, a friend when they're lonely, the pub if there are friends in it, bed when they can't stand up. When two
 * lonely people pass in the street they stop for a chat, and come away fonder of each other, so they seek each other
 * out next time. Everything else happens by itself: a good night at the pub makes for a late start in the morning.
 *
 * In the valley (and in the pub) you see all of it. While you're anywhere else it's only worked out, not walked.
 *
 *   npc.life = { P: their entry in SC.data.lives, tired, hungry, lonely (0-1), what: what they're up to,
 *                goal: the place it's done, there: have they arrived, until: when they'll think again }
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, U = SC.util, T = SC.TILE, DAY = 240, HOUR = DAY / 24, NOWHERE = -9;
    var folk = null, doors = null, grids = {}, shown = null, wait = 0, chatty = 0, reckoned = -1;
    var PUB = 'The Rocket & Anchor', PUB_DOOR = [9, 9], PUB_SPOTS = [[7, 4], [16, 5], [2, 8], [6, 4], [14, 5], [9, 4], [3, 8], [2, 4], [13, 9], [8, 3]];

    // The time by the church clock. The game starts at noon. (If you'd rather things didn't move, it stays a working day)
    SC.hour = function (t) { return SC.reducedMotion ? 11 : (12 + (t === undefined ? S.time : t) / HOUR) % 24; };
    function within(h, a, b) { return a <= b ? h >= a && h < b : h >= a || h < b; }
    function pubOpen(h) { return within(h, 11, 1); }

    /* ---------- Who and where ---------- */

    function start() {
        var L = SC.data.lives, m = SC.MAPS.earth; folk = []; doors = {};
        var full = {}; m.props.forEach(function (p) { if (p.kind !== 'rug' && !p.pass) for (var y = 0; y < p.footprint[1]; y++) for (var x = 0; x < p.footprint[0]; x++) full[(p.x + x) + ',' + (p.y - y)] = true; });
        m.props.forEach(function (p) {
            if (!p.tall || !p.name) return; var c = p.x + (p.footprint[0] >> 1), y = p.y + 1, x = [c, c - 1, c + 1].filter(function (x) { return !full[x + ',' + y]; })[0];      // (not through the plant pot)
            doors[p.name] = { x: x === undefined ? c : x, y: y, inside: p.name };
        });
        doors[PUB] = { x: 60, y: 48, inside: PUB };
        m.npcs.forEach(function (n) {
            var P = L[n.id]; if (!P) return;
            n.life = { P: P, post: { x: n.x, y: n.y, exact: true }, tired: 0.1, hungry: 0.2, lonely: 0.3 + U.hash(folk.length, 1, 5) * 0.4, what: 'sleep', goal: place(P.home), there: true, until: 0, show: 0 }; n.from = 'earth'; folk.push(n);
        });
        // Live through the last day, to find out where everybody has got to
        for (var t = S.time - DAY; t < S.time; t += 1) think(t, 1, true);
        reckoned = S.time;
    }
    function place(name) { if (doors[name]) return doors[name]; var p = SC.data.places[name]; return p ? { x: p[0], y: p[1], key: name } : null; }
    function key(n, id) { return n.id < id ? n.id + '|' + id : id + '|' + n.id; }
    function bond(n, id) { return Math.min(1, (S.bonds[key(n, id)] || 0) / 12 + ((n.life.P['with'] || []).indexOf(id) >= 0 ? 0.6 : 0)); }
    function out(n) { return n.life.there && !n.life.goal.inside; }
    function inPub(n) { return n.life.there && n.life.goal.inside === PUB; }
    // Somebody with something to tell you, or something to give you, waits up until they've seen you
    // People with a quest stay put, day and night, so you know where to find them: from when they've one to offer until you've finished it. Shopkeepers do the same in opening hours
    function waiting(n) { var w = n.life.P.work; return SC.sideBusy(n) || !!(n.trades && w && within(SC.hour(), w[0], w[1])); }
    function pitch(n) { var p = n.life.post, r = Math.random; return r() < 0.6 ? p : { x: p.x + Math.round(r() * 4 - 2), y: p.y + Math.round(r() * 2 - 1), pitch: true }; }

    /* ---------- Making up their minds ---------- */

    function choose(n, now, h) {
        var L = n.life, P = L.P, night = within(h, (P.to + 23) % 24, P.up), wet = S.map === 'earth' && SC.raining() > 0.4 ? 1 : 0, best = null, r = Math.random;
        function pull(what, goal, much, hours) { if (!goal) return; much += r() * 0.14 - (what === 'sleep' ? 0 : Math.hypot(goal.x - L.goal.x, goal.y - L.goal.y) / (what === 'work' ? 300 : 130)); if (!best || much > best.much) best = { what: what, goal: goal, much: much, hours: hours }; }
        function away2(f) { var p = place(f.at); return Math.hypot(p.x - L.goal.x, p.y - L.goal.y); }
        if (waiting(n)) { set(n, { what: 'work', goal: pitch(n), hours: 0.5 }, now); return; }
        pull('home', place(P.home), 0.22 + wet * 0.25 + (night ? 0.3 : 0), 0.8);
        pull('sleep', place(P.home), L.tired * 1.1 + (night ? 0.75 : -0.55), 1.5);
        if (P.work && within(h, P.work[0], P.work[1])) { var at = P.at[Math.floor(r() * P.at.length)]; pull('work', at === 'post' ? L.post : place(at), 0.72 - L.tired * 0.25, P.at.length > 1 ? 1.4 : 3); }
        var noon = within(h, 12, 14); if (L.hungry > (noon ? 0.3 : 0.45)) { var open = SC.data.food.filter(function (f) { return within(h, f.from, f.to); }), f = open.sort(function (a, b) { return away2(a) - away2(b); })[Math.floor(r() * Math.min(2, open.length))]; pull('eat', f && r() < 0.75 ? place(f.at) : place(P.home), L.hungry * 1.1 + (noon ? 0.4 : 0), 0.7); }
        // The pub is better with friends in it
        if (P.pub && pubOpen(h) && folk.filter(function (o) { return o.life.goal.inside === PUB; }).length < 11 && (h >= 17 || h < 1 || r() < 0.12)) pull('pub', doors[PUB], P.pub * 0.6 + L.lonely * 0.35 - L.tired * 0.2 + (h >= 18 || h < 1 ? 0.15 : 0) + Math.min(0.3, folk.reduce(function (k, o) { return k + (o !== n && inPub(o) ? bond(n, o.id) * 0.2 : 0); }, 0)), 1.6);
        if (L.lonely > 0.35 && !night) {
            // Whoever they like best, and don't have to go too far for
            var who = null, most = 0; folk.forEach(function (o) { if (o === n || !out(o)) return; var q = 0.25 + bond(n, o.id) - Math.hypot(o.life.goal.x - L.goal.x, o.life.goal.y - L.goal.y) / 80; if (q > most) { most = q; who = o; } });
            if (who) pull('see', { x: who.life.goal.x, y: who.life.goal.y, who: who.name }, L.lonely * (1 - (P.shy || 0)) * 0.75 - wet * 0.3, 0.6);
        }
        if (P.likes) pull('stroll', place(P.likes[Math.floor(r() * P.likes.length)]), 0.42 - L.tired * 0.2 - wet * 0.35 - (night ? 0.3 : 0), 1);
        set(n, best, now);
    }
    function set(n, b, now) {
        var L = n.life, old = L.goal; L.what = b.what; L.hours = b.hours;
        if (old && L.there && (old === b.goal || (old.inside && old.inside === b.goal.inside))) { L.until = now + b.hours * HOUR; return; }
        L.goal = b.goal; L.there = false; L.path = null; L.asked = false; L.until = now + 60;
        L.eta = now + (old ? Math.hypot(b.goal.x - old.x, b.goal.y - old.y) : 0) / 3.2;     // (when nobody's looking)
    }
    function arrive(n, now) { if (n.life.goal.inside) n.life.door = n.life.goal; n.life.there = true; n.life.path = null; n.life.until = now + n.life.hours * HOUR * (0.8 + Math.random() * 0.4); }

    // Time passes: needs grow, and anybody who's finished what they were doing thinks of something else
    function think(now, dt, away) {
        var h = SC.hour(now), k = dt / HOUR; chatty -= dt;
        folk.forEach(function (n) {
            var L = n.life, w = L.there ? L.what : 'walk', P = L.P;
            L.tired = U.clamp(L.tired + (w === 'sleep' ? -k / 7 : k / 17), 0, 1); L.hungry = U.clamp(L.hungry + (w === 'eat' || (w === 'home' && L.hungry > 0.5) ? -k * 1.2 : w === 'sleep' ? k / 20 : k / 7), 0, 1);
            L.lonely = U.clamp(L.lonely + (w === 'pub' ? -k / 5 : w === 'sleep' ? 0 : k * (1 - (P.shy || 0)) / 8), 0, 1);
            if (L.chat) { if (now > L.chat.until) L.chat = null; else return; }
            // Somebody with something to ask you doesn't sit indoors, or wander off home
            if (waiting(n) && L.goal !== L.post && !L.goal.pitch && !L.leaving) { choose(n, now, h); return; }
            if (!L.there) { if (away && now >= L.eta) arrive(n, now); return; }
            if (w === 'sleep' && (L.tired > 0.04 || within(h, P.to, P.up)) && !waiting(n)) return;
            // Down tools for lunch: not all at once, or who'd mind the shop?
            if (w === 'work' && !L.lunch && within(h, 12, 14) && L.hungry > 0.3 && Math.random() < k * 1.2) { L.lunch = true; L.until = now; } else if (h < 12) L.lunch = false;
            // Getting late: they call it a day one by one, unless they're having too good a time in the pub
            if (w !== 'sleep' && within(h, (P.to + 23) % 24, P.up) && !waiting(n) && Math.random() < k * (w === 'pub' ? 0.4 : 3)) L.until = now;
            if (now >= L.until || (w === 'pub' && !pubOpen(h))) choose(n, now, h);
        });
        if (chatty <= 0) { chatty = 1; mingle(now, h, away); }
    }

    // Two people with nobody to talk to, in the same place, will talk to each other
    function mingle(now, h, away) {
        for (var i = 0; i < folk.length; i++) for (var j = i + 1; j < folk.length; j++) {
            var a = folk[i], b = folk[j], A = a.life, B = b.life; if (A.chat || B.chat || A.lonely + B.lonely < 0.7 || A.what === 'sleep' || B.what === 'sleep') continue;
            var near = away || inPub(a) ? A.there && B.there && (A.goal.inside === PUB ? B.goal.inside === PUB : !A.goal.inside && !B.goal.inside && Math.hypot(A.goal.x - B.goal.x, A.goal.y - B.goal.y) < 3)
                : a.x >= 0 && b.x >= 0 && A.show >= 1 && B.show >= 1 && Math.hypot(a.fx - b.fx, a.fy - b.fy) < 2.3;
            if (!near || Math.random() > 0.25 + bond(a, b.id) * 0.5) continue;
            var end = now + 4 + Math.random() * 4 + bond(a, b.id) * 4, k = key(a, b.id);
            A.chat = { who: b, until: end }; B.chat = { who: a, until: end }; S.bonds[k] = Math.min(12, (S.bonds[k] || 0) + 1);
            [A, B].forEach(function (L) { L.lonely = Math.max(0, L.lonely - 0.4); });
            // "Fancy a drink?"
            if (h >= 17 && pubOpen(h) && A.P.pub > 0.3 && B.P.pub > 0.3 && !inPub(a) && !inPub(b) && !waiting(a) && !waiting(b) && A.tired + B.tired < 1.5 && Math.random() < 0.4) [a, b].forEach(function (n) { set(n, { what: 'pub', goal: doors[PUB], hours: 1.6 }, now); });
        }
    }

    /* ---------- Getting about ---------- */

    // What each tile costs to walk on (0: can't). People keep to the streets when there's a choice
    function gridOf(m) {
        var built = (S.buildings[m.id] || []).map(function (b) { return b.x + ',' + b.y; }).join(); if (grids[m.id] && grids[m.id].built === built) return grids[m.id];
        var g = new Float32Array(m.W * m.H); for (var y = 0; y < m.H; y++) for (var x = 0; x < m.W; x++) { var t = SC.tileAt(x, y), e = SC.walkableTile(t) && SC.entityAt(x, y); g[y * m.W + x] = e === false || (e && e.kind !== 'npc') ? 0 : t === 12 || t === 14 || m.id !== 'earth' ? 1 : t === 3 ? 1.3 : 2.2; }
        g.built = built; return grids[m.id] = g;
    }
    var far, from, stamp, seen, turn = 0;
    function route(m, x0, y0, x1, y1, avoid) {
        var g = gridOf(m), W = m.W, H = m.H, end = x1 + y1 * W, heap = [], size = 0;
        if (!far || far.length < W * H) { far = new Float32Array(W * H); from = new Int32Array(W * H); stamp = new Int32Array(W * H); seen = new Int32Array(W * H); } turn++;
        function push(c, i) { var k = size++; while (k > 0) { var p = (k - 1) >> 1; if (heap[p][0] <= c) break; heap[k] = heap[p]; k = p; } heap[k] = [c, i]; }
        function pop() { var top = heap[0], q = heap[--size], k = 0; for (;;) { var c = 2 * k + 1; if (c >= size) break; if (c + 1 < size && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= q[0]) break; heap[k] = heap[c]; k = c; } heap[k] = q; return top[1]; }
        function left(x, y) { var a = Math.abs(x - x1), b = Math.abs(y - y1); return Math.max(a, b) + 0.41 * Math.min(a, b); }
        var s = x0 + y0 * W; far[s] = 0; stamp[s] = turn; push(left(x0, y0), s);
        while (size) {
            var i = pop(); if (seen[i] === turn) continue; seen[i] = turn; if (i === end) { var path = []; while (i !== s) { path.unshift({ x: i % W, y: (i / W) | 0 }); i = from[i]; } return path; }
            var x = i % W, y = (i / W) | 0;
            for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
                var X = x + dx, Y = y + dy, j = X + Y * W; if ((!dx && !dy) || X < 0 || Y < 0 || X >= W || Y >= H || (!g[j] && j !== end) || seen[j] === turn || (avoid && avoid(X, Y))) continue;
                if (dx && dy && (!g[x + Y * W] || !g[X + y * W])) continue;
                var c = far[i] + g[j] * (dx && dy ? 1.41 : 1) || 0; if (stamp[j] === turn && far[j] <= c) continue; far[j] = c; stamp[j] = turn; from[j] = i; push(c + left(X, Y), j);
            }
        }
        return null;
    }
    // Your feet, which nobody walks into
    var yours = SC.underfoot;
    // Somewhere to stand near a spot: free, not in anyone's way, and not already spoken for
    function stand(m, n, x, y) {
        var g = gridOf(m), W = m.W, keep = [m.spawn].concat(m.props.filter(function (p) { return p.kind === 'way' || p.kind === 'passage'; }).map(function (p) { return { x: p.x + (p.footprint[0] >> 1), y: p.y + 1 }; })).concat(m.id !== 'earth' ? [] : SC.data.cats.filter(function (c) { return c.way === 'lump'; }).map(function (c) { return { x: c.home[0], y: c.home[1] }; }));      // (or on top of Molly)
        for (var r = 0; r < 9; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; var X = x + dx, Y = y + dy, room = 0; if (X < 1 || Y < 1 || X >= W - 1 || Y >= m.H - 1 || !g[X + Y * W] || yours(X, Y)) continue;
            for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) if (g[X + a + (Y + b) * W]) room++;
            if (room < 6 || keep.some(function (k) { return Math.abs(k.x - X) < 2 && Math.abs(k.y - Y) < 2; }) || m.npcs.some(function (o) { var q = o.life && o.life.spot || o; return o !== n && q.x === X && q.y === Y; })) continue;
            return { x: X, y: Y };
        }
        return null;
    }
    function put(n, x, y) { n.x = n.fx = x; n.y = n.fy = y; }
    function hide(n) { n.life.show = 0; n.life.spot = null; n.moving = false; put(n, NOWHERE, NOWHERE); }
    function move(n, map) { ['earth', 'pub'].forEach(function (id) { var l = SC.MAPS[id].npcs, i = l.indexOf(n); if (id === map ? i < 0 : i >= 0) { if (id === map) l.push(n); else l.splice(i, 1); } }); }
    function spotFor(m, n) {
        var L = n.life;
        if (m.id === 'pub') { for (var i = 0; i < PUB_SPOTS.length; i++) { var q = PUB_SPOTS[i], s = { x: q[0], y: q[1] }; if (gridOf(m)[q[0] + q[1] * m.W] && !yours(q[0], q[1]) && !m.npcs.some(function (o) { var w = o.life && o.life.spot || o; return o !== n && w.x === s.x && w.y === s.y; })) return s; } return stand(m, n, 8, 5); }
        return L.goal.inside || (L.goal.exact && !yours(L.goal.x, L.goal.y)) ? { x: L.goal.x, y: L.goal.y } : stand(m, n, L.goal.x, L.goal.y);
    }

    // You've just come in: everybody is wherever they'd got to
    function appear(m) {
        shown = m.id; folk.forEach(function (n) { n.life.spot = null; n.life.path = null; n.life.chat = null; });
        folk.forEach(function (n) {
            var L = n.life; if (!L.there) { if (m.id === 'pub') L.eta = S.time + (n.x < 0 ? 4 : Math.hypot(L.goal.x - n.x, L.goal.y - n.y) / 3.2); else arrive(n, S.time); } hide(n); move(n, m.id === 'pub' && inPub(n) ? 'pub' : 'earth');
            if (m.id === 'pub' ? !inPub(n) : L.goal.inside) return;
            var s = spotFor(m, n); if (!s) return; put(n, s.x, s.y); L.spot = s; L.show = 1; n.dir = 'down';
        });
    }

    // One frame of somebody's walk. In the valley they come out of one door and go in at another; in the pub, it's the one door
    function walk(n, m, dt) {
        var L = n.life, pub = m.id === 'pub', here = pub ? inPub(n) || n.x >= 0 : true, now = S.time; if (!here) { if (!L.there && now >= L.eta) arrive(n, now); if (!inPub(n)) return; }
        if (n.x < 0) {
            // Indoors. Time to come out? (or, in the pub, to come in)
            if (pub ? !inPub(n) : L.there && (L.goal.inside || !L.spot)) { if (!pub && L.there && !L.goal.inside) { L.there = false; L.asked = false; } else return; }
            var d = pub ? { x: PUB_DOOR[0], y: PUB_DOOR[1] } : doorOf(n); if (yours(d.x, d.y)) return;
            if (pub) move(n, 'pub'); put(n, d.x, d.y); L.show = 0; L.asked = false; L.path = null; L.coming = pub;
        }
        var leaving = pub && !inPub(n), going = leaving || L.coming || (!pub && !L.there);
        if (going && L.show < 1 && !L.leaving) L.show = Math.min(1, L.show + dt * 3);
        if (going && !L.path && !L.asked && wait <= 0) {
            var to = leaving ? { x: PUB_DOOR[0], y: PUB_DOOR[1] } : spotFor(m, n); wait = 0.12; L.asked = true; L.spot = to && { x: to.x, y: to.y };
            L.path = to && route(m, n.x, n.y, to.x, to.y, L.dodge ? yours : null); L.dodge = false; if (!L.path) { L.asked = false; L.stuck = (L.stuck || 0) + 1; if (L.stuck > 3) { L.stuck = 0; L.coming = false; if (pub) { hide(n); move(n, 'earth'); } else { L.goal = { x: n.x, y: n.y }; L.what = 'stroll'; L.hours = 0.2; arrive(n, now); } } return; } L.stuck = 0;
        }
        // Stop for a word: with each other, or because you've put your hand up
        var held = L.chat || (rt.pathTarget && rt.pathTarget.npc === n), dx = n.x - n.fx, dy = n.y - n.fy, d2 = Math.hypot(dx, dy), step = dt * (L.what === 'stroll' ? 2.3 : 3.2);
        if (d2 > step) { n.fx += dx / d2 * step; n.fy += dy / d2 * step; n.moving = true; return; }
        n.fx = n.x; n.fy = n.y; n.moving = false;
        if (L.chat) { var o = L.chat.who; if (o.x >= 0 && o.fx !== undefined) { var ax = o.fx - n.fx, ay = o.fy - n.fy; n.dir = Math.abs(ax) >= Math.abs(ay) ? (ax < 0 ? 'left' : 'right') : ay < 0 ? 'up' : 'down'; } }
        if (held || !L.path) return;
        if (!L.path.length) {
            L.path = null;
            if (pub) { if (leaving) { L.leaving = true; } else { L.coming = false; n.dir = Math.random() < 0.5 ? 'down' : 'left'; } }
            else if (L.goal.inside) L.leaving = true; else { arrive(n, now); n.dir = 'down'; }
            return;
        }
        var t = L.path[0]; if (yours(t.x, t.y)) { L.held = (L.held || 0) + dt; if (L.held > 0.8) { L.held = 0; L.path = null; L.asked = false; L.dodge = true; } return; }
        L.held = 0; L.path.shift(); n.dir = Math.abs(t.x - n.x) >= Math.abs(t.y - n.y) ? (t.x > n.x ? 'right' : 'left') : t.y > n.y ? 'down' : 'up'; n.x = t.x; n.y = t.y; n.moving = true;
    }
    function doorOf(n) { return n.life.door || place(n.life.P.home); }

    /* ---------- Iris, who has a site to run ---------- */

    // She waits for you by the company sign. After that she does her rounds: everything you've built, whatever has
    // stopped first, then whatever she hasn't looked at for longest, with a look round the yard in between
    var iris = null, seenAt = {}, YARD = [[169, 96], [158, 92], [165, 97], [180, 95], [150, 93]];
    function rounds(m, dt) {
        if (!iris) { iris = SC.MAPS.earth.npcs.filter(function (n) { return n.id === 'ada'; })[0]; iris.life = { P: {}, show: 1, there: true, until: 0, goal: null, what: 'rounds' }; }
        var L = iris.life, now = S.time, gate = m.start && !S.flags.talked && S.quest === 0;
        if (gate) { if (iris.x !== m.start.iris[0] || iris.y !== m.start.iris[1]) { put(iris, m.start.iris[0], m.start.iris[1]); iris.dir = 'down'; } iris.moving = false; L.path = null; L.there = true; L.goal = null; L.until = now + 3; return; }
        // Something's been built on her spot, or she's been away: she's beside it, clipboard up
        var e = SC.entityAt(iris.x, iris.y); if (!L.path && e && e.npc !== iris) { var s = stand(m, iris, iris.x, iris.y); if (s) put(iris, s.x, s.y); }
        if (L.until > now + 60) L.until = now;
        if (L.there && now >= L.until) {
            var best = null, most = -1; S.buildings.earth.forEach(function (b) {
                var st = rt.status.get(b), k = b.x + ',' + b.y, q = Math.min(300, now - (seenAt[k] === undefined ? now - 300 : seenAt[k])) + (st && st !== 'ok' && st !== 'idle' ? 120 : 0) - Math.hypot(b.x - iris.x, b.y - iris.y) * 2 + Math.random() * 40; if (q > most) { most = q; best = b; } });
            var y = YARD[Math.floor(Math.random() * YARD.length)]; if (!best || Math.random() < 0.2) best = null;
            if (SC.sideBusy(iris)) { best = null; y = YARD[0]; }      // (you've something for her: she's in the yard)
            L.look = best; L.goal = best ? { x: best.x, y: best.y + 1 } : { x: y[0], y: y[1] }; L.there = false; L.asked = false; L.path = null; L.hours = best ? 0.5 : 0.7;
        }
        walk(iris, m, dt);
        if (L.there && L.look) { seenAt[L.look.x + ',' + L.look.y] = now; if (!iris.moving) { var dx = L.look.x - iris.x, dy = L.look.y - iris.y; iris.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; } }
    }

    SC.tickLives = function (dt) {
        var m = SC.map(), see = S.map === 'earth' || S.map === 'pub'; if (SC.inPrologue() || (!see && !folk)) return;
        if (!folk) start();
        S.bonds = S.bonds || {};      // (who's friends with whom: older saves haven't any)
        if (Math.abs(S.time - reckoned) > DAY / 2) { var t0 = Math.max(reckoned, S.time - DAY); if (S.time < reckoned) t0 = S.time - DAY; for (var t = t0; t < S.time; t += 1) think(t, 1, true); shown = null; }      // (you've been gone a while)
        reckoned = S.time;
        if (see && shown !== S.map) appear(m); else if (!see) shown = null;
        if (see && SC.dialogue.open) return;
        think(S.time, dt, !see); if (!see) return;
        wait -= dt; if (m.id === 'earth') rounds(m, dt);
        folk.forEach(function (n) {
            var L = n.life; walk(n, m, dt);
            // In at the door
            if (L.leaving) { L.show -= dt * 3; if (L.show <= 0) { L.leaving = false; if (m.id === 'pub') { hide(n); move(n, 'earth'); L.door = doors[PUB]; } else { hide(n); L.door = L.goal; arrive(n, S.time); } } }
        });
    };

    /* ---------- What you notice ---------- */

    // What they're up to, for under their name when you talk to them
    SC.doing = function (n) {
        var L = n.life; if (!L) return ''; var P = L.P, going = !L.there;
        if (n === iris) { if (!L.look || S.buildings.earth.indexOf(L.look) < 0) return ''; var st = rt.status.get(L.look); return (going ? 'on the way to inspect the ' : st && st !== 'ok' && st !== 'idle' ? 'frowning at the ' : 'inspecting the ') + SC.tier(L.look).name; }
        return L.what === 'work' ? (going ? 'on the way to work' : P.job) : L.what === 'sleep' ? 'off to bed' : L.what === 'home' ? 'heading home' : L.what === 'eat' ? 'after something to eat' : L.what === 'pub' ? (going ? 'off to the pub' : 'having a drink') : L.what === 'see' ? 'looking for ' + L.goal.who : 'out for a stroll';
    };
    // The picture over their head, if any
    SC.mood = function (n) { var L = n.life; return !L || n === iris ? null : L.chat ? (bond(n, L.chat.who.id) > 0.75 ? 'moodHeart' : 'moodChat') : L.what === 'sleep' && L.tired > 0.8 && !L.there ? 'moodTired' : (n.id === 'folk65_49' && L.there && L.what === 'work') ? 'moodTune' : null; };
    // After dark they've something else to say, once a night
    SC.nightLine = function (n) {
        var L = n.life; if (!L || !L.P.night || waiting(n)) return null; var h = SC.hour(), day = Math.floor((S.time + DAY / 2) / DAY);
        if (!(inPub(n) || within(h, 20, 5)) || L.told === day) return null; L.told = day; return L.P.night;
    };
    function living(house) { return folk && house && folk.filter(function (n) { return n.life.P.home === house; }); }
    // Is there a light on? Only if somebody's in and awake
    SC.lightOn = function (p) {
        if (!folk || S.map !== 'earth' || !p.tall || !p.name || p.name === PUB) return true; var who = living(p.name);
        return !who.length || who.some(function (n) { return n.life.there && n.life.goal.inside === p.name && n.life.what !== 'sleep'; });
    };
    // Knocking. Whoever's in and awake comes to the door; anyone you need gets out of bed for you
    var SNORES = ['You knock. Upstairs, somebody turns over and tells a dream to mind its own business.', 'You knock, quietly. The house is asleep. So is everybody in it.', 'You knock. A long, slow snore answers. It sounds like a "no".', 'You knock. Nothing. There\'s a pair of slippers by the door, and they\'re not expecting anyone.'];
    SC.knock = function (p) {
        var who = living(p.name); if (!who || !who.length) return null; var home = who.filter(function (n) { return n.life.there && n.life.goal.inside === p.name; });
        var up = home.filter(function (n) { return n.life.what !== 'sleep' || n.trades || n.quests; })[0];
        return up ? { npc: up } : home.length ? { say: SNORES[(p.x + p.y) % SNORES.length] } : null;
    };
    SC.folk = function () { return folk || []; };
}(SC));
