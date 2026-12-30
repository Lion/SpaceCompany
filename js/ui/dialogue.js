/*
 * Dialogue box with a typewriter effect, and action panels (Lab, Launch Pad, lander).
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, $ = SC.$;
    var dialogue = SC.dialogue;

    /*
     * SC.say(who, lines, onDone, look). look: whose face to show (defaults to the Foreman, who also
     * talks over the radio). Each line is one of:
     *   'text'                        they say it
     *   { me: 'text' }                you say it
     *   { who, look, say: 'text' }    somebody else does
     *   { ask: [[reply, answer, more], ...], loop }   your turn: pick a reply. It goes with the line before it.
     *       answer: a line or a list of lines (or a function that gives one)   more: { end, run }
     *       loop: ask again afterwards, without the ones you've had, until you pick one with end
     */
    SC.say = function (who, lines, onDone, look) {
        dialogue.queue = lines.slice(); dialogue.who = who; dialogue.doing = who !== 'You' && rt.doing || ''; rt.doing = ''; dialogue.onDone = onDone || null;
        dialogue.open = true; rt.action = null; rt.path = null;
        $('dialogue').classList.add('open');
        dialogue.look = look || 'foreman';
        nextLine();
    };
    function nextLine() {
        dialogue.asking = null; $('dlgAsk').textContent = ''; $('dialogue').classList.remove('asking');
        while (dialogue.queue.length && dialogue.queue[0].ask) dialogue.queue.shift();      // nothing left to ask
        if (!dialogue.queue.length) {
            dialogue.open = false; $('dialogue').classList.remove('open');
            var cb = dialogue.onDone; dialogue.onDone = null; SC.ui.dirtyQuest = true;
            if (cb) cb();
            return;
        }
        var l = dialogue.queue.shift(); if (typeof l === 'string') l = { who: dialogue.who, look: dialogue.look, say: l }; else if (l.me) l = { who: 'You', look: 'player', say: l.me };
        dialogue.line = l.say; dialogue.face = l.look; dialogue.shown = SC.reducedMotion ? dialogue.line.length : 0;
        $('dlgWho').textContent = l.who; if (dialogue.doing && l.who === dialogue.who) { var small = document.createElement('small'); small.textContent = dialogue.doing; $('dlgWho').appendChild(small); } drawPortrait(0);
        var ask = dialogue.queue[0] && dialogue.queue[0].ask;
        $('dlgMore').textContent = ask ? '' : (dialogue.queue.length ? 'Continue: ' : 'Close: ') + (rt.touchUsed || window.matchMedia('(hover: none)').matches ? 'tap' : 'Space, Enter or tap');
    }
    // Your turn to speak: a button for each reply
    function showAsk() {
        var Q = dialogue.queue[0], box = $('dlgAsk'), at = performance.now();
        dialogue.asking = Q.ask; dialogue.pick = 0; $('dialogue').classList.add('asking');
        Q.ask.forEach(function (o, i) {
            var b = document.createElement('button'); b.type = 'button'; b.textContent = o[0];
            // (not if it's the end of the tap that finished the line)
            b.addEventListener('click', function (e) { e.stopPropagation(); if (performance.now() - at > 250) SC.choose(i); });
            b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pickReply(i); });
            box.appendChild(b);
        });
        pickReply(0);
    }
    function pickReply(i) { dialogue.pick = i; [].forEach.call($('dlgAsk').children, function (b, k) { b.classList.toggle('on', k === i); }); }
    SC.moveReply = function (d) { if (dialogue.asking) pickReply((dialogue.pick + d + dialogue.asking.length) % dialogue.asking.length); };
    SC.choose = function (i) {
        var opts = dialogue.asking, o = opts && opts[i]; if (!o) return;
        var Q = dialogue.queue.shift(), more = o[2] || {}, answer = [].concat((typeof o[1] === 'function' ? o[1]() : o[1]) || []), left = opts.filter(function (x) { return x !== o; });
        if (Q.loop && !more.end && left.length) answer.push({ ask: left, loop: true });
        dialogue.queue = answer.concat(dialogue.queue);
        if (more.run) more.run();
        nextLine();
    };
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
        if (dialogue.asking) SC.choose(dialogue.pick);
        else if (dialogue.shown < dialogue.line.length) dialogue.shown = dialogue.line.length;
        else if (dialogue.queue[0] && dialogue.queue[0].ask) showAsk();
        else nextLine();
    };
    // The same for a tap anywhere, which can't choose a reply for you
    SC.tapDialogue = function () { if (!dialogue.asking) SC.advanceDialogue(); };
    // Called every frame to reveal the current line
    SC.tickDialogue = function (dt) {
        if (!dialogue.open) return;
        if (dialogue.shown < dialogue.line.length) dialogue.shown = Math.min(dialogue.line.length, dialogue.shown + dt * 60);
        $('dlgText').textContent = dialogue.line.slice(0, Math.floor(dialogue.shown));
        if (dialogue.shown >= dialogue.line.length && !dialogue.asking && dialogue.queue[0] && dialogue.queue[0].ask) showAsk();
        // The portrait talks while its words appear, and blinks now and then
        var t = performance.now() / 1000, talking = dialogue.shown < dialogue.line.length;
        drawPortrait(SC.reducedMotion ? 0 : talking ? (Math.floor(t * 9) % 3 ? 1 : 0) : (t % 3.4 > 3.25 ? 2 : 0));
    };
    $('dialogue').addEventListener('click', SC.tapDialogue);

    // Who you're talking to. face: 0 at rest, 1 talking, 2 blinking
    var shownFace = '';
    function drawPortrait(face) {
        var look = SC.lookOf(dialogue.face), key = [look, face, window.devicePixelRatio].join();
        if (key !== shownFace) { shownFace = key; SC.portrait($('portrait'), look, face); }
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
        dialogue.open = false; dialogue.asking = null; $('dialogue').classList.remove('open');
        SC.ui.dirtyResources = SC.ui.dirtyQuest = SC.ui.dirtyBuild = true;
        $('buildMenu').classList.remove('open');
    };
}(SC));
