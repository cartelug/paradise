# Business card: Saidah Namusoke

Version 2, 18 December 2026. The design canvas is at https://claude.ai/artifact/AGpEmLANz4amrUgAtVmhsx,
and it is private until shared.

## The card: two sides of one journey

- **Front: the passport cover.**
  - The card is deep navy, with a guilloche seal: two engraved rosettes inside a gold-foil hairline,
    like the security engraving on a passport. The seal is drawn in code (`card.html`).
  - The seal frames the approved light Pardus logo, used as supplied. Its gold layer (leopard, flight
    path and “Luxury Escapes”) is foil, and the PARDUS letters print ivory.
  - Below it, “Travel Curated, Around You” is set in foil.
  - A tone-on-tone wave field fills the rest of the face.
- **Back: the window seat.** The back is ivory security-paper waves. It carries:
  - the foil leopard symbol;
  - her name and title;
  - a short foil rule;
  - a labelled contact table (mobile, email and web);
  - an aircraft window with foil rims. The view through it is a QR code that saves her name, title,
    company, mobile, email and website to a phone.
- **Sources.**
  - Name, title, email and website come from `website/src/data/site.ts`.
  - The mobile number was supplied by the user on 18 December 2026.
  - Nothing else is claimed: there is no address, licence or social handle.
  - The founder photograph is not used.

## Files (`out/`, rebuilt by `node build.mjs`)

| File | Use |
| --- | --- |
| `Saidah-Namusoke-business-card.pdf` | The card to share: front and back at real size (85 × 55 mm), foil shown as finished, 600 dpi. Not for printing. |
| `Saidah-Namusoke-card-presentation.pdf` | The design presented in 8 pages: mockups, both faces annotated, the foil plates and the specification. For approval. |
| `Saidah-Namusoke-card-print.pdf` | **Send this to the printer.** 2 pages (front, back), 91 × 61 mm: 85 × 55 mm trim plus 3 mm bleed. All vector, fonts embedded. Foil areas carry their gold colour. |
| `Saidah-Namusoke-card-foil-plate.pdf` | **Send this with it.** The foil artwork: foil areas in solid black, same size and position. All vector. |
| `Saidah-Namusoke-card-cropmarks.pdf` | The print pages with crop marks, for printers who ask for them. |
| `Saidah-Namusoke-card-front.png`, `-back.png` | Print proof, trimmed, 600 dpi. |
| `Saidah-Namusoke-card-front-foil.png`, `-back-foil.png` | As finished, with the foil rendered, trimmed, 600 dpi. For WhatsApp and email. |
| `Saidah-Namusoke-card-mockup-hero.jpg`, `-detail.jpg`, `-front.jpg` | Photographic mockups, 3840 × 2160. |
| `Saidah-Namusoke.vcf` | Her contact card, to attach to emails. |
| `preview-guides.png` | Trim (red) and 4 mm safe area (blue), for checking. |

## Print specification

- **Size:** 85 × 55 mm trim, 3 mm bleed, all text and the code inside a 4 mm safe area. Corners can be
  square, or 2 mm round as in the mockups.
- **Stock:** 600 gsm cotton, or two 350 gsm sheets duplexed so one face is navy and the other ivory.
  Soft-touch matte on the navy face.
- **Foil:**
  - One gold foil from the foil plate: a soft champagne gold, not a yellow one.
  - Foil lines are at least 0.18 mm.
  - The title, labels and company line are printed gold ink (`#a2761a`), not foil, because they are
    too small for foil.
- **Edges:** gilded gold edges, as in the mockups.
- **Colour:**
  - The PDFs are RGB. Ask the printer to convert to CMYK and send a proof.
  - Navy `#0b1d35` should stay deep, not purple.
  - The engraved patterns are fine tone-on-tone lines that may soften on press, which is intended.
- **QR code:**
  - 17.2 mm, with a 4-module quiet zone (modules 0.32 mm). Do not shrink it.
  - It scans from the print PDF rendered at 150, 300 and 600 dpi.
  - Test the printed proof with a phone.

## How it is built

- `card.html` is the artwork. It has three modes:
  - plain: the flat print colours;
  - `?finish=foil`: the foil rendered, with paper texture, for presentation;
  - `?mask=foil`: the foil plate.

  Add `?guides` to show the trim and safe area.
- `mockup.html?scene=hero|detail|front` lays the foil renders on travertine or navy felt, in CSS 3-D.
- `presentation.html` is the presentation PDF.
- `build.mjs` serves the folder locally (`serve.mjs`; CSS masks refuse `file://`) and prints every file
  in `out/`. Run `node build.mjs print` (or `pngs`, `card`, `mockups`, `presentation`, `guides`) for one stage.

## Changing a detail

1. Edit the line in `card.html`. The mobile number is `data-phone` on `<body>`.
2. Make the same change in `Saidah-Namusoke.vcf` and `qr.py`.
3. Run `uv run qr.py`.
4. Run `node build.mjs`.

The fonts in `assets/` are the website's licensed MTN Brighter Sans and Sky Text files, unmodified
(see `website/public/fonts/FONT-LICENSES.txt`). `pardus-light-gold.svg` and `pardus-light-ivory.svg`
are the two colour layers of `pardus-light.svg`, the same paths split by fill so the gold can be foiled.
