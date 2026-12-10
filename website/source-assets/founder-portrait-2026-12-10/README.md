# Founder portrait: Saidah Namusoke, 10 December 2026

Supplied by the owner in chat on 10 December 2026 with the Pardus launch execution brief
(section 03, "Founder portrait update"). It replaces the 15 November 2026 portrait
(`../founder-portrait-2026-11-15/`, kept as history). It is a real photograph and must never be
regenerated, retouched or recreated.

- Master: `saidah-namusoke-original.webp`, 949 × 1280, RGB, exactly as supplied.
- SHA-256: `e9eb33b61ad4a7f93d82e5803b914621e2435496ffd969ba54a3b42fb6413749`

## Background removed

As the brief asks, the plain studio wall was removed with no other change to the face, eyes,
pose, clothing or proportions: no retouching, smoothing filter or generative fill. The wall is a
uniform pale lavender with strong contrast to her hair, skin and navy blazer, so the matte is an
offline colour key (numpy/scipy):

1. Pale, low-chroma, cool pixels connected to the image border form the wall.
2. A smooth wall colour field is estimated from them (normalised Gaussian, sigma 18 px).
3. Alpha comes from each pixel's colour distance to that field, only in a thin band around
   the silhouette; everything inside the silhouette is fully opaque.
4. Edge colours are decontaminated, F = (I − (1 − α)·B) / α, so no lavender halo shows on navy
   or ivory.

The frame is a 2:3 crop at native resolution (716 × 1074, from x 117 and y 206 of the master),
centred on her, matching the 2:3 frame of the previous portrait. Her face is not cropped. Nothing
was enlarged.

- Cut-out master: `saidah-namusoke-cutout.png`, 716 × 1074 RGBA.
- SHA-256: `24346db74669dc0e16bf0531c193e09cd2ba788261e49f36417e93c086ca107c`
- Web exports with alpha: `public/images/pardus-founder-saidah-namusoke-v2-cutout-716.webp` (native)
  and `-640.webp`. They have new names because `/images/` is served with a 30-day `max-age`.
  The previous `pardus-founder-saidah-namusoke-cutout-{640,853}.webp` exports were removed.
