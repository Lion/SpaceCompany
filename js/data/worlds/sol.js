/* The Sol Center: Helios, and the other name on the rota. (See europa.js for the fields, docs/worlds/OUTER.md for the plan.) */
(function (SC) {
    'use strict';
    SC.data.worlds = SC.data.worlds || {};
    SC.data.worlds.sol = {
        folk: {
            helios: { home: 'The Keeper\'s Lodge', up: 5, to: 22, work: [6, 21], job: 'on duty, as per the rota', at: ['post'], likes: ['balcony', 'canteen'], pub: 0, with: ['so_porter'],
                night: 'The clock says it is night. The Sun has not been told. I have never known how to raise it with him.' },
            so_porter: { name: 'The Night Porter', look: 'so_porter', home: 'The Night Office', up: 20, to: 8, work: [20, 7], job: 'waiting for it to get dark', at: ['The Night Office', 'balcony', 'canteen'], likes: ['hall', 'garden'], pub: 0, shy: 0.2, with: ['helios'],
                wants: 'To start its shift. The shift begins at sunset, and the station is parked beside the Sun.',
                says: ['GOOD EVENING. IT IS NOT EVENING. I AM PRACTISING. MY SHIFT BEGINS AT SUNSET.', 'I HAVE A TORCH. I HAVE A LANYARD. I HAVE A SMALL FLASK. I HAVE BEEN VERY NEARLY ON DUTY FOR SIX HUNDRED YEARS.', 'MR. HELIOS SAYS HE HAS NEVER HAD A NIGHT OFF. I SAY NOTHING. I FEEL IT WOULD COME ACROSS AS AN ACCUSATION.',
                    'YOU SHUT THE BLIND IN MY OFFICE. FOR ONE MINUTE IT WAS DARK. I CHECKED BOTH DOORS. THEY WERE LOCKED. IT WAS EVERYTHING I HAD HOPED.', 'MR. HELIOS NOW COMES BY AT NINE AND STANDS IN FRONT OF THE WINDOW. HE IS QUITE BROAD. WE CALL IT DUSK.', 'ALL IS WELL. ALL HAS ALWAYS BEEN WELL. I SHALL PUT THAT IN THE BOOK.'],
                night: 'STRICTLY SPEAKING, THIS IS MY BUSY TIME. MIND THE TORCH. IT HAS NEVER BEEN ON.' }
        }
    };
}(SC));
