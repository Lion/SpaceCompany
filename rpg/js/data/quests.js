/*
 * The quest chain, in order.
 *   title / obj():   shown in the quest tracker
 *   progress():      0..1 for the tracker bar (optional)
 *   done():          true when the quest is complete
 *   complete():      runs once on completion (unlocks, dialogue)
 *   hint:            what Foreman Ada says if you talk to her during this quest
 */
(function (SC) {
    'use strict';

    var FOREMAN = 'Foreman Ada';
    SC.data.FOREMAN = FOREMAN;

    function have(r) { return SC.have(r); }
    function upTo(r, n) { return Math.min(n, Math.floor(have(r))); }

    SC.data.quests = [
        {
            title: 'Report to the Foreman',
            obj: function () { return 'Walk over to Foreman Ada and talk to her (E, or tap her).'; },
            done: function () { return !!SC.S.flags.talked; }
        },
        {
            title: 'First haul',
            obj: function () { return 'Bring in 5 Metal from grey rocks and 5 Wood from trees. ' + upTo('metal', 5) + '/5 Metal, ' + upTo('wood', 5) + '/5 Wood.'; },
            progress: function () { return (Math.min(5, have('metal')) + Math.min(5, have('wood'))) / 10; },
            done: function () { return have('metal') >= 5 && have('wood') >= 5; },
            hint: 'Grey rocks give Metal, trees give Wood. Walk up to one and press E, or just tap it.',
            complete: function () {
                SC.unlock('miner');
                SC.say(FOREMAN, ['Nice haul! Swinging a pickaxe all day won\'t get us to space, though.',
                    'I\'ve drawn up plans for a Miner. Open the Build menu and put one down anywhere on open ground.']);
            }
        },
        {
            title: 'Automate it',
            obj: function () { return 'Open the Build menu (B) and place a Miner.'; },
            done: function () { return SC.buildingCount('miner') > 0; },
            hint: 'Press B, pick the Miner, then click a free patch of grass.',
            complete: function () {
                SC.unlock('lumber');
                SC.say(FOREMAN, ['That\'s the spirit. It\'ll keep digging while you do other things.',
                    'There are glittering crystals somewhere east of the valley. Gems. Bring back 10 and I\'ll have more designs for you.']);
            }
        },
        {
            title: 'Something shiny',
            obj: function () { return 'Find the crystals east of the valley and collect 10 Gems. ' + upTo('gem', 10) + '/10.'; },
            progress: function () { return Math.min(10, have('gem')) / 10; },
            done: function () { return have('gem') >= 10; },
            hint: 'The crystals are out east, past the rocks. Follow the path.',
            complete: function () {
                SC.unlock('gemdrill'); SC.unlock('lab');
                SC.say(FOREMAN, ['Gems! With these we can build a Lab.', 'Science is how we get out of this valley. Build one.']);
            }
        },
        {
            title: 'Think bigger',
            obj: function () { return 'Build a Lab.'; },
            done: function () { return SC.buildingCount('lab') > 0; },
            hint: 'Labs need Metal, Wood and Gems. Your machines will get you there.',
            complete: function () {
                SC.say(FOREMAN, ['The Lab is up. Let it gather Science, then go inside and research Rocketry.']);
            }
        },
        {
            title: 'Rocketry',
            obj: function () { return 'Visit your Lab and research Rocketry (' + SC.util.costText(SC.data.research.rocketry.cost) + ').'; },
            progress: function () { return Math.min(1, have('science') / SC.data.research.rocketry.cost.science); },
            done: function () { return !!SC.S.flags.rocketry; },
            hint: 'The Lab collects Science by itself. Pop inside once there\'s enough for Rocketry.',
            complete: function () {
                SC.unlock('pad');
                SC.say(FOREMAN, ['Rocketry! I\'ve always wanted to say that.', 'Build a Launch Pad somewhere with a bit of room.']);
            }
        },
        {
            title: 'A place to launch',
            obj: function () { return 'Build a Launch Pad.'; },
            done: function () { return SC.buildingCount('pad') > 0; },
            hint: 'The pad needs a 3 by 3 patch of open ground.',
            complete: function () {
                SC.say(FOREMAN, ['Now assemble a rocket on the pad. It\'ll take a lot of Metal and Gems.']);
            }
        },
        {
            title: 'Liftoff',
            obj: function () {
                return SC.S.rocket ? 'The rocket is ready. Use the Launch Pad to launch.'
                    : 'Assemble a rocket at the Launch Pad (' + SC.util.costText(SC.data.projects.rocket.cost) + ').';
            },
            done: function () { return !!SC.S.flags.launched; },
            hint: 'Rockets are hungry. Build more Miners and Gem Drills if you\'re short.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['...Boss? Can you hear me? You made it. You\'re standing on the Moon!',
                    'Look around for Lunarite. This whole place is made of it. Bring back 10.']);
            }
        },
        {
            title: 'One small step',
            obj: function () { return 'Mine 10 Lunarite on the Moon. ' + upTo('lunarite', 10) + '/10.'; },
            progress: function () { return Math.min(10, have('lunarite')) / 10; },
            done: function () { return have('lunarite') >= 10; },
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Ten Lunarite. The Space Company isn\'t one field anymore.',
                    'That\'s as far as the game goes for now. Thanks for playing!'], function () { SC.showEnd(); });
            }
        }
    ];
}(SC));
