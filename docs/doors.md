# Join rooms at the player's feet

[Workshop](../README.md) · [Tiles](tiles.md) · [Layers](layers.md)

![The two snapshots meet at a shutter. The same line crosses both floors.](threshold.png)

In **Doors**, select Copper Works → Moon Relay. Move the slider to the first frame. Follow the foot line through the middle and the last frame. The avatar passes behind a strip of the gate, then comes back into view. Both rooms use their actual landing coordinates.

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
- In this example a character walks to 24 px from the edge before the slide begins. An arrival is inset on the opposite side. Continued walking enters the room without instantly returning.

## The slide in five operations

1. Prepare the destination and compute both endpoint cameras. Keep the current room authoritative until the transition finishes.
2. Capture one actor-free, HUD-free 640 × 360 still per endpoint. Hold simulation time, scenery, enemies and pickups steady. Save both foot positions in **screen pixels**.
3. Advance a single normalized clock. K3K3 uses 23 ticks for a side door and 27 for its standard vertical transition. At 60 Hz those occupy about 0.38 and 0.45 seconds. Use both endpoints, including the final displayed pose.
4. Draw both stills, then one moving actor, then both moving foreground posts. Keep HUD elements anchored to the display.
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

At frame 11 the easing value is exactly 0.5. Going east, the outgoing still starts at −320, the incoming one at +320 and the feet are at X 320. A single rounded shift keeps the distance exactly 640. A sprite drawn inside either captured image would produce a ghost.

## Vertical links and falls

The lab's lift uses a 360 px vertical span. The doors have different screen X positions. For each still, shift X by `actorScreenX − doorScreenX`. Both shafts now share one rail. Fill the newly exposed margins with a dark shaft wall, then draw the metal guides. The first lift frame uses the actual point where you pressed the button. The last one matches the destination's landing.

**Extending the idea to K3K3-style falls.** The workshop demonstrates walkways and lifts. For a returnable pit, store one permanent mouth on the upper bank and one permanent receiving shaft below. Resolve the fall as an edge with its own landing and side, independent of the last checkpoint. Carry downward speed through the opening, keep the arrival clear of blocks, and check that the next floor catches the player. On the climb back, validate the width between the rails against the upper hole and the character's body. Keep that geometry on a first visit from below. A difficult return can spend wall-jump stamina without deleting the route.

## Check the seams

| Symptom | First measurement | Fix |
| --- | --- | --- |
| Pop up or down at the end | Both `worldY − cameraY` values | Align the landing camera before capturing |
| Bright one-pixel line | Difference between both slide offsets | Derive both from one rounded displacement |
| Two people briefly visible | Contents of each still | Remove the actor and all overlays before capture |
| Player walks in front of a gate | Draw order of the post | Composite the near strip again after the actor |
| Character shoots away while entering | Launch direction, active pad and input history | Reserve ordinary door jumps at takeoff. Require a continuous hold aimed at the gap for a tether |
| Switch and NPC fight for Up | Horizontal interaction radii on the same landing | Reserve their footprints before placing either prompt |

In your own game, test both directions with a held input, repeat after a save and reload, and compare the last transition image with the first playable frame. [Rail.link and Rail.pose](../src/geometry.js) handle the coordinates. [Draw.capture and Draw.slide](../src/draw.js) handle the pictures.
