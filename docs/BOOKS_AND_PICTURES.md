# Miss Lyle's books and the Nickel: a plan

**Status (2026-12-02):** all three books are built (see "Built" at the end). The Nickel is in the world (Carleton
Street, the lobby, the auditorium: see "Carleton Street and the Nickel" in CLAUDE.md) and its films are being built.
The desk link is not.

Proposed 2026-11-30, from the user. Two optional extras, both for **differentiation**. They are aimed at Grade 6 and
at modified or adjusted Grade 8, but should be fun for everyone.

The problem they solve: some kids play and think *"it's a weird guy in an old building and we're looking at pieces of
paper for some reason."* If you don't know what an archive is for, you have no reason to care which drawer a letter
goes in. The books explain the *why*. The theatre gives a chapter's skill back as a silly film.

Neither one is ever needed to finish the game.

## 1. Miss Lyle's picture books

### What they are in the story

A 1910 museum would not own a book called "What Is an Archivist?". So **Miss Lyle wrote them.** She is the
schoolteacher who writes to the museum in chapter 1 (invented, already in `js/story.js`). She makes little picture
primers for her pupils and leaves them on a low shelf in the reading room. They have her handwriting, her drawings, and a
flyleaf note: *"Please put me back on the low shelf when you are done. — A. L."* Her name is **Agnes** Lyle (already in
`js/desk/cases.js`).

### What a book is

- 6–8 pages. Each page is **one or two short sentences** under an **animated scene** in the paper-puppet style (Gaslight
  palette, like the rest of the game).
- **Read aloud** by the voice renderer (`scripts/render_audio.mjs`), so a weak reader can just listen. It respects the
  voice mute.
- Grade 6 wording: short sentences, one idea per page, the same plain words the desk uses.
- Opened like a desk document: you turn the pages forward and back, and Esc closes the book.

### How kids find them

- Mr. Harrow mentions the shelf **once**, early on: *"Miss Lyle leaves her picture books on the low shelf. Nobody is
  too old for them. I read them myself."*
- If a desk task is answered wrong **twice**, a small link appears on the card: *"Miss Lyle's book on this →"*.
  It goes straight to the right page. Nobody else sees it, and it does not count against the student.
- No reward or badge for reading them. They are a help, not a chore.

### The first three books

1. **So You Are to Be an Archivist.** The training guide.
   - Before there were machines to remember for us, people wrote down anything worth keeping. (Don't mention
     computers or anything after 1910. Just "paper is how people remembered.")
   - Paper is only useful if you can **find it again**. Show filing: boxes, folders, cards, and an order you can follow.
   - **Answering people's questions.** A letter comes with a question. The archivist walks the stacks, finds the box
     and writes back with the proof. This is what the desk asks you to do.
   - **"Who made it, and when?"** The two questions the game teaches, shown as a habit.
2. **The Cabinet That Moved House.** The museum's history as a journey. The cabinet is drawn as a character.
   - Dr. Gesner opens his museum on 5 April 1842 → his creditors take the collection (1843) → they give it to the
     **Mechanics' Institute** on Carleton Street (1846) → the Natural History Society takes it in 1890 → it moves to
     Union Street in 1906.
   - Where Gesner first opened is disputed: older work says the Mechanics' Institute's new building on Carleton
     Street, the NBM's own history says Robertson's brick building on Prince William Street. The book names no
     building for 1842.
   - Last page: *"And the old Mechanics' Institute? Now the pictures move there."* That leads to the Nickel.
   - The dates match the Gesner exhibit card in `js/world.js` (keep them the same).
3. **What Is a Museum For?** Keeping things, showing them and labelling them. Every label answers who, where and when.
   Ties directly to the exhibit cards.

Later, if they earn a place: one book per chapter skill (comparing two accounts, a map as a source).

## 2. The Nickel (a picture theatre)

### The real place

- **Where:** the old **Mechanics' Institute** on **Carleton Street**, right next to **St. John's (Stone) Church**.
  It was built in 1840 and was the city's educational and entertainment centre for more than 50 years. Then it became
  the Nickel, where movies first played regularly in Saint John.
- **What it looked like:** NBM image no. 1996.44.26 shows the Institute beside the Stone Church. The user has a view of
  the front and one of the side; the front has **pillars**. Build the outside from those two photos, the way Union Street
  was built from NBM 13305. Don't copy the photos into the repo (the repo is public). Keep them outside git, like
  the Saint John references in other projects.
- **How you get there:** a door off **King Square**. Carleton Street is a short walk north of the square, so a
  signpost reads "CARLETON ST. · THE NICKEL". It is a new area beside `square`, with a short street front (the
  Institute and the Stone Church) and the auditorium inside.

What we know about the theatre (sources at the bottom):
- It opened on **15 April 1907**. The first programme was five films, including *Robbing His Majesty's Mail* and an
  *Adventurous Auto Chase*, with **live singers between the films**.
- Walter Golding is credited with bringing a **live orchestra** to the films in May 1907. One source claims it was a
  North American first. Treat that claim with care and don't put it in the game as fact.
- It was a **Keith & Albee** house. It was remodelled in autumn 1910 (after our May).

### What a visit is like (true to 1910)

- You pay **a nickel** at the box office.
- A pianist plays (or a small orchestra). The lights go down. The programme runs: a few **one-reel shorts**, with an
  **illustrated song** in between (a singer on stage, lantern slides of the words and pictures on the screen, and the
  audience joining in).
- **May 1910:** King Edward died on 6 May (the game already uses this). Films of his funeral (20 May) went round the
  Empire, so a **mourning title card / funeral pictures** at the start of the programme fits. It is likely but not
  confirmed for Saint John, so frame it gently ("Pictures of the King's funeral, from London"). Check the date before
  using it: a visit before 20 May can't show the funeral.
- Real 1910 films we could name on the bill: Edison's ***Frankenstein*** (March 1910). Check any others against a
  1910 release before naming them.

### The invented films

Each one is a **60–90 second** silent melodrama: title cards, paper-puppet actors, piano. Each one quietly reviews
**one skill from a chapter**, so a film is the reward at the end of that chapter. They are invented, and the credits
say so.

| Film | Joke | Skill |
|---|---|---|
| ***The Misfiled Love Letter*** | A marriage proposal filed under the wrong surname. Forty years of heartbreak, until an archivist sets it right. | Filing order |
| ***The Comet Pill Swindle*** | A Percy Gage spoof. The villain is caught by one question: "Who says so?" | Sourcing |
| ***The Forged Will*** | The heir is unmasked because the paper is newer than the date written on it. | Dating a source |
| ***The Mummy Who Wanted His Label Back*** | A chase comedy through a museum at night. | Labels |
| ***The Map That Lied*** | Two maps, one island, a duel. Ties to the Dochet Island chapter. | Comparing accounts |

### Decided

- **The flicker is gentle** (user, 2026-12-01). A soft, slow brightness wobble and a little grain, never a hard strobe.
  Nothing flashes more than about 3 times a second. The Options screen gets an "Old-film flicker" toggle so anyone
  can turn it off.

### Still to decide

- Does a visit cost time in the story (an evening), or is the theatre open any time between chapters? **For now
  (2026-12-02): open at every stage, no time passes. A ticket costs a nickel each visit.**
- Can you go back and watch films you have already seen (a programme board in the lobby)?
- Who runs the Nickel in the game. Use an invented manager, not Golding (a real person). The rule is invented
  people, real places.

## What's real and what's invented

Real: the Mechanics' Institute and its building, its place beside the Stone Church, the Nickel and its opening, the
nickel price, illustrated songs, live music, Gesner's collection and its moves, the King's death.
Invented: Miss Lyle's books, the films, the theatre's staff, the crowd.

## Sources

- Saltscapes, "That's Show Biz" (the Nickel was the old Mechanics' Institute; the 15 April 1907 programme; the singers;
  Golding's Santa Claus matinees): https://saltscapes.com/roots-folks/1005-thats-show-biz.html
- New Brunswick Literary Encyclopedia, "Imperial Theatre" (Golding and live orchestra, May 1907):
  https://nble.lib.unb.ca/browse/i/imperial-theatre
- *Show World*, October 1910 (Keith & Albee's Nickel remodelled):
  https://lantern.mediahist.org/catalog/ShowWorldv6n16_0021
- Photo: Mechanics' Institute building, Carleton Street, built 1840, beside St. John Stone Church. NBM image no.
  1996.44.26 (seen as Figure 1a in a journal article; the user has the front and side views).

## Built (2026-12-01): book 1

- **Words**: `js/desk/books.js`, cover and seven pages. 1 write it down · 2 a pile is no help · 3 filed by who made it,
  A to Z · 4 letters with questions, answered with proof (the Great Fire, 20 June 1877, Stewart's book) · 5 who made
  it, and when (MADE BY / WHEN stamps on *Les Voyages*, 1613) · 6 Champlain on the island 1604 vs Parkman in Boston
  1865 · 7 keep them safe, in order, and help people find the truth.
- **Pictures**: `js/desk/bookart.js`, drawn in code: cut-paper figures with brass pins, a pale margin and a hard shadow
  on a watercolour wash. Each scene loops slowly (the last one plays once and holds on "The End"). With reduced
  motion each shows one still.
- **The viewer**: `js/desk/book.js` (`Activities.books()`): the picture on the left page, the words on the right
  (picture above the words under 860 px wide or on a tall screen). ← → turn the pages, Esc puts it back. Each page is
  read aloud when it opens, in Miss Lyle's voice (`lyle` in `js/audio.js`; the voice switch in Options turns it off);
  ▶ and the words read on request.
- **In the world**: a full-height bookcase in the back-left corner of the Entrance Hall (`drawKidShelf`, thing
  `books`; moved there 2026-12-02 from a low box on the floor, with the notice board beside it and the bench moved under
  Gesner's portrait).
  Mr. Harrow mentions it once, when Miss Lyle's first letter comes (REPORT1 in `js/story.js`).
- Not yet: books 2–3, the "Miss Lyle's book on this →" link on the desk, remembering which books were read.

## Built (2026-12-02): books 2 and 3, and the shelf

- **The shelf**: the thing in the Entrance Hall now says "Look at Miss Lyle's picture books" and opens to the three
  covers (each drawn from its cover scene). Pick one; Esc or "Back to the shelf" puts it back; Esc on the shelf
  leaves. `Activities.books({ bookId })` opens one book directly, ready for the desk link.
- **Book 2, *The Cabinet That Moved House***: the cabinet is a character (a face on its cornice, bun feet). Pages:
  Gesner fills it, 5 April 1842 · the people he owed take it, with an I.O.U., 1843 · it hops into the Mechanics'
  Institute (pillars, beside the Stone Church), 1846 · it meets its new friends (a bird under glass, shells, a fern
  press, a bundle of papers), 1890 · a horse and wagon bring it to Union Street, 1906 · the old Institute at night as
  the Nickel, with Halley's comet over the church, and "The End".
- **Book 3, *What Is a Museum For?***: things fly into the museum's windows · a blind against the sun and a moth
  shooed off the bird case · "No. 47" on the amethyst and in the register · pupils look at a case · a label answers
  WHAT / WHO / WHERE / WHEN (amethyst, collected by Dr. Gesner, Nova Scotia, by 1842, as the exhibit card says) · the
  label blows away and nobody knows what the old key is · Keep it. Show it. Label it.
- Pupils (child visitors) are a new puppet kind, `kind: 'pupil'` with `cap` or `bow`.
- Not yet: the desk link, remembering which books were read, the Nickel itself.
- Source for 1846 and the dispute: "Gesner's Museum", Geoscience Canada (UNB journals); NBM history page
  (https://www.nbm-mnb.ca/?p=1522); Wikipedia, "New Brunswick Museum".

## Built (2026-12-02): the Nickel's films (the viewer, three films, the illustrated song)

- **Files**: `js/desk/films.js` (the programme: shots, cards, the song's words, the bill), `js/desk/filmart.js` (the
  scenes, drawn in code on a 640 × 480 frame with the books' puppets: bookart.js now exports its toolkit at the end),
  `js/desk/film.js` (the viewer, `openFilms`), `css/films.css` (loaded by film.js itself). `Activities.films(opts)`
  in `js/desk/main.js`.
- **Opening it**: `Activities.films({ onClose })` shows a mourning card ("In memory of His Majesty King Edward VII ·
  1841 – 1910", no funeral pictures: the visit is 17–19 May, the funeral was 20 May), then the bill for the week of
  Monday 16 May 1910: the three films and the song, each with the skill it reviews, and "Play the whole programme".
  `Activities.films({ filmId })` plays one item directly ('letter', 'pills', 'map', 'song' or 'programme') and leaving
  closes the theatre. Sets `document.body.dataset.overlay = 'films'`; Esc stops propagation (back to the bill, then out).
- **The hall**: the screen (4:3) between drawn-back curtains under a valance, the audience's heads in silhouette over
  its foot, a faint beam from the booth. Controls: ◂ Back, Play/Pause (also Space, or click the picture), Next card ▸
  (→), Back to the bill. On the bill the screen holds a printed poster instead.
- **The films** (all invented; the end card says so): *The Misfiled Love Letter* (Edwin Pike's proposal to Rose Abbott,
  1870, filed under D for DEAR by Dudley the office boy; forty years later the archivist asks who made it, P, and it
  was never delivered; "Yes, Edwin!"), *The Comet Pill Swindle* (Professor Pomfrey Gadge, a Percy Gage spoof, sells
  pills against the comet's "poison gas"; little Nell asks "Who says so?"; the paper's astronomer, who studies comets
  for his job, says the tail is too thin to hurt anyone; Gadge rides his cart off down the hill; the pills were sugar
  and peppermint), *The Map That Lied* (Captain Bluster's round island with a sea serpent vs Captain Plumb's long one
  with a fort; a duel with quill pens; the archivist asks who was THERE; Bluster's "second map" has the same spelling
  mistake, ILAND, so it was copied; they dig and find bricks where Plumb's fort is; the serpent is six ducks). Each
  ends on its skill in one card. Running time about 1 min 40 s each (cards are paced for Grade 6 reading and so the
  narrator can finish reading them aloud; Next skips).
- **The illustrated song**: "Take Me Out to the Ball Game" (Jack Norworth and Albert Von Tilzer, 1908, public domain),
  the chorus on four lantern slides, in colour (hand-coloured glass), with a title slide. The pianist plays the rag
  under it; the song's own tune is NOT played (not rendered: the notes weren't checked against the 1908 sheet music).
- **The look**: film scenes are drawn in colour and printed as tinted black and white (sepia; amber for day rooms;
  blue for night) by painting a tint with `globalCompositeOperation = 'color'`. Cards are white on black with a double
  border. **Flicker** (gentle, decided): a brightness wobble at 0.7 and 1.9 cycles a second (6–11% dark), grain stepped
  3 times a second, one faint scratch drifting across now and then. Off with the Options switch "Old-film flicker"
  (`#opt-flicker` in index.html, localStorage `archivist:flicker`, '0' = off, default on), and off with reduced motion,
  which also shows each scene as one still picture.
- **Sound**: `nickel_piano` (a 1910 rag in F, stride piano, 30 s loop) and `nickel_agitato` (a hurry in D minor for the
  chases, 12 s) in `scripts/render_audio.mjs`. `MuseumAudio.music(name)` (new in js/audio.js) plays a score over the
  area's until `music('')`; the viewer uses it (and `'hush'`, any unknown name, for silence under the mourning card),
  so world.js's `audioScene()` needs nothing for the films. Title cards and the end card are read aloud in the
  narrator's voice (the voice switch turns that off); scenes with an insert (Edwin's letter, the newspaper) read it.
- **Test hooks** (`window.film`): `play(id)`, `bill()`, `go(n)`, `draw(t)` (for a hidden pane, where frames stop),
  `pause()`, `resume()`, `shot`, `at`, `shots`, `mode`, `playing`, `lengthOf(shot)`, `close()`.
- **Verified 2026-12-02**: contact sheets of all 27 scenes; the bill and a playing film at 1366 × 650, 1024 × 768,
  820 × 615 and 640 × 700 (every button on screen, no sideways scroll; the bill scrolls inside itself at 640 × 700);
  the real loop with a `setTimeout` frame shim (cards advance, music switches to the agitato for the chase and back,
  cards read aloud); a film's end returns to the bill, a direct film's end closes and calls onClose; Esc twice (bill,
  then out) never reaches the world; the Options switch fits at 640 × 700 and 1366 × 650; no console errors.
  **Not yet heard**: the two piano cues and the narrator on the cards. Not tested with reduced motion switched on.
- Not yet: *The Forged Will*, *The Mummy Who Wanted His Label Back*; remembering which films were seen.

## Built (2026-12-04): the films in the game's style

The films' first look (book puppets) did not match the game, so every scene is now built from the game's own art.

- **Files**: `js/desk/filmstage.js` (sets, cast, the Archivist), `js/desk/filmart.js` (the scenes and props),
  `img/films/*.jpg` (the sets). world.js exposes its painters as `window.museum.art` (`artApi()`).
- **Remaking a set** (in the preview, with the game loaded): start a small receiver that writes POSTed
  `{ name, data }` JPEGs into `img/films/`, then:
  `museum.title.on = false; museum.stage(st); museum.go(x, 1.5, area); museum.cut.hideMe = true; museum.tick(20);`
  `const url = museum.frame(1280, 960, [camX, camY, camZ, lookX, lookY, lookZ]);` and POST it as JPEG (quality 0.85).
  Rooms use the default camera at their x; streets use a camera from the road. Remove what shouldn't be in a film
  first: Mrs. Hanlon (`museum.cast().hanlon.g.visible = false`, and her `.shadow`); the title comet (walk up from
  `museum.cab()` with `.parent` and hide every object whose texture image is 900 × 300); Mr. Harrow (use a stage
  where he is away, e.g. sampleFile).

  | set | where | camera / stage |
  |---|---|---|
  | square-day | King Square | stage fetch4, [318, 2.4, 10.5, 318, 2.1, -3] |
  | square-night | King Square | stage arrive |
  | office-mine | your office, x 85 | |
  | office-curator | the Curator's office, x 65 | stage sampleFile (Harrow away) |
  | union-day | Union St, the museum | [196, 3.4, 21, 196, 4.2, -4], comet hidden |
  | sydney-day | Sydney St, the boarding house | [342, 3.6, 15, 342, 3, -4] |
  | burial-day | the Old Burial Ground, x 360 | |
  | lodge-room / lodge-kitchen | the lodgings, x 415 / 405 | Mrs. Hanlon hidden in the kitchen |

- **Placing people**: feet at y 440–460 on the 640 × 480 frame. `S.person(ctx, id, x, y, { s, face, arm, up, tilt,
  walking, walk, bob })`, `S.handOf(...)` for something held; `S.archivist(ctx, x, y, { arm, arm2, bend, walking })`
  and `S.archivistHand`. A scene with `stage: true` skips the old edge shading (the renders have their own light).
- **Not real**: the PARIS/PEORIA fingerpost, the R. ABBOTT and CITY HALL boards (the museum's board repainted for 1870),
  the ducks. The island in The Map That Lied is painted, not a render.
- **Verified 2026-12-04**: contact sheets of all 27 scenes, every scene at 10 times with no errors; the real viewer
  playing each film (sepia, amber, blue tints) and the song; backdrops not fetched at game start, fetched when the
  theatre opens. Not checked: reduced motion, and on Pages (only the local preview).

## Built (2026-12-04, later): the content pass, and a fourth reel

The user asked for "final changes" to the films' content, animation and dialogue, and approved all eight:

1. **The Map That Lied resolves by reasoning.** The archivist decides first ("Plumb was THERE. Bluster only heard
   tales."), and the dig only confirms it.
2. **The Comet Pill Swindle is now historically true.** In 1910 Camille Flammarion wrote that the cyanogen in Halley's
   tail could harm life, but he thought it unlikely. Other astronomers said the gas was far too thin, and comet pills
   really were sold (Science History Institute, "The Comet Panic of 1910 Revisited"; The Conversation, "Halley's
   Comet, Covid-19, and the history of 'miracle' anti-comet remedies"). Gadge tore the newspaper in half and only
   told the scary half. Nell finds the other half (gadgeFlusters), and the insert joins them (paperInsert).
   The lesson: "What did they REALLY say?" The Paris/Peoria fingerpost is gone.
3. **This very week.** A card says it all really happened, and that Earth passes close to the real tail this
   week. Then comes `cometTonight` (the Archivist and Nell under the comet in King Square). The card says "passes
   close", not "passes through", because later calculations suggest Earth may have missed the tail.
4. **The love letter's epilogue.** `loveWalk` shows Rose and Edwin arm in arm on the 1870 street, with the postman
   still asleep on his feet. The card before it says the archivist filed a copy under P.
5. **No two plain cards in a row.** The Map film got `mapTavern` (the sailor's serpent tale, as a flashback) and
   `mapTrace` (a close-up of someone tracing Bluster's map, ILAND and all, labelled COPY). The rule is checked with
   a one-line script over `FILMS`. A shouted `big` card straight after a card is the house style and is allowed.
6. **Insert shots.** `loveIndex` (Dudley's index card in drawer D: "DEAR, One letter, Filed by Dudley").
7. **The fourth reel: The Fish That Grew** (`fish`, primary vs secondary). Eli Lunt catches one small fish in 1880
   and writes it in his diary that night. Thirty years of retelling, a newspaper (1895) and a book (1910) make it
   the size of a rowboat. The archivist stamps the diary PRIMARY and the paper and book SECONDARY ("made later").
   Grandpa Eli: "Well... it FELT that big." Scenes: fishCatch, fishDiary, fishTell, fishGrow, fishStampP,
   fishStampS, fishEnd. New CAST: eli, eliOld, boy, sailor, postmanOld.
8. **The audience sings.** "Root, root, root" is now `songHall`: the Nickel's own crowd in red plush seats,
   waving boaters, with notes rising. The old ball-park `songRoot` slide is gone.

- **The bill** is now Love Letter, Comet Pills, the song, the Map, the Fish. The song is a full-width one-line
  row (`li.wide`), so five items fit at 1366 x 650 without scrolling.
- Each film now runs about 2:10 to 2:20.
- **Verified in the preview**: a contact sheet of every new scene at its still and up close; the whole programme
  (87 shots) drawn at the start, middle and end of each shot with no errors (7 ms at most); every scene's `still`
  inside its length (reduced motion); the bill at 1024 x 768 and 1366 x 650. Not heard: the narrator reading the
  new cards.
