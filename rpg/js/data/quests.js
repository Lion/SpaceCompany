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
    function researched(id) { return SC.researched(id); }
    function count(type) { return SC.buildingCount(type); }
    // Build a checklist objective: [[label, done], ...]
    function steps(list) {
        return list.map(function (s) { return (s[1] ? '✓ ' : '• ') + s[0]; }).join('<br>');
    }
    function stepsDone(list) { return list.filter(function (s) { return s[1]; }).length / list.length; }

    var Q = [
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
            done: function () { return count('miner') > 0; },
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
            done: function () { return count('lab') > 0; },
            hint: 'Labs need Metal, Wood and Gems. Your machines will get you there.',
            complete: function () {
                SC.say(FOREMAN, ['The Lab is up! It\'ll gather Science on its own.',
                    'Have you noticed we keep running out of room? Everything stops at 50. Go inside the Lab and research Storage first.']);
            }
        },
        {
            title: 'Room to grow',
            list: function () {
                return [['Research Storage at the Lab', researched('storage')], ['Build a Warehouse', count('warehouse') > 0], ['Raise a storage limit at the Warehouse', !!SC.S.flags.storageUpgraded]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'A storage upgrade costs a full store of that resource. Let it fill up to its limit, then visit the Warehouse.',
            complete: function () {
                SC.say(FOREMAN, ['Plenty of room now.', 'Next, power. Research Basic Energy: we can burn Wood into Charcoal, and Charcoal into Energy.']);
            }
        },
        {
            title: 'Power up',
            list: function () {
                return [['Research Basic Energy', researched('energy')], ['Build a Woodburner', count('woodburner') > 0], ['Build a Charcoal Engine', count('engine') > 0], ['Generate some Energy', have('energy') >= 1]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Woodburners need a steady supply of Wood, and Engines need Charcoal. Keep your Lumber Mills busy.',
            complete: function () {
                SC.say(FOREMAN, ['We have power!', 'Remember that black sludge down on the south coast? Research Oil Processing and let\'s see what it\'s good for.']);
            }
        },
        {
            title: 'Black gold',
            list: function () {
                return [['Research Oil Processing', researched('oil')], ['Build a Small Pump next to an oil seep', count('pump') > 0], ['Store 10 Oil', have('oil') >= 10]];
            },
            obj: function () { return steps(this.list()) + (researched('oil') ? '<br>' + upTo('oil', 10) + '/10 Oil' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The oil seeps are the black puddles along the south coast. Pumps have to sit right next to one.',
            complete: function () {
                SC.say(FOREMAN, ['Oil! Now we can make real machines.', 'Research Resource Machines, then open any of your machines and upgrade it.']);
            }
        },
        {
            title: 'Heavy industry',
            list: function () {
                var upgraded = false;
                for (var m in SC.S.buildings) SC.S.buildings[m].forEach(function (b) { if ((b.tier || 0) > 0) upgraded = true; });
                return [['Research Resource Machines', researched('machines')], ['Upgrade a machine (open it and choose Upgrade)', upgraded]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Upgraded machines need power. Build more Charcoal Engines, or research Solar Panels, so the grid keeps up.',
            complete: function () {
                SC.say(FOREMAN, ['Look at that thing go.', 'I think we\'re ready to think about the sky. Research Rocketry and build a Launch Pad.']);
            }
        },
        {
            title: 'Ready for launch',
            list: function () { return [['Research Rocketry', researched('rocketry')], ['Build a Launch Pad', count('pad') > 0]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Rocketry is expensive. More Labs, or upgrading them with Better Labs, will speed things up. The pad needs a 3 by 3 space.',
            complete: function () {
                SC.say(FOREMAN, ['A Launch Pad! A rocket won\'t fly on wishes, though.', 'Build a Chemical Plant to turn Oil and Charcoal into Rocket Fuel. We need 20.']);
            }
        },
        {
            title: 'Rocket fuel',
            list: function () { return [['Build a Chemical Plant', count('chemplant') > 0], ['Store 20 Rocket Fuel', have('fuel') >= 20]]; },
            obj: function () { return steps(this.list()) + (count('chemplant') ? '<br>' + upTo('fuel', 20) + '/20 Rocket Fuel' : ''); },
            progress: function () { return stepsDone(this.list()) * 0.5 + Math.min(1, have('fuel') / 20) * 0.5; },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Chemical Plant needs Oil, Charcoal and power all at once. Open it to see what it\'s short of.',
            complete: function () {
                SC.say(FOREMAN, ['That\'s enough fuel.', 'Last step: assemble the rocket at the pad, then launch. Nobody\'s been up there before, boss.']);
            }
        },
        {
            title: 'Liftoff',
            obj: function () {
                var P = SC.data.projects.rocket;
                return SC.S.rocket ? 'The rocket is ready. Use the Launch Pad to launch (uses ' + P.launchFuel + ' Rocket Fuel).'
                    : 'Assemble a rocket at the Launch Pad (' + SC.util.costText(P.cost) + ').';
            },
            done: function () { return !!SC.S.flags.launched; },
            hint: 'The rocket needs more Metal than we can store right now? Raise the limit at the Warehouse.',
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

    SC.data.quests = Q;
    // Named positions in the chain, so code can refer to quests without counting
    SC.data.questIndex = { lab: 4, launch: 11, moon: 12 };
}(SC));
