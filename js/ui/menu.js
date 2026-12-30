/*
 * The menu, behind the button in the corner (or Esc): sound, music, how much the screen moves, a new game, and the way
 * back to the title screen. SC.toggleGameMenu(open)
 */
(function (SC) {
    'use strict';

    var $ = SC.$, rt = SC.rt, S = SC.S, box = $('gameMenu'), btn = $('gameBtn'), T = SC.data.title, KEY = 'spaceCompanyRpg', asked = 0;
    btn.innerHTML = '<svg viewBox="0 0 12 10" width="24" height="20" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M0 0h12v2H0zM0 4h12v2H0zM0 8h12v2H0z"/></svg>';

    function add(tag, cls, text, run) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; if (tag === 'button') { e.type = 'button'; e.addEventListener('click', run); } box.appendChild(e); return e; }
    function clear(label) { box.innerHTML = ''; add('h3', '', label).id = 'gameMenuName'; }
    var SWITCHES = [['sound', 'Sound', function () { return SC.soundOn(); }, function () { SC.toggleSound(); }], ['music', 'Music', function () { return SC.musicOn(); }, function () { SC.toggleMusic(); }], ['calm', 'Reduce motion', function () { return SC.reducedMotion; }, SC.toggleCalm]];
    function main(focus) {
        clear('Menu');
        SWITCHES.forEach(function (q) {
            var b = add('button', 'btn switch ' + q[0], '', function () { q[3](); show(); });
            function show() { var on = q[2](); b.setAttribute('aria-pressed', String(on)); b.innerHTML = '<span>' + q[1] + '</span><b>' + (on ? 'On' : 'Off') + '</b>'; } show();
        });
        if (SC.hasBook() && !SC.inPrologue()) add('button', 'btn notebook' + (SC.kept('book').fresh ? ' fresh-ink' : ''), 'Gus\'s notebook', function () { SC.toggleGameMenu(false); SC.openBook(); });
        add('hr', '', ''); var n = add('button', 'btn fresh', T.fresh, ask); add('button', 'btn leave', 'Exit to title', exit); add('p', 'note', 'Your game is saved as you go.'); if (focus) n.focus();
    }
    // Starting again has to be meant: the safe answer's first, and a double tap can't get past it
    function ask() {
        clear(T.fresh); add('p', '', T.ask); asked = Date.now();
        add('button', 'btn primary keep', T.keep, function () { main(true); }).focus(); add('button', 'btn again', T.again, function () { if (Date.now() - asked > 500) fresh(); });
    }

    SC.toggleGameMenu = function (force) {
        var open = force !== undefined ? force : !box.classList.contains('open'); if (open === box.classList.contains('open')) return;
        if (open) { SC.toggleMenu(false); SC.toggleBuildMenu(false); SC.toggleMap(false); rt.buildMode = rt.path = null; main(); }
        box.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
        if (open) box.querySelector('button').focus(); else if (box.contains(document.activeElement)) document.activeElement.blur();
    };
    btn.addEventListener('click', function () { SC.toggleGameMenu(); });

    function exit() {
        SC.save(); var u = new URL(location.href); u.searchParams.delete('v'); u.searchParams.delete('play'); u.hash = '';
        $('fade').classList.add('on'); setTimeout(function () { location.replace(u.href); }, SC.reducedMotion ? 0 : 500);
    }
    function fresh() {
        SC.toggleGameMenu(false); $('fade').classList.add('on');
        setTimeout(function () {
            // (keeping what was there, as the title screen does)
            try { SC.save(); var old = localStorage.getItem(KEY); if (old) localStorage.setItem(KEY + '.backup', old); } catch (e) { /* private browsing */ }
            var d = SC.dialogue; d.queue = []; d.onDone = null; d.open = false; d.asking = null; $('dialogue').classList.remove('open'); SC.closePanel();
            SC.resetState(); rt.action = rt.path = rt.buildMode = rt.look = null; SC.clearUnderBuildings(); SC.syncQuestItems(); SC.unstick();
            SC.ui.dirtyResources = SC.ui.dirtyQuest = SC.ui.dirtyBuild = true; S.flags.woke = true; SC.save();
            $('fade').classList.remove('on'); setTimeout(SC.prologueStart, 600);
        }, SC.reducedMotion ? 50 : 950);
    }
}(SC));
