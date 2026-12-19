// An orthographic Earth drawn from real map data (Natural Earth 50 m land, public domain; tools/globe_dots.py):
// halftone land dots, coastlines, a graticule and an atmosphere. Pure functions of their inputs.
const D = Math.PI / 180;
export const vec = (lon, lat) => { const c = Math.cos(lat * D); return [c * Math.cos(lon * D), Math.sin(lat * D), c * Math.sin(lon * D)]; };

export function makeGlobe(data) {
  const dots = new Float32Array(data.dots.length * 3);
  data.dots.forEach(([lo, la], i) => dots.set(vec(lo, la), i * 3));
  const coast = data.coast.map((r) => r.map(([lo, la]) => vec(lo, la)));
  return { dots, coast };
}

// The camera looks at (lon0, lat0): that point faces the viewer (+z), east to the right, north up.
export function rotator(lon0, lat0) {
  const a = (90 - lon0) * D, b = lat0 * D;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return (p) => {
    const x1 = p[0] * ca - p[2] * sa, z1 = p[0] * sa + p[2] * ca, y1 = p[1];
    return [-x1, y1 * cb - z1 * sb, y1 * sb + z1 * cb];
  };
}
export function slerp(a, b, t) {
  const d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  if (d < 1e-6) return a.slice();
  const s = Math.sin(d), wa = Math.sin((1 - t) * d) / s, wb = Math.sin(t * d) / s;
  return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
}
// screen position of (lon, lat) for a camera, and whether it faces the viewer
export function project(cam, lon, lat, h = 1) {
  const p = rotator(cam.lon, cam.lat)(vec(lon, lat));
  return { x: cam.cx + p[0] * cam.R * h, y: cam.cy - p[1] * cam.R * h, z: p[2] };
}

const BUCKETS = 7;
// cam: { cx, cy, R, lon, lat }; o: { W, H, alpha, gold, dot, ocean }
export function drawGlobe(ctx, G, cam, o = {}) {
  const { W, H, alpha = 1, gold = '#d9bc82', dot = 1.9, grid = 0.11, coastAlpha = 0.34 } = o;
  const { cx, cy, R } = cam;
  const rot = rotator(cam.lon, cam.lat);
  ctx.save();
  // atmosphere: a warm rim fading to blue, then to nothing
  const g = ctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.16);
  g.addColorStop(0, `rgba(236,205,150,${0.32 * alpha})`); g.addColorStop(0.25, `rgba(140,170,215,${0.12 * alpha})`); g.addColorStop(1, 'rgba(10,20,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, Math.PI * 2); ctx.fill();
  // the ocean body, lit from the upper left
  const b = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.05, cx, cy, R);
  b.addColorStop(0, `rgba(36,72,124,${alpha})`); b.addColorStop(0.65, `rgba(14,36,68,${alpha})`); b.addColorStop(1, `rgba(6,16,32,${alpha})`);
  ctx.fillStyle = b; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  const onScreen = (x, y, m = 40) => x > -m && x < W + m && y > -m && y < H + m;
  // graticule every 15 degrees
  const step = R > 3000 ? 1 : 3;
  ctx.lineWidth = Math.max(0.7, Math.min(2.2, R / 800)); ctx.strokeStyle = `rgba(217,188,130,${grid * alpha})`;
  ctx.beginPath();
  for (let m = -180; m < 180; m += 15) { let pen = false; for (let la = -90; la <= 90; la += step) { const p = rot(vec(m, la)); if (p[2] > 0) { const x = cx + p[0] * R, y = cy - p[1] * R; pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; } }
  for (let la = -75; la <= 75; la += 15) { let pen = false; for (let lo = -180; lo <= 180; lo += step) { const p = rot(vec(lo, la)); if (p[2] > 0) { const x = cx + p[0] * R, y = cy - p[1] * R; pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; } }
  ctx.stroke();
  // coastlines
  ctx.lineWidth = Math.max(0.9, Math.min(3, R / 650)); ctx.strokeStyle = `rgba(217,188,130,${coastAlpha * alpha})`; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const ring of G.coast) { let pen = false; for (const v of ring) { const p = rot(v); if (p[2] > 0.01) { const x = cx + p[0] * R, y = cy - p[1] * R; pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; } }
  ctx.stroke();
  // land dots, brighter towards the centre of the disc; batched by brightness so each bucket is one fill
  const d = G.dots, r = dot * Math.max(1, R / 850);
  const paths = Array.from({ length: BUCKETS }, () => new Path2D());
  for (let i = 0; i < d.length; i += 3) {
    const p = rot([d[i], d[i + 1], d[i + 2]]);
    if (p[2] <= 0.04) continue;
    const x = cx + p[0] * R, y = cy - p[1] * R;
    if (!onScreen(x, y)) continue;
    const k = Math.min(BUCKETS - 1, Math.floor(p[2] * BUCKETS));
    const s = r * (0.75 + 0.25 * p[2]);
    paths[k].rect(x - s / 2, y - s / 2, s, s);
  }
  ctx.fillStyle = gold;
  paths.forEach((path, k) => { ctx.globalAlpha = alpha * (0.22 + 0.78 * ((k + 0.5) / BUCKETS)); ctx.fill(path); });
  ctx.globalAlpha = 1;
  // rim light on the upper left limb
  ctx.strokeStyle = `rgba(236,215,168,${0.42 * alpha})`; ctx.lineWidth = Math.max(1.2, Math.min(4, R / 420));
  ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.02, Math.PI * 1.78); ctx.stroke();
  ctx.restore();
  return rot;
}

// A great-circle route lifted off the surface, drawn from a to b up to progress t (0..1), with a bright head.
export function drawRoute(ctx, cam, a, b, t, o = {}) {
  if (t <= 0) return null;
  const { lift = 0.16, width = 3.5, alpha = 1, head = true } = o;
  const rot = rotator(cam.lon, cam.lat);
  const A = vec(...a), B = vec(...b), n = 72, pts = [];
  for (let k = 0; k <= n; k++) {
    const s = (k / n) * t, v = slerp(A, B, s), h = 1 + lift * Math.sin(Math.PI * s);
    const p = rot([v[0] * h, v[1] * h, v[2] * h]);
    pts.push([cam.cx + p[0] * cam.R, cam.cy - p[1] * cam.R, p[2]]);
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = alpha;
  const path = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
  ctx.strokeStyle = 'rgba(217,188,130,.28)'; ctx.lineWidth = width * 3.4; path(); ctx.stroke();
  ctx.strokeStyle = '#f3dcaa'; ctx.lineWidth = width; path(); ctx.stroke();
  const [hx, hy] = pts[pts.length - 1];
  if (head && t < 1) {
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, width * 7);
    g.addColorStop(0, 'rgba(255,247,228,1)'); g.addColorStop(0.35, 'rgba(242,217,166,.55)'); g.addColorStop(1, 'rgba(242,217,166,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, width * 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  return [hx, hy];
}
