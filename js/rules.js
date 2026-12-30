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
        return c * SC.factionEffect('capMult');   // the Kitrinos Corporation's warehouses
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

    // Amounts within a whisker of a cost count as enough: a store that machines are
    // filling and emptying at the same time hovers a hair under full (shown as full)
    SC.EPSILON = 0.05;
    SC.enough = function (r, need) { return SC.have(r) + SC.EPSILON >= need; };
    SC.canAfford = function (cost, mult) {
        for (var r in cost) if (!SC.enough(r, Math.ceil(cost[r] * (mult || 1)))) return false;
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
        SC.clearUnderBuildings();      // (what it stood on is there again)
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
    // Production multiplier for a resource: Wonders and Beacons, faction friendship,
    // Dark Industry, and +1% for every unspent Dark Matter
    SC.prodMult = function (r) {
        var m = 1;
        WONDERS.forEach(function (id) { var bn = SC.data.buildings[id].bonus; if (bn[r] && SC.buildingCount(id)) m *= bn[r]; });
        factionLevels().forEach(function (L) { if (L.bonus && L.bonus[r]) m *= L.bonus[r]; });
        m *= 1 + 0.2 * SC.upgradeLevel('industry');
        m *= 1 + 0.01 * SC.darkMatter();
        return m;
    };

    // What standing on rich ground is worth to a machine: up to half as much again, if all of it does
    SC.richness = function (b, mapId) {
        var ore = SC.MAPS[mapId].ore, on = SC.data.buildings[b.type].on, over = SC.data.buildings[b.type].over;
        if (over) return SC.MAPS[mapId].nodes.some(function (n) { return n.rich && n.type === over && n.x === b.x && n.y === b.y; }) ? 1 + SC.data.RICH : 1;
        if (!ore || !on) return 1;
        var ts = SC.footprint(b.type, b.x, b.y), n = ts.filter(function (t) { var o = ore[t.x + ',' + t.y]; return o && o.kind === on && o.rich; }).length;
        return 1 + SC.data.RICH * n / ts.length;
    };

    SC.buildCostMult = function (type) {
        return (SC.data.buildings[type].unique ? 1 : Math.pow(1.35, SC.buildingCount(type))) * (1 - 0.1 * SC.upgradeLevel('thrift'));
    };

    // Net change per second of a resource over the last moment (from the simulation)
    SC.rateOf = function (r) { return SC.rt.net[r] || 0; };

    /* ---------- Research ---------- */

    SC.researched = function (id) { return S.research.indexOf(id) !== -1; };
    SC.researchAvailable = function (id) {
        var R = SC.data.research[id];
        return !SC.researched(id) && (R.requires || []).every(SC.researched) && (!R.requiresFlag || !!S.flags[R.requiresFlag]);
    };
    SC.doResearch = function (id) {
        var R = SC.data.research[id], cost = SC.researchCost(id);
        if (!SC.researchAvailable(id) || !SC.canAfford(cost)) return false;
        SC.spend(cost);
        S.research.push(id);
        (R.unlocks || []).forEach(function (t) { if (!SC.heldBack(t)) SC.unlock(t); });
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
    SC.harvestTime = function () { return 1.1 * Math.pow(0.88, S.level - 1) / SC.factionEffect('harvestSpeed') / SC.perkEffect('harvestSpeed'); };
    SC.harvestYield = function () {
        return (1 + Math.floor((S.level - 1) / 2)) * SC.factionEffect('harvestYield') * Math.pow(2, SC.upgradeLevel('strongArms'));
    };

    /* ---------- Factions ---------- */

    SC.rep = function (id) { return (S.factions && S.factions[id]) || 0; };
    // 0 = neutral, 1 = Friendly, 2 = Allied
    SC.standing = function (id) { var r = SC.rep(id); return r >= SC.data.ALLIED ? 2 : r >= SC.data.FRIENDLY ? 1 : 0; };
    SC.standingName = function (id) { return ['Neutral', 'Friendly', 'Allied'][SC.standing(id)]; };
    SC.countStanding = function (level) { return Object.keys(SC.data.factions).filter(function (id) { return SC.standing(id) >= level; }).length; };
    // Every effect a faction grants at its current standing. Allied keeps the Friendly
    // effects and replaces any it shares (Allied science x2 means x2, not x1.5 x2).
    function factionLevels() {
        var out = [];
        Object.keys(SC.data.factions).forEach(function (id) {
            var F = SC.data.factions[id], st = SC.standing(id);
            if (st === 1) out.push(F.friendly);
            if (st >= 2) {
                var merged = {}, bonus = {};
                [F.friendly, F.allied].forEach(function (L) {
                    Object.keys(L).forEach(function (k) { if (k !== 'bonus') merged[k] = L[k]; });
                    Object.keys(L.bonus || {}).forEach(function (r) { bonus[r] = L.bonus[r]; });
                });
                merged.bonus = bonus;
                out.push(merged);
            }
        });
        return out;
    }
    // The combined multiplier for a numeric effect (harvestSpeed, harvestYield, capMult, travelMult)
    SC.factionEffect = function (key) {
        var m = 1;
        factionLevels().forEach(function (L) { if (L[key]) m *= L[key]; });
        return m;
    };
    SC.payTribute = function (id, i) {
        var T = SC.data.factions[id].tributes[i];
        if (SC.rep(id) >= SC.data.ALLIED || !SC.canAfford(T.cost)) return false;
        var before = SC.standing(id);
        SC.spend(T.cost);
        S.factions[id] = Math.min(SC.data.ALLIED, SC.rep(id) + T.rep);
        SC.addXp(6);
        if (SC.standing(id) > before) SC.toast(SC.data.factions[id].name + ': ' + SC.standingName(id) + '!');
        SC.ui.dirtyQuest = true;
        SC.checkQuest();
        return true;
    };

    /* ---------- Dark Matter and the Overlord ---------- */

    SC.upgradeLevel = function (id) { return (S.meta && S.meta.upgrades[id]) || 0; };
    SC.darkMatter = function () { return (S.meta && S.meta.darkMatter) || 0; };
    // What ascending now would earn
    SC.darkMatterPreview = function () {
        var count = SC.buildingCount, dm = Math.floor(S.quest / 2);
        ['preciousWonder', 'techWonder', 'energyWonder'].forEach(function (w) { if (count(w)) dm += 4; });
        ['beaconProxima', 'beaconBarnard', 'beaconSirius'].forEach(function (b) { if (count(b)) dm += 5; });
        if (S.flags.dysonSphere) dm += 15;
        Object.keys(SC.data.factions).forEach(function (id) { dm += [0, 2, 5][SC.standing(id)]; });
        Object.keys(SC.data.maps).forEach(function (id) { if (id !== 'earth' && S.flags['visited_' + id]) dm += 1; });
        return dm;
    };
    SC.buyUpgrade = function (id) {
        var U2 = SC.data.overlordUpgrades[id], lvl = SC.upgradeLevel(id), cost = U2.cost(lvl);
        if (lvl >= U2.max || SC.darkMatter() < cost) return false;
        S.meta.darkMatter -= cost;
        S.meta.upgrades[id] = lvl + 1;
        SC.toast(U2.name + (U2.max > 1 ? ' ' + (lvl + 1) : '') + ' bought');
        SC.ui.dirtyResources = true;
        return true;
    };

    /* ---------- Unlocks and quests ---------- */

    SC.unlock = function (type) {
        if (S.unlocked.indexOf(type) !== -1) return;
        if (SC.data.buildings[type].unique && SC.buildingCount(type)) return;
        S.unlocked.push(type);
        S.unseenUnlocks.push(type);
        SC.ui.dirtyBuild = true;
    };

    // The prologue comes before the main quest chain
    SC.inPrologue = function () { return !S.flags.prologueDone; };
    SC.currentQuest = function () { return SC.inPrologue() ? SC.data.prologue[S.prologue || 0] : SC.data.quests[S.quest]; };

    SC.checkQuest = function () {
        if (SC.flight) return;      // it'll keep until you've landed
        var q = SC.currentQuest();
        if (!q || !q.done()) return;
        if (SC.inPrologue()) {
            S.prologue = (S.prologue || 0) + 1;
            if (S.prologue >= SC.data.prologue.length) S.flags.prologueDone = true;
            if (q.complete) q.complete();
            SC.ui.dirtyQuest = true;
            return;
        }
        S.quest++;
        SC.addXp(6);
        if (q.complete) q.complete();
        SC.toast('Quest complete: ' + q.title);
        SC.ui.dirtyQuest = true;
    };
}(SC));
