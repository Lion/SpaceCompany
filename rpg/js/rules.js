/*
 * Game rules: resources, costs, experience, unlocks and quest progression.
 */
(function (SC) {
    'use strict';

    var S = SC.S;

    SC.map = function () { return SC.MAPS[S.map]; };
    SC.have = function (r) { return S.res[r] || 0; };

    SC.gain = function (r, n, quiet) {
        if (n <= 0) return;
        var first = !S.seen[r];
        S.res[r] = SC.have(r) + n;
        S.seen[r] = true;
        if (first) { SC.ui.dirtyResources = true; if (!quiet) SC.toast('New resource: ' + SC.data.resources[r].name); }
        if (!quiet) SC.ui.pulse[r] = true;
    };

    SC.buildingCount = function (type) {
        var c = 0;
        for (var m in S.buildings) S.buildings[m].forEach(function (b) { if (b.type === type) c++; });
        return c;
    };
    SC.buildCostMult = function (type) { return SC.data.buildings[type].unique ? 1 : Math.pow(1.35, SC.buildingCount(type)); };

    SC.canAfford = function (cost, mult) {
        for (var r in cost) if (SC.have(r) < Math.ceil(cost[r] * (mult || 1))) return false;
        return true;
    };
    SC.spend = function (cost, mult) {
        for (var r in cost) S.res[r] = SC.have(r) - Math.ceil(cost[r] * (mult || 1));
    };

    // Total production per second of a resource across all maps
    SC.rateOf = function (r) {
        var rate = 0;
        for (var m in S.buildings) S.buildings[m].forEach(function (b) { rate += SC.data.buildings[b.type].rate[r] || 0; });
        return rate;
    };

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

    SC.unlock = function (type) {
        if (S.unlocked.indexOf(type) !== -1) return;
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
