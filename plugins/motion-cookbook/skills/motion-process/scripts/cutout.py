#!/usr/bin/env python3
"""Cuts a thing with clear edges out of a photograph and fills the ground behind it, so that it can move. Needs numpy and ffmpeg.

  python3 cutout.py photo.jpg cut.json out/

cut.json: { "scale": 1, "grow": 10, "layers": [ { "name": "door", "shape": [[463,124],[743,124],[743,765],[463,765]], "holes": [], "soft": 1 } ] }
Points are pixels of the photograph; look at it enlarged and follow the edge just inside. Layers later in the list lie on top.
Gives <name>.png (transparent, full size of the photograph, so everything stays in place), ground.jpg and check.jpg: ground and layers put together
again. check.jpg must look exactly like the photograph; if it does, move the layers. Works on plain or softly shaded grounds, not on busy ones.
"""
import json, os, subprocess, sys
import numpy as np

def die(m): sys.exit('ERROR  ' + m)
if len(sys.argv) != 4: die('Usage: cutout.py photo.jpg cut.json out/')
photo, spec, out = sys.argv[1:]; J = json.load(open(spec, encoding='utf-8')); os.makedirs(out, exist_ok=True)
r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', photo], capture_output=True, text=True)
if r.returncode: die(r.stderr.strip() or 'cannot read ' + photo)
W, H = map(int, r.stdout.strip().rstrip(',').split(',')[:2]); K = J.get('scale', 1); rng = np.random.default_rng(3)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', photo, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
im = np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32)

def save(a, name):
    a = np.clip(np.rint(a), 0, 255).astype(np.uint8); c = a.shape[2]; q = [] if name.endswith('png') else ['-pix_fmt', 'yuvj444p', '-q:v', '2']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba' if c == 4 else 'rgb24', '-s', f'{W}x{H}', '-i', '-', '-vf', f'scale={W*K}:{H*K}:flags=lanczos', '-frames:v', '1', *q, os.path.join(out, name)], input=a.tobytes(), check=True)

def poly(points, ss=4):  # mask with smooth edges, 0 to 1
    m = np.zeros((H, W), np.float32); P = np.array(points, float); Q = np.roll(P, -1, 0); X = np.arange(W)
    for j in range(H * ss):
        y = (j + .5) / ss; c = (P[:, 1] <= y) != (Q[:, 1] <= y)
        if c.any():
            xs = np.sort(P[c, 0] + (y - P[c, 1]) * (Q[c, 0] - P[c, 0]) / (Q[c, 1] - P[c, 1]))
            for a, b in zip(xs[::2], xs[1::2]): m[j // ss] += np.clip(np.minimum(b, X + 1) - np.maximum(a, X), 0, 1) / ss
    return np.clip(m, 0, 1)

def blur(m, r):
    if r < 1: return m
    k = np.ones(2 * r + 1) / (2 * r + 1)
    for ax in (0, 1, 0, 1): m = np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, 'edge'), k, 'valid'), ax, m)
    return m

def down(a):
    h, w = a.shape[:2]; a = np.pad(a, ((0, h % 2), (0, w % 2), (0, 0)), mode='edge'); return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4

def up(a, h, w):
    A, B = a.shape[:2]; y = np.clip((np.arange(h) + .5) / 2 - .5, 0, A - 1); x = np.clip((np.arange(w) + .5) / 2 - .5, 0, B - 1); i, j = y.astype(int), x.astype(int)
    i1, j1 = np.minimum(i + 1, A - 1), np.minimum(j + 1, B - 1); fy, fx = (y - i)[:, None, None], (x - j)[None, :, None]
    return (a[i][:, j] * (1 - fx) + a[i][:, j1] * fx) * (1 - fy) + (a[i1][:, j] * (1 - fx) + a[i1][:, j1] * fx) * fy

def fill(a, known):  # colour flows in from all sides, then is smoothed and gets the photograph's grain back
    k = known.astype(np.float32)[..., None]; L = [(a * k, k)]
    while min(L[-1][0].shape[:2]) > 1: L.append((down(L[-1][0]), down(L[-1][1])))
    cur = L[-1][0] / np.maximum(L[-1][1], 1e-4)
    for c, b in L[-2::-1]: cur = c + up(cur, *c.shape[:2]) * (1 - np.minimum(b, 1))
    ys, xs = np.where(~known); y0, y1, x0, x1 = max(ys.min(), 1), min(ys.max() + 1, H - 1), max(xs.min(), 1), min(xs.max() + 1, W - 1); s = cur[y0-1:y1+1, x0-1:x1+1]; m = ~known[y0:y1, x0:x1][..., None]
    for _ in range(600): s[1:-1, 1:-1] = np.where(m, (s[:-2, 1:-1] + s[2:, 1:-1] + s[1:-1, :-2] + s[1:-1, 2:]) / 4, s[1:-1, 1:-1])
    e = np.abs(a[1:] - a[:-1]).mean(2)[known[1:] & known[:-1]]; amp = float(np.median(e)) * .8
    return np.where(known[..., None], a, cur + rng.normal(0, amp, (H, W))[..., None])

masks = []; layers = J.get('layers') or die('cut.json needs "layers"')
for l in layers:
    m = poly(l['shape'])
    for h in l.get('holes', []): m *= 1 - poly(h)
    if m.max() <= 0: die(f"layer \"{l['name']}\" is empty: points are pixels of a {W} x {H} picture")
    masks.append(blur(m, int(l.get('soft', 1))))
gone = np.max(masks, 0); known = blur((gone > .01).astype(np.float32), int(J.get('grow', 10)) // 2) <= .001
if known.mean() < .15: die('almost nothing of the ground is left to fill from')
ground = fill(im, known); save(ground, 'ground.jpg'); back = ground.copy(); above = np.zeros((H, W), np.float32)
for l, m in zip(layers, masks): save(np.concatenate([im, m[..., None] * 255], 2), l['name'] + '.png'); back = back * (1 - m[..., None]) + im * m[..., None]
save(back, 'check.jpg'); d = np.abs(back - im).mean(2); print(f"{len(layers)} layer(s) and ground.jpg in {out}; put together again it differs by {d.mean():.2f} of 255 on average, {np.percentile(d, 99.5):.0f} at the worst edge" + ('' if np.percentile(d, 99.5) < 14 else '\nLOOK   the ring around the shape differs: a shadow or edge was left out of the shape, or "grow" is too large. A shadow on the ground can stay in the ground: cut it as a layer of its own.'))
