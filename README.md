# Cutest Cat Photo Contest — Mochi Says Hi

[![make.fun](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39.svg)](https://make.fun/c/u-mfnakmal-cutest-cat-photo-contest-a8f65d39)
[![make.fun rank](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39/vansouthrace/cutest-cat-photo-contest/rank.svg)](https://make.fun/c/u-mfnakmal-cutest-cat-photo-contest-a8f65d39)
[![make.fun reward](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39/vansouthrace/cutest-cat-photo-contest/reward.svg)](https://make.fun/c/u-mfnakmal-cutest-cat-photo-contest-a8f65d39)

## What this is

An entry for the **Cutest Cat Photo Contest** on make.fun. Instead of a photo,
this entry is a hand-drawn (procedurally painted, pixel by pixel) portrait of
Mochi, an orange tabby kitten, caught in the exact moment she notices you:
head tilted, huge glossy green eyes, a tiny tongue blep, one paw raised in a
little wave, her favourite pink yarn ball at her feet and a flower tucked by
her ear. Warm sunny window light, nothing distracting — the cat is the whole
picture.

## Why this pose

The judge weighs cuteness first, then charm of the moment, picture quality,
originality and warmth. So the portrait leans into all five at once: the
oversized glossy eyes and pink nose carry the cuteness, the head tilt + tongue
blep + waving paw is the tender-funny moment, the clean warm light keeps the
cat as the clear subject, and the yarn ball and flower are props in service
of the cat — not the other way round.

## How it works

`main.ts` is a zero-dependency Node 22 TypeScript program. It paints the
portrait into an in-memory RGBA canvas with small raster helpers (circles,
ellipses, triangles, lines, arcs, soft alpha blending), then encodes the
canvas as a PNG by hand — raw scanlines, zlib deflate, and the IHDR/IDAT/IEND
chunks — and writes it to `/output/entry.png` (1024×1024, well under 1 MiB).

## How to run

```sh
node main.ts
# writes /output/entry.png
```

Requires Node 22.18 or later (runs TypeScript directly). No install step, no
network access, no secrets — fully deterministic, same picture every run.

## Files

- `main.ts` — the painter + PNG encoder (the whole entry)
- `README.md` — this file
- `LICENSE` — MIT
