# /// script
# dependencies = ["librosa>=0.10", "numpy", "soundfile", "scipy"]
# ///
# Fit an exact constant-tempo grid (period P, phase t0) by maximising onset strength on the grid,
# then cut segments on whole bars of that grid.
import sys, json, numpy as np, librosa, soundfile as sf
SR = 48000; HOP = 96
def fit(mono, bpm0):
    oenv = librosa.onset.onset_strength(y=mono, sr=SR, hop_length=HOP, fmax=160, n_mels=32)
    from scipy.ndimage import gaussian_filter1d
    oenv = gaussian_filter1d(oenv, 4); oenv = oenv / oenv.max(); fps = SR / HOP; n = len(oenv)
    best = (-1, None, None)
    for P in np.linspace(60 / bpm0 * 0.996, 60 / bpm0 * 1.004, 321):
        ks = np.arange(0, (n / fps) / P)
        for ph in np.linspace(0, P, 200, endpoint=False):
            idx = np.round((ph + ks * P) * fps).astype(int); idx = idx[idx < n]
            s = oenv[idx].mean()
            if s > best[0]: best = (s, P, ph)
    s, P, ph = best
    # refine phase finely
    ks = np.arange(0, (n / fps) / P)
    for ph2 in np.linspace(ph - 0.01, ph + 0.01, 81):
        idx = np.round((ph2 + ks * P) * fps).astype(int); idx = idx[(idx < n) & (idx >= 0)]
        s2 = oenv[idx].mean()
        if s2 > s: s, ph = s2, ph2
    ks = np.arange(0, (n / fps) / P); drift = []
    for q in range(4):
        sel = ks[(ks >= q * len(ks) / 4) & (ks < (q + 1) * len(ks) / 4)]
        offs = []
        for k in sel:
            c = int(round((ph + k * P) * fps)); w = oenv[max(0, c - 20):c + 21]
            if len(w) == 41 and w.max() > 0.15: offs.append((np.argmax(w) - 20) / fps)
        drift.append(round(float(np.median(offs)) * 1000, 1) if offs else None)
    print('   drift ms by quarter', drift)
    return P, ph, s
def run(path, bpm0, segs, out, tail=None, fade=0.0, bar_offset=0, xf=0.010):
    y, _ = librosa.load(path, sr=SR, mono=False)
    if y.ndim == 1: y = np.stack([y, y])
    P, ph, s = fit(y.mean(0), bpm0)
    # downbeat: the phase of bar 1 is the beat nearest the first strong beat; use bar_offset beats
    t0 = ph + bar_offset * P
    bar = 4 * P
    parts, joins, t = [], [], 0.0
    for a, b in segs:
        ta = t0 + a * bar; tb = t0 + b * bar if b is not None else tail
        parts.append(y[:, int(round(ta * SR)):int(round(tb * SR)) + int(xf * SR)].copy())
        joins.append({'film': round(t, 4), 'track': round(ta, 4), 'bar': a}); t += tb - ta
    n = int(xf * SR); r = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    o = parts[0]
    for p in parts[1:]:
        o = np.concatenate([o[:, :-n], o[:, -n:] * r[::-1] + p[:, :n] * r, p[:, n:]], axis=1)
    o = o[:, :int(round(t * SR))]
    if fade: m = int(fade * SR); o[:, -m:] *= np.linspace(1, 0, m) ** 2
    o = o / np.abs(o).max() * 0.89
    sf.write(out, o.T, SR)
    return {'track': path, 'bpm': round(60 / P, 4), 'beat': P, 't0': t0, 'score': round(float(s), 4), 'duration': round(t, 4), 'joins': joins}
cfg = json.load(open(sys.argv[1])); res = {}
for k, v in cfg.items():
    res[k] = run(v['path'], v['bpm'], [tuple(x) for x in v['segs']], v['out'], v.get('tail'), v.get('fade', 0), v.get('bar_offset', 0))
    print(k, json.dumps(res[k]))
json.dump(res, open(sys.argv[2], 'w'), indent=1)
