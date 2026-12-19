# /// script
# dependencies = ["shapely>=2", "numpy"]
# ///
# Halftone land dots on a Fibonacci sphere, plus simplified coastlines, from Natural Earth 50m land (public domain).
# Inputs: ne_50m_land.geojson as land50.json, from https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson
# Run in a scratch folder: uv run globe_dots.py, then copy globe.json to ../assets/globe.json.
import json, numpy as np
from shapely.geometry import shape, Point
from shapely import prepared, simplify
from shapely.ops import unary_union
land = json.load(open('land50.json'))
geoms = [shape(f['geometry']) for f in land['features']]
u = unary_union(geoms); P = prepared.prep(u)
N = 90000
i = np.arange(N) + 0.5
lat = np.degrees(np.arcsin(1 - 2 * i / N)); lon = (np.degrees(np.pi * (1 + 5 ** 0.5) * i) % 360) - 180
keep = [k for k in range(N) if P.contains(Point(lon[k], lat[k]))]
dots = [[round(float(lon[k]), 3), round(float(lat[k]), 3)] for k in keep]
# coastlines: exterior rings of polygons, simplified to ~0.05 deg, dropping tiny islands
rings = []
for g in (u.geoms if hasattr(u, 'geoms') else [u]):
    if g.area < 0.02: continue
    s = simplify(g, 0.04)
    for ring in [s.exterior, *s.interiors]:
        rings.append([[round(x, 3), round(y, 3)] for x, y in ring.coords])
json.dump({'dots': dots, 'coast': rings}, open('globe.json', 'w'), separators=(',', ':'))
print(len(dots), 'dots', len(rings), 'rings', sum(len(r) for r in rings), 'points')
