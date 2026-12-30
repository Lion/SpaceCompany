"""
Brightspire, as its own people would build it. (A sample: see docs/worlds/sirius-style.md.)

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
def cast_(name, blobs): THROW[name] = blobs
THROW = {}      # the colour each one throws on the ground: (x, y, rx, ry, ramp)
def piece(name, throw=(), **k): THROW[name] = throw; return art('g_' + name, 'glass', shadow=None, **k)

# ---------------------------------------------------------------- a home: one long breath, curled over like a wave round a pearl of shade
def curl(c, x, k, R, s=1, r=1., b=9):
    """k: how tall, s: which way it breaks, r: how stout"""
    P = lambda a: [(x + s * px_ * k, py * k, pr * k * r) for px_, py, pr in a]
    m = pull(P([(-8, -4, 19), (-15, -22, 15.5), (-13, -42, 11.5), (1, -57, 8.6), (18, -55, 6.6), (25, -42, 5), (19, -32, 3.4), (12, -34, 1.8)])) & (YY < b); o = C(); glass(o, m, R, 4); c.put(edged(c, o, R)); pearl(c, x + s * 7 * k, -40 * k, 6.4 * k); return m
def edged(c, o, R):
    """Glass against glass: a dark line where one lies over another."""
    m = o.a[..., 3] > 0; e = (roll(m, 1, 0) | roll(m, -1, 0) | roll(m, 0, -1)) & ~m & (c.a[..., 3] > 0); c.fill(e, R[0]); return o
def foot(c, pts, R): o = C(); glass(o, pull(pts, .8) & (YY < 9), R, 3); c.put(edged(c, o, R))
@piece('home', ((14, 11, 36, 6, CORAL), (34, 13, 16, 3, AMBER)))
def home_(c): curl(c, 0, 1.12, CORAL); foot(c, [(-2, 4, 8), (16, 3, 9), (30, 6, 4)], CORAL); shine(c, -24, -34, 16, CORAL); mouth(c, -9, 7, 15, 25, AMBER); [bead(c, x, y, r, HOT) for x, y, r in ((22, 0, 2), (29, 4, 1.4))]
# ---------------------------------------------------------------- a terrace: one pour of glass, and every family has blown its own end of it
@piece('terrace', ((-70, 11, 28, 5, AQUA), (-30, 12, 24, 5, LIME), (12, 11, 26, 5, DUSK), (52, 12, 24, 5, AMBER), (86, 11, 22, 4, CORAL)))
def terrace_(c):
    glass(c, pull([(-98, 4, 5), (-60, -1, 11), (0, 0, 12), (60, -1, 11), (98, 4, 5)]) & (YY < 9), DUSK, 3)
    def pod(x, R, up):                             # two bubbles and a neck, with the pearls stacked in the top one: big, middling and small
        o = C(); glass(o, pull([(x, 0, 17), (x, -14, 18), (x + 2, -34, 9), (x + 3, -46, 12), (x + 3, -up, 13), (x + 7, -up - 16, 3), (x + 14, -up - 20, 1.8)]) & (YY < 9), R, 4); c.put(edged(c, o, R)); [pearl(c, *q) for q in ((x + 2, -up + 11, 5), (x + 6, -up + 1, 3.6), (x + 4, -up - 7, 2.4))]; shine(c, x - 11, -24, 9, R)
    def loop(x, R):                                # a handle, thrown right over, and the pearl hung in the middle of it
        o = C(); glass(o, pull([(x - 14, 2, 12), (x - 17, -18, 10), (x - 13, -38, 7.6), (x + 1, -48, 6.6), (x + 15, -38, 7.6), (x + 18, -18, 9), (x + 14, 2, 11)]) & (YY < 9), R, 3); c.put(edged(c, o, R)); c.line(x + 1, -42, x + 1, -34, HOT[4]); pearl(c, x + 1, -28, 6.6); foot(c, [(x - 12, 1, 9), (x, -2, 11), (x + 12, 1, 9)], R)
    pod(-32, LIME, 54); pod(54, AMBER, 60); curl(c, -72, .92, AQUA, 1); loop(12, DUSK); curl(c, 88, .84, CORAL, -1); [mouth(c, x, 7, w, h, R, l) for x, w, h, R, l in ((-80, 13, 21, AMBER, 2), (-32, 13, 21, AMBER, 2), (12, 13, 19, HOT, -2), (54, 13, 21, HOT, 2), (94, 12, 20, AMBER, -2))]; [bead(c, x, y, 2, HOT) for x, y in ((-18, -75), (68, -81))]
# ---------------------------------------------------------------- a shop: a bloom, its lip turned down into a counter, and what it sells going round over the top
@piece('shop', ((20, 12, 44, 6, AMBER), (-20, 13, 22, 4, LIME)))
def shop_(c):
    ring(c, 0, -62, 34, 10, HOT, 3, True, False); wares = [(-24, -66, AQUA), (-8, -72, CORAL), (12, -71, LIME), (27, -64, DUSK)]
    for x, y, R in wares: o = C(); o.poly([(x, y - 9), (x + 5, y - 1), (x, y + 6), (x - 5, y - 1)], R[3]); o.poly([(x, y - 9), (x, y + 6), (x - 5, y - 1)], R[4]); o.line(x - 1, y - 6, x - 3, y - 1, R[5]); c.put(o); c.glow(oval(x, y, 5, 8), R[4])
    for x, R, l in ((-28, AMBER, -14), (28, AMBER, 14), (-13, CORAL, -6), (14, CORAL, 7)): glass(c, pull([(x * .55, 2, 11), (x * .8, -16, 12), (x + l * .2, -32, 9), (x + l, -44, 5), (x + l * 1.5, -40, 2.6)]) & (YY < 9), R, 4)
    m = pull([(0, 2, 17), (0, -16, 18), (0, -32, 13), (0, -45, 5), (1, -52, 2)]) & (YY < 9); glass(c, m, AMBER, 4); mouth(c, 0, 1, 15, 27, HOT)
    lip = pull([(-41, -3, 3), (-26, 3, 5), (0, 6, 5.6), (26, 3, 5), (41, -3, 3)]) & (YY < 10); gap = rect(-7, -20, 14, 40); glass(c, lip & ~gap, LIME, 2)
    for x, y, R in ((-35, -7, CORAL), (-26, -4, AQUA), (-16, -2, DUSK), (17, -2, LIME), (27, -4, CORAL), (36, -7, AQUA)): bead(c, x, y - 2, 3, R)
    ring(c, 0, -62, 34, 10, HOT, 3, False, True); [c.line(x, y, x * .5, -40, HOT[4]) for x, y in ()]
# ---------------------------------------------------------------- the Assembly: three lenses, holding each other up by arguing, round a thread of light
@piece('assembly', ((-40, 12, 28, 5, CORAL), (-14, 14, 24, 4, AMBER), (14, 14, 24, 4, LIME), (42, 12, 28, 5, AQUA), (66, 11, 20, 4, DUSK)))
def assembly_(c):
    def lens(x, y, rx, ry, R, tilt):
        k = (YY + .5 - y - (XX - x) * tilt); m = ((XX + .5 - x) / rx) ** 2 + (k / ry) ** 2 <= 1; under = ((XX + .5 - x) / rx) ** 2 + ((k - ry * .5) / (ry * .9)) ** 2 <= 1; c.fill(under & ~m, R[1]); c.fill(under & ~m & roll(m, 0, 2), R[2]); c.fill(m, R[3]); c.fill(m & (((XX - x + 4) / (rx * .72)) ** 2 + ((k + 1) / (ry * .6)) ** 2 <= 1), R[4]); c.fill(m & (((XX - x + 6) / (rx * .4)) ** 2 + ((k + 1.6) / (ry * .3)) ** 2 <= 1), R[5]); c.fill(m & ~roll(m, 1, 1), R[5]); c.fill(m & ~roll(m, 0, -2) & (XX > x), R[2]); c.glow(m, R[4])
    for x, l, R in ((-36, 12, DUSK), (36, -12, DUSK)): glass(c, pull([(x * 1.35, 4, 8), (x * 1.2, -8, 6), (x + l * .4, -20, 4), (x * .55, -30, 2.4)]) & (YY < 9), R, 3)
    m = pull([(0, 0, 21), (0, -14, 19), (0, -27, 12), (0, -36, 5)]) & (YY < 9); glass(c, m, DUSK, 4); mouth(c, 0, 7, 17, 27, HOT)
    c.r(-1, -120, 3, 88, HOT[4]); c.r(0, -120, 1, 88, HOT[5]); lens(1, -38, 60, 11, AQUA, .10); c.r(-1, -62, 3, 16, HOT[4]); c.r(0, -62, 1, 16, HOT[5]); lens(-4, -66, 46, 9, LIME, -.14); c.r(-1, -88, 3, 14, HOT[4]); c.r(0, -88, 1, 14, HOT[5]); lens(4, -92, 32, 7, CORAL, .16); c.r(-1, -118, 3, 20, HOT[4]); c.r(0, -118, 1, 20, HOT[5]); bead(c, 0, -121, 5, HOT); [bead(c, x, y, r, R) for x, y, r, R in ((-52, -58, 2.4, AQUA), (46, -76, 2.4, LIME), (-34, -84, 1.8, CORAL), (30, -110, 1.8, CORAL))]; c.glow(rect(-2, -128, 5, 95), HOT[4])
# ---------------------------------------------------------------- the First Flame, and the ribbon that has been going round it ever since
@piece('flame', ((0, 14, 60, 9, AMBER), (0, 14, 38, 6, HOT)))
def flame_(c):
    R = AQUA; path = lambda t: (math.cos(t) * (44 - t * 2.6), 2 - t * 8.4 + math.sin(t) * (12 - t * .5), 6.2 - t * .32); steps = [k / 14 * math.pi for k in range(0, 14 * 4)]
    def ribbon(front):
        seg = []
        for t in steps + [99]:
            if t != 99 and (math.sin(t) >= -.12 if front else math.sin(t) <= .12): seg.append(path(t))
            elif seg: 
                if len(seg) > 1: glass(c, pull(seg, .62), DUSK if not front else R, 2)
                seg = []
    pool = oval(0, 5, 40, 10); c.fill(pool, HOT[1]); c.fill(oval(0, 4, 37, 8.4), HOT[2]); c.fill(oval(0, 3.6, 28, 6), HOT[3]); ribbon(False)
    for Q, k, w in ((HOT[1], 1, 1), (HOT[2], .84, .8), (HOT[3], .64, .6), (HOT[5], .4, .34)): c.poly([(-21 * w, 2), (-24 * w, -16 * k), (-17 * w, -34 * k), (-19 * w, -48 * k), (-10 * w, -42 * k), (-6 * w, -66 * k), (-1 * w, -100 * k), (6 * w, -64 * k), (11 * w, -76 * k), (13 * w, -44 * k), (22 * w, -30 * k), (21 * w, -10 * k), (16 * w, 2), (0, 6)], Q)
    ribbon(True); [bead(c, x, y, r, HOT) for x, y, r in ((-16, -98, 2), (14, -108, 1.6), (4, -118, 2.2), (-6, -112, 1.4))]; c.glow((c.a[..., 0] > 240) & (c.a[..., 2] < 190), GLOW['fire'])

# ---------------------------------------------------------------- the street
@piece('marker', ((5, 9, 12, 3, AMBER),))
def marker_(c):                                    # a lamp. It has a bead for every one there was before it
    glass(c, pull([(0, 6, 4), (0, -4, 2.2), (-2, -18, 1.8), (1, -30, 1.6), (8, -35, 1.6), (12, -29, 1.4)]) & (YY < 9), AQUA, 1); bead(c, 11, -21, 4.4, HOT); [bead(c, x, y, 1.6, R) for x, y, R in ((-6, -12, CORAL), (-6, -17, CORAL), (-5, -22, LIME))]
@piece('seat', ((4, 8, 26, 4, DUSK),))
def seat_(c):                                      # a dollop, with two dips worn in it. Still warm
    m = pull([(-20, 2, 6), (-10, 0, 8), (0, 2, 6.4), (10, 0, 8), (20, 2, 6)]) & (YY < 9); glass(c, m, DUSK, 2); [c.fill(oval(x, -5, 7.4, 2.8), DUSK[1]) or c.fill(oval(x, -4.4, 6, 1.8), CORAL[2]) or c.fill(oval(x - 1, -4, 3.4, .9), AMBER[3]) for x in (-10, 10)]
@piece('stall', ((0, 12, 44, 6, LIME), (24, 12, 20, 4, CORAL)))
def stall_(c):                                     # a dish, floating at a handy height, with everything on a thread so that it doesn't wander off
    for x in (-26, 26): c.line(x, 6, x * .8, -6, HOT[4]); c.el(x, 7, 6, 2, HOT[3]); c.el(x, 7, 3, 1, HOT[5]); c.glow(oval(x, 7, 6, 2), HOT[3])
    m = oval(0, -8, 42, 8); c.fill(oval(0, -4, 34, 8), LIME[1]); c.fill(m, LIME[3]); c.fill(m & (XX < -8), LIME[4]); c.fill(oval(0, -9, 36, 5.6), LIME[2]); c.fill(oval(0, -8, 34, 4.4), SHADE[1]); c.fill(m & ~roll(m, 0, 1), LIME[5])
    for i, (x, h, R) in enumerate(((-28, 20, CORAL), (-17, 32, AQUA), (-6, 24, AMBER), (6, 35, DUSK), (17, 23, CORAL), (28, 30, AQUA))): c.curve([(x * .8, -8), (x * .9 + (3 if i % 2 else -3), -8 - h * .5), (x, -8 - h)], HOT[4]); o = C(); q = pull([(x, -11 - h, 5.4), (x, -17 - h, 3), (x + 2, -22 - h, 1.2)]); glass(o, q, R, 2); c.put(o); c.glow(q, R[4])
