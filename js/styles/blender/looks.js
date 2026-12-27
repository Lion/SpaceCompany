/*
 * looks.js
 * Air and sky on each world in the 3D style (see render.js): the colour everything is seen
 * through (air: towards its star, air2: away from it), how much lamps show (0-1), the clouds of
 * colour in its sky, dust at your heels, and what hangs overhead (skyBody: x, y are
 * fractions of the screen, s is its size).
 */
var RenderedLooks = (function () {
    'use strict';

    var AIR = {
        apartment: { air: [128, 122, 150], air2: [104, 100, 138], sky: '#2a2140' }, station: { air: [206, 200, 204], air2: [176, 172, 190], sky: '#2a2140' }, office: { air: [158, 162, 196], air2: [130, 134, 178], sky: '#222848' },
        moon: { air: [250, 250, 255], air2: [176, 184, 232], lamps: 0.45, sky: '#070a1e', nebula: ['50,70,170', '90,60,160'], puff: '220,224,236', skyBody: { sprite: 'sky_earth', x: 0.84, y: 0.2, s: 1.5 } },
        venus: { air: [255, 244, 206], air2: [236, 184, 140], lamps: 0.4, sky: '#c8772c', nebula: ['255,210,110', '255,150,60', '200,90,40'], cloudy: true, stars: false, puff: '240,196,110', clouds: [[255, 226, 150], [255, 200, 110]] },
        mars: { air: [255, 236, 214], air2: [222, 160, 158], lamps: 0.45, sky: '#2a1020', nebula: ['190,80,60', '120,40,90'], puff: '232,160,120' },
        belt: { air: [255, 244, 226], air2: [154, 150, 204], lamps: 0.6, sky: '#090716', nebula: ['120,80,60', '50,60,140'], puff: '190,178,164' },
        europa: { air: [255, 246, 236], air2: [178, 206, 246], lamps: 0.45, sky: '#081230', nebula: ['40,90,190', '60,150,190'], puff: '240,250,255', skyBody: { sprite: 'sky_jupiter', x: 0.86, y: 0.16, s: 1.9 } },
        titan: { air: [250, 240, 200], air2: [176, 176, 158], lamps: 0.6, sky: '#5a4a24', nebula: ['230,190,90', '120,140,90'], cloudy: true, puff: '226,166,100', skyBody: { sprite: 'sky_saturn', x: 0.16, y: 0.18, s: 1.7 } },
        sol: { air: [255, 226, 184], air2: [196, 142, 160], lamps: 0.6, sky: '#2a0c10', nebula: ['255,110,30', '200,50,40'], cloudy: true, puff: '255,214,170', skyBody: { sprite: 'sky_sun', x: 0.93, y: 0.5, s: 2.2, glow: '255,150,50' } },
        proxima: { air: [255, 240, 226], air2: [222, 188, 226], lamps: 0.5, sky: '#260a26', nebula: ['230,70,90', '120,40,150'], puff: '255,190,190', skyBody: { sprite: 'sky_redsun', x: 0.14, y: 0.16, s: 2, glow: '255,90,70' } },
        barnard: { air: [214, 222, 250], air2: [150, 160, 216], lamps: 0.85, sky: '#070a24', nebula: ['40,60,170', '90,40,130'], puff: '224,238,255', skyBody: { sprite: 'sky_barnard', x: 0.84, y: 0.16, s: 1.2, glow: '230,80,70' } },
        sirius: { air: [255, 252, 240], air2: [216, 222, 252], lamps: 0.22, sky: '#101c58', nebula: ['80,130,255', '180,200,255'], puff: '255,255,255', skyBody: { sprite: 'sky_sirius', x: 0.86, y: 0.84, s: 2, glow: '170,210,255' } },
        hub: { air: [240, 234, 255], air2: [186, 178, 228], lamps: 0.8, sky: '#0c0626', nebula: ['120,60,220', '40,130,200', '200,60,160'], puff: '214,204,255', skyBody: { sprite: 'sky_galaxy', x: 0.12, y: 0.74, s: 2 } },
        core: { air: [240, 222, 255], air2: [168, 146, 214], lamps: 0.9, sky: '#060114', nebula: ['150,40,200', '220,60,140', '60,30,160'], puff: '220,180,255', skyBody: { sprite: 'sky_blackhole', x: 0.5, y: 0.13, s: 2.2, glow: '200,90,220' } }
    };
    AIR.titan.clouds = [[250, 214, 130], [190, 190, 120]];

    // A map's own look with this style's air and sky on top
    var made = {};
    return function (m) {
        if (made[m.id]) return made[m.id];
        var l = made[m.id] = {}, k, own = m.look || {}, air = AIR[m.id] || {};
        for (k in own) l[k] = own[k];
        for (k in air) l[k] = air[k];
        delete l.haze; return l;
    };
}());
