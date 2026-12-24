# Instructions for an AI building a pixel world

Use this repository as a working example of the techniques behind K3K3 Reborn. Make a new setting with its own silhouettes, characters and props. The code runs locally. No game download, external art, account or private assets are required.

## Read in this order

1. [README.md](README.md) gives the playable experiment. [world.js](src/world.js) gives the complete input data for three rooms.
2. Read [tiles](docs/tiles.md), [layers](docs/layers.md), [weather](docs/weather.md), [doors](docs/doors.md) and [return shafts](docs/shaft.md). Keep each guide's distinction between K3K3 measurements and the example implementation.
3. Copy the [district worksheet](docs/blueprint.md). Fill it in with a concrete route, then implement the route. For an ambiguous creative choice, pick a coherent option and state the assumption.
4. Read [geometry.js](src/geometry.js) before changing collision or transitions. Read the [brushes](src/paint.js), [materials](src/masonry.js), [plates](src/distance.js), [motion](src/motion.js), [weather](src/weather.js) and [draw order](src/draw.js) before changing the art. Keep [lab.js](src/lab.js) independent of individual room names.
5. If the user already has a game, use its engine, art scale, familiar controls and save format. Port the measurements and invariants to that engine. The browser files are a reference implementation.

## Build in playable passes

**First pass, silhouette and route.** Give each room a navigation job, a landmark, a profile and a change of rhythm. Start with three rooms. Teach a move on a safe landing, ask for it in a different geometry, then let it reveal a shortcut. Draw the route in plain text. Test a round trip in gray boxes before decorating it. Keep older save IDs stable.

**Second pass, material.** Pick five values from deep ink to a warm light. Use the [96 × 96 template](art/orchard-96.png) and sketch one distinctive motif across each region. Keep the lip continuous and paint a structural reason for every raised surface. Reuse the same geometry for rendering and collision. Test widths 15, 46, 47, 173 and 175. Clip each repeat at its boundary.

**Third pass, distance.** Paint a quiet far band, grouped middle silhouettes and an interrupted nearer band. Use a stable seed per room. Start X rates at 0.065, 0.195 and 0.48, then tune after watching the hero run. Place the signature shape between the middle and nearer planes. Give it one motion. Avoid decorative rails whose contrast rivals the walkable edge.

**Fourth pass, weather and light.** Use each room's geography. Draw one large local motif after assembling the repeat. Give the weather a real effect on a surface or actor. Rain hits the highest roof on its slanted path and throws a boot splash. Heat bends distant rows before terrain is drawn. Give a moving light a physical emitter. Cache static art, seed variation by room and drive motion from one clock. Attach a bare, dressed and weathered view from the same camera. Verify that collision stays readable in all three.

**Fifth pass, contact.** Project both sides of every horizontal doorway onto a common foot row. Render clean endpoint snapshots, move both with one displacement, draw one actor and mask the actor with the front jambs. Keep each doorway independently usable on return. For a shaft or an L-shaped room, connect the real openings by height. A lift is a deliberate shortcut.

**Sixth pass, readability.** Reserve doors, landings and traversal cues before placing visitors or prizes. Give a breakable its own mount. On the same landing, keep center distance greater than the sum of two input radii. Also check art bounds, labels, foreground masks and the player silhouette. Keep highlights scarce and rewards reachable with ordinary inputs.

## Contracts in this lab

- Native surface 640 × 360. Terrain and sprite texels share one grid. Sample with smoothing off. Keep simulation precision until drawing.
- The player moves 4 px per tick, jumps at 450 px/s and falls under 1100 px/s². Unassisted rise is about 88 px in this discrete motor. Start with 40–56 px steps. Test with normal play before increasing the demand.
- Each room is wider than 640. Source decks span the room contiguously. [Chute](src/chute.js) cuts a single opening using the shared record in world.js. Use Rail.solids for support, drawing, props and rain. Keep both room IDs and the shaft record synchronized. Check full-body clearance, side entry from below, missing a kick and jumping straight across. Test new collision types before using them.
- Keep the first and last landing clear. Use the 10 px departure trigger, the 40 px arrival and the 26 px door center. Open the rolling blind on approach. Keep each foreground return in front of the single running actor throughout the cut. Use a matching edge ID in both directions. Lift directions must be opposite.
- A room's saved state and random seed own its persistent appearance. Only moving props and actor effects need to change per tick. Cache layers and generate stills at a crossing.
- Design for movement plus one action. A hold power should require a deliberate launch near its cue. A normal hop toward a door must stay a normal hop.
- Do not copy the production game, story, character sprites, manga or audio. The MIT scope is the workshop material in this repository.

## Wet pavement

Read [the reflection guide](docs/reflections.md) and [the renderer](src/reflections.js) before adding a wet material. Build receivers from visible solids and remove gaps. Draw the actor and door posts before capturing a single native-resolution source. Sample 70 rows above each rim. Keep the two-pixel edge clear. Drive the spray and wake from real movement and the rain rings from the same falling drops. Keep the effect out of collision and the HUD.

Compare Pavement, Mirror, Waves, Glints and Full effect at the same landing in Reflections. Check that the hat appears farther from the rim than the shoes. Try a wet-to-dry door and a drop through the shaft with wet surfaces on and off. Keep the inspector and live scene on one renderer.

## Definition of done

Run `node --test`. If you change the motor or platform data, keep the traversal test meaningful. A new mechanic should get a new input sequence that solves it in both directions. Never remove an assertion to make a broken route pass.

Open `index.html`. Test a full loop and its reverse, collect all letters, try a bad PNG and a good one, switch layers and scrub every door at normal and quarter speed. Compare the first and last frames with the corresponding live poses. For a set change, prove the room swap is fully covered. Inspect all weather presets, compare wet surfaces on and off, freeze the clock and export a transparent prop sheet. Scrub the Shaft view and take over before a kick. Make the climb work on a first visit from below. Check phone width and a large display. For a port, use the engine's equivalent controls, tests and captures.

Report the route, controls, one memorable cue per room, test results, and any things you could not verify. Include a full-speed capture and the middle frame of the most difficult transition when the environment supports capture. Do not claim a device was tested if its input was simulated.
