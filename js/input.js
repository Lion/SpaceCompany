/*
 * Keyboard, mouse and touch input.
 */
(function (SC) {
    'use strict';

    var rt = SC.rt, $ = SC.$;

    window.addEventListener('keydown', function (e) {
        if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        rt.keys[e.code] = true;
        if (SC.dialogue.open && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) { e.preventDefault(); SC.advanceDialogue(); return; }
        if (e.code === 'Escape') { rt.buildMode = null; SC.toggleBuildMenu(false); SC.toggleMenu(false); SC.toggleMap(false); SC.closePanel(); return; }
        if (e.code === 'KeyM') { SC.toggleMap(); return; }
        if (rt.panelOpen) return;
        if (e.code === 'KeyB' && $('buildBtn').style.display !== 'none') { SC.toggleBuildMenu(); return; }
        if ((e.code === 'KeyE' || e.code === 'Space') && !rt.buildMode) { e.preventDefault(); SC.interact(SC.nearbyTarget()); }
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
        if (SC.dialogue.open) { SC.advanceDialogue(); return; }
        if (rt.panelOpen) return;
        if (rt.byHand) return;       // see ui/place.js
        // With a menu open, tapping the world just puts it away
        var menus = $('buildMenu').classList.contains('open') || $('level').classList.contains('open');
        SC.toggleBuildMenu(false); SC.toggleMenu(false);
        if (menus) return;
        var t = SC.toTile(e.clientX, e.clientY); SC.mouse.tx = t.x; SC.mouse.ty = t.y;
        if (rt.buildMode) {
            if (SC.placeBuilding(rt.buildMode, t.x, t.y)) rt.buildMode = null;
            return;
        }
        var p = SC.playerTile();
        var target = SC.entityAt(t.x, t.y);
        if (SC.S.flags.inBed) {
            // Still in bed: the alarm is the only thing you can reach
            SC.interact(target && target.kind === 'prop' && target.prop.id === 'alarm' ? target : SC.nearbyTarget());
            return;
        }
        if (target && SC.interactable(target)) {
            if (Math.abs(target.x - p.x) <= 1 && Math.abs(target.y - p.y) <= 1) { SC.interact(target); return; }
            SC.walkTo(function (x, y) { return Math.abs(x - target.x) <= 1 && Math.abs(y - target.y) <= 1; }, target);
        } else if (!SC.blocked(t.x, t.y)) {
            SC.walkTo(function (x, y) { return x === t.x && y === t.y; });
        }
        rt.action = null;
    });
}(SC));
