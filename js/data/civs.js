/*
 * Who lives out there: camps on the solar system's worlds, and whole alien cities
 * around other stars (a reward for getting that far).
 *
 * Cities (def.city on a map) are generated around the landing site: a grid of
 * streets, with blocks of houses, plazas, markets and parks. Citizens wander the
 * streets and chat. Art comes from the CC0 village buildings, recoloured per
 * civilisation (see CIV_ART in sprites.js; sprite names are '<civ>_<base>').
 *
 * Camps (def.camp) are hand-placed: props relative to the landing site, and
 * paths (rectangles of paving) between them.
 */
(function (SC) {
    'use strict';

    SC.data.civs = {
        ooli: {
            name: 'Ool-Kanar', buildings: ['bHouseA', 'bHouseB', 'bHouseC', 'bHouseRed', 'bShop', 'bTeahouse', 'bTower', 'bHouseWood'],
            paving: { a: '#9a6a62', b: '#8e6058', line: '#6a4038', fleck: '#b07a70' },
            names: ['Ilik', 'Mo-Ra', 'Teeb', 'Ossa', 'Kib', 'Una', 'Zorl', 'Pell', 'Yub', 'Grenna'],
            chatter: ['Welcome, welcome! Have you tried the moss bread? Everyone should try the moss bread.',
                'You are the one from the yellow star? You are so... small. In a nice way!',
                'My cousin says your ships run on Antimatter. My cousin says a lot of things.',
                'The sun never sets here. We have a word for "night", but nobody knows what it means.',
                'I am late for the market. I am always late for the market.',
                'We carved the statue in the plaza for visitors like you. It took four hundred years. Do you like it?',
                'Mind the puddles. They are not puddles.',
                'Trade is good since you came. Very good. Please come more.'],
            houseLines: ['A round little house with a coral roof. Someone inside is humming.', 'A shop. The sign says "OPEN" in seven languages, none of them yours.',
                'The door has a knocker shaped like a single eye. It blinks at you.', 'Through the window, a family of Ooli are eating dinner. They wave.'],
            plaza: { name: 'The First Welcome', lines: ['A fountain in the shape of a one-eyed figure with open arms.', 'The plaque reads: "TO WHOEVER COMES NEXT. YOU ARE WELCOME HERE."'] },
            loot: { exotic: 6, titanium: 60, gold: 20 }
        },
        barnard: {
            name: 'The Silent City', buildings: ['rWide', 'rTower', 'rHouse', 'rSmall'],
            paving: { a: '#4a5674', b: '#46526e', line: '#2e3850', fleck: '#5e6a88' },
            names: ['An echo', 'A memory', 'A flicker', 'A whisper', 'A shade'],
            chatter: ['...we are still here... we were always here...', '...do you remember the music? there used to be music...',
                '...the star grew dim, and we grew quiet...', '...the Watcher keeps us. the Watcher keeps everything...',
                '...you are very bright. it hurts a little. it is nice...', '...walk softly. the city is sleeping...'],
            houseLines: ['An overgrown ruin. Frost has grown over everything, like a blanket.', 'A tower, half-swallowed by ice. Something inside glows, very faintly.',
                'The door is gone. Inside, a table is still set for dinner, frozen solid.'],
            plaza: { name: 'The Empty Square', lines: ['A great fountain, frozen mid-splash, a thousand years ago.', 'Around its rim, carved names. The Watcher\'s is the last.'] },
            loot: { exotic: 10, ice: 60, meteorite: 20 }
        },
        sirius: {
            name: 'Brightspire', buildings: ['bIgloo', 'bIglooSmall', 'bIglooBrick', 'bTower', 'bTeahouse', 'bHut'],
            paving: { a: '#e8dcb8', b: '#e0d4ae', line: '#b8a878', fleck: '#f8f0d8' },
            names: ['Spark', 'Cinder', 'Glow', 'Flicker', 'Blaze', 'Ash', 'Wick', 'Kindle'],
            chatter: ['Two suns! Two sunrises! Two breakfasts! You should live here.', 'Is it true you are mostly made of water? That sounds dreadful.',
                'Stand closer, you look cold. Everyone from outside looks cold.', 'We build in white so the suns have something to shine on.',
                'Ember talks about you all the time. ALL the time.', 'Careful, the pavement is warm. Well. Hot. It\'s hot.',
                'My grandmother was a supernova. Long story.'],
            houseLines: ['A gleaming white dome, warm to the touch.', 'A tall white tower. Light pours out of every window.',
                'A sign on the door: "PLEASE KNOCK. DO NOT TOUCH. WE ARE ON FIRE."'],
            plaza: { name: 'The Twin Sun Fountain', lines: ['A fountain of liquid light, splashing gold.', 'Ember\'s people say that if you make a wish here, both suns hear it.'] },
            loot: { exotic: 12, meteorite: 30, plasma: 15 }
        }
    };
}(SC));
