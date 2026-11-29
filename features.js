/*
 * features.js
 * Finishes several features from the roadmap that were never completed:
 *  - Buy x10 / x100 / Max buttons for every machine
 *  - Machine Overview tab
 *  - Recycling (refund 50% when destroying machines, Hyacinite upgrade)
 *  - Random events
 *  - Remember the tab you were on when you load the game
 */

Game.features = (function(){

    var instance = {
        machines: [],          // scraped machine definitions
        overviewBuilt: false,
        eventTimer: 0,
        nextEventIn: 0,
        activeEvent: null,
        boostTimer: 0
    };

    var MAX_BULK = 10000;

    function capitalise(s) {
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    function fmt(value) {
        if (typeof value !== 'number' || isNaN(value)) return '0';
        var digits = Math.abs(value) < 10 && value % 1 !== 0 ? 1 : 0;
        return Game.settings.format(value, digits);
    }

    function isHidden(el) {
        while (el && el !== document.body) {
            if (el.classList && el.classList.contains('hidden')) return true;
            el = el.parentNode;
        }
        return false;
    }

    /*********************
    ** Bulk buying      **
    *********************/

    // Calls a legacy "getX()" function up to `amount` times, stopping as soon
    // as a purchase fails (count stops increasing). Returns number bought.
    instance.buyMany = function(fnName, id, amount) {
        var fn = window[fnName];
        if (typeof fn !== 'function') return 0;
        var limit = amount === 'max' ? MAX_BULK : amount;
        var bought = 0;
        for (var i = 0; i < limit; i++) {
            var before = window[id];
            fn();
            if (window[id] === before) break;
            bought++;
        }
        if (bought > 0) {
            refreshPerSec(1);
        }
        return bought;
    };

    instance.destroyMany = function(id, amount) {
        var limit = amount === 'max' ? window[id] : amount;
        for (var i = 0; i < limit && window[id] > 0; i++) {
            destroyMachine(id);
        }
    };

    // Refund half the cost of the machine that was just removed.
    // Must be called after the count has been decremented and costs updated,
    // at which point the cost globals hold the price of the removed machine.
    instance.recycleRefund = function(id) {
        var refunded = [];
        for (var key in RESOURCE) {
            var res = RESOURCE[key];
            var costVar = id + capitalise(res) + 'Cost';
            if (typeof window[costVar] === 'number' && window[costVar] > 0) {
                var amount = Math.floor(window[costVar] * 0.5);
                Game.resources.addResource(res, amount);
                refunded.push(res);
            }
        }
        return refunded;
    };

    /*********************
    ** Machine scraping **
    *********************/

    instance.scrapeMachines = function() {
        var list = [];
        var buttons = document.querySelectorAll('#resources button[onclick^="destroyMachine("]');
        for (var i = 0; i < buttons.length; i++) {
            var btn = buttons[i];
            var match = btn.getAttribute('onclick').match(/destroyMachine\('(\w+)'\)/);
            if (!match) continue;
            var id = match[1];

            var cell = btn.parentNode;
            var buyBtn = null;
            var cellButtons = cell.querySelectorAll('button[onclick]');
            for (var j = 0; j < cellButtons.length; j++) {
                var m = cellButtons[j].getAttribute('onclick').match(/^(get\w+)\(\)$/);
                if (m) { buyBtn = cellButtons[j]; break; }
            }
            if (!buyBtn) continue;
            var fnName = buyBtn.getAttribute('onclick').match(/^(get\w+)\(\)$/)[1];

            var pane = btn.closest('.tab-pane');
            var resource = pane ? pane.id.replace(/Tab$/, '') : 'other';
            var header = cell.querySelector('h3');
            var name = header ? header.textContent.split(':')[0].trim() : id;
            var row = btn.closest('tr');

            var inputs = [];
            var allRes = Object.keys(RESOURCE).map(function(k){ return RESOURCE[k]; });
            for (var r = 0; r < allRes.length; r++) {
                var inVar = id + capitalise(allRes[r]) + 'Input';
                if (typeof window[inVar] === 'number') {
                    inputs.push({resource: allRes[r], variable: inVar});
                }
            }

            list.push({
                id: id,
                name: name,
                resource: resource,
                fnName: fnName,
                row: row,
                buyButton: buyBtn,
                inputs: inputs
            });

            this.addBulkButtons(buyBtn, fnName, id);
        }
        this.machines = list;
    };

    instance.addBulkButtons = function(buyBtn, fnName, id) {
        if (buyBtn.getAttribute('data-bulk') === '1') return;
        buyBtn.setAttribute('data-bulk', '1');
        var group = document.createElement('span');
        group.className = 'bulk-buy';
        [10, 100, 'max'].forEach(function(amount){
            var b = document.createElement('button');
            b.className = 'btn btn-default btn-bulk';
            b.textContent = amount === 'max' ? 'Max' : '×' + amount;
            b.title = amount === 'max' ? 'Buy as many as you can afford' : 'Buy up to ' + amount;
            b.onclick = function(){ Game.features.buyMany(fnName, id, amount); };
            group.appendChild(b);
        });
        buyBtn.parentNode.insertBefore(group, buyBtn.nextSibling);
    };

    /*********************
    ** Machine Overview **
    *********************/

    var resourceLabels = {
        plasma: 'Plasma', energy: 'Energy', uranium: 'Uranium', lava: 'Lava', oil: 'Oil',
        metal: 'Metal', gem: 'Gems', charcoal: 'Charcoal', wood: 'Wood', silicon: 'Silicon',
        lunarite: 'Lunarite', methane: 'Methane', titanium: 'Titanium', gold: 'Gold',
        silver: 'Silver', hydrogen: 'Hydrogen', helium: 'Helium', ice: 'Ice', meteorite: 'Meteorite'
    };

    // Discovery order of resources (falls back to page order if discovery.js is absent)
    function resourceOrder(machines) {
        var order = Game.discovery && Game.discovery.RESOURCE_ORDER ? Game.discovery.RESOURCE_ORDER.map(function(r){ return r.id; }) : [];
        machines.forEach(function(m){ if (order.indexOf(m.resource) === -1) order.push(m.resource); });
        return order;
    }

    function lockSvg() {
        return '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    }

    // The Machines tab is a discovery board: one line per resource, one slot per machine tier.
    // Owned machines fill their slot; locked ones stay as empty slots saying what unlocks them.
    instance.buildOverview = function() {
        var root = document.getElementById('machineOverview');
        if (!root) return;

        var byResource = {};
        for (var i = 0; i < this.machines.length; i++) {
            var m = this.machines[i];
            (byResource[m.resource] = byResource[m.resource] || []).push(m);
        }
        var order = resourceOrder(this.machines);

        var html = [];
        html.push('<div class="mo-header">');
        html.push('<h2>Machines</h2>');
        html.push('<p class="text-muted">Every machine slot in your empire. Fill the empty ones to grow.</p>');
        html.push('<div class="mo-summary" id="moSummary"></div>');
        html.push('</div>');
        html.push('<div class="mo-board">');
        for (var o = 0; o < order.length; o++) {
            var res = order[o];
            var list = byResource[res];
            if (!list) continue;
            var nav = document.getElementById(res + 'Nav');
            var icon = nav && nav.querySelector('img') ? nav.querySelector('img').getAttribute('src') : '';
            var tiered = list.some(function(x){ return /Tier\d$/.test(x.row.id); });
            html.push('<section class="mo-line" id="mo_line_' + res + '">');
            html.push('<div class="mo-res">' + (icon ? '<img src="' + icon + '" alt="">' : '') +
                '<div><div class="mo-title">' + (resourceLabels[res] || capitalise(res)) + '</div>' +
                '<div class="mo-rate" id="mo_rate_' + res + '"></div>' +
                '<div class="mo-found" id="mo_found_' + res + '"></div></div></div>');
            html.push('<div class="mo-slots" style="--slots:' + Math.max(5, list.length) + '">');
            for (var k = 0; k < list.length; k++) {
                var mm = list[k];
                var t = mm.row.id.match(/Tier(\d)$/);
                mm.tier = t ? 'T' + t[1] : (tiered ? 'T1' : String(k + 1));
                html.push('<div class="mo-slot" id="mo_slot_' + mm.id + '">');
                html.push('<div class="mo-slot-top"><span class="mo-tier">' + mm.tier + '</span><span class="mo-count" id="mo_count_' + mm.id + '">0</span></div>');
                html.push('<div class="mo-open">');
                html.push('<div class="mo-name">' + mm.name + '</div>');
                html.push('<div class="mo-io" id="mo_io_' + mm.id + '"></div>');
                html.push('<div class="mo-actions">' +
                    '<button class="btn btn-default btn-xs" onclick="Game.features.destroyMany(\'' + mm.id + '\', 1)" title="Destroy one" aria-label="Destroy one ' + mm.name + '">−1</button>' +
                    '<button class="btn btn-default btn-xs" onclick="Game.features.buyMany(\'' + mm.fnName + '\', \'' + mm.id + '\', 1)" title="Buy one">+1</button>' +
                    '<button class="btn btn-default btn-xs" onclick="Game.features.buyMany(\'' + mm.fnName + '\', \'' + mm.id + '\', 10)" title="Buy up to 10">+10</button>' +
                    '<button class="btn btn-primary btn-xs" onclick="Game.features.buyMany(\'' + mm.fnName + '\', \'' + mm.id + '\', \'max\')" title="Buy as many as you can afford">Max</button>' +
                    '</div>');
                html.push('</div>');
                html.push('<div class="mo-closed"><div class="mo-name">??? </div><div class="mo-hint">' + lockSvg() + ' <span id="mo_hint_' + mm.id + '"></span></div></div>');
                html.push('</div>');
            }
            html.push('</div></section>');
        }
        html.push('<div class="mo-undiscovered" id="moUndiscovered"></div>');
        html.push('</div>');
        root.innerHTML = html.join('');
        this.overviewBuilt = true;
    };

    instance.updateOverview = function() {
        if (!this.overviewBuilt) return;
        var pane = document.getElementById('machineTab');
        if (!pane || !pane.classList.contains('active')) return;

        var owned = 0, open = 0, total = this.machines.length, hiddenResources = 0;
        var perRes = {};
        for (var i = 0; i < this.machines.length; i++) {
            var m = this.machines[i];
            var slot = document.getElementById('mo_slot_' + m.id);
            if (!slot) continue;
            var nav = document.getElementById(m.resource + 'Nav');
            var discovered = !(nav && nav.classList.contains('hidden'));
            var locked = !discovered || m.row.classList.contains('hidden');
            var stats = perRes[m.resource] = perRes[m.resource] || { open: 0, total: 0, discovered: discovered };
            stats.total++;
            slot.classList.toggle('is-locked', locked);
            slot.classList.toggle('is-new', !locked && m.row.classList.contains('is-new'));
            if (locked) {
                var hintEl = document.getElementById('mo_hint_' + m.id);
                var hint = Game.discovery ? Game.discovery.hintFor(m.row.id || m.id) : 'Keep progressing';
                if (hintEl && hintEl.textContent !== hint) hintEl.textContent = hint;
                continue;
            }
            stats.open++; open++;

            var count = window[m.id] || 0;
            owned += count;
            document.getElementById('mo_count_' + m.id).textContent = fmt(count);
            slot.classList.toggle('mo-owned', count > 0);

            var io = [];
            var out = window[m.id + 'Output'];
            if (typeof out === 'number') io.push('<span class="mo-out">+' + fmt(out) + ' ' + (resourceLabels[m.resource] || m.resource) + '/s</span>');
            for (var j = 0; j < m.inputs.length; j++) {
                io.push('<span class="mo-in">−' + fmt(window[m.inputs[j].variable]) + ' ' + (resourceLabels[m.inputs[j].resource] || m.inputs[j].resource) + '/s</span>');
            }
            var ioEl = document.getElementById('mo_io_' + m.id);
            var ioHtml = io.join(' ');
            if (ioEl.innerHTML !== ioHtml) ioEl.innerHTML = ioHtml;
        }

        for (var res in perRes) {
            var line = document.getElementById('mo_line_' + res);
            if (!line) continue;
            var st = perRes[res];
            line.style.display = st.discovered ? '' : 'none';
            if (!st.discovered) { hiddenResources++; continue; }
            var rate = window[res + 'ps'];
            var rateEl = document.getElementById('mo_rate_' + res);
            if (rateEl && typeof rate === 'number') {
                rateEl.textContent = (rate >= 0 ? '+' : '') + fmt(rate) + '/s';
                rateEl.className = 'mo-rate ' + (rate < 0 ? 'neg' : 'pos');
            }
            var foundEl = document.getElementById('mo_found_' + res);
            if (foundEl) foundEl.textContent = st.open + ' / ' + st.total + ' unlocked';
        }

        var summary = document.getElementById('moSummary');
        if (summary) {
            summary.innerHTML = '<span><b>' + open + ' / ' + total + '</b> machines unlocked</span>' +
                '<span><b>' + fmt(owned) + '</b> built</span>' +
                '<span><b>' + fmt(energyps) + '</b> net energy/s</span>' +
                '<span><b>' + fmt(scienceps) + '</b> science/s</span>';
        }
        var und = document.getElementById('moUndiscovered');
        if (und) {
            und.innerHTML = hiddenResources > 0 ? lockSvg() + ' ' + hiddenResources + ' more resource' + (hiddenResources === 1 ? '' : 's') + ' to discover, each with its own machines.' : '';
            und.style.display = hiddenResources > 0 ? '' : 'none';
        }
    };

    instance.updateMachineTabVisibility = function() {
        var li = document.getElementById('machineTopTab');
        if (!li) return;
        if (researchUnlocked || Game.constants.enableMachineTab) {
            li.style.display = '';
        } else {
            li.style.display = 'none';
        }
    };

    /*********************
    ** Random events    **
    *********************/

    function unlockedResources() {
        var list = [];
        var all = ['uranium', 'lava', 'oil', 'metal', 'gem', 'charcoal', 'wood', 'silicon', 'lunarite',
            'methane', 'titanium', 'gold', 'silver', 'hydrogen', 'helium', 'ice', 'meteorite'];
        for (var i = 0; i < all.length; i++) {
            var nav = document.getElementById(all[i] + 'Nav');
            if (nav && !nav.classList.contains('hidden')) list.push(all[i]);
        }
        return list;
    }

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    var eventTypes = [
        {
            id: 'meteorShower',
            title: 'Meteor Shower',
            text: function(e){ return 'A shower of mineral-rich debris rains over your operations. Scoop up <b>' + fmt(e.amount) + ' ' + resourceLabels[e.resource] + '</b>!'; },
            prepare: function(){
                var candidates = unlockedResources().filter(function(r){ return window[r + 'ps'] > 0; });
                if (candidates.length === 0) return null;
                var r = pick(candidates);
                var amount = Math.max(window[r + 'ps'] * 120, getStorage(r) * 0.1) * eventBoost;
                return {resource: r, amount: Math.floor(amount)};
            },
            claim: function(e){ Game.resources.addResource(e.resource, e.amount); }
        },
        {
            id: 'supplyDrop',
            title: 'Supply Drop',
            text: function(e){ return 'An allied freighter offers surplus cargo: ' + e.parts.map(function(p){ return '<b>' + fmt(p.amount) + ' ' + resourceLabels[p.resource] + '</b>'; }).join(', ') + '.'; },
            prepare: function(){
                var res = unlockedResources();
                if (res.length === 0) return null;
                var parts = [];
                for (var i = 0; i < Math.min(3, res.length); i++) {
                    var r = res.splice(Math.floor(Math.random() * res.length), 1)[0];
                    parts.push({resource: r, amount: Math.floor(getStorage(r) * 0.15 * eventBoost)});
                }
                return {parts: parts};
            },
            claim: function(e){
                for (var i = 0; i < e.parts.length; i++) Game.resources.addResource(e.parts[i].resource, e.parts[i].amount);
            }
        },
        {
            id: 'solarFlare',
            title: 'Solar Flare',
            text: function(){ return 'A massive solar flare supercharges your machines. <b>Double production for ' + (60 * eventBoost) + ' seconds!</b>'; },
            prepare: function(){ return {}; },
            claim: function(){
                eventProductionBoost = 2;
                instance.boostTimer = 60 * eventBoost;
                refreshPerSec(1);
            }
        },
        {
            id: 'breakthrough',
            title: 'Eureka!',
            text: function(e){ return 'One of your scientists has a flash of inspiration. Gain <b>' + fmt(e.amount) + ' Science</b>.'; },
            prepare: function(){
                if (!researchUnlocked) return null;
                return {amount: Math.floor(Math.max(scienceps * 180, 25) * eventBoost)};
            },
            claim: function(e){ science += e.amount; }
        }
    ];

    instance.scheduleNextEvent = function() {
        // 4 - 8 minutes, faster with Eye of the Overlord
        this.nextEventIn = (240 + Math.random() * 240) / eventBoost;
        this.eventTimer = 0;
    };

    instance.triggerEvent = function(forceType) {
        if (this.activeEvent) return;
        var types = eventTypes.slice();
        var type, data;
        for (var tries = 0; tries < 10 && types.length; tries++) {
            type = forceType ? eventTypes.filter(function(t){ return t.id === forceType; })[0] : types.splice(Math.floor(Math.random() * types.length), 1)[0];
            data = type.prepare();
            if (data) break;
            if (forceType) return;
        }
        if (!data) return;

        this.activeEvent = {type: type, data: data, remaining: 45};
        var box = document.getElementById('eventBanner');
        box.innerHTML =
            '<div class="event-title"><span class="glyphicon glyphicon-flash"></span> ' + type.title + '</div>' +
            '<div class="event-text">' + type.text(data) + '</div>' +
            '<div class="event-actions">' +
                '<button class="btn btn-primary btn-sm" onclick="Game.features.claimEvent()">Claim</button>' +
                '<button class="btn btn-default btn-sm" onclick="Game.features.dismissEvent()">Ignore</button>' +
                '<div class="event-timer"><div id="eventTimerBar"></div></div>' +
            '</div>';
        box.classList.add('show');
    };

    instance.claimEvent = function() {
        if (!this.activeEvent) return;
        this.activeEvent.type.claim(this.activeEvent.data);
        this.dismissEvent();
    };

    instance.dismissEvent = function() {
        this.activeEvent = null;
        var box = document.getElementById('eventBanner');
        if (box) box.classList.remove('show');
        this.scheduleNextEvent();
    };

    instance.updateEvents = function(delta) {
        if (this.boostTimer > 0) {
            this.boostTimer -= delta;
            if (this.boostTimer <= 0) {
                this.boostTimer = 0;
                eventProductionBoost = 1;
                refreshPerSec(1);
            }
        }
        var boostEl = document.getElementById('boostIndicator');
        if (boostEl) {
            if (this.boostTimer > 0) {
                boostEl.classList.remove('hidden');
                boostEl.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 6-8H8l1-6z" fill="currentColor"/></svg> Double production · ' + Math.ceil(this.boostTimer) + 's';
            } else {
                boostEl.classList.add('hidden');
            }
        }

        if (this.activeEvent) {
            this.activeEvent.remaining -= delta;
            var bar = document.getElementById('eventTimerBar');
            if (bar) bar.style.width = Math.max(0, this.activeEvent.remaining / 45 * 100) + '%';
            if (this.activeEvent.remaining <= 0) this.dismissEvent();
            return;
        }

        if (Game.settings.entries.randomEvents === false) return;
        this.eventTimer += delta;
        if (this.eventTimer >= this.nextEventIn) {
            this.triggerEvent();
            if (!this.activeEvent) this.scheduleNextEvent();
        }
    };

    /*********************
    ** Last tab memory  **
    *********************/

    instance.restoreLastTab = function() {
        var target = Game.settings.entries.lastTab;
        if (!target || target === '#resources') return;
        var link = $('#tabList a[href="' + target + '"]');
        if (link.length && !isHidden(link[0]) && link.parent().css('display') !== 'none') {
            link.tab('show');
        }
    };

    /*********************
    ** Lifecycle        **
    *********************/

    instance.initialise = function() {
        this.scrapeMachines();
        this.buildOverview();
        this.updateMachineTabVisibility();
        this.scheduleNextEvent();

        $('#tabList').on('shown.bs.tab', 'a[data-toggle="tab"]', function(e){
            Game.settings.set('lastTab', $(e.target).attr('href'));
            if ($(e.target).attr('href') === '#machineTab') Game.features.updateOverview();
        });

        this.restoreLastTab();
    };

    instance.update = function(delta) {
        this.updateMachineTabVisibility();
        this.updateOverview();
        this.updateEvents(delta);
    };

    return instance;
}());
