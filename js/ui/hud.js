/*
 * HUD: toasts, resource chips, quest tracker, level panel and the build menu.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, ui = SC.ui, $ = SC.$, U = SC.util;

    SC.toast = function (text) {
        var box = $('toasts');
        for (var i = 0; i < box.children.length; i++) if (box.children[i].textContent === text) return;
        while (box.children.length >= 3) box.removeChild(box.firstChild);
        var el = document.createElement('div');
        el.className = 'toast'; el.textContent = text;
        box.appendChild(el);
        setTimeout(function () { el.remove(); }, 3300);
    };

    /*
     * The resource panel: one fixed-width row per discovered resource (icon, name,
     * amount, rate per second) with a thin bar showing how full its storage is.
     * Every column has a fixed width, so nothing shifts as numbers change.
     * It can be collapsed to just its header (it starts that way on phones).
     */
    var COLLAPSE_KEY = 'spaceCompanyRpg.resourcesCollapsed';
    var collapsed = (function () {
        try { var v = localStorage.getItem(COLLAPSE_KEY); if (v !== null) return v === '1'; } catch (e) { /* ignore */ }
        return window.matchMedia('(max-width: 640px), (max-height: 500px)').matches;
    }());
    // Rate per second, compact enough for a fixed-width column
    function rateText(v) {
        var a = Math.abs(v), t = a >= 1000 ? (Math.floor(a / 100) / 10) + 'k' : a >= 10 ? Math.round(a).toString() : (Math.round(a * 10) / 10).toString();
        return (v > 0 ? '+' : '−') + t + '/s';
    }
    function amount(n) {
        if (n >= 1e6) return (Math.floor(n / 1e5) / 10) + 'M';
        if (n >= 1e4) return (Math.floor(n / 100) / 10) + 'k';
        return U.fmt(n);
    }
    SC.renderResources = function () {
        var root = $('resources'), order = SC.data.resourceOrder, RES = SC.data.resources;
        var shown = order.filter(function (r) { return S.seen[r]; });
        root.style.display = shown.length ? '' : 'none';   // nothing to show until you've found something
        if (ui.dirtyResources) {
            root.classList.toggle('two-col', shown.length > 8);
            root.classList.toggle('collapsed', collapsed);
            root.innerHTML = '<button type="button" class="res-head" aria-expanded="' + !collapsed + '">Resources <span aria-hidden="true">' + (collapsed ? '▸' : '▾') + '</span></button>' +
                '<div class="res-grid">' + shown.map(function (r) {
                    var ico = SC.resourceIcon(r);
                    return '<div class="res" id="res_' + r + '">' +
                        (ico ? ico : '<i style="background:' + RES[r].color + '"></i>') +
                        '<span class="res-name">' + (RES[r].short || RES[r].name) + '</span>' +
                        '<span class="res-val" id="resv_' + r + '"></span><span class="res-trend" id="resr_' + r + '"></span>' +
                        '<span class="res-bar"><span id="resb_' + r + '" style="background:' + RES[r].color + '"></span></span></div>';
                }).join('') + '</div>';
            root.querySelector('.res-head').addEventListener('click', function () {
                collapsed = !collapsed;
                try { localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'); } catch (e) { /* ignore */ }
                ui.dirtyResources = true; SC.renderResources();
            });
            ui.dirtyResources = false;
        }
        if (collapsed) { ui.pulse = {}; return; }
        // A resource discovered since the panel was built: rebuild it next time round
        if (shown.some(function (r) { return !$('res_' + r); })) { ui.dirtyResources = true; return; }
        shown.forEach(function (r) {
            var cap = SC.cap(r), have = SC.have(r), rate = SC.rateOf(r), full = cap < Infinity && SC.isFull(r);
            var row = $('res_' + r);
            $('resv_' + r).textContent = amount(have);
            row.classList.toggle('full', full);
            $('resb_' + r).style.width = cap < Infinity ? Math.min(100, have / cap * 100).toFixed(1) + '%' : '0';
            var tr = $('resr_' + r), dir = rate >= 0.05 ? 'up' : rate <= -0.05 ? 'down' : '';
            tr.dataset.dir = dir; tr.textContent = dir ? rateText(rate) : '';
            row.title = RES[r].name + ': ' + U.fmt(have) + (cap < Infinity ? ' / ' + U.fmt(cap) : '') + (dir ? ' (' + (rate > 0 ? '+' : '') + U.fmt(rate) + '/s)' : '') + (full ? ' · storage full' : '');
            if (ui.pulse[r] && !SC.reducedMotion) { row.classList.remove('pop'); void row.offsetWidth; row.classList.add('pop'); }
        });
        ui.pulse = {};
    };

    // Phones and other small screens, where the quest and level cards start folded away
    var small = window.matchMedia('(max-width: 640px), (max-height: 500px)');
    // The quest card folds down to its title. What you choose sticks; until then it's folded on a phone
    var QUEST_KEY = 'spaceCompanyRpg.questCollapsed', questChoice = null, lastQuest;
    try { questChoice = localStorage.getItem(QUEST_KEY); } catch (e) { /* ignore */ }
    function questFolded() { return questChoice !== null ? questChoice === '1' : small.matches; }

    SC.renderQuest = function () {
        var q = SC.currentQuest(), el = $('quest'), folded = questFolded(), body;
        var intro = q && SC.inPrologue(), title = q ? q.title : 'Master of the galaxy', html;
        if (!q) body = '<div class="obj">Keep building, or visit the Overlord at the Galactic Core to ascend and begin a new life with Dark Matter.</div>';
        else {
            var prog = q.progress ? q.progress() : null;
            body = '<div class="title">' + title + '</div><div class="obj">' + q.obj() + '</div>' +
                (prog !== null ? '<div class="bar"><span style="width:' + Math.round(prog * 100) + '%"></span></div>' : '') +
                (intro ? '<button type="button" class="skip-intro">Skip the intro</button>' : '');
            // Side quests in progress, under the main quest
            var act = SC.sideActive();
            if (act.length) body += '<h2 class="side-h">Side quests</h2>' + act.map(function (id) {
                var ready = SC.sideReady(id);
                return '<div class="side-q' + (ready ? ' ready' : '') + '"><b>' + SC.data.sideQuests[id].title + '</b> ' + (ready ? 'Ready to hand in' : SC.sideObjective(id)) + '</div>';
            }).join('');
        }
        html = '<button type="button" class="q-head" aria-expanded="' + !folded + '"><span class="q-name">' + (folded ? title : intro ? 'Prologue' : 'Quest') + '</span><i aria-hidden="true">' + (folded ? '▸' : '▾') + '</i></button><div class="q-body">' + body + '</div>';
        el.classList.toggle('collapsed', folded);
        // Only touch the page when something changed, so a tap never lands on a button that's being replaced
        if (el._html !== html) { el._html = html; el.innerHTML = html; }
        // A new quest: a folded card flashes, so it isn't missed
        if (lastQuest !== undefined && lastQuest !== title) { el.classList.remove('fresh'); void el.offsetWidth; el.classList.add('fresh'); }
        lastQuest = title;
    };
    $('quest').addEventListener('click', function (e) {
        if (e.target.closest('.skip-intro')) { SC.skipPrologue(); return; }
        if (!e.target.closest('.q-head')) return;
        questChoice = questFolded() ? '0' : '1';
        try { localStorage.setItem(QUEST_KEY, questChoice); } catch (err) { /* ignore */ }
        SC.toggleMenu(false); SC.renderQuest();
    });
    small.addEventListener('change', function () { ui.dirtyQuest = true; });

    SC.renderLevel = function () {
        var pct = Math.round(S.xp / SC.xpForNext() * 100), el = $('level'), btn = $('menuBtn');
        var html = '<div class="row"><b>Level ' + S.level + '</b><small>' + Math.floor(S.xp) + ' / ' + SC.xpForNext() + ' XP</small></div>' +
            '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
            (S.meta && (S.meta.rebirths || S.meta.darkMatter) ? '<div class="row dm-row"><span>Dark Matter</span><b class="dm">' + S.meta.darkMatter + '</b></div>' +
                (S.meta.rebirths ? '<div class="row dm-row"><span>Life</span><b>' + (S.meta.rebirths + 1) + '</b></div>' : '') : '') +
            '<div class="row level-links"><button type="button" class="restart sound" aria-pressed="' + SC.soundOn() + '">Sound: ' + (SC.soundOn() ? 'on' : 'off') + '</button><button type="button" class="restart music" aria-pressed="' + SC.musicOn() + '">Music: ' + (SC.musicOn() ? 'on' : 'off') + '</button></div>' +
            '<div class="row level-links"><button type="button" class="restart again" title="Start the game over">Restart</button>' +
            '<a class="restart" href="classic/" title="The original Space Company">Classic game</a></div>';
        if (el._html !== html) { el._html = html; el.innerHTML = html; }
        var b = 'Lv ' + S.level + '<span class="xp" aria-hidden="true"><span style="width:' + pct + '%"></span></span>';
        if (btn._html !== b) { btn._html = b; btn.innerHTML = b; btn.setAttribute('aria-label', 'Level ' + S.level + ' and menu'); }
        // While you're placing something, the Build button is the way out (there's no Esc on a phone)
        var label = rt.buildMode ? 'Cancel' : 'Build';
        if ($('buildLabel').textContent !== label) $('buildLabel').textContent = label;
    };
    // The level card, behind its button on a small screen
    SC.toggleMenu = function (force) {
        var open = force !== undefined ? force : !$('level').classList.contains('open');
        $('level').classList.toggle('open', open); $('menuBtn').setAttribute('aria-expanded', String(open));
    };
    $('menuBtn').addEventListener('click', function () { SC.toggleMenu(); SC.toggleBuildMenu(false); });

    SC.renderBuild = function () {
        var btn = $('buildBtn');
        btn.style.display = (S.unlocked.length || SC.buildingCount('miner')) && !(SC.map().look || {}).room ? 'inline-flex' : 'none';
        var menu = $('buildMenu');
        if (!menu.classList.contains('open')) return;
        menu.innerHTML = '';
        // Only what can be built on this world; plans for other worlds wait until you're there
        var here = S.unlocked.filter(function (type) { return SC.data.buildableOn(type, S.map); });
        if (!here.length) {
            var note = document.createElement('p');
            note.className = 'bm-empty'; note.textContent = 'Nothing you can build here yet.';
            menu.appendChild(note);
        }
        here.forEach(function (type) {
            var def = SC.data.buildings[type], mult = SC.buildCostMult(type);
            var b = document.createElement('button');
            b.className = 'bm-item'; b.type = 'button'; b.setAttribute('role', 'menuitem');
            b.disabled = !SC.canAfford(def.cost, mult);
            var costHtml = Object.keys(def.cost).map(function (r) {
                var need = Math.ceil(def.cost[r] * mult);
                return '<span class="' + (!SC.enough(r, need) ? 'short' : '') + '">' + need + ' ' + SC.data.resources[r].name + '</span>';
            }).join(', ');
            var isNew = S.unseenUnlocks.indexOf(type) !== -1;
            b.appendChild(SC.buildingIcon(type));
            var info = document.createElement('div');
            info.innerHTML = '<div class="bm-name">' + def.name + (isNew ? '<span class="bm-new">New</span>' : '') + '</div>' +
                '<div class="bm-desc">' + def.desc + '</div><div class="bm-cost">' + costHtml + '</div>' +
                (SC.overCap(def.cost, mult).length ? '<div class="bm-note">Costs more than you can store: raise storage at the Warehouse</div>' : '');
            b.appendChild(info);
            b.addEventListener('click', function () { SC.toggleBuildMenu(false); if (rt.touchUsed) { SC.startPlacing(type); return; } rt.buildMode = type; SC.toast('Click ' + (def.over ? SC.data.nodes[def.over].called || 'a ' + def.over : def.on && SC.placesFor(type) ? SC.depositOf(def.on, S.map).name : 'open ground') + ' to place a ' + def.name + ' (Esc to cancel)'); SC.renderLevel(); });
            menu.appendChild(b);
        });
        S.unseenUnlocks = S.unseenUnlocks.filter(function (type) { return here.indexOf(type) === -1; });
        layoutBuildMenu(menu, here.length);
    };

    // As many columns as it takes for everything to fit on screen (up to what's wide enough)
    function layoutBuildMenu(menu, n) {
        var COL = 300;
        menu.style.setProperty('--cols', 1); menu.style.width = '';
        var first = menu.querySelector('.bm-item');
        if (!first || n < 2) return;
        var itemH = 0;
        menu.querySelectorAll('.bm-item').forEach(function (el) { itemH = Math.max(itemH, el.offsetHeight + 2); });
        var availH = window.innerHeight - 140 - 16, maxCols = Math.max(1, Math.floor((window.innerWidth - 24) / COL));
        var cols = Math.min(maxCols, Math.ceil(n / Math.max(1, Math.floor(availH / itemH))));
        if (cols > 1) { menu.style.setProperty('--cols', cols); menu.style.width = (cols * COL + 16) + 'px'; }
    }
    window.addEventListener('resize', function () { if ($('buildMenu').classList.contains('open')) SC.renderBuild(); });

    SC.toggleBuildMenu = function (force) {
        var menu = $('buildMenu');
        var open = force !== undefined ? force : !menu.classList.contains('open');
        menu.classList.toggle('open', open);
        $('buildBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { rt.buildMode = null; SC.renderBuild(); var first = menu.querySelector('button:not(:disabled)'); if (first) first.focus(); }
    };
    $('buildBtn').addEventListener('click', function () {
        if (rt.buildMode) { rt.buildMode = null; SC.renderLevel(); return; }
        SC.toggleMenu(false); SC.toggleBuildMenu();
    });
    $('level').addEventListener('click', function (e) { if (e.target.closest('button.sound')) { SC.toggleSound(); SC.renderLevel(); } else if (e.target.closest('button.music')) { SC.toggleMusic(); SC.renderLevel(); } else if (e.target.closest('button.again')) SC.restart(false); });
}(SC));
