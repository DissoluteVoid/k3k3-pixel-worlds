# K3K3 Pixel Worlds

**Build a room you can recognize on the way back.** This is a hands-on guide to the tiles, layered scenery and connected rooms in [K3K3 Reborn](https://k2-take-two-playtest.thinokapi6.chatgpt.site/). The playable example, **Last Light Line**, follows a courier on the last mail run before dark.

![The courier runs through Copper Works and passes behind the door into Moon Relay. Both floors stay at the same height.](docs/ride.gif)

**[Download the workshop](https://github.com/DissoluteVoid/k3k3-pixel-worlds/archive/refs/heads/main.zip)** · [Give this to an AI](AGENTS.md) · [Build a tileset](docs/tiles.md) · [Paint depth](docs/layers.md) · [Connect rooms](docs/doors.md)

Unzip the folder and open **`index.html`** in a browser. Everything runs locally. You can also serve the folder from any static server. The game needs no install, account, package manager or network connection.

## Try a 3-minute experiment

![Windmill Orchard, the freight lift, the courier and the first parcel](docs/walk.png)

| In the workshop | What to try | What to look for |
| --- | --- | --- |
| **Walk** | Move with ← → and jump with Space. Run into an arrow door. Walk up to a lift and press ↑ or ↓. Touch controls are below the scene. | Deliver the route in either direction. The envelope in each room is optional. |
| **Tiles** | Set width to 175, toggle cuts, then try your own 96 × 96 PNG. | The last repeating strip is only one pixel wide. The right corner still reads correctly. |
| **Layers** | Isolate the sky, skyline, trestle and ground. Pan 200 pixels. | The sky moves 13 pixels, the skyline 39, the trestle 96. Watch the silhouette between them. |
| **Doors** | Pick Copper Works → Moon Relay. Scrub slowly with guides on. | One floor is at world Y 204, the other at 316. Both touch the courier at screen Y 316. |

## Start with a single sheet

![A source atlas next to a wall with the cropped regions outlined](docs/cuts.png)

Each kit contains a painted 3 × 3 sheet and three horizontally repeating scenery plates. Save one to paint over it. You can use these original samples in your own projects under the [MIT license](LICENSE).

| Stop | Terrain | Far | Middle | Near | Memory cue |
| --- | --- | --- | --- | --- | --- |
| Windmill Orchard | [96 px](art/orchard-96.png) | [Sky](art/orchard-sky.png) | [City](art/orchard-skyline.png) | [Rails](art/orchard-trestle.png) | Spinning sails and a low parcel platform |
| Copper Works | [96 px](art/kiln-96.png) | [Sky](art/kiln-sky.png) | [City](art/kiln-skyline.png) | [Rails](art/kiln-trestle.png) | Three smokestacks and a climb |
| Moon Relay | [96 px](art/dome-96.png) | [Sky](art/dome-sky.png) | [City](art/dome-skyline.png) | [Rails](art/dome-trestle.png) | A listening dish above the high point |

The PNGs are ready-to-use exports. The demo generates its art from [paint.js](src/paint.js), so it can run from disk. The artist's guide explains [how to use a painted sheet permanently](docs/tiles.md#keep-a-painted-sheet). The moving landmarks are a separate draw pass.

## Ask an AI to build a new world

Paste the following into a coding agent with access to this repository. If your assistant cannot open links, attach the unzipped files or paste [AGENTS.md](AGENTS.md) and the three guides.

> Read AGENTS.md, the three guides in docs, and the playable example. Build a new three-room district called **The Salt Elevator** in this workshop. Make the first stop a sunken salt yard, the second a climb through the refinery and the third a moonlit loading bay. Give each a different skyline silhouette, a route I can recognize in reverse, and a supported floor. Keep the native pixel grid, show me every layer, and test all doors both ways. Make new art and dialogue. Run the tests and tell me what you actually played.

For a more specific brief, copy the [room worksheet](docs/blueprint.md). A designer can use the same worksheet without an AI.

## How the pieces fit

| Source | Responsibility |
| --- | --- |
| [world.js](src/world.js) | Editable room records, heights, links, seeds and colors |
| [geometry.js](src/geometry.js) | Atlas sampling, movement, camera and transition arithmetic |
| [paint.js](src/paint.js) | Pixel brushes, sheet generator, repeatable scenery and moving landmarks |
| [draw.js](src/draw.js) | Draw order, courier, door depth, snapshots and foreground posts |
| [lab.js](src/lab.js) | Controls, inspector, frame stepping and local PNG import |
| [world.test.js](test/world.test.js) | Reachability, coverage, both directions of every edge and frame-level alignment |

With a recent Node.js installation, run `node --test` from this folder. The browser demo works without Node. The guides identify which measurements come from K3K3 and which choices belong to this teaching example.

## Scope

The [MIT license](LICENSE) covers the guide, code and original art in **this repository**. K3K3 Reborn, its characters, manga, music, sound banks and production files remain separate. The example has its own characters and scenery. It teaches the rendering and room design techniques independently of the full game.
