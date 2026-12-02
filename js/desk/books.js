// Miss Lyle's picture books (plan: docs/BOOKS_AND_PICTURES.md). Miss Agnes Lyle (invented) is the schoolteacher who
// writes to the museum in chapters 1 and 3. She makes picture primers for her pupils, with cut-paper pictures pinned
// to the page, and leaves them on a low shelf in the Entrance Hall.
//
// For Grade 6 and adjusted Grade 8: one or two short sentences a page, read aloud, never needed to finish the game.
// The books are written in 1910, so nothing after 1910 appears in them (no machines that remember for us).
//
// A page is { text, scene }: scene names a drawing in bookart.js. The cover's text is the book's title.

export const BOOKS = [
  {
    id: 'archivist',
    title: 'So You Are to Be an Archivist',
    by: 'Agnes Lyle',
    sub: 'A picture book for the children who visit the museum',
    note: 'Please put me back on the low shelf when you are done. — A. L.',
    cover: 'cover',
    pages: [
      { scene: 'write', text: 'When people want to remember something, they write it down. Letters, diaries, maps and lists all keep what people knew.' },
      { scene: 'pile', text: 'But paper piles up, and a pile is no help at all. If you cannot find a paper, you cannot use it.' },
      { scene: 'order', text: 'So an archivist keeps every paper in order. Each one is filed by who made it, from A to Z, like the words in a dictionary.' },
      { scene: 'letter', text: 'People write to the museum with questions. The archivist finds the right box and writes back with the answer and the proof.' },
      { scene: 'stamp', text: 'Before you trust a paper, ask two questions. Who made it? And when?' },
      { scene: 'there', text: 'Champlain was on St. Croix Island in 1604, and wrote what he saw. Parkman wrote about it in 1865, from Champlain’s book. Who was in a better position to know?' },
      { scene: 'end', text: 'Keep the papers safe. Keep them in order. Help people find the truth in them. That is an archivist’s work.' },
    ],
  },
  {
    // The museum's history, told as a journey. Dates match the Gesner card in js/world.js. Where Gesner first opened
    // is disputed (the Mechanics' Institute, or Robertson's building on Prince William Street), so page 1 names no
    // building. Sources: NBM history page; "Gesner's Museum", Geoscience Canada (UNB journals).
    id: 'cabinet',
    title: 'The Cabinet That Moved House',
    by: 'Agnes Lyle',
    sub: 'How the museum came to Union Street',
    note: 'The cabinet is drawn as I imagine it. The dates are true. — A. L.',
    cover: 'cabinetCover',
    pages: [
      { scene: 'gesner', text: 'On 5 April 1842, Dr. Abraham Gesner opened a museum in Saint John. His cabinet was full of rocks, crystals and fossils.' },
      { scene: 'creditors', text: 'But Dr. Gesner had borrowed money for his museum, and he could not pay it back. In 1843 the people he owed took the whole collection.' },
      { scene: 'institute', text: 'In 1846 they gave it to the Mechanics’ Institute, a big hall on Carleton Street. People went there to hear talks and see the cabinet.' },
      { scene: 'society', text: 'In 1890 the Natural History Society took the collection into its care. The cabinet made new friends: birds, shells, plants and old papers.' },
      { scene: 'union', text: 'In 1906 the Society bought a building on Union Street, and everything moved in. It is the museum you are standing in!' },
      { scene: 'nickel', text: 'And the old Mechanics’ Institute? It is a picture theatre now, called the Nickel. Inside, the pictures move!' },
    ],
  },
  {
    id: 'museum',
    title: 'What Is a Museum For?',
    by: 'Agnes Lyle',
    sub: 'Keeping, showing and labelling',
    note: 'Look for the labels when you walk round. — A. L.',
    cover: 'museumCover',
    pages: [
      { scene: 'house', text: 'A museum is a house for things that tell a story. Rocks, birds, lamps, maps and old letters all live there.' },
      { scene: 'safe', text: 'First, a museum keeps things safe. It keeps them away from damp, dust, moths and too much sun.' },
      { scene: 'number', text: 'Every thing gets a number, written in a big book. Then nothing gets mixed up. Dr. Gesner numbered all his rocks.' },
      { scene: 'show', text: 'Then a museum shows its things, so anyone can come and look. Seeing the real thing helps you learn.' },
      { scene: 'label', text: 'Every thing gets a label. A good label tells you what it is, who found or made it, where, and when.' },
      { scene: 'mystery', text: 'A thing with no label is a mystery. Nobody knows where it came from, so it cannot tell its story.' },
      { scene: 'museumEnd', text: 'Keep it. Show it. Label it. That is what a museum is for.' },
    ],
  },
];
