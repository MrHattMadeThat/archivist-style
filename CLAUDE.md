# Handoff: The Bottom Shelf (the Archivist museum game)

Read `README.md` first. This file is for agents working in the repo.

> **Active Parallel Polish Plan (2026-12-06):** See `docs/POLISH_PLAN.md` for the 3-pass studio polish roadmap and **strict file-ownership boundaries** while Pass 1 (Cohesion & Payoff) and Pass 2 (Studio Presentation) run in parallel. Respect the lane boundaries so `world.js`, `index.html`, and `css/desk.css` stay conflict-free.

## Direction from the user (keep to these)

- Educational game. Setting: **Saint John, N.B., around 1910**, the Natural History Society of New Brunswick's museum on Union Street.
- Palette: **Gaslight** (blue night, amber gas light). Mothball and Formaldehyde stay in `arrival.html` only for comparison.
- Weirdness must be **historically accurate**. No invented creatures, glowing eyes or fake mottos. Every exhibit label states something true; where a 1910 label was wrong, the card says so under "What we know now".
- The Archivist stands **upright** (the user asked for less hunch).
- Wolastoqey and Mi'kmaq belongings are deliberately not shown yet. Don't add them without the user deciding how.

## How the art works

- Every sprite is drawn in code: `T(w, h, drawFn, {border})` makes a canvas texture. `compose()` adds the pale paper cut margin and grain. `S(tex, ppu, ax, ay)` makes a pivoted plane.
- The Archivist is a pinned paper rig: legs, coat, arms, head, hat, scarf and suitcase. Side and back body drawings plus side, front and back heads are swapped at the edge-on frame of a flip.
- The ink toolkit (`path`, `ink`, `hatch`, `shade`, `mottle`...) is copied in both pages. If a third page appears, pull it into a shared script.

## Character style (both figures; keep new characters to it)

- `cel()` shading: flat base colour, a hard-edged shadow crescent on the side away from the light (light from upper right) with hatching inside, and a thin warm gaslight rim on the lit edge.
- Heavy outer outline, thin inner lines, dashed `stitch()` seams, `flecks()` for wool texture.
- Period dress drawn as cut cloth. The Archivist wears a Chesterfield overcoat with a velvet collar, pinstripe trousers with turn-ups, and spats over boots. The attendant wears a striped 1910 shirtwaist with a high boned lace collar, a cameo and a ruffled jabot, and a Gibson-style pompadour with a pencil tucked in.
- Signatures: round spectacles, the striped scarf, the quill in the hat, index cards in the pocket.
- The Archivist has side, back and **front** drawings for coat, legs and head. Walking toward the camera shows the front, and standing still for a few seconds or opening a card turns them to face the viewer.
- Arms are two pinned pieces (`makeArm`): upper arm at the shoulder and forearm at the elbow. The case hand uses the gripping forearm. The case hand is the Archivist's left: screen right from the front, screen left from behind.
- The attendant is a small rig: body, head, eyes and writing arm. She writes until the Archivist comes within about 4.5 units, then looks up, follows them with her eyes and blinks.
- `arrival.html` still uses the older, simpler Archivist drawings.

## Interior (`index.html`, the main page)

- World: x from -20 to 20 (four 10-unit rooms), z from -5 (back wall) to +5 (open front), floor at y = 0. Partitions at x = -10, 0 and 10 have a doorway at z between -2 and 1.
- `EXHIBITS` holds every card's text, room and interaction spot (`at`). `solid()` adds collision boxes. Tap-to-walk uses A* on a 0.25-unit grid (`routeTo`). (The galleries are one of three areas now; see below.)
- Test hooks on `window.museum`: `tick(n)` steps the simulation (needed when the browser pane is hidden, because animation frames stop), `frame()` returns a JPEG data URL of the current view, `walk(x, z)`, `open(id)`, `close()`, `go(x, z)`.
- **Trap:** `tick()` skips the real `frame()` loop, so it can't prove the game runs. A crash inside `frame()` once froze all movement while `tick()` tests passed. Before calling it working, run the real loop: reload, replace `window.requestAnimationFrame` with a `setTimeout` shim straight away, then send real keyboard and pointer events and check `window.museum.me` moved and no errors were thrown. Load with a fresh `?v=` query, because the browser caches the old file.
- The page is the whole experience, full-screen, with no surrounding page. Sources live in `README.md`, not on the page.

## The offices, the stacks and the story (2026-11-26)

- The script moved out of `index.html` into `js/world.js` (classic script). `js/story.js` (loaded first) holds the
  stages, objectives and every line of dialogue as `window.STORY`. `js/desk/` is ES modules: `main.js` exposes
  `window.Activities` with `.desk()` and `.shelf()`, which open over the world in `#overlays`.
- **Areas**: `AREAS` in world.js. The galleries are x -20..20; the offices (Curator's office, landing, your office)
  are x 60..90; the basement stacks x 120..140. Same z range and floor everywhere. Doors (`DOORS`) fade and move
  you. `blocked()`, the A* grid, the camera clamp and `roomAt()` all read the current `AREA`.
- **Interactables**: `EXHIBITS` (cards) plus `THINGS` (doors, Mr. Harrow, your desk, the shelves), each with an
  `area`. `interact()` routes them. The prompt bubble is clickable (for touch).
- **Mr. Harrow** (invented Curator): a standing rig (body, head, eyes, gesturing arm), same cel style. He stands in
  his office, or beside your desk during case 1 (`STORY.stages[...].harrow`). His collision box moves with him.
- **Story state** is saved in localStorage keys `archivist:slot-1` through `archivist:slot-3`: stage, boxes fetched
  (`have`), papers carried, and desk progress per case. File 1 reads the old `archivist:save-v1` until its first slot write.
- While the desk or a shelf is open, `document.body.dataset.overlay` is set: the world ignores keys and pointer, and
  skips rendering while the (opaque) desk is up.
- The desk's content is in `js/desk/cases.js` and `js/desk/sources.js`. Word every task with `docs/WRITING_TASKS.md`
  and run `node scripts/check.mjs` after any content edit. Only sources that existed by 1910 (the desk is in 1910).
- Test hooks added to `window.museum`: `go(x, z, area)`, `area()`, `stage(name)` (set or read), `game()`,
  `say(lines)`, `open(id)` (any exhibit or thing, e.g. `open('mydesk')`). On the desk: `desk.solve()`, `desk.state`.
- **Layout check**: replaced on 2026-11-28 by `desk.fits()` at nine screen sizes (see "The desk redesign" below). The
  old rule (the work card must never scroll at 1366 × 650) is gone: the card now scrolls inside itself.
- Port 5544 is often taken by another session's server; `archivist-office` in `REPOS/.claude/launch.json` serves the
  same folder on 5546.

## Guided sample, markers, looking back (2026-11-26, second pass)

- **The pointing hand** (`js/hand.js`, classic script, `window.HAND`): a printer's manicule drawn in code. One drawing,
  three uses: the **quest marker** in the world (`questGoal()` / `questMarker()` in world.js: it points at the stage's
  `goal` from `js/story.js`, or at the door that leads toward it, or along the screen edge when it is off screen), the
  **idle nudge** on the desk (after 6 s without a click), and **Mr. Harrow's coaching**.
- **The guided sample** (stages `sample` and `sampleFile`): after the meeting, Mr. Harrow stands by your desk and coaches
  case `c0` (George Stewart's 1877 book on the Great Fire of St. John) with `js/desk/coach.js` + `js/desk/tutorial.js`:
  a bubble with Back/Next and the hand moving with his words. Steps with `until` wait for the student. Then he walks you
  to the stacks (`DO.toStacks`) and runs a coached, locked filing at shelf P – Z (`DO.tutorShelf`), then sends you back
  up (`DO.toDesk`) to case 1 on your own.
- **The coach locks the page** (user, 2026-11-26: running ahead of the tutorial was confusing). While Mr. Harrow talks
  only his bubble works; on a "Your turn" step only the step's `allow` (or `point`) target works; everything else is
  stopped and the bubble says what to do. Next can never skip a step the student hasn't done. **Skipping ahead**
  (user, 2026-12-04: knowing where to click, then clicking Next five times, was annoying): while he talks, a click on
  what his NEXT "Your turn" step wants jumps him to that step and goes through (`ahead()` in coach.js); any other
  click is still stopped. His place is saved
  (`save.coachStep`) and resumes if the student leaves the desk; `readq` resumes from the saved marks.
- **Next is big and pulses** (brass, one slow beat a second; off with prefers-reduced-motion), in the coach bubble and
  in every world dialogue. The user asked for a "big flashing next button"; a hard flash was avoided on purpose.
- **Dialogue Back/Next**: buttons and the ← → keys. Back never crosses a `do` line (a walk, a fade or a stage change).
- **Looking back on the desk**: ◂ Back in the work card's top row, or a finished task's card in the top bar, shows an earlier answer
  read-only with its proof underlined. Results now keep `proof` (the line key) and `first` (a wrong first answer).
- **Paper seams**: `T(..., {cut:{t, b}})` removes the white paper margin above `t` / below `b` px, where two pieces join.
  Used for the necks (they tuck under the collars) and the elbows (the upper sleeve also overlaps the forearm). Keep
  new jointed pieces to this.
- **Thick walls**: partitions are `thickWall()`: the cutaway outline extruded 0.22 units, faces textured, cut edges
  hatched plaster (`TX.poche`).
- **No spinning**: the Archivist turns by the way they actually moved, and only when they moved, so pushing into a wall
  never flips them.
- Browser module caching: `?v=` on the page does not refresh ES module imports. In the preview, `fetch(file, {cache:
  'reload'})` each changed module before reloading.

## The desk redesign (2026-11-28)

- **Why**: kids were confused when the desk popped up, and on square monitors the paper was squeezed (139 px wide at
  1024 × 768 with Windows at 125 %) and **Finish the case** fell off the screen. Plan: `docs/DESK_REDESIGN.md`; the
  approved mockup: `docs/mockups/desk.html` (open it through the local server).
- **The look**: your desk under the gas lamp. Wood falling into the Gaslight blue, a green baize blotter with the paper
  in the lamp light, cut-paper sheets (pale margin + hard shadow via stacked `drop-shadow`, slightly uneven
  `clip-path` edges, an SVG-noise grain in `--grain`), the task on a ruled index card. All in the desk section of
  `css/desk.css`; the desk uses `box-sizing: border-box` (the rest of the game doesn't).
- **Two areas, not three** (`js/desk/desk.js`): the papers column is gone. The task's papers are **folder tabs** on the
  blotter; papers used earlier in the case are in **Other papers ▾** (a drawer). The versions of a paper are one
  switch inside the sheet: "Read it in: Easy words · His own words · The 1613 page" (`js/desk/doc.js`). The progress dots
  are now a card per task with a word (`WORD` in desk.js: Question · Sort · Ask · Compare ...), seal colour when done.
- **The card never pushes a button off the screen**: `.card-body` scrolls; `.actions` (hint + Check) and Next are moved
  into `.card-foot`, which never scrolls. The card scrolls itself to the current step after each render.
- **The Now line**: the title of the LAST `.step.now` is lifted out of the card into the Now line at the top (a stamp
  or an answer stays open while its proof step is current). `step(..., 'later')` returns nothing now: later steps are
  hidden, not greyed (kids read greyed steps as things to do). With no current step the Now line uses `.ask`.
- **The research question opens BIG** (user, 2026-11-28): while a `readq` task is under way, `.rqstage` covers the desk
  with the question in the middle, "Your Research Question" larger still, with a gleam across the title (the pulsing
  glow round the card was removed at the user's request, 2026-11-28). The words are clicked there. Done: a green ✓, then (900 ms) it flies onto its slip under the top bar
  (`flyUp()`, Web Animations) and a brass pin drops in (`.pin.drop`, the `box` sound). `rqPhase` is
  'big' → 'leaving' → 'pinned'; `updatePhase()` lands it at once if the task moves on mid-flight. A second `readq` with a
  new `rq` (case c3) does it again, marked "A new question". The case letter no longer repeats the question; its
  button says **Read your question**. Reduced motion: no glow, no flight.
- **`.rqcard` is whichever question is showing** (the big card while it is up, else the pinned slip): the tutorial
  points at `.rqcard` and `.rq-mark[data-tag]`, and the big card comes first in the DOM. Keep the class names listed at
  the top of desk.js; js/desk/tutorial.js points at them.
- **No words on an empty desk** (user): with no paper out, the blotter shows only the paperweight.
- **The lamp follows the work**: `desk.dataset.focus` = 'paper' while a proof line is wanted (the blotter gets an amber
  ring, the Now line an arrow), 'card' otherwise (the card glows, the paper dims a little).
- **The hand points from beside, never over words**: `HAND.make(...).beside(target)` (js/hand.js) tries left, above,
  below and right, scoring each by how many of nine points would cover text or buttons (`WORDS`), and aims at the first
  line of words that wrap. The desk's idle nudge and Mr. Harrow's coaching both use it; the coach also scrolls his
  target into view once per step (the paper and the card scroll inside themselves).
- **Guided sample**: one step added after WHERE ("There. Now it is pinned to the top of your desk..."), step 2 reworded.
  Walked end to end at 1366 × 650 (2026-11-28): all 18 steps, hand on screen each time, no errors.
- **Layout check** (`desk.fits()` → `{ ok, offscreen, sideways, paper }`): no button outside the screen (buttons in the
  paper, the card body, the drawer or a letter are reached by scrolling), the big question and letters inside the
  screen, nothing scrolls sideways, and the paper's width. Run it for every task of every case in three states (fresh;
  wrong answer, a non-proof line, Check, every hint; solved), plus each case letter and report, at 1366 × 650,
  1366 × 768, 1280 × 1024, 1024 × 768, 1093 × 614, 820 × 615, 1536 × 864, 1920 × 1080 and 640 × 700. Last run
  (2026-11-28): 102 checks × 9 sizes, all pass; the narrowest paper is 423 px (820 × 615).
- **Testing traps**: the start menu (`#title`, z 50) covers the overlays; hide it to test a desk opened with
  `Activities.desk({caseId, save: {}, persist(){}, ...})` (a throwaway save). In a hidden browser pane CSS animations
  barely advance, so the desk can look stuck half faded in: add a test-only style that sets the desk's
  `animation-duration` to 0, and `finish()` the flight's Web Animations by hand.

## Less on the card, the hand shows where to look, the real newspaper (2026-11-28, later)

- **The user, after playing**: far too much text on the task card; the primary/secondary definitions belong in a hover
  box; "Where to look" only distracted from where to look; Mr. Harrow's bubble covered what he was talking about; the
  newspaper's Zoom in jumped far too big and its outlines cut words off; the idle hand stayed on the stamp buttons
  after a stamp was picked (it looked like the first click hadn't worked) and pointed at MADE BY in a compare that
  wanted a line in paragraph 2; clicking a chosen line again jumped to the other paper.
- **Pads** (`pad()` in tasks.js): the name and a "?"; what it means is `data-tip`, shown by the desk's `.tip` box on
  hover or keyboard focus (desk.js, "what a button means"). Used by the stamp and the sort bins. The stamp's "Your
  question is about" line is gone (the question is pinned at the top).
- **Hints**: `guidance()` prints nothing until **Need a hint?** (see docs/WRITING_TASKS.md). Two hints for every
  task; the first also outlines the zone. Compare shows the hint button from the start.
- **The idle hand points at where to look**: tasks expose `want` ({ref, exact}: the proof still wanted).
  `whereToLook()` in desk.js turns it into the folder tab (another paper is open), the line (`exact`, guide 'show'),
  the paragraph, the label, or the Easy words tab. It scrolls the paper to it once per new target.
- **Click the chosen line again to let go of it** (every task type). **Compare no longer jumps** to the other paper:
  the Now line says "Now find it in Parkman’s paper." and the empty proof box has **Open this paper →** (`ctx.open`).
- **Mr. Harrow's bubble** (`place()` in coach.js) sits in the first corner that doesn't cover his target: its usual
  corner (bottom left on the desk, bottom right in the stacks), then the top on that side, then the other side.
- **The real newspaper page** (paper.js): Whole page / **Fit the width** (scrolls down, never sideways), a round
  **reading glass** (`.glass`, ~1.1x the scan's own pixels) under the mouse or a held finger, and a numbered button
  per comet story that opens it **close up** (`closeUp()`: the scan cropped to the story, 1.5x, scrolls down). The
  outlines (`scan` boxes) were re-measured on the scan so they enclose each story from headline to last line, and
  are drawn with `outline-offset` outside the column, no fill and no label over the print.
- Verified in the preview (2026-11-28): the case 1 Parkman stamp (hand goes to WHEN after the stamp), the tooltip,
  deselect, the case 2 compare (no jump, Open this paper, the hand at paragraph 2), the hints, the guided sample's
  bubble moving to the top for the 1784 paragraph, the newspaper's glass and both close-ups; `desk.fits()` for every
  task fresh / with both hints / solved at 1366 × 650 and 820 × 615 (not the other seven sizes); no console errors.

## Show me, sorting one line at a time, paper colours, ink checks (2026-11-28, evening)

- **The user, playing the live site**: the "where did Parkman get his facts?" proof was too hard for middle schoolers;
  after 2-3 tries they should be offered the answer; Back seemed broken; "prove that the research question changed"
  made no sense; an automatic change of paper needs to be obvious; the green checks should be drawn like a fountain
  pen, bigger; the sort (CAN BE CHECKED / OPINION) looked like a multiple-choice list.
- **Stuck? Show me** (`stuck()` / `showProof()` in tasks.js): after two wrong lines, or both hints and a wrong line,
  the card's foot offers it. It underlines a proof line (compare: one in each paper); the student still presses
  Check. The result has `shown: true`, grade red but no mail; `sealOf()` in desk.js says "Shown the proof".
- **`prove`** (question tasks): the proof step's own words. Used for the Parkman-facts question ("Find the line where
  Parkman mentions Champlain’s book") and case 3's last question, now "Why?" with "Your new question is about the
  1860s. Click the line in Parkman’s label that fits it." Both got more `near` hints.
- **Back**: it worked, but looking back at a "read the question" task showed an empty blotter (it looked broken).
  `questionReview()` now shows that question on the blotter.
- **Paper colours** (`COLOURS`, `colourOf(id)` by the paper's place in the case): a band on its folder tab, a frame
  round its sheet, the drawer entry, and its proof box in a compare (`.paper-col`). A paper that comes onto the
  blotter slides in and its tab lifts (`.arrive`, from `lastShown`).
- **Ink check on the folder tab** (`tick(key)` in dom.js, class `.inktick`; `.tick` was already taken by the stacks'
  request slip): when a paper holds the student's proof, its tab gets a check about twice the old ✓ (32 × 28 px), a
  nib blot, a down stroke and a thinning upstroke, written left to right (~0.75 s) the first time, then just there.
  ONLY the article tabs (user: not every check in the game; steps and the top bar keep the plain ✓).
- **Sort, one line at a time**: the line on its own slip (underlined in its paper, which opens), the two bins, then
  the verdict and why with **Next line →**. No list of lines, and lines in the paper can't be clicked (`pointing`
  false). The folder tab gets no proof tick for the line being sorted.
- Verified in the preview: the sort through feedback and Next line (paper slides in, hand on Next line), Back to a
  question, Show me on the Parkman question, case 3's reworded question, the guided sample end to end; `desk.fits()`
  for every task (fresh, both hints, sort feedback, solved) at 1366 × 650 and 820 × 615; no errors.

## Miss Lyle's picture books (2026-12-01)

- Differentiation for Grade 6 / adjusted Grade 8 (the user's idea): optional picture books with moving pictures that
  explain the WHY (what an archivist is for). Plan, sources and status: `docs/BOOKS_AND_PICTURES.md`, which also
  plans the Nickel picture theatre (built 2026-12-02: see "Carleton Street and the Nickel" below).
- All three books are built (book 1 on 2026-12-01, books 2–3 on 2026-12-02): words in `js/desk/books.js`, pictures
  in `js/desk/bookart.js` (cut paper drawn in code, 640 × 440 scenes, `draw(ctx, t)`; `idle: true` scenes play once and
  hold with a gentle sway), viewer in `js/desk/book.js`. `Activities.books()` opens the shelf (three covers);
  `Activities.books({bookId})` opens one book directly (for the planned desk link). `window.book` test hooks:
  `open(id)`, `shelf()`, `go(n)`, `draw(t)`, `page`, `id`. The shelf is the thing `books`, now in the Society Library
  (see "The library and the lecture hall" below).
- Book 2 (the museum's history) dates: Gesner opens 5 April 1842; creditors take it 1843; they give it to the
  Mechanics' Institute 1846; the Natural History Society 1890; Union Street 1906. Where Gesner first opened is
  disputed (Mechanics' Institute vs Robertson's building on Prince William St), so the book names no building.
- **Esc in an overlay must `stopPropagation()`**: the world's keydown is on `window`, and the overlay's handler (on
  `document`) runs first and clears `data-overlay`, so the world then took the same Esc as "pause". Fixed for the
  book, the newspaper and the stacks on 2026-12-01; do the same in any new overlay.
- Testing: render every scene into one contact sheet by importing `bookart.js` in the page and calling each scene's
  `draw` at chosen times. Verified 2026-12-01 at 1366 × 650, 1024 × 768, 820 × 615 and 640 × 700 (Next on screen,
  no sideways scroll), keys, read-aloud calls, Esc; no errors. Books 2–3 and the shelf checked 2026-12-02 the same
  way (contact sheets of all 14 new scenes; shelf at 640 × 700). Miss Lyle's voice has not been listened to.

## Carleton Street and the Nickel (2026-12-02)

- The user asked for the theatre in the map, from the notes in `docs/BOOKS_AND_PICTURES.md` and their two photos (the
  Stone Church's front; NBM 1996.44.26 with the Institute to the left of the church). The photos are NOT in the repo
  (it is public); they were pasted into a chat. Drawn from them: the Institute as a classical wooden hall with a
  four-column portico and pediment, the church's square tower with tall corner pinnacles, crenellated gables, round
  window over a pointed door, two tall pointed windows. **Guesses**: all colours, the Nickel's sign and bulbs, the
  bills, the neighbours, the lamps, and the whole inside of the theatre.
- **New areas** (`AREAS`): `carleton` (x 600..640, outdoor, `buildCarleton`) and `nickel` (x 660..680: the lobby with
  the box office, and the auditorium; `buildNickel`). Rooms may now set `draw` (their own end-wall drawing: the
  auditorium uses `drawScreenWall`) and `dark` (no pools of lamplight). Doors: `to-carleton-st` (a fingerpost in King
  Square at x 333.8, "CARLETON ST. · THE NICKEL") ↔ `to-king`; `to-nickel` (the Institute's door, its own cut-out) ↔
  `to-carleton` (the mat at the lobby's open front). All the drawing and building code is in one block in world.js,
  "CARLETON STREET: THE NICKEL AND THE STONE CHURCH".
- **A visit**: the box office (`kind: 'ticket'`) sells a ticket for five cents (`G.ticket`); the screen
  (`kind: 'films'`, at the front of the left aisle) needs it and opens `Activities.films({onClose})` (js/desk/film.js);
  without a ticket the usher sends you back. Leaving by the street doors gives up the ticket, so each visit costs a
  nickel. `G.ticket` is not kept in the save file (saves.js keeps only its own fields), which is fine. Lines:
  `STORY.nickel` and `STORY.look` (`nbill`, `hats`, `nickelpiano`) in story.js. Speakers `ticket` and `usher` have no
  face. The theatre is open at every stage (decision for now: no story time passes).
- Town cards T-4 (the Institute: 1840, Gesner's museum 1846, the Society 1890, the Nickel 1907) and T-5 (the Stone
  Church: 1824–1825, first stone church in Saint John, stone "said to" have come as ballast).
- The screen glows and the projector beam wobbles very gently (`nickelTick`, slow sines, well under 3 changes a
  second), and not at all with reduced motion or the Options flicker switch off (`flickerOn()`,
  localStorage `archivist:flicker`, '0' = off).
- Sound: Carleton Street uses the `street` cue; inside the Nickel the `entrance` cue for now.
- **The films** (built by a subagent the same day): `js/desk/film.js` (viewer), `films.js` (programme), `filmart.js`
  (27 scenes), `css/films.css` (injected by film.js). Mourning card for King Edward, the bill, *The Misfiled Love
  Letter*, an illustrated song ("Take Me Out to the Ball Game", 1908), *The Comet Pill Swindle*, *The Map That Lied*.
  Music via `MuseumAudio.music(name)` (`nickel_piano`, `nickel_agitato`). Test hooks `window.film`. Details: "Built" in
  `docs/BOOKS_AND_PICTURES.md`. Films run ~1:45 each (longer than the 60–90 s plan). Not yet heard: the piano, the
  narrator.
- **Films built from the game's own art (2026-12-04, user)**: the user rejected a first restyle (book puppets with
  cel shading) as "not the in-game characters and backdrops". Now every film scene is made of the game itself:
  - **Sets** are renders of the game's places in `img/films/*.jpg` (1280 × 960): square-day, square-night, office-mine,
    office-curator, union-day, sydney-day, burial-day, lodge-room, lodge-kitchen. How to remake one:
    docs/BOOKS_AND_PICTURES.md, "The films in the game's style". Street pictures are cropped (`{ zoom: 1.2, ay: 0 }`)
    to hide the cut edge of the world at the bottom. They are fetched only when the theatre opens (`warmSets()`),
    not at game start (main.js imports film.js at boot).
  - **People** come from world.js's own painters through `window.museum.art` (`artApi()`, added near "where the
    townspeople stand"): `art.person(spec, id)` gives body/head/arm canvases; `js/desk/filmstage.js` keeps the films'
    CAST (gadge, nell, edwin/edwinOld, rose/roseOld, dudley, postman, bluster, plumb, astronomer, vendor, batter,
    umpire) and borrows the town's folk ('folk:N'). `drawPersonHead` gained `hat: 'top'` for Gadge.
  - **The Archivist** is the game's own front rig (`art.archivist()`), posed by `S.archivist(ctx, x, y, o)`.
  - Props (the A–XYZ drawers, Gadge's cart with the game's `wheelF`, maps, signs) are cut with bookart.js's tools in
    the game look (`setLook('game')`); the lantern slides keep painted glass but use game people. Miss Lyle's books are
    unchanged. A frame takes up to ~26 ms at 1280 × 960 in the preview.
  - The intertitles were rewritten the same day (funnier, each film +2 cards, "The moral:" closers; The Map That Lied
    now says why a copied map is not a second witness); lovePost's sign is CITY HALL (Saint John was a city from 1785).
  - **Content pass + fourth reel (2026-12-04, later, user approved all eight)**: the Pill film follows the real 1910
    scare (Flammarion said the tail's gas COULD harm us but thought it unlikely; Gadge tore the paper and kept the
    scary half), the Map film resolves by reasoning before the dig, new inserts and flashbacks so no two plain
    cards play back to back, a love-letter epilogue, the song's "root, root, root" shows the Nickel's own audience,
    and a fourth reel, **The Fish That Grew** (primary vs secondary). Bill order: letter, pills, song, map, fish.
    Details: docs/BOOKS_AND_PICTURES.md, "the content pass, and a fourth reel".
- Verified 2026-12-02 in the preview: the views (frame()), the whole walk square → Carleton St → lobby → usher → box
  office → screen, both cards, and the real loop (rAF shim, arrow keys move you in both areas), no errors.

## Start menu and pause menu (2026-11-26; start menu redone 2026-11-28)

- **The game is called The Bottom Shelf** (user, 2026-11-28; it was "72 Union Street" on the title). The page title,
  the title screen and the backup file names (`the-bottom-shelf-file-N.json`) use it. The card over No. 72 in the
  opening (`#optitle`) stays **72 Union Street**: it names the building (user, 2026-11-28). The save format id stays `archivist-save` and the localStorage keys
  stay `archivist:*`, so old saves and backups still load.
- **The start menu** (user, 2026-11-28: three save files up front looked odd): **Continue** (hidden with no save;
  the file played last, `archivist:last-file`, else the newest `savedAt`; its line says "File N · Chapter n: name"),
  **New game**, **Load game**, then **Options**, **Credits**, **Sources**. New game starts in the first EMPTY file
  without asking; with all three in use it opens the file sheet as "New game" (every card says Start over here).
- **Views**: `#title[data-view]` is `main` (the menu on the left) or a sheet in the middle: `files`, `confirm`,
  `credits`, `sources` (`titleView()` in world.js). Esc backs out of any sheet; ← → move between file cards.
- **The file sheet** (`#files`, `renderSaveFiles()`): three index cards side by side (one column under 760 px wide):
  File N, saved time, chapter (`chapterOf()`, from the stage order in js/story.js), the To do, **Load** (brass),
  then Download backup · Import backup · Start over. An empty file is a dashed empty place with **New game here**.
  Start over and importing over a file ask first (`#titleconfirm`).
- **Class names**: the title's sheets are `.tsheet`, `.savesheet` and `.tread`, because the desk's CSS already owns
  `.sheet` and `.reading` (the first try picked up the desk's paper). The pointing hand stays on the main menu;
  sheets are `.nohand` (no hand, no hover-focus).
- Fixed in passing: going to the main menu from Union Street left you standing in the title shot (`pose()` doesn't
  run on the title, so `enterTitle()` now hides the rig).
- Verified 2026-11-28 at 1366 × 650 (menu fits without scrolling), 820 × 615 and 640 × 700 (the file sheet scrolls):
  Continue back to your place, New game into an empty file, the all-full New game sheet, Start over's question,
  Esc everywhere, Credits, Sources (Back pinned to its foot), no errors.
- **Pause**: the button (top right; the dialogue box covered it at the bottom) or **Esc** in the world, including during
  dialogue. Esc with a catalogue card open still closes the card. `#pausemenu` is a `<dialog>`: Resume (Esc also
  resumes), Download save, Options and Main menu. Esc closes the desk or stacks.
- `paused()` (title up or pause open) stops `frame()` entirely: no stepping, no animation, keys ignored.
- Testing: use an empty save file, or choose **Start over** on the file used for testing.

## Chapters 2 and 3, and new task types (2026-11-27)

- The class's first playtest: "the questions were basically all the same" (every task was stamp + proof). The desk now
  has seven task types: `readq`, `stamp`, `question`, `compare`, `sort`, `order`, `catalogue` (js/desk/tasks.js; the
  table is in `docs/WRITING_TASKS.md`). `node scripts/check.mjs` fails a case with three tasks of one type in a row.
- `papersOf(task)` (tasks.js) is the ONE place that lists a task's papers (compare keeps them in `find`, not `docs`).
  The world's `docsOf` and the desk's pile both use it: forgetting this once left compare papers out of the filing.
- Tasks may handle line clicks themselves (`point`), underline several lines (`selected`), and blank label lines
  (`hide`, for catalogue; the pile then says "Maker not known yet"). `ctx.show(id)` switches paper AND opens its easy
  words (the map opens on its scan otherwise, where nothing can be clicked); `ctx.reveal()` scrolls to the chosen line.
- Chapter 1 trimmed: case 1 is two stamps and a "can a map be a source?" question; case 2 opens with a compare.
- Chapter 2 (`c4`, stages fetch4 → report4) and chapter 3 (`c5`, fetch5 → report5) in `js/story.js`; a narrator line
  ("Chapter 2 · Two accounts") marks each start. Sources: Lescarbot via Ganong 1902; Pagan's 1797 deposition via Kilby
  1888 (`printedIn`: filed in Kilby's box); Wright's via Ganong. Details in `docs/SOURCES.md`.
- Card height: superseded by the desk redesign (2026-11-28): the card scrolls and its buttons are pinned to its foot.
- Preview: `archivist-chapters` in `REPOS/.claude/launch.json` serves this folder on 5547 (5544/5546 are often taken).

## The title screen, Options, Credits (2026-11-28)

- The user asked for a title screen and start menu that feel like a real game, with the voice switch and other
  settings in Options, reachable from the title and the pause menu, and an animation behind the title.
- **The live title** (world.js, "THE TITLE SCREEN"): while `#title` is up, Union Street at night plays behind it.
  `enterTitle()` (from `showTitle`) saves your place (`TITLE.saved`) and moves to the street; `leaveTitle()` (from
  `startPlay`) puts it back. `titleTick()` runs from `frame()` while paused at the title: the camera follows
  `TITLE_SHOTS` (a 46 s loop, ended behind a quick fade; the menu is on the left so the subject sits right of centre),
  a cab passes every ~31 s, a woman under an umbrella (`W.folk[1]`) walks by, fog sprites drift (`W.titleFog`),
  and Halley's comet (`TX.comet`, additive, `W.titleComet`) hangs over the open lot beside No. 72 (in front of the far
  roofs at z -24: the museum and its neighbours hide anything lower). The moon is hidden on the title. `isNight()` is
  true on the title; you (the rig) are hidden. Music: the street cue, from the first click or key (browsers need a
  gesture). It never touches the cab while an opening is paused (`CUT.on`).
- **The menu**: logo + `.menu` buttons in period type on a dark shade (`.title-shade`); the pointing hand (`HAND.make`,
  class `menu`) points at the chosen button; arrow keys move, hover focuses. `root.pointHand()` places the hand
  directly (focus events do not fire while the window lacks focus, as in a hidden preview pane). Esc backs out of
  Credits and the New game question. `body.at-title` hides the HUD, the prompt, the To do and the dialogue box.
- **Trap (fixed 2026-11-28): soft see-through sprites must not write depth.** The title's fog puffs and the train's
  smoke used the normal sprite material, which writes depth wherever a pixel passes `alphaTest`. A nearly invisible
  puff drawn first (draw order follows each sprite's anchor, and wide sprites are anchored at a corner) then blocked
  whatever was behind it and drawn later: parts of the horse and the building beside No. 72 vanished. `haze(sprite)`
  turns depth writing off and draws it last (`renderOrder` 10). Use it for any new fog, smoke, steam or mist. Measured:
  6,321 wrongly darkened pixels in one title shot before, a few edge pixels after.
- **Options** (`#options`, a `<dialog>`): sound sliders, the read-aloud switch with the voice slider, and the controls.
  Opened from the title (`#title-options`) or the pause menu (`#pause-options`); `audio.js` binds its sliders and the
  switch by their data attributes, so they are the only ones now. `paused()` is true while it is open.
- **Credits** (`#credits`) and **Sources** (`#sources`, the real papers and places with links) are separate sheets
  since 2026-11-28.
- Verified at 1366 × 650: title shots, Options from both places, Credits, arrow keys, Continue back to your place,
  Main menu and back, a New game ("Board the train" over the live title), and pausing mid-opening. Not checked on a
  phone-sized screen; the comet is only visible in the later shots of the loop.

## The new opening, the town and the real newspaper (2026-11-27, evening)

- The plan is in `docs/STORY.md`: who you are (a compulsive cataloguer), the theme as a joke (Percy Gage's comet
  pills), a mystery (Mr. Tull, Box 17), real dates (Tue 17 – Thu 19 May 1910), and the pacing rule.
- **New areas** (`AREAS`): `line` (x 430..560, the train from outside, opening only), `square` (x 300..372: King Square,
  Sydney Street, the old burial ground), `lodgings` (x 400..420: Mrs. Hanlon's kitchen and your room). New doors:
  `to-square` / `to-union` (Union Street's west end ↔ the square's east end), `to-lodgings` / `to-sydney`. The quest
  marker routes through any doors with `doorToward()` (a breadth-first search over `DOORS`); `DOOR_TOWARD` is gone.
- **Day and night**: a stage with `night: true` is dark and gaslit; any other stage is a foggy day. `applyTime()` (from
  `setStage` and `enterArea`) swaps the outdoor skies (`W.skies`: TX.sky / TX.skyDay), hides the moons, uses the area's
  `fogDay`, and dims outdoor gas glows (`g.outdoor`, `g.dayK`). Indoors is gaslit either way.
- **The townspeople**: `makePerson(spec, id)` builds a body, a head (and a looking-up head for the comet night) and an
  optional arm from a description (`GAGE`, `HANLON`, `FOLK` near Mr. Harrow's drawings; `drawPerson`,
  `drawPersonHead`, `drawPersonArm`). `placeCast()` (from `setStage`) puts them where `CAST_AT` says for the stage, or
  hides them (and switches their THING off with `off: true`; the prompt and the quest marker skip `off` things).
- **The opening** (`runOpening`): outside (`CUT.line`, `CUT.follow` tracks the train; `lineTick` turns the wheels, moves
  the side rod and puffs smoke), inside with Gage (`DO.cards` spills your index cards, `DO.gageGo` walks him off), the
  cab with the cabman talking (`STORY.opening.cab`, said while the cab drives), then the door as before. `CUT.cam.k`
  sets how tightly the camera follows.
- **New DO lines**: `cards`, `gageGo`, `paper` (opens the newspaper, goes on when it is folded), `sleep`, `toSquare`,
  `toHarrowOffice`. A choice may set `who` (e.g. `narrator`) so its reply is not said by the line's speaker. Cards of
  type `note` show a letter or an index card (`note: { tag, lines }`).
- **The newspaper** (`js/desk/paper.js`, `Activities.paper()`): the real Standard of 18 May 1910, set in type (with
  `UnifrakturMaguntia` and `Oswald` from Google Fonts) and as the scan in `sources/`, comet stories marked.
- **Town catalogue cards** (`TOWN_CARDS`, pushed into `EXHIBITS` with `area`, `place` and `head: 'Your index card'`).
- A saved game resumes at its story checkpoint (`START` near `loadSaveFile`). The bed only works at stage `sleep`; the desk at a
  stage with no case can play `STORY.deskEvent` (the stuck drawer).
- Fixed in passing: on Union Street a comment had swallowed the line that puts up the telegraph poles.
- Verified in the browser at 1366 × 650 (2026-11-27): the whole path from a new game to chapter 2, no errors. Not
  heard: nothing new has sound of its own yet (the foghorn the cabman mentions, the train from outside, the square's
  crowd all use the existing cues).

## Union Street, outside No. 72 (2026-11-26)

- **The building is 72 Union Street, not Douglas Avenue.** The user asked about the NBM's Douglas Avenue building; it
  opened in 1934 (finished c. 1932), so in 1910 the museum was at 72 Union Street (the Society bought it in 1906).
  The user chose to keep 1910 and Union Street.
- **Drawn from one photo**: New Brunswick Museum 13305, "Natural History Society Building, Union Street, Saint John,
  1900-1910" (shown small on the Catherine Murdoch page of womenandmuseum.com). It shows: four storeys (three brick over
  a stone base, then a mansard with three pairs of dormers), a cornice under the roof, two arched ground-floor
  openings, telegraph poles with crossarms, a lower darker building on the left, an open lot on the right.
  **Guesses** (the photo is small and sepia): colours, the sign board's wording, the lamp by the door, the "72" in the
  fanlight, the neighbours, the flagstone sidewalk and the earth road. Replace them if a better source turns up.
- Area `street` in `AREAS` (x 170..230), `outdoor: true`: `buildStreet()` builds it instead of the room loop. Areas
  may now carry `cam` ({h, back, look, ahead, m}: camera height, distance, look height, clamp margin) and `fog`
  ([near, far, colour]); `enterArea()` applies the fog. The facade is drawn at 80 px a unit (`F72_DOOR` = the door's x).
- Doors: `to-museum` (the front door, its own clickable cut-out `drawFrontDoor`) and `to-street` (a doormat at the open
  front of the Entrance Hall: in the cutaway the street door is on the side we look in from). Doors may set `verb`,
  `labelY` and `face` ('back' = arrive facing into the room).
- **A new game (stage `arrive`) starts on the street**, left of the museum; the To do and the pointing hand lead to the
  door. Other stages still load inside the museum.
- The telegraph poles stand at the road edge of the curb (z -2.4) so they don't block the sidewalk.

## The opening (2026-11-27)

- The user asked for a real opening, not a cold open in the street: the train with some exposition, then arriving at
  the museum. **Order**: the evening train (narration: the job, the Society since 1862, Gesner 1842 → the Society 1890,
  Union Street 1906, what an archivist does), the conductor ("Saint John! Union Depot!"), a fade to Union Street, a
  hired cab pulls up at No. 72, you step down behind it and it drives off, you walk to the door, the camera rises up
  the building with the title card (`#optitle`), one line at the door in close-up, then play.
- **History checked**: trains into Saint John in 1910 used the Union Depot (1884, Station Street; CPR from 1889).
  Saint John had electric streetcars from 1893 (the Saint John Railway Co., 1897-1917) and trolleys ran on Dock
  Street, but no source found puts a line **on Union Street**, so the arrival is by horse-drawn cab and there are no
  tracks. Coach, cab, horse and cabman are typical of the period, not drawn from a particular one.
- All the words are in `STORY.opening` (`js/story.js`): narrator lines (`who: 'narrator'`, no face, italic) and the
  conductor (no face). New speakers in `SPEAKERS` with `face: null` get the `.noface` dialogue box.
- **How it runs** (world.js, "THE OPENING"): `runOpening()` is an async script over `CUT` (`cutWait`, `cutUntil`,
  `cutSay`, `cutFade`). Waits run on `CUT.t`, advanced by `cutTick()` from `frame()` only when not paused, so Pause
  holds it. `CUT.cam` takes the camera (slow glide); `CUT.lockView` stops the turn-to-face-us; `CUT.hideMe` hides you
  (riding in the cab, the camera follows `ME.x` = the cab); `ME.sink` sits you down on the train. While `CUT.on`,
  `busy()` is true, keys only drive dialogue, and `ME.target` walks still run.
- Plays once per new game: `startPlay()` runs it when stage is `arrive` and `G.opening` is unset; the end (or **Skip
  the opening**, top left) sets `G.opening` and leaves you at the museum door. Main menu → Continue mid-opening
  resumes it; it never starts twice.
- Area `train` (x 258..282, `buildTrain`): window holes in the wall texture (cut with an OPAQUE fill: a translucent
  `destination-out` only half-cuts), the country and the telegraph line scroll behind (`TX.country`, `TX.trackPoles`
  offsets). Seats are drawn at 200 px a unit to match the character. The cab is `W.cabS` (`buildCab`, `cabTick`: a
  four-beat walk, wheels turning by distance, reins as a line).
- **The cab, redrawn 2026-11-27** (the user found the first one "pretty derpy"): a brougham (curved body dropped at the
  door, bowed front glass, raised box seat, curved dashboard, lamp, whip in its socket as its own thin, margin-free
  piece), wheels drawn with no paper margin (a margin fills the gaps between spokes), slim dark shafts with the
  traces. The horse is the body and neck in one piece (no seam at the neck; the padded collar sits over the
  shoulder), the head pinned at the poll (it nods), a tail, and two-part legs (forearm/gaskin + cannon) so knees and
  hocks fold. `cabTick` walks it in four beats (near hind, near fore, far hind, far fore): ~60% of a stride on the
  ground sweeping back, then lift, fold and swing. Horse frame: x 0 at the point of the buttock, 2.55 at the withers.
- Testing: the browser pane is often hidden, which stalls `requestAnimationFrame` (and throttles `setTimeout` to about
  once a second); drive frames with a `MessageChannel` pump instead. A hidden pane's screenshot shows only its top-left
  800 px or so, so an emulated 1366-wide viewport looks zoomed in: render `museum.frame(w, h, [cam xyz, look xyz])` into
  a fixed `<img>` in the top-left to inspect a view. `museum.opening()`, `museum.skip()`, `museum.cut`, `museum.cab()`
  are test hooks.

## Sound (2026-11-27)

- **Everything in `audio/` except `audio/voice/` comes from `node scripts/render_audio.mjs`** (pass names to render only
  those, e.g. `node scripts/render_audio.mjs hoof_0 street`). No dependencies, deterministic, about 5 s. Python has no
  NumPy on this machine, so the old `render_score.py` was replaced. Never hand-edit a WAV; change the script and re-render.
- **Music**: `CUES` in the script, one per area (`audioScene()` in world.js picks it; the desk is `bench_keys`). Written as
  chords (one a bar, `Dm,A7` splits a bar) plus melody lines (`A4:2 D5:1 | ...`, lengths in beats; the parser throws if
  a bar doesn't add up) plus an `accomp(chord, bar, put)` pattern. Instruments are period ones only (1910). Loops are
  rendered twice and the second pass kept, so reverb rings across the seam. Loop noise must come from `loopNoise()`
  (plain noise clicks at the seam).
- **Effects**: one-shots are levelled by their loudest 50 ms (`{win}`), loops by RMS. `ring()` is peak-normalised: a raw
  high-Q band-pass is ~100x quieter than its burst, which is why the old hoof was only a click.
- **Hooves**: `cabTick` plays `hoof_0..3` as each leg touches down (four-beat walk); the far-side legs (0, 1) at half
  volume. `MuseumAudio.drive('cab_roll', level)` holds the wheels loop at a level that follows the cab's speed; 0 stops it.
- **Footsteps**: `wood_0..3` / `stone_0..3`, left foot 0|1, right foot 2|3. The stacks' box pick-up is `box`.
- **Voices**: `muted.voices` (saved in `archivist:audio-v1`) is separate from the slider, so switching back on restores
  the level. The cast in `js/audio.js` enables Game Sound Kit's read-aloud rules: 1906 -> nineteen oh six,
  1860s -> eighteen sixties, 1897-1917 -> ... to ...,
  c. 1910 -> about, St./Mr./Mrs./No. -> Saint/Mister/Missus/Number, · -> a comma. Screen text is unchanged.
- **Testing**: browsers cache WAVs hard; fetch each changed file with `{cache: 'reload'}` before reloading. To see what
  plays, wrap `AudioBufferSourceNode.prototype.start` and log `buffer.duration`. Nobody has listened to the 2026-11-27
  render yet: the checks were spectrograms, loop seams, harmony against the chords, and the in-game trigger log.

## Arrival (`arrival.html`)

- `window.stage.set(t)`, `style(key)`, `play(bool)`, `frame(t)`.
- Known mismatch: the exterior is still a grand temple facade (the real exterior is now Union Street in `index.html`). The real Union Street building was a bought building, not one built as a museum, so the exterior needs a redo for Saint John.

## Local preview

`REPOS/.claude/launch.json` has an `archivist-style` entry (python http.server on port 5544).

## Releasing (stale caches)

- **Bump every `?v=` in `index.html`** (the CSS and the local scripts) when a release changes how `index.html` and the
  scripts fit together. On 2026-11-28 the three-save-files push left a browser with the new `index.html` and its
  cached old `world.js`. The old script looked for the removed `#continue` button, boot threw, and the page stayed on
  "Unlocking the doors…". The `?v=` doesn't reach the desk's ES module imports.
- An inline script before the others swaps the loading text for "Something didn't load. Refresh the page
  (Ctrl+Shift+R)…" if a script error or boot's rejected promise happens while the loading screen is up.

## The library and the lecture hall: maps of their own (2026-12-04)

- **The user**: the Society Library and the lecture hall (added the same day as rooms 5 and 6 of the gallery strip)
  should be separate maps, with their own doors on the back walls of the side rooms; the lecture hall needed work, not
  a copy. The galleries are back to four rooms (x -20..20).
- **Doors**: `to-library` (back wall of the Gesner room, `GES_DOOR`) ↔ `to-gesner`; `to-hall` (back wall of Birds &
  Mammals, `BIRD_DOOR`) ↔ `to-birds`. Drawn by `drawDoor` from each room's `doors`. To make room: the Gesner window is
  gone and the portrait and bench moved right; the birds cabinet moved left to 16.6.
- **`library`** (x 720..740, `buildLibrary`): the reading room (Miss Lyle's low shelf = thing `books`, two bookcases,
  the card catalogue, the reading table with two student lamps) and Maps & Journals (journal rack, globe, lamp).
- **`hall`** (x 760..780, `buildHall`): ONE room 20 long, no partition. Its wall is `drawHallWall(half)`: one
  2000-px design drawn into two textures with the same `seed` (rooms may now set `seed`). The platform (front sprite +
  a plank plane at y 0.5, solid), the lectern on it, three rows of empty chairs (`drawChairRow`) in two blocks, the
  magic lantern in the centre aisle, the scallop chart on an easel (the `museum-pieces.js` scallop).
- **Cards** S-1..3 and L-1..3 are `ROOM_CARDS` (pushed into `EXHIBITS` with `area` and `place`, like town cards).
  The facts on them are listed in `docs/MUSEUM_LAYOUT.md` to check before release.
- Music: `audioScene()` now uses any room's `score` (library 'gesner', hall 'entrance').
- **Fixed in passing (old bug)**: tap-to-walk got stuck at a partition doorway's corner when walking left through it
  (galleries too). `lineFree` now checks the path with 0.05 of spare clearance (`blocked(x, z, pad)`).
- **The layout thinking** (what the hub needs, what to build next): `docs/MUSEUM_LAYOUT.md`.
- Verified 2026-12-04 at 1366 × 650 with the real frame loop: both doors by E, tap-to-walk to every card in both
  maps, a card opening, the picture books opening from the library; no console errors.

## The stores: a daily maze on the way to the stacks (2026-12-04, evening)

- **The user** wanted a little action, once a day, that can't be played on its own: the basement floor between the
  stairs and the stacks is now a maze that **Mr. Cobb** (keeper of the collections, invented, placeholder townsman)
  rearranges every fetch day. Plan and decisions: `docs/BASEMENT_FETCH.md`. No ghosts, nothing hurts, no failing.
- **Art**: Codex's cut-paper props in `js/basement-props.js` (`window.BasementProps`, 110 px a unit, anchored at the
  front-left corner of their floor cells; review sheet `docs/mockups/basement-props.html`, check
  `node scripts/check-basement-props.mjs`). Built as `TX.bprops` with no margin or grain (they have their own cut).
- **Layouts**: `js/basement-layouts.js` (9 × 20 cells of letters, one per fetch stage, plus `open`; `forStage` picks the
  last one at or before the stage). `node scripts/check-basement.mjs` (also run by check.mjs) walks the game's own
  collision rules from the stairs to every shelf and fails a layout that is blocked, barely a maze, or too long.
  **If you move the shelves, the sort table or the basement's bounds, update the numbers at the top of that check.**
- **Code** (world.js, "THE STORES"): `placeStores()` (from placeCast) swaps the pieces and their `BOXES`;
  `storesTick()` fades tall pieces in front of you, times the fetch, and at `HELP_AFTER` (75 s) has Mr. Cobb call out
  and walks you to the stacks; `cobbGreets()` after a door into the basement. Solids are 0.8 wide in 1-unit cells so
  a one-cell gap is walkable (RAD 0.42). Rooms may set `cam` (`CAMV()` reads the room first).
- **Moved**: the basement is x 100..140 now. Shelves at 102.4 / 105.2 / 108, `HARROW_AT.stacks` 109.3, `DO.toStacks`
  puts you at 106.4.
- **3D pass (2026-12-04, late; the user: textures need work, much more stuff, crates looked like turnstiles)**:
  `js/basement-3d.js` (`window.Basement3D`) builds every box-shaped thing as real geometry: crates, trunks, racks
  (posts, five boards, filled with pasteboard boxes and jars), half crates, pallets with loads, barrels (a lathe),
  the chart barrel, and two new letters, `b` (a heap of boxes) and `o` (a barrel). One canvas atlas per box (front |
  side over top) with the gaslight PAINTED IN (the game is unlit): lit warm tops, fronts darkening to the floor,
  hatched sides, 5 px ink edges. Codex's flat props stay only for the landmarks (whale bone, antlers, sheeted
  things, ship, frames, trolley). A floor crate is `CRATE_H` 0.88 high and square in its cell, ready to be a climbing
  block (step 5). Tall pieces fade through their own materials (`STORES.tall[].mats`). The back wall of the stores
  has pipes and six loaded wall shelves (`dressWall`, `wallShelf`, no collision). Floor and cellar walls were
  redrawn in world units (`roughStone`, `drawStoneFloor` 2048 × 1024 tiling both ways, `drawCellarWall` at 1600 ×
  1040: coursed granite with some red sandstone, limewash, a damp band, the joists above in section). Every layout
  got a full back row and clutter in its dead corners; 16 floor scraps instead of 5. Check still passes (30 open,
  40–53.5 for the fetch days). Verified in the preview with `frame()` shots and the real loop; not seen on a lab PC.
- **Dense mazes (2026-12-04, night; the user)**: landmarks stay FLAT (a 3D trial was shown and turned down). Flat
  pieces may only block the way toward or away from the camera, so both cells beside one must be solid; they can
  also stand ON crates, stacks and trunks through a layout's optional `top` grid (f M W, r rope, l lantern). The six
  fetch-day layouts were remade about 50% full with 4–5 fake paths and a second way through each, from
  `node scripts/design-basement.mjs [seed] [--d 0.4] [--must W,S]` (a design aid that prints candidate rows to
  paste and touch up; not used by the game). `scripts/check-basement.mjs` now also fails a layout that breaks the
  flat rule, is under 50% filled (rows 1–7), has fewer than 3 fake paths of 3+ cells, or has only one way.
  **One-cell aisles leave ~0.36 units of play**, so in the stores tap-to-walk routes through cell middles with a
  wider corner pad (`routeTo`), and a blocked arrow key slides you to the nearest sideways spot where that way is
  open (`cornerHelp`). A lower stores camera (h 5.9, back 9.4) with the flat pieces leaning back 0.32 rad was tried
  and the user kept the original (h 6.8, back 8.8, upright). Column 0 is a thin sliver beside the partition (its cell middle is blocked). Verified: the
  game's routing and a sloppy one-key-at-a-time keyboard bot both get through all six; real frame loop, no errors.
- Verified 2026-12-04 in the preview (800 × 600): every layout rendered, tap-to-walk through p1fetch and the help walk
  through fetch4 (hardest), Mr. Cobb's greeting at the real door, the fade, the arrow keys in the real frame loop
  stopped by a crate wall, the stacks with the normal camera; no console errors. Not checked: phone sizes, a student.
- **The lantern and the dark (2026-12-04, late; the user)**: in the basement the Archivist carries a 1910 tin tubular
  kerosene lantern (`drawHandLantern`, `TX.handLantern`, `RIG.lamp` on `armF`, the free right hand, which switches to
  the gripping forearm). **The user asked**: walking left or right, the arm goes **straight out in front** (`RIG.hold`
  blends in with the walk); front/back view and standing still were left to Claude: the lantern hangs at the side,
  held a little clear of the coat. It always hangs plumb from the bail and swings with the step. The basement is dark
  through **LIT** (world.js, before `cobbGreets`): every MeshBasicMaterial gets an `onBeforeCompile` patch
  (`litPatch`, applied once at boot by `litAll()` and to each new stores group) that, after the fog, multiplies the
  colour by a cold ambient (`LIT.amb`) plus up to 8 warm round lights by world position (`litTick`, from `world()`):
  the lantern (`LIT.lantern`, r 3.5, flickers), full gas at the stacks and the stairs (r 8.5), and the two stores
  jets turned low (r 3.2, their glows `dayK` 0.45). The stores rooms lost their additive floor pool. Off elsewhere
  (`lmOn` 0). Additive glows are never patched. `museum.lit` exposes it for tuning. No oil timer (step 6's other
  option): try the dark with a class first. Verified in the preview with `frame()` shots both ways and front, the
  maze, the stacks and the galleries unchanged; no console errors. Not seen on a lab PC (one extra loop per pixel).

- **Darker (2026-12-04, later; the user)**: `LIT.amb` 0.055/0.06/0.115, lantern r 3.3, the stores jets r 2.6.

## Hands: picking up and putting down (2026-12-04, late)

- **The user** asked for a system: he grabs, picks up and places things (case, hat on a hanger, the lantern; later
  papers or a box off the desk), with a defined reach and bending down for the floor; "I want this to look good".
  **Read `docs/HANDS.md`** (the reach table, the solver, timing, the items and places, test hooks).
- Code: world.js **HANDS** (before `world()`): `ITEMS`, `PLACES`, `HANDS`, `GRAB`; `poseHand`/`poseHeld`/`grabArm`
  are called from `pose()`, `grabTick`/`handsTick` from `step()`. The lantern is no longer automatic: it hangs on a
  timber post at the foot of the stairs (E takes it; it returns to the hook if carried upstairs). The hat stand
  (a bentwood one) is in your office at x 88.7. Keys **Q** (put down) and **H** (hat); the key hint says so.
- The side coat is two pieces now (`TX.coatTop`, `TX.coatSkirt` at the waist seam) so the body can bend. **Trap:**
  `T()`'s `cut` only trims the paper margin; clip the drawing too.
- Saves carry `items` (`saves.js`, lenient).
- Verified 2026-12-04 in the preview: every grab (lantern on/off the hook, case and lantern to the floor and back,
  hat off/on, hat to the stand and back) by `tick()` frame shots, and E/Q/H with real key events in the real frame
  loop (rAF shim); Mr. Cobb's lantern line; no console errors. Not seen on a lab PC or by a student.
- **The coat comes off (built 2026-12-04, the user's idea)**: **C** takes it off: it folds in half lengthwise, then over
  his forearm, and shows a shirt with sleeve garters and a tan tweed waistcoat (`drawVest`, `drawShirtUpper/Fore`).
  C again puts it back on (the same move backwards). It hangs over the hat stand's right hook. Details and the
  timing in `docs/HANDS.md` "The coat". Verified in the preview with `tick()` frame shots, both facings and the front
  view, the stand and back, a reload, and a real C key press in the real frame loop; no console errors.
- **The desk prompt (fixed 2026-12-04)**: the desk was offered before you met Mr. Harrow and then said there was
  nothing there. `placeCast` now hides the desk unless the stage has a desk event, an idle hint or a case.

## Patrons: people bring the questions (2026-12-04)

- **The new loop** (user, 2026-12-04; plan and status in `docs/PATRONS.md`): a patron asks → pull the box → the desk,
  1–3 tasks (P/S for THEIR question + the fact) → hand them the answer (the fact + PRIMARY/SECONDARY) → they react.
  It replaces the long cases step by step. Only step 1 is built: **Tom (`p1`)**, between `towork` and `case1`.
- **The notebook holds only checked facts** (user): quote cards are read from the desk's saved results
  (`G.desk[id].results[i].proof`), nothing new is stored. The answer card's fact is filled in; the student picks only
  P or S. `G.desk[id].answer = { first, done }`.
- Code: `js/desk/patron.js` + `css/patron.css` (injected), `Activities.notebook()` / `.answer()`, `DO.answer` in
  world.js, the Notebook button `#notebtn` and the N key. Patron cases have `patron` and `answer` (see the comment
  above `p1` in cases.js); `scripts/check.mjs` checks them.
- **Papers pile up in your arms now**: finishing a case adds its papers to `G.carrying` instead of replacing them, so
  a patron's papers are filed at the next filing stage.
- **Saves**: case ids may be `c…` or `p…`. `migrateDesk()` in saves.js rewrites an old `c1` (which had the cider
  stamp at task 1). Any future change that moves tasks between cases needs the same kind of migration.
- Tom is a **placeholder** (a recoloured newsboy, `FOLK` id `tom`, built separately as `W.tom`): the user asked for
  placeholder characters for now.
- **Patrons 2 and 3** (2026-12-04): Mr. Fiske (`p2`, Parkman) and Captain Rowe (`p3`, the map) replaced case 1. A
  case with `pick` lets the student choose the box (stacks.js `choose`; never name it `pick` there, the shelf already
  uses `pick` for the paper in your hands). Old saves: `STAGE_NOW` + `migratePatrons()` in saves.js.
- **Patrons walk in and out** (user, 2026-12-04: the next one used to pop in as the last one vanished). In world.js,
  `placePatron()` / `patronsTick()`: when the stage changes while you are in the offices (`setStage` passes
  `placeCast(live)`), a finished patron walks to the gallery stairs door (`PATRON_DOOR`) and disappears there; the
  next comes up those stairs only once the first is gone, and can't be talked to (THING `off`) until they reach your
  desk. Loads and stage changes elsewhere just place them. Test hook: `museum.cast().patrons`.
- **One patron a day** (user, 2026-12-04, last): day 2 is Tom only. Mr. Fiske's tasks moved into case 2; Captain
  Rowe opens chapter 3 (`report4 → p3ask … p3answer → letter5 → fetch5`). `migrateOnePatron()` and `beforeChapter3`
  in saves.js; see docs/PATRONS.md, "One patron a day".
- **Eighth task type, `evidence`** (2026-12-04): click two lines that show something; `items[].say` is what the
  patron answers about each line, said after the answer card by `DO.reactions`. Tom (`p1`) uses it.

## The opening and Mr. Harrow's meeting, rewritten (2026-12-04)

- **The user**: the opening's ideas are good but the dialogue was disjointed (kids missed the sandwich joke), and the
  meeting with Mr. Harrow was a long string of talk with no action. Rule now: **never more than three lines before the
  player does something** (answers, reads, chooses, walks, clicks).
- The train: the narrator sets up the joke (you label everything), the sandwich card's payoff ties to the game's skill
  (who made it, when → safe to eat), and after Gage leaves you say it plainly: no name, no newspaper, no proof.
- **The meeting is in two halves.** `MEET` (journey choice, the job card) ends with stage `diary`: the student picks up
  Mr. Harrow's diary from his desk (thing `hdiary`, kind `look`, drawn by `drawDiary` on the big desk). `DIARY` in
  story.js has the two primary/secondary questions on tonight's page, THEN the rule card names what they worked out,
  then a choice (ask about Mr. Tull / the bottom shelf). Outside stage `diary` the diary is "private".
- **"Follow me!"**: `DO.followMe` sets the stage (placeHarrow puts him at your desk), then puts him back where he stood
  and walks him round the partitions (`W.harWalk`, `harrowTick(dt)` called from `step`, 3.4 units a second). No fade.
  Clicking your desk before he arrives says `STORY.waitHarrow`. Test hook: `museum.harrow()` → `{x, z, walking}`.
- The job card (`card: 'duties'`) now follows the patron loop: Ask, Fetch, primary or secondary + proof, Answer and file.
- Verified with the real frame loop (rAF shim, simulated 60 fps): diary prompt, the lesson, the walk, the early-desk
  line, and the desk opening with Mr. Harrow's coach; no errors. Not played by a student yet.

## Placement pass, room by room (2026-12-04)

- **The user**: things were placed haphazardly (signs half hidden in the Entrance Hall, cases in odd spots, the birds'
  cabinet over the LECTURE HALL door). Rule now (comment at the top of the Gesner block in `build()`): every wall
  thing has its own stretch of wall, tall cabinets stay under the room sign (cabinets drawn at 108 px a unit),
  free-standing cases stand forward at z about 1.4 (in front of the walkway, so they hide only the skirting), lamps and
  small tables go in the front corners (the camera clamp throws them off the wall).
- **Moved**: Gesner: sconce -10.4 → -13.55 (the portrait between two lamps), cabinet -11.75, minerals case forward,
  bench removed (always hidden behind the case). Entrance: directions plaque under the Society's sign over the
  attendant, notice board -8.45, sconce -5.8 → -7.05, clock smaller at -3.65, the visitors' book by the way in
  (-8.3, 1.9), not in front of the CURATOR door. Fossils: insects' case under the Fern Ledges slab, trilobites' case
  under the window. Birds: the window is gone (sun fades skins; it sat behind the caribou), caribou at 12.9 with the
  moose head over its back, cabinet 16.4 clear of the door, naphthalene in the front-right corner; moths follow the
  cabinet. Offices: the Curator's sconces flank his window (one was behind the bookcase), the landing sconce centred,
  your office's lamp in the front corner (it stood in front of the window). Library: reading table forward (it hid
  Miss Lyle's shelf), globe to the front corner. Hall: easel off the sconce. Every card's `at` moved with its thing.
- Verified in the preview: every room rendered with `museum.frame()`, tap-to-walk reaches every card and door in the
  galleries, library, hall and offices, the real frame loop moves you, no errors. The stacks, the foot of the stairs
  and the lodgings were looked at and left alone.

## The dialogue box: Listen, numbered choices, cabinet-card portraits (2026-12-05)

- **The user**: the read-aloud ▶ buttons (one before every paragraph, every choice and every card paragraph, plus a
  help line) changed the dialogue box and left a lot to be desired; find a better way to play a sentence or a box
  without a giant play button; the portraits needed work.
- **Listen** (`ReadAloud.listen(getText, speaker)` in js/read-aloud.js): ONE small pill button per box, floated top
  right so the words wrap round it. It reads the whole box: in the dialogue, the line, its card and the choices with
  their numbers (`dlgSpeech()`); on a catalogue card, the title, label and notes; in Mr. Harrow's coaching bubble, his
  words. **L** presses it (dialogue or card open). It shows **Stop** while the voice talks, including a line read by
  itself, from the `museum:voice` window event (js/audio.js). That needed the voice player to know when it finished:
  the worker now posts `{done: true}` after the last chunk and `audio/voice/dialogue.js` reports `onState(on)`.
  The worker URL carries the player script's `?v=` so a new player never talks to an old cached worker.
- **Words** are still clickable one at a time (`ReadAloud.attach`), invisible until hover or focus. No help line.
  Miss Lyle's books keep their ▶ per paragraph (`attach(..., { play: true })`).
- **Choices** are single numbered buttons (`.dlg-choice`, `.dlg-num`): click, or press 1–9. The old label + ▶ +
  Choose button is gone, so words inside a choice can't be heard one at a time; Listen reads them.
- **Portraits** (`portrait(who)` in world.js, test hook `museum.portrait(who)`): a 224 × 272 cabinet card drawn whole
  (dark mount, gilt rule, oval with a tinted backdrop per speaker in `BACKDROP`, a soft vignette), shown at 112 × 136
  tucked over the top edge of the box. `bust(who)` builds head and shoulders from the speaker's OWN rig pieces, pinned
  as in the world: Mr. Harrow (body, neck, arm, head, **eyes**: before this his portrait had none), Miss Doucet (body,
  neck, head, eyes), townsfolk from `makePerson` (now kept as `TX.body_<id>` / `TX.arm_<id>`), the cabman (body + head
  from `buildCab`), the Archivist's front rig (coat or waistcoat, arms, head, the hat if it is on). The framing comes
  from where the head's drawn pixels are (`inkBox`), not from hand-set crops (`SPEAKERS[].crop` is unused now). The
  coach bubble, the stacks and the answer card get the same picture through `faceURL()`.
- Verified 2026-12-05 in the preview at 1280 × 720: every portrait on a contact sheet, the box with a card and
  choices, a narrator line, a catalogue card, the coaching bubble, keys L and 2, a word click, Listen → Stop → Listen
  when the line ends, Stop cutting it off; `node scripts/check.mjs` OK; no console errors from the new files. The
  pane was hidden, so the voice tests faked `document.hidden`. Not heard by the user; not seen on a lab PC or phone.
