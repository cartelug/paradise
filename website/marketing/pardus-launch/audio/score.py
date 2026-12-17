# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Pardus launch film score: “Choose your view.” 112 bpm, 56 beats = 30.0 s, A-flat major / F minor.

    MOTION_REEL_SKILL=<skill> uv run website/marketing/pardus-launch/audio/score.py [--cut 15]

An original, amapiano-inflected bed composed in code (nothing licensed, nothing sampled):
log-drum bass, soft four-on-the-floor kick, swung shakers, rim on 2 and 4, jazzy electric-piano
stabs, a warm pad and a four-note kalimba hook that opens the film and resolves under the logo.

Sections (beats): intro 0-8 (the window opens) · drop 8 · lift 32 · breakdown 40 (the founder)
· groove returns 44 (the offer, chord change at 48) · end card 50-56 on the hook's resolution; last chord rings from 52.

--cut 15 writes the 15 s cutdown edit (28 beats: intro 0-4, drop 4, offer 16, end card 22-28)
into ../pardus-launch-15/ instead.

Writes <film>/audio/music.wav and <film>/beats.json (grid measured on the kick alone).
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal


def _skill_dir():
    if os.environ.get("MOTION_REEL_SKILL"):
        return Path(os.environ["MOTION_REEL_SKILL"])
    found = sorted((Path.home() / ".claude/plugins").glob("**/skills/motion-reel/scripts/dsp.py"))
    if found:
        return found[-1].parent.parent
    sys.exit("set MOTION_REEL_SKILL to the folder that holds the motion-reel SKILL.md")


sys.path.insert(0, str(_skill_dir() / "scripts"))
from dsp import *  # noqa: E402,F403

HERE = Path(__file__).resolve().parent
CUT = "--cut" in sys.argv and sys.argv[sys.argv.index("--cut") + 1] == "15"
FILM = HERE.parent if not CUT else HERE.parent.parent / "pardus-launch-15"
BPM = 112
BEAT = 60 / BPM
BEATS = 28 if CUT else 56
DUR = BEATS * BEAT
N = int(round(SR * DUR))
seed(20261217)


def T(b):
    return b * BEAT


# ---------------------------------------------------------------- instruments

def log_drum(note, length=0.42, gain=1.0, glide=0.0):
    """Amapiano log drum: a woody, pitched 'boing' whose pitch drops onto the note, saturated."""
    n = int(length * SR)
    t = tvec(n)
    f0 = hz(note)
    f = f0 * (1 + 0.55 * np.exp(-t / 0.018)) * (1 + glide * (1 - np.exp(-t / 0.12)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) + 0.35 * np.sin(2 * ph + 0.4) + 0.12 * np.sin(3 * ph)
    wood = filt(rng.standard_normal(n) * np.exp(-t / 0.004), "bandpass", [300, 1800]) * 0.5
    x = (body * np.exp(-t / (length * 0.45)) + wood) * (1 - np.exp(-t / 0.0015))
    x = np.tanh(2.2 * x * gain) / np.tanh(2.2)
    x = peq(x, 180, 3.0, 0.8)
    return filt(x, "lowpass", 2400, 2) * np.clip((length - t) / 0.03, 0, 1)


def kalimba(note, length=1.2):
    """Thumb-piano tine: a pure fundamental, an inharmonic overtone that dies fast, a soft click."""
    n = int(length * SR)
    t = tvec(n)
    f = hz(note)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.55)
    x += 0.30 * np.sin(2 * np.pi * f * 5.93 * t) * np.exp(-t / 0.06)
    x += 0.12 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.25)
    click = filt(rng.standard_normal(n) * np.exp(-t / 0.0012), "bandpass", [2000, 7000]) * 0.15
    return (x + click) * (1 - np.exp(-t / 0.0006)) * np.clip((length - t) / 0.08, 0, 1)


def rim():
    n = int(0.12 * SR)
    t = tvec(n)
    x = np.sin(2 * np.pi * 1650 * t) * np.exp(-t / 0.012) + 0.6 * np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.02)
    x += filt(rng.standard_normal(n) * np.exp(-t / 0.003), "bandpass", [2500, 9000]) * 0.4
    return x


def shaker(acc=1.0):
    n = int(0.085 * SR)
    t = tvec(n)
    x = filt(rng.standard_normal(n), "highpass", 6000) * np.sin(np.pi * np.clip(t / 0.085, 0, 1)) ** 2
    return x * acc


def epiano(notes, length, bright=1.0):
    """Electric-piano stab (FM, two operators) with a soft tremolo."""
    n = int(length * SR)
    t = tvec(n)
    x = np.zeros(n)
    for nt in notes:
        f = hz(nt)
        mod = (1.6 * bright) * np.exp(-t / 0.18) * np.sin(2 * np.pi * f * t)
        x += np.sin(2 * np.pi * f * t + mod) + 0.15 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.3)
    x *= (1 + 0.08 * np.sin(2 * np.pi * 5.2 * t))
    return x / len(notes) * np.exp(-t / (0.6 * length + 0.15)) * (1 - np.exp(-t / 0.003)) * np.clip((length - t) / 0.04, 0, 1)


def swell(length, f0=200, f1=6000):
    """Soft reversed-cymbal style swell into a section."""
    n = int(length * SR)
    p = np.linspace(0, 1, n)
    x = sweep_filter(rng.standard_normal(n), f0 * (f1 / f0) ** p, "bandpass", 0.9)
    return x * p ** 2.6


# ---------------------------------------------------------------- harmony (one chord per bar)

CH = {
    "Dbmaj9": (["Db3", "F3", "Ab3", "C4", "Eb4"], "Db2"),
    "Cm7": (["C3", "Eb3", "G3", "Bb3", "D4"], "C2"),
    "Fm9": (["F3", "Ab3", "C4", "Eb4", "G4"], "F2"),
    "Eb6": (["Eb3", "G3", "Bb3", "C4", "F4"], "Eb2"),
    "Bbm9": (["Bb2", "Db3", "F3", "Ab3", "C4"], "Bb1"),
    "Abmaj9": (["Ab2", "C3", "Eb3", "G3", "Bb3"], "Ab1"),
}
LOOP = ["Dbmaj9", "Cm7", "Fm9", "Eb6"]


def chord_name(b):
    bar = int(b // 4)
    if CUT:
        if b >= 24:
            return "Abmaj9"
        if b >= 20:
            return "Dbmaj9"
        if b >= 16:
            return "Bbm9"
        return LOOP[bar % 4]
    if b >= 52:
        return "Abmaj9"
    if b >= 48:
        return "Dbmaj9"
    if 40 <= b < 44:
        return "Bbm9"
    return LOOP[bar % 4]


def chord(b):
    return CH[chord_name(b)]


# the hook: four notes, rising, answered (Ab4 C5 Eb5 F5 ... Eb5)
HOOK = [("Ab4", 0.0), ("C5", 0.5), ("Eb5", 1.0), ("F5", 1.75), ("Eb5", 2.5)]
HOOK_END = [("Ab4", 0.0), ("C5", 0.5), ("Eb5", 1.0), ("G5", 1.75), ("Ab5", 2.5)]   # resolves home

# log-drum figure per bar: (position, octave offset, length in beats, gain, glide)
LOG = [(0.0, 0, 0.9, 0.95, 0.0), (0.75, 0, 0.5, 0.6, 0.0), (1.5, 1, 0.6, 0.7, -0.08),
       (2.5, 0, 0.7, 0.85, 0.0), (3.25, 1, 0.5, 0.55, 0.0), (3.5, 0, 0.45, 0.6, 0.0)]


def main():
    drums, perc, bass, keys_, lead, fx, kicks = (Bus(DUR, BPM) for _ in range(7))

    if CUT:   # 15 s: the drop reveals the leopard (b4), four views, the offer (b16), end card on the hook's resolution (b22)
        INTRO, GROOVE = (0, 4), [(4, 16), (16, 24)]
        LIFT, BREAK = (12, 16), None
        END, RING = 22, 24
        HOOKS = [(0, HOOK), (8, HOOK), (22, HOOK_END)]
    else:
        INTRO, GROOVE = (0, 8), [(8, 40), (44, 52)]
        LIFT, BREAK = (32, 40), (40, 44)
        END, RING = 50, 52
        HOOKS = [(0, HOOK), (16, HOOK), (24, HOOK), (40.5, HOOK), (50, HOOK_END)]

    def in_groove(b):
        return any(a <= b < z for a, z in GROOVE)

    def lifted(b):
        return LIFT is not None and LIFT[0] <= b < LIFT[1]

    # ---- pad under everything (warm, slow), one chord per bar; softer in the groove
    for bar in range(BEATS // 4):
        b = bar * 4
        notes, _ = chord(b)
        g = 0.3 if not in_groove(b) else 0.09
        if b >= RING:
            keys_.add(pad_chord(notes, T(BEATS - b) + 0.4, (900, 2600), attack=0.4, release=1.0), b, 0.2)
            break
        keys_.add(pad_chord(notes, T(4) + 0.25, 1400 if not lifted(b) else 2200, attack=0.25, release=0.3), b, g)

    # ---- intro: kalimba hook alone over the pad, shaker creeping in, a swell into the drop
    i0, i1 = INTRO
    for b in np.arange(i1 / 2, i1, 0.5):
        drums.add(shaker(0.6), b + 0.25, 0.08, pan=0.3)
    fx.add(swell(T(i1 - i0 - 1)), i0 + 1, 0.12)
    keys_.add(epiano(chord(0)[0][1:], T(1.5), 0.6), 0, 0.22)
    if i1 - i0 >= 8:
        keys_.add(epiano(chord(4)[0][1:], T(2.0), 0.7), 4, 0.2)
    fx.add(riser(T(min(3, i1 - i0 - 0.5))), i1 - min(3, i1 - i0 - 0.5), 0.1)

    # ---- the hook statements
    for start, motif in HOOKS:
        for nt, pos in motif:
            ln = 2.4 if (motif is HOOK_END and pos == 2.5) else 1.1
            lead.add(kalimba(nt, ln), start + pos, 0.34, pan=0.18)
            lead.add(kalimba(nt, ln) * 0.5, start + pos + 0.5, 0.08, pan=-0.3)   # a soft echo

    # ---- the groove
    for b in range(BEATS):
        if not in_groove(b):
            continue
        drums.add(kick(soft=True), b, 0.48)
        kicks.add(kick(), b, 1.0)
        if b % 2 == 1:
            perc.add(rim(), b, 0.22, pan=-0.12)
            if lifted(b):
                drums.add(clap(tight=True), b, 0.28, pan=0.08)
        # swung 16th shakers, accented off-beats
        for k, pos in enumerate((0.0, 0.27, 0.5, 0.77)):
            acc = 1.0 if k == 2 else (0.55 if k % 2 else 0.4)
            drums.add(shaker(acc), b + pos, 0.16 if lifted(b) else 0.12, pan=0.28)
        if lifted(b):
            drums.add(hat(open_=(b % 4 == 3)), b + 0.5, 0.1, pan=-0.25)

    # log drum follows the bar's root
    for bar in range(BEATS // 4):
        b0 = bar * 4
        root = chord(b0)[1]
        root_up = note_name(midi(root) + 12)
        for pos, octv, ln, g, gl in LOG:
            b = b0 + pos
            if not in_groove(b):
                continue
            nt = root_up if octv else root
            bass.add(log_drum(nt, T(ln), 1.0 if lifted(b) else 0.85, gl), b, 0.5 * g)

    # electric-piano stabs: syncopated (the 'and' of 1, beat 2.75, the 'and' of 3)
    for bar in range(BEATS // 4):
        b0 = bar * 4
        notes = chord(b0)[0]
        up = [note_name(midi(x) + 12) for x in notes[1:4]]
        for pos, g in ((0.5, 0.18), (1.75, 0.12), (2.5, 0.16), (3.75, 0.1)):
            b = b0 + pos
            if in_groove(b):
                keys_.add(epiano(up, T(0.45), 1.2 if lifted(b) else 0.9), b, g, pan=-0.2 if pos % 1 else 0.2)

    # ---- drop: a sub drop and a log-drum slam
    drop = GROOVE[0][0]
    fx.add(sub_drop(1.1, 70, 32), drop, 0.5)
    fx.add(swell(T(1.5), 400, 9000), drop - 1.5, 0.08)

    # ---- breakdown (30 s only): drums out, pad + hook; a swell back into the offer
    if BREAK:
        fx.add(swell(T(2.0), 300, 7000), BREAK[1] - 2, 0.12)
        keys_.add(epiano(chord(40)[0][1:], T(2.0), 0.7), BREAK[0], 0.2)

    # ---- end card: low log drum + sub at END, last chord rings from RING with a final hook tone
    bass.add(log_drum(chord(END)[1], T(1.6), 1.0), END, 0.55)
    fx.add(sub_drop(1.6, 64, 28), END, 0.45)
    keys_.add(epiano(chord(RING)[0][1:], T(BEATS - RING), 0.5), RING, 0.22)
    bass.add(log_drum(chord(RING)[1], T(2.5), 0.8), RING, 0.4)

    # ---- mix: kick pump, room, a soft fade on the last 0.6 s
    kick_t = [T(b) for b in range(BEATS) if in_groove(b)]
    pump = sidechain(kick_t, bass.x.shape[1], 0.35, 0.09)
    ir = reverb_ir(1.8, 0.45)
    wet_src = lead.x * 0.5 + keys_.x * 0.3 + perc.x * 0.15
    wet = np.stack([signal.fftconvolve(wet_src[c], ir[c])[: wet_src.shape[1]] for c in range(2)])
    bed = drums.x * 0.85 + perc.x * 0.8 + bass.x * 1.0 + keys_.x * pump * 1.15 + lead.x * 1.3 + fx.x * 0.7 + wet * 0.4
    bed = np.stack([filt(ch, "highpass", 26) for ch in bed])[:, :N]
    bed /= np.abs(bed).max() + 1e-9
    bed *= 0.5
    fade = int(0.6 * SR)
    bed[:, -fade:] *= np.linspace(1, 0, fade) ** 1.5
    (FILM / "audio").mkdir(parents=True, exist_ok=True)
    sf.write(FILM / "audio" / "music.wav", bed.T, SR, subtype="PCM_24")

    grid_src = kicks.x[:, :N].mean(axis=0)   # the kick sits exactly on the beat
    grid = measure_beats(grid_src, SR, BPM, n_beats=BEATS + 1)
    bar_rms = [float(np.sqrt((bed[:, int(T(b) * SR):int(T(b + 4) * SR)] ** 2).mean())) for b in range(0, BEATS, 4)]
    sections = ([{"name": "intro", "beat": 0}, {"name": "main", "beat": 4}, {"name": "offer", "beat": 16},
                 {"name": "end", "beat": 22}] if CUT else
                [{"name": "intro", "beat": 0}, {"name": "main", "beat": 8}, {"name": "lift", "beat": 32},
                 {"name": "break", "beat": 40}, {"name": "offer", "beat": 44}, {"name": "end", "beat": 50}])
    grid.update({"designed_bpm": BPM, "downbeats": grid["beats"][::4], "sections": sections,
                 "bar_energy": [round(x, 4) for x in bar_rms], "duration": round(DUR, 4),
                 "source": "pardus-launch/audio/score.py kick stem, measured"})
    (FILM / "beats.json").write_text(json.dumps(grid, indent=1))
    print(f"{FILM.name}: {DUR:.2f} s, grid {grid['bpm']} bpm, offset {grid['offset'] * 1000:.1f} ms, "
          f"{grid['fit_inliers']} inliers, rms {grid['fit_residual_ms']} ms")


if __name__ == "__main__":
    main()
