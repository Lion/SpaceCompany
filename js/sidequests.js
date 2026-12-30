/*
 * Side quests and trading (content in data/sidequests.js and data/civs.js).
 *
 * State: S.side[id] is 'active' or 'done'; S.sideData[id] holds a fetch quest's
 * item position and whether it's been picked up, or whether a message was
 * delivered. S.perks holds lasting rewards (like the better pickaxe).
 */
(function (SC) {
    'use strict';

    var S = SC.S, RES = SC.data.resources, Q = SC.data.sideQuests, TILE = SC.TILE;

    function data(id) { S.sideData[id] = S.sideData[id] || {}; return S.sideData[id]; }
    SC.sideState = function (id) { return S.side[id] || null; };
    SC.perk = function (name) { return !!S.perks[name]; };
    // The combined effect of every perk you have, e.g. harvestSpeed
    SC.perkEffect = function (key) {
        var m = 1;
        Object.keys(S.perks).forEach(function (p) { var P = SC.data.perks[p]; if (S.perks[p] && P && P[key]) m *= P[key]; });
        return m;
    };

    function available(id) {
        var q = Q[id], r = q.requires || {};
        if (S.side[id]) return false;
        if (q.after && S.side[q.after] !== 'done') return false;
        if (r.quest !== undefined && (SC.inPrologue() || S.quest < r.quest)) return false;
        if (r.flag && !S.flags[r.flag]) return false;
        if (r.visited && !S.flags['visited_' + r.visited]) return false;
        return true;
    }
    function landmarkFound(q) {
        var m = SC.MAPS[q.map], i = (m.props || []).findIndex(function (p) { return p.id === q.landmark; });
        return i >= 0 && SC.found(q.map, i);
    }
    // Can this quest be handed in right now?
    SC.sideReady = function (id) {
        var q = Q[id];
        if (S.side[id] !== 'active') return false;
        if (q.type === 'deliver') return SC.canAfford(q.cost);
        if (q.type === 'fetch') return !!data(id).got;
        if (q.type === 'find') return landmarkFound(q);
        if (q.type === 'talk') return !!data(id).told;
        if (q.type === 'chain') return (data(id).step || 0) >= q.steps.length;
        if (q.type === 'cats') return SC.data.cats.every(function (c) { return S.flags['cat_' + c.id]; });
        return false;
    };
    // The quest this person has for you now: one in progress, or the next one available
    function current(npc) {
        var ids = npc.quests || [];
        for (var i = 0; i < ids.length; i++) if (S.side[ids[i]] === 'active') return ids[i];
        for (var j = 0; j < ids.length; j++) if (available(ids[j])) return ids[j];
        return null;
    }
    // Has this person got a quest on the go, or one to offer, or are you on your way to see them about somebody else's?
    SC.sideBusy = function (npc) { return !!wantedBy(npc) || !!current(npc) || SC.errandBusy(npc) || SC.robinWaiting(npc); };
    SC.sideMarker = function (npc) {
        if (wantedBy(npc)) return 'ready';
        var id = npc.quests && current(npc);
        if (!id) return null;
        return S.side[id] === 'active' ? (SC.sideReady(id) ? 'ready' : null) : 'new';
    };
    SC.sideObjective = function (id) {
        var q = Q[id];
        if (q.type === 'deliver') return 'Bring ' + Object.keys(q.cost).map(function (r) { return Math.min(q.cost[r], Math.floor(SC.have(r))) + '/' + q.cost[r] + ' ' + RES[r].name; }).join(', ');
        if (q.type === 'fetch') return data(id).got ? 'Take ' + q.item.name + ' back' : 'Find ' + q.item.name;
        if (q.type === 'find') return landmarkFound(q) ? 'Go back and tell them' : q.reminder;
        if (q.type === 'talk') return data(id).told ? 'Go back and tell them' : q.reminder;
        if (q.type === 'chain') return SC.sideReady(id) ? 'Go back and tell them' : q.steps[data(id).step || 0].todo;
        if (q.type === 'cats') return SC.sideReady(id) ? 'Go back and tell them' : SC.data.cats.map(function (c) { return (S.flags['cat_' + c.id] ? '✓ ' : '• ') + c.name; }).join(' ');
        return q.reminder;
    };
    SC.sideActive = function () { return Object.keys(S.side).filter(function (id) { return S.side[id] === 'active' && Q[id]; }); };

    function giverOf(id) {
        var found = null;
        Object.keys(SC.MAPS).forEach(function (m) { (SC.MAPS[m].npcs || []).forEach(function (n) { if (n.quests && n.quests.indexOf(id) !== -1) found = n; }); });
        return found;
    }
    SC.sideGiver = giverOf;

    // Talking to someone with side quests (or wares)
    SC.sideTalk = function (npc) {
        var id = current(npc), q = id && Q[id];
        if (q && S.side[id] === 'active' && SC.sideReady(id)) return handIn(npc, id);
        if (q && S.side[id] === 'active' && q.type === 'duel') return duel(npc, id);
        if (q && S.side[id] === 'active' && !npc.trades && !SC.kitRows(npc).length) return SC.say(npc.name, [q.reminder], null, npc.look);
        if (q && S.side[id] !== 'active') {
            SC.rt.declined = false;
            return SC.say(npc.name, q.intro, function () {
                if (SC.rt.declined) return;      // { run: SC.decline } on a reply: maybe later
                S.side[id] = 'active';
                if (q.type === 'fetch') placeItem(id);
                SC.addXp(2);
                SC.toast('New side quest: ' + q.title);
                SC.ui.dirtyQuest = true;
                if (q.type === 'duel') duel(npc, id);
            }, npc.look);
        }
        if (npc.trades || SC.kitRows(npc).length) return openTrades(npc);
        SC.say(npc.name, [SC.chat(npc)], null, npc.look);
    };
    SC.decline = function () { SC.rt.declined = true; };
    // A battle of words: pick the best reply in each round (best). Win enough and it's done
    function duel(npc, id) {
        var q = Q[id], score = 0, lines = q.start ? q.start.slice() : [];
        q.rounds.forEach(function (R) {
            lines.push(R.line, { ask: R.replies.map(function (o, i) { return [o, R.answers[i], { run: function () { if (i === R.best) score++; } }]; }) });
        });
        SC.say(npc.name, lines, function () {
            if (score >= q.need) return handIn(npc, id);
            SC.say(npc.name, q.lose, null, npc.look);
        }, npc.look);
    }
    function handIn(npc, id) {
        var q = Q[id];
        if (q.type === 'deliver') SC.spend(q.cost);
        S.side[id] = 'done';
        var got = [];
        Object.keys(q.reward || {}).forEach(function (r) { S.seen[r] = true; var n = SC.gain(r, q.reward[r]); got.push(Math.round(n) + ' ' + RES[r].name); });
        if (q.rewardFlag) { S.perks[q.rewardFlag] = true; got.push(q.rewardText); }
        SC.addXp(q.xp || 8);
        SC.ui.dirtyResources = true; SC.ui.dirtyQuest = true;
        SC.say(npc.name, q.thanks, function () { SC.toast('Side quest complete: ' + q.title + (got.length ? ' (' + got.join(', ') + ')' : '')); }, npc.look);
    }
    function wantedBy(npc) { return SC.sideActive().filter(function (k) { var s = Q[k].type === 'chain' && Q[k].steps[data(k).step || 0]; return s && s.who === npc.id; })[0]; }
    // Delivering a message: the person it's for has something to say
    SC.sideTalkTarget = function (npc) {
        if (npc.intro && !S.flags['met_' + npc.id] && npc.id !== 'ada') return false;      // introductions first
        // An errand that goes from one person to the next
        var trip = wantedBy(npc);
        if (trip) {
            var st = Q[trip].steps[data(trip).step || 0];
            SC.say(npc.name, st.lines, function () { data(trip).step = (data(trip).step || 0) + 1; SC.ui.dirtyQuest = true; SC.toast(Q[trip].title + ': ' + SC.sideObjective(trip)); }, npc.look);
            return true;
        }
        var id = SC.sideActive().filter(function (k) { return Q[k].type === 'talk' && Q[k].target === npc.id && !data(k).told; })[0];
        if (!id) return false;
        data(id).told = true;
        SC.ui.dirtyQuest = true;
        SC.say(npc.name, Q[id].targetLines, function () { SC.toast('Message delivered. Go back to ' + (giverOf(id) || { name: 'them' }).name + '.'); }, npc.look);
        return true;
    };

    /* ---------- Lost things ---------- */

    // Somewhere out in the world, reachable on foot, well away from the landing site
    function placeItem(id) {
        var q = Q[id], m = SC.MAPS[q.item.map], d = data(id);
        if (d.item) return syncItems();
        if (q.item.at) { d.item = { x: q.item.at[0], y: q.item.at[1] }; return syncItems(); }   // it has a favourite spot
        var blocked = {}, W = m.W, H = m.H;
        m.nodes.forEach(function (n) { blocked[n.x + ',' + n.y] = true; });
        (m.props || []).forEach(function (p) { for (var x = p.x; x < p.x + p.footprint[0]; x++) blocked[x + ',' + p.y] = true; });
        var start = m.spawn, seen = new Uint8Array(W * H), queue = [start.x + start.y * W], spots = [];
        seen[queue[0]] = 1;
        while (queue.length) {
            var cur = queue.shift(), cx = cur % W, cy = (cur / W) | 0;
            var t = m.tiles[cy][cx], far = Math.hypot(cx - start.x, cy - start.y) > Math.min(W, H) * 0.3;
            if (far && (t === 0 || t === 10) && !blocked[cx + ',' + cy] && !(m.reserved || []).some(function (r) { return cx >= r[0] && cx <= r[2] && cy >= r[1] && cy <= r[3]; })) spots.push([cx, cy]);
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dv) {
                var nx = cx + dv[0], ny = cy + dv[1], ni = nx + ny * W;
                if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ni] || !SC.walkableTile(m.tiles[ny][nx]) || blocked[nx + ',' + ny]) return;
                seen[ni] = 1; queue.push(ni);
            });
        }
        var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100003;
        var spot = spots.length ? spots[h % spots.length] : [start.x + 3, start.y + 3];
        d.item = { x: spot[0], y: spot[1] };
        syncItems();
    }
    // Lost things you're looking for exist in their world until picked up
    function syncItems() {
        SC.sideActive().forEach(function (id) {
            var q = Q[id], d = data(id);
            if (q.type !== 'fetch') return;
            if (!d.item) { if (!d.got) placeItem(id); return; }   // its world was laid out afresh
            var m = SC.MAPS[q.item.map];
            if (m.props.some(function (p) { return p.questId === id; })) return;
            m.props.push({ x: d.item.x, y: d.item.y, footprint: [1, 1], kind: 'questItem', questId: id, sprite: q.item.sprite, label: 'Pick up', hideFlag: 'sq_' + id });
        });
    }
    SC.syncQuestItems = syncItems;
    SC.pickQuestItem = function (p) {
        var q = Q[p.questId];
        data(p.questId).got = true; S.flags['sq_' + p.questId] = true;
        SC.ui.dirtyQuest = true;
        SC.say('You', ['You found ' + q.item.name + '!', 'Time to take it back to ' + (giverOf(p.questId) || { name: 'its owner' }).name + '.'], null, 'player');
    };

    /* ---------- Trading ---------- */

    function openTrades(npc) {
        var rows = [{ html: '<p>' + SC.chat(npc) + '</p>' }].concat(SC.errandRows(npc), SC.sellRows(npc), SC.kitRows(npc));
        // (only goods you've come across)
        var goods = (npc.trades || []).filter(function (T) { return Object.keys(T.give).concat(Object.keys(T.get)).every(function (r) { return S.seen[r]; }); }); if (goods.length) rows.push({ heading: 'Trades' });
        goods.forEach(function (T) {
            var give = Object.keys(T.give), get = Object.keys(T.get);
            rows.push({
                title: get.map(function (r) { return T.get[r] + ' ' + RES[r].name; }).join(', '),
                live: function () { return 'For ' + SC.costHtml(T.give); },
                button: { label: 'Trade', enabled: function () { return SC.canAfford(T.give) && get.some(function (r) { return !SC.isFull(r); }); }, run: function () {
                    if (!SC.canAfford(T.give)) return;
                    SC.spend(T.give); get.forEach(function (r) { SC.gain(r, T.get[r]); });
                    SC.ui.dirtyResources = true; SC.toast('Traded with ' + npc.name);
                } }
            });
        });
        SC.rt.panelRefresh = function () { openTrades(npc); };
        SC.openPanel(npc.name, rows);
    }
    SC.openTrades = openTrades;
}(SC));
