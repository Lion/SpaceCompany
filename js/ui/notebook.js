/*
 * Gus's notebook (data/notebook.js): what's been found, and the book itself. N, or in the menu.
 *   SC.note(id)      you've come across something he wrote about    SC.openPage(id)   the writing across a page appears
 *   SC.readBack()    catch up on everything you'd already looked at    SC.openBook(page)
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, B = SC.data.notebook, W = SC.data.wild, HOME = { earth: {}, moon: {} };
    function book() { var b = SC.kept('book'); b.notes = b.notes || {}; b.wild = b.wild || {}; b.pages = b.pages || {}; return b; }
    B.forEach(function (P) { Object.keys(P.notes || {}).forEach(function (id) { (HOME[P.id] = HOME[P.id] || {})[id] = P.notes[id]; }); });
    function noteOf(id) { for (var p in HOME) if (HOME[p][id]) return HOME[p][id]; return null; }

    // One more thing about it in each life, until he's run out
    SC.note = function (id, quiet) {
        var N = noteOf(id), b = book(); if (!N || !b.got || S.flags['note_' + id]) return false; S.flags['note_' + id] = true;
        var n = b.notes[id] || 0; if (n >= N.length) return false; b.notes[id] = n + 1; b.fresh = true; b.last = B.filter(function (P) { return P.notes && P.notes[id]; })[0].id;
        if (!quiet) SC.toast('Gus wrote something about this ' + SC.bookAt()); return true;
    };
    SC.openPage = function (id) { var b = book(); if (!b.pages[id]) { b.pages[id] = true; b.fresh = true; b.last = id; } };
    SC.readBack = function () {
        ['earth', 'moon'].forEach(function (m) { (SC.MAPS[m].props || []).forEach(function (p, i) { if (p.kind === 'lore' && SC.found(m, i)) SC.note(p.id, true); }); });
        if (S.flags.errand_permit) SC.note('form12', true); if (S.flags.l7home) { SC.openPage('moon'); SC.note('l7home', true); }
    };
    SC.bookAt = function () { return rt.touchUsed ? '(it\'s in the menu)' : '(N)'; };
    SC.hasBook = function () { return !!SC.kept('book').got; };

    function lines(P) { return !P.later ? P.lines : book().pages[P.id] ? P.later : []; }
    function margins(P) { var b = book(); return (SC.data.margins[P.id] || []).filter(function (m) { return m.when(function (k) { return !!b.notes[k]; }, S); }); }
    function caught(P) { return P.wild ? Object.keys(W).filter(function (k) { return W[k].on === P.wild && W[k].gus && book().wild[k]; }) : []; }
    function written(P) { return lines(P).length || caught(P).length || Object.keys(P.notes || {}).some(function (k) { return book().notes[k]; }); }

    function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    var NAMES = { plaza: 'The fountain', well: 'The well', initials: 'The stone by the mill pond', telescope: 'The hill', bottle: 'The cove', signature: 'The rock in the woods', workshop: 'The workshop', pierBench: 'The end of the pier', form12: 'Form 12', shed: 'Under the sheet', l7home: 'L-7', ledge: 'The ledge', flag: 'The flag', moonrover: 'The rover' };
    SC.openBook = function (id) {
        if (!SC.hasBook() || SC.dialogue.open || SC.flight) return; var b = book(), pages = B.filter(written), i = Math.max(0, pages.findIndex(function (P) { return P.id === (id || b.last || 'cover'); })), P = pages[i], h = '';
        lines(P).forEach(function (l) { h += '<p class="gus">' + esc(l) + '</p>'; });
        Object.keys(P.notes || {}).forEach(function (k) { var n = b.notes[k]; if (n) h += '<h4>' + NAMES[k] + '</h4>' + P.notes[k].slice(0, n).map(function (l) { return '<p class="gus">"' + esc(l) + '"</p>'; }).join(''); });
        var q = margins(P); if (q.length) h += '<div class="mine">' + q.map(function (m) { return '<p>' + esc(m.say) + '</p>'; }).join('') + '</div>';
        caught(P).forEach(function (k) { h += '<div class="caught"><canvas width="60" height="60" data-art="wl_' + k + '" aria-hidden="true"></canvas><div><h4>' + W[k].name + '</h4><p class="gus">"' + esc(W[k].gus) + '"</p></div></div>'; });
        var to = function (d) { return function () { SC.openBook(pages[(i + d + pages.length) % pages.length].id); }; };
        SC.openPanel(P.title, [{ html: h }], pages.length > 1 ? [{ label: 'Back a page', run: to(-1), disabled: i === 0 }, { label: 'Next page', run: to(1), disabled: i === pages.length - 1 }] : []);
        var el = SC.$('actionPanel'); el.classList.add('book'); el.scrollTop = 0; [].forEach.call(el.querySelectorAll('canvas'), function (c) { Pixels.fit(c.getContext('2d'), c.dataset.art, 60, 60, 0); }); b.fresh = false; b.last = P.id;
    };
}(SC));
