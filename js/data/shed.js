/*
 * Inside Gus's workshop, and the farm (js/farm.js). The padlock's number is what Gus wrote about the fountain:
 * twenty past six. There's no other hint, and there shouldn't be one. docs/STORY.md
 */
(function (SC) {
    'use strict';
    SC.data.padlock = { open: ['0620', '1820'], text: 'A brass padlock, with four numbers. Scratched on the back of it, very small: "SO I DON\'T FORGET".', no: 'It doesn\'t budge.' };
    SC.data.maps.shed = {
        name: 'Gus\'s workshop', generator: 'room', world: 'earth', W: 13, H: 10, seed: 5, spawn: { x: 6, y: 8 }, sheets: ['rooms', 'hartley'],
        look: { room: true, floor: 'wood', wall: 'pub', sky: '#14141e', dust: 'none', dim: 0.36, lights: [{ x: 6.5, y: 5, r: 4.4, color: 'rgba(255,214,130,A)', a: 0.5 }, { x: 2, y: 3, r: 2.6, color: 'rgba(255,200,110,A)', a: 0.4 }] },
        nodes: [],
        props: [
            { x: 5, y: 5, footprint: [3, 2], kind: 'mabel', id: 'mabelShip', sprite: 'shipSheet', doneFlag: 'unsheeted', doneSprite: 'shipTwo', label: 'Look' },
            { x: 1, y: 3, footprint: [1, 1], kind: 'flavour', sprite: 'nTable', label: 'Look', lines: ['A little table, laid for tea. Two cups. One of them\'s been used.'] },
            { x: 3, y: 1, kind: 'flavour', sprite: 'calendar', label: 'Look', lines: ['A calendar, open at August. There\'s a small tick on every day, up to the 31st.', 'It\'s forty-one years old. Nobody has turned the page.'] },
            { x: 6, y: 1, kind: 'flavour', sprite: 'clock', label: 'Look', lines: ['The clock has stopped at twenty past six. You don\'t think it broke.'] },
            { x: 9, y: 1, kind: 'flavour', sprite: 'nPicture', label: 'Look', lines: ['A photograph. Two people outside the Hall, squinting. He\'s looking up at something. She\'s looking at the camera, and she\'s got hold of his sleeve.'] },
            { x: 11, y: 1, kind: 'flavour', sprite: 'rocketPoster', label: 'Look', lines: ['A rocket poster. Somebody has drawn a second window on it, in biro, and a small hand, waving.'] },
            { x: 11, y: 4, kind: 'flavour', sprite: 'nBookshelf', label: 'Look', lines: ['Tins of screws, all labelled. "SHORT". "SHORTER". "LOST ONE OF THESE". "MABEL\'S (DON\'T)".'] },
            { x: 11, y: 7, kind: 'flavour', sprite: 'oldEngine', label: 'Look', lines: ['An engine, under an old coat, pushed right into the corner. It\'s beautiful. It has a plant pot on it.'] },
            { x: 1, y: 7, kind: 'deco', sprite: 'crate' },
            { x: 6, y: 9, kind: 'way', id: 'shedDoor', sprite: 'nDoor', label: 'Go out', to: { map: 'earth', x: 156, y: 90 } }
        ]
    };
    SC.data.mabel = {
        sheet: ['You take hold of the corner of the sheet. It comes off all at once, like a tablecloth.', 'It\'s a rocket. It\'s got two seats, and a cushion on one of them.', 'There isn\'t an engine. There\'s a gap where the engine was, swept clean, with a picnic basket in it.', 'On the dashboard, on a string, is an exercise book. "THE LOG OF THE GOOD SHIP MABEL."'],
        log: ['"Day 1. The Moon. Very grey. Home in time for tea."', '"Day 4. Mars. Forgot the sandwiches. Went back for them. It took a minute and a half."', '"Day 9. Saturn. He held my hand for the whole of the rings."', '"Day 17. He knows a great deal about what\'s out there, for a man who has never been past Truro. I haven\'t asked. He\'d only tell me."',
            '"Day 26. Didn\'t feel up to the ladder. He took the ladder away, and brought the seats down to me."', '"Day 31. Nowhere in particular. Best one yet."', 'Under that, in pencil, in somebody else\'s writing: "Day 32."', 'There\'s nothing after it.'],
        ask: ['Two seats, and a cushion on one of them.', { ask: [['Read the log.', []], ['Sit in it for a bit.', ['You sit in the one without the cushion. It seems only right.', 'You can see the sky, through the gap in the boards. You could look at it for hours. You could look at the other seat, as well.'], { run: function () { SC.rt.sat = true; } }]] }]
    };

    /* ---------- The farm ---------- */
    // Turnips, in seconds. What Iris says about it, by how many you've pulled up: she'd never tell you what to do. She'd just mention it
    SC.data.farm = {
        grows: 75, up: 'The turnips are up.',
        choose: ['So. Should we get started?'], rockets: 'Let\'s build a space company!', farm: 'Nah, I\'ve changed my mind. Let\'s revive the farm.',
        // Gus's net and notebook
        box: ['Oh, and there was a box by the workshop door, with your name on it. A net, and a notebook of your great-uncle\'s.', 'It\'s in pencil, the name. It\'s been rubbed out and written in again. Quite a few times.'],
        yes: ['The farm. Right. Good. Lovely. ...No, it is.', 'There\'s a vegetable patch, just behind the sign there. Turnips, I think. Something with a top.'],
        wait: ['I\'ll be here. By the sign. If you change your mind.'],
        chat: [['How\'s the farming?', { me: 'It\'s growing.' }, 'Is it? Which bit?'], ['I\'ve put the spanners in order of size. Then I put them in order of how much I like them. It\'s the same order.', 'How are the turnips?'], ['That\'s a turnip, is it? Well done. It\'s very round.', 'You keep looking up, you know. I\'m only mentioning it.'],
            ['I timed one. A turnip. I sat and I watched it. Nothing happened, very slowly, and then it was Wednesday.'], ['We could be the finest turnip farm in the county. There are two. I rang the other one. He sounded tired.']],
        stay: 'Just seeing to the turnips.', go: 'Go on, then. The space company.',
        gone: ['Oh, thank HEAVENS.', 'I mean: if you\'re sure. I haven\'t got a hard hat here that\'s already your size. I haven\'t been holding it behind my back since you got here.']
    };
}(SC));
