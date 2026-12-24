# Paint depth without losing the route

[Workshop](../README.md) · [Tiles](tiles.md) · [Doors](doors.md)

![The same crop with sky alone, with skyline and rotor, then with the trestle](depth.png)

The same patch of sky appears three times here. First place the mountains. Then add rooftops and a windmill that breaks the skyline. Bring in the closer wires last. If you squint, the windmill should still have a readable silhouette.

## The K3K3 camera recipe

These are the travel multipliers from K3K3 Reborn's main room renderer. The stage lighting and waterfront have extra passes. Vertical parallax matters in climbing rooms. A level corridor usually has no camera Y travel at all.

| Plane | X rate | Y rate | Leftward travel for a 200 px pan | Main job |
| --- | ---: | ---: | ---: | --- |
| Far | 0.065 | 0.025 | 13 px | Sky bands, distant horizon, sun or moon |
| Middle | 0.195 | 0.049 | 39 px | Blocks of rooftops and small windows |
| Near | 0.48 | 0.09 | 96 px | Bridge ribs, wires, silhouettes |
| Gameplay | 1 | 1 | 200 px | Collision faces, platforms, actors, props |
| HUD | 0 | 0 | 0 px | Stable counters and prompts |

Most K3K3 rooms composite the first three at 1.0, 0.92 and 0.53 opacity. A darker set uses 1.0, 0.78 and 0.23. Last Light Line uses 1.0, 0.93 and 0.81. The example's landmark moves at 0.28 horizontally and 0.058 vertically. This gives it a place between the skyline and the rails.

## Paint a set from scratch

1. **Reserve headroom.** Draw a thumbnail with a character at foot Y 316, a doorway about 90 px tall and the highest reachable jump. Keep the strongest warm highlights for the walkable edge and the goal. Avoid bright window rows along the player's silhouette.
2. **Make the sky carry the palette.** Pick a zenith, upper haze, sunset and horizon. Use discrete 2–8 px steps. Cut a circular sun from horizontal runs. Let a few thin clouds cross the disc. A broad, quiet shape gives the smaller tiles scale.
3. **Construct middle distance in groups.** Paint three or four overlapping building widths. Use short runs of windows and a few broken rooflines. Group lights into clusters. Keep most windows dark. A uniform grid of lit windows will look like collectibles.
4. **Choose one thing worth remembering.** A windmill reads from the shape of its blades. Three chimneys read from their unequal heights. A dish reads from its concave silhouette. Give the landmark one motion, like a slow rotor, and leave a clear patch behind it.
5. **Build a foreground rhythm.** Set utility poles 160 px apart and bridge bays 80 px apart. Both periods divide 640. Hang a shallow wire between the poles and match its height and slope at the wrap. Use less contrast than the collision layer.
6. **Keep the room recognizable on return.** Save the seed and the chosen palette in the room record. Give the background its own random stream. A new enemy action or a weather roll must never move a building. Pause animation before comparing two visits.

## Sampling without seams

![A still from the lab showing the layers behind the walkable surface](layers.png)

Open **Layers**, choose **Isolate next layer** and drag the pan slider. The three exported plates in [art](../art/) are **640 × 424** including 32 px of vertical bleed on each side. The middle and near plates have transparent backgrounds. The separate animated landmark is drawn after the skyline. The PNGs store the plates before opacity and camera motion.

```js
// phase is a stable offset for this room and plane.
const raw = Math.round(-cameraX * rateX) - phase
const x = ((raw % 640) + 640) % 640
const y = -32 - Math.round(cameraY * rateY)
ctx.drawImage(strip, x - 640, y)
ctx.drawImage(strip, x, y)
```

Round once per layer. Reuse the same rounded offset for both copies. A seam appears if each piece is scaled or rounded independently. Every hill, wire and cloud that crosses an edge should reappear on the other edge. Try previewing three copies side by side before adding movement.

K3K3 offsets the view by the room address times 153 modulo 640, then multiplies that offset by the one-based layer number. The workshop bakes different scenery from each stable seed and sets the sample phase to zero. This keeps a hand-placed palm clear of the mill at the starting camera. Its vertical padding covers `ceil(112 × 0.09) = 11` px of maximum travel with room to spare. For a new 900 px climb, budget at least **81 px** in the direction the sample travels. Extend the drawing or follow a taller strip. A wrapping sky is rarely convincing.

## Make each room earn its look

| Room | Shape first | Distant motion | Edge material | Optional reward |
| --- | --- | --- | --- | --- |
| Orchard | Broad low shelf | Slow sails | Fluted terracotta | Letter on the first step |
| Works | Rising staircase | Drifting exhaust | Hot orange steel | Letter after the second jump |
| Relay | One high ridge | Moving dish against a full moon | Brass star charts | Letter above the crest |

To invent a fourth stop, change at least the skyline silhouette, platform profile and reward approach. A palette swap alone leaves the route hard to remember. If a background object looks like a playable platform, break its horizontal rim, reduce its contrast, or let the player see it moving behind the terrain.

## Keep the motion on its own plane

![Windmill Orchard in the rain](walk.png)

Open **Layers**, pick a room and slide the camera with **Freeze scenery** enabled. Pan the orchard 200 pixels. The mill moves 56 px. The rails and train both move 96 px. Release the freeze and the train gains its own travel of 67 px/s. Rounding its position only at draw time prevents a slow pan from accumulating errors.

In [motion.js](../src/motion.js) the mill projects the ends of every spar into pixel positions. The dish uses a shared rotation for its rim, receiver and outgoing signal. Smoke follows a stable sequence of expanding circles. Reuse these methods for your own shapes. In a busy room, give the player a quieter stretch of wall in front of the moving object.

[Add wet surfaces and atmospheric effects](weather.md) · [See the layer generator](../src/distance.js) · [Inspect the order of draws](../src/draw.js)
