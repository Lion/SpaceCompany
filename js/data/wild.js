/*
 * What turns up on the way: things to catch, dig up and put right (js/wild.js), and what they're worth.
 *
 *   how:    'catch' (with the net), 'dig' (with the spade; you don't know what it is until it's out), or 'mend'
 *   needs:  how good the net or spade has to be, 1 to 3
 *   on:     where: 'grass', 'road', 'sand', 'wood' (under trees), 'water' (beside it), 'dust' (the Moon)
 *   hours:  when, by the clock       often: how often, next to the others
 *   move:   'fly', 'hop' or 'crawl'  coins: what Mo gives you for one       xp: what it teaches you
 *   gus:    what Gus wrote about it in his notebook, which you read the first time. docs/VOICE.md, and docs/STORY.md
 *   keep:   not for sale. It only turns up once
 */
(function (SC) {
    'use strict';

    SC.data.wild = {
        blue: { on: 'earth', name: 'Sea-blue butterfly', a: 'a sea-blue butterfly', how: 'catch', needs: 1, where: ['grass'], hours: [6, 20], often: 5, move: 'fly', coins: 4, xp: 5,
            gus: 'Caught one for Mabel. She made me let it go before I\'d finished telling her what it was.' },
        cricket: { on: 'earth', name: 'Road cricket', a: 'a road cricket', how: 'catch', needs: 1, where: ['grass', 'road'], often: 5, move: 'hop', coins: 5, xp: 6,
            gus: 'Kept one in a matchbox to help me sleep. It didn\'t. Gave it to Ned. Didn\'t help him either, but he liked having something to blame.' },
        crab: { on: 'earth', name: 'Pocket crab', a: 'a pocket crab', how: 'catch', needs: 1, where: ['sand'], often: 9, move: 'crawl', coins: 6, xp: 6,
            gus: 'It had hold of my thumb, and I had hold of Mabel\'s hand. I thought: well, I\'m not letting go of either.' },
        glow: { on: 'earth', name: 'Glow-worm', a: 'a glow-worm', how: 'catch', needs: 1, where: ['grass', 'wood'], hours: [20, 6], often: 6, move: 'crawl', coins: 7, xp: 7,
            gus: 'Walked her home by these. Told her I could read by the light of one. I couldn\'t. It was a bus timetable.' },
        beetle: { on: 'earth', name: 'Brass beetle', a: 'a brass beetle', how: 'catch', needs: 2, where: ['wood', 'grass'], often: 3, move: 'crawl', coins: 12, xp: 10,
            gus: 'Looks like a machine and isn\'t one. Mabel says that\'s the right way round.' },
        dragonfly: { on: 'earth', name: 'Mill dragonfly', a: 'a mill dragonfly', how: 'catch', needs: 2, where: ['water'], hours: [6, 21], often: 9, move: 'fly', coins: 14, xp: 11,
            gus: 'It can fly backwards, if it wants to. I\'ve spent a good deal of time being jealous of that.' },
        comet: { on: 'earth', name: 'Comet moth', a: 'a comet moth', how: 'catch', needs: 3, where: ['grass', 'wood'], hours: [20, 6], often: 2, move: 'fly', coins: 45, xp: 25,
            gus: 'Only ever seen one on the nights I stayed in Hartley. I used to think that was bad luck.' },
        penny: { on: 'earth', name: 'Old penny', a: 'an old penny', how: 'dig', needs: 1, often: 6, coins: 8, xp: 6,
            gus: 'Threw this down the well, for luck. Now it\'s in a field. I don\'t ask how wells work.' },
        ammonite: { on: 'earth', name: 'Ammonite', a: 'an ammonite', how: 'dig', needs: 1, often: 3, coins: 15, xp: 9,
            gus: 'A hundred million years in the ground, and it still looks as if it\'s about to say something. I know the feeling.' },
        ring: { on: 'earth', name: 'Lost ring', a: 'a gold ring', how: 'dig', needs: 2, often: 3, keep: true, xp: 30,
            gus: 'Dropped it on this road, in the dark, on my way to ask her. Used a curtain ring instead. She never took it off, so I stopped looking.' },
        hive: { on: 'earth', name: 'Tipped-up beehive', a: 'a tipped-up beehive', how: 'mend', where: ['grass'], often: 2, tip: 6, xp: 8, done: 'Upright again. Somebody has left coins under it, for whoever does this',
            gus: 'The bees know their own way home. All I do is turn it the right way up and stand back. There\'s a lesson in that, and it stung me.' },

        mouse: { on: 'moon', name: 'Dust mouse', a: 'a dust mouse', how: 'catch', needs: 1, where: ['dust'], often: 6, move: 'crawl', coins: 11, xp: 9,
            gus: 'Came to bits in my hand, then put itself back together when I wasn\'t looking. Wish I\'d been told that was allowed.' },
        skipper: { on: 'moon', name: 'Rille skipper', a: 'a rille skipper', how: 'catch', needs: 1, where: ['dust'], often: 3, move: 'hop', coins: 15, xp: 11,
            gus: 'Jumps forty feet and comes down facing the wrong way. I told Mabel I felt for it.' },
        moth: { on: 'moon', name: 'Moon moth', a: 'a moon moth', how: 'catch', needs: 2, where: ['dust'], often: 4, move: 'fly', coins: 22, xp: 14,
            gus: 'It thinks the Earth\'s a lamp. So did I, once I was up here.' },
        golf: { on: 'moon', name: 'Golf ball', a: 'a golf ball', how: 'dig', needs: 1, often: 5, coins: 16, xp: 9,
            gus: 'Somebody was here before me, then. They can\'t have been much of a shot. It hasn\'t gone anywhere.' },
        glass: { on: 'moon', name: 'Moonglass', a: 'a piece of moonglass', how: 'dig', needs: 1, often: 3, coins: 26, xp: 13,
            gus: 'Held it up and the whole of Hartley fitted inside, upside down. Took me an hour to put it away.' },
        spoon: { on: 'moon', name: 'Teaspoon', a: 'a teaspoon', how: 'dig', needs: 2, often: 3, keep: true, xp: 30,
            gus: 'Mine. I\'d know it anywhere. I\'d packed two cups, as well. I don\'t know who I thought was coming.' },
        beacon: { on: 'moon', name: 'Fallen beacon', a: 'a fallen survey beacon', how: 'mend', where: ['dust'], often: 2, tip: 12, xp: 12, done: 'Lit again. There\'s an envelope taped underneath: "FOR REPAIRS"',
            gus: 'Something keeps knocking these over. The first few times it was me. I wasn\'t born knowing how to land.' }
    };
    // From Gus's old vegetable patch (js/farm.js)
    SC.data.wild.turnip = { on: 'earth', name: 'Turnip', a: 'a turnip', how: 'grow', coins: 3, xp: 3 };
    // What a patch of turned earth looks like, where there's something in it
    SC.data.digSprite = { earth: 'dig', moon: 'digM' };

    /*
     * Your kit. It goes with you from one life to the next. Each thing gets better in steps: who makes the next one,
     * and what they want for it. walkSpeed: how much faster it makes you
     */
    SC.data.kit = {
        net: { steps: [null, { name: 'Gus\'s old net' },
            { name: 'A finer net', who: 'mo', coins: 45, desc: 'For anything quick enough to get out of Gus\'s.' },
            { name: 'The silk net', who: 'mo', coins: 170, desc: 'It used to be a very good umbrella. Catches what only comes out at night.' }] },
        spade: { steps: [null,
            { name: 'A trowel', who: 'bram', coins: 15, desc: 'For those patches of turned earth by the road.' },
            { name: 'A proper spade', who: 'bram', coins: 90, desc: 'Goes deeper.' }] },
        boots: { steps: [null,
            { name: 'Walking boots', who: 'mo', coins: 60, walkSpeed: 1.12, desc: 'You walk a bit faster.' },
            { name: 'Sprung heels', who: 'bram', coins: 220, walkSpeed: 1.25, desc: 'You walk a good deal faster. He won\'t say what the springs are from.' }] }
    };
}(SC));
