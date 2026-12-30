"""
Everything the company builds on the ground: cream enamel panels, orange and teal trim, striped
warnings, one big moving part that says what the machine is for. Tier two is taller, busier and
better lit. Machines face us and stand on y = 10. Six frames, looping.
"""
import math
import numpy as np
from px import *
from px import edge

TAU = 2 * math.pi
BRICK = ramp('4a1f3c', '7a3240', 'a84c44', 'cf7050', 'ea9a68', 'ffcb96')
COAL = ramp('1a1430', '2a2142', '40365c', '5a5078', '837ca0', 'b8b4cc')
RUST = ramp('5a2a44', '8a4048', 'b45f4c', 'd4845c', 'eaae7c', 'fcdcaa')
FLAME = [(150, 40, 60), (222, 78, 52), (250, 138, 50), (255, 196, 80), (255, 240, 170)]
PLASMA = [(110, 34, 104), (178, 48, 130), (232, 84, 152), (255, 150, 190), (255, 226, 236)]
GAS = [(140, 74, 50), (206, 122, 44), (244, 178, 56), (255, 220, 100), (255, 250, 200)]

class part:
    """A piece with its own dark outline, so pieces read apart where they overlap."""
    def __init__(s, c, dx=0, dy=0): s.c, s.dx, s.dy, s.t = c, dx, dy, C()
    def __enter__(s): return s.t
    def __exit__(s, *e):
        if e[0] is None: edge(s.t); s.c.put(s.t, s.dx, s.dy)

def cut(c, mask): c.a[mask] = 0; c.g[mask] = 0
def wave(f, k=1, p=0): return math.sin(TAU * (f / 6 * k + p))
def body(c, x, y, w, h, R=CREAM, top=4, T=None, band=2):
    """An enamel housing with soft corners. T: the trim colour along its foot."""
    with part(c) as t:
        t.box(x, y, w, h, R, top)
        if T: t.r(x, y + h - band - 1, w, band, T[3]); t.r(x, y + h - band - 1, w, 1, T[4]); t.r(x + w - 2, y + h - band, 2, band, T[2])
        for u in (x, x + w - 1): cut(t, rect(u, y - top, 1, 1) | rect(u, y + h - 1, 1, 1))
def lid(c, x, y, w, h, R):
    """A coloured slab laid over the top of something."""
    with part(c) as t: t.r(x, y, w, h, R[4]); t.r(x, y, w, 1, R[5]); t.r(x, y + h - 2, w, 2, R[3]); t.r(x, y + h - 1, w, 1, R[2])
def deck(c, x, w, y=6, top=7, h=3, R=SLATE):
    with part(c) as t:
        for u in (x + 2, x + w - 6): t.r(u, y + h, 4, 1, IRON[1])
        t.box(x, y, w, h, R, top); t.r(x + 1, y - top + 1, w - 2, top - 2, R[3]); t.r(x + 1, y - top + 1, w - 2, 1, R[4])
def hazard(c, x, y, w, h=3):
    for i in range(w):
        for j in range(h): q = (i + j) % 6 < 3; c.p(x + i, y + j, GOLD[4 if j == 0 else 3] if q else IRON[1])
def bulb(c, x, y, R, on=True, col=None):
    """A little lamp, two by two."""
    if on: c.p(x, y, R[5]); c.p(x + 1, y, R[4]); c.p(x, y + 1, R[4]); c.p(x + 1, y + 1, R[3]); c.glowr(x, y, 2, 2, col or R[4])
    else: c.r(x, y, 2, 2, R[1]); c.p(x, y, R[2])
def gauge(c, x, y, a=0.):
    """A dial, seven across; a turns the needle from 0 to 1."""
    c.el(x + 3.5, y + 3.5, 3.5, 3.5, IRON[2]); c.el(x + 3.5, y + 3.5, 2.6, 2.6, WHITE[5]); t = math.pi * (1.1 - a * 1.1) + .0; c.line(x + 3, y + 3, x + 3 + round(2 * math.cos(t)), y + 3 - round(2 * abs(math.sin(t))), RED[2])
def vents(c, x, y, w, n, R=CREAM):
    for i in range(n): c.r(x, y + i * 2, w, 1, R[1]); c.r(x, y + i * 2 + 1, w, 1, R[4])
def gear(c, cx, cy, r, n, ph, R, hub=None):
    u, v = XX + .5 - cx, YY + .5 - cy; d = np.hypot(u, v); a = (np.arctan2(v, u) / TAU * n + ph) % 1; m = (d <= r * .76) | ((d <= r) & (a < .56))
    with part(c) as t: t.fill(m, R[3]); t.fill(m & (u * .6 + v * .8 > r * .34), R[2]); t.fill(m & (u * .6 + v * .8 < -r * .42), R[4]); t.fill(d < r * .42, R[1]); t.fill(d < r * .26, (hub or R)[4])
def bit(c, cx, y, w, h, f, R):
    """A drill bit, point down; the thread climbs as it turns."""
    with part(c) as t:
        for j in range(h):
            q = max(1, round(w * (1 - (j / h) ** 1.25))); x0 = cx - q // 2
            for i in range(q):
                u = i / max(1, q - 1); s = (j + (i + x0 - cx) * .5 - f) % 6; k = 4 if u < .35 else 3 if u < .7 else 2
                t.p(x0 + i, y + j, R[1] if s < 1.6 else R[min(5, k + (s < 3))])
def shaft(c, x, y, w, h, f, R=METAL):
    for j in range(h):
        for i in range(w): c.p(x + i, y + j, R[1] if (j + i - f) % 6 < 1 else R[4 if i < w * .4 else 3 if i < w * .75 else 2])
def tower(c, cx, y0, y1, w0, w1, R, B=CREAM, w=2, n=3):
    """A braced steel tower, narrow at the top."""
    at = lambda y: w0 + (w1 - w0) * (y - y0) / (y1 - y0)
    with part(c) as t:
        ys = [y0 + (y1 - y0) * i / n for i in range(n + 1)]
        for a, b in list(zip(ys, ys[1:]))[:max(1, n - 2)]:
            t.line(cx - at(a), a, cx + at(b), b, B[2]); t.line(cx + at(a), a, cx - at(b), b, B[3])
        for a in ys[1:max(2, n - 1)]: t.r(round(cx - at(a)), round(a), round(2 * at(a)), 2, B[4]); t.r(round(cx - at(a)), round(a) + 1, round(2 * at(a)), 1, B[2])
        for s in (-1, 1): t.line(cx + s * w0, y0, cx + s * w1, y1, R[3 if s < 0 else 2], w); t.line(cx + s * w0 - (w > 2), y0, cx + s * w1 - (w > 2), y1, R[4 if s < 0 else 3])
NUG = ([' ab ', 'abbc', 'bccd', ' dd '], [' aa ', 'abcc', 'bcdd', ' dd '])
def pile(c, x, y, R, n=6, glow=None, lo=0):
    """A heap of lumps; y is the ground they lie on."""
    for i, (u, v) in enumerate([(4, -6), (2, -3), (6, -3), (0, 0), (4, 0), (8, 0), (12, 0), (10, -3)][3 - {3: 0, 5: 2, 6: 3, 8: 3}[n]:][:n]):
        with part(c) as t: t.m(x + u, y + v - 3, NUG[i % 2], {'a': R[5 - lo], 'b': R[4 - lo], 'c': R[3 - lo], 'd': R[2 - lo]}); glow and t.glowr(x + u, y + v - 3, 4, 3, glow)

def shard(c, x, base, w, h, R, lean=0, glow=None):
    """One standing crystal: a lit face, a shaded face and a cut tip."""
    with part(c) as t:
        k = max(2, w * .6); T = (x + lean, base - h); a, b, m = x - w / 2, x + w / 2, x - w * .08; L = lean * (1 - k / h)
        t.poly([(a, base), (a + L, base - h + k), T, (b + L, base - h + k), (b, base)], R[2]); t.poly([(a, base), (a + L, base - h + k), T, (m + L, base - h + k + 1), (m, base)], R[4]); t.poly([(a, base), (a + L, base - h + k), (a + L + 1.2, base - h + k), (a + 1.2, base)], R[5])
        if glow: t.glow(t.a[..., 3] > 0, glow)
def fire(c, x, y, w, h, f, F=FLAME, col=GLOW['fire'], seed=0):
    """Flames in a hearth: tongues that rise and fall."""
    c.r(x, y, w, h, F[0])
    for i in range(w):
        s = .56 + .26 * math.sin(i * 1.9 + seed + TAU * f / 6) + .16 * math.sin(i * .9 + seed * 2 - TAU * f / 3); q = max(1, min(h, round(h * s)))
        for j in range(q): c.p(x + i, y + h - 1 - j, F[1 if j >= q - 1 else 2 if j > q * .6 else 3 if j > q * .28 else 4])
    c.glowr(x, y, w, h, col)
def hearth(c, x, y, w, h, f, F=FLAME, col=GLOW['fire'], seed=0, R=IRON, bars=True):
    """A furnace window in a heavy frame."""
    c.r(x - 2, y - 2, w + 4, h + 4, R[1]); c.r(x - 2, y - 2, w + 4, 1, R[3]); fire(c, x, y, w, h, f, F, col, seed)
    if bars: [c.r(x + i, y, 1, h, R[1]) for i in range(3, w - 1, 4)]
def stack(c, x, y, w, h, R=IRON, T=ORANGE):
    """A chimney with a coloured collar."""
    with part(c) as t: t.tube(x, y, w, h, R); t.tube(x, y + 5, w, 2, T); t.tube(x - 1, y, w + 2, 3, T); t.r(x, y - 1, w, 1, INK); t.r(x - 1, y, w + 2, 1, T[5])
def tank(c, cx, base, r, h, R=CREAM, T=ORANGE, bands=(.2, .72)):
    with part(c) as t:
        q = r * .42; t.el(cx, base - 1, r, q * .8, R[1]); t.tube(round(cx - r), round(base - h), round(2 * r), h - 1, R)
        for b in bands: t.tube(round(cx - r), round(base - 3 - (h - 4) * b), round(2 * r), 3, T)
        t.dome(cx, round(base - h) + 1, r, r * .75, R)
def run(c, pts, R=METAL, J=None, w=3):
    """Pipework: straight lengths with collars at the bends."""
    with part(c) as t:
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            a, b, u, v = min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)
            for i in range(w):
                k = R[(4, 3, 1)[i] if w == 3 else (3, 5, 3, 1)[i]]
                if y0 == y1: t.r(a, u + i, b - a + w, 1, k)
                else: t.r(a + i, u, 1, v - u + w, k)
        for x, y in (pts if J else []): t.r(x - 1, y, w + 2, w, J[3]); t.r(x - 1, y, w + 2, 1, J[4]); t.r(x - 1, y + w - 1, w + 2, 1, J[2])
def limb(c, x0, y0, x1, y1, R=CREAM, w=5):
    with part(c) as t: t.line(x0, y0, x1, y1, R[2], w); t.line(x0, y0, x1, y1, R[3], w - 1); t.line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, R[4], w - 3)
def knob(c, x, y, r, R):
    with part(c) as t: t.ball(x, y, r - .25, r - .25, R, False)
def log(c, x, y, w, h=8, end=True):
    with part(c) as t:
        t.pipe(x, y, w, h, WOOD)
        for i in range(3, w - 4, 7): t.r(x + i, y + 2, 3, 1, WOOD[1]); t.r(x + i + 2, y + h - 3, 3, 1, WOOD[0])
        if end: t.el(x + w, y + h / 2, 3, h / 2, WOOD[4]); t.el(x + w, y + h / 2, 1.6, h / 2 - 2, WOOD[3]); t.p(x + w, y + h // 2, WOOD[1])
def boards(c, x, y, w, n=3):
    for i in range(n):
        with part(c) as t: t.r(x + (i % 2), y - i * 3, w, 2, WOOD[4]); t.r(x + (i % 2), y - i * 3, w, 1, WOOD[5]); t.r(x + (i % 2) + w - 2, y - i * 3, 2, 2, WOOD[3])
def belt(c, x, y, w, f, things=None, R=IRON, step=1):
    """A conveyor seen from the front; things(c, x, y) draws what rides on it, one every 12 pixels."""
    with part(c) as t:
        t.r(x, y, w, 6, R[1]); t.r(x, y, w, 2, R[3])
        for i in range(w):
            if (i - f * 2) % 6 < 2: t.r(x + i, y, 1, 2, R[2])
        for i in range(2, w - 3, 6): t.el(x + i + 1.5, y + 4, 1.6, 1.6, METAL[4])
    if things: [things(c, x + i * 12 + f * 2, y) for i in range(-1, w // 12 + 1) if x <= x + i * 12 + f * 2 <= x + w - 7]
def bolt(c, x, y, R=GOLD, glow=(255, 226, 120)):
    """The lightning flash."""
    with part(c) as t: t.m(x, y, ['  aa', ' aa ', 'aa  ', 'aaab', '  ab', ' ab ', 'ab  '], {'a': R[4], 'b': R[3]}); t.glow(t.a[..., 3] > 0, glow)

# ---------------------------------------------------------------- drills
def drill(R=ORANGE, B=METAL, O=METAL, G=SAND, T=TEAL, big=0, L=RED, ore=None):
    def fn(c, f):
        cx, hi = -9, -23 - 8 * big; bob = [0, 1, 2, 2, 1, 0][f]
        deck(c, -21, 42); hazard(c, -19, 6, 18)
        with part(c) as t: t.el(cx + .5, 2, 9, 3.6, G[2]); t.el(cx, 1.4, 8, 2.8, G[4]); t.el(cx + .5, 1.6, 5.5, 1.8, INK)
        tower(c, cx, hi + 3, 3, 4, 10, R, CREAM, 2 + (big > 0), 3 + big)
        with part(c) as t: shaft(t, cx - 1, hi + 4, 3, 16 + 8 * big, f)
        bit(c, cx, -11 + bob, 11 if big else 9, 13, f, B)
        with part(c, 0, bob) as t: t.box(cx - 5, -15, 11, 4, T, 1); t.r(cx - 1, -14, 3, 2, T[5])
        for s in (-1, 1): 
            with part(c) as t: t.el(cx + .5 + s * 7, 3, 3, 2, G[3]); t.el(cx + s * 7, 2.6, 2, 1.2, G[5])
        body(c, cx - 7, hi - 1, 15, 6, CREAM, 3, R); 
        with part(c) as t: t.r(cx - 1, hi - 5, 3, 1, IRON[2]); bulb(t, cx - 1, hi - 7, L, f < 3)
        h = 12 + 5 * big; c.curve([(14, 1 - h - 2), (10, hi - 1), (cx + 8, hi + 2)], IRON[1], 2)
        if big: stack(c, 14, -23, 5, 14, IRON, R)
        body(c, 4, 3 - h, 16, h, CREAM, 5, T); gauge(c, 6, 5 - h, .3 + .3 * abs(wave(f, .5))); vents(c, 14, 6 - h, 4, 2 + big)
        if big: [bulb(c, 6 + i * 3, 13 - h, GREEN if i % 2 else GOLD, (f // 2 + i) % 3 > 0) for i in range(3)]
        if big:
            with part(c) as t: t.box(1, 5, 20, 4, R, 1); t.r(3, 6, 15, 1, R[2])
        (ore or pile)(c, 3 if big else 4, 9 - 4 * big, O, 8 if big else 6)
        c.light(5, 10, 1.7); big and c.smoke(16, -25, -.5)
    return fn
ORE = ramp('4a2a44', '7a4a4c', 'b0705a', 'd89a70', 'f4c89a', 'fff0d0')
TI = ramp('352060', '55388c', '8058b8', 'a880d8', 'd0b0f0', 'f6e6ff')
ICE = ramp('28406c', '3c6c9c', '64a4cc', '9cd4ea', 'd0f2f8', 'ffffff')
BONE = ramp('5a4058', '8c6a70', 'c09a84', 'e8c89c', 'fbe8c0', 'ffffec')
art('miner', 'earth', 6)(drill(O=METAL)); art('miner2', 'earth', 6)(drill(GOLD, WHITE, METAL, big=1, T=ORANGE))
art('tidrill', 'mars', 6)(drill(PURPLE, TI, TI, RUST)); art('tidrill2', 'mars', 6)(drill(INDIGO, WHITE, TI, RUST, PURPLE, 1, PINK))
def iceblocks(c, x, y, R, n=6):
    for u, v in [(0, 0), (8, 0), (4, -5)]:
        with part(c) as t: t.box(x + u, y + v - 3, 7, 4, R, 1); t.r(x + u + 1, y + v - 2, 2, 1, R[5])
art('icedrill', 'europa', 6)(drill(BLUE, WHITE, ICE, ICE, ORANGE, ore=iceblocks))

# ---------------------------------------------------------------- wood
def blade(c, cx, cy, r, f):
    u, v = XX + .5 - cx, YY + .5 - cy; d = np.hypot(u, v); a = (np.arctan2(v, u) / TAU * 14 - f / 6) % 1
    with part(c) as t:
        t.fill(d <= r - 2 + 2 * a, METAL[3]); t.fill((d <= r - 2) & (u + v < -r * .35), METAL[4]); t.fill((d <= r - 2) & (u + v > r * .7), METAL[2])
        for k in range(3): q = TAU * (k / 3 + f / 18); t.el(cx + math.cos(q) * r * .56, cy + math.sin(q) * r * .56, 1.5, 1.5, METAL[1])
        t.fill(d < 3.2, ORANGE[3]); t.fill(d < 1.5, ORANGE[5])
@art('lumber', 'earth', 6)
def lumber(c, f):
    s = [0, 1, 2, 3, 2, 1][f]; deck(c, -22, 44); log(c, -8 + s, -9, 24, 9); blade(c, 1, -4, 11, f); 
    c.fill(rect(-14, 2, 30, 1), SLATE[1]); c.r(-13, 3, 28, 2, SLATE[3]); hazard(c, -8, 6, 20)
    body(c, -22, -9, 13, 14, CREAM, 4, TEAL); gauge(c, -20, -7, .5 + .3 * wave(f)); bulb(c, -12, -6, GOLD, f % 3 < 2); 
    with part(c) as t: t.m(9, 0, ['  aa  ', ' abba ', 'abbbbc'], {'a': STRAW[5], 'b': STRAW[4], 'c': STRAW[2]})
    for x, y in (((6, -14), (10, -12)), ((8, -13), (12, -9)), ((7, -15), (11, -11)))[f % 3]: c.p(x, y, STRAW[4]); c.p(x + 1, y, STRAW[2])
    boards(c, 4, 8, 17, 2); c.light(0, 10, 1.7)
@art('lumber2', 'earth', 6)
def lumber2(c, f):
    BEAM = [(120, 240, 255), (232, 255, 255)]; x = round(6 * wave(f)); deck(c, -22, 44); hazard(c, -20, 6, 14); log(c, -15, -6, 28, 9)
    for u in (-19, 13): body(c, u, -20, 7, 22, CREAM, 3, TEAL); c.r(u + 2, -14, 2, 9, TEAL[2]); c.r(u + 2, -14, 1, 9, TEAL[4])
    body(c, -21, -23, 42, 7, ORANGE, 4); c.r(-17, -21, 34, 1, ORANGE[1]); [bulb(c, -8 + i * 5, -20, GREEN if (f + i) % 6 < 4 else GOLD, (f + i) % 3 > 0) for i in range(4)]
    with part(c, x) as t: t.box(-5, -16, 10, 6, SLATE, 1); t.r(-2, -10, 4, 2, METAL[4]); t.r(-5, -13, 10, 1, GOLD[4])
    c.r(x - 1, -8, 2, 6, BEAM[1]); c.r(x - 2, -8, 1, 6, BEAM[0]); c.r(x + 1, -8, 1, 6, BEAM[0]); c.glowr(x - 2, -8, 4, 6, BEAM[0]); c.r(x - 3, -3, 6, 2, BEAM[1]); c.glowr(x - 3, -3, 6, 2, BEAM[0]); c.r(-14, 0, x + 13, 1, WOOD[0])
    for u, v in (((-5, -6), (4, -5)), ((-6, -8), (5, -7)), ((-4, -5), (6, -4)))[f % 3]: c.r(x + u, v, 2, 1, GOLD[5])
    boards(c, 1, 8, 19, 3); c.light(0, 10, 1.7)

# ---------------------------------------------------------------- gems
def gemdrill(T=PURPLE, big=0):
    def fn(c, f):
        a = wave(f); deck(c, -22, 44); top = -18 - 2 * big; hx, hy = -9 + round(1.4 * wave(f, 1, .25)), top + 1 + round(1.4 * a)
        with part(c) as t: t.ball(-11, 0, 10, 6, STONE); cut(t, rect(-30, 5, 60, 9))
        for x, b, w, h, l, R in ((-17, 2, 5, 11, -3, BLUE), (-5, 2, 5, 9, 3, BLUE if not big else PINK), (-13, 3, 6, 12, -1, BLUE)): shard(c, x, b, w, h, R, l, (130, 215, 255))
        body(c, 4, -3, 17, 8, CREAM, 4, T); vents(c, 14, -1, 5, 2); bulb(c, 6, -1, GREEN, f < 3)
        limb(c, 12, -6, 13 + round(a), top); knob(c, 12.5, -6, 4, T); limb(c, 12 + round(a), top, hx + 1, hy, CREAM); knob(c, 13.5 + round(a), top + .5, 4, T)
        bit(c, hx, hy + 2, 7 + 2 * big, 9 + big, f, METAL if not big else GOLD); knob(c, hx + .5, hy + .5, 4, T)
        q = ((-3, 0), (3, 1), (0, -2)) if f % 2 else ((-4, -2), (4, -1), (1, 1))
        for u, v in q: c.r(hx + u, hy + 12 + v, 2, 1, WHITE[5]); c.p(hx + u, hy + 13 + v, BLUE[4]); c.glowr(hx + u, hy + 12 + v, 2, 2, (200, 240, 255))
        if big:
            with part(c) as t: t.el(-11, -1, 13, 4, GOLD[3]); t.el(-11, -1.6, 13, 3.6, GOLD[4]); cut(t, oval(-11, -1.4, 10.5, 2.4) | rect(-30, -9, 60, 8)); [bulb(t, -21 + i * 5, 0 + (i in (1, 2, 3)), PINK, (f + i) % 3 > 0) for i in range(5)]
        for i in range(2 + big): x = 5 + i * 6; shard(c, x, 9, 5, 5, (BLUE, PINK, GREEN)[i], 0, (160, 220, 255))
        hazard(c, -20, 6, 22); c.light(-5, 10, 1.7)
    return fn
art('gemdrill', 'earth', 6)(gemdrill()); art('gemdrill2', 'earth', 6)(gemdrill(PINK, 1))

# ---------------------------------------------------------------- charcoal
def coals(c, x, y, n=6, f=0): pile(c, x, y, COAL, n); c.r(x + 5, y - 5, 2, 1, ORANGE[3 + f % 2]); c.r(x + 1, y - 1, 2, 1, RED[3 + (f // 2) % 2]); c.glowr(x + 5, y - 5, 2, 1, GLOW['fire']); c.glowr(x + 1, y - 1, 2, 1, GLOW['fire'])
@art('woodburner', 'earth', 6)
def woodburner(c, f):
    stack(c, -10, -23, 8, 14, IRON, ORANGE)
    for x, y in ((7, -1), (14, -1), (10, -7)):
        with part(c) as t: t.r(x, y - 3, 7, 6, WOOD[2]); t.el(x + 3.5, y + 3.5, 4, 4, WOOD[2]); t.el(x + 3.5, y + 3.5, 3.4, 3.4, WOOD[4]); t.el(x + 3.5, y + 3.5, 2, 2, WOOD[3]); t.p(x + 3, y + 3, WOOD[1])
    with part(c) as t:
        t.stones(-23, -13, 36, 23, BRICK, 7, 4, 3); m = oval(-6, 6, 15.5, 19) & (YY < 10); cut(t, ~m); u, v = (XX - -6) / 15.5, (YY - 6) / 19; t.dim(m & ((u + .35) ** 2 + (v + .3) ** 2 > 1.05), .8); t.dim(m & ((u + .5) ** 2 + (v + .35) ** 2 > 1.75), .74); t.r(-22, 8, 32, 2, STONE[3]); t.r(-22, 8, 32, 1, STONE[4]); cut(t, ~(m | rect(-21, 8, 30, 2)))
    with part(c) as t: t.r(-13, -1, 14, 10, STONE[4]); t.el(-6, -1, 7, 6, STONE[4]); t.r(-11, -1, 10, 10, IRON[0]); t.el(-6, -1, 5, 4.4, IRON[0]); t.r(-13, 1, 2, 1, STONE[2]); t.r(-1, 1, 2, 1, STONE[2]); t.r(-13, 5, 2, 1, STONE[2]); t.r(-1, 5, 2, 1, STONE[2]); t.r(-7, -7, 2, 2, STONE[5])
    fire(c, -10, 0, 8, 8, f); c.r(-10, 7, 8, 1, WOOD[1]); coals(c, 7, 9, 5, f); c.smoke(-6, -25, 1); c.light(-6, 10, 2.2, 'fire')
@art('woodburner2', 'earth', 6)
def woodburner2(c, f):
    for x, y in ((-14, -26), (-2, -28)): stack(c, x, y, 5, 14, IRON, TEAL); c.smoke(x + 2.5, y - 2)
    deck(c, -21, 42); body(c, -20, -12, 27, 16, CREAM, 4, ORANGE); lid(c, -21, -17, 29, 5, ORANGE); [hearth(c, x, -8, 7, 7, f, seed=i * 2) for i, x in enumerate((-17, -5))]
    with part(c) as t: t.poly([(8, -14), (20, -14), (17, -5), (11, -5)], TEAL[3]); t.poly([(8, -14), (12, -14), (13, -5), (11, -5)], TEAL[4]); t.r(8, -15, 13, 2, TEAL[5])
    log(c, 9, -18, 8, 4); body(c, 9, -5, 12, 9, CREAM, 0, TEAL); gauge(c, 11, -4, .5 + .3 * wave(f)); hazard(c, -19, 6, 22); coals(c, 7, 9, 6, f); c.light(-5, 12, 2.4, 'fire')

# ---------------------------------------------------------------- the steam engine
def flywheel(c, cx, cy, r, f, R=ORANGE, spokes=5, dirn=1):
    u, v = XX + .5 - cx, YY + .5 - cy; d = np.hypot(u, v)
    with part(c) as t:
        for k in range(spokes): a = TAU * (k / spokes + dirn * f / 6 / spokes * (1 if spokes > 3 else 1)); t.line(cx - .5, cy - .5, cx - .5 + math.cos(a) * (r - 1), cy - .5 + math.sin(a) * (r - 1), METAL[3], 2)
        q = (d <= r) & (d > r - 3.2); t.fill(q, R[3]); t.fill(q & (u + v < -r * .5), R[4]); t.fill(q & (u + v > r * .6), R[2]); t.fill((d <= r - 2.2) & (d > r - 3.2), R[1]); t.fill(d < 2.8, GOLD[3]); t.fill(d < 1.4, GOLD[5])
@art('engine', 'earth', 6)
def engine(c, f):
    a = TAU * f / 6; deck(c, -34, 68)
    with part(c) as t: t.tube(-22, -24, 5, 10, IRON); t.poly([(-25, -31), (-14, -31), (-17, -24), (-22, -24)], IRON[2]); t.poly([(-25, -31), (-21, -31), (-20, -24), (-22, -24)], IRON[4]); t.r(-26, -32, 13, 2, GOLD[4]); t.r(-26, -31, 13, 1, GOLD[2])
    with part(c) as t: t.dome(-7, -14, 4, 5, GOLD)
    with part(c) as t:
        t.pipe(-31, -15, 36, 17, TEAL)
        for x in (-24, -13, -2): t.pipe(x, -15, 3, 17, GOLD)
    with part(c) as t: t.el(-31, -6.5, 3, 8.5, CREAM[4]); t.el(-31, -6.5, 1.8, 5.5, CREAM[2]); t.el(-31, -6.5, 1, 2, GOLD[4])
    for x in (-27, -8): body(c, x, 0, 7, 5, SLATE, 0)
    body(c, 5, -17, 19, 21, CREAM, 0, TEAL); lid(c, 3, -22, 23, 6, ORANGE); hearth(c, 8, -7, 8, 7, f); gauge(c, 8, -16, .5 + .4 * wave(f)); bulb(c, 18, -14, GREEN, f < 3); c.r(17, -7, 4, 6, SLATE[2]); c.r(17, -7, 4, 1, SLATE[4])
    cx, cy = 27, -4; flywheel(c, cx - .5, cy, 10, f, spokes=6); px_, py_ = cx + 5 * math.cos(a), cy + 5 * math.sin(a)
    with part(c) as t: t.line(-2, 2, round(px_) - 1, round(py_), METAL[4], 2); t.r(-12, 0, 13, 5, GOLD[3]); t.r(-12, 0, 13, 1, GOLD[5]); t.r(-12, 4, 13, 1, GOLD[1])
    knob(c, px_, py_ + .5, 2, METAL); hazard(c, -32, 6, 24); coals(c, 3, 9, 6, f); c.smoke(-19, -33, 1); c.light(12, 12, 2.2, 'fire')

# ---------------------------------------------------------------- oil
OIL = ramp('0e0a20', '1a1430', '2c2348', '463a68', '7a6ea0', 'c8c4e4')
def pump(R=TEAL, T=ORANGE, big=0):
    def fn(c, f):
        s = 1 + .2 * big; W = 13 + 3 * big; deck(c, -W, 2 * W); a = .26 * wave(f, 1, 1 / 12); py = -16 - 3 * big
        L = 9 + 3 * big; e = lambda q, d=0: (q * math.cos(a) + d * math.sin(a), py + q * math.sin(a) - d * math.cos(a)); hx, hy = e(-L)
        with part(c) as t: t.r(-L, round(hy), 1, round(-2 - hy), METAL[4]); t.r(-L + 1, round(hy), 1, round(-2 - hy), METAL[2])
        with part(c) as t: t.tube(-L - 2, -4, 6, 6, IRON); t.tube(-L - 3, -5, 8, 2, T)
        with part(c) as t: [t.line(1 + k * 0, py + 1, 1 + k * 6, 2, R[4 if k < 0 else 2], 2) for k in (1, -1)]; t.r(-2, -7, 7, 1, R[3])
        body(c, 3, -5, W - 4, 8, CREAM, 3, T); bulb(c, W - 5, -4, GREEN, f < 3)
        with part(c) as t: t.poly([e(-L, 2.6), e(L, 2.6), e(L, -2), e(-L, -2)], R[3]); t.poly([e(-L, 2.6), e(L, 2.6), e(L, 1.2), e(-L, 1.2)], R[5])
        with part(c) as t: x, y = e(-L); t.poly([(x - 3, y - 4), (x + 3, y - 3.4), (x + 3, y + 3), (x, y + 5.5), (x - 3, y + 2)], T[3]); t.poly([(x - 3, y - 4), (x - 1, y - 4), (x - 1, y + 3), (x - 3, y + 2)], T[5]); t.p(x + 1, y - 1, T[1])
        with part(c) as t: x, y = e(L); t.ball(round(x) + .5, round(y) + 1.5, 4.2 + big, 4.2 + big, IRON, False)
        knob(c, 1.5, py + .5, 2.5, GOLD); hazard(c, -W + 2, 6, 10)
        for x in ((2,) if not big else (0, 8)):
            with part(c) as t: t.tube(x, 1, 7, 8, OIL); t.tube(x, 3, 7, 1, GOLD); t.tube(x, 7, 7, 1, GOLD); t.el(x + 3.5, 1, 3.5, 1.6, OIL[4]); t.el(x + 3.5, 1, 2.2, .8, OIL[0])
        c.light(0, 9, 1.3)
    return fn
art('pump', 'earth', 6)(pump()); art('pump2', 'earth', 6)(pump(ORANGE, TEAL, 1))

# ---------------------------------------------------------------- the lab
def flask(c, x, y, R=PURPLE, s=0):
    """A little round flask, five across; y is its foot."""
    c.m(x, y - 5, [' ww ', ' ww ', ' bb ', 'aabb', 'abbc', ' cc '], {'w': WHITE[5], 'a': R[5], 'b': R[4], 'c': R[2]})
def plinth(c, x, y, w, h=4, R=STONE):
    with part(c) as t:
        t.r(x, y, w, h, R[3]); t.r(x, y, w, 1, R[5]); t.r(x, y + h - 1, w, 1, R[1]); t.r(x + round(w * .7), y + 1, w - round(w * .7), h - 2, R[2])
        for i in range(9, w - 4, 11): t.r(x + i, y + 1, 1, h - 1, R[1])
def dishpan(c, x, y, r, f, R=WHITE):
    """A radar dish, turning on its stalk."""
    q = math.cos(TAU * f / 6) * .8; w = max(2.2, r * abs(.45 + .55 * abs(math.sin(TAU * f / 6 + .6)))); s = q * r * .8
    with part(c) as t: t.el(x, y, w, r, R[3]); t.el(x + (.8 if s > 0 else -.8), y, w * .8, r * .82, R[4 if s < 0 else 2]); t.line(x, y, x + s, y - 1, SLATE[1], 2); t.r(round(x + s) - 1, y - 2, 3, 3, RED[3]); t.r(round(x + s) - 1, y - 2, 2, 1, RED[5])
def glassdome(c, cx, base, rx, ry, inside, ring=ORANGE):
    o = oval(cx, base, rx, ry) & (YY < base)
    with part(c) as t:
        t.fill(o, BLUE[2]); t.fill(o & oval(cx - rx * .12, base, rx * .84, ry * .9), BLUE[3]); inside(t)
        e = o & ~oval(cx, base, rx - 1.3, ry - 1.3); t.fill(e, BLUE[4])
        t.fill(o & oval(cx - rx * .46, base - ry * .56, rx * .14, ry * .24), WHITE[5]); t.fill(o & oval(cx - rx * .62, base - ry * .26, rx * .08, ry * .10), WHITE[5]); t.glow(o, (170, 215, 255))
    with part(c) as t: t.r(round(cx - rx) - 1, base, round(2 * rx) + 2, 3, ring[3]); t.r(round(cx - rx) - 1, base, round(2 * rx) + 2, 1, ring[5]); t.r(round(cx - rx) - 1, base + 2, round(2 * rx) + 2, 1, ring[2])
def brew(f, cx, y, s=1.):
    """What's cooking under the dome: a big flask with bubbles going up."""
    def fn(t):
        r = 6.4 * s; t.r(round(cx - 2), round(y - 17 * s), 5, round(8 * s), PURPLE[4]); t.r(round(cx - 3), round(y - 17 * s) - 1, 7, 2, WHITE[5]); t.ball(cx + .5, y - r, r, r - .3, PURPLE)
        t.fill(oval(cx + .5, y - r, r, r - .3) & (YY < y - r * 1.25), PURPLE[5]); t.r(round(cx - 1), round(y - 15 * s), 3, round(6 * s), PURPLE[5])
        for i in range(3): q = (f / 6 + i / 3) % 1; t.r(round(cx - 2 + (i * 5) % 5), round(y - 4 - q * (17 * s)), 2, 2, WHITE[5])
    return fn
def slide(c, x, y, w, h, R=ORANGE):
    """The company's door: enamel, with a porthole."""
    with part(c) as t: t.r(x - 2, y - 2, w + 4, h + 2, WHITE[4]); t.r(x + w, y - 1, 2, h + 1, WHITE[2])
    with part(c) as t: t.box(x, y, w, h, R); t.r(x + w // 2, y + 1, 1, h - 1, R[1]); t.el(x + w / 2, y + 5.5, 3.2, 3.2, WHITE[4]); t.el(x + w / 2, y + 5.5, 2.2, 2.2, BLUE[3]); t.glow(oval(x + w / 2, y + 5.5, 2.2, 2.2)); t.r(x + w // 2 + 2, y + h - 7, 1, 3, GOLD[5])
    with part(c) as t: t.r(x - 3, y + h - 1, w + 6, 3, STONE[3]); t.r(x - 3, y + h - 1, w + 6, 1, STONE[5])
def lab(big=0):
    def fn(c, f):
        H = 8 * big; top = -17 - H
        with part(c) as t: t.r(-34, top - 8, 68, 10, SLATE[4]); t.r(-34, top - 8, 68, 1, SLATE[5])
        body(c, -33, top, 66, 26 + H, CREAM, 0); 
        plinth(c, -34, 5, 68)
        if big: body(c, -14, top - 14, 9, 11, CREAM, 3, ORANGE); body(c, -4 - 1, top - 10, 7, 7, CREAM, 2, TEAL)
        lid(c, -35, top - 2, 70, 5, TEAL)
        with part(c) as t: t.r(-22, top - 13, 2, 11, METAL[3]); t.r(-21, top - 13, 1, 11, METAL[1]); t.r(-24, top - 4, 6, 2, METAL[2])
        dishpan(c, -21.5, top - 18 - big, 7 + big, f)
        glassdome(c, 16, top - 3, 15 + big, 18 + big * 3, brew(f, 16, top - 3, 1 + .12 * big))
        if big: [bulb(c, -32 + i * 6, top, (GOLD if i % 2 else BLUE), (f + i) % 3 > 0) for i in range(11)]
        if big:
            with part(c) as t: t.pane(-4, -20, 32, 4, WHITE, False, BLUE, 'win', False); [t.r(x, -20, 1, 4, WHITE[4]) for x in (4, 12, 20)]; t.r(-5, -15, 34, 1, TEAL[3])
        slide(c, -26, -10, 13, 19)
        with part(c) as t: t.r(-28, -20 - H, 17, 8, INDIGO[2]); t.r(-28, -20 - H, 17, 1, INDIGO[4]); flask(t, -26, -14 - H, PURPLE); flask(t, -21, -14 - H, GREEN); flask(t, -16, -14 - H, PINK)
        with part(c) as t: t.pane(-4, -10, 32, 11, WHITE, False, BLUE); [flask(t, -2 + i * 5, 0, (GREEN, GOLD, PINK, PURPLE, TEAL, RED)[i]) for i in range(6)]; t.r(6, -10, 1, 11, WHITE[4]); t.r(17, -10, 1, 11, WHITE[4])
        c.flowers(-5, 6, 34, 5); c.light(0, 17, 2.6, '180,220,255')
    return fn
art('lab', 'earth', 6)(lab()); art('lab2', 'earth', 6)(lab(1))

# ---------------------------------------------------------------- chemistry
def barrel(c, x, y, R, w=8, h=9):
    with part(c) as t: t.tube(x, y - h, w, h, R); t.tube(x, y - h + 2, w, 1, METAL); t.tube(x, y - 3, w, 1, METAL); t.el(x + w / 2, y - h, w / 2, 1.8, R[4]); t.el(x + w / 2, y - h, w / 2 - 1.2, 1, R[2])
def chem(R=ORANGE, big=0):
    def fn(c, f):
        deck(c, -34, 68, 5, 9); stack(c, 13, -37 - 2 * big, 8, 32, IRON, R)
        run(c, [(-24, -20), (-24, -30), (-7, -30)], GOLD, GOLD); tank(c, -23, 3, 10, 24, CREAM, R); tank(c, -4, 3, 8, 30 + 3 * big, CREAM, TEAL); run(c, [(3, -24), (16, -24)], METAL, METAL)
        gauge(c, -27, -13, .5 + .35 * wave(f)); gauge(c, -8, -17, .5 + .35 * wave(f, 1, .4)); 
        with part(c) as t: t.m(-6, -8, ['  a  ', '  a  ', ' aab ', 'aaabb', 'aaabb', ' bbb '], {'a': TEAL[4], 'b': TEAL[2]})
        body(c, 9, -10, 24, 15, R, 5)
        with part(c) as t:
            t.r(12, -7, 17, 9, CREAM[4]); t.r(13, -6, 15, 7, GOLD[1]); t.r(13, -4, 15, 5, GOLD[3]); t.r(13, -4, 15, 1, GOLD[5]); t.glowr(13, -6, 15, 7, GLOW['fire'])
            for i in range(4): q = (f + i * 2) % 6; t.r(14 + i * 4, 0 - q, 2, 2, GOLD[5]); t.glowr(14 + i * 4, 0 - q, 2, 2, GLOW['lamp'])
        if big: 
            with part(c) as t: t.tube(24, -18, 7, 4, IRON); t.ball(27.5, -22, 7, 7, GOLD); t.r(20, -22, 15, 2, IRON[2]); t.glow(t.a[..., 3] > 0, GLOW['lamp'])
        else: 
            with part(c) as t: t.r(26, -18, 2, 5, METAL[3]); t.el(27, -19, 3.5, 1.7, RED[3]); t.el(27, -19.4, 1.2, .6, RED[5])
        [bulb(c, 14 + i * 4, 2, GREEN, (f + i) % 3 > 0) for i in range(4 if big else 0)]
        run(c, [(-14, 2), (-14, 6), (5, 6), (5, 1), (9, 1)], TEAL, TEAL); barrel(c, -33, 10, RED); barrel(c, -25, 10, GOLD if big else RED)
        c.smoke(17, -40 - 2 * big, 1); hazard(c, 10, 5, 22); c.light(14, 11, 2.4, 'fire')
    return fn
art('chemplant', 'earth', 6)(chem()); art('chemplant2', 'earth', 6)(chem(PINK, 1))

# ---------------------------------------------------------------- the warehouse
def crate(c, x, y, s=11, R=WOOD):
    with part(c) as t: t.box(x, y - s, s, s, R, 2); t.line(x + 2, y - 3, x + s - 3, y - s + 2, R[4], 2); t.r(x, y - s, s, 2, R[4]); t.r(x, y - 2, s, 2, R[2]); t.r(x, y - s, 2, s, R[4]); t.r(x + s - 2, y - s, 2, s, R[2])
@art('warehouse', 'earth')
def warehouse(c):
    arch = lambda k, dy=0: (oval(0, -8 + dy, 35 - k, 29 - k) & (YY < -8 + dy)) | (rect(-35 + k, -8 + dy, 70 - 2 * k, 17 - dy))
    with part(c) as t:
        m = arch(0, -4); t.fill(m, ORANGE[3]); t.fill(m & (XX > 14), ORANGE[2]); [t.fill(m & (XX == x), ORANGE[1]) for x in range(-33, 35, 6)]; [t.fill(m & (XX == x + 1), ORANGE[4]) for x in range(-33, 12, 6)]
    with part(c) as t:
        t.fill(arch(0), ORANGE[4]); t.fill(arch(0) & (XX > 8) & (XX + YY > -10), ORANGE[3]); t.fill(arch(3), ORANGE[1]); m = arch(4); t.fill(m, CREAM[4]); [t.fill(m & ((XX + 400) % 5 == 0), CREAM[3]) for _ in (0,)]; t.fill(m & (XX > 24), CREAM[3]); t.fill(m & ~arch(4, 2), CREAM[2])
    plinth(c, -35, 5, 70)
    with part(c) as t: t.r(-17, -14, 34, 23, TEAL[3]); t.r(-17, -14, 34, 1, TEAL[5]); t.r(15, -13, 2, 22, TEAL[2]); t.r(-14, -11, 28, 20, IRON[0])
    crate(c, -13, 8, 10); crate(c, -2, 8, 11, STRAW); crate(c, -9, -3 + 1, 9); barrel(c, 8, 8, TEAL, 6, 8); c.glow(rect(-14, -11, 28, 19), GLOW['win'])
    for i in range(3): c.r(-14, -11 + i * 3, 28, 3, METAL[3]); c.r(-14, -11 + i * 3, 28, 1, METAL[5]); c.r(-14, -9 + i * 3, 28, 1, METAL[1])
    c.r(-3, -4, 6, 1, GOLD[4])
    with part(c) as t: t.r(-10, -28, 20, 10, INDIGO[2]); t.r(-10, -28, 20, 1, INDIGO[4]); t.r(-10, -19, 20, 1, INDIGO[1]); t.m(-4, -27, ['aaaaaaaa', 'abbccbba', 'abbccbba', 'abbbbbba', 'abbbbbba', 'aaaaaaaa'], {'a': GOLD[5], 'b': GOLD[3], 'c': WHITE[5]})
    for x in (-23, 19):
        with part(c) as t: t.r(x + 1, -15, 2, 2, IRON[2]); t.r(x, -13, 4, 5, GOLD[5]); t.r(x, -13, 4, 1, IRON[2]); t.glowr(x, -12, 4, 4)
    hazard(c, -17, 8, 34, 2); crate(c, 20, 10, 12); crate(c, 22, -4, 9, STRAW); barrel(c, -31, 10, TEAL); barrel(c, -24, 10, RED); c.light(-7, 17, 2.4)

# ---------------------------------------------------------------- the launch pad: the rocket stands at (0, -22)
@art('pad', 'earth', shadow=('oval', 5, -17, 35, 18))
def pad(c):
    with part(c) as t:
        t.el(0, -18, 35, 18, STONE[1]); t.r(-35, -22, 70, 4, STONE[1]); [t.fill(oval(0, -18, 35, 18) & (XX >= x) & (XX < x + 5), STONE[2]) for x in range(-35, 35, 10)]; t.el(0, -22, 35, 18, STONE[5]); t.el(0, -21.4, 34, 17.4, STONE[4])
        for k in range(8): a = TAU * (k + .5) / 8; t.line(math.cos(a) * 26, -22 + math.sin(a) * 13, math.cos(a) * 33, -22 + math.sin(a) * 16.6, STONE[3])
        t.el(0, -22, 25, 12.8, ORANGE[2]); t.el(0, -21.6, 25, 12.6, ORANGE[3]); t.el(0, -22, 21, 10.6, STONE[4]); t.el(0, -22, 16, 8.2, IRON[2]); t.el(0, -21.4, 15, 7.4, SLATE[1]); t.el(0, -21, 11, 5.4, IRON[1])
        [t.fill(oval(0, -21, 11, 5.4) & (XX == x), IRON[3]) for x in range(-10, 11, 4)]
        for k in range(8): a = TAU * k / 8; x, y = round(math.cos(a) * 18.5), round(-22 + math.sin(a) * 9.4); t.r(x - 2, y, 4, 1, WHITE[5])
        for k in range(10): a = TAU * (k + .5) / 10; bulb(t, round(math.cos(a) * 31) - 1, round(-22 + math.sin(a) * 15.6) - 1, GOLD)
    with part(c) as t: t.r(-34, -30, 16, 5, SLATE[3]); t.r(-34, -30, 16, 1, SLATE[5]); t.r(-34, -26, 16, 1, SLATE[1])
    with part(c) as t:
        for i in range(5): y = -70 + i * 8; t.line(-31, y, -21, y + 8, ORANGE[2]); t.line(-21, y, -31, y + 8, ORANGE[3]); t.r(-31, y, 11, 1, CREAM[4])
        t.r(-32, -70, 2, 41, ORANGE[4]); t.r(-22, -70, 2, 41, ORANGE[2]); t.r(-31, -70, 1, 41, ORANGE[3])
    body(c, -34, -73, 16, 4, CREAM, 3); 
    with part(c) as t: t.r(-28, -78, 4, 3, RED[3]); bulb(t, -27, -79, RED); t.r(-28, -76, 4, 1, IRON[2])
    for y in (-58, -42): 
        with part(c) as t: t.r(-20, y, 9, 3, CREAM[4]); t.r(-20, y + 2, 9, 1, CREAM[2]); t.r(-12, y - 1, 2, 5, TEAL[3])
    c.curve([(-20, -50), (-15, -44), (-12, -50)], IRON[1], 1); tank(c, 27, -27, 6, 17, WHITE, TEAL); body(c, 19, -6, 11, 8, CREAM, 3, ORANGE); bulb(c, 21, -4, GREEN); bulb(c, 25, -4, GOLD); c.light(0, -19, 2.8, 'lamp')

# ---------------------------------------------------------------- the three Wonders
def temple(c, T, f):
    for i, (r, q, y) in enumerate(((45, 13, -4), (38, 10.5, -10), (31, 8.5, -16))):
        with part(c) as t:
            m = oval(0, y, r, q) | (rect(-r, y - 6, 2 * r, 6)); t.fill(m, STONE[3]); t.fill(m & (XX < -r * .45), STONE[4]); t.fill(m & (XX > r * .4), STONE[2]); t.fill(m & (XX > r * .78), STONE[1]); [t.fill(m & (XX == round(r * math.sin(a))), STONE[1]) for a in (-1.1, -.72, -.36, 0, .36, .72, 1.1)] if i < 2 else None
            t.el(0, y - 5, r, q, STONE[5]); t.el(0, y - 4.4, r - 1, q - .6, STONE[4])
            if i == 2: t.el(0, y - 5, 25, 6.4, T[2]); t.el(0, y - 4.6, 24, 5.8, T[3]); t.el(0, y - 5, 17, 4, T[4])
    for k in range(7): a = math.pi * (k + .5) / 7; bulb(c, round(math.cos(a) * 41) - 1, round(-9 + math.sin(a) * 11.4) - 1, GOLD, (f + k) % 3 > 0)
    with part(c) as t: t.r(-7, -13, 14, 22, T[2]); t.r(-6, -13, 12, 22, T[3]); [t.r(-7, y, 14, 1, T[4]) for y in (-8, -2, 4)]; t.r(-7, -13, 1, 22, GOLD[4]); t.r(6, -13, 1, 22, GOLD[3])
def ring(c, cx, cy, rx, ry, R, front, w=2.4, col=None, tilt=0.):
    """Half of a hoop: the far side or the near side."""
    u, v = XX + .5 - cx, YY + .5 - cy; U, V = u * math.cos(tilt) + v * math.sin(tilt), -u * math.sin(tilt) + v * math.cos(tilt); m = ((U / rx) ** 2 + (V / ry) ** 2 <= 1) & ((U / max(.5, rx - w)) ** 2 + (V / max(.4, ry - w * .8)) ** 2 > 1) & ((V >= 0) if front else (V < 0))
    with part(c) as t: t.fill(m, R[3] if front else R[2]); t.fill(m & (u + v * .4 < -rx * .25), R[4] if front else R[3]); t.fill(m & (u > rx * .55), R[2] if front else R[1]); col and t.glow(m, col)
def column(c, x, y0, y1):
    with part(c) as t: t.tube(x - 3, y0, 6, y1 - y0, STONE); t.r(x - 4, y0, 8, 2, GOLD[4]); t.r(x - 4, y0 + 1, 8, 1, GOLD[2]); t.r(x - 4, y1 - 3, 8, 3, STONE[4]); t.r(x - 4, y1 - 1, 8, 1, STONE[2])
@art('wonder_precious', 'earth', 6)
def wonder_precious(c, f):
    temple(c, PINK, f); G = round(1.5 * wave(f)); [column(c, x, -50, -23) for x in (-13, 13)]; ring(c, 0, -50, 33, 8, GOLD, False, 5)
    for x, y, h, R in ((-19, -14, 10, BLUE), (-10, -13, 7, GOLD), (10, -13, 7, GREEN), (19, -14, 10, PURPLE)): shard(c, x, y, 6, h, R, 0, (255, 200, 230))
    [column(c, x, -49, -16) for x in (-28, 28)]
    with part(c, 0, G) as t:
        T, S, B = -72, -61, -36; t.poly([(-15, S), (-8, T), (8, T), (15, S), (0, B)], PINK[3]); t.poly([(-15, S), (-8, T), (-4, S)], PINK[5]); t.poly([(-8, T), (8, T), (4, S), (-4, S)], PINK[4]); t.poly([(8, T), (15, S), (4, S)], PINK[3]); t.poly([(-15, S), (-4, S), (0, B)], PINK[4]); t.poly([(4, S), (15, S), (0, B)], PINK[2]); t.poly([(-9 + 3 * (f % 6), S), (-7 + 3 * (f % 6), S), (0, B)], PINK[5]) if f < 6 else None
        t.r(-7, T + 2, 5, 1, WHITE[5]); t.glow(t.a[..., 3] > 0, (255, 150, 200))
    ring(c, 0, -50, 33, 8, GOLD, True, 5); [bulb(c, x, y, PINK) for x, y in ((-22, -46), (-9, -44), (8, -44), (20, -46))]
    for i, (x, y) in enumerate(((-21, -66), (20, -70), (18, -58))): (f + i * 2) % 6 < 2 and c.m(x - 2, y - 2, ['  a  ', '  a  ', 'aabaa', '  a  ', '  a  '], {'a': PINK[5], 'b': WHITE[5]})
    c.light(0, -2, 4, '255,170,210')
@art('wonder_tech', 'earth', 6)
def wonder_tech(c, f):
    temple(c, BLUE, f); y = -53
    with part(c) as t: t.poly([(-15, -16), (-9, -34), (9, -34), (15, -16)], CREAM[3]); t.poly([(-15, -16), (-9, -34), (-3, -34), (-6, -16)], CREAM[4]); t.poly([(9, -16), (6, -34), (9, -34), (15, -16)], CREAM[2]); t.r(-15, -17, 30, 3, TEAL[3]); t.r(-15, -17, 30, 1, TEAL[5]); t.r(-12, -25, 24, 2, TEAL[3]); [bulb(t, x, -21, BLUE, (f + i) % 3 > 0) for i, x in enumerate((-9, -4, 1, 6))]
    with part(c) as t: t.el(0, -35, 13, 4, ORANGE[3]); t.el(0, -36, 12, 3, ORANGE[4])
    ring(c, 0, y, 31, 8, WHITE, False, 2.4, (190, 230, 255), -.32)
    with part(c) as t:
        o = oval(0, y, 20, 20); t.ball(0, y, 20, 20, BLUE); u = (XX + .5) / 20; v = (YY + .5 - y) / 20; w = np.sqrt(np.clip(1 - v * v, .01, 1))
        lon = np.arcsin(np.clip(u / w, -1, 1)) / TAU * 12 + f / 6; gy = np.round(np.arcsin(np.clip(v, -1, 1)) / TAU * 12 * 4) / 4
        g = o & (((lon % 1) < .16) | (np.abs(np.arcsin(np.clip(v, -1, 1)) / TAU * 12 - np.round(np.arcsin(np.clip(v, -1, 1)) / TAU * 12)) < .1)) & oval(0, y, 18.6, 18.6); t.fill(g, BLUE[4]); t.fill(g & (u + v > .5), BLUE[3]); t.fill(oval(-8, y - 10, 4, 2.6), WHITE[5]); t.glow(o, (130, 200, 255))
    ring(c, 0, y, 31, 8, WHITE, True, 2.4, (190, 230, 255), -.32)
    for k in range(3):
        a = TAU * (f / 18 + k / 3); U, V = 30 * math.cos(a), 7 * math.sin(a); x, q = U * math.cos(-.32) - V * math.sin(-.32), y + U * math.sin(-.32) + V * math.cos(-.32)
        if V > 0 or abs(x) > 19: knob(c, round(x) + .5, round(q) + .5, 3.4, GOLD); c.glow(oval(x, q, 3, 3), GLOW['lamp'])
    c.light(0, -2, 4, '150,210,255')
@art('wonder_energy', 'earth', 6)
def wonder_energy(c, f):
    temple(c, GREEN, f); y = -46; r = 13 + .8 * wave(f)
    def claw(s, R=CREAM):
        with part(c) as t:
            for k, w in ((2, 8), (3, 6), (4, 3)): t.curve([(s * 25 - (k - 2), -18), (s * 38 - (k - 2), -48), (s * 13 - (k - 2), -70)], R[k], w)
            t.r(round(s * 25) - 6, -22, 12, 6, ORANGE[3]); t.r(round(s * 25) - 6, -22, 12, 1, ORANGE[5]); t.r(round(s * 25) - 6, -17, 12, 1, ORANGE[1])
    [claw(s) for s in (-1, 1)]; tl = .5 * wave(f, .5); ring(c, 0, y, 22, 7, GOLD, False, 3.2, None, tl * .6 - .25)
    with part(c) as t: t.poly([(-10, -17), (-5, -28), (5, -28), (10, -17)], CREAM[3]); t.poly([(-10, -17), (-5, -28), (-1, -28), (-3, -17)], CREAM[4]); t.r(-6, -30, 12, 3, TEAL[3]); t.r(-6, -30, 12, 1, TEAL[5])
    with part(c) as t:
        t.el(0, y, r, r, GREEN[2]); t.el(-.6, y - .6, r - 1, r - 1, GREEN[3]); t.el(-1.4, y - 1.4, r - 3.4, r - 3.4, GREEN[4]); t.el(-2.2, y - 2.2, r - 6.5, r - 6.5, GREEN[5]); t.el(-3, y - 3, r - 9.5, r - 9.5, WHITE[5])
        for k in range(3): a = TAU * (k / 3 + f / 18); t.line(math.cos(a) * 5, y + math.sin(a) * 5, math.cos(a + .5) * 11, y + math.sin(a + .5) * 11, WHITE[5]); 
        t.glow(oval(0, y, r, r), (150, 255, 170))
    ring(c, 0, y, 22, 7, GOLD, True, 3.2, None, tl * .6 - .25)
    with part(c) as t: t.poly([(3, -80), (-7, -67), (-1, -67), (-4, -57), (7, -71), (1, -71), (6, -80)], GOLD[4]); t.poly([(3, -80), (-7, -67), (-5, -67), (5, -80)], GOLD[5]); t.glow(t.a[..., 3] > 0, (255, 230, 120))
    c.light(0, -2, 4, '150,255,170')

# ---------------------------------------------------------------- power, and the things in every camp
@art('battery', 'common', 6)
def battery(c, f):
    n = min(4, f + 1) if f < 5 else 4
    with part(c) as t: t.r(-10, 5, 20, 4, IRON[2]); t.r(-10, 5, 20, 1, IRON[4]); t.r(-10, 8, 20, 1, IRON[1])
    with part(c) as t: t.tube(-3, -20, 6, 5, GOLD, 1.5)
    with part(c) as t: t.tube(-9, -14, 18, 20, CREAM); t.el(0, 5.5, 9, 2, CREAM[2]); t.tube(-9, -15, 18, 4, TEAL, 2.4)
    with part(c) as t:
        t.r(-6, -8, 7, 12, IRON[1])
        for i in range(4): on = i < n; t.r(-5, 1 - i * 3, 5, 2, GREEN[3 if on else 1]); t.r(-5, 1 - i * 3, 5, 1, GREEN[5 if on else 1]); t.glowr(-5, 1 - i * 3, 5, 2, (125, 255, 160))
    bolt(c, 2, -6, GOLD if f == 4 else ORANGE); c.light(0, 7, 1.1, '125,255,160')
@art('solar', 'common')
def solar(c):
    with part(c) as t: t.r(-7, 5, 14, 4, SLATE[3]); t.r(-7, 5, 14, 1, SLATE[5]); t.r(-7, 8, 14, 1, SLATE[1])
    with part(c) as t: t.tube(-2, -4, 4, 10, METAL)
    with part(c) as t:
        L = lambda y: -11 + (y + 20) * -.0; t.poly([(-9, -21), (10, -21), (12, 1), (-12, 1)], CREAM[4]); t.r(-12, 0, 24, 2, CREAM[2]); t.r(-9, -21, 19, 1, CREAM[5])
        e = lambda x, y: x * (8.4 + (y + 20) / 20 * 2.2)
        for j in range(3):
            for i in range(3): y0, y1 = -19 + j * 6.4, -19 + j * 6.4 + 5.4; a, b = -1 + i * .69, -1 + i * .69 + .62; t.poly([(e(a, y0), y0), (e(b, y0), y0), (e(b, y1), y1), (e(a, y1), y1)], INDIGO[2 if (i + j) % 2 else 3] if i + j > 1 else BLUE[2]); t.poly([(e(a, y0), y0), (e(b, y0), y0), (e(a, y1), y1)], BLUE[4] if i + j == 0 else BLUE[3] if i + j < 3 else INDIGO[3])
    bulb(c, 4, 6, GREEN)
@art('dish', 'common')
def dish(c):
    with part(c) as t: t.poly([(-5, 8), (-2, -8), (2, -8), (5, 8)], METAL[2]); t.poly([(-5, 8), (-2, -8), (0, -8), (-2, 8)], METAL[4])
    body(c, -8, 2, 16, 7, CREAM, 3, ORANGE); bulb(c, -6, 3, GREEN); vents(c, 1, 3, 5, 1)
    with part(c) as t:
        o = oval(-1, -13, 11.5, 10.5); t.fill(o, WHITE[2]); t.fill(oval(-2, -13.6, 10.4, 9.6), WHITE[4]); t.fill(o & oval(1, -11, 9, 8.6), WHITE[3]); t.fill(o & oval(2.4, -9.8, 6.4, 6.2), WHITE[2]); t.fill(o & ~oval(-1, -13, 10.4, 9.4), ORANGE[3]); t.fill(o & ~oval(-1, -13, 10.4, 9.4) & (XX + YY < -18), ORANGE[5]); t.fill(o & ~oval(-1, -13, 10.4, 9.4) & (XX + YY > -6), ORANGE[2])
    with part(c) as t: t.line(2, -10, -5, -18, METAL[3], 2)
    knob(c, -6, -18.5, 2.6, RED); c.glow(oval(-6, -18.5, 2.4, 2.4), (255, 120, 90))
@art('terminal', 'common', 6)
def terminal(c, f):
    G = [(14, 52, 50), (30, 110, 84), (92, 220, 140), (206, 255, 210)]
    with part(c) as t: t.r(-5, -4, 10, 8, SLATE[2]); t.r(-5, -4, 4, 8, SLATE[3])
    body(c, -9, 1, 18, 7, CREAM, 5, TEAL)
    for j in range(2): [c.r(-7 + i * 3 + j, -3 + j * 2, 2, 1, WHITE[5] if (i, j) != (3, 0) else RED[4]) for i in range(5 - j)]
    body(c, -9, -23, 18, 18, CREAM, 2)
    with part(c) as t:
        t.r(-7, -21, 14, 12, G[0])
        for j in range(4): w = (9, 5, 10, 7)[(j + f // 2) % 4]; t.r(-6, -20 + j * 3, w, 1, G[2]); 
        t.r(-7, -21 + (f * 2) % 12, 14, 1, G[1]); f % 2 or t.r(4, -11, 2, 1, G[3]); t.glowr(-7, -21, 14, 12, (130, 255, 190))
    bulb(c, 5, 3, GREEN, f < 3); bulb(c, 1, 3, ORANGE, f >= 3)
    with part(c) as t: t.r(5, -27, 1, 3, METAL[3]); t.r(5, -28, 2, 1, RED[4])
    c.light(0, 7, 1.5, '130,255,190')
@art('lander', 'common')
def lander(c):
    for s in (-1, 1):
        with part(c) as t: t.line(s * 6, -2, s * 11, 7, METAL[3 if s < 0 else 2], 2); t.line(s * 5, 2, s * 11, 6, METAL[2]); t.r(s * 11 - 3 + (s < 0), 7, 6, 2, METAL[4]); t.r(s * 11 - 3 + (s < 0), 8, 6, 1, METAL[1])
    with part(c) as t: t.poly([(-3, 2), (3, 2), (5, 7), (-5, 7)], IRON[2]); t.poly([(-3, 2), (-1, 2), (-2, 7), (-5, 7)], IRON[4])
    with part(c) as t:
        t.poly([(-10, -7), (10, -7), (9, 3), (-9, 3)], GOLD[3]); t.r(-10, -7, 20, 2, GOLD[5]); t.poly([(4, -5), (10, -5), (9, 3), (5, 3)], GOLD[2]); [t.line(x, -4, x - 1, 2, GOLD[2]) for x in (-6, -1, 3)]; t.poly([(-9, -4), (-6, -4), (-8, 0)], GOLD[5]); t.r(-9, 2, 18, 1, GOLD[1])
    with part(c) as t:
        t.dome(0, -10, 9.5, 14, CREAM); t.r(-9, -10, 19, 3, CREAM[3]); t.r(-9, -10, 6, 3, CREAM[4]); t.r(6, -10, 4, 3, CREAM[2]); t.fill(oval(0, -10, 9.5, 14) & (YY < -19), ORANGE[3]); t.fill(oval(0, -10, 9.5, 14) & (YY < -19) & (XX < -1), ORANGE[4]); t.r(-10, -11, 20, 2, TEAL[3]); t.r(-10, -11, 20, 1, TEAL[4])
    with part(c) as t: t.el(-1, -14, 4, 4, TEAL[3]); t.el(-1, -14, 2.8, 2.8, GOLD[4]); t.r(-3, -16, 2, 1, WHITE[5]); t.glow(oval(-1, -14, 2.8, 2.8))
    with part(c) as t: t.r(4, -28, 1, 7, METAL[3]); t.r(3, -28, 3, 2, RED[4])
    c.m(3, -4, ['aaa', 'aaa'], {'a': WHITE[5]}); c.light(0, 10, 1.8, 'lamp')
@art('rocket', 'common')
def rocket(c):
    with part(c) as t: t.poly([(-4, -3), (4, -3), (6, 4), (-6, 4)], IRON[2]); t.poly([(-4, -3), (-1, -3), (-2, 4), (-6, 4)], IRON[4]); t.r(-6, 3, 12, 1, IRON[1])
    for s in (-1, 1):
        with part(c) as t: t.poly([(s * 6, -16), (s * 13, -6), (s * 13, 3), (s * 6, -3)], ORANGE[3 if s < 0 else 2]); t.line(s * 7, -15, s * 12, -7, ORANGE[5 if s < 0 else 3]); t.r(12 if s > 0 else -13, -6, 1, 8, ORANGE[4 if s < 0 else 1])
    with part(c) as t:
        w = lambda y: 9.6 * math.sqrt(max(0, 1 - ((y + 14) / 32) ** 2)) if y < -14 else 9.6 - (y + 14) * .22
        for y in range(-46, -2):
            q = max(1, round(w(y + .5)))
            for x in range(-q, q): u = (x + .5) / q; R = ORANGE if y < -34 else TEAL if y in (-33, -32, -10, -9, -8) else CREAM; t.p(x, y, R[3 if u < -.82 else 5 if -.62 < u < -.36 else 4 if u < .1 else 3 if u < .5 else 2 if u < .82 else 1])
    with part(c) as t: t.el(0, -23, 5.2, 5.2, TEAL[3]); t.el(-.5, -23.5, 4.4, 4.4, TEAL[4]); t.el(0, -23, 3.6, 3.6, GOLD[4]); t.r(-2, -25, 2, 1, WHITE[5]); t.r(-3, -24, 1, 2, WHITE[5]); t.glow(oval(0, -23, 3.6, 3.6))
    with part(c) as t: t.poly([(-1, -14), (1, -14), (2, 2), (-2, 2)], ORANGE[4]); t.r(0, -12, 1, 13, ORANGE[2])
    [c.p(x, -17, CREAM[1]) for x in (-6, -3, 2, 5)]
@art('landingPad', 'common', shadow=None)
def landingPad(c):
    def oct(k): a, b, q, s = 33 - k, 23 - k * .8, 11, 8; return polygon([(-a + q, -b), (a - q, -b), (a, -b + s), (a, b - s), (a - q, b), (-a + q, b), (-a, b - s), (-a, -b + s)])
    c.fill(oct(0), SLATE[4]); c.fill(oct(0) & (YY > 8) & ~oct(1.5), SLATE[2]); c.fill(oct(1.6), SLATE[3])
    for x in (-17, 0, 17): c.fill(oct(1.6) & (XX == x), SLATE[2]); c.fill(oct(1.6) & (XX == x + 1), SLATE[4])
    c.fill(oct(1.6) & (YY == 0), SLATE[2]); c.fill(oct(1.6) & (YY == 1), SLATE[4])
    for r, k in ((18, 3), (14.6, None), (11, 5), (9.6, None)): c.fill(oval(0, 0, r, r * .74), (ORANGE[3] if k == 3 else CREAM[4]) if k else SLATE[2 if r > 12 else 3])
    c.fill(oval(0, 0, 18, 13.3) & ~oval(1, 1, 17.4, 12.7), ORANGE[4]); c.poly([(0, -7), (2.4, -2.4), (8, -2), (3.6, 1.4), (5, 6), (0, 3.4), (-5, 6), (-3.6, 1.4), (-8, -2), (-2.4, -2.4)], CREAM[5])
    for x, y in ((-24, -17), (22, -17), (-24, 15), (22, 15), (-30, -1), (28, -1)): c.r(x - 1, y - 1, 4, 4, IRON[1]); bulb(c, x, y, GOLD)
@art('methanestation', 'common', 6)
def methanestation(c, f):
    for x in (-10, 0, 10): stack(c, x, -26 - (x == 0) * 2, 6, 14, IRON, ORANGE); c.smoke(x + 3, -29 - (x == 0) * 2)
    deck(c, -34, 68); run(c, [(-22, -10), (-22, -18), (-8, -18)], TEAL, TEAL)
    with part(c) as t: t.r(-31, 0, 3, 5, SLATE[3]); t.r(-20, 0, 3, 5, SLATE[2])
    with part(c) as t: t.ball(-24, -5, 9.5, 9.5, GOLD); t.fill(oval(-24, -5, 9.5, 9.5) & (YY >= -6) & (YY < -4), ORANGE[2]); t.fill(oval(-24, -5, 9.5, 9.5) & (YY == -6), ORANGE[4])
    body(c, -14, -12, 34, 16, CREAM, 4, ORANGE); lid(c, -15, -17, 36, 5, TEAL); [hearth(c, x, -8, 6, 7, f, GAS, GLOW['lamp'], i * 2) for i, x in enumerate((-10, 0, 10 - 0))]
    with part(c) as t: t.pipe(20, -10, 13, 13, TEAL); t.pipe(21, -10, 2, 13, GOLD); t.pipe(30, -10, 2, 13, GOLD)
    gear(c, 26.5, -3.5, 5.6, 8, f / 6, CREAM, GOLD); bolt(c, 25, -19); hazard(c, -32, 6, 28); bulb(c, 24, 6, GREEN, f < 3); bulb(c, 28, 6, GOLD, f >= 3); c.light(-8, 12, 2.4, 'lamp')
@art('mast', 'camps', 6)
def mast(c, f):
    for s in (-1, 1): c.line(0, -20, s * 5, 5, METAL[2])
    with part(c) as t: t.tube(-1, -30, 3, 34, METAL)
    body(c, -4, -4, 9, 7, CREAM, 2, ORANGE); bulb(c, -2, -3, GREEN, f < 3)
    w = [6, 5, 3, 2, 4, 6][f]; k = [0, 1, 0, 1, 0, 1][f]
    with part(c) as t: t.r(-w + 1, -30, 2 * w, 1, METAL[4])
    for s in (-1, 1): 
        with part(c) as t: x = s * w; t.r(x - 1, -32, 3, 4, RED[4 if s < 0 else 3]); t.r(x - 1, -32, 1, 4, RED[5]); t.r(x + (s * (1 - 2 * k) > 0), -31, 1, 2, RED[2])
    with part(c) as t: t.poly([(-5, -24), (2, -24), (6, -26), (6, -20), (2, -22), (-5, -22)], TEAL[3]); t.r(-5, -24, 8, 1, TEAL[5])
    with part(c) as t: t.r(0, -35, 2, 3, IRON[2]); bulb(t, 0, -35, RED, f % 3 < 2)
@art('rover', 'camps')
def rover(c):
    with part(c) as t: t.r(-15, -13, 2, 12, METAL[3]); t.r(-14, -13, 1, 12, METAL[1])
    body(c, -17, -17, 9, 6, CREAM, 0); c.r(-16, -15, 3, 3, BLUE[1]); c.r(-12, -15, 3, 3, BLUE[1]); c.p(-16, -15, BLUE[5]); c.p(-12, -15, BLUE[5])
    body(c, -13, -4, 28, 7, CREAM, 0, ORANGE); c.r(6, -3, 5, 2, TEAL[3])
    with part(c) as t: t.poly([(-10, -9), (16, -9), (19, -4), (-13, -4)], CREAM[4]); [t.poly([(-9 + i * 6.2, -8), (-4 + i * 6.2, -8), (-4 + i * 6.8, -5), (-11 + i * 7, -5)], (BLUE[3], BLUE[2], INDIGO[3], INDIGO[2])[i]) for i in range(4)]
    for x in (-10, 1, 12): 
        with part(c) as t: t.el(x + .5, 3.5, 4.4, 4.4, IRON[1]); t.el(x, 3, 3.6, 3.6, IRON[2]); t.el(x + .5, 3.5, 2, 2, ORANGE[4]); t.p(x, 3, ORANGE[1])
    with part(c) as t: t.line(16, -2, 19, 2, METAL[3], 2)

# ---------------------------------------------------------------- the Moon: bucket wheels
def treads(c, x, y, w, h, f, R=IRON):
    with part(c) as t:
        t.fill(oval(x + h / 2, y + h / 2, h / 2, h / 2) | oval(x + w - h / 2, y + h / 2, h / 2, h / 2) | rect(x + h // 2, y, w - h, h), R[2]); [t.r(i, y, 2, 1, R[4]) for i in range(x + h // 2 + (f // 2) % 3, x + w - h // 2, 3)]; [t.r(i, y + h - 1, 2, 1, R[0]) for i in range(x + h // 2 + 2 - (f // 2) % 3, x + w - h // 2, 3)]
        for i in range(3): X = x + h / 2 + i * (w - h) / 2; t.el(X, y + h / 2, h / 2 - 1.8, h / 2 - 1.8, METAL[2]); t.el(X, y + h / 2, 1.6, 1.6, METAL[4])
def excavator(R=ORANGE, O=None, T=TEAL, big=0, G=None):
    O = O or LUNA
    def fn(c, f):
        cx, cy, r = -10, -6 - big, 11 + big; treads(c, -2, 0, 25, 9, f)
        limb(c, 8, -9, cx + 1, cy, R, 5); body(c, 1, -7, 21, 7, SLATE, 0); 
        body(c, 6, -17, 15, 13, CREAM, 0, T); lid(c, 5, -20 - big, 17, 4 + big, R)
        with part(c) as t: t.pane(8, -14, 8, 6, R, False, BLUE, 'win', False)
        with part(c) as t: t.r(16, -23 - big, 3, 2, IRON[2]); bulb(t, 17, -24 - big, GOLD, f % 3 < 2)
        u, v = XX + .5 - cx, YY + .5 - cy; d = np.hypot(u, v); n = 8; ph = -f / 6 / n * TAU
        with part(c) as t:
            t.fill(d <= r - 2, IRON[1])
            for k in range(4): a = ph + TAU * (k + .5) / 8; q = r - 3; t.line(cx - .5 - math.cos(a) * q, cy - .5 - math.sin(a) * q, cx - .5 + math.cos(a) * q, cy - .5 + math.sin(a) * q, METAL[2])
            m = (d <= r - 1) & (d > r - 3.8); t.fill(m, T[3]); t.fill(m & (u + v < -r * .4), T[4]); t.fill(m & (u + v > r * .5), T[2])
        for k in range(n):
            a = ph + TAU * k / n; x, y = cx + math.cos(a) * r, cy + math.sin(a) * r; tx, ty = -math.sin(a), math.cos(a); e = lambda p, q: (x + math.cos(a) * p + tx * q, y + math.sin(a) * p + ty * q)
            with part(c) as t: t.poly([e(-1.5, -2.6), e(2.6, -2.6), e(2.6, 2.2), e(-1.5, 1.2)], R[3]); t.poly([e(-1.5, -2.6), e(2.6, -2.6), e(2.6, -.8), e(-1.5, -.8)], O[4] if math.sin(a) < .5 else IRON[1])
        knob(c, cx, cy, 3.2, GOLD); pile(c, -21, 10, O, 6 if big else 5, (200, 215, 255))
        if big: [bulb(c, 4 + i * 4, -4, BLUE, (f + i) % 3 > 0) for i in range(4)]
        c.light(0, 10, 1.7)
    return fn
LUNA = ramp('3a3c70', '5c64a0', '8f9cd0', 'c0cdee', 'e6eefc', 'ffffff')
art('excavator', 'moon', 6)(excavator()); art('excavator2', 'moon', 6)(excavator(BLUE, None, GOLD, 1)); art('icedrill2', 'europa', 6)(excavator(BLUE, ICE, WHITE, 1))

# ---------------------------------------------------------------- Venus
def methanepump(T=ORANGE, big=0):
    def fn(c, f):
        r = 7.4 + big + .6 * wave(f); y = -8 - big; deck(c, -12, 24); s = round(1.5 * wave(f, 1, .25))
        for i in range(4):
            with part(c) as t: yy = y - 10 - big - i * (2 + (s > 0)) + 0; t.tube(-4 + i // 2, yy, 8 - i // 2 * 2, 2, CREAM if i % 2 else IRON)
        with part(c) as t: t.tube(-3, y - 9 - big, 6, 3, T)
        run(c, [(6, 1), (9, 1), (9, 7)], T, T)
        with part(c) as t: t.tube(-9, 0, 18, 5, CREAM); t.tube(-9, 2, 18, 2, T); t.el(0, 0, 9, 2.4, CREAM[4])
        with part(c) as t: t.ball(0, y, r, r, GOLD); q = (f / 6) % 1; [t.r(a, round(y + 5 - ((q + b) % 1) * 9), 2, 2, GOLD[5]) for a, b in ((-3, 0), (2, .4), (0, .7))]; t.glow(t.a[..., 3] > 0, GLOW['lamp'])
        for x, w in ((-9 - big, 2), (7 + big, 2)): c.curve([(x + (2 if x < 0 else -1), 1), (x * 1.18, y), (x * .35, y - 8 - big)], METAL[4 if x < 0 else 2], 1)
        if big: ring(c, 0, y + 1, 11, 3.4, TEAL, True, 2.2, (120, 240, 220)); [bulb(c, -8 + i * 4, 6, GREEN, (f + i) % 3 > 0) for i in range(3)]
        else: bulb(c, -7, 6, GREEN, f < 3)
        c.light(0, 7, 1.7, 'lamp')
    return fn
art('methanepump', 'venus', 6)(methanepump()); art('methanepump2', 'venus', 6)(methanepump(TEAL, 1))
@art('probe', 'venus')
def probe(c):
    with part(c) as t: # a snapped solar wing
        t.poly([(8, 4), (12, -6), (21, -2), (19, 7)], CREAM[3]); t.poly([(10, 3), (13, -4), (19, -1), (18, 5)], INDIGO[2]); t.poly([(10, 3), (13, -4), (15, -3), (12, 4)], BLUE[2]); t.line(11, 0, 18, 3, CREAM[3]); t.line(16, -3, 14, 5, CREAM[3])
    with part(c) as t: t.line(-13, 2, -17, 8, METAL[3], 2); t.r(-20, 7, 6, 2, METAL[3])
    with part(c) as t:
        o = oval(-3, 2, 13, 9) & (YY < 8); t.ball(-3, 2, 13, 9, CREAM); cut(t, ~o); t.fill(o & (YY >= 3) & (YY < 6), ORANGE[3]); t.fill(o & (YY == 3), ORANGE[4]); t.fill(o & (YY >= 3) & (YY < 6) & (XX > 4), ORANGE[2]); t.r(-16, 7, 26, 1, CREAM[1])
        t.line(3, -5, 1, -2, INK); t.line(1, -2, 4, 0, INK); t.line(4, 0, 2, 3, INK); t.line(-13, 0, -10, 1, CREAM[1])
    with part(c) as t: t.el(-5, 0, 4, 3.4, METAL[3]); t.el(-5, 0, 2.8, 2.3, BLUE[1]); t.line(-7, -1, -4, 1, BLUE[4])
    with part(c) as t: t.line(-6, -7, -8, -11, METAL[2], 2); t.poly([(-16, -10), (-4, -17), (-2, -13), (-6, -9), (-11, -8)], WHITE[3]); t.poly([(-16, -10), (-4, -17), (-4, -15), (-13, -9)], WHITE[5]); t.line(-11, -14, -14, -17, METAL[3]); t.r(-15, -18, 2, 2, RED[4])
    with part(c) as t: t.line(5, -5, 9, -10, METAL[3]); t.line(9, -10, 7, -14, METAL[3]); 
    with part(c) as t: t.el(-9, 8, 7, 2.2, SAND[3]); t.el(-9, 7.6, 6, 1.4, SAND[4]); t.el(8, 8, 8, 2.2, SAND[2]); t.el(8, 7.5, 7, 1.4, SAND[4])

# ---------------------------------------------------------------- Mars
@art('greenhouse', 'mars')
def greenhouse(c):
    with part(c) as t:
        o = oval(0, 8, 21, 32) & (YY < 8); t.fill(o, GREEN[1]); t.fill(o & oval(-3, 8, 17, 27), TEAL[2]); t.fill(o & oval(-5, 8, 12, 21), TEAL[3]); t.r(-20, 4, 40, 4, WOOD[1]); t.r(-20, 4, 40, 1, WOOD[2]); t.glow(o, (190, 255, 170))
        foliage(t, [(-13, 1, 5, 4), (-5, 0, 5, 5), (5, -1, 5, 5), (13, 1, 5, 4)], LEAF, 4, .8); foliage(t, [(-10, -9, 4, 3), (0, -11, 5, 4), (10, -9, 4, 3)], GREEN, 7, .8)
        for x in (-10, 0, 10): t.r(x, -6, 1, 5, WOOD[3])
        for x, y in ((-14, 0), (-5, 1), (5, -1), (13, 1), (-1, -11), (10, -9), (-10, -8)): t.r(x, y, 2, 2, GOLD[4]); t.p(x + 1, y + 1, ORANGE[3])
        t.glow(o, (190, 255, 170)); cut(t, ~o)
        for q in (.0, 8, 15.5): e = oval(0, 8, max(.7, q), 32) & ~oval(0, 8, max(.1, q - 1.2), 31) if q else rect(0, -24, 1, 32); t.fill(o & e & (q == 0 or True), CREAM[4])
        t.fill(o & (YY == -8), CREAM[4]); t.fill(o & ~oval(0, 8, 19.4, 30.4), CREAM[4]); t.fill(o & ~oval(0, 8, 19.4, 30.4) & (XX > 8), CREAM[2]); t.poly([(-13, -9), (-9, -16), (-7, -16), (-11, -9)], WHITE[5]); t.r(-15, -5, 1, 4, WHITE[5])
    with part(c) as t: t.r(-22, 7, 44, 5, CREAM[3]); t.r(-22, 7, 44, 1, CREAM[5]); t.r(-22, 10, 44, 2, ORANGE[3]); t.r(-22, 11, 44, 1, ORANGE[1])
    with part(c) as t: t.r(-6, -2, 12, 15, WHITE[3]); t.r(-6, -2, 12, 1, WHITE[5]); t.r(-4, 0, 8, 13, TEAL[3]); t.r(-4, 0, 8, 1, TEAL[1]); t.el(0, 5, 2.8, 2.8, WHITE[4]); t.el(0, 5, 1.8, 1.8, GOLD[4]); t.glow(oval(0, 5, 1.8, 1.8)); t.r(2, 9, 1, 2, GOLD[5])
    c.light(0, 8, 1.8, '190,255,170'); c.light(0, 15, 1.9)
SIL = ramp('5a1c4a', '94305c', 'd04c64', 'f47f74', 'ffb89c', 'fff0dc')
def smelter(R=RED, T=TEAL, big=0):
    def fn(c, f):
        for i, x in enumerate((-23, -4) if not big else (-32, -20, -8)): hh = -27 - 3 * (i % 2) - big * 2; stack(c, x, hh, 7, 14, IRON, T); c.smoke(x + 3.5, hh - 3)
        deck(c, -34, 68); body(c, -33, -13 - big * 2, 36, 17 + big * 2, CREAM, 4, R); lid(c, -34, -18 - big * 3, 38, 6, R)
        for i, x in enumerate((-29, -18, -7)): hearth(c, x, -8 - big, 6, 8, f, PLASMA, (255, 130, 160), i * 2)
        if big: [bulb(c, -30 + i * 6, -13, GOLD, (f + i) % 3 > 0) for i in range(6)]
        # the ladle tips and pours into the mould
        body(c, 26, -22 - big * 2, 7, 26 + 2 * big, SLATE, 3); body(c, 6, -25 - big * 2, 27, 5, T, 2)
        with part(c) as t: t.r(14, -21 - big, 1, 5, METAL[4]); t.r(21, -21 - big, 1, 5, METAL[2]); t.poly([(10, -17), (25, -17), (22, -7), (13, -7)], IRON[2]); t.poly([(10, -17), (14, -17), (15, -7), (13, -7)], IRON[4]); t.r(9, -18, 17, 2, GOLD[4]); t.r(11, -17, 13, 1, SIL[5]); t.glowr(11, -17, 13, 1, (255, 170, 160))
        w = 2 + (f % 3 == 1); c.r(17 - w // 2, -6, w + 1, 9, SIL[4]); c.r(17, -6, 1, 9, SIL[5]); c.glowr(17 - w // 2, -6, w + 1, 9, (255, 160, 150))
        with part(c) as t: t.r(9, 1, 17, 4, IRON[2]); t.r(9, 1, 17, 1, IRON[4]); t.r(11, 1, 13, 2, SIL[4]); t.r(11 + f * 2, 1, 3, 1, SIL[5]); t.glowr(11, 1, 13, 2, (255, 160, 150))
        hazard(c, -32, 6, 24); [shard(c, x, 10, 6, h, SIL, l, (255, 150, 150)) for x, h, l in ((7, 7, -1), (28, 7, 1), (11, 5, 0), (24, 5, 0), (17, 4, 0))[:5 if big else 4]]; c.light(-8, 12, 2.4, 'lamp')
    return fn
art('smelter', 'mars', 6)(smelter()); art('smelter2', 'mars', 6)(smelter(PINK, GOLD, 1))

# ---------------------------------------------------------------- the belt: a gold crab that eats asteroids
def crab(R=GOLD, T=ORANGE, big=0):
    def fn(c, f):
        for i, x in enumerate((-15, 1, 18)):
            for s in (-1, 1):
                y = 1 if (f // 3 + i + (s > 0)) % 2 else 0; X = x + s * 3
                with part(c) as t: t.line(X, 0, X + s * 4, 4 - y, IRON[3], 3); t.line(X + s * 4, 4 - y, X + s * 6, 10 - y, IRON[2], 2); t.r(X + s * 6 - 1, 10 - y, 4, 1, IRON[1])
        with part(c) as t: t.ball(-31, 4, 7, 6.6, STONE); t.r(-34, 2, 2, 2, GOLD[4]); t.r(-30, 6, 3, 2, GOLD[4]); t.r(-28, 1, 2, 1, GOLD[5]); t.p(-33, 3, GOLD[2])
        with part(c) as t: t.ball(1, -1, 22, 7, CREAM, False); t.r(-15, 1, 32, 2, T[3]); t.r(-15, 1, 32, 1, T[4])
        with part(c) as t: t.dome(1, -2, 23, 17 + big, R); t.r(-22, -3, 46, 2, R[2]); t.r(-22, -4, 46, 1, R[1]); [t.line(x, -3, round(x * .72), -14, R[2]) for x in (-9, 17)]
        with part(c) as t: t.fill(oval(4, -9, 7.4, 5.6), CREAM[4]); t.fill(oval(4, -9, 6, 4.2), BLUE[2]); t.fill(oval(4, -9, 6, 4.2) & (XX + YY < -5), BLUE[3]); t.poly([(1, -7), (4, -12), (6, -12), (3, -7)], BLUE[5]); t.glow(oval(4, -9, 6, 4.2))
        for x in (12, 18) if not big else (9, 15, 21): 
            with part(c) as t: t.tube(x, -19 - big + (x > 16) * 3, 4, 6, IRON); t.r(x - 1, -20 - big + (x > 16) * 3, 6, 2, T[4])
        for s in (-1, 1):
            with part(c) as t: t.line(-13 + s * 3, -15, -15 + s * 4, -20 + (f % 3 == 0) * (s < 0), IRON[3], 2)
            knob(c, -14.5 + s * 5, -21, 2.6, WHITE); c.p(-16 + s * 5, -21, INK); c.p(-15 + s * 5, -21, INK)
        o = [0, 1, 3, 4, 3, 1][f]
        limb(c, -17, 0, -22, -4, T, 4)
        for s in (-1, 1):
            with part(c) as t: y = -5 + (s * (3 + o) if s < 0 else 4); t.poly([(-20, -3 + s), (-23, y), (-29, y + s), (-34, y - s * 2), (-29, y - s * 3), (-24, -3)], R[4 if s < 0 else 3]); t.line(-23, y, -29, y + s, R[5 if s < 0 else 2])
        knob(c, -21, -3, 3.4, T); c.p(-31, 0 - f % 3, GOLD[5]); c.p(-27 - f % 2, -1, STONE[4])
        pile(c, 20, 10, GOLD, 5); pile(c, 8, 10, WHITE, 5)
        if big: [bulb(c, -14 + i * 5, 4, GREEN, (f + i) % 3 > 0) for i in range(4)]
        c.light(0, 12, 2)
    return fn
art('astminer', 'belt', 6)(crab()); art('astminer2', 'belt', 6)(crab(ORANGE, TEAL, 1))

# ---------------------------------------------------------------- the gas gatherers
HE = ramp('5c2058', '96387c', 'd45c9c', 'f590bc', 'ffc4d8', 'fff2f4')
def droplets(c, x, y0, y1, f, R, col): [(c.r(x, round(y0 + (y1 - y0) * ((f / 6 + i / 3) % 1)), 3, 3, R[4]), c.p(x, round(y0 + (y1 - y0) * ((f / 6 + i / 3) % 1)), R[5]), c.glowr(x, round(y0 + (y1 - y0) * ((f / 6 + i / 3) % 1)), 3, 3, col)) for i in range(3)]
def skimmer(T=TEAL, B=ORANGE, big=0):
    """Hydrogen: a striped balloon with scoops, feeding a glass tank."""
    def fn(c, f):
        b = round(1.6 * wave(f, 1, 1 / 12)); r = 13.5 + big * 1.5; y = -28 - 5 * big + b; deck(c, -16, 32); [c.line(s * 14, 0, s * 4, y + 12, IRON[2]) for s in (-1, 1)]
        with part(c) as t: t.r(-2, y + 12, 5, -y - 14, WHITE[3]); t.r(-2, y + 12, 1, -y - 14, WHITE[5]); t.r(2, y + 12, 1, -y - 14, WHITE[1])
        droplets(c, -1, y + 13, -6, f, BLUE, (150, 215, 255))
        with part(c) as t:
            o = oval(0, y, r, r - 1.5); t.ball(0, y, r, r - 1.5, CREAM)
            for a, e in ((.36, 0), (1, .74)): m = o & oval(0, y, r * a, 40) & ~(oval(0, y, r * e, 40) if e else np.zeros_like(o)); [t.fill(m & (t.a[..., :3] == CREAM[k]).all(-1), B[k]) for k in range(6)]
            t.r(-4, round(y + r - 4), 8, 3, T[3]); t.r(-4, round(y + r - 4), 8, 1, T[5])
        for s in (-1, 1):
            with part(c) as t: X = s * (r + 2); t.poly([(s * (r - 3), y - 2), (X, y - 4), (X + s * 2, y - 5), (X + s * 2, y + 5), (X, y + 4), (s * (r - 3), y + 2)], T[4 if s < 0 else 3]); t.r(round(X + s * 2) - (s > 0), y - 5, 1, 10, INK)
        with part(c) as t: t.r(0, round(y - r) - 2, 1, 4, METAL[3]); bulb(t, 0, round(y - r) - 2, RED, f < 3)
        body(c, -14, -5, 11, 9, CREAM, 3, T); gauge(c, -12, -4, .5 + .3 * wave(f))
        n = 2 if big else 1
        for i in range(n): 
            with part(c) as t: x = 3 + i * 0 if n == 1 else 0 + i * 7; w = 9 if n == 1 else 6; t.tube(x, -7, w, 11, BLUE); t.dome(x + w / 2, -7, w / 2, 3, METAL); t.r(x, 3, w, 2, METAL[2]); q = round(1.5 * wave(f, 1, i * .3)); t.r(x + 1, -4 + q, w - 2, 1, BLUE[5]); t.glowr(x, -7, w, 10, (150, 215, 255))
        hazard(c, -14, 6, 12); [bulb(c, 2 + i * 4, 6, GREEN, (f + i) % 3 > 0) for i in range(3 if big else 1)]; c.light(0, 7, 1.4, '150,215,255')
    return fn
art('skimmer', 'europa', 6)(skimmer()); art('skimmer2', 'europa', 6)(skimmer(ORANGE, TEAL, 1))
def helium(T=PURPLE, big=0):
    """Helium: a bunch of pink balloons tugging at a filling machine."""
    def fn(c, f):
        deck(c, -16, 32); by = -27 - 5 * big; B = [(-9, by + 5, 8, HE), (9, by + 5, 8, HE), (0, by - 4, 9.4, HE)] if not big else [(-11, by + 7, 7.4, HE), (11, by + 7, 7.4, HE), (-6, by - 5, 7.6, PURPLE), (6, by - 5, 7.6, HE), (0, by + 5, 8.6, HE)]
        P_ = [(x + .5 + round(.8 * wave(f, 1, i * .3)), y + round(1.3 * wave(f, 1, i * .37)), r, R) for i, (x, y, r, R) in enumerate(B)]
        for x, y, r, _ in P_: c.curve([(x, y + r), (x * .5, -14), (0, -9)], WHITE[3], 1)
        for x, y, r, R in P_:
            with part(c) as t: t.poly([(x - 2, y + r + 2), (x + 2, y + r + 2), (x, y + r - 1)], R[2]); t.ball(x, y, r, r * 1.06, R); t.fill(oval(x - r * .4, y - r * .45, r * .2, r * .26), WHITE[5]); t.glow(t.a[..., 3] > 0, (255, 180, 235))
        with part(c) as t: t.tube(-2, -12, 5, 5, METAL); t.r(-3, -13, 7, 2, GOLD[4])
        body(c, -10, -5, 21, 9, CREAM, 4, T); gauge(c, -8, -5, .5 + .3 * wave(f))
        with part(c) as t: t.r(1, -4, 8, 5, IRON[1]); w = 1 + f; t.r(2, -3, 6, 3, HE[1]); t.r(2, -3, w, 3, HE[4]); t.glowr(2, -3, 6, 3, (255, 180, 235))
        for x in (-16, 11) if big else (11,):
            with part(c) as t: t.tube(x, -3, 6, 10, HE); t.dome(x + 3, -2, 3, 3.4, HE); t.r(x + 2, -7, 2, 2, METAL[4]); t.r(x, 2, 6, 1, WHITE[4])
        hazard(c, -10 if big else -14, 6, 12); [bulb(c, 2 + i * 3, 6, GREEN, (f + i) % 3 > 0) for i in range(2)]; c.light(0, 7, 1.4, '255,180,235')
    return fn
art('heliumcollector', 'titan', 6)(helium()); art('heliumcollector2', 'titan', 6)(helium(TEAL, 1))

# ---------------------------------------------------------------- Titan: the meteorite crusher
ROCK = ramp('281a44', '43306a', '644c8c', '8a70b0', 'b49ad4', 'e4d0f4')
def meteor(c, x, y, r=4.4):
    with part(c) as t: t.ball(x, y, r, r * .92, ROCK, False); t.r(round(x), round(y), 2, 1, PURPLE[5]); t.r(round(x) - 2, round(y) - 2, 1, 1, PURPLE[5]); t.glowr(round(x), round(y), 2, 1, (200, 165, 255))
def crusher(R=PURPLE, big=0):
    def fn(c, f):
        h = -13 - 2 * big; deck(c, -34, 68)
        if big: stack(c, 7, -36, 6, 34, IRON, TEAL); c.smoke(10, -38)
        for i, (x, y) in enumerate(((-22, -23), (-6, -23), (-14, -26))): meteor(c, x, y - 2 * big - (f + i * 2) % 3 // 1 * (i == f // 2), 5)
        with part(c) as t: y = h - 9; t.poly([(-31, y), (3, y), (-4, h + 1), (-24, h + 1)], R[3]); t.poly([(-31, y), (-22, y), (-19, h + 1), (-24, h + 1)], R[4]); t.poly([(-3, y), (3, y), (-4, h + 1), (-8, h + 1)], R[2]); t.r(-32, y - 2, 36, 3, R[5]); t.r(-32, y, 36, 1, R[2]); hazard(t, -20, y + 3, 12)
        body(c, -29, h + 1, 30, 4 - h, CREAM, 0, R)
        with part(c) as t: t.r(-25, h + 4, 22, 11, IRON[0]); t.glowr(-25, h + 4, 22, 11, (150, 100, 230))
        gear(c, -19.5, h + 9.5, 6.4, 8, f / 6, METAL, GOLD); gear(c, -8.5, h + 9.5, 6.4, 8, .5 - f / 6, METAL, GOLD)
        if big: [bulb(c, -27 + i * 5, 1, PURPLE, (f + i) % 3 > 0) for i in range(6)]
        body(c, 24, -9, 9, 13, CREAM, 3, TEAL); gauge(c, 25, -7, .5 + .4 * wave(f)); bulb(c, 28, 1, GREEN, f < 3)
        with part(c) as t: t.poly([(1, -8), (6, -4), (6, 0), (1, 0)], R[3]); t.poly([(1, -8), (6, -4), (6, -2), (1, -6)], R[5])
        belt(c, 1, 1, 24, f, lambda q, x, y: pile(q, x - 1, y - 1, PURPLE, 3, (200, 165, 255)) if 2 <= x < 15 else None)
        hazard(c, -32, 6, 26); pile(c, 19, 10, PURPLE, 6, (200, 165, 255)); c.light(0, 12, 2, '200,165,255')
    return fn
art('crusher', 'titan', 6)(crusher()); art('crusher2', 'titan', 6)(crusher(INDIGO, 1))
