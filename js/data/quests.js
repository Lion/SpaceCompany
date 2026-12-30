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
            obj: function () { return 'Walk over to Foreman Iris and talk to her (E, or tap her).'; },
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
                    'I\'ve drawn up plans for a Miner. Open the Build menu and put one down on open ground. Anywhere inside our fence: the council was very clear about that.']);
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
                    'There are glittering crystals at the far end of the site, out east. Gems. Bring back 10 and I\'ll have more designs for you.']);
            }
        },
        {
            title: 'Something shiny',
            obj: function () { return 'Find the crystals at the east end of the launch site and collect 10 Gems. ' + upTo('gem', 10) + '/10.'; },
            progress: function () { return Math.min(10, have('gem')) / 10; },
            done: function () { return have('gem') >= 10; },
            hint: 'The crystals are out east, past the rocks. Follow the track to the end.',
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
                SC.say(FOREMAN, ['We have power!', 'Remember that black sludge at the south end of the site, by the sea? Research Oil Processing and let\'s see what it\'s good for.']);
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
            hint: 'The oil seeps are the black puddles at the south end of the launch site. Pumps have to sit right next to one.',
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
                SC.say(FOREMAN, ['That\'s enough fuel.', 'Last step: assemble the rocket at the pad, then launch. Nobody from round here has ever been up there.']);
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
                SC.say('Radio: ' + FOREMAN, ['...Hello? Can you hear me? You made it. You\'re standing on the Moon!',
                    'Look around for Lunarite. This whole place is made of it. Bring back 10.']);
            }
        },
        {
            title: 'One small step',
            obj: function () { return 'Mine 10 Lunarite on the Moon. ' + upTo('lunarite', 10) + '/10.'; },
            progress: function () { return Math.min(10, have('lunarite')) / 10; },
            done: function () { return have('lunarite') >= 10; },
            hint: 'Lunarite is the pale blue crystal all over the Moon.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Ten Lunarite. The Space Company isn\'t one field anymore.',
                    'Our old survey robot should still be up there, near where you landed. Go and say hello.']);
            }
        },
        {
            title: 'Moonbase',
            list: function () { return [['Talk to Unit L-7 on the Moon', met('l7')], ['Build a Lunarite Excavator', count('excavator') > 0]]; },
            obj: function () { return steps(this.list()); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'L-7 is the robot standing near the lander.',
            complete: function () {
                SC.S.flags.moonbase = true;
                SC.say('Radio: ' + FOREMAN, ['A base on the Moon! Machines keep working wherever they are, so it\'ll dig while you\'re away.',
                    'There\'s a new idea in the Lab: Venus Exploration. It needs Lunarite, so keep that Excavator busy.',
                    'The rocket\'s waiting at the pad back home, or at the lander. Your choice.']);
            }
        },
        {
            title: 'Under the clouds',
            list: function () { return [['Research Venus Exploration at the Lab', researched('venus')], ['Fly to Venus', visited('venus')]]; },
            obj: function () { return steps(this.list()) + (researched('venus') ? '<br>The flight burns ' + SC.data.maps.venus.travel.fuel + ' Rocket Fuel.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Venus is a longer flight: 40 Rocket Fuel. You can launch from the pad or from the lander on the Moon.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Venus! It\'s hot enough down there to melt lead. Don\'t touch anything.',
                    'Our scientist, Dr. Vega, set up camp right by the landing site. Find her.']);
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
            hint: 'The yellow vents bubble Methane. You can collect it by hand, and pumps have to go right next to a vent.',
            complete: function () {
                SC.unlock('methanestation');
                SC.say('Radio: ' + FOREMAN, ['Methane burns hot. I\'ve worked out a Methane Power Station: six times the Energy of a Charcoal Engine.',
                    'Build one anywhere you like. Earth\'s grid could use it.']);
            }
        },
        {
            title: 'Full power',
            obj: function () { return 'Build a Methane Power Station (on any world).'; },
            done: function () { return count('methanestation') > 0; },
            hint: 'Power Stations burn Methane steadily. Make sure your pumps keep up.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['That\'s a lot of power.', 'Next stop: Mars. Research Mars Exploration at the Lab. It\'s a 60 Rocket Fuel flight, so raise your fuel storage at the Warehouse.']);
            }
        },
        {
            title: 'The red planet',
            list: function () { return [['Research Mars Exploration at the Lab', researched('mars')], ['Fly to Mars', visited('mars')]]; },
            obj: function () { return steps(this.list()) + (researched('mars') ? '<br>The flight burns ' + SC.data.maps.mars.travel.fuel + ' Rocket Fuel.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'Rocket Fuel only stores 50 to start with. Raise the limit at the Warehouse so you can carry 60.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Mars! There\'s a colony there already, run by Commander Mara. She\'ll want to meet you.']);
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
            hint: 'Titanium is in the purple rocks to the west of Mars, Silicon in the red crystals to the east. Drills and Extractors do it for you.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Titanium and Silicon. Now we\'re building real spacecraft.',
                    'Two new ideas in the Lab: Space Machines, to upgrade everything out there, and Asteroid Mining. The Belt is full of Gold and Silver.']);
            }
        },
        {
            title: 'Rocks in space',
            list: function () { return [['Research Asteroid Mining at the Lab', researched('asteroids')], ['Fly to the Asteroid Belt', visited('belt')]]; },
            obj: function () { return steps(this.list()) + (researched('asteroids') ? '<br>The flight burns ' + SC.data.maps.belt.travel.fuel + ' Rocket Fuel.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Belt is a long way out: 80 Rocket Fuel. More Chemical Plants make it faster, if you can keep them fed with Oil and Charcoal.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['You\'re in the Belt! There\'s an old prospector out there called Sol. Nobody knows those rocks better.']);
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
            hint: 'Gold and Silver are on the asteroids east of the landing site. Walk across the rocks.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Gold and Silver! I think we can actually do this.',
                    'Jupiter, Saturn and beyond are too far for our rocket. We need a real ship: The Wanderer.',
                    'Build it at the Launch Pad back on Earth. It needs a bit of everything.']);
            }
        },
        {
            title: 'The Wanderer',
            obj: function () { return 'Build The Wanderer at the Launch Pad on Earth (' + SC.util.costText(SC.data.projects.wanderer.cost) + ').'; },
            done: function () { return !!SC.S.flags.wanderer; },
            hint: 'That\'s more Rocket Fuel than we can store: raise the limit at the Warehouse first.',
            complete: function () {
                SC.say(FOREMAN, ['Look at her. The Wanderer.', 'From one field to the edge of the inner solar system.',
                    'Jupiter is next. Research the Jupiter Expedition at the Lab. And Fuel Refining: she drinks Rocket Fuel by the barrel.']);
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
                SC.say('Radio: ' + FOREMAN, ['Europa! Look up! That\'s Jupiter. It\'s enormous.',
                    'There\'s a diver living out there, if you can believe it. Juno. Go and find her.']);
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
                SC.say('Radio: ' + FOREMAN, ['Ice and Hydrogen. We\'ve got the whole solar system working for us now.',
                    'Here\'s a thought. Research Wonders at the Lab. Something to show for all this. Something huge.']);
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
                SC.say(FOREMAN, ['Now that\'s a monument. People will see it from orbit.',
                    'Saturn next. Research the Saturn Expedition. The flight burns Hydrogen as well as Rocket Fuel.']);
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
                SC.say('Radio: ' + FOREMAN, ['Titan. Thick orange air, and rocks falling from the sky. Lovely.',
                    'Professor Hale has been studying those rocks for years. She\'s by the landing site.']);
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
            hint: 'The purple rocks scattered around Titan are Meteorite. The Crusher needs power.',
            complete: function () {
                SC.unlock('techWonder'); SC.unlock('energyWonder');
                SC.say('Radio: ' + FOREMAN, ['Meteorite! Hale says there\'s nothing like it anywhere else.',
                    'With Helium and Meteorite I can draw up two more Wonders: one for Science, one for Energy. Check the build menu back home.']);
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
                SC.say(FOREMAN, ['Three Wonders. The valley looks like a capital city now.',
                    'One place left in our solar system: the Sol Center, an old station right next to the Sun. Research it at the Lab.']);
            }
        },
        {
            title: 'Into the Sun',
            list: function () { return [['Research the Sol Center', researched('sol')], ['Fly to the Sol Center', visited('sol')]]; },
            obj: function () { return steps(this.list()) + (researched('sol') ? '<br>The flight burns ' + SC.util.costText(SC.travelCost('sol')) + '.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Sol Center needs Rocket Fuel, Hydrogen and Helium for the trip.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Your signal is full of static. The Sun is RIGHT THERE.',
                    'Somebody\'s still on that station. Go and say hello.']);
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
                SC.say('Keeper Helios', ['Plasma. You learn quickly.', 'Now: the Dyson Assembly. Each segment we add wraps a little more of the Sun.',
                    'Ten segments make a ring. Twenty-five make a sphere. Build the Assembly on the deck.'], null, 'keeper');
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
                SC.say('Radio: ' + FOREMAN, ['The Dyson Ring is online. The grid just went off the scale.',
                    'Helios says a full sphere would light up the whole company. Twenty-five segments.']);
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
                SC.say(FOREMAN, ['A Dyson Sphere. We\'ve wrapped the Sun.', 'There\'s nowhere left to go in this solar system. Next stop: the stars.',
                    'Rocket Fuel won\'t get us there. Research Antimatter at the Lab.']);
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
                SC.say('Keeper Helios', ['Antimatter. The builders of this station dreamed of it.', 'There is one more set of plans they left behind: the Star Forge. Research it, and we will build a ship for the stars.'], null, 'keeper');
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
                SC.say('Keeper Helios', ['The forge is lit. Feel that heat.', 'Open it to build the ship: a Hull, Shields, an Antimatter Engine and Star Charts.'], null, 'keeper');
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
            hint: 'Each part is forged at the Star Forge. Some of them cost more than you can store, so check the Warehouse.',
            complete: function () {
                SC.S.flags.starship = true;
                SC.say(FOREMAN, ['She\'s finished. A starship. Built by a company that started in one field.',
                    'The nearest star is Alpha Centauri. Research the course at the Lab. The flight burns Antimatter.']);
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
                SC.say('Radio: ' + FOREMAN, ['...ss...hello? The signal takes four years to... never mind, the Keeper rigged something up.',
                    'Somebody\'s waving at you. Somebody green. Go and say hello. Politely!']);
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
                SC.say('Envoy Ooli', ['You learn our ways quickly! Now raise your Beacon, and Alpha Centauri will know your name.'], null, 'envoy');
            }
        },
        {
            title: 'Staking a claim',
            obj: function () { return 'Build the Alpha Centauri Beacon on Proxima b.'; },
            done: function () { return count('beaconProxima') > 0; },
            hint: 'Each Beacon boosts production everywhere, like a Wonder.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Our first star system! Titanium and Silicon are pouring in.',
                    'There are more stars out there. Barnard\'s Star is next. Research it at the Lab.',
                    'And Antimatter Containment, if you want those Drives to keep up.']);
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
            hint: 'Barnard\'s World is cold and quiet. Look for someone near the landing site.',
            complete: function () {
                SC.say('Radio: ' + FOREMAN, ['Two stars claimed. Plasma and Antimatter are coming in faster than ever.',
                    'One more nearby: Sirius, the brightest star in our sky. Research the course.']);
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
            hint: 'Sirius is the furthest yet: 100 Antimatter.',
            complete: function () {
                SC.unlock('stargate');
                SC.say('Radio: ' + FOREMAN, ['Three stars. Three!',
                    'Ember sent us something. Plans for a Stargate: a ring that folds space. Helios says it has to be built at the Sol Center.',
                    'It needs a mountain of Exotic Matter.']);
            }
        },
        {
            title: 'The Stargate',
            obj: function () { return 'Build the Stargate at the Sol Center (' + SC.util.costText(SC.data.buildings.stargate.cost) + ').'; },
            done: function () { return count('stargate') > 0; },
            hint: 'That\'s more than we can store of almost everything. Raise the limits at the Warehouse first.',
            complete: function () {
                SC.S.flags.stargate = true;
                SC.say('Keeper Helios', ['It\'s open. I can see... other stars. Thousands of them.', 'The galaxy is waiting, traveller. Fly through from any rocket.'], null, 'keeper');
            }
        },

        /* ---------- The galaxy ---------- */
        {
            title: 'Through the Stargate',
            list: function () { return [['Fly to the Galactic Hub', visited('hub')], ['Talk to Gatekeeper Nyx', met('nyx')]]; },
            obj: function () { return steps(this.list()) + '<br>The trip burns ' + SC.util.costText(SC.travelCost('hub')) + '.'; },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Galactic Hub is on every rocket\'s flight list now.'
        },
        {
            title: 'Galactic politics',
            obj: function () { return 'Become Friendly with two factions by paying tribute to their envoys at the Hub. ' + Math.min(2, SC.countStanding(1)) + '/2.'; },
            progress: function () { return Math.min(1, SC.countStanding(1) / 2); },
            done: function () { return SC.countStanding(1) >= 2; },
            hint: 'Each envoy wants different things. Pick the factions whose rewards you like best.',
            complete: function () {
                SC.say('Gatekeeper Nyx', ['The factions are talking about you.', 'Become an ally of three of them and the Overlord will agree to see you.'], null, 'nyx');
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
                SC.say('Gatekeeper Nyx', ['Three alliances. The Overlord has noticed.', 'The way to the Galactic Core is open. Nobody comes back from there unchanged.'], null, 'nyx');
            }
        },
        {
            title: 'The Overlord',
            list: function () { return [['Fly to the Galactic Core', visited('core')], ['Face the Overlord', met('overlord')]]; },
            obj: function () { return steps(this.list()) + (SC.S.flags.allied3 ? '<br>The trip burns ' + SC.util.costText(SC.travelCost('core')) + '.' : ''); },
            progress: function () { return stepsDone(this.list()); },
            done: function () { return stepsDone(this.list()) === 1; },
            hint: 'The Galactic Core is the furthest anyone has been.',
            complete: function () {
                SC.say(FOREMAN, ['You actually met the Overlord. From one field to the centre of the galaxy.',
                    'Whatever you decide, it was an honour working for you.'], function () { SC.showEnd(); });
            }
        }
    ];

    SC.data.quests = Q;
    // Named positions in the chain, so code can refer to quests without counting
    SC.data.questIndex = { lab: 4, launch: 11, moon: 12, moonbase: 13, venus: 14, mars: 17, belt: 19, wanderer: 21, europa: 22, wonders: 24, titan: 25, sol: 28, dyson: 30, interstellar: 32, starship: 34, proxima: 35, stargate: 40, galaxy: 41, overlord: 44, end: 45 };
}(SC));
