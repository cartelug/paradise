// Pardus Luxury Escapes — the 15 s cut of “Choose your view.” A pure function of time: window.seek(t) paints frame t.
// It reuses the 30 s film's scenes (../pardus-launch/scenes.js), each called with a time shift so its own beats line up
// with this film's grid, so every brand guardrail of the 30 s film holds here too (see ../pardus-launch/docs/style_guide.md).
import * as M from '../pardus-launch/lib/motion.js';
import { IMAGES, FONTS, setImages, grain, arcWipe, windowWipe, whip, sWindow, sZanzibar, sMaldives, sSeychelles, sDubai, sAfrica, sOffer, sEnd }
  from '../pardus-launch/scenes.js';

// a scene played at a shift: this film's beat u shows the 30 s film's beat u + d
const at = (fn, d) => (ctx, u) => fn(ctx, u + d);
// the hook runs 1.3125x faster here, so the push through the glass lands on the drop (b4)
const K = 5.25 / 4;
const hook = (ctx, u) => sWindow(ctx, u < 4 ? u * K : u + 1.25);
const zanzibar = at(sZanzibar, 3.6), maldives = at(sMaldives, 4), seychelles = at(sSeychelles, 6);
const dubai = at(sDubai, 8), africa = at(sAfrica, 10), offer = at(sOffer, 28), end = at(sEnd, 28);

const HITS = [
  [0, 'shade snaps up', 'whoosh', { len: 0.3, from: 400, to: 2600, gain: 0.22 }],
  [0, 'shade latch', 'click', { gain: 0.25 }],
  [0.75, 'Leave', 'thud', { gain: 0.3 }],
  [1.5, 'ordinary.', 'tick'],
  [3.3, 'push through the glass', 'whoosh', { len: 0.85, from: 180, to: 1400, gain: 0.22 }],
  [4, 'drop: the leopard, whole', 'sub', { len: 0.9, gain: 0.35 }],
  [6, 'gold flight path wipe', 'whoosh', { len: 0.55, from: 900, to: 4200, gain: 0.25 }],
  [6.4, 'label Zanzibar', 'tick'],
  [7.8, 'window opens on the Maldives', 'whoosh', { len: 0.22, from: 500, to: 2600, gain: 0.22 }],
  [8.5, 'label Maldives', 'tick'],
  [9.8, 'whip to Seychelles', 'whoosh', { len: 0.4, from: 2600, to: 600, pan: 0.3, gain: 0.25 }],
  [10.5, 'label Seychelles', 'tick'],
  [11.8, 'whip down to Dubai', 'whoosh', { len: 0.4, from: 2200, to: 500, gain: 0.25 }],
  [12.5, 'label Dubai', 'tick'],
  [14, 'gold flight path wipe', 'whoosh', { len: 0.55, from: 900, to: 4200, gain: 0.25 }],
  [14.5, 'label East Africa', 'tick'],
  [16, 'cut to the offer: one window', 'pop', { pitch: 'Eb5', gain: 0.2 }],
  [16.25, 'Dubai window slides out', 'pop', { pitch: 'Ab5', gain: 0.2 }],
  [16.5, 'Maldives window slides out', 'pop', { pitch: 'C6', gain: 0.2 }],
  [17, 'prices cut in', 'tick', { gain: 0.18 }],
  [20, 'light crosses the windows (chord change)', 'bell', { pitch: 'Eb6', gain: 0.12 }],
  [22, 'gold flight path wipe', 'whoosh', { len: 0.55, from: 900, to: 4200, gain: 0.25 }],
  [22, 'end card', 'impact', { gain: 0.45 }],
  [23, 'Travel Curated, Around You', 'tick'],
  [24, 'Plan your escape', 'click'],
];

function draw(ctx, u) {
  if (u < 5.25) return hook(ctx, u);
  if (u < 6) return arcWipe(ctx, u, 5.25, 6, hook, zanzibar);
  if (u < 7.6) return zanzibar(ctx, u);
  if (u < 8) return windowWipe(ctx, u, 7.6, 8, zanzibar, maldives);
  if (u < 9.55) return maldives(ctx, u);
  if (u < 10) return whip(ctx, u, 9.55, 10, maldives, seychelles, 'left');
  if (u < 11.55) return seychelles(ctx, u);
  if (u < 12) return whip(ctx, u, 11.55, 12, seychelles, dubai, 'up');
  if (u < 13.25) return dubai(ctx, u);
  if (u < 14) return arcWipe(ctx, u, 13.25, 14, dubai, africa);
  if (u < 16) return africa(ctx, u);
  if (u < 21.25) return offer(ctx, u);
  if (u < 22) return arcWipe(ctx, u, 21.25, 22, offer, end);
  return end(ctx, u);
}

const FAST = [[-1, 0.6], [2.4, 4.2], [5.2, 6.1], [7.55, 8.1], [9.5, 10.1], [11.5, 12.1], [13.2, 14.1], [15.9, 17.2], [21.2, 22.6]];
M.film({
  fonts: FONTS,
  images: IMAGES,
  hits: HITS,
  init(ctx, images) { setImages(images); },
  samples: (t) => { const u = M.U(t); if (FAST.some(([a, b]) => u >= a && u <= b)) return 12; return u > 25 ? 1 : 5; },
  draw(ctx, u) { draw(ctx, u); },
  post: grain,
});
