/*
 * Errands on the main path (data/errands.js): what the village makes, lends or stamps for you before you can build
 * the next thing, L-7's posting on the Moon, and the crowd at the first launch.
 *
 *   SC.errandDone(id)    SC.errandTalk(npc): true if that was what you'd come for    SC.errandSpots(): where to go, for the map
 *   SC.begin(id, lines)  Iris sends you on an errand. If they know you from another life, it's already here
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, E = SC.data.errands, P = SC.data.posting, F = SC.data.FOREMAN;
    var BY = {}; Object.keys(E).forEach(function (id) { BY[E[id].gives] = id; });

    /* ---------- What you've proved in other lives ---------- */

    // Things kept from one life to the next. (Older saves haven't got them)
    SC.kept = function (what) { return S.meta[what] || (S.meta[what] = {}); };
    SC.provedBefore = function (id) { return !!SC.kept('proved')[id]; };
    // Called as you start again: what this life has to pass on
    SC.passOn = function () {
        var p = SC.kept('proved'); Object.keys(E).forEach(function (id) { if (SC.errandDone(id)) p[id] = 1; }); if (S.flags.l7home) p.l7 = 1;
        var k = SC.kept('studied'); S.research.forEach(function (id) { k[id] = 1; });
        SC.kept('kit').net = SC.kit('net');
    };
    // Research you've done in another life comes back to you: half the price
    SC.researchCost = function (id) {
        var c = SC.data.research[id].cost, out = {}; if (!SC.kept('studied')[id]) return c;
        Object.keys(c).forEach(function (r) { out[r] = Math.ceil(c[r] / 2); }); return out;
    };

    /* ---------- The four trips to town ---------- */

    SC.errandDone = function (id) { var t = E[id].gives; return !!S.flags['errand_' + id] || S.unlocked.indexOf(t) >= 0 || SC.buildingCount(t) > 0 || S.quest > E[id].quest; };
    function on(id) { return !SC.inPrologue() && S.quest === E[id].quest && !SC.errandDone(id); }
    // A building that's waiting on an errand stays out of the Build menu
    SC.heldBack = function (type) { var id = BY[type]; return !!id && !S.flags['errand_' + id] && S.quest <= E[id].quest; };
    function finish(id) {
        S.flags['errand_' + id] = true; var X = E[id]; if (!X.after || SC.researched(X.after)) SC.unlock(X.gives);
        SC.toast(X.got + '!'); if (X.page) SC.note(X.page); SC.addXp(10); SC.ui.dirtyQuest = true; SC.checkQuest();
    }
    SC.begin = function (id, before, ask) {
        if (SC.errandDone(id)) return SC.say(F, before);
        if (!SC.provedBefore(id)) return SC.say(F, before.concat(ask));
        SC.say(F, before.concat(E[id].sent), function () { finish(id); });
    };
    function current(npc) { return Object.keys(E).filter(function (id) { return E[id].who === npc.id && on(id); })[0]; }
    SC.errandBusy = function (npc) { return !!current(npc) || (npc.id === 'l7' && S.flags.l7tape && !S.flags.l7home); };

    // Something you've caught, to show Class 3: the cheapest one you have
    function specimen() { return Object.keys(S.finds || {}).filter(function (k) { return S.finds[k] > 0 && SC.data.wild[k].how === 'catch'; }).sort(function (a, b) { return SC.data.wild[a].coins - SC.data.wild[b].coins; })[0]; }
    function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    SC.errandTalk = function (npc) {
        if (npc.id === 'l7') return moon(npc);
        var late = npc.id === 'pemberton' && !S.flags.errand_permit && SC.errandDone('permit') && !SC.provedBefore('permit');
        if (late) { S.flags.errand_permit = true; SC.say(npc.name, E.permit.late, function () { SC.note('form12'); }, npc.look); return true; }
        var id = current(npc), X = E[id]; if (!id) return false;
        var asked = S.flags['asked_' + id], k = X.needs && specimen();
        if (X.coins) {
            if (asked) { SC.openTrades(npc); return true; }
            S.flags['asked_' + id] = true; SC.say(npc.name, X.ask, function () { SC.openTrades(npc); }, npc.look); return true;
        }
        if (X.needs && !k) { S.flags['asked_' + id] = true; SC.say(npc.name, asked ? [X.reminder] : X.ask, null, npc.look); return true; }
        var lines = (X.needs && !asked ? X.ask : []).concat(X.talk).map(function (l) { return typeof l === 'string' && k ? l.replace('{A}', capital(SC.data.wild[k].a)) : l; });
        SC.say(npc.name, lines, function () { if (S.flags['errand_' + id]) return; if (k) S.finds[k]--; finish(id); }, npc.look);
        return true;
    };
    // Mo's shelves, in with the rest of the shop
    SC.errandRows = function (npc) {
        var id = current(npc), X = E[id]; if (!id || !X.coins) return [];
        return [{ heading: 'What you came for' }, { title: X.got, live: function () { return SC.priceTag(X.coins); }, button: { label: 'Buy', primary: true, enabled: function () { return SC.coins() >= X.coins; }, run: function () {
            if (SC.coins() < X.coins) return; S.coins -= X.coins; SC.closePanel(); SC.say(npc.name, X.talk, function () { finish(id); }, npc.look); } } }];
    };

    /* ---------- L-7's fortnight ---------- */

    function moon(npc) {
        if (!S.flags.met_l7) {
            if (!SC.provedBefore('l7')) return false;
            ['met_l7', 'l7orders', 'l7tape', 'l7home'].forEach(function (k) { S.flags[k] = true; }); SC.unlock('excavator'); SC.addXp(20);
            SC.say(npc.name, P.again, function () { SC.note('l7home'); SC.checkQuest(); }, npc.look); return true;
        }
        if (!S.flags.l7tape || S.flags.l7home) return false;
        S.flags.l7home = true;
        SC.say(npc.name, P.home, function () { if (!SC.buildingCount('excavator')) SC.unlock('excavator'); SC.addXp(40); SC.openPage('moon'); SC.note('l7home'); SC.toast('Plans for a Lunarite Excavator!'); SC.ui.dirtyQuest = true; SC.checkQuest(); }, npc.look);
        return true;
    }
    // What's in the cabinet, and at the foot of the dish
    SC.errandProp = function (p) {
        if (p.id === 'initials' && S.flags.l7home && !S.flags.told) { S.flags.told = true; SC.say(p.name, SC.data.tellHer, function () { SC.addXp(20); SC.note('initials'); }, 'player'); return true; }
        if (S.map !== 'moon' || !S.flags.met_l7 || S.flags.l7home) return false;
        if (p.id === 'cabinets' && !S.flags.l7orders) { SC.say('You', P.orders, function () { S.flags.l7orders = true; SC.addXp(10); SC.ui.dirtyQuest = true; }, 'player'); return true; }
        if (p.id === 'bigDish' && S.flags.l7orders && !S.flags.l7tape) {
            SC.say('You', S.flags.l7dish ? [P.dish[2]] : P.dish, function () {
                S.flags.l7dish = true;
                SC.startSkill({ x: (p.x + 1) * SC.TILE, y: (p.y - 1.4) * SC.TILE, need: 3, wide: 0.3, speed: 0.75, patient: true, done: function () { SC.say('You', P.tape, function () { S.flags.l7tape = true; SC.addXp(25); SC.ui.dirtyQuest = true; }, 'player'); } });
            }, 'player'); return true;
        }
        return false;
    };
    // The steps you know about so far, for the quest card
    SC.postingSteps = function () {
        var f = S.flags, done = SC.buildingCount('excavator') > 0 || (S.unlocked.indexOf('excavator') >= 0), L = [['Talk to Unit L-7 on the Moon', !!f.met_l7]];
        if (f.met_l7 && !(done && !f.l7orders)) { L.push(['Read L-7\'s orders, in the filing cabinet by the survey post', !!f.l7orders]); if (f.l7orders) L.push(['Find out if Gus ever rang: the big dish, in the crater to the north-east', !!f.l7tape]); if (f.l7tape) L.push(['Take the tape to L-7', !!f.l7home]); }
        if (done) L.push(['Build a Lunarite Excavator', SC.buildingCount('excavator') > 0]);
        return L;
    };
    SC.postingOver = function () { return SC.buildingCount('excavator') > 0 && !!S.flags.met_l7; };

    // Where the main quest wants you, on this map: { x, y, npc or prop }
    SC.errandSpots = function () {
        var out = [], m = SC.map();
        if (S.map === 'earth') m.npcs.forEach(function (n) { if (current(n) && n.x >= 0) out.push({ x: n.x, y: n.y, npc: n }); });
        if (S.map === 'moon' && S.quest === 13 && !SC.buildingCount('excavator')) {
            var f = S.flags, want = !f.met_l7 || (f.l7tape && !f.l7home) ? 'l7' : S.unlocked.indexOf('excavator') >= 0 ? null : !f.l7orders ? 'cabinets' : !f.l7tape ? 'bigDish' : null;
            if (want === 'l7') m.npcs.forEach(function (n) { if (n.id === 'l7' && n.x >= 0) out.push({ x: n.x, y: n.y, npc: n }); });
            else if (want) m.props.forEach(function (p) { if (p.id === want) out.push({ x: p.x + (p.footprint[0] - 1) / 2, y: p.y, prop: p }); });
        }
        return out;
    };

    /* ---------- The first launch ---------- */

    // From when the rocket's together until it goes, half the village is at the launch site
    SC.crowdOut = function (n) { return !!SC.data.crowd[n.id] && S.rocket && S.quest <= 11 && (!S.flags.launched || !!SC.flight); };
    // Where each of them stands: in two rows, in front of the pad
    SC.crowdSpot = function (n) {
        var pad = S.buildings.earth.filter(function (b) { return b.type === 'pad'; })[0], i = Object.keys(SC.data.crowd).indexOf(n.id), row = i % 2, k = i >> 1;
        return pad ? { x: pad.x + (k % 2 ? 1 : -1) * (2 + (k >> 1) * 2 + row), y: pad.y + 3 + row, pitch: true } : null;
    };
    SC.crowdTalk = function (n) {
        if (!SC.crowdOut(n) || S.flags['crowd_' + n.id]) return false;
        S.flags['crowd_' + n.id] = true; SC.addXp(3); SC.say(n.name, [SC.data.crowd[n.id]], null, n.look); return true;
    };
}(SC));
