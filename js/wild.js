/*
 * On the way: things that turn up as you walk (data/wild.js), the bit of skill it takes to get hold of them, what
 * they're worth, and the kit that gets you better ones.
 *
 *   rt.wild              what's about on this map just now. Not saved: it's only passing through
 *   SC.touchWild(w)      have a go at it
 *   SC.startSkill(o)     a mark sweeps along a bar; press (or tap) while it's in the bright part. o: { x, y, need: how many
 *                        times, wide: 0 to 1, speed: sweeps a second, patient: a miss costs nothing, done(perfect), miss() }
 *   S.finds, S.coins     what's in your bag. S.meta.kit { net, spade, boots } and S.meta.book go from life to life
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, D = SC.data.wild, KIT = SC.data.kit, T = SC.TILE, MOST = 5;
    rt.wild = [];

    /* ---------- What you have ---------- */

    SC.kit = function (k) { return SC.kept('kit')[k] || 0; };
    SC.kitPace = function () { var b = KIT.boots.steps[SC.kit('boots')]; return b ? b.walkSpeed : 1; };
    SC.coins = function () { return S.coins || 0; };
    SC.priceTag = function (n) { return '<span class="' + (SC.coins() < n ? 'short' : '') + '">' + n + ' coin' + (n === 1 ? '' : 's') + '</span>'; };
    function float(x, y, text, color) { rt.floaters.push({ x: x, y: y, t: 0, text: text, color: color || '#ffe08a' }); }
    function pay(n, x, y) { S.coins = SC.coins() + n; if (x !== undefined) float(x, y, '+' + n + ' coin' + (n === 1 ? '' : 's')); }

    // The box by the door: Gus's old net, and his notebook
    SC.giveBox = function (quiet) {
        var k = SC.kept('kit'); if (!k.net) k.net = 1;
        if (!SC.kept('book').got) { SC.kept('book').got = true; if (!quiet) SC.toast('A net, and Gus\'s notebook ' + SC.bookAt()); }
        SC.readBack(); SC.ui.dirtyQuest = true;
    };

    /* ---------- What turns up ---------- */

    function hourFits(d) { if (!d.hours) return true; var h = SC.hour(), a = d.hours[0], b = d.hours[1]; return a <= b ? h >= a && h < b : h >= a || h < b; }
    // What sort of place is this?
    function ground(x, y) {
        var t = SC.tileAt(x, y), m = SC.map(), out = []; if (S.map === 'moon') return t === 10 || t === 3 ? ['dust'] : out;
        if (t === 2) out.push('sand'); if (t === 3 || t === 12) out.push('road'); if (t === 0) out.push('grass'); if (!out.length) return out;
        for (var dy = -3; dy <= 3; dy++) for (var dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) < 3 && Math.abs(dy) < 3 && SC.tileAt(x + dx, y + dy) === 1 && out.indexOf('water') < 0) out.push('water');
            if (t === 0 && out.indexOf('wood') < 0) { var e = SC.entityAt(x + dx, y + dy); if (e && e.kind === 'node' && m.nodes[e.i].type === 'tree') out.push('wood'); }
        }
        return out;
    }
    function tool(d) { return d.how === 'dig' ? SC.kit('spade') : d.how === 'mend' ? 9 : SC.kit('net'); }
    // Somewhere on your way, out of sight if it can be, that you can walk to
    function turnUp(near) {
        var p = SC.playerTile(), face = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[S.player.dir] || 0;
        for (var tries = 0; tries < 12; tries++) {
            var a = face + (Math.random() - 0.5) * (tries < 8 ? 2 : 6.3), r = (near ? 5 : 9) + Math.random() * 6, x = Math.round(p.x + Math.cos(a) * r), y = Math.round(p.y + Math.sin(a) * r), g = ground(x, y);
            if (!g.length || SC.blocked(x, y) || rt.wild.some(function (w) { return Math.hypot(w.x - x, w.y - y) < 4; })) continue;
            // Now and then it's something you haven't the kit for yet, so you know it's there to be had
            var list = [], all = 0; Object.keys(D).forEach(function (k) {
                var d = D[k]; if (d.on !== S.map || d.how === 'grow' || !hourFits(d) || (d.keep && (known(k) || S.finds[k])) || d.needs > tool(d) + 1) return;
                if (d.how === 'dig' ? g.indexOf('road') >= 0 : !d.where.some(function (q) { return g.indexOf(q) >= 0; })) return;
                var n = d.often * (d.needs > tool(d) ? 0.3 : 1) * (known(k) ? 1 : 1.6); list.push([k, n]); all += n;
            });
            if (!list.length) continue; var q = Math.random() * all, i = 0; while ((q -= list[i][1]) > 0 && i < list.length - 1) i++;
            if (!SC.findPath(p.x, p.y, function (X, Y) { return X === x && Y === y; })) continue;
            return SC.addWild(list[i][0], x, y);
        }
        return null;
    }
    SC.addWild = function (k, x, y) {
        var w = { k: k, x: x, y: y, fx: x, fy: y, hx: x, hy: y, t: Math.random() * 9, wait: Math.random() * 2, z: 0, age: 0, missed: 0, turns: Math.random() < 0.5 }; rt.wild.push(w); return w;
    };
    function known(k) { return !!(SC.kept('book').wild || {})[k]; }
    function gone(w) { var i = rt.wild.indexOf(w); if (i >= 0) rt.wild.splice(i, 1); if (rt.pathTarget && rt.pathTarget.w === w) rt.path = rt.pathTarget = null; }

    var was = null, walked = 0, at = null;
    SC.tickWild = function (dt) {
        SC.tickSkill(dt); SC.tickRobin();
        if (SC.inPrologue() || S.flags.inBed) return;
        // (a game from before there was a box by the door)
        if (S.quest >= 2 && !SC.dialogue.open && !(SC.kit('net') && SC.kept('book').got)) SC.giveBox();
        if (at !== S.map) { at = S.map; rt.wild = []; was = null; walked = 0; rt.skill = null; if (SC.kit('net') && open(S.map)) for (var i = 0; i < 3; i++) turnUp(true); }
        if (!open(S.map) || SC.flight) return;
        // It's walking that brings them: standing about brings nothing
        var p = S.player; if (was) { var d = Math.hypot(p.x - was.x, p.y - was.y) / T; if (d < 3) walked += d; } was = { x: p.x, y: p.y };
        if (walked > 7) { walked = 0; if (SC.kit('net') && rt.wild.length < MOST) turnUp(); }
        if (SC.dialogue.open || rt.panelOpen) return;
        rt.wild.slice().forEach(function (w) { live(w, dt); });
    };
    function open(id) { return id === 'earth' || id === 'moon'; }
    function live(w, dt) {
        var d = D[w.k], far = Math.hypot(w.fx - S.player.x / T, w.fy - S.player.y / T); w.t += dt; w.age += dt;
        if (far > 26 || (w.age > 120 && far > 12) || SC.blocked(w.x, w.y) || (w.off && far > 9)) { gone(w); return; }
        if (!d.move) return;
        // It keeps still while you're having a go at it, or on your way over
        if ((rt.skill && rt.skill.w === w) || (rt.pathTarget && rt.pathTarget.w === w)) { w.moving = false; w.z = d.move === 'fly' ? 0.45 + Math.sin(w.t * 5) * 0.06 : 0; return; }
        var dx = w.x - w.fx, dy = w.y - w.fy, n = Math.hypot(dx, dy), v = (w.fast ? 7 : d.move === 'fly' ? 1.5 : d.move === 'hop' ? 3 : 1.1) * dt;
        w.moving = n > 0.02; if (w.moving) { w.left = Math.abs(dx) > 0.02 ? dx < 0 : w.left; if (n < v) { w.fx = w.x; w.fy = w.y; w.fast = false; } else { w.fx += dx / n * v; w.fy += dy / n * v; } }
        w.z = d.move === 'fly' ? 0.5 + Math.sin(w.t * 3.1) * 0.16 : d.move === 'hop' && w.moving ? Math.abs(Math.sin(w.t * 8)) * 0.4 : 0;
        if (w.moving || SC.reducedMotion || (w.wait -= dt) > 0) return; w.wait = 0.6 + Math.random() * (d.move === 'fly' ? 1.4 : 3);
        for (var i = 0; i < 5; i++) { var x = w.hx + Math.round(Math.random() * 4 - 2), y = w.hy + Math.round(Math.random() * 4 - 2); if (!SC.blocked(x, y) && Math.abs(x - w.x) < 3 && Math.abs(y - w.y) < 3) { w.x = x; w.y = y; break; } }
    }
    // Off it goes, a few tiles further from you
    function bolt(w) {
        var px = S.player.x / T - 0.5, py = S.player.y / T - 0.5, best = null, most = 0; for (var i = 0; i < 14; i++) { var a = Math.random() * 6.3, x = Math.round(w.x + Math.cos(a) * 5), y = Math.round(w.y + Math.sin(a) * 5), q = Math.hypot(x - px, y - py); if (q > most && !SC.blocked(x, y)) { most = q; best = [x, y]; } }
        if (best) { w.x = w.hx = best[0]; w.y = w.hy = best[1]; w.fast = true; w.wait = 3; }
    }

    /* ---------- Having a go ---------- */

    SC.wildLabel = function (w) { return { catch: 'Catch', dig: 'Dig', mend: 'Put right' }[D[w.k].how]; };
    SC.wildIcon = function (w) { return { catch: 'net', dig: 'spade', mend: 'mend' }[D[w.k].how]; };
    SC.touchWild = function (w) {
        var d = D[w.k], have = tool(d), x = (w.fx + 0.5) * T, y = (w.fy + 0.2) * T; if (rt.wild.indexOf(w) < 0 || rt.skill) return;
        if (Math.hypot(w.fx + 0.5 - S.player.x / T, w.fy + 0.5 - S.player.y / T) > 2.4) return;
        if (d.needs > have) {
            if (d.how === 'dig') return SC.say('You', [have ? 'There\'s something down there, but the trowel won\'t reach it. You\'d want a proper spade.' : 'Somebody\'s buried something here, a while ago. You\'d want a trowel. Bram would know about trowels.'], null, 'player');
            float(x, y - 14, have > 1 ? 'Too quick, even for this net' : 'Too quick for this net', '#ff9a8a'); bolt(w); if (++w.missed > 1) w.off = true; return;
        }
        var spare = d.needs ? Math.min(2, have - d.needs) : 0, hits = d.how === 'catch' ? 1 : 3;
        SC.startSkill({ w: w, x: x, y: y, need: hits, wide: (d.how === 'catch' ? 0.24 : 0.3) + spare * 0.07, speed: 0.85 + (d.needs || 1) * 0.13, patient: d.how !== 'catch',
            miss: function () { rt.roll = 0; float(x, y - 14, w.missed ? 'It\'s had enough of you' : 'Missed!', '#ff9a8a'); bolt(w); if (++w.missed > 1) w.off = true; }, done: function (perfect) { got(w, d, perfect, x, y); } });
    };
    function got(w, d, perfect, x, y) {
        gone(w); rt.roll = (rt.roll || 0) + 1; var first = !known(w.k), book = SC.kept('book'); (book.wild = book.wild || {})[w.k] = (book.wild[w.k] || 0) + 1;
        if (d.how === 'mend') { pay(d.tip, x, y - 12); rt.floaters.push({ x: x, y: y, t: 0, wild: d === D.hive ? 'hive' : 'beacon' }); if (first) SC.toast(d.done + '.'); }
        else { S.finds[w.k] = (S.finds[w.k] || 0) + 1; float(x, y - 12, d.name + (first ? ': new!' : '')); }
        // A clean catch, and a run of them, are worth a coin or two on the spot
        var extra = (perfect ? 2 : 0) + (rt.roll >= 3 ? Math.min(4, rt.roll - 2) : 0); if (extra) { pay(extra); setTimeout(function () { float(x, y + 4, (perfect ? 'Perfect! ' : 'On a roll! ') + '+' + extra); }, 350); }
        SC.addXp(d.xp + (first ? 8 : 0)); if (first) { book.fresh = true; SC.toast('Gus wrote something about ' + (d.how === 'mend' ? 'these' : 'this one') + ' ' + SC.bookAt()); }
        SC.soundCall(perfect ? 'glass' : 'clunk', 0.8); SC.checkQuest();
    }

    /* ---------- The bit of skill ---------- */

    SC.startSkill = function (o) {
        o.pos = 0; o.dir = 1; o.hits = 0; o.flash = 0; o.best = 0; o.age = 0; aim(o); rt.skill = o; rt.path = rt.pathTarget = rt.follow = rt.action = null; Object.keys(rt.keys).forEach(function (k) { rt.keys[k] = false; });
    };
    // The bright part moves each time, and gets a little narrower
    function aim(o) { o.w0 = o.wide * (1 - o.hits * 0.16); o.mid = o.need === 1 ? 0.5 + (Math.random() - 0.5) * 0.3 : 0.2 + Math.random() * 0.6; o.mid = Math.max(o.w0 / 2 + 0.02, Math.min(0.98 - o.w0 / 2, o.mid)); }
    SC.tickSkill = function (dt) {
        var o = rt.skill; if (!o) return; if (SC.dialogue.open || rt.panelOpen || SC.flight) { rt.skill = null; return; }
        o.age += dt; o.flash = Math.max(0, o.flash - dt); if (o.over) { if (o.flash <= 0) { rt.skill = null; if (o.over === 'done') o.done(o.best === o.need); else if (o.miss) o.miss(); } return; }
        o.pos += o.dir * o.speed * (SC.reducedMotion ? 0.6 : 1) * dt; if (o.pos > 1) { o.pos = 2 - o.pos; o.dir = -1; } if (o.pos < 0) { o.pos = -o.pos; o.dir = 1; }
        // Walk away from it, if you'd rather
        var k = rt.keys; if (k.ArrowUp || k.ArrowDown || k.ArrowLeft || k.ArrowRight || k.KeyW || k.KeyA || k.KeyS || k.KeyD) rt.skill = null;
    };
    SC.pressSkill = function () {
        var o = rt.skill; if (!o || o.over || o.age < 0.15) return; var off = Math.abs(o.pos - o.mid);
        if (off <= o.w0 / 2 + 0.015) { o.hits++; if (off < o.w0 * 0.2) { o.best++; o.star = true; } else o.star = false; o.flash = 0.22; o.good = true; if (o.hits >= o.need) o.over = 'done'; else { SC.soundCall('clunk', 0.5); aim(o); } }
        else { o.flash = 0.22; o.good = false; if (!o.patient) o.over = 'miss'; }
    };

    /* ---------- What it's worth ---------- */

    // Mo buys anything. She'd rather not say why
    SC.sellRows = function (npc) {
        if (npc.id !== 'mo' || !SC.kit('net')) return []; var rows = [{ heading: 'What\'s in your bag' }], have = Object.keys(S.finds).filter(function (k) { return S.finds[k] > 0 && D[k] && !D[k].keep; });
        rows.push({ live: function () { return 'You have <b>' + SC.coins() + '</b> coin' + (SC.coins() === 1 ? '' : 's') + '.' + (have.length ? '' : ' Mo buys whatever you catch or dig up on the way.'); } });
        function sell(list) { var n = 0; list.forEach(function (k) { n += S.finds[k] * D[k].coins; S.finds[k] = 0; }); pay(n); SC.soundCall('glass', 0.7); SC.toast('Sold for ' + n + ' coins'); SC.openTrades(npc); }
        have.forEach(function (k) { rows.push({ title: S.finds[k] + ' × ' + D[k].name, html: D[k].coins + ' coins each', button: { label: 'Sell', run: function () { sell([k]); } } }); });
        if (have.length > 1) rows.push({ title: 'The lot', html: have.reduce(function (n, k) { return n + S.finds[k] * D[k].coins; }, 0) + ' coins', button: { label: 'Sell all', primary: true, run: function () { sell(have); } } });
        return rows;
    };
    // The next step up of anything this person makes
    SC.kitRows = function (npc) {
        if (!SC.kit('net') || S.quest < 2) return []; var rows = [];
        Object.keys(KIT).forEach(function (k) {
            var next = KIT[k].steps[SC.kit(k) + 1]; if (!next || next.who !== npc.id) return;
            rows.push({ title: next.name, live: function () { return next.desc + '<br>' + SC.priceTag(next.coins); }, button: { label: 'Buy', enabled: function () { return SC.coins() >= next.coins; }, run: function () {
                if (SC.coins() < next.coins) return; S.coins -= next.coins; SC.kept('kit')[k] = SC.kit(k) + 1; SC.addXp(6); SC.soundCall('glass', 0.8); SC.toast(next.name + ': yours'); SC.openTrades(npc); } } });
        });
        return rows.length ? [{ heading: 'Kit' }].concat(npc.id === 'mo' ? [] : [{ live: function () { return 'You have <b>' + SC.coins() + '</b> coin' + (SC.coins() === 1 ? '' : 's') + '.'; } }], rows) : [];
    };
}(SC));
