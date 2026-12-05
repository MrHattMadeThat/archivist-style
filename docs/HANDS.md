# Hands: picking things up, carrying them, putting them down

Built 2026-12-04 (late). Code: world.js, the **HANDS** section (just before `world()`). The user asked for a system
where the Archivist grabs, picks up and places things (his case, his hat on a hanger, the lantern; later the
papers or a box off his desk), with a defined range his arm can reach, bending down for the floor, and "I want this
to look good".

## The idea

- The Archivist has **two hands** and **his head**. `L` (the near hand from the front, `RIG.armN`) carries the case;
  `R` (`RIG.armF`) is free. The head carries the hat.
- An **item** (`ITEMS`) is always in exactly one place: a hand, the head, or set down in the world (the floor, or a
  **place** in `PLACES`: a hook, the hat stand). Where it is goes into the save (`G.items`; `saves.js` reads it
  leniently and falls back to the item's start).
- Every move is a **grab** (`GRAB`): walk to a stand point beside the thing (`approach`), turn side-on, reach, close
  or open the hand at the middle of the move, and bring the arm back to its carry pose. Reaches are **side-on only**:
  a paper arm can't reach toward the camera.

## The reach (rig units: the figure is drawn at 220 px a unit and shown at 0.82)

| | |
|---|---|
| Shoulder above the floor, standing | 1.97 |
| Upper arm (shoulder to elbow) | 0.47 |
| Forearm (elbow to the grip in the hand) | 0.45 |
| Whole arm | 0.92 (may stretch 6% for a grip just out of reach) |
| Elbow | bends one way only (forearm forward), up to 2.6 rad |
| Standing, the hand covers | about 1.1 (hip) to 2.85 (hat brim) high, up to 0.9 in front |
| Crouch | hips drop up to 0.36; one foot steps forward, the knees fold (`MOTION.knee`) |
| Lean | up to 0.85 rad at the hips |
| Lowest grip | about 0.4 above the floor: a case handle or a lantern bail, not a coin |

`solveReach` picks the cheapest crouch `c` and lean `b` that bring the grip within 92% of the arm's length. The cost
`wc·c + wb·b + wm·|b − mix·c|` keeps knees and hips bending together; a stoop with straight legs or a squat with an
upright back both looked wrong. `armIK` is a two-bone solve in body space. The weights live on `ARM`, and
`museum.arm` changes them live. Three variants were compared side by side; the middle one (crouch 0.36, lean 0.85)
was kept.

**The coat**: from the side, the coat is now two pieces cut at its stitched waist seam (y 300 of the drawing):
`TX.coatTop` on the torso and `TX.coatSkirt` on the hip. The skirt follows only 30% of the lean (`ARM.skirt`), so
bending forward doesn't swing the coat back like a board, and the knees show. The skirt piece starts higher (y 262)
than the top ends (306), so no gap opens at the back. **Trap:** `T()`'s `cut` option only trims the paper margin.
To cut a drawing in two, clip the drawing as well (`part()` beside the coat textures).

## Timing

A grab takes 0.95 s, plus up to 0.75 s for a deep crouch. The body goes down a little before the arm and comes up
after it (`grabBodyW`, `grabArmW`). The hand closes at t = 0.5: the item is re-parented with `attach` (keeping where
it is on screen) and eases to its hold over about 0.15 s. Set-down things ease onto their spot the same way.

## Carrying

Each hand's pose follows what it holds (`poseHand`):
- **nothing**: a free swing; the open-hand forearm.
- **heavy** (the case): the arm hangs straight and barely swings.
- **lantern**: held straight out in front walking side-on (the user's ask), at the side standing or from the front.
- **light** (the hat): a small swing.

Held things hang plumb from the grip and sway a little (`poseHeld`); in the far hand they're shaded. The case un-mirrors
itself (`flip`) so LOST reads both ways; the hat mirrors with the body, as it does on his head.

## What's in the game now

| Item | Starts | Where it can go | Notes |
|---|---|---|---|
| case | left hand | the floor (Q) | E picks it up again |
| lantern | on its hook (a timber post at the foot of the cellar stairs, x 138.4) | either hand, the floor, the hook | lights the basement wherever it is (LIT); carried upstairs it goes back on its hook; Mr. Cobb calls out once a day if you go into the stores without it |
| hat | head | either hand (H), the hat stand in your office (x 88.7, left hook) | H takes it off / puts it on; E at the stand hangs it (taking it off first) |

Keys: **E** take or hang, **Q** put down (right hand first), **H** hat. Tapping a thing that's set down walks to it
and takes it. "Your hands are full (Q puts a thing down)" shows when neither hand is free.

Test hooks: `museum.take(id)`, `museum.place(placeId)`, `museum.putDown()`, `museum.hat()`, `museum.give(id, hand)`,
`museum.grab()`, `museum.items`, `museum.hands`, `museum.arm`, `museum.rig`.

## Next

- **The coat off** (the user's idea, 2026-12-04): the coat folds in half down its length, then drapes (folds across)
  over his forearm, and shows the shirt and waistcoat underneath. It needs: the body under the coat drawn (shirt,
  waistcoat, braces, trouser top) for side, front and back; a fold animation (the coat pieces scale to 0 width about
  the spine line, then a folded coat sprite bends over the forearm as a held item); the coat as an item for the hat
  stand's other hook.
- Papers and boxes off the desk; the boxes from the stacks carried in his arms (two-handed: both hands on one item).
- Reaching from the front (toward the camera) would need a foreshortened arm drawing; not planned.
