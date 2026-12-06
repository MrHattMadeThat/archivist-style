# Studio Polish Plan (2026-12-06)

A three-pass plan to elevate *The Bottom Shelf* to a cohesive, studio-grade educational game without adding over-stimulating gamification (no coins, XP bars, or cosmetic clutter). Keep every addition grounded in 1910 Saint John, historically accurate, tactile, and tied to historical thinking skills.

## Parallel Work Rules (Pass 1 & Pass 2)

Pass 1 and Pass 2 are designed to run **in parallel** by two separate agents, **provided both agents respect the file boundaries below** (and ideally work on separate git branches / worktrees). **Hold Pass 3 until Pass 1 and Pass 2 are merged**, because Pass 3 builds on both.

`js/world.js` is a ~412 KB monolith. To avoid merge conflicts:
- **Pass 1** is the **sole editor of `js/world.js`** for story hooks, `DO` handlers, world-state props, and chapter transitions.
- **Pass 2** does **not** edit `js/world.js` while Pass 1 is active. New cast art (Tom, Captain Rowe, Mr. Cobb) is authored in a new standalone module (`js/cast-art.js`) with clean hooks, to be wired into `js/world.js` in a tiny integration step after Pass 1 lands.
- Do **not** bump `?v=` query strings in `index.html` until the two passes merge (or let Pass 2 own `index.html` cleanly and do one combined `?v=` bump at integration).

---

## Pass 1: Cohesion & Payoff (Agent 1)

**Goal:** Close the seam between the newer Patron loop and the older case loop, make the world visibly remember and react to the player's research, keep the Box 17 mystery alive, and add episodic chapter transitions.

### Owned files
- `js/story.js`
- `js/saves.js`
- `js/world.js` (story `DO` handlers, world-state props, chapter title card trigger, Gage showdown hook)
- `js/desk/paper.js` (Prof. Blake breakfast clipping + Mr. Mott's newspaper clipping)
- `js/desk/cases.js` and `js/desk/sources.js` (only if needed for Box 17 clues or Mott/Gage links)

### Do NOT touch (owned by Pass 2)
- `js/desk/patron.js`, `css/patron.css`
- `js/desk/stacks.js`
- `js/audio.js`, `scripts/render_audio.mjs`, `audio/`
- `index.html` (reuse existing `#optitle` for chapter title cards, or inject a tiny self-contained helper from `world.js` rather than editing `index.html` / `css/desk.css` heavily)
- `css/desk.css` (avoid editing; if a small style is needed for a chapter card or newspaper clipping, scope it cleanly inside `paper.js` or a tiny dedicated stylesheet)
- Character drawing/portrait code in `js/world.js` (`FOLK`, `drawPerson*`, `portrait`, `bust`)

### Deliverables
1. **Breakfast Clipping + Percy Gage Comet-Night Showdown** (see `docs/PATRONS.md`):
   - At Wednesday breakfast in *The Standard* (`js/desk/paper.js`), let the player clip Prof. Blake's line about the comet's tail (stored as a quote/clipping in the save).
   - On Comet Night in King Square (`stage: 'comet'`), Percy Gage is selling comet pills to the crowd. The player can challenge him by presenting Prof. Blake's clipping; presenting the wrong thing lets Gage wriggle out and try again; presenting Blake makes the crowd laugh and Gage pack up.
2. **Visible World Reactivity (Earned Permanence):**
   - **Captain Rowe's harbour chart:** Once `p3answer` finishes, actually hang Rowe's chart on your office wall (as an examinable prop/note!).
   - **Mr. Mott's newspaper column:** After Chapter 2 (`c4`), show a short newspaper clipping of Mott's printed column (reflecting whether your first answer was right, or a humorous printed correction if your first answer was wrong).
   - **Recent Accessions case in the Entrance Hall:** A small display case or wall notice that fills in as chapters/patrons are completed, showing the student's visible mark on the museum.
3. **Mr. Tull / Box 17 Breadcrumbs:**
   - Add one grounded, optional clue in Chapter 2 and one in Chapter 3 (e.g., a pencilled note tucked into a basement dead-end or a line from Mr. Cobb / a marginal note in a source) so the mystery stays alive between Comet Night and the end of Chapter 3. Keep the ultimate answer to Box 17 open (per `docs/STORY.md`).
4. **Episodic Chapter Title Cards:**
   - Replace the plain narrator text lines for Chapter 2 (`Chapter 2 · Two accounts`) and Chapter 3 (`Chapter 3 · The ruins that drew a border`) with a brief, dignified period title card (reusing the `#optitle` style/mechanism, ~2 seconds, skippable / respects `prefers-reduced-motion`).

### Verification
- Run `node scripts/check.mjs` (must pass).
- Verify save backwards-compatibility / migrations in `js/saves.js`.
- Test in the browser with the real `requestAnimationFrame` loop (not just `tick()`), checking for zero console errors.

---

## Pass 2: Studio Presentation — UI, Cast Art & Audio (Agent 2)

**Goal:** Bring the rest of the UI up to the visual craft of the redesigned Source Desk, declutter the HUD, replace placeholder cast art, and run an audio/SFX polish pass.

### Owned files
- `index.html` (HUD cleanup, Options controls list, contextual prompts, Notebook badge)
- `css/desk.css` (HUD, Pause/Options dialogs, Stacks, Catalogue cards, tactile desk stamp/ink polish)
- `js/desk/patron.js`, `css/patron.css` (stitched 1910 pocket Notebook & Answer Card restyle)
- `js/desk/stacks.js` (warm cellar-lamplight backdrop & tactile box-pull/file feedback)
- `js/audio.js`, `scripts/render_audio.mjs`, `audio/` (missing area cues, Nickel lobby piano, foghorn/cellar ambience, tactile stamp/nib/page-turn SFX)
- `js/cast-art.js` *(new file)*: custom cut-paper rigs & cabinet-card portraits for **Tom**, **Captain Rowe**, and **Mr. Cobb** (to be wired into `world.js` once Pass 1 merges)

### Do NOT touch (owned by Pass 1)
- `js/world.js` (until post-Pass-1 integration)
- `js/story.js`, `js/saves.js`, `js/desk/paper.js`, `js/desk/cases.js`, `js/desk/sources.js`

### Deliverables
1. **HUD & Controls Polish:**
   - Replace the long top-right control strip with a clean, auto-fading hint + contextual micro-prompts (e.g. `Q Put down` only when carrying something).
   - Sync the Options `Controls` table with all actual keys (`Q`, `H`, `C`, `N`, `L`).
   - Give the Notebook button a subtle brass "new entry" indicator and restyle the room/date HUD cleanly.
2. **Overlay Unification (Match the Source Desk's Craft):**
   - Restyle **The Notebook** (`patron.js` / `patron.css`) as a stitched 1910 pocket notebook / index-card box.
   - Upgrade **The Stacks** (`stacks.js` / `desk.css`) with warm cellar-lamp atmosphere and tactile shelf/box states.
   - Bring **Pause**, **Options**, and **Catalogue Cards** into the same warm paper-grain, ink-rule, and cut-shadow language.
   - Add calm tactile juice to the Desk (stamp thump + slight sheet nudge, nib-scratch SFX for `.inktick`).
3. **Custom Cast Art (`js/cast-art.js`):**
   - Replace placeholder recolours for **Tom**, **Captain Rowe**, and **Mr. Cobb** with distinct period silhouettes in the house `cel()` / `stitch()` / `flecks()` style, ready for clean hookup into `world.js`.
4. **Audio & Ambience Pass:**
   - Add distinct cues/ambience for the Nickel lobby (muffled piano), Lecture Hall, Library, Partridge Island foghorn, and subtle cellar life (furnace thump), plus tactile paper/stamp/nib one-shots.

---

## Pass 3: Signature Depth (After Pass 1 & Pass 2 Merge)

**Goal:** Activate the remaining hub rooms and add historically grounded, tactile mini-games.

1. **Entrance Hall Floor Plan & Optional Fast-Walk** (`docs/MUSEUM_LAYOUT.md` #1).
2. **Magic Lantern Presentations in the Lecture Hall** (`docs/MUSEUM_LAYOUT.md` #3–4): end-of-chapter capstone where the player slots Claim + 2 Evidence slides into the projector and the Society reacts.
3. **Magnifying-Glass Document & Map Inspection:** Reuse `paper.js`'s reading glass on Champlain's 1613 map and on a humorous 1910 "Donation Verification" anachronism mini-game.
4. **Subject Card Catalogue Drawer (Library / Stacks):** Physical alphabetized cross-reference cards for finding sources printed inside other books (`printedIn`).
5. **Exhibit Label Repair & Archivist's Personal Card-Box:** Let players pencil-correct outdated 1910 gallery labels using proven evidence, and collect quirky Archivist index-card annotations for exhibits.
6. **Basement Stores Step 5 (Heights & Curios):** Walkable crate/ramp height puzzles on 1–2 signature days + optional historical curios in dead-ends.
