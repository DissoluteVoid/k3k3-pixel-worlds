# Fall through a floor and climb back through it

[Workshop](../README.md) · [Other transitions](doors.md) · [Collision and tiles](tiles.md)

![A courier drops out of Windmill Orchard, lands at Copper Works and kicks back through the same hole.](return.gif)

Try **Walk → Try the drop**. Hold right until you fall, then let go. Stand on the stripes and tap **Jump** (Space). Tap again each time a wall lights up. Four kicks take you back to the orchard. If you miss, land on the pad to restore your grip. You can also jump over the gap and reach the side door.

For a closer look, open **Shaft**. Select **Start from below** and turn on **Guides**. Click **Next jump** twice, then **Play from here**. You are now paused at the first wall. Tap Jump to do the kick yourself. Use the same controls with **Miss a kick** to practice recovering. The timeline shows the actual tick, grip, local foot height and vertical velocity in pixels per second. Positive Y points down.

## 1. Give the hole an address

K3K3 connects a hole to an actual space below. Its climbable walls are present when you arrive from a side door, even if you have never seen the room above. This example uses one permanent connection with a measured opening, a clear landing and two usable upper banks.

```js
// In src/world.js, positions are centers measured in each room's own pixels.
chute: {
  above: 'orchard', mouth: 976,
  below: 'kiln', landing: 216,
  width: 112, rise: 420
}
```

```text
Windmill Orchard                   X 976
Y 316    ━━━━━━━━━━━━━━━━━ 920 ┐     ↓     ┌ 1032 ━━━━━━━━━━━━━━━
                               │           │
Copper Works                   │           │
Y −104      same upper rim 160 │           │ 272
                               │      ↗    │
                               │    ↖      │
Y 208                          ┘      ↗    └
                                    ↑
Y 316    ━━━━━━━━━━━━━━━━━━━━━━━━ striped pad ━━━━━━━━━━━━━━━━━━━━
                                   X 216
```

The top is at Y −104 in the lower room because 316 − 420 = −104. Add **(760, 420)** to a lower-room position to get the upper coordinates. Test both corners. Adding that offset to (160, −104) gives (920, 316). The other wall maps from (272, −104) to (1032, 316). A single center-to-center check would miss a width mismatch.

In [chute.js](../src/chute.js), `solids` cuts the open interval out of the source deck. The left bank ends at X 920, and the right bank starts at X 1032. [Rail.move](../src/geometry.js), the terrain painter, prop placement and rain use the resulting spans. A floor query inside the hole returns `Infinity`. Place spawns on solid ground. The player can still stand with one foot over the edge until the full 14 px body loses support.

## 2. Make a falling transition

The two local maps already agree about the opening. Keep the actor's lateral offset. Walking off the left edge and right edge should look different.

| Event | Action |
| --- | --- |
| Body clears the bank | Apply normal gravity. The inside edges block horizontal motion into the ground. |
| Feet are 28 px below the lip and descending | Subtract the coordinate offset and start the downward camera move. |
| Next 28 displayed poses, including both endpoints | Interpolate the feet to 76 px above the receiving floor. Slide the two rooms together. |
| End of the move | Give control back in the air with downward velocity 528 px/s. Gravity handles the landing. |

The downward travel is a short directed movement. The camera gets slightly ahead of the courier so you can see the pad before landing. For progress `f` from 0 to 1, interpolate camera X with `f*f*(3-2*f)` and camera Y with `f + 0.09*sin(π*f)`. The offsets match the ordinary room cameras at the endpoints. Reversing this timed descent would make the return automatic. The climb instead uses the actual player's height.

## 3. Make the walls work from below

![A wall contact with one grip left. The upper floor and lower shaft are visible at the same time.](return-guides.png)

The rails stop at Y 208. The 42 px tall courier can walk under them. As the head rises past that beam, test the horizontal position **at the instant of contact**. With a 7 px half-body, the safe center range is X 167 through 265. A graze outside this interval hits the underside or the outer face. Test a diagonal approach from both sides.

Start a jump on the stripes and the first leap aims toward the chosen wall. With no direction held, use facing. The bright edge tells the player when to press Jump. A fresh press reverses travel. A held direction cannot pull the player off the next wall. When the feet rise beyond the shared rim, allow horizontal travel over either bank. Once clear, add the coordinate offset and keep the velocity, facing and remaining grip. A partial overlap on descent can still catch a bank. Missing both banks drops the player back between the same walls.

### Tune the gap and the kick together

| Workshop quantity | Value | What it controls |
| --- | ---: | --- |
| Lateral travel | 4 px/tick | Center-to-center crossing takes ceil((112 − 14) / 4) = 25 ticks |
| Launch speed | 450 px/s | About 88 px of useful rise from the pad |
| Wall kick speed | 490 px/s | Around 105 px of rise per kick under 1100 px/s² gravity |
| Time to kick apex | About 27 ticks | The opposite wall arrives just before the peak |
| Wall slide limit | 76 px/s | Cost of waiting on a wall with grip left |
| Jump input buffer | 7 ticks | Gives a slightly early press a chance to connect |
| Grip | 4 kicks | Refills on landing. No recharge on the camera seam. |

The route needs about 420 px of height. The initial jump and three ideal kicks reach roughly 403 px. Four timely kicks give enough height to get over the rim. If you widen the gap, recalculate travel time. A crossing much longer than the jump arc can make an otherwise reasonable shaft impossible.

## 4. Draw two places and one courier

[Chute.view](../src/chute.js) projects both room cameras into the same lower-room coordinates. [ShaftArt.stack](../src/shaft-art.js) draws only the visible sections, fills the exposed side strips and draws the 60 px of ironwork between the two 360 px views. [Draw.live](../src/draw.js) adds the player once. The four grip lights, contact spark and braced pose use the collision state.

For [wet pavement](reflections.md), send both visible views to the reflection pass after drawing the courier. Give each view its own camera, stack offset and weather. Skip the gap, protect the striped corners and keep water off the lower landing markers. A mask around the falling courier stops a higher bank from reflecting over the body.

During a climb, scrolling follows the feet. A slipped kick lowers the view. The upper floor moves into place before ownership changes. Both room views use the same animation time and collected-letter set. Neither drawing a preview nor missing a kick edits the geometry.

## 5. Reuse it

Try moving the mouth from 976 to 992 in [world.js](../src/world.js). Reload. The receiving pad stays put. The top of the shaft and the camera alignment should move together by 16 px in the orchard. Leave clear floor for a run-up on both banks and enough space around the lower rails to keep ordinary jumps out of the entrance. Keep the two example landings on flat stretches near their existing camera limits.

For several shafts, index a list of these records by room ID and retain the selected connection while crossing. Derive the collision spans for each opening. Check that two mouths cannot overlap. If a route is locked for story reasons, give it a visible cover or a separate recovery room with a way back.

Run `node --test`. The [shaft tests](../test/chute.test.js) exercise both banks, every integer takeoff position on the pad, held directions, missed kicks, entry from below, a second fall, head collisions, camera alignment and taking over a replay. The [main route tests](../test/world.test.js) also jump the gap both ways while collecting the letters.
