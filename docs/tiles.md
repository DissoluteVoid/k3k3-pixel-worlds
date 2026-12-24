# Draw a tileset that survives odd sizes

[Workshop](../README.md) · [Layers](layers.md) · [Doors](doors.md)

![Source at 2× on the left and a 173 × 117 wall at 1× on the right](cuts.png)

Look at the bright two-pixel line. If that line jumps up or down at a seam, every jump onto the platform will look slightly wrong. Start by locking its height. One rectangle should define the collision top **and** the visible top.

## Make the sheet

Open [orchard-96.png](../art/orchard-96.png) in a pixel editor. Work at 96 × 96 with a 32 px grid, no spacing, no padding and a hard one-pixel brush. Zoom in to paint. Judge the result at 100%.

| Source cells | Left 0–31 | Center 32–63 | Right 64–95 |
| --- | --- | --- | --- |
| Top 0–31 | Start of sill | Repeatable walking edge | End of sill |
| Middle 32–63 | Left support | Repeating structural fill | Right support |
| Bottom 64–95 | Left foot | Foundation strip | Right foot |

1. **Find five values.** In Orchard they are outline `#241427`, recess `#55223b`, iron `#94404b`, warm rim `#d86b4e` and sunlit cap `#ffd578`. Paint a small block in grayscale first. The cap should be the first horizontal edge you see.
2. **Draw a single top course.** Use rows 0–1 for reflected light, 2–5 for the rim, 6 for a shadow line and 7–23 for an inset fascia. Carry the same horizon across all three cells. Put studs or vents inside a complete repeating 32 px motif.
3. **Give it weight.** Put outward-facing pillars, bolts and trim in the outer 23 px. Repeat the center's X brace or brick bond in two dimensions. Rest the wall on a darker 16 px footing. Keep any overhang outside the collision silhouette dull.
4. **Hide the repeat where it matters.** Add a pipe, number plate or repaired panel as a separate decal, anchored to a room coordinate. A crack that signals a secret should appear once. A crack stamped on every tile teaches the player to ignore it.
5. **Test the material.** In Tiles, import your PNG and try narrow, low and tall patches. Switch to Walk and inspect the collision overlay at a ledge. The same sheet has to look believable under a 48 px step and a tall retaining wall.

## The crop is the trick

The K3K3 terrain renderer uses a 96 px source and takes narrower cuts than the editor grid suggests. The workshop implements those measurements in [Rail.patches](../src/geometry.js).

| Piece | Source interval, end excluded | Destination |
| --- | --- | --- |
| Side ends | `[0,s)` and `[96-s,96)` | `s = min(23, floor(width/2))` on each side |
| Crown | `[0,c)` | `c = min(24,height)` at the top |
| Foot | `[96-b,96)` | `b = min(16,height-c)` at the bottom |
| Body | Start at 32 on the repeating axis | Copy up to 32 px, then repeat. Crop the last copy. |

Take the Cartesian product of the horizontal and vertical cuts. For **173 × 117**, the column widths are `23, 32, 32, 32, 31, 23`. Row heights are `24, 32, 32, 13, 16`. That is 30 blits. The 31 px column reads source X 32 through 62. The last 23 px come from X 73 through 95. Copy every patch with equal source and destination dimensions.

Small pieces are useful tests. At width 15 the sides take seven pixels each and one middle pixel remains. At height 10 only the first ten rows of the crown appear. Keep essential corner details inside the sampled strips. Leave the unsampled gutters free of unique information.

## Build from collision

The demo stores each terrace as `[left, right, walkY]`. The horizontal interval is half open. Width is `right − left` and the floor fill reaches a fixed world bottom of 360. A foreground support is solid whenever the player sees a continuous wall face. An open catwalk needs a thinner visual profile and separate collision if an actor can pass underneath it.

Render at 640 × 360. Snap the camera and final draw positions to whole pixels, retain subpixel velocities, disable texture smoothing, then enlarge the complete scene once. For console output, prefer integer viewport scaling with a letterbox. The lab uses responsive nearest-neighbor display so the canvas can also fit a phone. A fractional display scale can make alternating pixels look unequal.

## Add one detail that only fits this wall

![The same landing with the bare sheet, an inlay and wet lighting](compare.png)

Use **Room details** to separate two scales. At left the small motif repeats every 32 pixels. In the middle the cast citrus wheel sits at the midpoint of the whole face, between two bands of copper. At right the lighting changes when water hits it.

1. Pick the repeating rhythm. On the orchard fascia, six thin flutes flank a tapered keystone. On the works sheet, four diagonal grille slats carry a hot edge. On the relay fascia, the lit windows occur in pairs.
2. Assemble the entire wall with [Rail.patches](../src/geometry.js). Draw the frame even on a span too small to carry the emblem.
3. Measure usable space *after* the cap, foot and two ends. In this example, [Masonry.inlay](../src/masonry.js) skips large hardware on walls narrower than 84 px or shorter than 70 px. The higher relay pier gets the moon and two lower piers get different maps of stars. The pattern is seeded from the room and ledge position, so it stays still on return.
4. Add a local light source. A thin bright stroke above a dark inset looks like the lip catches the light. Restrict animated highlights to objects that emit light. Surface reflections come [after this pass](weather.md).
5. Drop a custom sheet into **Tiles**. This temporarily suppresses built-in wall motifs for that room. Toggle **Room details** to hide the plants or steam pipes too.

## Export the props

![A detached windmill above the downstage lift and two tunnel mouths](../art/orchard-props.png)

Open **Layers**, choose a district, let the landmark reach the pose you like and tick **Freeze scenery**. **Save props PNG** produces a transparent 320 × 384 sheet. These cells use a top-left origin, with width and height in native pixels.

| Cut | X | Y | Width | Height | Placement |
| --- | ---: | ---: | ---: | ---: | --- |
| Landmark | 0 | 0 | 320 | 256 | Place the pivot at local (160,107) and mask the base behind architecture. |
| Lift | 0 | 256 | 128 | 128 | Center X 64, feet at local Y 120 |
| Left gate | 128 | 256 | 96 | 128 | Put local X 15 on the left seam and Y 120 on the floor. |
| Right gate | 224 | 256 | 96 | 128 | Put local X 80 on the right seam and Y 120 on the floor. |

Each sheet includes all three door examples, even if that room uses only one. A sheet captures a single pose. For motion, use [Motion.landmark](../src/motion.js) or sample [Draw.props](../src/draw.js) at successive times. Keep the small foreground jamb separate to [cover the player during the cut](doors.md).

## Keep a painted sheet

**Try a 96 × 96 PNG** only changes the current room in memory. To bake a permanent replacement into your copy, put your sheet under `art/`, preload it, and replace the cached tile before the first frame. For example, replace the last `requestAnimationFrame(loop)` in [lab.js](../src/lab.js) with this startup code.

```js
async function start() {
  const replacement = new Image()
  replacement.src = 'art/my-orchard.png'
  await replacement.decode()
  if (replacement.naturalWidth !== 96 || replacement.naturalHeight !== 96) {
    throw new Error('Expected a 96 × 96 sheet')
  }
  Draw.assets(LINE.rooms[0]).custom = true
  Draw.assets(LINE.rooms[0]).tile = Paint.sheet(96,96,c => c.drawImage(replacement,0,0))
  requestAnimationFrame(loop)
}
start().catch(console.error)
```

Serve the folder over localhost when exporting canvas art loaded by URL. Some browsers restrict exports from local file URLs. The built-in file picker uses a local image bitmap and avoids that problem.

**Porting tip.** In Godot, draw each source region with `draw_texture_rect_region` and build collision from the deck records. In a tile editor, keep the 32 px grid for painting and export the room rectangles separately. A conventional stretched nine-patch will distort a clipped diagonal brace.
