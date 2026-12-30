/*
 * The music: a small band made in code, playing the tunes in js/data/tunes.js. It plays one that suits the
 * place and the hour, then leaves a gap so you can hear the gulls, then plays another.
 *
 *   band(ctx, out)     the instruments: each is (when, midi note, seconds, loudness)
 *   bar(b, song, n)    one bar of a song: the tune, and everybody going along with it
 *   SC.tickMusic(dt)   what to play, and when. Runs from the sound's own clock (js/sound.js)
 */
(function (SC) {
    'use strict';

    var S = SC.S, KEY = 'spaceCompanyMusic', LOUD = 0.55, NOTES = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function midi(s) { var m = /^([a-g])([#b]?)(\d)$/.exec(s); return m ? NOTES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1) : null; }
    function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
    var SHAPES = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };
    function chord(s) { var m = /^([A-G])([#b]?)(.*)$/.exec(s); return { root: midi(m[1].toLowerCase() + m[2] + '3') % 12, notes: SHAPES[m[3]] }; }
    // The chord in the middle of the ukulele, wherever that puts it
    function voicing(c, low) { return c.notes.map(function (n) { var v = c.root + n; while (v < low) v += 12; return v; }).sort(function (a, b) { return a - b; }); }

    /* ---------- The tunes, ready to play ---------- */

    function ready(t) {
        if (t.bars) return t; t.bars = [];
        var times = {};
        t.order.split('').forEach(function (p) {
            var part = t.parts[p], chords = part[0].split('|'), tune = part[1] ? part[1].split('|') : [], round = times[p] = (times[p] || 0) + 1, held = null;
            chords.forEach(function (c, i) {
                var notes = [];
                if (tune[i]) tune[i].trim().split(/\s+/).forEach(function (k, j) { if (k === '-') { if (held) held.len++; } else if (k === '.') held = null; else { held = { at: j, len: 1, n: midi(k) }; notes.push(held); } });
                t.bars.push({ chords: c.trim().split('/').map(chord), tune: notes, lead: t.lead[(round - 1) % 2], round: round, last: i === chords.length - 1, part: p });
            });
        });
        t.step = 60 / t.bpm / (t.feel === 'jig' || t.feel === 'cradle' ? 3 : 2); t.seconds = t.bars.length * t.beats * t.step; return t;
    }

    /* ---------- The band ---------- */

    function band(ctx, out) {
        var strings = {}, dust = null, R = ctx.sampleRate;
        function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }
        // A small room for them to play in
        var room = ctx.createConvolver(), n = R * 1.6 | 0, ir = ctx.createBuffer(2, n, R), c, i;
        for (c = 0; c < 2; c++) { var d = ir.getChannelData(c), low = 0; for (i = 0; i < n; i++) { low += ((Math.random() * 2 - 1) - low) * (0.5 - 0.38 * i / n); d[i] = low * Math.pow(1 - i / n, 2.6); } }
        room.buffer = ir; room.connect(gain(0.8, out));
        function seat(pan, wet) { var g = ctx.createGain(); if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); p.connect(gain(wet, room)); } else { g.connect(out); g.connect(gain(wet, room)); } return g; }
        var seats = { marimba: seat(0.12, 0.3), uke: seat(-0.3, 0.2), strum: seat(-0.35, 0.18), bass: seat(0, 0.05), box: seat(0.1, 0.6), squeeze: seat(0.25, 0.35), whistle: seat(0.08, 0.5), keys: seat(0.15, 0.35), pad: seat(0, 0.6), shaker: seat(0.4, 0.15) };
        // Strings are bright close to; these are across the room, behind whoever has the tune
        [['bass', 480], ['strum', 1700], ['uke', 2600]].forEach(function (q) { var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = q[1]; f.Q.value = 0.3; f.connect(seats[q[0]]); seats[q[0]] = f; });
        function env(t, up, v, down, to) { var g = gain(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.exponentialRampToValueAtTime(0.0002, t + up + down); return g; }
        function osc(type, f, to, t, end) { var o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end); return o; }
        // A plucked string: a burst of noise going round and round, losing its edge
        function string(n, soft) {
            var key = n + (soft ? 's' : ''); if (strings[key]) return strings[key];
            var f = hz(n), len = R * (soft ? 1.6 : 1.3) | 0, buf = ctx.createBuffer(1, len, R), d = buf.getChannelData(0), size = R / f - 0.5, N = Math.floor(size), frac = size - N, ring = new Float32Array(N + 1), i, p = 0, prev = 0, w = 0, mean = 0;
            for (i = 0; i <= N; i++) { w += ((Math.random() * 2 - 1) - w) * (soft ? 0.18 : 0.42); ring[i] = w; mean += w / (N + 1); } for (i = 0; i <= N; i++) ring[i] -= mean;
            var keep = Math.pow(0.001, 1 / (f * (soft ? 2.6 : 1.7))), top = 0;
            for (i = 0; i < len; i++) { var a = ring[p], b = ring[(p + 1) % (N + 1)], q = a * (1 - frac) + b * frac; d[i] = a; ring[p] = keep * (q * 0.5 + prev * 0.5); prev = q; p = (p + 1) % (N + 1); top = Math.max(top, Math.abs(a)); }
            for (i = 0; i < len; i++) d[i] *= Math.min(1, i / 40) * Math.min(1, (len - i) / 4000) / top; return strings[key] = buf;
        }
        function pluck(t, n, len, v, to, soft) { var s = ctx.createBufferSource(), g = gain(v, to); s.buffer = string(n, soft); s.connect(g); s.start(t); g.gain.setValueAtTime(v, t + len); g.gain.exponentialRampToValueAtTime(0.0005, t + len + 0.25); s.stop(t + len + 0.3); }
        return {
            uke: function (t, n, len, v) { pluck(t, n, Math.max(len, 0.5), v * 0.42, seats.uke); },
            strum: function (t, n, len, v) { pluck(t, n, len, v * 0.2, seats.strum); },
            bass: function (t, n, len, v) { pluck(t, n, len, v * 0.5, seats.bass, true); osc('sine', hz(n), env(t, 0.012, v * 0.26, len + 0.15, seats.bass), t, t + len + 0.25); },
            marimba: function (t, n, len, v) { var f = hz(n); osc('sine', f, env(t, 0.003, v * 0.3, 0.7, seats.marimba), t, t + 0.75); osc('sine', f * 3.93, env(t, 0.002, v * 0.07, 0.12, seats.marimba), t, t + 0.15); osc('sine', f * 9.2, env(t, 0.001, v * 0.02, 0.04, seats.marimba), t, t + 0.06); },
            box: function (t, n, len, v) { var f = hz(n); osc('sine', f, env(t, 0.003, v * 0.2, 1.9, seats.box), t, t + 2); osc('sine', f * 2.01, env(t, 0.002, v * 0.06, 0.9, seats.box), t, t + 1); osc('sine', f * 5.4, env(t, 0.001, v * 0.022, 0.25, seats.box), t, t + 0.3); },
            keys: function (t, n, len, v) { var f = hz(n), g = env(t, 0.006, v * 0.24, 1.1 + len * 0.4, seats.keys), end = t + 1.2 + len * 0.4; osc('sine', f, g, t, end); osc('triangle', f, gain(0.25, g), t, end); osc('sine', f * 7, env(t, 0.001, v * 0.012, 0.16, seats.keys), t, t + 0.2); },
            squeeze: function (t, n, len, v) {
                var f = hz(n), g = gain(0, seats.squeeze), lp = ctx.createBiquadFilter(), end = t + len + 0.16; lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.4; lp.connect(g);
                g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.09, t + 0.05); g.gain.linearRampToValueAtTime(v * 0.075, t + Math.max(0.06, len - 0.03)); g.gain.linearRampToValueAtTime(0, t + len + 0.12); osc('sawtooth', f * 0.9975, lp, t, end); osc('sawtooth', f * 1.003, lp, t, end); osc('square', f / 2, gain(0.2, lp), t, end);
            },
            whistle: function (t, n, len, v) {
                var f = hz(n), g = gain(0, seats.whistle), end = t + len + 0.16, o = osc('sine', f, g, t, end), wob = gain(0, o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.17, t + 0.05); g.gain.linearRampToValueAtTime(v * 0.13, t + Math.max(0.06, len)); g.gain.linearRampToValueAtTime(0, t + len + 0.13);
                o.frequency.setValueAtTime(f * 0.985, t); o.frequency.linearRampToValueAtTime(f, t + 0.05); osc('sine', 5.2, wob, t, end); wob.gain.setValueAtTime(0, t + 0.15); wob.gain.linearRampToValueAtTime(f * 0.006, t + 0.5); osc('triangle', f * 2, gain(0.06, g), t, end);
            },
            pad: function (t, n, len, v) { var g = gain(0, seats.pad), f = hz(n), end = t + len + 1.6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.05, t + Math.min(1.2, len * 0.6)); g.gain.setValueAtTime(v * 0.05, t + len); g.gain.linearRampToValueAtTime(0, t + len + 1.5); osc('triangle', f * 0.998, g, t, end); osc('sine', f * 1.003, g, t, end); },
            shaker: function (t, n, len, v) {
                if (!dust) { dust = ctx.createBuffer(1, R * 0.12 | 0, R); var d = dust.getChannelData(0), last = 0; for (var i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1, k = i / d.length; d[i] = (w - last) * Math.min(1, k * 8) * Math.pow(1 - k, 2.5) * 0.5; last = w; } }
                var s = ctx.createBufferSource(); s.buffer = dust; s.connect(gain(v * 0.07, seats.shaker)); s.start(t);
            }
        };
    }

    // One bar: when each eighth falls, the tune, then the others
    function bar(b, song, i, t) {
        var B = song.bars[i], st = song.step, q = song.beats, bpb = q === 6 && song.feel !== 'waltz' ? 3 : 2;
        function at(k) { return t + (k + (song.swing && k % 2 >= 1 ? song.swing * 2 : 0)) * st; }
        function C(k) { return B.chords[Math.min(B.chords.length - 1, Math.floor(k / q * B.chords.length))]; }
        function low(c, fifth) { var n = c.root + 36 + (c.root < 4 ? 12 : 0); return fifth ? n + (n > 43 ? -5 : 7) : n; }
        function strum(k, v, len, down) { voicing(C(k), 60).forEach(function (n, j, a) { b.strum(at(k) + (down ? j : a.length - j) * 0.014 + rnd(0, 0.006), n, len, v * rnd(0.8, 1)); }); }
        function each(ks, f) { ks.forEach(f); }
        B.tune.forEach(function (n) {
            var v = (n.at % bpb === 0 ? 1 : 0.82) * rnd(0.88, 1), len = n.len * st * 0.92, w = at(n.at) + rnd(0, 0.012);
            b[B.lead](w, n.n, len, v);
            // The second time round somebody joins in underneath
            if (B.round > 1 && n.len > 1) { var h = voicing(C(n.at), n.n - 9).filter(function (x) { return x < n.n - 2; }).pop(); if (h) b[B.lead](w + 0.01, h, len, v * 0.45); }
        });
        var feel = song.feel, c0 = C(0), cm = C(q / 2);
        if (feel === 'island') { b.bass(at(0), low(c0), st * 2, 0.9); b.bass(at(3), low(c0, true), st, 0.6); b.bass(at(4), low(cm), st * 1.6, 0.8); if (i % 2) b.bass(at(6), low(cm, true), st, 0.55); each([1, 3, 5, 7], function (k) { strum(k, k % 4 === 1 ? 0.75 : 0.95, 0.16, true); }); if (B.part !== 'i' || i > 1) for (var s = 0; s < 8; s++) b.shaker(at(s), 0, 0, s % 2 ? 0.9 : 0.4); }
        if (feel === 'waltz') { b.bass(at(0), low(c0, i % 2 === 1), st * 4, 0.8); each([2, 4], function (k) { strum(k, 0.7, 0.4, true); }); }
        if (feel === 'stroll') { b.bass(at(0), low(c0), st * 3, 0.8); b.bass(at(4), low(cm, B.chords.length === 1), st * 3, 0.65); strum(2, 0.7, 0.5, true); strum(5, 0.5, 0.2, false); strum(6, 0.7, 0.5, true); each([2, 6], function (k) { b.shaker(at(k), 0, 0, 0.7); }); }
        if (feel === 'cradle') { b.bass(at(0), low(c0), st * 5, 0.55); each([0, 1, 2, 3, 4, 5], function (k) { var v = voicing(C(k), 55); b.uke(at(k), v[[0, 1, 2, 1, 2, 1][k] % v.length], 0.9, 0.3); }); voicing(c0, 55).forEach(function (n) { b.pad(t, n, q * st, 0.45); }); }
        if (feel === 'jig') { b.bass(at(0), low(c0), st * 2, 0.85); b.bass(at(3), low(cm, B.chords.length === 1), st * 2, 0.7); each([2, 5], function (k) { strum(k, 0.7, 0.14, true); }); each([0, 2, 3, 5], function (k) { b.shaker(at(k), 0, 0, k % 3 ? 0.9 : 0.5); }); }
        if (feel === 'lounge') { b.bass(at(0), low(c0), st * 3, 0.75); b.bass(at(3), low(c0, true), st, 0.5); b.bass(at(4), low(cm), st * 3, 0.65); each([0, 3, 6], function (k) { strum(k, 0.55, 0.3, true); }); for (var e = 0; e < 8; e++) b.shaker(at(e), 0, 0, e % 4 === 2 ? 0.7 : 0.3); }
        if (feel === 'drift') { voicing(c0, 55).forEach(function (n) { b.pad(t, n, q * st, 0.8); }); b.pad(t, low(c0) + 12, q * st, 0.7); }
        if (feel === 'tick') { b.bass(at(0), low(c0), st * 2, 0.75); b.bass(at(5), low(cm, true), st * 2, 0.6); each([0, 2, 3, 5, 6], function (k) { var v = voicing(C(k), 60); b.uke(at(k), v[k % v.length], 0.3, 0.32); }); each([2, 6], function (k) { b.shaker(at(k), 0, 0, 0.8); }); }
        // Everybody lands together at the end
        return q * st;
    }

    /* ---------- What to play, and when ---------- */

    var on = true, bus = null, B = null, song = null, next = 0, pos = 0, rest = 3, last = null, been = null;
    try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* private browsing */ }
    SC.musicMood = function () {
        if (SC.onTitle) return 'title';
        var m = SC.map(), h = SC.hour();
        if (m.id === 'pub') return 'pub'; if (/apartment|station|office/.test(m.id)) return 'indoors';
        var W = SC.data.worlds[m.id]; if (W && W.music) return typeof W.music === 'function' ? W.music(h) : W.music;       // (one of the moods below)
        if (m.id === 'earth') return h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 17.5 ? 'day' : h >= 17.5 && h < 21.5 ? 'evening' : 'night';
        return SC.data.towns && SC.data.towns[m.id] || /proxima|barnard|sirius|hub/.test(m.id) ? 'city' : 'space';
    };
    function place(mood) { return /morning|day|evening|night/.test(mood) ? 'valley' : mood; }
    function pick(mood) { var fit = SC.data.tunes.filter(function (t) { return t.when === mood; }), other = fit.filter(function (t) { return t.id !== last; }); return ready((other.length ? other : fit)[Math.random() * (other.length || fit.length) | 0]); }
    SC.musicOn = function () { return on; };
    function hush(ctx, s) { if (bus) { var old = bus; old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setTargetAtTime(0, ctx.currentTime, s); setTimeout(function () { old.disconnect(); }, s * 6000); } bus = B = song = null; }
    SC.toggleMusic = function () { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* private browsing */ } if (!on && SC.audio()) hush(SC.audio().ctx, 0.15); rest = 0.3; SC.audioChanged(); };
    SC.tickMusic = function (dt) {
        var A = SC.audio(); if (!on || !A || A.ctx.state !== 'running') return;
        var ctx = A.ctx, mood = SC.musicMood(), now = ctx.currentTime;
        // The title's tune starts with your first touch, and plays on into the game
        if (been === null && mood === 'title') rest = 0.1; if (been === 'title' && mood !== 'title') been = null;
        // Through a door or off to the Moon: this one fades out. If it's only got late, they finish the tune
        if (been !== null && place(mood) !== been) { if (song) hush(ctx, 0.5); rest = Math.min(rest, 2.5); } been = place(mood);
        if (!song) { rest -= dt; if (rest > 0) return; bus = ctx.createGain(); bus.gain.value = LOUD; bus.connect(A.out); B = band(ctx, bus); song = pick(mood); last = song.id; pos = 0; next = now + 0.15; }
        // (a word in somebody's ear: a bit quieter while people talk)
        bus.gain.setTargetAtTime(LOUD * (SC.dialogue.open ? 0.6 : 1), now, 0.4);
        if (next < now) next = now + 0.05;
        while (song && next < now + 0.5) { if (pos < song.bars.length) next += bar(B, song, pos++, next); else { if (now < next + 1) return; rest = rnd(25, 55); hush(ctx, 0.3); } }
    };
    SC.musicState = function () { return { on: on, song: song && song.id, bar: pos, rest: rest }; };
    // For the tests: a whole tune, or the first few seconds
    SC.musicSample = function (id, seconds) {
        var t = ready(SC.data.tunes.filter(function (q) { return q.id === id; })[0]), len = seconds || t.seconds + 2, A = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = new A(2, 44100 * len, 44100), g = off.createGain(), b, at = 0.1; g.gain.value = LOUD; g.connect(off.destination); b = band(off, g);
        for (var i = 0; i < t.bars.length && at < len; i++) at += bar(b, t, i, at); return off.startRendering();
    };
    SC.tunes = function () { return SC.data.tunes.map(ready); };
}(SC));
