/*
 * Recorded sound: real sea, real gulls, real rain, put where the game's sea, gulls and rain are.
 * js/sound.js makes everything by itself; this takes over from it, one sound at a time, as the recordings
 * arrive (cut by tools/sound/cut.py, credits in assets/CREDITS.md). No recordings, no matter: opened
 * straight from a folder, or on a bad line, you hear the made ones.
 *
 *   SC.scene(mix)       what the recordings should be doing, from what can be heard here (SC.soundMix)
 *   recorder(ctx, out)  plays them: two copies of each loop, out of step and to either side, so it's wide and never repeats
 *
 * How the world changes it: far-off things lose their edge; walls muffle what's outside; one wind moves the trees, the
 * ropes and the sea together; crickets and birds go quiet when you come tramping through, and come back when you
 * stand still; it thunders in heavy rain; Bram's hammer is Bram; and everything makes room while people talk.
 */
(function (SC) {
    'use strict';

    var S = SC.S, U = SC.util, T = SC.TILE, WHERE = (document.documentElement.getAttribute('data-home') || '') + 'assets/sound/', CUT = 1;
    var SHOTS = { gulls: [[0.02, 4], [4.32, 4], [8.62, 6], [14.92, 4], [19.22, 4], [23.52, 5]], owl: [[0.02, 8], [8.32, 7.5], [16.12, 7.5]], thunder: [[0.02, 14], [14.32, 14], [28.62, 14], [42.92, 14]], hammer: [[0.02, 6], [6.32, 4], [10.62, 6]], purr: [[0.02, 8]] };
    // Which made sounds each recording stands in for
    var INSTEAD = { sea: ['sea', 'wave'], shore: ['wave'], harbour: ['water', 'lap'], rigging: ['rigging'], stream: ['stream', 'gurgle'], lake: ['water', 'lap'], birds: ['bird'], dawn: ['bird'], crickets: ['cricket'], trees: ['wind'], gale: ['gale'], leaves: ['rain'], downpour: ['rain'], fire: ['hearth', 'crackle'], pub: ['talkers'], gulls: ['gull'], owl: ['owl'] };
    function near(v) { return U.clamp(v, 0, 1); }

    /* ---------- What the world is up to ---------- */

    var calm = 0, last = [0, 0];
    // One wind for everything: it gets up, and drops again, over half a minute or so
    SC.gust = function (t) { t = t === undefined ? S.time : t; return near(0.5 + 0.32 * Math.sin(t * 0.21) + 0.24 * Math.sin(t * 0.083 + 1.3) + 0.14 * Math.sin(t * 0.47 + 4)); };
    // { loops: { name: [how loud, which side, how clear: 1 right here, 0 far off or through a wall] }, shots: { name: [a minute, how loud, side, spread, how clear] } }
    SC.scene = function (mx) {
        if (SC.onTitle) return { loops: { sea: [0.35, 0, 0.6], harbour: [0.2, 0.2, 0.8] }, shots: { gulls: [2.5, 0.16, 0, 0.7, 0.5] } };
        var m = SC.map(), h = SC.hour(), b = mx.beds, c = mx.calls, loops = {}, shots = {}, g = SC.gust(), hush = 0.35 + 0.65 * near(calm / 3);
        function loop(n, v, pan, clear) { if (v > 0.004) loops[n] = [v, pan || 0, clear === undefined ? 1 : clear]; }
        if (m.id === 'pub') {
            loop('fire', 0.3, -0.4); loop('pub', 0.1 + 0.05 * Math.min(8, mx.talkers.length), 0.1);
            // The harbour and the weather, through the wall
            var w = SC.raining('earth'); loop('harbour', 0.12, 0.2, 0); loop('downpour', w * 0.35, 0, 0); return { loops: loops, shots: shots };
        }
        if (m.id === 'earth') {
            var wet = SC.raining(), sea = b.sea ? b.sea[0] : 0, side = b.sea ? b.sea[1] : 0, hb = c.rigging ? b.water[0] : 0, lk = b.water && !hb ? b.water[0] : 0, run = b.stream ? b.stream[0] : 0, day = c.bird ? near(c.bird[0] / 22) : 0;
            loop('sea', sea * (0.85 + 0.3 * g), side, sea); loop('shore', near(sea * 2 - 0.4) * 0.75, side, near(sea * 1.4));
            if (hb) { loop('harbour', hb * 0.5, b.water[1], hb); loop('rigging', hb * (0.12 + 0.4 * g * g), b.water[1], hb); }
            loop('lake', lk * 0.5, lk && b.water[1], near(lk * 2)); loop('stream', run * 0.62, run && b.stream[1], near(run * 2.2));
            loop(h < 8 ? 'dawn' : 'birds', day * 0.3 * hush, 0, 0.6 + 0.4 * hush); if (c.cricket) loop('crickets', c.cricket[0] / 18 * 0.2 * hush, 0);
            loop('trees', (0.05 + 0.24 * g * near((mx.trees || 0) / 8)) * (1 + wet), 0, 0.4 + 0.6 * g); loop('leaves', near(wet * 2.4) * 0.34 * (1 - 0.5 * near(wet * 2 - 1)), 0); loop('downpour', near(wet * 1.7 - 0.7) * 0.45, 0);
            if (c.gull) shots.gulls = [c.gull[0] * 0.55, c.gull[1] * 0.5, c.gull[2], c.gull[3], c.gull[1]];
            if (c.owl) shots.owl = [c.owl[0] * 0.6, 0.22 * hush, 0, 0.8, 0.5]; if (wet > 0.6) shots.thunder = [1.1, 0.5 * wet, 0, 0.5, 0.35];
            // Bram, when he's at it
            var bram = (m.npcs || []).filter(function (n) { return n.id === 'bram'; })[0], L = bram && bram.life;
            if (h >= 8 && h < 18.5 && L && L.what === 'work' && L.there && bram.x > 0) { var dx = bram.x + 0.5 - S.player.x / T, d = Math.hypot(dx, bram.y + 0.5 - S.player.y / T); if (d < 26) shots.hammer = [7, Math.pow(1 - d / 26, 1.6) * 0.38, U.clamp(dx / 14, -0.7, 0.7), 0, near(1.1 - d / 22)]; }
            return { loops: loops, shots: shots };
        }
        if (b.gale) loop('gale', b.gale[0] * (0.25 + 0.45 * g), 0, 0.5 + 0.5 * g);
        return { loops: loops, shots: shots };
    };

    /* ---------- Playing it ---------- */

    function clear(c) { return 350 * Math.pow(45, c); }     // (how high it can still be heard: 350 Hz to 16 kHz)
    function recorder(ctx, out, fetcher) {
        var files = {}, going = {}, busy = 0;
        function get(n) {
            var f = files[n]; if (f) { f.used = ctx.currentTime; return f.buf; } f = files[n] = { buf: null, used: ctx.currentTime };
            fetcher(WHERE + n + '.mp3?v=' + CUT).then(function (d) { return new Promise(function (ok, no) { var p = ctx.decodeAudioData(d, ok, no); if (p && p.catch) p.catch(no); }); }).then(function (b) { f.buf = b; }).catch(function () { f.no = true; }); return null;
        }
        function pan(v, to) { if (!ctx.createStereoPanner) return { node: to }; var p = ctx.createStereoPanner(); p.pan.value = v; p.connect(to); return { node: p, pan: p.pan }; }
        function start(n, buf) {
            var g = ctx.createGain(), f = ctx.createBiquadFilter(), len = buf.duration, two = []; g.gain.value = 0; f.type = 'lowpass'; f.Q.value = 0.2; f.frequency.value = 9000; f.connect(g); g.connect(out);
            // Each copy fades out near its end and in again near its start; when one's doing that the other's in full voice
            [0, 1].forEach(function (k) { var p = pan(k ? 0.45 : -0.45, f); two.push({ out: p, next: 0, k: k }); }); return { gain: g.gain, clear: f.frequency, two: two, len: len, buf: buf, node: g, srcs: [] };
        }
        function feed(q, now) {
            var F = Math.min(5, q.len / 4); q.two.forEach(function (h) {
                if (h.next > now + 1) return; var first = !h.next, t = Math.max(now, h.next), from = first ? Math.random() * q.len * 0.4 + h.k * q.len * 0.4 : 0, s = ctx.createBufferSource(), g = ctx.createGain(), end = t + q.len - from, up = first ? 0.05 : F;
                if (end - t < F * 2) { from = 0; end = t + q.len; } s.buffer = q.buf; s.connect(g); g.connect(h.out.node); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.75, t + up); g.gain.setValueAtTime(0.75, end - F); g.gain.linearRampToValueAtTime(0, end); s.start(t, from); s.stop(end + 0.05); q.srcs.push(s); s.onended = function () { q.srcs.splice(q.srcs.indexOf(s), 1); g.disconnect(); }; h.next = end - F;
            });
        }
        function shot(n, v, side, cl, t, which) {
            var b = get(n); if (!b) return false; var q = SHOTS[n], c = q[which === undefined ? Math.random() * q.length | 0 : which], s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), rate = n === 'hammer' ? 1 : 0.94 + Math.random() * 0.12;
            s.buffer = b; s.playbackRate.value = rate; f.type = 'lowpass'; f.Q.value = 0.2; f.frequency.value = clear(cl); g.gain.value = v; s.connect(f); f.connect(g); g.connect(pan(side, out).node); s.start(t || ctx.currentTime, c[0], c[1]); busy = Math.max(busy, (t || ctx.currentTime) + c[1]); s.onended = function () { g.disconnect(); }; return c[1];
        }
        return {
            files: files, going: going, shot: shot,
            // Returns which recordings are ready, so the made sounds they replace can stop
            play: function (sc, dt, now, glide) {
                var on = {}, n;
                for (n in sc.loops) { var b = get(n); if (!b) continue; on[n] = true; var q = going[n] || (going[n] = start(n, b)), L = sc.loops[n]; q.off = 0; feed(q, now); q.gain.setTargetAtTime(L[0], now, glide); q.clear.setTargetAtTime(clear(L[2]), now, glide); q.two.forEach(function (h) { if (h.out.pan) h.out.pan.setTargetAtTime(U.clamp(L[1] + (h.k ? 0.4 : -0.4), -1, 1), now, glide); }); }
                for (n in going) if (!on[n]) { var o = going[n]; o.gain.setTargetAtTime(0, now, glide); o.off = (o.off || 0) + dt; if (o.off > 6) { o.srcs.slice().forEach(function (s) { s.stop(); }); o.node.disconnect(); delete going[n]; } else feed(o, now); }
                for (n in sc.shots) { var c = sc.shots[n]; if (get(n)) { on[n] = true; if (Math.random() < c[0] / 60 * dt && !((files[n].until || 0) > now)) { var len = shot(n, c[1], U.clamp(c[2] + (Math.random() * 2 - 1) * c[3], -0.9, 0.9), c[4], now + 0.02); files[n].until = now + len * 0.8; if (n === 'thunder' && SC.noise) SC.noise(); } } }
                // Hand back what hasn't been wanted for a while: each is a few megabytes once it's unpacked
                for (n in files) if (!going[n] && now - files[n].used > 45 && now > busy) delete files[n];
                return on;
            }
        };
    }
    SC.recorder = recorder; SC.recordings = function () { return Object.keys(INSTEAD).concat('thunder', 'hammer', 'purr').filter(function (n, i, a) { return a.indexOf(n) === i; }); };
    // Take out of the mix whatever a recording is doing instead
    SC.without = function (mx, on) { var out = { beds: {}, calls: {}, talkers: mx.talkers }, gone = {}, n; for (n in on) (INSTEAD[n] || []).forEach(function (k) { gone[k] = true; }); for (n in mx.beds) if (!gone[n]) out.beds[n] = mx.beds[n]; for (n in mx.calls) if (!gone[n]) out.calls[n] = mx.calls[n]; if (gone.talkers) out.talkers = []; return out; };
    SC.tickCalm = function (dt) { var x = S.player.x, y = S.player.y; if (Math.hypot(x - last[0], y - last[1]) > 0.5) calm = Math.max(0, calm - dt * 2.5); else calm = Math.min(4, calm + dt); last = [x, y]; };
}(SC));
