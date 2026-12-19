// Pardus Luxury Escapes — “Leave ordinary.”, the 15 s cut. A pure function of time: window.seek(t) paints frame t.
// Beats (v) are this film's grid (beats.json: 120 bpm, beat 0 at 0.030 s; drop b8, join b16, final hit b24).
// It plays the 29 s film's scenes (../pardus-leave-ordinary/scenes.js) at shifted or speed-ramped beats, so the look and
// every guardrail of that film hold here: real licensed footage with no livery or vessel names, places named only where
// they are true, the gorilla photograph's credit, prices that cut in and never move, nightly beside the total.
// The founder scene is left out: at this length her name and title could not be read, and her portrait is never rushed.
import { M, E, CW, smooth, sIntro, sIslands, sYacht, sGorilla, sCouple, sOffer, sEnd, catWord, scrim, arcWipe, whip,
  archWipe, drawBars, barsIntro, needShot, IMAGES, FONTS, init, grain, loadFootage, preload } from '../pardus-leave-ordinary/scenes.js';

const { W, H, prog } = M;
// a scene played at a shift: this film's beat v shows the 29 s film's beat v + d (footage at its own speed)
const at = (fn, d, o) => (ctx, v) => fn(ctx, v + d, o);

// ------------------------------------------------------------------ the opening: a speed ramp (v -> 29 s beat u)
// The words keep their own clock (2x at first, so “Leave” lands on b0.5 and “ordinary.” on b1, then 1x while they
// hold). The picture opens with the cabin already lit (the 29 s film's beat 0.6), runs 1x, ramps through the sunrise and
// the pull-back from the Earth, then settles to 2x for the routes (pinned to land on sixteenths, b5.5-6.5) and the
// dive, which ends on the drop (b8 = 29 s beat 20).
const ramp = smooth([[-1, -0.4], [0, 0.6], [1, 1.6], [2, 2.8], [3, 4.6], [3.5, 7.4], [3.8, 9.55], [4.1, 10.3], [5, 14.15],
  [5.5, 15], [5.75, 15.5], [6, 16], [6.25, 16.5], [6.5, 17], [8, 20]]);
const words = smooth([[-1, -1], [0, 0], [0.5, 1], [1, 2], [2, 3], [5, 6]]);
// on the word clock (v + 1 from b1): the words leave from b3.3; “From Africa” on b4.25, “to the world.” on b4.5,
// both gone by b7.3
const intro = (ctx, v) => sIntro(ctx, ramp(v), { wu: words(v), wo: 4.3, gw: [5.25, 5.5, 7.55, 7.7] });

// ------------------------------------------------------------------ what Pardus arranges (v 8..16), each 2 beats
const islands = at(sIslands, 12), yacht = at(sYacht, 14), gorilla = at(sGorilla, 18), couple = at(sCouple, 18);
function shots(ctx, v) {
  if (v < 9.6) islands(ctx, v);
  else if (v < 10) whip(ctx, v, 9.6, 10, islands, yacht, 'left');
  else if (v < 11.3) yacht(ctx, v);
  else if (v < 12) arcWipe(ctx, v, 11.3, 12, yacht, gorilla);
  else if (v < 13.6) gorilla(ctx, v);   // the one safari picture here: Uganda's gorillas, long enough to meet its eyes
  else if (v < 14) whip(ctx, v, 13.6, 14, gorilla, couple, 'up');
  else couple(ctx, v);
}
function montage(ctx, v) {
  shots(ctx, v);
  scrim(ctx, 0, CW.scrim, 0.5);   // one scrim under all four words, so it never doubles between them
  const o = { scrim: false, lab: 1.25 };   // the label has one beat here: a size up (9x16 50 px, 1x1 38 px)
  catWord(ctx, v, ['Islands.'], 8.02, 9.2, [], o);
  catWord(ctx, v, ['Yachts.'], 10.05, 11.15, [], o);
  catWord(ctx, v, ['Safaris.'], 12.02, 13.25, [['UGANDA GORILLAS', 12.35, 13.3]], o);
  catWord(ctx, v, ['Honeymoons.'], 14.05, 15.05, [], o);
  // the drop: the dive's light becomes one flash over the first picture (it shows through from the first frame)
  const fl = 0.82 * (1 - E.outCubic(prog(v, 8, 8.75)));
  if (fl > 0) { ctx.fillStyle = `rgba(255,246,226,${fl})`; ctx.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------------ the offer (v 16..22) and the end card (v 22..)
// An aircraft window opens on the offer and, passing through the middle window's own outline, hands over to it; on b16
// that window still has its opening size and place, then settles into its slot (the 29 s film's match cut). Prices cut in on b16.75, once the windows have all but settled,
// and hold still until the wipe.
const offer = at(sOffer, 24, { light: 44, plates: 40.75 });
// the end card is the 29 s film's, with the tagline on b23 and “Plan your escape” landing on the final hit, b24
const end = at(sEnd, 26, { tag: 48.85, pill: 49.85, url: 50.05, small: 50.25 });

// ------------------------------------------------------------------ hits (sfx.mjs voices these)
const HITS = [
  [0.5, 'Leave', 'thud', { gain: 0.15 }],
  [1, 'ordinary.', 'tick', { gain: 0.14 }],
  [3.3, 'push through the glass, into the sunrise', 'whoosh', { len: 0.9, from: 160, to: 1100, gain: 0.18 }],
  [4, 'the horizon becomes the Earth', 'sub', { len: 1.2, gain: 0.2 }],
  [4.25, 'From Africa', 'tick', { gain: 0.1 }],
  [4.5, 'to the world.', 'tick', { gain: 0.1 }],
  [5, 'Entebbe', 'blip', { pitch: 'E5', gain: 0.1 }],
  ...['Zanzibar', 'Maasai Mara', 'Seychelles', 'Maldives', 'Dubai'].map((name, i) => [5.5 + i * 0.25, `route lands: ${name}`, 'tok', { pitch: ['B4', 'E5', 'F#5', 'G#5', 'B5'][i], gain: 0.12 }]),
  [8, 'the dive into the Maldives', 'riser', { len: 1.3, gain: 0.16 }],
  [8, 'drop: Islands.', 'impact', { gain: 0.5 }],
  [9.85, 'whip to the yacht', 'whoosh', { len: 0.4, from: 2400, to: 600, gain: 1.0 }],
  [11.9, 'gold wipe to the safari', 'whoosh', { len: 0.6, from: 900, to: 4200, gain: 0.8 }],
  [13.85, 'whip up to honeymoons', 'whoosh', { len: 0.4, from: 600, to: 2400, gain: 1.0 }],
  [15.9, 'a window opens on the offer', 'whoosh', { len: 0.55, from: 300, to: 1600, gain: 0.5 }],
  [16, 'the window settles', 'pop', { pitch: 'E5', gain: 0.16 }],
  [16.25, 'window slides out', 'pop', { pitch: 'A5', gain: 0.16 }],
  [16.5, 'window slides out', 'pop', { pitch: 'C#6', gain: 0.16 }],
  [16.75, 'prices cut in', 'tick', { gain: 0.3 }],
  [20, 'light crosses the glass', 'bell', { pitch: 'E6', gain: 0.08 }],
  [21.9, 'gold wipe to the end card', 'whoosh', { len: 0.6, from: 900, to: 4200, gain: 0.6 }],
  [22, 'end card', 'sub', { len: 0.9, gain: 0.28 }],
  [24, 'Plan your escape (the final hit)', 'bell', { pitch: 'A5', gain: 0.14 }],
];

// ------------------------------------------------------------------ the cut
// 16x9 letterbox (2.39:1): over the window, then on the footage from the drop until the window opens on the offer
const bars = (v) => (v < 8 ? barsIntro(ramp(v)) : v < 15.4 ? 1 : 1 - E.inOutCubic(prog(v, 15.4, 16)));
function draw(ctx, v) {
  if (v < 8) intro(ctx, v);
  else if (v < 15.35) montage(ctx, v);
  else if (v < 16) archWipe(ctx, v, 15.35, 16, montage, offer, 'window');
  else if (v < 21.4) offer(ctx, v);
  else if (v < 22) arcWipe(ctx, v, 21.4, 22, offer, end);   // a touch quicker than the 29 s film's, for the prices
  else end(ctx, v);
  drawBars(ctx, bars(v));
}

// footage frames this film shows at beat v: [shot, shift, from, to]
const USES = [['islands', 12, 7.9, 10.05], ['yacht', 14, 9.55, 12.05], ['couple', 18, 13.6, 16.05]];
const framesAt = (v) => [...(v < 4.3 ? needShot('window', ramp(v)) : []),
  ...USES.flatMap(([shot, d, a, b]) => (v >= a && v <= b ? needShot(shot, v + d) : []))];

// motion blur where things move fast; fewer sub-frames on footage (it carries its own blur) and none on the held card
const FAST = [[-1, 1.8], [2.8, 8.3], [9.55, 10.1], [11.25, 12.1], [13.55, 14.1], [15.3, 16.9], [21.4, 22.6], [23.8, 24.4]];
await loadFootage(() => framesAt(0));
await M.film({
  fonts: FONTS,
  images: IMAGES,
  hits: HITS,
  init,
  samples: (t) => { const v = M.U(t); if (FAST.some(([a, b]) => v >= a && v <= b)) return 10; return v > 24.8 ? 1 : 4; },
  draw(ctx, v) { draw(ctx, v); },
  post: grain,
});
preload(framesAt);
