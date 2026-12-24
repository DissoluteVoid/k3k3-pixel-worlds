# Reflect a moving world in wet pavement

[Workshop](../README.md) · [Rain and roofs](weather.md) · [Renderer](../src/reflections.js) · [Tests](../test/reflections.test.js)

![A courier passes a lit freight lift and splashes down on two different heights of wet brick](reflections.gif)

**Watch the lift arrow.** Its reflection stretches down the wall until the courier passes in front of it. The boots hide the bottom of the arrow in the scene and the top of the arrow in the water. Then the courier jumps and a gap opens under the shoes in both images. One copy of the scene gives you all three effects.

## Try one landing five ways

[Download the workshop](https://github.com/DissoluteVoid/k3k3-pixel-worlds/archive/refs/heads/main.zip), unzip it and open `index.html`. Select **Reflections**. It opens paused two ticks after a landing. Press each pass in order. The camera, rain and character pose stay put.

![Five crops of the same landing from bare tiles to inverted scene, waves, glaze and the landing splash](reflection-passes.png)

| Button, left to right | What changes | Look here |
| --- | --- | --- |
| Pavement | Shows the scene before the water pass. Rain still falls. | Find the bright brick edge under the boots. |
| Mirror | Flips and compresses the last 70 pixels above each surface. | The hat is farther from the boots than the scarf. |
| Waves | Shifts short bands of that image sideways. | Watch the outline of the hat break into steps. |
| Glints | Adds a dark base, distance fade, warm glaze and broken lines. | Look for the wall material through the hat. |
| Full effect | Adds foot spray, landing distortion, wakes and rings at drop impacts. | Look both above and below the boot soles. |

Press **Play** to loop a real run recorded with [the movement code](../src/geometry.js). At tick **26** the lift sign is easy to see. **Next landing** alternates between a raised platform and the street. Switch off **2× detail** to see both surfaces at native resolution. **Save PNG** exports the selected pass. **Golden rain** changes its light without changing the route.

The lab uses the same renderer for this demonstration, walking, door slides and the return shaft. The 70-pixel sample, reflection depths, wave timing, glints and landing impulse follow K3K3 Reborn. The art, movement recording and code here belong to this workshop.

## 1. Decide where water can appear

Call [`spans(room)`](../src/reflections.js) on the collision geometry **after** cutting holes. Keep everything in world pixels, with Y increasing downwards. An interval `[l,h)` owns its left edge and ends just before its right edge.

1. Collect the left and right edges of each solid and each dry interval. Sort the unique positions.
2. Between two neighboring positions, pick the solid with the smallest top Y. Skip uncovered or dry intervals. This handles an overhang covering part of a wider floor.
3. Merge neighbors at the same height. A hidden edge under a block should never make a visible seam.
4. Apply the trim below. Skip surfaces with less than six pixels of width or depth left.

| Receiver | Side trim | First reflected row | Reflection height |
| --- | --- | --- | --- |
| Street at Y 316 | None | 318 | 39 px |
| Step at Y 268 | 4 px each side | 270 | 26 px |
| Low block at Y 296 | 4 px each side | 298 | 16 px |
| Open shaft or dry interval | Entire span | No paint | 0 px |

For a raised face use `min(26, floorY - topY - 4)`. For example, the first orchard step covers X 422–563. Only X 426–559 receives water. The two-pixel top edge and the side trim keep the collision surface readable.

For a pool with its own water shader, set `room.dry = [[240, 400]]` to reserve that interval for the other renderer. This changes the wet finish only. For a **real hole**, change the solids as in the [shaft lesson](shaft.md). A roof over a doorway can catch a drop while the pavement below still reflects a light.

## 2. Take one clean copy per frame

Follow [`Draw.live` and `Draw.slide`](../src/draw.js). Paint the distant scenery, atmospheric rain, props, masonry, doors, near streaks, splash crowns, collectibles, actor and foreground posts. Add boot spray. Now copy the source rows, before drawing any water or HUD.

The lab reuses a 640 × 360 canvas. It copies the rectangle from 70 pixels above the highest visible receiver down to the lowest rim, clipped to the screen. Each receiver samples that same unchanged image. This prevents an earlier reflection from becoming part of a later one. It also prevents a moving train from leaving yesterday’s pixels on the street.

In a Canvas 2D port, run this at native resolution with an identity transform after drawing the scene. Use integer camera coordinates.

```js
// actor.x and actor.y are world-space feet. actor.r is the room.
// actor.prints contains recent contacts. Omit the fourth argument for scenery alone.
Reflections.draw(ctx, [{r: room, cam: camera}], seconds, {
  p: actor,
  x: actor.x - camera.x,
  y: actor.y - camera.y
})
```

The lab loads [world](../src/world.js), [geometry](../src/geometry.js), [weather](../src/weather.js) and the painting helpers in [index.html](../index.html). To port just the algorithm to a GPU, use a separate scene texture and nearest-neighbor sampling. Run the water pass before final scaling and interface text.

## 3. Keep the boots at the rim

[`bands(depth)`](../src/reflections.js) divides the destination into strips 2, 4, 2, 4 pixels tall, shortening the last one to fit. For a strip starting `z` pixels below the reflection edge, convert both boundaries into source distances from the soles.

```js
const from = Math.round(70 * z / depth)
const to = Math.round(70 * (z + height) / depth)
// Read [rim - to, rim - from), flip it, paint at rim + 2 + z.
```

At Y 316 with a depth of 39, the first strip takes source rows 312–315 into rows 318–319. The next takes 305–311 into 320–323. Both meet at the same rounded boundary. Rounding each strip size separately would accumulate gaps. The canvas transform translates to the first wet row and flips the Y axis. In a shader, count upward from the source rim as the destination moves down.

## 4. Move short bands, then bring back the material

Use seconds for `t` and native pixels for `z`. In [`ripple`](../src/reflections.js), the fast wave travels one way and the weaker wave travels back. The world height keeps each platform’s phase stable when the camera rises.

```js
const f = z / depth
const fast = Math.sin(1.31 * z - 4.6 * t + worldY)
const slow = 0.45 * Math.sin(0.49 * z + 2 * t)
const dx = Math.round((fast + slow) * (0.33 + 1.55 * f + 2.2 * impact))
```

A calm rim shifts very little. Deeper bands move more. Clamp each shifted sample to the intersection of the receiver, its room and the screen. Stretch the last available column into uncovered pixels. A bright doorway just outside the span should never appear in the step beside it.

The **Glints** button adds the following layers in paint order.

| Layer | Workshop values | Purpose |
| --- | --- | --- |
| Undercoat | `#431f38cd` | Subdues the existing brick pattern. |
| Reflected bands | Alpha `0.87 - 0.36 * f` | Keeps the shoes readable, fades the far end. |
| Glaze | `#ff8a6b1c` or `#ff9d171b` in gold | Ties the reflection to the local light. |
| Waterline | Two dark rows with one pale row over them | Separates the water from the solid lip. |
| Glints | One row tall, 8–25 pixels long | Breaks up the smooth image. |

Place a candidate glint every 29 **world** pixels. Index its depth and length by the cell number. Drift it by up to five pixels using a sine wave. Start one cell before the left edge so a partly visible highlight enters smoothly. Pan past the lift to catch highlights that accidentally follow the screen.

## 5. Make the rain and feet disturb it

[`Weather.cast` and `Weather.lanes`](../src/weather.js) project each slanted raindrop onto the first surface it reaches. A vertical wall can stop a streak without a splash. A canopy gets the little spray above it. Only a fully exposed wet span gets the widening ring below it. Use the same drop and the same fraction of its lifetime for both marks. The radius grows from 2 to 12 pixels.

[`Rail.move`](../src/geometry.js) leaves a short contact record at the feet. Each record carries world X, surface Y, age in 60 Hz ticks and direction. The renderer does no movement simulation.

| Event | Trigger | Response |
| --- | --- | --- |
| Step | Moving on solid ground faster than 48 px/s | Seven contacts per second, small backward spray and a widening wake left at the footprint. |
| Landing | Airborne on the previous tick, grounded now | Two-sided spray and a stronger wave on the touched span. |
| Rest or pushing into a wall | No actual travel | Old rings fade out. No new prints. |

For a landing use `impact = max(0, 1 - ageSeconds / 0.105)`. At 60 Hz the shock is strongest at contact, about 68% two ticks later, and gone by tick seven. The surface rings last 13 ticks. This leaves a brief trace after the image settles. The lab keeps new copies of these small records so scrubbing backward reproduces the same picture.

## 6. Protect the route

- **[Side door](doors.md)** — Store the two views before water and actors. Slide the pictures, draw the courier once, add both front posts, then reflect the composite with each room’s own offset and forecast. The split moves with the door.
- **[Drop and return](shaft.md)** — Skip the hole. Mask both striped corners and the return pad. If the actor drops below a higher lip, protect a 56 × 72 rectangle around the body from any water painted over it.
- **Dry rooms** — Skip the copy when none of the visible rooms has rain. In the lab, switching off **Wet surfaces** also skips the copy.
- **Frame cost** — Reuse the source texture, cache the band tables by depth, seed the rain once per fixed layout and avoid reading pixels back to the CPU in the animation loop.

## Check your port

Run `node --test` from the workshop root. The [reflection tests](../test/reflections.test.js) cover strip boundaries, overlap, dry spans, the shaft, rain hitting a wall, landing decay and old footprints. Then try these visual checks.

| If you see this | Check this first |
| --- | --- |
| Hat touches the pavement | Source row order and the vertical flip. |
| Two sets of boots | A second sprite pass or an actor baked into a door still. |
| Lights leak across a door | The source clamp as well as the destination clip. |
| Water paints over a falling body | Apply the actor mask after the scene copy, before drawing the bands. |
| Splash and ring miss each other | Share the same lane, clock and point of impact. |
| Water seems glued to the display | Derive glints and footprints in world coordinates, then subtract the camera once. |

[Return to the room worksheet](blueprint.md) · [Study the other weather effects](weather.md)
