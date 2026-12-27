/*
 * Resource icons for the panels, painted like everything else.
 * Icons.url(resource) gives an image address at the screen's resolution.
 */
var Icons = (function () {
    'use strict';

    var P = Paint, K = Painted.kit, cache = {};
    function box(p, x, y, w, h, c, o) { p.form(p.rect(x, y, w, h, 1), c, Object.assign({ d: 1.2, edge: 0.7 }, o)); }
    function ingots(c) { return function (p) { [[3, 13], [12, 13], [7.6, 7.4]].forEach(function (q) { p.form(p.poly([[q[0] - 1.4, q[1] + 5.6], [q[0], q[1]], [q[0] + 7, q[1]], [q[0] + 8.6, q[1] + 5.6]], 0.6), c, { d: 1.6, li: 0.7, edge: 0.7 }); }); }; }
    function crystal(c) { return function (p) { K.prisms(p, c, { list: [[6, 20, 11, 5.4, -0.26], [16, 20, 10, 5, 0.28], [11, 21, 18, 7.6, 0]] }); }; }
    function flask(c, bubbles) { return function (p) { var s = p.blob([[8.6, 3], [13.4, 3], [13.4, 8.6], [18.4, 16], [16.4, 20], [5.6, 20], [3.6, 16], [8.6, 8.6]]); p.form(s, '#e4f4f6', { d: 0.8, edge: 0.8 }); p.within(s, function () { p.form(p.rect(1, 12, 20, 10, 0), c, { d: 1.8, li: 0.6, edge: 0 }); bubbles.forEach(function (q) { p.dot(q[0], q[1], q[2], '#fff', 0.85); }); }); box(p, 7.6, 1.6, 6.8, 2.4, '#b98a62', { d: 0.5 }); p.line([[6, 16.6], [8, 12.6]], '#fff', 1, { a: 0.8 }); }; }
    function balloon(c, sign) { return function (p) { p.form(p.ell(11, 9.6, 7.6, 8, 0.1), c, { d: 2.4, li: 0.7, edge: 0.7 }); p.form(p.poly([[9.6, 17.4], [12.4, 17.4], [13, 20.4], [9, 20.4]], 0.4), P.dark(c, 0.2), { d: 0.5 }); p.dot(8, 6.6, 1.7, '#fff', 0.9); sign(p); }; }
    var D = {
        metal: ingots('#aab4c8'), gold: ingots('#f7bd3e'), silver: ingots('#dde6f0'), titanium: ingots('#b48cf0'),
        wood: function (p) { [[6, 15.6], [16, 15.6], [11, 8]].forEach(function (q) { p.form(p.ell(q[0], q[1], 5, 4.9, 0.1), '#9a6650', { d: 1, edge: 0.7 }); p.form(p.ell(q[0], q[1], 3.7, 3.6, 0), '#ecc894', { d: 0.6, edge: 0 }); p.g.strokeStyle = '#c08f60'; p.g.lineWidth = 0.6; p.g.beginPath(); p.g.arc(q[0], q[1], 1.9, 0, 7); p.g.stroke(); }); },
        gem: function (p) { var s = p.poly([[5.6, 4], [16.4, 4], [20.4, 9.4], [11, 20.4], [1.6, 9.4]], 0.5); p.form(s, '#3fbec4', { d: 2, li: 0.6, edge: 0.8 }); p.flat(p.poly([[5.6, 4.4], [9, 9.4], [2, 9.4]], 0.1), '#a8f0ec'); p.flat(p.poly([[9, 9.4], [11, 4.4], [13.4, 9.4]], 0.1), '#d8fff8'); p.flat(p.poly([[13.4, 9.4], [20, 9.4], [11, 20]], 0.1), '#2a94a4', 0.8); },
        charcoal: function (p) { [[7, 14.6, 5.4], [15.6, 15, 4.9], [11.6, 7.6, 5]].forEach(function (q) { p.form(p.blob([[q[0] - q[2], q[1]], [q[0] - q[2] * 0.5, q[1] - q[2] * 0.8], [q[0] + q[2] * 0.6, q[1] - q[2] * 0.7], [q[0] + q[2], q[1] + 0.4], [q[0] + q[2] * 0.4, q[1] + q[2] * 0.8], [q[0] - q[2] * 0.6, q[1] + q[2] * 0.7]], 0.3), '#4f485e', { d: 1.6, li: 0.6, edge: 0.7 }); }); p.dot(9, 15.6, 1, '#ff9a4a'); p.dot(13.6, 9, 0.8, '#ff9a4a'); },
        oil: function (p) { var s = p.blob([[11, 1.6], [15.6, 9], [17.6, 14], [15.4, 19], [11, 20.6], [6.6, 19], [4.4, 14], [6.4, 9]]); p.form(s, '#3a3050', { d: 2, li: 0.5, edge: 0.7 }); p.line([[6.8, 14], [8, 17.4]], '#7a9ae0', 1.6); p.line([[13.6, 9.6], [15, 13]], '#c98ae0', 1.2); },
        energy: function (p) { p.form(p.poly([[12.6, 1.4], [4, 12], [10, 12.4], [8, 20.6], [18, 9.2], [11.8, 9]], 0.6), '#ffcb3e', { d: 1.6, li: 0.7, edge: 0.9 }); },
        science: flask('#a88af0', [[9, 15, 1.1], [13, 17, 0.8], [11.6, 13.6, 0.7]]), plasma: function (p) { p.form(p.blob([[4, 14], [5, 8], [8.4, 9], [10, 1.6], [14, 7.4], [16.4, 5.6], [18.4, 13], [15.4, 19.6], [7, 19.6]]), '#ff8a34', { d: 2, edge: 0.7 }); p.flat(p.ell(11.2, 14.8, 4, 4.6), '#ffd35a'); p.flat(p.ell(11.2, 16.4, 2, 2.6), '#fffbe0'); },
        fuel: function (p) { box(p, 4, 6, 14, 14.4, '#e2604a', { d: 2 }); box(p, 6, 2.4, 5, 3.6, '#b9bdd0', { d: 0.6 }); p.line([[13, 5], [16, 2.6]], '#5a4a62', 1.6, { even: true }); p.form(p.blob([[11, 9.4], [13.4, 13], [13, 16], [11, 17.2], [9, 16], [8.6, 13]]), '#ffe0a0', { d: 0.7 }); },
        lunarite: crystal('#a9b8f2'), silicon: crystal('#f0785c'), ice: function (p) { p.form(p.poly([[3, 8], [11, 3.6], [19, 8], [19, 16], [11, 20.6], [3, 16]], 0.8), '#a4dff2', { d: 1.6, edge: 0.7 }); p.flat(p.poly([[3.6, 8.2], [11, 4.4], [18.4, 8.2], [11, 12]], 0.3), '#e4fafc'); p.flat(p.poly([[11, 12], [18.6, 8.6], [18.6, 15.8], [11, 20]], 0.3), '#6fbce0', 0.8); p.line([[5.4, 11.6], [5.6, 14.6]], '#fff', 1); },
        methane: flask('#f2cc4a', [[8.6, 16, 1], [12.6, 14.6, 1.2]]),
        hydrogen: balloon('#7fccee', function (p) { p.dot(9.4, 11, 1.5, '#fff'); p.dot(12.8, 11, 1.5, '#fff'); p.line([[9.4, 11], [12.8, 11]], '#fff', 0.8, { even: true }); }), helium: balloon('#f2a0d4', function (p) { p.dot(11, 11, 1.9, '#fff'); p.g.strokeStyle = '#fff'; p.g.lineWidth = 0.7; p.g.beginPath(); p.g.ellipse(11, 11, 4.8, 1.9, -0.4, 0, 7); p.g.stroke(); }),
        meteorite: function (p) { p.dab(17, 4.4, 9, 3, -0.7, '#ffb060', 0.8); p.form(p.blob([[2.6, 14], [4.4, 8], [10, 5.6], [15.6, 8.4], [17, 14], [13, 19.4], [6, 19.4]], 0.4), '#6a5088', { d: 2.4, edge: 0.7 }); [[8, 11, 2], [12.6, 14.6, 1.7], [7, 16, 1.3]].forEach(function (q) { p.dot(q[0], q[1], q[2], '#3a2854'); p.dot(q[0] + 0.2, q[1] + 0.3, q[2] * 0.6, '#b98cff'); }); },
        antimatter: function (p) { p.g.lineWidth = 1.2; [0.5, 2.6].forEach(function (a, i) { p.g.save(); p.g.translate(11, 11); p.g.rotate(a); p.g.strokeStyle = i ? '#8fe0ff' : '#ff8ad8'; p.g.beginPath(); p.g.ellipse(0, 0, 9.4, 3.6, 0, 0, 7); p.g.stroke(); p.g.restore(); }); p.form(p.ell(11, 11, 4.4, 4.4, 0), '#e84cb8', { d: 1.2, li: 0.7, edge: 0.7 }); p.dot(9.6, 9.6, 1.1, '#fff'); },
        exotic: function (p) { crystal('#3fdcb0')(p); [[4, 4], [18, 6], [16.6, 2.4]].forEach(function (q) { p.dab(q[0], q[1], 3.4, 0.7, 0, '#d8fff0'); p.dab(q[0], q[1], 3.4, 0.7, 1.57, '#d8fff0'); }); }
    };
    return {
        names: Object.keys(D),
        url: function (r) {
            var R = Math.max(2, Math.ceil(Math.min(window.devicePixelRatio || 1, 2) * 1.2)), k = r + R; if (!D[r]) return null;
            return cache[k] || (cache[k] = P.sprite(22, 22, function (p) { D[r](p); }, { R: R, tooth: 0.12, seed: P.seedOf(r) }).c.toDataURL());
        }
    };
}());
