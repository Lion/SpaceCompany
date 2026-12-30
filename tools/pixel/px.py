"""
px.py: the drawing kit for the pixel style.

Every sprite is a function that draws on a canvas `c`, pixel by pixel. (0, 0) is the sprite's
anchor: the middle of the tile it stands on. A tile is 24 pixels, so its front edge is y = 12,
x runs right and y runs down. Things with a front stand on about y = 10.

    @art('bench', 'common')                 name, and the page (sheet) it's packed on
    def bench(c): c.box(-18, -2, 36, 5, WOOD, 3)

    @art('miner', 'earth', frames=6)        moving things get the frame number as well
    def miner(c, f): ...

House rules
  - Light comes from the top left. Ramps run dark to light, violet in the shade and warm in the
    light, and tones never blend: every pixel is one colour out of a ramp.
  - Shade in clusters. No single stray pixels, no speckle, no gradients made of thin bands.
  - Exaggerate what makes a thing recognisable and leave out what can't be read at this size.
  - Outlines are dark and tinted by what they surround (added at the end by the builder).
"""
import math, random
import numpy as np

def ramp(*h): return [tuple(int(x[i:i + 2], 16) for i in (0, 2, 4)) for x in h]
INK = (42, 26, 58)
#             deep     dark     shade    base     light    shine
GRASS  = ramp('173f49', '1f5b4f', '2f7d50', '4fa04f', '74b94f', 'a8d65c')
LEAF   = ramp('173f49', '21604f', '35854c', '5fab48', '9bcd50', 'd9ec78')
PINE   = ramp('15304a', '1b4a55', '24695a', '3d8f62', '6bb472', 'aedb8c')
AUTUMN = ramp('5a2540', '8c3a3f', 'c25f38', 'e8913c', 'f8c254', 'fff09a')
BLOSSOM= ramp('5a2a5c', '96457c', 'cf6a96', 'f095ae', 'ffc4c8', 'fff0e4')
RED    = ramp('4f1c3c', '822a44', 'b8433f', 'de6b47', 'f59a5a', 'ffcb85')
ORANGE = ramp('5f2440', '96403c', 'cf6a34', 'f0933c', 'ffbd5a', 'ffe39a')
GOLD   = ramp('5a2c3c', '8f4d34', 'c97f2e', 'f0b13e', 'ffdc72', 'fff8c8')
GREEN  = ramp('163c4c', '1f5e57', '32875f', '58ae6a', '94d07c', 'd6f0a4')
TEAL   = ramp('14304f', '16405a', '1f6f7a', '34a39a', '74d2b4', 'c4f4d4')
BLUE   = ramp('1f2a5a', '2c4a86', '3f77b4', '62a8d4', '9ed8ea', 'e0fbf6')
INDIGO = ramp('221d4c', '33307a', '4a4fa8', '6b7bd0', '9bb0ec', 'd8e6ff')
PURPLE = ramp('2f1b4e', '4e2f7c', '7449a6', '9d6fcb', 'c8a0e6', 'f0d8fa')
PINK   = ramp('54214f', '8a3468', 'c44f80', 'e97e98', 'ffb3b4', 'ffe4d8')
SLATE  = ramp('262244', '3a3a62', '555d86', '7785a6', 'a2b4c6', 'd4e4e4')
CREAM  = ramp('5a4060', '7d5f78', 'b08d8c', 'dcbf9f', 'f3e2bf', 'fffae6')
WHITE  = ramp('4a4674', '7672a0', 'a9a8cc', 'd6d8ea', 'f3f3f6', 'ffffff')
WOOD   = ramp('341e33', '58323f', '845043', 'b3764c', 'dba565', 'f6d594')
DARKWOOD=ramp('241630', '3d2338', '5c3640', '7f4e48', 'a87358', 'd3a076')
STONE  = ramp('3f3a58', '5f5b76', '8a8698', 'b5afb0', 'dcd5c6', 'f8f3e2')
SAND   = ramp('6a4458', '8d6a68', 'b48c72', 'd3ad82', 'e8cb9b', 'f7e4bb')
STRAW  = ramp('5c3340', '8a5a3e', 'b98540', 'dcb04c', 'f3d672', 'fff3ae')
METAL  = ramp('2a2850', '46496f', '6d7796', '9aa8bc', 'c9d7dc', 'f6fbf4')
IRON   = ramp('1c1532', '2b2344', '413a62', '5f5a86', '8f8cb4', 'c4c4dc')
SKIN   = [ramp('5f2f44', '8f4a4c', 'cc7f62', 'f0b18a', 'ffdcb6', 'fff0d4'), ramp('4f2840', '7d3f45', 'b06a50', 'd89a6c', 'f2c08e', 'ffdcb0'),
          ramp('3c1f38', '61303c', '8f5040', 'b87850', 'd89c6a', 'f0c08c'), ramp('2c1730', '472337', '6a383a', '8f5644', 'b07452', 'd09a6c')]
GLOW   = {'win': (255, 214, 120), 'lamp': (255, 226, 140), 'fire': (255, 160, 70)}

W, H, OX, OY = 300, 290, 150, 190            # canvas, and where (0, 0) is on it
YY, XX = np.mgrid[0:H, 0:W]; XX, YY = XX - OX, YY - OY

ART = {}
def art(name, page, frames=1, outline=True, shadow='cast', depth=8, pts=None, **k):
    """Register a sprite. shadow: 'cast' (from its outline; depth: how far back it goes), None, ('oval', x, y, rx, ry), or a function that draws it."""
    def d(fn): ART[name] = dict(fn=fn, page=page, frames=frames, outline=outline, shadow=shadow, depth=depth, pts=pts, **k); return fn
    return d

class C:
    def __init__(s): s.a = np.zeros((H, W, 4), np.uint8); s.g = np.zeros((H, W, 4), np.uint8); s.pts = []
    # ---- marks
    def p(s, x, y, col):
        x, y = int(x) + OX, int(y) + OY
        if 0 <= x < W and 0 <= y < H: s.a[y, x] = (*col[:3], 255); s.g[y, x] = 0
    def on(s, x, y): return bool(s.a[int(y) + OY, int(x) + OX, 3])
    def r(s, x, y, w, h, col):
        x, y, w, h = int(x) + OX, int(y) + OY, int(w), int(h)
        if w > 0 and h > 0: s.a[y:y + h, x:x + w] = (*col, 255); s.g[y:y + h, x:x + w] = 0
    def fill(s, mask, col): s.a[mask] = (*col, 255); s.g[mask] = 0
    def el(s, cx, cy, rx, ry, col): s.fill(oval(cx, cy, rx, ry), col)
    def poly(s, pts, col): s.fill(polygon(pts), col)
    def line(s, x0, y0, x1, y1, col, w=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1): s.r(round(x0 + (x1 - x0) * i / n) - (w - 1) // 2, round(y0 + (y1 - y0) * i / n) - (w - 1) // 2, w, w, col)
    def curve(s, pts, col, w=1):
        """A smooth line through three points (a hose, a stalk, an antenna)."""
        (a, b), (e, f), (g, h) = pts; q = [((1 - t) ** 2 * a + 2 * t * (1 - t) * e + t * t * g, (1 - t) ** 2 * b + 2 * t * (1 - t) * f + t * t * h) for t in [i / 12 for i in range(13)]]
        for u, v in zip(q, q[1:]): s.line(*u, *v, col, w)
    def m(s, x, y, rows, key, flip=False):
        """A little picture: rows of letters, and what colour each letter is. Anything not in the key is left alone."""
        for j, row in enumerate(rows):
            for i, ch in enumerate(row[::-1] if flip else row):
                if ch in key: s.p(x + i, y + j, key[ch])
    def put(s, o, dx=0, dy=0):
        """Lay another canvas on top."""
        ys, xs = np.nonzero(o.a[..., 3]); Y, X = ys + int(dy), xs + int(dx); k = (Y >= 0) & (Y < H) & (X >= 0) & (X < W); s.a[Y[k], X[k]] = o.a[ys[k], xs[k]]; s.g[Y[k], X[k]] = o.g[ys[k], xs[k]]
    # ---- light and shade
    def dim(s, mask, k=.7, t=(40, 30, 100)):
        """Shade that falls across what's already drawn."""
        q = mask & (s.a[..., 3] > 0); s.a[q, :3] = (s.a[q, :3] * k + np.array(t) * (1 - k)).astype(np.uint8)
    def glow(s, mask, col=GLOW['win']):
        """What shines after dark. Fire keeps its own colours; lit glass takes one colour."""
        m = mask & (s.a[..., 3] > 0); s.g[m] = s.a[m] if col == GLOW['fire'] else (*col, 255)
    def glowr(s, x, y, w, h, col=GLOW['win']): s.glow(rect(x, y, w, h), col)
    def smoke(s, x, y, big=0): s.pts.append(['smoke', x / 24, y / 24, -.2, 0, '', big])
    def light(s, x, y, r=2, c='win'): s.pts.append(['light', x / 24, y / 24, y / 24, r, c])
    # ---- solid shapes
    def ball(s, cx, cy, rx, ry, R, shine=True, lo=1):
        """Round: broad tones wrapped round the light, a rim of shade low on the right, one soft highlight."""
        o = oval(cx, cy, rx, ry); u, v = (XX + .5 - cx) / rx, (YY + .5 - cy) / ry; s.fill(o, R[3])
        s.fill(o & ((u + .28) ** 2 + (v + .32) ** 2 > .98), R[2]); s.fill(o & ((u + .42) ** 2 + (v + .46) ** 2 > 1.72), R[lo])
        if min(rx, ry) >= 2.5: s.fill(o & (((u + .30) / .46) ** 2 + ((v + .36) / .40) ** 2 < 1), R[4])
        if shine and min(rx, ry) >= 5: s.fill(o & (((u + .42) / .16) ** 2 + ((v + .50) / .13) ** 2 < 1), R[5])
    def dome(s, cx, base, rx, ry, R, shine=True):
        """The top half of a ball, standing on `base`."""
        t = C(); t.ball(cx, base, rx, ry, R, shine); t.a[YY >= base] = 0; s.put(t)
    def tube(s, x, y, w, h, R, cap=0):
        """An upright cylinder: light left of the middle, dark right edge. cap: height of the oval top you look down on."""
        for i in range(int(w)):
            t = (i + .5) / w; k = 2 if t < .12 else 4 if t < .34 else 3 if t < .62 else 2 if t < .86 else 1; s.r(x + i, y, 1, h, R[k])
        if cap: b = y + h; s.el(x + w / 2, b, w / 2, cap, R[2]) if False else None; s.el(x + w / 2, y, w / 2, cap, R[4]); s.fill(oval(x + w / 2, y, w / 2, cap) & ~oval(x + w / 2, y + 1, w / 2, cap), R[5])
    def pipe(s, x, y, w, h, R):
        """A cylinder lying down."""
        for j in range(int(h)):
            t = (j + .5) / h; k = 3 if t < .14 else 5 if t < .30 else 4 if t < .44 else 3 if t < .66 else 2 if t < .86 else 1; s.r(x, y + j, w, 1, R[k])
    def box(s, x, y, w, h, R, top=0, base=3):
        """A box seen from the front and a little above. (x, y, w, h) is its front; `top` is how much of the lid shows above that."""
        if top: s.r(x, y - top, w, top, R[min(5, base + 1)]); s.r(x, y - top, w, 1, R[5]); s.r(x + w - 1, y - top + 1, 1, top - 1, R[base])
        s.r(x, y, w, h, R[base]); s.r(x, y, w, 1, R[min(5, base + 1 + (top > 0))]); s.r(x, y + 1, 1, h - 1, R[min(5, base + 1)]); s.r(x + w - max(1, w // 9), y + 1, max(1, w // 9), h - 1, R[base - 1])
        if h > 3: s.r(x, y + h - 1, w, 1, R[base - 1 if h < 8 else max(0, base - 2)])
    def rivets(s, x, y, w, n, R): [s.p(x + round(i * (w - 1) / max(1, n - 1)), y, R[1]) for i in range(n)]
    def planks(s, x, y, w, h, R, pw=6, seed=1, base=3, across=False):
        r = random.Random(seed); L = h if across else w; i = 0
        while i < L:
            q = min(pw + r.choice([-1, 0, 0, 1]), L - i); k = base - (r.random() < .34)
            if across: s.r(x, y + i, w, q, R[k]); s.r(x, y + i, w, 1, R[k + 1]); s.r(x, y + i + q - 1, w, 1, R[k - 2])
            else: s.r(x + i, y, q, h, R[k]); s.r(x + i, y, 1, h, R[k + 1]); s.r(x + i + q - 1, y, 1, h, R[k - 2])
            i += q
    def stones(s, x, y, w, h, R=STONE, sw=8, sh=4, seed=1, base=3):
        """Courses of cut stone."""
        r = random.Random(seed); j = 0; row = 0
        while j < h:
            q = min(sh, h - j); i = -(row % 2) * (sw // 2)
            while i < w:
                n = sw + r.choice([-1, 0, 1, 2]); k = base - (r.random() < .25) + (r.random() < .15); a, b = max(0, i), min(w, i + n)
                if b > a: s.r(x + a, y + j, b - a, q, R[k]); s.r(x + a, y + j, b - a, 1, R[min(5, k + 1)]); s.r(x + b - 1, y + j, 1, q, R[k - 2]); s.r(x + a, y + j + q - 1, b - a, 1, R[k - 2]) if q > 2 else None
                i += n
            j += q; row += 1
    def tiles(s, mask, R, tw=6, th=5, seed=2, base=3, wide=.62):
        """Rows of roof tiles inside a mask: lit along the top left, each row tucked under the one above."""
        ys, xs = np.nonzero(mask)
        if not len(ys): return
        y0, y1, x0, x1 = ys.min() - OY, ys.max() - OY, xs.min() - OX, xs.max() - OX; r = random.Random(seed); v = {}
        for y, x in zip(ys - OY, xs - OX):
            row, j = divmod(y - y0, th); col, i = divmod(x + 600 + (row % 2) * (tw // 2), tw); key = (row, col)
            if key not in v: v[key] = r.choice([0] * 9 + [1, -1, -1])
            t = (y - y0) / max(1, y1 - y0); k = base + v[key]
            if t > .45 or x > x0 + (x1 - x0) * wide: k = min(k, base)
            if j == 0: k = base - 1 if i not in (0, tw - 1) else base - 2
            elif i == 0: k = base - 1 if j < th - 1 else base - 2
            elif j == 1 and 1 <= i < tw - 2 and (t < .55 or (row * 5 + col * 3) % 4 == 0): k = min(5, k + 1)
            elif j == th - 1: k = max(1, k - 1) if 0 < i < tw - 1 else base - 2
            s.p(x, y, R[max(0, k)])
    def pane(s, x, y, w, h, frame=CREAM, bars=True, R=BLUE, lit='win', sill=True):
        """A window. It lights up after dark."""
        s.r(x - 1, y - 1, w + 2, h + 2, frame[4]); s.r(x + w, y, 1, h + 1, frame[3])
        for j in range(h):
            for i in range(w): d = i + j; s.p(x + i, y + j, R[1] if j == 0 else R[4] if d % 9 in (4, 5) and w > 4 else R[3] if d > w * .6 else R[2])
        if bars and w >= 6: s.r(x + w // 2, y, 1, h, frame[4])
        if bars and h >= 6: s.r(x, y + h // 2, w, 1, frame[4])
        if lit:
            col = GLOW.get(lit, lit) if isinstance(lit, str) else lit
            for j in range(h):
                for i in range(w):
                    if not (bars and (w >= 6 and i == w // 2 or h >= 6 and j == h // 2)): s.g[y + j + OY, x + i + OX] = (*col, 255)
        if sill: s.r(x - 2, y + h + 1, w + 4, 1, frame[5]); s.r(x - 2, y + h + 2, w + 4, 1, frame[2])
    def flowers(s, x, y, w, seed=1, cols=(BLOSSOM, RED, GOLD), box=WOOD):
        """A window box in bloom; y is the top of the box."""
        r = random.Random(seed)
        if box: s.r(x, y, w, 3, box[3]); s.r(x, y, w, 1, box[4]); s.r(x, y + 2, w, 1, box[1])
        for i in range(w):
            h = r.choice([2, 2, 3])
            for j in range(h): s.p(x + i, y - 1 - j, LEAF[2] if j < h - 1 else LEAF[3 + (r.random() < .4)])
        for i in range(0, w - 1, 3): j = r.choice([2, 3]); k = r.choice(cols); s.p(x + i, y - j, k[4]); s.p(x + i + 1, y - j, k[3]); s.p(x + i + 1, y - j + 1, k[2])
    def leaves(s, pts, R=LEAF, seed=1, bloom=None):
        """Climbing leaves, scattered along a list of points."""
        r = random.Random(seed)
        for x, y, k in pts: s.m(x, y, r.choice([['ab', 'bb'], ['ab', ' b'], ['a ', 'bb']]), {'a': R[k + 1], 'b': R[k]})
        for x, y, k in (r.sample(pts, len(pts) // 6) if bloom else []): s.m(x, y, ['ab', 'bc'], {'a': bloom[5], 'b': bloom[4], 'c': bloom[2]})

def rect(x, y, w, h): return (XX >= x) & (XX < x + w) & (YY >= y) & (YY < y + h)
def oval(cx, cy, rx, ry): return ((XX + .5 - cx) / rx) ** 2 + ((YY + .5 - cy) / ry) ** 2 <= 1
def polygon(pts):
    X, Y = XX + .5, YY + .5; q = np.zeros(X.shape, bool)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        if y0 != y1: q ^= ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0)
    return q

CLUMP = [['  ab  ', ' abbb ', 'abbbbb', ' bb bb'], [' ab ', 'abbb', 'bbbb', ' b b'], ['  a ', ' abb', 'bbbb', ' bb '], ['ab', 'bbb', ' b']]
def foliage(c, blobs, R, seed=1, dense=.62):
    """Leaves in clusters, laid from the dark underside up to the light. blobs: (x, y, rx, ry), back to front."""
    r = random.Random(seed); q = []
    for cx, cy, rx, ry in blobs: c.el(cx, cy + 1, rx, ry, R[1])
    for b, (cx, cy, rx, ry) in enumerate(blobs):
        for _ in range(int(rx * ry * dense)):
            a, d = r.random() * 6.283, math.sqrt(r.random()); x, y = math.cos(a) * d, math.sin(a) * d; l = -x * .45 - y * .85 + r.gauss(0, .13); q.append((b, y * .35 + l * .65, cx + x * rx, cy + y * ry, l))
    for b, _, x, y, l in sorted(q, key=lambda t: t[:2]):
        k = 1 if l < -.42 else 2 if l < .12 else 3 if l < .62 else 4; c.m(round(x) - 2, round(y) - 1, CLUMP[0 if r.random() < .3 else r.choice([1, 2])] if k < 4 else r.choice(CLUMP[1:]), {'b': R[k], 'a': R[min(5, k + 1)]})

# ---------------------------------------------------------------- finishing, done by the builder
def edge(c, dark=.36):
    """The outline: dark, and tinted by what it goes round."""
    a = c.a; on = a[..., 3] > 0; out = a.copy(); done = on.copy()
    for dy, dx in ((-1, 0), (0, -1), (0, 1), (1, 0)):
        n = np.roll(np.roll(on, dy, 0), dx, 1) & ~done; src = np.roll(np.roll(a, dy, 0), dx, 1); out[n, :3] = (src[n, :3] * dark + np.array([38, 20, 52]) * (1 - dark)).astype(np.uint8); out[n, 3] = 255; done |= n
    c.a = out
def cast(c, how, depth):
    """The one shadow on the ground, away from the sun."""
    if not how: return None
    if callable(how): return how(c)      # (its own: coloured glass throws its colour)
    if isinstance(how, tuple): m = oval(*how[1:])
    else:
        ys, xs = np.nonzero(c.a[..., 3]); 
        if not len(ys): return None
        base = ys.max() - 1; h = np.maximum(base - ys, 0); z = np.minimum(h, 14) + np.maximum(h - 14, 0) * .35; m = np.zeros((H, W), bool)
        Y = base - np.round(z * .30).astype(int); X = np.round(xs + z * .72).astype(int); lo, hi = {}, {}
        for x, y in zip(X, Y): lo[y] = min(lo.get(y, 999), x); hi[y] = max(hi.get(y, -1), x)
        for y in lo:
            for d in range(depth + 1): m[max(0, y - d), lo[y]:min(W, hi[y] + 1 - (d > depth - 2) - (d == depth))] = True
    s = np.zeros((H, W, 4), np.uint8); s[m] = (30, 22, 66, 88); return s
