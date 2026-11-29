/*
 * discovery.js
 * Makes progression visible in the layout itself:
 *  - The resource sidebar ends in a "frontier": silhouettes of the next
 *    resources to discover, with what reveals each one, and a found/total count.
 *  - Every resource page reads as a ladder: machines carry their tier, and
 *    tiers you have not unlocked stay in the list as locked rungs that say
 *    what unlocks them.
 *  - Anything that appears during play is marked "New" (and so is the
 *    resource it appeared under) until you have looked at it.
 */

Game.discovery = (function(){

    var instance = {
        rungs: [],          // {row, rung, index}
        tracked: [],        // elements whose hidden -> visible change we mark as new
        wasVisible: {},
        frontierEl: null,
        hints: {}
    };

    // The order resources are normally discovered in, with what reveals each one
    var RESOURCE_ORDER = [
        { id: 'metal' }, { id: 'gem' }, { id: 'wood' },
        { id: 'energy',    hint: 'Research "Basic Energy Production"' },
        { id: 'charcoal',  hint: 'Research "Basic Energy Production"' },
        { id: 'oil',       hint: 'Research "Oil Processing"' },
        { id: 'lunarite',  hint: 'Explore the Moon' },
        { id: 'methane',   hint: 'Explore Venus' },
        { id: 'titanium',  hint: 'Explore Mars' },
        { id: 'silicon',   hint: 'Explore Mars' },
        { id: 'gold',      hint: 'Explore the Asteroid Belt' },
        { id: 'silver',    hint: 'Explore the Asteroid Belt' },
        { id: 'uranium',   hint: 'Activate the Precious Wonder' },
        { id: 'lava',      hint: 'Activate the Energetic Wonder' },
        { id: 'hydrogen',  hint: 'Explore Jupiter' },
        { id: 'helium',    hint: 'Explore Saturn' },
        { id: 'ice',       hint: 'Explore Pluto' },
        { id: 'plasma',    hint: 'Research "Plasma Tier 1 Technology"' },
        { id: 'meteorite', hint: 'Research "Meteorite"' }
    ];

    // Unlocks that do not come from a research's newResources list
    var STATIC_HINTS = [
        [/^(oil|metal|gem|charcoal|wood)Tier2$/, 'Research "Resource Machines"'],
        [/^(oil|metal|gem|charcoal|wood)StorageUpgrade$/, 'Research "Storage Upgrades"'],
        [/^plasmaTier3$/, 'Spend Dark Matter on "Tier 3 Plasma" (Prasnian Empire)'],
        [/^meteoriteTier3$/, 'Spend Dark Matter on "Meteorite Tier 3" (Moviton Syndicate)'],
        [/^meteoriteTier4$/, 'Spend Dark Matter on "Meteorite Tier 4" (Moviton Syndicate)'],
        [/^batteriesT5$/, 'Spend Dark Matter on "Tier 5 Batteries" (Kitrinos Corporation)'],
        [/Tier3$/, 'Activate the Technological Wonder'],
        [/Tier4$/, 'Activate the Meteorite Wonder'],
        [/Tier5$/, 'Spend Dark Matter on "Tier 5 Machines" (Kitrinos Corporation)'],
        [/^solarPower$/, 'Research "Solar Panels"'],
        [/^methanePower$/, 'Explore Venus'],
        [/^nuclearPower$/, 'Activate the Precious Wonder'],
        [/^magmaticPower$/, 'Activate the Energetic Wonder'],
        [/^fusionPower$/, 'Explore Jupiter'],
        [/StorageUpgrade$/, 'Research "Storage Upgrades"']
    ];

    function isHidden(el) {
        while (el && el !== document.body) {
            if (el.classList && el.classList.contains('hidden')) return true;
            if (el.style && el.style.display === 'none') return true;
            el = el.parentNode;
        }
        return false;
    }

    function rowHidden(row) {
        return row.classList.contains('hidden');
    }

    function lockIcon() {
        return '<svg class="lock-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
            '<rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
            '<path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    }

    instance.buildHints = function() {
        var hints = {};
        for (var techId in Game.techData) {
            var tech = Game.techData[techId];
            if (!tech || !tech.newResources) continue;
            for (var i = 0; i < tech.newResources.length; i++) {
                hints[tech.newResources[i]] = 'Research "' + tech.name + '"';
            }
        }
        this.hints = hints;
    };

    instance.hintFor = function(id) {
        if (this.hints[id]) return this.hints[id];
        for (var i = 0; i < STATIC_HINTS.length; i++) {
            if (STATIC_HINTS[i][0].test(id)) return STATIC_HINTS[i][1];
        }
        return 'Keep expanding your company to discover this';
    };

    function rungLabel(id) {
        var m;
        if ((m = id.match(/Tier(\d)$/))) return 'Tier ' + m[1] + ' machine';
        if ((m = id.match(/^batteries(?:T(\d))?$/))) return 'Battery, tier ' + (m[1] || 1);
        if (/^plasmaStorageUnits/.test(id)) return 'Plasma storage';
        if (/Power$/.test(id)) return 'Power source';
        if (/StorageUpgrade$/.test(id)) return 'Storage upgrade';
        return 'Undiscovered';
    }

    /*************************
    ** Ladders on each page **
    *************************/

    instance.buildLadders = function() {
        var panes = document.querySelectorAll('#resourceTabParent > .tab-pane');
        for (var p = 0; p < panes.length; p++) {
            var rows = panes[p].querySelectorAll('.container > table > tbody > tr');
            var hasTiers = false;
            for (var r = 0; r < rows.length; r++) if (/Tier\d$/.test(rows[r].id)) { hasTiers = true; break; }

            for (var i = 0; i < rows.length; i++) {
                var row = rows[i];
                var h3 = row.querySelector('h3');

                // Tier markers on machine rows
                var tierMatch = row.id.match(/Tier(\d)$/);
                if (h3 && tierMatch) {
                    h3.setAttribute('data-tier', 'T' + tierMatch[1]);
                } else if (h3 && hasTiers && !row.id && row.querySelector('button[onclick^="get"]')) {
                    h3.setAttribute('data-tier', 'T1');
                }

                // Locked rung after every row that is still waiting to be unlocked
                if (!row.id || !rowHidden(row)) continue;
                var label = rungLabel(row.id);
                if (label === 'Undiscovered' && !/Tier|Power|Storage|batteries/.test(row.id)) continue;
                var rung = document.createElement('tr');
                rung.className = 'locked-rung';
                rung.setAttribute('data-for', row.id);
                var tier = row.id.match(/Tier(\d)$/);
                rung.innerHTML = '<td><div class="rung">' +
                    '<span class="rung-tier">' + (tier ? 'T' + tier[1] : lockIcon()) + '</span>' +
                    '<span class="rung-text"><span class="rung-name">' + label + (/machine|Power source/.test(label) ? ' <span class="rung-unknown">???</span>' : '') + '</span>' +
                    '<span class="rung-hint">' + lockIcon() + ' ' + this.hintFor(row.id) + '</span>' +
                    (/^Research/.test(this.hintFor(row.id)) ? '<span class="rung-prereq">Build a Miner first to open the Research tab.</span>' : '') +
                    '</span>' +
                    '</div></td>';
                row.parentNode.insertBefore(rung, row.nextSibling);
                this.rungs.push({ row: row, rung: rung });
            }
        }
    };

    instance.updateLadders = function() {
        $('body').toggleClass('research-locked', !researchUnlocked);
        // Show a rung only while its row is locked; the first locked rung on a page is the "next" one
        var firstPerTable = {};
        for (var i = 0; i < this.rungs.length; i++) {
            var item = this.rungs[i];
            var locked = rowHidden(item.row);
            item.rung.style.display = locked ? '' : 'none';
            if (!locked) { item.rung.classList.remove('is-next'); continue; }
            var table = item.rung.parentNode;
            var key = table && (table.__discoveryKey || (table.__discoveryKey = 'k' + i));
            var isNext = !firstPerTable[key];
            if (isNext) firstPerTable[key] = true;
            item.rung.classList.toggle('is-next', isNext);
        }
    };

    /*************************
    ** Sidebar frontier     **
    *************************/

    instance.buildFrontier = function() {
        var table = document.getElementById('resourceNavParent');
        if (!table) return;
        var el = document.createElement('div');
        el.className = 'frontier';
        el.id = 'discoveryFrontier';
        table.parentNode.insertBefore(el, table.nextSibling);
        this.frontierEl = el;
    };

    instance.updateFrontier = function() {
        if (!this.frontierEl) return;
        var found = 0, next = [];
        for (var i = 0; i < RESOURCE_ORDER.length; i++) {
            var res = RESOURCE_ORDER[i];
            var nav = document.getElementById(res.id + 'Nav');
            if (!nav) continue;
            if (!nav.classList.contains('hidden')) { found++; continue; }
            if (next.length < 3) next.push(res);
        }
        var total = RESOURCE_ORDER.length;
        var html = ['<div class="frontier-head"><span>Undiscovered</span><span class="frontier-count">' + found + ' / ' + total + ' found</span></div>'];
        if (next.length === 0) {
            html.push('<div class="frontier-done">Every resource in the solar system is yours.</div>');
        } else {
            html.push('<ul class="frontier-list">');
            for (var j = 0; j < next.length; j++) {
                var icon = document.querySelector('#' + next[j].id + 'Nav img');
                html.push('<li class="frontier-item' + (j === 0 ? ' is-next' : '') + '">' +
                    '<span class="frontier-icon">' + (icon ? '<img src="' + icon.getAttribute('src') + '" alt="">' : '') + '</span>' +
                    '<span class="frontier-text"><span class="frontier-name">???</span>' +
                    '<span class="frontier-hint">' + next[j].hint + '</span>' +
                    (j === 0 && !researchUnlocked && /^Research/.test(next[j].hint) ? '<span class="rung-prereq">Build a Miner first to open the Research tab.</span>' : '') +
                    '</span></li>');
            }
            html.push('</ul>');
        }
        var markup = html.join('');
        if (markup !== this.lastFrontier) {
            this.frontierEl.innerHTML = markup;
            this.lastFrontier = markup;
        }
    };

    /*************************
    ** "New" markers        **
    *************************/

    instance.buildTracking = function() {
        var self = this;
        this.rungs.forEach(function(item){ self.tracked.push(item.row); });
        RESOURCE_ORDER.forEach(function(res){
            var nav = document.getElementById(res.id + 'Nav');
            if (nav) self.tracked.push(nav);
        });
        this.tracked.forEach(function(el){ self.wasVisible[el.id] = !el.classList.contains('hidden'); });

        // Looking at something clears its marker
        $(document).on('mouseenter focusin click', 'tr.is-new', function(){ self.clearNew(this); });
        $('#resourceNavParent').on('click', 'tr', function(){ self.clearNew(this); });
    };

    instance.clearNew = function(el) {
        el.classList.remove('is-new');
        var badge = el.querySelector('.new-badge');
        if (badge) badge.parentNode.removeChild(badge);
    };

    instance.markNew = function(el) {
        if (el.classList.contains('is-new')) return;
        el.classList.add('is-new');
        var target = el.querySelector('h3') || el.querySelector('td:nth-child(2) span') || el.querySelector('td');
        if (target && !el.querySelector('.new-badge')) {
            var badge = document.createElement('span');
            badge.className = 'new-badge';
            badge.textContent = 'New';
            target.appendChild(badge);
        }
    };

    instance.updateTracking = function() {
        for (var i = 0; i < this.tracked.length; i++) {
            var el = this.tracked[i];
            var visible = !el.classList.contains('hidden');
            if (visible && !this.wasVisible[el.id]) this.markNew(el);
            this.wasVisible[el.id] = visible;
        }
        // A resource with something new on its page gets flagged in the sidebar
        for (var j = 0; j < RESOURCE_ORDER.length; j++) {
            var id = RESOURCE_ORDER[j].id;
            var nav = document.getElementById(id + 'Nav');
            var pane = document.getElementById(id + 'Tab');
            if (!nav || !pane) continue;
            var hasNew = !!pane.querySelector('tr.is-new');
            nav.classList.toggle('has-new', hasNew && !nav.classList.contains('is-new'));
        }
    };

    /*************************
    ** Lifecycle            **
    *************************/

    instance.initialise = function() {
        this.buildHints();
        this.buildLadders();
        this.buildFrontier();
        this.buildTracking();
        this.buildTechParents();
        this.buildTechFrontier();
        this.openFirstResource();
        this.bindResearchDefault();
        this.update();
    };

    // Never greet the player with an empty page: open the first resource if none is selected
    instance.openFirstResource = function() {
        if ($('#resourceNavParent tr.info').length || $('#resourceTabParent > .tab-pane.active').length) return;
        var nav = $('#metalNav');
        if (!nav.length) return;
        nav.tab('show');
        activeResourceTab('metalNav');
    };

    // Same for Research: open Technologies the first time the tab is shown with nothing selected
    instance.bindResearchDefault = function() {
        $('#tabList').on('shown.bs.tab', 'a[href="#research"]', function(){
            if ($('#research .tab-content > .tab-pane.active').length) return;
            var nav = $('#technologiesNav');
            if (!nav.length) return;
            nav.tab('show');
            if (typeof activeResearchTab === 'function') activeResearchTab('technologiesNav');
        });
    };

    instance.update = function() {
        this.updateLadders();
        this.updateFrontier();
        this.updateTracking();
        this.updateTechFrontier();
    };

    /*************************
    ** Research frontier    **
    *************************/

    // Technologies revealed by game events rather than by another technology
    var TECH_EXTRA_PARENTS = { unlockPSU: ['unlockPlasma'] };
    var TECH_STATIC_HINTS = {
        unlockPlasma: 'Unlock Plasma research at the Sol Center',
        unlockEmc: 'Unlock Mass-Energy research at the Sol Center',
        unlockDyson: 'Unlock Dyson research at the Sol Center'
    };

    instance.buildTechParents = function() {
        var parents = {};
        for (var id in Game.techData) {
            var kids = Game.techData[id].newTechs || [];
            for (var i = 0; i < kids.length; i++) (parents[kids[i]] = parents[kids[i]] || []).push(id);
        }
        for (var extra in TECH_EXTRA_PARENTS) parents[extra] = (parents[extra] || []).concat(TECH_EXTRA_PARENTS[extra]);
        this.techParents = parents;
    };

    instance.buildTechFrontier = function() {
        var table = document.getElementById('techTable');
        if (!table) return;
        var el = document.createElement('div');
        el.className = 'tech-frontier';
        el.id = 'techFrontier';
        table.parentNode.appendChild(el);
        this.techFrontierEl = el;
    };

    instance.updateTechFrontier = function() {
        if (!this.techFrontierEl || !Game.tech || !Game.tech.entries) return;
        var entries = Game.tech.entries;
        var coming = [], done = [], total = 0;
        for (var id in entries) {
            var t = entries[id];
            if (t.type !== TECH_TYPE.UNLOCK) continue;
            total++;
            if (Game.tech.isPurchased(id)) { done.push(t.name); continue; }
            if (t.unlocked) continue;
            var parents = this.techParents[id] || [];
            var gate = null;
            for (var p = 0; p < parents.length; p++) {
                var parent = entries[parents[p]];
                if (parent && parent.unlocked && !Game.tech.isPurchased(parents[p])) { gate = 'Research "' + parent.name + '"'; break; }
            }
            if (!gate && TECH_STATIC_HINTS[id] && has(explored, 'solCenter')) gate = TECH_STATIC_HINTS[id];
            if (gate) coming.push(gate);
        }

        var html = [];
        html.push('<div class="frontier-head"><span>Coming up</span><span class="frontier-count">' + done.length + ' / ' + total + ' researched</span></div>');
        // Group locked technologies by what reveals them
        var groups = [], byGate = {};
        for (var c = 0; c < coming.length; c++) {
            if (!byGate[coming[c]]) { byGate[coming[c]] = { gate: coming[c], n: 0 }; groups.push(byGate[coming[c]]); }
            byGate[coming[c]].n++;
        }
        if (groups.length) {
            html.push('<ul class="tech-coming">');
            for (var g = 0; g < groups.length; g++) {
                var n = groups[g].n;
                html.push('<li class="rung' + (g === 0 ? ' is-next' : '') + '"><span class="rung-tier">' + lockIcon() + '</span>' +
                    '<span class="rung-text"><span class="rung-name">' + (n === 1 ? 'New technology' : n + ' new technologies') + ' <span class="rung-unknown">???</span></span>' +
                    '<span class="rung-hint">' + groups[g].gate + ' to reveal ' + (n === 1 ? 'it' : 'them') + '</span></span></li>');
            }
            html.push('</ul>');
        } else {
            html.push('<p class="tech-none">Keep exploring: new technologies are revealed as your company reaches new places.</p>');
        }
        if (done.length) {
            html.push('<div class="frontier-head tech-done-head"><span>Researched</span></div><ul class="tech-done">');
            for (var d = 0; d < done.length; d++) html.push('<li>' + done[d] + '</li>');
            html.push('</ul>');
        }
        var markup = html.join('');
        if (markup !== this.lastTechFrontier) {
            this.techFrontierEl.innerHTML = markup;
            this.lastTechFrontier = markup;
        }

        // Newly revealed technologies get the same "New" marker as machines
        var rows = document.querySelectorAll('#techTable tr[id]');
        this.techSeen = this.techSeen || {};
        for (var r = 0; r < rows.length; r++) {
            var row = rows[r];
            var visible = !row.classList.contains('hidden');
            if (visible && this.techSeen[row.id] === false) this.markNew(row);
            this.techSeen[row.id] = visible;
        }
    };

    function has(arr, value) { return arr && arr.indexOf(value) !== -1; }

    instance.RESOURCE_ORDER = RESOURCE_ORDER;
    return instance;
}());
