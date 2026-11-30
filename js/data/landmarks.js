/*
 * Things to find while exploring. Each map gets a list of points of interest,
 * placed automatically on open ground well away from the landing site:
 *   { kind: 'lore', id, sprite, name, lines, reward? }   inspect it to read its story
 *                                                        (and collect a one-off reward)
 *   { kind: 'cache', count, sprite, loot }               supply caches to open, once each
 * Everything found counts as a Discovery (shown without a total).
 */
(function (SC) {
    'use strict';

    var L = {
        earth: [
            { kind: 'lore', id: 'well', sprite: 'well', name: 'An old well', footprint: [2, 1],
                lines: ['An old stone well. You drop a pebble in and count... seven seconds.', 'Somebody carved "G + M" into the stones. Your grandparents?'] },
            { kind: 'lore', id: 'telescope', sprite: 'telescope', name: 'A rusty telescope',
                lines: ['A rusty telescope on a tripod, pointed straight up.', 'Someone used to come out here to look at the stars. You take a look. The Moon looks close enough to touch.'] },
            { kind: 'lore', id: 'satellite', sprite: 'satellite', name: 'A crashed satellite', footprint: [2, 1], reward: { metal: 25 },
                lines: ['A crashed satellite, half buried in the dirt. "PROPERTY OF..." The rest is scorched off.', 'Its panels are cracked, but the frame is good Metal. You salvage what you can.'] },
            { kind: 'cache', count: 5, sprite: 'crate', loot: { metal: 20, wood: 20, gem: 5 } }
        ],
        moon: [
            { kind: 'lore', id: 'flag', sprite: 'flag', name: 'An old flag',
                lines: ['A flag, bleached white by fifty years of sunlight.', 'Next to it is a single footprint that nobody has disturbed since.'] },
            { kind: 'lore', id: 'moonrover', sprite: 'rover', name: 'An abandoned rover', footprint: [2, 1],
                lines: ['An abandoned lunar rover. The keys are still in it.', 'It doesn\'t start.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { lunarite: 15, metal: 30 } }
        ],
        venus: [
            { kind: 'lore', id: 'probe', sprite: 'probe', name: 'A crushed probe', footprint: [2, 1],
                lines: ['The wreck of an old probe, crushed nearly flat. Its label says it lasted 127 minutes down here.', 'Brave little machine.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { methane: 20, lunarite: 10 } }
        ],
        mars: [
            { kind: 'lore', id: 'marsrover', sprite: 'rover', name: 'A dusty rover', footprint: [2, 1],
                lines: ['A little six-wheeled rover, covered in red dust.', 'Scratched on a panel, its last message: "My battery is low and it\'s getting dark."'] },
            { kind: 'lore', id: 'marsflag', sprite: 'flag', name: 'A colony marker',
                lines: ['A marker planted by Commander Mara\'s first crew: "Mars Colony One. Population: 4."', 'Someone has crossed out the 4 and written 5. Then 6. Then 11.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { titanium: 15, silicon: 15 } }
        ],
        belt: [
            { kind: 'lore', id: 'shack', sprite: 'shack', name: 'A prospector\'s shack', footprint: [2, 1],
                lines: ['A prospector\'s shack, bolted straight onto the rock.', 'Sol\'s old place, judging by the tower of empty bean tins.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { gold: 10, silver: 10 } }
        ],
        europa: [
            { kind: 'lore', id: 'icehole', sprite: 'icehole', name: 'A hole in the ice', footprint: [2, 1],
                lines: ['A hole melted right through the ice.', 'Far below, something glows blue... and slowly swims away.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { ice: 20, hydrogen: 10 } }
        ],
        titan: [
            { kind: 'lore', id: 'monolith', sprite: 'monolith', name: 'A black monolith',
                lines: ['A perfectly smooth black slab, taller than you. It isn\'t made of anything Professor Hale recognises.', 'When you touch it, your radio plays three notes.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { meteorite: 10, helium: 15 } }
        ],
        sol: [
            { kind: 'lore', id: 'terminal', sprite: 'terminal', name: 'An old terminal',
                lines: ['A control terminal, still running after all these years.', 'The last log entry: "Evacuation complete. Keeper Helios has refused to leave."'] },
            { kind: 'cache', count: 2, sprite: 'chest', loot: { plasma: 8, hydrogen: 30 } }
        ],
        proxima: [
            { kind: 'lore', id: 'statue', sprite: 'statue', name: 'An alien statue',
                lines: ['A statue of a one-eyed figure, arms raised to the red sun.', 'Ooli\'s people carved it a thousand years ago, to welcome the first visitors. That\'s you.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { exotic: 8, titanium: 40 } }
        ],
        barnard: [
            { kind: 'lore', id: 'wreck', sprite: 'wreck', name: 'A frozen wreck', footprint: [2, 1],
                lines: ['The frozen wreck of a ship. Not one of ours. Not one of anyone\'s you know.', 'The Watcher won\'t say whose it was.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { exotic: 10, ice: 40 } }
        ],
        sirius: [
            { kind: 'lore', id: 'spire', sprite: 'spire', name: 'A crystal spire',
                lines: ['A spire of pure crystal, humming in the light of two suns.', 'Ember says it sings at sunrise. Both sunrises.'] },
            { kind: 'cache', count: 3, sprite: 'chest', loot: { exotic: 12, meteorite: 20 } }
        ],
        hub: [
            { kind: 'lore', id: 'starmap', sprite: 'terminal', name: 'A galactic map',
                lines: ['A map of the galaxy, ten thousand stars marked in light.', 'Yours is a tiny dot near the edge, labelled "Sol (backwater)".'] }
        ],
        core: [
            { kind: 'lore', id: 'throne', sprite: 'monolith', name: 'A dark pillar',
                lines: ['A pillar of something darker than space itself.', 'Names are carved into it. Thousands of them. The newest one, still glowing, is yours.'] },
            { kind: 'cache', count: 2, sprite: 'chest', loot: { exotic: 20, antimatter: 10 } }
        ]
    };
    Object.keys(L).forEach(function (id) { if (SC.data.maps[id]) SC.data.maps[id].pois = L[id]; });
}(SC));
