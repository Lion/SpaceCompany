/*
 * Dialogue box with a typewriter effect, and action panels (Lab, Launch Pad, lander).
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, $ = SC.$;
    var dialogue = SC.dialogue;

    SC.say = function (who, lines, onDone) {
        dialogue.queue = lines.slice(); dialogue.who = who; dialogue.onDone = onDone || null;
        dialogue.open = true; rt.action = null; rt.path = null;
        $('dialogue').classList.add('open');
        drawPortrait();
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
    SC.advanceDialogue = function () {
        if (dialogue.shown < dialogue.line.length) dialogue.shown = dialogue.line.length;
        else nextLine();
    };
    // Called every frame to reveal the current line
    SC.tickDialogue = function (dt) {
        if (!dialogue.open) return;
        if (dialogue.shown < dialogue.line.length) dialogue.shown = Math.min(dialogue.line.length, dialogue.shown + dt * 60);
        $('dlgText').textContent = dialogue.line.slice(0, Math.floor(dialogue.shown));
    };
    $('dialogue').addEventListener('click', SC.advanceDialogue);

    function drawPortrait() {
        var c = $('portrait'), g = c.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 72, 72); g.imageSmoothingEnabled = false;
        var face = Art.portrait();
        if (face) g.drawImage(face, 0, 0, face.width, face.height, 0, 0, 72, 72);
        else g.drawImage(Art.character('foreman', 'down', 0), 0, 0, 16, 12, 4, 6, 64, 48);
    }

    SC.openPanel = function (title, text, buttons) {
        var el = $('actionPanel');
        el.innerHTML = '<h3>' + title + '</h3><p>' + text + '</p><div class="row-btns"></div>';
        var row = el.querySelector('.row-btns');
        buttons.concat([{ label: 'Close', run: SC.closePanel }]).forEach(function (b) {
            var btn = document.createElement('button');
            btn.type = 'button'; btn.className = 'btn' + (b.primary ? ' primary' : ''); btn.textContent = b.label; btn.disabled = !!b.disabled;
            btn.addEventListener('click', b.run);
            row.appendChild(btn);
        });
        el.classList.add('open'); rt.panelOpen = true; rt.action = null; rt.path = null;
        var first = row.querySelector('button:not(:disabled)'); if (first) first.focus();
    };
    SC.closePanel = function () { $('actionPanel').classList.remove('open'); rt.panelOpen = false; };

    SC.showEnd = function () {
        var built = 0; for (var m in S.buildings) built += S.buildings[m].length;
        SC.openPanel('To be continued', 'You went from one field to the Moon. Level ' + S.level + ', ' + built + ' machines built. ' +
            'The rest of the solar system is coming in the next updates.',
            [{ label: 'Play again', run: function () { SC.restart(true); } }]);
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
