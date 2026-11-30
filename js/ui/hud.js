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
        return window.innerWidth < 640;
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
                    var ico = Art.icon(r);
                    return '<div class="res" id="res_' + r + '">' +
                        (ico ? '<img class="res-icon" src="' + ico + '" alt="">' : '<i style="background:' + RES[r].color + '"></i>') +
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

    SC.renderQuest = function () {
        var q = SC.currentQuest(), el = $('quest');
        if (!q) { el.innerHTML = '<h2>Quest</h2><div class="title">Master of the galaxy</div><div class="obj">Keep building, or visit the Overlord at the Galactic Core to ascend and begin a new life with Dark Matter.</div>'; return; }
        var prog = q.progress ? q.progress() : null, intro = SC.inPrologue();
        el.innerHTML = '<h2>' + (intro ? 'Prologue' : 'Quest') + '</h2><div class="title">' + q.title + '</div><div class="obj">' + q.obj() + '</div>' +
            (prog !== null ? '<div class="bar"><span style="width:' + Math.round(prog * 100) + '%"></span></div>' : '') +
            (intro ? '<button type="button" class="skip-intro">Skip the intro</button>' : '');
        // Side quests in progress, under the main quest
        var act = SC.sideActive();
        if (act.length) {
            el.insertAdjacentHTML('beforeend', '<h2 class="side-h">Side quests</h2>' + act.map(function (id) {
                var ready = SC.sideReady(id);
                return '<div class="side-q' + (ready ? ' ready' : '') + '"><b>' + SC.data.sideQuests[id].title + '</b> ' + (ready ? 'Ready to hand in' : SC.sideObjective(id)) + '</div>';
            }).join(''));
        }
        var skip = el.querySelector('.skip-intro');
        if (skip) skip.addEventListener('click', function () { SC.skipPrologue(); });
    };

    SC.renderLevel = function () {
        $('level').innerHTML = '<div class="row"><b>Level ' + S.level + '</b><small>' + Math.floor(S.xp) + ' / ' + SC.xpForNext() + ' XP</small></div>' +
            '<div class="bar"><span style="width:' + Math.round(S.xp / SC.xpForNext() * 100) + '%"></span></div>' +
            (S.meta && (S.meta.rebirths || S.meta.darkMatter) ? '<div class="row dm-row"><span>Dark Matter</span><b class="dm">' + S.meta.darkMatter + '</b></div>' +
                (S.meta.rebirths ? '<div class="row dm-row"><span>Life</span><b>' + (S.meta.rebirths + 1) + '</b></div>' : '') : '') +
            '<div class="row level-links"><button type="button" class="restart" title="Start the game over">Restart</button>' +
            '<a class="restart" href="classic/" title="The original Space Company">Classic game</a></div>';
    };

    function iconCanvas(type) {
        var c = document.createElement('canvas'); c.width = 76; c.height = 76;
        var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
        var img = SC.buildingIcon(type);
        // Whole-pixel scaling where it fits; tall sprites (Labs, Wonders) are shrunk to fit instead
        var big = Math.max(img.width, img.height), k = big <= 60 ? Math.floor(60 / big) : 68 / big;
        g.imageSmoothingEnabled = k < 1 ? true : false;
        g.drawImage(img, Math.round((76 - img.width * k) / 2), Math.round((76 - img.height * k) / 2), img.width * k, img.height * k);
        return c;
    }

    SC.renderBuild = function () {
        var btn = $('buildBtn');
        btn.style.display = S.unlocked.length || SC.buildingCount('miner') ? 'inline-flex' : 'none';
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
            b.appendChild(iconCanvas(type));
            var info = document.createElement('div');
            info.innerHTML = '<div class="bm-name">' + def.name + (isNew ? '<span class="bm-new">New</span>' : '') + '</div>' +
                '<div class="bm-desc">' + def.desc + '</div><div class="bm-cost">' + costHtml + '</div>' +
                (SC.overCap(def.cost, mult).length ? '<div class="bm-note">Costs more than you can store: raise storage at the Warehouse</div>' : '');
            b.appendChild(info);
            b.addEventListener('click', function () { rt.buildMode = type; SC.toggleBuildMenu(false); SC.toast('Click open ground to place a ' + def.name + ' (Esc to cancel)'); });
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
    $('buildBtn').addEventListener('click', function () { SC.toggleBuildMenu(); });
    $('level').addEventListener('click', function (e) { if (e.target.classList.contains('restart')) SC.restart(false); });
}(SC));
