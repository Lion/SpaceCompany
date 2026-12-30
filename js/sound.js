/*
 * Sound: the sea, the harbour, the village, the weather and your own feet. Every sound is made here from noise
 * and a few tones, the way the art is made from code. Where js/recorded.js has a real one, that plays instead.
 *
 *   kit(ctx, out)   the instruments: beds (that go on and on), calls (that happen now and then) and step
 *   SC.soundMix()   what can be heard from where you're standing: how loud, how often, from which side
 *   SC.tickSound()  keeps the two together, and hears your feet
 *
 * Browsers only allow sound after a touch or a key, so it starts then. The switch is in the level card.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, U = SC.util, T = SC.TILE, KEY = 'spaceCompanySound';
    function rnd(a, b) { return a + Math.random() * (b - a); }

    /* ---------- The instruments ---------- */

    function kit(ctx, out) {
        var beds = {}, noises = {};
        // Five seconds of noise that joins up with itself. brown is low and soft, pink is in between, white is hiss
        function noise(kind) {
            if (noises[kind]) return noises[kind];
            var R = ctx.sampleRate, n = R * 5, over = R / 4 | 0, raw = new Float32Array(n + over), b = 0, p0 = 0, p1 = 0, p2 = 0, i, w;
            for (i = 0; i < raw.length; i++) {
                w = Math.random() * 2 - 1;
                if (kind === 'brown') { b = (b + 0.02 * w) / 1.02; raw[i] = b * 3.5; }
                else if (kind === 'pink') { p0 = 0.99765 * p0 + w * 0.099046; p1 = 0.963 * p1 + w * 0.2965164; p2 = 0.57 * p2 + w * 1.0526913; raw[i] = (p0 + p1 + p2 + w * 0.1848) * 0.16; }
                else raw[i] = w * 0.5;
            }
            for (i = 0; i < over; i++) { var k = i / over; raw[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k); }
            var buf = ctx.createBuffer(1, n, R); buf.getChannelData(0).set(raw.subarray(0, n)); return noises[kind] = buf;
        }
        function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }
        function filter(type, f, q, to) { var n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; }
        function side(pan, to) { if (!ctx.createStereoPanner) return to; var p = ctx.createStereoPanner(); p.pan.value = pan || 0; p.connect(to); return p; }
        function hiss(kind, to, t, len) { var s = ctx.createBufferSource(); s.buffer = noise(kind); s.loop = true; s.connect(to); s.start(t || 0, Math.random() * 4.5); if (len) s.stop(t + len); return s; }
        function tone(type, f, to, t, len) { var o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t || 0); if (len) o.stop(t + len); return o; }
        // Quick to rise, slower to fall
        function shape(t, up, down, v, to) { var g = gain(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.exponentialRampToValueAtTime(0.0001, t + up + down); return g; }
        // Something that comes and goes by itself
        function sway(param, rate, depth) { tone('sine', rate, gain(depth, param)); }
        function puff(kind, type, f, q, t, up, down, v, to) { hiss(kind, filter(type, f, q, shape(t, up, down, v, to)), t, up + down + 0.05); }
        function ping(type, f0, f1, t, up, down, v, to) { var o = tone(type, f0, shape(t, up, down, v, to), t, up + down + 0.05); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + up + down); }

        // A bed is made the first time it's heard. Its loudness and side are set from the mix
        var BEDS = {
            sea: function (o) { hiss('brown', filter('lowpass', 420, 0.3, gain(0.5, o))); var g = gain(0.22, o), f = filter('bandpass', 620, 0.5, g); hiss('pink', f); sway(g.gain, 0.11, 0.12); sway(g.gain, 0.067, 0.09); sway(f.frequency, 0.09, 260); },
            stream: function (o) { var g = gain(0.34, o), f = filter('bandpass', 1300, 0.7, g); hiss('pink', f); sway(f.frequency, 0.7, 260); sway(g.gain, 1.7, 0.06); hiss('pink', filter('bandpass', 420, 1.6, gain(0.3, o))); },
            water: function (o) { var g = gain(0.3, o); hiss('brown', filter('bandpass', 260, 0.8, g)); sway(g.gain, 0.21, 0.14); },
            wind: function (o) { var g = gain(0.3, o), f = filter('bandpass', 380, 0.9, g); hiss('pink', f); sway(f.frequency, 0.06, 170); sway(g.gain, 0.09, 0.16); sway(g.gain, 0.23, 0.06); },
            gale: function (o) { var g = gain(0.4, o), f = filter('bandpass', 300, 2.6, g); hiss('pink', f); sway(f.frequency, 0.05, 130); sway(f.frequency, 0.17, 60); sway(g.gain, 0.08, 0.2); hiss('brown', filter('lowpass', 160, 0.4, gain(0.4, o))); },
            rain: function (o) { hiss('white', filter('highpass', 2600, 0.3, gain(0.1, o))); hiss('pink', filter('bandpass', 1100, 0.4, gain(0.22, o))); },
            machines: function (o) { var f = filter('lowpass', 210, 1.2, gain(0.16, o)); tone('sawtooth', 55, f); tone('sawtooth', 82.6, f); var g = gain(0.1, o); hiss('pink', filter('bandpass', 700, 1.4, g)); sway(g.gain, 2.1, 0.08); },
            room: function (o) { hiss('brown', filter('lowpass', 190, 0.4, gain(0.5, o))); },
            vents: function (o) { hiss('pink', filter('lowpass', 520, 0.4, gain(0.16, o))); tone('sine', 100, gain(0.05, o)); tone('sine', 200.6, gain(0.016, o)); },
            hearth: function (o) { var g = gain(0.3, o); hiss('brown', filter('bandpass', 170, 0.7, g)); sway(g.gain, 0.8, 0.08); },
            // A rocket: a roar you feel in your chair, and a crackle on top of it
            rocket: function (o) { var g = gain(1.1, o); hiss('brown', filter('lowpass', 150, 0.6, g)); sway(g.gain, 7.3, 0.18); var h = gain(0.5, o); hiss('brown', filter('bandpass', 330, 0.6, h)); sway(h.gain, 11, 0.2); var c = gain(0.12, o); hiss('pink', filter('bandpass', 1250, 0.7, c)); sway(c.gain, 17, 0.09); },
            // Far from home: a slow chord, more felt than heard
            deep: function (o) { var f = filter('lowpass', 420, 0.5, gain(0.16, o)); [55, 82.4, 110.6, 164.2].forEach(function (h, i) { var g = gain(0.3 / (i + 1), f); tone('triangle', h, g); sway(g.gain, 0.03 + i * 0.017, 0.2 / (i + 1)); }); }
        };
        function bed(name) { if (!beds[name]) { var g = gain(0, out), p = side(0, g); BEDS[name](p); beds[name] = { gain: g.gain, pan: p.pan || null }; } return beds[name]; }

        // Things that happen now and then: (when, how loud, which side, who)
        function voice(t, v, o, base, bright, n) {
            // Somebody talking just too far away to make out
            var f1 = filter('bandpass', 500, 4, o), f2 = filter('bandpass', 1300, 5, gain(0.35 * bright, o)), g = gain(0, f1), len = 0; g.connect(f2); var s = tone('sawtooth', base, g, t, n * 0.26 + 0.2);
            for (var i = 0; i < n; i++) {
                var at = t + len, d = rnd(0.09, 0.2); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v * rnd(0.5, 1), at + 0.03); g.gain.linearRampToValueAtTime(0.0001, at + d);
                s.frequency.setTargetAtTime(base * rnd(0.88, 1.18) * (i === n - 1 ? 0.84 : 1), at, 0.04); f1.frequency.setTargetAtTime(rnd(320, 780), at, 0.03); f2.frequency.setTargetAtTime(rnd(900, 2100), at, 0.03); len += d + (Math.random() < 0.15 ? 0.09 : 0.015);
            }
        }
        var CALLS = {
            wave: function (t, v, o) { var f = filter('bandpass', 1500, 0.5, shape(t, rnd(0.9, 1.6), rnd(2.6, 4), v * 0.36, o)); f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1500, t + 1.4); f.frequency.linearRampToValueAtTime(420, t + 5); hiss('pink', f, t, 6); },
            lap: function (t, v, o) { for (var i = 0, n = rnd(1, 4) | 0; i <= n; i++) { var at = t + i * rnd(0.16, 0.3), f = filter('bandpass', rnd(280, 520), 2.4, shape(at, 0.03, rnd(0.14, 0.3), v * rnd(0.3, 0.7), o)); f.frequency.linearRampToValueAtTime(rnd(600, 900), at + 0.2); hiss('pink', f, at, 0.4); } },
            gurgle: function (t, v, o) { for (var i = 0, n = rnd(2, 5) | 0; i < n; i++) { var h = rnd(380, 900); ping('sine', h, h * rnd(1.2, 1.7), t + i * rnd(0.05, 0.13), 0.01, 0.06, v * 0.07, o); } },
            gull: function (t, v, o) {
                var n = rnd(2, 6) | 0, base = rnd(820, 1050), f = filter('bandpass', 2100, 0.8, gain(1, o)), at = t;
                for (var i = 0; i < n; i++) { var d = i ? rnd(0.16, 0.26) : rnd(0.4, 0.6), s = tone('sawtooth', base, shape(at, 0.04, d, v * 0.1 * (1 - i / n * 0.5), f), at, d + 0.1); s.frequency.setValueAtTime(base * 0.9, at); s.frequency.linearRampToValueAtTime(base * 1.5, at + d * 0.3); s.frequency.linearRampToValueAtTime(base * 0.85, at + d); at += d + rnd(0.05, 0.12); }
            },
            bird: function (t, v, o) {
                var h = rnd(2300, 3900), n = rnd(2, 6) | 0, up = Math.random() < 0.5 ? 1.25 : 0.8, gap = rnd(0.09, 0.2);
                for (var i = 0; i < n; i++) ping('sine', h * (i % 2 ? 1.12 : 1), h * up * rnd(0.95, 1.05), t + i * gap, 0.015, gap * 0.7, v * 0.05, o);
            },
            cricket: function (t, v, o) { var h = rnd(3900, 4500); for (var i = 0, n = rnd(3, 6) | 0; i < n; i++) for (var j = 0; j < 3; j++) ping('sine', h, h, t + i * 0.28 + j * 0.035, 0.006, 0.02, v * 0.03, o); },
            owl: function (t, v, o) { [[0, 0.32], [0.62, 0.14], [0.82, 0.14], [1.02, 0.55]].forEach(function (q) { ping('sine', 400, 345, t + q[0], 0.05, q[1], v * 0.1, o); }); },
            // A rope tapping on a mast
            rigging: function (t, v, o) { var h = rnd(1750, 2350); for (var i = 0, at = t, n = rnd(1, 5) | 0; i < n; i++) { ping('sine', h, h, at, 0.002, 0.16, v * 0.05, o); ping('sine', h * 2.76, h * 2.76, at, 0.002, 0.07, v * 0.025, o); at += rnd(0.13, 0.5); } },
            creak: function (t, v, o) { var f = filter('bandpass', 640, 5, shape(t, 0.12, 0.5, v * 0.28, o)), s = tone('sawtooth', rnd(58, 74), f, t, 0.75); s.frequency.linearRampToValueAtTime(rnd(80, 110), t + 0.3); s.frequency.linearRampToValueAtTime(62, t + 0.7); f.frequency.linearRampToValueAtTime(480, t + 0.6); },
            bell: function (t, v, o) { [[1, 1, 3.4], [2.02, 0.5, 2.2], [2.99, 0.35, 1.4], [4.17, 0.2, 0.8], [0.5, 0.5, 4]].forEach(function (q) { ping('sine', 392 * q[0], 392 * q[0], t, 0.004, q[2], v * 0.09 * q[1], o); }); },
            talk: function (t, v, o, who) { var h = who === undefined ? Math.random() : who; voice(t, v * 0.16, filter('lowpass', 1500, 0.3, o), 95 + h * 130, 0.6, rnd(4, 11) | 0); },
            alien: function (t, v, o, who) { var h = who === undefined ? Math.random() : who; voice(t, v * 0.13, o, 210 + h * 260, 1.3, rnd(3, 9) | 0); },
            glass: function (t, v, o) { var h = rnd(2300, 3400); for (var i = 0; i < (Math.random() < 0.3 ? 2 : 1); i++) { ping('sine', h, h, t + i * 0.09, 0.002, 0.22, v * 0.05, o); ping('sine', h * 1.52, h * 1.52, t + i * 0.09, 0.002, 0.12, v * 0.03, o); } },
            crackle: function (t, v, o) { for (var i = 0, n = rnd(1, 5) | 0; i < n; i++) puff('white', 'bandpass', rnd(1500, 4200), 2, t + rnd(0, 0.4), 0.002, rnd(0.01, 0.04), v * rnd(0.1, 0.35), o); },
            clunk: function (t, v, o) { ping('triangle', rnd(100, 130), 62, t, 0.004, 0.16, v * 0.24, o); puff('pink', 'bandpass', 900, 1.6, t, 0.003, 0.07, v * 0.18, o); if (Math.random() < 0.5) puff('white', 'highpass', 2600, 0.5, t + 0.22, 0.02, 0.3, v * 0.06, o); },
            // The engines catching
            ignite: function (t, v, o) { var f = filter('lowpass', 200, 0.8, shape(t, 0.12, 1.5, v * 0.9, o)); f.frequency.setValueAtTime(120, t); f.frequency.linearRampToValueAtTime(900, t + 0.18); f.frequency.linearRampToValueAtTime(140, t + 1.5); hiss('brown', f, t, 1.8); ping('sine', 70, 34, t, 0.02, 0.8, v * 0.5, o); },
            tick: function (t, v, o) { puff('white', 'bandpass', 2600, 5, t, 0.001, 0.02, v * 0.2, o); puff('white', 'bandpass', 2000, 5, t + 0.5, 0.001, 0.02, v * 0.16, o); },
            car: function (t, v, o) { var f = filter('lowpass', 260, 0.6, shape(t, 1.8, 2.4, v * 0.5, o)); f.frequency.linearRampToValueAtTime(420, t + 1.8); f.frequency.linearRampToValueAtTime(180, t + 4); hiss('brown', f, t, 4.4); },
            keys: function (t, v, o) { for (var i = 0, at = t, n = rnd(4, 12) | 0; i < n; i++) { puff('white', 'bandpass', rnd(1500, 2600), 3, at, 0.001, 0.018, v * rnd(0.06, 0.13), o); at += rnd(0.07, 0.19); } },
            drip: function (t, v, o) { ping('sine', rnd(900, 1300), rnd(1700, 2300), t, 0.003, 0.05, v * 0.05, o); },
            blip: function (t, v, o) { var h = [523, 659, 784, 988][Math.random() * 4 | 0]; ping('sine', h, h, t, 0.01, 0.3, v * 0.03, o); }
        };
        function call(name, v, pan, t, who) { CALLS[name](t === undefined ? ctx.currentTime + 0.02 : t, v, side(pan, out), who); }

        // One foot. Left and right differ a little, and no two steps are quite the same
        var foot = 0, STEPS = {
            grass: function (t, k, o) { puff('white', 'bandpass', 2600 * k, 0.6, t, 0.018, 0.085, 0.1, o); puff('pink', 'lowpass', 240, 0.5, t, 0.008, 0.07, 0.24, o); },
            dirt: function (t, k, o) { puff('pink', 'bandpass', 950 * k, 0.8, t, 0.006, 0.07, 0.24, o); ping('sine', 105 * k, 62, t, 0.004, 0.07, 0.16, o); },
            gravel: function (t, k, o) { for (var i = 0; i < 4; i++) puff('white', 'bandpass', rnd(2000, 4200) * k, 1.6, t + i * rnd(0.012, 0.03), 0.003, 0.03, rnd(0.08, 0.2), o); ping('sine', 100, 60, t, 0.004, 0.06, 0.12, o); },
            sand: function (t, k, o) { puff('pink', 'bandpass', 1500 * k, 0.5, t, 0.035, 0.12, 0.22, o); puff('white', 'highpass', 4200, 0.4, t + 0.02, 0.03, 0.07, 0.02, o); },
            stone: function (t, k, o) { puff('white', 'bandpass', 1900 * k, 1.7, t, 0.001, 0.03, 0.26, o); ping('sine', 210 * k, 120, t, 0.002, 0.045, 0.2, o); puff('white', 'bandpass', 2500 * k, 1.5, t + 0.055, 0.002, 0.022, 0.07, o); },
            wood: function (t, k, o) { ping('triangle', 178 * k, 112 * k, t, 0.002, 0.1, 0.3, o); ping('sine', 355 * k, 300 * k, t, 0.002, 0.05, 0.1, o); puff('pink', 'bandpass', 760 * k, 2.2, t, 0.002, 0.04, 0.3, o); },
            carpet: function (t, k, o) { puff('pink', 'lowpass', 420 * k, 0.4, t, 0.01, 0.08, 0.3, o); },
            tile: function (t, k, o) { STEPS.stone(t, k * 1.15, o); puff('white', 'bandpass', 1900 * k, 1.5, t + 0.13, 0.004, 0.09, 0.035, o); puff('white', 'bandpass', 1700 * k, 1.5, t + 0.27, 0.004, 0.12, 0.015, o); },
            metal: function (t, k, o) { ping('sine', 410 * k, 404 * k, t, 0.002, 0.16, 0.09, o); ping('sine', 1130 * k, 1120 * k, t, 0.002, 0.09, 0.04, o); puff('white', 'bandpass', 1500, 1.4, t, 0.001, 0.03, 0.2, o); ping('sine', 120, 80, t, 0.002, 0.06, 0.16, o); },
            ice: function (t, k, o) { for (var i = 0; i < 3; i++) puff('white', 'bandpass', rnd(3200, 5600) * k, 1.4, t + i * 0.022, 0.004, 0.035, 0.13, o); puff('pink', 'bandpass', 800 * k, 1, t, 0.006, 0.06, 0.16, o); },
            // Through the soles of a space suit
            dust: function (t, k, o) { puff('pink', 'lowpass', 620 * k, 0.6, t, 0.02, 0.12, 0.3, o); ping('sine', 78 * k, 50, t, 0.006, 0.08, 0.18, o); }
        };
        var EVEN = { grass: 1.8, dirt: 0.85, gravel: 1.2, sand: 1.7, stone: 0.9, wood: 0.6, carpet: 1.3, tile: 0.9, metal: 0.65, ice: 3, dust: 0.65 };      // (so none of them stands out)
        // Sounds a world brought with it (sound.make in its own file): each is given the tools above to make itself with
        var TOOLS = { gain: gain, filter: filter, hiss: hiss, tone: tone, shape: shape, sway: sway, puff: puff, ping: ping, voice: voice, rnd: rnd };
        Object.keys(SC.data.worlds).forEach(function (id) {
            var make = (SC.data.worlds[id].sound || {}).make || {};
            Object.keys(make.beds || {}).forEach(function (n) { BEDS[n] = function (o) { make.beds[n](TOOLS, o); }; });
            Object.keys(make.calls || {}).forEach(function (n) { CALLS[n] = function (t, v, o, who) { make.calls[n](TOOLS, t, v, o, who); }; });
            Object.keys(make.steps || {}).forEach(function (n) { STEPS[n] = function (t, k, o) { make.steps[n](TOOLS, t, k, o); }; });
        });
        function step(on, v, t, pan) { foot = 1 - foot; (STEPS[on] || STEPS.dirt)(t === undefined ? ctx.currentTime + 0.005 : t, (foot ? 1.06 : 0.95) * rnd(0.95, 1.05), side(pan === undefined ? (foot ? 0.07 : -0.07) : pan, gain(v * (EVEN[on] || 1) * rnd(0.8, 1), out))); }
        function splash(v) { var t = ctx.currentTime + 0.005, o = side(foot ? 0.07 : -0.07, out); puff('white', 'bandpass', rnd(1500, 2600), 0.9, t, 0.008, 0.09, v * 0.16, o); if (Math.random() < 0.5) ping('sine', rnd(700, 1100), rnd(1300, 1900), t + 0.04, 0.004, 0.05, v * 0.05, o); }
        return { bed: bed, beds: beds, call: call, step: step, splash: splash, surfaces: Object.keys(STEPS), calls: Object.keys(CALLS), bedNames: Object.keys(BEDS) };
    }

    /* ---------- What's underfoot ---------- */

    var GROUND = { regolith: 'dust', venus: 'gravel', mars: 'dust', asteroid: 'gravel', ice: 'ice', titan: 'sand', station: 'metal', proxima: 'grass', barnard: 'ice', sirius: 'stone', 'void': 'dust' };
    SC.surfaceAt = function (x, y) {
        var m = SC.map(), look = m.look || {}, t = SC.tileAt(x, y);
        if ((m.props || []).some(function (p) { return p.kind === 'rug' && x >= p.x && x < p.x + p.footprint[0] && y <= p.y && y > p.y - p.footprint[1]; })) return 'carpet';
        if (look.room) return { carpet: 'carpet', platform: 'tile' }[look.floor] || 'wood';
        // A world's own idea of it, by the kind of ground on its plan ({ c: 'stone', g: 'grass' }), then the usual
        var own = SC.data.worlds[m.id] && (SC.data.worlds[m.id].sound || {}).steps, row = own && m.town && m.town.rows[y]; if (row && own[row[x]]) return own[row[x]];
        if (t === 14) return 'wood'; if (t === 12) return 'stone'; if (t === 2) return 'sand'; if (t === 3) return 'dirt';
        if (m.ore && m.ore[x + ',' + y]) return m.ore[x + ',' + y].kind === 'wood' ? 'grass' : 'gravel';
        return t === 0 ? 'grass' : GROUND[look.ground] || 'dirt';
    };

    /* ---------- What's within earshot ---------- */

    // Which water is which: the sea is all the open water that joins the bottom left corner, the harbour is
    // marked in the plan, other open water is a lake, and the rest runs
    function waters(m) {
        if (m._waters) return m._waters;
        var W = m.W, H = m.H, sum = new Int32Array((W + 1) * (H + 1)), kind = new Uint8Array(W * H), x, y, R = 3, hb = m.harbour;
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) sum[(y + 1) * (W + 1) + x + 1] = (m.tiles[y][x] === 1) + sum[y * (W + 1) + x + 1] + sum[(y + 1) * (W + 1) + x] - sum[y * (W + 1) + x];
        function open(x, y) { var a = Math.max(0, x - R), b = Math.max(0, y - R), c = Math.min(W, x + R + 1), d = Math.min(H, y + R + 1); return sum[d * (W + 1) + c] - sum[b * (W + 1) + c] - sum[d * (W + 1) + a] + sum[b * (W + 1) + a] >= (c - a) * (d - b) * 0.98; }
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (m.tiles[y][x] === 1) kind[y * W + x] = hb && x >= hb[0] && x <= hb[2] && y >= hb[1] && y <= hb[3] ? 2 : open(x, y) ? 3 : 4;
        // 1 sea, 2 harbour, 3 lake, 4 stream
        var q = [(H - 1) * W]; if (kind[q[0]] === 3) kind[q[0]] = 1; else q = [];
        while (q.length) { var c = q.pop(), cx = c % W; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = cx + d[0], n = c + d[0] + d[1] * W; if (nx >= 0 && nx < W && n >= 0 && n < W * H && kind[n] === 3) { kind[n] = 1; q.push(n); } }); }
        // The shallows belong to whatever they're the edge of
        for (var pass = 0; pass < R * 3; pass++) { var was = kind.slice(); for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) if (was[y * W + x] === 4) for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) { var o = was[(y + j) * W + x + i]; if (o && o < 4) kind[y * W + x] = o; } }
        return m._waters = kind;
    }
    function near(v) { return U.clamp(v, 0, 1); }
    // { beds: { name: [how loud, which side] }, calls: { name: [how many a minute, how loud, which side, how far to either side] }, talkers: [...] }
    SC.soundMix = function () {
        if (SC.flight && SC.flight.phase === 'scene') return { beds: { rocket: [SC.flight.shot === 'arrive' ? 0.1 : 0.2, 0], deep: [0.7, 0] }, calls: {}, talkers: [], trees: 0 };       // (from inside)
        if (SC.onTitle) return { beds: { sea: [0.4, 0], water: [0.3, 0.2] }, calls: { gull: [5, 0.35, 0, 0.8] }, talkers: [], trees: 0 };
        var m = SC.map(), look = m.look || {}, h = SC.hour(), px = S.player.x / T, py = S.player.y / T, beds = {}, calls = {}, talkers = [], trees = 0, day = h >= 6 && h < 20.5, night = h >= 21.5 || h < 4.5;
        (m.npcs || []).forEach(function (n) {
            if (n.cat || n.x < 0) return; var x = (n.fx === undefined ? n.x : n.fx) + 0.5 - px, y = (n.fy === undefined ? n.y : n.fy) + 0.5 - py, d = Math.hypot(x, y); if (d > 11 || (n.life && (n.life.show < 1 || !n.life.chat) && !look.room)) return;
            if (m.id === 'earth' && !n.life) return; talkers.push({ v: Math.pow(1 - d / 12, 1.5), pan: U.clamp(x / 9, -0.8, 0.8), who: U.hash(n.name.length, n.name.charCodeAt(0), 7) });
        });
        if (m.id === 'pub') { beds.room = [0.35, 0]; beds.hearth = [0.5, -0.4]; calls.crackle = [50, 0.6, -0.4, 0.1]; calls.glass = [4 + talkers.length * 1.6, 0.8, 0, 0.7]; }
        else if (m.id === 'apartment') { beds.room = [0.55, 0]; calls.tick = [60, 0.5, 0.3, 0]; calls.car = [5, 0.8, 0, 0.6]; calls.drip = [9, 0.7, -0.5, 0]; }
        else if (m.id === 'shed') { beds.room = [0.4, 0]; calls.tick = [60, 0.6, 0.1, 0]; calls.creak = [2, 0.4, -0.4, 0.5]; }
        else if (m.id === 'station') { beds.room = [0.6, 0]; beds.vents = [0.4, 0]; calls.car = [4, 1, 0, 0.7]; calls.blip = [3, 0.8, 0.3, 0]; }
        else if (m.id === 'office') { beds.vents = [0.8, 0]; calls.keys = [16, 0.8, 0, 0.8]; calls.blip = [2, 0.6, 0.4, 0.3]; }
        else if (m.id === 'earth') {
            var W = waters(m), best = [null, [99], [99], [99], [99]], tx = Math.floor(px), ty = Math.floor(py), R = 20;
            for (var y = Math.max(0, ty - R); y <= Math.min(m.H - 1, ty + R); y++) for (var x = Math.max(0, tx - R); x <= Math.min(m.W - 1, tx + R); x++) { var k = W[y * m.W + x]; if (k) { var d = Math.hypot(x + 0.5 - px, y + 0.5 - py); if (d < best[k][0]) best[k] = [d, U.clamp((x + 0.5 - px) / 14, -0.7, 0.7)]; } }
            m.nodes.forEach(function (n) { if (n.type === 'tree' && Math.abs(n.x - px) < 10 && Math.abs(n.y - py) < 8) trees++; });
            var sea = Math.pow(near(1.05 - best[1][0] / 17), 2.3), hb = Math.pow(near(1.05 - best[2][0] / 13), 1.9), lake = Math.pow(near(1.05 - best[3][0] / 9), 1.5), run = Math.pow(near(1.1 - best[4][0] / 9), 1.7), V = m.village, town = V && px >= V[0] && px <= V[2] && py >= V[1] && py <= V[3], wet = SC.raining();
            if (sea) { beds.sea = [sea, best[1][1]]; calls.wave = [9, sea, best[1][1], 0.3]; }
            if (hb) { beds.water = [hb * 0.9, best[2][1]]; calls.lap = [22, hb, best[2][1], 0.4]; calls.rigging = [9, hb, best[2][1], 0.5]; calls.creak = [5, hb * 0.8, best[2][1], 0.4]; }
            else if (lake) { beds.water = [lake * 0.6, best[3][1]]; calls.lap = [12, lake * 0.7, best[3][1], 0.3]; }
            if (run) { beds.stream = [run * 0.42, best[4][1]]; calls.gurgle = [40, run * 0.6, best[4][1], 0.3]; }
            if (day && (sea || hb)) calls.gull = [(wet > 0.4 ? 2 : 7) * Math.max(sea, hb) + 1, 0.4 + Math.max(sea, hb) * 0.6, 0, 0.8];
            if (day && wet < 0.4) calls.bird = [(h < 9 ? 22 : 10) * near(0.25 + trees / 10) * (hb > 0.4 ? 0.4 : 1), 0.45, 0, 0.8];
            if (night) { calls.cricket = [town ? 6 : 18, 0.42, 0, 0.9]; calls.owl = [near(trees / 8) * 2.5, 0.8, 0, 0.8]; }
            beds.wind = [town ? 0.1 : 0.18, 0]; if (wet > 0.05) beds.rain = [wet * 0.9, 0];
            if (V) { var bx = 52 - px, by = 18 - py, away = Math.hypot(bx, by); if (away < 70) calls.bell = [0, near(1 - away / 75) * (town ? 1 : 0.7), U.clamp(bx / 25, -0.6, 0.6), 0]; }
            // The pub, from outside
            if (town && (h >= 17 || h < 1)) { var pd = Math.hypot(60.5 - px, 48 - py); if (pd < 9) { calls.talk = [40, near(1 - pd / 9) * 0.5, U.clamp((60.5 - px) / 9, -0.6, 0.6), 0.1]; calls.glass = [8, near(1 - pd / 9) * 0.4, U.clamp((60.5 - px) / 9, -0.6, 0.6), 0.1]; } }
        } else if (SC.data.worlds[m.id] && SC.data.worlds[m.id].sound) {
            // A world with sounds of its own: what's heard everywhere, what's heard near a place (`near`: how far off it
            // carries, and when), and the water, if there is any
            var Q = SC.data.worlds[m.id].sound;
            var add = function (what, k, pan) {
                Object.keys(what.beds || {}).forEach(function (n) { var v = what.beds[n] * k; if (v > 0.01 && (!beds[n] || beds[n][0] < v)) beds[n] = [v, pan]; });
                Object.keys(what.calls || {}).forEach(function (n) { var c = what.calls[n], v = c[1] * k; if (v > 0.03 && (!calls[n] || calls[n][1] < v)) calls[n] = [c[0], v, pan, c[2] === undefined ? (pan === 0 ? 0.8 : 0.2) : c[2]]; });
            };
            add(Q, 1, 0); if (day && Q.day) add(Q.day, 1, 0); if (night && Q.night) add(Q.night, 1, 0);
            (Q.near || []).forEach(function (o) {
                if (o.hours && !(o.hours[0] <= o.hours[1] ? h >= o.hours[0] && h < o.hours[1] : h >= o.hours[0] || h < o.hours[1])) return;
                var d = Math.hypot(o.at[0] + 0.5 - px, o.at[1] + 0.5 - py), k = near(1 - d / o.far); if (k > 0) add(o, Math.pow(k, 1.4), U.clamp((o.at[0] + 0.5 - px) / o.far, -0.7, 0.7));
            });
            if (Q.water) {
                var wd = 99, wx = 0, r2 = 11; for (var wy = Math.max(0, Math.floor(py) - r2); wy <= Math.min(m.H - 1, py + r2); wy++) for (var wz = Math.max(0, Math.floor(px) - r2); wz <= Math.min(m.W - 1, px + r2); wz++) if (m.tiles[wy][wz] === 1) { var e = Math.hypot(wz + 0.5 - px, wy + 0.5 - py); if (e < wd) { wd = e; wx = wz + 0.5 - px; } }
                var wk = Math.pow(near(1.08 - wd / 11), 1.7); if (wk > 0) add(Q.water, wk, U.clamp(wx / 12, -0.7, 0.7));
            }
        } else {
            // Other worlds. Where there's air there's wind, and everywhere there's the deep
            var air = { venus: 0.8, mars: 0.6, titan: 0.6, proxima: 0.35, sirius: 0.3 }[m.id] || 0; if (air) beds.gale = [air * 0.6, 0]; beds.deep = [m.id === 'core' ? 0.7 : 0.45, 0]; if (look.ground === 'station') { beds.vents = [0.45, 0]; calls.blip = [7, 0.8, 0, 0.7]; }
        }
        // Your own machines, wherever they are
        var hum = 0, hx = 0; (S.buildings[S.map] || []).forEach(function (b) { var st = rt.status && rt.status.get(b), dx = b.x + 0.5 - px, d = Math.hypot(dx, b.y - py); if (d < 14 && st === 'ok') { var w = Math.pow(1 - d / 14, 2); hum += w; hx += dx * w; } });
        if (hum > 0.01) { var hp = U.clamp(hx / hum / 10, -0.7, 0.7); beds.machines = [near(hum * 0.5) * 0.7, hp]; calls.clunk = [Math.min(50, 14 + hum * 12), near(hum * 0.5 + 0.1), hp, 0.4]; }
        if (SC.flight && SC.flight.power > 0.02) beds.rocket = [SC.flight.power * Math.max(0.12, 1 - SC.flight.h / 900), 0];
        return { beds: beds, calls: calls, talkers: talkers, trees: trees };
    };

    /* ---------- Playing it ---------- */

    var ctx = null, desk = null, K = null, tape = null, had = {}, master = null, mix = null, wait = 0, walked = 0, lastX = 0, lastY = 0, lastMap = null, struck = -1, on = true;
    try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* private browsing */ }
    var LOUD = 0.9;
    function wake() {
        if (!(on || SC.musicOn()) || document.hidden) return;
        var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        if (!ctx) {
            // (on an iPhone: mind the silent switch, and leave the player's own music on)
            try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* not there yet */ }
            try { ctx = new A(); } catch (e) { return; }
            var squash = ctx.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 5; squash.connect(ctx.destination); desk = squash;
            master = ctx.createGain(); master.gain.value = 0; master.connect(squash); K = kit(ctx, master); tape = SC.recorder(ctx, master, function (u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }); }); master.gain.setTargetAtTime(on ? LOUD : 0, ctx.currentTime, 0.8);
        }
        if (ctx.state !== 'running') { var p = ctx.resume(); if (p && p.catch) p.catch(function () { /* the next touch will do it */ }); }
    }
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (n) { window.addEventListener(n, wake, true); });
    document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) ctx.suspend(); else wake(); });
    SC.soundOn = function () { return on; };
    // The music (js/music.js) plays through the same desk, with its own switch. Nothing on: nothing running
    SC.audio = function () { return ctx && { ctx: ctx, out: desk }; };
    SC.audioChanged = function () { if (on || SC.musicOn()) wake(); else if (ctx) setTimeout(function () { if (!on && !SC.musicOn()) ctx.suspend(); }, 700); };
    SC.toggleSound = function () {
        on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* private browsing */ }
        SC.audioChanged(); if (ctx) { master.gain.cancelScheduledValues(0); master.gain.setTargetAtTime(on ? LOUD : 0, ctx.currentTime, 0.12); }
    };
    // Set the beds, and let whatever's due in the next bit of time happen
    function play(k, mx, dt, now, glide) {
        k.bedNames.forEach(function (n) { var q = mx.beds[n]; if (!q && !k.beds[n]) return; var b = k.bed(n); b.gain.setTargetAtTime(q ? q[0] : 0, now, glide); if (q && b.pan) b.pan.setTargetAtTime(q[1], now, glide); });
        for (var n in mx.calls) { var c = mx.calls[n]; if (Math.random() < c[0] / 60 * dt) k.call(n, c[1], U.clamp(c[2] + rnd(-c[3], c[3]), -0.9, 0.9), now + rnd(0.02, dt)); }
        // Not everybody at once
        mx.talkers.forEach(function (w) { if (Math.random() < dt * 0.55 / Math.max(1, mx.talkers.length / 4)) k.call(((SC.worldOf(S.map) || {}).sound || {}).voice || (/barnard|sirius|hub/.test(S.map) ? 'alien' : 'talk'), w.v, w.pan, now + rnd(0.02, dt), w.who); });
    }
    var wet = 0, under = null, paces = {};
    // Other people's feet, when they're near
    function others(dt, x, y) {
        if (S.map !== 'earth') return; SC.map().npcs.forEach(function (n) {
            if (!n.moving || n.cat || n.fx === undefined) return; var dx = n.fx + 0.5 - x / T, d = Math.hypot(dx, n.fy + 0.5 - y / T); if (d > 6) return;
            paces[n.id] = (paces[n.id] || Math.random() * 0.4) + dt; if (paces[n.id] > 0.42) { paces[n.id] = 0; K.step(SC.surfaceAt(Math.floor(n.fx + 0.5), Math.floor(n.fy + 0.5)), 0.2 * Math.pow(1 - d / 6.5, 1.5), undefined, U.clamp(dx / 6, -0.8, 0.8)); }
        });
    }
    // Something that happens once, like a cat being stroked, if there's a recording of it
    SC.soundShot = function (n, v, side, clear) { return !!(ctx && on && ctx.state === 'running' && tape.shot(n, v, side || 0, clear === undefined ? 1 : clear)); };
    SC.soundCall = function (n, v) { if (ctx && on && ctx.state === 'running') K.call(n, v, 0); };
    SC.tickSound = function (dt) {
        SC.tickCalm(dt);
        var x = S.player.x, y = S.player.y, went = Math.hypot(x - lastX, y - lastY), same = lastMap === S.map; lastX = x; lastY = y; lastMap = S.map;
        if (!ctx || !on || ctx.state !== 'running') return;
        // A footstep every so often, as long as you got there by walking
        if (!S.player.moving) walked = 34; else if (same && went < 40) { walked += went; if (walked > 50) { walked = 0; under = SC.surfaceAt(Math.floor(x / T), Math.floor((y + 6) / T)); K.step(under, 0.55); if (S.map === 'earth' && wet > 0 && under !== 'wood') K.splash(0.3 * Math.min(1, wet / 25)); } }
        // It stays wet underfoot for a while after rain
        wet = SC.raining() > 0.2 ? 40 : Math.max(0, wet - dt); others(dt, x, y);
        // The town hall clock, at breakfast, noon and six
        var h = Math.floor(SC.hour()); if (h !== struck) { if (struck >= 0 && mix && mix.calls.bell && (h === 8 || h === 12 || h === 18)) for (var i = 0; i < 3; i++) K.call('bell', mix.calls.bell[1], mix.calls.bell[2], ctx.currentTime + 0.1 + i * 1.6); struck = h; }
        wait -= dt; if (wait > 0 && same) return; wait = SC.flight ? 0.1 : 0.25; mix = SC.soundMix(); had = tape.play(SC.scene(mix), 0.25, ctx.currentTime, same ? 0.7 : 0.25); play(K, SC.without(mix, had), 0.25, ctx.currentTime, 0.5);
        master.gain.setTargetAtTime(LOUD * (SC.dialogue.open ? 0.6 : 1), ctx.currentTime, 0.4);      // (so you can hear yourself read)
    };
    // For the tests: a few seconds of where you're standing, or of one sound, as samples
    SC.soundSample = function (what, seconds) {
        var A = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = new A(2, 44100 * seconds, 44100), g = off.createGain(), i; g.gain.value = LOUD; g.connect(off.destination); var k = kit(off, g);
        if (!what) { var mx = SC.soundMix(); for (i = 0; i < seconds; i += 0.25) play(k, mx, 0.25, i, 0.01); }
        else if (what.scene) {
            // The recordings as well: fetch what's wanted first, then play it through
            var sc = SC.scene(SC.soundMix()), r = SC.recorder(off, g, function (u) { return fetch(u).then(function (q) { return q.arrayBuffer(); }); }); r.play(sc, 0, 0, 0.01);
            return new Promise(function (ok) { (function again() { var f = r.files; if (Object.keys(f).some(function (n) { return !f[n].buf && !f[n].no; })) return setTimeout(again, 60); var had; for (i = 0; i < seconds; i += 0.25) had = r.play(sc, 0.25, i, 0.01); var left = SC.without(SC.soundMix(), had); for (i = 0; i < seconds; i += 0.25) play(k, left, 0.25, i, 0.01); ok(off.startRendering()); }()); });
        }
        else if (what.step) for (i = 0.05; i < seconds - 0.4; i += 0.38) k.step(what.step, 0.55, i);
        else if (what.bed) k.bed(what.bed).gain.setValueAtTime(1, 0);
        else k.call(what.call, 1, 0, 0.05);
        return off.startRendering();
    };
    SC.soundKit = function () { return kit(new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100), { connect: function () { } }); };
    SC.soundState = function () { return ctx ? { state: ctx.state, beds: Object.keys(K.beds), tapes: Object.keys(had) } : null; };
}(SC));
