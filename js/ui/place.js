/*
 * Placing a building by touch. Nothing is built until you say so: the building appears as a
 * preview on the nearest good spot, a drag anywhere slides it along (so your finger isn't on
 * top of it), a tap jumps it there, and Place or Cancel finishes. Near the edge of the screen
 * the view moves too. With a mouse, input.js places on the click instead.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, $ = SC.$, T = SC.TILE, bar = $('placeBar'), go = $('placeGo');
    var type = null, at = null, look = null, finger = null;      // at: the preview; look: the middle of the view (world units)

    function setAt(x, y) {
        var m = SC.map(); at = { x: Math.max(T, Math.min((m.W - 1) * T - 1, x)), y: Math.max(T, Math.min((m.H - 1) * T - 1, y)) };
        SC.mouse.tx = Math.floor(at.x / T); SC.mouse.ty = Math.floor(at.y / T);
    }
    function setLook(x, y) {
        var m = SC.map(), v = SC.view, hw = v.w / v.scale / 2, hh = v.h / v.scale / 2, W = m.W * T, H = m.H * T;
        look = rt.look = { x: W < hw * 2 ? W / 2 : Math.max(hw, Math.min(W - hw, x)), y: H < hh * 2 ? H / 2 : Math.max(hh, Math.min(H - hh, y)) };
    }
    // The nearest spot to you where it could go, or just in front of you
    function goodSpot() {
        var p = SC.playerTile(), on = SC.data.buildings[type].on, ore = SC.map().ore;
        // A digging machine goes to the nearest free bit of its deposit, however far off that is
        if (on && ore) {
            var top = null, dist = 1e9; Object.keys(ore).forEach(function (k) { if (ore[k].kind !== on) return; var c = k.split(',').map(Number), d = Math.hypot(c[0] - p.x, c[1] - p.y); if (d >= 1.5 && d < dist && SC.canPlace(type, c[0], c[1])) { dist = d; top = { x: c[0], y: c[1] }; } });
            if (top) return top;
        }
        var far = SC.data.buildings[type].placeNear ? 40 : 14, best = null, near = 1e9;
        for (var y = p.y - far; y <= p.y + far; y++) for (var x = p.x - far; x <= p.x + far; x++) { var d = Math.hypot(x - p.x, y - p.y); if (d >= 1.5 && d < near && SC.canPlace(type, x, y)) { near = d; best = { x: x, y: y }; } }
        return best || { x: p.x, y: p.y + 2 };
    }
    SC.startPlacing = function (which) {
        rt.buildMode = type = which; rt.path = null; rt.action = null; finger = null;
        var s = goodSpot(); setAt((s.x + 0.5) * T, (s.y + 0.5) * T); if (Math.hypot(s.x * T - S.player.x, s.y * T - S.player.y) > Math.min(SC.view.w, SC.view.h) / SC.view.scale / 3) setLook(s.x * T, s.y * T); else setLook(S.player.x, S.player.y); rt.byHand = true;
        bar.classList.add('open'); SC.toast('Drag to move, then Place'); SC.tickPlacing(0);
    };
    function stop() { type = null; rt.byHand = false; finger = null; bar.classList.remove('open'); }

    // Every frame: slide the view when the preview nears an edge, and drift back to you at the end
    SC.tickPlacing = function (dt) {
        if (type && rt.buildMode !== type) stop();
        if (!type) {
            if (!rt.look) return;
            var k = Math.min(1, dt * 9), dx = S.player.x - rt.look.x, dy = S.player.y - rt.look.y;
            setLook(rt.look.x + dx * k, rt.look.y + dy * k); if (Math.hypot(rt.look.x - rt.lastX, rt.look.y - rt.lastY) < 0.5 || SC.reducedMotion) rt.look = null; else { rt.lastX = rt.look.x; rt.lastY = rt.look.y; }
            return;
        }
        var v = SC.view, sx = (at.x - look.x) * v.scale + v.w / 2, sy = (at.y - look.y) * v.scale + v.h / 2, f = SC.data.buildings[type].footprint || [1, 1], side = 40 + f[0] * T * v.scale / 2;
        var px = Math.min(0, sx - side) + Math.max(0, sx - (v.w - side)), py = Math.min(0, sy - 90 - f[1] * T * v.scale) + Math.max(0, sy - (v.h - 130));
        if (px || py) {
            var bx = look.x, by = look.y, most = 420 * dt; setLook(look.x + Math.max(-most, Math.min(most, px)), look.y + Math.max(-most, Math.min(most, py)));
            // Held at the edge, it keeps going with the view
            if (finger && finger.moved) setAt(at.x + look.x - bx, at.y + look.y - by);
        }
        rt.lastX = rt.lastY = -1e9; go.disabled = !SC.canPlace(type, SC.mouse.tx, SC.mouse.ty);
    };

    SC.canvas.addEventListener('pointerdown', function (e) { if (type && !finger && !SC.dialogue.open) { finger = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false }; try { SC.canvas.setPointerCapture(e.pointerId); } catch (err) { /* already lifted */ } } });
    SC.canvas.addEventListener('pointermove', function (e) {
        if (!type || !finger || finger.id !== e.pointerId) return;
        if (!finger.moved && Math.hypot(e.clientX - finger.sx, e.clientY - finger.sy) < 8) return; finger.moved = true;
        setAt(at.x + (e.clientX - finger.x) / SC.view.scale, at.y + (e.clientY - finger.y) / SC.view.scale); finger.x = e.clientX; finger.y = e.clientY;
    });
    SC.canvas.addEventListener('pointerup', function (e) {
        if (!type || !finger || finger.id !== e.pointerId) return;
        if (!finger.moved) { var t = SC.toTile(e.clientX, e.clientY); setAt((t.x + 0.5) * T, (t.y + 0.5) * T); } finger = null;
    });
    SC.canvas.addEventListener('pointercancel', function () { finger = null; });
    go.addEventListener('click', function () { if (type && SC.placeBuilding(type, SC.mouse.tx, SC.mouse.ty)) { rt.buildMode = null; SC.tickPlacing(0); } });
    $('placeStop').addEventListener('click', function () { rt.buildMode = null; SC.tickPlacing(0); });
}(SC));
