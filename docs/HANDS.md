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
| coat | worn | over either forearm (C), the hat stand's right hook | C takes it off or puts it on (see "The coat" below); tapping the stand's right hook while wearing it takes it off and hangs it |
| hat | head | either hand (H), the hat stand in your office (x 88.7, left hook) | E hangs it by the brim. The palm holds the outer brim while the brass end of the hook crosses in front of it. |

Keys: **E** take or hang, **Q** put down (right hand first), **H** hat, **C** coat. Tapping a thing that's set down walks to it
and takes it. "Your hands are full (Q puts a thing down)" shows when neither hand is free.

Test hooks: `museum.take(id)`, `museum.place(placeId)`, `museum.putDown()`, `museum.hat()`, `museum.give(id, hand)`,
`museum.grab()`, `museum.items`, `museum.hands`, `museum.arm`, `museum.rig`.

## The coat (built 2026-12-04, the user's idea)

"His body texture literally folds in half along the y, then drapes (folds across the x) across his arm revealing the
shirt beneath." Code: world.js, `COAT` and the coat section after `hatKey`.

- **Under the coat**: `drawVest(view)` (side, front, back) draws a white shirt with a stand collar, a tan tweed
  waistcoat (welt pockets, five buttons, a watch chain; the back is dark satin with a half-belt and buckle) and the
  top of the trousers, on the coat's canvas and anchor, so it swaps in place (`TX.vest*`). The arms have shirt
  sleeves with black sleeve garters (`drawShirtUpper`, `drawShirtFore`). `setBodyMode` picks coat or vest from
  `COAT.on`; the skirt and lining show only with the coat on. The scarf stays on.
- **The coat as a thing**: the side coat drawing cut into four quarters at two fold lines (`COAT.FX` 136, `COAT.FY` 228
  on the drawing): `TX.cqUL/UR/LL/LR`, no paper margin along the cuts (`T()`'s `cut` now takes `l` and `r` too).
  `buildCoatItem` hinges them: the right half turns about the vertical line (`u`), the top half about the horizontal
  one (`v`), both toward the camera so nothing passes through the body. A quarter seen from behind (the inside) is
  drawn 80% as bright. `setFold(g,u,v)` runs every frame from `pose`.
- **The move** (`coatArm`, 2.8 s, side-on, **both hands empty**: the user, 2026-12-05, "you should have to put down the
  suit case before removing your jacket"; `coatBusy` says what to put down first, for taking it off and putting it
  on): the shrug (0–0.2: both arms go back, the coat's sleeves slide down off the hands as overlays `slU`/`slF`,
  **bottom to top**: the forearm's sleeve first, then the upper sleeve down over the forearm; the coat lifts back off
  the shoulders); the hand comes up
  and holds it by the collar (0.18–0.42); it folds in half down its length (0.42–0.62); the hand comes down to the
  carry pose and the top half folds over the forearm (0.62–0.92). At the end it is attached to the forearm like any
  held thing. **C again plays the same move backwards** to put it on.
- **Carried** (`carry:'drape'`): side-on the forearm is level in front (`COAT.r1`/`r2`), the fold sits on TOP of it
  (`COAT.lift` above the forearm's line, so the front layer covers the arm; the user saw the arm above the coat
  before), `COAT.hold` down from the elbow, so the elbow shows on one side and the hand on the other; from the front the forearm crosses the waist (`fr1`/`fr2`). In the far hand it hangs
  behind the body, as a real coat would.
- **Saved** as `{worn:true}`, a hand, or the stand's hook (`PLACES.coathook`, over the top curl of the right hook).
  It can't go on the floor. Test hooks: `museum.coat()`, `museum.coatCfg`.

## Next
- Papers and boxes off the desk; the boxes from the stacks carried in his arms (two-handed: both hands on one item).
- Reaching from the front (toward the camera) would need a foreshortened arm drawing; not planned.
