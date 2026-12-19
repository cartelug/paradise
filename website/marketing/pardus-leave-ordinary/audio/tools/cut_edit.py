# /// script
# dependencies = ["numpy", "soundfile"]
# ///
# Cut the film's music edit from "Let's Move" (Mixkit 836) on its true grid and write audio/music.wav + beats.json.
# The track is exactly 120 bpm. A synchronous average of the drop over the 0.5 s beat (zero-phase band filters) puts the
# kick/clap attack 30 ms into each beat, the sub-bass swell at 134 ms and the off-beat hats at 285 ms: beats are 0.030 + 0.5 k s.
# Segments are whole phrases: track beats 12-48 (build, the drop on beat 32), then 176 to the ending (final hit on 192).
# Both joins sit on beats = 0 (mod 16), so bars and phrases continue unbroken. Run from the film directory:
#   uv run audio/tools/cut_edit.py
import json, subprocess, numpy as np, soundfile as sf
SR = 48000; P = 0.5; T0 = 0.030
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/source/836.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
y = np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
segs = [(6.0, T0 + 48 * P), (T0 + 176 * P, 99.0)]           # seconds in the track
xf = int(0.008 * SR); r = np.sin(np.linspace(0, np.pi / 2, xf)) ** 2
out = None
for a, b in segs:
    p = y[:, int(round(a * SR)):int(round(b * SR)) + xf]
    out = p if out is None else np.concatenate([out[:, :-xf], out[:, -xf:] * r[::-1] + p[:, :xf] * r, p[:, xf:]], axis=1)
dur = sum(b - a for a, b in segs)
out = out[:, :int(round(dur * SR))]
# The build sits about 12 dB under the drop: lift it 5 dB so the opening words carry on a phone, and step back to unity
# 25 ms before the drop's attack (film 10.03 s), so the drop still lands about 7 dB louder than what led into it.
drop = (T0 + 32 * P) - 6.0
g = np.full(out.shape[1], 10 ** (5 / 20)); k0, k1 = int((drop - 0.03) * SR), int((drop - 0.005) * SR)
g[k0:k1] = 10 ** (np.linspace(5, 0, k1 - k0) / 20); g[k1:] = 1.0
out = out * g
fi = int(0.005 * SR); out[:, :fi] *= np.linspace(0, 1, fi)
fo = int(0.6 * SR); out[:, -fo:] *= np.linspace(1, 0, fo) ** 2
out = out / np.abs(out).max() * 0.89
sf.write('audio/music.wav', out.T, SR, subtype='PCM_24')
off = (T0 + 12 * P) - 6.0                 # film beat 0 = track beat 12
n = int((dur - off) / P) + 1
beats = [round(off + k * P, 5) for k in range(n)]
grid = {'bpm': 120.0, 'period': P, 'offset': round(off, 5), 'beats': beats, 'downbeats': beats[::4],
        'sections': [{'name': 'build', 'beat': 0}, {'name': 'drop', 'beat': 20}, {'name': 'join', 'beat': 36}, {'name': 'final hit', 'beat': 52}],
        'duration': round(dur, 4),
        'source': "Mixkit 836 Let's Move (Michael Ramir C.), track beats 12-48 + 176-end on the measured 120 bpm kick grid (audio/tools/cut_edit.py)"}
json.dump(grid, open('beats.json', 'w'), indent=1)
print('duration', round(dur, 3), 'offset', off, 'beats', n)
