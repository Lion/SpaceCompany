/*
 * The prologue: an ordinary Monday, until it isn't.
 *
 *   The apartment: wake up, do the chores, and find a letter: Great-Uncle Gus
 *                  has left you his old farm, "of no commercial value".
 *   The station:   buy a ticket and catch the 8:15.
 *   The office:    emails, coffee, the quarterly report... until 7:42 PM, when
 *                  you look out of the window and decide to start a space
 *                  company, talk your coworker Iris into joining, and walk out.
 *
 * Steps work like the main quest chain (see rules.js) but come first. Each has
 * an id; furniture (see the maps) points at the step it belongs to.
 * After a rebirth you wake up at your desk again, at the 'clockin' step.
 */
(function (SC) {
    'use strict';

    function f(k) { return !!SC.S.flags[k]; }
    function steps(list) { return list.map(function (s) { return (s[1] ? '✓ ' : '• ') + s[0]; }).join('<br>'); }
    function stepsProgress(list) { return list.filter(function (s) { return s[1]; }).length / list.length; }
    function checklist(items) {
        return {
            list: function () { return items.map(function (i) { return [i[0], f(i[1])]; }); },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsProgress(this.list()); },
            done: function () { return stepsProgress(this.list()) === 1; }
        };
    }
    function step(id, title, more) { var s = { id: id, title: title }; for (var k in more) s[k] = more[k]; return s; }

    SC.data.prologue = [
        // The apartment
        step('alarm', 'Another Monday', { obj: function () { return 'Your alarm is screaming. Turn it off.'; }, done: function () { return f('aAlarm'); } }),
        step('chores', 'Chores', checklist([['Water the plant', 'aPlant'], ['Wash the dishes', 'aDishes'], ['Feed the goldfish', 'aFish']])),
        step('mail', 'You\'ve got mail', { obj: function () { return 'A letter has come under the door. Read it.'; }, done: function () { return f('aLetter'); } }),
        step('commute', 'The commute', { obj: function () { return 'Head out of the door to the station.'; }, done: function () { return f('aLeft'); } }),
        // The station
        step('train', 'The 8:15', checklist([['Buy a ticket at the machine', 'sTicket'], ['Catch the train to work', 'sTrain']])),
        // The office
        step('clockin', 'Clock in', { obj: function () { return 'Check your email at your desk.'; }, done: function () { return f('pEmail'); } }),
        step('coffee', 'Fuel', { obj: function () { return 'Make a coffee at the machine in the corner.'; }, done: function () { return f('pCoffee'); } }),
        step('report', 'The quarterly report', {
            list: function () { return [['Print the report at the printer', f('pPrint')], ['File it in the cabinet', f('pFile')]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsProgress(this.list()); },
            done: function () { return f('pPrint') && f('pFile'); },
            complete: function () {
                SC.say('You', ['The day drags on. And on. And on.', '7:42 PM. Everyone else has gone home.', 'Well. Almost everyone.'], null, 'player');
            }
        }),
        step('window', 'Is this it?', { obj: function () { return 'Take a break. Look out of the window.'; }, done: function () { return f('pWindow'); } }),
        step('ada', 'A partner in crime', { obj: function () { return 'Tell Iris, your coworker, about your plan.'; }, done: function () { return f('pAda'); } }),
        step('leave', 'Leave it all behind', { obj: function () { return 'Walk out of the door. Don\'t look back.'; }, done: function () { return f('pLeft'); } })
    ];
    SC.data.prologueStep = function (id) {
        for (var i = 0; i < SC.data.prologue.length; i++) if (SC.data.prologue[i].id === id) return i;
        return -1;
    };

    /*
     * What each piece of task furniture does:
     *   step:  the step it belongs to; flag: what it sets
     *   lines: what happens; early: if used before its step; after: once done
     *   needs: another flag that must be set first; travel: where it takes you
     */
    SC.data.prologueTasks = {
        // The apartment
        alarm: { step: 'alarm', flag: 'aAlarm',
            lines: ['BEEP BEEP BEEP BEEP.', 'You hit snooze. Then you hit it again, harder. It stops.', '7:30 AM. Monday. Of course it\'s Monday.'],
            after: ['It\'s quiet. For now. It will be back tomorrow.'] },
        plant: { step: 'chores', flag: 'aPlant',
            lines: ['You give your plant, Gerald, some water.', 'Gerald perks up a little. At least one of you is having a good morning.'],
            early: ['Gerald the plant looks thirsty. You look thirstier. First, that alarm.'],
            after: ['Gerald is thriving. Relatively.'] },
        dishes: { step: 'chores', flag: 'aDishes',
            lines: ['A tower of dishes from... Thursday? You wash them all.', 'One of the mugs says "I\'d rather be in space." You\'d forgotten you had that.'],
            early: ['The dishes can wait. The alarm can\'t.'],
            after: ['The sink is clean. It won\'t last.'] },
        fish: { step: 'chores', flag: 'aFish',
            lines: ['You sprinkle some food into the bowl.', 'Neil the goldfish swims a slow lap. He\'s been around that bowl ten thousand times. You know how he feels.'],
            early: ['Neil the goldfish stares at you. Not yet, Neil.'],
            after: ['Neil is fed and content. Lucky Neil.'] },
        letter: { step: 'mail', flag: 'aLetter',
            lines: ['An envelope from "Grimble & Sons, Solicitors".',
                '"We regret to inform you of the passing of your great-uncle, Augustus \\"Gus\\" Hartley..."',
                '"...he has left you his farm, Hartley Valley: one field, some trees, some rocks and a well. Valuation: of no commercial value."',
                'Great-Uncle Gus. He used to show you the stars through his old telescope when you were little.',
                'A worthless farm. You put the letter in your pocket anyway.'],
            early: ['Probably bills. You\'ll read it after your chores.'],
            after: ['The letter is safe in your pocket. "Of no commercial value."'] },
        aptDoor: { step: 'commute', flag: 'aLeft', travel: 'station',
            early: ['You can\'t leave yet. There are chores to do.'],
            arrive: ['Grey Street Station. The 8:15 to the Business District is, as always, "on time".'] },
        // The station
        ticket: { step: 'train', flag: 'sTicket',
            lines: ['The machine eats your card, thinks about it, and spits out a ticket.', 'ANYTIME RETURN. Ha. As if you\'d ever go anywhere else.'],
            after: ['You already have a ticket. The machine looks smug.'] },
        train: { step: 'train', flag: 'sTrain', needs: 'sTicket', travel: 'office',
            early: ['You need a ticket first. The machine is by the stairs.'],
            arrive: ['Monday Corp, Floor 12. 8:59 AM.', 'You slide into your chair with a whole minute to spare.'] },
        // The office
        computer: { step: 'clockin', flag: 'pEmail',
            lines: ['137 unread emails.', '"Re: Re: Fwd: Synergy Alignment Sync (MANDATORY)". "Who keeps stealing my yoghurt?" "Reminder: the quarterly report is due TONIGHT."',
                'You reply "Noted, thanks!" to all of them. Inbox zero.'],
            after: ['Three new emails. You decide not to look.'] },
        coffee: { step: 'coffee', flag: 'pCoffee',
            lines: ['The machine makes a noise like a dying walrus.', 'Coffee. It tastes like burnt cardboard. It\'s perfect.'],
            early: ['You should check your email first. Coffee is a reward.'],
            after: ['One more coffee and you\'ll be able to see sounds.'] },
        printer: { step: 'report', flag: 'pPrint', jam: true,
            jamLines: ['You hit print. The printer thinks about it, then flashes: PAPER JAM.', 'Of course it does.'],
            lines: ['You give it a firm thump.', 'It prints all 94 pages of the quarterly report. Nobody will ever read them.'],
            early: ['The printer stares at you. You stare back. Not yet.'],
            after: ['The printer is resting. Let it rest.'] },
        cabinet: { step: 'report', flag: 'pFile', needs: 'pPrint',
            lines: ['You file the quarterly report under Q, next to last quarter\'s report. And the one before that.', 'There are a lot of reports in here.'],
            early: ['A filing cabinet full of quarterly reports. You don\'t have this quarter\'s yet.'],
            after: ['Q for Quarterly. Q for Quit, maybe?'] },
        window: { step: 'window', flag: 'pWindow',
            lines: ['Outside, the city lights drown out every star.', 'Except one. No... it\'s moving. A satellite, climbing out of the glow, off to somewhere that matters.',
                'Somewhere up there is the whole universe. And you\'re down here, filing reports.',
                'You touch the letter in your pocket. A field. Some rocks. An old well. Great-Uncle Gus\'s telescope.',
                'That\'s it. You\'re done. You\'re going to build rockets.', 'You\'re going to start a space company.'],
            early: ['City lights. The window is very clean. You have work to do.'],
            after: ['The satellite is gone. You\'ll catch up with it.'] },
        door: { step: 'leave', flag: 'pLeft', travel: 'earth',
            early: ['You can\'t go home yet. The report is due tonight.'],
            notYet: ['You can\'t do this alone. Iris is still here. Talk to her first.'] }
    };
}(SC));
