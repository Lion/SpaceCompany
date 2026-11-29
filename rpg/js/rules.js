/*
 * Game rules: resources and storage, costs, buildings and their tiers,
 * research, experience, unlocks and quest progression.
 */
(function (SC) {
    'use strict';

    var S = SC.S;

    SC.map = function () { return SC.MAPS[S.map]; };
    SC.have = function (r) { return S.res[r] || 0; };

    /* ---------- Storage ---------- */

    // How much of a resource can be stored (Infinity when there's no limit)
    SC.cap = function (r) {
        var def = SC.data.resources[r];
        if (!def || def.cap === null) return Infinity;
        var c = S.caps[r] || def.cap;
        // Buildings with capacity (e.g. batteries) add to it
        for (var m in S.buildings) S.buildings[m].forEach(function (b) {
            var t = SC.tier(b);
            if (t.capacity && t.capacity[r]) c += t.capacity[r];
        });
        return c;
    };
    SC.isFull = function (r) { return SC.have(r) >= SC.cap(r) - 1e-9; };

    // Add a resource, clamped to its storage limit. Returns how much was actually added.
    SC.gain = function (r, n, quiet) {
        if (n <= 0) return 0;
        var first = !S.seen[r], before = SC.have(r);
        var room = Math.max(0, SC.cap(r) - before);
        var added = Math.min(n, room);
        S.res[r] = before + added;
        S.seen[r] = true;
        if (first) { SC.ui.dirtyResources = true; if (!quiet) SC.toast('New resource: ' + SC.data.resources[r].name); }
        if (!quiet && added > 0) SC.ui.pulse[r] = true;
        return added;
    };

    // Raise a storage limit at the Warehouse
    SC.storageUpgradeCost = function (r) { return SC.data.storageUpgradeCost(r, S.caps[r] || SC.data.resources[r].cap); };
    SC.upgradeStorage = function (r) {
        var cost = SC.storageUpgradeCost(r);
        if (!SC.canAfford(cost)) return false;
        SC.spend(cost);
        S.caps[r] = (S.caps[r] || SC.data.resources[r].cap) * 2;
        S.flags.storageUpgraded = true;
        SC.addXp(4);
        SC.toast(SC.data.resources[r].name + ' storage raised to ' + SC.util.fmt(SC.cap(r)));
        SC.checkQuest();
        return true;
    };

    /* ---------- Costs ---------- */

    SC.canAfford = function (cost, mult) {
        for (var r in cost) if (SC.have(r) < Math.ceil(cost[r] * (mult || 1))) return false;
        return true;
    };
    SC.spend = function (cost, mult) {
        for (var r in cost) S.res[r] = Math.max(0, SC.have(r) - Math.ceil(cost[r] * (mult || 1)));
    };
    // A cost can never be paid if it's bigger than the storage limit; say so
    SC.overCap = function (cost, mult) {
        return Object.keys(cost).filter(function (r) { return Math.ceil(cost[r] * (mult || 1)) > SC.cap(r); });
    };

    /* ---------- Buildings ---------- */

    SC.tier = function (b) {
        var def = SC.data.buildings[b.type];
        return def.tiers[Math.min(b.tier || 0, def.tiers.length - 1)];
    };
    SC.nextTier = function (b) {
        var def = SC.data.buildings[b.type];
        return def.tiers[(b.tier || 0) + 1] || null;
    };
    SC.canUpgrade = function (b) {
        var nt = SC.nextTier(b);
        // Tiers without an upgrade cost (like the Dyson structure) grow some other way
        return !!nt && !!nt.upgradeCost && (!nt.requires || SC.researched(nt.requires));
    };
    SC.upgradeBuilding = function (b) {
        var nt = SC.nextTier(b);
        if (!nt || !SC.canUpgrade(b) || !SC.canAfford(nt.upgradeCost)) return false;
        SC.spend(nt.upgradeCost);
        b.tier = (b.tier || 0) + 1;
        SC.addXp(8);
        SC.toast('Upgraded to ' + nt.name);
        SC.rt.floaters.push({ x: (b.x + 0.5) * SC.TILE, y: b.y * SC.TILE, text: nt.name, t: 0, color: '#8fe6ff' });
        SC.checkQuest();
        return true;
    };
    // Knock a building down and get half its base cost back
    SC.demolish = function (b) {
        var def = SC.data.buildings[b.type];
        for (var m in S.buildings) {
            var i = S.buildings[m].indexOf(b);
            if (i !== -1) S.buildings[m].splice(i, 1);
        }
        for (var r in def.cost) SC.gain(r, Math.floor(def.cost[r] / 2), true);
        if (def.unique && S.unlocked.indexOf(b.type) === -1) S.unlocked.push(b.type);
        SC.ui.dirtyBuild = true;
        SC.toast(SC.tier(b).name + ' demolished');
    };

    SC.buildingCount = function (type) {
        var c = 0;
        for (var m in S.buildings) S.buildings[m].forEach(function (b) { if (b.type === type) c++; });
        return c;
    };
    // Wonders boost production everywhere: the product of every built Wonder's bonus
    var WONDERS = Object.keys(SC.data.buildings).filter(function (id) { return SC.data.buildings[id].bonus; });
    SC.prodMult = function (r) {
        var m = 1;
        WONDERS.forEach(function (id) { var bn = SC.data.buildings[id].bonus; if (bn[r] && SC.buildingCount(id)) m *= bn[r]; });
        return m;
    };

    SC.buildCostMult = function (type) { return SC.data.buildings[type].unique ? 1 : Math.pow(1.35, SC.buildingCount(type)); };

    // Net change per second of a resource over the last moment (from the simulation)
    SC.rateOf = function (r) { return SC.rt.net[r] || 0; };

    /* ---------- Research ---------- */

    SC.researched = function (id) { return S.research.indexOf(id) !== -1; };
    SC.researchAvailable = function (id) {
        var R = SC.data.research[id];
        return !SC.researched(id) && (R.requires || []).every(SC.researched) && (!R.requiresFlag || !!S.flags[R.requiresFlag]);
    };
    SC.doResearch = function (id) {
        var R = SC.data.research[id];
        if (!SC.researchAvailable(id) || !SC.canAfford(R.cost)) return false;
        SC.spend(R.cost);
        S.research.push(id);
        (R.unlocks || []).forEach(SC.unlock);
        SC.addXp(8);
        SC.toast('Researched ' + R.name);
        SC.checkQuest();
        return true;
    };

    /* ---------- Experience ---------- */

    SC.xpForNext = function () { return 10 + (S.level - 1) * 8; };
    SC.addXp = function (n) {
        S.xp += n;
        while (S.xp >= SC.xpForNext()) {
            S.xp -= SC.xpForNext();
            S.level++;
            SC.toast('Level ' + S.level + '! You harvest faster and carry more.');
        }
    };
    SC.harvestTime = function () { return 1.1 * Math.pow(0.88, S.level - 1); };
    SC.harvestYield = function () { return 1 + Math.floor((S.level - 1) / 2); };

    /* ---------- Unlocks and quests ---------- */

    SC.unlock = function (type) {
        if (S.unlocked.indexOf(type) !== -1) return;
        if (SC.data.buildings[type].unique && SC.buildingCount(type)) return;
        S.unlocked.push(type);
        S.unseenUnlocks.push(type);
        SC.ui.dirtyBuild = true;
    };

    SC.currentQuest = function () { return SC.data.quests[S.quest]; };

    SC.checkQuest = function () {
        var q = SC.currentQuest();
        if (!q || !q.done()) return;
        S.quest++;
        SC.addXp(6);
        if (q.complete) q.complete();
        SC.toast('Quest complete: ' + q.title);
        SC.ui.dirtyQuest = true;
    };
}(SC));
