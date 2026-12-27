#!/usr/bin/env python3
"""
Makes the pixel style's sprite sheets (assets/pixel) from the 3D style's renders (assets/art).

    python3 tools/pixel/build.py            everything (about a minute)
    python3 tools/pixel/build.py hartley    just these pages (the manifest keeps the rest)

Needs Pillow and numpy. Each sprite, with all of its frames together, goes through:
  1. a palette of its own, 6 to 20 colours, picked in OKLab and then snapped to one
     master palette, so everything in the game shares its colours;
  2. shrinking to 24 pixels a tile: each 4x4 block takes the colour that covers most of it,
     steadied by the block's average, so edges and small features stay crisp;
  3. tidying: stray single pixels go, unless they stand out on purpose (eyes, bolts, lights);
  4. faces: eyes are found in the render and put back as clean two-pixel eyes;
  5. a dark outline tinted by the colour next to it, for anything that stands up.
Shadows become one flat tone and night glows three steps.
Ground textures aren't converted: js/styles/pixel/ground.js draws the ground itself.
"""
import json, os, re, sys, zlib
from multiprocessing import Pool
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC, OUT = os.path.join(ROOT, 'assets/art'), os.path.join(ROOT, 'assets/pixel')
TILE, B = 24, 4                                   # pixels per tile, and the block each one is made from
SKIP = re.compile(r'^(g_|pv_|sq_|bd_|fd_)')       # ground: drawn by the game
FLAT = re.compile(r'^(flowers|tuft|rug|doormat|sky_|dc_|cr_|lip|cliff|rk_|bank|step|mossTuft|window|nPicture|poster|calendar|rocketPoster|timetable|clock|stones|wheat|i_)')
WEIGHT = np.array([1.35, 1.7, 1.7])


def load(path):
    return json.loads(re.search(r'\{.*\}', open(path, encoding='utf8').read(), re.S).group(0))


def lab(c):
    c = c / 255.0
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l, m, s = (np.cbrt(c @ np.array(v)) for v in ([.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]))
    return np.stack([.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s], -1)


def rgb(L):
    l, m, s = ((L @ np.array(v)) ** 3 for v in ([1, .3963377774, .2158037573], [1, -.1055613458, -.0638541728], [1, -.0894841775, -1.291485548]))
    c = np.stack([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s], -1)
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055) * 255


def punch(L):
    """A little more contrast and colour: small pictures need it."""
    L = L.copy()
    L[..., 0] = np.clip((L[..., 0] - .62) * 1.14 + .635, 0, 1)
    L[..., 1:] *= 1.12
    return L


def nearest(X, C):
    return np.concatenate([((X[i:i + 20000, None] - C[None]) ** 2).sum(-1).argmin(1) for i in range(0, len(X), 20000)]) if len(X) else np.zeros(0, int)


def kmeans(X, k, seed=3, it=12):
    r = np.random.default_rng(seed)
    C = [X[np.argmin(((X - X.mean(0)) ** 2).sum(1))]]
    D = ((X - C[0]) ** 2).sum(1)
    for _ in range(min(k, len(X)) - 1):
        C.append(X[np.argmax(D * r.random(len(X)) ** .15)])
        D = np.minimum(D, ((X - C[-1]) ** 2).sum(1))
    C = np.array(C)
    for _ in range(it):
        a = nearest(X, C)
        C = np.array([X[a == i].mean(0) if (a == i).any() else C[i] for i in range(len(C))])
    return C


_sheets = {}
def cut(data, page, f):
    p = os.path.join(SRC, data['pages'][page][f[0]])
    if p not in _sheets:
        if len(_sheets) > 6: _sheets.clear()
        _sheets[p] = Image.open(p).convert('RGBA')
    return _sheets[p].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))


def density(name, s):
    """How many source pixels a finished pixel should cover, as a scale to make it B."""
    f = s['f'][0]
    if name.startswith('p_'): return 52 * B / max(f[3], f[4])
    if name.startswith('i_'): return 22 * B / max(f[3], f[4])
    return TILE * B / s['k']


def blocks(im, f, scale):
    """The picture on a whole number of blocks, with the anchor on a block's corner. Returns it and its new offset."""
    ox, oy = f[5] * scale, f[6] * scale
    w, h = max(1, round(im.width * scale)), max(1, round(im.height * scale))
    if (w, h) != im.size:
        a = np.asarray(im).astype(float); a[..., :3] *= a[..., 3:] / 255
        a = np.stack([np.asarray(Image.fromarray(a[..., i].astype('float32')).resize((w, h), Image.Resampling.LANCZOS)) for i in range(4)], -1)
        a = np.clip(a, 0, 255); a[..., :3] = np.clip(a[..., :3] / np.maximum(a[..., 3:], 1) * 255, 0, 255)
    else:
        a = np.asarray(im).astype(float)
    x0, y0 = int(np.floor(round(ox) / B)), int(np.floor(round(oy) / B))
    L, T = round(ox) - x0 * B, round(oy) - y0 * B
    H, W = -(-(h + T) // B), -(-(w + L) // B)
    out = np.zeros((H * B, W * B, 4)); out[T:T + h, L:L + w] = a
    return out, x0, y0


def per(a, H, W): return a.reshape(H, B, W, B, -1).sum((1, 3))


def palette_size(name, s):
    if name.startswith('p_'): return 20
    if name.startswith('c_'): return 20
    if name.startswith('i_'): return 9
    area = s['f'][0][3] * s['f'][0][4] / s['k'] ** 2
    return 9 if area < 1 else 14 if area < 4 else 20


def own_palette(job):
    name, s, data = job
    Xs = []
    for f in s['f'][::max(1, len(s['f']) // 6)]:
        a = np.asarray(cut(data, s['p'], f)).astype(float); m = a[..., 3] > 150
        L = punch(lab(a[m][:, :3])) * WEIGHT; Xs.append(L)
        if name.startswith('c_'):                      # skin is a small part of the picture and the most important
            Xs.append(np.repeat(L[(L[:, 0] > .5 * WEIGHT[0]) & (L[:, 2] > .045 * WEIGHT[2]) & (L[:, 1] > .015 * WEIGHT[1])], 2, 0))
    X = np.concatenate(Xs); X = X[::max(1, len(X) // 5000)]
    return name, (kmeans(X, palette_size(name, s)) if len(X) else np.zeros((1, 3)))


def tidy(idx, solid, C):
    """Single pixels unlike all their neighbours take the commonest neighbour, unless they're meant to stand out."""
    P = np.pad(np.where(solid, idx, -1), 1, constant_values=-1)
    N = np.stack([np.roll(np.roll(P, dy, 0), dx, 1)[1:-1, 1:-1] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1))], -1)
    alone = solid & ~(N == idx[..., None]).any(-1)
    out = idx.copy()
    for y, x in zip(*np.nonzero(alone)):
        n = N[y, x]; n = n[n >= 0]
        if not len(n): continue
        best = np.bincount(n).argmax()
        if abs(C[best][0] - C[idx[y, x]][0]) < .2 * WEIGHT[0]: out[y, x] = best
    return out


def eyes(L, al):
    """The middles of a face's eyes: small, tall, very dark blobs with lighter skin all round. In source pixels."""
    dark = (L[..., 0] < .36) & (al > .8); H, W = dark.shape; seen = np.zeros_like(dark); found = []
    top = np.nonzero(al.any(1))[0]
    if not len(top): return found
    y0, y1 = top[0], top[-1]; limit = int(y0 + (y1 - y0) * .72)
    for y, x in zip(*np.nonzero(dark[:limit])):
        if seen[y, x]: continue
        todo, blob = [(y, x)], []; seen[y, x] = True
        while todo:
            b, a = todo.pop(); blob.append((b, a))
            for q, p in ((b + 1, a), (b - 1, a), (b, a + 1), (b, a - 1)):
                if 0 <= q < H and 0 <= p < W and dark[q, p] and not seen[q, p]: seen[q, p] = True; todo.append((q, p))
        if not 18 <= len(blob) <= 260: continue
        b = np.array(blob); h, w = b.max(0) - b.min(0) + 1
        if not (5 <= h <= 21 and 3 <= w <= 15 and h >= w * .85 and len(blob) > h * w * .5): continue
        cy, cx = (b.max(0) + b.min(0)) / 2; u, v, l, r = int(b[:, 0].min()) - 3, int(b[:, 0].max()) + 3, int(b[:, 1].min()) - 3, int(b[:, 1].max()) + 3
        if u < 0 or l < 0 or v >= H or r >= W: continue
        ring = np.array([L[u, int(cx)], L[v, int(cx)], L[int(cy), l], L[int(cy), r]])
        if (ring[:, 0] < .40).sum() > 1: continue
        found.append((cy, cx, np.median(ring, 0)))
    return found if len(found) <= 2 else sorted(found, key=lambda e: e[0])[-2:]


def frame(name, a, C):
    H, W = a.shape[0] // B, a.shape[1] // B
    al = a[..., 3] / 255; plain = punch(lab(a[..., :3])); L = plain * WEIGHT
    ia = nearest(L.reshape(-1, 3), C).reshape(al.shape)
    vote = np.stack([per((ia == c) * al, H, W)[..., 0] for c in range(len(C))], -1) / (B * B)
    cover = per(al, H, W)[..., 0]
    mean = per(L * al[..., None], H, W) / np.maximum(cover, 1e-6)[..., None]
    idx = (vote - 9 * ((mean[:, :, None] - C) ** 2).sum(-1)).argmax(-1)
    solid = cover / (B * B) > .45
    idx = tidy(idx, solid, C)
    out = np.zeros((H + 2, W + 2, 4)); out[1:-1, 1:-1, :3] = rgb(C / WEIGHT)[idx]; out[1:-1, 1:-1, 3] = solid * 255
    if name.startswith('c_') and 'robot' not in name:
        look = eyes(plain, al); cells = [(int(round(cy / B - .5 - .5)), int(cx // B)) for cy, cx, _ in look]
        if len(cells) == 2 and cells[0][0] != cells[1][0]: cells = [(max(cells[0][0], cells[1][0]), c[1]) for c in cells]
        for (y, x), (_, _, skin) in zip(cells, look):
            tone = rgb(C / WEIGHT)[((C - skin * WEIGHT) ** 2).sum(1).argmin()]
            for dy in range(-1, 3):                    # wipe the smudge round it, then the eye
                for dx in (-1, 0, 1):
                    q, p = y + dy + 1, x + dx + 1
                    if 0 <= q < H + 2 and 0 <= p < W + 2 and out[q, p, 3] and lab(out[q, p, :3])[0] < lab(tone)[0] - .06 and (dx == 0 or 0 <= dy <= 1): out[q, p, :3] = tone
            out[y + 1:y + 3, x + 1, :3] = (43, 22, 48)
    if not FLAT.match(name):
        on = out[..., 3] > 0; done = on.copy()
        for dy, dx in ((-1, 0), (0, 1), (0, -1), (1, 0)):
            n = np.roll(np.roll(on, dy, 0), dx, 1) & ~done; src = np.roll(np.roll(out, dy, 0), dx, 1)
            out[n, :3] = src[n, :3] * .30 + np.array([34, 18, 48]) * .62; out[n, 3] = 255; done |= n
    out[out[..., 3] == 0] = 0
    return out.round().astype('uint8')


def trim(a, x, y):
    ys, xs = np.nonzero(a[..., 3])
    if not len(ys): return a[:1, :1], x, y
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], x + int(xs.min()), y + int(ys.min())


def convert(job):
    name, s, data, C = job
    sc = density(name, s); res = {'f': []}
    for f in s['f']:
        a, x, y = blocks(cut(data, s['p'], f), f, sc)
        res['f'].append(trim(frame(name, a, C), x - 1, y - 1))
    for key in 's', 'g':                          # shadow and glow, half the size of the picture they belong to
        if key not in s: continue
        f = s[key][0]; a, x, y = blocks(cut(data, s['p'], f), f, sc * 2)
        H, W = a.shape[0] // B, a.shape[1] // B; al = per(a[..., 3:] / 255, H, W)[..., 0] / (B * B)
        out = np.zeros((H, W, 4))
        if key == 's':
            top = np.percentile(al[al > .05], 85) if (al > .05).any() else 1
            out[..., :3] = (30, 22, 66); out[..., 3] = np.where(al > top * .42, 88, 0)
        else:
            col = per(a[..., :3] * a[..., 3:] / 255, H, W) / np.maximum(per(a[..., 3:] / 255, H, W), 1e-6)
            out[..., :3] = np.round(col / 16) * 16; out[..., 3] = np.where(al > .6, 255, np.where(al > .3, 150, np.where(al > .1, 70, 0)))
        out[out[..., 3] == 0] = 0
        res[key] = [trim(np.clip(out, 0, 255).astype('uint8'), x, y)]
    return name, res


def pack(items, width=1024, high=2048):
    """Shelves, tallest first. The same picture is only stored once."""
    order = sorted(items, key=lambda it: (-it[1].shape[0], -it[1].shape[1])); sheets, place, seen = [], {}, {}
    x = y = shelf = 0; cur = None
    for key, a in order:
        h, w = a.shape[:2]; sig = (h, w, zlib.crc32(a.tobytes()), a.tobytes()[:64])
        if sig in seen: place[key] = seen[sig]; continue
        if cur is None or x + w + 1 > width: x = 0; y += shelf; shelf = h + 1
        if cur is None or y + h + 1 > high: cur = np.zeros((high, width, 4), 'uint8'); sheets.append([cur, 0]); x = y = 0; shelf = h + 1
        cur[y:y + h, x:x + w] = a; place[key] = seen[sig] = [len(sheets) - 1, x, y, w, h]; sheets[-1][1] = max(sheets[-1][1], y + h); x += w + 1
    return [s[0][:s[1]] for s in sheets], place


def main():
    data = load(os.path.join(SRC, 'manifest.js')); os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:]; path = os.path.join(OUT, 'manifest.js')
    out = load(path) if only and os.path.exists(path) else {'pages': {}, 'sprites': {}, 'sheetW': {}}
    names = [n for n in data['sprites'] if not SKIP.match(n)]
    with Pool(max(2, os.cpu_count() or 2)) as pool:
        own = dict(pool.imap_unordered(own_palette, [(n, data['sprites'][n], data) for n in names], 8))
        X = np.concatenate([own[n] for n in names]); master = kmeans(X, 160, seed=11, it=20)
        jobs = []
        for n in names:
            if only and data['sprites'][n]['p'] not in only: continue
            C = own[n]; near = master[nearest(C, master)]
            C = np.unique(np.where(((near - C) ** 2).sum(1, keepdims=True) < .01, near, C).round(5), axis=0)
            jobs.append((n, data['sprites'][n], data, C))
        done = dict(pool.imap_unordered(convert, jobs, 2))
    for page in data['pages']:
        if only and page not in only: continue
        items, mine = [], [n for n in names if data['sprites'][n]['p'] == page]
        for n in mine:
            for key in done[n]:
                for i, (a, x, y) in enumerate(done[n][key]): items.append(((n, key, i), a))
        sheets, place = pack(items); files = []
        for i, a in enumerate(sheets):
            f = '%s-%d.webp' % (page, i); Image.fromarray(a).save(os.path.join(OUT, f), lossless=True, quality=100, method=6); files.append(f)
        out['pages'][page] = files; out['sheetW'][page] = [a.shape[1] for a in sheets]
        for n in mine:
            s = {'k': TILE, 'p': page}
            for key in done[n]: s[key] = [place[(n, key, i)] + [x, y] for i, (a, x, y) in enumerate(done[n][key])]
            if 'pts' in data['sprites'][n]: s['pts'] = data['sprites'][n]['pts']
            out['sprites'][n] = s
    with open(path, 'w', encoding='utf8') as fh:
        fh.write('// Made by tools/pixel/build.py: where each sprite is\nvar PIXEL_DATA = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    print(len(done), 'sprites,', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')


if __name__ == '__main__':
    main()
