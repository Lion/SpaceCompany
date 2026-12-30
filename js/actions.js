/*
 * Things the player does: harvest, talk, open buildings (research, storage,
 * the rocket, upgrades, demolishing), travel and build.
 */
(function (SC) {
    'use strict';

    var S = SC.S, rt = SC.rt, TILE = SC.TILE, U = SC.util;
    var RES = SC.data.resources;

    SC.interact = function (e) {
        if (!e) return;
        // Face it
        var p = SC.playerTile();
        var dx = e.x - p.x, dy = e.y - p.y;
        S.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

        if (e.kind === 'node') {
            var nd = SC.data.nodes[SC.map().nodes[e.i].type];
            if (nd.requires && !SC.researched(nd.requires)) { SC.say(SC.data.FOREMAN, nd.locked()); return; }
            if (S.nodes[S.map][e.i].hp <= 0) return;
            rt.action = { i: e.i, t: 0, dur: SC.harvestTime() };
        } else if (e.kind === 'prop') {
            SC.useProp(e.prop, e.index);
        } else if (e.kind === 'wild') {
            SC.touchWild(e.w);
        } else if (e.kind === 'npc') {
            talkTo(e.npc || SC.map().npc);
        } else if (e.kind === 'lander') {
            var rows = [{ html: '<p>Your rocket. Machines everywhere keep working while you travel.</p>' }];
            destinationRows(rows);
            rt.panelRefresh = null;
            SC.openPanel('Rocket', rows);
        } else {
            openBuilding(e.b);
        }
    };

    // People in the world. The first chat is their introduction (and any plans
    // they hand over); after that they pass on what to do next.
    function talkTo(npc) {
        // Delivering a message for a side quest comes first; then people with jobs or wares
        if (npc.cat) return SC.petCat(npc);
        rt.doing = SC.doing(npc); rt.spoke = npc;
        if (SC.errandTalk(npc) || SC.crowdTalk(npc) || SC.robinTalk(npc)) return;
        if (SC.sideTalkTarget(npc)) return;
        if (npc.quests || npc.trades) return SC.sideTalk(npc);
        if (npc.id === 'ada') return talkToForeman();
        if (npc.id === 'adaOffice') return talkToAdaAtWork();
        var key = 'met_' + npc.id, q = SC.currentQuest();
        // Someone with a stock of gossip: the next piece each time
        if (npc.rumours) { var heard = S.flags['rumour_' + npc.id] || 0, all = npc.rumours.concat(SC.data.voices[npc.id].says); S.flags['rumour_' + npc.id] = heard + 1; return SC.say(npc.name, [all[heard % all.length]], null, npc.look); }
        if (!npc.intro) return SC.say(npc.name, [SC.chat(npc)], null, npc.look);
        if (!S.flags[key]) {
            S.flags[key] = true;
            (npc.unlocks || []).forEach(SC.unlock);
            SC.addXp(5);
            // A faction envoy gets straight down to business: their tribute panel opens after the introduction
            SC.say(npc.name, npc.intro, function () { SC.checkQuest(); if (npc.faction && !SC.dialogue.open) openFaction(npc); }, npc.look);
            return;
        }
        // Faction envoys and the Overlord have business to discuss once you've met
        if (npc.faction) return openFaction(npc);
        if (npc.id === 'overlord') return openOverlord();
        // They've their own lives to talk about. What to do next is Iris's department: ask her on the radio
        SC.say(npc.name, [SC.chat(npc)].concat(q && q.hint ? { ask: [['Lovely to see you.', []], ['(Radio) Iris, what should I be doing?', [{ who: SC.data.FOREMAN, look: 'foreman', say: q.hint }]]] } : []), null, npc.look);
    }
    // What somebody has to say (data/voices.js): their next line each time, and in the end back and forth between the last two
    SC.chat = function (npc) {
        var late = SC.nightLine(npc); if (late) return late;
        var V = npc.cast || SC.data.voices[npc.id] || {}, waiting = V.before && (npc.quests || []).some(function (k) { return S.side[k] !== 'done'; });
        var list = waiting ? V.before : V.says; if (!list) return npc.idle || '...';
        var key = 'chat_' + (npc.cast ? (npc.from || S.map) + '_' : '') + npc.id + (waiting ? '_b' : ''), n = S.flags[key] || 0, tail = Math.min(2, list.length);
        S.flags[key] = n + 1;
        return list[n < list.length ? n : list.length - tail + (n - list.length) % tail];
    };
    SC.talkTo = talkTo;

    /* ---------- The prologue ---------- */

    var YOU = ['You', 'player'], ADA = ['Iris', 'foreman'];
    // How the prologue opens: a new game wakes up in the apartment; a new life after
    // ascending wakes up at the office desk, with a strong sense of deja vu
    SC.prologueStart = function () {
        if (S.map === 'office') {
            SC.say('You', ['You wake up at your desk with a jolt. 7:42 PM.', 'You were dreaming. Rockets... alien envoys... a skeleton made of darkness?',
                'It felt so real. Like you\'d lived a whole life out there.', 'You shake it off. There\'s work to do. Probably.'], null, 'player');
            return;
        }
        SC.say('You', ['BEEP BEEP BEEP BEEP BEEP.', 'Your alarm clock is going off. Loudly.'], null, 'player');
    };
    // Furniture that's part of the prologue
    SC.prologueTask = function (p) {
        var T = SC.data.prologueTasks[p.id], F = S.flags;
        if (!T) return;
        var cur = S.prologue || 0, mine = SC.data.prologueStep(T.step);
        if (F[T.flag]) return SC.say('You', T.after || ['Done.'], null, 'player');
        if (cur < mine || (T.needs && !F[T.needs])) return SC.say('You', T.early, null, 'player');
        if (T.jam && !F.pJammed) { F.pJammed = true; return SC.say('You', T.jamLines, null, 'player'); }
        if (p.id === 'door' && !F.pAda) return SC.say('You', T.notYet, null, 'player');
        F[T.flag] = true;
        // Out of bed, standing next to it
        if (p.id === 'alarm' && F.inBed) { F.inBed = false; S.player.x = (p.x + 0.5) * TILE; S.player.y = (p.y + 1.5) * TILE; S.player.dir = 'down'; }
        if (!T.travel) return SC.say('You', T.lines, SC.checkQuest, 'player');
        // Doors and trains take you somewhere
        SC.travel(T.travel, function () {
            SC.checkQuest();
            if (T.travel === 'earth') {
                SC.conversation([[ADA[0], 'Okay. Here it is: Great-Uncle Gus\'s farm. A field, a few trees, some rocks and an old well.', ADA[1]],
                    [ADA[0], '"Of no commercial value." We\'ll see about that. What are we calling ourselves, anyway?', ADA[1]],
                    [YOU[0], 'SpaceDude. One word. The sign man was going to charge for the gap.', YOU[1]],
                    [ADA[0], 'We\'re not in space. And there are two of us.', ADA[1]],
                    [YOU[0], 'He was going to charge for an S, too.', YOU[1]],
                    [ADA[0], '...Welcome to SpaceDude, then. Come and find me when you\'re ready.', ADA[1]]]);
            } else if (T.arrive) SC.say('You', T.arrive, null, 'player');
        });
    };
    function talkToAdaAtWork() {
        var F = S.flags, step = S.prologue || 0, ADA_STEP = SC.data.prologueStep('ada');
        if (F.pAda) return SC.say('Iris', ['Go on, I\'m right behind you. I\'m just taking the good stapler. And the chairs. And my hard hat. I\'ve never needed it before. I\'ve just always had hopes.'], null, 'foreman');
        if (step < ADA_STEP) return SC.say('Iris', ['You\'re still here too? We have GOT to get lives.', 'Go and finish that report. I\'m on page sixty of mine. I\'ve just been typing the word "synergy" since page nine. Nobody\'s noticed.'], null, 'foreman');
        SC.conversation([
            [ADA[0], 'You look... weird. Weirder than usual. What happened?', ADA[1]],
            [YOU[0], 'I\'m quitting, Iris. Tonight. I\'m going to start a space company.', YOU[1]],
            [ADA[0], 'A space company. You. You got lost on the way back from the TOILET last week.', ADA[1]],
            [YOU[0], 'They\'d moved the plant. Listen: I got a letter this morning. My great-uncle Gus left me his old farm. Rocks, trees, a well. It\'s a start.', YOU[1]],
            [ADA[0], 'So your plan to reach the stars is... a field.', ADA[1]],
            [YOU[0], 'A field, and you. You run this whole floor and nobody even notices. You mended the lift with a biscuit.', YOU[1]],
            [ADA[0], 'It was a ginger nut. You can\'t do it with a digestive.', ADA[1]],
            [ADA[0], '...Fine. Somebody has to be there when you explode. But I want a proper title. And a hat.', ADA[1]],
            [YOU[0], 'Deal. Foreman Iris.', YOU[1]],
            [ADA[0], 'Foreman Iris. Ooh, I like that. Quick, let\'s go, before I remember I\'ve got a mortgage.', ADA[1]]
        ], function () { F.pAda = true; F.met_adaOffice = true; SC.checkQuest(); });
    }
    // Skip straight to the valley
    SC.skipPrologue = function () {
        ['aAlarm', 'aPlant', 'aDishes', 'aFish', 'aLetter', 'aLeft', 'sTicket', 'sTrain', 'pEmail', 'pCoffee', 'pPrint', 'pFile', 'pWindow', 'pAda', 'pLeft'].forEach(function (k) { S.flags[k] = true; });
        S.prologue = SC.data.prologue.length; S.flags.prologueDone = true; S.flags.inBed = false;
        SC.ui.dirtyQuest = true;
        SC.travel('earth', function () { SC.say(SC.data.FOREMAN, ['Over here! In the hard hat! I\'m just to your left!']); });
    };

    /* ---------- Exploring: landmarks and supply caches ---------- */

    SC.found = function (mapId, i) { return !!(S.found[mapId] && S.found[mapId][i]); };
    SC.discoveries = function () { var n = 0; for (var m in S.found) n += Object.keys(S.found[m]).length; return n; };
    function markFound(i) {
        var first = !SC.found(S.map, i);
        S.found[S.map] = S.found[S.map] || {};
        S.found[S.map][i] = true;
        if (first) { SC.addXp(5); SC.toast('Discovery! (' + SC.discoveries() + ' found)'); if (SC.map().props[i].kind === 'lore') SC.note(SC.map().props[i].id); }
        return first;
    }
    // Step from one place to another on the same map, behind a quick fade
    function hop(x, y, after) {
        var fade = SC.$('fade');
        fade.classList.add('on');
        setTimeout(function () {
            var sp = SC.safeSpot(x, y);
            S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE; S.player.dir = 'down';
            rt.path = null; rt.action = null; rt.buildMode = null;
            fade.classList.remove('on');
            if (after) after();
        }, SC.reducedMotion ? 50 : 950);
    }
    // A hidden way through: it tells its story the first time, then just takes you there
    function usePassage(p) {
        var key = 'used_' + p.id, first = p.lines && !S.flags[key];
        if (!first) return hop(p.to.x, p.to.y);
        S.flags[key] = true; SC.addXp(5);
        SC.say('You', p.lines, function () { hop(p.to.x, p.to.y); }, 'player');
    }
    // A door: into a building, or back out of it
    function goThrough(p) {
        var to = p.to, sp = to.x === undefined ? SC.MAPS[to.map].spawn : to, fade = SC.$('fade'), key = 'been_' + to.map;
        fade.classList.add('on');
        setTimeout(function () {
            var out = !(SC.MAPS[to.map].look || {}).room; S.map = to.map; sp = SC.safeSpot(sp.x, sp.y);
            S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE; S.player.dir = out ? 'down' : 'up';
            rt.path = null; rt.action = null; rt.buildMode = null; SC.ui.dirtyBuild = true;
            fade.classList.remove('on');
            if (!out && !S.flags[key]) { S.flags[key] = true; SC.addXp(5); SC.toast(SC.MAPS[to.map].name); }
            SC.save();
        }, SC.reducedMotion ? 50 : 700);
    }
    SC.goThrough = goThrough;
    // A shanty, with everyone in the room joining in: a different verse each time
    var SHANTY = [
        ['Oh, she sailed from the Strand when the tide was low,', 'With a hold full of kippers and nowhere to go,', 'So the skipper looked up and he said, "I know!"', 'And it\'s up, me lads, to the Moon-oh!'],
        ['Now the cook packed a pie and the bosun a chair,', 'And the cat came along for the change of air,', 'But there\'s never a fish to be had up there,', 'And it\'s up, me lads, to the Moon-oh!'],
        ['Old Gus had a rocket he drew on a slate,', 'And he said, "I\'ll be off," and they told him to wait,', 'Now there\'s smoke on the hill and it\'s never too late,', 'And it\'s up, me lads, to the Moon-oh!']
    ];
    function singAlong() {
        var v = SHANTY[(S.flags.shanty || 0) % SHANTY.length], first = !S.flags.shanty, crew = SC.map().npcs.filter(function (n) { return !n.rumours; });
        S.flags.shanty = (S.flags.shanty || 0) + 1;
        SC.conversation(v.map(function (line, i) { var n = crew[(i * 2) % crew.length]; return i < 3 ? [n.name, line, n.look] : ['Everyone', line, 'fisher1']; }), function () { if (first) SC.addXp(10); SC.toast('The whole pub cheers'); });
    }
    // The bus runs between the stops you've been to. Another world's can be something else entirely (its `ride`)
    var BUS = { wait: ['A bus stop. The timetable says "EVERY SO OFTEN".', 'You\'d better find out where the other stop is before getting on.'], go: 'The bus rattles up almost at once. "{to}?" says the driver.', names: { village: 'Hartley, top of the village', site: 'Launch site gate' } };
    function catchBus(p) {
        S.flags['bus_' + p.id] = true;
        var m = SC.map(), W = SC.data.worlds[m.id] || {}, stops = m.stops, ride = W.ride || BUS, to = Object.keys(stops).filter(function (id) { return id !== p.id && S.flags['bus_' + id]; })[0];
        if (!to) return SC.say('You', ride.wait, null, 'player');
        SC.say('You', [ride.go.replace('{to}', ride.names[to])], function () { hop(stops[to][0], stops[to][1]); }, 'player');
    }
    SC.useProp = function (p, i) {
        if (p.kind === 'task') return SC.prologueTask(p);
        if (SC.errandProp(p)) return;
        if (p.kind === 'plot') return SC.usePlot(p);
        if (p.kind === 'mabel') return SC.useShip();
        if (p.id === 'workshop' && S.flags.shed) return goThrough({ to: { map: 'shed' } });
        if (p.id === 'workshop' && SC.found(S.map, i)) return SC.padlock();
        if (p.kind === 'questItem') return SC.pickQuestItem(p);
        if (p.kind === 'flavour') {
            var door = p.tall && SC.knock(p);
            return SC.say('You', door && door.say ? p.lines.concat(door.say) : p.lines, door && door.npc ? function () { talkTo(door.npc); } : null, 'player');
        }
        if (p.kind === 'passage') return usePassage(p);
        if (p.kind === 'way') return goThrough(p);
        if (p.kind === 'song') return singAlong();
        if (p.kind === 'counter') return talkTo(SC.map().npcs.filter(function (n) { return n.id === p.npc; })[0]);
        if (p.kind === 'bus') return catchBus(p);
        if (p.kind === 'cache') {
            if (SC.found(S.map, i)) return;
            markFound(i);
            var got = [];
            Object.keys(p.loot).forEach(function (r) { var n = SC.gain(r, p.loot[r]); if (n > 0) got.push(Math.round(n) + ' ' + RES[r].name); });
            rt.floaters.push({ x: (p.x + 0.5) * TILE, y: p.y * TILE, t: 0, text: got.length ? 'Found ' + got.join(', ') : 'Storage full!', color: '#ffd27a' });
            SC.ui.dirtyResources = true;
            return;
        }
        // A landmark: its story, and a one-off reward the first time
        var first = markFound(i);
        SC.say(p.name, p.lines, function () {
            if (first && p.reward) Object.keys(p.reward).forEach(function (r) { SC.gain(r, p.reward[r]); });
            if (p.id === 'workshop') SC.padlock();
        }, 'player');
    };

    /* ---------- The galaxy: factions and the Overlord ---------- */

    function openFaction(npc) {
        var id = npc.faction, F = SC.data.factions[id], rows = [];
        rows.push({ html: '<p>' + F.desc + '</p>' });
        rows.push({ live: function () {
            var r = SC.rep(id), st = SC.standing(id);
            return '<p class="stats">Reputation ' + r + ' / ' + SC.data.ALLIED + ' · <span class="strong" style="color:' + F.color + '">' + SC.standingName(id) + '</span></p>' +
                '<div class="rep-bar"><span style="width:' + Math.round(r / SC.data.ALLIED * 100) + '%;background:' + F.color + '"></span>' +
                '<i style="left:' + Math.round(SC.data.FRIENDLY / SC.data.ALLIED * 100) + '%"></i></div>' +
                '<p class="small">' + (st >= 1 ? '✓' : '•') + ' Friendly (' + SC.data.FRIENDLY + '): ' + F.friendly.text + '<br>' +
                (st >= 2 ? '✓' : '•') + ' Allied (' + SC.data.ALLIED + '): ' + F.allied.text + '</p>';
        } });
        rows.push({ heading: 'Tribute' });
        F.tributes.forEach(function (T, i) {
            rows.push({
                title: T.name,
                live: function () { return SC.rep(id) >= SC.data.ALLIED ? 'You are already Allied.' : '+' + T.rep + ' reputation<br>Costs ' + costHtml(T.cost) + capNote(T.cost); },
                button: { label: 'Offer', enabled: function () { return SC.rep(id) < SC.data.ALLIED && SC.canAfford(T.cost); }, run: function () { SC.payTribute(id, i); } }
            });
        });
        rt.panelRefresh = function () { openFaction(npc); };
        SC.openPanel(F.name, rows);
    }

    function openOverlord() {
        var rows = [];
        rows.push({ live: function () {
            return '<p class="stats">Dark Matter: <span class="dm strong">' + SC.darkMatter() + '</span> · every unspent Dark Matter adds 1% to all production</p>';
        } });
        rows.push({ heading: 'Ascend' });
        rows.push({
            title: 'Begin a new life',
            live: function () {
                return 'Everything you have built, researched and stored is lost. Your Dark Matter and the Overlord\'s gifts stay with you.' +
                    '<br>You would gain <span class="dm strong">' + SC.darkMatterPreview() + ' Dark Matter</span>.';
            },
            button: { label: 'Ascend', primary: true, enabled: function () { return true; }, run: function () {
                if (!confirm('Ascend? Everything except Dark Matter and Overlord upgrades will be reset. You gain ' + SC.darkMatterPreview() + ' Dark Matter.')) return;
                SC.ascend();
            } }
        });
        rows.push({ heading: 'The Overlord\'s gifts' });
        Object.keys(SC.data.overlordUpgrades).forEach(function (id) {
            var G = SC.data.overlordUpgrades[id];
            rows.push({
                title: G.name,
                live: function () {
                    var lvl = SC.upgradeLevel(id);
                    return G.desc + '<br>' + (G.max > 1 ? 'Level ' + lvl + ' / ' + G.max + ' · ' : '') +
                        (lvl >= G.max ? '<span class="ok">Owned</span>' : 'Costs <span class="' + (SC.darkMatter() < G.cost(lvl) ? 'short' : '') + '">' + G.cost(lvl) + ' Dark Matter</span>');
                },
                button: { label: 'Buy', enabled: function () { var l = SC.upgradeLevel(id); return l < G.max && SC.darkMatter() >= G.cost(l); }, run: function () { SC.buyUpgrade(id); } }
            });
        });
        rt.panelRefresh = openOverlord;
        SC.openPanel('The Overlord', rows);
    }
    SC.openOverlord = openOverlord;

    // Rebirth: bank Dark Matter, reset everything else, and start again in the valley
    SC.ascend = function () {
        var dm = SC.darkMatterPreview();
        S.meta.darkMatter += dm; S.meta.earned += dm; S.meta.rebirths++;
        SC.closePanel();
        var fade = SC.$('fade');
        fade.classList.add('on');
        SC.passOn();
        setTimeout(function () {
            SC.resetState(true);
            rt.action = null; rt.path = null; rt.buildMode = null; rt.status = new Map(); rt.net = {};
            SC.ui.dirtyResources = SC.ui.dirtyQuest = SC.ui.dirtyBuild = true;
            SC.save();
            fade.classList.remove('on');
            SC.toast('A new life. +' + dm + ' Dark Matter');
            S.flags.woke = true;
            setTimeout(SC.prologueStart, 300);
        }, SC.reducedMotion ? 50 : 950);
    };

    var START = ['Grab a pickaxe and bring in 5 Metal from the ore bank, up past the workshop, and 5 Wood from the trees.'];
    function talkToForeman() {
        var F = SC.data.FOREMAN;
        if (S.quest === 0 && S.flags.farming && !S.flags.talked) return SC.farmChat(START);
        if (S.quest === 0 && S.meta && S.meta.rebirths > 0) {
            SC.askFarm(['There you are! Welcome to the valley.', 'Funny. I feel as if we\'ve done this before. I\'d already packed your sandwiches. I\'d already packed YOUR sandwiches for YOU.', 'You look like you know exactly what to do. I don\'t. I\'ll just ask it, shall I?'], START);
            return;
        }
        if (S.quest === 0 && S.flags.pAda) {
            SC.askFarm(['Right then, partner. No more spreadsheets. I made a spreadsheet of everything we own, and that\'s the last one.', { me: 'How long was it?' }, '\'Field.\'', { ask: [['It\'s a lovely field.', ['It\'s a field, some rocks, and a cat who seems to think he works here. His name\'s Otto. He\'s got more experience than you.']], ['What have we done?', ['Something stupid. I haven\'t felt this good in years.']], ['Where\'s the rocket?', ['You\'re the rocket. Metaphorically. I\'m the bit that stops you hitting things.']]] }], ['Good. You have to start somewhere.'].concat(START));
            return;
        }
        if (S.quest === 0) {
            SC.askFarm(['There you are! Welcome to the valley. Mind the cow. Mind what\'s behind the cow.', { me: 'Is this it?' }, 'One field, a few trees and some rocks. That\'s SpaceDude, all of it. We\'ve got a sign. It\'s the biggest thing we own.', { ask: [['Let\'s build a rocket!', ['Lovely. We\'re short of a rocket, the fuel, a pad, and any idea how. But I like your hat.']], ['I may have made a mistake.', ['Almost certainly. I brought sandwiches, though, so it\'s a picnic at worst.']]] }], START);
            return;
        }
        var q = SC.currentQuest();
        SC.say(F, [(q && q.hint) || 'Keep going. I\'ll hold the fort. It\'s a shed, but I\'ll hold it.', { ask: [['On it.', []], ['How are you getting on?', function () { return SC.chat({ id: 'ada' }); }]] }]);
    }

    /* ---------- Describing things ---------- */

    function amounts(map, suffix) {
        return Object.keys(map || {}).map(function (r) { return U.fmt(map[r]) + ' ' + RES[r].name + (suffix || ''); }).join(', ');
    }
    function costHtml(cost, mult) {
        return Object.keys(cost).map(function (r) {
            var need = Math.ceil(cost[r] * (mult || 1));
            return '<span class="' + (!SC.enough(r, need) ? 'short' : '') + '">' + need + ' ' + RES[r].name + '</span>';
        }).join(', ');
    }
    SC.costHtml = costHtml;
    // Explain why a cost can't be paid yet, if it's bigger than storage allows
    function capNote(cost, mult) {
        var over = SC.overCap(cost, mult);
        return over.length ? '<div class="note">Needs more storage than you have: raise ' + over.map(function (r) { return RES[r].name; }).join(' and ') + ' storage at the Warehouse.</div>' : '';
    }
    // rich: how much more it makes where it stands
    function tierStats(t, rich) {
        rich = rich || 1;
        var lines = [];
        if (t.produce) {
            // Include any Wonder bonuses
            var boosted = {}, extra = false;
            Object.keys(t.produce).forEach(function (r) { boosted[r] = t.produce[r] * SC.prodMult(r) * rich; if (SC.prodMult(r) !== 1) extra = true; });
            lines.push('Makes ' + amounts(boosted, '/s') + (extra ? ' (with bonuses)' : '') + (rich > 1 ? ' <span class="ok">Rich ground: +' + Math.round((rich - 1) * 100) + '%</span>' : ''));
        }
        if (t.consume) lines.push('Uses ' + amounts(t.consume, '/s'));
        if (t.power) lines.push('Needs ' + U.fmt(t.power) + ' Energy/s');
        if (t.capacity) lines.push('Stores ' + amounts(t.capacity) + ' more');
        return lines.join(' · ');
    }
    var STATUS_TEXT = {
        ok: '<span class="ok">Working</span>',
        idle: '',
        noPower: '<span class="bad">Stopped: not enough Energy</span>',
        noInput: null,   // filled in per building
        full: null
    };
    function statusText(b) {
        var st = rt.status.get(b), t = SC.tier(b);
        if (!st) return '';
        if (st === 'noInput') {
            var short = Object.keys(t.consume || {}).filter(function (r) { return SC.have(r) < t.consume[r] * 0.05; });
            return '<span class="bad">Stopped: needs ' + short.map(function (r) { return RES[r].name; }).join(' and ') + '</span>';
        }
        if (st === 'full') return '<span class="warn">Paused: ' + Object.keys(t.produce).map(function (r) { return RES[r].name; }).join(' and ') + ' storage full</span>';
        return STATUS_TEXT[st] || '';
    }

    /* ---------- Building panels ---------- */

    function openBuilding(b) {
        var def = SC.data.buildings[b.type], t = SC.tier(b);
        var rows = [];

        rows.push({ html: '<p>' + def.desc + '</p><p class="stats">' + tierStats(t, SC.richness(b, S.map)) + '</p>' });
        if (t.produce || t.consume || t.power) rows.push({ live: function () { return '<p class="status">' + statusText(b) + '</p>'; } });

        if (def.use && USES[def.use]) USES[def.use](b, rows);

        // Upgrade, once the research for it is done
        var nt = SC.nextTier(b);
        if (nt && SC.canUpgrade(b)) {
            rows.push({
                title: 'Upgrade to ' + nt.name,
                live: function () { return '<span class="stats">' + tierStats(nt, SC.richness(b, S.map)) + '</span><br>Costs ' + costHtml(nt.upgradeCost) + capNote(nt.upgradeCost); },
                button: { label: 'Upgrade', enabled: function () { return SC.canAfford(nt.upgradeCost); }, run: function () { if (SC.upgradeBuilding(b)) refresh(); } }
            });
        }

        rt.panelRefresh = function () { openBuilding(b); };
        SC.openPanel(t.name, rows, [{ label: 'Demolish', danger: true, run: function () {
            if (!confirm('Demolish this ' + t.name + '? You get half its building cost back.')) return;
            SC.demolish(b); SC.closePanel();
        } }]);
    }
    function refresh() { if (rt.panelRefresh) rt.panelRefresh(); }

    // The Dyson Assembly, if it's been built
    SC.dyson = function () { return (S.buildings.sol || []).filter(function (b) { return b.type === 'dyson'; })[0] || null; };

    // Extra sections for buildings with a special use
    var USES = {
        forge: function (b, rows) {
            rows.push({ heading: 'Starship' });
            SC.data.projects.starship.forEach(function (P) {
                if (S.forge[P.id]) { rows.push({ html: '<p class="muted small">✓ ' + P.name + ' forged</p>' }); return; }
                rows.push({
                    title: P.name,
                    live: function () { return P.desc + '<br>Costs ' + costHtml(P.cost) + capNote(P.cost); },
                    button: { label: 'Forge', primary: true, enabled: function () { return SC.canAfford(P.cost); }, run: function () {
                        if (!SC.canAfford(P.cost)) return;
                        SC.spend(P.cost); S.forge[P.id] = true; SC.addXp(15); SC.toast(P.name + ' forged');
                        SC.ui.dirtyQuest = true; SC.checkQuest(); refresh();
                    } }
                });
            });
            if (S.flags.starship) rows.push({ html: '<p class="muted small">The starship is ready. Fly her from any rocket or launch pad once a course is researched.</p>' });
        },
        dyson: function (b, rows) {
            var P = SC.data.projects.dysonSegment, tiers = SC.data.buildings.dyson.tiers;
            var next = tiers.filter(function (t) { return t.segments > (b.segments || 0); })[0];
            rows.push({ heading: 'Dyson segments' });
            rows.push({ live: function () {
                var n = b.segments || 0;
                return '<p>' + n + ' segment' + (n === 1 ? '' : 's') + ' in place.' + (next ? ' ' + (next.segments - n) + ' more to finish the ' + next.name + '.' : ' The sphere is complete.') + '</p>';
            } });
            if (next) rows.push({
                title: 'Add a segment',
                live: function () { return 'Costs ' + costHtml(P.cost) + capNote(P.cost); },
                button: { label: 'Add', primary: true, enabled: function () { return SC.canAfford(P.cost); }, run: function () {
                    if (!SC.canAfford(P.cost)) return;
                    SC.spend(P.cost); b.segments = (b.segments || 0) + 1; SC.addXp(4);
                    tiers.forEach(function (t, i) {
                        if (t.segments && b.segments === t.segments) { b.tier = i; SC.toast(t.name + ' complete!'); }
                    });
                    SC.ui.dirtyQuest = true; SC.checkQuest(); refresh();
                } }
            });
        },
        lab: function (b, rows) {
            var available = Object.keys(SC.data.research).filter(SC.researchAvailable);
            rows.push({ heading: 'Research' });
            if (!available.length) rows.push({ html: '<p class="muted">' + (S.research.length ? 'Nothing new to research right now. More will open up as you progress.' : '') + '</p>' });
            available.forEach(function (id) {
                var R = SC.data.research[id];
                rows.push({
                    title: R.name,
                    live: function () { return R.desc + '<br>Costs ' + costHtml(SC.researchCost(id)) + (SC.researchCost(id) !== R.cost ? '. It feels familiar.' : ''); },
                    button: { label: 'Research', enabled: function () { return SC.canAfford(SC.researchCost(id)); }, run: function () { if (SC.doResearch(id)) refresh(); } }
                });
            });
            if (S.research.length) rows.push({ html: '<p class="muted small">Researched: ' + S.research.map(function (id) { return SC.data.research[id].name; }).join(', ') + '</p>' });
        },
        warehouse: function (b, rows) {
            rows.push({ heading: 'Storage' });
            rows.push({ html: '<p class="muted small">Raising a limit doubles it, and costs a full store of that resource.</p>' });
            SC.data.resourceOrder.forEach(function (r) {
                if (!S.seen[r] || RES[r].cap === null || r === 'energy') return;
                rows.push({
                    title: RES[r].name,
                    live: function () {
                        var cost = SC.storageUpgradeCost(r);
                        return U.fmt(SC.have(r)) + ' / ' + U.fmt(SC.cap(r)) + ' &rarr; ' + U.fmt(SC.cap(r) * 2) + '<br>Costs ' + costHtml(cost);
                    },
                    button: { label: 'Raise', enabled: function () { return SC.canAfford(SC.storageUpgradeCost(r)); }, run: function () { if (SC.upgradeStorage(r)) refresh(); } }
                });
            });
        },
        pad: function (b, rows) {
            var P = SC.data.projects.rocket;
            rows.push({ heading: 'Rocket' });
            if (!S.rocket) {
                rows.push({
                    title: 'Assemble rocket',
                    live: function () { return 'Costs ' + costHtml(P.cost) + capNote(P.cost); },
                    button: { label: 'Assemble', enabled: function () { return SC.canAfford(P.cost); }, run: function () {
                        SC.spend(P.cost); S.rocket = true; SC.addXp(10); SC.toast('Rocket assembled'); if (!S.flags.launched) setTimeout(function () { SC.toast('Half the village is on its way up the road'); }, 1600); SC.ui.dirtyQuest = true; refresh();
                    } }
                });
            } else {
                destinationRows(rows);
            }
            // The finale: a ship for the outer planets, once the Belt has paid out
            var Wd = SC.data.projects.wanderer;
            if (S.quest >= SC.data.questIndex.wanderer && !S.flags.wanderer) {
                rows.push({ heading: 'Shipyard' });
                rows.push({
                    title: 'Build ' + Wd.name,
                    live: function () { return 'A ship that can reach the outer planets.<br>Costs ' + costHtml(Wd.cost) + capNote(Wd.cost); },
                    button: { label: 'Build', primary: true, enabled: function () { return SC.canAfford(Wd.cost); }, run: function () {
                        SC.spend(Wd.cost); S.flags.wanderer = true; SC.addXp(30); SC.closePanel(); SC.checkQuest();
                    } }
                });
            } else if (S.flags.wanderer) rows.push({ html: '<p class="muted small">The Wanderer is docked here, waiting for the outer planets.</p>' });
        }
    };

    /* ---------- Travel ---------- */

    // Places the rocket can fly to from here. Only places you can actually
    // reach are listed: new ones appear as their research is done.
    SC.destinations = function () {
        return Object.keys(SC.data.maps).filter(function (id) {
            var T = SC.data.maps[id].travel;
            return id !== S.map && T && (!T.research || SC.researched(T.research)) && (!T.flag || !!S.flags[T.flag]);
        });
    };
    // What a flight costs: Rocket Fuel, and further out other propellants too
    SC.travelCost = function (id) {
        var here = SC.data.maps[S.map], there = SC.data.maps[id];
        // Coming back from another star costs what it took to get there (home is always free)
        if (here.interstellar && !there.interstellar && id !== 'earth') return SC.travelCost(S.map);
        var T = there.travel, base = T.cost || (T.fuel ? { fuel: T.fuel } : {}), m = SC.factionEffect('travelMult'), out = {};
        // The Moviton Syndicate knows shortcuts
        Object.keys(base).forEach(function (r) { out[r] = m === 1 ? base[r] : Math.ceil(base[r] * m); });
        return out;
    };
    function destinationRows(rows) {
        rows.push({ heading: 'Fly to' });
        SC.destinations().forEach(function (id) {
            var D = SC.data.maps[id], fuel = SC.travelCost(id);
            var free = !Object.keys(fuel).length;
            rows.push({
                title: D.name + (S.flags['visited_' + id] || id === 'earth' ? '' : ' (new)'),
                live: function () { return free ? 'Home. No fuel needed for the trip back.' : 'Burns ' + costHtml(fuel) + '.' + capNote(fuel); },
                button: { label: free ? 'Fly home' : 'Launch', primary: true, enabled: function () { return free || SC.canAfford(fuel); }, run: function () {
                    if (!free) SC.spend(fuel);
                    SC.closePanel(); S.flags.launched = true;
                    SC.fly(id, function () { SC.checkQuest(); });
                } }
            });
        });
    }

    // The nearest open tile to (x, y) on the current map that connects to
    // open ground, so the player never lands inside something and gets stuck
    SC.safeSpot = function (x, y) {
        var m = SC.map();
        function open(tx, ty) {
            if (tx < 1 || ty < 1 || tx >= m.W - 1 || ty >= m.H - 1 || SC.blocked(tx, ty) || SC.occupied(tx, ty)) return false;
            var n = 0;
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!SC.blocked(tx + d[0], ty + d[1])) n++; });
            return n >= 2;
        }
        for (var r = 0; r < Math.max(m.W, m.H); r++) {
            for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
                if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
                if (open(x + dx, y + dy)) return { x: x + dx, y: y + dy };
            }
        }
        return { x: x, y: y };
    };

    // If a save left the player standing inside something, move them out
    SC.unstick = function () {
        if (S.flags.inBed) return;   // asleep in bed is exactly where you should be
        var p = SC.playerTile();
        if (!SC.blocked(p.x, p.y)) return;
        var sp = SC.safeSpot(p.x, p.y);
        S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE;
    };

    // A quick fade there. (With a rocket: SC.fly, in js/flight.js)
    SC.travel = function (to, after) {
        var fade = SC.$('fade');
        fade.classList.add('on');
        setTimeout(function () {
            SC.arrive(to);
            SC.toast(SC.MAPS[to].name);
            fade.classList.remove('on');
            if (after) after();
        }, SC.reducedMotion ? 50 : 950);
    };
    // Be there, standing somewhere sensible
    SC.arrive = function (to) {
        S.map = to;
        S.flags['visited_' + to] = true;
        var sp = SC.MAPS[to].spawn;
        // Coming home, land beside the launch pad (just in front of it)
        var pad = (S.buildings[to] || []).filter(function (b) { return b.type === 'pad'; })[0];
        if (pad) sp = { x: pad.x, y: pad.y + 1 };
        // The first time, you and Iris are by the gate, looking at the sign
        var first = SC.MAPS[to].start; if (first && S.quest === 0 && !S.flags.talked) sp = { x: first.you[0], y: first.you[1] };
        sp = SC.safeSpot(sp.x, sp.y);
        S.player.x = (sp.x + 0.5) * TILE; S.player.y = (sp.y + 0.5) * TILE; S.player.dir = 'down';
        rt.path = null; rt.action = null; rt.buildMode = null;
        SC.save();
    };

    /* ---------- Building ---------- */

    // Why a building can't go here, or null if it can
    SC.OFF_SITE = 'Machines have to stay inside the launch site';
    // The seep (or vent) at a tile, if nothing's been built on it yet
    SC.wellAt = function (what, x, y) {
        return SC.map().nodes.filter(function (n, i) { return n.type === what && n.x === x && n.y === y && !(S.nodes[S.map][i] || {}).gone; })[0] || null;
    };
    // Where a fussy machine can go: the free tiles of its deposit, or the free seeps. null if it isn't fussy
    SC.placesFor = function (type) {
        var def = SC.data.buildings[type], m = SC.map();
        if (def.over) return m.nodes.filter(function (n) { return n.type === def.over && SC.wellAt(def.over, n.x, n.y); });
        if (!def.on || !m.ore || !m.kinds[def.on]) return null;
        return Object.keys(m.ore).filter(function (k) { return m.ore[k].kind === def.on; }).map(function (k) { var c = k.split(','); return { x: +c[0], y: +c[1], rich: m.ore[k].rich }; }).filter(function (t) { return !SC.blocked(t.x, t.y); });
    };
    SC.placeProblem = function (type, x, y) {
        var p = SC.playerTile(), def = SC.data.buildings[type], tiles = SC.footprint(type, x, y);
        if (!SC.data.buildableOn(type, S.map)) return 'Can\'t be built here';
        // On Earth, machines stay inside the launch site's fence
        var site = SC.map().site, keep = SC.map().keep;
        if (site && !tiles.every(function (t) { return t.x >= site[0] && t.x <= site[2] && t.y >= site[1] && t.y <= site[3]; })) return SC.OFF_SITE;
        // ...and on the other worlds, out of whatever the plan says to keep clear of (the city)
        if (keep && tiles.some(function (t) { return keep.some(function (k) { return t.x >= k[0] && t.x <= k[2] && t.y >= k[1] && t.y <= k[3]; }); })) return SC.map().keepText || 'Not in the middle of town';
        if (def.over && !SC.wellAt(def.over, x, y)) return 'Goes on ' + (SC.data.nodes[def.over].called || 'a ' + def.over);
        var clear = tiles.every(function (t) { var e = SC.entityAt(t.x, t.y);      // (Iris gets out of the way)
            return (def.over || (!SC.blocked(t.x, t.y) && !(e && e.npc && !e.npc.life && !e.npc.cat))) && SC.tileAt(t.x, t.y) !== 2 && !(p.x === t.x && p.y === t.y); });
        if (!clear) return 'Needs open ground';
        // Deposits: machines that dig stand on their own kind, and everything else keeps off
        var ore = SC.map().ore, on = ore && SC.map().kinds[def.on] && def.on;
        if (ore) {
            var under = tiles.map(function (t) { return ore[t.x + ',' + t.y]; });
            if (on && !under.every(function (o) { return o && o.kind === on; })) return 'Goes on ' + SC.depositOf(on, S.map).name;
            var other = !on && under.filter(Boolean)[0]; if (other) return 'Keep this for ' + SC.depositOf(other.kind, S.map).keep;
        }
        if (def.placeNear) {
            var m = SC.map();
            var near = tiles.some(function (t) {
                return m.nodes.some(function (n) { return n.type === def.placeNear && Math.abs(n.x - t.x) <= 1 && Math.abs(n.y - t.y) <= 1; });
            });
            if (!near) return 'Must be next to ' + ({ vent: 'a methane vent' }[def.placeNear] || 'a ' + def.placeNear);
        }
        return null;
    };
    SC.canPlace = function (type, x, y) { return !SC.placeProblem(type, x, y); };

    SC.placeBuilding = function (type, x, y) {
        var def = SC.data.buildings[type];
        var problem = SC.placeProblem(type, x, y);
        if (problem) { if (def.placeNear || def.on || def.over || problem === SC.OFF_SITE || SC.map().keep) SC.toast(problem); return false; }
        var mult = SC.buildCostMult(type);
        if (!SC.canAfford(def.cost, mult)) return false;
        SC.spend(def.cost, mult);
        S.buildings[S.map].push({ type: type, x: x, y: y, acc: 0, tier: 0 });
        if (def.over) SC.clearUnderBuildings();
        SC.addXp(5);
        rt.floaters.push({ x: (x + 0.5) * TILE, y: y * TILE, text: def.name + ' built', t: 0, color: '#ffd27a' });
        if (def.unique) S.unlocked.splice(S.unlocked.indexOf(type), 1);
        SC.ui.dirtyBuild = true;
        SC.checkQuest();
        return true;
    };
}(SC));
