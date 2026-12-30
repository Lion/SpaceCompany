/* Titan: who lives at Camp Sidestep, and what they say. (See europa.js for the fields, docs/worlds/OUTER.md for the plan.) */
(function (SC) {
    'use strict';
    SC.data.worlds = SC.data.worlds || {};
    SC.data.worlds.titan = {
        folk: {
            hale: { home: 'The field lab', up: 7, to: 23, work: [8, 20], job: 'lecturing, from slightly to the left', at: ['post'], likes: ['letters', 'shore'], pub: 0.3, with: ['ti_posy'],
                night: 'Night lectures are compulsory. There\'s nobody here, I know. That\'s why there\'s so little marking.' },
            ti_fergus: { name: 'Fergus Oake', look: 'ti_fergus', home: 'The Foghorn', up: 10, to: 2, work: [12, 0], job: 'on the foghorn', at: ['The Foghorn', 'point'], likes: ['shore', 'stove'], pub: 0.4, shy: 0.3, with: ['ti_dilys'],
                wants: 'To find out who is answering the foghorn.',
                says: ['I blow the horn on the hour. Then, about a minute later, somebody blows back. There\'s nobody over there. I\'ve checked the list.', 'They say it\'s an echo. I did two short and a long. I got back two short, a long, and a sort of a cough.', 'I asked them, on the horn, what they wanted. It took all morning. They said, "WHAT DO YOU WANT?" Well. Nobody\'d asked me that in years.',
                    'We do the crossword now. I give them the clue at noon. The answers come in with the tide. They\'re very good on rivers.', 'I\'ve stopped wondering who it is. If I knew who it was, I\'d have to dust.', 'That\'s them now. Six letters. "Friend", I expect. It usually fits.'],
                night: 'Fog\'s thicker after dark. You\'d not think it could be, but it makes the effort.' },
            ti_dilys: { name: 'Captain Dilys Marsh', look: 'ti_dilys', home: 'The Boathouse', up: 5, to: 21, work: [6, 16], job: 'nearly setting off', at: ['jetty', 'The Boathouse'], likes: ['shore', 'point', 'stove'], pub: 0.65, with: ['ti_fergus'],
                wants: 'To be the first person to sail across Lake Marmalade. Has not yet floated.',
                says: ['Nobody\'s ever sailed that lake. It\'s liquid methane. It\'s half as thick as water, so a boat needs to be twice as hopeful.', 'I launched her on Tuesday. She went straight down, with great dignity. I was in a queue behind my own hat.', 'I\'ve made her wider. She\'s now wider than she is long. She\'s less of a boat and more of a rumour of a floor.',
                    'She floats! She\'s floating! Nobody say anything! Nobody BREATHE!', 'I went out as far as the rope, looked at the other side, and came home for my tea. It\'ll keep. It\'s nice to have somewhere left to go.', 'No matches past the red post. I shan\'t say it twice. The last lake heard it once.'],
                night: 'I\'m only checking the knots. She pulls, at night. I think she can hear that horn.' },
            ti_wren: { name: 'Wren Addlestone', look: 'ti_wren', home: 'The Perch', up: 6, to: 21, work: [8, 16], job: 'waiting for a bit of wind', at: ['perch', 'duneTop'], likes: ['duneTop', 'shore', 'camp'], pub: 0.45, with: ['ti_gil'],
                wants: 'To fly, by flapping. On Titan this is entirely possible, which has taken away the excuse.',
                says: ['The air\'s that thick here, and you weigh so little, that you could fly by flapping. That\'s physics. I\'ve built the wings. I\'m just doing up my boots.', 'I\'ve been doing up my boots since the spring. They\'re very well done up.', 'It\'s not the falling. You fall at a stroll here. It\'s that everybody\'s so NICE about it. They\'ve brought chairs.',
                    'I went at four in the morning, when nobody was looking. I flapped. I went up! I went over the lab! I waved at the Professor, and she gave me a C.', 'I go most days now. You can see the whole word from up there. It really does say sorry.', 'You could borrow them. They\'re by the ladder. They fit anybody who\'s stopped arguing.'],
                night: 'I don\'t fly after dark. I tried it, and I came down in what turned out to be the soup.' },
            ti_gil: { name: 'Gil Tansy', look: 'ti_gil', home: 'The Laundry', up: 6, to: 22, work: [7, 18], job: 'getting it nearly white', at: ['The Laundry', 'line'], likes: ['stove', 'camp'], pub: 0.55, with: ['ti_wren'],
                wants: 'One white shirt, on a moon where everything turns orange.',
                says: ['It goes on the line white. I turn round to get a peg. It\'s orange. I\'ve got nine pegs, and I\'ve never used the tenth.', 'I tried washing it in the dark, so it wouldn\'t notice.', 'I dyed one orange, to see what would happen. It went a different orange. It was showing off.',
                    'The Professor asked for her white coat back. I handed her an orange coat and a very white envelope. In the envelope was an apology.', 'I\'ve got it! Everything\'s orange. The sky, the sand, the tea. So if everything\'s orange, orange is what white IS. I\'ve done it. I\'ve been brilliant for years.', 'Mind that sheet. It\'s spotless. You\'ll have to take my word for which one.'],
                night: 'I bring it all in at sundown. If you leave a vest out overnight here, it comes back with opinions.' },
            ti_posy: { name: 'Posy Thrupp', look: 'ti_posy', home: 'The Student Hut', up: 8, to: 23, work: [9, 18], job: 'on a field trip', at: ['letters', 'letterY', 'camp'], likes: ['stove', 'monolith'], pub: 0.6, with: ['hale'],
                wants: 'An A. Is the Professor\'s tenth student, and has not been told the course finished three years ago.',
                says: ['I\'m Student Ten. I was late to register. I\'ve been to every lecture since. It\'s a very small class. It\'s me.', 'She\'s given me a B for flinching. I\'m not flinching, I\'m taking notes with my whole body.', 'I found the timetable. The course ended three years ago. I put it back under the rock. It\'s a really good rock.',
                    'I told her I knew. She said, "And you came anyway?" and wrote something down. She wouldn\'t show me. She stepped left, and she was smiling.', 'A minus! The minus is for my hat.', 'My next essay\'s on who\'s throwing them. I think it\'s somebody who missed, a long time ago, and hasn\'t got over it.'],
                night: 'I read by helmet lamp till one lands. If it\'s a big one, that\'s the end of the chapter.' }
        }
    };
}(SC));
