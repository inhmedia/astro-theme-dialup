---
title: Finding the short in a dead 486
description: How I traced the fault in a dead motherboard to one shorted capacitor, using a bench supply and a current limit.
pubDate: 2026-11-21
tags: [restoration, debugging]
---

The third tower from the [school clear-out](/projects/three-towers-one-486/) had a good power supply, but the fan didn’t move and the board didn’t beep. When the power supply is fine and the board does nothing, the usual cause is a short that drags a rail down.

## Checking the rails

First I measured resistance from each supply rail to ground with the board unplugged. A healthy board shows some resistance on every rail. A rail that reads close to zero is shorted.

| Rail | What I expected | What I measured |
| --- | --- | --- |
| +5 V | Some resistance | Near zero |
| +12 V | Some resistance | Some resistance |
| −5 V | Some resistance | Some resistance |
| −12 V | Some resistance | Some resistance |

The short was on the 5 V rail, which feeds almost everything on the board.

## Finding the part

Next I pushed a small, safe current into the shorted rail to see what got warm. I set my [bench supply](/projects/bench-supply/) to a low voltage with a tight current limit, clipped it to the 5 V rail, and ran a fingertip slowly over the board.

After a minute, one small tantalum capacitor near the keyboard controller was warm, and nothing around it was. Tantalum capacitors are known for failing short. I lifted one leg, and the rail measured normal.

## The fix

I soldered in a new capacitor of the same value and voltage. The board beeped on the next power-up. The next job was the battery, which had leaked across one corner of the board.

Always set a current limit for this test. Without one, the supply can deliver enough current to cook the board.
