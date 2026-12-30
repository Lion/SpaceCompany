/*
 * Keyboard, mouse and touch input.
 */
(function (SC) {
    'use strict';

    var rt = SC.rt, $ = SC.$;

    window.addEventListener('keydown', function (e) {
        if (SC.onTitle) return;     // the title screen has its own keys
        if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        if (SC.flight && !e.repeat && (!SC.dialogue.open || e.code === 'Escape')) { e.preventDefault(); SC.skipFlight(e.code === 'Escape'); return; }
        if (rt.skill && /^(Space|Enter|KeyE|Escape)$/.test(e.code)) { e.preventDefault(); if (e.code === 'Escape') rt.skill = null; else if (!e.repeat) SC.pressSkill(); return; }
        if (rt.skill && e.repeat) return;      // (still holding down the way you were walking)
        rt.keys[e.code] = true;
        if (SC.dialogue.open && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) { e.preventDefault(); SC.advanceDialogue(); return; }
        if (SC.dialogue.asking) {
            if (/^(ArrowUp|KeyW)$/.test(e.code)) { e.preventDefault(); SC.moveReply(-1); }
            if (/^(ArrowDown|KeyS)$/.test(e.code)) { e.preventDefault(); SC.moveReply(1); }
            var no = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (no) SC.choose(no[1] - 1);
            return;
        }
        if (e.code === 'Escape') {
            // Put away whatever's open. If nothing is, it's the menu you want
            if (!rt.buildMode && !rt.panelOpen && !document.querySelector('#buildMenu.open, #level.open, #mapSheet.open, #gameMenu.open')) { SC.toggleGameMenu(true); return; }
            rt.buildMode = null; SC.toggleBuildMenu(false); SC.toggleMenu(false); SC.toggleMap(false); SC.closePanel(); return; }
        if (e.code === 'KeyM') { SC.toggleMap(); return; }
        if (e.code === 'KeyN' && $('actionPanel').classList.contains('open') && $('actionPanel').classList.contains('book')) { SC.closePanel(); return; }
        if (rt.panelOpen || $('gameMenu').classList.contains('open')) return;
        if (e.code === 'KeyB' && $('buildBtn').style.display !== 'none') { SC.toggleBuildMenu(); return; }
        if ((e.code === 'KeyE' || e.code === 'Space') && !rt.buildMode) { e.preventDefault(); SC.interact(SC.nearbyTarget()); }
        if (e.code === 'KeyN' && !rt.buildMode) SC.openBook();
        if (/^Arrow/.test(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', function (e) { rt.keys[e.code] = false; });
    window.addEventListener('blur', function () { Object.keys(rt.keys).forEach(function (k) { rt.keys[k] = false; }); });

    var canvas = SC.canvas;
    // Fingers and mice can take turns: go by whichever was used last
    window.addEventListener('pointerdown', function (e) { rt.touchUsed = e.pointerType === 'touch'; }, true);
    canvas.addEventListener('pointermove', function (e) {
        if (rt.byHand) return;
        var t = SC.toTile(e.clientX, e.clientY); SC.mouse.tx = t.x; SC.mouse.ty = t.y;
    });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); rt.buildMode = null; });
    canvas.addEventListener('pointerdown', function (e) {
        if (SC.dialogue.open) { SC.tapDialogue(); return; }
        if (SC.flight) { SC.skipFlight(); return; }
        if (rt.skill) { SC.pressSkill(); return; }
        if (rt.panelOpen) return;
        if (rt.byHand) return;       // see ui/place.js
        // With a menu open, tapping the world just puts it away
        var menus = $('buildMenu').classList.contains('open') || $('level').classList.contains('open') || $('gameMenu').classList.contains('open');
        SC.toggleBuildMenu(false); SC.toggleMenu(false);
        if (menus) return;
        var t = SC.toTile(e.clientX, e.clientY); SC.mouse.tx = t.x; SC.mouse.ty = t.y;
        if (rt.buildMode) {
            if (SC.placeBuilding(rt.buildMode, t.x, t.y)) rt.buildMode = null;
            return;
        }
        var v = SC.view;
        var target = SC.pick(e.clientX / v.scale + v.camX, e.clientY / v.scale + v.camY, (e.pointerType === 'touch' ? 52 : 16) / v.scale);
        if (SC.S.flags.inBed) {
            // Still in bed: the alarm is the only thing you can reach
            SC.interact(target && target.kind === 'prop' && target.prop.id === 'alarm' ? target : SC.nearbyTarget());
            return;
        }
        target = target && SC.interactable(target) ? target : null;
        if (e.pointerType === 'mouse') { go(t, target); return; }
        // A finger might be about to drag, so wait and see
        if (!e.isPrimary) return;
        lift(); finger = { id: e.pointerId, x: e.clientX, y: e.clientY, tile: t, target: target };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* already lifted */ }
        if (!target) finger.timer = setTimeout(function () { follow(finger.x, finger.y); }, 250);
    });

    // Go to a tile, or to the thing on it, and use it
    function go(t, target) {
        var p = SC.playerTile();
        if (target) {
            var tiles = SC.tilesOf(target), beside = function (x, y) { return tiles.some(function (q) { return Math.abs(x - q.x) <= 1 && Math.abs(y - q.y) <= 1; }); };
            if (beside(p.x, p.y)) { SC.interact(target); return; }
            if (!SC.walkTo(beside, target) && !SC.blocked(t.x, t.y)) SC.walkTo(function (x, y) { return x === t.x && y === t.y; });
        } else if (!SC.blocked(t.x, t.y)) {
            SC.walkTo(function (x, y) { return x === t.x && y === t.y; });
        }
        rt.action = null;
    }

    // Drag a finger (or hold it on open ground) and you walk after it until you lift it: see steer() in
    // sim.js. A quick touch is a tap, wherever it lands
    var finger = null, taps = 0;
    function follow(x, y) {
        if (rt.buildMode || rt.panelOpen || SC.dialogue.open || SC.S.flags.inBed) return;
        if (!rt.follow) { rt.path = rt.pathTarget = null; rt.follow = {}; SC.S.flags.dragged = true; }
        rt.follow.x = x; rt.follow.y = y; finger.led = true;
    }
    function lift() {
        if (finger) clearTimeout(finger.timer);
        if (rt.follow) rt.follow = rt.path = rt.pathTarget = null;
        finger = null;
    }
    canvas.addEventListener('pointermove', function (e) {
        if (!finger || finger.id !== e.pointerId || (!finger.led && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < 10)) return;
        // (once a conversation or a panel has stopped you, lift your finger to start again)
        if (finger.led && !rt.follow) return;
        clearTimeout(finger.timer); follow(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerup', function (e) {
        if (!finger || finger.id !== e.pointerId) return;
        var f = finger; lift();
        if (f.led || rt.buildMode || rt.panelOpen || SC.dialogue.open) return;
        go(f.tile, f.target);
        if (!f.target && ++taps === 5 && !SC.S.flags.dragged) { SC.S.flags.dragged = true; SC.toast('You can also hold your finger down and drag: you\'ll follow it.'); }
    });
    canvas.addEventListener('pointercancel', function (e) { if (finger && finger.id === e.pointerId) lift(); });
    window.addEventListener('blur', lift);
    // A tap has done its work by now: don't let the browser make a click of it as well, on whatever just opened
    canvas.addEventListener('touchend', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
}(SC));
