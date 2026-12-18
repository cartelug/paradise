# Business card: Saidah Namusoke

Made on 18 December 2026. The design canvas is at https://claude.ai/artifact/AGpEmLANz4amrUgAtVmhsx,
and it is private until shared.

## The card

- **Front (brand side).** Deep navy with the approved light Pardus logo, used as supplied, over a
  faint gold meridian globe (the website's opening motif). Below it, “Travel Curated, Around You” in MTN Brighter Sans.
- **Back (personal side).** Ivory stock with these lines:
  - Saidah Namusoke
  - Founder and Managing Director
  - +256 758 922 981
  - director@pardusescapes.com
  - pardusescapes.com
  - Pardus Luxury Escapes

  A navy panel on the right carries the gold leopard symbol and a “Save my contact” QR code. Scanning
  it adds her name, title, company, mobile, email and website to a phone's contacts.
- **Sources.**
  - Name, title, email and website come from `website/src/data/site.ts`.
  - The mobile number was supplied by the user on 18 December 2026.
  - Nothing else is claimed: there is no address, licence or social handle.
  - The founder photograph is not used.

## Files (`out/`, rebuilt by `node build.mjs`)

| File | Use |
| --- | --- |
| `Saidah-Namusoke-card-print.pdf` | **Send this to the printer.** 2 pages (front, back), 91 × 61 mm: 85 × 55 mm trim plus 3 mm bleed. Fonts embedded, vector artwork. |
| `Saidah-Namusoke-card-cropmarks.pdf` | The same pages with crop marks, for printers who ask for them. |
| `Saidah-Namusoke-card-front.png`, `-back.png` | Trimmed, 600 dpi, for approvals, WhatsApp and email. |
| `Saidah-Namusoke-card-mockup.jpg` | Both sides as printed cards, 3600 × 2400 px. |
| `Saidah-Namusoke.vcf` | Her contact card, to attach to emails. |
| `preview-guides.png` | Trim (red) and 4 mm safe area (blue), for checking. |

## Print specification

- **Size:** 85 × 55 mm. Allow 3 mm bleed; keep content inside a 4 mm safe area, as built.
- **Stock:** 600 gsm cotton, or two 350 gsm sheets duplexed so one face is navy and the other ivory.
- **Finish:**
  - Gold foil on the logo's leopard, “LUXURY ESCAPES”, the tagline, the title and the leopard symbol.
  - Soft-touch matte on the navy face.
  - Optional: gilded gold edges, as shown in the mockup.
- **Colour:** the PDFs are RGB. Ask the printer to convert to CMYK and send a proof. Navy `#0b1d35`
  should stay deep, not purple.
- **QR code:** 18.4 mm with a 4-module quiet zone. Do not shrink it. Test the printed proof with a phone.

## Changing a detail

1. Edit the line in `card.html`. The mobile number is `data-phone` on `<body>`.
2. Make the same change in `Saidah-Namusoke.vcf` and `qr.py`.
3. Run `uv run qr.py`.
4. Run `node build.mjs`.

The fonts in `assets/` are the website's licensed MTN Brighter Sans and Sky Text files, unmodified
(see `website/public/fonts/FONT-LICENSES.txt`).
