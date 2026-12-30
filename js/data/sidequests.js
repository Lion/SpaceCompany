/*
 * Side quests: optional jobs for the people you meet, for while your machines
 * tick away. Givers stand still with a gold "?" over them; once you've done
 * the job, a green tick shows where to hand it in.
 *
 *   type 'deliver': bring them resources (cost), which they take
 *   type 'fetch':   find a lost thing (item: { map, sprite, name }) and bring it back.
 *                   It appears somewhere out in the world once you accept
 *   type 'find':    discover a landmark (landmark: its id, on map)
 *   type 'talk':    take a message to someone (target: their npc id), then come back
 *   type 'chain':   an errand from person to person (steps: [{ who: npc id, todo, lines }]), then come back
 *   type 'duel':    a battle of words. rounds: [{ line, replies, best, answers }]: best is the number of the
 *                   reply that wins the round, and there's an answer to each. need: how many to win
 *   type 'cats':    meet every cat in the valley
 *
 *   requires: { quest: main quest index reached, flag, visited: map id }
 *   reward:   resources; rewardFlag: a lasting perk (see SC.perk); xp
 *   intro / reminder / thanks: what the giver says. Lines work as in SC.say (js/ui/dialogue.js);
 *             a reply with { run: later } puts the job off
 */
(function (SC) {
    'use strict';

    function later() { SC.decline(); }
    var NO = { end: true, run: later };

    SC.data.sideQuests = {
        /* ---------- Hartley, the village on Earth ---------- */
        firewood: { title: 'Firewood for Tom', type: 'deliver', cost: { wood: 20 }, requires: { quest: 2 },
            intro: ['You\'ll be the one who took on Gus\'s farm. Farmer Tom. We\'re neighbours, if you ignore the river, the hill, and the mile and a half.',
                'Gus always kept me in firewood. We had an arrangement.',
                { ask: [['What was the arrangement?', ['He\'d give me firewood, and I\'d stop asking for firewood. 20 Wood, it was.']],
                    ['Did you give him anything back?', ['Company. Whether he wanted it or not. 20 Wood, it was.']],
                    ['You\'ve got a barn full of wood.', ['That\'s not firewood, that\'s a barn. 20 Wood, if you can spare it.']]] }],
            reminder: '20 Wood, when you have it. No rush. I\'ll just be here. In the cold. With my knees.',
            thanks: ['Ah, that\'s grand. That\'ll last me till teatime.', 'Have this Metal. Found it ploughing. It was the plough.'], reward: { metal: 30 }, xp: 8 },
        fence: { title: 'Mending fences', type: 'deliver', cost: { wood: 40, metal: 20 }, requires: { quest: 3 }, after: 'firewood',
            intro: ['Something\'s been knocking my fences down in the night.', 'I don\'t like to point the finger. But it says "moo".',
                { ask: [['You think it\'s one of your cows?', ['I think it\'s ALL of my cows. They\'re organised. There\'s a rota.']],
                    ['Have you tried talking to them?', ['They want a union. I said over my dead body. They went very quiet.']]] },
                'Bring me 40 Wood and 20 Metal and I\'ll build a fence that\'ll hold them. Till Thursday.'],
            reminder: '40 Wood and 20 Metal. Hurry. One of them\'s got a pencil behind her ear.',
            thanks: ['Good as new. They\'ve agreed to talks.', 'Take these Gems. My grandmother found them down the well. She was looking for my grandfather.'], reward: { gem: 20 }, xp: 12 },
        marrow: { title: 'The marrow affair', type: 'chain', requires: { quest: 6 }, after: 'fence',
            intro: ['Can you keep a secret? Good. It\'s the Vegetable Show on Saturday.', 'Old Ned\'s won Best Marrow nineteen years running. I need to know how big it is this year.',
                { ask: [['You want me to spy on a vegetable?', ['I want you to happen to walk past a vegetable. With a tape measure.']],
                    ['Why not just ask him?', ['ASK him? What are we, savages?']],
                    ['I want nothing to do with this.', ['That\'s exactly what a good spy would say. You\'re hired.']],
                    ['Not today, Tom.', ['Aye. Lie low. They\'ll be watching.'], NO]] },
                'He\'s down on the west quay. Act natural.'],
            reminder: 'Old Ned. West quay. Marrow. Act natural.',
            steps: [
                { who: 'ned', todo: 'Find out about Old Ned\'s marrow, on the west quay', lines: ['Lovely day for it.', { me: 'I was just passing. Naturally. Do you, er, grow anything?' },
                    'Tom sent you, didn\'t he. I can see the tape measure.', 'Between you, me and the gull: there\'s no marrow. There hasn\'t been since 1998. It\'s a draught excluder. I paint it.',
                    { ask: [['You\'ve won nineteen years with a draught excluder?', ['Nobody ever cuts it open. It\'d be rude.']], ['That\'s cheating!', ['It\'s art. Bram does the varnish.']]] },
                    'Tell Tom it\'s four foot long and I sing to it. And find out what the Reverend\'s judging on, over at the school. Mrs. Okafor does the forms.'] },
                { who: 'okafor', todo: 'Ask Mrs. Okafor how marrows are judged', lines: ['The marrow category? You as well? That\'s the fourth person this morning. One of them was wearing a false moustache. It was Tom.',
                    'I\'ll tell you what I told him. Best Marrow is judged on size, shape, and not being a draught excluder.', 'We all know, dear. It\'s just that nobody else ever enters.'] }],
            thanks: ['FOUR FOOT? And he SINGS to it?', { ask: [['It\'s a draught excluder, Tom.', ['...', 'Nineteen years. Nineteen years I\'ve been frightened of a draught excluder.', 'I\'ve got a rolled-up carpet that\'ll wipe the floor with him.']], ['It\'s magnificent. You\'ll never beat it.', ['Then I\'ll lose with honour. Like my father, and his father, and his marrow.']]] }, 'For your trouble. And your silence.'], reward: { gem: 25, wood: 60 }, xp: 18 },
        queue: { title: 'The queue', type: 'chain', requires: { quest: 4 },
            intro: ['Thank goodness. There\'s a queue outside my shop.', { me: 'Isn\'t that good?' }, 'It\'s not FOR my shop. Nobody knows what it\'s for. It\'s been there since Tuesday. People keep joining.',
                { ask: [['Can\'t you ask them to move?', ['Ask people to leave a queue? In THIS country?']], ['I might join it, actually.', ['No! That\'s how it gets you!']], ['Let me deal with a rocket first.', ['Fine. It\'ll still be here. That\'s the trouble with it.'], NO]] },
                'Find out who started it. I\'ve heard Farmer Tom was near the back.'],
            reminder: 'It\'s got a queue marshal now. Somebody\'s selling programmes. Hurry.',
            steps: [
                { who: 'tom', todo: 'Ask Farmer Tom, up at his barn, who he was behind', lines: ['The queue? Oh, I was in it for two days. Lovely atmosphere.', { me: 'What was it for?' }, 'I didn\'t like to ask. I was behind Bram. He looked as if he knew.'] },
                { who: 'bram', todo: 'Ask Bram the blacksmith who he was behind', lines: ['I don\'t queue. I stood still, and there were people in front of me.', { me: 'So you queued.' }, '...I was behind Old Ned. Ask him. And I was NOT queueing.'] },
                { who: 'ned', todo: 'Ask Old Ned, at the very front, what the queue is for', lines: ['A queue? No, I stopped outside Mo\'s to get my breath back.', 'Then somebody stood behind me. Then somebody stood behind THEM. I didn\'t want to make a fuss.', { me: 'You\'ve been getting your breath back since Tuesday?' }, 'Well, I couldn\'t leave. I was at the front. I\'ve never been at the front of anything.'] }],
            thanks: ['It was for NOTHING? Three days, for NOTHING?', 'Don\'t tell them. They\'d be heartbroken. I\'ve put a jar of humbugs at the front and told them that\'s it.', 'They clapped. One man wept. Here, for your trouble.'], reward: { gem: 12, metal: 30 }, xp: 15 },
        biscuit: { title: 'Where\'s Biscuit?', type: 'fetch', requires: { quest: 1 },
            item: { map: 'earth', sprite: 'questCat', name: 'Biscuit the cat', at: [28, 81] },
            intro: ['Have you seen Biscuit? He\'s my cat! He\'s orange and round and he\'s been gone since YESTERDAY.', 
                { ask: [['There\'s an orange cat by the fishmonger\'s.', ['That\'s MARIO. Mario is orange and a CRIMINAL. Biscuit is orange and ROUND.']],
                    ['How round, exactly?', ['He got stuck in a bucket. Then we got the bucket off and he was still that shape.']],
                    ['Is there a reward?', ['I\'ve got a gem, half a sherbet, and a tooth. It\'s my tooth.']]] },
                'He goes up on the west cliff to shout at the gulls. I\'m not allowed that high on my own. Please find him!'],
            reminder: 'Biscuit! Orange! Round! Up the steps from the west quay, on the cliff, shouting at gulls!',
            thanks: ['BISCUIT! You found him! He smells of fish. He ALWAYS smells of fish. We don\'t even give him fish.', 'I drew you a picture of a rocket. That\'s you on fire. Not in a bad way.', 'And here are my Gems. You can\'t have the tooth.'], reward: { gem: 12 }, xp: 10 },
        cats: { title: 'The cat census', type: 'cats', requires: { quest: 2 }, after: 'biscuit',
            intro: ['I\'m doing a CENSUS. It\'s when you count everybody and write it down and then the government knows.', { me: 'The government wants to know about cats?' }, 'They WILL.',
                'There\'s Otto, Mario, Nova, Cosmo, Molly and Luna. You have to meet every one of them PROPERLY. With stroking.',
                { ask: [['Where do I find them?', ['Otto\'s over at your rockets, he likes everybody. Mario\'s wherever there\'s fish and nobody looking.', 'Nova\'s their mum, she\'s up by the fountain. Molly\'s outside the chip shop. She\'s ALWAYS outside the chip shop.', 'Cosmo\'s up at the lake and she\'s shy. You have to stand REALLY still.', 'And Luna\'s my friend Tallie\'s. Moon Cottage, on West Hill. We have to WHISPER there. I\'m not good at it.']],
                    ['Why can\'t you do it?', ['I\'m in CHARGE.']]] }],
            reminder: 'Otto: rockets. Mario: fish. Nova: fountain. Molly: chips. Luna: Moon Cottage, West Hill, SHH. Cosmo: the lake, and stand REALLY still.',
            thanks: ['All six? Even COSMO? Nobody gets Cosmo!', 'I\'ve written it in the book. "Cats: 6. Good: 6."', 'You\'re an Honorary Cat now. It means you can sit on things and nobody\'s allowed to move you.'], reward: { gem: 20 }, rewardFlag: 'honoraryCat', rewardText: 'Honorary Cat: walk 10% faster, for no reason at all', xp: 20 },
        ore: { title: 'Fuel for the forge', type: 'deliver', cost: { metal: 30 }, requires: { quest: 2 },
            intro: ['Bram. Blacksmith.', { ask: [['Nice to meet you, Bram.', ['Is it.']], ['Lovely forge.', ['It\'s hot, it\'s loud, and it\'s full of metal. It\'s a forge.']], ['You don\'t say much, do you?', ['No.']]] },
                'I need 30 Metal. I\'d give you a speech about it, but I\'ve just given you one.'],
            reminder: '30 Metal.',
            thanks: ['Good iron. I\'m very moved.', 'That\'s my moved face. Have some timber. It\'s in the way.'], reward: { wood: 40 }, xp: 8 },
        pickaxe: { title: 'A proper pickaxe', type: 'deliver', cost: { metal: 60, gem: 20 }, requires: { quest: 4 }, after: 'ore',
            intro: ['Show me that pickaxe.', '...', 'I\'ve seen sharper bread.',
                { ask: [['It was Great-Uncle Gus\'s.', ['Aye. He stirred his tea with it.']], ['It does the job.', ['So does a spoon, if you\'ve got till Christmas.']]] },
                'Bring me 60 Metal and 20 Gems and I\'ll make you a real one.'],
            reminder: '60 Metal, 20 Gems. Don\'t bring the old one back in here. It upsets the hammers.',
            thanks: ['There. Balanced. Sharp. Gem-tipped.', 'I\'ve called it Susan. Don\'t ask.'], rewardFlag: 'betterPick', rewardText: 'Susan, a gem-tipped pickaxe: harvest 25% faster', xp: 15 },
        stargazer: { title: 'Gus\'s telescope', type: 'find', landmark: 'telescope', map: 'earth', requires: { quest: 2 },
            intro: ['Ah, Gus\'s great-niece, or nephew, or... I\'m so sorry, I\'ve been looking at that helmet for a full minute and I still can\'t tell. Mrs. Okafor. I teach at the school.',
                'Gus used to let the children look through his telescope. He told them the Moon was his, and they could have a go on it if they were good.',
                'It\'s still up on Telescope Hill, by the lake, if the wind hasn\'t had it. Would you go and see?'],
            reminder: 'Telescope Hill: over the bridge, then north-east at the crossroads. If you reach Space, you\'ve gone too far.',
            thanks: ['It\'s still there? Oh, wonderful. I\'ll take the class up on Friday. I\'ll need nine adults, two whistles and a rope.', 'The children collected these for "the space person". That\'s you. There was a vote.'], reward: { gem: 20 }, xp: 12 },
        postcard: { title: 'A postcard for Iris', type: 'talk', target: 'ada', requires: { quest: 3 },
            targetLines: ['For me? From Class 3?', '"Dear Foreman Iris, please may we go to space. We have our own sandwiches. Love, Class 3. P.S. Gavin is not coming, he knows what he did."',
                { ask: [['What did Gavin do?', ['It doesn\'t say. I think that\'s worse.']], ['Are you crying?', ['It\'s the dust. There\'s a lot of dust. It\'s a building site.']]] }, 'Tell them one day. All of them. Even Gavin.'],
            intro: ['Would you give this to your foreman? The children wrote her a postcard. I\'ve corrected the spelling, but not the sentiment.'],
            reminder: 'The postcard\'s for Foreman Iris, over at the launch site.',
            thanks: ['Even Gavin? He\'ll be beside himself. He usually is; it\'s why nobody can sit there.', 'Here\'s a little something from the school fund. We were saving for a roof.'], reward: { metal: 25, wood: 25 }, xp: 10 },
        overdue: { title: 'Slightly overdue', type: 'chain', requires: { quest: 7 }, after: 'postcard',
            intro: ['One more thing. I look after the library, in the Hall. It\'s about one of Gus\'s books. "Rocketry for Beginners".', 'It\'s a little overdue.',
                { ask: [['How overdue?', ['Forty-three years.']], ['Is there a fine?', ['Eleven thousand, two hundred and six pounds. And forty pence.']], ['Never heard of him.', ['You\'re wearing his hat in the photograph, dear.']]] },
                'We\'ll say no more about the fine if I get the book. He lent it to Bram. Nobody has dared to ask Bram.'],
            reminder: '"Rocketry for Beginners". Blue cover. Forty-three years. Bram had it last.',
            steps: [
                { who: 'bram', todo: 'Ask Bram about the library book', lines: ['Aye, I\'ve got it. It\'s under the short leg of the anvil.', { me: 'Can I have it back?' }, 'Then the anvil wobbles. I can\'t work with a wobble.', 'Bring me something just as thick and twice as hard, and it\'s yours. Try Mo. Ask about the rock cakes.'] },
                { who: 'mo', todo: 'Get something thick and hard from Mo\'s store', lines: ['A rock cake? To EAT? Nobody\'s ever... I mean, of course! Fresh today!', { ask: [['When you say fresh...', ['I said today. I didn\'t say which today.']], ['It\'s to hold up an anvil.', ['Oh thank heavens. I was worried about the insurance.']]] }, 'Take it. Two hands. Bend your knees.'] },
                { who: 'bram', todo: 'Take the rock cake to Bram', lines: ['Hm.', 'Bram hits the rock cake with a hammer. The hammer breaks.', 'Aye, that\'ll do. Here\'s your book. Page 94 has jam on it. That was Gus.', 'I read it, you know. The rocketry\'s nonsense. There\'s a lovely bit about a dog.'] }],
            thanks: ['There it is! Oh, look. He\'s written something inside the cover.', '"To whoever\'s next: the instructions are wrong from chapter four. Do it anyway. Gus."',
                'I think you had better keep it. I shall mark it as "lost, in space".'], reward: { science: 40, gem: 15 }, xp: 20 },
        gusStory: { title: 'The old well', type: 'find', landmark: 'well', map: 'earth', requires: { quest: 1 },
            intro: ['Gus and Mabel. Courting, they were, at the old crossroads well. Halfway between his farm and her house, so neither of them had to admit to walking over.',
                { ask: [['How long were they courting?', ['Eleven years. He was working up to it.']], ['Did you know him well?', ['Sixty years. He owed me a fiver for fifty-nine of them.']]] },
                'Go and see it. There\'s something carved on it. I held the lantern.'],
            reminder: 'The well\'s at the crossroads, over the bridge. Stone. Round. Hole in the middle.',
            thanks: ['You saw it? "G and M". Took him all night. He\'d started on a "J" before I reminded him.', 'He left this with me, for whoever came next. I\'ve taken out the fiver.'], reward: { gem: 10, metal: 20 }, xp: 10 },

        /* ---------- The Rocket & Anchor ---------- */
        manners: { title: 'After you', type: 'duel', requires: { quest: 5 }, need: 3,
            intro: ['Shh. See that door? Best door in the county. That\'s where they hold the championship.', { me: 'What championship?' }, 'The After-You. Two people, one doorway. First one through it LOSES.',
                'I\'ve been undefeated since I was nineteen. I once kept a man from Truro in the rain until he proposed. I turned him down. Politely.',
                { ask: [['I\'d like to challenge you.', ['Would you? How lovely. I\'m SO sorry about what\'s going to happen.']], ['I just came in for a ginger beer.', ['Of course you did, dear. You come back when you\'ve got some manners.'], NO]] }],
            start: ['Flo gets up. The pub goes quiet. You both arrive at the door at exactly the same moment.'],
            rounds: [
                { line: '"Oh! After YOU."', replies: ['"Cheers!"', '"No, no. After YOU."', '"Is it locked?"'], best: 1,
                    answers: ['You take half a step. The whole pub breathes in. Someone covers a child\'s eyes.', 'A solid opening. An old man nods into his beer.', 'Flo lets the silence do the work.'] },
                { line: '"I wouldn\'t DREAM of it. You were here first."', replies: ['"I\'m in no hurry at all. I like doors."', '"True, I was."', '"We could both go at once?"'], best: 0,
                    answers: ['"He likes doors," somebody whispers. "She\'s never faced a door-liker."', 'Factually correct. Socially, a disaster.', 'BOTH AT ONCE? A chair falls over. The umpire reaches for the rule book.'] },
                { line: '"But you\'ve got your hands full, my love."', replies: ['"They\'re empty, actually."', '"Then I\'ll hold the door. With my foot. All night, if need be."', '"Oh, thank you!"'], best: 1,
                    answers: ['You show her. It looks a bit like surrender.', 'With your FOOT. A slow clap starts by the fireplace.', 'NEVER say thank you! That\'s a receipt!'] },
                { line: 'Flo narrows her eyes. "Well, if you\'re SURE..."', replies: ['"I\'m sure."', '"Sorry."', '"I\'m only sure if you\'re sure. And I\'m sorry to be a bother."'], best: 2,
                    answers: ['Too quick. Certainty is terribly vulgar.', 'A brave gamble. A plain sorry, no trimmings. Not quite enough.', 'A double-sure with a sorry on top. Bosun Hicks has taken his hat off.'] }],
            lose: ['You find yourself outside. You don\'t remember going through the door. Nobody ever does.', 'Bad luck, dear. Have a think about your sorries, and come back whenever you like. After me, of course.'],
            reminder: 'Whenever you\'re ready, dear. No, no. Whenever YOU\'RE ready.',
            thanks: ['Flo has gone through the door. FLO has gone through the DOOR.', '"Well played," says Flo, from outside, in the rain. "I\'m not even cross." It is the most frightening thing you have ever heard.', 'The title is yours. Crowds will part for you now. They won\'t know why.'],
            rewardFlag: 'manners', rewardText: 'Impeccable manners: people get out of your way. Walk 10% faster', reward: { gem: 15 }, xp: 25 },
        lobster: { title: 'A lobster on the Moon', type: 'chain', requires: { visited: 'moon' },
            intro: ['You\'ve been to the Moon? Then I\'ve got a bet on. I say you can\'t get a lobster up there.', { ask: [['Why would I want to?', ['For a pasty.', { me: '...What sort of pasty?' }, 'NOW you\'re listening.']], ['Can the lobster breathe up there?', ['He\'ll have a bucket. I\'m not a monster.']], ['No lobsters. I have a policy.', ['Everybody has a policy till they\'ve met Gerald.'], NO]] },
                'His name\'s Gerald. Show him to somebody official, get it in writing, and there\'s a pasty in it. He likes the window seat.'],
            reminder: 'Gerald. Moon. Somebody official. Pasty.',
            steps: [{ who: 'l7', todo: 'Show Gerald the lobster to Unit L-7, on the Moon', lines: ['BEEP. Visitor detected. Visitor is... small. Visitor is... red.', 'Scanning. Ten legs. Two weapons. No paperwork.',
                { ask: [['This is Gerald. He\'s a lobster.', ['L-7 was not told about lobsters. L-7 has forty-one years of notes, and there is a lobster in none of them.']], ['He\'s the new manager.', ['L-7 suspected this day would come. Good morning, Gerald. The quarterly figures are on your desk.']]] },
                'Certificate printed: "LOBSTER, ONE. MOON, YES." Gerald has my stapler. Please do not make me ask for it back.'] }],
            thanks: ['"LOBSTER, ONE. MOON, YES." Signed, stamped, and... is that a stapler?', 'Well, a bet\'s a bet. One pasty. I\'ve had a bite. To check it.', 'Gerald\'s not going in the pot now. Look at him. He\'s seen things.'], reward: { metal: 80, gem: 30 }, xp: 25 },

        /* ---------- Mars Colony One ---------- */
        heaters: { title: 'Warm potatoes', type: 'deliver', cost: { methane: 40 }, requires: { visited: 'mars' },
            intro: ['Welcome to the greenhouse. That\'s Maris, that\'s Edward, that\'s Desiree, and that one\'s Keith.', { ask: [['You\'ve named the potatoes?', ['It\'s a long winter. It\'s six hundred and eighty-seven days.']], ['Don\'t you EAT them?', ['Shh! ...We say they\'ve gone to live on a farm.', { me: 'This is a farm.' }, 'That\'s what makes it so convincing.']]] },
                'The heaters are nearly out. 40 Methane would see us through. Keith\'s already gone a funny colour.'],
            reminder: '40 Methane. Keith says he can see a light.',
            thanks: ['Toasty! Look, Keith\'s sprouting. He\'s so happy.', 'Have some Titanium. We dug it up looking for more room for potatoes.'], reward: { titanium: 30 }, xp: 15 },
        roverPart: { title: 'A missing part', type: 'fetch', requires: { visited: 'mars' },
            item: { map: 'mars', sprite: 'questGear', name: 'a rover gear' },
            intro: ['Our rover\'s dropped a gear, somewhere out in the dust. No gear, no deliveries. No deliveries, no coffee.', 'We\'re on the emergency coffee. It\'s soil. We know it\'s soil. Nobody wants to be the one to say it.', 'Could you find it? It\'s shiny. Unlike everything else here. Including morale.'],
            reminder: 'A shiny gear, out in the red dust. Please. Day nine of the soil.',
            thanks: ['THE GEAR! Coffee is SAVED!', 'Commander Mara smiled. I saw it. It was brief, and she denied it, but there are witnesses.', 'Take some Silicon, we have loads.'], reward: { silicon: 30 }, xp: 15 },
        tea: { title: 'A proper cup of tea', type: 'deliver', cost: { ice: 20 }, requires: { visited: 'europa' }, after: 'roverPart',
            intro: ['I have to talk to you about something serious. A colonist asked me for a cup of tea.', { me: 'And?' }, 'I gave her a TALL one. With FOAM.', { me: '...' }, 'She said "lovely, thank you". She said it with her whole face shut.',
                { ask: [['You put the milk in first, didn\'t you?', ['There\'s an ORDER?']], ['Did you use boiling water?', ['It was quite warm!', { me: 'QUITE WARM?' }]], ['Foam?', ['With a little leaf drawn in it. Oh no. I see it now.']]] },
                'The water here tastes of rust. If I had 20 Ice, from Europa, I could make her a real one. I\'ve bought a kettle and everything.'],
            reminder: '20 Ice from Europa. I\'ve been practising. I\'ve stopped doing the leaf.',
            thanks: ['Kettle. Boiling. Bag. Four minutes. Milk. No leaf.', 'She drank it. She put the cup down. She said... "that\'s not bad, that".', { me: 'Theo, that\'s the highest honour there is.' }, 'I KNOW! I\'m going to lie down.'], reward: { titanium: 40, silicon: 40 }, xp: 20 },

        /* ---------- Ool-Kanar, Proxima b ---------- */
        mossbread: { title: 'Lost lunch', type: 'fetch', requires: { visited: 'proxima' },
            item: { map: 'proxima', sprite: 'questBread', name: 'Teeb\'s moss bread' },
            intro: ['Disaster! Catastrophe! I have dropped my lunch!', { ask: [['Is that all?', ['Is that ALL? Is that ALL? Have you SEEN lunch?']], ['I know how you feel.', ['You do. I can see it. You have a face that has lost a sandwich.']]] },
                'It is out past the city, by the green crystals. It is moss bread. It is green and fluffy. Well, it was fluffy when I last held it. In my arms.'],
            reminder: 'My moss bread! Out past the city! It will be so frightened!',
            thanks: ['MY BREAD! It is mostly still fluffy! It has a bite in it! Was that you? I do not wish to know!', 'Take some shiny stones. I have lots, and you cannot put moss butter on them. I have tried.'], reward: { exotic: 8 }, xp: 15 },
        smalltalk: { title: 'Lovely weather', type: 'duel', requires: { visited: 'proxima' }, after: 'mossbread', need: 2,
            intro: ['Friend! I have read about your planet. I wish to do the "small talk". It is where you say things that are not things.', { me: 'It\'s mostly about the weather.' }, 'We do not have weather. It has been Tuesday afternoon for nine billion years.',
                { ask: [['Then it\'s going to be difficult.', ['I LOVE difficult! Teach me!']], ['Let\'s do this another time.', ['Is THAT small talk? It hurt a little!'], NO]] }],
            start: ['I will speak, and you will say the correct nothing. I am ready!'],
            rounds: [
                { line: 'HELLO. IT IS THE SAME AS YESTERDAY.', replies: ['"Yes."', '"Mustn\'t grumble."', '"How do you FEEL about that?"'], best: 1,
                    answers: ['That is an ANSWER! I know the difference now!', '"Mustn\'t grumble!" But I want to! Oh, this is delicious.', 'FEEL? You said this was SMALL talk!'] },
                { line: 'My grandmother has been swallowed by a puddle.', replies: ['"Oh dear. Still, it\'s nice for the garden."', '"We must save her at once!"', '"Which puddle?"'], best: 0,
                    answers: ['Nice for the GARDEN! She would be so pleased! (She is fine. She does this.)', 'No no! You must only TUT! I have been reading!', 'You cannot ask WHICH! That is medium talk!'] },
                { line: 'Now I shall leave. How do I leave?', replies: ['"Just go."', '"Slap your knees, say \'Right!\', then stay for another forty minutes."', '"Goodbye."'], best: 1,
                    answers: ['Just GO? Like an ANIMAL?', 'RIGHT! ...I am still here! It WORKS!', 'So final! Are you dying?'] }],
            lose: ['I do not think that was nothing. I think some of that was something.', 'We shall try again! Mustn\'t... gribble?'],
            reminder: 'I am ready for more nothing!',
            thanks: ['I did it to the Council! I slapped my knees! They have NEVER seen anything like it!', 'The whole of the Great Eye has been leaving for two hours! Nobody has gone! It is WONDERFUL!'], reward: { exotic: 12 }, xp: 20 },
        firstWelcome: { title: 'The First Welcome', type: 'find', landmark: 'plaza', map: 'proxima', requires: { visited: 'proxima' },
            intro: ['I am Ossa, keeper of the archive. All visitors must see the First Welcome. It is tradition.', { me: 'How many visitors have you had?' }, 'Counting you?', { me: 'Yes.' }, 'Twelve. In four hundred years. We are EXTREMELY ready for you.', 'Find the fountain in the great plaza and read what it says.'],
            reminder: 'The fountain, in the great plaza. Read the plaque. Take your time. We have built a gift shop.',
            thanks: ['Now you are truly welcome. Before, you were only quite welcome.', 'Take this. The gift shop has never sold anything, and we did not wish to seem pushy.'], reward: { exotic: 6, gold: 20 }, xp: 15 },
        greetings: { title: 'Greetings to the Watcher', type: 'talk', target: 'watcher', requires: { visited: 'proxima', quest: 38 }, after: 'firstWelcome',
            targetLines: ['...greetings? From the People of the Red Sun?', '...they wrote to me, once. Nine hundred years ago. I have been meaning to reply...', { ask: [['It\'s easily done.', ['...it has been on my list. It is a very long list. It is the only thing on it...']], ['Nine HUNDRED years?', ['...I wanted to find the right card...']]] }, '...tell them thank you. Tell them I am well. Tell them... sorry for the delay...'],
            intro: ['The old records speak of a Watcher, on the dim star. We sent a letter. We have not heard back.', 'It has only been nine hundred years. We do not wish to nag. But if you were passing?'],
            reminder: 'Our greetings, to the Watcher on Barnard\'s World. Casually. As if we had not been waiting.',
            thanks: ['"Sorry for the delay!" The Watcher REPLIED!', 'I must write back at once. No. That would look too keen. I shall wait two hundred years.', 'Take these, with our gratitude.'], reward: { exotic: 20, antimatter: 5 }, xp: 25 },
        zorlCargo: { title: 'Zorl\'s cargo', type: 'deliver', cost: { titanium: 150, silicon: 80 }, requires: { visited: 'proxima' },
            intro: ['I am Captain Zorl, terror of the merchant fleet!', { ask: [['How big is the fleet?', ['It is the one ship.']], ['What happened to your ship?', ['I hit a moon.', { me: 'How do you hit a moon?' }, 'It was ALREADY THERE when I arrived!']], ['Terror?', ['The other captains are terrified. Mostly when I am parking.']]] },
                'I need a new hull: 150 Titanium and 80 Silicon. I pay in Antimatter. Do not shake it.'],
            reminder: '150 Titanium and 80 Silicon. The moon has not apologised.',
            thanks: ['A fine hull! Stronger! Shinier! I shall go and show it to the moon.', 'Your Antimatter. I may have shaken it.'], reward: { antimatter: 15 }, xp: 20 },

        /* ---------- The Silent City, Barnard's World ---------- */
        musicBox: { title: 'The music box', type: 'fetch', requires: { visited: 'barnard' },
            item: { map: 'barnard', sprite: 'questMusicBox', name: 'a frozen music box' },
            intro: ['...there was a music box... it played the song we danced to, before the cold...', { ask: [['What was the song?', ['...I only remember the tum. Not the tiddle. A thousand years, with only the tum...']], ['I\'ll find it for you.', ['...the living are very decisive. I had forgotten...']]] }, '...it is out in the ice, beyond the city...'],
            reminder: '...tum... tum... no. It is not the same without the tiddle...',
            thanks: ['...oh...', '...tum tiddle tum...', '...we remember now. All the steps. Even poor Aldous, and he never knew them the first time...', '...take these. We have no use for them. Only for the song...'], reward: { exotic: 12, ice: 50 }, xp: 20 },
        fountainIce: { title: 'The frozen fountain', type: 'deliver', cost: { ice: 80 }, requires: { visited: 'barnard' },
            intro: ['...the fountain froze, mid-splash. I was standing next to it...', '...I had just said "it\'s turned a bit chilly". They were the last words spoken in this city. I have had a thousand years to think of better ones...', '...bring me 80 Ice, and I will carve it into water again...'],
            reminder: '...80 Ice, for the fountain. No hurry. I have been told I am very patient. Mostly by myself...',
            thanks: ['...it flows. In our memory, it flows...', '...and I have thought of some better last words. "Mind the step." You see? Practical...'], reward: { exotic: 10, meteorite: 20 }, xp: 18 },

        /* ---------- Brightspire, Sirius Prime ---------- */
        emberPet: { title: 'A runaway spark', type: 'fetch', requires: { visited: 'sirius' },
            item: { map: 'sirius', sprite: 'questEmber', name: 'Flicker the spark' },
            intro: ['Flicker\'s run off! He\'s my pet spark! He\'s warm and orange and he sets fire to things, but only when he\'s HAPPY.', { ask: [['What sets him off?', ['Balls. Sticks. Visitors. Tuesdays.']], ['And when he\'s sad?', ['Then he goes out! So we keep him VERY happy!']]] }, 'He\'ll be rolling in the crystal fields. Please bring him home before he meets anything curtainy.'],
            reminder: 'Flicker\'s a little flame, out in the crystal fields! If you smell burning, you\'re warm! If YOU\'RE burning, you\'ve found him!',
            thanks: ['FLICKER! Bad spark! Who\'s a bad spark? WHO\'S a bad spark? You are! Yes you ARE!', 'He likes you! You can tell, because of your sleeve. Here, have some Plasma. He made it. We don\'t talk about how.'], reward: { plasma: 25 }, xp: 20 },
        cinderLamps: { title: 'Lamps for Brightspire', type: 'deliver', cost: { plasma: 30 }, requires: { visited: 'sirius' },
            intro: ['I\'m the lamplighter. Proud tradition. There\'s only one small problem.', { me: 'It never gets dark here?' }, 'It never gets dark here.', { ask: [['Then why have street lamps?', ['Have you ever tried telling a committee?']], ['That must be a quiet job.', ['I lit one in 1840, their time. There were speeches.']]] }, 'They\'ve run out all the same, and there\'s an inspection. Could you spare 30 Plasma?'],
            reminder: '30 Plasma. The inspector\'s coming. He\'s bringing sunglasses.',
            thanks: ['Every lamp lit! You can\'t see a single one! It\'s PERFECT!', 'Take this Meteorite. We use it for doorstops. We haven\'t got doors.'], reward: { meteorite: 40, exotic: 6 }, xp: 18 }
    };

    // Lasting perks from side quests
    SC.data.perks = {
        betterPick: { harvestSpeed: 1.25 },
        manners: { walkSpeed: 1.1 },
        honoraryCat: { walkSpeed: 1.1 }
    };
}(SC));
