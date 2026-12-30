/*
 * The title screen. It comes up before the rest of the game has loaded, and the game waits behind it: nothing moves,
 * nothing is saved, and time spent here counts as time away.
 *
 *   SC.onTitle          true while it's up. SC.save, the keyboard, the music and the sound look at this
 *   SC.titleReady(go)   the game has loaded: go(how) starts it. how is 'continue' or 'new'
 *
 * To go straight into the game, as the tests and tools do:  index.html?play
 * A page that has just reloaded itself for a new version (js/update.js) goes straight in as well.
 *
 * While a game is being moved to a new address (js/moving.js) its card is on top, and nothing starts until that's done.
 *
 * The words and the name are in js/data/title.js. The menu is a list of choices, made by menu(): another way to start,
 * such as another save, is another line in it.
 */
(function (SC) {
    'use strict';

    var KEYS = ['spaceCompanyRpg', 'spaceCompanyRpgSpike.v2'], BACKUP = 'spaceCompanyRpg.backup', root = document.documentElement, T = SC.data.title;
    function stored() { for (var i = 0; i < KEYS.length; i++) try { var s = JSON.parse(localStorage.getItem(KEYS[i])); if (s && typeof s.v === 'number') return s; } catch (e) { /* none, or none that can be read */ } return null; }
    // Straight in: asked for, or playing a moment ago when a new version arrived
    function straightIn() {
        if (/[?&]play\b/.test(location.search)) return true;
        var v = (/[?&]v=(\w+)/.exec(location.search) || [])[1], nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0], s = v && v === root.getAttribute('data-version') && nav && nav.type === 'navigate' && stored();
        return !!s && Math.abs(Date.now() - s.savedAt) < 30000;
    }
    SC.onTitle = !straightIn(); SC.titleReady = function (go) { go('continue'); };
    if (!SC.onTitle) return;

    /* ---------- The page ---------- */

    function el(tag, cls, parent, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; if (text) e.textContent = text; parent.appendChild(e); return e; }
    root.classList.add('titled');
    var page = el('main', '', document.body); page.id = 'title';
    var canvas = el('canvas', '', page), h1 = el('h1', 'title-name', page, T.name), menuBox = el('div', 'title-menu', page), switches = el('div', 'title-switches', page), art = SC.titleArt(canvas);
    canvas.setAttribute('aria-hidden', 'true'); h1.id = 'titleName';

    var save = stored(), chosen = null, start = null, left = 0, t0 = performance.now(), last = t0, drawn = 0, primary = null;
    function where(s) {
        var bed = s.flags && s.flags.inBed && s.map === 'apartment', w = T.where[bed ? 'bed' : s.map], m = (SC.data.maps || {})[s.map];
        if (/^(apartment|station|office)$/.test(s.map)) return w.join(' ');
        return 'Level ' + (s.level || 1) + (w ? ', ' + w.join(' ') : m ? ', at ' + m.name + '.' : '.');
    }
    function button(text, main, run) { var b = el('button', 'btn' + (main ? ' primary' : ''), menuBox, text); b.addEventListener('click', run); return b; }
    function menu(focus) {
        menuBox.innerHTML = ''; menuBox.className = 'title-menu'; menuBox.removeAttribute('role'); menuBox.removeAttribute('aria-labelledby');
        if (!save) { primary = button(T.start, true, function () { choose('new'); }); return; }
        primary = button(T.go, true, function () { choose('continue'); }); primary.setAttribute('aria-describedby', 'titleWhere');
        var fresh = button(T.fresh, false, ask); el('p', 'title-where', menuBox, where(save)).id = 'titleWhere';
        if (focus) fresh.focus();
    }
    // Starting again has to be meant
    function ask() {
        menuBox.innerHTML = ''; menuBox.className = 'title-menu asking panel'; menuBox.setAttribute('role', 'dialog'); menuBox.setAttribute('aria-labelledby', 'titleAsk');
        el('p', '', menuBox, T.ask).id = 'titleAsk';
        // (a second tap on New game lands on the safe one, and comes too soon for the other)
        var at = now(); button(T.again, false, function () { if (now() - at > 0.5) choose('new'); }); primary = button(T.keep, true, function () { menu(true); }); primary.focus();
    }
    var ICON = { sound: ['.....#......', '....##..#...', '...###...#..', '#####..#..#.', '#####...#.#.', '#####...#.#.', '#####..#..#.', '...###...#..', '....##..#...', '.....#......'], music: ['....#######.', '....#######.', '....#.....#.', '....#.....#.', '....#.....#.', '....#.....#.', '..###...###.', '.####..####.', '.####..####.', '..##....##..'] };
    function icon(n, on) {
        var s = '', rows = ICON[n]; rows.forEach(function (r, y) { r.split('').forEach(function (c, x) { if (c === '#') s += 'M' + x + ' ' + y + 'h1v1h-1z'; }); });
        var bar = ''; if (!on) for (var i = 0; i < 11; i++) bar += 'M' + i + ' ' + (i - 0.5) + 'h2v2h-2z';
        return '<svg viewBox="-1 -1 14 12" width="28" height="24" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="' + s + '"/>' + (bar ? '<path fill="#b52c42" d="' + bar + '"/>' : '') + '</svg>';
    }
    function drawSwitches() {
        [['sound', 'Sound', SC.soundOn, SC.toggleSound], ['music', 'Music', SC.musicOn, SC.toggleMusic]].forEach(function (q, i) {
            var b = switches.children[i]; if (!b) { b = el('button', 'btn', switches); b.addEventListener('click', function () { q[3](); drawSwitches(); }); }
            b.innerHTML = icon(q[0], q[2]()); b.setAttribute('aria-pressed', String(q[2]())); b.setAttribute('aria-label', q[1]); b.title = q[1] + ': ' + (q[2]() ? 'on' : 'off');
        });
    }

    /* ---------- Leaving ---------- */

    function choose(how) { if (chosen) return; chosen = how; left = now(); page.classList.add('leaving'); page.setAttribute('inert', ''); if (document.activeElement) document.activeElement.blur(); art.launch(left); }
    function begin() {
        // Before anything is written over: keep what was there, whether or not it could be read
        if (chosen === 'new') try { var old = localStorage.getItem(KEYS[0]) || localStorage.getItem(KEYS[1]); if (old) localStorage.setItem(BACKUP, old); } catch (e) { /* private browsing: nothing kept, nothing to lose */ }
        var go = start; start = null; SC.onTitle = false; window.removeEventListener('keydown', keys); window.removeEventListener('resize', size);
        go(chosen); page.classList.add('gone'); root.classList.remove('titled'); setTimeout(function () { page.remove(); }, SC.reducedMotion ? 0 : 600);
    }
    SC.titleReady = function (go) { start = go; if (!SC.hasSave !== !save && !chosen) { save = SC.hasSave ? SC.S : null; menu(); } drawSwitches(); };

    /* ---------- Keeping it going ---------- */

    function keys(e) {
        if (SC.moving || e.ctrlKey || e.metaKey || e.altKey) return;
        var all = Array.prototype.slice.call(menuBox.querySelectorAll('button')), at = all.indexOf(document.activeElement), other = switches.contains(document.activeElement);
        if ((e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') && at < 0 && !other) { e.preventDefault(); if (!e.repeat) primary.click(); }
        else if (e.code === 'Escape' && menuBox.classList.contains('asking')) menu(true);
        else if (/^Arrow/.test(e.code)) { e.preventDefault(); all[(at + (/Down|Right/.test(e.code) ? 1 : all.length - (at < 0 ? 0 : 1))) % all.length].focus(); }
    }
    function now() { return (performance.now() - t0) / 1000; }
    function size() {
        var w = window.innerWidth, h = window.innerHeight, real = window.devicePixelRatio || 1, big = Math.min(w, h) >= 700 ? 3 : 2; page.style.setProperty('--px', Math.max(1, Math.round(real * big)) / real + 'px'); page.style.setProperty('--k', big / 2);
        art.size(w, h, Math.min(real, 3), h > w * 1.1 || h >= 560 ? switches.offsetTop + (h > w * 1.1 ? 60 : 18) : 8); page.classList.toggle('wide', !art.box.tall); page.style.setProperty('--wall', art.box.wall + 'px'); drawn = 0; art.draw(now());
    }
    function frame(at) {
        if (!SC.onTitle) { if (page.parentNode) requestAnimationFrame(frame); return; }
        var dt = Math.min(0.1, (at - last) / 1000), t = now(); last = at;
        if (start) { SC.tickMusic(dt); SC.tickSound(dt); }
        if (!SC.reducedMotion && (at - drawn > 45 || chosen)) { drawn = at; art.draw(t); }
        if (chosen && start && !SC.moving && (SC.reducedMotion || t - left > 0.95)) begin();
        requestAnimationFrame(frame);
    }
    art.onready = function () { art.draw(now()); page.classList.add('drawn'); };
    window.addEventListener('keydown', keys); window.addEventListener('resize', size);
    menu(); size(); requestAnimationFrame(frame);
    SC.titleScreen = { art: art, where: where };
}(SC));
