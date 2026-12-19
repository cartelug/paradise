# /// script
# dependencies = ["librosa>=0.10", "numpy", "soundfile"]
# ///
# Cut on the fitted grid in beats. segs: [[from_beat, to_beat|null]], tail = seconds for the open end.
import sys, json, numpy as np, librosa, soundfile as sf
SR = 48000
grid = json.load(open(sys.argv[1])); cfg = json.load(open(sys.argv[2])); out = {}
for key, v in cfg.items():
    g = grid[v['grid']]; P, t0 = g['beat'], g['t0']
    y, _ = librosa.load(g['track'], sr=SR, mono=False)
    if y.ndim == 1: y = np.stack([y, y])
    xf = int(0.010 * SR); r = np.sin(np.linspace(0, np.pi / 2, xf)) ** 2
    o, t, joins = None, 0.0, []
    for a, b in v['segs']:
        ta = t0 + a * P; tb = t0 + b * P if b is not None else v['tail']
        p = y[:, int(round(ta * SR)):int(round(tb * SR)) + xf].copy()
        joins.append({'film_s': round(t, 4), 'film_beat': round(t / P, 3), 'track_beat': a, 'track_s': round(ta, 4)})
        o = p if o is None else np.concatenate([o[:, :-xf], o[:, -xf:] * r[::-1] + p[:, :xf] * r, p[:, xf:]], axis=1)
        t += tb - ta
    o = o[:, :int(round(t * SR))]
    if v.get('fade'): m = int(v['fade'] * SR); o[:, -m:] *= np.linspace(1, 0, m) ** 2
    fi = int(0.004 * SR); o[:, :fi] *= np.linspace(0, 1, fi)
    o = o / np.abs(o).max() * 0.89
    sf.write(v['out'], o.T, SR)
    out[key] = {'track': g['track'], 'bpm': round(60 / P, 3), 'beat': P, 'duration': round(t, 3), 'joins': joins,
                'events_film_beats': {k: round(x - v['segs'][0][0], 2) if x < (v['segs'][0][1] or 1e9) else None for k, x in v.get('events', {}).items()}}
    print(key, json.dumps(out[key]))
json.dump(out, open(sys.argv[3], 'w'), indent=1)
