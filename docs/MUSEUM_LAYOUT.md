# The museum as the hub

Written 2026-12-04, when the Society Library and the lecture hall moved out of the gallery strip into maps of
their own. It covers what the building is now, and what would make it the hub of a game a class comes back to all
year. Nothing below "What to build next" has been built.

## The building now

```
                    [ Offices upstairs ] ── [ The Stacks, basement ]
                            │ CURATOR door
[ Society Library ]         │                                  [ Lecture Hall ]
 reading room · maps        │                                   screen · lantern
        │ LIBRARY door      │                          LECTURE HALL door │
[ Gesner Museum ] ─ [ Entrance Hall ] ─ [ Fossils of Saint John ] ─ [ Birds & Mammals ]
                            │ front door
                     [ Union Street ] ─ King Square ─ Carleton Street, the Nickel
```

- **The galleries** stay four rooms in a row (x -20..20). The two public rooms behind them use the same rule as the
  offices: a labelled door in the back wall. The end galleries lead to the public rooms; the middle (the Entrance Hall)
  leads to staff only. That is one rule a student can learn: *side doors are for visitors, the middle door is staff.*
- **The Society Library** (`AREAS.library`, x 720..740): the reading room (Miss Lyle's low shelf with a rug, two
  bookcases, the card catalogue, the long table under two student lamps) and Maps & Journals (the journal rack, the
  globe, a bench under the window). Cards S-1 to S-3.
- **The lecture hall** (`AREAS.hall`, x 760..780): one long room, no partition. A platform under a lantern screen,
  the lectern to one side so it never hides the pictures, three rows of chairs in two blocks, the magic lantern on its
  stand in the centre aisle, the scallop chart on an easel. Cards L-1 to L-3.

## What a hub needs (the thinking)

1. **Every room has one job, and you can tell it from the door.** Desk = work, stacks = filing, library = reading
   and looking things up, lecture hall = learning a skill and showing what you found, galleries = the things. A room
   with no job (the old lecture hall had one card and four benches) teaches students to skip rooms.
2. **Class time is short.** A 45-minute period loses minutes to walking. From the front door every everyday job should
   be two doors away at most. It is now: desk = 2 doors, stacks = 3, library and hall = 1 each.
3. **The museum should change because of the student.** The strongest thing a hub can do is show progress. When a case
   is solved, something in the building should change: a corrected label with the student's "What we know now", a new
   object in a "Recent accessions" case in the Entrance Hall, a paper of theirs on the lecture hall's notice board.
   Students come back to see their mark on the place.
4. **Each room is tied to a thinking skill, not only to facts.** Facts are on the cards; the skills are what the
   game is for:
   - Library: finding and reading sources (catalogue, reference, the picture books for students who need them).
   - Lecture hall: the skill named and practised (primary / secondary, corroboration, perspective, change over time),
     and the student presenting a claim with evidence.
   - Galleries: evidence you can look at, and old labels that were wrong (the Fern Ledges insects).
   - Desk and stacks: doing the historian's work.
5. **Room to grow without moving the walls.** The game grows a chapter at a time. Content should go into rooms that
   expect it (a special exhibition room, the library's shelves, the hall's lectures), so the hub the students know stays
   put.

## What to build next (recommended order)

1. **A plan of the building in the Entrance Hall.** A framed floor plan by the attendant's desk: click it to see every
   room and what is in it, with a "you are here". Later it can offer a quick walk to any room already visited (useful in
   class; walking stays the default).
2. **The galleries show the student's work.** A "Recent accessions" case in the Entrance Hall that fills as cases are
   solved, and labels the student has corrected kept in the catalogue under their name.
3. **Lantern lectures in the hall.** Sitting down opens a short slide lecture (the film viewer in `js/desk/film.js`
   already plays scenes and captions) that names the chapter's skill in 60–90 seconds. Replayable, so the hall becomes
   the review room. A teacher could project it for the class.
4. **Papers read before the Society.** At the end of a chapter the student stands at the lectern and presents: picks
   the claim and the two best pieces of evidence from their notebook. This is the natural place for an assessment task.
5. **The library as reference.** Tie the shelves to the desk: background reading for the current case, the Word Book's
   terms, and "where would you look?" practice with the card catalogue.
6. **A special exhibition room upstairs.** The real building had four storeys. One upstairs room that each chapter
   fills (and empties) keeps the ground floor stable while the game grows.
7. **A decision on Wolastoqey and Mi'kmaq belongings.** They are deliberately not shown yet. For a Social Studies game
   used in New Brunswick classrooms this is the biggest open question about the museum. Any room for them should be
   planned with Wolastoqey and Mi'kmaq people, not drawn first.

## Facts used on the new cards (to check against a source before release)

- The Society's Bulletin first appeared in 1882, and papers read at meetings were printed in it.
- The Society exchanged its Bulletin with other learned societies (all six journals on the rack existed by 1910).
- Dewey Decimal Classification was first published in 1876.
- Canada had nine provinces in 1910; Alberta and Saskatchewan became provinces in 1905; Newfoundland (with Labrador)
  joined in 1949; Nunavut became a territory in 1999.
- Magic lanterns projected pictures on glass slides for lectures in this period.
