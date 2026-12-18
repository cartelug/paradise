# /// script
# dependencies = ["segno"]
# ///
"""Writes the save-contact QR code on the back of Saidah Namusoke's card (assets/qr-vcard.svg).

    uv run website/marketing/business-card/qr.py

The code holds a compact vCard with the same details as Saidah-Namusoke.vcf. Error correction L
keeps it at version 9 (53 modules), so at 18.4 mm each module is about 0.35 mm, which phones read
easily on a printed card. Change a detail here, in Saidah-Namusoke.vcf and in card.html together,
then run node build.mjs.
"""
from pathlib import Path

import segno

HERE = Path(__file__).resolve().parent
VCARD = "\n".join([
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Namusoke;Saidah",
    "FN:Saidah Namusoke",
    "ORG:Pardus Luxury Escapes",
    "TITLE:Founder and Managing Director",
    "TEL;TYPE=CELL:+256758922981",
    "EMAIL:director@pardusescapes.com",
    "URL:https://pardusescapes.com",
    "END:VCARD",
])

qr = segno.make(VCARD, error="l", micro=False)
qr.save(HERE / "assets" / "qr-vcard.svg", border=0, dark="#0b1d35", light=None, xmldecl=False, nl=False)
print(f"assets/qr-vcard.svg: version {qr.version}, {qr.symbol_size(border=0)[0]} modules")
