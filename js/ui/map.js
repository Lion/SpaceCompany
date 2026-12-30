/*
 * The map: a small one in the corner, and the whole thing when it's opened. Only places
 * you've been near are drawn; the rest is fog. What's been seen is kept in the save, in
 * squares of four tiles by four, six to a character (S.seenMap).
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, $ = SC.$, U = SC.util;
    var CELL = 4, SIGHT = 11, PX = 4;                        // PX: map pixels to a tile
    var CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    var mini = $('miniMap'), sheet = $('mapSheet'), big = $('bigMap'), view = { x: 0, y: 0, z: 1 };

    /* ---------- What you've seen ---------- */

    var seen = null, seenId = null, cols = 0, rows = 0, lastCell = '', version = 0;
    function loadSeen() {
        var m = SC.map(), text = S.seenMap[S.map] || ''; seenId = S.map; cols = Math.ceil(m.W / CELL); rows = Math.ceil(m.H / CELL); seen = new Uint8Array(cols * rows); lastCell = ''; version++;
        for (var i = 0; i < seen.length; i++) { var v = CODE.indexOf(text.charAt(Math.floor(i / 6))); seen[i] = v > 0 ? (v >> (i % 6)) & 1 : 0; }
    }
    function look() {
        if (seenId !== S.map || cols !== Math.ceil(SC.map().W / CELL)) loadSeen();
        var p = SC.playerTile(), cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL), key = cx + ',' + cy, R = Math.ceil(SIGHT / CELL), fresh = false;
        if (key === lastCell) return; lastCell = key;
        for (var y = Math.max(0, cy - R); y <= Math.min(rows - 1, cy + R); y++) for (var x = Math.max(0, cx - R); x <= Math.min(cols - 1, cx + R); x++) {
            if (Math.hypot(x - cx, y - cy) > R + 0.3 || seen[y * cols + x]) continue;
            seen[y * cols + x] = 1; fresh = true;
        }
        if (!fresh) return;
        var text = ''; for (var i = 0; i < seen.length; i += 6) { var v = 0; for (var b = 0; b < 6; b++) if (seen[i + b]) v |= 1 << b; text += CODE.charAt(v); }
        S.seenMap[S.map] = text; version++;
    }
    function known(x, y) { x = Math.floor(x / CELL); y = Math.floor(y / CELL); return x >= 0 && y >= 0 && x < cols && y < rows && !!seen[y * cols + x]; }

    /* ---------- The drawing: ground, trees and roofs, then fog over the rest ---------- */

    var INK = '#2b1836', FOG = [10, 8, 16], FOG2 = [18, 14, 27];
    var ROOFS = ['#d4553f', '#4f8fc4', '#8a63b8', '#e8943c', '#5a6a90', '#3f9a8c'];
    function colours() {
        var w = PixelGround.ground(S.map), css = function (c) { return c ? 'rgb(' + c.map(Math.round).join(',') + ')' : '#888'; }, e = PixelGround.ground('earth'), g = w.ground || e.ground, pave = w.pave || e.pave;
        return { 0: css(g[1]), 1: css((w.water || e.water)[1]), 2: css((w.sand || e.sand)[1]), 3: css((w.dirt || e.dirt)[1]), 10: css(g[1]), 11: null, 12: css(pave[1]), 13: '#9a7a5c', 14: css((w.boards || e.boards)[2]), 22: css(e.dirt[0]) };
    }
    var base = null, baseId = null, fogged = null, foggedAt = -1;
    function land() {
        if (baseId === S.map && base) return base;
        var m = SC.map(), C = colours(), gr = m.kinds && PixelGround.ground(S.map).green, green = gr && 'rgb(' + gr[1].map(Math.round).join(',') + ')', c = base = document.createElement('canvas'), g; baseId = S.map; foggedAt = -1; c.width = m.W * PX; c.height = m.H * PX; g = c.getContext('2d');
        g.fillStyle = '#33295c'; g.fillRect(0, 0, c.width, c.height);
        for (var y = 0; y < m.H; y++) for (var x = 0; x < m.W; x++) { var q = C[m.tiles[y][x]]; if (q) { g.fillStyle = q; g.fillRect(x * PX, y * PX, PX, PX); } if (green && m.town.rows[y][x] === 'g') { g.fillStyle = green; g.fillRect(x * PX, y * PX, PX, PX); } }
        Object.keys(m.ore || {}).forEach(function (k) { var c = k.split(','); g.fillStyle = 'rgb(' + PixelGround.lode(m.ore[k].kind, m.id).map(Math.round).join(',') + ')'; g.fillRect(c[0] * PX, c[1] * PX, PX, PX); });
        m.nodes.forEach(function (n) { if (n.type !== 'oil') return; g.fillStyle = '#2b1f33'; g.fillRect(n.x * PX, n.y * PX, 3, 2); });
        // Water's edge
        g.fillStyle = 'rgba(255,255,255,.55)';
        for (y = 1; y < m.H; y++) for (x = 0; x < m.W; x++) if (m.tiles[y][x] === 1 && m.tiles[y - 1][x] !== 1) g.fillRect(x * PX, y * PX, PX, 1);
        m.nodes.forEach(function (n) { if (n.type !== 'tree') return; g.fillStyle = '#2f7a4a'; g.fillRect(n.x * PX, n.y * PX - 1, 4, 4); g.fillStyle = '#4da055'; g.fillRect(n.x * PX, n.y * PX - 1, 3, 2); });
        (m.props || []).forEach(function (p) {
            var f = p.footprint || [1, 1], X = p.x * PX, Y = (p.y - f[1] + 1) * PX, w = f[0] * PX, h = f[1] * PX;
            if (/tree|pine|oak|birch|blossom/i.test(p.sprite)) { g.fillStyle = '#2f7a4a'; g.fillRect(X, Y, w, h); g.fillStyle = '#4da055'; g.fillRect(X, Y, w - 1, Math.ceil(h / 2)); return; }
            if (!p.tall || f[0] < 2 || f[1] < 2) return;
            g.fillStyle = INK; g.fillRect(X, Y - 1, w, h + 1); g.fillStyle = ROOFS[U.seedOf(p.sprite) % ROOFS.length]; g.fillRect(X + 1, Y, w - 2, Math.ceil(h * 0.55)); g.fillStyle = '#fff0d0'; g.fillRect(X + 1, Y + Math.ceil(h * 0.55), w - 2, h - Math.ceil(h * 0.55) - 1);
        });
        return base;
    }
    // The fog has a wandering edge, one map pixel at a time
    function drawn() {
        var b = land(); if (fogged && foggedAt === version) return fogged;
        if (!fogged) fogged = document.createElement('canvas'); foggedAt = version; fogged.width = b.width; fogged.height = b.height;
        var g = fogged.getContext('2d', { willReadFrequently: true }), W = b.width, H = b.height, d, k = CELL * PX; g.drawImage(b, 0, 0); d = g.getImageData(0, 0, W, H);
        function s(x, y) { return x >= 0 && y >= 0 && x < cols && y < rows && seen[y * cols + x] ? 1 : 0; }
        for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
            var u = x / k - 0.5, v = y / k - 0.5, x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0;
            var a = (s(x0, y0) * (1 - fx) + s(x0 + 1, y0) * fx) * (1 - fy) + (s(x0, y0 + 1) * (1 - fx) + s(x0 + 1, y0 + 1) * fx) * fy;
            if (a > 0.98) continue;
            a += (U.noise(x / 7, y / 7, 5) - 0.5) * 0.5; if (a > 0.5) continue;
            var i = (y * W + x) * 4, q = a > 0.42 ? [52, 40, 66] : U.noise(x / 26, y / 18, 9) > 0.55 ? FOG2 : FOG; d.data[i] = q[0]; d.data[i + 1] = q[1]; d.data[i + 2] = q[2];
        }
        g.putImageData(d, 0, 0); return fogged;
    }

    // Places worth a name, once you've been near them: the map's own list, or the places a world has
    function places() {
        var m = SC.map(), def = SC.data.maps[S.map] || {}, list = (def.places || []).slice();
        if (!def.places) { if (m.lander) list.push({ x: m.lander.x, y: m.lander.y, name: 'Lander' }); (m.props || []).forEach(function (p) { if ((p.id === 'plaza' || p.id === 'palace') && p.name) list.push({ x: p.x + 1, y: p.y, name: p.name }); }); }
        return list.filter(function (p) { return known(p.x, p.y); });
    }
    // The people and things to show: x and y in tiles
    function marks() {
        var out = [];
        (S.buildings[S.map] || []).forEach(function (b) { out.push({ x: b.x, y: b.y, kind: b.type === 'pad' ? 'pad' : 'machine' }); });
        SC.map().npcs.forEach(function (n) { if (!known(n.x, n.y)) return; var side = SC.sideMarker(n); if (side === 'new' || side === 'ready') out.push({ x: n.x, y: n.y, kind: side }); else if (n.id === 'ada') out.push({ x: n.x, y: n.y, kind: 'iris' }); });
        SC.errandSpots().forEach(function (q) { if (known(Math.floor(q.x), q.y)) out.push({ x: q.x, y: q.y, kind: 'new' }); });
        return out;
    }
    function dot(g, x, y, r, fill) { x = Math.round(x); y = Math.round(y); g.fillStyle = INK; g.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2); g.fillStyle = fill; g.fillRect(x - r, y - r, r * 2, r * 2); }
    function mark(g, k, x, y, u) {
        x = Math.round(x); y = Math.round(y);
        if (k === 'machine') return dot(g, x, y, u, '#c9cfe0'); if (k === 'pad') return dot(g, x, y, u * 2, '#ff8a4a'); if (k === 'iris') return dot(g, x, y, u * 2, '#f06a8a');
        dot(g, x, y, u * 3, k === 'ready' ? '#4fb868' : '#ffc23c'); g.fillStyle = INK;
        (k === 'ready' ? [[-2, 0], [-1, 1], [0, 0], [1, -1]] : [[-1, -2], [0, -2], [0, -1], [-1, 0], [-1, 2]]).forEach(function (q) { g.fillRect(x + q[0] * u, y + q[1] * u, u, u); });
    }
    function you(g, x, y, u) {
        var d = S.player.dir, a = { up: 0, right: 1, down: 2, left: 3 }[d] || 0; x = Math.round(x); y = Math.round(y);
        g.save(); g.translate(x, y); g.rotate(a * Math.PI / 2);
        [['#2b1836', 1], ['#ff4f3a', 0]].forEach(function (q) { g.fillStyle = q[0]; g.beginPath(); g.moveTo(0, -(5 + q[1] * 1.6) * u); g.lineTo((4 + q[1] * 1.3) * u, (4 + q[1]) * u); g.lineTo(0, (2 + q[1]) * u); g.lineTo(-(4 + q[1] * 1.3) * u, (4 + q[1]) * u); g.closePath(); g.fill(); }); g.restore();
    }

    /* ---------- The small one ---------- */

    function hasMap() { return !(SC.map().look || {}).room && SC.map().W > 24; }
    function drawMini() {
        var dpr = Math.min(3, window.devicePixelRatio || 1), css = mini.clientWidth; if (!css) return;
        var n = Math.round(css * dpr), z = Math.max(1, Math.round(dpr * 0.75)), f = z * PX, g; if (mini.width !== n) mini.width = mini.height = n; g = mini.getContext('2d'); g.imageSmoothingEnabled = false;
        var px = S.player.x / SC.TILE, py = S.player.y / SC.TILE, X = Math.round(n / 2 - px * f), Y = Math.round(n / 2 - py * f), src = drawn(), u = Math.max(1, Math.round(dpr));
        g.fillStyle = 'rgb(' + FOG + ')'; g.fillRect(0, 0, n, n); g.drawImage(src, X, Y, src.width * z, src.height * z);
        marks().forEach(function (q) { mark(g, q.kind, X + (q.x + 0.5) * f, Y + (q.y + 0.5) * f, u); });
        you(g, n / 2, n / 2, u);
    }

    /* ---------- The whole map: drag to move, pinch, wheel or the buttons to zoom ---------- */

    function fit() { var m = SC.map(); return Math.min(big.width / (m.W * PX), big.height / (m.H * PX)); }
    function drawBig() {
        var r = big.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr), g; if (!W) return;
        if (big.width !== W || big.height !== H) { big.width = W; big.height = H; }
        g = big.getContext('2d'); g.imageSmoothingEnabled = false; var m = SC.map(), src = drawn(), lo = fit(), u = Math.max(1, Math.round(dpr));
        view.z = Math.max(lo, Math.min(4 * dpr, view.z)); var f = view.z * PX, hw = W / 2 / f, hh = H / 2 / f;
        view.x = m.W <= hw * 2 ? m.W / 2 : Math.max(hw, Math.min(m.W - hw, view.x)); view.y = m.H <= hh * 2 ? m.H / 2 : Math.max(hh, Math.min(m.H - hh, view.y));
        var X = Math.round(W / 2 - view.x * f), Y = Math.round(H / 2 - view.y * f);
        g.fillStyle = 'rgb(' + FOG + ')'; g.fillRect(0, 0, W, H); g.drawImage(src, X, Y, src.width * view.z, src.height * view.z);
        marks().forEach(function (q) { mark(g, q.kind, X + (q.x + 0.5) * f, Y + (q.y + 0.5) * f, u); });
        // Names, leaving out any that would land on another
        var used = [], size = 16 * dpr, face = getComputedStyle(document.body).fontFamily; g.font = size + 'px ' + face; g.textAlign = 'center'; g.textBaseline = 'middle';
        places().forEach(function (p) {
            var w = g.measureText(p.name).width + 10 * dpr, h = 20 * dpr, x = X + (p.x + 0.5) * f, y = Y + (p.y + 0.5) * f, box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
            if (used.some(function (q) { return box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]; })) return; used.push(box);
            g.fillStyle = INK; g.fillRect(Math.round(box[0]) - u, Math.round(box[1]) - u, Math.round(w) + 2 * u, Math.round(h) + 2 * u); g.fillStyle = '#fff3d9'; g.fillRect(Math.round(box[0]), Math.round(box[1]), Math.round(w), Math.round(h)); g.fillStyle = INK; g.fillText(p.name, Math.round(x), Math.round(y));
        });
        you(g, X + S.player.x / SC.TILE * f, Y + S.player.y / SC.TILE * f, u * 1.4);
    }
    function zoom(k, cx, cy) {
        var r = big.getBoundingClientRect(), d = big.width / r.width, f = view.z * PX, ox = cx === undefined ? 0 : (cx - r.left) * d - big.width / 2, oy = cy === undefined ? 0 : (cy - r.top) * d - big.height / 2, old = view.z;
        view.z = Math.max(fit(), Math.min(4 * d, view.z * k)); var n = view.z * PX; if (view.z === old) return; view.x += ox / f - ox / n; view.y += oy / f - oy / n; drawBig();
    }
    SC.toggleMap = function (force) {
        var open = force === undefined ? !sheet.classList.contains('open') : force; if (open === sheet.classList.contains('open')) return;
        if (open && (!hasMap() || SC.dialogue.open || rt.panelOpen)) return;
        if (open) { SC.toggleBuildMenu(false); SC.toggleMenu(false); rt.path = null; Object.keys(rt.keys).forEach(function (k) { rt.keys[k] = false; }); }
        sheet.classList.toggle('open', open); rt.panelOpen = open; $('miniMapBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { $('mapName').textContent = SC.map().name || ''; view.x = S.player.x / SC.TILE; view.y = S.player.y / SC.TILE; view.z = 0; drawBig(); view.x = S.player.x / SC.TILE; view.y = S.player.y / SC.TILE; view.z = Math.max(fit(), Math.min(3, window.devicePixelRatio || 1) * 0.9); drawBig(); $('mapClose').focus({ preventScroll: true }); }
    };
    $('miniMapBtn').addEventListener('click', function () { SC.toggleMap(true); });
    $('mapClose').addEventListener('click', function () { SC.toggleMap(false); });
    $('mapIn').addEventListener('click', function () { zoom(1.5); }); $('mapOut').addEventListener('click', function () { zoom(1 / 1.5); });
    var fingers = {};
    function ids() { return Object.keys(fingers); }
    function gap() { var i = ids(); return Math.hypot(fingers[i[0]].x - fingers[i[1]].x, fingers[i[0]].y - fingers[i[1]].y); }
    big.addEventListener('pointerdown', function (e) { fingers[e.pointerId] = { x: e.clientX, y: e.clientY }; try { big.setPointerCapture(e.pointerId); } catch (err) { /* the finger has already gone */ } });
    big.addEventListener('pointermove', function (e) {
        var f = fingers[e.pointerId]; if (!f) return; var two = ids().length === 2, was = two ? gap() : 0, k = big.width / big.getBoundingClientRect().width / (view.z * PX) / ids().length;
        view.x -= (e.clientX - f.x) * k; view.y -= (e.clientY - f.y) * k; f.x = e.clientX; f.y = e.clientY;
        if (two && was > 0) { var i = ids(); zoom(gap() / was, (fingers[i[0]].x + fingers[i[1]].x) / 2, (fingers[i[0]].y + fingers[i[1]].y) / 2); } drawBig();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { big.addEventListener(n, function (e) { delete fingers[e.pointerId]; }); });
    big.addEventListener('wheel', function (e) { e.preventDefault(); zoom(Math.pow(1.0015, -e.deltaY), e.clientX, e.clientY); }, { passive: false });

    // Called a few times a second from the main loop
    SC.renderMap = function () {
        var on = hasMap(); $('miniMapBtn').style.display = on ? '' : 'none';
        if (!on) { if (sheet.classList.contains('open')) SC.toggleMap(false); return; }
        look();
        if (sheet.classList.contains('open')) { if (SC.dialogue.open) SC.toggleMap(false); else if (!ids().length) drawBig(); } else drawMini();
    };
}(SC));
