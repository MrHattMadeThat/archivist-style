// Miss Lyle's picture books (plan: docs/BOOKS_AND_PICTURES.md). Miss Agnes Lyle (invented) is the schoolteacher who
// writes to the museum in chapters 1 and 3. She makes picture primers for her pupils, with cut-paper pictures pinned
// to the page, and leaves them on a low shelf in the Society Library.
//
// Grade 4 reading level: short, concrete sentences, read aloud (click any word to hear it), never needed to finish
// the main game. Each book ends with a 3-question "Miss Lyle's Practice Sheet" so accommodated/individualized students
// have meaningful, self-paced work to do right inside the book, earning a completion stamp on the shelf.
// Written in 1910, so nothing after 1910 appears in them.
//
// A page is { text, scene }: scene names a drawing in bookart.js.
// A practice question in `sheet` is { scene, ask, options, answer, right, wrong }.

export const BOOKS = [
  {
    id: 'museum',
    title: 'What Is a Museum For?',
    by: 'Agnes Lyle',
    sub: 'Keeping, showing, and labelling',
    note: 'Look for the labels when you walk round! — A. L.',
    cover: 'museumCover',
    pages: [
      { scene: 'house', text: 'A museum is a home for real things from the past. Old rocks, birds, lamps, maps, and letters all live here.' },
      { scene: 'safe', text: 'First, a museum keeps things safe. Sun, damp air, dust, and moths can ruin old things.' },
      { scene: 'number', text: 'Next, every item gets its own number in a big book. That way nothing gets lost or mixed up.' },
      { scene: 'show', text: 'A museum also puts things on display. Anyone can walk in, look close, and learn from the real thing.' },
      { scene: 'label', text: 'Every item needs a clear label. A good label tells you what it is, who found it, where, and when.' },
      { scene: 'mystery', text: 'Without a label, this old key is just a mystery. Nobody knows who used it or where it came from.' },
      { scene: 'museumEnd', text: 'Keep it safe. Show it. Label it. That is what a museum is for!' },
    ],
    sheet: [
      {
        scene: 'safe',
        ask: 'Which things can ruin an old item in a museum?',
        options: ['Sun, dust, damp air, and moths', 'Glass cases and soft lamps', 'Labels and numbers'],
        answer: 0,
        right: 'Yes! Museums use glass cases and shades to block sun, dust, damp, and moths.',
        wrong: 'Think back to page 2—what is the museum trying to keep away from the bird?',
      },
      {
        scene: 'label',
        ask: 'You find an old ship lantern. Which museum label is best?',
        options: ['Old lamp', 'Brass ship lantern · Found in Saint John, 1882', 'Very nice and shiny'],
        answer: 1,
        right: 'Spot on! A good label tells what it is, where it came from, and when.',
        wrong: 'A good label gives real facts: What, Where, and When. Try the most helpful one!',
      },
      {
        scene: 'mystery',
        ask: 'Why is an old object with no label a problem?',
        options: ['It takes up too much room', 'Nobody knows its story or where it came from', 'It is too heavy to lift'],
        answer: 1,
        right: 'Exactly! Without a label, an object cannot tell its true story.',
        wrong: 'Remember the old key—what did we lose when its label blew away?',
      },
    ],
  },
  {
    id: 'archivist',
    title: 'Why Keep Old Paper?',
    by: 'Agnes Lyle',
    sub: 'What an archivist does all day',
    note: 'Please put me back on the shelf when you are done. — A. L.',
    cover: 'cover',
    pages: [
      { scene: 'write', text: 'People forget things over time. So we write them down in letters, diaries, maps, and lists.' },
      { scene: 'pile', text: 'Old paper piles up fast! A messy pile is no help at all. If you cannot find a paper, you cannot use it.' },
      { scene: 'order', text: 'An archivist puts every paper in order. Each one is filed from A to Z by the last name of who made it.' },
      { scene: 'letter', text: 'People write to the museum with real questions. The archivist finds the right box and sends back the proof.' },
      { scene: 'stamp', text: 'Before you trust a paper, ask two quick questions: Who made it? And when did they make it?' },
      { scene: 'end', text: 'Keep old papers safe. Keep them in order. Help people find the truth. That is an archivist’s job!' },
    ],
    sheet: [
      {
        scene: 'order',
        ask: 'Edwin Pike wrote a letter. Which shelf should you file it on?',
        options: ['Shelf A – G', 'Shelf H – O', 'Shelf P – Z'],
        answer: 2,
        right: 'Right! Pike starts with P, so it belongs on shelf P – Z.',
        wrong: 'File by the person’s last name. What letter does Pike start with?',
      },
      {
        scene: 'order',
        ask: 'Clara Bell wrote a diary. Which shelf should it go on?',
        options: ['Shelf A – G', 'Shelf H – O', 'Shelf P – Z'],
        answer: 0,
        right: 'Yes! Bell starts with B, which goes on shelf A – G.',
        wrong: 'Look at her last name: Bell starts with B.',
      },
      {
        scene: 'letter',
        ask: 'Someone asks: “What did our street look like 50 years ago?” Which paper helps most?',
        options: ['A street map drawn in 1860', 'A grocery list from today', 'A blank sheet of paper'],
        answer: 0,
        right: 'Great choice! A map from 1860 shows the street as it really was.',
        wrong: 'Pick the paper that actually shows where buildings and streets were 50 years ago.',
      },
    ],
  },
  {
    // The museum's history, told as a clear Grade 4 story. Dates match the Gesner card in js/world.js.
    id: 'cabinet',
    title: 'The Rock Box That Moved',
    by: 'Agnes Lyle',
    sub: 'How the museum came to Union Street',
    note: 'The cabinet is drawn as I imagine it. The story is true! — A. L.',
    cover: 'cabinetCover',
    pages: [
      { scene: 'gesner', text: 'In 1842, Dr. Abraham Gesner opened a museum in Saint John. His big cabinet was packed with rocks, crystals, and fossils.' },
      { scene: 'creditors', text: 'Dr. Gesner ran out of money to keep it open. The people he owed took the whole cabinet of rocks.' },
      { scene: 'institute', text: 'In 1846, they gave the cabinet to a big hall on Carleton Street. People came from all over town to see it.' },
      { scene: 'society', text: 'In 1890, the Natural History Society took care of it. The rock box made new friends: birds, shells, plants, and old papers.' },
      { scene: 'union', text: 'In 1906, the museum moved into a tall brick house on Union Street. That is the very building you are standing in!' },
      { scene: 'nickel', text: 'And the old hall on Carleton Street? Today it is the Nickel—a picture theatre where movies play!' },
    ],
    sheet: [
      {
        scene: 'gesner',
        ask: 'What was inside Dr. Gesner’s first museum cabinet?',
        options: ['Rocks, crystals, and fossils', 'Old movies and tickets', 'Toy trains and hats'],
        answer: 0,
        right: 'Yes! Dr. Gesner started the whole collection with rocks, crystals, and fossils.',
        wrong: 'Check page 1—what did Dr. Gesner pack inside his wooden cabinet?',
      },
      {
        scene: 'union',
        ask: 'Where did the museum move in 1906?',
        options: ['Onto a fishing boat', 'Into the tall brick house on Union Street', 'Back to Dr. Gesner’s house'],
        answer: 1,
        right: 'Right! It moved to 72 Union Street—the museum we are in right now.',
        wrong: 'Look back at page 5—which street did the museum move to in 1906?',
      },
      {
        scene: 'nickel',
        ask: 'What is inside the old Carleton Street hall in 1910?',
        options: ['A bakery', 'The Nickel picture theatre', 'A train depot'],
        answer: 1,
        right: 'You got it! You can walk over to Carleton Street and watch a show there.',
        wrong: 'Check the last page of the book—where do the pictures move?',
      },
    ],
  },
  {
    id: 'there',
    title: 'Was He There?',
    by: 'Agnes Lyle',
    sub: 'Primary and secondary sources made simple',
    note: 'One quick question unlocks every paper! — A. L.',
    cover: 'thereCover',
    pages: [
      { scene: 'thereSaw', text: 'A tall ship sailed into Saint John harbour today. Ben stood on the wharf and saw it with his own eyes.' },
      { scene: 'therePrimary', text: 'That night, Ben drew the ship in his diary. Because he was there at the time, his diary is a PRIMARY source.' },
      { scene: 'thereHeard', text: 'Ten years later, Sam heard a story about that ship. Sam was not on the wharf. He never saw the ship himself.' },
      { scene: 'thereSecondary', text: 'Sam wrote a book about the ship from what he heard. Because he was not there, his book is a SECONDARY source.' },
      { scene: 'thereCompare', text: 'Both papers can help you! A primary source is a first-hand clue. A secondary source pulls stories together later.' },
      { scene: 'thereEnd', text: 'Always ask: Was the writer there at the time? That one question tells you if a source is primary or secondary!' },
    ],
    sheet: [
      {
        scene: 'therePrimary',
        ask: 'Maya saw the 1877 fire and wrote a letter that very night. What kind of source is her letter?',
        options: ['Primary (she was there at the time)', 'Secondary (made later by someone else)'],
        answer: 0,
        right: 'Yes! Maya saw the fire herself and wrote right away—that makes it primary.',
        wrong: 'Ask: Was Maya there when it happened? Yes, she saw it with her own eyes!',
      },
      {
        scene: 'thereSecondary',
        ask: 'In 1910, a writer makes a history book about the 1877 fire from old papers. What kind of source is the book?',
        options: ['Primary (made at the time)', 'Secondary (made later from other sources)'],
        answer: 1,
        right: 'Spot on! It was written 33 years later using other papers, so it is secondary.',
        wrong: 'Was the writer reporting from 1877, or writing later from old papers?',
      },
      {
        scene: 'thereEnd',
        ask: 'You want to know what the big snowstorm of 1890 felt like. Which one is a primary source?',
        options: ['A diary written during the 1890 storm', 'A story written by someone born in 1900'],
        answer: 0,
        right: 'Right! The 1890 diary was written by someone who was right there in the snow.',
        wrong: 'Someone born in 1900 was not alive in 1890! Pick the source written at the time.',
      },
    ],
  },
  {
    id: 'whosays',
    title: 'Who Says So?',
    by: 'Agnes Lyle',
    sub: 'How not to get fooled by a tall tale',
    note: 'Always read the whole page! — A. L.',
    cover: 'whoCover',
    pages: [
      { scene: 'whoClaim', text: 'People make big claims all the time. “Buy my magic pills to stop comet gas!” Wait—should you believe it?' },
      { scene: 'whoAsk', text: 'Before you trust a big claim, stop and ask two things: Who says so? And how would they know?' },
      { scene: 'whoHalf', text: 'Watch out for half the truth! A trickster might tear a paper in half and show you only the scary part.' },
      { scene: 'whoFull', text: 'Good archivists read the whole page. When you read the rest of the story, the scary trick falls apart.' },
      { scene: 'whoCheck', text: 'Also ask: Is this person trying to sell me something? A pill seller has a reason to scare you.' },
      { scene: 'whoEnd', text: 'Ask who says so. Read the whole page. Check how they know. You will never be fooled by a tall tale!' },
    ],
    sheet: [
      {
        scene: 'whoClaim',
        ask: 'A man yells, “My sugar water cures every cold in one sip!” What should you ask first?',
        options: ['Who says so, and is he just trying to sell it?', 'How many bottles can I buy right now?', 'What colour is his hat?'],
        answer: 0,
        right: 'Smart! Always check who is speaking and whether they are trying to sell you something.',
        wrong: 'Hold on before buying! What is the first question a careful archivist asks?',
      },
      {
        scene: 'whoHalf',
        ask: 'Why is it a bad idea to read only half of a newspaper story?',
        options: ['The paper gets too small', 'You might miss the part that explains the real truth', 'The ink rubs off on your hands'],
        answer: 1,
        right: 'Exactly! Half a quote can make something sound totally different from what it really meant.',
        wrong: 'Remember the torn paper on page 3—what was hiding on the other half?',
      },
      {
        scene: 'whoCheck',
        ask: 'You want real facts about Halley’s Comet. Who is in the best spot to know?',
        options: ['An astronomer who studies stars and comets', 'A pill seller shouting in the square', 'A rumour from a neighbour’s cousin'],
        answer: 0,
        right: 'Yes! An astronomer studies comets with real tools and evidence.',
        wrong: 'Who actually studies comets for a living instead of guessing or selling pills?',
      },
    ],
  },
];
