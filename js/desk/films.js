// The Nickel's programme (plan: docs/BOOKS_AND_PICTURES.md, section 2). The Nickel was a real picture theatre in the
// old Mechanics' Institute on Carleton Street, Saint John. These one-reel films are INVENTED for the game: each is a
// short silent melodrama that quietly reviews one skill from the desk. Their people never lived.
//
// The visit is 17-19 May 1910. King Edward VII died on 6 May; his funeral (20 May) is still to come, so there are no
// funeral pictures, only a mourning card before the bill. Between the films, an illustrated song (lantern slides of
// the words, and everybody sings): "Take Me Out to the Ball Game" (Norworth and Von Tilzer, 1908, public domain).
//
// A film is a list of shots, played in order by js/desk/film.js:
//   { title, sub }      the main title card          { card }   an intertitle (Grade 6 words, short, funny)
//   { scene, len }      a scene in filmart.js        { big }    a short, shouted intertitle
//   { slide, lines }    a lantern slide (the song)   { end }    "The End", with the credit under it
// A scene may carry music: 'agitato' (the chase); otherwise the pianist plays the rag.
// Cards are read aloud (the narrator's voice) unless voices are switched off in Options.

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
    id: 'letter',
    title: 'The Misfiled Love Letter',
    kind: 'A Drama of the Filing Drawer',
    skill: 'Filing order: a paper is filed by who made it.',
    shots: [
      { title: 'The Misfiled Love Letter', sub: 'A Drama of the Filing Drawer, in One Reel' },
      { card: 'Saint John, 1870. Young Edwin Pike loves Miss Rose Abbott. Tonight he dares to ask the big question.' },
      { scene: 'loveWrite' },
      { scene: 'loveNote' },
      { card: 'Alas! The postman is very sleepy. He walks right past Rose’s door, and leaves the letter at the City Hall.' },
      { scene: 'lovePost' },
      { card: 'There, Dudley the office boy has never filed a letter before. He files it by the first word he reads…' },
      { big: 'D, for DEAR!' },
      { scene: 'loveDrawer' },
      { scene: 'loveIndex' },
      { card: 'Rose waits. Edwin waits. Each one thinks the other never cared. Forty long years go by…' },
      { scene: 'loveYears' },
      { card: '1910. A new archivist opens drawer D. “DEAR? But Dear is not a person!”' },
      { scene: 'loveFind' },
      { card: '“Who made this letter? Edwin Pike! It belongs under P. But look… it was never delivered!”' },
      { scene: 'loveRun', music: 'agitato' },
      { card: '“Oh, Edwin! Yes! YES! I would have said yes in 1870!”' },
      { scene: 'loveYes' },
      { card: 'Rose kept the letter, of course. The archivist filed a copy where it belonged: under P, for Pike.' },
      { scene: 'loveWalk' },
      { card: 'The moral: file a paper by who made it. Somebody may be waiting for it.' },
      { end: true, credit: INVENTED },
    ],
  },
  {
    id: 'pills',
    title: 'The Comet Pill Swindle',
    kind: 'A Comedy',
    skill: 'Sourcing: ask “Who says so?” and how they would know.',
    shots: [
      { title: 'The Comet Pill Swindle', sub: 'A Comedy, in One Reel' },
      { card: 'May, 1910. Halley’s comet is back for the first time since 1835. The whole village looks up.' },
      { scene: 'cometVillage' },
      { card: 'Enter PROFESSOR POMFREY GADGE, with a cart full of pills and a voice like a brass band.' },
      { scene: 'gadgeArrives' },
      { card: '“Friends! A famous astronomer says the comet’s tail is POISON GAS! Buy Gadge’s Comet Pills, or be DOOMED!”' },
      { scene: 'gadgeSells' },
      { card: 'Everybody buys. Everybody but little Nell. She has one small question.' },
      { big: '“Who says so?”' },
      { scene: 'nellAsks' },
      { card: '“Monsieur Flammarion, of France! It’s right here in the paper!” But the Professor has torn the paper in half…' },
      { scene: 'gadgeFlusters' },
      { card: 'Nell finds the other half. She puts the two together and reads ALL of it.' },
      { scene: 'paperInsert' },
      { card: 'The astronomer said the gas COULD harm us, but he thought it very unlikely. The Professor only told the scary half!' },
      { big: '“Our money back!”' },
      { scene: 'gadgeChase', music: 'agitato' },
      { card: 'That night the whole village looks up at the comet. Nobody coughs. Nobody even sneezes. The pills? Sugar and peppermint.' },
      { scene: 'cometNight' },
      { card: 'All of this really happened in 1910: the astronomer, the poison-gas scare, and the comet pills. And this very week, the Earth passes close to the real comet’s tail!' },
      { scene: 'cometTonight' },
      { card: 'The moral: ask “Who says so? What did they REALLY say? And how would they know?”' },
      { end: true, credit: INVENTED },
    ],
  },
  {
    id: 'map',
    title: 'The Map That Lied',
    kind: 'A Thrilling Duel',
    skill: 'Comparing accounts: who was in a better position to know?',
    shots: [
      { title: 'The Map That Lied', sub: 'A Thrilling Duel, in One Reel' },
      { card: 'Captain Bluster and Captain Plumb each made a map of the same little island. Each swears his is the true one.' },
      { scene: 'mapsTwo' },
      { card: '“Mine shows a SEA SERPENT!” “Mine shows an old FORT!” A duel at dawn… with quill pens!' },
      { scene: 'mapDuel' },
      { card: '“Stop! Before anyone gets inky: which of you was actually THERE?”' },
      { scene: 'mapAsk' },
      { card: 'Bluster heard about the island from a sailor in a tavern. Plumb rowed all the way round it himself.' },
      { scene: 'mapTavern' },
      { card: '“Aha! Here is ANOTHER map, and it agrees with MINE! Two against one, Plumb!”' },
      { scene: 'mapThird' },
      { card: 'Both maps spell it ILAND, wrong in the same way. Somebody copied Bluster’s map…' },
      { scene: 'mapTrace' },
      { card: 'A copy is not a second witness! “Plumb was THERE. Bluster only heard tales. I trust Plumb’s map.” To be sure, they row out and dig…' },
      { scene: 'mapDig' },
      { card: 'Old bricks! The fort was real, just as the man who was there said. And Bluster’s sea serpent? Six ducks in a row.' },
      { scene: 'mapShake' },
      { card: 'The moral: when two accounts disagree, ask who was in a better position to know.' },
      { end: true, credit: INVENTED },
    ],
  },
  {
    id: 'fish',
    title: 'The Fish That Grew',
    kind: 'A Fish Story',
    skill: 'Primary or secondary: made at the time by someone who was there?',
    shots: [
      { title: 'The Fish That Grew', sub: 'A Fish Story, in One Reel' },
      { card: 'Saint John, 1880. Young Eli Lunt goes fishing off the wharf. After a long, long wait… he catches one fish.' },
      { scene: 'fishCatch' },
      { card: 'That same night, Eli writes it down in his diary. He was THERE, and he writes it the very same day.' },
      { scene: 'fishDiary' },
      { card: 'Thirty years go by. Every time Grandpa Eli tells the story, the fish gets a little bigger…' },
      { big: '“THIS big!”' },
      { scene: 'fishTell' },
      { card: 'A newspaper man hears the story and writes it up. He was not there. Then a book copies the newspaper…' },
      { scene: 'fishGrow' },
      { card: '1910. A boy asks the archivist: “How big was the fish, REALLY?” The archivist pulls the box.' },
      { scene: 'fishStampP' },
      { card: 'The diary was made at the time, by someone who was there. It is a PRIMARY source.' },
      { scene: 'fishStampS' },
      { card: 'The newspaper and the book were made later, by people who only heard about it. They are SECONDARY.' },
      { scene: 'fishEnd' },
      { card: 'The moral: to find out what really happened, look for a source made at the time, by someone who was there.' },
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
export const BILL = ['letter', 'pills', 'song', 'map', 'fish']; // the song in the middle, everybody stretches
export const programmeItem = (id) => (id === 'song' ? SONG : FILMS.find((f) => f.id === id));
