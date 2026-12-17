# Pardus Luxury Escapes launch video: plan

Status: **approved and built** (17 December 2026). The shot list was approved; the 30 s film and the 15 s cut are rendered in all three formats. Changes made during the build are listed under “As built” in `shotlist.md`.
Shot list: [`shotlist.md`](shotlist.md) · look and guardrails: [`style_guide.md`](style_guide.md)

## What we deliver

| File | Length | Size | Where it runs |
| --- | --- | --- | --- |
| `final_9x16.mp4` (primary) | 30 s | 1080×1920 | Instagram Reels, TikTok, YouTube Shorts, WhatsApp Status |
| `final_1x1.mp4` | 30 s | 1080×1080 | Instagram and Facebook feed, LinkedIn |
| `final_16x9.mp4` | 30 s | 1920×1080 | YouTube, the website, presentations |
| `pardus-launch-15/final_*.mp4` | 15 s | all three | Paid ads and YouTube non-skippable (15 s or less) |
| `poster.png` per format | still | — | Thumbnails and covers |

All are 60 fps H.264 with sound mastered to −14 LUFS, the loudness the platforms use.

## The idea: “Choose your view.”

The viewer takes the window seat. An aircraft window snaps open on the Pardus world (the
leopard on the sunset ledge), “Leave ordinary.” lands, and we push through the glass. On the drop,
the film becomes a run of views you could choose: Zanzibar, Maldives, Seychelles, Dubai, East Africa and
Uganda's gorillas. Then a quick-fire of what Pardus arranges (island escapes, safaris, city stays, ocean
cruises, private yachts), the founder's promise (“Personally curated.” with Saidah), and the three priced
windows straight from the homepage. It closes on the logo drawing itself along its own gold flight path, with
“Plan your escape” and `pardusescapes.com`.

Every word on screen is already the brand's own: “Leave ordinary.”, “From Africa to the world.”,
“Choose your view.”, “Personally curated.”, “Travel Curated, Around You”, “Plan your escape”.

Message order: **desire** (the views) → **range** (what we arrange) → **trust** (a real founder) →
**price** (from USD 163 a night, with the totals) → **action** (plan your escape).

## Music

An original track composed in code, so there is nothing to license and no copyright claims on
Instagram, TikTok or YouTube. At 112 bpm with an amapiano feel (log-drum bass, shakers, airy piano
chords, a four-note kalimba hook), it reads as warm, modern and East African without being a cliché.
The structure follows the film: a quiet intro under the window (bars 0–1), the drop at 4.3 s, a lift for
the quick-fire, a breakdown under the founder, and the hook resolving under the logo. The 15 s cut is
an edit of the same track. The grid is already measured (`beats.json`); the current `music.wav` is a
placeholder bed on that grid.

## Pictures and their licences

Everything comes from the website's own approved library. No new purchase is needed.

| Pictures | Source | Licence / note |
| --- | --- | --- |
| `hero-1…5` (phone hero), window art (Dubai, Seychelles, Maldives), travel photographs `*-v38` | Owner-supplied / generated for Pardus | Illustrative composites. Never labelled as a named resort |
| `zanzibar-v24`, `maldives-v24`, `hero-maldives-v24`, `seychelles-v24`, `dubai-v24`, `africa-v24`, `europe-v24`, `yacht-dubai-v24` | Unsplash (Jack Balke, Fayaz Moosa, Rafael Peier, Datingscout, Nejc Soklič, Sweder Breet, User_Pascal, Dawid Tkocz) | Unsplash License: commercial use allowed, no credit required |
| Ocean cruise | Unsplash, Alonso Reyes | Unsplash License |
| Uganda gorilla | Wikimedia, Charles J. Sharp | **CC BY-SA 4.0: needs the on-screen credit** (in shot 8). See decision 2 |
| Founder portrait | Owner's photograph, 10 Dec 2026 | Still only, native size or smaller, never retouched |
| Logo, fonts | `brand/`, `public/fonts/` | Approved logo; fonts licensed by the owner |

**Stock video (optional upgrade).** The free stock sites refused automated access in this session, and no
Pexels API key was added, so the plan does not depend on stock footage. Four shots would gain from real
moving water or dust if you want to add clips later. Download them yourself from Pexels (free licence, no
credit needed) and save them in `website/marketing/pardus-launch/assets/stock/`:

| Shot | Search for | Replaces |
| --- | --- | --- |
| 3 | “aerial turquoise lagoon sandbank” | `zanzibar-v24` (keep the photo as fallback) |
| 4 | “overwater villas aerial drone” | `maldives-v24` |
| 7 | “safari jeep dust golden hour” | `africa-v24` |
| 9 (b39) | “luxury yacht wake aerial” | `yacht-dubai-v24` |

Pick clips without visible resort names, airline logos or recognisable faces, and keep each clip's Pexels page link
for the credits file. Alternatively, add a Pexels API key to the environment's settings (Network secrets,
host `api.pexels.com`, the bare key in the `Authorization` header with no prefix) and I can search and shortlist clips.

## Decisions for the owner

1. **Show prices in the ad?** Recommended: yes, in shot 11 (Dubai USD 163 a night / USD 650 for 4 nights,
   Seychelles USD 193 / USD 1,350 for 7, Maldives USD 208 / USD 1,450 for 7, per person, two sharing, land only).
   These are the approved prices of 10 December 2026; the film reads them from `offers.ts` when it is rendered,
   so a price change means a re-render. If not, shot 11 keeps the windows and shows “Request a quote”.
2. **The gorilla photograph.** It is real and very strong for a Ugandan brand, but its CC BY-SA licence asks
   for a credit (planned) and has share-alike terms. For organic posts, keep it with the credit. For paid ads,
   the safe choice is to swap it for a royalty-free gorilla clip or photograph.
3. **A contact line on the end card.** The site has no verified phone or WhatsApp number yet, so the end card
   shows only `pardusescapes.com`. If you supply a verified WhatsApp number, it is added to the end card.
4. **Social handles.** If you share the Instagram and TikTok handles, they appear on the end card under the URL.

## How it gets made (after you approve the shot list)

1. **Score.** Write `audio/score.py` (the amapiano-feel track) on the same 112 bpm grid.
2. **Build `film.js`.** Twelve scenes as pure functions of time. Every format is composed for its own shape
   (no letterboxing), and the price figures are read from `website/src/data/offers.ts`.
3. **Critique loop, at least three rounds.** Render contact sheets and phone-size sheets per format, then strips
   across every transition. Score the hook, phone readability, motion, variety, brand accuracy and sound sync.
   Fix the three worst problems each round until every score is 8 or more.
4. **Brand checks before delivery.** Leopards are complete in every frame of every format, the founder portrait is
   at native size or smaller and still, the prices match `nightlyPrice` and hold still, and there are no
   arrow glyphs or emoji.
5. **Render, mix and master** all formats, posters, then the 15 s cutdown.

### As built: the commands (run from `website/marketing/`)

`S` is the motion-reel skill folder. Both films share `pardus-launch/scenes.js`, so a fix to a scene
reaches both. The 15 s cut lives in `pardus-launch-15/` and borrows the 30 s film's fonts and assets.

```bash
node pardus-launch/prepare.mjs                                   # pictures, logo, prices.json from offers.ts
MOTION_REEL_SKILL=$S uv run -q pardus-launch/audio/score.py         # 30 s score + beats.json
MOTION_REEL_SKILL=$S uv run -q pardus-launch/audio/score.py --cut 15  # 15 s score into pardus-launch-15/
for film in pardus-launch pardus-launch-15; do
  for f in 9x16 16x9 1x1; do node $S/scripts/render.mjs --film $film --format $f --video-only --workers 4; done
  node $S/scripts/sfx.mjs $film && node $S/scripts/mix.mjs $film   # -14 LUFS, -1 dBTP, muxed finals
  for f in 9x16 16x9 1x1; do node $S/scripts/render.mjs --film $film --poster --format $f; done
done
```

Review tools: `--contact`, `--strip a:b:8 --name <cut>` (seconds), `--at t1,t2`, and
`--hits` followed by `uv run $S/scripts/sync.py <film>`. The critique rounds are in each film's `docs/critique.md`.

## Launch rollout (suggested)

- **Day 1:** the 30 s 9:16 as a Reel and a TikTok, pinned to the profile; the 16:9 on YouTube (and, if the
  owner wants it, on the About page); the 9:16 on WhatsApp Status.
- **Days 2–14:** the 15 s cut as paid ads (Instagram and Facebook, targeted at Kampala and Nairobi first),
  linking to `pardusescapes.com/destinations/`.
- **Caption:** “Leave ordinary. Island escapes, safaris, city stays and private yachts, personally curated.
  From Africa to the world. Plan your escape at pardusescapes.com”. Add the price line only alongside the
  basis: “From USD 163 a night (Dubai, USD 650 for 4 nights), per person sharing, flights extra.”
