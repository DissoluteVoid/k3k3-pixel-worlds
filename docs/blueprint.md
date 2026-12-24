# A district you can hand to an artist or an AI

[Workshop](../README.md) · [Agent instructions](../AGENTS.md)

Start with one sentence that makes the geography necessary. For example, **a courier has to catch a freight lift before the last load of salt leaves the hill.** The lift is visible on arrival. The player earns a shortcut back by learning the route out.

## Copy this brief

```text
District name and reason to cross it
Character size, camera size and movement vocabulary
Main action, safe first use, later twist and payoff
Graph with reciprocal exits and persistent changes

For each room
  Stable ID and previous / next connections
  What you see from the opposite direction
  Ground profile, landing heights and camera limits
  Any return shaft, its two local centers, clear width and grip budget
  Main route, optional reward and recovery route
  One landmark, one movement and one quiet area
  Five material colors and a repeatable surface motif
  A single large inlay and a surface too small to carry it
  Weather, the first roof it can touch and how the hero reacts
  One far shape, one middle cluster, one near rhythm
  Door, actor, breakable and reward reservations
  Input sequence that proves a first visit and a return

Show one screenshot per room and a midpoint transition.
Report every blocked path, unreadable cue or untested assumption.
```

## Worked route

```text
Salt yard ── at ground level ── Refinery ── high door ── Loading bay
    ↑                                                       ↓
    └────────────────── return freight lift ────────────────┘
```

| Stop | First reading | Return reading | Reward | Quiet space |
| --- | --- | --- | --- | --- |
| Yard | A mound teaches a short jump | The open cage marks home | Letter above the safe shelf | Bare stretch beside the lift |
| Refinery | Two risers and a low dip force a second takeoff | The long descent ends at a striped chute | Letter after the last climb | No moving machines behind the lip |
| Bay | A suspended hook points to the far loading edge | The same hook frames the exit | Letter atop the ridge | Dark wall behind the letter |

A repeating motif can connect the stops. Start with a salt diamond painted on a post. Put the same diamond on the refinery vents, then put it on the lift counterweight. Let the skyline shape change each time.

## A first playable edit

Replace the **middle record** in [world.js](../src/world.js) with the object below. Keep the comma between array entries. The stable ID keeps both existing neighbors linked. This first pass borrows the workshop chimney generator. Swap that silhouette for a salt hopper in `Motion.landmark` on the second pass.

```js
{
  id: 'kiln', name: 'Salt Refinery', seed: 92, landmark: 'stacks', weather: 'cinders',
  sky: ['#442343','#9e4654','#ee8865','#ffe2a2'],
  haze: ['#cb6960','#994158','#63243f','#36172d'],
  metal: ['#25182a','#4c2537','#98595c','#de9468','#fff3bc'],
  decks: [[0,370,316],[370,460,260],[460,604,300],[604,832,248],[832,1112,248]],
  stamp: [707,201], left:'orchard', right:'dome'
}
```

Leave the receiving pad at X 216. Ending the first deck at X 370 leaves room to jump onto the next step without triggering the [return shaft](shaft.md). The first step rises 56 px. After a 40 px descent, the second climb is 52 px. The west camera ends at Y 0. The east camera ends at Y −68. Try revisiting from Moon Relay. The letter is still approachable from both directions.

## Check space before adding events

A door with a 35 px use radius and a visitor with a 43 px talk radius need more than 78 px between centers. Budget for their artwork too. If a poster is 108 px wide and a gate is 92 px wide, even centers 98 px apart let the art overlap. Pick the larger bound and add breathing room.

```js
function fits(candidate, existing) {
  return existing.every(other => {
    const dx = Math.abs(candidate.x - other.x)
    const stacked = candidate.bottom + 4 <= other.top ||
                    other.bottom + 4 <= candidate.top
    const artClear = dx >= candidate.halfWidth + other.halfWidth + 10
    const inputClear = dx > candidate.radius + other.radius
    return stacked || (artClear && inputClear)
  })
}
```

Include labels in the art bounds. Reserve stable locations for both the locked and open states. If no candidate fits on this bank, move a secondary prop to the other bank or redesign the landing. Avoid moving the exit or silently dropping a required switch. Check these rules again after randomizing layouts and loading an old save.
