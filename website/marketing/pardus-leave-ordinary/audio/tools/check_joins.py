# /// script
# dependencies = ["librosa>=0.10", "numpy"]
# ///
# Harmonic check of each join: chroma of the 4 beats we jump to vs the 4 beats that would naturally have followed.
import sys, json, numpy as np, librosa
grid = json.load(open(sys.argv[1])); cfg = json.load(open(sys.argv[2]))
for key, v in cfg.items():
    g = grid[v['grid']]; P, t0 = g['beat'], g['t0']
    y, sr = librosa.load(g['track'], sr=22050)
    C = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=512); ct = librosa.times_like(C[0], sr=sr, hop_length=512)
    def ch(b0, n=4):
        m = (ct >= t0 + b0 * P) & (ct < t0 + (b0 + n) * P); c = C[:, m].mean(1); return c / np.linalg.norm(c)
    segs = v['segs']
    for (a, e), (s, _) in zip(segs, segs[1:]):
        for n in (4, 8, 16):
            nat, jump = ch(e, n), ch(s, n)
            print(f'{key} join {e}->{s} n={n:2d}: jump~natural {nat @ jump:.3f}   (shift tests:', ' '.join(f'{d:+d}:{ch(s + d, n) @ nat:.3f}' for d in (-8, -4, 4, 8)), ')')
