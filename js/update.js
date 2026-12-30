/*
 * Keeps an open or remembered page up to date: asks the site which version is newest and, if
 * it isn't this one, saves and loads it. The version comes from tools/stamp.js.
 */
(function (SC) {
    'use strict';

    SC.VERSION = document.documentElement.getAttribute('data-version') || '';
    if (!SC.VERSION || !/^http/.test(location.protocol) || !window.fetch) return;
    var last = 0;
    function check() {
        if (SC.moving || SC.flight || Date.now() - last < 60000) return; last = Date.now();
        fetch('version.json?t=' + last, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
            var url = new URL(location.href);
            // (if that version has been asked for already and this still isn't it, don't go round in circles)
            if (!d || !/^\w+$/.test(d.version) || d.version === SC.VERSION || url.searchParams.get('v') === d.version) return;
            if (SC.save && SC.S) SC.save();
            url.searchParams.set('v', d.version); location.replace(url.href);
        }).catch(function () { /* offline: carry on with this one */ });
    }
    check();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
}(SC));
