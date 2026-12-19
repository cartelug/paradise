# Track the sunrise horizon in the window shot's frames (row with the strongest red-over-blue band), per format,
# so the globe's limb can take the horizon's place exactly. Called by prepare.mjs; writes assets/frames/window/horizon.json.
import sys, json, os, numpy as np
from PIL import Image
root = sys.argv[1]; out = {}
for fmt in ['9x16', '16x9', '1x1']:
    d = os.path.join(root, fmt)
    if not os.path.isdir(d): continue
    n = len([f for f in os.listdir(d) if f.endswith('.jpg')]); ys = []
    for i in range(n):
        im = np.asarray(Image.open(os.path.join(d, f'{i:04d}.jpg')).convert('RGB').resize((64, 128)), dtype=np.float32)
        row = (im[:, :, 0] - im[:, :, 2]).mean(1); k = int(np.argmax(row))
        ys.append(round((k + 0.5) / 128, 4) if row[k] > 25 else None)
    out[fmt] = ys
json.dump(out, open(os.path.join(root, 'horizon.json'), 'w'))
print('horizon tracked:', {k: v[-1] for k, v in out.items()})
