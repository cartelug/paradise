# /// script
# dependencies = ["numpy", "soundfile"]
# ///
# Cut the 15 s music edit from "Let's Move" (Mixkit 836, the same track as the 29 s film) and write audio/music.wav +
# beats.json. The track is exactly 120 bpm with beats at 0.030 + 0.5 k s (see ../pardus-leave-ordinary/audio/tools/).
# Segments: track beats 24-40 (the last half-phrase of the build, the drop on beat 32), then 184 to the ending (the final
# hit on 192). The join keeps the phrase position (40 = 184 = 8 mod 16) and the loudness (-9.8 dB RMS before, -9.6 after),
# so film beats are: drop b8, join b16, final hit b24. Run from this film's directory:
#   uv run audio/tools/cut_edit.py
import json, subprocess, numpy as np, soundfile as sf
SR = 48000; P = 0.5; T0 = 0.030
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', '../pardus-leave-ordinary/audio/source/836.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
y = np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
start = T0 + 24 * P - 0.03                                   # 0.03 s of lead-in, so film beat 0 sits at 0.030 s
segs = [(start, T0 + 40 * P), (T0 + 184 * P, 99.0)]         # seconds in the track
xf = int(0.008 * SR); r = np.sin(np.linspace(0, np.pi / 2, xf)) ** 2
out = None
for a, b in segs:
    p = y[:, int(round(a * SR)):int(round(b * SR)) + xf]
    out = p if out is None else np.concatenate([out[:, :-xf], out[:, -xf:] * r[::-1] + p[:, :xf] * r, p[:, xf:]], axis=1)
dur = sum(b - a for a, b in segs)
out = out[:, :int(round(dur * SR))]
# This build is the louder half of the 29 s film's (about -25 dB RMS a beat against -10 after the drop): lift it 6 dB
# so the opening words carry on a phone, stepping back to unity 25 ms before the drop's attack (film 4.03 s).
drop = (T0 + 32 * P) - start
g = np.full(out.shape[1], 10 ** (6 / 20)); k0, k1 = int((drop - 0.03) * SR), int((drop - 0.005) * SR)
g[k0:k1] = 10 ** (np.linspace(6, 0, k1 - k0) / 20); g[k1:] = 1.0
out = out * g
fi = int(0.004 * SR); out[:, :fi] *= np.linspace(0, 1, fi)
fo = int(0.6 * SR); out[:, -fo:] *= np.linspace(1, 0, fo) ** 2
out = out / np.abs(out).max() * 0.89
sf.write('audio/music.wav', out.T, SR, subtype='PCM_24')
off = round((T0 + 24 * P) - start, 5)        # film beat 0 = track beat 24
n = int((dur - off) / P) + 1
beats = [round(off + k * P, 5) for k in range(n)]
grid = {'bpm': 120.0, 'period': P, 'offset': off, 'beats': beats, 'downbeats': beats[::4],
        'sections': [{'name': 'build', 'beat': 0}, {'name': 'drop', 'beat': 8}, {'name': 'join', 'beat': 16}, {'name': 'final hit', 'beat': 24}],
        'duration': round(dur, 4),
        'source': "Mixkit 836 Let's Move (Michael Ramir C.), track beats 24-40 + 184-end on the measured 120 bpm kick grid (audio/tools/cut_edit.py)"}
json.dump(grid, open('beats.json', 'w'), indent=1)
print('duration', round(dur, 3), 'offset', off, 'beats', n)
