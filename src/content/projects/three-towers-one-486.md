---
title: Three dead towers, one working 486
description: Three towers from a school clear-out, none of which booted. Parts from all three made one good 486.
year: 2026
image: ../../assets/projects/three-towers-one-486.png
imageAlt: Pixel drawing of a beige tower computer with a red “66” display, between two grey towers on a wooden bench.
pixelArt: true
tags: [restoration, pc]
order: 1
---

A school was clearing out a storeroom, and three towers came home with me in the back of a hatchback. None of them booted. Each one was dead for a different reason, which is the best kind of pile to get.

## What was wrong

- **The first** had a power supply that clicked and gave up. The board itself was fine.
- **The second** powered on but showed nothing. A cracked trace near the video card slot, probably from being dropped.
- **The third** had a good power supply, but its board was silent: a short on the 5 V rail, and a battery that had leaked across one corner.

The third board was the real job. The short turned out to be one failed capacitor; I wrote up [how I found the short](/journal/finding-the-short/) in the journal. Then I cut the battery out, cleaned the corrosion back to bare copper, and bridged two eaten traces with fine wire.

## What came out of it

One tower: the best of the three cases, the repaired third board, the third power supply, and every working drive I could find between them. It runs the operating system it shipped with, and the turbo display still says 66, which was always a fib.

The two donor cases went to a friend who builds arcade cabinets. Nothing went in the skip.
