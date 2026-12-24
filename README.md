# K3K3 Pixel Worlds

**Build a room you can recognize on the way back.** This is a hands-on guide to the tiles, layered scenery and connected rooms in [K3K3 Reborn](https://k2-take-two-playtest.thinokapi6.chatgpt.site/). The playable example, **Last Light Line**, follows a courier on the last mail run before dark.

![Rain hits the freight lift as the windmill turns and a train rolls along the viaduct.](docs/rain.gif)

**[Download the workshop](https://github.com/DissoluteVoid/k3k3-pixel-worlds/archive/refs/heads/main.zip)** · [Give this to an AI](AGENTS.md) · [Build a tileset](docs/tiles.md) · [Paint depth](docs/layers.md) · [Make it rain](docs/weather.md) · [Reflect the street](docs/reflections.md) · [Connect rooms](docs/doors.md) · [Fall and climb back](docs/shaft.md)

Unzip the folder and open **`index.html`** in a browser. Everything runs locally. You can also serve the folder from any static server. The game needs no install, account, package manager or network connection.

## Watch a landing in five passes

![The courier races past the lift and splashes down twice. The reflected image breaks into small bands at each landing.](docs/reflections.gif)

Open **Reflections**. Switch from **Pavement** to **Mirror** and look for the upside-down hat. Try **Waves**, **Glints** and **Full effect** on that same frame. Press **Play** to see the lift lights pass underfoot. **Next landing** stops two ticks into a splash.

The [wet pavement guide](docs/reflections.md) walks through the complete effect, from clipping the floor at an open shaft to the 105 ms kick that breaks up a reflection when you land.

## Fall through the floor and wall-jump back

![The courier falls into Copper Works and climbs back through the same opening in Windmill Orchard.](docs/return.gif)

**Walk → Try the drop** starts beside the opening. Walk right and fall. Release the direction button. Tap **Space** on the striped pad, then tap it once each time a wall lights up. Four alternating kicks get you back to the orchard. Jumping across the gap keeps you on the original route.

**Shaft → Next jump → Play from here** pauses just before a real input. Make the jump yourself. Try starting below without falling first. The [shaft lesson](docs/shaft.md) walks through one shared opening, two room coordinates, the camera move, grip and recovery.

## Try a 3-minute experiment

![From left to right, a repeating sheet, room-specific details and the wet surface pass](docs/compare.png)

Start with **Rain**. Look at the spray from the courier's boots and the splashes along the top of the lift. Pause with **Freeze scenery** and switch off **Wet surfaces**. Switch off **Room details** to see which marks live on the tile itself. Try **Golden rain** for the occasional K3K3 gag.

| In the workshop | What to try | What to look for |
| --- | --- | --- |
| **Walk** | Move with ← → and jump with Space. Run into an arrow door. Walk up to a lift and press ↑ or ↓. Touch controls are below the scene. | Deliver the route in either direction. The envelope in each room is optional. |
| **Reflections** | Scrub a jump, compare passes, toggle 2× detail or Golden rain. | Save any pass as a PNG. Watch the courier leave rings behind while the camera moves. |
| **Weather** | Choose a room in Layers. Switch between rain, golden rain, heat, meteors and clear skies. | Save the scene or export a transparent sheet of props at the current animation pose. |
| **Shaft** | Scrub the fall, full return, missed kick or running jump. Use Next jump to stop before a press. | Play from here preserves the position, velocity and grip in the selected frame. |
| **Tiles** | Set width to 175, toggle cuts, then try your own 96 × 96 PNG. | The last repeating strip is only one pixel wide. The right corner still reads correctly. |
| **Layers** | Isolate the sky, skyline, trestle and ground. Pan 200 pixels. | The sky moves 13 pixels, the skyline 39, the trestle 96. Watch the silhouette between them. |
| **Doors** | Replay the Copper Works → Moon Relay side door. Try ¼ speed and Guides. Compare Lift with Set gate. | One floor is at world Y 204, the other at 316. Both touch the courier at screen Y 316. |

## Three rooms with different rules for detail

**[Windmill Orchard](docs/orchard.png)** has fluted terracotta, a cast citrus wheel, palms, rain on the awning and a passing train.

**Copper Works** has heat distortion behind the walkable edges, stacks of different heights, glowing vents and steam.

![Chimneys at sunset with hot pipework and rising embers](docs/kiln.png)

**Moon Relay** has a moving receiver, short radio pulses, a meteor shower and constellations set into the stone.

![The dish searches above the ridge and the lowest piers carry different star charts](docs/dome.png)

**[Watch the doors.](docs/doors.md)** Follow the shutter up, then watch the courier pass behind the foreground posts. The next landing is 112 pixels lower in world coordinates. The feet stay level throughout the cut.

**Doors** replays all six playable connections at normal speed or quarter speed. Two extra [set gate studies](docs/doors.md#set-gate) show how to switch scenes while a pair of full-height metal leaves hides the view.

![The courier runs through Copper Works and passes behind the door into Moon Relay. Both floors stay at the same height.](docs/ride.gif)

## Start with a single sheet

![A source atlas next to a wall with the cropped regions outlined](docs/cuts.png)

Each kit contains a painted 3 × 3 sheet plus three horizontally repeating scenery plates and a transparent prop sheet. Save one to paint over it. You can use these original samples in your own projects under the [MIT license](LICENSE).

| Stop | Terrain | Far | Middle | Near | Props | Memory cue |
| --- | --- | --- | --- | --- | --- | --- |
| Windmill Orchard | [96 px](art/orchard-96.png) | [Sky](art/orchard-sky.png) | [City](art/orchard-skyline.png) | [Rails](art/orchard-trestle.png) | [Props](art/orchard-props.png) | Spinning sails and a low parcel platform |
| Copper Works | [96 px](art/kiln-96.png) | [Sky](art/kiln-sky.png) | [City](art/kiln-skyline.png) | [Rails](art/kiln-trestle.png) | [Props](art/kiln-props.png) | Three smokestacks and a climb |
| Moon Relay | [96 px](art/dome-96.png) | [Sky](art/dome-sky.png) | [City](art/dome-skyline.png) | [Rails](art/dome-trestle.png) | [Props](art/dome-props.png) | A listening dish above the high point |

The PNGs are ready-to-use exports. The demo draws them with [pixel brushes](src/paint.js) and [room-specific materials](src/masonry.js), so it can run from disk. The artist's guide explains [how to use a painted sheet permanently](docs/tiles.md#keep-a-painted-sheet). See the [prop sheet coordinates](docs/tiles.md#export-the-props) to use the moving landmarks in your own engine.

## Ask an AI to build a new world

Paste the following into a coding agent with access to this repository. If your assistant cannot open links, attach the unzipped files or paste [AGENTS.md](AGENTS.md) and the linked guides.

> Read AGENTS.md, the tiles, layers, weather, reflections, doors and shaft guides in docs, and the playable example. Build a new three-room district called **The Salt Elevator** in this workshop. Make the first stop a sunken salt yard, the second a climb through the refinery and the third a moonlit loading bay. Give each a different skyline silhouette, a route I can recognize in reverse, and a supported floor. Include one permanent drop with a wall-jump return and an ordinary route across the opening. Give every stop one baked material motif, one larger inlay, a moving landmark and a weather effect that touches the level. For a rain scene, mirror the live character and lights, line up the splashes and keep open shafts free of water. Show the dry base and the finished result from the same camera. Keep the native pixel grid, show me every layer, and test all doors both ways. Make new art and dialogue. Run the tests and tell me what you actually played.

For a more specific brief, copy the [room worksheet](docs/blueprint.md). A designer can use the same worksheet without an AI.

## How the pieces fit

| Source | Responsibility |
| --- | --- |
| [world.js](src/world.js) | Editable room records, heights, links, seeds and colors |
| [geometry.js](src/geometry.js) | Atlas sampling, movement, camera and transition arithmetic |
| [paint.js](src/paint.js) | Pixel brushes, polygon rasterizer and cached lamp halos |
| [masonry.js](src/masonry.js) | Three atlas painters, inlays and lighting on the wall |
| [distance.js](src/distance.js) | Repeatable sky, skyline and near strips |
| [motion.js](src/motion.js) | Sails, smoke, signal, train and local props |
| [weather.js](src/weather.js) | Rain paths, roof hits, heat, sparks and stars |
| [reflections.js](src/reflections.js) | Wet spans, scene sampling, distortion, glints, foot spray and rings |
| [reflections.test.js](test/reflections.test.js) | Check mirror coverage, dry gaps, movement and landing times |
| [weather.test.js](test/weather.test.js) | Test rain against every column of every room |
| [passage.js](src/passage.js) | Shutters, depth, foreground masks, aligned lift walls and set changes |
| [passage.test.js](test/passage.test.js) | Trigger distances, both doorposts, stride, lift alignment and hidden swaps |
| [chute.js](src/chute.js) | Cut the opening, transfer the fall, resolve wall kicks and record input examples |
| [shaft-art.js](src/shaft-art.js) | Project the two rooms, draw the rails and signal a kick |
| [chute.test.js](test/chute.test.js) | Takeoff range, return from below, head clearance, camera and takeover tests |
| [draw.js](src/draw.js) | Draw order, courier, door depth, snapshots and foreground posts |
| [lab.js](src/lab.js) | Controls, inspector, frame stepping and local PNG import |
| [world.test.js](test/world.test.js) | Reachability, coverage, both directions of every edge and frame-level alignment |

With a recent Node.js installation, run `node --test` from this folder. The browser demo works without Node. The guides identify which measurements come from K3K3 and which choices belong to this teaching example.

## Scope

The [MIT license](LICENSE) covers the guide, code and original art in **this repository**. K3K3 Reborn, its characters, manga, music, sound banks and production files remain separate. The example has its own characters and scenery. It teaches the rendering and room design techniques independently of the full game.
