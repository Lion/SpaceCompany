/*
 * Everyone in the game. Each look is a short description in LOOKS; the figure
 * is painted from it in any direction and pose, and the same description is
 * painted much larger (with more care over the face) for the dialogue portrait.
 *
 *   People.sprite(look, dir, pose, frame)
 *   People.portrait(look, size, mouth)     mouth: 0 closed, 1 talking
 *
 * Proportions: about two heads tall, a big soft head, small hands and feet.
 * Feet stand at (0, 0); up is negative y. 'left' is 'right' in a mirror.
 *
 * To make someone new, add a line to LOOKS:
 *   skin, hair: [style, colour], top: [kind, colour, second colour], legs, shoes,
 *   hat: [kind, colour], face: { brow, mouth, glasses, beard, ... }, s: size, bg: portrait colours
 */
var People = (function () {
    'use strict';

    var P = Paint, INK = '#3b2742';

    /* ---------- The cast ---------- */

    var LOOKS = {
        // You: a mop of chestnut hair, a flight suit a size too big, and Gus's orange scarf
        player: { skin: '#f0bd94', hair: ['mop', '#7d402f'], top: ['flight', '#efe6d2', '#d8c6a6'], legs: '#ddd0b8', shoes: '#8a4f3c', scarf: '#ee7440', goggles: true, face: { mouth: 'smile', brow: 0.1 }, bg: ['#f3c56c', '#e89a52'] },
        playerOffice: { skin: '#f0bd94', hair: ['mop', '#7d402f'], top: ['shirt', '#f1efe8', '#7d87a4'], legs: '#565c78', shoes: '#3e3850', face: { mouth: 'flat', brow: -0.25, tired: true }, bg: ['#aeb6c8', '#8790ac'] },
        playerSpace: { skin: '#f0bd94', hair: ['mop', '#7d402f'], top: ['space', '#f3ecdc', '#ee7440'], legs: '#e6dcc8', shoes: '#c4623c', hat: ['bubble', '#bfeaf2'], face: { mouth: 'smile', brow: 0.1 }, bg: ['#4a5a94', '#2c3568'] },
        // Iris: red curls that won't stay under the hard hat, mustard dungarees, sleeves rolled up
        foreman: { skin: '#f2c3a0', hair: ['curlsShort', '#c4492f'], hat: ['hard', '#f6bd3e'], top: ['overalls', '#3f7f8c', '#f5e4c4'], legs: '#3f7f8c', shoes: '#7a4a3c', face: { mouth: 'grin', brow: 0.2, freckles: true }, bg: ['#8fc4b4', '#5a9a98'] },
        irisOffice: { skin: '#f2c3a0', hair: ['curls', '#c4492f'], top: ['jacket', '#5a7f8c', '#f8ead0'], legs: '#4c5470', shoes: '#5a3a44', face: { mouth: 'smile', brow: 0.05, freckles: true }, bg: ['#a4b8c4', '#7690a4'] },
        busker: { skin: '#c98b62', hair: ['curls', '#d9622f'], top: ['jacket', '#6a5a94', '#f0c86a'], legs: '#4a4668', shoes: '#33304a', face: { mouth: 'smile', brow: 0.15, beard: '#c8572c' }, prop: 'guitar', bg: ['#e3a76a', '#a8648c'] },
        // Hartley
        villager1: { skin: '#eeb48c', hair: ['short', '#c98a44'], hat: ['straw', '#eccb74', '#d8543f'], top: ['overalls', '#5c7fae', '#e9705a'], legs: '#5c7fae', shoes: '#6e4a3a', w: 1.14, face: { mouth: 'smile', brow: 0, beard: '#c98a44', stubble: true }, bg: ['#bcd37c', '#7da75a'] },
        villager2: { skin: '#b9785a', hair: ['bald', '#3e2c38'], top: ['apron', '#7c4a3e', '#e8dcc6'], legs: '#4c4a62', shoes: '#38304a', w: 1.2, face: { mouth: 'smile', brow: -0.15, beard: '#3e2c38', big: true }, bg: ['#f0a25a', '#a84f44'] },
        villager3: { skin: '#d99e76', hair: ['bob', '#3b3350'], top: ['apron', '#4f8f80', '#f6efdc'], legs: '#6a5578', shoes: '#4a3a50', face: { mouth: 'grin', brow: 0.2, glasses: '#d8543f' }, bg: ['#f2c94e', '#d98a4a'] },
        villager4: { skin: '#7c4c3a', hair: ['bun', '#2e2434'], top: ['dress', '#eaa23a', '#f8e2b0'], legs: '#5c3a4a', shoes: '#8a3a4a', face: { mouth: 'smile', brow: 0.2, earrings: '#f8d66a' }, bg: ['#5a9bb4', '#3a6a94'] },
        villager5: { skin: '#f3c9aa', hair: ['long', '#e0b25a'], top: ['dress', '#c9627c', '#f8dcd2'], legs: '#7a5468', shoes: '#6a4458', face: { mouth: 'smile', brow: 0.15 }, bg: ['#f2b4a4', '#c97a8c'] },
        elder: { skin: '#e6b594', hair: ['bald', '#e8e2dc'], hat: ['flat', '#7a8a6a'], top: ['jacket', '#8c6a52', '#c9d0a8'], legs: '#6a6272', shoes: '#4a3a42', s: 0.95, face: { mouth: 'smile', brow: 0.1, beard: '#f0ebe4', big: true, brows: '#f0ebe4' }, bg: ['#a8b88c', '#6c8a7c'] },
        child: { skin: '#d9a27c', hair: ['tuft', '#4a3040'], top: ['striped', '#e4573f', '#fbeed6'], legs: '#4c6a94', shoes: '#f0b83e', s: 0.82, face: { mouth: 'grin', brow: 0.3, gap: true }, bg: ['#8fd0d4', '#5aa4bc'] },
        // Out in the solar system
        scientist: { skin: '#a56a4c', hair: ['pony', '#38283a'], top: ['coat', '#f7f0e0', '#e09a3e'], legs: '#5a5a7a', shoes: '#4a3a50', face: { mouth: 'grin', brow: 0.25, glasses: '#f0c04a' }, bg: ['#f3c566', '#cf7e40'] },
        commander: { skin: '#8a5640', hair: ['fade', '#2c2234'], top: ['space', '#c8543e', '#f6d9a0'], legs: '#b04a3c', shoes: '#5a3040', face: { mouth: 'firm', brow: -0.15, scar: true }, bg: ['#e08a62', '#8c3c4a'] },
        prospector: { skin: '#e2a582', hair: ['wild', '#f0ece6'], hat: ['miner', '#8a6a4a'], top: ['jacket', '#a8623c', '#e8cf94'], legs: '#6a5a72', shoes: '#4a3a4a', face: { mouth: 'grin', brow: 0.2, beard: '#f0ece6', big: true, long: true, brows: '#f0ece6' }, bg: ['#a08aa4', '#5a4668'] },
        diver: { skin: '#cf9670', hair: ['bob', '#2f5a7a'], top: ['space', '#2f6f8c', '#f6c84e'], legs: '#2a5f7c', shoes: '#f6c84e', hat: ['diver', '#d9a04a'], face: { mouth: 'grin', brow: 0.2 }, bg: ['#a4dbe2', '#4a8ab4'] },
        professor: { skin: '#f0c6ac', hair: ['frizz', '#c9a9c8'], top: ['coat', '#8a5a6a', '#ecdcb4'], legs: '#5a4a62', shoes: '#4a3444', face: { mouth: 'small', brow: 0.3, glasses: '#8a5a3a' }, bg: ['#e0a05a', '#9c5248'] },
        // Everyone else is painted by hand below
        robot: { alien: 'robot', bg: ['#8f9ac8', '#55598c'] },
        keeper: { alien: 'keeper', bg: ['#f4a04a', '#b03c3a'] },
        envoy: { alien: 'ooli', body: '#e2705e', belly: '#f8c8a0', iris: '#2f9a94', grand: true, bg: ['#7c3a78', '#3f1f58'] },
        watcher: { alien: 'shade', body: '#3f5596', lit: '#cfeaff', grand: true, bg: ['#26356c', '#121838'] },
        ember: { alien: 'ember', body: '#ff9a3c', grand: true, bg: ['#a4d6e0', '#5a94c0'] },
        nyx: { alien: 'nyx', bg: ['#4a3f94', '#1d1950'] },
        carnelian: { alien: 'carnelian', bg: ['#e8764e', '#8c2a3a'] },
        prasnian: { alien: 'prasnian', bg: ['#4f9474', '#1f4a54'] },
        hyacinite: { alien: 'hyacinite', bg: ['#b49af0', '#5a3f9c'] },
        kitrinos: { alien: 'kitrinos', bg: ['#fbe08a', '#d99a34'] },
        moviton: { alien: 'moviton', bg: ['#58a8c8', '#28487c'] },
        overlord: { alien: 'overlord', bg: ['#7a2a78', '#120624'] }
    };
    // Citizens: the people of Hartley are its villagers; each city has six kinds of its own
    ['villager1', 'villager2', 'villager3', 'villager4', 'villager5', 'child'].forEach(function (k, i) { LOOKS['hartleyCitizen' + i] = Object.assign({}, LOOKS[k], [
        { top: ['jacket', '#6f9a5a', '#f3e2bc'], legs: '#7a6250', hat: ['flat', '#9a6a4a'], face: { mouth: 'smile' } }, { top: ['jacket', '#4a6a94', '#ead9b8'], hair: ['short', '#3e2c38'] }, { top: ['dress', '#7fb0a4', '#f8ecd0'], face: { mouth: 'smile' } },
        { hair: ['curls', '#2e2434'], top: ['jacket', '#d8623f', '#f8dfa0'] }, { hair: ['pony', '#a8553c'], top: ['striped', '#4f7fa8', '#f8efdc'] }, { hair: ['bob', '#e0a24a'], top: ['overalls', '#e8a23e', '#f8efdc'] }][i]); });
    [['#e98a5c', '#fbdcae', '#3a7fa8'], ['#58b49c', '#d8f0c0', '#d8543f'], ['#d85f86', '#fbc8c0', '#e8a83a'], ['#8f74cc', '#e2ccf4', '#3f9a8a'], ['#e8b04a', '#fbeab8', '#8a4aa0'], ['#4f94c4', '#c8e8ec', '#e8764a']].forEach(function (c, i) { LOOKS['ooliCitizen' + i] = { alien: 'ooli', body: c[0], belly: c[1], iris: c[2], kind: i, bg: ['#b8506a', '#5a2458'] }; });
    [['#5a74b8', '#d6f0ff'], ['#4f8aa8', '#d0fff2'], ['#7a6ab8', '#f0dcff'], ['#6a86a8', '#fff2cc'], ['#4a5a9c', '#c4d8ff'], ['#8a7ab0', '#ffe0ec']].forEach(function (c, i) { LOOKS['barnardCitizen' + i] = { alien: 'shade', body: c[0], lit: c[1], kind: i, bg: ['#3a4a84', '#161c44'] }; });
    ['#ff8a3a', '#ffb43c', '#ff6f5a', '#f77fae', '#5fc4d8', '#ffd05a'].forEach(function (c, i) { LOOKS['siriusCitizen' + i] = { alien: 'ember', body: c, kind: i, bg: ['#cfe8ea', '#7ab0d0'] }; });

    /* ---------- Painting a person ---------- */

    // Reseed the brush for each part, so cloth and hair keep the same marks from frame to frame
    function part(p, n) { p.r = P.rng(p.who + n * 131); return p; }
    var E = { edge: 0.6, tex: 0.35 };
    function opt(o) { return Object.assign({}, E, o); }

    function eyes(p, L, x, y, side, blink, big) {
        var F = L.face || {}, gap = side ? 0 : 2.85, list = side ? [3.4] : [-1, 1].map(function (s) { return s * gap; }), brow = F.brow || 0, bc = F.brows || (L.hair ? P.dark(L.hair[1], 0.35) : INK);
        list.forEach(function (ex) {
            var sx = x + ex, d = side ? 1 : ex < 0 ? -1 : 1;
            if (blink) p.line([[sx - 1, y + 0.2], [sx, y + 0.65], [sx + 1, y + 0.2]], INK, 0.6);
            else {
                if (big) { p.oval(sx, y - 0.05, 1.28, 1.72, '#fffaf0'); p.oval(sx + 0.05, y + 0.1, 0.98, 1.42, P.mix(INK, L.iris || '#7a4a38', 0.35)); p.oval(sx + 0.05, y + 0.35, 0.62, 0.95, INK); p.dot(sx - 0.32, y - 0.45, 0.38, '#fff'); p.dot(sx + 0.4, y + 0.75, 0.18, '#fff', 0.8); p.line([[sx - d * 1.1, y - 1.3], [sx, y - 1.75], [sx + d * 1.35, y - 1.2]], INK, 0.42); if (F.tired) p.line([[sx - 1, y + 2], [sx, y + 2.3], [sx + 1, y + 2]], P.dark(L.skin, 0.4), 0.3, { a: 0.7 }); }
                else { p.oval(sx, y, 0.92, 1.42, INK); p.dot(sx - 0.28, y - 0.55, 0.36, '#fff'); }
            }
            p.line([[sx - 1.2 * d, y - 2.75 + brow * 1.6 * (d > 0 ? 1 : 1) * -0.2], [sx, y - 3.05 - brow * 0.6], [sx + 1.25 * d, y - 2.75 + (brow < 0 ? -0.5 : 0.25)]], bc, big ? 0.62 : 0.6, { a: 0.9 });
        });
        if (F.glasses) { var g = p.g; g.strokeStyle = F.glasses; g.lineWidth = big ? 0.5 : 0.65; list.forEach(function (ex) { g.beginPath(); g.ellipse(x + ex, y, 2.15, 2.1, 0, 0, 7); g.globalAlpha = 0.22; g.fillStyle = '#e8fbff'; g.fill(); g.globalAlpha = 1; g.stroke(); }); if (!side) { g.beginPath(); g.moveTo(x - 0.75, y - 0.2); g.lineTo(x + 0.75, y - 0.2); g.stroke(); } else { g.beginPath(); g.moveTo(x + 1.3, y - 0.2); g.lineTo(x - 2.6, y - 0.5); g.stroke(); } }
    }
    function mouth(p, L, x, y, kind, talk, big) {
        var c = '#8c3547';
        if (talk) { p.oval(x, y + 0.3, 1.25, 1.15, c); p.oval(x, y + 0.85, 0.8, 0.45, '#e8707a'); return; }
        if (kind === 'grin') { var s = p.blob([[x - 1.7, y - 0.35], [x, y - 0.05], [x + 1.7, y - 0.35], [x + 0.9, y + 1], [x - 0.9, y + 1]]); p.flat(s, c); p.within(s, function () { p.flat(p.rect(x - 2, y - 0.7, 4, 1, 0.1), '#fff8ea'); if ((L.face || {}).gap) p.flat(p.rect(x - 0.3, y - 0.7, 0.55, 1.1, 0), c); }); }
        else if (kind === 'flat') p.line([[x - 1.1, y + 0.2], [x, y + 0.1], [x + 1.1, y + 0.25]], c, 0.55);
        else if (kind === 'firm') p.line([[x - 1.2, y + 0.3], [x, y], [x + 1.4, y - 0.1]], c, 0.6);
        else if (kind === 'small') p.oval(x, y, 0.55, 0.5, c);
        else p.line([[x - 1.3, y - 0.3], [x, y + 0.45], [x + 1.3, y - 0.3]], c, 0.6);
    }

    // Hair and hats, for the front (0), the side (1) and the back (2). x, y is the middle of the head.
    function hair(p, L, x, y, v, behind) {
        var st = L.hair[0], c = L.hair[1], o = opt({ d: 1.7, li: 0.45, ang: 1.2 }), i, a;
        part(p, 20);
        function cap(low) { return v === 2 ? p.blob([[x - 7.2, y + 0.5 + low], [x - 7.4, y - 3.6], [x - 3.8, y - 7.4], [x + 0.4, y - 8], [x + 4.4, y - 7.2], [x + 7.4, y - 3.4], [x + 7.1, y + 0.6 + low], [x + 3.4, y + 3.6 + low], [x - 3.4, y + 3.7 + low]]) : v === 1 ? p.blob([[x + 6.2, y - 3], [x + 4.6, y - 6.6], [x, y - 8.1], [x - 5, y - 6.8], [x - 7.8, y - 2], [x - 7, y + 2.6 + low], [x - 3.6, y + 3.4 + low], [x - 2.4, y - 0.4], [x - 0.2, y - 2.6], [x + 2.6, y - 3.4]]) : p.blob([[x - 7.5, y + 0.8 + low], [x - 7.6, y - 3.4], [x - 4, y - 7.5], [x + 0.4, y - 8.1], [x + 4.6, y - 7.3], [x + 7.6, y - 3.2], [x + 7.4, y + 0.9 + low], [x + 6.2, y - 1.9], [x + 3.4, y - 3.7], [x - 0.6, y - 3.2], [x - 4, y - 3.9], [x - 6.2, y - 1.7]]); }
        function strands(n) { for (i = 0; i < n; i++) { a = -2.6 + i / n * 2.1; p.line([[x + Math.cos(a) * 3.4, y - 1.8 + Math.sin(a) * 3.2], [x + Math.cos(a) * 6, y - 1.2 + Math.sin(a) * 6]], i % 2 ? P.lite(c, 0.4) : P.dark(c, 0.35), 0.55, { a: 0.7 }); } }
        function puff(pts, r) { pts.forEach(function (q, i) { p.form(p.ell(x + q[0], y + q[1], (q[2] || r), (q[2] || r) * 0.95, 0.25), i % 3 ? c : P.lite(c, 0.12), opt({ d: 1.2, edge: 0.35 })); }); }
        if (behind) {
            // What hangs down behind the shoulders
            if (st === 'long' && v !== 2) p.form(p.blob([[x - 7.4, y - 3], [x - 8, y + 4], [x - 7, y + 9.4], [x, y + 8], [x + (v ? 0 : 7), y + 9.4], [x + (v ? 1 : 8), y + 4], [x + (v ? 2 : 7.4), y - 3]]), P.dark(c, 0.15), o);
            if (st === 'pony' && v === 1) p.form(p.blob([[x - 5, y - 5], [x - 10.6, y - 4], [x - 11.6, y + 3], [x - 8.6, y + 6], [x - 8, y - 0.4]]), c, o);
            if (st === 'frizz') puff([[-7, -2], [7, -2], [-6.4, 2.4], [6.4, 2.4], [-5, -6], [5, -6], [0, -8]], 3.4);
            if (st === 'wild') puff([[-7, 0], [-6.4, 3], [v ? -5 : 7, 0], [v ? -4 : 6.4, 3]], 2.4);
            return;
        }
        switch (st) {
        case 'mop': p.form(cap(0), c, o); part(p, 21); (v === 2 ? [[-5, 2.6, 2.2], [-1.6, 3.7, 2], [2, 3.5, 2.1], [5, 2.4, 2.2]] : v === 1 ? [[4.6, -3.6, 0.5], [1.8, -2.9, 0.9], [-1.2, -1.6, 1.4], [-5.6, 2.6, 2]] : [[-5, -2.6, 2.1], [-2, -2.9, 1.9], [1.4, -3.3, 1.6], [4.6, -2.9, 1.2]]).forEach(function (q) { p.dab(x + q[0], y + q[1], 4.6, 1.5, q[2], P.lite(c, 0.12)); }); p.dab(x - 1, y - 8.4, 5, 1.6, -0.9, c); p.dab(x + 2.4, y - 8.2, 4.4, 1.5, -0.35, P.lite(c, 0.2)); strands(5); break;
        case 'short': case 'fade': p.form(cap(-0.6), c, o); if (st === 'short') strands(4); break;
        case 'bob': p.form(cap(v === 0 ? 3 : 1.6), c, o); strands(5); break;
        case 'bun': p.form(p.ell(x + (v === 1 ? -3 : 0), y - 9.4, 3.9, 3.3), c, o); p.line([[x - 2.6 + (v === 1 ? -3 : 0), y - 7.4], [x + (v === 1 ? -3 : 0), y - 6.8], [x + 2.6 + (v === 1 ? -3 : 0), y - 7.4]], '#e8764a', 1.1); p.form(cap(0), c, o); strands(4); break;
        case 'pony': if (v !== 1) p.form(p.ell(x + (v ? 0 : 5.4), y - (v ? 1 : 7.4), v ? 2.8 : 2.8, v ? 5 : 2.8), c, o); p.form(cap(0), c, o); strands(5); if (v === 2) { p.form(p.blob([[x - 2, y - 3], [x + 2, y - 3], [x + 2.8, y + 5], [x, y + 8], [x - 2.6, y + 5]]), P.lite(c, 0.1), o); p.dot(x, y - 3, 1.4, '#e8764a'); } break;
        case 'long': p.form(cap(v === 2 ? 5 : 2), c, o); strands(6); break;
        case 'curls': puff(v === 2 ? [[-6, -1], [6, -1], [-5, 3], [5, 3], [0, 3.6], [-3, -5], [3, -5], [0, -7.4], [-2, -1], [2.4, 0]] : v === 1 ? [[-6.4, 1], [-6.6, -3], [-3.4, 0.6], [-4, -6], [0, -7.4], [3.6, -5.8], [-1.4, -3.8], [2, -4]] : [[-7, 0], [7, 0], [-6.6, -4], [6.6, -4], [-3.8, -7], [3.8, -7], [0, -7.8], [-2.6, -4.6], [2.6, -4.7]], 3); break;
        case 'curlsShort': puff(v === 2 ? [[-6, 0], [6, 0], [-4, 3], [4, 3], [0, 3.8], [-2, 0], [2, 0]] : v === 1 ? [[-6.4, 0], [-5, 3], [-3, 1], [-5.6, -3.4]] : [[-7, 0.4], [7, 0.4], [-6.4, 3], [6.4, 3], [-6, -3], [6, -3]], 2.4); break;
        case 'frizz': p.form(cap(0), c, o); puff([[-4, -6], [4, -6], [0, -8]], 3.2); break;
        case 'wild': if (v === 2) p.form(cap(1), c, o); else puff(v ? [[-6, -1], [-6, 2]] : [[-7, -1], [7, -1]], 2.2); break;
        case 'tuft': p.form(cap(-0.8), c, o); p.dab(x - 0.6, y - 9, 5.6, 1.7, -1.9, c); p.dab(x + 1.4, y - 9, 5, 1.6, -1.1, c); p.dab(x + 0.4, y - 9.6, 5.4, 1.4, -1.5, P.lite(c, 0.2)); break;
        case 'bald': if (v === 2) puff([[-6, 1], [6, 1], [-3, 2.8], [0, 3.2], [3, 2.8]], 2.2); else puff(v ? [[-6.4, 0.6], [-5, 2]] : [[-7, 0.6], [7, 0.6]], 1.9); break;
        }
    }
    function hat(p, L, x, y, v) {
        if (!L.hat) return; var k = L.hat[0], c = L.hat[1], o = opt({ d: 1.6, li: 0.5 }), g = p.g; part(p, 30);
        if (k === 'straw') { p.form(p.ell(x, y - 3.8, 11, 3.1, 0.2), c, o); p.form(p.blob([[x - 6, y - 4], [x - 5.2, y - 9.2], [x, y - 10.6], [x + 5.2, y - 9.2], [x + 6, y - 4], [x, y - 3]]), P.lite(c, 0.18), o); p.line([[x - 5.9, y - 4.7], [x, y - 3.8], [x + 5.9, y - 4.7]], L.hat[2], 1.6, { even: true }); for (var i = -4; i < 5; i++) p.line([[x + i * 2.3, y - 3 + Math.abs(i) * 0.05], [x + i * 2.5, y - 1.6]], P.dark(c, 0.3), 0.35, { a: 0.6 }); }
        else if (k === 'hard') { p.form(p.blob([[x - 7.6, y - 2.8], [x - 7.2, y - 7], [x - 3.4, y - 10], [x + 3.4, y - 10], [x + 7.2, y - 7], [x + 7.6, y - 2.8], [x, y - 3.8]]), c, o); p.form(p.blob(v === 1 ? [[x - 7.8, y - 3.4], [x + 6, y - 3.8], [x + 10.4, y - 2.2], [x + 6, y - 1.6], [x - 7.8, y - 2]] : [[x - 8.6, y - 2.8], [x, y - 4.2], [x + 8.6, y - 2.8], [x + 6.4, y - 1.4], [x, y - 2.5], [x - 6.4, y - 1.4]]), P.lite(c, 0.3), o); p.line([[x - 1.6, y - 9.7], [x - 1.8, y - 4.4]], P.lite(c, 0.7), 0.9); p.line([[x + 1.8, y - 9.7], [x + 2, y - 4.4]], P.dark(c, 0.3), 0.7); }
        else if (k === 'flat') { p.form(p.blob([[x - 8, y - 3], [x - 7.6, y - 7.4], [x, y - 9.4], [x + 7.6, y - 7.2], [x + 8, y - 3], [x, y - 3.6]]), c, o); if (v !== 2) p.form(p.blob(v ? [[x + 3, y - 4.4], [x + 10, y - 3], [x + 9.4, y - 1.8], [x + 3, y - 2.6]] : [[x - 5.6, y - 3.8], [x, y - 4.6], [x + 5.6, y - 3.8], [x + 4.4, y - 2], [x, y - 2.8], [x - 4.4, y - 2]]), P.dark(c, 0.2), o); p.dot(x, y - 9.2, 0.8, P.dark(c, 0.2)); }
        else if (k === 'miner') { p.form(p.blob([[x - 7.4, y - 3], [x - 7, y - 7.4], [x, y - 9.6], [x + 7, y - 7.4], [x + 7.4, y - 3], [x, y - 3.8]]), c, o); p.line([[x - 8, y - 3], [x, y - 4], [x + 8, y - 3]], P.dark(c, 0.3), 1.6, { even: true }); if (v !== 2) { var lx = x + (v ? 6 : 0); p.form(p.ell(lx, y - 6.6, 2.5, 2.4, 0), '#d8dce0', o); p.dot(lx, y - 6.6, 1.6, '#fff0b0'); } }
        else if (k === 'bubble' || k === 'diver') {
            var brass = k === 'diver', rim = brass ? c : '#f3ecdc';
            g.save(); var s = p.ell(x, y - 0.8, 9.4, 9.2, 0); g.globalAlpha = brass ? 0.16 : 0.1; g.fillStyle = brass ? '#8fd8dc' : c; g.fill(s.p); g.globalAlpha = 1;
            g.strokeStyle = brass ? P.dark(c, 0.1) : P.mix(c, '#ffffff', 0.4); g.lineWidth = brass ? 1.7 : 0.9; g.stroke(s.p); if (brass) { g.strokeStyle = P.lite(c, 0.6); g.lineWidth = 0.6; g.beginPath(); g.ellipse(x, y - 0.8, 9.6, 9.4, 0, 3.6, 4.9); g.stroke(); }
            p.line([[x - 6.8, y - 2.6], [x - 5.6, y - 6], [x - 2.8, y - 8]], '#ffffff', 1.3, { a: 0.9 }); p.dot(x - 6.7, y - 0.2, 0.7, '#fff', 0.9); p.line([[x + 4, y + 5.6], [x + 6.6, y + 3], [x + 7.6, y - 0.4]], '#ffffff', 0.8, { a: 0.45 }); g.restore();
            p.form(p.blob([[x - 6, y + 6.8], [x, y + 5.8], [x + 6, y + 6.8], [x + 6.2, y + 8.6], [x, y + 9.4], [x - 6.2, y + 8.6]]), rim, o); if (brass) [-4, 0, 4].forEach(function (q) { p.dot(x + q, y + 7.8, 0.6, P.dark(c, 0.4)); });
        }
    }

    function human(p, L, dir, pose, f, big, talk) {
        var v = dir === 'down' ? 0 : dir === 'up' ? 2 : 1, g = p.g, w = L.w || 1, F = L.face || {};
        var ph = f / 8 * Math.PI * 2, walk = pose === 'walk', sw = walk ? Math.sin(ph) : 0, bob = walk ? Math.abs(Math.cos(ph)) * 1.1 - 0.3 : 0, act = pose === 'act' ? f : -1, blink = pose === 'idle' && f === 1;
        var lean = act < 0 ? 0 : [-0.8, 0.4, 1.4, 0.7][act], hx = v === 1 ? 0.7 + lean * 0.7 : 0, hy = -17.7 - bob + (act === 2 ? 1.2 : act === 0 ? -0.5 : 0), by = -bob + (act === 2 ? 0.7 : 0);
        var top = L.top, tk = top[0], tc = top[1], t2 = top[2], robe = tk === 'dress' || tk === 'robe', o = opt({ d: 1.5, ang: 1.4 });
        if (hair && L.hair) hair(p, L, hx, hy, v, true);
        // Legs
        [-1, 1].forEach(function (s) {
            part(p, 1 + s); var k = sw * s, lift = walk ? Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 1.7 : 0, x0 = v === 1 ? 0 : s * 2.3 * w, x1 = v === 1 ? (walk ? k * 3.9 : act >= 0 ? s * 2 : s * 1) : s * 2.4 * w, y1 = -1.5 - lift + (v === 1 ? 0 : k * 0.5);
            if (!big) { p.form(p.limb(x0, -5.4 + by, x1, y1 - 0.4, 1.75 * w, 1.6), v === 1 && s < 0 ? P.dark(L.legs, 0.25) : L.legs, o); p.form(p.ell(x1 + (v === 1 ? 0.8 : s * 0.2), y1 + 0.5, v === 1 ? 2.5 : 2.05, 1.35, 0.1), v === 1 && s < 0 ? P.dark(L.shoes, 0.25) : L.shoes, opt({ d: 0.8 })); }
        });
        // Where the hands are
        var aL, aR;
        if (v === 1) { aL = [-0.4 + sw * 3.6, -5.6 - Math.abs(sw) * 0.7]; aR = [0.4 - sw * 3.6, -5.6 - Math.abs(sw) * 0.7]; } else { aL = [-6 * w, -5.3 + sw * 1.3]; aR = [6 * w, -5.3 - sw * 1.3]; }
        if (act >= 0) { var A = v === 1 ? [[-2.4, -15.5], [5.6, -12], [7.6, -5.4], [6.6, -5]][act] : v === 0 ? [[3.6, -14], [4.6, -9], [1.8, -3.4], [2.4, -4]][act] : [[3.6, -15], [3.2, -14], [1.6, -11], [2, -10]][act]; aR = A; aL = v === 1 ? [A[0] - 1.4, A[1] + 1.2] : [A[0] - 3.2, A[1] + 0.9]; }
        var sleeve = tk === 'overalls' ? t2 : tk === 'apron' ? t2 : tk === 'dress' ? tc : tk === 'coat' ? tc : tk === 'striped' ? t2 : tc, glove = tk === 'space' ? t2 : L.skin;
        function arm(s, h, far) { part(p, 5 + s); var sx = v === 1 ? 0.2 : s * 4.1 * w, sy = -10.2 + by, c = far ? P.dark(sleeve, 0.22) : sleeve; p.form(p.limb(sx, sy, h[0], h[1] + by, 1.85, 1.5), c, opt({ d: 1 })); if (tk === 'striped') for (var i = 1; i < 4; i++) p.line([[sx + (h[0] - sx) * i / 4 - 1.5, sy + (h[1] - sy) * i / 4], [sx + (h[0] - sx) * i / 4 + 1.5, sy + (h[1] - sy) * i / 4 + 0.3]], tc, 0.7); p.form(p.ell(h[0], h[1] + by + 0.9, 1.45, 1.4, 0.05), far ? P.dark(glove, 0.15) : glove, opt({ d: 0.7, edge: 0.4 })); }
        if (v === 1) arm(-1, aL, true); else if (v === 2 && act >= 0) { arm(-1, aL); arm(1, aR); }
        // Body
        part(p, 8);
        var wd = (v === 1 ? 4 : 5) * w, low = robe ? -1.8 : -4, bs = robe ? p.blob([[-3.2 * w, -12.4 + by], [3.2 * w, -12.4 + by], [wd, -7 + by], [wd + 1.7, low - 0.6], [0, low + 0.5], [-wd - 1.7, low - 0.6], [-wd, -7 + by]]) : p.blob([[-3.2 * w, -12.5 + by], [3.2 * w, -12.5 + by], [wd, -8 + by], [wd + 0.2, low - 1 + by * 0.5], [0, low + 0.4 + by * 0.5], [-wd - 0.2, low - 1 + by * 0.5], [-wd, -8 + by]]);
        p.form(bs, tk === 'overalls' || tk === 'jacket' || tk === 'coat' ? (v === 2 && tk !== 'overalls' ? tc : t2) : tk === 'apron' ? t2 : tc, opt({ d: 1.9, ang: 1.4 }));
        p.within(bs, function () {
            var y0 = by; part(p, 9);
            if (tk === 'overalls') { p.form(p.rect(-9, -8 + y0, 18, 8, 1), tc, opt({ d: 1, edge: 0.3 })); if (v !== 2) p.form(p.rect(v === 1 ? 0 : -2.9, -10.4 + y0, 5.8, 5, 1), tc, opt({ d: 0.6, edge: 0.4 })); [-1, 1].forEach(function (s) { if (v === 1 && s < 0) return; p.line([[s * 2.4, -8 + y0], [s * (v === 2 ? 1.6 : 3), -12.6 + y0]], tc, 1.3, { even: true }); if (v !== 2) p.dot(s * 2.3, -9.7 + y0, 0.6, '#f8dc8c'); }); if (v === 0) p.line([[-1.6, -7.4 + y0], [0, -6.9 + y0], [1.6, -7.4 + y0]], P.dark(tc, 0.35), 0.5); }
            if (tk === 'jacket' || tk === 'coat') { if (v === 0) { p.form(p.poly([[-9, -14], [-1.4, -14], [-2.4, -7], [-1.7, 0], [-9, 0]], 0.5), tc, opt({ d: 0.8, edge: 0.45 })); p.form(p.poly([[9, -14], [1.4, -14], [2.4, -7], [1.7, 0], [9, 0]], 0.5), tc, opt({ d: 0.8, edge: 0.45 })); p.line([[-1.5, -12.5 + y0], [-3, -9.6 + y0], [-2.3, -8.4 + y0]], P.dark(tc, 0.4), 0.5); p.line([[1.5, -12.5 + y0], [3, -9.6 + y0], [2.3, -8.4 + y0]], P.dark(tc, 0.4), 0.5); } else if (v === 1) p.form(p.poly([[-9, -14], [2.2, -14], [1.6, 0], [-9, 0]], 0.5), tc, opt({ d: 0.8, edge: 0.45 })); else p.line([[0, -9 + y0], [0, -3]], P.dark(tc, 0.35), 0.5); }
            if (tk === 'apron') { p.form(p.rect(-9, -14, 18, 16, 0.5), t2, opt({ d: 1.4, edge: 0 })); if (v !== 2) p.form(p.blob([[-3, -10.6 + y0], [3, -10.6 + y0], [4.4, -7 + y0], [4.6, 0], [-4.6, 0], [-4.4, -7 + y0]]), tc, opt({ d: 1, edge: 0.45 })); else p.line([[-6, -7.6 + y0], [0, -7 + y0], [6, -7.6 + y0]], tc, 1, { even: true }); }
            if (tk === 'striped') for (var i = 0; i < 4; i++) p.line([[-8, -11 + i * 2.4 + y0], [0, -10.4 + i * 2.4 + y0], [8, -11 + i * 2.4 + y0]], t2, 1, { even: true });
            if (tk === 'dress') { p.line([[-8, -7.4 + y0], [0, -6.8 + y0], [8, -7.4 + y0]], t2, 1.1, { even: true }); for (i = -3; i < 4; i++) p.dot(i * 2.4, -3.8 + (i & 1) * 1.1, 0.65, t2, 0.95); }
            if (tk === 'flight') { p.line([[-8, -6.6 + y0], [0, -6 + y0], [8, -6.6 + y0]], '#a8643e', 1.5, { even: true }); if (v !== 2) { p.dot(v ? 2.4 : 0, -6.1 + y0, 0.85, '#ffd66a'); if (!v) p.line([[0, -11.4 + y0], [0, -7 + y0]], P.dark(tc, 0.3), 0.5, { even: true }); p.form(p.rect(v ? 0.6 : 1.7, -9.8 + y0, 2.3, 2, 0.4), '#3f7f9a', opt({ d: 0.3, tex: 0, edge: 0.3 })); } }
            if (tk === 'shirt' && v !== 2) { p.form(p.poly([[-0.9 + v * 2.6, -12 + y0], [0.9 + v * 2.6, -12 + y0], [1.2 + v * 2.6, -6.4 + y0], [v * 2.6, -4.8 + y0], [-1.2 + v * 2.6, -6.4 + y0]], 0.4), t2, opt({ d: 0.4 })); p.flat(p.rect(-9, -4.9 + y0, 18, 1.2, 0), '#4a4258'); }
            if (tk === 'space') { p.line([[-8, -5.6 + y0], [0, -5 + y0], [8, -5.6 + y0]], t2, 1.3, { even: true }); if (v !== 2) { p.form(p.rect(v ? 0.4 : -2.3, -10.3 + y0, 4.6, 3.4, 0.8), P.lite(tc, 0.4), opt({ d: 0.6, edge: 0.5 })); p.dot((v ? 1.6 : -1.1), -8.6 + y0, 0.6, '#ee5a4a'); p.dot((v ? 3 : 0.4), -8.6 + y0, 0.6, '#58c49a'); p.dot((v ? 4.2 : 1.7), -8.6 + y0, 0.5, '#f8d05a'); } }
        });
        if (v === 2 && tk === 'space') { part(p, 10); p.form(p.rect(-3.6, -12 + by, 7.2, 7, 1.6), P.lite(t2, 0.1), opt({ d: 1.2 })); p.line([[-1.6, -10 + by], [1.6, -10 + by]], P.dark(t2, 0.4), 0.8); }
        if (v === 1) arm(1, aR); else if (v === 0 || act < 0) { arm(-1, aL); arm(1, aR); }
        if (L.scarf) { part(p, 11); if (v === 2 || v === 1) { var fl = walk ? Math.sin(ph * 2) * 0.8 : 0; p.form(p.blob(v === 1 ? [[-3, -12.6 + by], [-8, -11.6 + by + fl], [-9.6, -9 + by - fl], [-7, -9.4 + by], [-3, -10.6 + by]] : [[0.4, -12 + by], [3.6, -11.6 + by], [4.4 + fl, -6 + by], [1.6 + fl, -5.6 + by]]), P.dark(L.scarf, 0.08), opt({ d: 0.8 })); } }
        // Head
        part(p, 12);
        var hs = v === 1 ? p.blob([[hx - 6.6, hy], [hx - 5.8, hy - 4.6], [hx, hy - 6.8], [hx + 5.4, hy - 4.8], [hx + 6.7, hy - 0.4], [hx + 6.3, hy + 3], [hx + 3.4, hy + 5.6], [hx - 1.4, hy + 5.9], [hx - 5.4, hy + 3.8]]) : p.blob([[hx - 7, hy + 0.4], [hx - 6, hy - 4.6], [hx, hy - 6.8], [hx + 6, hy - 4.6], [hx + 7, hy + 0.4], [hx + 5.7, hy + 4.2], [hx + 2.4, hy + 5.9], [hx - 2.4, hy + 5.9], [hx - 5.7, hy + 4.2]]);
        if (v === 1) p.form(p.ell(hx - 2.4, hy + 0.8, 1.4, 1.7), L.skin, opt({ d: 0.6 })); else if (v === 0) [-1, 1].forEach(function (s) { p.form(p.ell(hx + s * 6.9, hy + 0.8, 1.3, 1.6), P.dark(L.skin, 0.06), opt({ d: 0.6 })); if (F.earrings) p.dot(hx + s * 7.2, hy + 2.9, 0.75, F.earrings); });
        if (L.scarf) { p.form(p.blob([[-4.8, -12.8 + by], [0, -13.6 + by], [4.8, -12.8 + by], [5.2, -10.8 + by], [0, -9.4 + by], [-5.2, -10.8 + by]]), L.scarf, opt({ d: 1, li: 0.5 })); if (v === 0) p.form(p.blob([[1.6, -10.6 + by], [4, -10.4 + by], [4.3, -6.6 + by], [2.2, -6.2 + by]]), L.scarf, opt({ d: 0.8 })); }
        p.form(hs, L.skin, { d: 1.7, sh: 0.2, li: 0.35, tex: big ? 0.5 : 0.25, edge: 0.5 });
        if (v !== 2) {
            var ey = hy + 0.5, fx = hx;
            (v ? [4.6] : [-4.5, 4.5]).forEach(function (q) { p.oval(fx + q, ey + 2.3, 1.45, 0.95, '#ee6a58', 0.38); });
            if (F.freckles) (v ? [3.6, 4.8, 4.2] : [-4.9, -3.9, -4.4, 3.9, 4.9, 4.4]).forEach(function (q, i) { p.dot(fx + q, ey + 1.7 + (i % 3 === 2 ? 0.7 : 0), 0.26, '#b0583c', 0.8); });
            if (F.stubble) { g.save(); g.globalAlpha = 0.25; g.fillStyle = F.beard; g.beginPath(); g.ellipse(fx + (v ? 2 : 0), hy + 4.4, 4, 2, 0, 0, 7); g.fill(); g.restore(); }
            else if (F.beard) { part(p, 13); var bl = F.long ? 3.6 : F.big ? 1.7 : 0; p.form(p.blob(v ? [[fx - 1.8, hy + 1], [fx + 1.4, hy + 2], [fx + 6.8, hy + 2.2], [fx + 6.4, hy + 5 + bl * 0.6], [fx + 3, hy + 7 + bl], [fx - 1.6, hy + 5.6]] : [[fx - 6.5, hy + 0.8], [fx - 3.4, hy + 2.6], [fx, hy + 2], [fx + 3.4, hy + 2.6], [fx + 6.5, hy + 0.8], [fx + 5.4, hy + 5.4 + bl * 0.4], [fx, hy + 7.2 + bl], [fx - 5.4, hy + 5.4 + bl * 0.4]]), F.beard, opt({ d: 1.4, ang: 1.5 })); }
            p.oval(fx + (v ? 6.5 : 0.1), ey + 1.3, v ? 0.9 : 0.75, 0.6, P.dark(L.skin, 0.3), 0.75);
            eyes(p, L, fx, ey - 0.2, v === 1, blink, big);
            mouth(p, L, fx + (v ? 4 : 0), hy + (F.beard && !F.stubble ? 3.7 : 3.6), F.mouth, talk, big);
            if (F.beard && F.big) { p.dab(fx + (v ? 2.8 : -1.7), hy + 2.5, 3.8, 0.9, -0.25, P.lite(F.beard, 0.3)); p.dab(fx + (v ? 5.4 : 1.7), hy + 2.5, 3.8, 0.9, 0.25, P.lite(F.beard, 0.3)); }
            if (F.scar) p.line([[fx + (v ? 5.2 : 4.4), hy - 2.6], [fx + (v ? 5.8 : 5), hy + 0.4]], P.dark(L.skin, 0.35), 0.4);
        }
        if (L.hair) hair(p, L, hx, hy, v, false);
        if (L.goggles) { part(p, 14); p.line(v === 1 ? [[hx - 6.8, hy - 3.6], [hx, hy - 5], [hx + 6, hy - 4.6]] : [[hx - 7.4, hy - 3.6], [hx, hy - 5.4], [hx + 7.4, hy - 3.6]], '#6a4a44', 1.2, { even: true }); if (v !== 2) (v ? [4.4] : [-2.5, 2.5]).forEach(function (q) { p.form(p.ell(hx + q, hy - 5.2, 2.15, 1.75, 0), '#d8a04a', opt({ d: 0.5 })); p.oval(hx + q, hy - 5.2, 1.4, 1.1, '#7fd0d8'); p.dot(hx + q - 0.5, hy - 5.6, 0.42, '#fff', 0.95); }); }
        hat(p, L, hx, hy, v);
        if (L.prop === 'guitar' && v !== 2 && !big) { part(p, 15); g.save(); g.translate(0.5, -6.6 + by); g.rotate(-0.42); p.form(p.limb(3, 0, 11, 0, 0.7), '#5a3a34', {}); p.form(p.join(p.ell(-1.8, 0.2, 3.5, 3.1), p.ell(2, 0, 2.5, 2.3)), '#c97b3c', opt({ d: 1 })); p.dot(0.4, 0, 1, '#4a2a34'); g.restore(); p.dot(3.6, -7.4 + by, 1.4, L.skin); }
        return { hand: aR, by: by, v: v };
    }

    /* ---------- The tools you swing ---------- */

    function tool(p, kind, h, f, dir, fine) {
        // The angle of the handle through the swing
        var side = dir === 'left' || dir === 'right', a = side ? [-2.5, -0.7, 0.55, 0.3][f] : dir === 'down' ? [-1.9, -0.6, 1.1, 0.9][f] : [-1.5, -1.2, -0.7, -0.9][f];
        var g = p.g; g.save(); g.translate(h.hand[0], h.hand[1] + h.by + 0.6); g.rotate(a); part(p, 40);
        p.form(p.limb(-2.4, 0, 8.6, 0, 0.75, 0.85), '#a8703f', { edge: 0.5 });
        if (kind === 'axe') p.form(p.blob([[7, -1.4], [10, -1.6], [10.6, 1.4], [11.8, 4.6], [8.4, 5.6], [6.4, 4.6], [7.4, 1.6]]), '#c9d4dc', { d: 1, li: 0.7, edge: 0.6 });
        else if (kind === 'ladle') { p.form(p.ell(9.4, 1.2, 3, 2.6, 0.1), '#c98a4a', { edge: 0.6 }); p.oval(9.4, 0.4, 2, 1, '#3a2f4a'); }
        else { p.form(p.blob([[9.4, -7], [10.8, -4], [11.2, 0], [10.8, 4], [9.2, 7], [9, 3.6], [8.8, 0], [9, -3.6]]), fine ? '#7fe0dc' : '#b4c2ce', { d: 0.9, li: 0.7, edge: 0.6 }); p.form(p.rect(8, -1.6, 3.4, 3.2, 0.6), '#7a5a4a', { edge: 0.5 }); }
        g.restore();
        if (f === 2) { var q = side ? [15, 0] : dir === 'down' ? [6, 3] : [6, -18]; for (var i = 0; i < 5; i++) { var t = i * 1.257 + 0.3; p.dab(h.hand[0] + q[0] * 0.75 + Math.cos(t) * 3.4, h.hand[1] + q[1] * 0.6 + Math.sin(t) * 2.8, 2.4, 0.6, t, '#fff3c4', 0.95); } }
    }

    /* ---------- Those who aren't people ---------- */

    var ALIENS = {
        // Unit L-7: a tin survey robot, forty-one years of dust and good manners
        robot: function (p, L, v, m) {
            var y = m.bob * 0.5, o = opt({ d: 1.8, li: 0.5 }), t = m.step;
            part(p, 1); p.form(p.rect(-6, -4.6, 12, 4.2, 2), '#5a5870', o); for (var i = 0; i < 4; i++) p.dot(-4.2 + i * 2.8, -2.4, 1.15, i % 2 === (Math.floor(t * 4) & 1) ? '#9a98ac' : '#7e7c94');
            part(p, 2); p.form(p.poly([[-5.4, -12.4 - y], [5.4, -12.4 - y], [6.2, -4 - y], [-6.2, -4 - y]], 1.6), '#d8d2dc', o); if (v !== 2) { p.form(p.rect(-3 + v * 2, -10.6 - y, 6, 3.8, 0.8), '#3d4a78', opt({ d: 0.6 })); p.dot(-1.4 + v * 2, -8.8 - y, 0.75, '#78e0a8'); p.dot(1 + v * 2, -8.8 - y, 0.75, '#f7b84e'); } else for (i = 0; i < 3; i++) p.line([[-3, -10.4 + i * 1.8 - y], [3, -10.4 + i * 1.8 - y]], '#8e8aa4', 0.8);
            [-1, 1].forEach(function (s) { if (v === 1 && s < 0) return; p.form(p.limb(v === 1 ? 0 : s * 6, -10.4 - y, v === 1 ? 1 + m.sw * 2 : s * 7.6, -5.8 - y + s * m.sw, 1.1, 1), '#a8a2b8', opt({ d: 0.7 })); p.form(p.ell(v === 1 ? 1.4 + m.sw * 2 : s * 7.8, -4.9 - y + s * m.sw, 1.5, 1.4), '#ee7f4a', opt({ d: 0.6 })); });
            part(p, 3); p.form(p.rect(-6.8, -23.4 - y, 13.6, 10.4, 3.4), '#e8e3e6', opt({ d: 2.2, li: 0.5 })); if (v !== 2) { var ex = v ? 2.6 : 0; p.form(p.rect(-5 + ex, -21.6 - y, 10 - v * 2.6, 6.6, 2.6), '#2f3560', opt({ d: 0.7 })); if (m.blink) p.line([[ex - 2.6, -18.3 - y], [ex + 2.2, -18.3 - y]], '#8ff0e0', 0.8, { even: true }); else [-1, 1].forEach(function (s) { p.oval(ex + s * 2 - v, -18.4 - y, 1.05, 1.5, '#8ff0e0'); p.dot(ex + s * 2 - 0.3 - v, -19 - y, 0.4, '#fff'); }); if (m.talk) p.oval(ex - v, -16.1 - y, 1.2, 0.5, '#8ff0e0'); } else p.line([[-4, -17 - y], [4, -17 - y]], '#b8b2c4', 0.8);
            p.line([[1, -23 - y], [1.6, -27 - y]], '#8a86a0', 0.8, { even: true }); p.dot(1.7, -27.6 - y, 1.3, '#ee5a4a'); p.dot(1.3, -28 - y, 0.4, '#ffd0c0'); p.line([[-5.6, -14.6 - y], [-3, -14.2 - y]], '#c08a6a', 0.8, { a: 0.8 });
        },
        // Keeper Helios: scorched brass armour, a sunburst helm, and two very old, very kind eyes
        keeper: function (p, L, v, m) {
            var y = m.bob, o = opt({ d: 1.9, li: 0.55 }), i; part(p, 1);
            p.form(p.blob([[-3.6, -13 - y], [3.6, -13 - y], [6.4, -6], [7.4, -0.8], [0, 0], [-7.4, -0.8], [-6.4, -6]]), '#7c2f3a', o); p.within(p.blob([[-7, -1], [0, -12], [7, -1]]), function () { for (i = -3; i < 4; i++) p.line([[i * 1.2, -11], [i * 2.4 + m.sw * 0.5, 0]], '#b8483f', 0.8, { a: 0.7 }); });
            part(p, 2); if (v !== 2) { p.form(p.blob([[-4, -13 - y], [4, -13 - y], [4.4, -9 - y], [0, -6 - y], [-4.4, -9 - y]]), '#d89a3e', o); p.dot(v * 1.6, -10 - y, 1.4, '#fff0a8'); }
            [-1, 1].forEach(function (s) { if (v === 1 && s < 0) return; p.form(p.ell(s * 5.4 * (v === 1 ? 0 : 1), -11.4 - y, 2.6, 2.2), '#e8b04e', o); p.form(p.limb(v === 1 ? 0 : s * 5.8, -10 - y, v === 1 ? m.sw * 3 + 1 : s * 6.8, -5.6 - y, 1.2), '#a8623a', o); });
            part(p, 3); for (i = 0; i < 9; i++) { var a = Math.PI + (i + 0.5) * Math.PI / 9; p.form(p.poly([[Math.cos(a - 0.13) * 6.6, -18.4 - y + Math.sin(a - 0.13) * 6.6], [Math.cos(a) * (i % 2 ? 10.6 : 12.6), -18.4 - y + Math.sin(a) * (i % 2 ? 10.6 : 12.6)], [Math.cos(a + 0.13) * 6.6, -18.4 - y + Math.sin(a + 0.13) * 6.6]], 0.4), i % 2 ? '#e8923a' : '#ffc95a', opt({ d: 0.7 })); }
            p.form(p.blob([[-6.8, -18 - y], [-5.4, -23 - y], [0, -25 - y], [5.4, -23 - y], [6.8, -18 - y], [5, -13.4 - y], [0, -12 - y], [-5, -13.4 - y]]), '#e0a446', opt({ d: 2.2, li: 0.6 })); if (v !== 2) { var fx = v ? 1.8 : 0; p.form(p.blob([[fx - 5, -19.8 - y], [fx, -20.8 - y], [fx + 4.8, -19.8 - y], [fx + 4, -15.8 - y], [fx, -14.4 - y], [fx - 4, -15.8 - y]]), '#4a1f30', opt({ d: 0.8 })); [-1, 1].forEach(function (s) { if (m.blink) p.line([[fx + s * 2 - 1, -17.8 - y], [fx + s * 2 + 1, -17.8 - y]], '#ffe08a', 0.6); else { p.oval(fx + s * 2, -17.8 - y, 1, 1.25, '#ffe08a'); p.dot(fx + s * 2 - 0.2, -18.2 - y, 0.4, '#fffbe0'); } }); if (m.talk) p.oval(fx, -15.6 - y, 1, 0.6, '#ffb04a'); } else p.line([[0, -24 - y], [0, -14 - y]], '#a8623a', 0.9);
        },
        // The Ooli: one great eye, petals for a collar, and never once in a hurry
        ooli: function (p, L, v, m) {
            var y = m.bob, o = opt({ d: 2.2, li: 0.5 }), k = L.kind || 0, c = L.body, i, a, g = p.g; part(p, 1);
            [-1, 1].forEach(function (s) { p.form(p.ell((v === 1 ? 0 : s * 2.8) + (v === 1 ? m.sw * s * 2.6 : 0), -1.2 - Math.max(0, m.sw * s) * 1.2, 2.5, 1.5), P.dark(c, 0.25), o); });
            // Feelers
            part(p, 2); (L.grand ? [-1.3, -0.45, 0.45, 1.3] : k % 3 === 1 ? [0] : k % 3 === 2 ? [-1, 0, 1] : [-0.8, 0.8]).forEach(function (q, i) { var tx = q * 4.6 + m.sw * 0.8, ty = -28.4 - y + Math.abs(q) * 1.4; p.line([[q * 2, -21 - y], [q * 3.4, -25 - y], [tx, ty]], P.dark(c, 0.12), 1.1, { even: true }); p.form(p.ell(tx, ty, 1.7, 1.7), i % 2 ? '#ffd27a' : '#8fe0c8', opt({ d: 0.5, li: 0.7 })); });
            var b = p.blob([[-4.4, -21.6 - y], [0, -23.4 - y], [4.4, -21.6 - y], [7.4, -16 - y], [7, -10 - y], [7.6, -5], [5.4, -1.6], [0, -1], [-5.4, -1.6], [-7.6, -5], [-7, -10 - y], [-7.4, -16 - y]]);
            part(p, 3); p.form(b, c, opt({ d: 2.6, li: 0.4, tex: 0.6 }));
            p.within(b, function () { if (v !== 2) p.form(p.ell(v * 2.4, -4.2, 5, 4.2), L.belly, opt({ d: 0.8, edge: 0 })); part(p, 4); for (i = 0; i < 7; i++) p.dot((i % 2 ? -1 : 1) * (4.6 + p.r() * 2), -19 + i * 2.3 - y, 0.75 + p.r() * 0.5, P.lite(c, 0.5), 0.8); if (v === 2) for (i = 0; i < 5; i++) p.oval(p.j(4), -18 + i * 3 - y, 1.7, 1.2, P.dark(c, 0.16), 0.7); });
            // Petal collar
            part(p, 5); var pc = L.grand ? '#f4d27a' : k % 2 ? '#8fd8c4' : '#f6b8a0'; for (i = -3; i < 4; i++) p.form(p.blob([[i * 2 - 1.1, -10.2 - y + Math.abs(i) * -0.35], [i * 2 + 1.1, -10.2 - y + Math.abs(i) * -0.35], [i * 2.3 + 1.2, -7.8 - y - Math.abs(i) * 0.3], [i * 2.3, -6.4 - y - Math.abs(i) * 0.3], [i * 2.3 - 1.2, -7.8 - y - Math.abs(i) * 0.3]]), i % 2 ? pc : P.lite(pc, 0.4), opt({ d: 0.6, edge: 0.4 }));
            [-1, 1].forEach(function (s) { if (v === 1 && s < 0) return; part(p, 6 + s); p.form(p.limb(v === 1 ? 0 : s * 6.4, -9.6 - y, v === 1 ? 2 + m.sw * 3 : s * 8.6, -5.6 - y + s * m.sw * 1.2, 1.3, 1.6), P.lite(c, 0.08), o); });
            if (v !== 2) {
                var ex = v ? 3.4 : 0, ey = -15.6 - y, rx = v ? 3.5 : 4.7; if (m.blink) { p.line([[ex - rx, ey], [ex, ey + 1.6], [ex + rx, ey]], P.dark(c, 0.6), 0.9); }
                else { p.form(p.ell(ex, ey, rx, 4.6, 0.05), '#fffaea', { d: 1, sh: 0.18, li: 0, tex: 0, edge: 0.7 }); p.oval(ex + 0.3, ey + 0.2, rx * 0.62, 2.95, L.iris); for (i = 0; i < 10; i++) { a = i * 0.628; p.line([[ex + 0.3 + Math.cos(a) * 1.4, ey + 0.2 + Math.sin(a) * 1.5], [ex + 0.3 + Math.cos(a) * rx * 0.56, ey + 0.2 + Math.sin(a) * 2.7]], P.lite(L.iris, 0.6), 0.35, { a: 0.8 }); } p.oval(ex + 0.3, ey + 0.2, rx * 0.32, 1.65, INK); p.dot(ex - 0.9, ey - 1.3, 0.95, '#fff'); p.dot(ex + 1.6, ey + 1.5, 0.4, '#fff', 0.8); p.line([[ex - rx * 0.96, ey - 1.7], [ex, ey - 4.9], [ex + rx * 0.96, ey - 1.7]], P.dark(c, 0.3), 1.1); }
                if (m.talk) p.oval(ex, -10.4 - y + 0.4, 1.1, 0.9, '#7a2a48'); else p.line([[ex - 1.2, -10.7 - y], [ex, -10.1 - y], [ex + 1.2, -10.7 - y]], P.dark(c, 0.65), 0.6);
            }
        },
        // The people of Barnard's World: what's left when a voice outlasts its owner
        shade: function (p, L, v, m) {
            var fl = Math.sin(m.step * 6.28) * 0.8, y = 2.6 + m.bob + fl * 0.4, c = L.body, g = p.g, i, G = L.grand; part(p, 1);
            var tail = p.blob([[-3.4, -21.6 - y], [0, -23.6 - y], [3.4, -21.6 - y], [6.6, -15 - y], [6.2, -9 - y], [7, -5 - y], [4.4 + fl, -1.6], [3, -4.6], [0.6 - fl, -0.4], [-1.6, -4.4], [-4.6 + fl, -1.4], [-6.8, -5 - y], [-6.2, -9 - y], [-6.6, -15 - y]]);
            var gr = g.createLinearGradient(0, -24, 0, 0); gr.addColorStop(0, P.alpha(c, 1)); gr.addColorStop(0.6, P.alpha(P.lite(c, 0.12), 0.92)); gr.addColorStop(1, P.alpha(P.lite(c, 0.5), 0.18));
            g.fillStyle = gr; g.fill(tail.p); g.save(); g.clip(tail.p); for (i = 0; i < 9; i++) p.line([[-5 + i * 1.3, -20 - y], [-6 + i * 1.5 + fl, -10 - y], [-5.5 + i * 1.4 - fl, -2]], i % 2 ? L.lit : P.dark(c, 0.3), 0.7, { a: 0.35 }); g.restore();
            g.strokeStyle = L.lit; g.globalAlpha = 0.55; g.lineWidth = 0.5; g.stroke(tail.p); g.globalAlpha = 1;
            if (G) { part(p, 2); [-1, 1].forEach(function (s) { p.line([[s * 2.6, -22 - y], [s * 5.6, -26 - y], [s * 5.2, -31 - y]], '#cfe2ff', 1.2, { taper: 'end' }); p.line([[s * 5.2, -26.4 - y], [s * 8.8, -28.6 - y]], '#cfe2ff', 0.9, { taper: 'end' }); p.line([[s * 5.5, -28.4 - y], [s * 8, -31.4 - y]], '#cfe2ff', 0.8, { taper: 'end' }); }); }
            // A mask of frost
            if (v !== 2) { var ex = v ? 2 : 0; part(p, 3); p.form(p.blob([[ex - 4.6, -18.6 - y], [ex, -20.6 - y], [ex + 4.6, -18.6 - y], [ex + 4, -14 - y], [ex, -11.4 - y], [ex - 4, -14 - y]]), P.mix(L.lit, c, 0.18), opt({ d: 1.2, sh: 0.3, edge: 0.3 })); [-1, 1].forEach(function (s) { if (v === 1 && s < 0) s = -0.5; if (m.blink) p.line([[ex + s * 2 - 0.9, -16.4 - y], [ex + s * 2 + 0.9, -16.4 - y]], P.dark(c, 0.6), 0.5); else { p.oval(ex + s * 2, -16.4 - y, 0.9, 1.4, P.dark(c, 0.62)); p.dot(ex + s * 2, -16 - y, 0.45, '#fff'); } }); if (G) { p.oval(ex, -18.9 - y, 0.6, 0.9, P.dark(c, 0.62)); p.dot(ex, -18.7 - y, 0.3, '#fff'); } if (m.talk) p.oval(ex, -13.4 - y, 0.7, 0.8, P.dark(c, 0.6)); else p.line([[ex - 0.8, -13.4 - y], [ex + 0.8, -13.4 - y]], P.dark(c, 0.5), 0.45); }
            [-1, 1].forEach(function (s) { if (v === 1 && s < 0) return; p.form(p.limb(v === 1 ? 0 : s * 5.6, -11 - y, v === 1 ? 3 + fl : s * 8, -7 - y + fl * s, 1.2, 0.7), P.lite(c, 0.18), opt({ d: 0.7, edge: 0.3 })); });
        },
        // Brightspire's people: a flame that learned to wear clothes
        ember: function (p, L, v, m) {
            var y = m.bob, c = L.body, i, fl = Math.sin(m.step * 6.28), k = L.kind || 0; part(p, 1);
            [-1, 1].forEach(function (s) { p.form(p.limb(v === 1 ? 0 : s * 2.2, -5, (v === 1 ? m.sw * s * 3 : s * 2.4), -1.4 - Math.max(0, m.sw * s) * 1.3, 1.5, 1.5), P.dark(c, 0.1), opt({ d: 0.8 })); });
            // The flame of the head
            part(p, 2); var tip = [[0.6 + fl * 1.2, -30.4 - y], [-1 - fl, -31.6 - y], [2 + fl, -29.4 - y]][k % 3], hy = -17.6 - y;
            var fm = p.blob([[-6.6, hy + 1], [-6.4, hy - 4], [-4.6, hy - 8.4 - fl], [-2.6, hy - 6.6], [tip[0], tip[1]], [3, hy - 7.4], [5.4, hy - 9 + fl], [6.4, hy - 4], [6.6, hy + 1], [4.4, hy + 5], [0, hy + 6], [-4.4, hy + 5]]); p.form(fm, c, { d: 2, sh: 0.18, li: 0.3, tex: 0.6, edge: 0.3 });
            p.within(fm, function () { p.flat(p.blob([[-4.6, hy + 2], [-3.4, hy - 3], [-0.4 + fl * 0.5, hy - 9], [3, hy - 4], [4.8, hy + 2], [0, hy + 6]]), P.lite(c, 0.55), 0.9); p.flat(p.ell(0, hy + 1.6, 4.6, 3.8), '#fff3c4', 0.85); });
            // White robes that catch the light
            part(p, 3); var rb = p.blob([[-3.2, -12.4 - y], [3.2, -12.4 - y], [5.4, -7 - y], [6.4, -3], [0, -2], [-6.4, -3], [-5.4, -7 - y]]); p.form(rb, L.grand ? '#fff6e4' : ['#f6f0e4', '#e8eef0', '#fbe9d0', '#eef0e0', '#f8f0f0', '#e4eef4'][k], opt({ d: 1.7, sh: 0.25 })); p.within(rb, function () { p.line([[-7, -4.6], [0, -3.7], [7, -4.6]], L.grand ? '#f0b040' : P.mix(c, '#c08a3a', 0.3), 1.2, { even: true }); for (i = -2; i < 3; i++) p.line([[i * 1.5, -11 - y], [i * 2.3, -5]], '#c9ccd4', 0.4, { a: 0.7 }); }); if (L.grand && v !== 2) { p.form(p.poly([[0, -12.6 - y], [2, -10.4 - y], [0, -8 - y], [-2, -10.4 - y]], 0.4), '#6ad0d8', opt({ d: 0.5, li: 0.7 })); }
            [-1, 1].forEach(function (s) { if (v === 1 && s < 0) return; part(p, 5 + s); p.form(p.limb(v === 1 ? 0 : s * 4.4, -10.4 - y, v === 1 ? 1 + m.sw * 3 : s * 6.4, -6.4 - y + s * m.sw, 1.7, 1.3), '#f2ece0', opt({ d: 0.8 })); p.dot(v === 1 ? 1.2 + m.sw * 3 : s * 6.6, -5.2 - y + s * m.sw, 1.35, P.lite(c, 0.3)); });
            if (v !== 2) { var ex = v ? 2.2 : 0; (v ? [-0.6, 2] : [-2.5, 2.5]).forEach(function (q) { if (m.blink) p.line([[ex + q - 0.9, hy + 1], [ex + q, hy + 1.5], [ex + q + 0.9, hy + 1]], '#8a3a2c', 0.6); else { p.oval(ex + q, hy + 1, 0.95, 1.5, '#7c2f2a'); p.dot(ex + q - 0.3, hy + 0.4, 0.4, '#fff'); } }); if (m.talk) p.oval(ex, hy + 3.8, 1.1, 0.9, '#a8402c'); else p.line([[ex - 1.2, hy + 3.2], [ex, hy + 3.9], [ex + 1.2, hy + 3.2]], '#a8402c', 0.6); }
        },
        // Gatekeeper Nyx: a white cat's mask, a cloak cut from the night
        nyx: function (p, L, v, m) {
            var y = m.bob, o = opt({ d: 1.8 }), i; part(p, 1); var ck = p.blob([[-3.6, -14 - y], [3.6, -14 - y], [7, -7], [8.4 + m.sw * 0.6, -0.8], [0, 0.2], [-8.4 + m.sw * 0.6, -0.8], [-7, -7]]); p.form(ck, '#322a6c', opt({ d: 2.2, li: 0.35 })); p.within(ck, function () { for (i = 0; i < 16; i++) p.dot(p.j(7), -12 + p.r() * 12, 0.3 + p.r() * 0.4, p.pick(['#ffe8b0', '#c8c0ff', '#fff']), 0.95); if (v !== 2) p.line([[0, -13], [0.4, -6], [0, 0]], '#1c1748', 0.8); }); p.line([[-8, -1.4], [0, -0.4], [8, -1.4]], '#e8c37a', 0.9);
            part(p, 2); [-1, 1].forEach(function (s) { p.form(p.poly([[s * 2.2, -22.4 - y], [s * 6.4, -28.4 - y], [s * 6.8, -20 - y]], 0.8), '#f6f1ea', o); p.flat(p.poly([[s * 3.6, -22.6 - y], [s * 5.8, -26 - y], [s * 5.9, -21.4 - y]], 0.5), v === 2 ? '#e0d8dc' : '#e79ab0'); }); p.form(p.blob([[-7, -17.6 - y], [-5.6, -22.4 - y], [0, -24 - y], [5.6, -22.4 - y], [7, -17.6 - y], [4.4, -13 - y], [0, -11.8 - y], [-4.4, -13 - y]]), '#f8f4ec', opt({ d: 2, sh: 0.25 }));
            if (v !== 2) { var ex = v ? 2 : 0; [-1, 1].forEach(function (s) { if (m.blink) p.line([[ex + s * 2.8 - 1.4, -17.6 - y], [ex + s * 2.8, -17 - y], [ex + s * 2.8 + 1.4, -17.6 - y]], INK, 0.6); else { p.g.save(); p.g.translate(ex + s * 2.8, -17.8 - y); p.g.rotate(s * -0.3); p.oval(0, 0, 1.75, 1.2, '#f0c04a'); p.oval(0, 0, 0.5, 1.15, INK); p.g.restore(); } p.line([[ex + s * 3.6, -14.8 - y], [ex + s * 7.4, -15.4 - y]], '#b8a8c0', 0.35); p.line([[ex + s * 3.6, -14.2 - y], [ex + s * 7.2, -13.8 - y]], '#b8a8c0', 0.35); }); p.form(p.poly([[ex - 0.9, -15.6 - y], [ex + 0.9, -15.6 - y], [ex, -14.7 - y]], 0.3), '#d8607c', opt({ d: 0.2 })); if (m.talk) p.oval(ex, -13.5 - y, 0.9, 0.7, '#8c3547'); p.line([[ex, -22.8 - y], [ex, -20.4 - y]], '#8a7ad0', 0.9); p.dot(ex, -20 - y, 0.7, '#e8c37a'); } else { var tx = 5 + m.sw; p.line([[2, -3], [7, -4], [9, -9], [tx + 3, -11]], '#f6f1ea', 1.6, { even: true }); }
        },
        // The factions' envoys: each a silhouette you'd know across the hall
        carnelian: function (p, L, v, m) { envoyBody(p, v, m, '#b8402f', '#7a2436', '#f0b060', function (o, y) { p.form(p.blob([[-6.6, -18 - y], [-5, -23.4 - y], [1, -24.6 - y], [6, -21.6 - y], [6.8, -17 - y], [4, -12.6 - y], [-4, -12.6 - y]]), '#8f4a3c', o); part(p, 21); for (var i = 0; i < 6; i++) p.dab(-5 + i * 1.4, -25 - y - Math.sin(i / 5 * 3.14) * 3, 6.5, 1.7, -1.8 + i * 0.12, i % 2 ? '#f07a3e' : '#d8482f'); if (v !== 2) { var x = v ? 1.8 : 0; p.form(p.blob([[x - 6, -16.4 - y], [x, -15.6 - y], [x + 6, -16.4 - y], [x + 4.6, -12 - y], [x, -10.6 - y], [x - 4.6, -12 - y]]), '#3a2338', o); p.line([[x - 5, -14.4 - y], [x + 5, -14 - y]], '#f0b060', 0.6); angry(p, x, -18.4 - y, '#ffd06a', m); } }); },
        prasnian: function (p, L, v, m) { envoyBody(p, v, m, '#2f7a5e', '#1c4a4c', '#f2c65a', function (o, y) { p.form(p.blob([[-6, -17 - y], [-5.4, -22 - y], [0, -23.6 - y], [5.4, -22 - y], [6, -17 - y], [4, -12.6 - y], [0, -11.6 - y], [-4, -12.6 - y]]), '#b8d0a8', o); part(p, 21); p.form(p.blob([[-6.6, -19.6 - y], [-7, -24 - y], [-3.4, -23 - y], [0, -31.6 - y], [3.4, -23 - y], [7, -24 - y], [6.6, -19.6 - y], [0, -20.6 - y]]), '#f2c65a', opt({ d: 1.6, li: 0.6 })); p.form(p.ell(0, -24.6 - y, 1.4, 1.8), '#d8483f', opt({ d: 0.5 })); if (v !== 2) { var x = v ? 1.8 : 0; [-1, 1].forEach(function (s) { p.line([[x + s * 1.2, -17.8 - y], [x + s * 3.4, -17.4 - y]], INK, m.blink ? 0.5 : 1.1, { even: true }); p.line([[x + s * 1, -19.2 - y], [x + s * 3.8, -19.6 - y]], '#3a5a4a', 0.6); }); if (m.talk) p.oval(x, -14 - y, 1, 0.7, '#7a2a3a'); else p.line([[x - 1.2, -13.7 - y], [x, -14 - y], [x + 1.2, -13.6 - y]], '#5a3a3a', 0.5); } }); },
        hyacinite: function (p, L, v, m) { envoyBody(p, v, m, '#7a5cc8', '#4a3490', '#d8c8ff', function (o, y) { part(p, 21); p.form(p.blob([[-7, -15 - y], [-6.4, -21.6 - y], [0, -26.4 - y], [6.4, -21.6 - y], [7, -15 - y], [4, -11.6 - y], [-4, -11.6 - y]]), '#6a4cb8', opt({ d: 2, li: 0.4 })); if (v !== 2) { var x = v ? 1.8 : 0; p.form(p.blob([[x - 4.6, -16 - y], [x - 3.6, -20.4 - y], [x, -22 - y], [x + 3.6, -20.4 - y], [x + 4.6, -16 - y], [x, -12.6 - y]]), '#231850', opt({ d: 0.6 })); for (var i = 0; i < 5; i++) { var a = -1.57 + i * 1.257; p.dot(x + Math.cos(a) * 2.2, -17 - y + Math.sin(a) * 2.3, m.blink ? 0.25 : 0.6, '#f0e4ff'); } p.dot(x, -17 - y, m.talk ? 1.3 : 0.9, '#ffe9a0'); } [0, 1, 2].forEach(function (i) { var a = m.step * 6.28 * 0.2 + i * 2.094 + 0.5, xx = Math.cos(a) * 9.4, yy = -23 - y + Math.sin(a) * 3; p.form(p.poly([[xx, yy - 2.2], [xx + 1.3, yy], [xx, yy + 2.2], [xx - 1.3, yy]], 0.2), '#c8f0ff', opt({ d: 0.6, li: 0.7 })); }); }); },
        kitrinos: function (p, L, v, m) { envoyBody(p, v, m, '#3f3a5c', '#2a2744', '#f4c23c', function (o, y) { part(p, 21); p.form(p.blob([[-7.6, -16.6 - y], [-7.4, -22 - y], [-5.4, -25.4 - y], [-2.4, -23.4 - y], [2.4, -23.4 - y], [5.4, -25.4 - y], [7.4, -22 - y], [7.6, -16.6 - y], [4.4, -12 - y], [-4.4, -12 - y]]), '#e2a83c', opt({ d: 2, li: 0.5 })); if (v !== 2) { var x = v ? 1.6 : 0; [-1, 1].forEach(function (s) { p.form(p.ell(x + s * 3, -18.4 - y, 3.1, 3.2, 0.05), '#fff3cc', opt({ d: 0.7, edge: 0.5 })); if (m.blink) p.line([[x + s * 3 - 2, -18.4 - y], [x + s * 3 + 2, -18.4 - y]], INK, 0.7); else { p.dot(x + s * 2.8, -18.3 - y, 1.7, INK); p.dot(x + s * 2.8 - 0.5, -18.9 - y, 0.6, '#fff'); } }); p.g.strokeStyle = '#d8dce8'; p.g.lineWidth = 0.6; p.g.beginPath(); p.g.arc(x + 3, -18.4 - y, 3.4, 0, 7); p.g.stroke(); p.form(p.poly([[x - 1, -16.4 - y], [x + 1, -16.4 - y], [x, -14 - y + (m.talk ? 0.9 : 0)]], 0.3), '#c8602f', opt({ d: 0.4 })); } else for (var i = 0; i < 7; i++) p.dab(p.j(5), -20 + p.r() * 6 - y, 2.6, 0.8, 1.5, '#b87a2c', 0.8); if (v === 0) { p.form(p.poly([[-0.4, -11 - y], [-3, -12.4 - y], [-3, -9.6 - y]], 0.3), '#d8483f', opt({ d: 0.3 })); p.form(p.poly([[0.4, -11 - y], [3, -12.4 - y], [3, -9.6 - y]], 0.3), '#d8483f', opt({ d: 0.3 })); } }); },
        moviton: function (p, L, v, m) { envoyBody(p, v, m, '#2f5f8c', '#1f3a64', '#8fe0e8', function (o, y) { part(p, 21); p.form(p.blob([[-7.4, -15 - y], [-6.8, -21.4 - y], [-1.4, -25.4 - y], [5, -23.6 - y], [7.4, -18 - y], [6.4, -13 - y], [0, -11 - y], [-5.4, -11.8 - y]]), '#3f7aa4', opt({ d: 2 })); if (v !== 2) { var x = v ? 2 : 0; p.form(p.blob([[x - 5, -19.4 - y], [x, -21.2 - y], [x + 5, -19.4 - y], [x + 4, -14.2 - y], [x, -12.6 - y], [x - 4, -14.2 - y]]), '#8fb8a4', opt({ d: 1 })); p.line([[x - 5.4, -18.4 - y], [x, -19 - y], [x + 5.4, -18.4 - y]], '#3a2f4a', 1.4, { even: true }); [-1, 1].forEach(function (s) { p.form(p.ell(x + s * 2.3, -18 - y, 2, 1.9), '#e8a03e', opt({ d: 0.5 })); p.oval(x + s * 2.3, -18 - y, 1.35, m.blink ? 0.3 : 1.25, '#bff6f0'); p.dot(x + s * 2.3 - 0.4, -18.5 - y, 0.4, '#fff'); }); if (m.talk) p.oval(x + 0.6, -14.6 - y, 1, 0.7, '#3a2338'); else p.line([[x - 1, -14.6 - y], [x + 0.6, -14.3 - y], [x + 2, -15.1 - y]], '#3a2338', 0.6); } else p.line([[-5, -14 - y], [3, -23 - y]], '#8fe0e8', 0.7, { a: 0.7 }); }); },
        // The Overlord: half again as big as anyone, and wearing a galaxy
        overlord: function (p, L, v, m) {
            var y = m.bob * 0.5, i, g = p.g; g.save(); g.scale(1.45, 1.45); part(p, 1);
            var ck = p.blob([[-5, -15 - y], [5, -15 - y], [9.4, -8], [11, -0.8], [5, 0.2], [0, -0.8], [-5, 0.2], [-11, -0.8], [-9.4, -8]]); p.form(ck, '#3d1c6a', opt({ d: 2.4, li: 0.45 })); p.g.strokeStyle = '#ff8ad0'; p.g.lineWidth = 0.5; p.g.globalAlpha = 0.8; p.g.stroke(ck.p); p.g.globalAlpha = 1; p.within(ck, function () { for (var arm = 0; arm < 2; arm++) for (i = 0; i < 34; i++) { var t = i / 34, a = arm * 3.14 + t * 4.4; p.dot(Math.cos(a) * t * 9, -6 + Math.sin(a) * t * 4.6, 0.28 + p.r() * 0.45, p.pick(['#ffb0e0', '#ffd8a0', '#c090ff']), 0.95 - t * 0.4); } p.dot(0, -6, 1.5, '#fff0d8'); });
            [-1, 1].forEach(function (s) { part(p, 4 + s); p.form(p.blob([[s * 3.4, -15.6 - y], [s * 8.8, -16.6 - y], [s * 10.4, -12.4 - y], [s * 6.4, -11.4 - y]]), '#4a1f66', opt({ d: 1.2 })); p.line([[s * 5, -15 - y], [s * 9.6, -13.6 - y]], '#ff7ac0', 0.6); p.form(p.blob([[s * 3, -22 - y], [s * 6.6, -23.6 - y], [s * 9.6, -28.4 - y], [s * 7.8, -30.6 - y], [s * 6.4, -26.6 - y], [s * 2, -24.6 - y]]), '#d8c4e8', opt({ d: 1 })); });
            part(p, 7); p.form(p.blob([[-5.6, -18 - y], [-5, -23 - y], [0, -25 - y], [5, -23 - y], [5.6, -18 - y], [3, -13.4 - y], [0, -12 - y], [-3, -13.4 - y]]), '#2a1448', opt({ d: 1.4, li: 0.5 })); if (v !== 2) { var ex = v ? 1.4 : 0; [-1, 1].forEach(function (s) { if (m.blink) p.line([[ex + s * 1.2, -18.4 - y], [ex + s * 3.4, -18.9 - y]], '#ff9ad0', 0.4); else { p.g.save(); p.g.translate(ex + s * 2.3, -18.8 - y); p.g.rotate(s * -0.35); p.oval(0, 0, 1.5, 0.85, '#ffc0e4'); p.oval(0, 0, 0.8, 0.5, '#fff'); p.g.restore(); } }); p.oval(ex, -21.4 - y, 0.75, 1, '#ffd890'); if (m.talk) p.line([[ex - 1.6, -15 - y], [ex, -14.6 - y], [ex + 1.6, -15 - y]], '#ff7ac0', 0.9); } g.restore();
        }
    };
    function angry(p, x, y, c, m) { [-1, 1].forEach(function (s) { if (m.blink) p.line([[x + s * 1.2, y], [x + s * 3.6, y - 0.3]], INK, 0.5); else { p.oval(x + s * 2.5, y, 1, 1.2, c); p.dot(x + s * 2.4, y + 0.1, 0.55, INK); } p.line([[x + s * 0.9, y - 1.2], [x + s * 3.9, y - 2.3]], INK, 0.8); }); }
    function envoyBody(p, v, m, c, d, trim, head) {
        var y = m.bob, o = opt({ d: 1.8 }); part(p, 1);
        [-1, 1].forEach(function (s) { p.form(p.ell(v === 1 ? m.sw * s * 2.6 : s * 2.4, -1.1 - Math.max(0, m.sw * s), 2.1, 1.3), d, o); });
        var b = p.blob([[-3.4, -13 - y], [3.4, -13 - y], [5.6, -8 - y], [6.6, -2.4], [0, -1.4], [-6.6, -2.4], [-5.6, -8 - y]]); p.form(b, c, o); p.within(b, function () { if (v !== 2) { p.form(p.poly([[-1.7 + v * 2, -14], [1.7 + v * 2, -14], [2.3 + v * 2, 0], [-2.3 + v * 2, 0]], 0.2), d, opt({ d: 0.6 })); p.line([[-1.8 + v * 2, -13], [-2.3 + v * 2, -1]], trim, 0.6, { even: true }); p.line([[1.8 + v * 2, -13], [2.3 + v * 2, -1]], trim, 0.6, { even: true }); } p.line([[-7, -3.6], [0, -2.8], [7, -3.6]], trim, 1, { even: true }); });
        [-1, 1].forEach(function (s) { if (v === 1 && s < 0) return; part(p, 5 + s); p.form(p.limb(v === 1 ? 0 : s * 4.6, -10.8 - y, v === 1 ? 1 + m.sw * 3 : s * 6.4, -5.8 - y + s * m.sw, 1.9, 1.6), P.dark(c, 0.08), o); p.dot(v === 1 ? 1 + m.sw * 3 : s * 6.5, -4.6 - y + s * m.sw, 1.35, trim); });
        part(p, 9); head(opt({ d: 1.8, li: 0.45 }), y);
    }

    function figure(p, look, dir, pose, f, big, talk) {
        var L = LOOKS[look] || LOOKS.villager1, g = p.g; p.who = P.seedOf(look);
        g.save();
        if (dir === 'left') { g.scale(-1, 1); dir = 'right'; }
        if (L.s) g.scale(L.s, L.s);
        if (L.alien) {
            var ph = f / 8 * Math.PI * 2, w = pose === 'walk';
            ALIENS[L.alien](p, L, dir === 'down' ? 0 : dir === 'up' ? 2 : 1, { sw: w ? Math.sin(ph) : 0, bob: w ? Math.abs(Math.cos(ph)) * 1.1 : 0, step: w ? f / 8 : 0, blink: pose === 'idle' && f === 1, talk: talk });
        } else {
            var h = human(p, L, dir, pose === 'act' ? 'act' : pose, pose === 'act' ? f % 4 : f, big, talk);
            if (pose === 'act') tool(p, ['pick', 'axe', 'ladle', 'gem'][f >> 2], h, f % 4, dir, (f >> 2) === 3);
        }
        g.restore();
    }

    /* ---------- Portraits ---------- */

    // A small painted backdrop, so each face has its own place and weather
    function backdrop(p, L, look) {
        var g = p.g, c = L.bg || ['#e8c98a', '#c98a5a'], i; p.r = P.rng(P.seedOf(look) + 5);
        g.fillStyle = c[0]; g.fillRect(-20, -40, 40, 50); g.globalAlpha = 1;
        for (i = 0; i < 26; i++) { var x = p.j(18), y = -36 + p.r() * 34; p.line([[x - 7, y + 2], [x, y - 0.6], [x + 7, y - 2]], P.mix(c[0], c[1], p.r()), 1.6 + p.r() * 2, { a: 0.4 }); }
        for (i = 0; i < 11; i++) { var a = Math.PI + i * Math.PI / 10; p.dab(Math.cos(a) * 15, -17 + Math.sin(a) * 14, 10, 1.4, a, P.lite(c[0], 0.5), 0.4); }
        p.flat(p.blob([[-20, -5], [-8, -7.6], [6, -6.6], [20, -8.4], [20, 10], [-20, 10]]), c[1], 0.9);
    }
    var pcache = {};
    function portrait(look, size, talk) {
        var key = look + '|' + size + '|' + (talk || 0); if (pcache[key]) return pcache[key];
        var L = LOOKS[look] || LOOKS.villager1, W = L.alien === 'overlord' ? 34 : 25, c = P.canvas(size, size), g = c.getContext('2d'), p = new P.Brush(g, 3), k = size / W;
        g.scale(k, k); g.lineJoin = 'round'; var up = L.alien === 'overlord' ? 41 : L.alien === 'ember' || L.alien === 'ooli' || (L.alien && L.grand) ? 30.6 : 29.2; g.translate(W / 2, L.s ? up * L.s + 0.4 : up);
        backdrop(p, L, look); figure(p, look, 'down', 'idle', talk === 2 ? 1 : 0, true, talk === 1); p.tooth(0.3);
        return (pcache[key] = c);
    }

    return {
        looks: LOOKS, figure: figure, portrait: portrait,
        sprite: function (look, dir, pose, f) {
            var L = LOOKS[look] || {}, big = L.alien === 'overlord';
            var act = pose === 'act', w = big ? 40 : act ? 46 : 26, h = big ? 50 : act ? 48 : 36, foot = act ? 11 : 3;
            var sp = P.sprite(w, h, function (p) { p.g.translate(w / 2, h - foot); figure(p, look, dir, pose, f); }, { x: w / 2, y: h - foot, tooth: 0.1 });
            sp.sh = big ? [0, 0, 17, 4.6] : L.alien === 'shade' ? [0, 0, 6.6, 1.9] : [0, 0, 8.2 * (L.s || 1), 2.8];
            return sp;
        }
    };
}());
