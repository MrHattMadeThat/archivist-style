# Patrons: people bring the questions (plan, 2026-12-04)

Status: **step 1 BUILT (2026-12-04), uncommitted**: Tom (`p1`), the notebook and the answer card, through the
existing desk. Agreed in chat with the user on 2026-12-04. This replaces the "case" loop described in
`docs/ONBOARDING.md` once it's built. `docs/STORY.md`'s calendar, places and mystery stay. Its pacing rule gets
tighter (see "Pacing").

## Why

Kids like the world but avoid the desk. In the old loop Mr. Harrow handed over a stack of papers, then you did 5–8
tasks in an overlay, filed, and reported. From a kid's seat that's a worksheet inside a game. Nothing they proved went
anywhere.

**The new loop puts a person and a reason behind every question.** Someone asks something they really want to know.
You find the paper, decide primary or secondary *for their question*, find the fact, and take both back to them.
They react, and sometimes the town changes.

## The loop

```
 a PATRON asks              (in your office, by letter, or out in town)
   → MARK the question      (click WHEN / WHERE in their own words; it becomes a request slip)
   → PULL the source        (the stacks: choose the box)
   → the DESK, 1–3 tasks    (P/S for THEIR question + find the fact; proofs become quote cards)
   → ANSWER them            (hand over: the fact + PRIMARY or SECONDARY)
   → they REACT             (thanks, a follow-up, a newspaper column, a change in town)
```

### 1. The patron asks

- **In person**: Miss Doucet brings visitors up to a chair across from your desk. They speak their question in a
  dialogue line, no more than six lines before you act.
- **By letter**: letters arrive in the LETTERS rack on the landing (this was already planned in ONBOARDING.md).
- **In town**: Mrs. Hanlon at breakfast, the newsboy, someone in King Square. These are usually world questions (see
  below), answered from your notebook without the desk.

### 2. Mark the question (the old `readq` moves into the world)

When the patron finishes asking, their question stays on screen and you click its WHEN and WHERE (or WHO) words in
their speech, just as `readq` works on the desk now. It then becomes a **request slip** with the patron's name on it,
and it's pinned at the top of the desk as today. `rq.primary` / `rq.secondary` work as they do now.

### 3. Pull the source

- **Chapter 1, first patrons**: Mr. Harrow or the slip names the box (the same as today's fetch).
- **From the 3rd patron on**: the slip names only the subject. A **subject card drawer** at the foot of the stacks
  stairs lists, for example, *ST. CROIX ISLAND: Champlain 1613 · Lescarbot 1612 · Parkman 1865 · Ganong 1902*. You
  pick the box. The decoy boxes already in `sources.js` (Gesner 1842, the Society's minutes, the visitors' books) stay
  on the shelves.
- **A wrong box is caught at the shelf, not at the desk**: its label shows and the Archivist thinks aloud ("Gesner's
  catalogue, 1842. Nothing in here about 1604."). It costs a moment, never a trip.
- **Filing is folded in**: used papers go into an **out-tray** on your desk. The next time you're in the stacks you
  file what's in it before pulling. The separate `fileN` stages and their trips go.

### 4. The desk: 1–3 tasks

The desk itself (tasks.js, the redesign, hints, Show me, seals) stays as it is. A visit gets **one to three tasks**,
almost always:

1. a `stamp`: P or S **for this patron's question**, and
2. the task that finds **the fact** they asked for (`question`, `compare`, `sort`, `order` or `catalogue`).

Every proof line a student settles on becomes a **quote card** in the Archivist's notebook: the line, the maker,
the year, and the stamp it was proof for.

### 5. Answer them

Back with the patron (or at the letter rack, to write the reply), an **answer card** has two slots:

- **THE FACT**: choose a quote card from the notebook.
- **HOW GOOD IS THIS PAPER FOR YOUR QUESTION?**: PRIMARY or SECONDARY (the slip's own meanings are printed under
  each).

If the answer is right, the patron reacts. If it's wrong, the patron pushes back once, in character ("Was this
fellow there, though?"), and you try again. A wrong FIRST answer is recorded the way `first` is now, and it may still
send a funny `mail` consequence later. No dead ends and no scolding.

### 6. They react

Every answered patron leaves something behind: a thank-you, a column in Thursday's paper, a follow-up visitor, a
door opened, or a clue. **Some patrons are setups for others** (see chapter 1, Parkman).

## World questions: no desk at all

Small sourcing moments where kids already wander. Each one is a choice of three questions (*Who made it? When was it
made? Were they there?*) or showing a quote card. A good choice gets a better line, and often a quote card or a
town card.

- Breakfast, the *Standard* of 18 May: clip Prof. Blake's line about the tail (who says? an astronomer at the
  Toronto Observatory). It becomes a quote card, and **it's the ammunition for the comet night**.
- Mrs. Hanlon asks about the first fire in Saint John. The answer is already in your notebook from the evening
  before (see Day 1).
- Percy Gage's handbill in King Square, the Nickel's bill, the burial ground's oldest stone (1784), the shop signs.
- Every one is optional except where the story needs it (the Blake clipping).

## The notebook

- Opens with a key and from the HUD. One page per patron, the slip at the top, quote cards below.
- Quote cards are only made from proof lines the student found or was shown (`shown: true` cards are marked).
- Kept in the save: the `quotes: [{ref, rq, stamp, shown}]` field per save file.
- It's also the teacher's view later: a page per patron, first answer, seal.

## Chapters 1–3, rewritten

Story days, places and the mystery are unchanged. All patrons are invented people. All the sources and facts already
exist in `sources.js`. **No new historical content is needed for chapters 1–3.**

### Day 1, Tuesday evening (onboarding)

| Beat | Was | Becomes |
|---|---|---|
| Arrive, meet Mr. Harrow | the job in four parts, the diary quiz | the same, but shorter: the diary quiz stays (it's the rule of the office). |
| **Patron 0: Miss Doucet** (coached) | case `c0`, Stewart's fire book as a "practice paper" | The attendant stays late with a question: *"My grandfather swears 1,600 houses burned in the Great Fire of 1877. My brother says nonsense. How many?"* Mr. Harrow coaches the whole loop **once**: mark WHEN/WHERE, he walks you to the STEWART box (P – Z), the desk (stamp PRIMARY: Stewart was in St. John in 1877, then find "1,612 houses"), answer her. The coach script moves out of `c0` into this loop. |
| Filing lesson | `sampleFile`, coached | It happens on the way down to pull Stewart: "boxes by maker, never by P or S" said at the shelf. |
| Drawer, walk home | the same | the same |
| **Mrs. Hanlon** (world question) | — | At home she asks when the *first* fire was. You open the notebook: Stewart's last line is about the fire of 1784. The answer card asks P or S **for a question about 1784**, and Stewart is SECONDARY now (he wasn't born). This is the twist that Mr. Harrow tells today, played by the student instead. *(Needs the 1784 line as a quote card: add it as a shown card at the end of patron 0, "Mr. Harrow: copy this one too.")* |

### Day 2, Wednesday (was cases 1–3)

| Patron | Asks | Box | Desk tasks | Answer | Leaves behind |
|---|---|---|---|---|---|
| **1. Tom**, Miss Lyle's pupil, in person before school | What happened to the French on St. Croix Island that winter? | CHAMPLAIN (named) | stamp `ch-cider` PRIMARY; question: what froze? | the cider line + PRIMARY | "Miss Lyle will write." Plants Tom for ch. 3. |
| **2. A visitor from Boston** with his Parkman | "My book says 35 men died. It's a famous book, so that's as good as being there, isn't it?" | PARKMAN (named) | stamp `parkman` SECONDARY; question: where did Parkman get his facts? | Parkman's Champlain line + SECONDARY | He's huffy and leaves the book's title on your desk: the setup for patron 5. |
| **3. A sea captain / chart-seller** | Can his old map be proof of where the French built? | subject card: pick CHAMPLAIN (first free pick) | question: can a map be primary? (`ch-map`) | the map + PRIMARY | Pins a chart in your office. |
| **4. Miss Lyle**, by letter | Why couldn't they get wood and water from the mainland? | subject card | compare (Champlain + Parkman: the ice) + Ganong fact-or-opinion | the ice line + PRIMARY (Champlain) | A reply comes on Thursday. |
| **5. A young man from the cottages on the island** (Ganong's era) | What's the island like now, around 1900? | GANONG | stamp `ganong-island` PRIMARY | Ganong's line + PRIMARY | |
| **6. Mr. Harrow himself** | "A professor asks how historians in the 1860s told the story." | PARKMAN again | readq (new question), stamp `parkman` PRIMARY, question: why did it change? | Parkman + **PRIMARY** | **The big idea lands through people**: this morning the Boston man's Parkman was SECONDARY. Mr. Harrow: "Same book. What changed? The question." |

Six short visits replace three long cases. Each one is about 3–5 minutes, with a walk in between, which comes to
about the same total time.

### The comet night (Wednesday, about nine)

- As before: the crowd, nothing happens, Mr. Harrow asks about Mr. Tull's card.
- **New: the Gage showdown.** Percy Gage is selling comet pills to the crowd, and you can answer him. He says "the
  papers" say the tail is poison. You **present** the Blake quote card from breakfast. Present the wrong card and he
  wriggles ("A schoolteacher's opinion!") and you try again. Present the right one and the crowd laughs, a woman
  takes her nickel back, and Gage packs up.
- This is the first time a quote card beats someone in public. It's the chapter's payoff.

### Chapter 2: Mr. Mott (was `c4`, 6 tasks)

Mr. Mott comes in person with a deadline, so the chapter becomes **two visits**:

1. *"35 or 36?"*: compare the numbers; was Lescarbot there?; who was better placed? Answer: the 35 line + PRIMARY
   (Champlain). **His column runs in Friday's paper**, and you read it at breakfast (a world beat). If your first
   answer was wrong, the column prints it wrong and he prints a correction later (the `mail` idea made visible).
2. *A reader's letter to Mott*: a Lescarbot admirer says the island was "a prison". Tasks: the cider compare,
   the sort (CAN BE CHECKED / HIS OPINION), Lescarbot vs Champlain on the island. Answer: Lescarbot's opinion line
   + SECONDARY.

### Chapter 3: Tom asks how we KNOW (was `c5`, 7 tasks)

Tom comes back himself (chapter 1 set him up), so the chapter becomes **three visits**, and the box choice is the
lesson:

1. *"Which island is the real one?"*: order the story; then pull Pagan's 1797 statement. **There's no PAGAN box.**
   The subject card says "printed in Kilby, 1888". You pull KILBY. Catalogue + stamp PRIMARY for 1797. (The
   `printedIn` filing lesson moves from filing to pulling, where it matters more.)
2. *"But how did Pagan know where to dig?"*: compare spot A on the plan; compare Wright with Champlain on water.
3. *"Did the island decide the border?"*: the American agent's explanation; Ganong's judgement. Answer + Tom
   presents it in class (Miss Lyle's letter after).

## What it changes in the code (for whoever builds it)

- **`js/story.js` stages**: the `fetchN / caseN / fileN / reportN` sets become a generic patron run: `visit` →
  `pull` → `desk` → `answer`, keyed by a patron id. Probably one stage per patron with a `step` field, not four
  stage names each.
- **`js/desk/cases.js`**: cases split into **requests**: `{id, patron, rq, box | subject, tasks (1–3), answer:
  {fact: [proof refs], ps}}`. `check.mjs` should require 1–3 tasks, the `answer.fact` ref to be a proof of one of
  the tasks, and drop the "three of one type in a row" rule (a request is too short for it to mean anything; check
  variety across a DAY instead).
- **New**: the notebook (quote cards, saved), the answer card (a world overlay), mark-the-question in dialogue, the
  subject card drawer, the out-tray, the visitor chair + `CAST_AT` entries for each patron, and the LETTERS rack.
- **Removed**: `fileN` stages and the separate filing trip; the case letter at the start of each desk session (the
  patron is the letter); per-case reports to Mr. Harrow (he gets one at the end of each day instead).
- **The coach** (`coach.js`, `tutorial.js`) is re-scripted across the world loop for patron 0, not only the desk.
- **Saves**: old stage names map to the nearest new checkpoint (the start of the same day).

## Pacing (tighter than STORY.md)

- A patron: at most 6 lines before you act.
- A desk visit: 1–3 tasks, about 3–5 minutes.
- Something changes after every answered patron; every day ends on a hook.
- At most two desk visits in a row without a world beat between them (a walk, a world question, a cast member).

## Decisions (user, 2026-12-04)

- **No wrong facts can be carried back.** The notebook holds only lines the desk has checked (they are read from the
  desk's saved results). On the answer card the fact is already filled in; the one choice is PRIMARY or SECONDARY.
  A wrong stamp gets the patron's push-back and a retry; the first answer is kept (`save.answer.first`).
- Kids choose boxes themselves from patron 3. Patron 0 = Miss Doucet + the Hanlon 1784 twist: yes.
- **Placeholder characters for now** (Tom is a recoloured newsboy).
- Mott's column (my call): a short clipping, not a whole set-in-type page.
- Box 17: still undecided. Nothing should depend on it yet.

## Built: step 1 (2026-12-04)

- `p1` in `js/desk/cases.js` (`patron`, `answer`); Champlain's cider stamp moved there from `c1`, which is now
  readq, Parkman stamp, map question. `scripts/check.mjs` checks patron cases (1–3 tasks, a valid `answer`).
- Stages `p1ask → p1fetch → p1desk → p1answer` in `js/story.js` (between `towork` and `case1`); `STORY.talk.tom`.
  Mr. Harrow's morning lines send you to Tom instead of the stack.
- `js/desk/patron.js` + `css/patron.css`: `Activities.notebook()` (N, or the Notebook button by Pause) and
  `Activities.answer()` (the `answer` DO line). Test hooks `window.notebook`, `window.answer.pick(ps)` / `.give()`.
- World (`js/world.js`): Tom (`FOLK` entry `tom`, `W.tom`, `CAST_AT.tom`, THING `tom`, speaker `tom`), `DO.answer`,
  `openNotebook()`. Finishing a case now ADDS its papers to what you carry (the start of the out-tray), so Tom's
  pages are filed with Mr. Harrow's stack at `file1`.
- `js/saves.js`: ids `p1`… allowed; `migrateDesk()` moves an old save's cider stamp from `c1` into `p1` and shifts
  `c1` down by one.
- Verified in the preview (2026-12-04, 1366-ish and 640 × 700): towork → Harrow → Tom → fetch → desk (3 tasks) →
  notebook (N, Esc closes without pausing) → answer (wrong pick, push-back, right pick) → Tom leaves → case 1 →
  file1 carries ch-cider, parkman, ch-map; no console errors. NOT checked: `desk.fits()` on p1's tasks at the nine
  sizes, the real keyboard walk loop, read-aloud of Tom's lines (no voice for him).

### Tom's evidence (user, 2026-12-04, after playing)

Tom's fact is no longer "what happened to the drinks". He asks how bad the winter was, and the student picks **two
pieces of evidence** from Champlain's two papers (the cider pages and the sickness pages): a new desk task type,
`evidence` (tasks.js). Seven lines are tagged (35 of 79 died, loose teeth, the hand mill, no firewood/no sleep,
arms and legs swollen, bad water, frozen drinks), each with Tom's own reaction (`say`). The answer card shows both
lines, and after it Tom says his reaction to each (`DO.reactions`, which splices them into the dialogue).
Verified 2026-12-04: a wrong line + a good one → hint, then the teeth line → done; answer card fits 1366 × 650
without scrolling; `desk.fits()` passes fresh / wrong + both hints / solved at 1366 × 650.

## Built: patrons 2 and 3 (2026-12-04, later)

- **Case 1 is gone**: its two tasks became patrons. `p2` **Mr. Fiske of Boston** ("my famous Parkman is as good as
  being there"): fetch PARKMAN, stamp SECONDARY, "where did Parkman get his facts?" (moved here from case 2, which is
  now readq, compare, Ganong's opinion). Answer: the line naming Champlain's book + SECONDARY.
- `p3` **Captain Rowe**, who sells charts on Water Street: a fisherman says the French buried their dead on the
  mainland. New research question (the cemetery question). **First box the student chooses** (`pick` on the case:
  the slip says "Somebody who was on St. Croix Island in 1604–1605, and drew it"; Parkman, Lescarbot (came 1606),
  Ganong, Kilby and Stewart each get their own reason when taken; the quest hand leads to the stacks but never to a
  shelf). Desk: can a map be primary? then "where was the cemetery?" → "E the cemetery" in the map's list of things
  ON the island (the shores are a separate list). Answer: that line + PRIMARY.
- Day 2 now runs Tom → Fiske → Rowe → file everything (`file1`) → Mr. Harrow → Miss Lyle's letter (case 2).
- Placeholder people: `fiske` and `rowe` in `FOLK`, built with Tom from `PATRON_IDS` into `W.patrons`; each waits by
  your desk through its four stages (`waitsFor(n)` in world.js).
- Saves: stage `case1` → `p2ask` (`STAGE_NOW`); `migratePatrons()` turns a finished case 1 into finished p2 + p3 and
  shifts case 2's results past the question that moved.
- Verified in the preview: Fiske end to end (wrong answer push-back, right answer), Rowe's slip and three wrong boxes
  then Champlain, the map's Easy words hint, a wrong line's hint, the answer, filing four papers, Mr. Harrow's
  report; notebook pages for both; `desk.fits()` for every p2/p3 task fresh and solved at 1366 × 650; save
  migrations tested in node.

## One patron a day (user, 2026-12-04, last)

- **The rule now**: at most one patron in person on any day, unless the story really needs more. Supersedes the
  six-patron day 2 in the table above (patrons 2–6 there are no longer the plan for one day; spread them out, or
  fold their lessons into letters and Mr. Harrow's work).
- Day 2 is **Tom only**: Tom → file his papers (`file1`) → Mr. Harrow → Miss Lyle's letter (case 2) → case 3.
- **Mr. Fiske is gone**: his two tasks (Parkman stamped SECONDARY, "where did Parkman get his facts?") moved into
  case 2 right after its readq, so case 2 is readq, stamp, question, compare, question. Case 3's "Parkman was
  SECONDARY, now PRIMARY" still has its setup.
- **Captain Rowe opens chapter 3** (user, 2026-12-04): after Mr. Harrow's chapter 2 report (`report4`), Rowe comes
  up the stairs to your desk (`p3ask → p3fetch → p3desk → p3answer`), then Mr. Harrow calls you to his office
  (`letter5`, `LETTER5` in story.js) for Miss Lyle's letter (case 5). He is still the first box the student picks,
  and his map question sets up chapter 3's map. Chapter 2's Mr. Mott is a letter, so that day has one patron too.
- **Patrons walk in and out** through the gallery stairs door on the landing (world.js `placePatron`), one at a time.
- Saves: every `p2*` stage (and the old `case1`) goes on to `file1`. A save in a `p3*` stage before chapter 2 is
  finished (`beforeChapter3`) is an old day-2 save and goes to `file1` too. `migrateOnePatron()` in saves.js moves a
  finished p2 into case 2, drops p2, and drops p3 progress from saves that haven't reached `p3ask` yet. Tested in node.

## Decisions for the user (the original list)

1. **Wrong answers**: one in-character push-back and a retry (proposed), or the patron leaves with the wrong answer?
2. **When kids choose boxes themselves**: from patron 3 (proposed), or later?
3. **Patron 0 = Miss Doucet** and the Hanlon 1784 twist: OK to rework the guided sample this way?
4. **The patrons' names and faces**: the Boston visitor, the captain and the cottager are new invented people and
   need drawings (cel style, CLAUDE.md). Fewer new faces: reuse Mrs. Hanlon / Miss Doucet / Tom more?
5. **Mott's column in the paper**: a set-in-type page like the *Standard* (`paper.js`), or a short clipping?
6. **Box 17** is still open. Should Tull's card be unlocked by an answered patron (proposed for later), or stay where
   it is?

## Build order (proposed)

1. Notebook + quote cards + the answer card, with patron 1 (Tom) as one end-to-end slice through the existing desk.
   **Playtest with the class.**
2. Mark-the-question in dialogue; the visitor chair; the out-tray filing.
3. Re-cut day 2 into patrons 1–6; the subject card drawer.
4. The breakfast clipping + the Gage showdown.
5. Patron 0 (re-scripted coach) + the Hanlon twist.
6. Chapters 2 and 3.
