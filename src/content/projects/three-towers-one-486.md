---
title: Building a 486 from three dead towers
description: I took home three towers from a school clear-out, and none of them booted. Parts from all three made one working 486.
year: 2026
image: ../../assets/projects/three-towers-one-486.png
imageAlt: Pixel drawing of a beige tower computer with a red “66” display, between two grey towers on a wooden bench.
pixelArt: true
tags: [restoration, pc]
order: 1
---

I took home three towers that a school was clearing out of a storeroom. None of them booted, and each one had a different fault.

## What was wrong

- The first had a power supply that clicked and gave up. Its board was fine.
- The second powered on but showed nothing. It had a cracked trace near the video card slot, probably from being dropped.
- The third had a good power supply, but its board did nothing. It had a short on the 5 V rail and a battery that had leaked across one corner.

The third board took the most work. The short was one failed capacitor, and the journal explains [how I found it](/journal/finding-the-short/). Then I cut the battery out, cleaned the corrosion back to bare copper, and bridged two eaten traces with fine wire.

## The finished 486

The finished machine has the best of the three cases, the repaired third board, the third power supply, and every working drive I could find in the three towers. It runs the operating system it shipped with.

The two donor cases went to a friend who builds arcade cabinets.
