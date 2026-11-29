/*
 * The prologue: an ordinary evening at the office, until it isn't.
 * You wake up at your desk, do a few mundane jobs, look out of the window,
 * decide to quit and start a space company, and talk your coworker Ada into
 * joining you. Then you walk out of the door and into the valley.
 *
 * Prologue quests work like the main chain (see rules.js) but come first,
 * and tasks are furniture: actions.js calls SC.prologueTask(prop) for them.
 */
(function (SC) {
    'use strict';

    function f(k) { return !!SC.S.flags[k]; }
    function steps(list) { return list.map(function (s) { return (s[1] ? '✓ ' : '• ') + s[0]; }).join('<br>'); }

    SC.data.prologue = [
        {
            title: 'Working late',
            obj: function () { return 'You fell asleep at your desk. Again. Check your email at your computer.'; },
            done: function () { return f('pEmail'); }
        },
        {
            title: 'Fuel',
            obj: function () { return 'Make a coffee at the machine in the corner.'; },
            done: function () { return f('pCoffee'); }
        },
        {
            title: 'The quarterly report',
            list: function () { return [['Print the report at the printer', f('pPrint')], ['File it in the cabinet', f('pFile')]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return this.list().filter(function (s) { return s[1]; }).length / 2; },
            done: function () { return f('pPrint') && f('pFile'); }
        },
        {
            title: 'Is this it?',
            obj: function () { return 'Take a break. Look out of the window.'; },
            done: function () { return f('pWindow'); }
        },
        {
            title: 'A partner in crime',
            obj: function () { return 'Tell Ada, your coworker, about your plan.'; },
            done: function () { return f('pAda'); }
        },
        {
            title: 'Leave it all behind',
            obj: function () { return 'Walk out of the door. Don\'t look back.'; },
            done: function () { return f('pLeft'); }
        }
    ];

    // What each piece of furniture does. step: the prologue step it belongs to.
    // Used early it says `early`; used later, `after`.
    SC.data.prologueTasks = {
        computer: { step: 0, flag: 'pEmail',
            lines: ['137 unread emails.', '"Re: Re: Fwd: Synergy Alignment Sync (MANDATORY)". "Who keeps stealing my yoghurt?" "Reminder: the quarterly report is due TONIGHT."',
                'You reply "Noted, thanks!" to all of them. Inbox zero.'],
            after: ['Three new emails. You decide not to look.'] },
        coffee: { step: 1, flag: 'pCoffee',
            lines: ['The machine makes a noise like a dying walrus.', 'Coffee. It tastes like burnt cardboard. It\'s perfect.'],
            early: ['You should check your email first. Coffee is a reward.'],
            after: ['One more coffee and you\'ll be able to see sounds.'] },
        printer: { step: 2, flag: 'pPrint', jam: true,
            jamLines: ['You hit print. The printer thinks about it, then flashes: PAPER JAM.', 'Of course it does.'],
            lines: ['You give it a firm thump.', 'It prints all 94 pages of the quarterly report. Nobody will ever read them.'],
            early: ['The printer stares at you. You stare back. Not yet.'],
            after: ['The printer is resting. Let it rest.'] },
        cabinet: { step: 2, flag: 'pFile', needs: 'pPrint',
            lines: ['You file the quarterly report under Q, next to last quarter\'s report. And the one before that.', 'There are a lot of reports in here.'],
            early: ['A filing cabinet full of quarterly reports. You don\'t have this quarter\'s yet.'],
            after: ['Q for Quarterly. Q for Quit, maybe?'] },
        window: { step: 3, flag: 'pWindow',
            lines: ['Outside, the city lights drown out every star.', 'Except one. No... it\'s moving. A satellite, climbing out of the glow, off to somewhere that matters.',
                'Somewhere up there is the whole universe. And you\'re down here, filing reports.', 'That\'s it. You\'re done. You\'re going to build rockets.', 'You\'re going to start a space company.'],
            early: ['City lights. The window is very clean. You have work to do.'],
            after: ['The satellite is gone. You\'ll catch up with it.'] },
        door: { step: 5, flag: 'pLeft',
            early: ['You can\'t go home yet. The report is due tonight.'],
            notYet: ['You can\'t do this alone. Ada is still here. Talk to her first.'] }
    };
}(SC));
