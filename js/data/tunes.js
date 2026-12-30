/*
 * The tunes, all our own. js/music.js plays them.
 *
 *   when:    where it belongs: 'title' (the title screen), 'morning' 'day' 'evening' 'night' (in the valley), 'pub', 'indoors' (flat, station and office), 'space', 'city'
 *   beats:   eighth notes in a bar. bpm counts quarter notes (dotted ones when there are 6 to a bar in a 'jig' or 'cradle')
 *   swing:   how late the off-beats are (0 = straight)
 *   feel:    how the ukulele, bass and shaker go along: island, waltz, stroll, cradle, jig, lounge, drift, tick
 *   lead:    who has the tune the first time round, and the second: marimba, uke, box (a music box), squeeze (a squeezebox), whistle, keys
 *   parts:   { A: [chords, tune] }, a bar between each |. Two chords in a bar are split with /
 *            in the tune, - holds the last note and . is a rest
 *   order:   which parts, in what order
 */
(function (SC) {
    'use strict';
    SC.data.tunes = [
        { id: 'someday', name: 'Any Day Now', when: 'title', beats: 6, bpm: 84, swing: 0, feel: 'waltz', lead: ['box', 'whistle'], order: 'iABA', parts: {
            i: ['Fmaj7 | Bbmaj7 | Fmaj7 | C7', ''],
            A: ['Fmaj7 | Am7 | Bbmaj7 | C7 | Dm7 | Bbmaj7 | Gm7/C7 | F',
                'c5 - - a4 c5 - | e5 - - c5 - - | d5 - - bb4 d5 - | c5 - - - . g4 | a4 - c5 f5 - - | d5 - - f5 - d5 | bb4 - d5 e5 - c5 | f5 - - - - .'],
            B: ['Dm7 | Am7 | Bbmaj7 | F | Gm7 | Am7 | Bbmaj7 | C7',
                'a5 - - f5 a5 - | g5 - - e5 - c5 | f5 - - d5 f5 - | c5 - - - - . | d5 - - bb4 d5 - | e5 - - c5 e5 - | f5 - g5 a5 - f5 | g5 - - - e5 -'] } },
        { id: 'lowtide', name: 'Low Tide', when: 'day', beats: 8, bpm: 92, swing: 0.16, feel: 'island', lead: ['marimba', 'whistle'], order: 'iAABA', parts: {
            i: ['C | Am7 | Dm7 | G7', ''],
            A: ['C | Am7 | Dm7 | G7 | C | Am7 | F/G7 | C',
                'g4 . c5 d5 e5 - d5 c5 | a4 - - c5 - . . . | f4 . a4 c5 d5 - c5 a4 | b4 - - g4 - . . . | g4 . c5 d5 e5 - g5 e5 | c5 - - e5 - . d5 c5 | a4 . c5 a4 f4 - a4 b4 | c5 - - - . . . .'],
            B: ['F | Em7 | Dm7 | C | F | Em7 | Dm7 | G7',
                'a5 - g5 f5 - c5 . . | g5 - e5 d5 - b4 . . | f5 - e5 d5 - a4 c5 d5 | e5 - - - . . g4 a4 | a5 - g5 f5 - c5 d5 f5 | e5 - d5 b4 - g4 . . | a4 b4 c5 d5 - f5 - d5 | g5 - - f5 - d5 b4 .'] } },
        { id: 'hammock', name: 'The Hammock Committee', when: 'day', beats: 8, bpm: 84, swing: 0.2, feel: 'island', lead: ['uke', 'marimba'], order: 'iABAB', parts: {
            i: ['G | C | G | D7', ''],
            A: ['G | Em7 | C | D7 | G | Em7 | C/D7 | G',
                'd5 - b4 . g4 - a4 b4 | . b4 - g4 e4 - . . | e4 . g4 c5 - b4 a4 g4 | a4 - - - . . . d5 | d5 - b4 . g4 - a4 b4 | e5 - - d5 b4 - . . | c5 b4 a4 g4 - e4 f#4 a4 | g4 - - - . . . .'],
            B: ['C | G | Am7 | G | C | G | Am7 | D7',
                'e5 - g5 - e5 d5 - . | d5 - b4 - g4 - . . | c5 . c5 b4 a4 - c5 e5 | d5 - - - . . . . | g5 - e5 - c5 e5 - . | d5 - b4 - d5 - . g4 | a4 - c5 - e5 - d5 c5 | a4 - - - f#4 - a4 .'] } },
        { id: 'ferry', name: 'First Ferry', when: 'morning', beats: 6, bpm: 104, swing: 0, feel: 'waltz', lead: ['whistle', 'squeeze'], order: 'iABA', parts: {
            i: ['G | Cmaj7 | G | Cmaj7', ''],
            A: ['G | Cmaj7 | G | D | Em | C | Am7/D7 | G',
                'b4 - d5 - g5 - | e5 - d5 - - . | b4 - d5 - b4 - | a4 - - - . . | g4 - b4 - e5 - | e5 - d5 c5 - . | a4 - c5 - f#4 - | g4 - - - . .'],
            B: ['Em | Bm7 | C | G | Am7 | D7 | G | G',
                'g5 - f#5 - e5 - | d5 - - - b4 . | e5 - g4 - c5 - | b4 - - - . . | c5 - e5 - d5 - | a4 - c5 - f#4 - | g4 - - - - - | . . . . . .'] } },
        { id: 'lamps', name: 'Lamps Along the Strand', when: 'evening', beats: 8, bpm: 72, swing: 0.24, feel: 'stroll', lead: ['keys', 'squeeze'], order: 'iABA', parts: {
            i: ['Fmaj7 | Gm7 | Fmaj7 | C7', ''],
            A: ['Fmaj7 | Dm7 | Gm7 | C7 | Am7 | D7 | Gm7/C7 | Fmaj7',
                'a4 - c5 e5 - d5 c5 - | a4 - - f4 - . . . | bb4 - d5 f5 - e5 d5 - | c5 - - - . . g4 bb4 | c5 - - e5 - d5 c5 . | f#4 - a4 c5 - - bb4 a4 | g4 - bb4 a4 - g4 e4 - | f4 - - - . . . .'],
            B: ['Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | F7',
                'd5 - f5 a5 - g5 f5 - | e5 - - g5 - e5 c5 . | c5 - e5 g5 - f5 e5 - | d5 - - - . . a4 c5 | bb4 - d5 f5 - - d5 bb4 | a4 - g4 - e4 - g4 - | f4 - - a4 - - c5 - | eb5 - - - . . . .'] } },
        { id: 'asleep', name: 'Harbour Asleep', when: 'night', beats: 6, bpm: 40, swing: 0, feel: 'cradle', lead: ['box', 'box'], order: 'iABA', parts: {
            i: ['D | G | D | A', ''],
            A: ['D | A | Bm | G | D | A | G/A | D',
                'f#5 - - a4 - - | e5 - - a4 - - | d5 - - f#4 - a4 | b4 - - - - . | f#5 - - a5 - - | g5 - f#5 e5 - - | d5 - b4 c#5 - a4 | d5 - - - - .'],
            B: ['G | D | Em7 | A7 | G | F#m7 | Em7 | A7',
                'b5 - a5 g5 - d5 | a5 - f#5 d5 - . | g5 - f#5 e5 - b4 | c#5 - - - - . | b5 - a5 g5 - - | f#5 - e5 c#5 - a4 | b4 - d5 e5 - g5 | e5 - - c#5 - -'] } },
        { id: 'anchor', name: 'The Rocket and the Anchor', when: 'pub', beats: 6, bpm: 88, swing: 0, feel: 'jig', lead: ['squeeze', 'whistle'], order: 'iAABB', parts: {
            i: ['Dm | C', ''],
            A: ['Dm | C | Dm | Am | F | C | Dm/A7 | Dm',
                'd5 - a4 d5 e5 f5 | e5 - c5 g4 - c5 | d5 - a4 d5 e5 f5 | e5 - c5 a4 - . | f5 - f5 a5 g5 f5 | e5 - e5 g5 f5 e5 | d5 - f5 e5 - c#5 | d5 - - d5 - .'],
            B: ['F | C | Bb | F | F | C | Dm/A7 | Dm',
                'a5 - - f5 g5 a5 | g5 - e5 c5 - . | f5 - d5 bb4 c5 d5 | c5 - - - - . | a5 - - f5 g5 a5 | g5 - e5 c5 d5 e5 | f5 - d5 e5 - c#5 | d5 - - - - .'] } },
        { id: 'monday', name: 'Another Monday', when: 'indoors', beats: 8, bpm: 80, swing: 0, feel: 'lounge', lead: ['keys', 'marimba'], order: 'iAB', parts: {
            i: ['Cmaj7 | Dm7/G7', ''],
            A: ['Cmaj7 | A7 | Dm7 | G7 | Em7 | A7 | Dm7 | G7',
                'e5 - - d5 - c5 - . | c#5 - - - . . . . | d5 - - c5 - a4 - . | b4 - - - . . . . | g4 - b4 d5 - - b4 . | e5 - - c#5 - - . . | f5 - e5 d5 - c5 a4 . | b4 - - g4 - . . .'],
            B: ['Fmaj7 | Fm7 | Em7 | A7 | Dm7 | G7 | Cmaj7 | Cmaj7',
                'a4 - c5 e5 - - c5 . | ab4 - c5 eb5 - - c5 . | b4 - - g4 - b4 d5 . | c#5 - - - . . . . | d5 - f5 - a4 - c5 - | b4 - - a4 - f4 - . | e4 - - g4 - - c5 - | - - - - . . . .'] } },
        { id: 'far', name: 'A Long Way from the Chip Shop', when: 'space', beats: 8, bpm: 54, swing: 0, feel: 'drift', lead: ['box', 'whistle'], order: 'iAB', parts: {
            i: ['Fmaj7 | Fmaj7', ''],
            A: ['Fmaj7 | G | Em7 | Am7 | Fmaj7 | G | Cmaj7 | Cmaj7',
                'c5 - - e5 - - - . | d5 - - b4 - - - . | g4 - - b4 - d5 - - | c5 - - - . . . . | a4 - - c5 - e5 - - | g5 - - d5 - - - . | e5 - - - . . b4 - | g4 - - - . . . .'],
            B: ['Abmaj7 | Bb | Cmaj7 | Am7 | Fmaj7 | Em7 | Dm7 | G',
                'c5 - - eb5 - - g5 - | f5 - - d5 - - - . | e5 - - - . . . . | . . c5 - e5 - - - | a5 - - g5 - e5 - - | d5 - - b4 - - - . | f5 - - e5 - c5 - - | d5 - - - . . . .'] } },
        { id: 'newtea', name: 'Tea with Strangers', when: 'city', beats: 8, bpm: 88, swing: 0.1, feel: 'tick', lead: ['marimba', 'box'], order: 'iABAB', parts: {
            i: ['D | C', ''],
            A: ['D | C | G | D | D | C | G/A | D',
                'a4 d5 . f#5 e5 . d5 . | g4 c5 . e5 d5 . c5 . | b4 d5 . g5 f#5 . d5 . | a4 - - - . . . . | a4 d5 . f#5 a5 . f#5 . | g5 e5 . c5 d5 . e5 . | d5 b4 . g4 a4 . c#5 . | d5 - - - . . . .'],
            B: ['Bm | F#m7 | G | D | Em7 | F#m7 | G | A',
                'f#5 - . d5 . b4 . . | e5 - . c#5 . a4 . . | d5 - . b4 . g4 . a4 | f#4 - - - . . . . | g4 . b4 . e5 - d5 . | c#5 . e5 . a4 - . . | b4 . d5 . g5 - f#5 . | e5 - - - . . . .'] } }
    ];
}(SC));
