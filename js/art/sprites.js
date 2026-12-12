/*
 * sprites.js
 * Pixel-art for the RPG spike, built at load time into canvases.
 *
 * Everything is drawn on a 16px grid against one fixed palette, then the
 * game draws these canvases at a whole-number scale so pixels stay crisp.
 * When assets/atlas.js is present (built from CC0 packs by tools/build_atlas.py),
 * its sprites replace the code-drawn ones; anything the packs don't cover
 * (rocket, lander, quest marker, birds) keeps the code-drawn version.
 * The game only ever asks for named sprites, so art can be swapped freely.
 */
var Art = (function () {
    'use strict';

    var ART = 16; // art pixels per tile

    // Art upgrades, each switchable from the URL for comparisons:
    //   ?fx=none (the old look), ?fx=shade,terrain (just those), ?fx=all (everything,
    //   including the colour grade). Default: everything except the colour grade.
    //   shade:   coloured outlines, rim light and form shading on every prop and machine
    //   terrain: deeper ground (soft edges, recessed paths, meadow patches, grass tufts)
    //   props:   re-drawn code-made props (domes, greenhouses, lamps, fountains)
    //   chars:   shaded characters
    //   shadows / breathe / grade / glow: rendering upgrades in render.js
    var FX = (function () {
        var all = ['shade', 'terrain', 'props', 'chars', 'shadows', 'breathe', 'grade', 'glow'], on = {};
        var q = (typeof location !== 'undefined' && /[?&]fx=([a-z,]*)/.exec(location.search || '')) || null;
        var defaults = all.filter(function (k) { return k !== 'grade'; });   // the grade barely showed; off unless asked for
        var list = q ? (q[1] === 'all' ? all : q[1].split(',')) : defaults;
        all.forEach(function (k) { on[k] = list.indexOf(k) >= 0; });
        return on;
    }());

    /* ------------------------------------------------------------------ *
     * Palette (one per letter, shared by every sprite)
     * ------------------------------------------------------------------ */
    var PAL = {
        k: '#1a1c2c',
        g: '#2a6b35', G: '#3f9046', h: '#62b85a', H: '#8fd46b',
        t: '#6b3f22', T: '#8f5a2e', D: '#c08a52',
        r: '#4f5566', R: '#7a8296', s: '#a7afc0', S: '#cfd5e0',
        o: '#c9813a', O: '#f0b45a',
        c: '#2fb8e8', C: '#8fe6ff', v: '#7b5cd6', P: '#b49cff', w: '#ffffff',
        l: '#aebbd8', L: '#e4ecff', q: '#7d8bb0', Q: '#c0cbe6',
        m: '#3c4150', M: '#5f6678', n: '#8d95a8', N: '#c3c9d6',
        y: '#e7a83a', Y: '#b97a22', u: '#f6d27a',
        b: '#2f6aa8', B: '#5fb6ff',
        e: '#c94a3f', E: '#8e2f2a',
        W: '#f1f4f8', X: '#c8d0dc',
        p: '#4b3f7a', z: '#6a5aa8',
        f: '#ffe38a',
        a: '#9aa0aa', A: '#b8bec7', j: '#f2c14e'
    };

    /* ------------------------------------------------------------------ *
     * Sprite definitions (rows of palette letters, '.' is transparent)
     * ------------------------------------------------------------------ */
    var DEFS = {
        tree: [
            '......kkkk......',
            '....kkhhGGkk....',
            '...khHhGGGGGk...',
            '..khHhGGGGGGgk..',
            '..khhGGGGhGGgk..',
            '.khhGGGGhhGGGgk.',
            '.khGGGGGGGGGggk.',
            '.kGGGhGGGGGGggk.',
            '.kgGGhhGGGGgggk.',
            '.kgGGGGGGGgggk..',
            '..kgGGGGgggggk..',
            '..kggggggggggk..',
            '...kkggggggkk...',
            '.....kkkkkk.....',
            '......ktTk......',
            '......ktTk......',
            '......ktTk......',
            '.....kttTDk.....',
            '.....kkkkkk.....'
        ],
        stump: [
            '.....kkkkkk.....',
            '....kDDDDDDk....',
            '....ktDtTDtk....',
            '....kttTTttk....',
            '.....kkkkkk.....'
        ],
        rock: [
            '......kkkk......',
            '....kksssRkk....',
            '...ksSsRRRRRk...',
            '..ksssRRRoRRRk..',
            '..ksRRRRROORRk..',
            '.kRRRoRRRRRRRrk.',
            '.kRRROORRRRRrrk.',
            '.kRRRRRRRoRrrrk.',
            '.krRRRRRRRrrrrk.',
            '..krrrrrrrrrrk..',
            '...kkkkkkkkkk...'
        ],
        rockDone: [
            '.....kkkkkk.....',
            '...kkRRRRRRkk...',
            '..kRRRoRRRrrrk..',
            '...kkkkkkkkkk...'
        ],
        crystal: [
            '.......kk.......',
            '......kCwk......',
            '......kCck......',
            '..kk..kCck......',
            '.kvPk.kCcck.kk..',
            '.kvPk.kCcck.kvk.',
            '.kvPkkCccck.kPvk',
            '.kvvPkCcccckkPvk',
            '..kvPkCcccckPvk.',
            '..kvvkCccccPvvk.',
            '...kkkkkkkkkkk..'
        ],
        crystalDone: [
            '....kk...kk.....',
            '...kvvk.kcck....',
            '...kkkkkkkkk....'
        ],
        miner: [
            '......kkkk......',
            '......kuyk......',
            '......kyYk......',
            '......kyYk......',
            '......kyYk......',
            '.....kkyYkk.....',
            '....kNnnnnNk....',
            '...kMMMMMMMMk...',
            '..kNNNNNNNNNNk..',
            '..knnnnnnnnnnk..',
            '..kMMbBBbMMMMk..',
            '..kMMbbbbMMMMk..',
            '..kmmmmmmmmmmk..',
            '..kmmyymmmyymk..',
            '..kkkkkkkkkkkk..'
        ],
        drillBit: [
            'kNNk',
            'kNnk',
            '.kk.'
        ],
        lumber: [
            '.......kk.......',
            '.....kkeekk.....',
            '...kkeeeeeekk...',
            '..keeEeeeeEeek..',
            '.kEEEEEEEEEEEEk.',
            '.kkkkkkkkkkkkkk.',
            '..kDDDDDDDDDDk..',
            '..kDtDDDDkkkDk..',
            '..kDtDDDkNmNkk..',
            '..kDDDDDkmNmk...',
            '..kTTTTTkNmNk...',
            '..kTTTTTTkkkTk..',
            '..kkkkkkkkkkkk..'
        ],
        gemdrill: [
            '.......kk.......',
            '......kCwk......',
            '......kcCk......',
            '.......kk.......',
            '.....kkkkkk.....',
            '....kzzzzzzk....',
            '...kzPzzzzzpk...',
            '...kzzzzzzzpk...',
            '..kNNNNNNNNNNk..',
            '..kmmmmmmmmmmk..',
            '..kmmcCmmcCmmk..',
            '..kmmmmmmmmmmk..',
            '..kkkkkkkkkkkk..'
        ],
        lab: [
            '.......kk.......',
            '.....kkkkkk.....',
            '....kWWWWWXk....',
            '...kWWBBBWWXk...',
            '..kWWBBBBBWWXk..',
            '..kWWWBBBWWWXk..',
            '.kkkkkkkkkkkkkk.',
            '.kWWWWWWWWWWWXk.',
            '.kWWkkkkWWWWWXk.',
            '.kWWkbbkWWBBWXk.',
            '.kWWkbbkWWBBWXk.',
            '.kXXkbbkXXXXXXk.',
            '.kkkkkkkkkkkkkk.'
        ],
        pad: [
            'kkkkkkkkkkkkkkkk',
            'kAAAAAAAAAAAAAAk',
            'kAaaaaaaaaaaaaAk',
            'kAaaaaAAAAaaaaAk',
            'kAaaaaAaaAaaaaAk',
            'kAaaaaAAAAaaaaAk',
            'kAaaaaaaaaaaaaAk',
            'kjjaajjaajjaajjk',
            'kkkkkkkkkkkkkkkk'
        ],
        rocket: [
            '.....kk.....',
            '....keek....',
            '...keeeek...',
            '...kWWWWk...',
            '..kWWWWWXk..',
            '..kWWBBWXk..',
            '..kWBBBBXk..',
            '..kWWBBWXk..',
            '..kWWWWWXk..',
            '..kWWWWWXk..',
            '..kWWeeWXk..',
            '..kWWWWWXk..',
            '..kWWWWWXk..',
            '.kekWWWWkek.',
            'keekWWWWkeek',
            'keekXXXXkeek',
            'kekkkkkkkkek',
            '...kyuuyk...',
            '....kyyk....',
            '.....kk.....'
        ],
        lander: [
            '......kkkk......',
            '.....keeeek.....',
            '....kWWWWWWk....',
            '...kWWBBBBWXk...',
            '...kWBBBBBWXk...',
            '...kXXXXXXXXk...',
            '..kkNNNNNNNNkk..',
            '..kn.kkkkkk.nk..',
            '.kn..........nk.',
            'kkk..........kkk'
        ],
        marker: [
            '.kkkkk.',
            'kuuuuuk',
            'kuukuuk',
            'kuukuuk',
            'kuukuuk',
            'kuuuuuk',
            'kuukuuk',
            '.kkkkk.',
            '...k...'
        ],
        pickRaised: [
            '.kkkk...',
            'kNNNNk..',
            '.kkTk...',
            '...kTk..',
            '....kTk.',
            '.....kk.'
        ],
        pickDown: [
            '....kk..',
            '...kTk..',
            '..kTk...',
            '.kTk....',
            'kNNk....',
            'kNNNk...',
            '.kkk....'
        ],
        birdUp: ['k...k', '.k.k.', '..k..'],
        birdDown: ['.....', 'kk.kk', '..k..'],
        // Earth chapter additions
        oilSeep: [
            '....kkkkkkk.....',
            '..kkmmmmmmmkk...',
            '.kmmmmnmmmmmmk..',
            'kmmmnNmmmmmmmmk.',
            'kmmmmmmmmmnmmmk.',
            '.kmmmmmmmmmmmk..',
            '..kkmmmmmmmkkk..',
            '....kkkkkkk.....'
        ],
        oilSeepDone: [
            '......kkkk......',
            '....kkmmmmkk....',
            '....kmmmmmmk....',
            '.....kkkkkk.....'
        ],
        solar: [
            '.kkkkkkkkkkkkkk.',
            'kbBbkbBbkbBbkbBk',
            'kbbbkbbbkbbbkbbk',
            'kkkkkkkkkkkkkkkk',
            'kbBbkbBbkbBbkbBk',
            'kbbbkbbbkbbbkbbk',
            'kkkkkkkkkkkkkkkk',
            '......kMMk......',
            '......kMMk......',
            '....kkMnnMkk....',
            '....kkkkkkkk....'
        ],
        alert: [
            '.kkkkk.',
            'keeeeek',
            'keeweek',
            'keeweek',
            'keeweek',
            'keeeeek',
            'keeweek',
            '.kkkkk.',
            '...k...'
        ],
        iconCharcoal: [
            '................',
            '................',
            '.....kkkk.......',
            '...kkmmMMkk.....',
            '..kmmmMNMmmk....',
            '..kmmMmmmmmmkk..',
            '.kmmmmmmmMmmmmk.',
            '.kmMmmmmmmmmmmk.',
            '.kmmmmmmMmmmmk..',
            '..kmmmmmmmmmk...',
            '...kkmmmmmkk....',
            '.....kkkkk......',
            '................'
        ],
        iconOil: [
            '.......kk.......',
            '......kmmk......',
            '......kmmk......',
            '.....kmmmmk.....',
            '....kmmmmmmk....',
            '...kmmnmmmmmk...',
            '...kmnNmmmmmk...',
            '..kmmnmmmmmmmk..',
            '..kmmmmmmmmmmk..',
            '..kmmmmmmmmmmk..',
            '...kmmmmmmmmk...',
            '....kkmmmmkk....',
            '......kkkk......'
        ],
        iconEnergy: [
            '.........kkk....',
            '........kuuk....',
            '.......kuyk.....',
            '......kuyk......',
            '.....kuyyk......',
            '....kuyyykkk....',
            '...kuuuuuuuk....',
            '....kkkyyyk.....',
            '......kyyk......',
            '.....kyyk.......',
            '.....kyk........',
            '....kyk.........',
            '....kk..........'
        ],
        iconFuel: [
            '....kkkkk.......',
            '....kMMMk.kkk...',
            '...kkkkkkkkMk...',
            '..keeeeeeeekk...',
            '..keEEEEEEek....',
            '..keEWWWWEek....',
            '..keEWeeWEek....',
            '..keEWWWWEek....',
            '..keEEEEEEek....',
            '..keeeeeeeek....',
            '..kEEEEEEEEk....',
            '..kkkkkkkkkk....'
        ]
    };

    /* ------------------------------------------------------------------ *
     * Building canvases
     * ------------------------------------------------------------------ */
    var cache = {};

    function fromRows(rows, swap) {
        var w = 0; rows.forEach(function (r) { w = Math.max(w, r.length); });
        var c = document.createElement('canvas'); c.width = w; c.height = rows.length;
        var g = c.getContext('2d');
        for (var y = 0; y < rows.length; y++) {
            for (var x = 0; x < rows[y].length; x++) {
                var ch = rows[y][x];
                if (swap && swap[ch]) ch = swap[ch];
                if (ch === '.' || ch === ' ' || !PAL[ch]) continue;
                g.fillStyle = PAL[ch]; g.fillRect(x, y, 1, 1);
            }
        }
        return c;
    }

    function shiftRows(rows, upTo, dx) {
        return rows.map(function (r, i) {
            if (i > upTo) return r;
            return dx > 0 ? ('.'.repeat(dx) + r).slice(0, r.length) : (r + '.'.repeat(-dx)).slice(-dx);
        });
    }

    function stack(base, top, ox, oy, h) {
        var c = document.createElement('canvas'); c.width = base.width; c.height = h || base.height;
        var g = c.getContext('2d'); g.drawImage(base, 0, 0); g.drawImage(top, ox, oy);
        return c;
    }

    // Recolour a sprite by brightness, from a dark colour to a light one
    function colorize(src, lo, hi) {
        if (!src) return src;
        var c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
        var g = c.getContext('2d'); g.drawImage(src, 0, 0);
        var id = g.getImageData(0, 0, c.width, c.height), d = id.data, a = hex(lo), b = hex(hi);
        for (var i = 0; i < d.length; i += 4) {
            if (!d[i + 3]) continue;
            var l = Math.min(1, (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 210);
            d[i] = a[0] + (b[0] - a[0]) * l; d[i + 1] = a[1] + (b[1] - a[1]) * l; d[i + 2] = a[2] + (b[2] - a[2]) * l;
        }
        g.putImageData(id, 0, 0);
        return c;
    }
    // Harvestable things out in the solar system, recoloured from Earth's
    function deriveSpaceNodes() {
        function each(name, lo, hi) { return (cache[name] || []).map(function (f) { return colorize(f, lo, hi); }); }
        cache.vent = each('oil', '#5a4a10', '#ffe680'); cache.ventDone = each('oilDone', '#4a3a10', '#c9a850');
        cache.tiore = each('rock', '#2a1c40', '#dcc0ff'); cache.tioreDone = each('rockDone', '#2a1c40', '#b8a0d8');
        cache.silica = each('crystal', '#4a0c30', '#ffb0e0'); cache.silicaDone = each('crystalDone', '#4a0c30', '#e08ac0');
        cache.goldrock = each('rock', '#3a2408', '#ffe27a'); cache.goldrockDone = each('rockDone', '#3a2408', '#d8b860');
        cache.silverrock = each('rock', '#24282e', '#ffffff'); cache.silverrockDone = each('rockDone', '#24282e', '#d8dde4');
        if (cache.goldrock.length === 1) cache.goldrock.push(cache.goldrock[0]);
        if (cache.silverrock.length === 1) cache.silverrock.push(cache.silverrock[0]);
    }

    // Outer solar system: nodes and machines recoloured from existing art, plus the Dyson structure
    function deriveOuterArt() {
        function each(name, lo, hi) { return (cache[name] || []).map(function (f) { return colorize(f, lo, hi); }); }
        cache.icecrystal = each('crystal', '#20506a', '#f0fbff'); cache.icecrystalDone = each('crystalDone', '#20506a', '#cfeefa');
        cache.meteor = each('rock', '#1e1030', '#c8a0ff'); cache.meteorDone = each('rockDone', '#1e1030', '#a080d0');
        cache.flare = each('oil', '#601800', '#fff0a0'); cache.flareDone = each('oilDone', '#401000', '#c06030');
        if (cache.meteor.length === 1) cache.meteor.push(cache.meteor[0]);
        cache.icedrill = each('miner', '#14304a', '#d8f4ff'); cache.icedrill2 = each('miner2', '#14304a', '#a8e6ff');
        if (!cache.skimmer) { cache.skimmer = cache.gemdrill; cache.skimmer2 = cache.gemdrill; cache.heliumcollector = cache.gemdrill; }
        cache.heliumcollector2 = each('heliumcollector', '#3a1030', '#ffc0ec');
        cache.crusher = each('astminer', '#1e1030', '#d0b0ff'); cache.crusher2 = each('astminer2', '#1e1030', '#e8d8ff');
        cache.heater = each('engine', '#3a0c00', '#ffb060'); cache.heater2 = each('engine', '#4a1000', '#ffe0a0');
        cache.chemplant2 = each('chemplant', '#3a1018', '#ffb0a0');
        ['wonder_precious', 'wonder_energy', 'wonder_tech'].forEach(function (k) { if (!cache[k]) cache[k] = cache.lab; });
        // The Dyson Assembly: a plate with scaffolding, then a ring, then a sphere around a small sun
        var plate = cache.dysonPlate;
        [0, 1, 2].forEach(function (stage) {
            var frames = [0, 1].map(function (f) {
                var c = document.createElement('canvas'); c.width = 48; c.height = 60;
                var g = c.getContext('2d');
                function px(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
                // Only the bottom of the plate, as a low base
                if (plate) { g.drawImage(plate, 0, 0, 48, 6, 0, 38, 48, 6); g.drawImage(plate, 0, 30, 48, 18, 0, 42, 48, 18); }
                else { px(0, 38, 48, 22, '#5a6070'); px(2, 40, 44, 16, '#7c8494'); }
                var cx = 24, cy = 18, glow = f ? '#fff6c8' : '#ffd27a';
                // the little sun
                for (var y = -7; y <= 7; y++) for (var x = -7; x <= 7; x++) {
                    var dd = x * x + y * y;
                    if (dd <= 49) px(cx + x, cy + y, 1, 1, dd < 16 ? glow : '#ff9a3c');
                }
                // struts down to the plate
                px(cx - 13, cy + 6, 2, 16, '#3a404c'); px(cx + 11, cy + 6, 2, 16, '#3a404c');
                if (stage === 0) {
                    px(cx - 13, cy - 4, 2, 10, '#3a404c'); px(cx + 11, cy - 4, 2, 10, '#3a404c'); px(cx - 13, cy - 5, 26, 2, '#3a404c');
                }
                if (stage >= 1) {
                    for (var a = 0; a < 64; a++) {
                        var t = a / 64 * Math.PI * 2, rx = Math.round(Math.cos(t) * 20), ry = Math.round(Math.sin(t) * 7);
                        if (ry < 0 && Math.abs(rx) < 7 && stage === 1) continue; // behind the sun
                        px(cx + rx, cy + ry, 2, 2, (a + f * 2) % 8 < 2 ? '#fff0b0' : '#9aa2b4');
                    }
                }
                if (stage === 2) {
                    for (var y2 = -15; y2 <= 15; y2++) for (var x2 = -15; x2 <= 15; x2++) {
                        var d2 = x2 * x2 + y2 * y2;
                        if (d2 > 225 || d2 < 196 && ((x2 + 15) % 5 && (y2 + 15) % 5)) continue;
                        px(cx + x2, cy + y2, 1, 1, ((x2 + y2 + f * 3) & 7) === 0 ? '#fff0b0' : '#6a7284');
                    }
                }
                return c;
            });
            cache[['dyson', 'dyson2', 'dyson3'][stage]] = frames;
        });
    }

    // Interstellar: nodes and machines recoloured from existing art, and code-drawn
    // beacons, the Stargate and the starship as it's built
    function deriveStarArt() {
        function each(name, lo, hi) { return (cache[name] || []).map(function (f) { return colorize(f, lo, hi); }); }
        function canvas(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); draw(function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, g); return c; }
        cache.exoticnode = each('crystal', '#08402e', '#b0ffe8'); cache.exoticnodeDone = each('crystalDone', '#08402e', '#70d8b8');
        cache.amdrive = each('engine', '#3a0830', '#ffa0e8'); cache.amdrive2 = each('engine', '#4a0a40', '#ffd8f6');
        cache.starforge = each('wonder_energy', '#3a1000', '#ffc080');
        cache.extractor = each('skimmer', '#063a2a', '#a0ffe0'); cache.extractor2 = each('skimmer2', '#063a2a', '#d8fff4');
        // Beacons: a mast with a light that pulses in the system's colour
        [['beacon', '#ff7a64'], ['beacon2', '#8caaff'], ['beacon3', '#e8f4ff']].forEach(function (bc) {
            cache[bc[0]] = [0, 1].map(function (f) {
                return canvas(16, 44, function (px) {
                    px(4, 38, 8, 6, '#3a404c'); px(5, 39, 6, 4, '#7c8494');
                    px(7, 8, 2, 30, '#9aa2b4'); px(6, 8, 1, 30, '#3a404c'); px(9, 8, 1, 30, '#3a404c');
                    px(3, 16, 10, 1, '#9aa2b4'); px(4, 26, 8, 1, '#9aa2b4');
                    px(5, 2, 6, 6, '#3a404c'); px(6, 3, 4, 4, f ? '#ffffff' : bc[1]);
                    if (f) { px(4, 4, 1, 2, bc[1]); px(11, 4, 1, 2, bc[1]); px(7, 1, 2, 1, bc[1]); }
                });
            });
        });
        // The Stargate: a ring on a base, with a swirl inside that turns
        cache.stargate = [0, 1].map(function (f) {
            return canvas(64, 64, function (px) {
                px(4, 52, 56, 12, '#3a404c'); px(6, 54, 52, 8, '#7c8494');
                var cx = 32, cy = 28;
                for (var y = -26; y <= 26; y++) for (var x = -26; x <= 26; x++) {
                    var dd = Math.sqrt(x * x + y * y);
                    if (dd > 26) continue;
                    if (dd > 21) { px(cx + x, cy + y, 1, 1, dd > 25 ? '#20242c' : (Math.atan2(y, x) * 4 + f) % 1.5 < 0.3 ? '#5ff0c8' : '#6a7284'); continue; }
                    var ang = Math.atan2(y, x) + dd / 6 + f * 0.6;
                    var w = Math.sin(ang * 3) * 0.5 + 0.5;
                    px(cx + x, cy + y, 1, 1, w > 0.75 ? '#c8fff0' : w > 0.4 ? '#5ff0c8' : '#1a6a5a');
                }
            });
        });
        // The starship, more complete with each part (1 to 4)
        [1, 2, 3, 4].forEach(function (parts) {
            cache['starship' + parts] = [0, 1].map(function (f) {
                return canvas(28, 40, function (px) {
                    // hull
                    px(11, 2, 6, 2, '#c8d0dc'); px(9, 4, 10, 4, '#c8d0dc'); px(8, 8, 12, 22, '#aab4c4'); px(8, 8, 1, 22, '#7c8494'); px(19, 8, 1, 22, '#7c8494');
                    px(4, 22, 4, 10, '#8a94a6'); px(20, 22, 4, 10, '#8a94a6'); px(10, 30, 8, 2, '#5a6070');
                    if (parts >= 2) { px(6, 12, 2, 12, '#5ff0c8'); px(20, 12, 2, 12, '#5ff0c8'); px(12, 6, 4, 2, '#5ff0c8'); }
                    if (parts >= 3) { px(11, 32, 6, 2, '#ff6bd6'); px(12, 34, 4, f ? 5 : 3, '#ffb0ec'); px(13, 34, 2, f ? 6 : 4, '#ffffff'); }
                    if (parts >= 4) { px(12, 12, 4, 3, '#3fa9f5'); px(13, 12, 1, 1, '#bfe6ff'); px(9, 18, 1, 1, f ? '#ffd27a' : '#7dff8a'); px(18, 18, 1, 1, f ? '#7dff8a' : '#ffd27a'); }
                });
            });
        });
    }

    // Shift a sprite's hue (degrees) and scale its saturation and lightness, keeping its shading
    function hueShift(src, deg, sat, light) {
        if (!src) return src;
        var c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
        var g = c.getContext('2d'); g.drawImage(src, 0, 0);
        var id = g.getImageData(0, 0, c.width, c.height), d = id.data;
        for (var i = 0; i < d.length; i += 4) {
            if (!d[i + 3]) continue;
            var r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), h = 0, s, l = (mx + mn) / 2;
            if (mx === mn) { s = 0; } else {
                var dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
                h = mx === r ? (gg - b) / dd + (gg < b ? 6 : 0) : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h /= 6;
            }
            h = (h + deg / 360 + 1) % 1; s = Math.min(1, s * (sat === undefined ? 1 : sat)); l = Math.min(1, l * (light === undefined ? 1 : light));
            var q = l < 0.5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q;
            function hue(t) { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; }
            d[i] = Math.round(hue(h + 1 / 3) * 255); d[i + 1] = Math.round(hue(h) * 255); d[i + 2] = Math.round(hue(h - 1 / 3) * 255);
        }
        g.putImageData(id, 0, 0);
        return c;
    }

    /*
     * Camps on the solar system's worlds, and the alien cities around other stars.
     * Cities reuse the CC0 village buildings, recoloured per civilisation:
     *   ooli    (Proxima b, Ool-Kanar): jade walls and teal roofs
     *   barnard (the Silent City):      ghostly, icy ruins
     *   sirius  (Brightspire):          white and gold
     */
    var CIV_ART = {
        hartley: { recolor: function (s) { return s; }, citizens: ['villager1', 'villager2', 'villager3', 'villager4', 'villager5', 'child'] },
        ooli:    { recolor: function (s) { return hueShift(s, 150, 0.95, 1.02); }, citizen: 'envoy', shifts: [0, 35, -40, 80, 150, -90] },
        barnard: { recolor: function (s) { return colorize(s, '#0e1830', '#c8dcf8'); }, citizen: 'watcher', shifts: [0, 20, -25, 60, 180, -60] },
        sirius:  { recolor: function (s) { return colorize(s, '#4a2c10', '#fffbe8'); }, citizen: 'ember', shifts: [0, 20, -18, 40, 190, 150] }
    };
    /* ------------------------------------------------------------------ *
     * Re-drawn camp props (FX.props): shading ramps instead of flat fills.
     * Light comes from the top left, like everything else.
     * ------------------------------------------------------------------ */
    function ramp(cols, t) { return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(t * cols.length)))]; }
    // Lambert shading for a hemisphere / ellipse, quantised to a palette ramp (dark to light)
    function sphereT(x, y, cx, cy, rx, ry) {
        var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r2 = nx * nx + ny * ny;
        if (r2 > 1) return -1;
        var nz = Math.sqrt(1 - r2), l = -0.55 * nx - 0.6 * ny + 0.58 * nz;
        return Math.max(0, Math.min(0.999, l * 0.85 + 0.14));
    }
    function redrawCampProps(draw, two) {
        var GLASS = ['#2a3f6a', '#35598a', '#4876a8', '#6a9cc8', '#94c4e4', '#c8ecfa'];
        var GREEN = ['#24504a', '#2f6a58', '#46896c', '#68aa88', '#96d0aa', '#cdf2da'];
        var METAL = ['#3a3f4c', '#525867', '#6c7383', '#8a92a2', '#aab2c0', '#ccd3de'];
        function base(px, y0) {
            // A riveted metal ring the dome sits on
            for (var x = 1; x < 31; x++) for (var y = y0; y < 26; y++) {
                var t = y === y0 ? 0.95 : y === y0 + 1 ? 0.75 : 0.55 - (y - y0) * 0.06 - Math.abs(x - 12) * 0.006;
                px(x, y, 1, 1, ramp(METAL, t));
            }
            for (var r = 3; r < 30; r += 4) { px(r, y0 + 3, 1, 1, METAL[5]); px(r, y0 + 4, 1, 1, METAL[1]); }
        }
        function dome(cols, inside) {
            return draw(32, 26, function (px) {
                base(px, 19);
                for (var y = 0; y < 20; y++) for (var x = 1; x < 31; x++) {
                    var t = sphereT(x, y, 16, 20, 15, 19.5); if (t < 0) continue;
                    var col = ramp(cols, t);
                    // Glazing bars: two meridians and a ring
                    var ang = Math.abs(x + 0.5 - 16);
                    if (Math.abs(ang - 7.5 * Math.sqrt(Math.max(0, 1 - Math.pow((20 - y) / 19.5, 2)))) < 0.6 || y === 11) col = ramp(METAL, t * 0.55 + 0.05);
                    px(x, y, 1, 1, col);
                }
                if (inside) inside(px);
                // A bright window reflection and a smaller glint
                px(8, 5, 2, 1, '#ffffff'); px(7, 6, 2, 3, '#ffffff'); px(6, 9, 1, 2, '#eaf8ff'); px(11, 3, 1, 1, '#ffffff');
            });
        }
        cache.dome = [dome(GLASS, function (px) {
            // A lit doorway with a warm light inside
            px(12, 12, 8, 1, METAL[2]); px(12, 12, 1, 9, METAL[2]); px(19, 12, 1, 9, METAL[1]);
            for (var y = 13; y < 21; y++) px(13, y, 6, 1, y < 15 ? '#fff2c0' : y < 18 ? '#ffd27a' : '#e8a84a');
            px(14, 14, 1, 5, '#fff8e0');
        })];
        cache.greenhouse = [dome(GREEN, function (px) {
            // Rows of plants seen through the glass, lit from above
            [[5, 15], [9, 12], [14, 13], [19, 11], [24, 14], [12, 17], [21, 16]].forEach(function (p, k) {
                px(p[0], p[1] + 1, 4, 4, '#2f6b3a'); px(p[0], p[1], 3, 3, '#4b9d4b'); px(p[0] + 1, p[1] - 1, 2, 2, '#7dcf62');
                if (k % 3 === 0) px(p[0] + 2, p[1] + 1, 1, 1, '#f2c14e');
            });
            px(4, 19, 24, 1, '#5a4030');
        })];
        cache.lampPost = two(10, 30, function (px, f) {
            // Base plinth, a round pole lit on its left, and a lantern
            px(2, 26, 6, 4, METAL[1]); px(2, 26, 6, 1, METAL[3]); px(3, 27, 1, 2, METAL[2]); px(1, 29, 8, 1, METAL[0]);
            for (var y = 7; y < 26; y++) { px(4, y, 1, 1, METAL[3]); px(5, y, 1, 1, METAL[1]); }
            px(4, 7, 1, 1, METAL[4]);
            px(1, 1, 8, 1, METAL[2]); px(2, 0, 6, 1, METAL[3]); px(1, 6, 8, 1, METAL[1]);
            var glow = f ? ['#fff8e0', '#ffe8a0', '#ffd070'] : ['#fff4d0', '#ffe090', '#f8c060'];
            px(2, 2, 6, 4, glow[1]); px(2, 2, 2, 3, glow[0]); px(6, 4, 2, 2, glow[2]); px(1, 2, 1, 4, METAL[2]); px(8, 2, 1, 4, METAL[0]);
        });
    }

    var CITY_BASES = ['bHouseA', 'bHouseB', 'bHouseC', 'bHouseRed', 'bShop', 'bTeahouse', 'bTower', 'bHouseWood', 'bHut', 'bIgloo', 'bIglooSmall', 'bIglooBrick',
        'bAwning', 'bBarrels', 'rWide', 'rTower', 'rHouse', 'rSmall', 'bTemple'];
    function deriveCityArt() {
        function draw(w, h, fn) {
            var c = document.createElement('canvas'); c.width = w; c.height = h;
            var g = c.getContext('2d'); fn(function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x, y, ww || 1, hh || 1); });
            return outline(c);
        }
        function two(w, h, fn) { return [draw(w, h, function (px) { fn(px, 0); }), draw(w, h, function (px) { fn(px, 1); })]; }
        // Camp pieces
        cache.dome = [draw(32, 26, function (px) {
            px(1, 18, 30, 8, '#7c8494'); px(1, 18, 30, 2, '#aab4c4'); px(1, 24, 30, 2, '#5a6070');
            for (var y = 0; y < 18; y++) { var hw = Math.round(Math.sqrt(1 - Math.pow((18 - y) / 18, 2)) * 14); px(16 - hw, y + 1, hw * 2, 1, y < 6 ? '#c8ecff' : '#8fc8e8'); }
            px(9, 5, 3, 6, '#ffffff'); px(13, 12, 6, 8, '#3a404c'); px(14, 13, 4, 7, '#ffd27a');
        })];
        cache.greenhouse = [draw(32, 26, function (px) {
            px(1, 18, 30, 8, '#7c8494'); px(1, 18, 30, 2, '#aab4c4');
            for (var y = 0; y < 18; y++) { var hw = Math.round(Math.sqrt(1 - Math.pow((18 - y) / 18, 2)) * 14); px(16 - hw, y + 1, hw * 2, 1, '#a8e0c8'); }
            [[6, 12], [11, 9], [17, 11], [22, 13], [14, 14]].forEach(function (pl) { px(pl[0], pl[1], 4, 6, '#4b9d4b'); px(pl[0] + 1, pl[1] - 1, 2, 2, '#6cc05a'); });
            px(9, 5, 3, 5, '#ffffff');
        })];
        cache.dish = [draw(22, 30, function (px) {
            px(9, 14, 3, 16, '#7c8494'); px(5, 27, 11, 3, '#5a6070');
            px(1, 2, 20, 12, '#d8dce6'); px(3, 4, 16, 8, '#b8bcc8'); px(1, 2, 20, 1, '#ffffff'); px(10, 0, 2, 7, '#7c8494'); px(9, 0, 4, 2, '#e05a4f');
        })];
        cache.mast = two(12, 34, function (px, f) {
            px(5, 6, 2, 28, '#9aa2b4'); px(3, 31, 6, 3, '#5a6070'); px(1, 5, 10, 1, '#7c8494');
            px(f ? 1 : 9, 3, 2, 2, '#d8dce6'); px(f ? 9 : 1, 7, 2, 2, '#d8dce6'); px(5, 0, 2, 2, f ? '#ff6b6b' : '#a83030'); px(4, 14, 4, 4, '#3a404c'); px(5, 15, 2, 2, '#7dff8a');
        });
        cache.lampPost = two(10, 30, function (px, f) { px(4, 6, 2, 24, '#3a3e4c'); px(2, 28, 6, 2, '#2a2e3a'); px(1, 1, 8, 6, '#5a5e6c'); px(2, 2, 6, 4, f ? '#fff4c0' : '#ffe8a0'); });
        cache.landingPad = [draw(48, 20, function (px) { px(0, 4, 48, 16, '#5a6070'); px(2, 6, 44, 12, '#7c8494'); px(20, 8, 8, 8, '#f2d36b'); px(22, 10, 4, 4, '#7c8494'); px(2, 6, 44, 1, '#9aa2b4'); })];
        cache.signpost = [draw(16, 22, function (px) { px(7, 8, 2, 14, '#6a4a34'); px(1, 1, 14, 8, '#a8603a'); px(1, 1, 14, 1, '#c8784a'); px(3, 4, 10, 1, '#4a2c1a'); })];
        if (FX.props) redrawCampProps(draw, two);
        // Fountains and trees for each civilisation
        function fountain(stone, water) {
            return two(32, 26, function (px, f) {
                px(1, 12, 30, 14, stone[1]); px(1, 12, 30, 2, stone[0]); px(3, 14, 26, 8, water[1]); px(3, 14, 26, 2, water[0]);
                px(14, 2, 4, 12, stone[1]); px(12, 0, 8, 3, stone[0]);
                px(10 + f, 4, 2, 9, water[0]); px(20 - f, 4, 2, 9, water[0]); px(8 + f * 2, 16, 3, 1, '#ffffff'); px(20 - f * 2, 18, 3, 1, '#ffffff');
            });
        }
        cache.fountain_ooli = fountain(['#7ad8b8', '#3a8a6a'], ['#c8fff0', '#5ac8d8']);
        cache.fountain_barnard = fountain(['#a8b8d8', '#5a6888'], ['#e0f0ff', '#7a9ac8']);
        cache.fountain_sirius = fountain(['#fff4d0', '#d8b870'], ['#fff8e0', '#ffc860']);
        cache.fountain_hartley = fountain(['#c8c4b8', '#8a867a'], ['#c8ecff', '#5aa8d8']);
        // Side quests: a gold "?" over people with a job for you, a green tick when it's done
        cache.markerQuest = two(9, 11, function (px, f) {
            px(0, 0, 9, 9, '#1a1c2c'); px(1, 1, 7, 7, f ? '#ffe27a' : '#f2c14e'); px(3, 2, 3, 1, '#1a1c2c'); px(5, 3, 1, 2, '#1a1c2c'); px(4, 4, 1, 1, '#1a1c2c'); px(4, 6, 1, 1, '#1a1c2c'); px(3, 9, 3, 2, '#1a1c2c');
        });
        cache.markerReady = two(9, 11, function (px, f) {
            px(0, 0, 9, 9, '#1a1c2c'); px(1, 1, 7, 7, f ? '#9dff9a' : '#6cd46a'); px(2, 4, 1, 1, '#1a1c2c'); px(3, 5, 1, 1, '#1a1c2c'); px(4, 4, 1, 1, '#1a1c2c'); px(5, 3, 1, 1, '#1a1c2c'); px(6, 2, 1, 1, '#1a1c2c'); px(3, 9, 3, 2, '#1a1c2c');
        });
        // Lost things to find
        cache.questCat = two(14, 11, function (px, f) {
            px(1, 4, 10, 6, '#e8913a'); px(1, 4, 10, 1, '#f8b060'); px(8, 1 + f, 5, 5, '#e8913a'); px(8, 0 + f, 1, 2, '#e8913a'); px(12, 0 + f, 1, 2, '#e8913a');
            px(9, 3 + f, 1, 1, '#1a1c2c'); px(11, 3 + f, 1, 1, '#1a1c2c'); px(0, 2 - f, 1, 4, '#e8913a'); px(3, 6, 4, 1, '#c8701a'); px(2, 9, 2, 2, '#c8701a'); px(8, 9, 2, 2, '#c8701a');
        });
        cache.questGear = two(12, 12, function (px, f) {
            px(3, 0, 6, 12, '#c8ccd4'); px(0, 3, 12, 6, '#c8ccd4'); px(1, 1, 10, 10, '#aab0bc'); px(4, 4, 4, 4, '#5a6070'); px(5, 5, 2, 2, '#1a1c2c'); if (f) { px(2, 2, 2, 1, '#ffffff'); }
        });
        cache.questBread = two(14, 9, function (px, f) { px(1, 2, 12, 7, '#6cb04a'); px(2, 1, 10, 2, '#8ad06a'); px(3, 3, 2, 1, '#4a8a30'); px(8, 4, 2, 1, '#4a8a30'); px(5, 6, 3, 1, '#4a8a30'); if (f) px(10, 1, 1, 1, '#ffffff'); });
        cache.questMusicBox = two(14, 12, function (px, f) {
            px(1, 4, 12, 8, '#7a5a8a'); px(1, 4, 12, 1, '#9a7aaa'); px(0, 1, 14, 4, '#c8dcf8'); px(3, 6, 8, 3, '#e8f0ff'); px(5, 7, 1, 1, '#7a5a8a'); px(8, 7, 1, 1, '#7a5a8a');
            if (f) { px(12, 0, 1, 1, '#ffffff'); px(1, 0, 1, 1, '#ffffff'); }
        });
        cache.questEmber = two(10, 12, function (px, f) {
            px(2, 4, 6, 8, '#ff7a3a'); px(3, 2 - f, 4, 4, '#ffb04a'); px(4, 0, 2, 3 - f, '#fff0a0'); px(3, 7, 1, 1, '#1a1c2c'); px(6, 7, 1, 1, '#1a1c2c'); px(1 + f, 9, 1, 2, '#ff9a3c');
        });
        var tree = cache.tree && cache.tree.variants ? cache.tree.variants[0][0] : (cache.tree || [null])[0];
        cache.tree_ooli = [hueShift(tree, 200, 1.1, 1)];      // coral-red alien trees
        cache.tree_barnard = [colorize(tree, '#0e1830', '#9ab8e0')];
        cache.tree_sirius = [hueShift(tree, 140, 0.8, 1.15)];
        cache.tree_hartley = cache.tree ? [cache.tree[0]] : [tree];
        // Each civilisation's buildings and citizens
        Object.keys(CIV_ART).forEach(function (civ) {
            var A = CIV_ART[civ];
            CITY_BASES.forEach(function (base) { if (cache[base]) cache[civ + '_' + base] = [A.recolor(cache[base][0])]; });
            if (A.citizens) A.citizens.forEach(function (look, i) { if (sheets[look]) sheets[civ + 'Citizen' + i] = sheets[look]; });
            else if (sheets[A.citizen]) A.shifts.forEach(function (deg, i) { sheets[civ + 'Citizen' + i] = deg ? hueShift(sheets[A.citizen], deg, 1, 1) : sheets[A.citizen]; });
        });
    }

    // The office (prologue) and landmarks to discover, drawn in code with the same outline as characters
    function deriveWorldArt() {
        function draw(w, h, fn) {
            var c = document.createElement('canvas'); c.width = w; c.height = h;
            var g = c.getContext('2d');
            fn(function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x, y, ww || 1, hh || 1); });
            return outline(c);
        }
        function two(w, h, fn) { return [draw(w, h, function (px) { fn(px, 0); }), draw(w, h, function (px) { fn(px, 1); })]; }
        var OUT = '#1a1c2c';
        // Desks: a wooden desk with a monitor and keyboard. screen: 'mine' (glowing), 'on' (spreadsheet) or off
        function desk(screen) {
            return two(32, 24, function (px, f) {
                px(1, 10, 30, 7, '#a87a4a'); px(1, 10, 30, 1, '#c8955a'); px(1, 17, 30, 6, '#6a422a'); px(3, 17, 2, 7, '#4a2c1a'); px(27, 17, 2, 7, '#4a2c1a');
                px(10, 0, 13, 9, '#2a2e3a'); px(15, 9, 3, 2, '#2a2e3a');
                var scr = screen === 'mine' ? (f ? '#7ac8ff' : '#5ab0ff') : screen === 'on' ? '#2a5a3a' : '#141824';
                px(11, 1, 11, 7, scr);
                if (screen === 'on') { px(12, 2, 9, 1, '#7dff8a'); px(12, 4, 7, 1, '#7dff8a'); px(12, 6, 8, 1, '#7dff8a'); }
                if (screen === 'mine') { px(12, 2, 6, 1, '#ffffff'); px(12, 4, 8, 1, '#d8f0ff'); px(12, 6, 4, 1, '#d8f0ff'); }
                px(11, 12, 10, 2, '#c8ccd4'); px(24, 11, 4, 4, '#e8e8f0'); px(25, 12, 2, 2, '#6a422a');
            });
        }
        cache.deskMine = desk('mine'); cache.desk = desk(); cache.deskOn = desk('on');
        cache.officeChair = [draw(14, 18, function (px) {
            px(2, 0, 10, 8, '#3a3e4c'); px(2, 0, 10, 1, '#5a5e6c'); px(10, 1, 2, 7, '#2a2e3a');
            px(1, 8, 12, 4, '#4a4e5c'); px(1, 8, 12, 1, '#6a6e7c'); px(6, 12, 2, 3, '#7c8296');
            px(2, 15, 10, 1, '#5a5e6c'); px(1, 16, 2, 2, '#1a1c2c'); px(6, 16, 2, 2, '#1a1c2c'); px(11, 16, 2, 2, '#1a1c2c');
        })];
        cache.coffee = two(16, 26, function (px, f) {
            px(0, 14, 16, 12, '#8a8f9c'); px(0, 14, 16, 2, '#b8bcc8');
            px(3, 1, 10, 13, '#3a3a48'); px(4, 2, 8, 3, '#5a5a6a'); px(5, 7, 6, 4, '#20202a'); px(6, 11, 4, 3, '#f2f2e9');
            px(11, 3, 1, 1, f ? '#ff6b6b' : '#7dff8a');
        });
        cache.printer = [draw(16, 22, function (px) {
            px(2, 12, 12, 10, '#8a8f9c'); px(2, 12, 12, 2, '#b8bcc8');
            px(1, 3, 14, 9, '#d8dce4'); px(1, 3, 14, 2, '#f0f2f6'); px(3, 7, 10, 2, '#3a3a48'); px(4, 1, 8, 3, '#ffffff'); px(12, 5, 1, 1, '#7dff8a');
        })];
        cache.cabinet = [draw(14, 24, function (px) {
            px(0, 0, 14, 24, '#8a94a6'); px(0, 0, 14, 2, '#aab4c4');
            [3, 10, 17].forEach(function (y) { px(1, y, 12, 6, '#7a8496'); px(5, y + 2, 4, 1, '#d8dce4'); });
        })];
        cache.cooler = [draw(12, 26, function (px) {
            px(2, 0, 8, 10, '#8fd8ff'); px(3, 1, 2, 7, '#c8f0ff'); px(1, 10, 10, 16, '#e8ecf2'); px(1, 10, 10, 2, '#c8ccd4'); px(4, 14, 4, 2, '#3fa9f5');
        })];
        cache.plant = [draw(14, 22, function (px) {
            px(3, 14, 8, 8, '#a8603a'); px(3, 14, 8, 2, '#c8784a');
            [[6, 1, 3, 13], [2, 4, 4, 6], [8, 3, 4, 7], [1, 9, 5, 4], [8, 9, 5, 4]].forEach(function (l) { px(l[0], l[1], l[2], l[3], '#4b9d4b'); });
            px(7, 2, 1, 10, '#6cc05a'); px(3, 6, 2, 2, '#6cc05a');
        })];
        cache.window = two(32, 14, function (px, f) {
            px(0, 0, 32, 14, '#d8d0c0'); px(2, 2, 28, 10, '#141c3a'); px(15, 2, 2, 10, '#d8d0c0');
            [[4, 4], [9, 3], [20, 5], [26, 3], [12, 6]].forEach(function (s) { px(s[0], s[1], 1, 1, '#ffffff'); });
            px(23 + f, 4 - f, 1, 1, '#ffe27a');
            for (var x = 2; x < 30; x++) if (x !== 15 && x !== 16) px(x, 9 + (x * 7 % 3), 1, 3 - (x * 7 % 3), (x % 4) ? '#2a2e4a' : '#ffd27a');
        });
        cache.door = [draw(32, 16, function (px) {
            px(2, 4, 28, 12, '#c8b48a'); px(4, 6, 24, 10, '#e8dcc0'); px(10, 0, 12, 5, '#2a8a4a'); px(12, 1, 8, 3, '#7dff8a');
        })];
        cache.clock = [draw(12, 12, function (px) { px(1, 1, 10, 10, '#f2f2e9'); px(5, 3, 1, 4, '#1a1c2c'); px(5, 6, 3, 1, '#1a1c2c'); px(1, 1, 10, 1, '#c8ccd4'); })];
        cache.poster = [draw(12, 14, function (px) { px(0, 0, 12, 14, '#f2d36b'); px(2, 2, 8, 7, '#8fd8ff'); px(4, 4, 4, 3, '#c58b4a'); px(2, 10, 8, 2, '#1a1c2c'); })];
        // The apartment: modern things the CC0 packs don't have, shaded in their style
        var WOOD = ['#c8784a', '#a8603a', '#7a3e26'], STEEL = ['#f4f6fa', '#d8dce6', '#a8aebe', '#7c8296'];
        function nightstand(px) {
            px(1, 10, 14, 14, WOOD[1]); px(1, 10, 14, 2, WOOD[0]); px(13, 12, 2, 12, WOOD[2]);
            px(3, 14, 9, 4, WOOD[2]); px(4, 15, 7, 2, WOOD[1]); px(7, 15, 2, 1, '#ffd27a'); px(2, 22, 2, 2, WOOD[2]); px(12, 22, 2, 2, WOOD[2]);
        }
        function clock(px, shake) {
            var o = shake ? 1 : 0;
            px(4 + o, 2, 2, 2, '#ffd27a'); px(10 + o, 2, 2, 2, '#ffd27a');
            px(4 + o, 3, 8, 7, '#e0453e'); px(4 + o, 3, 8, 1, '#ff8a7a'); px(10 + o, 4, 2, 6, '#a83030');
            px(5 + o, 4, 5, 5, '#f4f2e8'); px(7 + o, 5, 1, 3, '#1a1c2c'); px(7 + o, 7, 2, 1, '#1a1c2c'); px(5 + o, 10, 1, 1, '#1a1c2c'); px(10 + o, 10, 1, 1, '#1a1c2c');
            if (shake) { px(1, 3, 2, 1, '#ffd27a'); px(0, 6, 2, 1, '#ffd27a'); px(14, 3, 2, 1, '#ffd27a'); px(14, 6, 2, 1, '#ffd27a'); }
        }
        cache.alarm = two(16, 24, function (px, f) { nightstand(px); clock(px, f); });
        cache.alarmOff = [draw(16, 24, function (px) { nightstand(px); clock(px, 0); })];
        cache.fridge = [draw(16, 30, function (px) {
            px(1, 0, 14, 30, STEEL[1]); px(1, 0, 14, 1, STEEL[0]); px(2, 1, 2, 28, STEEL[0]); px(12, 1, 3, 29, STEEL[2]);
            px(1, 11, 14, 1, STEEL[3]); px(1, 29, 14, 1, STEEL[3]); px(10, 3, 1, 6, STEEL[3]); px(10, 14, 1, 10, STEEL[3]);
            px(4, 3, 3, 3, '#f2d36b'); px(5, 15, 4, 5, '#f4f2e8'); px(5, 16, 3, 1, '#8a8f9c'); px(5, 18, 2, 1, '#8a8f9c'); px(6, 14, 2, 1, '#e0453e');
        })];
        function counter(px, dirty) {
            px(0, 9, 32, 15, WOOD[1]); px(0, 9, 32, 1, WOOD[0]); px(30, 9, 2, 15, WOOD[2]);
            px(2, 13, 12, 9, WOOD[2]); px(3, 14, 10, 7, WOOD[1]); px(17, 13, 12, 9, WOOD[2]); px(18, 14, 10, 7, WOOD[1]); px(12, 17, 1, 2, '#ffd27a'); px(19, 17, 1, 2, '#ffd27a');
            px(0, 6, 32, 4, '#d8d0c0'); px(0, 6, 32, 1, '#f0e8d8'); px(0, 9, 32, 1, '#a89c88');
            px(4, 6, 14, 3, '#7c8296'); px(5, 7, 12, 2, '#5a6070'); px(10, 0, 2, 7, STEEL[2]); px(10, 0, 5, 2, STEEL[1]); px(14, 1, 1, 2, '#8fd8ff');
            if (dirty) {
                [[5, 2], [8, 3], [12, 1]].forEach(function (d) { px(d[0], d[1], 6, 3, '#f4f2e8'); px(d[0], d[1] + 2, 6, 1, '#c8c0b0'); px(d[0] + 2, d[1] + 1, 2, 1, '#c88a5a'); });
                px(21, 2, 4, 5, '#e8ecf2'); px(26, 3, 4, 4, '#c8784a'); px(26, 3, 4, 1, '#e0a070');
            } else { px(22, 1, 8, 6, STEEL[2]); [23, 25, 27].forEach(function (x) { px(x, 0, 1, 6, '#f4f2e8'); }); }
        }
        cache.sink = [draw(32, 24, function (px) { counter(px, true); })];
        cache.sinkClean = [draw(32, 24, function (px) { counter(px, false); })];
        cache.plantSad = cache.nPlant ? [colorize(cache.nPlant[0], '#2a1a0a', '#d0b070')] : [draw(14, 20, function (px) { px(3, 12, 8, 8, '#a8603a'); px(6, 4, 2, 8, '#8a7a3a'); })];
        if (!cache.nPlant) cache.nPlant = [draw(14, 22, function (px) { px(3, 14, 8, 8, '#a8603a'); px(6, 2, 2, 12, '#4b9d4b'); px(2, 4, 4, 4, '#6cc05a'); px(8, 3, 4, 4, '#6cc05a'); })];
        cache.tv = two(32, 26, function (px, f) {
            px(2, 17, 28, 9, WOOD[1]); px(2, 17, 28, 2, WOOD[0]); px(28, 19, 2, 7, WOOD[2]); px(5, 21, 9, 3, WOOD[2]); px(18, 21, 9, 3, WOOD[2]);
            px(5, 1, 22, 16, '#3a3a48'); px(5, 1, 22, 1, '#5a5a6a'); px(25, 2, 2, 15, '#2a2a36'); px(14, 0, 1, 1, '#7c8296'); px(18, 0, 1, 1, '#7c8296');
            px(7, 3, 16, 11, f ? '#3a6aaa' : '#2f5f9f'); px(7, 3, 16, 1, '#5a8aca');
            px(9, 5, 6, 4, '#e8ecf2'); px(16, 5, 5, 1, '#d8f0ff'); px(16, 7, 5, 1, '#d8f0ff'); px(7, 11, 16, 2, '#e0453e'); px(9, 11, 8, 1, '#ffffff');
            px(24, 4, 1, 1, '#7dff8a'); px(24, 7, 1, 1, '#7c8296');
        });
        cache.sofa = [draw(32, 22, function (px) {
            px(2, 2, 28, 10, '#8a4a5a'); px(2, 2, 28, 2, '#a86a7a'); px(0, 8, 32, 12, '#7a3e4e'); px(0, 8, 4, 12, '#6a3242'); px(28, 8, 4, 12, '#6a3242');
            px(4, 10, 11, 7, '#9a5a6a'); px(17, 10, 11, 7, '#9a5a6a'); px(4, 10, 11, 1, '#b87a8a'); px(17, 10, 11, 1, '#b87a8a'); px(15, 10, 2, 7, '#6a3242');
            px(6, 5, 6, 5, '#f2d36b'); px(6, 5, 6, 1, '#fff0a0'); px(2, 20, 2, 2, '#3a2a20'); px(28, 20, 2, 2, '#3a2a20');
        })];
        cache.fishbowl = two(16, 24, function (px, f) {
            px(3, 13, 10, 11, WOOD[1]); px(3, 13, 10, 2, WOOD[0]); px(11, 15, 2, 9, WOOD[2]);
            px(2, 3, 12, 10, '#a8dcf4'); px(3, 2, 10, 1, '#c8ecff'); px(3, 6, 10, 7, '#5ab0e0'); px(3, 6, 10, 1, '#8fd0f0'); px(3, 11, 10, 2, '#c8a870');
            px(5 + f * 3, 8, 3, 2, '#ff9a3c'); px(f ? 5 : 8, 8, 1, 2, '#ffb060'); px(4, 4, 1, 3, '#ffffff'); px(9, 4 - f, 1, 1, '#ffffff');
        });
        cache.lamp = [draw(12, 30, function (px) { px(2, 26, 8, 4, '#3a3a48'); px(5, 9, 2, 17, '#5a5a6a'); px(1, 1, 10, 8, '#f2e0b0'); px(1, 1, 10, 1, '#fff4d0'); px(9, 2, 2, 7, '#d8c090'); px(3, 9, 6, 1, '#fff4d0'); })];
        cache.letter = two(16, 10, function (px, f) {
            px(3, 0 + f, 10, 6, '#f4f2e8'); px(3, 0 + f, 10, 1, '#ffffff'); px(3, 0 + f, 5, 3, '#e8e4d8'); px(8, 0 + f, 5, 3, '#e8e4d8'); px(7, 2 + f, 2, 2, '#c8403a');
        });
        cache.doormat = [draw(16, 9, function (px) { px(0, 2, 16, 7, '#8a4a3a'); px(1, 3, 14, 5, '#a85a48'); for (var x = 2; x < 15; x += 3) px(x, 4, 1, 3, '#c87a5a'); })];
        cache.windowRain = two(32, 16, function (px, f) {
            px(1, 1, 30, 15, '#e8e0cc'); px(3, 3, 26, 11, '#5a6478'); px(3, 3, 26, 3, '#6a7488');
            px(4, 8, 6, 6, '#3a4050'); px(11, 6, 5, 8, '#454b5c'); px(18, 9, 9, 5, '#3a4050'); px(5, 10, 1, 1, '#ffd27a'); px(20, 11, 1, 1, '#ffd27a'); px(13, 8, 1, 1, '#ffd27a');
            px(15, 3, 2, 11, '#e8e0cc'); px(3, 8, 26, 1, '#e8e0cc');
            for (var i = 0; i < 7; i++) px(4 + i * 4, 3 + ((i * 5 + f * 3) % 9), 1, 2, '#a8b8d8');
            px(0, 0, 32, 2, '#7a3e26'); px(0, 1, 6, 15, '#a83a3a'); px(26, 1, 6, 15, '#a83a3a'); px(0, 1, 2, 15, '#7a2828'); px(30, 1, 2, 15, '#7a2828'); px(4, 1, 1, 14, '#c85050'); px(27, 1, 1, 14, '#c85050');
        });
        // A worn red rug for the flat (the pack's is bright straw)
        if (cache.nRug) cache.rugWorn = [colorize(cache.nRug[0], '#2a1010', '#a85a4a')];
        if (!cache.bedBlue) cache.bedBlue = [draw(16, 32, function (px) { px(0, 0, 16, 32, '#a8603a'); px(1, 2, 14, 8, '#f4f2e8'); px(1, 10, 14, 20, '#5a8ac0'); })];
        cache.calendar = [draw(12, 14, function (px) {
            px(0, 1, 12, 13, '#f4f2e8'); px(0, 1, 12, 4, '#e0453e'); px(2, 0, 1, 3, '#7c8296'); px(9, 0, 1, 3, '#7c8296');
            for (var y = 7; y < 13; y += 2) for (var x = 1; x < 11; x += 2) px(x, y, 1, 1, '#a8aebe');
            px(2, 6, 4, 4, '#e0453e'); px(3, 7, 2, 2, '#f4f2e8');
        })];
        cache.homeDoor = [draw(32, 16, function (px) { px(6, 0, 20, 16, '#6a4a34'); px(8, 2, 16, 14, '#8a5a3a'); px(9, 3, 14, 5, '#7a4a2a'); px(9, 9, 14, 6, '#7a4a2a'); px(20, 8, 2, 2, '#f2d36b'); px(4, 14, 24, 2, '#a8603a'); })];
        cache.calendar = [draw(10, 12, function (px) { px(0, 0, 10, 12, '#f2f2e9'); px(0, 0, 10, 3, '#e05a4f'); px(3, 6, 4, 4, '#e05a4f'); px(4, 7, 2, 2, '#f2f2e9'); })];
        // The station
        cache.ticketMachine = two(16, 26, function (px, f) {
            px(1, 0, 14, 26, '#3a6aa0'); px(1, 0, 14, 3, '#5a8ac0'); px(3, 4, 10, 7, '#1a2a3a'); px(4, 5, 8, 2, f ? '#7dff8a' : '#5ad86a'); px(4, 8, 5, 1, '#7dff8a');
            px(4, 13, 8, 2, '#1a1c2c'); px(5, 18, 6, 3, '#d8dce4');
        });
        cache.bench = [draw(32, 14, function (px) { px(0, 2, 32, 4, '#8a5a3a'); px(0, 2, 32, 1, '#a87a4a'); px(0, 7, 32, 3, '#8a5a3a'); px(2, 10, 2, 4, '#3a3a48'); px(28, 10, 2, 4, '#3a3a48'); })];
        cache.pigeon = two(10, 8, function (px, f) { px(1, 2, 7, 5, '#8a8f9c'); px(6, 0 + f, 3, 3, '#7a7f8c'); px(8, 1 + f, 1, 1, '#1a1c2c'); px(9, 2 + f, 1, 1, '#e0a070'); px(3, 7, 1, 1, '#e0a070'); px(5, 7, 1, 1, '#e0a070'); px(2, 3, 3, 1, '#7ac0a0'); });
        cache.rocketPoster = [draw(12, 16, function (px) { px(0, 0, 12, 16, '#141c3a'); px(5, 3, 2, 8, '#f2f2e9'); px(4, 9, 4, 2, '#e05a4f'); px(5, 11, 2, 3, '#ffd27a'); px(2, 2, 1, 1, '#ffffff'); px(9, 5, 1, 1, '#ffffff'); px(0, 14, 12, 2, '#f2d36b'); })];
        cache.timetable = [draw(28, 12, function (px) { px(0, 0, 28, 12, '#1a1c2c'); [2, 5, 8].forEach(function (y, i) { px(2, y, 14, 1, '#f2d36b'); px(19, y, 6, 1, i === 1 ? '#ff6b6b' : '#7dff8a'); }); })];
        cache.train = two(160, 32, function (px, f) {
            px(0, 4, 160, 24, '#3a6aa0'); px(0, 4, 160, 3, '#5a8ac0'); px(0, 19, 160, 3, '#f2d36b'); px(0, 26, 160, 3, '#2a3a5a');
            for (var x = 6; x < 156; x += 22) { px(x, 9, 14, 7, '#8fd8ff'); px(x + 1, 10, 4, 2, '#d8f0ff'); }
            px(68, 8, 22, 16, '#2a4a7a'); px(69, 9, 9, 14, f ? '#8fd8ff' : '#6fb8df'); px(80, 9, 9, 14, f ? '#8fd8ff' : '#6fb8df');
            for (var w = 8; w < 160; w += 30) { px(w, 27, 8, 5, '#1a1c2c'); px(w + 12, 27, 8, 5, '#1a1c2c'); }
        });
        // Landmarks
        cache.telescope = [draw(16, 24, function (px) {
            px(3, 14, 2, 10, '#5a4a3a'); px(11, 14, 2, 10, '#5a4a3a'); px(7, 14, 2, 10, '#4a3a2a');
            px(5, 3, 4, 13, '#b88a3a'); px(5, 3, 4, 2, '#e0b45a'); px(4, 1, 6, 3, '#8a6a2a'); px(9, 9, 3, 2, '#8a6a2a');
        })];
        cache.satellite = [draw(32, 18, function (px) {
            px(0, 12, 32, 6, '#8a6a4a'); px(2, 10, 28, 3, '#a07a54');
            px(11, 3, 10, 10, '#aab4c4'); px(11, 3, 10, 2, '#d8dce4'); px(15, 0, 2, 4, '#7c8494');
            px(1, 5, 10, 5, '#3a5aa0'); px(21, 5, 10, 5, '#3a5aa0'); px(4, 5, 1, 5, '#8aa8e0'); px(26, 6, 3, 1, '#8aa8e0'); px(23, 8, 4, 1, '#1a1c2c');
        })];
        cache.flag = two(16, 24, function (px, f) {
            px(3, 0, 2, 24, '#c8ccd4'); px(5, 2, 10, 7, '#f2f0e6'); px(5, 4 + f, 10, 1, '#d8d4c8'); px(5, 7, 10, 1, '#d8d4c8'); px(5, 2, 4, 3, '#c8d0e0');
        });
        cache.rover = [draw(32, 20, function (px) {
            px(3, 8, 26, 6, '#aab4c4'); px(3, 8, 26, 2, '#d8dce4'); px(8, 4, 10, 4, '#7c8494'); px(22, 1, 2, 8, '#7c8494'); px(19, 0, 8, 2, '#c8ccd4');
            [2, 13, 24].forEach(function (x) { px(x, 13, 6, 6, '#2a2e3a'); px(x + 2, 15, 2, 2, '#5a6070'); });
        })];
        cache.probe = [draw(32, 16, function (px) {
            px(4, 12, 4, 4, '#5a5040'); px(24, 11, 5, 3, '#5a5040'); px(6, 6, 20, 8, '#c8963a'); px(8, 4, 16, 3, '#e0b45a'); px(10, 3, 6, 2, '#f2d36b');
            px(12, 8, 8, 3, '#8a6020'); px(26, 9, 4, 1, '#7c8494');
        })];
        cache.shack = [draw(32, 28, function (px) {
            px(2, 8, 28, 20, '#7a6a5a'); px(0, 4, 32, 5, '#5a5048'); px(2, 8, 28, 1, '#9a8a7a');
            for (var x = 4; x < 30; x += 5) px(x, 9, 1, 19, '#6a5a4a');
            px(12, 16, 7, 12, '#3a3028'); px(22, 13, 5, 4, '#8fd8ff'); px(25, 22, 3, 6, '#c8ccd4'); px(28, 24, 3, 4, '#b8bcc8');
        })];
        cache.icehole = two(32, 16, function (px, f) {
            px(2, 3, 28, 12, '#e8f6ff'); px(5, 5, 22, 8, '#3a6a8a'); px(8, 6, 16, 6, '#1a3a5a'); px(13 + f * 2, 8, 4, 2, f ? '#7af0ff' : '#5ac8ff');
        });
        cache.monolith = two(12, 30, function (px, f) {
            px(0, 0, 12, 30, '#0a0a10'); px(1, 1, 1, 28, '#3a3a50'); px(10, 0, 1, 30, '#1a1a24'); if (f) px(5, 12, 2, 2, '#5a5a8a');
        });
        cache.terminal = two(16, 22, function (px, f) {
            px(1, 10, 14, 12, '#5a6070'); px(1, 10, 14, 2, '#7c8494'); px(2, 0, 12, 10, '#3a404c'); px(3, 1, 10, 7, '#0a2a1a');
            px(4, 2, 7, 1, '#7dff8a'); px(4, 4, 5, 1, '#7dff8a'); if (f) px(4, 6, 1, 1, '#7dff8a'); px(4, 13, 8, 2, '#2a2e3a');
        });
        cache.wreck = [draw(32, 20, function (px) {
            px(2, 8, 26, 10, '#4a5468'); px(4, 5, 14, 4, '#5a6478'); px(18, 10, 12, 6, '#3a4458'); px(8, 9, 5, 3, '#8fd8ff');
            px(0, 16, 32, 4, '#e8f6ff'); px(4, 6, 6, 1, '#e8f6ff'); px(20, 9, 8, 1, '#e8f6ff');
        })];
        cache.spire = two(14, 34, function (px, f) {
            px(5, 0, 4, 34, '#c8e8ff'); px(3, 10, 8, 24, '#a8d0f0'); px(1, 22, 12, 12, '#88b8e0'); px(6, 2, 1, 30, '#ffffff');
            if (f) { px(2, 6, 1, 1, '#ffffff'); px(11, 14, 1, 1, '#ffffff'); }
        });
        if (cache.crate) cache.crateOpen = [colorize(cache.crate[0], '#2a1a10', '#8a6a4a')];
        if (!cache.chest) { cache.chest = [draw(16, 14, function (px) { px(1, 3, 14, 11, '#a8603a'); px(1, 3, 14, 3, '#c8784a'); px(7, 6, 2, 3, '#ffd27a'); })]; cache.chestOpen = [colorize(cache.chest[0], '#2a1a10', '#8a5a3a')]; }
        if (!cache.crate) { cache.crate = cache.chest; cache.crateOpen = cache.chestOpen; }
        if (!cache.well) cache.well = [draw(28, 24, function (px) { px(2, 8, 24, 16, '#a8a49a'); px(6, 11, 16, 9, '#2a2e3a'); px(2, 0, 2, 10, '#6a4a2a'); px(24, 0, 2, 10, '#6a4a2a'); px(2, 0, 24, 2, '#6a4a2a'); })];
        if (!cache.statue) cache.statue = cache.monolith;
    }

    function build() {
        cache.tree = [fromRows(DEFS.tree), fromRows(shiftRows(DEFS.tree, 9, 1))];
        cache.stump = [fromRows(DEFS.stump)];
        cache.rock = [fromRows(DEFS.rock)];
        cache.rockDone = [fromRows(DEFS.rockDone)];
        cache.crystal = [fromRows(DEFS.crystal), fromRows(DEFS.crystal, { c: 'C', C: 'w' })];
        cache.crystalDone = [fromRows(DEFS.crystalDone)];
        var lun = { c: 'l', C: 'L', v: 'q', P: 'Q' };
        cache.lunarite = [fromRows(DEFS.crystal, lun), fromRows(DEFS.crystal, { c: 'L', C: 'w', v: 'q', P: 'Q' })];
        cache.lunariteDone = [fromRows(DEFS.crystalDone, lun)];
        var minerBase = fromRows(DEFS.miner), bit = fromRows(DEFS.drillBit);
        cache.miner = [stack(minerBase, bit, 6, 14, 18), stack(minerBase, bit, 6, 15, 18)];
        cache.lumber = [fromRows(DEFS.lumber), fromRows(DEFS.lumber, { N: 'm', m: 'N' })];
        cache.gemdrill = [fromRows(DEFS.gemdrill), fromRows(DEFS.gemdrill, { c: 'C', C: 'w' })];
        var labRows = DEFS.lab.slice(); labRows[0] = '.......ee.......';
        cache.lab = [fromRows(DEFS.lab), fromRows(labRows)];
        cache.pad = [fromRows(DEFS.pad)];
        cache.rocket = [fromRows(DEFS.rocket), fromRows(DEFS.rocket, { y: 'u', u: 'y' })];
        cache.lander = [fromRows(DEFS.lander)];
        cache.marker = [fromRows(DEFS.marker)];
        cache.pick = [fromRows(DEFS.pickRaised), fromRows(DEFS.pickDown)];
        cache.bird = [fromRows(DEFS.birdUp), fromRows(DEFS.birdDown)];
        cache.oil = [fromRows(DEFS.oilSeep), fromRows(DEFS.oilSeep, { n: 'N', N: 'w' })];
        cache.oilDone = [fromRows(DEFS.oilSeepDone)];
        cache.solar = [fromRows(DEFS.solar), fromRows(DEFS.solar, { B: 'w' })];
        cache.alert = [fromRows(DEFS.alert)];
        // Without the atlas, upgraded and new machines reuse the closest built-in art
        cache.miner2 = cache.miner; cache.lumber2 = cache.lumber; cache.gemdrill2 = cache.gemdrill; cache.lab2 = cache.lab;
        cache.woodburner = cache.lumber; cache.woodburner2 = cache.lumber; cache.pump = cache.gemdrill; cache.pump2 = cache.gemdrill;
        cache.engine = cache.miner; cache.battery = cache.gemdrill; cache.warehouse = cache.lab; cache.chemplant = cache.lab;
        cache.excavator = cache.excavator2 = cache.miner; cache.methanepump = cache.methanepump2 = cache.gemdrill;
        cache.methanestation = cache.miner; cache.tidrill = cache.tidrill2 = cache.gemdrill; cache.smelter = cache.smelter2 = cache.lumber;
        cache.astminer = cache.astminer2 = cache.miner;
        deriveSpaceNodes();
        deriveOuterArt();
        deriveStarArt();
        deriveWorldArt();
        deriveCityArt();
        ['charcoal', 'oil', 'energy', 'fuel'].forEach(function (r) {
            var key = 'icon' + r.charAt(0).toUpperCase() + r.slice(1);
            icons[r] = fromRows(DEFS[key]).toDataURL();
        });
        var sh = document.createElement('canvas'); sh.width = 14; sh.height = 4;
        var sg = sh.getContext('2d'); sg.fillStyle = 'rgba(10,14,30,.28)';
        [[3, 0, 8], [1, 1, 12], [0, 2, 14], [2, 3, 10]].forEach(function (r) { sg.fillRect(r[0], r[1], r[2], 1); });
        cache.shadow = [sh];
    }

    /* ------------------------------------------------------------------ *
     * Characters: drawn pixel by pixel, then outlined automatically
     * ------------------------------------------------------------------ */
    var LOOKS = {
        player:  { suit: '#e9853a', suitDark: '#b9652a', helmet: '#f1f4f8', helmetShade: '#c8d0dc', visor: '#3fa9f5', shine: '#bfe6ff', pack: '#8a5a3a', legs: '#5a3a2a', boots: '#2a1f1a' },
        diver:      { suit: '#3f8fbf', suitDark: '#2c6a90', helmet: '#9fd8f0', helmetShade: '#6fb0cc', visor: '#1a3a5a', shine: '#e0f6ff', pack: '#2c6a90', legs: '#24506c', boots: '#1a1c2c' },
        professor:  { suit: '#5a3a7a', suitDark: '#40285a', helmet: '#f0c9a0', helmetShade: '#d9a97c', face: true, hat: '#c89ae0', hatDark: '#9a6ab4', pack: '#40285a', legs: '#2a2040', boots: '#1a1c2c' },
        keeper:     { suit: '#7a8278', suitDark: '#5a6058', helmet: '#9aa298', helmetShade: '#7a8278', visor: '#20242a', shine: '#c8d0c4', pack: '#5a6058', legs: '#4a5048', boots: '#1a1c2c' },
        envoy:      { suit: '#5aa04a', suitDark: '#3e7a32', helmet: '#7ac05a', helmetShade: '#5aa04a', visor: '#f4f4d0', shine: '#ffffff', pack: '#3e7a32', legs: '#2e5a26', boots: '#1a1c2c' },
        watcher:    { suit: '#bfe6ff', suitDark: '#8fc6ea', helmet: '#e0f4ff', helmetShade: '#bfe6ff', visor: '#3a5a8a', shine: '#ffffff', pack: '#8fc6ea', legs: '#8fc6ea', boots: '#6fa6ca' },
        ember:      { suit: '#ff7a3a', suitDark: '#d0501a', helmet: '#ffb04a', helmetShade: '#ff7a3a', visor: '#5a1a0a', shine: '#fff0a0', pack: '#d0501a', legs: '#b0400a', boots: '#5a1a0a' },
        nyx: { suit: '#e8e8f0', suitDark: '#b8b8c8', helmet: '#c8c0b8', helmetShade: '#a8a098', visor: '#20142a', shine: '#ff6b6b', pack: '#3a3040', legs: '#2a2430', boots: '#1a1c2c' },
        carnelian: { suit: '#c23b3b', suitDark: '#8e2a2a', helmet: '#c8c0b8', helmetShade: '#a8a098', visor: '#20142a', shine: '#ff6b6b', pack: '#3a3040', legs: '#2a2430', boots: '#1a1c2c' },
        prasnian: { suit: '#d9a441', suitDark: '#a87a2a', helmet: '#c8c0b8', helmetShade: '#a8a098', visor: '#20142a', shine: '#ff6b6b', pack: '#3a3040', legs: '#2a2430', boots: '#1a1c2c' },
        hyacinite: { suit: '#4a3a6a', suitDark: '#32264a', helmet: '#c8c0b8', helmetShade: '#a8a098', visor: '#20142a', shine: '#ff6b6b', pack: '#3a3040', legs: '#2a2430', boots: '#1a1c2c' },
        kitrinos: { suit: '#e0b040', suitDark: '#b08a20', helmet: '#c8c0b8', helmetShade: '#a8a098', visor: '#20142a', shine: '#ff6b6b', pack: '#3a3040', legs: '#2a2430', boots: '#1a1c2c' },
        moviton: { suit: '#7a8290', suitDark: '#5a606c', helmet: '#c8c0b8', helmetShade: '#a8a098', visor: '#20142a', shine: '#ff6b6b', pack: '#3a3040', legs: '#2a2430', boots: '#1a1c2c' },
        overlord: { suit: '#d8d0c8', suitDark: '#a8a098', helmet: '#c8c0b8', helmetShade: '#a8a098', visor: '#20142a', shine: '#ff6b6b', pack: '#3a3040', legs: '#2a2430', boots: '#1a1c2c' },
        busker:     { suit: '#c8783a', suitDark: '#a05a2a', helmet: '#f0c9a0', helmetShade: '#d9a97c', face: true, hat: '#4a3a2a', hatDark: '#2a2018', pack: '#6a4a2a', legs: '#3a3a5a', boots: '#1a1c2c' },
        robot:      { suit: '#8f9a8c', suitDark: '#6b756a', helmet: '#b9c2b5', helmetShade: '#8f9a8c', visor: '#e0454f', shine: '#ffb3b8', pack: '#6b756a', legs: '#5a6159', boots: '#2a2e2a' },
        scientist:  { suit: '#7a5230', suitDark: '#5a3a20', helmet: '#e7b48a', helmetShade: '#c98f63', face: true, hat: '#f2efe6', hatDark: '#c9c4b5', pack: '#5a3a20', legs: '#3a2a20', boots: '#1a1c2c' },
        commander:  { suit: '#d9a441', suitDark: '#a87a2a', helmet: '#8a5a3a', helmetShade: '#6a422a', face: true, hat: '#e0454f', hatDark: '#a83038', pack: '#a87a2a', legs: '#4a3a2a', boots: '#1a1c2c' },
        prospector: { suit: '#c23b3b', suitDark: '#8e2a2a', helmet: '#f0c9a0', helmetShade: '#d9a97c', face: true, hat: '#f2f2f2', hatDark: '#c8c8c8', pack: '#8e2a2a', legs: '#3a2a2a', boots: '#1a1c2c' },
        foreman: { suit: '#3a6ea5', suitDark: '#2c5584', helmet: '#f0c9a0', helmetShade: '#d9a97c', face: true, hat: '#f2c14e', hatDark: '#c8952a', pack: '#2c5584', legs: '#2a3550', boots: '#1a1c2c' }
    };

    function outline(c) {
        var g = c.getContext('2d'), w = c.width, h = c.height;
        var d = g.getImageData(0, 0, w, h), px = d.data, out = new Uint8ClampedArray(px);
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
            var i = (y * w + x) * 4;
            if (px[i + 3]) continue;
            var near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (o) {
                var nx = x + o[0], ny = y + o[1];
                return nx >= 0 && ny >= 0 && nx < w && ny < h && px[(ny * w + nx) * 4 + 3] > 0;
            });
            if (near) { out[i] = 26; out[i + 1] = 28; out[i + 2] = 44; out[i + 3] = 255; }
        }
        d.data.set(out); g.putImageData(d, 0, 0);
        return c;
    }

    /* ------------------------------------------------------------------ *
     * Enrichment (FX.shade): gives flat, black-outlined pack sprites more depth.
     *  - outlines take a dark, cool version of the colour they wrap ("selective
     *    outline"), darkest along the bottom, so shapes stop looking cut out
     *  - a warm rim light on edges that face the light (top and left)
     *  - a cool form shadow on edges that face away (bottom and right)
     *  - a soft top-to-bottom gradient: lit tops, occluded bases
     * ------------------------------------------------------------------ */
    function enrich(src, o) {
        if (!src || !src.width) return src;
        o = o || {};
        var w = src.width, h = src.height;
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d'); g.drawImage(src, 0, 0);
        var id = g.getImageData(0, 0, w, h), d = id.data, s0 = new Uint8ClampedArray(d);
        var rim = o.rim === undefined ? 0.2 : o.rim, grad = o.grad === undefined ? 1 : o.grad;
        function A(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : s0[(y * w + x) * 4 + 3]; }
        function Lu(i) { return s0[i] * 0.299 + s0[i + 1] * 0.587 + s0[i + 2] * 0.114; }
        var kind = new Uint8Array(w * h);   // 0 empty, 1 interior, 2 outline
        var top = h, bot = 0;
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
            var i = (y * w + x) * 4;
            if (s0[i + 3] < 40) continue;
            top = Math.min(top, y); bot = Math.max(bot, y);
            var edge = A(x - 1, y) < 40 || A(x + 1, y) < 40 || A(x, y - 1) < 40 || A(x, y + 1) < 40;
            var dark = Lu(i) < 52;
            // Dark pixels next to an outline are part of it too (two-pixel-thick pack outlines)
            kind[y * w + x] = dark && (edge || o.inner) ? 2 : 1;
        }
        function K(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : kind[y * w + x]; }
        var span = Math.max(1, bot - top);
        for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) {
            var k = kind[y2 * w + x2]; if (!k) continue;
            var j = (y2 * w + x2) * 4, r = s0[j], gg = s0[j + 1], b = s0[j + 2];
            if (k === 2) {
                // Average the interior colours around this outline pixel
                var n = 0, ar = 0, ag = 0, ab = 0;
                for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
                    if (K(x2 + ox, y2 + oy) !== 1) continue;
                    var q = ((y2 + oy) * w + x2 + ox) * 4; ar += s0[q]; ag += s0[q + 1]; ab += s0[q + 2]; n++;
                }
                if (!n) continue;
                ar /= n; ag /= n; ab /= n;
                // Facing down (open below): darkest. Facing up: lightest.
                var f = A(x2, y2 + 1) < 40 ? 0.3 : A(x2, y2 - 1) < 40 ? 0.5 : 0.4;
                d[j] = ar * f * 0.8 + 30 * 0.2; d[j + 1] = ag * f * 0.8 + 20 * 0.2; d[j + 2] = ab * f * 0.8 + 52 * 0.2;
                continue;
            }
            // Vertical light: tops a little warmer and brighter, bases cooler and darker
            var t = (y2 - top) / span, m = 1 + grad * (0.07 - 0.2 * Math.pow(t, 1.6));
            r *= m; gg *= m; b *= m;
            if (t > 0.6) { var cool = grad * (t - 0.6) * 0.18; r = r * (1 - cool) + 40 * cool; gg = gg * (1 - cool) + 34 * cool; b = b * (1 - cool) + 90 * cool; }
            // Rim light on edges facing the light, form shadow on those facing away
            var up = K(x2, y2 - 1) !== 1, left = K(x2 - 1, y2) !== 1, down = K(x2, y2 + 1) !== 1, right = K(x2 + 1, y2) !== 1;
            if ((up || left) && !(down && right)) {
                var a = rim * (up && left ? 1.3 : 1);
                r = r + (255 - r) * a; gg = gg + (246 - gg) * a; b = b + (214 - b) * a * 0.8;
            } else if (down || right) {
                r *= 0.84; gg *= 0.84; b = b * 0.84 + 14;
            }
            d[j] = r; d[j + 1] = gg; d[j + 2] = b;
        }
        g.putImageData(id, 0, 0);
        return c;
    }

    var sheets = {};
    var DIR_COL = { down: 0, up: 1, left: 2, right: 3 };

    function character(lookName, dir, frame) {
        var key = lookName + dir + frame;
        if (cache[key]) return cache[key];
        if (sheets[lookName]) {
            // Pack sheets: 16x16 frames, columns are directions, rows 0-3 the walk cycle.
            // Padded to 16x20 with feet on row 17, matching the code-drawn characters.
            var pc = document.createElement('canvas'); pc.width = 16; pc.height = 20;
            pc.getContext('2d').drawImage(sheets[lookName], DIR_COL[dir] * 16, (frame % 4) * 16, 16, 16, 0, 2, 16, 16);
            // Shaded characters (FX.chars): coloured outlines and a rim light, a gentler gradient
            if (FX.chars) pc = enrich(pc, { rim: 0.24, grad: 0.5 });
            cache[key] = pc;
            return pc;
        }
        var L = LOOKS[lookName] || LOOKS.player;
        var c = document.createElement('canvas'); c.width = 16; c.height = 20;
        var g = c.getContext('2d');
        function px(x, y, col, w, h) { g.fillStyle = col; g.fillRect(x, y, w || 1, h || 1); }
        var lift = (frame === 1 || frame === 3) ? 1 : 0;   // body rises mid-stride
        var side = dir === 'left' || dir === 'right';
        var oy = 2 - lift;

        // Legs (stay planted)
        if (!side) {
            var lUp = frame === 1, rUp = frame === 3;
            px(5, 14, L.legs, 2, lUp ? 2 : 3); px(5, lUp ? 16 : 17, L.boots, 2, 1);
            px(9, 14, L.legs, 2, rUp ? 2 : 3); px(9, rUp ? 16 : 17, L.boots, 2, 1);
        } else {
            var stride = frame === 1 ? 1 : frame === 3 ? -1 : 0;
            px(6 - stride, 14, L.legs, 2, 3); px(6 - stride, 17, L.boots, 2, 1);
            px(8 + stride, 14, L.legs, 2, 3); px(8 + stride, 17, L.boots, 2, 1);
        }

        // Backpack behind the body
        if (dir === 'left') px(11, 7 + oy, L.pack, 2, 4);
        if (dir === 'right') px(3, 7 + oy, L.pack, 2, 4);

        // Body
        px(4, 7 + oy, L.suit, 8, 5);
        px(11, 7 + oy, L.suitDark, 1, 5); px(4, 11 + oy, L.suitDark, 8, 1);
        if (dir === 'down') px(6, 8 + oy, '#f2c14e');
        if (dir === 'up') px(5, 7 + oy, L.pack, 6, 4);

        // Arms
        var swing = frame === 1 ? 1 : frame === 3 ? -1 : 0;
        if (!side) {
            px(3, 7 + oy + swing, L.suitDark, 1, 4);
            px(12, 7 + oy - swing, L.suitDark, 1, 4);
        } else {
            px(dir === 'left' ? 7 - swing : 8 + swing, 8 + oy, L.suitDark, 1, 4);
        }

        // Head / helmet
        var hy = oy - 1;
        px(6, hy, L.helmet, 4, 1); px(5, hy + 1, L.helmet, 6, 1); px(4, hy + 2, L.helmet, 8, 4); px(5, hy + 6, L.helmet, 6, 1);
        px(10, hy + 1, L.helmetShade, 1, 1); px(11, hy + 2, L.helmetShade, 1, 4); px(10, hy + 6, L.helmetShade, 1, 1);

        if (L.face) {
            // Open face with a hard hat
            px(3, hy, L.hat, 10, 1); px(4, hy - 1, L.hat, 8, 1); px(5, hy - 2, L.hat, 6, 1); px(3, hy + 1, L.hatDark, 10, 1);
            if (dir === 'down') { px(6, hy + 3, '#1a1c2c'); px(9, hy + 3, '#1a1c2c'); px(7, hy + 5, '#b5735a', 2, 1); }
            if (dir === 'left') px(5, hy + 3, '#1a1c2c');
            if (dir === 'right') px(10, hy + 3, '#1a1c2c');
        } else {
            if (dir === 'down') { px(5, hy + 2, L.visor, 6, 3); px(6, hy + 2, L.shine, 2, 1); }
            if (dir === 'left') { px(4, hy + 2, L.visor, 4, 3); px(4, hy + 2, L.shine, 1, 1); }
            if (dir === 'right') { px(8, hy + 2, L.visor, 4, 3); px(10, hy + 2, L.shine, 1, 1); }
            if (dir === 'up') { px(9, hy - 2, '#8d95a8', 1, 2); px(9, hy - 3, '#e05a4f'); }
        }

        cache[key] = outline(c);
        return cache[key];
    }

    /* ------------------------------------------------------------------ *
     * Terrain: drawn once per map, with smooth organic edges
     * ------------------------------------------------------------------ */

    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    function hash(x, y, s) {
        var h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0;
        h = (h ^ (h >>> 13)) * 1274126177;
        return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    }
    function vnoise(x, y, s) {
        var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }

    // Broad, stepped colour fields. Stretch the strata on windswept worlds
    // and cut diagonally through the ice so each landscape has its own grain.
    var SURFACES = {
        grass:    ['#39835e','#499964','#60aa63','#76bc65','#95cb69'],
        sand:     ['#ce8b67','#e2aa71','#efbf7b','#f6cf8b','#ffdf9a'],
        dirt:     ['#995d50','#ad7052','#bf8358','#cf9360','#daa76c'],
        regolith: ['#656683','#777e99','#898fa6','#969eb6','#a6afc3'],
        venus:    ['#b45937','#cd7339','#df903d','#eba44a','#ffc569'],
        mars:     ['#863b45','#a94c40','#bd5c43','#d06d48','#db8559'],
        asteroid: ['#443747','#534954','#685a5c','#776965','#85786d'],
        ice:      ['#71accc','#96c8df','#b6dfec','#d4f0f5','#e4faf9'],
        titan:    ['#613743','#77433a','#925238','#a46338','#ba773f'],
        proxima:  ['#633054','#843d58','#9a505b','#b16061','#c97765'],
        barnard:  ['#31356a','#414c80','#515f99','#5e72ac','#6987b4'],
        sirius:   ['#998ebf','#b6abd6','#c7c7e7','#d9dcf2','#eeefff'],
        void:     ['#1d1942','#2c2154','#402762','#542c6d','#71367c']
    };
    Object.keys(SURFACES).forEach(function (k) { SURFACES[k] = SURFACES[k].map(hex); });
    function groundTone(name, x, y) {
        var dune = name === 'venus' || name === 'mars' || name === 'titan' || name === 'sand';
        var ice = name === 'ice' || name === 'sirius';
        var u = ice ? x + 1.7 * y : x, v = dune ? y * 2.5 : y;
        var field = vnoise(u / 37, v / 24, 70) * 0.6 + vnoise(u / 12, v / 8, 71) * 0.3 + vnoise(x / 4, y / 2, 72) * 0.1;
        if (ice && (u % 43 < 1.5 || (x - y + 2048) % 93 < 1) && field < 0.45) return SURFACES[name][4];
        return ramp(SURFACES[name], (field - 0.5) * 1.29 + 0.5);
    }

    var TEXTURES = {
        sand:     { shades: ['#e1c98b', '#dcc283', '#e6d197'], speck: '#cdb276', edge: '#b8955a' },
        grass:    { shades: ['#469746', '#4b9d4b', '#51a450'], speck: '#62b45a', edge: '#2f6b3a' },
        dirt:     { shades: ['#a57648', '#9f7044', '#ab7c4d'], speck: '#8c6038', edge: '#7a5434' },
        regolith: { shades: ['#8c8e98', '#888a94', '#90929c'], speck: '#767882', edge: '#5a5c66' },
        venus:    { shades: ['#c9923f', '#c28a3a', '#d09a46'], speck: '#a8732e', edge: '#7a5020' },
        mars:     { shades: ['#a8553a', '#a04f36', '#b05c40'], speck: '#8a432e', edge: '#5e2a1e' },
        asteroid: { shades: ['#6e665e', '#69615a', '#736b63'], speck: '#58514b', edge: '#3a3530' },
        ice:      { shades: ['#cfe8f4', '#c8e2ef', '#d8eef8'], speck: '#a8cfe2', edge: '#6f9ab4' },
        titan:    { shades: ['#8a5a2e', '#84552b', '#906032'], speck: '#6e4422', edge: '#4a2c14' },
        proxima:  { shades: ['#8a4a4a', '#844646', '#904e4e'], speck: '#6e3838', edge: '#4a2020' },
        barnard:  { shades: ['#4a5a8a', '#465684', '#4e5e90'], speck: '#38446e', edge: '#20284a' },
        sirius:   { shades: ['#d8dcf0', '#d2d6ea', '#dee2f6'], speck: '#b8bcd8', edge: '#7a80a8' },
        void:     { shades: ['#3a2450', '#36224a', '#3e2856'], speck: '#2a1a3a', edge: '#160c22' },
        station:  { shades: ['#7c8494', '#788090', '#80889a'], speck: '#646c7c', edge: '#3a404c' }
    };
    Object.keys(TEXTURES).forEach(function (k) {
        var t = TEXTURES[k]; t.name = k; t.rgb = t.shades.map(hex); t.speckRgb = hex(t.speck); t.edgeRgb = hex(t.edge);
    });

    // Indoors: a floor (carpet, wooden boards or station platform), a wall face along the top,
    // dark wall tops everywhere else, and railway tracks (tile 22) at the station
    var ROOM_STYLES = {
        carpet:   { a: '#4a5470', b: '#46506a', line: '#3e4862', fleck: '#56607c', wall: '#c8c0b0', wallDark: '#8a8270', wallLine: '#b4ac9c' },
        wood:     { a: '#6a4a34', b: '#644630', line: '#4a3424', fleck: '#7a5840', wall: '#7a8a68', wallDark: '#4a5440', wallLine: '#8a9a78', peel: '#a8b096' },
        platform: { a: '#9a9ca4', b: '#94969e', line: '#7c7e86', fleck: '#aaacb4', wall: '#b8a88a', wallDark: '#6a5a44', wallLine: '#c8b89a' }
    };
    var WALLS = {
        // wallpaper: faded green stripes, a dado rail, a darker lower panel and a wooden skirting board
        wallpaper: function (px, x, y, tx) {
            px(x, y, ART, ART, '#7a8a68');
            for (var i = 0; i < ART; i += 4) px(x + i, y + 1, 2, 9, '#727f60');
            if ((tx * 7) % 3 === 0) { px(x + 6, y + 4, 1, 1, '#94a47e'); px(x + 5, y + 5, 3, 1, '#94a47e'); px(x + 6, y + 6, 1, 1, '#94a47e'); }
            px(x, y, ART, 1, '#94a47e');
            px(x, y + 10, ART, 1, '#b8c2a0'); px(x, y + 11, ART, 1, '#4a5440'); px(x, y + 12, ART, 1, '#5e6a50');
            px(x, y + 13, ART, 3, '#6a4a34'); px(x, y + 13, ART, 1, '#8a6a4a');
            if (hash(tx, 1, 6) > 0.7) { px(x + 3, y + 2, 4, 3, '#a8b096'); px(x + 4, y + 5, 2, 1, '#a8b096'); px(x + 3, y + 2, 4, 1, '#c8d0b6'); }
            if (hash(tx, 1, 9) > 0.8) { px(x + 9, y + 1, 3, 6, '#6e7c5c'); px(x + 10, y + 7, 1, 2, '#6e7c5c'); }   // a water stain
        },
        office: function (px, x, y, tx) {
            px(x, y, ART, ART, '#c8c0b0'); px(x, y, ART, 1, '#ddd6c8'); if (tx % 3 === 0) px(x, y + 1, 1, 10, '#b4ac9c');
            px(x, y + 11, ART, 1, '#a8a090'); px(x, y + 12, ART, 4, '#7c7466'); px(x, y + 12, ART, 1, '#9a9282');
        },
        // station: cream tiles with a blue band
        tiles: function (px, x, y) {
            px(x, y, ART, ART, '#e8dcc0');
            for (var i = 0; i < ART; i += 4) { px(x + i, y, 1, 12, '#c8bca0'); }
            px(x, y + 3, ART, 1, '#c8bca0'); px(x, y + 7, ART, 1, '#c8bca0');
            px(x, y + 8, ART, 3, '#3a6aa0'); px(x, y + 8, ART, 1, '#5a8ac0');
            px(x, y + 12, ART, 4, '#6a5a44'); px(x, y + 12, ART, 1, '#8a7a64');
        }
    };
    var PLANKS = ['#7a5236', '#714c32', '#82593b', '#6c4830'];
    function bakeRoom(map) {
        var c = document.createElement('canvas'); c.width = map.W * ART; c.height = map.H * ART;
        var g = c.getContext('2d'), look = map.look, st = ROOM_STYLES[look.floor || 'carpet'], wallFn = WALLS[look.wall || 'office'];
        function px(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
        for (var ty = 0; ty < map.H; ty++) for (var tx = 0; tx < map.W; tx++) {
            var x = tx * ART, y = ty * ART, t = map.tiles[ty][tx];
            if (t === 20) {
                if (FX.terrain && look.floor === 'wood') {
                    // Long boards, offset butt joints, nails and the occasional knot.
                    for (var j = 0; j < ART; j += 8) {
                        var course = (y + j) / 8, offset = (course * 19) % 43;
                        for (var a = 0; a < ART; a++) {
                            var u = x + a + offset, start = u % 43;
                            var tone = hash(Math.floor(u / 43), course, 36);
                            px(x + a, y + j, 1, 8, tone < 0.3 ? '#99634c' : tone < 0.7 ? '#8e5945' : '#805044');
                            px(x + a, y + j, 1, 1, '#563848');
                            px(x + a, y + j + 1, 1, 1, '#b07954');
                            if (start === 0) px(x + a, y + j, 1, 8, '#573745');
                            if (start === 2 || start === 41) px(x + a, y + j + 4, 1, 1, '#61424b');
                            if (start > 6 && start < 28) px(x + a, y + j + (start < 17 ? 4 : 5), 1, 1, '#66384266');
                            if (start > 27 && tone > 0.68) px(x + a, y + j + 3, 1, 1, '#b7805555');
                        }
                    }
                } else if (look.floor === 'wood') {
                    // Floorboards: four planks per tile, each with its own tone, staggered joints and a little grain
                    for (var pr = 0; pr < 4; pr++) {
                        var row = ty * 4 + pr, py = y + pr * 4;
                        px(x, py, ART, 4, PLANKS[Math.floor(hash(tx >> 1, row, 41) * 4)]);
                        px(x, py, ART, 1, '#8c6444'); px(x, py + 3, ART, 1, '#4e3422');
                        var joint = Math.floor(hash(tx, row, 42) * 30);
                        if (joint < ART) { px(x + joint, py, 1, 4, '#4e3422'); px(x + joint + 1, py + 1, 1, 2, '#8c6444'); }
                        if (hash(tx, row, 43) > 0.7) px(x + 2 + Math.floor(hash(tx, row, 44) * 9), py + 2, 4, 1, '#674430');
                    }
                } else {
                    px(x, y, ART, ART, (tx + ty) % 2 ? st.a : st.b);
                    // A little texture: carpet fibres, or worn patches on the platform
                    for (var k = 0; k < 10; k++) {
                        var hx = Math.floor(hash(tx * 16 + k, ty, 7) * ART), hy = Math.floor(hash(tx, ty * 16 + k, 8) * ART);
                        px(x + hx, y + hy, 1, 1, k % 2 ? st.fleck : st.line);
                    }
                    px(x, y, ART, 1, st.line); px(x, y, 1, ART, st.line);
                    px(x + 1, y + 1, ART - 1, 1, st.fleck);
                }
                if (FX.terrain && look.floor === 'carpet') {
                    for (var stripe = 2; stripe < 15; stripe += 3) {
                        if ((tx + ty) % 2) px(x + stripe, y + 1, 1, 15, '#a2b4df14');
                        else px(x + 1, y + stripe, 15, 1, '#1124501c');
                    }
                }
                // The yellow safety line along the platform edge
                if (map.tiles[ty + 1] && map.tiles[ty + 1][tx] === 22) { px(x, y + 12, ART, 2, '#f2d36b'); px(x, y + 14, ART, 2, '#5a5c64'); }
                if (FX.terrain && map.tiles[ty + 1] && map.tiles[ty + 1][tx] === 22) {
                    px(x, y + 8, ART, 4, '#d78c44');
                    for (var stud = 1; stud < ART; stud += 4) {
                        px(x + stud, y + 9, 2, 2, '#945249'); px(x + stud, y + 9, 2, 1, '#ffdf79');
                    }
                    px(x, y + 15, ART, 1, '#262536');
                }
            } else if (t === 22) {
                // Gravel, sleepers and two shiny rails
                px(x, y, ART, ART, '#4a4640'); if (hash(tx, ty, 5) > 0.4) px(x + 3, y + 5, 2, 1, '#6a6458');
                for (var sx = 1; sx < ART; sx += 5) px(x + sx, y + 2, 3, 12, '#5a4030');
                px(x, y + 4, ART, 2, '#b8bcc8'); px(x, y + 11, ART, 2, '#b8bcc8'); px(x, y + 4, ART, 1, '#e0e4ec'); px(x, y + 11, ART, 1, '#e0e4ec');
            } else if (ty === 1 && tx > 0 && tx < map.W - 1) {
                wallFn(px, x, y, tx);
                if (FX.terrain) {
                    px(x, y, ART, 2, '#251d3950');
                    px(x, y + 2, ART, 1, '#fff2c644');
                    px(x, y + 15, ART, 1, '#393046');
                    if (look.wall === 'office') {
                        px(x, y + 10, ART, 2, '#3a5269'); px(x, y + 10, ART, 1, '#428596');
                        px(x, y + 1, 1, 9, '#aca297'); px(x + 1, y + 2, 1, 8, '#f3dbb9');
                    }
                }
            } else {
                // Wall tops: dark, with a lighter lip where they meet the room
                px(x, y, ART, ART, '#2a2e3a');
                var below = map.tiles[ty + 1] && map.tiles[ty + 1][tx];
                if (below === 20 || below === 22) px(x, y + ART - 2, ART, 2, '#454a5a');
                if (map.tiles[ty][tx + 1] === 20) { px(x + ART - 3, y, 3, ART, '#3a3e4c'); px(x + ART - 1, y, 1, ART, '#4a4f60'); }
                if (map.tiles[ty][tx - 1] === 20) { px(x, y, 3, ART, '#3a3e4c'); px(x, y, 1, ART, '#4a4f60'); }
                if (ty === 1 || (ty === 0 && map.tiles[1] && map.tiles[1][tx] !== 21)) px(x, y + ART - 1, ART, 1, '#1e212c');
            }
        }
        if (FX.props && map.id === 'apartment') apartmentFloor(g);
        // Window mullions break up the light falling across the floor.
        if (FX.terrain) {
            (map.props || []).forEach(function (p) {
                if (p.sprite !== 'window' && p.sprite !== 'windowRain') return;
                var rainy = p.sprite === 'windowRain';
                for (var row = 0; row < 48; row++) {
                    if (row === 19 || row === 20) continue;
                    var left = p.x * ART + Math.floor(row / 2);
                    g.globalAlpha = (1 - row / 48) * (rainy ? 0.23 : 0.16);
                    for (var side = 0; side < 2; side++) px(left + 1 + side * ART, 36 + row, 14, 1, rainy ? '#abdaff' : '#ffdca4');
                }
                g.globalAlpha = 1;
            });
            px(ART, 12, c.width - 32, 3, '#41405a');
            px(ART, 12, c.width - 32, 1, '#66617a');
            px(ART, c.height - ART, c.width - 32, 1, '#6a5862');
        }
        // Soft shading where the floor meets the walls
        var W = map.W * ART;
        var gTop = g.createLinearGradient(0, 2 * ART, 0, 2 * ART + 10);
        gTop.addColorStop(0, 'rgba(10,8,20,.45)'); gTop.addColorStop(1, 'rgba(10,8,20,0)');
        g.fillStyle = gTop; g.fillRect(ART, 2 * ART, W - 2 * ART, 10);
        var gl = g.createLinearGradient(ART, 0, ART + 6, 0); gl.addColorStop(0, 'rgba(10,8,20,.35)'); gl.addColorStop(1, 'rgba(10,8,20,0)');
        g.fillStyle = gl; g.fillRect(ART, 2 * ART, 6, (map.H - 3) * ART);
        var gr = g.createLinearGradient(W - ART, 0, W - ART - 6, 0); gr.addColorStop(0, 'rgba(10,8,20,.35)'); gr.addColorStop(1, 'rgba(10,8,20,0)');
        g.fillStyle = gr; g.fillRect(W - ART - 6, 2 * ART, 6, (map.H - 3) * ART);
        return c;
    }

    function bakeTerrain(map) {
        if (map.look && map.look.room) return bakeRoom(map);
        // A narrow scattering rim and a curved transition into night.
        function atmosphere(col, x, y, r) {
            var u = x / r, v = y / r, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            var light = z * 0.46 - u * 0.7 - v * 0.42;
            var gain = light < -0.12 ? 0.29 : light < 0.04 ? 0.5 : light < 0.3 ? 0.78 : light < 0.66 ? 1 : 1.11;
            var rim = z < 0.32 ? 80 : z < 0.46 ? 28 : 0;
            return [col[0] * gain + rim / 3, col[1] * gain + rim * 0.7, col[2] * gain + rim + 19];
        }
        // A star: a bright disc with a soft glow of its own colour
        function paintStar(bx, by, br, color, core) {
            var glowR = br * 0.5 + 12;
            for (var y = Math.max(0, Math.floor(by - br - glowR)); y < Math.min(H, by + br + glowR); y++) for (var x = Math.max(0, Math.floor(bx - br - glowR)); x < Math.min(W, bx + br + glowR); x++) {
                var i = (y * W + x) * 4;
                if (d[i + 3] === 255) continue;
                var dist = Math.hypot(x - bx, y - by);
                if (dist < br) set(x, y, dist > br - 4 ? color : core);
                else if (dist < br + glowR) { var g = 1 - (dist - br) / glowR; set(x, y, color, Math.floor(255 * g * g)); }
            }
        }
        // A planet or the Sun hanging in the sky, painted only where there is no ground
        function paintBody(kind) {
            var bx, by, br, star = null;
            if (typeof kind === 'object') {
                // Another star: { color, core, r, x: left|right, y: top|middle|bottom, twin }
                star = kind; br = kind.r;
                bx = kind.x === 'left' ? br * 0.4 : W - br * 0.4;
                by = kind.y === 'top' ? br * 0.4 : kind.y === 'bottom' ? H - br * 0.4 : H / 2;
                paintStar(bx, by, br, kind.color, kind.core);
                if (kind.twin) paintStar(bx - br * 2.2 * (kind.x === 'left' ? -1 : 1), by - br * 1.1, Math.round(br * 0.28), [255, 240, 220], [255, 255, 255]);
                return;
            }
            if (kind === 'galaxy') {
                // A spiral galaxy filling the sky behind the station
                var gx = W * 0.5, gy = H * 0.5;
                for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
                    var ii = (yy * W + xx) * 4;
                    if (d[ii + 3] === 255) continue;
                    var dx = (xx - gx) / (W * 0.48), dy = (yy - gy) / (H * 0.36), rr = Math.sqrt(dx * dx + dy * dy);
                    if (rr > 1) continue;
                    var arm = Math.cos(2 * Math.atan2(dy, dx) - rr * 9) * 0.5 + 0.5, core = Math.max(0, 1 - rr * 3.2);
                    var a = Math.max(core, arm * (1 - rr) * 0.8) * (0.7 + vnoise(xx / 5, yy / 5, 81) * 0.6);
                    if (a < 0.12) continue;
                    set(xx, yy, core > 0.3 ? [255, 236, 210] : arm > 0.7 ? [200, 170, 255] : [130, 100, 210], Math.min(255, Math.floor(a * 230)));
                }
                return;
            }
            if (kind === 'blackhole') {
                // A black hole with a glowing, tilted accretion disc
                var hx = W * 0.5, hy = Math.round(H * 0.44), hr = 34;
                for (var y4 = 0; y4 < Math.min(H, hy + 90); y4++) for (var x4 = Math.max(0, hx - 160); x4 < Math.min(W, hx + 160); x4++) {
                    var i4 = (y4 * W + x4) * 4;
                    if (d[i4 + 3] === 255) continue;
                    var ddx = x4 - hx, ddy = y4 - hy, dd = Math.sqrt(ddx * ddx + ddy * ddy);
                    var disc = Math.sqrt(ddx * ddx + (ddy * 4.2) * (ddy * 4.2));
                    if (dd < hr) { set(x4, y4, [0, 0, 0]); continue; }
                    if (disc < hr * 4.2 && disc > hr * 1.15) {
                        var t4 = 1 - (disc - hr * 1.15) / (hr * 3.05), sw = Math.sin(Math.atan2(ddy * 4.2, ddx) * 3 + disc / 6) * 0.15;
                        var c4 = t4 + sw > 0.7 ? [255, 240, 200] : t4 + sw > 0.4 ? [255, 160, 80] : [190, 70, 140];
                        set(x4, y4, c4, Math.floor(Math.min(1, t4 + 0.25) * 255)); continue;
                    }
                    if (dd < hr + 4) set(x4, y4, [255, 200, 140], 200);
                }
                return;
            }
            if (kind === 'jupiter') { bx = W - 90; by = 70; br = 56; }
            else { bx = W + 30; by = H / 2; br = 130; }   // the Sun, filling the right-hand sky
            for (var y = Math.max(0, by - br - 40); y < Math.min(H, by + br + 40); y++) for (var x = Math.max(0, bx - br - 40); x < Math.min(W, bx + br + 40); x++) {
                var i = (y * W + x) * 4;
                if (d[i + 3] === 255) continue;
                var dist = Math.hypot(x - bx, y - by), col;
                if (kind === 'jupiter') {
                    if (dist > br + 0.5) continue;
                    var lat = (y - by) / br + (vnoise(x / 10, y / 3, 71) - 0.5) * 0.12;
                    var bandIx = Math.floor((lat + 1) * 7);
                    col = [[214, 170, 120], [240, 214, 170], [190, 120, 80], [246, 230, 200], [200, 140, 90], [236, 206, 160], [180, 110, 70]][((bandIx % 7) + 7) % 7];
                    // The Great Red Spot
                    if (Math.hypot((x - bx - br * 0.3) / 1.6, y - by - br * 0.3) < br * 0.12) col = [200, 80, 60];
                    if (FX.terrain) col = atmosphere(col, x - bx, y - by, br);
                    else if (dist > br - 0.8) col = [26, 28, 44];
                    else if (x - bx + (y - by) * 0.3 > br * 0.4) col = col.map(function (v) { return Math.floor(v * 0.5); });
                    set(x, y, col);
                } else {
                    // The Sun: a white-hot disc with a wide orange glow
                    if (dist < br) col = dist > br - 6 ? [255, 210, 120] : [255, 246, 214];
                    else if (dist < br + 40) { var g = 1 - (dist - br) / 40; col = [255, Math.floor(120 + 80 * g), Math.floor(40 + 60 * g)]; set(x, y, col, Math.floor(255 * g * g)); continue; }
                    else continue;
                    set(x, y, col);
                }
            }
        }
        var W = map.W * ART, H = map.H * ART;
        var c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
        function set(x, y, rgb, a) {
            var i = (y * W + x) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = a === undefined ? 255 : a;
        }
        function texel(tex, x, y) {
            if (FX.terrain && SURFACES[tex.name]) return groundTone(tex.name, x, y);
            if (tex.tiles) {
                var tx = x >> 4, ty = y >> 4, h = hash(tx, ty, 13);
                // Mostly the plain tile, with occasional detailed variants
                var t = tex.tiles[h < 0.86 ? 0 : 1 + Math.floor((h - 0.86) / 0.14 * (tex.tiles.length - 1)) % Math.max(1, tex.tiles.length - 1)] || tex.tiles[0];
                var i = ((y & 15) * 16 + (x & 15)) * 4;
                if (!tex.noise) return [t[i], t[i + 1], t[i + 2]];
                // Large, soft light/dark patches so a single plain tile doesn't look flat
                var m = 0.93 + vnoise(x / 9, y / 9, 17) * 0.12 + (hash(x, y, 18) > 0.985 ? -0.12 : 0);
                return [Math.min(255, t[i] * m), Math.min(255, t[i + 1] * m), Math.min(255, t[i + 2] * m)].map(Math.floor);
            }
            var n = vnoise(x / 7, y / 7, 11) * 0.7 + vnoise(x / 2.5, y / 2.5, 12) * 0.3;
            if (hash(x, y, 5) > 0.988) return tex.speckRgb;
            return tex.rgb[n < 0.4 ? 0 : n < 0.62 ? 1 : 2];
        }
        var look = map.look || {}, space = !!look.ground;
        var layers = space
            ? [{ tex: TEXTURES[look.ground] || TEXTURES.regolith, has: function (t) { return t === 10 || t === 12; } }]
            : [{ tex: TEXTURES.sand,  has: function (t) { return t === 0 || t === 2 || t === 3 || t === 12; } },
               { tex: TEXTURES.grass, has: function (t) { return t === 0 || t === 3 || t === 12; } },
               { tex: TEXTURES.dirt,  has: function (t) { return t === 3; } }];

        var masks = [], richGround = FX.terrain && !space;
        // Each layer's outline comes from a smoothed membership field with a little
        // wobble, so shapes are rounded and organic instead of following tile steps.
        function sm(t) { return t * t * (3 - 2 * t); }
        layers.forEach(function (layer, li) {
            function inL(x, y) {
                x = Math.max(0, Math.min(map.W - 1, x)); y = Math.max(0, Math.min(map.H - 1, y));
                return layer.has(map.tiles[y][x]) ? 1 : 0;
            }
            var mask = masks[li] = new Uint8Array(W * H);
            for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
                var u = (x + 0.5) / ART - 0.5, v = (y + 0.5) / ART - 0.5;
                var tx = Math.floor(u), ty = Math.floor(v), fx = sm(u - tx), fy = sm(v - ty);
                var f = inL(tx, ty) * (1 - fx) * (1 - fy) + inL(tx + 1, ty) * fx * (1 - fy) + inL(tx, ty + 1) * (1 - fx) * fy + inL(tx + 1, ty + 1) * fx * fy;
                f += (vnoise(x / 6, y / 6, 30 + li) - 0.5) * 0.32;
                if (f > 0.5) mask[y * W + x] = 1;
            }
            for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) {
                var id = y2 * W + x2;
                if (mask[id]) {
                    var edge = (x2 > 0 && !mask[id - 1]) || (x2 < W - 1 && !mask[id + 1]) || (y2 > 0 && !mask[id - W]) || (y2 < H - 1 && !mask[id + W]);
                    set(x2, y2, edge && !richGround ? layer.tex.edgeRgb : texel(layer.tex, x2, y2));
                } else if (li === 0 && !space) {
                    // Surf along the beach
                    var near = (x2 > 0 && mask[id - 1]) || (x2 < W - 1 && mask[id + 1]) || (y2 > 0 && mask[id - W]) || (y2 < H - 1 && mask[id + W]);
                    if (near) set(x2, y2, [226, 241, 255], 200);
                }
            }
        });

        if (richGround) shapeGround();
        // Shading where ground layers meet, instead of a dark outline (FX.terrain):
        // grass is a raised layer with a lit top lip and a dark front face that shades
        // the sand below it; dirt paths are sunk into the grass, so their top edge is in shadow.
        function shapeGround() {
            var mS = masks[0], mG = masks[1], mD = masks[2];
            function top(x, y) { if (x < 0 || y < 0 || x >= W || y >= H) return -1; var i = y * W + x; return mD[i] ? 2 : mG[i] ? 1 : mS[i] ? 0 : -1; }
            function mul(x, y, k, tint) {
                var i = (y * W + x) * 4; if (!d[i + 3]) return;
                d[i] = Math.min(255, d[i] * k + (tint ? tint[0] : 0)); d[i + 1] = Math.min(255, d[i + 1] * k + (tint ? tint[1] : 0)); d[i + 2] = Math.min(255, d[i + 2] * k + (tint ? tint[2] : 0));
            }
            var cool = [4, 6, 18], warm = [14, 12, 0];
            for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
                var t = top(x, y);
                if (t < 0) {
                    // Turquoise coastal shelf and broken lines of sea foam.
                    // Leave the animated glints underneath visible through the wash.
                    if (d[(y * W + x) * 4 + 3]) continue;
                    var wave = vnoise(x / 12, y / 4, 502);
                    var reach = 4 + Math.floor(wave * 7);
                    var shallow = top(x - reach, y) >= 0 || top(x + reach, y) >= 0 ||
                        top(x, y - reach) >= 0 || top(x, y + reach) >= 0;
                    if (shallow) set(x, y, wave > 0.74 ? [183, 245, 225] : [45, 197, 185], 168);
                    else set(x, y, wave > 0.66 ? [38, 166, 194] : [27, 117, 173], 174);
                    continue;
                }
                if (t === 2) {
                    if (top(x, y - 1) !== 2) mul(x, y, 0.62, cool);
                    else if (top(x, y - 2) !== 2) mul(x, y, 0.76, cool);
                    else if (top(x, y - 3) !== 2) mul(x, y, 0.9);
                    else if (top(x, y + 1) !== 2) mul(x, y, 1.08, warm);
                } else if (t === 1) {
                    var below = top(x, y + 1);
                    if (below === 0) mul(x, y, 0.66, cool);                // the grass bank's front face
                    else if (top(x, y - 1) === 0) mul(x, y, 1.16, warm);    // lit top lip
                    else if (below === 2) mul(x, y, 0.92);
                } else if (t === 0) {
                    if (top(x, y + 1) < 0 || top(x - 1, y) < 0 || top(x + 1, y) < 0) set(x, y, [241, 167, 107]);
                    else if (top(x, y - 1) === 1) set(x, y, [133, 86, 64]);
                    else if (top(x, y - 2) === 1 && hash(x >> 2, y, 33) < 0.7) set(x, y, [176, 110, 74]);
                    else if (top(x, y - 2) === 1) mul(x, y, 0.86);
                }
            }
            // Half-buried cobbles catch the light along the worn paths.
            for (var stone = 0; stone < W * H / 66; stone++) {
                var ax = Math.floor(hash(stone, 1, 220) * W), ay = Math.floor(hash(stone, 2, 220) * H);
                if (top(ax, ay) !== 2 || top(ax - 2, ay - 2) !== 2 || top(ax + 3, ay + 2) !== 2) continue;
                var w = 2 + Math.floor(hash(stone, 3, 220) * 4);
                for (var sx = 0; sx < w; sx++) {
                    set(ax + sx - 1, ay + 1, [160, 98, 74]);
                    set(ax + sx - 1, ay, [217, 155, 97]);
                    if (sx && sx < w - 1) set(ax + sx - 1, ay - 1, [238, 180, 117]);
                }
            }
            // Grass tufts and a few tiny wildflowers on open grass
            for (var n = 0; n < W * H / 56; n++) {
                var tx = Math.floor(hash(n, 3, 301) * W), ty = Math.floor(hash(n, 4, 301) * H);
                if (tx < 2 || tx >= W - 2 || top(tx, ty) !== 1 || top(tx, ty + 1) !== 1 || top(tx, ty - 3) !== 1) continue;
                var ti = (ty * W + tx) * 4, base = [d[ti], d[ti + 1], d[ti + 2]];
                var dk = [base[0] * 0.72, base[1] * 0.8, base[2] * 0.78 + 10].map(Math.floor), lt = [Math.min(255, base[0] * 1.12 + 18), Math.min(255, base[1] * 1.1 + 14), Math.min(255, base[2] + 6)].map(Math.floor);
                var r = hash(n, 5, 301);
                if (r < 0.92) {
                    // A tuft: a dark root and two or three light blades
                    set(tx, ty, dk); set(tx - 1, ty, dk); set(tx + 1, ty, dk);
                    set(tx - 1, ty - 1, lt); set(tx + 1, ty - 1, lt); if (r > 0.4) set(tx, ty - 2, lt);
                } else {
                    var fc = [[255, 246, 230], [255, 214, 120], [240, 150, 190], [190, 200, 255]][Math.floor(hash(n, 6, 301) * 4)];
                    set(tx, ty, dk); set(tx, ty - 1, fc); set(tx - 1, ty - 1, fc.map(function (v) { return Math.floor(v * 0.8); })); set(tx + 1, ty - 1, fc); set(tx, ty - 2, fc);
                }
            }
        }
        // Small details on open ground
        var decoSprites = space ? [] : (cache.deco || []);
        var decoSpots = [];
        var deco = space || decoSprites.length ? [] : [['#6cc05a', 1, 2], ['#f4d35e', 1, 1], ['#f2f2e9', 1, 1], ['#e88fb0', 1, 1]];
        if (decoSprites.length) for (var dy0 = 1; dy0 < map.H - 1; dy0++) for (var dx0 = 1; dx0 < map.W - 1; dx0++) {
            if (map.tiles[dy0][dx0] === 0 && hash(dx0, dy0, 21) > 0.93) decoSpots.push([dx0, dy0]);
        }
        for (var ty2 = 1; ty2 < map.H - 1; ty2++) for (var tx2 = 1; tx2 < map.W - 1; tx2++) {
            var t2 = map.tiles[ty2][tx2], r = hash(tx2, ty2, 21);
            if (deco.length && t2 === 0 && r > 0.55) {
                var pick = deco[Math.floor(hash(tx2, ty2, 22) * deco.length)], rgb = hex(pick[0]);
                var dx = tx2 * ART + 3 + Math.floor(hash(tx2, ty2, 23) * 10), dy = ty2 * ART + 3 + Math.floor(hash(tx2, ty2, 24) * 10);
                if (pick[2] === 2) { set(dx, dy, rgb); set(dx + 2, dy, rgb); set(dx + 1, dy - 1, rgb); }
                else { set(dx, dy, rgb); if (r > 0.8) set(dx + 3, dy + 2, rgb); }
            }
            if (t2 === 3 && r > 0.6) { var p = hex('#7f5a3a'); set(tx2 * ART + 4 + Math.floor(r * 8), ty2 * ART + 6 + Math.floor(hash(tx2, ty2, 25) * 6), p); }
        }

        // Paving for camps and city streets: slabs in the settlement's colours, with worn edges
        if (map.paving) {
            var pv = map.paving, pa = hex(pv.a), pbc = hex(pv.b), pl = hex(pv.line), pf = hex(pv.fleck);
            for (var ty3 = 0; ty3 < map.H; ty3++) for (var tx3 = 0; tx3 < map.W; tx3++) {
                if (map.tiles[ty3][tx3] !== 12) continue;
                for (var yy4 = 0; yy4 < ART; yy4++) for (var xx4 = 0; xx4 < ART; xx4++) {
                    var X = tx3 * ART + xx4, Y = ty3 * ART + yy4;
                    // Two slabs per tile, offset on alternate rows
                    var half = (yy4 < 8 ? 0 : 1), sx4 = (xx4 + (half ^ (ty3 & 1)) * 8) % 16;
                    var col = (sx4 === 0 || yy4 === 0 || yy4 === 8) ? pl : (((tx3 * 2 + half + ty3) % 3) ? pa : pbc);
                    if (col !== pl && hash(X, Y, 61) > 0.94) col = pf;
                    if ((sx4 === 1 || yy4 === 1 || yy4 === 9) && col !== pl) col = pf;
                    set(X, Y, col);
                }
                // Soften where paving meets bare ground
                [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (dv) {
                    var nt = map.tiles[ty3 + dv[1]] && map.tiles[ty3 + dv[1]][tx3 + dv[0]];
                    if (nt === 12) return;
                    for (var k5 = 0; k5 < ART; k5++) {
                        if (hash(tx3 * 31 + k5, ty3 + dv[0] * 3 + dv[1] * 7, 62) > 0.55) continue;
                        var ex = dv[0] === 0 ? tx3 * ART + k5 : (dv[0] < 0 ? tx3 * ART : tx3 * ART + ART - 1);
                        var ey = dv[1] === 0 ? ty3 * ART + k5 : (dv[1] < 0 ? ty3 * ART : ty3 * ART + ART - 1);
                        set(ex, ey, pl);
                    }
                });
            }
        }

        if (space) {
            // Scattered pebbles and small stones, in shades of the ground they lie on
            if (look.ground !== 'station') for (var pb = 0; pb < W * H / 700; pb++) {
                var bx0 = Math.floor(hash(pb, 7, 91) * W), by0 = Math.floor(hash(pb, 8, 91) * H), bi = (by0 * W + bx0) * 4;
                if (d[bi + 3] !== 255 || map.tiles[Math.floor(by0 / ART)][Math.floor(bx0 / ART)] === 12) continue;
                var base = [d[bi], d[bi + 1], d[bi + 2]], big = hash(pb, 9, 91) > 0.8;
                var dk = base.map(function (v) { return Math.floor(v * 0.62); }), lt = base.map(function (v) { return Math.min(255, Math.floor(v * 1.22 + 10)); });
                var sw0 = big ? 4 : 2, sh0 = big ? 3 : 2;
                for (var oy2 = 0; oy2 < sh0; oy2++) for (var ox2 = 0; ox2 < sw0; ox2++) {
                    var xx2 = bx0 + ox2, yy3 = by0 + oy2;
                    if (xx2 < W && yy3 < H && d[(yy3 * W + xx2) * 4 + 3] === 255) set(xx2, yy3, oy2 === 0 ? lt : dk);
                }
                if (big && by0 + sh0 < H) for (var ox3 = 0; ox3 < sw0; ox3++) { var si = ((by0 + sh0) * W + bx0 + ox3) * 4; if (d[si + 3] === 255) set(bx0 + ox3, by0 + sh0, [d[si] * 0.75, d[si + 1] * 0.75, d[si + 2] * 0.75].map(Math.floor)); }
            }
            // Cliff faces where the ground ends, so each world reads as a raised plateau in space
            var faceDepth = look.ground === 'station' ? 5 : 9, mainTex = layers[0].tex, er = mainTex.edgeRgb;
            for (var fx = 0; fx < W; fx++) for (var fy = 0; fy < H - 1; fy++) {
                // Test the original outline so the face we just drew cannot grow another face.
                if (!masks[0][fy * W + fx] || masks[0][(fy + 1) * W + fx]) continue;
                for (var k2 = 1; k2 <= faceDepth && fy + k2 < H; k2++) {
                    var fi = ((fy + k2) * W + fx) * 4;
                    if (d[fi + 3] === 255) break;
                    var shade = 0.78 - k2 / faceDepth * 0.42 + ((fx + k2 * 3) % 7 === 0 ? -0.08 : 0) + (k2 === 1 ? 0.12 : 0);
                    if (FX.terrain) {
                        var band = hash(fx >> 2, Math.floor(fy / 6), 811);
                        var depth = k2 / faceDepth;
                        shade = (depth < 0.3 ? 1.25 : depth < 0.72 ? 0.87 : 0.46) + band * 0.32;
                        if (look.ground === 'station' && k2 === 3 && fx % 16 < 6) {
                            set(fx, fy + k2, [91, 228, 250]); continue;
                        }
                        set(fx, fy + k2, [er[0] * shade, er[1] * shade + 3, er[2] * shade + 19]); continue;
                    }
                    set(fx, fy + k2, er.map(function (v) { return Math.max(0, Math.min(255, Math.floor(v * shade))); }));
                }
            }
        }

        // Space: craters, stars (or clouds), and Earth hanging in the Moon's sky
        if (space) {
            (map.craters || []).forEach(function (cr) {
                var cx = cr.x * ART, cy = cr.y * ART, rx = cr.r * ART, ry = cr.r * ART * 0.7;
                for (var y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (var x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
                    if (x < 0 || y < 0 || x >= W || y >= H) continue;
                    var i = (y * W + x) * 4; if (!d[i + 3]) continue;
                    var dd = Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2);
                    // Shade whatever ground is there, so craters match any texture
                    var k = 1;
                    if (FX.terrain) {
                        if (dd > 1.35 || !masks[0][i / 4]) continue;
                        dd += (vnoise(x / 5, y / 3, 81) - 0.5) * 0.17;
                        var facing = (x - cx) / rx * 0.48 + (y - cy) / ry;
                        if (dd < 0.5) k = 0.84;
                        else if (dd < 0.92) k = facing < 0 ? 0.59 : 1.1;
                        else if (dd < 1.12) k = facing < 0 ? 1.2 : 0.69;
                        else if (dd < 1.21) k = facing < 0 ? 1.09 : 0.86;
                    } else if (dd < 1) k = (dd > 0.72 && y > cy) ? 0.66 : (dd > 0.72 && y < cy ? 1.14 : 0.82);
                    else if (dd < 1.18 && y < cy) k = 1.1;
                    if (k !== 1) set(x, y, [Math.min(255, d[i] * k), Math.min(255, d[i + 1] * k), Math.min(255, d[i + 2] * k)].map(Math.floor));
                }
            });
            if (look.stars) for (var s = 0; s < W * H / 60; s++) {
                var sx2 = Math.floor(hash(s, 1, 31) * W), sy2 = Math.floor(hash(s, 2, 31) * H);
                if (FX.terrain && hash(s, 5, 31) > 0.988 && sx2 > 2 && sx2 < W - 3 && sy2 > 2 && sy2 < H - 3) {
                    for (var ray = -2; ray <= 2; ray++) {
                        var opacity = 255 - Math.abs(ray) * 94;
                        if (!d[((sy2 + ray) * W + sx2) * 4 + 3]) set(sx2, sy2 + ray, [184, 219, 255], opacity);
                        if (!d[(sy2 * W + sx2 + ray) * 4 + 3]) set(sx2 + ray, sy2, [224, 204, 255], opacity);
                    }
                }
                if (!d[(sy2 * W + sx2) * 4 + 3]) set(sx2, sy2, hash(s, 3, 31) > 0.8 ? [255, 236, 200] : [220, 228, 255], 120 + Math.floor(hash(s, 4, 31) * 135));
            } else if (look.body !== 'sun') {
                var cl = look.clouds || [[214, 150, 80], [255, 214, 140]];
                for (var cy2 = 0; cy2 < H; cy2++) for (var cx2 = 0; cx2 < W; cx2++) {
                    // Thick, banded clouds instead of stars
                    if (d[(cy2 * W + cx2) * 4 + 3]) continue;
                    var band = vnoise(cx2 / 28, cy2 / 6, 61) * 0.7 + vnoise(cx2 / 9, cy2 / 3, 62) * 0.3;
                    if (band > 0.55) set(cx2, cy2, band > 0.68 ? cl[1] : cl[0], Math.floor((band - 0.55) * 500));
                }
            }
            if (look.body) paintBody(look.body);
            // Station decks get plating seams and rivets
            if (look.ground === 'station') for (var py = 0; py < H; py++) for (var pxx = 0; pxx < W; pxx++) {
                var ii = (py * W + pxx) * 4;
                if (d[ii + 3] !== 255 || map.tiles[Math.floor(py / ART)][Math.floor(pxx / ART)] !== 10) continue;
                var mx = pxx % 32, my = py % 32, k2 = 1;
                if (mx === 0 || my === 0) k2 = 0.72; else if (mx === 1 || my === 1) k2 = 1.12;
                else if ((mx === 4 || mx === 28) && (my === 4 || my === 28)) k2 = 1.25;
                if (k2 !== 1) set(pxx, py, [d[ii] * k2, d[ii + 1] * k2, d[ii + 2] * k2].map(function (v) { return Math.min(255, Math.floor(v)); }));
            }
            var ex = W - 46, ey = H - 46, er = look.earth ? 22 : -1;
            for (var y3 = ey - er - 1; y3 <= ey + er + 1; y3++) for (var x3 = ex - er - 1; x3 <= ex + er + 1; x3++) {
                if (x3 < 0 || y3 < 0 || x3 >= W || y3 >= H || d[(y3 * W + x3) * 4 + 3] === 255) continue;
                var dist = Math.sqrt(Math.pow(x3 - ex, 2) + Math.pow(y3 - ey, 2));
                if (dist > er + 0.5) continue;
                var land = vnoise(x3 / 6, y3 / 6, 44) > 0.56, cloud = vnoise(x3 / 4 + 9, y3 / 3, 45) > 0.68;
                var col = cloud ? [236, 244, 255] : land ? [74, 158, 84] : [47, 111, 174];
                if (FX.terrain) col = atmosphere(col, x3 - ex, y3 - ey, er);
                else if (dist > er - 0.6) col = [26, 28, 44];
                else if (x3 - ex + (y3 - ey) * 0.3 > er * 0.35) col = col.map(function (v) { return Math.floor(v * 0.45); });
                set(x3, y3, col);
            }
        }

        g.putImageData(img, 0, 0);
        decoSpots.forEach(function (sp) {
            var h = hash(sp[0], sp[1], 22), spr = decoSprites[h < 0.75 ? 2 + Math.floor(h / 0.375) % 2 : Math.floor((h - 0.75) * 8) % 2] || decoSprites[0];
            g.drawImage(spr, sp[0] * ART, sp[1] * ART);
        });
        return c;
    }

    /* ------------------------------------------------------------------ *
     * Atlas (CC0 packs) overrides
     * ------------------------------------------------------------------ */
    var icons = {}, portraits = {};

    function applyAtlas(img, frames) {
        function crop(name) {
            var f = frames[name]; if (!f) return null;
            var c = document.createElement('canvas'); c.width = f[2]; c.height = f[3];
            c.getContext('2d').drawImage(img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
            return c;
        }
        function copy(src) { var c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); return c; }
        // Tree sway: canopy shifted a pixel, trunk left in place
        function sway(src) {
            var c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
            var g = c.getContext('2d'), cut = Math.floor(src.height * 0.6);
            g.drawImage(src, 0, cut, src.width, src.height - cut, 0, cut, src.width, src.height - cut);
            g.drawImage(src, 0, 0, src.width, cut, 1, 0, src.width, cut);
            return c;
        }
        function sparkle(src) {
            var c = copy(src), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data;
            // Put a glint on the brightest pixels
            for (var y = 1; y < c.height - 1; y++) for (var x = 1; x < c.width - 1; x++) {
                var i = (y * c.width + x) * 4;
                if (d[i + 3] && d[i] + d[i + 1] + d[i + 2] > 600 && hash(x, y, 77) > 0.5) { g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1); }
            }
            return c;
        }
        function moonTint(src) {
            var c = copy(src), g = c.getContext('2d'), id = g.getImageData(0, 0, c.width, c.height), d = id.data;
            for (var i = 0; i < d.length; i += 4) {
                if (!d[i + 3]) continue;
                var l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11);
                d[i] = Math.min(255, l * 0.85 + 40); d[i + 1] = Math.min(255, l * 0.92 + 48); d[i + 2] = Math.min(255, l + 70);
            }
            g.putImageData(id, 0, 0);
            return c;
        }
        // Machines get a small blinking status light
        function blink(src, x, y, col) {
            var c = copy(src), g = c.getContext('2d');
            g.fillStyle = col; g.fillRect(x, y, 2, 2);
            return c;
        }
        function rot90(src) {
            var c = document.createElement('canvas'); c.width = src.height; c.height = src.width;
            var g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(src, 0, 0);
            return c;
        }
        function tiles(prefix) {
            var out = [];
            for (var k = 0; frames[prefix + '_' + k]; k++) {
                var t = crop(prefix + '_' + k);
                out.push(t.getContext('2d').getImageData(0, 0, 16, 16).data);
            }
            return out;
        }
        function edgeOf(tileData, factor) {
            var r = 0, g2 = 0, b = 0;
            for (var i = 0; i < tileData.length; i += 4) { r += tileData[i]; g2 += tileData[i + 1]; b += tileData[i + 2]; }
            var n = tileData.length / 4;
            return [Math.floor(r / n * factor), Math.floor(g2 / n * factor), Math.floor(b / n * factor)];
        }

        var trees = [0, 1, 2].map(function (k) { var t = crop('tree_' + k); return [t, sway(t)]; });
        cache.tree = trees[0]; cache.tree.variants = trees;
        cache.stump = [crop('stump')];
        cache.rock = [crop('ore')];
        cache.rockDone = [crop('rubble')];
        var cr = crop('crystal');
        cache.crystal = [cr, sparkle(cr)];
        cache.crystalDone = [crop('pebbles')];
        var lun = moonTint(cr);
        cache.lunarite = [lun, sparkle(lun)];
        cache.lunariteDone = [moonTint(crop('pebbles'))];
        // Machines: each gets a second frame with a small blinking status light
        var LIGHTS = {
            miner: [22, 4, '#7dff8a'], miner2: [22, 4, '#8fe6ff'], lumber: [24, 6, '#ffd27a'], lumber2: [24, 6, '#8fe6ff'],
            gemdrill: [6, 14, '#8fe6ff'], gemdrill2: [6, 14, '#b49cff'], lab: [18, 50, '#ff6b6b'], lab2: [18, 50, '#8fe6ff'],
            woodburner: [14, 6, '#ff9a3c'], woodburner2: [14, 6, '#ffd27a'], pump: [7, 4, '#7dff8a'], pump2: [7, 4, '#8fe6ff'],
            engine: [40, 6, '#ffd27a'], battery: [7, 6, '#7dff8a'], warehouse: [40, 8, '#7dff8a'], chemplant: [40, 8, '#ff6b6b'],
            excavator: [22, 4, '#8fe6ff'], excavator2: [22, 6, '#7dff8a'], methanepump: [7, 4, '#ffd27a'], methanepump2: [7, 4, '#ffd27a'],
            methanestation: [40, 6, '#ffd27a'], tidrill: [6, 14, '#c39cff'], tidrill2: [18, 50, '#c39cff'], smelter: [40, 6, '#ff8f7a'],
            smelter2: [40, 6, '#ff8f7a'], astminer: [40, 6, '#ffcf4a'], astminer2: [40, 6, '#ffcf4a'],
            skimmer: [7, 4, '#8fe6ff'], skimmer2: [7, 4, '#8fe6ff'], heliumcollector: [7, 4, '#ffb8e8'],
            wonder_precious: [30, 6, '#ffd27a'], wonder_energy: [30, 6, '#7dff8a'], wonder_tech: [30, 6, '#8fe6ff']
        };
        Object.keys(LIGHTS).forEach(function (name) {
            var img = crop(name); if (!img) return;
            var L = LIGHTS[name];
            cache[name] = [img, blink(img, L[0], L[1], L[2])];
        });
        var miner = cache.miner[0], lumber = cache.lumber[0], drill = cache.gemdrill[0], lab = cache.lab[0];
        cache.pad = [crop('pad')];
        cache.shadow = [crop('shadow')];
        var pick = crop('pickaxe');
        cache.pick = [pick, rot90(pick)];
        cache.water = [crop('water_0'), crop('water_1')];
        cache.deco = [0, 1, 2, 3].map(function (k) { return crop('deco_' + k); }).filter(Boolean);
        // Match the ground decorations to the deeper grass
        if (FX.terrain) cache.deco = cache.deco.map(function (c) {
            var g = c.getContext('2d'), id = g.getImageData(0, 0, c.width, c.height), d = id.data;
            for (var i = 0; i < d.length; i += 4) if (d[i + 3] && d[i + 1] > d[i] && d[i + 1] > d[i + 2]) { d[i] *= 0.8; d[i + 1] *= 0.94; d[i + 2] = Math.min(255, d[i + 2] + 12); }
            g.putImageData(id, 0, 0); return c;
        });
        sheets.player = crop('player'); sheets.foreman = crop('foreman');
        portraits.foreman = crop('portrait');
        ['robot', 'scientist', 'commander', 'prospector', 'diver', 'professor', 'keeper', 'envoy', 'watcher', 'ember', 'nyx', 'carnelian', 'prasnian', 'hyacinite', 'kitrinos', 'moviton', 'overlord', 'busker', 'villager1', 'villager2', 'villager3', 'villager4', 'villager5', 'elder', 'child'].forEach(function (look) {
            var sh = crop(look); if (sh) sheets[look] = sh;
            var face = crop('portrait_' + look); if (face) portraits[look] = face;
        });
        ['metal', 'wood', 'gem', 'science', 'lunarite', 'methane', 'titanium', 'silicon', 'gold', 'silver', 'ice'].forEach(function (r) { var c = crop('icon_' + r); if (c) icons[r] = c.toDataURL(); });
        var gemIcon = crop('icon_gem'), rockIcon = crop('icon_meteorite');
        if (gemIcon) {
            icons.hydrogen = colorize(gemIcon, '#103a50', '#c8f4ff').toDataURL();
            icons.helium = colorize(gemIcon, '#4a1040', '#ffd0f0').toDataURL();
            icons.plasma = colorize(gemIcon, '#601800', '#ffd080').toDataURL();
            icons.antimatter = colorize(gemIcon, '#4a0838', '#ffc8f0').toDataURL();
            icons.exotic = colorize(gemIcon, '#063a2a', '#b8ffea').toDataURL();
        }
        if (rockIcon) icons.meteorite = colorize(rockIcon, '#1e1030', '#d0b0ff').toDataURL();
        cache.dysonPlate = crop('dyson');
        CITY_BASES.concat(['tent', 'tent2', 'tentTorn', 'campfire']).forEach(function (k) { var c = crop(k); if (c) cache[k] = [c]; });
        ['chest', 'chestOpen', 'crate', 'well', 'statue', 'bedBlue', 'bedRed', 'nPlant', 'nDrawers', 'nBookshelf', 'nShelf', 'nDresser', 'nBookcase',
            'nChair', 'nNightstand', 'nTable', 'nCurtains', 'nVase', 'nPictureSmall', 'nPicture', 'nKettle', 'nRadiator', 'nDoor', 'nRug', 'nLongTable'
        ].forEach(function (k) { var c = crop(k); if (c) cache[k] = [c]; });
        portraits.player = crop('portrait_player');
        deriveSpaceNodes();
        deriveOuterArt();
        deriveStarArt();
        deriveWorldArt();
        deriveCityArt();

        var grassTiles = tiles('grass'), sandTiles = tiles('sand'), dirtTiles = tiles('dirt'), moonTiles = tiles('moon');
        if (grassTiles.length) { TEXTURES.grass.tiles = grassTiles; TEXTURES.grass.edgeRgb = edgeOf(grassTiles[0], 0.62); }
        if (sandTiles.length) { TEXTURES.sand.tiles = sandTiles; TEXTURES.sand.edgeRgb = edgeOf(sandTiles[0], 0.78); }
        if (dirtTiles.length) { TEXTURES.dirt.tiles = dirtTiles; TEXTURES.dirt.edgeRgb = edgeOf(dirtTiles[0], 0.62); }
        if (moonTiles.length) { TEXTURES.regolith.tiles = moonTiles; TEXTURES.regolith.noise = true; TEXTURES.regolith.edgeRgb = edgeOf(moonTiles[0], 0.6); }
        // Venus, Mars and the asteroids reuse the Moon's ground, recoloured
        function recolour(tilesData, lo, hi) {
            var a = hex(lo), b = hex(hi);
            return tilesData.map(function (t) {
                var out = new Uint8ClampedArray(t.length);
                for (var i = 0; i < t.length; i += 4) {
                    var l = Math.min(1, (t[i] * 0.3 + t[i + 1] * 0.59 + t[i + 2] * 0.11) / 200);
                    out[i] = a[0] + (b[0] - a[0]) * l; out[i + 1] = a[1] + (b[1] - a[1]) * l; out[i + 2] = a[2] + (b[2] - a[2]) * l; out[i + 3] = 255;
                }
                return out;
            });
        }
        if (moonTiles.length) {
            TEXTURES.venus.tiles = recolour(moonTiles, '#5a3410', '#f2c060'); TEXTURES.venus.noise = true; TEXTURES.venus.edgeRgb = edgeOf(TEXTURES.venus.tiles[0], 0.6);
            TEXTURES.asteroid.tiles = recolour(moonTiles, '#1e1a18', '#a89c90'); TEXTURES.asteroid.noise = true; TEXTURES.asteroid.edgeRgb = edgeOf(TEXTURES.asteroid.tiles[0], 0.55);
        }
        if (moonTiles.length) {
            TEXTURES.ice.tiles = recolour(moonTiles, '#5a88a4', '#f4fcff'); TEXTURES.ice.noise = true; TEXTURES.ice.edgeRgb = edgeOf(TEXTURES.ice.tiles[0], 0.6);
            TEXTURES.titan.tiles = recolour(moonTiles, '#2e180a', '#b07840'); TEXTURES.titan.noise = true; TEXTURES.titan.edgeRgb = edgeOf(TEXTURES.titan.tiles[0], 0.55);
            [['void', '#120820', '#8a62b8'], ['proxima', '#2a0c14', '#c8706a'], ['barnard', '#0a1028', '#7888c0'], ['sirius', '#4a4e68', '#f6f8ff']].forEach(function (t) {
                var T = TEXTURES[t[0]]; T.tiles = recolour(moonTiles, t[1], t[2]); T.noise = true; T.edgeRgb = edgeOf(T.tiles[0], 0.55);
            });
        }
        var stationTiles = tiles('station');
        if (stationTiles.length) { TEXTURES.station.tiles = stationTiles; TEXTURES.station.noise = true; TEXTURES.station.edgeRgb = [40, 44, 54]; }
        if (moonTiles.length) { TEXTURES.mars.tiles = recolour(moonTiles, '#3e140c', '#d8784e'); TEXTURES.mars.noise = true; TEXTURES.mars.edgeRgb = edgeOf(TEXTURES.mars.tiles[0], 0.55); }
        if (FX.shade) enrichAll();
        if (FX.props) {
            upgradeIndustry(cache);
            upgradeHome(cache);
            upgradeOffice(cache);
            upgradeField(cache, icons);
            upgradePlaces(cache);
        }
    }

    // Run every world sprite through enrich() once (shared frame lists are only done once)
    var NO_ENRICH = /^(shadow|water|deco|pick|marker|alert|bird|rug|nRug|doormat|pad|landingPad|dysonPlate|window|poster|rocketPoster|calendar|clock|timetable|nPicture|nCurtains|starship|icon)/;
    function enrichAll() {
        var done = typeof Map !== 'undefined' ? new Map() : null;
        Object.keys(cache).forEach(function (name) {
            var list = cache[name];
            if (!Array.isArray(list) || NO_ENRICH.test(name)) return;
            var fix = function (arr) {
                for (var k = 0; k < arr.length; k++) {
                    var f = arr[k];
                    if (!f || !f.getContext) continue;
                    if (done && done.has(f)) { arr[k] = done.get(f); continue; }
                    var e = enrich(f);
                    if (done) { done.set(f, e); done.set(e, e); }
                    arr[k] = e;
                }
            };
            fix(list);
            if (list.variants) list.variants.forEach(fix);
        });
    }

    var ready = false, waiting = [];
    function finish() {
        if (FX.chars) upgradePeople(cache, portraits);
        ready = true;
        waiting.forEach(function (cb) { cb(); });
        waiting = [];
    }
    build();
    if (typeof ATLAS !== 'undefined' && ATLAS && ATLAS.image) {
        var atlasImg = new Image();
        atlasImg.onload = function () {
            try { applyAtlas(atlasImg, ATLAS.frames); } catch (e) { console.warn('Atlas failed, using built-in art', e); }
            finish();
        };
        atlasImg.onerror = function () { console.warn('Atlas image failed to load, using built-in art'); finish(); };
        atlasImg.src = ATLAS.image;
    } else {
        finish();
    }

    return {
        ART: ART,
        PAL: PAL,
        ready: function (cb) { if (ready) cb(); else waiting.push(cb); },
        // seed picks a variant when a sprite has several (e.g. tree types)
        get: function (name, frame, seed) {
            var f = cache[name]; if (!f) return null;
            if (f.variants && seed !== undefined) f = f.variants[Math.abs(seed) % f.variants.length];
            return f[(frame || 0) % f.length];
        },
        frames: function (name) { return cache[name] ? cache[name].length : 0; },
        icon: function (resource) { return icons[resource] || null; },
        portrait: function (look) { return portraits[look || 'foreman'] || null; },
        character: character,
        bakeTerrain: bakeTerrain,
        fx: FX
    };
}());
