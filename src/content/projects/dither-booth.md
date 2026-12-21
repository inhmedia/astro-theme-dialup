---
title: Dither Booth
description: A small web toy that turns any photo into a four-color dithered print, entirely in the browser.
year: 2026
image: ../../assets/projects/dither-booth.png
imageAlt: Pixel drawing of a sphere shaded with dithered red, yellow and white dots, above a dark floor.
pixelArt: true
tags: [web toy, canvas]
---

Dither Booth takes a photo and redraws it with four colors, using the same ordered dithering trick old games and printers used to fake shades they couldn’t show.

You pick the palette, drag a slider to choose how coarse the dots are, and save the result as a PNG. The photo never leaves your computer: everything happens in a canvas on the page.

## Why I made it

I wanted my project thumbnails to look like the screens these machines actually had. Doing it by hand in a paint program got old after the second one. The whole thing is one HTML file and about two hundred lines of script, and [the journal post](/journal/building-a-dither-toy/) walks through the interesting part.
