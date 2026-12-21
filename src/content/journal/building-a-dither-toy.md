---
title: Building a dither toy in an evening
description: How Dither Booth fakes shades with four colors, using a 4x4 threshold matrix and a canvas.
pubDate: 2026-03-08
tags: [web toy, code]
---

[Dither Booth](/projects/dither-booth/) turns a photo into a four-color print. The interesting part is about twenty lines long.

## The idea

With only four colors, most pixels in a photo fall between two of them. Rounding every pixel to the nearest color gives flat blotches. Ordered dithering rounds up or down depending on the pixel’s position, using a small grid of thresholds. Over an area, the mix of the two colors reads as the shade in between.

## The code

The threshold grid is a 4×4 Bayer matrix. Each pixel looks up its threshold by position, then picks the lighter or darker of its two neighboring colors:

```js
const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function ditherPixel(value, x, y, levels) {
  // value is 0–1; levels is the number of colors minus one
  const scaled = value * levels;
  const base = Math.floor(scaled);
  const threshold = (bayer[y % 4][x % 4] + 0.5) / 16;
  return Math.min(levels, base + (scaled - base > threshold ? 1 : 0));
}
```

The rest is plumbing: draw the photo to a canvas, read the pixels with `getImageData`, convert each one to a brightness, run it through `ditherPixel`, and write the palette color back.

## What I’d change

Brightness alone ignores color, so reds and greens of the same brightness come out identical. A version that dithers each channel would fix it, at the cost of more speckle. For now the four-color look is the point, and I’ve stopped fiddling.
