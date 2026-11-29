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

    SC.renderResources = function () {
        var root = $('resources'), order = SC.data.resourceOrder, RES = SC.data.resources;
        if (ui.dirtyResources) {
            var shown = order.filter(function (r) { return S.seen[r]; });
            // Once there are lots of resources, chips drop their names (still on hover) to stay out of the way
            root.classList.toggle('compact', shown.length > 9);
            root.innerHTML = shown.map(function (r) {
                var ico = Art.icon(r);
                return '<span class="res panel" id="res_' + r + '" title="' + RES[r].name + '">' + (ico ? '<img class="res-icon" src="' + ico + '" alt="' + RES[r].name + '">' : '<i style="background:' + RES[r].color + '"></i>') +
                    '<span class="res-name">' + RES[r].name + '</span> <span id="resv_' + r + '"></span><small id="resr_' + r + '"></small></span>';
            }).join('');
            ui.dirtyResources = false;
        }
        order.forEach(function (r) {
            if (!S.seen[r]) return;
            var cap = SC.cap(r);
            $('resv_' + r).textContent = U.fmt(SC.have(r)) + (cap < Infinity ? ' / ' + U.fmt(cap) : '');
            $('res_' + r).classList.toggle('full', cap < Infinity && SC.isFull(r));
            var rate = SC.rateOf(r), rateEl = $('resr_' + r);
            rateEl.textContent = Math.abs(rate) >= 0.05 ? (rate > 0 ? '+' : '') + U.fmt(rate) + '/s' : '';
            rateEl.classList.toggle('neg', rate < -0.05);
            if (ui.pulse[r] && !SC.reducedMotion) {
                var el = $('res_' + r); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
            }
        });
        ui.pulse = {};
    };

    SC.renderQuest = function () {
        var q = SC.currentQuest(), el = $('quest');
        if (!q) { el.innerHTML = '<h2>Quest</h2><div class="title">All done</div><div class="obj">You\'ve reached the end of the game so far.</div>'; return; }
        var prog = q.progress ? q.progress() : null;
        el.innerHTML = '<h2>Quest</h2><div class="title">' + q.title + '</div><div class="obj">' + q.obj() + '</div>' +
            (prog !== null ? '<div class="bar"><span style="width:' + Math.round(prog * 100) + '%"></span></div>' : '');
    };

    SC.renderLevel = function () {
        $('level').innerHTML = '<div class="row"><b>Level ' + S.level + '</b><small>' + Math.floor(S.xp) + ' / ' + SC.xpForNext() + ' XP</small></div>' +
            '<div class="bar"><span style="width:' + Math.round(S.xp / SC.xpForNext() * 100) + '%"></span></div>' +
            '<button type="button" class="restart" title="Start the game over">Restart</button>';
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
                return '<span class="' + (SC.have(r) < need ? 'short' : '') + '">' + need + ' ' + SC.data.resources[r].name + '</span>';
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
