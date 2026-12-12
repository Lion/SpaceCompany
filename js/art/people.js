// Shared designs for the four-way walk cycles and the radio portraits.
// The renderer anchors the feet on row 17 and crops the sleeping head at row 11.
function upgradePeople(cache, portraits) {
    'use strict';

    // Jacket, hair or shell, skin or faceplate, trim, silhouette.
    const crew = {
        foreman:    ['217b96', 'f38a38', 'ffca93', 'ffd454', 'bob'],
        scientist:  ['f1e2bb', '74464c', 'df935e', '40e5ce', 'specs'],
        commander:  ['ae354d', 'efb5d5', '995448', 'ffdb70', 'beret'],
        prospector: ['bb4837', 'e5dfcf', 'e89968', 'ffba38', 'miner'],
        professor:  ['7d569f', 'd8b8d4', 'cc835c', '91ecff', 'bun'],
        busker:     ['dc6044', '753735', 'e79768', 'fcce56', 'tuft'],
        villager1:  ['538952', '954d2f', 'f6ad70', 'f9cd65', 'straw'],
        villager2:  ['8d453e', '393344', 'a25a44', 'ff9735', 'beard'],
        villager3:  ['bd445a', 'f39950', 'ffd19b', '85f1d1', 'bob'],
        villager4:  ['7a538a', '433045', '95533e', 'ffcf63', 'bun'],
        villager5:  ['52965b', '675042', 'e9a067', 'fee099', 'tuft'],
        elder:      ['826341', 'f3e2bc', 'dfa16a', 'd5efa1', 'beard'],
        child:      ['e59332', 'f25336', 'ffd3a2', 'fff58f', 'pigtails'],
        robot:      ['6c8492', 'b4cccd', '203245', 'ff5858', 'bot'],
        diver:      ['236a9d', '5dd9e8', '104579', 'c3fffc', 'bubble'],
        keeper:     ['72887a', 'bac39e', '243442', 'f6d76b', 'helm'],
        envoy:      ['477d5b', '98cb42', 'badd51', 'fff498', 'leaf'],
        watcher:    ['4c95c9', 'afe8ff', '226da6', 'dbffff', 'wisp'],
        ember:      ['bf3343', 'ff7440', 'ae2334', 'ffe260', 'flame'],
        nyx:        ['eee4dd', 'e8dddc', '37253e', 'fe5d91', 'hooded'],
        carnelian:  ['af2940', 'ea4e48', '4e213a', 'ffce62', 'crest'],
        prasnian:   ['d68b30', 'ffce63', '412339', 'faf9aa', 'helm'],
        hyacinite:  ['593794', '865ab6', '2d1e47', 'e28aff', 'hooded'],
        kitrinos:   ['dfa042', 'ffbf48', '8f462f', 'fff9c5', 'ears'],
        moviton:    ['56637a', '99a7bf', '26293c', 'fc7774', 'bot'],
        overlord:   ['612343', 'fff2d0', '392337', 'fd4d78', 'horns']
    };

    // Each colony has six outfits, with the same anatomy as its envoy.
    ['villager1', 'villager2', 'villager3', 'villager4', 'villager5', 'child'].forEach((key, i) => {
        crew['hartleyCitizen' + i] = crew[key];
    });
    const colonies = {
        ooli: ['envoy', '89c34a', '57d59d', 'ffbd64', '75dde0', 'b090ef', 'ff8d86'],
        barnard: ['watcher', '8be7fe', '99abf5', '97f2dc', 'd5aaff', 'f5c1d2', 'b9ebc1'],
        sirius: ['ember', 'ff7939', 'ff576c', 'ffbb43', 'ff84ae', '46cdfe', '70ecc8']
    };
    Object.keys(colonies).forEach(id => {
        const [look, ...colors] = colonies[id];
        const [, , face, trim, style] = crew[look];
        colors.forEach((color, i) => {
            crew[id + 'Citizen' + i] = [colors[(i + 1) % 6], color, face, trim, style];
        });
    });

    const ink = '#1d1930', white = '#fffeeb', navy = '#30314e';
    function blend(a, b, amount) {
        const rgb = [1, 3, 5].map(i => Math.round(
            parseInt(a.slice(i, i + 2), 16) * (1 - amount) + parseInt(b.slice(i, i + 2), 16) * amount
        ));
        return 'rgb(' + rgb.join(',') + ')';
    }

    function draw(design, dir, frame, portrait) {
        const [coat, hair, face, accent] = design.slice(0, 4).map(s => '#' + s);
        const kind = design[4];
        const is = (...styles) => styles.includes(kind);
        const human = is('bob', 'specs', 'beret', 'miner', 'bun', 'tuft', 'straw', 'beard', 'pigtails');
        const side = dir === 'left' || dir === 'right', back = dir === 'up';
        const c = document.createElement('canvas');
        c.width = portrait ? 36 : 16;
        c.height = portrait ? 36 : 20;
        const g = c.getContext('2d');
        const scale = portrait ? 3 : 1;
        const step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
        const lift = portrait ? 0 : Math.abs(step) - (kind === 'pigtails' ? 1 : 0);
        const shadow = blend(hair, ink, .47), sheen = blend(hair, white, .46);
        const seam = blend(coat, ink, .48), cuff = blend(coat, white, .39);
        const blush = blend(face, '#9e2742', .35);
        function rect(x, y, w, h, color) {
            g.fillStyle = color;
            g.fillRect(x, y, w, h);
        }
        // Draw a left-facing profile by reflecting each cluster.
        function p(x, y, w, h, color) {
            if (dir === 'right') x = 16 - x - w;
            rect(x * scale - (portrait ? 6 : 0), (y - lift) * scale, w * scale, h * scale, color);
        }
        function round(x, y, w, h, color) {
            p(x + 1, y, w - 2, h, color);
            p(x, y + 1, w, h - 2, color);
        }
        if (portrait) {
            // A two-tone radio backdrop, with a little reflected suit colour.
            rect(0, 0, 36, 36, blend(coat, ink, .82));
            for (let y = 6; y < 36; y += 3) {
                const x = Math.max(0, 14 - Math.floor(y / 2));
                rect(x, y, 36 - 2 * x, 3, blend(coat, ink, .64));
            }
            rect(2, 8, 3, 1, accent); rect(3, 7, 1, 3, white);
            rect(32, 4, 1, 1, white);
            rect(30, 7, 1, 1, accent);
        } else {
            // Legs do not inherit the head bob. The nearer boot crosses in profile.
            for (const sign of [-1, 1]) {
                const x = side ? 6 + sign * step * 2 : sign === -1 ? 4 : 9;
                const y = step === sign ? 16 : 17;
                rect(x, 13, 4, y - 12, ink);
                rect(x + 1, 14, 2, y - 14, navy);
                rect(x + 1, y - 1, 2, 1, seam);
                rect(x + 1, y, 1, 1, shadow);
            }
        }
        round(3, 9, 10, 7, ink);
        p(4, 10, 8, 5, seam);
        p(4, 11, 6, 3, coat);
        p(5, 11, 1, 2, cuff);
        p(7, 11, 1, 4, seam);
        p(7, 14, 2, 1, accent);
        p(9, 12, 2, 1, white);
        if (back || side) {
            const x = side ? 10 : 5;
            round(x, 9, 6, 6, ink);
            p(x + 1, 10, 4, 4, seam);
            p(x + 1, 10, 3, 2, cuff);
            p(x + 2, 12, 2, 1, accent);
        }
        function arm(x, y) {
            round(x, y, 4, 5, ink);
            p(x + 1, y + 1, 2, 2, coat);
            p(x + 1, y + 1, 1, 1, cuff);
            p(x + 1, y + 3, 2, 1, human ? face : hair);
        }
        if (side) arm(6 + 2 * step, 11);
        else { arm(2, 10 + step); arm(10, 10 - step); }
        p(5, 10, 6, 1, accent);
        p(9, 11, 2, 1, accent);
        if (portrait) {
            rect(0, 33, 36, 3, seam);
            rect(4, 31, 28, 5, coat);
            rect(6, 31, 24, 3, accent);
            rect(9, 34, 18, 2, seam);
            rect(16, 33, 4, 3, white);
            rect(2, 32, 4, 2, cuff);
            rect(30, 32, 4, 2, cuff);
        }

        // Head, crown and reflected light.
        round(2, 1, 12, 9, ink);
        p(4, 0, 8, 11, ink);
        round(3, 2, 10, 7, shadow);
        p(5, 1, 6, 9, shadow);
        round(3, 1, 9, 6, hair);
        p(4, 2, 4, 1, sheen);
        p(3, 3, 2, 1, sheen);
        if (is('pigtails', 'leaf', 'ears', 'horns')) {
            for (const x of [1, 12]) {
                const y = is('pigtails') ? 4 : 0;
                round(x, y, 3, 5, ink);
                p(x + 1, y + 1, 1, 3, hair);
                p(x + 1, y + 1, 1, 1, accent);
                if (is('pigtails')) p(x, 5, 3, 1, accent);
            }
        }
        if (is('bun', 'tuft', 'crest', 'wisp', 'flame')) {
            const x = side ? 9 : 7;
            round(x, 0, 5, 4, ink);
            p(x + 1, 1, 3, 3, is('crest', 'flame') ? accent : hair);
            p(x + 2, 1, 2, 1, sheen);
            if (is('wisp', 'flame')) {
                p(5, 0, 1, 3, hair);
                p(6, 1, 1, 2, accent);
            }
        }
        if (back) {
            p(5, 5, 7, 3, hair);
            p(6, 8, 2, 1, hair);
            if (!human) {
                p(5, 6, 6, 2, seam);
                p(6, 6, 3, 1, accent);
            }
        } else {
            const x = side ? 2 : 4, w = side ? 7 : 8;
            round(x - 1, 3, w + 2, 7, human ? shadow : ink);
            round(x, 4, w, 6, human ? blush : face);
            round(x, 5, w - 1, 4, face);
            p(x + 2, 9, w - 4, 1, face);
            if (side) {
                p(8, 5, 2, 4, shadow);
                p(8, 6, 1, 2, human ? face : accent);
                p(9, 3, 2, 3, hair);
            }
            if (human) {
                p(x, 3, 5, 1, hair);
                p(x, 4, 2, 1, hair);
                p(x + 4, 4, 2, 1, shadow);
                if (is('bob', 'beret', 'pigtails')) {
                    p(x + 5, 4, 2, 1, hair);
                    p(x + 6, 5, 1, 2, shadow);
                    p(x, 4, 1, 2, hair);
                }
            }
            if (is('bubble')) {
                p(x + w, 5, 2, 3, seam);
                p(x + w, 5, 1, 2, accent);
                p(x + 1, 3, 4, 1, sheen);
                p(x + 1, 5, 3, 1, sheen);
            }
            if (is('beard', 'miner')) {
                p(x, 8, w, 1, shadow);
                p(x + 1, 9, w - 2, 2, hair);
                p(x + 2, 8, 2, 1, sheen);
            }
            if (is('horns', 'helm', 'crest', 'ears')) {
                p(x + 3, 3, 2, 5, hair);
                p(x + 3, 4, 1, 3, sheen);
                p(x + 1, 9, w - 2, 1, shadow);
            }
            if (is('bot')) {
                p(x, 4, w, 1, hair);
                p(x + 1, 8, w - 2, 1, shadow);
                p(x + 2, 9, 3, 1, ink);
            }
            if (is('specs', 'bun')) p(x, 6, w - 1, 1, ink);
            const eyes = side ? [4] : [5, 10];
            for (const ex of eyes) {
                if (is('specs', 'bun')) {
                    p(ex - 1, 5, 3, 3, ink);
                    p(ex - 1, 5, 2, 1, accent);
                }
                p(ex, 6, 1, 2, human || is('leaf') ? ink : accent);
                if (!human && !is('leaf')) p(ex, 6, 1, 1, white);
                if (portrait) {
                    const u = ex * 3 - 6;
                    rect(u - 1, 18, 5, 5, human || is('leaf') ? ink : accent);
                    rect(u, 18, 2, 2, white);
                    if (human) {
                        rect(u, 22, 3, 1, coat);
                        rect(u - 1, 24, 4, 1, blush);
                        rect(u - 1, 15, 4, 1, shadow);
                    }
                }
            }
            if (portrait && (human || is('leaf'))) {
                rect(16, 26, 4, 1, ink);
                rect(20, 25, 1, 1, ink);
                rect(17, 23, 2, 1, blush);
            }
            if (!human && !is('bubble', 'leaf')) {
                p(7, 2, 2, 2, accent);
                p(7, 2, 1, 1, white);
            }
        }
        // Distinct crests and faceplates keep the factions legible at map scale.
        if (!back && !side) {
            if (is('horns')) {
                p(4, 5, 2, 1, hair);
                p(10, 5, 2, 1, hair);
                p(6, 6, 4, 1, hair);
                p(6, 9, 4, 1, hair);
                p(7, 9, 1, 1, ink);
                p(9, 9, 1, 1, ink);
                p(3, 1, 1, 2, shadow);
                p(12, 1, 1, 2, shadow);
            } else if (is('ears')) {
                p(6, 8, 4, 2, accent);
                p(7, 8, 2, 1, ink);
                p(4, 4, 3, 1, hair);
                p(9, 4, 3, 1, hair);
            } else if (is('hooded')) {
                p(4, 8, 8, 1, shadow);
                p(5, 9, 6, 1, hair);
                p(7, 4, 2, 1, shadow);
                p(6, 5, 4, 1, ink);
            } else if (is('crest')) {
                p(7, 0, 2, 2, accent);
                p(3, 6, 1, 4, hair);
                p(12, 6, 1, 4, hair);
            } else if (is('bot')) {
                p(3, 3, 10, 1, hair);
                p(4, 5, 8, 1, ink);
                p(6, 6, 4, 1, accent);
            } else if (is('flame', 'wisp')) {
                p(4, 3, 2, 1, hair);
                p(10, 3, 2, 1, hair);
                p(7, 4, 2, 1, accent);
                if (is('flame')) {
                    p(4, 5, 2, 1, accent);
                    p(10, 5, 2, 1, accent);
                }
            }
            if (portrait && human) {
                rect(11, 17, 4, 1, white);
                rect(21, 17, 4, 1, white);
                rect(10, 24, 2, 1, blush);
                rect(24, 24, 2, 1, blush);
                if (is('bob')) {
                    rect(25, 11, 6, 2, accent);
                    rect(27, 10, 2, 4, white);
                    rect(28, 24, 2, 3, accent);
                }
            }
        }
        if (is('straw', 'miner', 'beret')) {
            const hat = is('beret') ? coat : accent;
            round(3, 0, 10, 5, ink);
            round(4, 1, 8, 3, hat);
            p(5, 1, 4, 1, blend(hat, white, .48));
            p(2, 3, 12, 2, ink);
            p(2, 3, 12, 1, hat);
            if (!back && !is('straw')) p(side ? 3 : 8, 2, 2, 2, white);
        }
        return c;
    }

    // Hartley residents reuse their named versions. Both planted poses are
    // identical, so each walk needs only three canvases per direction.
    const rendered = new Map();
    Object.keys(crew).forEach(name => {
        const design = crew[name], source = rendered.get(design);
        portraits[name] = source ? portraits[source] : draw(design, 'down', 0, true);
        ['down', 'up', 'left', 'right'].forEach(dir => {
            for (const frame of [0, 1, 3]) {
                cache[name + dir + frame] = source ? cache[source + dir + frame] : draw(design, dir, frame, false);
            }
            cache[name + dir + 2] = cache[name + dir + 0];
        });
        rendered.set(design, name);
    });

    // The engineer has a separate silhouette in every view. In particular,
    // the goggles sit above the eyes and wrap around the hair in profile.
    const palette = {
        '#': ink, h: '#38243f', m: '#69405a', l: '#99595a',
        F: '#ffbc80', S: '#cc6346', P: '#f58762', W: white,
        C: '#ff9836', Y: '#ffdb66', R: '#ad4431',
        T: '#77f5f3', B: '#1791ad', D: '#23426b'
    };
    function pixels(g, rows, x, y, mirror) {
        rows.forEach((row, j) => {
            for (let i = 0; i < row.length; i++) {
                if (row[i] === '.') continue;
                g.fillStyle = palette[row[i]];
                g.fillRect(mirror ? 15 - x - i : x + i, y + j, 1, 1);
            }
        });
    }
    const front = [
        '.....##..###....',
        '...##mm##mh##...',
        '..#hmlmmhhhhh##.',
        '.#h#YYC##YYC#h#.',
        '..#CWTRCCWTRC#..',
        '.#hhCCmmmmCChh#.',
        '..#hmhSFFmhSh#..',
        '..#SF#FFFF#FS#..',
        '..#PF#FFFF#FP#..',
        '...#SPFFFFPS#...',
        '....##SSSS##....'
    ];
    const profile = [
        '.....##..###....',
        '...##mm##mh##...',
        '.##mllmmmhhhh##.',
        '..#YYC#mmmhhh#..',
        '.#CWTRCRRRCCCR#.',
        '..#CChmhmmhhh#..',
        '.#hSFF#hhhmhhh#.',
        '..#F#FFhSFShh#..',
        '.#FF#FFFSSShhh#.',
        '..#FPFFFFFFhh#..',
        '...##SSSSS###...'
    ];
    const rear = [
        '....###..##.....',
        '...#hhm##mm##...',
        '.##hhmmmllmmh#..',
        '..#hmmhhmmmmhh#.',
        '.#CRRRRYYRRRRC#.',
        '..#hhhhCChhhh#..',
        '.#hhmhhhhhmmhh#.',
        '..#SmhmmmhhmS#..',
        '..#ShhmhhhmmS#..',
        '...#h#hhmhh##...',
        '....##SSSS##....'
    ];
    const bib = ['#CYFFFFYC#', '#YCWSSWCY#', '#YCBTTBCY#', '#CCCCCCCR#', '#RRRYYRRR#'];
    const pack = ['#CY####YC#', '#Y#BBBB#C#', '#C#TWWB#C#', '#C#BDDB#R#', '#R######R#'];
    const sleeve = ['.##.', '#WT#', '#TB#', '#FS#', '.##.'];
    function engineer(dir, frame) {
        const c = document.createElement('canvas');
        c.width = 16; c.height = 20;
        const g = c.getContext('2d');
        const mirror = dir === 'right', side = mirror || dir === 'left';
        const step = [0, 1, 0, -1][frame], bob = Math.abs(step);
        for (const sign of [-1, 1]) {
            const x = side ? 6 + step * sign * 2 : sign < 0 ? 4 : 8;
            const y = (side ? step < 0 && sign > 0 : step === sign) ? 13 : 14;
            pixels(g, ['#CC#', '#CR#', '#Dh#', '####'], x, y, mirror);
            if (side) pixels(g, ['#h#'], x - 1, y + 3, mirror);
        }
        if (side) {
            pixels(g, ['.#######...', '#CYCC#####.', '#YCC#BTTB#.', '#CCC#BDDB#.', '#RRR#####..'], 3, 10 - bob, mirror);
            pixels(g, sleeve, 6 + 2 * step, 10 - bob, mirror);
        } else {
            pixels(g, dir === 'up' ? pack : bib, 3, 10 - bob);
            pixels(g, sleeve, 2, 10 + step - bob);
            pixels(g, sleeve, 10, 10 - step - bob);
        }
        pixels(g, side ? profile : dir === 'up' ? rear : front, 0, -bob, mirror);
        return c;
    }
    for (const dir of ['down', 'left', 'right', 'up']) {
        for (const frame of [0, 1, 3]) cache['player' + dir + frame] = engineer(dir, frame);
        cache['player' + dir + 2] = cache['player' + dir + 0];
    }

    // Radio portrait. The larger grid leaves room for freckles, swept bangs
    // and the little crescent of skylight reflected in each lens.
    const photo = document.createElement('canvas');
    photo.width = photo.height = 36;
    const radio = photo.getContext('2d');
    radio.fillStyle = '#243157';
    radio.fillRect(0, 0, 36, 36);
    pixels(radio, [
        '...........###.......####...........',
        '.....##.....#m##..###mm#............',
        '......##..###mmm##mmmmh###..........',
        '.......###mmllmmhmmmhhhmmm##........',
        '.....##mmmllmmmmmmhhhmmmmhhh##......',
        '...##hhmmmmmmhhhhhhhhhhhhhhhh###....',
        '....#hh######hhhhhhh######hhh#......',
        '...#hh#YYYYYC#hhhhhh#YYYYYC#hh#.....',
        '..#hh#YWWTTTBC######YWWTTTBC#hh#....',
        '..#hh#YWTBTBBCYYYYYCYWTBTBBC#hh#....',
        '.#hCR#CTBTTBDC#RRRR#CTBTTBDC#RCh#...',
        '..#hh#CBTBDDDC#hhhh#CBTBDDDC#hh#....',
        '..#hhh#CCCCCChhhmmhh#CCCCCChhhh#....',
        '.#hhmmh######mmmmmhhh######hhh#.....',
        '.#hmmmhhmmmmmhhhmhhhhhmmhhhhhhh#....',
        '..#hmhhhmmhSSSFFhhSSShhhhhmmhh#.....',
        '..#hhhFhhSFFFFFFFhSFFFFShhhhCh#.....',
        '...#hhFhFFFhhhFFFFFFFhhhFhhhYh#.....',
        '...#hhFFFFFSSSFFFFFFFSSSFShhh#......',
        '...#hhFFFF###FFFFFFFFF###FFhh#......',
        '..#SShFFF#WW##FFFFFFF#WW##FhSS#.....',
        '..#FSFFFF#WW##FFFFFFF#WW##FFSF#.....',
        '..#PSFFFF#####FFFFFFF#####FFSP#.....',
        '...#SSFFF#BTB#FFFFFFF#BTB#FSS#......',
        '....##FPPFFFFPFFFSFFFFPFPPF##.......',
        '.....#FFSFFSFFFFFFFFF#FFSFF#........',
        '......#FFFFFFFF######FFFFF#.........',
        '.......#SFFFFFFFPPPFFFFFF#..........',
        '........##SSFFFFFFFFFFSS##..........',
        '......#######SSSSSSSS#######........',
        '....##WTYYCC#FFFFFFFS#CCYYTW##......',
        '...#WTTTYCCC#SSSSSSSS#CCCYTTTW#.....',
        '..#WTTTTYCCCC########CCCCYTTTTW#....',
        '.#WTTTTTYWYCCTTTTTTTTCCYWYTTTTTW#...',
        '.#TTTTBTYCCCCBBBBBBBBCCCCYTBTTTT#...',
        '#TTTTTBBYCCCCCCCCCCCCCCCCYBBTTTTT#..'
    ], 1, 0);
    portraits.player = photo;
}
