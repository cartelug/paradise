# New starting prices — 10 December 2026

The user confirmed that the owner approved new land-only starting prices (per person, two
sharing, flights quoted separately) and asked for them on the live site. This supersedes the
“six previously supplied offer prices remain unchanged” rule below. The figures are in
`website/src/data/offers.ts`, `website/PRICING.md` and `tests/pricing.test.mjs`. Yacht rates
are unchanged. No “Was” price is shown without a verified previous price and a dated promotion
window. The suggested new destinations (Kigali, Nairobi, Mauritius, Bali and others) are not
added: they need pages, pictures and inclusions first.

The owner then asked for prices to lead per night so they don't scare visitors. `nightlyPrice`
in `offers.ts` (package total ÷ nights, rounded up) drives `OfferPrice` and the Window Seat cards;
the package total is always shown beside it and the price note explains it. Never show a nightly
figure without the total, and never round it down.

# Founder portrait replaced — 10 December 2026

Per the launch execution brief (section 03), the owner supplied a new photograph of Saidah
Namusoke and asked for it to replace the website portrait. The user asked for this change to be
pushed to `main`. The master, the background-removed cut-out (likeness untouched, native
resolution, never enlarged) and their SHA-256 are in `website/source-assets/founder-portrait-2026-12-10/`.
The 15 November portrait stays there as history. The same rule applies: never regenerate,
retouch, animate or crop her face.

# V50 — no Sky Text Bold outside body copy, 15 November 2026

The owner ruled that Sky Text Bold is never used on non-body text: every heading level
(h1–h6), card/tile/panel/FAQ/menu titles, buttons, eyebrows, labels, chips, figure captions'
bold lines, form and planner labels, saved-trip titles and the header “Saved trips” button
use MTN Brighter Sans Bold, site-wide. `--font-title` now points at `--font-display`, and
the closing block of `type.css` lists the remaining bold UI elements. Sky Text stays for
paragraphs, leads, regular-weight navigation and footer links, form fields, and bold or
links *inside* a paragraph. When adding bold non-body text, add its selector to that block;
a Playwright scan of all 34 routes (hidden panels included) must find no other bold Sky Text.

# V49 — scroll arrivals everywhere and a clean opening tagline, 15 November 2026

The owner asked for as many scroll animations as possible on every device, more motion in the
preloader, and a natural redraw of the scratchy, cut-looking “LUXURY ESCAPES” line. The opening
now sets that line as live MTN Brighter Sans lettering (one tspan per letter, fixed `textLength`)
between two solid gold rules that draw outward; a dark backing fades the globe lines behind the
logo, a soft halo blooms, and the destinations stagger in (quick and reduced-motion versions kept).
`private-view.ts` now gives headings, eyebrows, paragraphs, pictures (window opens while the
photograph settles), list items, cards, questions, buttons and footer columns their own entrances,
staggered in reading order, on every page. Entrances start only as a block nears the viewport;
prices, anything inside a priced card (except its picture), forms, the hero and animals never move,
and reduced motion or Pause turns it all off.

# V48 — section one text redesign, 14 November 2026

The owner asked for the navy, scene-filled V44 “Extraordinary journeys.” lettering in its own
colours (no white filter), “Personally curated.” and both hero buttons in MTN Brighter Sans,
and a tighter section one. `desktop-coast.css` now places a warm ivory veil behind the copy
on every viewport, sets “Personally curated.” as a gold display subline with a short rule,
uses navy/outlined pill buttons in the display face, pulls the PC copy closer to the header,
shortens the gap into section two and raises the photograph behind the copy on phones and
tablets (only its empty sky overlaps the copy; the leopard's eyes stay on the first screen).
Lettering artwork, scenes, animal bounds, timing and copy are unchanged.

# V47 — one responsive PARDUS website, 14 November 2026

The owner requested the mobile and PC versions be made one. This supersedes
previous desktop-only coastal styling and Zanzibar image restrictions. One
coastal theme, native section headings, rectangular destination cards and
Zanzibar image now serve every viewport. All devices use the same five hero
scenes; the portrait layout stacks on phones/tablets and the panel remains on
PC so complete animal geometry is preserved. Both menus share primary link
records and featured destination shortcuts. The full menu is available on PC.
Only spacing, columns and image resolution adapt. Keep the existing opening,
commercial copy, prices, animal bounds and approved V44 headline until a new
headline design is selected. New B1–B10 concepts have not been selected.

# Owner release authorization — 14 November 2026

The user explicitly requested implementation of the PARDUS motion/responsive/clean-URL
plan, completion, a push to main and verification of the existing FTP deployment.
This supersedes earlier review holds for this release. Keep source and generated
GitHub Pages output together. Preserve the permanent branded opening, approved
artwork/animal geometry, type roles, commercial facts and exact fare notice.

# V46: Private View motion and canonical URLs

Content routes now use slash-ended directories. Destinations, signature journeys
and articles live below /destinations/, /journeys/ and /journal/. The simple enquiry
is /journey/ and the detailed brief is /planner/; both remain. routes.mjs is the
shared manifest. Old *.html files are compatibility entries (not navigation);
Apache redirects them directly to canonical paths while Pages retains noindex
fallbacks. Do not restore *.html internal links or delete required index.html files.

Private View uses native scrolling and cancellable WAAPI arrivals. Pending content
is never hidden. Prices and their card ancestors stay still, forms stay usable,
and animals never follow scrolling/pointers. Keep the approved hero timing and
static first-frame pause/reduced fallback. Opening timing is compact but every
page still includes the complete approved markup, including when storage fails.

The FTPS deployer verifies transferred bytes, uploads canonical pages before aliases,
activates .htaccess after pages and writes the release marker last. Live verification
must confirm the pushed revision, canonical pages, legacy 301s, assets and real 404s.

# Owner release authorisation — 13 November 2026

The user explicitly authorised pushing the completed coastal redesign to `main`
and requested deployment through the configured Namecheap FTPS workflow. This
supersedes the review-branch hold and manual-upload instructions for this release.

# Desktop coastal opening — 13 November 2026

The user requested and authorised a desktop-only coastal background spanning the
first two sections, fresh natural-looking generated Zanzibar imagery and refined
PC navigation. V45 in `website/source-assets/v45-desktop-coast/` records generation
provenance and reproduction. `desktop-coast.css` is desktop-only; one background
is shared by Hero and WindowSeat. The existing portrait hero rotation, complete
animals, V44 lettering geometry, permanent preloader and mobile layout remain.
The Zanzibar picture uses new illustrative sources only at 1000px and wider;
this supersedes the earlier real-photo-only Zanzibar rule for desktop. Mobile
and tablet keep the licensed original. Five primary navigation labels remain;
the desktop disclosure is supplementary. Commercial data is unchanged. Keep
source and generated output together when publishing this authorised release.

# Owner requests — 11 November 2026

Implemented from the supplied Pardus handover pack on 12 November 2026. These
requirements supersede the older rules below only where explicitly stated:

- The hero is still raster lettering, now the aircraft-free V44 artwork. Preserve
  V37 as history. “Personally curated.” returns as separate live supporting text,
  outside the exact “Extraordinary journeys.” H1. No new font family. Existing
  scene photographs, their aircraft, leopard boxes, timing, Pause and permanent
  preloader remain; aircraft removal applies to the lettering, not the approved
  source scenes. The V44 master and provenance live in `website/source-assets/v44-hero-lettering/`.
- Who We Are has a 16–18px body role, generous leading/padding and a short About
  introduction on solid navy. The leopard keeps its approved zero top/right offsets.
- Navigation keeps exactly five primary labels and renames Our difference to About.
  About presents Story, Founder, Vision & Mission, Values, Promise, What We Do,
  Begin Your Journey in that order. Existing promises and four booking steps live
  in What We Do. Supplied copy is in `src/data/brand.ts`; independent acceptance
  wording is in `tests/fixtures/owner-approved-copy.json`.
- `site.about.storyVoice` selects only the supplied first/third-person narratives;
  first-person is the requested default. `site.about.showFounder` controls both
  the section and founder structured data. `site.founder.portrait = null` produces
  no image or placeholder; only the exact approved natural photo may replace it.
  The user approved the portrait for Saidah Namusoke on 12 November, supplied the original
  file on 15 November 2026 and asked for its background to be removed with a creative frame.
  The master, the background-removed cut-out (offline segmentation, likeness untouched) and
  their SHA-256 are in `website/source-assets/founder-portrait-2026-11-15/`. About shows the
  cut-out in a navy arch with gold lines, globe meridians, the logo's flight path behind her and a
  name plate. Never regenerate, retouch, animate or crop her face.
- Six destinations lead the homepage, listing and enquiry options: Zanzibar,
  Seychelles, Maldives, Dubai, Maasai Mara, Uganda gorillas. East Africa and Europe
  follow as broader collections. The first homepage window uses the existing real
  Zanzibar photograph; the new wildlife photos have visible author/licence credits
  and provenance in `source-assets/v44-destinations/`. No named property is implied.
- Package prices require `priceApproved === true`; the default is false. The six
  previously supplied offer prices and four approved yacht rates remain unchanged.
  New wildlife offers have no price. Never copy the PDF's research/target prices.
  `defineOffer` supplies duration/dates/departure/occupancy/currency/taxes, component
  inclusions/exclusions and restrictions. Unknown details remain for the proposal.
  A previous price needs a verified higher Pardus price, matching currency and an
  active valid promotion window. Never animate prices or their containing cards.
- `site.fareNotice` is the single source of the exact notice. Reuse FareNotice in
  Terms, enquiries and the planner, and include it at the end of every generated
  email/brief and in online form data. Flight-inclusive cards link to `terms.html#fares`.
- This is a review-branch delivery. Do not merge, deploy GitHub Pages or upload the
  cPanel archive until the owner approves the brand copy, founder details, service
  collections and commercial data. Do not send the client PDF/invoice as part of
  implementation. Rebuild source and generated root output together.

Validation commands are documented in the new top section of HANDOVER.md.

# PC hero rotation — 11 November 2026

The owner asked for the five fading hero photographs on PC too. From **1000px up** the same five portrait photographs (`v42-mobile-hero-rotation`) cross-fade in a **tall panel on the right** of the hero while the copy stays on the left. A full-width landscape crop was rejected: the leopards are 26% of a portrait's height, so any wide band cuts their heads or paws (never allowed) and would upscale a 941px master two to four times. If landscape versions are ever supplied, they replace the panel.

- **Geometry** (`hero.css`, block “V43, PC hero”). The panel is the whole portrait picture at `--panel-w` (54% of the hero, but never reaching more than 30px into the headline's 10.4em art), bottom-aligned so the picture's 89% line sits on the hero's floor, and clipped by the hero: the visible band always runs from the sea (about 35 to 46%) down to the floor, and holds every animal. Because the panel is the whole picture, the measured `m` leopard boxes in `Hero.astro` stay exact on PC. Its left edge feathers into the pale ground; a pale veil (`.hero-stage::before`) keeps the header clear. Photograph 3 (the aircraft) is trimmed at the top on PC.
- **Tablets (768 to 999px) and the enlarged-text layout** (`data-expanded-hero`) still show the single wide V33 artwork. That image is therefore `loading="lazy"`: a PC never fetches it, and the enlarged-text layout fetches it only when it becomes visible. Slides carry a one-pixel placeholder source for tablets only. Preloads: phones and PCs preload photograph 1, tablets preload the wide artwork.
- **Motion.** Same timing and calm rules as phones (3000 ms hold, 1400 ms dissolve, time alone, stops when hidden or off screen, the first photograph is the still picture for no JavaScript, reduced motion and Pause scene). The slow drift stays **phone-only**; on PC only the dissolve runs. The 44px Pause scene button shows on phones and PCs and is hidden on tablets and in the enlarged-text layout. `hero-rotation.ts` runs wherever the rotator is displayed.
- **Checks.** `browser-smoke.py` phase `rotation` (PC panel geometry, dissolve, Pause, tablets never load the photographs, the wide artwork never fetched on PC), `leopard` (12 boxes at 1000px and wider, 4 on tablets), `life`, `hero`.

# Zanzibar and Maldives pictures — 1 November 2026

The owner asked that Zanzibar use the real Zanzibar photograph and that the dhow-on-turquoise picture, which reads as the Maldives, become the Maldives picture. In `scripts/prepare-travel-photographs.mjs` the `zanzibar.png` master (asset `zanzibar-v38`) now fills the **`maldives`** slot (destination, destination page and the Maldives journal article), and **no AI master fills the `zanzibar` slot**, so `photo()` falls back to the licensed Unsplash photograph `zanzibar-v24` (credit in `source-assets/v24-photography/credits.json`; alt text names no resort). The old pier master `maldives.png` is retired: it keeps its registry entry and files but fills no slot. The `safari-shore` journey, which used `zanzibar-v24`, now uses `africa-v24` (a real elephant-herd photograph from Amboseli), because the homepage may never show the same picture twice in its destination and journey rows (`tests/travel-photographs.test.mjs`). The homepage Window Seat keeps its own Maldives portrait (`pardus-window-maldives`).

# Animation pack and homepage polish — 1 November 2026

The owner asked for the homepage to be perfected and for an animations pack. `website/src/styles/animations.css` and `website/src/scripts/animations.ts` extend `motion.css` and `hero.css`; they never replace them. Everything new sits inside `prefers-reduced-motion: no-preference` (or is hidden for print and forced colours), and `tests/animations-pack.test.mjs` plus `browser-smoke.py` phase `animations` enforce it.

- **Tokens** `--anim-quick/base/slow/ease`; **reveal styles** `data-reveal="zoom"` and `"blur"` (joining fade, left, right, clip) on the existing observer; **eyebrow rules** draw in; a soft **press ripple** on `.btn` and choice tiles (a tile's real hit target is its invisible checkbox, so the script finds the tile through its label); promise emblems lift on hover; the **phone hero photograph drifts** 1.00 to 1.045 over about six seconds while shown. There is deliberately **no second progress bar**: the header already carries the page-progress line (`.page-progress` in `chrome.css`).
- **Never animate** a price, a fact or business data, and never a leopard in response to the visitor. No flashing, nothing loops, and content is complete without script.
- **Accessibility fixes.** Header and menu logo links are named `Pardus Luxury Escapes, <tagline>. Home`, so the visible caption is part of the accessible name (WCAG 2.5.3). Text links that sit inside a line (journey titles, “Read at …” source links, the privacy note) reach 44 px with padding cancelled by an equal negative margin in `refine.css`. An axe-core run (WCAG 2.0 to 2.2 A/AA plus best practice) now reports no violations on the homepage at 390 and 1440 px.

# Phone hero rotation — 31 October 2026

The owner supplied five new portrait photographs for the phone hero (Section 1) and asked that they fade naturally into one another, about three seconds each. They are `website/source-assets/v42-mobile-hero-rotation/hero-1..5.webp` (provenance, order, leopard outlines and behaviour in its `README.md`), exported by `scripts/prepare-mobile-hero-rotation.mjs` as `pardus-v42-mobile-hero-<n>-<width>`. This **supersedes the single V34 phone portrait** and, on phones (max-width 767px) and, since 11 November 2026, on PCs (1000px and wider; see the section above), the “one still picture” rule for the hero. Tablets keep the single V33 artwork and never download these pictures.

- **Timing.** Each photograph is held 3000 ms and dissolves over 1400 ms (`data-hold`, `data-fade` on `[data-hero-rotator]`); the next one fades in on top of the current one, so nothing ever dips to blank, and the loop closes 5 to 1. `src/scripts/hero-rotation.ts` fades a photograph in only after it has downloaded and decoded.
- **Calm.** The sequence is driven by time alone. It never reacts to a pointer, finger, tilt or scroll, and the leopards themselves are never animated. Photograph 1 (a leopard seen from behind, looking at the sea) is the still picture for no JavaScript, reduced motion and Pause scene. The sequence stops while the tab is hidden or the hero is off screen. A 44 px **Pause scene** button (phones only, hidden under reduced motion; the existing `data-scene-motion` preference) satisfies WCAG 2.2.2. Making it calmer is always allowed; do not add a faster or flashing transition.
- **Layout.** The copy overlaps the top 44% of the picture (`margin-top: -78vw`). Animals and luggage start at 53% or lower. Each leopard slide (1, 4, 5) has measured `tail/body/head/paws` boxes in `Hero.astro`; photographs 2 and 3 have no leopard by the owner's choice. A pale veil (`.hero-copy::before`) and a soft cloud behind the sentence keep the approved navy lettering readable; do not replace the lettering art or the header logo on phones.
- **No repeated tagline.** On 1 November 2026 the owner asked for the hero eyebrow (globe emblem plus “Travel Curated, Around You”) to be removed on every screen size: the tagline already sits directly above it in the logo lockup. The hero now opens with the “Extraordinary journeys.” lettering; `site.tagline` stays in the header/menu lockups, opening, footer, search and structured data. Desktop keeps the headline where it was (`top: … + 48px`).
- **Checks.** `browser-smoke.py` phase `rotation` (new), `leopard` (12 boxes on phones, 4 elsewhere), `phone`, `hero`; `tests/mobile-hero-rotation.test.mjs`. Only one slide is exposed to assistive technology (the others carry `aria-hidden`), and all five carry honest alt text ending “An illustrative travel composite.”

# Type system rebuild — 28 October 2026

The owner asked for professional, intuitive font sizes and usage on desktop and every other view. `website/src/styles/type.css` (loaded last) is the single source of truth for text. Components pick **role tokens**; they never invent a size, weight, tracking or leading. Add a size to `type.css`, not to a component.

- **Scale.** Fifteen fluid sizes, `--fs-label` (12 to 13 px) up to `--fs-number` (29 to 46 px), interpolated between a 360 px phone and a 1440 px desktop with `clamp()` (no jumps, no per-breakpoint sizes), plus the fixed `--fs-nav` (15 px). Matching `--lh-*` leading, `--ls-*` tracking, `--fw-light/regular/bold` weights and `--measure-*` line lengths.
- **Voices.** MTN Brighter Sans Bold only for h1, h2, display type and every price or figure (19 px and up). Sky Text Bold for h3/h4 and for every card, tile, panel, FAQ and sub-head title whatever its heading level, plus buttons, navigation and labels. Sky Text Regular for reading. Sky Text Light only for large leads on solid pale grounds at 1100 px and up. Only 300, 400 and 700 exist; there is no italic, so accents are upright and gold.
- **Limits.** Nothing under 12 px. The one exception is the logo lockup caption, which belongs to the logo and scales with it (10 px under the phone logo, up to 12.5 px under the desktop ones, one line, no link underline). Paragraphs stay near 60 to 72 characters a line even in one wide tablet column (`--measure-*`). Light-on-dark text gets a little tracking. All copy uses curly quotes and apostrophes.
- **Window Seat** keeps its viewport-based phone-fit sizes, but their maximums are the shared tokens.
- `website/tests/typography.test.mjs` enforces the token set, the three weights, no italics and the 12 px floor. `refine.css` now holds spacing, layout and scrims only; it carries no typography.

# Owner requests — 27 October 2026

Section two now uses the regenerated square transparent leopard in `website/source-assets/v41-section-two-leopard/`. Preserve the complete ears, head and muzzle on every screen. Its responsive WebP files are `pardus-window-leopard-soft-*`; the picture stays inside the introduction with zero top/right offsets. Separate horizontal and vertical CSS masks feather the outer edges and lower neck into navy. Do not restore the old negative offsets or tightly cropped portrait.

The primary tagline is now **Travel Curated, Around You** (`site.tagline`). This supersedes the old primary tagline rules below. Use the shared value in the header/menu brand lockups, animated opening, footer, search description and structured data. The approved Pardus / Luxury Escapes artwork and the hero's “Extraordinary journeys.” heading remain intact.

The homepage's former yacht feature now shows a **full-size ocean cruise ship**. Its photograph is a licensed Alonso Reyes image from Unsplash; source and licence are recorded in `website/source-assets/cruise-2026-10-27/README.md`. Preserve the whole vessel on mobile with a normal-flow picture rather than the old cropped/parallax yacht background. The cruises page introduces ocean voyages with tailored proposals and no invented prices. The approved private-yacht prices remain in a separately labelled yacht section with its yacht image. The enquiry supports both Ocean cruise and Private boat & yacht experience. Keep this distinction when editing.

# Browser checks match the current design — 27 October 2026

`website/tests/browser-smoke.py` was brought up to date with the owner-approved homepage. Phases now: `matrix`, `preloader`
(expects the shared `site.tagline`), `leopard` (hero copy never touches the four measured leopard boxes, 19 sizes), `life`
(the leopard is static: no animation, no pointer/scroll/touch response), `phone` (first screen plus the floating button, which
stays quiet over the hero, the Window Seat band, the picker and the enquiry), `picker`, `windowseat` (replaces `stage`: three
priced windows, real collection links, no sideways scroll, and on phones the headline and sentence stay off the leopard's face),
`hero`, `flows`, `fallback`. The `pins` phase is retired (the hero has no pins). The Window Seat intro keeps its leopard at zero
top/right offsets on phones by narrowing the lettering and sentence, never by moving the animal. Run the phases with
`PARDUS_QA_PHASES=<name>`; `mobile-fit.py` is unchanged.

# Selected Window Seat band — 26 October 2026

The owner selected the navy "Leave ordinary." reference and explicitly requested a faithful implementation of that part of the homepage. `WindowSeat.astro`, `window-seat.css` and `window-seat.ts` replace the previous WhoWeAre artwork and tall scroll-pinned destination stage, using source assets in `website/source-assets/v39-window-seat/`. This owner instruction supersedes the previous section-two and coastal destination-introduction artwork requirements for this band only. Preserve the hero, permanent preloader, approved official logo, shared navigation, later homepage sections and business data. Headings keep semantic native text with a readable image-failure/no-JS/enlarged-text fallback. The portrait leopard is static. Category links open the real collection filters. The header changes to its existing white/gold logo over this dark band, and the floating CTA stays quiet over it.

# Pardus Luxury Escapes: project rules

## Type system: Sky Text and MTN Brighter Sans — 26 October 2026

(Sizes, leading, tracking and measure were rebuilt as tokens on 28 October 2026; see the section at the top of this file.)

The owner (who confirms a full licence) replaced Archivo site-wide with two supplied families, self-hosted from `website/public/fonts/` (unmodified WOFF2 kits; provenance in `FONT-LICENSES.txt`). This supersedes every “Archivo only” and “true italic” note below and in `website/FONT_MOTION_NOTES.md`. Roles are tokens in `base.css`: `--font-display` and `--font-figure` = **MTN Brighter Sans Bold** (h1, h2, scene titles, prices and all figures; its digits are tabular), `--font-title` and `--font-ui` = **Sky Text** (Light 300, Regular 400, Bold 700: h3/h4, card titles, buttons, labels, navigation, paragraphs). `src/components/FontFaces.astro` is the registry (faces, preloads, metric-matched Arial fallbacks) and `src/styles/type.css`, loaded last, applies the roles. Neither family has an italic or a 500/600/800 weight, so `em` accents are upright and gold, `font-synthesis` is off, and any requested weight resolves to the nearest real face (500 to 400, 600 and up to 700). Do not fake an italic or add a bold. More fonts are coming: add the files and a row in `FontFaces.astro`, then point a role token at the family. The footer carries the required CC BY 4.0 credits for the fonts and icons (checked by `tests/content.test.mjs`); keep them on every page. The raster headline lettering artwork is unchanged.

## Ten travel photographs — 25 October 2026

The ten masters in `website/source-assets/travel-photographs-2026-10-25/` (README, manifest,
prompts) now fill the destination and experience pictures. `scripts/prepare-travel-photographs.mjs`
writes native 16:10 AVIF/WebP at 640/960/1280/native width (never enlarged, no 1920 px file) as
`<name>-v38-<width>` and generates `src/data/travel-photographs.ts` (slots, alt text from the manifest,
focal point). `photo()` consults it before the V31 and V24 registries; `Picture.astro` reads the widths,
intrinsic size and focal point, and `largestImage()` gives social previews the right file. Slot map:
maldives (the dhow master, since 1 Nov 2026; the old pier master is retired), seychelles, dubai, europe, yacht, corporate (executive), `safari-uganda` +
`safari-family` + `journal-safari` (East Africa), `reset` + `hero-maldives` (Private Island Reset
journey), `celebration` (Celebration in Two Acts journey). The pictures are illustrative AI
photographs: alt text describes the scene and never names a resort, hotel or yacht. The PNG
masters stay untouched (`tests/travel-photographs.test.mjs` checks their SHA-256). Re-run the script
(add `--force` to re-encode) if a master or focal point changes.

## Professional typography, compact rhythm and exact seams — 25 October 2026

The owner asked for bolder, more powerful and less obtrusive section styling, pro-level
type, smaller cards so pages scroll faster, and a mobile hero→Who We Are join that is
completely invisible. `website/src/styles/refine.css` carried it (its typography moved to `type.css` on 28 October 2026; it now holds spacing and layout only):
Archivo only, heavier display weights (h1/h2 800, h3 700, light-on-dark body 450),
tighter tracking, `text-wrap: balance/pretty`, tabular prices, shorter card pictures
(16:10 / 16:9) and smaller section, card and page-hero spacing. This updates the earlier
“700 only for large headlines” note; the typeface rule (Archivo only) is unchanged.
The join colours are sampled from the real artwork edge by `website/scripts/sample-seam.mjs`
into `src/styles/seam-colors.css`; re-run it if the Who We Are art changes. Regeneration
prompts for the “A world of places.” lettering are in
`website/source-assets/v38-who-lettering-prompt/PROMPT.md`.

## Isolated HD headings and native Section 02 — 25 October 2026

The owner next removed “Personally curated.” from the section-one headline only
and requested regenerated smooth isolated lettering, a stronger Who We Are
heading with animation, and the same background. V37 uses separate desktop and
mobile title art, native Who We Are paragraphs/button/services and localized
cleanup masks over the original background. Exact prompts and implementation
notes are in `website/source-assets/v37-hd-lettering/ARTWORK.md`. The hero H1 is
now “Extraordinary journeys.”; the full `site.tagline` stays in the opening,
footer, search and structured data. Keep the backgrounds and static leopard.
Title motion waits for preloader readiness and viewport entry, runs once, and
is removed for reduced motion. This owner instruction supersedes the earlier
three-line hero and full-artboard Section 02 implementation.

## Photographic headline lettering and opening joins — 25 October 2026

The owner next requested regenerated section-one/header lettering with visuals
inside it and a continuous blend through section two and onward. V36 uses new
transparent typographic artwork for the exact primary hero tagline and “Your next
escape.”, with illustrated destination scenes inside the letters. Masters and
exact prompts are in `website/source-assets/v36-immersive-lettering/`. These
explicit owner instructions authorize the new visual heading style; semantic
copy and native Archivo fallbacks remain unchanged. `opening-seams.css` samples
the actual section-two top edge for the first join and fades its bottom into
the existing coastal introduction. Keep the real logo, native navigation,
static leopard, all business data and permanent preloader. Do not replace the
navigation labels with raster artwork.

## Section 02 approved reference — 25 October 2026

The owner approved the vivid gradient-blended desktop/mobile Who We Are artwork
and explicitly requested identical background, designed text and symbols directly
after section one. `WhoWeAre.astro` uses those exact artboards and a real Discover
Pardus link. Masters, provenance and lossless-pixel checks are documented in
`website/source-assets/v35-who-we-are/ARTWORK.md`. This owner instruction overrides
the older visual-heading font restriction for this section only. Semantic copy
remains native HTML. Enlarged text, no JavaScript, image failure, forced colours
and print receive readable normal-flow text. Do not remove this fallback or the
permanent preloader. The existing hero and remaining homepage sections are unchanged.

## Current homepage reference — photographic coast, 24 October 2026

The owner subsequently requested a more polished mobile homepage, 20+ generated symbols, transparent designed headline images and animation. V34 implements that request with new phone hero/coast artwork, two transparent Archivo-inspired headline lockups, and 24 navy/ivory/brass travel illustrations. These are decorative raster illustrations, explicitly requested by the owner; functional control icons remain SVG. Generated headline art visually replaces the first two headings after decoding, while their exact real text remains the semantic heading, the image-error/no-JavaScript fallback and the enlarged-text version. New sources and exact prompts live in `website/source-assets/v34-mobile-illustrated/`. Keep the real Pardus logo and all business facts. The leopard stays static; animation belongs to lettering and illustrated UI entry/selection, with reduced-motion support.

After the Unfolding Earth rebuild, the owner requested a more photographic background and a less compact 100% zoom layout, approved matching desktop and mobile images, and asked to blend section one into a newly generated section two background and push main. The current art is a calm right-facing leopard walking on a pale stone ledge above an Indian Ocean coast, Dubai and savannah. Masters and exact prompts are in `website/source-assets/v33-photographic-coast/`. V32 masters remain available as history.

The first section has live text and controls over clean art. Phones use the complete portrait: only its empty sky overlaps the normal-flow copy, so wrapping and enlarged text push the animal safely lower. Tablet copy also uses normal flow. Desktop typography, logo and actions are capped at restrained sizes. The art is static. Section two continues pale stone into a coastal cove, then deepens into the existing destination stage. Keep the preloader, tagline, shared navigation, verified prices and contacts. Later sections retain their design. These owner instructions supersede the retired V31 atlas/pins/price-dock/pill-button/phone-first-screen geometry; validate the current measured outline and responsive flow instead.

## HARD RULE: the Pardus preloader is permanent, on every page

The animated brand opening (the "preloader") must be present on **every page of every build, from now on, with no exceptions**. Never remove it, disable it, make it conditional, replace it with a plain loader, or add an opt-out to `Layout.astro`. This was set by the site owner on 14 October 2026 after the V29 release removed it, and extended the same day to every page.

How it behaves (smart, not repetitive):

- **First page of a visit (any page):** the full V25 sequence: the approved logo draws itself (leopard trace, wordmark, aircraft, tagline) over a meridian globe and route arcs, then two curtains part onto the page.
- **Every page after that:** a quick version of the same sequence. The curtains are already closed when the page appears, the logo draws in about a second, the name of the page is shown, and the curtains part as soon as the page is actually ready (fonts and first photograph decoded, never past a deadline).
- **Leaving:** clicking an internal link closes the curtains first, so leaving and arriving read as one continuous move. New tabs, modified clicks, downloads and in-page links are left alone.
- Skip introduction (full version), Escape, and failsafe timers always release the visitor. Visitors who prefer reduced motion get a still brand screen, never nothing. The back/forward cache never shows a closed page.

Source of truth:

- `website/src/components/CinematicIntro.astro` (markup)
- `website/src/styles/preloader.css` (styling, quick version, leaving curtains)
- `website/src/scripts/preloader.ts` (timing, readiness, skip, leaving, failsafe, once-per-tab key `pardus-intro-v30`)
- `website/src/layouts/Layout.astro` renders it unconditionally and carries the inline bootstrap that picks full or quick before first paint. Pages may pass a `label` (the name shown while the page opens); they may not switch it off.

Allowed, because they keep the preloader in place: changing its timing, artwork, copy or labels; making the quick version quicker; improving how it decides when a page is ready.

Not allowed: deleting any of the files above, making the markup conditional, removing it from any exported page, or shipping a release where `website/tests/preloader.test.mjs` fails. If a redesign conflicts with the preloader, change the redesign.

Before every release, run `cd website && npm test` after the export. It checks that every exported page contains the preloader.

## Other standing rules

- One primary tagline, **"Extraordinary journeys. Personally curated."** (`site.tagline` in `website/src/data/site.ts`), is used with the logo: hero headline, preloader, footer, search description and structured data. Do not introduce competing taglines; service lines such as "You choose where. We arrange the rest." stay inside the pages that explain the service.
- One navigation on every page, from `navigation` in `site.ts` (Destinations, Signature journeys, Our difference, Corporate travel, Journal) with **Plan your escape** as the single prominent action. Saved trips stay secondary. `website/tests/site-review.test.mjs` checks every exported page.
- The enquiry form requires a name and an email, offers phone or WhatsApp, and delivers online (with a confirmation) once `site.enquiryEndpoint` is set; until then it prepares an email draft. Saving a copy is optional, never the main route.
- Trust content is real or absent: no invented testimonials, accreditation badges, partner logos, licences, phone numbers or policies. Verified company details go in `site.credentials`, a verified phone in `site.phone`; nothing renders until they are set.
- The hero must never be covered by its own content: no text, button, price bar or header control may touch the leopard at any screen size. Since V31 the hero is one owner-approved artwork (`website/source-assets/v31-hero/`, a leopard in left profile) shown at its native aspect ratio, and the leopard's outline is a list of measured rectangles in `Hero.astro` (`outline`, in picture percentages for the landscape and portrait art). If the artwork changes, measure and correct the outline. `website/tests/browser-smoke.py` (phase `leopard`) checks it at 19 screen sizes. Never crop the head, ears, whiskers or paws.
- The hero leopard is **calm** and never watches the visitor. Its only motion is a very slow scale of the picture, 1.00 to 1.03 and back over about 20 s each way. Since 15 October 2026 it must **never** glow, **never** follow the visitor (pointer, finger, tilted phone or scroll) and **never** react to a touch or buzz the phone; the site owner found that unsettling for some clients. Pause scene and reduced motion show the complete still picture. (On phones and PCs the five-photograph rotation of 31 October and 11 November 2026, at the top of this file, dissolves between pictures on a timer; the animal itself is still never animated.) `website/tests/browser-smoke.py` phase `life` and `website/tests/hero-and-picker.test.mjs` enforce it. Making it calmer is always allowed. Removing the leopard, or turning it to face the visitor, is not.
- The hero pins (Dubai, Maldives, private yacht) sit on the travel scenes in the leopard's coat and place themselves. They must never touch the copy, buttons, price bar, header, each other, or the leopard's head, paws, jet or flight lines (the `keep: true` parts of the outline; phase `pins`). Add or move a pin by its picture coordinates in `Hero.astro`; do not hard-code screen positions.
- Buttons use one system in `base.css` (round arrow on every trailing arrow, press and focus states). The phone first screen must hold the headline, leopard, three priced destinations and both buttons (phase `phone`); on phones the buttons stand on the lagoon below the paws and the price tiles sit below the picture, never on the animal.
- No text may spill out of a button, tile, card, pin label, chip or link, nothing may scroll a page sideways, and tap targets are at least 44 by 44 px. `website/tests/mobile-fit.py` checks all pages at six phone widths (320 to 430 px) and at 200% text size; run it with the browser smoke test before every release. A label that does not fit wraps; it never pushes a button's arrow out of the pill.
- Typography is Sky Text (reading and interface) with MTN Brighter Sans Bold (display and figures), set by the owner on 26 October 2026; see the Type system section above. Further families are added only on the owner’s instruction, through the role tokens in `base.css`. See `website/FONT_MOTION_NOTES.md`.
- No emoji anywhere on the site. Icons are inline SVG symbols (see `website/src/components/Icon.astro`). Do not use text glyphs such as arrows or bullets as icons.
- Edit the Astro source in `website/`. The HTML and assets at the repository root are generated GitHub Pages output; commit source and generated output together (see README.md).
- Keep the approved logo, offer data (`website/src/data/offers.ts`) and verified travel-desk content unchanged unless asked.
