/*
 * "So. Farm, or rockets?" The vegetable patch, and Gus's workshop (data/shed.js, docs/STORY.md).
 * S.plots: when each bit of the patch was planted (S.time), or 0
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, F = SC.data.farm, M = SC.data.mabel, LOCK = SC.data.padlock;

    // How a bit of the patch looks: 0 bare, 1 sown, 2 coming on, 3 ready
    SC.plotStage = function (p) { var t = S.plots[p.plot]; if (!t) return 0; var k = (S.time - t) / F.grows; return k >= 1 ? 3 : k > 0.4 ? 2 : 1; };
    SC.plotLabel = function (p) { return ['Plant turnips', 'Look', 'Look', 'Pull up'][SC.plotStage(p)]; };
    SC.usePlot = function (p) {
        var s = SC.plotStage(p), x = (p.x + 0.5) * SC.TILE, y = p.y * SC.TILE;
        if (s === 0) { S.plots[p.plot] = Math.max(0.01, S.time); SC.soundCall('clunk', 0.4); return; }
        if (s < 3) { rt.floaters.push({ x: x, y: y, t: 0, text: s === 1 ? 'It\'s thinking about it' : 'Nearly', color: '#c9ffd9' }); return; }
        S.plots[p.plot] = 0; S.finds.turnip = (S.finds.turnip || 0) + 1; S.flags.turnips = (S.flags.turnips || 0) + 1; SC.addXp(3); rt.floaters.push({ x: x, y: y, t: 0, text: '+1 Turnip', color: '#e9b8ff' });
        if (S.flags.turnips === 1) SC.say('You', [F.up], null, 'player');
    };

    // The question, at the end of whatever Iris was saying. go: what she says if it's rockets
    SC.askFarm = function (before, go) {
        var farm = false, who = SC.data.FOREMAN;
        SC.say(who, before.concat(F.choose, { ask: [['Rockets.', go], ['The farm.', F.yes.concat(SC.kept('book').got ? [] : F.box, F.wait), { run: function () { farm = true; } }]] }), function () {
            if (farm) { S.flags.farming = true; SC.giveBox(); SC.ui.dirtyQuest = true; } else toRockets();
        });
    };
    function toRockets() { S.flags.talked = true; SC.ui.dirtyQuest = true; SC.checkQuest(); }
    // ...and if you picked the farm, she'll be by the sign
    SC.farmChat = function (go) {
        var n = S.flags.farmChat || 0, off = false; S.flags.farmChat = n + 1;
        SC.say(SC.data.FOREMAN, F.chat[Math.min(n, F.chat.length - 1)].concat({ ask: [[F.go, F.gone.concat(go), { run: function () { off = true; } }], [F.stay, []]] }), function () { if (off) toRockets(); });
    };

    /* ---------- The workshop ---------- */

    SC.padlock = function () {
        var n = [0, 0, 0, 0], rows = [{ html: '<p>' + LOCK.text + '</p><div class="dials"></div>' }];
        SC.openPanel('A padlock', rows, [{ label: 'Try it', primary: true, run: function () {
            if (LOCK.open.indexOf(n.join('')) < 0) { SC.toast(LOCK.no); return; }
            SC.closePanel(); S.flags.shed = true; SC.addXp(25); SC.soundCall('clunk', 1); SC.goThrough({ to: { map: 'shed' } });
        } }]);
        var box = SC.$('actionPanel').querySelector('.dials'); n.forEach(function (_, i) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn dial'; function show() { b.textContent = n[i]; b.setAttribute('aria-label', 'Number ' + (i + 1) + ': ' + n[i]); } show();
            b.addEventListener('click', function () { n[i] = (n[i] + 1) % 10; show(); });
            b.addEventListener('keydown', function (e) { if (/^\d$/.test(e.key)) { n[i] = +e.key; show(); if (b.nextSibling) b.nextSibling.focus(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); n[i] = (n[i] + (e.key === 'ArrowUp' ? 1 : 9)) % 10; show(); } });
            box.appendChild(b);
        }); box.firstChild.focus();
    };
    SC.useShip = function () {
        if (!S.flags.unsheeted) return SC.say('You', M.sheet, function () { S.flags.unsheeted = true; SC.say('You', M.log, function () { SC.addXp(30); SC.note('shed'); }, 'player'); }, 'player');
        rt.sat = false; SC.say('You', M.ask, function () { if (!rt.sat) SC.say('You', M.log, null, 'player'); }, 'player');
    };
}(SC));
