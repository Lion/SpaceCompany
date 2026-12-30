"""
Brightspire, as its own people would build it. (The rules are in docs/worlds/sirius-style.md. This is
the kit; the buildings are in sirius_city.py, and what stands about in sirius_props.py.)

They are flames, so they build by breathing: a gather of hot sand, blown, pulled and left to set. Nothing is
straight, nothing is stacked, and nothing has a window, because there is more than enough light already. What
they shut away indoors is the luxury: a fold of shade.

  - the way in is always the same: a slit the shape of a flame, rimmed with light and dark inside. It parts for you
  - a shop has its wares floating in a ring over it; a home hasn't
  - glass doesn't cast a grey shadow. It throws its colour on the ground
"""
from px import *

DUSK  = ramp('2a1650', '4b2a86', '7a4cc0', 'a97ce6', 'd4b0fa', 'fbf0ff')
AQUA  = ramp('0e3358', '17628c', '2a9cb8', '5fd0d4', 'a8f0e4', 'f0fffa')
CORAL = ramp('561440', '98285e', 'd84c70', 'ff8478', 'ffbc98', 'fff0d8')
AMBER = ramp('5a2230', 'a04a2c', 'e08030', 'ffb44a', 'ffdc80', 'fffbe0')
LIME  = ramp('1c4a3c', '2f8a58', '66c46c', 'a6e880', 'dafca8', 'fbffe8')
SHADE = ramp('120a2e', '1f1248', '33206a', '4c3490', '6c54b4', '9c88dc')
HOT   = ramp('c8481c', 'f4781f', 'ffa632', 'ffd868', 'fff2a8', 'fffdf0')

def roll(m, dx, dy): return np.roll(np.roll(m, dy, 0), dx, 1)
def shrink(m, n=1):
    for i in range(n): m = m & roll(m, 1, 0) & roll(m, -1, 0) & roll(m, 0, 1) & roll(m, 0, -1) if i % 2 == 0 else m & roll(m, 1, 1) & roll(m, -1, -1) & roll(m, 1, -1) & roll(m, -1, 1)
    return m
def pull(pts, flat=1.):
    """Glass pulled along a line: (x, y, how thick) at each bend, smooth in between."""
    m = np.zeros((H, W), bool); n = len(pts); P = lambda i: pts[max(0, min(n - 1, i))]
    for i in range(n - 1):
        a, b, c, d = P(i - 1), P(i), P(i + 1), P(i + 2); k = max(4, int(math.hypot(c[0] - b[0], c[1] - b[1]) / 1.5))
        for j in range(k + 1): t = j / k; x, y, r = (.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1, 2)); m |= oval(x, y, max(.8, r), max(.8, r * flat))
    return m
def glass(c, m, R, thick=4, clear=None):
    """Blown glass: a bright skin on the lit side, deeper through the middle, and the light it has bent gathered along the far edge."""
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min() - OY, ys.max() - OY, xs.min() - OX, xs.max() - OX; u = (XX - x0) / max(1, x1 - x0); v = (YY - y0) / max(1, y1 - y0)
    c.fill(m, R[2]); c.fill(m & (u * .8 + v * .5 < .52 + .05 * np.sin(YY * .22)), R[3]); c.fill(m & (v > .8 + .04 * np.sin(XX * .2)), R[1])
    skin = m & ~shrink(m, 1); wall_ = m & ~shrink(m, thick)
    lit = wall_ & ~roll(m, -thick, -thick // 2 - 1) == False; far = wall_ & ~roll(m, -3, -2)
    c.fill(wall_ & (u < .5), R[4]); c.fill(m & ~roll(m, 2, 2), R[5]); c.fill(shrink(m, 2) & far, R[4]); c.fill(shrink(m, 2) & (m & ~roll(m, -3, -3)) & (u > .35) & (v > .3), R[4]); c.fill(skin & (u > .5) & ~(m & ~roll(m, 2, 2)), R[1])
def shine(c, x, y, h, R, lean=0): c.curve([(x, y), (x - 2 + lean, y + h * .5), (x + lean, y + h)], R[5], 2); c.r(x + lean, y + h + 3, 2, 2, R[5])
def mouth(c, x, b, w=12, h=22, R=AMBER, lean=2):
    """The way in: a hole the shape of a flame, licking over to one side. Everything you can go into has one, and nothing else does."""
    r = w * .5; m = pull([(x, b - r * .8, r), (x - .4, b - h * .42, r * .86), (x + lean * .4, b - h * .7, r * .46), (x + lean * 1.6, b - h, .9)]) & (YY <= b); out = m; rims = []
    for k in range(4): out = out | roll(out, 1, 0) | roll(out, -1, 0) | roll(out, 0, -1); rims.append(out & (YY <= b))
    c.fill(rims[2] & ~rims[1], R[2]); c.fill(rims[1] & ~m, R[4]); c.fill(rims[0] & ~m & (XX < x + r * .4), R[5]); c.fill(m, SHADE[0]); c.fill(m & (np.hypot(XX - x - r * .2, YY - b + r * .4) < r * .8), SHADE[2]); c.r(x - 1, b - 5, 2, 3, R[5]); c.p(x, b - 6, R[4]); c.glow(rims[1] & ~m, R[4])
def pearl(c, x, y, r):
    """Shade, rolled up and kept. It's what a home is for."""
    c.el(x + .5, y + .5, r + 1, r + 1, SHADE[5]); c.el(x + .5, y + .5, r, r, SHADE[1]); c.el(x + r * .25, y + r * .3, r * .72, r * .7, SHADE[0]); c.fill(oval(x + .5, y + .5, r, r) & ~oval(x + 1.6, y + 1.6, r, r), SHADE[3]); c.r(round(x - r * .5), round(y - r * .55), max(1, round(r * .4)), max(1, round(r * .3)), SHADE[5])
def fold(c, m): c.fill(m, SHADE[2]); c.fill(m & ~roll(m, 2, 1), SHADE[1]); c.fill(m & ~roll(m, -2, -2), SHADE[3])
def bead(c, x, y, r, R): c.ball(x + .5, y + .5, r, r, R, False); c.r(round(x - r * .5), round(y - r * .5), max(1, int(r * .5)), max(1, int(r * .4)), R[5]); c.glow(oval(x + .5, y + .5, r, r), R[4])
def ring(c, x, y, rx, ry, R, w=3, back=True, front=True):
    m = oval(x, y, rx, ry) & ~oval(x, y - .6, rx - w, ry - w * .62); 
    for on, k in ((back, YY < y), (front, YY >= y)):
        if on: q = m & k; c.fill(q, R[3]); c.fill(q & (XX < x - rx * .2), R[4]); c.fill(q & (XX > x + rx * .55), R[2]); c.fill(q & ~roll(q, 0, 1), R[5]); c.glow(q, R[4])
def thrown(blobs):
    """The colour it throws on the ground, instead of a shadow. blobs: (x, y, rx, ry, ramp)"""
    def f(c):
        s = np.zeros((H, W, 4), np.uint8); w = .5 * (np.sin(XX * .5 + YY * .8) * np.sin(XX * .23 - YY * .6))
        for x, y, rx, ry, R in blobs:
            q = ((XX - x) / rx) ** 2 + ((YY - y) / ry) ** 2 + w * .5; s[q < 1.05] = (*R[3], 130); s[q < .42] = (*R[4], 165)
        return s
    return f
def piece(name, throw=(), page='brightspire', **k): return art('s_' + name, page, shadow=thrown(throw) if throw else None, **k)
def lay(c, pts, R, th=4, flat=1., b=9):
    """One piece of glass, in front of whatever's there."""
    o = C(); m = pull(pts, flat) & (YY < b); glass(o, m, R, th); c.put(edged(c, o, R)); return m
def edged(c, o, R):
    """Glass against glass: a dark line where one lies over another."""
    m = o.a[..., 3] > 0; e = (roll(m, 1, 0) | roll(m, -1, 0) | roll(m, 0, -1)) & ~m & (c.a[..., 3] > 0); c.fill(e, R[0]); return o
