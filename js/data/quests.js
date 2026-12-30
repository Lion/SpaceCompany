/*
 * The quest chain, in order.
 *   title / obj():   shown in the quest tracker
 *   progress():      0..1 for the tracker bar (optional)
 *   done():          true when the quest is complete
 *   complete():      runs once on completion (unlocks, dialogue)
 *   hint:            what Foreman Iris (or whoever you talk to) says during this quest
 */
(function (SC) {
    'use strict';

    var FOREMAN = 'Foreman Iris';
    SC.data.FOREMAN = FOREMAN;

    function have(r) { return SC.have(r); }
    function upTo(r, n) { return Math.min(n, Math.floor(have(r))); }
    function researched(id) { return SC.researched(id); }
    function count(type) { return SC.buildingCount(type); }
    function met(id) { return !!SC.S.flags['met_' + id]; }
    function visited(id) { return !!SC.S.flags['visited_' + id]; }
    // Build a checklist objective: [[label, done], ...]
    function steps(list) {
        return list.map(function (s) { return (s[1] ? '✓ ' : '• ') + s[0]; }).join('<br>');
    }
    function stepsDone(list) { return list.filter(function (s) { return s[1]; }).length / list.length; }

    var Q = [
        {
            title: 'Report to the Foreman',
            obj: function () { return SC.S.flags.farming ? 'Grow turnips, in the patch behind the sign. Iris is in front of it, if you change your mind.' : 'Walk over to Foreman Iris and talk to her (E, or tap her).'; },
            done: function () { return !!SC.S.flags.talked; }
        },
        {
            title: 'First haul',
            obj: function () { return 'Bring in 5 Metal from the ore bank and 5 Wood from the trees. ' + upTo('metal', 5) + '/5 Metal, ' + upTo('wood', 5) + '/5 Wood.'; },
            progress: function () { return (Math.min(5, have('metal')) + Math.min(5, have('wood'))) / 10; },
            done: function () { return have('metal') >= 5 && have('wood') >= 5; },
            hint: 'The ore bank\'s the bare red ground just north of the yard: those boulders give Metal. Trees give Wood. Walk up and press E, or just tap. The rocks don\'t fight back. I checked.',
            complete: function () {
                var box = SC.kept('book').got ? [] : SC.data.farm.box; SC.giveBox();
                SC.begin('drill', ['Lovely haul. Only another nine million to go and we\'ll have a rocket.', { ask: [['That\'s the spirit!', ['I was being sarcastic. It\'s how I cope.']], ['My arms hurt.', ['That\'s the rocketry leaving the body.']], ['Is there an easier way?', ['Funny you should say that.']]] }, 'I\'ve drawn up plans for a Miner. It digs, so you can stand next to it with your hands on your hips.'], ['All it wants is a drill bit. Bram makes them, at the forge, up at the top of the village. It\'s a nice walk.'].concat(box));
            }
        },
        {
            title: 'Automate it',
            list: function () { return [['Ask Bram for a drill bit, at the forge at the top of Hartley', SC.errandDone('drill')], ['Place a Miner on the ore bank (B)', count('miner') > 0]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return count('miner') > 0; },
            hint: 'Bram\'s forge is at the top of the village: back up the road, over the bridge, keep going. Then open the Build menu, pick the Miner, and put it on the ore bank. It lights up. The gold bits are the good bits: a Miner there digs faster and looks smug about it.',
            complete: function () {
                SC.unlock('lumber');
                SC.say(FOREMAN, ['Look at it go! Never complains, never asks for a day off. Reminds me of us, before Monday.', 'Now: there\'s a hollow full of crystals at the far end of the site, out east. Gems. Bring back 10 and I\'ll have more designs for you.']);
            }
        },
        {
            title: 'Something shiny',
            obj: function () { return 'Find the crystal hollow at the east end of the launch site and collect 10 Gems. ' + upTo('gem', 10) + '/10.'; },
            progress: function () { return Math.min(10, have('gem')) / 10; },
            done: function () { return have('gem') >= 10; },
            hint: 'The crystal hollow\'s out east. Follow the track to the end, then up. If your feet get wet, that\'s the sea.',
            complete: function () {
                SC.unlock('gemdrill');
                SC.begin('class3', ['Gems! Real ones! I was half expecting fly-tipping.', 'With these we can build a Lab. I\'ve always wanted a lab. There\'s a coat.', { me: 'Do you know any science?' }, 'I know which bits not to lick.'], ['Mrs. Okafor has a whole class of scientists, up at the school. She might lend us some. Ask nicely. She\'ll know if you don\'t.']);
            }
        },
        {
            title: 'Think bigger',
            list: function () { return [['Ask Mrs. Okafor for some scientists, at Hartley Primary', SC.errandDone('class3')]].concat(SC.S.flags.asked_class3 && !SC.errandDone('class3') ? [['Bring Class 3 something that moves', false]] : [], [['Build a Lab', count('lab') > 0]]); },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return count('lab') > 0; },
            hint: 'A Lab needs Metal, Wood and Gems. Your machines will get you there. Meanwhile, try looking busy. I know you can; I sat next to you.',
            complete: function () {
                SC.begin('shelves', ['The Lab\'s up! It gathers Science all on its own. I don\'t know where from. I\'ve decided not to ask.', 'Small snag. We can only hold 50 of anything. After that it all just... stops, and looks at us.', 'Go inside the Lab and research Storage first.'], ['Then it\'ll want shelves. Mo sells shelves, down on the Strand. Mo sells everything. It\'s more a question of what\'s on top of it.']);
            }
        },
        {
            title: 'Room to grow',
            list: function () {
                return [['Research Storage at the Lab', researched('storage')], ['Buy some shelving from Mo, on the Strand', SC.errandDone('shelves')], ['Build a Warehouse', count('warehouse') > 0], ['Raise a storage limit at the Warehouse', !!SC.S.flags.storageUpgraded]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'A storage upgrade costs a full store of that resource. Yes, you fill the box to get a bigger box. I don\'t make the rules. Well, I do. I like that one.',
            complete: function () {
                SC.say(FOREMAN, ['Shelves! Oh, I do love a shelf.', 'Next, power. Research Basic Energy: we burn Wood into Charcoal, then burn the Charcoal into Energy.', { me: 'So we burn it twice?' }, 'It didn\'t look sorry enough the first time.']);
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
            hint: 'Woodburners need a steady supply of Wood, and Engines need Charcoal. Keep your Lumber Mills busy, and the trees in the dark.',
            complete: function () {
                SC.say(FOREMAN, ['We have power! I plugged the kettle in. That\'s the space programme properly under way, that is.', 'You know that black sludge at the south end, by the sea? I put it down as \'mud, angry\'. It might be oil.', 'Research Oil Processing and we\'ll find out what it\'s good for.']);
            }
        },
        {
            title: 'Black gold',
            list: function () {
                return [['Research Oil Processing', researched('oil')], ['Build a Small Pump on an oil seep', count('pump') > 0], ['Store 10 Oil', have('oil') >= 10]];
            },
            obj: function () { return steps(this.list()) + (researched('oil') ? '<br>' + upTo('oil', 10) + '/10 Oil' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The oil seeps are the black puddles at the south end of the launch site. One pump goes on top of each. The big ones gush. Don\'t paddle.',
            complete: function () {
                SC.say(FOREMAN, ['It IS oil! I owe that puddle an apology.', 'Now we can make proper machines. Research Resource Machines, then open any of your machines and upgrade it.']);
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
            hint: 'Upgraded machines need power. Build more Charcoal Engines, or research Solar Panels, so the grid keeps up. If the kettle goes slow, that\'s a warning.',
            complete: function () {
                SC.begin('permit', ['Look at that thing. It\'s magnificent. It\'s also about four decibels over what I told the council.', 'I had a letter. Mr. Pemberton, Planning. He\'d like to know if this is \'a farm\'.', { ask: [['Tell him yes.', ['I said we\'re growing holes. He\'s gone away to check.']], ['Tell him we\'re going to space.', ['I did. He sent me Form 12: \'Application to Leave the Parish, Vertically\'.']]] }, 'While he\'s reading, let\'s build something he\'ll really hate. Research Rocketry, then build a Launch Pad.'], ['You\'ll have to take him the form, mind. He\'s at Hartley Hall, by the fountain. It\'s nineteen pages. I\'ve sharpened you a pencil.']);
            }
        },
        {
            title: 'Ready for launch',
            list: function () { return [['Research Rocketry', researched('rocketry')], ['Take Form 12 to Mr. Pemberton, at Hartley Hall', SC.errandDone('permit')], ['Build a Launch Pad', count('pad') > 0]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Rocketry\'s expensive. More Labs, or Better Labs, will speed it up. And the pad needs a 3 by 3 space. Don\'t put it next to the washing.',
            complete: function () {
                SC.say(FOREMAN, ['A Launch Pad! I stood in the middle and went \'five, four, three\'. Nothing happened, but I felt it.', 'It turns out rockets don\'t run on enthusiasm. I checked the manual. Chapter one. It\'s quite firm about it.', 'Build a Chemical Plant, to turn Oil and Charcoal into Rocket Fuel. We need 20.']);
            }
        },
        {
            title: 'Rocket fuel',
            list: function () { return [['Build a Chemical Plant', count('chemplant') > 0], ['Store 20 Rocket Fuel', have('fuel') >= 20]]; },
            obj: function () { return steps(this.list()) + (count('chemplant') ? '<br>' + upTo('fuel', 20) + '/20 Rocket Fuel' : ''); },
            progress: function () { return stepsDone(this.list()) * 0.5 + Math.min(1, have('fuel') / 20) * 0.5; },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Chemical Plant needs Oil, Charcoal and power, all at once. Open it to see what it\'s sulking about.',
            complete: function () {
                SC.say(FOREMAN, ['That\'s enough fuel. I\'ve put it well away from the kettle.', 'Last step: assemble the rocket at the pad, then launch.', { me: 'Is it safe?' }, 'I\'ve been round it with a clipboard.', { me: 'And?' }, 'It\'s a very good clipboard.']);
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
            hint: 'If the rocket needs more Metal than we can store, raise the limit at the Warehouse. If it needs more courage, there\'s half a packet of digestives in my desk.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['...hello? Hello? You have to press the... no, that\'s the kettle.', 'You made it! You\'re on the MOON! I\'m not crying, I\'ve got a rocket in my eye.', { ask: [['One small step...', ['Taken. Think of your own.']], ['It\'s very grey.', ['You worked in that office for six years. You\'ll be fine.']], ['I can see your house from here.', ['Is the back door shut? Can you see if it\'s shut?']]] }, 'Have a look round for Lunarite. The whole place is made of it. Bring back 10.']);
            }
        },
        {
            title: 'One small step',
            obj: function () { return 'Mine 10 Lunarite on the Moon. ' + upTo('lunarite', 10) + '/10.'; },
            progress: function () { return Math.min(10, have('lunarite')) / 10; },
            done: function () { return have('lunarite') >= 10; },
            hint: 'Lunarite is the pale blue crystal all over the Moon. The grey stuff is just the Moon.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Ten Lunarite! I\'ve put one on the mantelpiece. It hums. We\'ve agreed not to mention it.', 'Now, there should be an old survey robot up there, near where you landed. It was sent up 41 years ago. For a fortnight.', { me: 'Did nobody go back for it?' }, 'I think everybody thought somebody else had. Go and say hello. Take a card.']);
            }
        },
        {
            title: 'Moonbase',
            list: function () { return SC.postingSteps(); },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return SC.postingOver(); },
            hint: 'L-7 is the robot near the lander. Be nice. It\'s been a long fortnight. And read its orders. Somebody must have.',
            complete: function () {
                SC.S.flags.moonbase = true;
                SC.say('Radio: ' + FOREMAN, ['A base on the Moon! Machines keep working wherever you are, so it\'ll dig while you\'re away. Unlike some people. Dave.', 'There\'s a new idea in the Lab: Venus Exploration. It needs Lunarite, so keep that Excavator busy.', 'The rocket\'s waiting at the pad back home, or at the lander. Mind the step. There isn\'t one.']);
            }
        },
        {
            title: 'Under the clouds',
            list: function () { return [['Research Venus Exploration at the Lab', researched('venus')], ['Fly to Venus', visited('venus')]]; },
            obj: function () { return steps(this.list()) + (researched('venus') ? '<br>The flight burns ' + SC.data.maps.venus.travel.fuel + ' Rocket Fuel.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Venus is a longer flight: 40 Rocket Fuel. You can launch from the pad, or from the lander on the Moon. Go to the toilet first.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Venus! It\'s hot enough down there to melt lead, and it rains acid.', { me: 'So why are we here?' }, 'It was that or Slough. Don\'t touch anything.', 'Our scientist, Dr. Vega, has set up camp near the landing site. Go and find her. She\'ll be the one who\'s still alive.']);
            }
        },
        {
            title: 'Something in the air',
            list: function () {
                return [['Talk to Dr. Vega on Venus', met('vega')], ['Build a Methane Pump next to a vent', count('methanepump') > 0], ['Store 20 Methane', have('methane') >= 20]];
            },
            obj: function () { return steps(this.list()) + (met('vega') ? '<br>' + upTo('methane', 20) + '/20 Methane' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The yellow vents bubble Methane. You can collect it by hand, and pumps go right next to a vent. That smell is the vent. It is ALWAYS the vent.',
            complete: function () {
                SC.unlock('methanestation');
                SC.say('Radio: ' + FOREMAN, ['Methane! It burns beautifully. I\'ve lost an eyebrow finding out how beautifully.', 'I\'ve worked out a Methane Power Station: six times the Energy of a Charcoal Engine, and only twice the smell.', 'Build one anywhere you like. Upwind.']);
            }
        },
        {
            title: 'Full power',
            obj: function () { return 'Build a Methane Power Station (on any world).'; },
            done: function () { return count('methanestation') > 0; },
            hint: 'Power Stations burn Methane steadily, so make sure your pumps keep up.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['That\'s a LOT of power. I can run the kettle, the toaster AND a rocket factory.', 'Next stop: Mars. Research Mars Exploration at the Lab. It\'s a 60 Rocket Fuel flight, so raise your fuel storage at the Warehouse first.']);
            }
        },
        {
            title: 'The red planet',
            list: function () { return [['Research Mars Exploration at the Lab', researched('mars')], ['Fly to Mars', visited('mars')]]; },
            obj: function () { return steps(this.list()) + (researched('mars') ? '<br>The flight burns ' + SC.data.maps.mars.travel.fuel + ' Rocket Fuel.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Rocket Fuel only stores 50 to start with. Raise the limit at the Warehouse so you can carry 60. I did mention it. I\'ve got it written down that I mentioned it.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Mars! There\'s already a colony there, run by a Commander Mara. She sounds... organised.', { me: 'How organised?' }, 'She sent me an agenda for you saying hello.']);
            }
        },
        {
            title: 'Red dust',
            list: function () {
                return [['Talk to Commander Mara on Mars', met('mara')], ['Build a Titanium Drill', count('tidrill') > 0], ['Build a Silicon Extractor', count('smelter') > 0],
                    ['Store 20 Titanium', have('titanium') >= 20], ['Store 20 Silicon', have('silicon') >= 20]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Titanium\'s in the purple rocks to the west of Mars, Silicon\'s in the red crystals to the east. Drills and Extractors will do it for you.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Titanium AND Silicon! We can stop building spacecraft out of what I would call \'shed\'.', 'Two new ideas in the Lab: Space Machines, to upgrade everything out there, and Asteroid Mining. The Belt is full of Gold and Silver.', 'Mr. Pemberton\'s written again. He asks if Mars is inside the fence. I\'ve said it depends on the fence.']);
            }
        },
        {
            title: 'Rocks in space',
            list: function () { return [['Research Asteroid Mining at the Lab', researched('asteroids')], ['Fly to the Asteroid Belt', visited('belt')]]; },
            obj: function () { return steps(this.list()) + (researched('asteroids') ? '<br>The flight burns ' + SC.data.maps.belt.travel.fuel + ' Rocket Fuel.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Belt\'s a long way out: 80 Rocket Fuel. More Chemical Plants would speed it up, if you can keep them fed.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['You\'re in the Belt! I\'ve been reading out the distance to people in the shop. They\'ve started avoiding me.', 'There\'s an old prospector out there called Sol. Nobody knows those rocks better. Nobody else has met them.']);
            }
        },
        {
            title: 'Prospecting',
            list: function () {
                return [['Talk to Prospector Sol', met('sol')], ['Build an Asteroid Miner', count('astminer') > 0], ['Store 20 Gold', have('gold') >= 20], ['Store 20 Silver', have('silver') >= 20]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Gold and Silver are on the asteroids east of the landing site. Walk across the rocks. Don\'t look down. There isn\'t one, but don\'t.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['GOLD! Actual gold! I bit it. I now have a dentist\'s appointment.', 'Jupiter, Saturn and beyond are too far for our rocket. It\'s a good rocket, but I did find it whistling.', 'We need a proper ship: The Wanderer. Build it at the Launch Pad back on Earth. It needs a bit of everything.']);
            }
        },
        {
            title: 'The Wanderer',
            obj: function () { return 'Build The Wanderer at the Launch Pad on Earth (' + SC.util.costText(SC.data.projects.wanderer.cost) + ').'; },
            done: function () { return !!SC.S.flags.wanderer; },
            hint: 'That\'s more Rocket Fuel than we can store: raise the limit at the Warehouse first.',
            complete: function () {
                SC.say(FOREMAN, ['Look at her. The Wanderer.', { me: 'She\'s beautiful.' }, 'She\'s got a cup holder. I didn\'t tell you, so that I could watch your face.', 'Jupiter\'s next. Research the Jupiter Expedition at the Lab. And Fuel Refining: she gets through Rocket Fuel like Big Tom through a pasty.']);
            }
        },

        /* ---------- The outer solar system ---------- */
        {
            title: 'King of the planets',
            list: function () { return [['Research the Jupiter Expedition', researched('jupiter')], ['Fly to Europa', visited('europa')]]; },
            obj: function () { return steps(this.list()) + (researched('jupiter') ? '<br>The flight burns ' + SC.util.costText(SC.travelCost('europa')) + '.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Europa is 100 Rocket Fuel away. Fuel Refining turns Chemical Plants into Fuel Refineries, which are much faster.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Europa! Look up! That\'s Jupiter! It\'s ENORMOUS!', { ask: [['It\'s looking at me.', ['That\'s a storm. It\'s three hundred years old and it\'s bigger than Earth. Don\'t make eye contact.']], ['I\'ve seen bigger.', ['You have NOT seen bigger. There ISN\'T bigger. That\'s the whole point of it.']]] }, 'There\'s a diver living out there, if you can believe it. Juno. Go and find her.']);
            }
        },
        {
            title: 'Thin ice',
            list: function () {
                return [['Talk to Diver Juno', met('juno')], ['Build an Ice Drill', count('icedrill') > 0], ['Build a Gas Skimmer', count('skimmer') > 0],
                    ['Store 40 Ice', have('ice') >= 40], ['Store 40 Hydrogen', have('hydrogen') >= 40]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Ice is in the pale blue crystals. Hydrogen only comes from Gas Skimmers.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Ice and Hydrogen. We\'ve got the whole solar system working for us, and I still can\'t get a man to look at the boiler.', 'Here\'s a thought. Research Wonders at the Lab. Something to show for it all. Something huge, shiny and completely unnecessary.']);
            }
        },
        {
            title: 'A wonder of the world',
            list: function () { return [['Research Wonders', researched('wonders')], ['Build the Precious Wonder on Earth', count('preciousWonder') > 0]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Wonders are built back home in the valley, and need a big 4 by 3 space. Gems, Gold and Silver come in faster once it\'s up.',
            complete: function () {
                SC.say(FOREMAN, ['Now THAT is a monument. You can see it from orbit. You can see it from Truro. People in Truro have complained.', 'Saturn next. Research the Saturn Expedition. The flight burns Hydrogen as well as Rocket Fuel.']);
            }
        },
        {
            title: 'Lord of the rings',
            list: function () { return [['Research the Saturn Expedition', researched('saturn')], ['Fly to Titan', visited('titan')]]; },
            obj: function () { return steps(this.list()) + (researched('saturn') ? '<br>The flight burns ' + SC.util.costText(SC.travelCost('titan')) + '.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Titan needs Hydrogen as well as Rocket Fuel. Keep your Gas Skimmers busy.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Titan. Thick orange fog, and rocks falling out of the sky.', { me: 'It\'s horrible.' }, 'The brochure said \'atmospheric\'.', 'Professor Hale has been studying those rocks for years. She\'s by the landing site. She\'ll be the one looking up and stepping left.']);
            }
        },
        {
            title: 'Fallen stars',
            list: function () {
                return [['Talk to Professor Hale', met('hale')], ['Build a Helium Collector', count('heliumcollector') > 0], ['Build a Meteorite Crusher', count('crusher') > 0],
                    ['Store 40 Helium', have('helium') >= 40], ['Store 30 Meteorite', have('meteorite') >= 30]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The purple rocks scattered around Titan are Meteorite. The Crusher needs power, and a bit of room.',
            complete: function () {
                SC.unlock('techWonder'); SC.unlock('energyWonder');
                SC.say('Radio: ' + FOREMAN, ['Meteorite! Hale says there\'s nothing like it anywhere else. She said it for an hour and ten minutes.', 'With Helium and Meteorite I can draw up two more Wonders: one for Science, one for Energy. They\'re in the Build menu back home.', 'I tried the Helium. I had to ring the council in a very silly voice.']);
            }
        },
        {
            title: 'Wonders of the system',
            list: function () { return [['Build the Tech Wonder on Earth', count('techWonder') > 0], ['Build the Energetic Wonder on Earth', count('energyWonder') > 0]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Each Wonder takes a big 4 by 3 space in the valley. You might need to raise some storage limits first.',
            complete: function () {
                SC.say(FOREMAN, ['Three Wonders! There\'s a coach party. There\'s a man selling tea towels with me on them. I look furious.', 'One place left in our solar system: the Sol Center, an old station right next to the Sun. Research it at the Lab, and pack a hat.']);
            }
        },
        {
            title: 'Into the Sun',
            list: function () { return [['Research the Sol Center', researched('sol')], ['Fly to the Sol Center', visited('sol')]]; },
            obj: function () { return steps(this.list()) + (researched('sol') ? '<br>The flight burns ' + SC.util.costText(SC.travelCost('sol')) + '.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Sol Center needs Rocket Fuel, Hydrogen and Helium for the trip. And factor fifty thousand.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['...sssshhk... full of static... the Sun is RIGHT THERE!', { me: 'I had noticed.' }, 'Don\'t look straight at it! ...You\'re looking at it, aren\'t you.', 'Somebody\'s still on that station. Go and say hello.']);
            }
        },
        {
            title: 'Bottled sunlight',
            list: function () { return [['Talk to Keeper Helios', met('helios')], ['Build a Plasma Heater', count('heater') > 0], ['Store 20 Plasma', have('plasma') >= 20]]; },
            obj: function () { return steps(this.list()) + (met('helios') ? '<br>' + upTo('plasma', 20) + '/20 Plasma' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Plasma Heaters need Hydrogen and a lot of power. Methane Power Stations work here too. You can also gather Plasma from the flares on the deck.',
            complete: function () {
                SC.say('Keeper Helios', ['Plasma. You learn quickly. I burned my hand on it for the first two hundred years.', 'Now: the Dyson Assembly. Each segment we add wraps a little more of the Sun.', { me: 'Won\'t the Sun mind?' }, 'It has never said anything. I have asked.', 'Ten segments make a ring. Twenty-five make a sphere. Build the Assembly on the deck.'], null, 'keeper');
            }
        },
        {
            title: 'Ring of fire',
            list: function () {
                var b = SC.dyson();
                return [['Build the Dyson Assembly', !!b], ['Add 10 Dyson segments', !!b && (b.segments || 0) >= 10]];
            },
            obj: function () { var b = SC.dyson(); return steps(this.list()) + (b ? '<br>' + Math.min(10, b.segments || 0) + '/10 segments' : ''); },
            progress: function () { var b = SC.dyson(); return b ? Math.min(1, (b.segments || 0) / 10) * 0.8 + 0.2 : 0; },
            done: function () { var b = SC.dyson(); return !!b && (b.segments || 0) >= 10; },
            hint: 'Open the Dyson Assembly to add segments. Each one needs Titanium, Silicon, Gold, Ice and Plasma.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['The Dyson Ring is online. The needle on the grid\'s gone right round and come back to the start. I\'ve drawn a second circle on it.', 'Helios says a full sphere would light up the whole company. That\'s twenty-five segments. No pressure. Well: quite a lot of pressure. It\'s the Sun.']);
            }
        },
        {
            title: 'Dyson Sphere',
            obj: function () { var b = SC.dyson(); return 'Add segments at the Dyson Assembly until the sphere is complete. ' + Math.min(25, (b && b.segments) || 0) + '/25 segments.'; },
            progress: function () { var b = SC.dyson(); return Math.min(1, ((b && b.segments) || 0) / 25); },
            done: function () { var b = SC.dyson(); return !!b && (b.segments || 0) >= 25; },
            hint: 'Upgraded machines (Deep Space Machines at the Lab) will keep up with the segments much better.',
            complete: function () {
                SC.S.flags.dysonSphere = true;
                SC.say(FOREMAN, ['We\'ve wrapped the Sun.', { me: 'We\'ve wrapped the Sun.' }, 'Mr. Pemberton\'s been on the phone. It\'s gone dark in his conservatory.', 'There\'s nowhere left to go in this solar system. Next stop: the stars. Rocket Fuel won\'t get us there. Research Antimatter at the Lab, and for heaven\'s sake don\'t put it next to the matter.']);
            }
        },

        /* ---------- Interstellar ---------- */
        {
            title: 'Beyond the Sun',
            list: function () { return [['Research Antimatter', researched('antimatter')], ['Build an Antimatter Drive at the Sol Center', count('amdrive') > 0], ['Store 20 Antimatter', have('antimatter') >= 20]]; },
            obj: function () { return steps(this.list()) + (count('amdrive') ? '<br>' + upTo('antimatter', 20) + '/20 Antimatter' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Antimatter Drives need Plasma, Ice and a huge amount of power. The Dyson Sphere can cover it.',
            complete: function () {
                SC.say('Keeper Helios', ['Antimatter. The builders of this station dreamed of it. Then one of them sneezed.', 'There is one more set of plans they left behind: the Star Forge. Research it, and we will build a ship for the stars.'], null, 'keeper');
            }
        },
        {
            title: 'The Star Forge',
            list: function () { return [['Research the Star Forge', researched('starForge')], ['Build the Star Forge at the Sol Center', count('starforge') > 0]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Star Forge needs a 4 by 3 space on the deck.',
            complete: function () {
                SC.say('Keeper Helios', ['The forge is lit. Feel that heat. No, from over there. FURTHER over there.', 'Open it to build the ship: a Hull, Shields, an Antimatter Engine and Star Charts.'], null, 'keeper');
            }
        },
        {
            title: 'A ship for the stars',
            list: function () {
                return SC.data.projects.starship.map(function (p) { return ['Forge the ' + p.name, !!(SC.S.forge || {})[p.id]]; });
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Each part is forged at the Star Forge. Some cost more than you can store, so check the Warehouse.',
            complete: function () {
                SC.S.flags.starship = true;
                SC.say(FOREMAN, ['She\'s finished. A starship. Built by two people who couldn\'t fix a printer.', { me: 'I fixed the printer.' }, 'You HIT the printer.', 'The nearest star is Alpha Centauri. Research the course at the Lab. The flight burns Antimatter. Two cup holders, this time.']);
            }
        },
        {
            title: 'The nearest star',
            list: function () { return [['Research Alpha Centauri', researched('proxima')], ['Fly to Proxima b', visited('proxima')]]; },
            obj: function () { return steps(this.list()) + (researched('proxima') ? '<br>The flight burns ' + SC.util.costText(SC.travelCost('proxima')) + '.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Interstellar flights burn Antimatter. Keep the Drives running.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['...lo? Hello? The signal should take four years, but the Keeper\'s done something clever with a coat hanger.', 'Somebody\'s waving at you. Somebody GREEN. Go and say hello. Politely! You\'re representing everybody! Stand up straight!']);
            }
        },
        {
            title: 'First contact',
            list: function () {
                return [['Talk to Envoy Ooli', met('ooli')], ['Build an Exotic Extractor', count('extractor') > 0], ['Store 20 Exotic Matter', have('exotic') >= 20]];
            },
            obj: function () { return steps(this.list()) + (met('ooli') ? '<br>' + upTo('exotic', 20) + '/20 Exotic Matter' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The glowing green stones are Exotic Matter. Extractors need power, even out here.',
            complete: function () {
                SC.say('Envoy Ooli', ['You learn our ways quickly! You only bowed to the wrong end of me twice!', 'Now raise your Beacon, and Alpha Centauri will know your name. What IS your name? Nobody has said it. It is getting awkward.'], null, 'envoy');
            }
        },
        {
            title: 'Staking a claim',
            obj: function () { return 'Build the Alpha Centauri Beacon on Proxima b.'; },
            done: function () { return count('beaconProxima') > 0; },
            hint: 'Each Beacon boosts production everywhere, like a Wonder.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Our first star system! Titanium and Silicon are pouring in. I\'ve had to buy another shelf.', 'Barnard\'s Star is next. Research it at the Lab.', 'And Antimatter Containment, if you want those Drives to keep up. I\'ve been using a biscuit tin. We\'ve been very lucky.']);
            }
        },
        {
            title: 'The dim star',
            list: function () {
                return [['Research Barnard\'s Star', researched('barnard')], ['Fly to Barnard\'s World', visited('barnard')], ['Talk to whoever is out there', met('watcher')], ['Build Barnard\'s Beacon', count('beaconBarnard') > 0]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Barnard\'s World is cold and quiet. Look for someone near the landing site. They might be a bit see-through.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Two stars claimed! Plasma and Antimatter are coming in faster than ever.', { me: 'There were ghosts, Iris.' }, 'Were they nice?', { me: '...They were, actually.' }, 'Well then. One more nearby: Sirius, the brightest star in our sky. Research the course.']);
            }
        },
        {
            title: 'The brightest star',
            list: function () {
                return [['Research Sirius', researched('sirius')], ['Fly to Sirius Prime', visited('sirius')], ['Talk to Ember', met('ember')], ['Build the Sirius Beacon', count('beaconSirius') > 0]];
            },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Sirius is the furthest yet: 100 Antimatter. Bring sunglasses. Bring two pairs. There are two suns.',
            complete: function () {
                SC.unlock('stargate');
                SC.say('Radio: ' + FOREMAN, ['Three stars. THREE! I\'ve had to get another map. This one\'s got a \'you are here\' and it\'s a DOT.', 'Ember\'s sent us something. Plans for a Stargate: a ring that folds space. Helios says it has to be built at the Sol Center.', 'It needs a mountain of Exotic Matter. I\'ve asked if it could be a hill. It\'s a mountain.']);
            }
        },
        {
            title: 'The Stargate',
            obj: function () { return 'Build the Stargate at the Sol Center (' + SC.util.costText(SC.data.buildings.stargate.cost) + ').'; },
            done: function () { return count('stargate') > 0; },
            hint: 'That\'s more than we can store of almost everything. Raise the limits at the Warehouse first. I\'ve ordered more shelves.',
            complete: function () {
                SC.S.flags.stargate = true;
                SC.say('Keeper Helios', ['It\'s open. I can see other stars. Thousands of them. And a car park.', 'The galaxy is waiting, traveller. Fly through from any rocket. Keep left.'], null, 'keeper');
            }
        },

        /* ---------- The galaxy ---------- */
        {
            title: 'Through the Stargate',
            list: function () { return [['Fly to the Galactic Hub', visited('hub')], ['Talk to Gatekeeper Nyx', met('nyx')]]; },
            obj: function () { return steps(this.list()) + '<br>The trip burns ' + SC.util.costText(SC.travelCost('hub')) + '.'; },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Galactic Hub is on every rocket\'s flight list now. Between "Home" and "Oh no".'
        },
        {
            title: 'Galactic politics',
            obj: function () { return 'Become Friendly with two factions by paying tribute to their envoys at the Hub. ' + Math.min(2, SC.countStanding(1)) + '/2.'; },
            progress: function () { return Math.min(1, SC.countStanding(1) / 2); },
            done: function () { return SC.countStanding(1) >= 2; },
            hint: 'Each envoy wants different things. Pick the factions whose rewards you like best, and nod at the rest.',
            complete: function () {
                SC.say('Gatekeeper Nyx', ['The factions are talking about you. Mostly they are asking who you are, but it is a start.', 'Become an ally of three of them and the Overlord will agree to see you. The Overlord does not do walk-ins.'], null, 'nyx');
            }
        },
        {
            title: 'Alliances',
            obj: function () { return 'Become Allied with three factions. ' + Math.min(3, SC.countStanding(2)) + '/3.'; },
            progress: function () { return Math.min(1, SC.countStanding(2) / 3); },
            done: function () { return SC.countStanding(2) >= 3; },
            hint: 'Allied takes plenty of tribute. Their Friendly rewards will help you pay for the rest.',
            complete: function () {
                SC.S.flags.allied3 = true;
                SC.say('Gatekeeper Nyx', ['Three alliances. The Overlord has noticed. The Overlord has sat UP.', 'The way to the Galactic Core is open. Nobody comes back from there unchanged. One came back as a lamp.'], null, 'nyx');
            }
        },
        {
            title: 'The Overlord',
            list: function () { return [['Fly to the Galactic Core', visited('core')], ['Face the Overlord', met('overlord')]]; },
            obj: function () { return steps(this.list()) + (SC.S.flags.allied3 ? '<br>The trip burns ' + SC.util.costText(SC.travelCost('core')) + '.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Galactic Core is the furthest anyone has ever been. Text me when you get there.',
            complete: function () {
                SC.say(FOREMAN, ['You actually met the Overlord. From one field to the centre of the galaxy.', { me: 'It was of no commercial value, you know. The field.' }, 'I\'m having that put on a mug.', 'Whatever you decide, it\'s been an honour working with you. Now shut the door, you\'re letting the void in.'], function () { SC.showEnd(); });
            }
        }
    ];

    SC.data.quests = Q;
    // Named positions in the chain, so code can refer to quests without counting
    SC.data.questIndex = { lab: 4, launch: 11, moon: 12, moonbase: 13, venus: 14, mars: 17, belt: 19, wanderer: 21, europa: 22, wonders: 24, titan: 25, sol: 28, dyson: 30, interstellar: 32, starship: 34, proxima: 35, stargate: 40, galaxy: 41, overlord: 44, end: 45 };
}(SC));
