# The basement fetch: a short daily puzzle on the way to the box

Status (2026-12-04, night): **steps 1–4 built, uncommitted**; the stores rebuilt dense (3D boxes, flat landmarks only
face-on, layouts ~50% full with fake paths and a second way: see CLAUDE.md, "The stores"). Codex made the props; Claude built the bigger
basement, the stores' camera, seven daily layouts, Mr. Cobb (placeholder) with the help walk, and the solvability
check. Steps 5 (climbing) and 6 (pressure) are not started. Not yet played by a student. The user asked for a little
action that gets kids' hearts going once a day without pulling them away from the work.

**What was decided while building** (the user said "I trust your judgement"):
- The collections man is **Mr. Cobb, keeper of the collections**, invented like Mr. Harrow, and a recoloured
  townsman for now. He stands beside the stairs door and says his line the first time you come down to a new layout.
- The basement is now x 100..140: the stacks (100..110), **the stores** (110..130, one 20-long room with no
  partition, and a higher camera of its own: `STORES_CAM`, rooms may now set `cam`), the foot of the stairs (130..140).
- A layout stays put from its fetch day until the next one, so filing days use the same floor.
- Help comes at 75 s (`HELP_AFTER`): Mr. Cobb calls directions and the Archivist is walked to the stacks. Getting
  through alone gets one line from you with the time. The run is in `G.stores[stage]` (not saved to the file yet).
- Tall pieces (racks, crates two high, the sheeted mount) go see-through while you stand behind them.

## The idea

Every day's patron sends you to the stacks for a box (`docs/PATRONS.md`: ask → **pull the source** → desk →
answer). The basement between the stairs and the shelves is the Society's storage. The collections man can't decide
what to bring up for display, so he moves things around every day. So **the way to the shelf is a different small
maze every day**.

- **Daily and part of the work:** it's the only way to the box, and it happens once per patron. Nothing else in the
  basement can be played with, so there's nothing to replay.
- **Short:** 30–60 seconds for a kid who knows what they're doing. Fresh each day because the layout changes, but it
  never gets harder than a Grade 6 student can manage.
- **Never a wall:** no health, no game over. If a student is stuck for long enough (about 90 s, or they ask), the
  collections man says "Oh, for pity's sake. This way," and walks them through. Doing it cleanly earns a small
  thing (a line in the notebook, a curio for your desk). Help costs nothing but the bragging rights.
- **Historically true:** no ghosts. Everything in the way is something a natural history society really stored: whale
  bone, sheeted specimens, crates of rocks, a ship model. The tension comes from the place: a dim cellar and a gas jet
  turned low. A lantern with oil running down is a later step (6).

## Steps (in order)

### 1. Art: the kit (Codex, start now)

Paste `docs/prompts/CODEX_BASEMENT_PROPS.md` into Codex. It builds `js/basement-props.js` (cut paper drawn in code,
`ppu` 110, footprints on a 1 × 1 cell grid, tiling crates/ramps/planks/shelving plus landmarks like the whale vertebra
and sheeted pallets), the review sheet `docs/mockups/basement-props.html`, and `scripts/check-basement-props.mjs`.
It doesn't touch `world.js`. **Check before step 3:** the floor test seams, and whether the tall pieces hide too
much from the game camera.

### 2. The collections man (the user decides, then art)

A new character in the house style (rig like Mr. Harrow: body, head, eyes, a gesturing arm). Placeholder first (a
recoloured townsperson), like Tom. He stands at the foot of the stairs, gives one line about today's mess ("I've
pulled the moose out again. Mr. Harrow says no. Mind the crates."), then he's somewhere in the maze, still moving
things. He's also the help when a student is stuck.
**For the user:** his name, and whether he's real (a known NHSNB member) or invented like Mr. Harrow.

### 3. A bigger basement, and its own camera

- The stacks area (`AREAS`, x 120..140) grows into the free x range beside it (x 90..120 and 140..170 are free),
  to about 40–50 units: the **foot of the stairs** (left), **the storage floor** (the maze, middle), **the stacks**
  (right, the three shelves as now).
- A maze in a 10-deep strip seen from the front needs a **higher, steeper camera** on the storage floor.
  Areas can already set `cam`. Try about h 9, back 8 so the floor reads like a plan and tall pieces hide less. Tall
  pieces in front of you go see-through when you're behind them (a cut-away, like the partitions' low front).
- Collision: each placed piece adds `solid()` boxes from its footprint. The A* grid (0.25) already handles it, so
  tap-to-walk works in the maze unchanged.

### 4. The daily layouts

- **Layouts are written by hand, one per patron day**, in a new `js/basement-layouts.js`: a grid of cell codes
  (`C` crate, `CC` two high, `R>` ramp, `W` whale vertebra...), plus where the stairs and the target shelf are.
  Hand-made beats generated here: each one can have a joke or a landmark, and there are only as many days as
  patrons. A seeded generator can come later for replays and the sandbox.
- **The day's box sets the goal:** the target is the shelf that holds that box (A – F, G – O, P – Z). Shelves you
  don't need stay where they are, and the maze is in front of them.
- `scripts/check.mjs` gains a **solvability check**: for every layout, A* from the stairs reaches the target shelf's
  interaction spot, and the shortest path is within a length range (not trivial, not huge).
- Saves: the day's layout comes from the stage, so nothing new is saved. Whether you did it alone (`G.fetch[id] =
  {alone, seconds}`) is saved, for the reward.

### 5. Heights: crates and ramps you climb (after 3–4 work flat)

The user wants pieces that build platforms as well as walls. That's new for the engine: today the floor is y = 0
everywhere and A* is flat.

- A **height map** per cell (0, 0.5, 1), read by movement and A*. A move between cells is allowed only if the
  heights match, or a ramp or low box joins them (steps of 0.5 max). The Archivist's y follows the cell (eased).
- That brings in the fun shapes: up a ramp, along a crate wall, over a plank bridge, down the other side, because
  the floor route is blocked by a sheeted pallet.
- Keep it to a few height puzzles per layout. It's a route to find, not platforming: no jumping, no falling.

### 6. The pressure (pick one, only after the maze works)

**Built 2026-12-04 (late):** the dark plus a lantern with no oil timer: the gas jets in the stores are turned low and
the Archivist's lantern lights a few cells round him (CLAUDE.md, "The lantern and the dark"). The oil running down is
still not built.

- **The gas jet:** the light pool around you is all you see clearly, and the far floor fades into blue. No timer.
  The suspense is in not seeing far. Cheapest, and kind.
- **The lantern** (from the first brainstorm): the oil runs down and the light shrinks. Running out means the
  collections man comes with a fresh one and leads you. That puts a timer on it, which raises heart rates but
  also stress. Try it with a class before keeping it.
- Little live things, true to a 1910 cellar: a rat crossing a gap, a moth in the lamp, the furnace thumping. Sound
  and motion, never damage.

### 7. Play it with a class

Watch for: time per fetch (target under a minute), who needs the help line and how often, whether the camera
hides things, and whether kids are eager or impatient to get through the maze on the way to the desk.

## Not doing

- Ghosts, monsters, or anything that hurts the player.
- A free-play basement mode. The maze exists only on a fetch day.
- Pushable crates (Sokoban). Fun, but too long and too easy to get stuck; maybe one per chapter later as a special day.
