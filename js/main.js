/*
 * Start-up and the main loop.
 */
(function (SC) {
    'use strict';

    var S = SC.S, ui = SC.ui;

    var last = 0, uiTimer = 0, saveTimer = 0;
    function frame(now) {
        var dt = Math.min(0.1, (now - last) / 1000); last = now;
        SC.update(dt);
        SC.tickFlight(dt); SC.tickDialogue(dt); SC.tickPlacing(dt); SC.tickSound(dt); SC.tickMusic(dt);
        if (SC.flight && SC.flight.phase === 'scene') SC.flightArt.draw(SC.flight, dt); else SC.render(now / 1000);
        uiTimer += dt; saveTimer += dt;
        if (uiTimer > 0.2 || ui.dirtyQuest) {
            uiTimer = 0;
            SC.renderResources(); SC.renderLevel(); SC.renderMap();
            var q = SC.currentQuest();
            if (ui.dirtyQuest || (q && q.progress) || SC.sideActive().length) { SC.renderQuest(); ui.dirtyQuest = false; }
            if (ui.dirtyBuild) { SC.renderBuild(); ui.dirtyBuild = false; }
            SC.updatePanel();
            SC.checkQuest();
        }
        if (saveTimer > 5) { saveTimer = 0; SC.save(); }
        requestAnimationFrame(frame);
    }
    window.addEventListener('beforeunload', SC.save);     // (does nothing on the title screen)

    // A small handle for tests and for debugging in the console
    window.game = {
        state: function () { return S; },
        nodes: function () { return SC.map().nodes; },
        gain: SC.gain, travel: SC.travel, checkQuest: SC.checkQuest, placeBuilding: SC.placeBuilding,
        version: SC.SAVE_VERSION
    };
    window.spike = window.game; // old name, kept for anyone with it bookmarked in the console

    // Get the art for wherever you are on its way while the title screen (js/ui/title.js) is up. It says when to start, and how
    if (SC.onTitle) SC.startView(function () { });
    SC.titleReady(function (how) {
        if (how === 'new') SC.resetState();
        SC.clearUnderBuildings();
        SC.syncQuestItems();
        SC.unstick();
        if (SC.applyOfflineProgress()) setTimeout(function () { SC.toast('Your machines kept working while you were away'); }, 400);

        // Start once the art is ready
        SC.startView(function () {
            // A new game: you wake up at your desk
            if (!S.flags.prologueDone && !S.flags.woke) {
                S.flags.woke = true;
                setTimeout(function () { SC.prologueStart(); }, 600);
            } else if (S.quest === 0 && !S.flags.greeted && S.map === 'earth') {
                // First visit: the Foreman calls you over
                S.flags.greeted = true;
                setTimeout(function () { SC.say(SC.data.FOREMAN, ['Over here! In the hard hat! I\'m just to your left!']); }, 600);
            }
            ui.dirtyResources = true; last = performance.now();
            requestAnimationFrame(frame);
        });
    });
}(SC));
