/*
 * The Silent City, on Barnard's World: who lives there, and how they spend what they've got instead of days.
 * The plan of the place is in docs/worlds/barnard.md. The Watcher, the dancer and the mason, who have parts
 * in the story, say their pieces in data/voices.js; their homes and habits are here.
 *
 * THE COLD came at five to four one afternoon, a thousand years ago, in the middle of everything. Everybody
 * stayed, on the grounds that they were in the middle of something. So each of them still is: a dance, a
 * speech, a loaf, a game of hide-and-seek. Nobody thinks of themselves as a ghost. They think it's nearly four.
 *
 * They don't sleep. They settle: they go home, dim their lights and stay very still, and call it a night.
 *
 *   wants, says: as in data/voices.js        look: their picture (tools/pixel/art/barnard_people.py)
 *   home ... night: as in data/lives.js      party: how much they like the dance at the Assembly Rooms (Hartley has the pub)
 */
(function (SC) {
    'use strict';

    var W = SC.data.worlds = SC.data.worlds || {};
    W.barnard = {
        // Once the cold came nobody was hungry again. They go and sit with the food, for the company
        food: [{ at: 'The Five To Four', from: 9, to: 19 }, { at: 'The bakery', from: 6, to: 16 }, { at: 'feast', from: 10, to: 23 }],
        gather: { at: 'The Assembly Rooms', open: [17, 2], going: 'off to the dance', there: 'dancing, very slowly' },
        doing: { sleep: 'going home to settle', eat: 'off to sit with a scone', home: 'heading home, through the front door, out of politeness', stroll: 'drifting' },
        settled: ['You knock. The lights inside dim a little further, in a marked manner.', 'You knock. Somebody says "...we are settled...", in the voice of somebody who very nearly was.', 'Your knock goes round the house, looks in all the rooms and comes back to you.', 'You knock. Nothing. Then, from low down, on the other side of the door: "...is it four yet?..."'],

        people: {
            /* ---------- Three with parts in the story: what they say is in data/voices.js ---------- */
            watcher: { look: 'watcher', home: 'The Watcher\'s Seat', up: 0, to: 24, work: [0, 24], job: 'watching', at: ['post'], likes: ['site'], party: 0, shy: 0.8, 'with': ['groom'],
                night: '...people ask if I get lonely. I do not know. I have been meaning to look...' },
            dancer: { look: 'b_dancer', home: 'The Assembly Rooms', up: 9, to: 2, work: [10, 23], job: 'counting under the breath', at: ['post'], likes: ['ring', 'stage'], party: 1, 'with': ['aldous'],
                night: '...the evening ones are the best. You cannot see whose feet are missing...' },
            mason: { look: 'b_mason', home: 'The Mason\'s Yard', up: 6, to: 21, work: [7, 18], job: 'measuring twice', at: ['post'], likes: ['yard', 'gatehouse'], party: 0.4, 'with': ['digger'],
                night: '...I tap the walls on my way home. They like to know that somebody is checking...' },

            /* ---------- In the middle of a dance ---------- */
            aldous: { name: 'Aldous', look: 'b_aldous', home: 'Number 2, Lamp Row', up: 8, to: 1, work: [17, 24], job: 'holding the coats', at: ['ballsteps'], likes: ['ring', 'row'], party: 1, 'with': ['dancer'],
                wants: 'To learn the dance. Has two left feet and, now, no feet.',
                says: ['...one, two, three... no, that was a wall. I went through it. It counts...', '...they have asked me to stand at the edge and hold the coats. There are no coats. I hold them very well...', '...somebody FETCHED one. Gave me a ticket for it, and everything. No, I gave them the ticket. I was so nervous...', '...I did it. The whole dance. Everyone had gone home. But the coats saw...'],
                night: '...the wine-coloured one is mine. I check it in every evening. I have never once lost it...' },

            /* ---------- In the middle of a meeting ---------- */
            mayor: { name: 'The last mayor', look: 'b_mayor', home: 'The Town Hall', up: 8, to: 22, work: [9, 17], job: 'in the chair', at: ['The Town Hall', 'townsteps'], likes: ['square', 'The Five To Four'], party: 0.3, 'with': ['taxman'],
                wants: 'To close the final council meeting. Nobody seconded the motion.',
                says: ['...the meeting is still open, technically. Nobody seconded the motion to close it. Then we froze...', '...there is one item left on the agenda. "Draughts." I feel we could have taken it earlier...', '...I did ask the statue. She has pointed at the door for a thousand years. The clerk says that a point is not a second...', '...will you second it? You will? Then I declare this meeting... oh. Now what do I do on Tuesdays?...'],
                night: '...I have adjourned for the evening. I had to put it to a vote. It was close...' },
            taxman: { name: 'A tax inspector', look: 'b_taxman', home: 'The Counting House', up: 7, to: 20, work: [8, 18], job: 'collecting what is owed', at: ['The Counting House', 'market', 'The bakery', 'stage'], likes: ['square'], party: 0.15, shy: 0.4, 'with': ['baker'],
                wants: 'To collect what is owed. Has the receipts.',
                says: ['...death, and taxes. They told me I would only have to do the one...', '...the baker owes me four coins. We have both agreed that it is awkward...', '...I have worked out the interest. He now owes me the moon. We have not got a moon. I have made a note...', '...I tore up the ledger. It went straight through my hands. But I MADE THE GESTURE...'],
                night: '...I do my own accounts after dark. I owe myself an apology. I have sent a reminder...' },
            clockmaker: { name: 'The clockmaker', look: 'b_clockmaker', home: 'The Clock Tower', up: 5, to: 21, work: [6, 18], job: 'looking at a very small screw', at: ['The Clock Tower', 'square'], likes: ['market', 'canalN'], party: 0.3, shy: 0.3, 'with': ['schoolma'],
                wants: 'For it to be four o\'clock. Has been able to do it for eight hundred years and is afraid of who might leave.',
                says: ['...it is not broken. I would like to be very clear about that. It is resting on five to...', '...I mended it in the second century. One push, and it goes. I have told nobody. I am telling you because you have a kind helmet...', '...if it strikes four, tea is over, you see. And people do go home, after tea...', '...I gave it the push. One minute. It is four minutes to. Nobody left. The mayor asked if there was any more jam...', '...I shall do another minute when we are ready. There is no rush. That is the whole point of a clock with me in it...'],
                night: '...hear that? No. That is good work, that is...' },

            /* ---------- In the middle of a wedding ---------- */
            bride: { name: 'A bride', look: 'b_bride', home: 'Honeymoon Cottage', up: 8, to: 0, work: [11, 22], job: 'at her own wedding', at: ['feast'], likes: ['meadow', 'shore'], party: 0.7, 'with': ['groom', 'bestman'],
                wants: 'To get to the end of the best man\'s speech, and for her husband to come back with the ice.',
                says: ['...it was a beautiful wedding. We are still at it. The best man is on page four...', '...my husband popped out for some ice. I do see the funny side...', '...he has just said, "But seriously, though." It has been two hundred years...', '...he sat down. He SAT DOWN. We cut the cake. We could not lift the knife. We did not mind...', '...I have not been inside the cottage yet. One is meant to be carried. I can wait. I have the shoes for it...'],
                night: '...I leave a lamp in the window. He never could find anything, bless him. He proposed to my aunt first...' },
            groom: { name: 'The groom', look: 'b_groom', home: 'Honeymoon Cottage', up: 6, to: 23, work: [7, 21], job: 'on his way back with the ice', at: ['iceN', 'iceMid', 'shore', 'jetty'], likes: ['whale'], party: 0.4, 'with': ['bride'],
                wants: 'To get back to the wedding without anybody mentioning how long he has been.',
                says: ['...I only went out for a bucket of ice. I was spoilt for choice...', '...is she cross? Do not say. Is there a face? What sort of face?...', '...I thought I would bring something back, to say sorry. I found a nicer piece. Then I found a nicer piece than that...', '...I went back. I said, "Sorry I am late." She said, "You are just in time, he is about to do the goat." I have never loved anybody so much...', '...they have asked for more ice now. I shall be five minutes...'],
                night: '...I can see the lamp from here. I just stand and look at it. Then I remember I am meant to be walking...' },
            bestman: { name: 'The best man', look: 'b_bestman', home: 'The Guest House', up: 9, to: 1, work: [11, 22], job: 'finding his place in the speech', at: ['feast'], likes: ['meadow', 'goat'], party: 0.75, 'with': ['bride'],
                wants: 'To land the joke on page six.',
                says: ['...it all pays off on page six. You will see. There is a goat...', '...I lost my place in the four hundredth year. I have been making it up. I think they are enjoying it...', '...I have been practising the pause. You must leave a good long pause before a goat...', '...the goat went down very well. Somebody\'s jaw came off...'],
                night: '...I met the goat, you know. The real one. It did not care for the material...' },

            /* ---------- In the middle of a day's work ---------- */
            baker: { name: 'A baker', look: 'b_baker', home: 'The bakery', up: 3, to: 19, work: [4, 16], job: 'not opening the oven', at: ['The bakery'], likes: ['market', 'canalS'], party: 0.45, 'with': ['taxman', 'sweeper'],
                wants: 'To find out whether the loaf is done. It has been in for a thousand years.',
                says: ['...I put a loaf in just before the cold. I have not liked to open the door. You mustn\'t, or it sinks...', '...it smells done. We do not smell. But if we did...', '...the smoke has stopped coming out of the chimney. It has not gone anywhere. It has just stopped...', '...I looked. It had sunk. A thousand years, and it had sunk. ...It was perfect, actually. I only said that because I wept...'],
                night: '...I should be up in an hour, to start the next batch. I say that, and then I remember about the oven...' },
            watchman: { name: 'A nightwatchman', look: 'b_watchman', home: 'The Watch House', up: 18, to: 10, work: [19, 8], job: 'saying that all is well', at: ['gatehouse', 'square', 'canalW', 'canalE', 'market', 'row'], likes: ['ring'], party: 0.2, 'with': ['clockmaker'],
                wants: 'For it to be somebody else\'s shift.',
                says: ['...all is well. It is eleven o\'clock. It has been eleven o\'clock for ages...', '...the tower says it is five to four. I have reported it. I reported it to me...', '...I heard a noise! It was you. Thank you. I had begun to think I was only decorative...', '...halt, who goes there? Nobody. Halt, who STAYS there? All of us. You see, that is the trouble...'],
                night: '...this is it. The busy period...' },
            conductor: { name: 'The tram conductor', look: 'b_conductor', home: 'The number 9 tram', up: 5, to: 22, work: [6, 21], job: 'apologising for the delay', at: ['tramstop'], likes: ['canalS', 'The Five To Four'], party: 0.35, 'with': ['ferryman'],
                wants: 'For the number 9 to leave. Is not allowed to say that it won\'t.',
                says: ['...we apologise for the late running of this service. This is due to a red signal. And there being no more electricity...', '...three passengers. Lovely people. One of them asked me, in the sixth century, if it might be quicker to walk...', '...I have punched every ticket in the city. Then I punched the holes...', '...we MOVED. I felt it. Two inches. It was the ice, settling. But I rang the bell, and they all said "ooh"...', '...the next stop is this stop. Please mind the gap. I am very proud of the gap...'],
                night: '...last tram. It is also the first tram. We are a very efficient service, if you look at it like that...' },
            ferryman: { name: 'A ferryman', look: 'b_ferryman', home: 'The Patience', up: 6, to: 21, work: [7, 19], job: 'waiting for a thaw', at: ['wharf', 'canalE'], likes: ['canalS', 'shore'], party: 0.5, 'with': ['conductor', 'keeper'],
                wants: 'To row somebody across, just once, before they walk past him.',
                says: ['...across the water, is it? One coin. No, no, sit down. You will want to sit down...', '...people walk alongside. We chat. I am rowing as hard as I can, and they are always very nice about it...', '...the tram man and I had a race. We called it a draw. It was not even close to being a race...', '...a little girl sat in the boat all afternoon. She said, "Are we there?" I looked round. I said, "Do you know, I think we are."...', '...best way to travel. You meet people. You keep on meeting them...'],
                night: '...I put the lantern on the bow, so nobody bumps into us. She is not so nimble as she looks...' },
            sweeper: { name: 'The snow sweeper', look: 'b_sweeper', home: 'The broom cupboard', up: 4, to: 20, work: [5, 14], job: 'moving Margaret', at: ['canalN', 'market', 'square', 'row', 'canalS'], likes: ['The bakery'], party: 0.4, 'with': ['baker'],
                wants: 'To finish. There is one pile of snow, and it always has to be somewhere.',
                says: ['...it has not snowed for nine hundred years, you know. It is too cold for it. This is all the same snow...', '...so there is only the one pile. I move it up the street in spring, and back down in autumn. I call it Margaret...', '...they said, "Sweep it out of the gate." I got as far as the gate. She looked so small, against all that...', '...I have put a flag in her. She is not a mess now. She is an attraction...'],
                night: '...I just came to see that she was all right. She is fine. She has got somebody\'s hat on...' },
            photographer: { name: 'The photographer', look: 'b_photographer', home: 'The studio', up: 8, to: 20, work: [9, 17], job: 'asking everyone to hold still', at: ['bridge', 'square', 'meadow'], likes: ['ring', 'orchard'], party: 0.5, 'with': ['critic'],
                wants: 'To take one picture with everybody in it and nobody blinking.',
                says: ['...hold still, please. ...That was meant for the pigeons. The rest of you took it very personally...', '...it is a long exposure. I took the cap off just before the cold. It should be ready any century now...', '...I developed it! Whole city, sharp as anything. And right in the middle, a blur. Somebody MOVED...', '...it was me. I had run round to be in it. I have hung it up. It is my favourite one of us...'],
                night: '...the light has gone. It went to a very good home. I have it in a drawer...' },
            digger: { name: 'A gravedigger', look: 'b_digger', home: 'The Long Rest', up: 7, to: 22, work: [8, 20], job: 'turning down the beds', at: ['rest', 'The Long Rest'], likes: ['snowmen', 'yard'], party: 0.45, 'with': ['mason'],
                wants: 'Work.',
                says: ['...it has been a very quiet thousand years, in my line...', '...I dug one, just to keep my hand in. Somebody came and sat in it. She said it was restful. Now there is a list...', '...they leave little notes. "Lovely and quiet." "Would lie down again." I have had to have them framed...', '...I run a hotel now, I suppose. All ground floor...'],
                night: '...hush. We are full tonight. Somebody has asked for an extra blanket of snow...' },
            keeper: { name: 'A lighthouse keeper', look: 'b_keeper', home: 'The lighthouse', up: 14, to: 6, work: [16, 5], job: 'keeping the light', at: ['The lighthouse', 'shore'], likes: ['wharf', 'jetty'], party: 0.25, shy: 0.4, 'with': ['ferryman'],
                wants: 'To know if a ship ever came. The sea froze.',
                says: ['...I kept the light for the ships. Then there was no sea. I keep it for the snow. It is very grateful, in its way...', '...the Persevere is out there, stuck fast. She has been twenty minutes away since the day it happened. I wave. They wave...', '...a ship did come, once. It came DOWN. You got out of it...', '...I have written you in the log. "One ship. Safe." I had only ever written the date...'],
                night: '...you see how it goes round? It looks at everybody once. I think that is why they like it...' },

            /* ---------- In the middle of a lesson, and a game ---------- */
            schoolma: { name: 'The schoolmistress', look: 'b_schoolma', home: 'The schoolhouse', up: 6, to: 21, work: [8, 16], job: 'looking everywhere but there', at: ['playground', 'The schoolhouse', 'orchard'], likes: ['canalN', 'The Five To Four'], party: 0.3, 'with': ['clockmaker', 'mother'],
                wants: 'For the child to win. Has known where they are since the first afternoon.',
                says: ['...one absent. I write it down every morning. Do not look at the snow house, please. Look at me...', '...of course I know. There is a flag on it. But they came last in everything that year, you see. Everything...', '...so I say, "Well, I give UP," in a loud voice, by the railings. And there is this little giggle. It would keep anybody going...', '...they came in for registration. "Present," they said. I had to go and clean the blackboard. It was clean...', '...they want to go again. Of course they do. I have closed my eyes, and I am counting by sevens. It takes longer...'],
                night: '...I walk past last thing, and say, "I wonder where that clever child is." Then I put a blanket down, by accident...' },
            child: { name: 'A child', look: 'b_child', home: 'Mother\'s house', up: 7, to: 20, work: [8, 18], job: 'hiding. You never saw them', at: ['den'], likes: ['snowmen', 'orchard'], party: 0, 'with': ['schoolma', 'cat'],
                wants: 'To be found. Won hide-and-seek and nobody came.',
                says: ['...shh. I am hiding. I have the best place. Nobody has found me for a thousand years...', '...I make a snowman on my birthday. One each. I am not showing off, but I am winning birthdays...', '...do you think they have stopped looking? You can tell me. I am nearly eight...', '...YOU found me! ...Good. Good. Now it is your turn. I will count to a million. I have been practising...'],
                night: '...a blanket turned up. That happens here. I think it is a good place for blankets...' },
            twin: { name: 'A twin', look: 'b_twin', home: 'Mother\'s house', up: 7, to: 20, work: [9, 16], job: 'being one of the twins', at: ['row', 'playground', 'wharf'], likes: ['snowmen', 'market'], party: 0.1, 'with': ['mother'],
                wants: 'To work out which twin is which.',
                says: ['...I am the older one. Or that is my sister. We had ribbons, but they faded...', '...we asked Mother. She said, "Oh, you are BOTH the older one." Mother is very tired...', '...we tried standing back to back, to see who was taller. I won. So did I...', '...we have decided to take turns. Today I am me. I am enjoying it more than I expected...'],
                night: '...my sister has gone to bed for both of us. It is my turn to be out...' },
            mother: { name: 'Mother', look: 'b_mother', home: 'Mother\'s house', up: 5, to: 22, work: [9, 17], job: 'having five minutes', at: ['row', 'market', 'The Five To Four'], likes: ['canalW', 'rest'], party: 0.55, 'with': ['schoolma', 'twin'],
                wants: 'Five minutes to herself. Got a thousand years, all at once, with the children in.',
                says: ['...I sat down at five to four. I said, "I am just having five minutes." I have never been so taken at my word...', '...two girls and a small one. The small one is playing out. It is a good long game, so I have not interfered...', '...I know perfectly well which twin is which. I told them once. They cried. They had each been hoping to be the other...', '...I had a bed at the Long Rest for a night. Lovely. Nobody said "Mum" once. I came home early...', '...four more minutes. I have decided to make them last...'],
                night: '...all in, all accounted for. That was the small one, laughing in the snow house. I count that as in...' },

            /* ---------- In the middle of a performance ---------- */
            singer: { name: 'An opera singer', look: 'b_singer', home: 'The Opera House', up: 10, to: 1, work: [12, 23], job: 'holding the note', at: ['The Opera House', 'stage'], likes: ['organ', 'ring'], party: 0.6, 'with': ['critic'],
                wants: 'To hold the high note until somebody claps.',
                says: ['...aaaaaaa... sorry. I am still on the last note. I cannot stop until they clap, it would be unprofessional...', '...do you know what a thousand years does to the diaphragm? Nothing. I have not got one. It is all technique...', '...I went up to the Organ, for the pitch. It is a quarter-tone flat. I have written to the waterfall...', '...somebody clapped! It was two icicles. I bowed. I bowed for an hour...'],
                night: '...I do it more softly after ten. There are families...' },
            critic: { name: 'A critic', look: 'b_critic', home: 'The critic\'s rooms', up: 10, to: 1, work: [11, 19], job: 'reviewing the weather', at: ['stage', 'square', 'organ'], likes: ['The Five To Four', 'bridge'], party: 0.35, shy: 0.6, 'with': ['singer'],
                wants: 'To enjoy something, privately.',
                says: ['...I saw the end of the world. Two stars. It dragged in the middle...', '...I am told the afterlife is subtle. I found it thin...', '...she has been on that note since my first notebook. I have forty shelves of them now. They all say "still going"...', '...the dancers. Last night. When the music came. ...I have nothing prepared. I simply liked it. Do not print that...'],
                night: '...I stand here because of the acoustics. The dance is over there, yes. I had not noticed. It is very well lit...' },
            forecaster: { name: 'A weather forecaster', look: 'b_forecaster', home: 'The Weather House', up: 5, to: 21, work: [6, 16], job: 'reading the gauges, and saying sorry to them', at: ['gauges', 'square'], likes: ['organ', 'The Five To Four'], party: 0.35, 'with': ['photographer'],
                wants: 'To apologise.',
                says: ['..."mild," I said. "Mild, with sunny spells." I would like it known that I had a cold that day...', '...they were very nice about it. That is what stings...', '...I moved up the hill, to be nearer the weather. We have not spoken...', '...tomorrow: cold. You see? You see? Every day since. I have never been wrong again...'],
                night: '...clear skies overnight. I did not predict it. I just happened to look up. It is much less worrying like that...' },
            cartographer: { name: 'A cartographer', look: 'b_cartographer', home: 'The End House', up: 7, to: 21, work: [8, 18], job: 'surveying a wall, from inside it', at: ['endhouse', 'orchard', 'canalW'], likes: ['bridge', 'organ'], party: 0.25, shy: 0.4, 'with': ['photographer'],
                wants: 'To redraw the map now that everyone walks through walls.',
                says: ['...there are no dead ends now. It has taken all the skill out of it...', '...I have drawn a new map. It is a blank page, with "yes" on it...', '...I live at the edge. I had to. I had already printed "Nothing Past Here", and it looked rude not to stand by it...', '...a man asked me the way, and I said, "Through." I have never been so satisfied with an answer...'],
                night: '...I draw the stars in at night. They are the only ones who stay where I put them...' },
            cat: { name: 'A cat', look: 'b_cat', home: 'The door', cat: true, up: 6, to: 20, work: [8, 19], job: 'by the door', at: ['post'], likes: ['den', 'wharf'], party: 0, shy: 0.7, 'with': ['child'],
                wants: 'To be let through a door it could simply walk through.',
                says: ['...miaow. It is sitting beside a door. There is no wall. There has been no wall for centuries. It would like you to open the door...', '...you open the door. The ghost cat looks at it. The ghost cat looks at you. The ghost cat does not go through...', '...you shut the door. At once, there is a miaow from the other side of it...', '...it sits on your foot. You cannot feel it. You do not move for some time...'],
                night: '...it is on the wrong side of the door again. Both sides are the wrong side. It has checked...' }
        }
    };
}(SC));
