// The Nickel's programme (plan: docs/BOOKS_AND_PICTURES.md). The Nickel was a real picture theatre in the old
// Mechanics' Institute on Carleton Street, Saint John. These one-reel comedies are INVENTED for the game: fast,
// visual 1910 slapstick with short Grade 4 intertitles and interactive "HOLD THE REEL!" cliffhangers.
//
// A film is a list of shots, played in order by js/desk/film.js:
//   { title, sub }                       main title card
//   { card }                             short Grade 4 intertitle (4–12 words)
//   { big }                              loud, shouted intertitle
//   { scene, len?, music?, sfx? }        animated silent-film scene in filmart.js (sfx: [[time, soundName], ...])
//   { choice, scene, ask, options, answer, wrong, right }
//                                        "HOLD THE REEL!" interactive cliffhanger over the paused scene
//   { slide, lines }                     lantern slide (the illustrated song)
//   { end, credit }                      "The End" card

export const THEATRE = {
  name: 'The Nickel',
  where: 'Carleton Street · Saint John, N.B.',
  week: 'Week of Monday, May 16th, 1910',
  price: 'Admission · One Nickel',
  pianist: 'At the piano: Mr. Hector Doyle', // invented
  memorial: ['In memory of', 'His Majesty King Edward VII', '1841 – 1910'],
};

const INVENTED = 'An invented picture, made for The Bottom Shelf. Its people never lived. The Nickel was real.';

export const FILMS = [
  {
    id: 'labels',
    title: 'The Night the Labels Blew Away',
    kind: 'A Museum Sneeze Comedy',
    skill: 'Why museums use labels and catalogue numbers.',
    shots: [
      { title: 'The Night the Labels Blew Away', sub: 'A Museum Sneeze Comedy, in One Reel' },
      { card: '1910. The museum is neat and tidy. Every single item has a label.' },
      { scene: 'labQuiet' },
      { card: 'Then a fuzzy moth tickles the janitor’s nose…' },
      { big: 'AH… AH… ACHOO!!' },
      { scene: 'labSneeze', sfx: [[0.4, 'sneeze'], [1.2, 'whoosh']] },
      { card: 'Next morning, visitors walk in. Nobody knows what ANYTHING is!' },
      { scene: 'labChaos', sfx: [[1.0, 'boing'], [2.6, 'boing']] },
      {
        choice: true,
        scene: 'labChaos',
        ask: 'The labels are gone! How can the Archivist find out what each item really is?',
        options: [
          'Check the big catalogue book using each item’s number',
          'Make up funny names for them',
          'Hide them in the closet',
        ],
        answer: 0,
        wrong: 'Ha! Calling a whale bone a Giant Banana makes the crowd giggle—try again!',
        right: 'Bravo! Every museum item has its own number in the catalogue book!',
      },
      { scene: 'labBook', sfx: [[0.8, 'page'], [2.4, 'stamp']] },
      {
        choice: true,
        scene: 'labBook',
        ask: 'Help write the new label for Item #42! Which label is best?',
        options: [
          'Big white bone',
          'Whale Bone · Bay of Fundy, 1888',
          'Found near water',
        ],
        answer: 1,
        wrong: 'Wait—that label does not tell What, Where, and When! Try again!',
        right: 'Spot on! A good label tells what it is, where it came from, and when!',
      },
      { scene: 'labFixed', music: 'agitato', sfx: [[0.8, 'stamp'], [1.7, 'stamp'], [2.6, 'stamp'], [3.8, 'applause']] },
      { end: true, credit: INVENTED },
    ],
  },
  {
    id: 'avalanche',
    title: 'The Great Paper Avalanche',
    kind: 'A Filing Disaster',
    skill: 'Why archivists file papers A to Z by who made them.',
    shots: [
      { title: 'The Great Paper Avalanche', sub: 'A Filing Disaster, in One Reel' },
      { card: 'Meet Dudley the clerk. He hates putting papers away.' },
      { scene: 'avaDump', sfx: [[0.6, 'whoosh'], [1.6, 'whoosh'], [2.6, 'whoosh']] },
      { card: 'Suddenly, the Mayor bursts in! The old city bridge is shaking!' },
      { big: '“FIND ENGINEER HILL’S MAP!”' },
      { scene: 'avaMayor', sfx: [[0.5, 'horn']] },
      { scene: 'avaCrash', sfx: [[0.9, 'crash'], [1.9, 'boing']] },
      {
        choice: true,
        scene: 'avaCrash',
        ask: 'Everyone is buried in paper! Why can’t they find Engineer Hill’s map?',
        options: [
          'Because a giant pile has no order',
          'Because old maps are too heavy',
          'Because the Mayor forgot his hat',
        ],
        answer: 0,
        wrong: 'Even with ten helpers, nobody can search a paper mountain! Try again!',
        right: 'Exactly! Without order, you can never find a paper when you need it!',
      },
      { card: 'Enter the Archivist—with A-to-Z filing drawers!' },
      { scene: 'avaSort', music: 'agitato', sfx: [[0.7, 'whoosh'], [1.5, 'stamp'], [2.3, 'whoosh'], [3.1, 'stamp']] },
      {
        choice: true,
        scene: 'avaSort',
        ask: 'Quick! The map was made by Engineer HILL. Which drawer has it?',
        options: [
          'Drawer B (for Bridge)',
          'Drawer H (for Hill)',
          'Drawer M (for Map)',
        ],
        answer: 1,
        wrong: 'Oops! Opening that drawer only pops out a sleepy moth. File by WHO made it!',
        right: 'YES! Papers are filed by who made them—H for Hill!',
      },
      { scene: 'avaSave', sfx: [[1.0, 'ding'], [3.2, 'applause']] },
      { end: true, credit: INVENTED },
    ],
  },
  {
    id: 'pills',
    title: 'The Comet Pill Swindle',
    kind: 'A 1910 Comedy',
    skill: 'Ask “Who says so?” and read the whole page.',
    shots: [
      { title: 'The Comet Pill Swindle', sub: 'A 1910 Comedy, in One Reel' },
      { card: 'May 1910. Halley’s Comet glows in the sky. Everyone looks up!' },
      { scene: 'cometVillage' },
      { card: 'Enter Professor Gadge—selling “Magic Comet Pills”!' },
      { scene: 'gadgeArrives', sfx: [[0.8, 'horn']] },
      { big: '“COMET GAS WILL DOOM US ALL!”' },
      { scene: 'gadgeFlusters', sfx: [[1.6, 'boing']] },
      {
        choice: true,
        scene: 'gadgeFlusters',
        ask: 'Wait a minute! Why did Professor Gadge tear the newspaper in half?',
        options: [
          'To hide the part that says the comet is safe',
          'Because his coat pocket was too small',
          'To fold a paper boat',
        ],
        answer: 0,
        wrong: 'He is not folding boats—he is hiding half the truth! Try again!',
        right: 'Bingo! He only showed the scary half to sell his sugar pills!',
      },
      { card: 'Little Nell grabs the other half and reads ALL of it!' },
      { scene: 'paperInsert', sfx: [[1.4, 'page'], [3.0, 'ding']] },
      {
        choice: true,
        scene: 'paperInsert',
        ask: 'What is the smartest question to ask before buying Gadge’s pills?',
        options: [
          'Do they taste like peppermint?',
          'Who says so, and what did they really say?',
          'Can I buy ten boxes?',
        ],
        answer: 1,
        wrong: 'Peppermint tastes nice, sure—but it will not stop a comet! Try again!',
        right: 'Spot on! Always ask who says so and read the whole source!',
      },
      { big: '“OUR MONEY BACK!”' },
      { scene: 'gadgeChase', music: 'agitato', sfx: [[0.5, 'boing'], [1.8, 'whoosh'], [3.4, 'applause']] },
      { card: 'That night the whole town watches the real comet. Nobody even sneezes!' },
      { scene: 'cometTonight' },
      { end: true, credit: INVENTED },
    ],
  },
  {
    id: 'fish',
    title: 'The Fish That Grew',
    kind: 'A Very Tall Tale',
    skill: 'Primary (made at the time) vs. Secondary (made later).',
    shots: [
      { title: 'The Fish That Grew', sub: 'A Very Tall Tale, in One Reel' },
      { card: 'Saint John, 1880. Young Eli catches one tiny fish off the wharf.' },
      { scene: 'fishCatch', sfx: [[2.0, 'boing']] },
      { card: 'That same night, Eli writes it down in his diary.' },
      { scene: 'fishDiary', sfx: [[1.0, 'page']] },
      { card: 'Thirty years pass. Every time Grandpa Eli tells the tale, the fish grows…' },
      { big: '“IT WAS THIS BIG!”' },
      { scene: 'fishGrow', sfx: [[1.0, 'pop'], [2.4, 'pop'], [3.8, 'pop']] },
      {
        choice: true,
        scene: 'fishGrow',
        ask: 'A boy wants to know how big Eli’s fish REALLY was. Which source should we trust?',
        options: [
          'Eli’s 1880 diary written that very night',
          'A 1910 book that copied Grandpa’s tall tale',
          'A rumour from the wharf',
        ],
        answer: 0,
        wrong: 'That was made 30 years later, after the fish grew as big as a house! Try again!',
        right: 'Yes! Eli’s 1880 diary was written on the very day he caught it!',
      },
      { scene: 'fishStampP', sfx: [[1.8, 'stamp'], [3.0, 'pop']] },
      {
        choice: true,
        scene: 'fishStampS',
        ask: 'Now stamp the 1910 book written 30 years later. What kind of source is it?',
        options: [
          'PRIMARY (made at the time by someone who was there)',
          'SECONDARY (made later by someone who only heard about it)',
        ],
        answer: 1,
        wrong: 'The writer was not on the wharf in 1880—they wrote it 30 years later! Try again!',
        right: 'Got it! Made later from other tales = SECONDARY!',
      },
      { scene: 'fishEnd', sfx: [[1.2, 'applause']] },
      { end: true, credit: INVENTED },
    ],
  },
];

// The illustrated song: lantern slides (hand-coloured glass, so in colour), with the words. The chorus only.
export const SONG = {
  id: 'song',
  title: 'Take Me Out to the Ball Game',
  kind: 'Illustrated Song · Everybody Sing!',
  shots: [
    { slide: 'songTitle', lines: ['Illustrated Song', '“Take Me Out to the Ball Game”', 'Words by Jack Norworth · Music by Albert Von Tilzer · 1908', 'Everybody sing the chorus!'] },
    { slide: 'songCrowd', lines: ['Take me out to the ball game,', 'Take me out with the crowd;'] },
    { slide: 'songPeanuts', lines: ['Buy me some peanuts and Cracker Jack,', 'I don’t care if I never get back.'] },
    { slide: 'songHall', lines: ['Let me root, root, root for the home team,', 'If they don’t win, it’s a shame.'] },
    { slide: 'songStrikes', lines: ['For it’s one, two, three strikes, you’re out,', 'At the old ball game.'] },
  ],
};

// tonight's bill, in order (the whole programme plays these)
export const BILL = ['labels', 'avalanche', 'song', 'pills', 'fish']; // the song in the middle, everybody stretches
export const programmeItem = (id) => (id === 'song' ? SONG : FILMS.find((f) => f.id === id));
