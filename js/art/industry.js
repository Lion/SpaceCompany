// Enamel field equipment. Dimensions and timing come from the atlas and building tiers.
function upgradeIndustry(cache) {
    'use strict';
    var ink = '#171d37', white = '#fffae2';
    // Each material has an occluded edge, a shadow, a midtone and a sunlit rim.
    var steel = ['#283253', '#455778', '#8198b1', '#cededb'];
    var shell = ['#465174', '#889ebb', '#d5e3df', white];
    var gold = ['#803c39', '#d76a34', '#ffb442', '#fff09a'];
    var red = ['#742e4c', '#bb3946', '#fa674a', '#ffb976'];
    var glass = ['#224568', '#107f9a', '#36d6d4', '#b0ffef'];
    var ice = ['#344c96', '#488cd6', '#70d6ff', '#e1fdff'];
    var violet = ['#502e82', '#8e54d5', '#c797ff', '#f6e3ff'];
    var pink = ['#802959', '#d74884', '#ff8bd5', '#ffe2fd'];
    var mint = ['#1d545f', '#18897c', '#62edac', '#deffb4'];
    var wood = ['#572e3d', '#96503a', '#cd8050', '#ffcc82'];
    var g, w, h, cx, frame, upgraded, trim;

    function px(x, y, width, height, colour) {
        g.fillStyle = colour;
        g.fillRect(Math.round(x), Math.round(y), width, height);
    }
    function dot(x, y, colour) { px(x, y, 1, 1, colour); }

    // Bevelled casings, with a narrow reflected edge along the right.
    function box(x, y, a, b, p) {
        px(x + 1, y, a - 2, b, ink);
        px(x, y + 1, a, b - 2, ink);
        px(x + 1, y + 1, a - 2, b - 2, p[0]);
        px(x + 1, y + 1, a - 3, b - 3, p[1]);
        px(x + 1, y + 1, a - 3 - Math.floor(a / 6), b - 3, p[2]);
        px(x + 2, y + 1, a - 4, 1, p[3]);
        px(x + 1, y + 2, 1, Math.floor((b - 2) / 2), p[3]);
        if (a > 9) px(x + a - 2, y + 2, 1, b - 5, p[1]);
    }

    function orb(x, y, r, p) {
        for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) {
            var d = Math.hypot(i, j);
            if (d > r + 0.35) continue;
            var l = Math.hypot(i + r * 0.34, j + r * 0.4) / r;
            dot(x + i, y + j, d > r - 0.65 ? ink :
                l < 0.23 ? p[3] : l < 0.68 ? p[2] : l < 1.05 || d > r - 1.55 ? p[1] : p[0]);
        }
        px(x - Math.floor(r / 2), y - Math.floor(r / 2), Math.ceil(r / 3), 1, white);
    }

    function vent(x, y, n) {
        for (var i = 0; i < n; i++) {
            px(x + i * 3, y, 2, 4, ink);
            px(x + i * 3, y + 4, 2, 1, steel[2]);
        }
    }
    function signal(x, y, p) {
        px(x - 1, y - 1, 4, 4, ink);
        px(x, y, 2, 2, frame ? p[3] : p[2]);
        dot(x, y, white);
    }
    function base() {
        box(1, h - 7, w - 2, 7, steel);
        [2, w - 9].forEach(function (x) {
            box(x, h - 8, 7, 8, trim);
            px(x + 1, h - 3, 5, 2, steel[0]);
        });
        if (w > 24) vent(cx - 4, h - 6, 3);
    }

    // A freestanding truss with crossed steel braces.
    function truss(x, y, height) {
        for (var i = 0; i < height; i++) {
            var half = Math.floor(2 + 4 * i / height);
            var offset = Math.round(half * (Math.abs(i % 12 - 6) / 3 - 1));
            px(x - half, y + i, half * 2 + 1, 1, ink);
            px(x - half, y + i, 1, 1, steel[2]);
            dot(x + half, y + i, steel[1]);
            dot(x + offset, y + i, steel[2]);
            dot(x - offset, y + i, steel[1]);
        }
    }

    function drill(name) {
        var head = upgraded ? 14 : 10;
        var gem = /gemdrill/.test(name), iceRig = /icedrill/.test(name);
        var lunar = /excavator/.test(name), titanium = /tidrill/.test(name);
        var cap = head + frame * 2;
        if (lunar) {
            // Enclosed operator cab and hydraulic rams.
            box(3, 1, w - 6, 15, shell);
            box(6, 3, w - 12, 10, glass);
            px(cx, 4, 2, 8, ink);
        } else if (gem || titanium) {
            // Crystal-tipped precision rigs have prismatic lenses.
            jewel(cx, 0, 7, trim);
            box(4, 10, w - 8, 7, steel);
            if (titanium && upgraded) {
                truss(7, 0, 34); truss(w - 8, 0, 34);
            }
        } else {
            box(cx - 5, 1, 10, 14, steel);
            vent(cx - 3, 3, 2);
        }
        [2, w - 10].forEach(function (x) {
            box(x, head, 8, h - head - 2, steel);
            for (var y = head + 4; y < h - 12; y += 6) {
                for (var j = 0; j < 5; j++) dot(x + 1 + j, y + j, shell[2]);
            }
            if (iceRig || upgraded) {
                box(x, head + 6, 8, h - head - 15, trim);
                px(x + 2, head + 8, 2, h - head - 21, shell[2]);
            }
            box(x - 2, h - 10, 12, 10, trim);
            px(x - 1, h - 4, 10, 3, ink);
            for (var t = 0; t < 3; t++) px(x + t * 3, h - 3, 2, 2, steel[2]);
            signal(x + 3, h - 8, glass);
        });
        box(1, head - 2, w - 2, 7, steel);
        box(cx - 8, cap - 3, 16, 10, trim);
        if (gem || titanium) {
            px(cx - 5, cap + 1, 10, 3, trim[0]);
            px(cx - 3, cap + 1, 6, 2, white);
        } else vent(cx - 4, cap, 3);
        box(cx - 6, cap + 5, 12, 6, steel);
        // Broad, slanted flutes with a pointed tip visibly cutting into the soil.
        var length = h - cap - 10;
        for (var i = 0; i < length; i++) {
            var r = Math.min(upgraded ? 6 : 5, length - i);
            px(cx - r, cap + 10 + i, r * 2, 1, ink);
            for (var u = 1 - r; u < r - 1; u++) {
                var phase = (i * 2 + u + frame * 5 + 12) % 11;
                var palette = gem || iceRig ? trim : shell;
                dot(cx + u, cap + 10 + i, phase < 3 ? ink : palette[phase < 5 ? 3 : u < 0 ? 2 : 1]);
            }
        }
    }

    function log(x, y, length) {
        box(x, y, length, 8, wood);
        px(x + 2, y + 3, length - 5, 1, wood[0]);
        px(x + 5, y + 5, length - 8, 1, wood[1]);
        var end = x + length - 3;
        orb(end, y + 4, 4, wood);
        px(end - 2, y + 2, 5, 5, wood[3]);
        px(end - 1, y + 3, 3, 3, wood[1]);
        dot(end, y + 4, wood[2]);
    }

    function mill() {
        box(5, 5, 22, 29, wood);
        for (var i = 8; i < 26; i += 4) px(i, 12, 1, 19, wood[0]);
        for (var j = 0; j < 8; j++) {
            px(8 - j, 2 + j, 16 + j * 2, 2, ink);
            px(9 - j, 2 + j, 14 + j * 2, 1, trim[j % 3 === 0 ? 1 : 2]);
        }
        box(0, 9, 32, 5, trim);
        if (upgraded) {
            box(10, 13, 12, 7, steel);
            px(14, 19, 4, 11, glass[2]);
            px(15, 19, 2, 11, frame ? white : ice[2]);
        } else {
            for (var a = 0; a < 10; a++) {
                var t = (a + frame * 0.5) * Math.PI / 5;
                px(15 + 9 * Math.cos(t), 22 + 9 * Math.sin(t), 3, 3, ink);
                px(15 + 9 * Math.cos(t), 22 + 9 * Math.sin(t), 2, 2, shell[2]);
            }
            orb(16, 23, 9, shell);
            orb(16, 23, 4, steel);
        }
        log(1, 25, 29);
        log(0, 29, 13);
        log(15, 29, 15);
        if (upgraded) {
            px(15, 19, 2, 11, white);
            px(12 + frame, 27, 8, 1, gold[3]);
        }
    }

    function crate(x, y) {
        box(x, y, 11, 11, wood);
        px(x + 2, y + 2, 7, 7, wood[0]);
        for (var i = 0; i < 7; i++) {
            dot(x + 2 + i, y + 2 + i, wood[2]);
            dot(x + 8 - i, y + 2 + i, wood[3]);
        }
    }

    function jewel(x, y, r, p) {
        for (var j = 0; j < 2 * r; j++) {
            var a = Math.min(r, Math.ceil(r / 2) + j, 2 * r - j);
            px(x - a, y + j, 2 * a, 1, ink);
            if (j === 0 || a < 2) continue;
            px(x - a + 1, y + j, 2 * a - 2, 1, j <= r / 2 ? p[3] : p[1]);
            px(x - Math.floor(a / 2), y + j, Math.floor(a / 2), 1, j <= r / 2 ? white : p[2]);
            dot(x + Math.floor(a / 2), y + j, p[0]);
        }
    }

    function kiln(name) {
        var furnace = /woodburner/.test(name);
        // A tapering firebrick kiln and a tall, offset flue.
        box(w - 11, 1, 8, h - 3, steel);
        box(w - 12, 0, 10, 5, trim);
        px(w - 10, 1, 6, 2, ink);
        if (upgraded) {
            box(2, 0, 8, h - 4, steel);
            box(0, 0, 12, 5, trim);
        }
        for (var j = 0; j < 20; j++) {
            var a = Math.min(14, 7 + j);
            px(cx - a, h - 20 + j, a * 2, 1, ink);
            if (j === 0 || j === 19) continue;
            px(cx - a + 1, h - 20 + j, 2 * a - 2, 1, j % 4 ? (furnace ? wood : steel)[2] : ink);
            if (j % 4) for (var k = -a + 4 + (j & 4); k < a; k += 8) dot(cx + k, h - 20 + j, ink);
        }
        orb(cx, h - 9, 8, steel);
        box(cx - 6, h - 13, 13, 12, red);
        for (var i = -4; i <= 4; i++) {
            var flame = 3 + (i * i + frame * 3) % 5;
            px(cx + i, h - 4 - flame, 1, flame, gold[2]);
            px(cx + i, h - 6, 1, 2, gold[3]);
            if (!(i % 3)) px(cx + i, h - 12, 1, 9, ink);
        }
        if (upgraded) {
            box(cx - 11, h - 22, 22, 6, steel);
            px(cx - 9, h - 20, 18, 2, trim[2]);
        }
        if (!furnace) {
            jewel(6, 8, 6, pink);
            box(0, 17, 13, 6, steel);
            box(35, 13, 13, 10, steel);
            vent(38, 16, 2);
        }
    }

    function wheel(x, y, radius, p) {
        orb(x, y, radius, steel);
        orb(x, y, radius - 2, p);
        for (var i = 0; i < 4; i++) {
            var t = (i + frame * 0.5) * Math.PI / 2;
            px(x - 1 + (radius - 4) * Math.sin(t), y - 1 + (radius - 4) * Math.cos(t), 3, 3, p[0]);
        }
        orb(x, y, 2, shell);
    }

    function engine(name) {
        // Piston engine with an exposed flywheel and a power coupling.
        box(0, 15, 48, 6, steel);
        box(3, 0, 6, 17, steel);
        box(1, 0, 10, 5, trim);
        box(5, 7, 26, 11, trim);
        box(33, 3, 13, 16, steel);
        bolt(39, 5, gold);
        wheel(16, 10, 10, trim);
        if (name === 'methanestation') {
            box(0, 2, 10, 17, mint);
            px(3, 4, 3, 10, glass[3]);
            box(24, 2, 9, 17, mint);
        }
    }

    function bolt(x, y, p) {
        for (var i = 0; i < 7; i++) {
            px(x + 1 - Math.floor(i / 2), y + i, 4, 1, p[2]);
            px(x - Math.floor(i / 2), y + 6 + i, 4, 1, p[2]);
        }
        px(x - 3, y + 6, 8, 1, p[3]);
    }

    function crusher(name) {
        var asteroid = /astminer/.test(name);
        if (asteroid) {
            // A digging boom feeds a tray of gold and silver ore.
            box(2, h - 9, 43, 9, steel);
            box(4, h - 15, 19, 9, trim);
            orb(9, h - 15, 4, gold);
            orb(15, h - 14, 5, shell);
            orb(19, h - 13, 3, gold);
            for (var i = 0; i < 19; i++) {
                var level = 1 + Math.floor(Math.abs(9 - i) * (frame ? 0.9 : 0.7));
                px(26 + i, level, 1, 6, ink);
                px(26 + i, level + 1, 1, 3, gold[2]);
            }
            box(38, 8 + frame, 10, 8, steel);
            box(21, 5, 11, 10, upgraded ? shell : trim);
            box(23, 6, 7, 6, glass);
            if (upgraded) box(0, 1, 6, 18, gold);
            for (var x = 7; x < 41; x += 7) orb(x, h - 4, 3, steel);
            return;
        }
        // Ore hopper flanked by two interlocking rollers.
        box(2, h - 7, w - 4, 7, steel);
        for (var i = 0; i < 10; i++) {
            px(8 + i, i + 2, 32 - i * 2, 1, ink);
            px(10 + i, i + 2, 28 - i * 2, 1, trim[i < 3 ? 2 : 1]);
        }
        orb(20, 4, 4, violet);
        orb(27, 5, 5, shell);
        wheel(14, h - 9, 8, trim);
        wheel(33, h - 9, 8, trim);
        if (upgraded) {
            box(0, 4, 7, 16, steel); box(41, 4, 7, 16, steel);
            signal(2, 6, trim); signal(43, 6, trim);
        }
    }

    function reactor(name) {
        var plasma = /heater/.test(name);
        box(1, 15, 46, 6, steel);
        box(5, 7, 38, 8, trim);
        [5, 33].forEach(function (x) {
            box(x, upgraded ? 0 : 3, 10, upgraded ? 20 : 17, steel);
            for (var y = 4; y < 17; y += 4) px(x + 2, y, 6, 2, trim[frame && y === 8 ? 3 : 2]);
        });
        if (upgraded) {
            box(0, 0, 48, 5, trim);
            box(0, 0, 6, 20, shell);
            box(42, 0, 6, 20, shell);
        }
        orb(24, 10, 10, steel);
        orb(24, 10, 8, trim);
        if (plasma) {
            bolt(24, 4, gold);
        } else {
            orb(24, 10, 5, violet);
            ring(24, 10, 13, 4, glass, 1);
        }
    }

    function plant(name) {
        box(1, 14, 46, 24, shell);
        if (name === 'warehouse') {
            for (var y = 0; y < 12; y++) {
                px(11 - y, 5 + y, 26 + 2 * y, 2, ink);
                px(12 - y, 5 + y, 24 + 2 * y, 1, trim[y % 4 === 0 ? 1 : 2]);
            }
            box(0, 16, 48, 6, trim);
            box(11, 21, 26, 19, steel);
            for (var k = 25; k < 38; k += 3) px(13, k, 22, 1, steel[0]);
            [4, 38].forEach(function (x) {
                box(x, 23, 6, 12, glass);
                signal(x + 2, 20, gold);
            });
            // Open loading bay with crates stacked in the doorway and outside.
            px(13, 29, 22, 10, ink);
            crate(13, 28); crate(1, 29); crate(6, 20); crate(35, 29);
            box(17, 9, 14, 12, steel);
            for (var i = 0; i < 3; i++) px(20, 12 + i * 3, 8, 1, gold[2]);
        } else {
            // Two reaction tanks pipe into a tall fractionation column.
            box(1, 21, 46, 17, steel);
            [4, 18].forEach(function (x) {
                box(x + 5, 6, 6, 11, steel);
                box(x + 5, 5, 32 - x, 5, steel);
                orb(x + 6, 16, 6, shell);
                box(x, 15, 13, 21, shell);
                box(x + 2, 17, 9, 15, trim);
                px(x + 3, 18, 7, 4, trim[0]);
                px(x + 5 + frame, 22, 2, 2, white);
                dot(x + 7 - frame, 27, white);
            });
            box(32, 1, 12, 36, shell);
            for (var j = 3; j < 31; j += 7) box(31, j, 14, 5, upgraded ? red : gold);
            if (upgraded) {
                truss(7, 0, 20);
                box(1, 0, 13, 5, red);
                box(16, 14, 16, 5, red);
            }
            base();
        }
    }

    function lab() {
        box(8, 14, 24, 44, steel);
        box(4, 28, 32, 31, shell);
        for (var y = 32; y < 52; y += 9) {
            box(5, y, 30, 7, glass);
            for (var x = 11; x <= 30; x += 6) px(x, y + 1, 1, 5, ink);
        }
        box(18, 0, 5, 12, steel);
        signal(19, 1, red);
        orb(20, 21, 15, upgraded ? ice : glass);
        box(2, 23, 36, 8, trim);
        // A luminous Erlenmeyer flask set into the dome.
        px(16, 9, 9, 3, ink);
        px(17, 10, 7, 1, white);
        for (var j = 0; j < 12; j++) {
            var r = 3 + Math.max(0, j - 6);
            px(20 - r, 11 + j, 2 * r + 1, 1, ink);
            px(21 - r, 11 + j, 2 * r - 1, 1, white);
            px(22 - r, 11 + j, 2 * r - 3, 1, j > 6 ? violet[1] : glass[0]);
        }
        dot(19, 17 - frame, white); dot(22, 20 - frame, white);
        vent(16, 25, 3);
        if (upgraded) [0, 32].forEach(function (x) {
            box(x, 16, 8, 44, shell);
            box(x, 20, 8, 8, trim);
            signal(x + 3, 32, glass);
        });
        base();
        box(12, 48, 16, 16, steel);
        box(15, 51, 10, 13, glass);
        px(19, 52, 1, 11, ink);
        px(13, 62, 14, 1, shell[2]);
    }

    function tower(name) {
        if (name === 'solar') {
            box(5, 5, 6, 6, steel);
            box(0, 0, 16, 8, steel);
            for (var x = 1; x < 15; x += 4) {
                px(x, 2, 3, 4, ice[0]);
                px(x, 2, 3, 2, frame && x === 5 ? ice[3] : ice[1]);
                dot(x, 2, ice[2]);
            }
            return;
        }
        if (name === 'battery') {
            box(5, 0, 6, 6, gold);
            box(1, 3, 14, 19, steel);
            for (var i = 0; i < 4; i++) px(4, 6 + i * 4, 8, 3, i || frame ? mint[2] : mint[0]);
            return;
        }
        if (h < 30) {
            if (/methane/.test(name)) {
                box(3, 0, 10, 6, steel);
                box(1, 4, 14, h - 4, shell);
                box(3, 6, 10, h - 8, trim);
                px(6, 9 + frame * 3, 3, 3, white);
                if (upgraded) box(0, 14, 16, 5, steel);
            } else {
                // Pumpjack: horsehead at the left, rotating counterweight on the right.
                truss(8, 5, 14);
                px(1, 6, 1, 12, ink);
                for (var j = 0; j < 14; j++) {
                    var y = 2 + Math.floor((frame ? 14 - j : j) / 3);
                    px(j, y, 1, 4, ink);
                    px(j, y + 1, 1, 2, gold[2]);
                }
                box(0, 1 + frame * 4, 5, 8, red);
                if (upgraded) {
                    box(10, 2, 6, 16, red);
                    orb(11, 12, 4, gold);
                } else orb(12, 13, 3, steel);
                box(0, 16, 16, 5, steel);
            }
            return;
        }
        truss(7, 12, h - 18);
        if (/beacon/.test(name)) {
            box(1, 4, 13, 11, steel);
            box(3, 5, 9, 8, trim);
            px(6, 6, 3, 6, frame ? white : trim[3]);
            px(2, 15, 11, 2, ink);
            if (frame) { px(7, 0, 1, 3, white); dot(0, 3, trim[2]); dot(14, 3, trim[2]); }
        } else if (/helium/.test(name)) {
            orb(7, 8, 7, trim);
            box(4, 13, 7, 6, steel);
            box(2, 26, 12, 30, shell);
            box(4, 28, 8, 23, trim);
            px(6, 35 + frame * 7, 3, 4, white);
        } else if (/extractor/.test(name)) {
            jewel(8, 1, 8, mint);
            for (var k = 0; k < 3; k++) orb(7, 23 + 13 * k, 6, trim);
        } else {
            for (var a = 0; a < 4; a++) {
                box(0, 2 + 12 * a, 16, 6, steel);
                px(2, 4 + 12 * a, 12, 2, ice[2]);
                px(3 + 7 * frame, 4 + 12 * a, 3, 2, white);
            }
        }
        if (upgraded) {
            box(0, 51, 16, 13, trim);
            vent(4, 55, 3);
        }
        box(1, h - 10, 14, 10, steel);
        box(3, h - 9, 10, 6, trim);
        signal(7, h - 7, glass);
    }

    function ring(x, y, rx, ry, p, front) {
        for (var i = 0; i < 96; i++) {
            var t = (i / 96 + front) * Math.PI;
            var a = x + rx * Math.cos(t), b = y - ry * Math.sin(t);
            px(a - 1, b - 1, 3, 4, ink);
        }
        for (var j = 0; j < 96; j++) {
            var u = (j / 96 + front) * Math.PI;
            px(x + rx * Math.cos(u), y - ry * Math.sin(u), 1, 2,
                (j + frame * 5) % 12 < 3 ? p[3] : p[1]);
        }
    }

    function monument(name) {
        var dyson = name.indexOf('dyson') === 0;
        var cy = dyson ? 21 : 27;
        box(4, h - 18, w - 8, 17, shell);
        box(cx - 9, cy, 18, h - cy - 9, steel);
        [2, w - 12].forEach(function (x) {
            box(x, 14, 10, h - 18, steel);
            box(x + 2, 17, 6, h - 30, trim);
            signal(x + 4, 19, shell);
            box(x - 1, h - 24, 12, 17, shell);
        });
        if (name === 'starforge') {
            box(5, 6, 54, 10, steel);
            for (var bar = 10; bar < 54; bar += 7) px(bar, 8, 4, 5, gold[2]);
            box(15, 31, 34, 7, steel);
            box(24, 28, 16, 17, steel);
            vent(28, 33, 3);
        } else {
            var radius = dyson ? 11 : 18;
            ring(cx, cy, cx - 3, 10, steel, 0);
            orb(cx, cy, radius, trim);
            if (name !== 'dyson') ring(cx, cy, cx - 3, 10, steel, 1);
            if (name === 'dyson3' || name === 'wonder_tech') {
                [0, 1].forEach(function (side) {
                    ring(cx, cy, radius + 5, radius + 5, steel, side);
                    ring(cx, cy, 6, radius + 5, glass, side);
                });
            }
            if (name === 'wonder_energy' || name === 'stargate') {
                orb(cx, cy, 13, steel);
                orb(cx, cy, 11, name === 'stargate' ? violet : gold);
                orb(cx, cy, frame ? 6 : 5, trim);
            }
        }
        base();
        box(cx - 11, h - 16, 22, 11, steel);
        for (var i = -6; i <= 6; i += 6) signal(cx + i - 1, h - 12, trim);
        if (name === 'wonder_precious') {
            jewel(cx, 5, 21, gold);
            jewel(cx - 17, 24, 12, glass);
            jewel(cx + 17, 24, 12, pink);
        }
        if (name === 'wonder_energy') {
            orb(cx, cy, 12, steel);
            bolt(cx, cy - 6, gold);
        }
        if (name === 'stargate') {
            for (var y = -15; y <= 15; y++) for (var x = -15; x <= 15; x++) {
                var d = Math.hypot(x, y);
                if (d > 15) continue;
                var wave = Math.cos(3 * Math.atan2(y, x) + d * 0.6 + frame);
                dot(cx + x, cy + y, d < 3 ? white : wave > 0.87 ? glass[3] :
                    wave > 0.6 ? glass[2] : wave > 0 ? violet[1] : violet[0]);
            }
        }
    }

    function ship(name) {
        if (name === 'pad') {
            box(0, 0, w, h, steel);
            orb(23, 23, 20, steel);
            orb(23, 23, 16, shell);
            orb(23, 23, 14, steel);
            truss(7, 3, 34);
            box(2, 2, 17, 5, red);
            box(2, 18, 15, 5, red);
            for (var a = 0; a < 8; a++) px(23 - a, 16 + a, a * 2 + 1, 1, white);
            px(21, 23, 5, 9, white);
            for (var i = 5; i < 45; i += 12) {
                signal(i, 3, gold); signal(i, 42, gold);
            }
            return;
        }
        if (name === 'lander') {
            box(1, 5, 5, 5, steel);
            box(10, 5, 5, 5, steel);
            box(2, 0, 12, 8, shell);
            box(4, 1, 8, 5, glass);
            px(3, 6, 10, 1, red[2]);
            return;
        }
        var small = name === 'rocket', stage = small ? 4 : Number(name.slice(-1));
        var r = small ? 4 : 7, end = small ? 17 : 32;
        for (var y = 0; y < end; y++) {
            var a = Math.min(r, 1 + Math.floor(y / 2));
            var p = y < r || y === end - 4 ? trim : shell;
            px(cx - a, y, a * 2, 1, ink);
            px(cx - a + 1, y, 2 * a - 2, 1, p[1]);
            if (a > 2) px(cx - a + 1, y, a, 1, p[2]);
            if (a > 3) dot(cx - a + 2, y, p[3]);
        }
        if (stage >= 2) [0, w - r].forEach(function (x) {
            box(x, end - r * 2, r, 2 * r, trim);
        });
        if (!small) {
            px(cx - 6, 21, 12, 2, trim[1]);
            vent(cx - 4, 24, 3);
            for (var j = 0; j < 9; j++) {
                px(cx - 6 - j, 14 + j, j, 2, steel[0]);
                px(cx + 6, 14 + j, j, 2, steel[0]);
            }
        }
        if (stage >= 4) orb(cx - 1, r * 2, r - 2, glass);
        px(cx - r + 1, end - 2, r * 2 - 2, 2, ink);
        if (stage >= 3) {
            px(cx - 2, end, 4, h - end - 2 + frame, small ? gold[2] : pink[2]);
            px(cx - 1, end, 2, h - end - 1 + frame, white);
        }
    }

    function series(names, draw) {
        Object.keys(names).forEach(function (key) {
            [key, key + '2', key + '3'].forEach(function (name) {
                if (!cache[name]) return;
                trim = names[key];
                upgraded = name !== key;
                if (key === 'beacon') trim = name === 'beacon2' ? ice : name === 'beacon3' ? shell : red;
                cache[name] = cache[name].map(function (source, index) {
                    var c = document.createElement('canvas');
                    w = c.width = source.width;
                    h = c.height = source.height;
                    cx = w / 2;
                    g = c.getContext('2d');
                    frame = index;
                    draw(name);
                    return c;
                });
            });
        });
    }
    series({ miner: gold, excavator: shell, gemdrill: glass, tidrill: violet, icedrill: ice }, drill);
    series({ lumber: red }, mill);
    series({ engine: gold, methanestation: mint }, engine);
    series({ woodburner: gold, smelter: pink }, kiln);
    series({ astminer: gold, crusher: violet }, crusher);
    series({ heater: red, amdrive: pink }, reactor);
    series({ warehouse: red, chemplant: mint }, plant);
    series({ lab: glass }, lab);
    series({ solar: ice, battery: mint, pump: red, methanepump: gold, skimmer: ice,
        heliumcollector: pink, extractor: mint, beacon: red }, tower);
    series({ dyson: gold, wonder_precious: gold, wonder_energy: mint, wonder_tech: ice,
        starforge: red, stargate: glass }, monument);
    series({ pad: gold, lander: red, rocket: red, starship1: glass, starship2: glass,
        starship3: glass, starship4: glass }, ship);
}
