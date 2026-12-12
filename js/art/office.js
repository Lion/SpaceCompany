// Monday Corp. Warm laminate, cream plastic and petrol blue upholstery.
function upgradeOffice(cache) {
    'use strict';
    var ink = '#161a35', white = '#fffbe3', shade = '#434a67';
    var colours = {
        k: ink, d: '#272943', s: shade, m: '#70809e', l: '#acbfd0', c: '#e2e4dc', w: white,
        b: '#203c6a', B: '#2473af', u: '#44c5ee', U: '#a6f6ff',
        t: '#144560', T: '#186e80', a: '#24a0a3', A: '#52d4be', G: '#9dff95',
        r: '#792e4a', R: '#c64343', e: '#fa6445', E: '#ff9f64',
        o: '#693747', O: '#ab5941', h: '#e38d4c', H: '#ffbf64', y: '#ffea94'
    };
    var g;
    function px(x, y, w, h, c) {
        g.fillStyle = colours[c] || c;
        g.fillRect(x, y, w, h);
    }
    function stamp(x, y, rows) {
        rows.forEach(function (row, j) {
            for (var i = 0; i < row.length; i++) {
                if (row[i] !== '.') px(x + i, y + j, 1, 1, row[i]);
            }
        });
    }
    function sprite(id, width, height, frames, draw) {
        cache[id] = [];
        for (var f = 0; f < frames; f++) {
            var c = document.createElement('canvas');
            c.width = width; c.height = height;
            g = c.getContext('2d');
            draw(f);
            cache[id].push(c);
        }
    }

    // CRTs with an envelope, a spreadsheet or the reflections of the ceiling lights.
    ['deskMine', 'deskOn', 'desk'].forEach(function (id) {
        sprite(id, 36, 31, id === 'desk' ? 1 : 2, function (f) {
            px(2, 13, 32, 17, ink); px(1, 15, 34, 10, ink);
            px(2, 15, 32, 8, 'h'); px(3, 14, 30, 5, 'O');
            px(2, 21, 32, 1, 'H'); px(2, 23, 32, 1, 'o');
            px(3, 25, 30, 4, 'o'); px(4, 26, 28, 3, '#493049');
            [3, 25].forEach(function (x) {
                px(x, 24, 8, 7, ink); px(x, 25, 7, 5, 'O');
                px(x, 25, 1, 5, 'h'); px(x + 2, 27, 4, 2, 'o'); px(x + 2, 27, 4, 1, 'H');
            });
            stamp(8, 0, [
                '.kkkkkkkkkkkkkkkkkk.',
                'kwwwwwwwwwwwwwwwwclk',
                'kwccccccccccccccllmk',
                'kwlkkkkkkkkkkkkkklmk',
                'kwlkddddddddddddklmk',
                'kwlkddddddddddddklmk',
                'kwlkddddddddddddklmk',
                'kwlkddddddddddddklmk',
                'kwlkddddddddddddklmk',
                'kwlkddddddddddddklmk',
                'kwlkddddddddddddklmk',
                'kwlkddddddddddddklmk',
                'kwlkkkkkkkkkkkkkklmk',
                'kwccccccccccccccllmk',
                'kclsssssllllllkGklmk',
                '.kmmmmmmmmmmmmmmmmk.',
                '..kkkkkkkkkkkkkkkk..',
                '....kllllllllllk....',
                '...kkkkkkkkkkkkkk...'
            ]);
            if (id === 'deskMine') {
                px(12, 4, 12, 8, f ? 'B' : '#3357b1');
                stamp(13, 5, ['wwwwwwwwww', 'wBwwwwwwBw', 'wwBBwwBBww', 'wwwuBBuwww', 'wwwwwwwwww', 'UUUUUUUUUU']);
                stamp(21, 2, ['.RRR.', 'ReweR', 'ReweR', 'ReeeR', '.RRR.']);
            } else if (id === 'deskOn') {
                px(12, 4, 12, 8, 't'); px(12, 4, 12, 1, 'A');
                [2, 4, 3, 5].forEach(function (h, i) { px(13 + i * 3, 11 - h, 2, h, i === 3 && f ? 'y' : 'G'); });
            } else {
                stamp(12, 4, ['..ssss..s...', '.ssss..s....', 'ssss..s.....', 'sss..s......', 'ss..s.......', 's..s........']);
                px(23, 14, 1, 1, 'h');
            }
            stamp(10, 18, ['.kkkkkkkkkkkkkk.', 'kwwwwwwwwwwwwwlk', 'kclmlmlmlmlmlmlk', 'kllmllllllmlmlmk', '.kkkkkkkkkkkkkk.']);
            stamp(26, 18, ['.kk.', 'kwlk', 'kclk', '.kk.']);
            stamp(2, 12, ['.kkkkk..', 'kwwwwwk.', 'kwooowkk', 'kccccmck', 'kwcclm.k', 'kwcclmck', '.kllmkk.', '..kkk...']);
            if (id === 'deskMine') {
                // A model rocket on the engineer's desk.
                stamp(28, 7, ['...k...', '..kek..', '.keRrk.', '.kwcck.', '.kBuBk.', '.kwclk.', 'kewclkR', 'kRcllRk', 'krkkkrk', '.k...k.']);
            } else {
                stamp(28, 10, ['..kke.k', '.kHkmkk', '.khkmk.', 'kAAAaak', 'kaaaTTk', 'kaaaTTk', 'kTTTTtk', '.kkkkk.']);
            }
        });
    });

    sprite('officeChair', 16, 21, 1, function () {
        stamp(0, 0, [
            '....kkkkkkkk....',
            '..kkAAAAAAaakk..',
            '..kAaaaaaaaTtk..',
            '..kAaaaaaaaTtk..',
            '..kaaaTaaaTTtk..',
            '..kaaaaaaaTTtk..',
            '..kTaaaaaaTttk..',
            '...kTTTTTTttk...',
            '.kk.kkmssskk.kk.',
            'kmskkAAAAAAkkmsk',
            'kskaaaaaaaaTTksk',
            'kskTaaaaaaTTtksk',
            '.kkTTTTTTTtttkk.',
            '...kkkkkkkkkk...',
            '......kcmk......',
            '......klsk......',
            '...kkkksmkkkk...',
            '..klllmsmmmmmk..',
            '.kskkkksskkkksk.',
            '.kkk..kmkk..kkk.',
            '......kkk.......'
        ]);
    });

    // Espressomatic, with a big enamel cup and drifting steam.
    sprite('coffee', 18, 30, 2, function (f) {
        stamp(0, 0, [
            '...kkkkkkkkkkkk...',
            '..kEEEEEEEEEEEek..',
            '.kEeeeeeeeeeeeRRk.',
            '.keReeeeeeeeeeRrk.',
            '.kRRewwwwwweeeRrk.',
            '.kRRewccccwweeRrk.',
            '.kRRewccccwweeRrk.',
            '.kRReewwwweeeeRrk.',
            '.krrRwwwwwwRrrrsk.',
            '.kkkssssssssskkkk.',
            '.kwcccllllmkGkRrk.',
            '.kmmllllllmkkkRrk.',
            '.krkkkcllskkkkRrk.',
            '.kekddkmmkdddkRrk.',
            '.kekdddddddddkRrk.',
            '.kekdddddddddkRrk.',
            '.kekddwwwwwddkRrk.',
            '.kekddwcccwwdkRrk.',
            '.kekddwclldwdkRrk.',
            '.kekddlcllwwdkRrk.',
            '.kekdddllldddkRrk.',
            '.kelllllllllmmeRk.',
            'kwwwwwwwwwwwwwwllk',
            'kclllllllllllllmmk',
            '.kkkkkkkkkkkkkkkk.',
            '.kHhhhhhhhhhhhOOk.',
            '.khOOOOOOoOOoOook.',
            '.khOOOOOoooOOOook.',
            '.kOOOOOOOOOOOOook.',
            '.kkkkkkkkkkkkkkkk.'
        ]);
        stamp(6 + f, 12, ['...l.', '..c..', '.w.l.', '..l..']);
    });

    sprite('printer', 20, 29, 2, function (f) {
        // Jammed sheet above the feeder, second sheet coming out of the tray.
        stamp(4, 0, ['kkkkkkkkkk..', 'kwwwwwwwwlk.', 'kwllllllwllk', 'kwwwwwwwwwwk', 'kwmmmmmmmcwk', 'kwwwwwwwwwwk', 'kwmmmmwwwwwk', 'kwwwwwwwwwwk']);
        stamp(0, 7, [
            '..kkllllllllllllkk..',
            '.kwwwwwwwwwwwwwwwlk.',
            '.kclllllllllllllcmk.',
            'kwwwwwwwwwwwwwwwwllk',
            'kwccccccccccccccclmk',
            'kcltuuuBtcccllkkklmk',
            'kclttttttcccllkekllk',
            'kcllllllllllllkkkllk',
            'kmmkkkkkkkkkkkkkkmmk',
            'kskddddddddddddddksk',
            'kskdwwwwwwwwwwwwdksk',
            'kmkmwmmmmmmmwwwlmkdk',
            '.kkmwwwwwwwwwwwlmkk.',
            '.klwwmmmmmmmmmwlmsk.',
            '.klwwwwwwwwwwwwlmsk.',
            '..kkkkkkkkkkkkkkkk..',
            '..kcllllllllllllmk..',
            '..klmmmmmmmmmmmmmk..',
            '..klmmmsssssmmmmmk..',
            '..kmmmmmmmmmmmmmsk..',
            '..kssssssssssssssk..',
            '..kkkkkkkkkkkkkkkk..'
        ]);
        px(15, 13, 1, 1, f ? 'e' : 'y');
    });

    sprite('cabinet', 18, 32, 1, function () {
        // Tabbed manila folders peeking out of an open top drawer.
        px(1, 0, 16, 32, ink); px(2, 1, 14, 29, 's');
        px(2, 1, 14, 1, 'c'); px(2, 2, 1, 28, 'l');
        stamp(2, 3, ['.HHHH.........', '.Hyyyyyyyyyyy.', '.HhhhhhhHHHHh.', '.hhhhhhhhhhhh.', '.HHHHHHHHHHHH.', '.Hyyyyyyyyyyy.']);
        [8, 16, 23].forEach(function (y, i) {
            var x = i ? 3 : 0, w = i ? 13 : 18;
            px(x, y, w, 8, ink); px(x + 1, y + 1, w - 2, 6, 'm');
            px(x + 1, y + 1, w - 2, 1, 'l'); px(x + 1, y + 2, 2, 3, ['e', 'y', 'A'][i]);
            px(6, y + 2, 6, 2, 'w'); px(7, y + 5, 4, 2, 's'); px(7, y + 5, 4, 1, 'l');
        });
    });

    sprite('cooler', 16, 30, 2, function (f) {
        stamp(0, 0, [
            '....kkkkkkkk....',
            '...kUUUUUUuuk...',
            '..kUuuuuuuuuBk..',
            '..kuwuuuuuuuBk..',
            '..kUwUUUUUUuBk..',
            '..kuwuuuuuuBBk..',
            '..kuwuuuuuuBBk..',
            '..kuuuuuuuBBBk..',
            '..kUUuuuuuBuBk..',
            '...kBBBBBBBBk...',
            '....kkBBBBkk....',
            '.....kbbbbk.....',
            '.kkkkkkkkkkkkkk.',
            'kwwwwwwwwwwwwclk',
            'kcllllllllllllmk',
            'kwckkkkllkkkkcmk',
            'kwckRRkllkBBkcmk',
            'kwckEEksskUUkcmk',
            'kwlsrrsddsbbsllk',
            'kwlsddddddddsllk',
            'kwlsddddddddsllk',
            'kwlsddddddddsllk',
            'kwlmmmmmmmmmmllk',
            'kwccccccccccclmk',
            'kwccccccccccclmk',
            'kwccccccccccclmk',
            'kclllllllllllmmk',
            'kmlmmmmmmmmmmmsk',
            'kssssssssssssssk',
            '.kkkkkkkkkkkkkk.'
        ]);
        px(9, 6 - f * 3, 1, 1, 'w'); px(7, 7 - f, 1, 1, 'U');
    });

    sprite('clock', 16, 16, 1, function () {
        stamp(0, 0, [
            '.....kkkkkk.....',
            '...kkeeeeRRkk...',
            '..keewwwwwwRRk..',
            '.kEewwwkwwwwRrk.',
            '.kewwwwwwwwwwrk.',
            'kEwwwwwwwwwwwwRk',
            'kewwwwwwwwwwwwRk',
            'kewkkkkkwwwwkwrk',
            'kewwwwkewwwwwwrk',
            'kRwwwkkwwwwwwwrk',
            'krwwkwwwwwwwwcrk',
            '.kRwwwwwwwwwcrk.',
            '.krRwwwkwwwcrrk.',
            '..krRccccccrrk..',
            '...kkrrrrrrkk...',
            '.....kkkkkk.....'
        ]);
    });

    sprite('poster', 16, 18, 1, function () {
        stamp(0, 0, [
            'kkkkkkkkkkkkkkkk',
            'kyyyyyyyyyyyyyyk',
            'kyuuuuuuuuuuuuyk',
            'kyuHouuuuuuHouyk',
            'kyuhHOOOOOHhouyk',
            'kyuhHHhHhHHhouyk',
            'kyhHOwHHwOHHoOyk',
            'kyhHwkwHwkwHoyyk',
            'kyuhwwOrOwwhouyk',
            'kyuuohwwwhouuuyk',
            'kyuHhuuuuuHhuuyk',
            'koohhooooohhoook',
            'kyuouhHHhouuuuyk',
            'kyuuuoohHOuuuuyk',
            'kyuuuuuohOuuuuyk',
            'kyyyyyyyyyyyyyyk',
            'kykkkykykkykkkyk',
            'kkkkkkkkkkkkkkkk'
        ]);
    });

    // Dusk over the business district. Beacon lights on the distant towers.
    sprite('window', 44, 20, 2, function (f) {
        px(1, 0, 42, 20, ink); px(2, 1, 40, 18, 'm');
        ['#282656','#433676','#734486','#b45485','#fe896f','#ffc672'].forEach(function (c, i) {
            px(3, 2 + i * 2, 38, 3, c);
        });
        stamp(6, 3, ['.ww.', 'ww..', 'ww.w', '.ww.']);
        [[12, 4], [19, 6], [26, 3], [32, 5], [38, 4]].forEach(function (p) { px(p[0], p[1], 1, 1, 'w'); });
        for (var i = 0; i < 10; i++) {
            var y = [11, 13, 9, 7, 12, 10, 8, 12, 9, 11][i], x = i * 4 + 3;
            px(x, y, 4, 17 - y, i % 2 ? 'b' : 'd');
            for (var j = y + 1; j < 16; j += 2) px(x + (j % 3 ? 1 : 2), j, 1, 1, j % 3 ? 'H' : 'U');
        }
        px(16, 4, 1, 4, 'd'); px(16, 3, 1, 1, f ? 'e' : 'w');
        px(21, 1, 2, 16, 'm'); px(21, 1, 1, 16, 'c');
        px(0, 16, 44, 3, ink); px(1, 17, 42, 1, 'w'); px(2, 18, 40, 1, 'l');
    });

    sprite('door', 34, 24, 1, function () {
        px(0, 6, 34, 18, ink); px(1, 7, 32, 16, 'l'); px(2, 8, 30, 15, 's');
        [3, 18].forEach(function (x) {
            px(x, 9, 13, 14, 'm'); px(x + 1, 10, 11, 8, 'b');
            px(x + 1, 10, 11, 1, 'u'); px(x + 2, 11, 2, 6, 'B');
            px(x + 1, 19, 11, 2, 's'); px(x + 1, 19, 11, 1, 'H');
        });
        stamp(7, 0, [
            'kkkkkkkkkkkkkkkkkkkk',
            'kTTTTTTTTTTTTTTTTTTk',
            'kTwwwTwTwTwwwTwwwTTk',
            'kTwTTTwTwTTwTTTwTTTk',
            'kTwwwTTwTTTwTTTwTTTk',
            'kTwTTTwTwTTwTTTwTTTk',
            'kTwwwTwTwTwwwTTwTTTk',
            'kTTTTTTTTTTTTTTTTTTk',
            'kkkkkkkkkkkkkkkkkkkk'
        ]);
    });
}
