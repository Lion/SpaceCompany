/*
 * Dialogue box with a typewriter effect, and action panels (Lab, Launch Pad, lander).
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, $ = SC.$;
    var dialogue = SC.dialogue;

    // look: whose face to show (defaults to the Foreman, who also talks over the radio)
    SC.say = function (who, lines, onDone, look) {
        dialogue.queue = lines.slice(); dialogue.who = who; dialogue.onDone = onDone || null;
        dialogue.open = true; rt.action = null; rt.path = null;
        $('dialogue').classList.add('open');
        dialogue.look = look || 'foreman'; drawPortrait(0);
        nextLine();
    };
    function nextLine() {
        if (!dialogue.queue.length) {
            dialogue.open = false; $('dialogue').classList.remove('open');
            var cb = dialogue.onDone; dialogue.onDone = null; SC.ui.dirtyQuest = true;
            if (cb) cb();
            return;
        }
        dialogue.line = dialogue.queue.shift(); dialogue.shown = SC.reducedMotion ? dialogue.line.length : 0;
        $('dlgWho').textContent = dialogue.who;
        $('dlgMore').textContent = dialogue.queue.length ? 'Continue: Space, Enter or tap' : 'Close: Space, Enter or tap';
    }
    // Several speakers in a row: [[who, line, look], ...]
    SC.conversation = function (lines, onDone) {
        var i = 0;
        (function next() {
            if (i >= lines.length) { if (onDone) onDone(); return; }
            var l = lines[i++];
            SC.say(l[0], [l[1]], next, l[2]);
        }());
    };
    SC.advanceDialogue = function () {
        if (dialogue.shown < dialogue.line.length) dialogue.shown = dialogue.line.length;
        else nextLine();
    };
    // Called every frame to reveal the current line
    SC.tickDialogue = function (dt) {
        if (!dialogue.open) return;
        if (dialogue.shown < dialogue.line.length) dialogue.shown = Math.min(dialogue.line.length, dialogue.shown + dt * 60);
        $('dlgText').textContent = dialogue.line.slice(0, Math.floor(dialogue.shown));
        // The portrait talks while its words appear, and blinks now and then
        var t = performance.now() / 1000, talking = dialogue.shown < dialogue.line.length;
        drawPortrait(SC.reducedMotion ? 0 : talking ? (Math.floor(t * 9) % 3 ? 1 : 0) : (t % 3.4 > 3.25 ? 2 : 0));
    };
    $('dialogue').addEventListener('click', SC.advanceDialogue);

    // Who you're talking to, painted large. face: 0 at rest, 1 talking, 2 blinking
    var shownFace = '';
    function drawPortrait(face) {
        var look = dialogue.look === 'player' ? SC.playerLook() : dialogue.look, c = $('portrait'), size = Math.round(116 * Math.min(window.devicePixelRatio || 1, 2)), key = look + face + size;
        if (key === shownFace) return;
        shownFace = key; if (c.width !== size) { c.width = c.height = size; }
        c.getContext('2d').drawImage(Art.portrait(look, size, face), 0, 0);
    }

    /*
     * Panels (buildings, the lander, the end screen).
     *   body:    an HTML string, or a list of rows:
     *              { heading }                      a section heading
     *              { html }                          fixed content
     *              { live: fn }                      content re-rendered while open
     *              { title, live, button }           a row with an action button;
     *                button: { label, run, enabled: fn, primary }
     *   buttons: footer buttons [{ label, run, primary, danger, disabled }]; Close is added
     * Live content and button states refresh a few times a second without
     * rebuilding the panel, so keyboard focus stays put.
     */
    SC.openPanel = function (title, body, buttons) {
        var el = $('actionPanel');
        el.innerHTML = '<h3></h3><div class="panel-body"></div><div class="row-btns"></div>';
        el.querySelector('h3').textContent = title;
        var bodyEl = el.querySelector('.panel-body'), updaters = [];
        if (typeof body === 'string') bodyEl.innerHTML = '<p>' + body + '</p>';
        else (body || []).forEach(function (row) {
            var div = document.createElement('div');
            if (row.heading) { div.className = 'pheading'; div.textContent = row.heading; }
            else if (row.title || row.button) {
                div.className = 'prow';
                div.innerHTML = '<div class="prow-text"><b></b><div class="prow-detail"></div></div>';
                div.querySelector('b').textContent = row.title || '';
                var detail = div.querySelector('.prow-detail');
                if (row.html) detail.innerHTML = row.html;
                if (row.live) updaters.push(function () { var h = row.live(); if (detail.innerHTML !== h) detail.innerHTML = h; });
                if (row.button) {
                    var btn = document.createElement('button');
                    btn.type = 'button'; btn.className = 'btn' + (row.button.primary ? ' primary' : ' accent');
                    btn.textContent = row.button.label;
                    btn.addEventListener('click', function () { if (!btn.disabled) row.button.run(); });
                    div.appendChild(btn);
                    if (row.button.enabled) updaters.push(function () { btn.disabled = !row.button.enabled(); });
                }
            } else {
                if (row.html) div.innerHTML = row.html;
                if (row.live) updaters.push(function () { var h = row.live(); if (div.innerHTML !== h) div.innerHTML = h; });
            }
            bodyEl.appendChild(div);
        });
        rt.panelUpdaters = updaters;
        updaters.forEach(function (fn) { fn(); });

        var row = el.querySelector('.row-btns');
        (buttons || []).concat([{ label: 'Close', run: SC.closePanel }]).forEach(function (b) {
            var btn = document.createElement('button');
            btn.type = 'button'; btn.className = 'btn' + (b.primary ? ' primary' : '') + (b.danger ? ' danger' : ''); btn.textContent = b.label; btn.disabled = !!b.disabled;
            btn.addEventListener('click', b.run);
            row.appendChild(btn);
        });
        el.classList.add('open'); rt.panelOpen = true; rt.action = null; rt.path = null;
        var first = el.querySelector('.panel-body button:not(:disabled)') || row.querySelector('button:not(:disabled)');
        if (first) first.focus();
    };
    SC.updatePanel = function () {
        if (rt.panelOpen && rt.panelUpdaters) rt.panelUpdaters.forEach(function (fn) { fn(); });
    };
    SC.closePanel = function () {
        $('actionPanel').classList.remove('open'); rt.panelOpen = false; rt.panelUpdaters = []; rt.panelRefresh = null;
    };

    SC.showEnd = function () {
        var built = 0; for (var m in S.buildings) built += S.buildings[m].length;
        var worlds = Object.keys(SC.data.maps).filter(function (id) { return id === 'earth' || S.flags['visited_' + id]; }).length;
        SC.openPanel('The end of the journey', 'You went from one field to the heart of the galaxy. Level ' + S.level + ', ' +
            built + ' buildings across ' + worlds + ' worlds.<br><br>You can keep building, or ascend: begin a new life in the valley with ' +
            SC.darkMatterPreview() + ' Dark Matter and the Overlord\'s gifts to make it faster and stronger.',
            [{ label: 'Talk to the Overlord', primary: true, run: function () { SC.closePanel(); SC.openOverlord(); } }]);
    };

    SC.restart = function (skipConfirm) {
        if (!skipConfirm && !confirm('Start over? Your progress will be lost.')) return;
        SC.resetState();
        rt.action = null; rt.path = null; rt.buildMode = null; SC.closePanel();
        dialogue.open = false; $('dialogue').classList.remove('open');
        SC.ui.dirtyResources = SC.ui.dirtyQuest = SC.ui.dirtyBuild = true;
        $('buildMenu').classList.remove('open');
    };
}(SC));
