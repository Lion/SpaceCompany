/* Robin: which conversation is next, and the first one, which starts itself (data/robin.js) */
(function (SC) {
    'use strict';
    var S = SC.S, rt = SC.rt, R = SC.data.robin;
    function next() { var i = S.flags.robin || 0; return !SC.inPrologue() && R[i] && R[i].when(S) ? i : -1; }
    // Has Robin something to tell you? (Then Robin's outside the Hall, whatever the time is)
    SC.robinWaiting = function (n) { return n.id === 'robin' && next() >= 0; };
    SC.robinTalk = function (n) {
        if (n.id !== 'robin') return false; var i = next(); if (i < 0) return false;
        SC.say(n.name, R[i].lines, function () {
            S.flags.robin = i + 1; SC.kept('robin').met = Math.max(SC.kept('robin').met || 0, i + 1); SC.addXp(8);
            if (n.fx !== undefined) rt.floaters.push({ x: (n.fx + 0.5) * SC.TILE, y: (n.fy - 0.6) * SC.TILE, t: 0, heart: 2 });
        }, n.look);
        return true;
    };
    var robin = null;
    SC.tickRobin = function () {
        if (S.map !== 'earth' || S.flags.robin || SC.dialogue.open || rt.panelOpen || rt.skill || rt.buildMode || SC.flight || next() < 0) return;
        if (!robin) robin = SC.MAPS.earth.npcs.filter(function (n) { return n.id === 'robin'; })[0];
        if (robin && robin.life && robin.life.show >= 1 && Math.hypot(robin.fx - robin.life.post.x, robin.fy - robin.life.post.y) < 5 && Math.hypot(robin.fx + 0.5 - S.player.x / SC.TILE, robin.fy + 0.5 - S.player.y / SC.TILE) < 3.4) { rt.doing = SC.doing(robin); rt.spoke = robin; SC.robinTalk(robin); }
    };
}(SC));
