# Make weather touch the room

[Workshop](../README.md) · [Materials](tiles.md) · [Depth](layers.md) · [Doors](doors.md)

![One ledge in three passes, from plain brick to the citrus inlay to rain, splashes and reflection](compare.png)

**Look under the courier's feet.** The three views have the same collision, camera and light. The first has only the sheet. The second adds citrus leaves and a cast medallion. The third adds wet highlights, a broken reflection and splashes. If you can still find the first solid row in every image, you can afford the extra detail.

To reproduce the comparison, open **Layers**, select **Windmill Orchard**, choose **Clear** and tick **Freeze scenery**. Toggle **Room details**. Then pick **Rain** and toggle **Wet surfaces**. In **Walk**, run across the first step to see the boots throw spray. **Save scene PNG** exports the native 640 × 360 frame.

## From K3K3 to your renderer

K3K3 Reborn uses the room and camera to place the weather. Its rain checks roofs, makes little splashes and responds to footsteps. Its wet surfaces mirror portions of the artwork. Heat disturbs the distant image. A separate set of transparent motifs gives each place a visual identity. Those are the techniques this lesson teaches. The wet pavement lesson uses K3K3’s sampling depth, band rhythm and landing timing. The workshop supplies its own scenery, courier and runnable implementation.

| Question to ask about a new room | Where to look in this example |
| --- | --- |
| What belongs to the building? | [Masonry.atlas and inlay](../src/masonry.js) separate repeating material from unique fixtures. |
| What should move behind the hero? | [Distance](../src/distance.js) caches the plates. [Motion](../src/motion.js) animates the landmark, passing train and steam. |
| What can intercept the rain? | [Weather.roofs and hit](../src/weather.js) describe solid caps, lift roof and gate roofs. |
| How does a jump change the pavement? | [Reflections.draw](../src/reflections.js) samples the finished scene and uses the landing registered by [Rail.move](../src/geometry.js). |
| What should stay sharp? | [Draw.scene and live](../src/draw.js) place atmospheric effects, terrain, actor and front jambs in order. |
| What happens during a transition? | [Draw.capture](../src/draw.js) samples both sides at one time. The actor and posts are drawn separately. |

## 1. Draw the room in passes

![Rain, a rotating windmill, train and lit freight lift](rain.gif)

1. Bake three repeating strips. Keep their static detail out of the tick loop. Round the camera offset once per strip.
2. Draw sky and skyline. Give the landmark its own intermediate speed. Place the near strip, then the passing train. The wheel line should follow the rail when the camera climbs.
3. Put distant rain, sparks or stars in the gap before the playing surface. When heat samples the view, the courier, letters and jump edges have yet to be drawn.
4. Draw leaves and pipes behind the terrain. Assemble the sheet. Place one large motif on a wall face that can contain it. Draw the recessed gates and the freight lift.
5. Draw nearby drops and their splashes, the shaft markers, the envelope, the courier and the foreground door posts. Add the boot spray.
6. Copy the rows above the wet edges once. Mirror that copy onto the pavement, apply the glaze, then add the contact rings. Keep the HUD out of this copy.

The **Trestle** switch includes the air pass. Rain contacts need both **Trestle** and **Terrain** enabled. In **Doors** the clock is held for the slide. In **Layers** you can pan a frozen moment, or watch the weather play. If the browser requests reduced motion, scenery starts frozen. The controls and camera still work.

## 2. Let a roof interrupt a drop

Use world coordinates for the impacts. In this lab, positive Y points down and a negative slope means rain travels left. For a streak that crosses X 225 at Y 0 with a slope of −0.15, the orchard lift roof sits at Y 208. Project it there.

```js
const roofX = 225 + (-0.15) * 208  // 193.8, inside [122,206)
const deckX = 225 + (-0.15) * 316  // 177.6, also over solid ground
```

The lift wins because 208 is the smaller Y. Pick the first intersected roof even if the surfaces are listed out of order. The second drop in [the test](../test/weather.test.js) starts at 243. It clears the canopy and lands on the deck. Sampling only the ground below the initial X would get the first example wrong.

For a new awning, push `[left, right, top]` into `roofs(r)`. Leave it out of the motor if the player can walk underneath. Keep the bounds in the same data as the drawing when you make awnings editable. This sample caches fixed roofs. Rebuild the drop field after geometry or wind direction changes in a dynamic room.

## 3. Give a drop a whole life

- Seed its origin, starting phase, length and speed once per room. Near drops travel 319–509 px/s. The far sheet travels 214 px/s and moves with 66% of camera X.
- Each near drop has a period in pixels equal to its impact Y plus 150. Compute `travel = wrap(phase * period + seconds * speed, period)`. For the last portion of the fall, `travel - period` approaches zero from below.
- Just after wrap, spend the first 72 pixels of travel on the splash. Separate two flecks and give them height proportional to `4 * f * (1 - f)` for a normalized splash time `f`. A tiny bright contact line lasts less than half that interval.
- The boot kick uses actual grounded movement at more than 48 px/s. Standing still and pushing against a wall produce no fresh spray.
- Never roll randomness inside a screenshot or door capture. Use the same room, time and camera to get the same picture again.

![Golden rain at the eastern end of the orchard](golden.png)

**Golden rain** is directly selectable here. To make it an occasional joke in a game, roll once when you choose the rain for a visit. Keep that choice through doors, pauses and camera moves. For example, use `visitRoll % 7 === 0 ? 'gold' : 'rain'` with a uniformly distributed integer roll. Skip this choice for dry rooms.

## 4. Make wet stone look different from glass

![One landing, with pavement, mirror, waves, glints and contact rings shown in order](reflection-passes.png)

**[Build the full ground reflection](reflections.md)** in the **Reflections** tab. Keep the same landing paused and compare the five buttons above. The last image includes the shock in the water as well as the little spray above the shoes.

[The renderer](../src/reflections.js) reads the nearest 70 pixels above each wet surface, including the courier and lights. It compresses them into 39 pixels on the street and up to 26 on raised blocks. Short bands move at different speeds. A dark undercoat, depth fade and interrupted highlights let the paving show through. The same raindrop drives the crown above a lip and the ring below it.

Keep the top two pixels of each solid readable. Test both banks of the orchard shaft. The water stops at the opening, and the striped edges stay visible while you fall.

## 5. Choose motion that explains the place

![Hot stacks, vents, steam pipes and a climb at Copper Works](kiln.png)

**Copper Works.** Compare the thin crane truss with the straight edge of the first step. Fourteen short-lived bands move already painted background rows by at most one pixel. Sparks rise. Steam expands above the pipe outlets. The larger grilles pulse on their own beat. Check a frame with **Clear** before deciding whether you need more particles.

![Moon Relay at night with a signal sweeping above the receiver](dome.png)

**Moon Relay.** Project the curve of the dish, the receiver and its signal from the same pivot. Emit a few partial arcs from the receiver. Give stars different phases. Leave a long gap between meteors. Use the tallest pier for the brass moon and set small star charts into the lower two. That turns the skyline into a clue for the route back.

## Make your own test

Build one dry and one wet capture with identical time and camera. Test beside a wall, under a canopy, on a narrow landing, above a door and halfway through a crossing. Check that particles stay attached to the correct plane, rain stops on the roof, letters remain easy to see and the hero appears once. View the art at native resolution before enlarging it.

[Give an AI the room worksheet](blueprint.md) · [Run the forecast tests](../test/weather.test.js)
