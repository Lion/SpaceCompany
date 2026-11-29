/*
 * discovery.js
 * Progressive discovery: things only appear once they are accessible, and
 * whatever appears is easy to spot.
 *  - Nothing locked is shown in advance. No placeholders, no totals.
 *  - Anything that appears during play is marked "New", and so is the
 *    resource it appeared under, until the player has looked at it.
 *  - Machines on tiered resources carry their tier, so a new tier reads as
 *    a step up.
 *  - The player never lands on an empty page.
 */

Game.discovery = (function(){

    var instance = {
        tracked: [],        // elements whose hidden -> visible change is marked as new
        wasVisible: {},
        techSeen: {}
    };

    // The order resources are normally discovered in
    var RESOURCE_ORDER = ['metal', 'gem', 'wood', 'energy', 'charcoal', 'oil', 'lunarite', 'methane',
        'titanium', 'silicon', 'gold', 'silver', 'uranium', 'lava', 'hydrogen', 'helium', 'ice',
        'plasma', 'meteorite'];

    /*************************
    ** Tier markers         **
    *************************/

    instance.buildTiers = function() {
        var panes = document.querySelectorAll('#resourceTabParent > .tab-pane');
        for (var p = 0; p < panes.length; p++) {
            var rows = panes[p].querySelectorAll('.container > table > tbody > tr');
            var hasTiers = false;
            for (var r = 0; r < rows.length; r++) if (/Tier\d$/.test(rows[r].id)) { hasTiers = true; break; }

            for (var i = 0; i < rows.length; i++) {
                var row = rows[i];
                var h3 = row.querySelector('h3');
                var tier = row.id.match(/Tier(\d)$/);
                if (h3 && tier) {
                    h3.setAttribute('data-tier', 'T' + tier[1]);
                } else if (h3 && hasTiers && !row.id && row.querySelector('button[onclick^="get"]')) {
                    h3.setAttribute('data-tier', 'T1');
                }
                // Rows that start hidden are things to discover later
                if (row.id && row.classList.contains('hidden')) this.tracked.push(row);
            }
        }
    };

    /*************************
    ** "New" markers        **
    *************************/

    instance.buildTracking = function() {
        var self = this;
        RESOURCE_ORDER.forEach(function(id){
            var nav = document.getElementById(id + 'Nav');
            if (nav) self.tracked.push(nav);
        });
        this.tracked.forEach(function(el){ self.wasVisible[el.id] = !el.classList.contains('hidden'); });
        var techRows = document.querySelectorAll('#techTable tr[id]');
        for (var i = 0; i < techRows.length; i++) this.techSeen[techRows[i].id] = !techRows[i].classList.contains('hidden');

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
        // A resource with something new on its page gets a dot in the sidebar
        for (var j = 0; j < RESOURCE_ORDER.length; j++) {
            var id = RESOURCE_ORDER[j];
            var nav = document.getElementById(id + 'Nav');
            var pane = document.getElementById(id + 'Tab');
            if (!nav || !pane) continue;
            var hasNew = !!pane.querySelector('tr.is-new');
            nav.classList.toggle('has-new', hasNew && !nav.classList.contains('is-new'));
        }
        // Newly revealed technologies (rows are recreated after a rebirth, so look them up each time)
        var rows = document.querySelectorAll('#techTable tr[id]');
        for (var r = 0; r < rows.length; r++) {
            var row = rows[r];
            var shown = !row.classList.contains('hidden');
            if (shown && this.techSeen[row.id] === false) this.markNew(row);
            this.techSeen[row.id] = shown;
        }
    };

    /*************************
    ** Research record      **
    *************************/

    // What you have already learned, so the Research tab grows with you.
    // Only completed research is listed: nothing is revealed ahead of time.
    instance.buildResearchRecord = function() {
        var table = document.getElementById('techTable');
        if (!table) return;
        var el = document.createElement('div');
        el.className = 'tech-record';
        el.id = 'techRecord';
        table.parentNode.appendChild(el);
        this.recordEl = el;
    };

    instance.updateResearchRecord = function() {
        if (!this.recordEl || !Game.tech || !Game.tech.entries) return;
        var done = [];
        for (var id in Game.tech.entries) {
            var t = Game.tech.entries[id];
            if (t.type === TECH_TYPE.UNLOCK && Game.tech.isPurchased(id)) done.push(t.name);
        }
        var markup = '';
        if (done.length) {
            markup = '<div class="frontier-head"><span>Researched</span><span class="frontier-count">' + done.length + '</span></div><ul class="tech-done">' +
                done.map(function(n){ return '<li>' + n + '</li>'; }).join('') + '</ul>';
        }
        if (markup !== this.lastRecord) {
            this.recordEl.innerHTML = markup;
            this.recordEl.style.display = markup ? '' : 'none';
            this.lastRecord = markup;
        }
    };

    /*************************
    ** Never an empty page  **
    *************************/

    instance.openFirstResource = function() {
        if ($('#resourceNavParent tr.info').length || $('#resourceTabParent > .tab-pane.active').length) return;
        var nav = $('#metalNav');
        if (!nav.length) return;
        nav.tab('show');
        activeResourceTab('metalNav');
    };

    instance.bindResearchDefault = function() {
        $('#tabList').on('shown.bs.tab', 'a[href="#research"]', function(){
            if ($('#research .tab-content > .tab-pane.active').length) return;
            var nav = $('#technologiesNav');
            if (!nav.length) return;
            nav.tab('show');
            if (typeof activeResearchTab === 'function') activeResearchTab('technologiesNav');
        });
    };

    /*************************
    ** Lifecycle            **
    *************************/

    instance.initialise = function() {
        this.buildTiers();
        this.buildTracking();
        this.buildResearchRecord();
        this.openFirstResource();
        this.bindResearchDefault();
        this.update();
    };

    instance.update = function() {
        this.updateTracking();
        this.updateResearchRecord();
    };

    instance.RESOURCE_ORDER = RESOURCE_ORDER;
    return instance;
}());
