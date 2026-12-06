// The story. Every objective and every line anyone says is in this file, so the words can be changed without touching
// the 3D code. The plan behind it is in docs/STORY.md (the opening and chapter 1) and docs/ONBOARDING.md (the desk).
//
// A line is { who, text }. who: 'harrow' | 'attendant' | 'you' | 'narrator' | 'conductor' | 'gage' | 'hanlon' |
// 'cabman' | 'newsboy' | 'folk' | 'tom' | 'rowe'. Extras:
//   card: 'duties' | 'rule' | 'rq' | 'slip' | 'note'   a card above the words (rq and slip need `case`; note needs
//                                                      `note: { tag, lines }`, a letter or an index card)
//   choices: [{ label, ok, reply, who }]   a question; a choice without ok shows its reply and asks again (who: the
//                                     reply's speaker, e.g. 'narrator', if not the line's). When every choice
//                                     is ok, they are just different answers, and the story goes on after any of them.
//   do: '…'                           something happens (js/world.js DO): stage, toOffice, toStacks, tutorShelf, toDesk,
//                                     answer (the answer card for patron case L.case; L.who = the patron's face),
//                                     reactions (the patron's `say` for each line you handed over, said here),
//                                     cards (your index cards spill), gageGo, paper (the morning paper opens), sleep,
//                                     toSquare, toHarrowOffice
// Lines are short on purpose: two sentences at most, so a Grade 6 reader can take each one in at a glance.
//
// THE CALENDAR (real dates): Tuesday 17 May 1910, evening: you arrive. Wednesday 18 May: your first day, and that night
// the Earth passes through the tail of Halley's comet. The morning paper is the real Standard of 18 May 1910.
//
// Invented: Mr. Harrow, the attendant (Miss Doucet), Miss Lyle and her pupil Tom, Mr. Mott, Percy Gage the pill
// seller, Mrs. Hanlon and her boarding house, the cabman, the townsfolk, Mr. Tull and his card, and the building's
// rooms upstairs and downstairs. Real: the places in Saint John, the dates, the newspaper, the comet and the pills
// people bought, and every fact on a catalogue card. Sources: docs/SOURCES.md.
//
// Chapters: 1 the new archivist (the opening, c0, patron p1, c2–c3: primary or secondary depends on the question; the comet night),
// 2 two accounts (c4), 3 the ruins that drew a border (patron p3: Captain Rowe, then c5).
(function () {
  const H = (text, more) => ({ who: 'harrow', text, ...more });
  const A = (text, more) => ({ who: 'attendant', text, ...more });
  const Y = (text, more) => ({ who: 'you', text, ...more });
  const N = (text, more) => ({ who: 'narrator', text, ...more });
  const G = (text, more) => ({ who: 'gage', text, ...more });
  const M = (text, more) => ({ who: 'hanlon', text, ...more });
  const C = (text, more) => ({ who: 'cabman', text, ...more });
  const K = (text, more) => ({ who: 'keeper', text, ...more });

  // stage: { obj (the To do note: text, or a function of the area you are in), goal (what the pointing hand marks: a
  // thing's id, or 'shelf' for the right shelf), case/fetch/file (which case), harrow ('home' | 'desk' | 'stacks' |
  // 'square'), next, night (true: the streets are dark and gaslit; otherwise it is a foggy day) }
  const stages = {
    // ---- evening 1: Tuesday 17 May 1910
    arrive: { night: true, obj: (area) => (area === 'street' ? 'Go into the museum: the door under the lamp.' : 'Talk to the attendant at the front desk.'), goal: 'attendant' },
    upstairs: { night: true, obj: 'Go through the door marked CURATOR, behind the visitors’ book.', goal: 'harrow' },
    meet: { night: true, obj: (area) => (area === 'office' ? 'Talk to Mr. Harrow. His office is on the left.' : 'Go up to the offices: the door marked CURATOR.'), goal: 'harrow' },
    diary: { night: true, obj: (area) => (area === 'office' ? 'Pick up Mr. Harrow’s diary. It is on his desk.' : 'Go back up to Mr. Harrow’s office: the door marked CURATOR.'), goal: 'hdiary' },
    sample: { night: true, obj: (area) => (area === 'office' ? 'Follow Mr. Harrow across the landing to your office. Sit at your desk.' : 'Go up to your office, across the landing from Mr. Harrow’s, and sit at your desk.'), goal: 'mydesk', case: 'c0', harrow: 'desk', next: 'sampleFile' },
    sampleFile: { night: true, obj: 'Put the fire book away in the stacks, on shelf P – Z.', goal: 'shelf', file: 'c0', harrow: 'stacks', next: 'drawer' },
    drawer: { night: true, obj: 'Before you go home: open your desk drawer. It sticks.', goal: 'mydesk' },
    home1: {
      night: true, goal: 'to-lodgings',
      obj: (area) => ({
        office: 'Go home. Down the stairs to the galleries, then out the front door.',
        basement: 'Go home. Up the stairs, then down to the galleries and out the front door.',
        museum: 'Go home: out the front door to Union Street.',
        street: 'Go home: walk left along Union Street to King Square.',
        square: 'Mrs. Hanlon’s boarding house is on Sydney Street: the door with ROOMS in the window.',
      }[area] || 'Go home to Mrs. Hanlon’s boarding house.'),
    },
    hanlon1: { night: true, obj: 'Say good evening to Mrs. Hanlon, your landlady.', goal: 'hanlon' },
    sleep: { night: true, obj: 'Go to bed. Your room is through the kitchen, on the right.', goal: 'bed' },
    // ---- day 2: Wednesday 18 May 1910
    breakfast: { obj: 'Breakfast! Talk to Mrs. Hanlon in the kitchen.', goal: 'hanlon' },
    towork: {
      goal: 'harrow',
      obj: (area) => ({
        lodgings: 'Walk to work. Out the front door, through King Square.',
        square: 'Walk to work: right, past the old burial ground, to Union Street.',
        street: 'The museum is No. 72, the brick building with the lamp.',
        museum: 'Go up to Mr. Harrow’s office: the door marked CURATOR.',
        office: 'Say good morning to Mr. Harrow.',
      }[area] || 'Walk to work at the museum.'),
    },
    // ---- patron 1: Tom, before school (docs/PATRONS.md: people bring the questions)
    p1ask: { obj: 'A boy is waiting by your desk. Talk to him.', goal: 'tom' },
    p1fetch: { obj: 'Fetch the CHAMPLAIN box from the stacks for Tom.', goal: 'shelf', fetch: 'p1', next: 'p1desk' },
    p1desk: { obj: 'At your desk: find Tom’s answer, with proof.', goal: 'mydesk', case: 'p1', next: 'p1answer' },
    p1answer: { obj: 'Take your answer back to Tom.', goal: 'tom' },
    file1: { obj: 'Your arms are full of papers. File them in the stacks, in the basement: the STACKS door on the landing.', goal: 'shelf', file: 'c1', next: 'report1' },
    report1: { obj: 'Go back up to Mr. Harrow’s office.', goal: 'harrow' },
    fetch2: { obj: 'Fetch three boxes from the stacks, in the basement.', goal: 'shelf', fetch: 'c2', next: 'case2' },
    case2: { obj: 'Take the boxes up to your desk. Answer Miss Lyle’s letter.', goal: 'mydesk', case: 'c2', next: 'file2' },
    file2: { obj: 'File the papers back in the stacks.', goal: 'shelf', file: 'c2', next: 'report2' },
    report2: { obj: 'Tell Mr. Harrow that Miss Lyle’s letter is answered.', goal: 'harrow' },
    fetch3: { obj: 'Fetch two boxes from the stacks again.', goal: 'shelf', fetch: 'c3', next: 'case3' },
    case3: { obj: 'At your desk: stamp the papers for the NEW questions.', goal: 'mydesk', case: 'c3', next: 'file3' },
    file3: { obj: 'File the papers back in the stacks.', goal: 'shelf', file: 'c3', next: 'report3' },
    report3: { obj: 'Tell Mr. Harrow what you found.', goal: 'harrow' },
    // ---- the comet night: Wednesday 18 May, about nine o'clock
    // first Percy Gage, selling pills to the crowd: answer him with Professor Blake's clipping (game.flags.gage), then
    // Mr. Harrow. (obj and goal may be functions of the area and the game.)
    comet: {
      night: true, harrow: 'square',
      obj: (area, game) => (game?.flags?.gage ? 'Find Mr. Harrow in the crowd in King Square.' : 'Percy Gage is selling comet pills to the crowd. Show him the proof!'),
      goal: (area, game) => (game?.flags?.gage ? 'harrow' : 'gage'),
    },
    // ---- chapter 2: two accounts (Thursday 19 May)
    fetch4: { obj: 'Fetch three boxes from the stacks: Champlain, Lescarbot and Ganong.', goal: 'shelf', fetch: 'c4', next: 'case4' },
    case4: { obj: 'At your desk: compare the two accounts for Mr. Mott.', goal: 'mydesk', case: 'c4', next: 'file4' },
    file4: { obj: 'File the papers back in the stacks.', goal: 'shelf', file: 'c4', next: 'report4' },
    report4: { obj: 'Tell Mr. Harrow who was right.', goal: 'harrow' },
    // ---- chapter 3: the ruins that drew a border. Captain Rowe first: the first time YOU choose the box (cases.js, pick).
    // One patron a day (user, 2026-12-04): Rowe moved here from day 2.
    p3ask: { obj: 'A sea captain is waiting by your desk. Talk to him.', goal: 'rowe' },
    p3fetch: { obj: 'In the stacks, find a box by somebody who was on the island in 1604–1605.', goal: 'shelf', fetch: 'p3', next: 'p3desk' },
    p3desk: { obj: 'At your desk: where did the French bury their dead?', goal: 'mydesk', case: 'p3', next: 'p3answer' },
    p3answer: { obj: 'Take your answer back to Captain Rowe.', goal: 'rowe' },
    letter5: { obj: 'Mr. Harrow wants you in his office.', goal: 'harrow' },
    fetch5: { obj: 'Fetch three boxes from the stacks: Ganong, Kilby and Champlain.', goal: 'shelf', fetch: 'c5', next: 'case5' },
    case5: { obj: 'At your desk: find out how the island was proved.', goal: 'mydesk', case: 'c5', next: 'file5' },
    file5: { obj: 'File the papers back in the stacks. Mind the ones printed in other men’s books!', goal: 'shelf', file: 'c5', next: 'report5' },
    report5: { obj: 'Tell Mr. Harrow how the island was proved.', goal: 'harrow' },
    free: { obj: 'The museum is yours to explore. More letters will come.' },
  };

  // ------------------------------------------------------------------ the opening (js/world.js runs it, once per new game)
  // Outside: the evening train crossing the dark country. Inside: Percy Gage and his comet pills, your index cards, the
  // job letter. Then a cab from the Union Depot to Union Street, with a talkative cabman, and the door.
  // Facts: Halley's comet's tail passed over the Earth on the night of 18 May 1910 (The Standard, 18 May 1910, page 1:
  // "Prof. Blake on the Comet"); comet pills were sold that week ("Comet pills would find a ready sale here", same
  // page). Partridge Island had the world's first steam foghorn (1859, Robert Foulis). The Reversing Falls are real.
  // King Edward VII died on 6 May 1910; his funeral was on Friday 20 May.
  const TULL_LETTER = {
    tag: 'A letter in your pocket',
    lines: [
      'Natural History Society of New Brunswick, 72 Union Street, Saint John. 2nd May, 1910.',
      'Dear Sir or Madam, the Council is glad you have accepted. Our last archivist, Mr. Tull, left us suddenly in April, and the papers are in some disorder. Come straight to the museum when you arrive.',
      'Yours faithfully, J. Harrow, Curator.',
      'P.S. Please do not touch the boxes on the bottom shelf until we have spoken.',
    ],
  };
  const opening = {
    line: [
      N('Tuesday, the seventeenth of May, 1910.'),
      N('The evening train is running through the dark toward Saint John, New Brunswick.'),
    ],
    train: [
      N('Tomorrow you start a new job: the archivist at the museum in Saint John. You will look after its old papers.'),
      N('You like things labelled. Who made it? When? You write it all down, on little cards. Lots of little cards.'),
      { do: 'cards' },
      Y('Oh no! My index cards! Not again!'),
      G('Whoa there, friend! It’s snowing paper! Here, I’ve caught one.'),
      G('It says: “SANDWICH. Ham. MADE BY: me. WHEN: Tuesday morning.” You put a label on your SANDWICH?'),
      Y('Of course! Now I know who made it, and when. So I know it’s safe to eat.'),
      G('Ha! A careful sort. I’m Percy Gage. I sell medicines, and I have just the thing for you.'),
      G('Tomorrow night the Earth passes through the tail of Halley’s comet. And that tail is full of POISON GAS!'),
      G('But swallow one of my comet pills, and you’ll breathe easy all night. Only a quarter a box!', {
        choices: [
          { label: 'Buy a box of comet pills.', who: 'narrator', reply: 'You reach for your purse. Then you stop. How does he KNOW the tail is poison?' },
          { label: 'Ask: “Who says it’s poison gas?”', ok: true, who: 'gage', reply: 'Who says? Why… a scientist! A very famous one.' },
          { label: 'Say nothing.', who: 'gage', reply: 'Silence means yes, friend! Here, take a box. Only a quarter!' },
        ],
      }),
      Y('Which scientist? What is his name?'),
      G('His name? Er… it was in the newspaper.'),
      Y('Which newspaper? I’d like to read it myself.'),
      G('A… a big one! Suit yourself, friend. You’ll be sorry tomorrow night! Pills! Comet pills!'),
      { do: 'gageGo' },
      Y('No name. No newspaper. No proof at all. I’ll keep my quarter, thank you.'),
      Y('Now, my letter from the museum. I have read it ten times already.', { card: 'note', note: TULL_LETTER }),
      Y('Why would an archivist leave “suddenly”? And what is on that bottom shelf?'),
      { who: 'conductor', text: 'Saint John! Union Depot! All out for Saint John!' },
    ],
    cab: [
      C('Number 72 Union Street? The museum? At this time of night?'),
      Y('I’m the new archivist. I start tomorrow.'),
      C('Welcome to Saint John, then! Hear that low HOOOO in the fog? That’s the foghorn on Partridge Island.'),
      C('The first steam foghorn in the whole world. A Saint John man invented it.'),
      C('And our tides! Twice a day the sea comes in higher than a house. It pushes the river backwards, up at the falls.'),
      Y('The river runs BACKWARDS?'),
      C('Twice a day! The King died this month, a comet is coming, and the river runs backwards. Strange week to start a job!'),
    ],
    // at the door, after the cab has gone and the title has shown
    door: [Y('Number 72 Union Street. The lamp is lit, so somebody is expecting me.')],
  };

  // ------------------------------------------------------------------ evening 1: meeting the Curator
  // The meeting. Never more than three lines before the player does something: answers, reads, chooses.
  // Order: what the job is, then a diary to read, then the two questions, THEN the rule names what they just worked out.
  const HARROW_DIARY = {
    tag: 'Mr. Harrow’s diary',
    lines: [
      'Tuesday, 17th May, 1910.',
      'Rain all day. Chased a moth out of the bird room. Glued the stuffed owl’s foot back on.',
      'The new archivist arrives on the evening train. I hope they are tidier than Mr. Tull.',
    ],
  };
  const MEET = [
    H('Ah! You must be our new archivist. Come in! I am Mr. Harrow, the Curator. How was your journey?', {
      choices: [
        { label: '“A man tried to sell me comet pills.”', ok: true, reply: 'Ha! Half of Saint John has bought them. Tomorrow night they will all stand in King Square, holding their breath.' },
        { label: '“My index cards fell all over the train.”', ok: true, reply: 'Index cards! Splendid. You will fit in here. We have more cards than anybody.' },
      ],
    }),
    H('This museum keeps rocks, fossils and stuffed birds by the thousand. But YOU will look after the papers.'),
    H('People bring us questions about the past. We find the answers in our papers. Here is your job.', { card: 'duties' }),
    H('Now, the most important lesson in this office. My diary is on my desk. Go on, pick it up and read tonight’s page.'),
    { do: 'stage', stage: 'diary' },
  ];

  // you pick up his diary from his desk (the thing 'hdiary'): the lesson goes on with the page in your hands
  const DIARY = [
    Y('Tonight’s page.', { card: 'note', note: HARROW_DIARY }),
    H('Someone asks: “What happened at the museum today?” For THAT question, is my diary primary or secondary?', {
      card: 'note', note: HARROW_DIARY,
      choices: [
        { label: 'Primary', ok: true, reply: 'Right! I was here, and I wrote it the same day.' },
        { label: 'Secondary', reply: 'Look again. Who wrote it? I did! Was I here today? I was, and I wrote it the same day.' },
      ],
    }),
    H('Now someone asks: “What happened on St. Croix Island in 1604?” For THAT question, is my diary primary or secondary?', {
      choices: [
        { label: 'Secondary', ok: true, reply: 'Exactly! I wasn’t born yet. Anything I know about 1604, I learned from other sources.' },
        { label: 'Primary', reply: 'Hmm. Was I on St. Croix Island in 1604? I am old, but not THAT old. Try again.' },
      ],
    }),
    H('Same diary. Two questions. Two answers. You have just learned the two kinds of source.', { card: 'rule' }),
    H('And one more rule: no answer without proof. You point at the words that prove it.', {
      choices: [
        { label: 'Ask about Mr. Tull.', ok: true, reply: 'Mr. Tull? Ah. He was a… very private man. We shall talk about him another time.' },
        { label: 'Ask about the bottom shelf.', ok: true, reply: 'The bottom shelf? Old boxes. Nothing to worry about. We shall talk about it another time.' },
      ],
    }),
    H('Now come and see your desk. It is across the landing. Follow me! One practice paper, and then home to bed.'),
    { do: 'followMe', stage: 'sample' },
  ];
  // if you reach your desk before he does
  const WAIT_HARROW = [H('Not so fast! Wait for me. These old legs are not what they were.')];

  // after the practice paper: he walks you to the stacks, shows you how to file it, and sends you home
  const SAMPLE_DONE = [
    H('Well done. Now the paper goes back where it lives. Come with me to the stacks.'),
    { do: 'toStacks', stage: 'sampleFile' },
    H('The stacks. Every box holds the papers of ONE maker, and the shelves go A to Z by the maker’s name.'),
    H('We never file by primary or secondary. Tomorrow someone will ask a different question, and the stamp would be wrong.'),
    H('Stewart starts with S, and S comes between P and Z. So: this shelf. Let us put it away.'),
    { do: 'tutorShelf' },
    H('That is the whole job. Every paper has a home, and anyone can find it again.'),
    H('And it is late. Mrs. Hanlon on Sydney Street has a room for you: across King Square, past the old burial ground.'),
    H('Fetch your hat from your office, and go home to bed. Oh, and mind your desk drawer. It sticks.'),
    { do: 'toDesk', stage: 'drawer' },
  ];

  // the stuck drawer: Mr. Tull's card
  const TULL_CARD = {
    tag: 'An index card, jammed at the back of the drawer',
    lines: [
      'TULL. 14th April, 1910.',
      'BOX 17 IS NOT ON THE BOTTOM SHELF. Somebody has been in the stacks at night.',
      'Say nothing to H. until I am sure.',
    ],
  };
  const DRAWER = [
    Y('Stuck. Of course it is.'),
    Y('There! And something was jammed at the back.', { card: 'note', note: TULL_CARD }),
    Y('Mr. Tull’s writing. Box 17, missing. And “say nothing to H.” H for Harrow?'),
    Y('I think I will keep this. And I think I will go home.'),
    { do: 'stage', stage: 'home1' },
  ];

  // ------------------------------------------------------------------ day 2: the morning, then the first stack
  const MORNING = [
    H('Good morning! Sleep well? Mrs. Hanlon’s porridge has defeated better archivists than you.'),
    Y('The paper says the comet’s tail “will scarcely be noticed.” Professor Blake, of the Toronto Observatory.'),
    H('An astronomer! A man in a position to know. Mr. Gage, I suspect, is in a position to sell pills.'),
    H('Now. You have a visitor already! A boy from Miss Lyle’s class, by your desk.'),
    H('People bring us questions, and we bring them answers, with proof. Go and see what he wants.'),
    { do: 'stage', stage: 'p1ask' },
  ];

  const REPORT1 = [
    H('All filed? Good. Your first visitor went home with proof, and before school too. A tidy archive is a useful archive.'),
    H('And here is your first real letter. It is from Miss Lyle, a schoolteacher here in Saint John.'),
    H('She made the picture books on the low shelf in the Society Library, through the door at the back of the Gesner room, for her pupils. Nobody is too old for them. I read them myself.'),
    H('Her class is studying St. Croix Island, and they want proof, not guesses. The same question young Tom asked you.', { card: 'rq', case: 'c2' }),
    H('You will need three boxes from the stacks. Here is the request slip.', { card: 'slip', case: 'c2' }),
    { do: 'stage', stage: 'fetch2' },
  ];

  const REPORT2 = [
    H('Miss Lyle’s class will be pleased. Proof, every time.'),
    H('Now, a puzzle. You stamped Parkman and Ganong SECONDARY. Quite right, for that question.'),
    H('But what if someone asks a DIFFERENT question? What the island looked like around 1900, say. Or how historians wrote in the 1860s.'),
    H('Fetch the Ganong and Parkman boxes again, and stamp them for the new questions. Don’t trust your old stamps!', { card: 'slip', case: 'c3' }),
    { do: 'stage', stage: 'fetch3' },
  ];

  // the end of the first day: out to King Square for the comet
  const REPORT3 = [
    H('Ganong was secondary, then primary. Parkman too. Did the papers change?'),
    H('No. The QUESTION changed. Remember that all your life: you cannot sort a paper until you know the question.'),
    H('And look at the time! Nearly nine. Half of Saint John is in King Square, waiting for the end of the world.'),
    H('Shall we go and watch it not happen?'),
    { do: 'toSquare', stage: 'comet' },
  ];

  // ------------------------------------------------------------------ patron 1: Tom (invented), Miss Lyle's pupil
  const T_ = (text, more) => ({ who: 'tom', text, ...more });
  const tom = (stage) => {
    if (stage === 'p1ask') {
      return [
        T_('Are you the new archivist? I’m Tom. Miss Lyle let me come before school.'),
        T_('We’re learning about the French on St. Croix Island. What happened to them that winter? Was it really that bad?', { card: 'rq', case: 'p1' }),
        T_('And I need PROOF. Miss Lyle says “I read it somewhere” doesn’t count.'),
        Y('Then we want someone who was there. Champlain was, and he wrote a book. His box is in the stacks.', { card: 'slip', case: 'p1' }),
        T_('I’ll wait here. I won’t touch anything. Probably.'),
        { do: 'stage', stage: 'p1fetch' },
      ];
    }
    if (stage === 'p1fetch') return [T_('Champlain starts with C. So the shelf with A on it, I bet. The stacks are downstairs!')];
    if (stage === 'p1desk') return [T_('Is that his book? Is it really from 1613? Find the bit about the winter!')];
    if (stage === 'p1answer') {
      return [
        T_('Well? How bad was it?'),
        Y('Very bad. I found two lines in Champlain’s own book. Here, read them.'),
        { do: 'answer', case: 'p1', who: 'tom' },
        { do: 'reactions', case: 'p1', who: 'tom' },
        T_('And Champlain was THERE. Wait till I tell the class. Thank you!'),
        N('Tom runs off to school. Every line you prove is copied into your notebook (press N), so you can show it to whoever asked.'),
        { do: 'stage', stage: 'file1' },
        Y('My arms are full of Champlain’s pages. Back to the stacks with them.'),
      ];
    }
    return [T_('Thank you for the answer! Miss Lyle said it was the best proof in the class.')];
  };

  // ------------------------------------------------------------------ Captain Rowe (invented), at the start of chapter 3
  const R_ = (text, more) => ({ who: 'rowe', text, ...more });
  const rowe = (stage) => {
    if (stage === 'p3ask') {
      return [
        R_('Rowe. I sell charts on Water Street, and I’ve a bet to settle.'),
        R_('A fisherman swears the French buried their dead on the mainland. I say on the island. Where were they buried?', { card: 'rq', case: 'p3' }),
        Y('We want somebody who was there, and who drew the island. I will have to find that box myself.', { card: 'slip', case: 'p3' }),
        R_('Then go find it. I’ll keep an eye on your inkwell.'),
        { do: 'stage', stage: 'p3fetch' },
      ];
    }
    if (stage === 'p3fetch') return [R_('Who was ON that island, in 1604? Find his box, and we’ll have it settled.')];
    if (stage === 'p3desk') return [R_('A map, is it? Now you’re speaking my language.')];
    if (stage === 'p3answer') {
      return [
        R_('Well? Island or mainland?'),
        Y('Champlain’s own map of the island. Look at the letter E.'),
        { do: 'answer', case: 'p3', who: 'rowe' },
        R_('E, the cemetery, right there with the houses and the chapel. Ha! I knew it.'),
        R_('Here: a chart of the harbour, for your wall. Fair’s fair.'),
      Y('Thank you! I’ll pin it up over my desk.'),
        N('Captain Rowe goes off down the stairs, whistling. His answer is in your notebook (N).'),
        { do: 'stage', stage: 'letter5' },
        Y('And that is Mr. Harrow, calling from his office.'),
      ];
    }
    return [R_('That fisherman paid up, you know. Grumbling.')];
  };

  // ------------------------------------------------------------------ the comet night, then chapter 2
  // The Gage showdown (docs/PATRONS.md): he is selling pills to the crowd, and you answer him with what you carry.
  // A wrong thing lets him wriggle out, and he tries again; Professor Blake's clipping from breakfast beats him.
  // The first time a piece of proof beats somebody in public: chapter 1's payoff.
  const COMET_GAGE_FIRST = [
    H('There you are! And look who is here: Mr. Gage, selling pills to the crowd.'),
    H('You have the professor’s words in your pocket, I think. Go and answer him!'),
  ];
  const F = (text) => ({ who: 'folk', text });
  const GAGE_SHOWDOWN = [
    G('Comet pills! The tail is full of poison gas! The papers say so! A quarter a box!'),
    F('Is that true? Do the papers say so?'),
    G('Every paper in the land! Unless somebody here can show me different?', {
      choices: [
        { label: 'Show Mr. Tull’s index card.', who: 'gage', reply: '“Box 17 is not on the bottom shelf”? Lost your luggage, friend? That proves nothing about comets!' },
        { label: 'Tell him about the Portland story in the Standard.', who: 'gage', reply: '“Comet works destruction at Portland!” Ha! Even YOUR paper is on my side!' },
        { label: 'Show Professor Blake’s clipping.', ok: true, who: 'you', reply: '“It will scarcely be noticed.” Professor Blake, of the Toronto Observatory. His job is watching the sky.' },
        { label: 'Show your sandwich card.', who: 'gage', reply: '“SANDWICH. Ham.” …Is that it? Put it away before the crowd gets hungry.' },
      ],
    }),
    G('A… a professor! And what does a professor know about…'),
    F('More than a man who sells pills out of a suitcase, I should think!'),
    N('The crowd laughs. A woman marches up and holds out her hand. Mr. Gage gives her back her quarter.'),
    G('Well! I know when I’m not wanted. They’ll appreciate me in St. Stephen!'),
    { do: 'gageGone' },
    Y('Who said it, and were they in a position to know? Even out here, it works.'),
  ];
  const COMET = [
    H('Proof, in public! Mr. Gage won’t forget that. Nine o’clock: if Professor Blake is right, we are in the comet’s tail now.'),
    Y('I don’t feel anything.'),
    H('“It will scarcely be noticed,” he said. The astronomer was in a position to know.'),
    N('Everybody in King Square looks up. There is fog, and a few stars, and nothing else at all.'),
    H('Mrs. Hanlon tells me you have Mr. Tull’s old room. Did he… leave anything behind?', {
      choices: [
        { label: 'Show him Mr. Tull’s card.', ok: true, who: 'narrator', reply: 'He reads it twice. “Box 17,” he says quietly. “So Tull noticed too.” He hands it back. “Keep it safe. And keep your eyes open.”' },
        { label: 'Say nothing about the card.', ok: true, who: 'narrator', reply: 'He looks at you over his pince-nez for a long moment. “Hm. Well. If you find anything, you know where my office is.”' },
      ],
    }),
    H('Go home, archivist. Tomorrow there will be letters.'),
    N('Nothing happened that night. The comet’s tail passed over, the pills went unswallowed, and the fog came in from the harbour.'),
    // the chapter card (world.js DO.chapter: #optitle, about two seconds, skippable)
    { do: 'chapter', n: 2, title: 'Two accounts', when: 'Thursday, 19 May 1910' },
    { do: 'toHarrowOffice', stage: 'mott' },
    H('Good morning. The post has brought a letter, and not a friendly one.'),
    H('A Mr. Mott, who writes for a newspaper. I once told his readers that 35 men died on St. Croix Island. He has found a book that says 36.', { card: 'rq', case: 'c4' }),
    H('I said 35 because Champlain says 35. But Mr. Mott means to print the name of whoever is wrong. Let it not be mine!'),
    H('Fetch Champlain, Lescarbot and Ganong. Lescarbot is the French book. Two accounts of one winter: put them side by side.', { card: 'slip', case: 'c4' }),
    { do: 'stage', stage: 'fetch4' },
  ];

  // Chapter 2 ends, and chapter 3 opens the next morning with Mr. Mott's column (js/desk/paper.js, the 'mott' clipping).
  // If your FIRST answer to "who was in a better position to know?" was wrong, he printed that first, and a late
  // correction under it (the case's `mail` made visible: docs/PATRONS.md). Friday 20 May 1910 is the King's funeral.
  const mottWrong = (game) => game?.desk?.c4?.results?.[3]?.first != null;
  const REPORT4 = (game) => [
    H('Well? Who was wrong?'),
    Y('Champlain was there, and counted 35. Lescarbot heard about it two years later, and wrote 36.'),
    H('One man different. So Champlain was in the better position to know, and I can sleep tonight.'),
    H('When two accounts disagree, ask who was in a better position to know. When they agree, ask whether one learned it from the other.'),
    { do: 'chapter', n: 3, title: 'The ruins that drew a border', when: 'Friday, 20 May 1910 · the King’s funeral' },
    H('Good morning. The flags are at half mast for the King today. And Mr. Mott’s column is in the paper. Read it with me.'),
    { do: 'clipping', clip: 'mott' },
    ...(mottWrong(game)
      ? [H('Ah. He printed your first answer, and then a correction underneath. A little red in the face, but the record is right now.'),
        H('That is what a correction is for. A good newspaper fixes its mistakes in public.')]
      : [H('“Thirty-five, and how we know it.” He even apologized for his letter! Well done.')]),
    H('Now, you have a visitor. A sea captain, by your desk, with a bet to settle. Go and see him.'),
    { do: 'stage', stage: 'p3ask' },
  ];

  const LETTER5 = [
    H('The Captain went off whistling. Well done. And here is Miss Lyle again. Her pupils have caught us out.'),
    H('A boy asks how we KNOW Dochet Island is the real St. Croix Island. A fair question! Nobody put up a sign in 1605.', { card: 'rq', case: 'c5' }),
    H('The answer is a story about a border, a map and some old bricks. You will need these three boxes.', { card: 'slip', case: 'c5' }),
    { do: 'stage', stage: 'fetch5' },
  ];

  const REPORT5 = [
    H('A plan printed in 1613, a few old bricks, and two men with spades. And a border between two countries was settled.'),
    H('Ganong puts it well. The island was not the only evidence, but it helped the commissioners all agree. Evidence can keep the peace.'),
    H('Write to Miss Lyle. Her Tom will have his answer, with proof.'),
    H('That is all the letters for now. The galleries are yours. More letters will come.'),
    { do: 'stage', stage: 'free' },
  ];

  const harrow = (stage, game) => {
    if (stage === 'meet' || stage === 'arrive' || stage === 'upstairs') return MEET;
    if (stage === 'towork') return MORNING;
    if (stage === 'report1') return REPORT1;
    if (stage === 'report2') return REPORT2;
    if (stage === 'report3') return REPORT3;
    if (stage === 'comet') return game?.flags?.gage ? COMET : COMET_GAGE_FIRST;
    if (stage === 'report4') return REPORT4(game);
    if (stage === 'letter5') return LETTER5;
    if (stage === 'report5') return REPORT5;
    const short = {
      diary: 'My diary is on my desk. Go on, pick it up.',
      sample: 'Sit at your desk, and I will show you how it is done.',
      sampleFile: 'Stewart starts with S. Shelf P to Z. Click the shelf, and we will put the book away.',
      drawer: 'Still here? Fetch your hat, and mind that drawer. Then home to bed!',
      home1: 'Go home! Mrs. Hanlon locks the door at ten.',
      p1ask: 'Your visitor is waiting by your desk. Go and see what he wants.',
      p1fetch: 'Champlain? Shelf A to F, in the stacks.',
      p1desk: 'Find the boy his answer. With proof!',
      p1answer: 'Don’t keep the boy waiting. He has school!',
      p3ask: 'A sea captain is waiting for you. Go on.',
      p3fetch: 'Who was on the island? Think, then find his box. I won’t tell you which!',
      p3desk: 'A map is a source too, you know.',
      p3answer: 'Don’t keep the Captain waiting. Sailors hate waiting for anything but tides.',
      file1: 'The stacks are in the basement: the STACKS door, on the landing. We file by who made it, and when.',
      fetch2: 'The boxes are in the stacks. Shelves go by the maker’s name, A to Z.',
      case2: 'Miss Lyle’s letter is on your desk.',
      file2: 'Back in their boxes, please. By who made it, and when.',
      fetch3: 'Ganong and Parkman. Their boxes are in the stacks.',
      case3: 'New questions, old papers. Read each question first!',
      file3: 'File them by who made them, and when. Never by primary or secondary.',
      fetch4: 'Champlain, Lescarbot and Ganong. Lescarbot is on shelf G to O.',
      case4: 'Two accounts of one winter. Where they disagree, ask who was in a better position to know.',
      file4: 'Back in their boxes, please. Lescarbot goes on shelf G to O.',
      fetch5: 'Ganong, Kilby and Champlain. Kilby is on shelf G to O.',
      case5: 'Somebody proved it once, in 1797. Find out who, and how.',
      file5: 'Careful: Pagan’s words are printed in Kilby’s book, and Wright’s in Ganong’s. A paper goes back in the box of the book it is printed in.',
      free: 'More letters will come. Until then, enjoy the galleries.',
    }[stage];
    return [H(short || 'Yes?')];
  };

  // Box 17, chapter 3's clue (optional): Mr. Tull's last night in the visitors' book, and the key that never came
  // back. Grounded on purpose: a late signature and a missing key, nothing more. What Box 17 held stays open.
  const TULL_BOOK = {
    tag: 'The visitors’ book · April 1910',
    lines: ['18th April. E. Tull. In at 10.50 p.m. “To the stacks.”', '(Nobody signed out.)'],
  };
  const CH3 = ['p3ask', 'p3fetch', 'p3desk', 'p3answer', 'letter5', 'fetch5', 'case5', 'file5', 'report5'];
  const attendant = (stage, game) => {
    if (CH3.includes(stage)) {
      return game?.flags?.tullBook
        ? [A('Mr. Tull’s keys? All on Mr. Harrow’s desk the next morning, except the stacks key. I’d remember.')]
        : [
          A('I found something for you. Mr. Tull’s last night here is in the visitors’ book.', { card: 'note', note: TULL_BOOK }),
          A('He never stayed past six. And the next morning his keys were on Mr. Harrow’s desk. All but the stacks key.'),
          Y('A missing box, a missing key, and a man who left in a hurry. I’ll write that down.'),
          { do: 'flag', flag: 'tullBook' },
        ];
    }
    if (stage === 'arrive') {
      return [
        A('Good evening! You must be the new archivist. I’m Miss Doucet.'),
        A('Mr. Harrow, the Curator, is expecting you. The offices are upstairs.'),
        A('Take the door marked CURATOR, just behind the visitors’ book. Mind the stairs: they creak.'),
        { do: 'stage', stage: 'upstairs' },
      ];
    }
    if (stage === 'upstairs' || stage === 'meet') return [A('The door marked CURATOR, behind the visitors’ book. Mr. Harrow is waiting.')];
    if (stage === 'home1' || stage === 'drawer') return [A('Good night! King Square is to the left along Union Street. Mind the fog.')];
    if (stage === 'towork') return [A('Good morning! Did you buy any comet pills? My brother bought two boxes.'), A('Mr. Harrow is upstairs. And you have a visitor already!')];
    if (stage === 'free') return [A('The keys are yours now. Mind the moths in Birds & Mammals.')];
    return [A('Busy day? The stacks are in the basement. Go up to the offices, then take the STACKS door on the landing.')];
  };

  // Mrs. Hanlon, the landlady (invented). Her boarding house on Sydney Street faces King Square.
  const hanlon = (stage) => {
    if (stage === 'hanlon1') {
      return [
        M('There you are! The new one from the museum. I’m Mrs. Hanlon. You’ll have the back room.'),
        M('Mr. Tull had it before you. Paid to the end of April, never came back for his trunk. Not a word!'),
        M('Breakfast is at seven. Porridge waits for no one.'),
        M('And if you’ve bought comet pills, don’t take them on an empty stomach.'),
        { do: 'stage', stage: 'sleep' },
      ];
    }
    if (stage === 'breakfast') {
      return [
        M('Morning! Porridge, tea, and the Standard. Everyone in Saint John is talking about one thing.'),
        M('My sister says the tail is poison. My husband says it’s nonsense. Read it and tell me who’s right.'),
        { do: 'paper' },
        // keeps Professor Blake's story if it was not cut out in the paper (a narrator line says so): it is needed tonight
        { do: 'clip', clip: 'blake', line: 'You tear Professor Blake’s story out of the paper, and put it in your pocket. Who knows when proof will come in handy?' },
        Y('“I don’t expect any great change… it will scarcely be noticed.” Professor Blake, of the Toronto Observatory.'),
        Y('And Mr. Gage’s “scientist in Paris, or Portland”? The only Portland in here is about people falling off porches.'),
        M('So the astronomer says no, and the pill man says yes. I know which one I’d believe. Off to work with you!'),
        { do: 'stage', stage: 'towork' },
      ];
    }
    if (stage === 'sleep') return [M('Your room’s through there, on the right. Sleep well, and mind Mr. Tull’s trunk. It’s heavy.')];
    if (stage === 'towork') return [M('Off you go, or you’ll be late on your first day!')];
    return [M('Busy day at the museum?')];
  };

  // Percy Gage (invented), selling comet pills in King Square
  const gage = (stage, game) => {
    if (stage === 'towork') {
      return [
        G('My friend from the train! Changed your mind? Only a few boxes left!'),
        Y('I read the Standard. Professor Blake of the Toronto Observatory says the tail will scarcely be noticed.'),
        G('Blake! What does a professor know about comets?'),
        Y('Quite a lot, I should think. It is his job.'),
        G('…Pills! Comet pills!'),
      ];
    }
    if (stage === 'comet') return game?.flags?.gage ? [G('…St. Stephen. Lovely town. Very trusting.')] : GAGE_SHOWDOWN;
    return [G('Pills! Comet pills!')];
  };

  // the townsfolk in King Square (invented): ordinary people, ordinary worries
  const folk = (stage, n) => {
    const day = [
      [{ who: 'newsboy', text: 'Standard! Get your Standard! Comet tonight! Two cents!' }],
      [{ who: 'folk', text: 'They’re saying the tail goes over tonight. I’ve stuffed rags under all the doors, just in case.' }],
      [{ who: 'folk', text: 'Mourning for the King all month, and now a comet. What a May.' }],
    ];
    const night = [
      [{ who: 'newsboy', text: 'I sold every paper I had! Is it here yet? Mister! Is it here yet?' }],
      [{ who: 'folk', text: 'I can’t see a thing. Can you see a thing?' }],
      [{ who: 'folk', text: 'My husband took two pills. He says he feels wonderful. He also says he can’t feel his teeth.' }],
      [{ who: 'folk', text: 'Shh! I think it’s starting. …No. That’s the fog.' }],
      [{ who: 'folk', text: 'My grandfather saw it in 1835. He said it was the most beautiful thing he ever saw.' }],
    ];
    const set = stage === 'comet' ? night : day;
    return set[n % set.length];
  };

  // The Recent Accessions case in the Entrance Hall (world.js draws one thing in it for each entry): what your work
  // has brought into the museum. The Society printed lists of donations like this; these donors are all invented.
  // An entry is { key (the drawing in the case), text }. In story order; `after` = the first stage it shows at.
  const ACCESSIONS = [
    { key: 'drawing', after: 'file1', text: 'A drawing of St. Croix Island, in coloured pencil. Given by Tom, a pupil in Miss Lyle’s class.' },
    { key: 'pills', after: 'fetch4', flag: 'gage', text: 'One box of comet pills, unopened. Given by a gentleman in King Square, who says he no longer needs them.' },
    { key: 'column', after: 'p3ask', text: 'Mr. Mott’s column, 20 May 1910, cut from the paper: the 35 men of St. Croix Island.' },
    { key: 'receipt', after: 'letter5', text: 'A receipt for one dollar: a fisherman’s bet, paid to Captain Rowe. Given by Capt. Rowe, “for the record.”' },
    { key: 'report', after: 'free', text: 'How we know Dochet Island is St. Croix Island: a report with a map, by Miss Lyle’s class.' },
  ];
  const accessions = (stage, game) => {
    const order = Object.keys(stages), at = order.indexOf(stage);
    return ACCESSIONS.filter((a) => at >= order.indexOf(a.after) && (!a.flag || game?.flags?.[a.flag]));
  };
  const accessionsLines = (stage, game) => {
    const list = accessions(stage, game);
    if (!list.length) return [Y('RECENT ACCESSIONS. The case is empty, and freshly dusted.'), Y('Things people give the museum go in here. Nothing yet. Give it time.')];
    return [Y(list.length === 1 ? 'RECENT ACCESSIONS. Something new is in the case.' : 'RECENT ACCESSIONS. The case is filling up.', {
      card: 'note', note: { tag: 'Recent accessions · given to the Museum', lines: list.map((a) => a.text) },
    })];
  };

  // things to look at that are not catalogue cards
  const look = (id, stage, game) => ({
    rowechart: [
      Y('Captain Rowe’s chart of Saint John Harbour. Partridge Island, the depths in fathoms, every rock marked.'),
      Y('In pencil, in the corner: “E = the cemetery. ON the island. Settled. R.”'),
    ],
    accessions: accessionsLines(stage, game),
    trunk: [Y('A battered trunk. The initials E. T. are painted on the lid.'), Y('It is locked. Mr. Tull left it behind, and never came back for it.')],
    bed: stage === 'sleep' ? null : [Y(stage === 'breakfast' || stage === 'towork' ? 'No time for that! Breakfast, then work.' : 'Not yet. It has been a long day, but not that long.')],
    paper: [Y('The Standard. I will read it again.'), { do: 'paper' }],
    closed: [Y('The City Market is that way, up Charlotte Street. It is shut at this hour.')],
    nbill: [Y('THE NICKEL. Moving pictures and illustrated songs, five cents.'), Y('Five cents for a whole show. That is cheaper than a pound of tea.')],
    hdiary: stage === 'diary' ? DIARY : [Y('Mr. Harrow’s diary. It is private. I shall leave it where it is.')],
    hats: [Y('LADIES WILL KINDLY REMOVE THEIR HATS.'), Y('Fair enough. Some hats in this town are the size of a cartwheel.')],
    nickelpiano: [Y('Music on the stand: marches, waltzes, and one page marked CHASE in big pencil letters.'), Y('The pianist plays along with the pictures. There are no voices in a moving picture, so the piano does the talking.')],
  }[id]);

  // the Nickel, the picture theatre on Carleton Street (the old Mechanics' Institute). The staff are invented.
  const T = (text) => ({ who: 'ticket', text });
  const nickel = {
    buy: [T('One for the pictures? That’s five cents.'), N('You slide a nickel under the brass grille. A pink paper ticket slides back.'), T('Through the doors on the right. Find a seat anywhere.')],
    haveTicket: [T('You’ve got your ticket already. In you go: the pictures are through the doors.')],
    noTicket: [{ who: 'usher', text: 'Ticket, please! The box office is out in the lobby. Five cents.' }],
    notYet: [N('The pianist is still finding the music. The pictures will start soon.')],
  };

  // going to bed: the night passes
  const sleep = [
    N('You sleep in Mr. Tull’s old room. Somewhere out in the fog, the foghorn sounds all night.'),
    { do: 'sleep', stage: 'breakfast' },
    N('Wednesday, the eighteenth of May, 1910. Tonight, says everybody, the Earth will pass through the tail of a comet.'),
  ];

  // ------------------------------------------------------------------ after the desk, the fetching and the filing
  const afterCase = (id) => ({
    c0: SAMPLE_DONE,
    p1: [Y('Proven. Now back to Tom with his answer. The papers can go back in the stacks later.')],
    p3: [Y('E, the cemetery. Back to the Captain with it.')],
    c2: [Y('Letter answered. Now these papers go back to their boxes in the stacks.')],
    c3: [Y('Same papers, new questions, new stamps. Back to the stacks with them.')],
    c4: [Y('Champlain counted 35, and he was there. Mr. Harrow can sleep tonight. Now, back to the stacks with these.')],
    c5: [Y('A map, some bricks and a border. Back to the stacks with these, and mind which book each one is printed in.')],
  }[id]);
  const afterFetch = (id) => [Y({ c3: 'Both boxes. Back up to my desk.', p1: 'Champlain’s box. Up to my desk, and Tom’s answer.', p3: 'Champlain was there, and he drew maps. Up to my desk with his box.' }[id] || 'That’s all three boxes. Up to my desk with them.')];
  const afterFile = (id) => [Y(id === 'c1' ? 'Every paper back in its box, by who made it and when. Back up to Mr. Harrow.' : 'All filed. Time to see Mr. Harrow.')];
  const deskIdle = (stage) => (/^p\danswer$/.test(stage) ? 'Somebody is waiting for an answer.' : stage.includes('fetch')
    ? 'The papers aren’t here yet. I need to fetch the boxes from the stacks first.'
    : /^file|File$/.test(stage) ? 'My arms are full of papers. They belong in the stacks, downstairs.'
      : null); // null: nothing at the desk today, so the game doesn't offer it (2026-12-04)
  // the desk at a stage with no case can still hold a surprise
  const deskEvent = (stage) => (stage === 'drawer' ? DRAWER : null);

  // Mr. Cobb keeps the collections in the basement stores (docs/BASEMENT_FETCH.md). His line for each day's new
  // layout is in js/basement-layouts.js; these are for talking to him, lost students and getting through.
  // Box 17, chapter 2's clue (optional): Mr. Tull borrowed Mr. Cobb's key in April, because his own had gone missing.
  const CH2 = ['mott', 'fetch4', 'case4', 'file4', 'report4'];
  const keeper = (stage, game) => (CH2.includes(stage) && !game?.flags?.tullKey ? [
    K('You’re in Mr. Tull’s old job, then. He came down here at night, in April. With a candle!'),
    K('Asked to borrow my key to the stacks. Said his own had gone missing.'),
    Y('Missing? Did he ever find it?'),
    K('Not that he said. He gave mine back the next morning, and that’s the last I saw of him.'),
    { do: 'flag', flag: 'tullKey' },
  ] : [
    K('The stacks are past the stores, on the far left. The shelf letters are painted on top.'),
    K('Lost? Say so. I know where everything is. Today, anyway.'),
  ]);
  const stores = {
    help: [K('Lost? Stop there. Now go where I tell you. Round the crates... left... left again. There!')],
    through: (s) => [Y(s <= 40 ? `Through the stores in ${s} seconds. Not one shin barked.` : `Through the stores in ${s} seconds. Found the way myself.`)],
  };

  // walking through a door can move the story on
  const onEnter = (stage, area) => {
    if (stage === 'upstairs' && area === 'office') return 'meet';
    if (stage === 'home1' && area === 'lodgings') return 'hanlon1';
    return null;
  };

  window.STORY = {
    stages, talk: { harrow, attendant, hanlon, gage, folk, tom, rowe, keeper }, stores, afterCase, afterFetch, afterFile, deskIdle, deskEvent, onEnter,
    opening, look, sleep, nickel, waitHarrow: WAIT_HARROW, accessions,
  };
})();
