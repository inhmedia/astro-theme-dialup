---
title: Ordered dithering in Dither Booth
description: How Dither Booth imitates shades with only four colors, using a 4x4 threshold matrix and a canvas.
pubDate: 2026-03-08
tags: [web toy, code]
---

[Dither Booth](/projects/dither-booth/) turns a photo into a four-color print. The dithering takes fewer than twenty lines of code.

## How ordered dithering works

With only four colors, most pixels in a photo fall between two of them. Rounding every pixel to the nearest color gives flat blotches. Ordered dithering uses a small grid of thresholds to round each pixel up or down depending on its position. Over an area, the mix of the two colors reads as the shade in between.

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

The rest of the script draws the photo to a canvas, reads the pixels with `getImageData`, converts each one to a brightness, runs it through `ditherPixel` and writes the palette color back.

## What I’d change

Brightness alone ignores color, so reds and greens of the same brightness come out identical. A version that dithers each channel would fix that but add more speckle.
