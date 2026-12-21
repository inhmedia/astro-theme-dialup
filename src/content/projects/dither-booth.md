---
title: Dither Booth
description: A small web toy that turns any photo into a four-color dithered print in the browser.
year: 2026
image: ../../assets/projects/dither-booth.png
imageAlt: Pixel drawing of a sphere shaded with dithered red, yellow and white dots, above a dark floor.
pixelArt: true
tags: [web toy, canvas]
---

Dither Booth takes a photo and redraws it with four colors. It uses ordered dithering, the method old games and printers used to imitate shades they couldn’t show.

You pick the palette, drag a slider to choose how coarse the dots are, and save the result as a PNG. The photo never leaves your computer, because everything happens in a canvas on the page.

## Why I made it

I wanted my project thumbnails to look like the screens on the old computers I fix, and doing it by hand in a paint program was tedious. Dither Booth is one HTML file with about two hundred lines of script. [A journal post](/journal/building-a-dither-toy/) explains the dithering code.
