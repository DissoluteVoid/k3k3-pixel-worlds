# Join rooms at the player's feet

[Workshop](../README.md) · [Tiles](tiles.md) · [Layers](layers.md)

![A running approach, the shutter rising, the side transfer and the new room](ride.gif)

In **Doors**, choose **Side · Copper Works → Moon Relay** and hit **Replay**. Watch the approach at game speed once. Then turn on **¼ speed** and **Guides** to follow the courier behind both posts. Gold tracks the moving room boundary. Green marks the foot line. Uncheck **Show approach & exit** to scrub only the transition. Frame numbers in the display start at 1. Code examples count from 0.

**What comes from K3K3?** The normal side door's proximity thresholds, travel timing, entrance depth, post width and shared easing curve follow the game. The courier, scenery and all three gate drawings are original workshop examples. The lift and set gate demonstrate two different ways to handle a vertical connection.

## One invariant

For a horizontal exit, the following must hold at both ends before the slide starts.

```text
screenFootY = worldFloorY − cameraY

Copper Works exit    204 − (−112) = 316
Moon Relay entrance  316 −     0  = 316
```

The room can climb. Its endpoint cameras must agree on the projected landing. The lab smoothly raises the camera as horizontal travel reveals the climb. K3K3 also uses camera tracking in tall shafts. Near a side opening it blends tracking into the exact landing pose. Reach the agreed pose **before** the seam, over enough clear floor that there is no last-frame adjustment.

## Author the threshold

- Reserve a short, level run at both ends. Give every opening a matching return link and check both faces in the map graph. Keep the final part of the approach free of surprise triggers.
- Paint a dark recess with progressively smaller lit reveals so the opening has a destination. Paint the far gate and shutter behind the actor.
- Draw a narrow 11 px front post over the actor in both gameplay and the transition. Leave the door sensor on the floor plane. The post is a mask, never an invisible wall.
- Use a different shape for a lift, a locked gate and a breakable switch. Mount a breakable on its own footing with a signal leading to its door. Read the space as a player would approach it.
- Center the side gate 26 px in from the edge. A grounded courier triggers the cut 10 px from that edge, walking outwards. The far landing starts 40 px inside the destination. Keep the player's facing direction and stride when handing back to the motor.

## Roll the blind before the camera moves

Calculate the shutter opening from the actor's distance to the **gate center**. In this example, the last 68 px of the approach reveal a 36 × 71 px recess. The fewer pixels left on the shutter, the more of the distant landing, handrails and stair treads you see.

| Horizontal distance from the gate center | Opening at floor height | Visible shutter height |
| ---: | ---: | ---: |
| 115 px | 0% | 71 px |
| 81 px | 50% | 36 px |
| 47 px | 100% | 0 px |
| 16 px at the cut | 100% | 0 px |
| 14 px after arrival | 100% | 0 px |

[Rail.aperture](../src/geometry.js) also checks height. Passing more than 121 px above the door leaves it shut. Calculate the opening for each snapshot with the correct actor position even though the actor itself is omitted. Otherwise a closed blind can flash into the first or last frame. Give the canopy its own [weather surface](weather.md) so the actor can walk under it without rain penetrating the frame.

## The slide in five operations

1. Prepare the destination and compute both endpoint cameras. Keep the current room authoritative until the transition finishes.
2. Capture one actor-free, HUD-free 640 × 360 still per endpoint before drawing the reflections. Hold simulation time, scenery, enemies and pickups steady. Save both foot positions in **screen pixels**.
3. Advance a single normalized clock. K3K3 uses 23 ticks for a side door and 27 for its standard vertical transition. At 60 Hz those occupy about 0.38 and 0.45 seconds. Use both endpoints, including the final displayed pose.
4. Draw both stills, then one moving actor, then both moving foreground posts. Run the [wet pavement pass](reflections.md) on that composite. Offset the wet spans with their own room and clamp horizontal wave samples to that room’s visible portion. This keeps a rainy departure from spilling onto a dry arrival. Keep HUD elements anchored to the display.
5. Commit the destination once. Start its first playable frame with the exact saved landing, camera, facing and stable held direction. Keep a held lift button from immediately retriggering it.

```js
const u = frame / (frames - 1)              // frames 0 … 22
const s = u * u * (3 - 2 * u)
const dx = direction * 640                   // +640 going east
const shift = Math.round(dx * s)
const outgoingX = -shift
const incomingX = dx - shift
const feetX = Math.round(startX + (endX - startX) * s)
```

![The seam at X 320 has passed the courier. A continuous guide marks the landing at Y 316.](threshold.png)

At tick 11 the easing value is exactly 0.5. Going east, the outgoing still starts at −320, the incoming one at +320 and the feet travel from X 630 to X 40. That puts the courier at **X 335**, already 15 px into the new room. At tick 8 the actor is behind the paired posts. Centering the actor on the seam for the whole slide would hide them until the end.

Each return is 11 px wide. Draw both on top of the running sprite, in the coordinate system of their own moving room. Keep the run phase on its own linear clock. The workshop advances fourteen pose intervals during the cut. Its camera eases, its feet keep running. The next ordinary step starts at the final pose.

## Freight lift

![A single platform carrying the courier between two aligned lift landings](shaft.gif)

The lab's lift uses a 360 px vertical span. The doors have different screen X positions. For each still, shift X by `actorScreenX − doorScreenX`. Both shafts now share one rail. Fill the newly exposed margins with a dark shaft wall, then draw the metal guides. The first lift frame uses the actual point where you pressed the button. The last one matches the destination's landing.

The halves of the lift open horizontally as the rider approaches. During the trip, the shaft begins 64 px above the higher sill and ends 6 px below the lower sill. Set its opacity to `min(1, 10*s, 10*(1-s))`. A platform rides under the courier while the crossbars move past. The exposed strips beside each room carry masonry and a riveted rim. They belong to the moving room, so they slide at the same speed.

## Set gate

![The courier steps into the gate. Steel leaves meet before the other room appears.](gate.gif)

In **Doors**, select either **Set gate** study. This plays an alternate cut on the lift landings so you can compare the framing. **Walk** retains the six normal connections. Use this technique for a change of district, costume or time of day.

1. Move the courier 11 px into the recess while shrinking the silhouette to 58% of full size.
2. Move a 320 px shutter in from each side. Use `min(1, 2.5 * min(s,1-s))` for the fraction closed. This leaves a short interval of complete coverage around the midpoint.
3. Swap to the new scene only during that interval. Reverse the motion from the new doorway. The previous and next frames at the swap must be visually identical.

## Play the return shaft

Select **Walk → Try the drop** to fall from the orchard to the works. The same hole is in the ceiling when you approach from a side door. **Shaft** lets you slow down the fall, step to each wall kick, and take control at any frame.

[Build a return shaft](shaft.md) shows how to cut the ground, draw two live room views and carry the courier's velocity back over the rim.

## Check the seams

| Symptom | First measurement | Fix |
| --- | --- | --- |
| Pop up or down at the end | Both `worldY − cameraY` values | Align the landing camera before capturing |
| Bright one-pixel line | Difference between both slide offsets | Derive both from one rounded displacement |
| Two people briefly visible | Contents of each still | Remove the actor and all overlays before capture |
| Player walks in front of a gate | Draw order of the post | Composite the near strip again after the actor |
| Character shoots away while entering | Launch direction, active pad and input history | Reserve ordinary door jumps at takeoff. Require a continuous hold aimed at the gap for a tether |
| Switch and NPC fight for Up | Horizontal interaction radii on the same landing | Reserve their footprints before placing either prompt |

In your own game, test both directions with a held input, repeat after a save and reload, and compare the last transition image with the first playable frame. [Rail.link and Rail.pose](../src/geometry.js) handle the coordinates. [Draw.capture and Draw.slide](../src/draw.js) handle the pictures. [Passage](../src/passage.js) paints the moving hardware. [The passage tests](../test/passage.test.js) check approach distance, both post crossings, lift alignment and the fully covered set change.
