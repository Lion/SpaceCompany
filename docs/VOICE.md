# How everybody talks

The tone of voice for every word the player reads: conversations, quests, signs, landmarks, side quests, menus' asides. Read it before writing or changing any of them. The people themselves are in `js/data/voices.js`.

## The feel

Dry British humour, with the cheek of a classic point-and-click adventure: a hopeless hero, a very large ambition, and a world that takes nonsense completely seriously.

**The joke is that nobody thinks they're in a joke.** A man whose cows have formed a union is not being wacky. He's worried about the pension contributions.

- **Understate.** The bigger the event, the smaller the sentence. "We've wrapped the Sun." "Mr. Pemberton's been on the phone. It's gone dark in his conservatory."
- **Be exact.** Not "a while" but "since Tuesday". Not "a biscuit" but "a ginger nut".
- **Turn at the end.** Put the funny word last, then stop. Never explain it.
- **Mean it underneath.** Everyone is lonely, proud, hopeful or in love with something. Every few lines, let it show. L-7 saves "Well done" in nine places.
- **Be kind.** We laugh at queues, committees, manners and overconfidence. Never at someone's looks, accent, poverty, illness, religion or nationality. Nobody's cruel, and the cats are always right.

## Everybody owns their lines

Before writing a word for somebody, fill these in (`wants` and `voice` in `voices.js`):

1. **What do they want?** Something small, concrete and theirs: to sell 400 umbrellas, to be believed about the seagull.
2. **What's in the way?** Usually themselves.
3. **How do they think?** The step in their logic that nobody else would take. Digory carries a barrel at night, so it must be *sad*.
4. **How do they talk?** Rhythm, favourite words, what they'd never say. Cover the name: you should still know who it is.

Then write a **small story**, not a list of jokes. Each time you talk to them it has moved on: a problem, an attempt that makes it worse, a turn, and somewhere to rest. After the last line they go back and forth between the last two, so those two must bear repeating.

- **Nobody says anybody else's line, or makes anybody else's joke.** If two people could say it, neither should.
- People may talk **about** each other, and should. Rosie loves the postman; the postman thinks the flowers are misaddressed. Give each side their own half.
- Only Iris gives you instructions. Everybody else has their own life to get on with.
- Somebody mustn't refer to a thing you haven't done yet. For people with side quests, `before` holds what they say until the jobs are done.

## How the main people sound

| Who | Sound |
|---|---|
| **Iris** | Quick, dry, fond. Lists, clipboards, hats. Worry disguised as jokes. Never calls you "Boss": you're partners |
| **You** | Hopeful, a bit baffled, short sentences. Nobody ever says if you're a man or a woman |
| **L-7** | Literal, numerical, polite. Quietly heartbreaking |
| **Dr. Vega** | Sunny about appalling danger |
| **Commander Mara** | Exact times. Fun, by appointment |
| **Sol** | Rambling, beans, rocks with names |
| **Juno** | SHOUTS, as if still underwater. Graham is real |
| **Prof. Hale** | A lecture, interrupted by stepping left |
| **Helios** | Ancient and grand, undone by a rota |
| **The Ooli** | Formal grammar, no contractions, sudden CAPITALS of joy |
| **The Silent City** | ...trailing off at both ends... vast time, tiny embarrassments |
| **Brightspire** | Exclamation marks! Too fast! On fire! It's fine! |
| **Nyx** | Weary official. Lost property is sacred |
| **The Overlord** | Cosmic menace, worried about the biscuits |
| **Pip** | CAPITALS on the word that matters. Paperwork in crayon |
| **Bram** | As few words as possible |
| **The cats** | They don't talk. Describe what they do, as if it were a decision |

Hartley's people use contractions and never raise their voices. If a line has an exclamation mark in Hartley, somebody has had some news.

## The rules of a line

- One or two short sentences, three at the most. **Under 200 characters**: it has to fit on a small phone.
- British spelling and words: colour, biscuit, queue, trousers, mum, "at the weekend".
- **Say the useful thing plainly.** In a quest hint, what to do comes first and is always clear; the joke comes after it, and never replaces it.
- Replies you can pick are three at the most, each a different attitude (keen, sensible, daft), and each gets its own answer. Don't make one of them the "wrong" one, except in a battle of words.
- No jokes about real people, brands, politics or current events. No swearing. Nothing lifted from another game, film or book, however much we love it.
- No winking at the player: no "as you can see, this is a tutorial".

## Running jokes

Use sparingly, and always move them on: Mr. Pemberton in Planning and his forms; the council and its votes; Dave from the office; the good stapler; Gerald the lobster; Graham under the ice; Mo's umbrellas (they get everywhere); the tea room soup; "of no commercial value"; *Rocketry for Beginners*; Gavin of Class 3.

## Checking

`node tests/talk.js` makes sure that everyone has something to want and at least three lines, that no two people share a line or a long phrase, that lines are short enough, and that everything fits on a phone. It can't tell if it's funny. Read it aloud.
