---
title: Finding the short in a dead 486
description: How I tracked a dead motherboard down to one shorted capacitor, using a bench supply, a current limit and a fingertip.
pubDate: 2026-11-21
tags: [restoration, debugging]
---

The third tower in the [school pile](/projects/three-towers-one-486/) had a good power supply and a board that did nothing at all. No fan twitch, no beep. When a power supply is fine and the board is silent, the usual suspect is a short somewhere that drags a rail down.

## Checking the rails

First I measured resistance from each supply rail to ground with the board unplugged. A healthy board shows some resistance on every rail. A rail that reads close to zero is shorted.

| Rail | What I expected | What I measured |
| --- | --- | --- |
| +5 V | Some resistance | Near zero |
| +12 V | Some resistance | Fine |
| −5 V | Some resistance | Fine |
| −12 V | Some resistance | Fine |

So: the 5 V rail, which feeds almost everything on the board. That narrows it to a few hundred parts.

## Letting the part tell me

The trick is to push a small, safe current into the shorted rail and see what gets warm. I set my [bench supply](/projects/bench-supply/) to a low voltage with a tight current limit, clipped it to the 5 V rail, and ran a fingertip slowly over the board.

After a minute, one small tantalum capacitor near the keyboard controller was warm when nothing around it was. Tantalum capacitors are known for failing short. I lifted one leg, and the rail measured normal.

## The fix

A new capacitor of the same value and voltage went in, the right way round. The board beeped on the next power-up. Then it complained about the missing battery, which was the next job.

None of this needs expensive tools. It needs a current limit, so the fault heats up instead of the supply delivering enough current to cook the board.
