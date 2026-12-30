/*
 * Moving house: from lion.github.io/SpaceCompany to spacedude.app.
 *
 * Browsers keep saves separately for every web address, so the old address packs the player's
 * game into the link ("#game=...", never sent to a server) and the new one unpacks it, once,
 * and only from a link followed on the old site. Nothing is deleted at either end.
 *
 * OPEN switches on the old address's half: until it's true, the old site just plays the game.
 */
(function (SC) {
    'use strict';

    var OPEN = false, OLD = 'lion.github.io', NEW = 'spacedude.app', KEY = 'spaceCompanyRpg', GONE = 'spaceCompanyMoved', BACKUP = KEY + '.beforeMove';
    var host = location.hostname, packed = (location.hash.match(/^#game=([zp][\w-]+)$/) || [])[1];
    function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function write(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    function parse(raw) { try { var s = JSON.parse(raw); return s && typeof s.v === 'number' && s.player && s.flags ? s : null; } catch (e) { return null; } }

    /* ---------- Packing ---------- */
    function toText(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function toBytes(text) { var s = atob(text.replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
    function through(bytes, how) { return new Response(new Blob([bytes]).stream().pipeThrough(how)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
    // (z: squashed; p: plain, for browsers that can't squash)
    function pack(raw) {
        var bytes = new TextEncoder().encode(raw);
        if (!window.CompressionStream) return Promise.resolve('p' + toText(bytes));
        return through(bytes, new CompressionStream('deflate')).then(function (b) { return 'z' + toText(b); });
    }
    function unpack(text) {
        return Promise.resolve().then(function () {
            var bytes = toBytes(text.slice(1));
            return text[0] === 'z' ? through(bytes, new DecompressionStream('deflate')) : bytes;
        }).then(function (b) { return new TextDecoder().decode(b); });
    }

    /* ---------- The card ---------- */
    function card(title, lines, buttons) {
        var old = document.getElementById('moving'), el = document.createElement('div'), box = document.createElement('div'); if (old) old.remove();
        el.id = 'moving'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title); box.className = 'panel'; el.appendChild(box);
        var h = document.createElement('h2'); h.textContent = title; box.appendChild(h);
        lines.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; box.appendChild(p); });
        buttons.forEach(function (b, i) { var a = document.createElement(b.href ? 'a' : 'button'); a.textContent = b.text; if (b.href) a.href = b.href; else a.type = 'button'; if (i) a.className = 'quiet'; if (b.go) a.addEventListener('click', b.go); box.appendChild(a); });
        // (what's done on the card isn't also done in the game behind it)
        ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'mousedown', 'click', 'keydown'].forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }); });
        document.body.appendChild(el); var first = box.querySelector('a, button'); if (first) first.focus();
    }

    /* ---------- The new address: unpack ---------- */
    function arrive() {
        SC.moving = true; // nothing is saved, and no newer version fetched, until this is settled
        var mine = parse(read(KEY));
        function done() { history.replaceState(null, '', location.pathname + location.search); location.reload(); }
        card('Unpacking', ['Your game is coming up the stairs. Mind the paintwork.'], []);
        unpack(packed).then(function (raw) {
            var s = parse(raw); if (!s) throw new Error('not a game');
            function take() { if (mine) write(BACKUP, read(KEY)); if (write(KEY, raw)) done(); else sorry(); }
            if (!mine || !mine.flags.prologueDone && !mine.flags.pLetter && !(mine.prologue > 0)) return take();
            var when = function (t) { return t ? new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'some time ago'; };
            card('Two games', ['There\'s already a game here, last played ' + when(mine.savedAt) + '. The one you\'ve brought was last played ' + when(s.savedAt) + '.', 'Which one do you want to play?'],
                [{ text: 'The one I\'ve brought', go: take }, { text: 'The one that\'s here', go: done }]);
        }).catch(sorry);
        function sorry() { card('That box was empty', ['Your game didn\'t survive the journey. It\'s still safe at the old address, so you can go back and try again.'], [{ text: 'Try again', href: 'https://' + OLD + '/SpaceCompany/' }, { text: 'Carry on here', go: done }]); }
    }

    /* ---------- The old address: pack ---------- */
    function leave() {
        SC.moving = true;
        var raw = read(KEY), url = 'https://' + NEW + '/';
        if (!parse(raw)) { location.replace(url); return; }
        pack(raw).then(function (text) {
            var link = url + '#game=' + text, mark = function () { write(GONE, '1'); };
            if (read(GONE)) card('We\'ve moved', ['SpaceDude lives at ' + NEW + ' now. You\'ve taken your game there already.'], [{ text: 'Go to ' + NEW, href: url }, { text: 'Take this game again', href: link }]);
            else card('We\'ve moved', ['SpaceDude has its own address now: ' + NEW + '. Same valley, same cats, nicer door.', 'Your game is packed and comes with you.'], [{ text: 'Take my game there', href: link, go: mark }]);
        }).catch(function () { SC.moving = false; }); // can't pack: they can carry on playing here
    }

    if (host === NEW && packed) {
        if (document.referrer.indexOf('https://' + OLD + '/') === 0) arrive();
        else history.replaceState(null, '', location.pathname + location.search); // not from us
    } else if (host === OLD && (OPEN || /[?&]moving=1\b/.test(location.search))) leave();
}(window.SC = window.SC || {}));
