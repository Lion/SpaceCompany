/*
 * How Hartley's people spend their days. js/lives.js acts it out: nobody has a timetable. They get tired,
 * hungry and lonely, and do whatever matters most to them at the time.
 *
 *   home:   the house they sleep in (its name on the map)
 *   up, to: when they like to get up and go to bed, in hours. Late nights make for late mornings
 *   work:   [from, to], or none    job: what they're doing there ("Ash the postie, on the rounds")
 *   at:     where they work: PLACES or names of houses. Several, and they go from one to the next
 *   likes:  where they go when there's nothing that needs doing
 *   pub:    how much they like the pub (0-1)    shy: how little they need company (0-1)
 *   with:   who they're already fond of. Everybody else, they get to know
 *   night:  what they say after dark, in the street or in the pub
 *   look:   their picture (tools/pixel/art/people.py)
 */
(function (SC) {
    'use strict';

    SC.data.places = {
        strand: [68, 52], strandEast: [76, 52], strandWest: [47, 52], quayWest: [39, 60], quayWestEnd: [39, 74], quayEast: [79, 60], quayEastEnd: [79, 74], pier: [60, 80], pierEnd: [60, 84],
        middle: [50, 40], middleBench: [60, 40], middleEast: [76, 40], view: [65, 40], hall: [68, 22], hallBench: [73, 22], school: [52, 23], park: [48, 26], topBench: [61, 12], lookout: [27, 86],
        fields: [35, 17], boats: [47, 58], fishStall: [44, 51], vegStall: [53, 51], flowerStall: [74, 51], nets: [39, 51], chips: [75, 49], tables: [60, 52], busStop: [87, 25], light: [92, 85]
    };
    // Where to get something to eat, and when
    SC.data.food = [{ at: 'The tea room', from: 9, to: 18 }, { at: 'The bakery', from: 6, to: 16 }, { at: 'chips', from: 11, to: 22 }, { at: 'The ice cream parlour', from: 11, to: 19 }, { at: 'The Harbour Hotel', from: 17, to: 22 }];

    SC.data.lives = {
        citizen0: { look: 'h_tamsyn', home: 'Number 1, Top Road', up: 6, to: 22, work: [7, 17], job: 'driving the bus, or about to', at: ['busStop'], likes: ['strandEast', 'middleEast'], pub: 0.4, with: ['citizen13'],
            night: 'Last bus has gone. I know, because I was on it, and then I was in front of it. The handbrake\'s next week.' },
        citizen1: { look: 'h_kit', home: 'Number 4, East Quay', up: 9, to: 1, work: [10, 15], job: 'writing', at: ['strand', 'view', 'pierEnd'], likes: ['quayEast', 'pier'], pub: 0.9, with: ['citizen4'],
            night: 'I do my best listening in here. Writing. I do my best WRITING. Would you say that again, but slower?' },
        citizen2: { look: 'h_jago', home: 'Pound Cottage', up: 5, to: 21, work: [6, 17], job: 'in the fields', at: ['fields'], likes: ['park', 'topBench'], pub: 0.45, with: ['tom'],
            night: 'I\'ve left a lamp on in the field. He\'s never said he\'s afraid of the dark. He\'s never said anything. That\'s how you know.' },
        citizen3: { look: 'h_trelawney', home: 'Rose Cottage', up: 7, to: 22, work: [10, 15], job: 'running the tombola', at: ['hall', 'Hartley Hall'], likes: ['middle', 'hallBench'], pub: 0.35, with: ['citizen12'],
            night: 'There was a raffle at the bar. I bought nothing. I touched nothing. They\'ve just called my number.' },
        citizen4: { look: 'h_hocking', home: 'Bridge House', up: 7, to: 22, work: [9, 17], job: 'returning books', at: ['Hartley Hall', 'The bookshop', 'hallBench'], likes: ['park', 'topBench'], pub: 0.2, shy: 0.5, with: ['citizen1'],
            night: 'I am out after nine o\'clock. I have had half a sherry. I may go home and put a book back in the wrong place.' },
        citizen5: { look: 'h_col', home: 'Number 16, Middle Street', up: 5, to: 22, work: [6, 14], job: 'shifting crates', at: ['fishStall', 'nets', 'boats'], likes: ['strandWest', 'quayWest'], pub: 0.8, with: ['folk43_51'],
            night: 'They keep a stool for me. It\'s the tall one. Everybody\'s very careful not to mention it.' },
        citizen6: { look: 'h_wenna', home: 'Gull Cottage', up: 6, to: 22, work: [9, 17], job: 'showing visitors the Beast', at: ['quayWestEnd', 'pier'], likes: ['quayWest', 'pierEnd'], pub: 0.6, with: ['citizen15'],
            night: 'Hush. That\'s it now, out by the steps. It sings on clear nights. It only knows the one note, but it means it.' },
        citizen7: { look: 'h_zeb', home: 'Tern Cottage', up: 8, to: 20, likes: ['strandWest', 'middle', 'park', 'lookout'], pub: 0.5, with: ['citizen16'],
            night: 'Dark already? It was light when I sat down. Mind you, I had a full head of hair when I sat down.' },
        citizen8: { look: 'h_dewi', home: 'Number 18, Middle Street', up: 7, to: 23, work: [9, 17], job: 'selling a boat', at: ['boats'], likes: ['quayWest', 'pier'], pub: 0.7, with: ['folk60_50'],
            night: 'I don\'t like to leave her out at night. The boat. She fills up, and then where would the eel sleep?' },
        citizen9: { look: 'h_rosie', home: 'Number 12, Middle Street', up: 7, to: 22, work: [9, 17], job: 'on the flower stall', at: ['flowerStall'], likes: ['view', 'park', 'strandEast'], pub: 0.4, with: ['citizen10'],
            night: 'Roses don\'t shut at night, you know. They just look the other way. I think that\'s very polite of them.' },
        citizen10: { look: 'h_ash', home: 'Mill Cottage', up: 4, to: 21, work: [5, 14], job: 'on the rounds', at: ['The post office', 'Rose Cottage', 'Number 12, Middle Street', 'Number 22, Middle Street', 'Sea View', 'Number 3, East Quay', 'Gull Cottage', 'Tern Cottage', 'The old rectory'], likes: ['strandEast', 'view'], pub: 0.35, with: ['citizen9'],
            night: 'I\'ve finished for the day, but I\'ve found a postcard in my boot. It\'s from 1987. I\'d better run.' },
        citizen11: { look: 'h_perce', home: 'Number 14, Middle Street', up: 8, to: 23, work: [10, 16], job: 'on a test flight', at: ['Number 14, Middle Street', 'middleEast'], likes: ['strandEast', 'Mo\'s General Store'], pub: 0.55, with: ['mo'],
            night: 'You see that star? Third one along? I\'ll be parking there. I\'ll need to be out by six, it\'s residents only.' },
        citizen12: { look: 'h_pascoe', home: 'Number 12, Middle Street', up: 7, to: 21, work: [13, 17], job: 'doing the sky bit', at: ['Number 12, Middle Street'], likes: ['The tea room', 'middleBench', 'strand'], pub: 0.2, with: ['citizen3'],
            night: 'I only came out to rest my eyes. I shut them, and there it was again. The gap. Shaped like a little man with no hat.' },
        citizen13: { look: 'h_hendra', home: 'Number 1, Top Road', up: 6, to: 22, work: [8, 17], job: 'on a house call', at: ['Tern Cottage', 'Number 3, East Quay', 'The old rectory', 'school', 'quayEast'], likes: ['strand', 'park'], pub: 0.45, with: ['citizen0'],
            night: 'I\'m off duty. That said, I\'ve a splint in this pocket and a hot-water bottle in the other, so do whatever you like.' },
        citizen14: { look: 'h_nance', home: 'Sea View', up: 7, to: 22, work: [9, 17], job: 'trying to leave a meeting', at: ['Hartley Hall', 'hall'], likes: ['view', 'middleEast'], pub: 0.5, shy: 0.4, with: ['citizen23'],
            night: 'I slipped out by the kitchen window. If anybody comes in with an agenda, I\'m a coat stand.' },
        citizen15: { look: 'h_morwenna', home: 'Cliff Cottage', up: 5, to: 21, work: [7, 15], job: 'training a gull', at: ['quayEastEnd', 'pierEnd', 'lookout'], likes: ['light', 'quayEast'], pub: 0.3, with: ['citizen6'],
            night: 'He\'s asleep on my chimney. He looks so innocent. He\'s wearing my glove.' },
        citizen16: { look: 'h_bray', home: 'Tern Cottage', up: 6, to: 20, work: [8, 18], job: 'sitting', at: ['strandWest', 'middle', 'strand'], likes: ['quayWest'], pub: 0.4, shy: 0.3, with: ['citizen7'],
            night: 'Night sitting. It\'s a different discipline. You\'ve no scenery to lean on. It\'s all you.' },
        citizen17: { look: 'h_hedley', home: 'Number 3, East Quay', up: 5, to: 21, work: [6, 13], job: 'fishing, from a safe distance', at: ['quayEast', 'strandEast'], likes: ['middleEast', 'middleBench'], pub: 0.65, with: ['citizen20'],
            night: 'She\'s louder in the dark. Sandra. I shout goodnight from here, and then I walk home backwards.' },
        citizen18: { look: 'h_elowen', home: 'Number 8, Middle Street', up: 6, to: 22, work: [6, 13], job: 'at the bakery', at: ['The bakery'], likes: ['topBench', 'pierEnd', 'Number 8, Middle Street'], pub: 0.5, with: ['citizen24'],
            night: 'I\'m not allowed to play after eight. So I\'m just holding it, and thinking loudly.' },
        citizen19: { look: 'h_sorrel', home: 'Hill Cottage', up: 7, to: 23, work: [10, 16], job: 'measuring things', at: ['hallBench', 'The Space Club', 'topBench'], likes: ['park', 'lookout'], pub: 0.45, with: ['okafor'],
            night: 'Things move when you\'re not looking. I\'ve been round the whole square with chalk. That bin\'s up to something.' },
        citizen20: { look: 'h_clem', home: 'Lifeboat Cottage', up: 6, to: 23, work: [8, 17], job: 'standing near the lifeboat', at: ['quayEastEnd', 'The lifeboat house'], likes: ['pier', 'quayEast'], pub: 0.75, with: ['citizen17'],
            night: 'I\'m only on the ginger beer. If the bell goes, I want to be the first one there. I\'ve brought my own bell.' },
        citizen21: { look: 'h_bettrys', home: 'Number 6, Middle Street', up: 7, to: 22, work: [9, 18], job: 'at the tea room', at: ['The tea room'], likes: ['strand', 'middle'], pub: 0.55, with: ['citizen22'],
            night: 'It\'s cooling on the back step. You can see it from the cliffs. Ships have been asking.' },
        citizen22: { look: 'h_quill', home: 'Number 22, Middle Street', up: 6, to: 23, work: [8, 20], job: 'just getting some air', at: ['Number 22, Middle Street', 'middleEast', 'view', 'strandEast'], likes: ['strand', 'quayEast'], pub: 0.3, with: ['folk53_51', 'citizen21'],
            night: 'I\'m not out. If anyone should ask, you never saw me, and I never saw who I was looking at, and they left at half past.' },
        citizen23: { look: 'h_tripp', home: 'Lookout Cottage', up: 6, to: 23, work: [8, 22], job: 'on patrol', at: ['strand', 'quayWest', 'middle', 'hall', 'quayEast', 'pier', 'view'], likes: ['strandWest'], pub: 0.35, with: ['citizen14'],
            night: 'Evening. Night beat. I\'ve tried forty-one door handles, and apologised to thirty-eight people.' },
        citizen24: { look: 'h_sister', home: 'The old rectory', up: 9, to: 0, work: [10, 17], job: 'practising', at: ['Hartley Hall', 'The old rectory'], likes: ['hallBench', 'park', 'lookout'], pub: 0.45, shy: 0.4, with: ['citizen18'],
            night: 'I came to hear the room. It has a wonderful sound, just before she starts.' },
        citizen25: { look: 'h_digory', home: 'The harbourmaster\'s house', up: 15, to: 6, work: [22, 5], job: 'taking a barrel for a walk', at: ['quayWest', 'The fish cellars', 'boats', 'lookout'], likes: ['strandWest', 'quayWestEnd'], pub: 0.7, with: ['peg'],
            night: 'Busy? No. I\'m out looking at the moon. I\'ve got four men and a rowing boat helping me look.' },

        folk60_50: { look: 'fisher2', home: 'Number 18, Middle Street', up: 5, to: 22, work: [6, 15], job: 'watching the harbour', at: ['post', 'pierEnd'], likes: ['pier', 'quayWest'], pub: 0.75, with: ['citizen8'],
            night: 'It\'d show up lovely at night, a splashdown. All lit up. I\'ve told myself so, and I\'ve said, "Double or nothing."' },
        folk60_51: { look: 'fisher1', home: 'Number 1, West Hill', up: 5, to: 22, work: [7, 17], job: 'looking at the weather', at: ['post', 'quayWest', 'lookout'], likes: ['pier', 'strandWest'], pub: 0.8, with: ['folk63_51'],
            night: 'Moon in a ring, sailor\'s... string. Sling? There\'s one about a ring. It\'ll be wet or it won\'t.' },
        folk63_51: { look: 'fisher3', home: 'Pier Cottage', up: 4, to: 22, work: [5, 14], job: 'getting the fish shifted', at: ['fishStall', 'post'], likes: ['pier', 'quayEastEnd'], pub: 0.85, with: ['folk60_51'],
            night: 'Made it. Nine minutes past. I ran the last bit with a hake under each arm.' },
        folk65_49: { look: 'fiddler', home: 'The Harbour Hotel', up: 10, to: 1, work: [11, 21], job: 'playing to the gulls', at: ['post'], likes: ['strandEast', 'pier'], pub: 0.6, with: ['citizen18'],
            night: 'I\'m playing outside the window. If they hum along in there, I\'m counting it as a residency.' },
        folk53_51: { look: 'h_lowena', home: 'Number 16, Middle Street', up: 6, to: 22, work: [8, 17], job: 'on the vegetable stall', at: ['vegStall'], likes: ['strand', 'middle', 'The tea room'], pub: 0.6, with: ['citizen22'],
            night: 'You\'ll never guess who\'s just walked out with who! You won\'t, because I\'ve got it muddled. One of them was a dog.' },
        folk43_51: { look: 'h_perran', home: 'Lifeboat Cottage', up: 4, to: 21, work: [6, 16], job: 'on the fish stall', at: ['fishStall'], likes: ['quayWest', 'park'], pub: 0.5, with: ['citizen5'],
            night: 'I put a cloth over them when we shut. It\'s not for the flies. It\'s the one at the end. It\'s so we can both switch off.' },

        folk30_66: { look: 'h_tallie', home: 'Moon Cottage', up: 7, to: 20, work: [8, 18], job: 'keeping the noise down', at: ['post'], likes: ['lookout', 'park', 'strandWest'], pub: 0, shy: 0.5, with: ['pip'],
            night: 'It\'s the quietest it\'s been all day. We\'re just going to stand here and have some.' },
        mo: { home: 'Mo\'s General Store', up: 7, to: 23, work: [8, 21], job: 'minding the shop', at: ['post'], likes: ['strandEast', 'middleEast'], pub: 0.4, with: ['citizen11'],
            night: 'Shop\'s shut, but I\'ve one or two about my person. This leg\'s a golfing umbrella. That\'s why I\'m walking like this.' },
        ned: { home: 'Old Ned\'s cottage', up: 6, to: 22, work: [7, 20], job: 'telling it from the beginning', at: ['post'], likes: ['quayWest', 'strandWest'], pub: 0.55, with: ['citizen16'],
            night: 'It was a night very like this one. No, it wasn\'t. It was a Tuesday morning. I\'ll start again.' },
        pip: { home: 'Number 16, Middle Street', up: 7, to: 20, work: [8, 18], job: 'in training', at: ['post'], likes: ['pier', 'strand', 'school'], pub: 0, with: ['folk53_51'],
            night: 'I\'m NOT up late. It\'s MORNING on Mars. I\'ve got to get USED to it.' },
        okafor: { home: 'School House', up: 6, to: 22, work: [8, 18], job: 'counting children', at: ['post'], likes: ['hallBench', 'park'], pub: 0.35, with: ['citizen19'],
            night: 'Twenty-six went home. I had twenty-five. I am going to have a small drink, and not think about it until the register.' },
        bram: { home: 'Forge Cottage', up: 6, to: 22, work: [7, 19], job: 'at the forge', at: ['post'], likes: ['topBench', 'hall'], pub: 0.4, shy: 0.6, with: ['citizen4'],
            night: 'Quiet. Stars look like sparks. Forget I spoke.' },
        pemberton: { home: 'The old rectory', up: 7, to: 21, work: [9, 17], job: 'planning', at: ['post'], likes: ['hallBench', 'view'], pub: 0.2, shy: 0.4, with: ['citizen3'],
            night: 'I\'m not at work. I\'m merely standing where work is. One gets fond of a doorway.' },
        robin: { home: 'The old rectory', up: 7, to: 23, work: [8, 18], job: 'mending the clock', at: ['post'], likes: ['view', 'pierEnd', 'topBench', 'lookout'], pub: 0.5, with: ['ned'],
            night: 'It loses a minute at night, that clock. I sat up with it. I think it just likes the quiet.' },
        tom: { home: 'Pound Cottage', up: 5, to: 21, work: [6, 19], job: 'in talks with the cows', at: ['post'], likes: ['park', 'topBench'], pub: 0.45, with: ['citizen2'],
            night: 'I\'ve come out for some peace. They\'ve sent a calf with me, to take notes.' }
    };
}(SC));
