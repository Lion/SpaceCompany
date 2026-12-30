/*
 * The picture library. Every sprite in the game is a name with a painting
 * function behind it; it's painted the first time it's needed, at the exact
 * size of the screen, and kept.
 *
 *   Painted.def(name, w, h, paint, opts)   register one (sizes in art units, 16 to a tile)
 *       paint(p, frame, variant, sprite)   p is a brush, see paint.js
 *       opts: frames, variants, x, y (the point that stands on the ground),
 *             sh: [dx, dy, rx, ry] its soft shadow, or null for none
 *             like: anything else is copied on to the sprite
 *   Painted.make(prefix, fn)               families: fn(rest of the name) returns [w, h, paint, opts]
 *   Painted.get(name, frame, seed)         a painted sprite { c, w, h, x, y, sh, ... }
 *
 * A painting can also set, on the sprite:
 *   sprite.lit = fn(p)      what glows after dark (windows, lamps), painted separately
 *   sprite.glow = [[x, y, radius, colour, strength], ...]   the light it throws
 *   sprite.smoke = [[x, y, colour], ...]                    where smoke comes out while it's working
 */
var Painted = (function () {
    'use strict';

    var P = Paint, defs = {}, families = [], cache = {}, missing = {};

    function find(name) {
        if (defs[name]) return defs[name];
        for (var i = 0; i < families.length; i++) if (name.indexOf(families[i][0]) === 0) {
            var d = families[i][1](name.slice(families[i][0].length));
            if (d) return (defs[name] = { w: d[0], h: d[1], paint: d[2], o: d[3] || {} });
        }
        return null;
    }
    function shadowFor(d, sp) { return d.o.sh === undefined ? [0, 0, Math.min(sp.w * 0.46, 26), Math.min(6, sp.w * 0.16 + 1)] : d.o.sh; }

    var api = {
        ART: 16,
        def: function (name, w, h, paint, o) { defs[name] = { w: w, h: h, paint: paint, o: o || {} }; },
        make: function (prefix, fn) { families.push([prefix, fn]); families.sort(function (a, b) { return b[0].length - a[0].length; }); },
        has: function (name) { return !!defs[name] || (name.indexOf('@') < 0 && !!find(name)); },
        frames: function (name) { var d = find(name); return d ? d.o.frames || 1 : 0; },
        names: function () { return Object.keys(defs); },
        get: function (name, frame, seed) {
            var d = find(name);
            if (!d) { if (!missing[name]) { missing[name] = true; if (typeof console !== 'undefined') console.warn('No art called ' + name); } return null; }
            var f = Math.floor(frame || 0) % (d.o.frames || 1), v = d.o.variants ? Math.abs(Math.floor(seed || 0)) % d.o.variants : 0, key = name + '|' + f + '|' + v;
            if (cache[key]) return cache[key];
            var sp = P.sprite(d.w, d.h, function (p, sp) { sp.name = name; d.paint(p, f, v, sp); }, { x: d.o.x, y: d.o.y, seed: P.seedOf(name) + v * 977, tooth: d.o.tooth });
            for (var k in d.o) if (sp[k] === undefined && !/^(frames|variants|sh)$/.test(k)) sp[k] = d.o[k];
            sp.sh = sp.sh || shadowFor(d, sp);
            return (cache[key] = sp);
        },
        // The parts of a sprite that shine after dark
        litOf: function (sp) {
            if (!sp.lit) return null;
            if (!sp._lit) sp._lit = P.sprite(sp.w, sp.h, sp.lit, { x: sp.x, y: sp.y, seed: 3, tooth: 0.08 });
            return sp._lit;
        },
        // Called when the screen's resolution changes: everything is repainted as it's needed
        scale: function (R) { if (P.R === R) return; P.R = R; cache = {}; api.people = {}; },
        people: {},
        // look: who; dir: which way they face; pose: 'idle' (1 = blink), 'walk' (8 frames) or 'act' (4)
        character: function (look, dir, pose, frame) {
            var key = look + '|' + (dir || 'down') + '|' + (pose || 'idle') + '|' + (frame || 0);
            return api.people[key] || (api.people[key] = People.sprite(look, dir || 'down', pose || 'idle', frame || 0));
        },
        portrait: function (look, size, mouth) { return People.portrait(look, size, mouth); },
        icon: function (resource) { return Icons.url(resource); },
        // The lettering on signs is painted too, so give the typeface a moment to arrive
        ready: function (cb) {
            var gone = false, go = function () { if (!gone) { gone = true; cb(); } };
            if (!document.fonts || !document.fonts.load) { go(); return; }
            Promise.all([document.fonts.load('700 12px Grandstander', 'MO'), document.fonts.load('600 12px Nunito')]).then(go, go); setTimeout(go, 1200);
        }
    };
    return api;
}());
