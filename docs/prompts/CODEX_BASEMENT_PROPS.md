# Codex job: basement props for the daily fetch puzzle

Paste everything below the line into Codex, run from `REPOS/archivist-style`.

---

You're making the art for a basement overhaul in **The Bottom Shelf**, an educational game for Grades 6–8. It's set in
Saint John, New Brunswick, around 1910, in the Natural History Society of New Brunswick's museum on Union Street.
Read `CLAUDE.md` (especially "How the art works" and "Character style") and `README.md` before you start.

## What the props are for

Every day the player goes down to the basement stacks to fetch the box the day's visitor needs. The collections man
has been shuffling things around again, so the basement floor is a different small maze each day. These props are
the **pieces of that maze**: walls you walk around, gaps you squeeze through, and (later) crates and ramps you climb
to get over things. Design every piece as a game piece first and a nice drawing second:

- It has to read at a glance from the game camera: a low perspective camera in front of the room, looking a little
  down (camera height 4.8 units, 10.6 units back, looking 1.9 units ahead). Silhouette first.
- It sits on a **floor grid of 1 × 1 world-unit cells**. Every piece declares its footprint in cells, and its art
  fills that footprint, so pieces placed in neighbouring cells line up with no gaps or overlaps.
- Tiling pieces must join seamlessly side by side (x) to make a wall, and stack (y) to make a platform or a
  taller wall. Give them **left end, middle and right end** variants where a run of them would otherwise look like
  copies, and two or three middle variants so long walls don't repeat.
- Their height matters for play. Use three heights: **low** (under 0.5 units: you can see over it, later you can step
  onto it), **crate** (1 unit: a step, or a wall when stacked), **tall** (2+ units: a wall, it blocks the view
  behind). Say which one each piece is.

## How to draw them

Everything in this game is drawn in code as cut paper. No image files, no 3D models, no generated bitmaps.

- Follow `js/museum-pieces.js`: one classic script, `js/basement-props.js`, that sets `window.BasementProps` to a list
  of pieces. Each piece is `{ id, name, draw(ctx, W, H), w, h, ppu: 110, anchor: [ax, ay], cells: [cx, cz],
  height: 'low' | 'crate' | 'tall', heightUnits, tiles: { x: bool, y: bool }, role, note }`.
  - `w`, `h`: the canvas size in px. At `ppu: 110`, 110 px = 1 world unit (the same scale as the shelves in
    `js/world.js`).
  - `anchor`: the px point that sits on the floor at the **front-left corner** of the footprint.
  - `role`: one of `wall`, `step`, `ramp`, `platform`, `obstacle`, `landmark`, `dressing`.
  - `note`: one sentence on what it is and why a 1910 Saint John natural history society would have it.
- Use the ink look of `js/world.js`: heavy outer outline, thin inner lines, flat colours with a hard shadow on the
  side away from the light (light from the upper right), hatching in the shadow, a pale paper margin round the cut.
  Copy the small helpers you need (`path`, `box`, `fill`, `ink`, `hatch`, `shade`, `mottle`, `mix`) into the new
  file. Don't import from `world.js` and **don't edit `world.js`** (other sessions work in it).
- Use the Gaslight palette (`P` in `js/world.js`): cellar stone, dark wood, brass, paper, and amber gas light.
- **Viewing angle:** draw each piece as its **front face plus a top strip** (the top seen a little from above),
  with **no side faces** on middle tiles, so tiles butt together cleanly. End-cap variants may show a side face.
  Keep the top strip the same depth on every piece of the same height, so a platform made of mixed pieces has a
  level top.
- Ramps rise **along x** (left to right, or right to left as a mirrored variant), seen in profile, because that
  reads from this camera. A ramp is 1 cell deep and 2 cells long, and it rises from the floor to crate height.
- Seeded randomness only (`mulberry` as in `world.js`), so a piece draws the same every time.

## The pieces

**The tiling kit (the maze's bones)**
1. Packing crate, 1 × 1, crate height. Stencilled lettering, rope handles. Left end / 2 middles / right end.
   Must stack 2 high.
2. Half crate / low box, 1 × 1, low. Steppable.
3. Ramp, 2 × 1, floor to crate height. Plank ramp with cleats. Both directions.
4. Plank bridge, 2 × 1, laid across two crate tops (thin, drawn to sit at crate height).
5. Pallet stack, 1 × 1, low.
6. Steamer trunks / tea chests, 1 × 1, crate height, a second family of wall so walls aren't all crates.
7. Tall shelving bay, 2 × 1, tall: an empty storage rack with a few wrapped bundles. Left end / middle / right end.
8. Stacked framed pictures leaning, 1 × 1, low.

**The big landmarks (one per day's layout, so the space feels different)**
9. Whale vertebra, 1 × 1, crate height. Big, pale, porous bone on a wooden block. A Bay of Fundy whale.
10. Pallet under a dust sheet, 2 × 1, crate height. Something bulky under a sheet tied with string. Make two or three
    differently lumpy versions. (The mystery is the point. Don't show what's underneath.)
11. Moose antlers on a crate, 1 × 1, crate height.
12. Dust-sheeted mounted animal on a plinth, 1 × 1, tall (a tall lump, a hoof showing).
13. Specimen jars on a low trolley, 1 × 1, low (glass, labels, liquid drawn see-through).
14. Rolled maps and charts in an umbrella-stand barrel, 1 × 1, low.
15. A glass display case wrapped for storage, 2 × 1, crate height.
16. A ship model in a crate with the lid off, 2 × 1, crate height (Saint John was a shipbuilding port).

**Dressing (no collision, breaks up the floor)**
17. Straw spilled from a crate, loose rope coil, a fallen label tag, a lantern on a hook. Flat floor pieces with a
    footprint of 0 cells.

**Rules about content:** every object must be something a natural history society in 1910 Saint John could really
have stored. No ghosts, no glowing things, no invented creatures. **No Wolastoqey or Mi'kmaq belongings.** The user
hasn't decided how to show them yet. If you're unsure about an object, leave it out and say so.

## Work with sub-agents

Split this across sub-agents and stay the lead yourself:

- **You (lead):** write the shared helpers and the palette at the top of `js/basement-props.js` and the review
  sheet (below) first, then hand out the families. You own the style. Review every agent's pieces in the review
  sheet, and send back anything that doesn't tile, reads poorly at game size, or breaks the content rules.
- **Agent A, the tiling kit (1–8):** gets the strictest brief. Seams, the matching top strip and stacking come
  first.
- **Agent B, the landmarks (9–16):** silhouettes and character. Each one should be recognisable as a thumbnail.
- **Agent C, dressing (17) and the checker (below).**

Each agent writes its pieces as separate functions in its own section of `js/basement-props.js`, or in
`js/basement-props/<family>.js` files that the main file gathers. Agents never edit each other's sections and never
edit anything outside these files and the review sheet.

## The review sheet and the checks

- `docs/mockups/basement-props.html`, like `docs/mockups/museum-pieces.html`, with three views:
  1. **Cabinet:** every piece on its own, drawn at 1× and 3×, with its name, footprint, height and role, and a
     "Save transparent PNG" link.
  2. **Floor test:** the pieces laid out on a cell grid at game scale. Show a crate wall 6 long, a crate wall 2 high,
     a ramp leading up onto a crate platform with a plank bridge to a second platform, a tall shelving run, and
     each landmark with a crate on either side. Seams show up here.
  3. **Sample maze:** one 14 × 8 cell basement floor built from the kit, seen from a camera like the game's, with a
     gap path from the stairs (left) to a shelf (right). It shows the idea. It isn't a level.
- `node scripts/check-basement-props.mjs` (no browser): checks every piece has all the fields, `w`/`h` match
  footprint × `ppu` within the margin, tiling pieces have end and middle variants, ids are unique, and `draw`
  doesn't throw on a stub canvas (`OffscreenCanvas` or a tiny fake context).

## Finishing up

- Don't commit, unless the user asks you to. Other agents share this checkout, so stage only your own files if you do.
- Finish with a short report: the files you made, the list of pieces (id, footprint, height, role), anything you
  left out and why, and screenshots of the three review views.
