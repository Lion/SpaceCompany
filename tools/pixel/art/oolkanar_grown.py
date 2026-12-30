"""Ool-Kanar, grown. The Ooli build nothing: they ask sea creatures to grow, and move in.

What everything has in common, so that you can read it:
  - the way in is an iris: a ring of lit colour round a dark slit, with a pool on the doorstep to rinse your foot in
  - homes keep themselves to themselves. A shop is open underneath, with what it sells hanging in its arms
  - nothing has a window. It has eyes, on stalks
"""
from px import *
import px
from ooli import BONE, CORAL, MAG, LILAC, MOSS, AQUA, AQ
PG = 'oolkanar'
ROSE = (255, 170, 190)

def limb(c, pts, w0, w1, R, tip=None, rings=False):
    """An arm, thick to thin, along a curve of three or four points."""
    n = 60; P = []
    for i in range(n + 1):
        t = i / n; q = [tuple(map(float, p)) for p in pts]
        while len(q) > 1: q = [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(q, q[1:])]
        P.append((q[0][0], q[0][1], w0 + (w1 - w0) * t))
    for k, dx, s in ((1, 0, 1), (2, -.12, .84), (3, -.24, .62), (4, -.42, .28)):
        for i, (x, y, w) in enumerate(P):
            r = max(.5, w * s); c.el(x + w * dx, y + w * dx * .7, r, r, R[k]) if w * s >= .45 else None
    if rings:
        for i in range(6, n, 7): x, y, w = P[i]; c.r(round(x - w * .5), round(y), max(1, round(w)), 1, R[2])
    if tip: x, y, w = P[-1]; b = max(2.4, w1 * 1.5); c.ball(x, y, b, b, tip, False); c.p(x - 1, y - 1, tip[5]); c.glow(oval(x, y, b - .4, b - .4), AQ)
    return P

def body(c, x, prof, R, ribs=0, rib=1):
    """Something round that stands up: prof is (y, half its width, how far it leans), top to bottom."""
    ys = [p[0] for p in prof]; Y = np.arange(int(ys[0]), int(ys[-1])); soft = np.exp(-(np.arange(-6, 7) / 3.4) ** 2); soft /= soft.sum()
    def ease(v): return np.convolve(np.pad(np.interp(Y, ys, v), 6, 'reflect', reflect_type='odd'), soft, 'valid')      # nothing alive has corners
    for y, h, lean in zip(Y, ease([p[1] for p in prof]), ease([p[2] if len(p) > 2 else 0 for p in prof])):
        m = x + lean
        for X in range(round(m - h), round(m + h)):
            u = (X + .5 - m) / h; k = 2 if u < -.93 else 4 if u < -.22 else 3 if u < .42 else 2 if u < .84 else 1
            if ribs:
                g = (math.asin(max(-1, min(1, u))) / math.pi + .5) * ribs; e = g - math.floor(g)
                if e > .80: k = max(1, k - rib)
                elif e < .24 and u < .3: k = min(5, k + 1)
            c.p(X, y, R[k])

def way(c, x, base=8, r=9, I=AQUA, L=CORAL, pool=True):
    """The way in: lids, a lit iris, and a slit as tall as an Ooli."""
    y = base - r * 1.22; ry = r * 1.28
    if pool: c.el(x, base + 1, r + 7, 4, BONE[2]); c.el(x, base + .5, r + 6, 3.4, BONE[5]); c.el(x, base + .8, r + 4.6, 2.4, AQUA[2]); c.r(x - r + 1, base, r, 1, AQUA[5])
    c.el(x, y, r + 3.4, ry + 3, L[1]); c.el(x - .5, y - .6, r + 2.8, ry + 2.4, L[3]); c.fill(oval(x - .5, y - .6, r + 2.8, ry + 2.4) & (XX < x) & (YY < y) & ~oval(x + .8, y + .8, r + 2.6, ry + 2.2), L[5])
    g = oval(x, y, r, ry); c.fill(g, I[2]); c.fill(oval(x, y, r - 1.2, ry - 1.4), I[3])
    a = np.floor((np.arctan2(YY + .5 - y, XX + .5 - x) / math.pi + 1) * 8); c.fill(oval(x, y, r - 1.2, ry - 1.4) & (a % 2 == 0), I[4]); c.glow(g, AQ)
    s = (np.abs(XX + .5 - x) < r * .46 * np.sqrt(np.clip(1 - ((YY + .5 - y) / (ry - .4)) ** 2, 0, 1)) + .3) & oval(x, y, r, ry - .4); c.fill(s, INK); c.fill(s & (YY > y + ry * .45), PURPLE[1]); c.r(x - r * .62, y - ry * .55, 2, 3, WHITE[5])

def look(c, x, y, r=5, I=AQUA, R=BONE, dx=0, lid=.35):
    """An eye. It's looking dx to one side, under a heavy lid."""
    c.el(x, y, r + 1.2, r + 1.2, R[2]); c.el(x - .3, y - .4, r + .8, r + .8, R[4]); g = oval(x, y, r, r); c.fill(g, WHITE[4]); c.fill(g & (XX > x + r * .45), WHITE[3]); c.fill(g & oval(x + dx, y + .5, r * .66, r * .7), I[3]); c.fill(g & oval(x + dx - .5, y, r * .4, r * .45), I[4])
    c.glow(g & oval(x + dx, y + .5, r * .66, r * .7), (150, 240, 215)); c.fill(g & oval(x + dx, y + .6, max(.8, r * .22), r * .56), INK); l = oval(x, y, r + .9, r + .9) & (YY < y - r * (1 - lid * 1.5)); c.fill(l, R[3]); c.fill(l & (XX < x) & (YY < y - r * .7), R[5]); c.p(x + dx - max(1, r * .3), y - max(0, r * .1), WHITE[5])
def stalk(c, x, y, tx, ty, R, I=AQUA, r=4.6, w=2.6, dx=0, bend=0): limb(c, [(x, y), (x + bend, (y + ty) / 2), (tx, ty)], w, w * .8, R); look(c, tx, ty, r, I, R, dx)
def spots(c, pts, R):
    for x, y, r in pts: c.el(x, y, r, r * .8, R[2]); c.el(x - .5, y - .5, r - .7, r * .8 - .6, R[5] if x < 4 else R[4])
def foot(c, x, w, R, seed=1):
    """Where it holds on to the ground: a skirt of toes."""
    n = max(3, round(w / 5))
    for i in range(n): u = (i + .5) / n * 2 - 1; c.ball(x + u * w, 8 - (1 - abs(u)) * -1, w / n + 1.6, 3.4, R, False)

# ---------------------------------------------------------------- five buildings
def anemone(name, R, T, I=AQUA, dx=0, flip=1, tall=0):
    @art(name, PG, depth=14)
    def f(c):
        """A home: somebody plump, with their arms in the air."""
        top = -44 - tall
        for i, (a, b, h) in enumerate(((-20, -39, -74), (-11, -25, -86), (0, 4, -92), (11, 27, -84), (20, 40, -72))): limb(c, [(a * .8, top + 2), (a * 1.5, top - 22), (b, h - tall + 10), (b * .80 + flip * 6, h - tall + (4 if i % 2 else 0))], 5.2, 2.2, T, GOLD if i % 2 else AQUA)
        c.el(0, top, 25, 8, R[1]); c.el(0, top - 1, 24, 7, R[4]); c.el(0, top, 20, 5, MAG[0])
        body(c, 0, [(top + 1, 24.5), (top + 7, 21), (top + 14, 19.5), (-18, 27), (-4, 31), (4, 32), (9, 30)], R, 9); c.fill(oval(0, top, 24.5, 8) & ~oval(0, top - 1.4, 24, 7.4) & (YY > top), R[5]); foot(c, 0, 31, R)
        for i, (a, b, h) in enumerate(((-15, -31, -62), (-5, -13, -72), (7, 15, -70), (16, 33, -60))): limb(c, [(a, top + 3), (a * 1.6, top - 8), (b, h - tall + 6), (b + flip * 5, h - tall)], 4.6, 2, T, AQUA if i % 2 else GOLD)
        stalk(c, 24 * flip, -20, 36 * flip, -34, R, I, 5.4, 3, dx, 8 * flip); way(c, -3 * flip, 8, 9, I, T); spots(c, [(-22, -9, 3), (-17, -24, 2.4), (15, -26, 2.6), (22, -6, 3)], T)
anemone('g_home', CORAL, LILAC, AQUA, -1)

@art('g_terrace', PG, depth=16)
def terrace(c):
    """Four homes, one sponge. Each has its own spout, its own iris, and an eye to see who's at next door's."""
    H = ((-72, 26, -74, -9, 7, LILAC, AQUA, 1), (-24, 26, -48, 6, -5, TEAL, GOLD, 1), (25, 27, -90, 9, -9, MAG, AQUA, -1), (74, 26, -60, -5, 8, GOLD, MAG, -1))
    for x, y, R in ((-48, -20, TEAL), (1, -24, MAG), (50, -26, MAG)): c.dome(x, 9, 18, -y + 22, R, False)      # grown together at the hips
    for i in (0, 2, 1, 3):
        x, w, top, lean, sway, R, I, dx = H[i]; m = x + lean; mid = (top - 14) / 2
        s = -1 if lean > 0 else 1; k = x + sway * .8 + s * 15                               # a young one, budding off the side
        if i in (0, 2): limb(c, [(x + sway * .7, mid + 6), (k, mid + 2), (k + s * 4, mid - 15)], 7, 5.4, R); c.el(k + s * 4, mid - 17, 7, 3.4, R[5]); c.el(k + s * 4, mid - 17, 4.6, 2, R[0])
        body(c, x, [(top, 18, lean), (top + 4, 14, lean), (top + 12, 13, lean * .9), (mid - 2, 19, sway), (mid + 14, 17, sway * .5), (-12, w - 2), (2, w + 1), (9, w - 1)], R, 6)
        c.fill(oval(m, top, 19, 7.4), R[1]); c.fill(oval(m - .5, top - .8, 18.4, 6.8), R[5]); c.fill(oval(m, top, 14.5, 4.6), R[0]); c.fill(oval(m, top + 1.4, 12, 3), MAG[1]); foot(c, x, w, R)
        limb(c, [(m, top + 2), (m - dx * 5, top - 8), (m + dx * 5, top - 16)], 3.2, 2.4, R); look(c, m + dx * 5, top - 16, 5.8, I, R, dx * 1.5)
        c.fill(oval(m, top, 18, 6.6) & (YY > top + 2.6) & ~oval(m, top, 14.5, 4.6), R[4]); way(c, x, 8, 8, I, BONE)
        for a, b, r in ((-9, mid + 3, 3.2), (6, mid - 5, 2.6), (9, mid + 9, 2.4)): c.el(x + sway + a, b, r, r * .9, R[1]); c.el(x + sway + a, b + .6, r - 1, r * .9 - 1, R[0]); c.r(x + sway + a - r + 1, b + r * .7, r, 1, R[5])

@art('g_shop', PG, depth=14)
def shop(c):
    """A shop: a jelly, hovering, with the way in hanging down the middle and one of everything held out to show you."""
    B = -50
    for s in (-1, 1):                                                                       # long arms at the back, down to the ground and curling up again
        limb(c, [(s * 30, B), (s * 34, -22), (s * 40, 14), (s * 58, 8), (s * 55, -8)], 4.2, 2, LILAC, AQUA)
        limb(c, [(s * 18, B), (s * 20, -26), (s * 24, 12), (s * 37, 10), (s * 35, -1)], 4.2, 2, PINK, GOLD)
    for x, y, R in ((-44, -24, GOLD), (-25, -28, TEAL), (25, -30, CORAL), (44, -22, MAG)):
        c.r(x * .92, B, 2, y - B, LILAC[4]); c.ball(x * .92 + 1, y, 6, 6, R); c.glow(oval(x * .92, y - 1, 3, 3), AQ)
    body(c, 0, [(B, 7), (-40, 5), (-31, 8), (-18, 15), (-2, 17), (9, 14)], PINK, 5); way(c, 0, 8, 10, GOLD, BONE)
    for i in range(9): u = i / 4 - 1; limb(c, [(u * 43, B - 2), (u * 46, B + 6), (u * 44 + (3 if i % 2 else -3), B + (13 if i % 2 else 9))], 5.4, 2.4, PINK if i % 2 else MAG)      # the frill
    c.dome(0, B + 3, 47, 50, MAG); c.fill(oval(0, B + 3, 47, 50) & (YY >= B) & (YY < B + 3), MAG[4])
    for q in (-30, -11, 11, 30):
        for y in range(B - 43, B): w = math.sqrt(max(0, 1 - ((y - B - 3) / 48) ** 2)); X = round(q * w); c.on(X, y) and c.p(X, y, MAG[2])
    c.el(0, B - 21, 18, 12, MAG[1]); c.el(0, B - 21.6, 17, 11, LILAC[2])                      # you can see right into it: what's for sale, lit up
    for x, y, R in ((-7, -24, GOLD), (7, -25, AQUA), (0, -17, CORAL)): c.ball(x, B + y, 4.8, 4.8, R)
    c.glow(oval(0, B - 21.6, 17, 11), ROSE)
    for s in (-1, 1): limb(c, [(s * 30, B - 34), (s * 36, B - 46), (s * 45, B - 48)], 3.4, 2.4, MAG); look(c, s * 45, B - 49, 5, GOLD, MAG, -1)

@art('g_archive', PG, depth=16)
def archive(c):
    """The Archive: a fan of coral with an eye in every fork. It has seen everybody arrive."""
    tips = []
    def grow(x, y, a, L, w, d):
        X, Y = x + math.sin(a) * L, y - math.cos(a) * L; b = a * 1.12; segs.append((d, [(x, y), (x + math.sin(b * .7) * L * .5, y - math.cos(b * .7) * L * .5), (X, Y)], w, w * .74))
        if d == 0: tips.append((X, Y)); return
        for s in (-1, 1): grow(X, Y, a + s * (.40 if d > 1 else .30), L * .80, w * .72, d - 1)
    segs = []
    for a in (-.86, 0, .86): grow(a * 14, -30, a, 27, 6.6 if a else 7.4, 2)
    for q in range(-6, 7): a = q * .2; limb(c, [(a * 12, -34), (a * 30, -62), (math.sin(a) * 62, -34 - math.cos(a) * 58)], 1.6, .9, INDIGO)           # the net between the branches
    for d in (22, 32, 42, 52):
        for q in range(-24, 25):
            a = q * .05; w = math.cos(q * math.pi / 2) * 1.2; x, y = math.sin(a) * (d + w), -34 - math.cos(a) * (d + w) * .94; c.r(x, y, 3, 2, INDIGO[3]); c.r(x, y, 2, 1, INDIGO[4])
    for d, p, w, v in sorted(segs, key=lambda s: s[0]): limb(c, p, w, v, PURPLE)
    for i, (x, y) in enumerate(tips): 
        if i % 3 == 1: look(c, x, y, 5, (AQUA, GOLD, MAG)[i % 3 - 1 + (i // 3) % 2], PURPLE, (-1, 0, 1)[i // 4])
        else: c.ball(x, y, 3.4, 3.4, GOLD if i % 2 else AQUA, False); c.glow(oval(x, y, 3, 3), AQ)
    body(c, 0, [(-42, 9), (-39, 14), (-34, 17), (-24, 18), (-8, 27), (4, 34), (9, 33)], PURPLE, 7); foot(c, 0, 34, PURPLE); way(c, 0, 8, 10, AQUA, GOLD)
    for x, y, q in ((-23, -12, -1), (23, -12, -1)): look(c, x, y, 4, GOLD, LILAC, q)

@art('g_eye', PG, 8, depth=18)
def great(c, f):
    """The Great Eye, held up to see. It looks about, and now and then it blinks."""
    dx, shut = ((0, 0), (0, 0), (-7, 0), (-7, 0), (0, 0), (7, 0), (7, 0), (0, 1))[f]
    c.el(0, 5, 62, 9, BONE[2]); c.el(0, 4, 61, 8, BONE[5]); c.el(0, 5, 57, 6, AQUA[2]); c.el(-6, 4, 44, 3.4, AQUA[3])
    for s in (-1, 1): limb(c, [(s * 26, 2), (s * 66, -16), (s * 60, -66), (s * 34, -92)], 9, 4, CORAL, AQUA)
    body(c, 0, [(-38, 20), (-24, 18), (-8, 26), (3, 34), (8, 33)], CORAL, 7); foot(c, 0, 34, CORAL)
    for i in range(7): a = -1.05 + i * .35; limb(c, [(math.sin(a) * 34, -72 - math.cos(a) * 34), (math.sin(a) * 42, -72 - math.cos(a) * 44), (math.sin(a) * 44 + (i - 3) * 2.4, -72 - math.cos(a) * 52)], 4, 1.8, LILAC, GOLD if i % 2 else AQUA)
    c.ball(0, -70, 41, 39, LILAC); g = oval(0, -69, 34, 27 if not shut else 3)
    if shut: c.curve([(-31, -70), (0, -50), (31, -70)], LILAC[0], 3); c.curve([(-30, -73), (0, -53), (30, -73)], LILAC[4], 1)
    else:
        c.fill(oval(0, -69, 36, 29), LILAC[1]); c.fill(g, WHITE[4]); c.fill(g & ~oval(-4, -73, 33, 28), WHITE[3]); i = oval(dx, -69, 20, 22) & g; c.fill(i, TEAL[2]); a = np.floor((np.arctan2(YY + 69.5, XX + .5 - dx) / math.pi + 1) * 12); c.fill(i & oval(dx, -69, 18, 20), AQUA[3]); c.fill(i & oval(dx, -69, 18, 20) & (a % 2 == 0), AQUA[4]); c.fill(i & oval(dx, -69, 11, 14), AQUA[2])
        c.fill(oval(dx, -69, 5, 17) & g, INK); c.el(dx - 9, -79, 4, 3.4, WHITE[5]); c.fill(g & (YY < -89), WHITE[2])
    for s in (-1, 1): limb(c, [(s * 20, 4), (s * 50, -6), (s * 52, -40), (s * 33, -52)], 8, 4, CORAL, GOLD)
    way(c, 0, 8, 10, GOLD, BONE); [look(c, s * 23, -11, 4, AQUA, CORAL, 0) for s in (-1, 1)]

# ---------------------------------------------------------------- the street
@art('g_light', PG, 4, depth=4, shadow=('oval', 1, 8, 7, 3))
def light(c, f):
    """A light: a small jelly on a string, bobbing."""
    y = (0, -1, -2, -1)[f]; c.curve([(0, 7), (-4 + f % 2, -6), (0, -14 + y)], LILAC[3], 2); c.ball(0, 8, 4, 2.6, CORAL, False)
    for x in (-5, -2, 2, 5): c.curve([(x, -21 + y), (x + (1 if f % 2 else -1), -16 + y), (x, -12 + y + abs(x) % 3)], AQUA[4])
    c.dome(0, -20 + y, 8.4, 11, AQUA); c.r(-8, -21 + y, 17, 2, AQUA[5]); c.el(0, -25 + y, 3, 3, GOLD[5]); c.glow(oval(0, -20 + y, 8.4, 11), AQ)
    if f == 0: c.light(0, -24, 3, 'lamp')
@art('g_seat', PG, depth=5)
def seat(c):
    """Somewhere to sit: a cushion that gives you a cuddle."""
    for i in range(7): x = -21 + i * 7; limb(c, [(x * .86, 0), (x * 1.05, -10), (x * .96 + 2, -15 - (3 - abs(i - 3)) * .8)], 3.4, 2, MAG, GOLD if i % 2 else AQUA)
    c.ball(0, 3, 24, 7, MAG); c.el(0, -1, 21, 4.6, PINK[2]); c.el(-1, -1.6, 20, 4, PINK[4]); c.el(-3, -2.4, 13, 2, PINK[5])
    for x in (-22, 22): limb(c, [(x, 5), (x * 1.22, -1), (x * 1.02, -8)], 4, 2.6, MAG, AQUA)
@art('g_stall', PG, depth=10)
def stall(c):
    """A stall: a clam with its mouth open, its shopping on its tongue, and forty eyes on the customers."""
    m = oval(0, -13, 48, 34) & (YY < -12); g = np.arctan2(XX + .5, -(YY - 4)) * 6.4; k = np.floor(g + .5); u = g + .5 - k
    rim = oval(0, -13, 48 , 34) & (YY < -12); c.fill(m, BONE[3]); c.fill(m & (u < .4), BONE[4]); c.fill(m & (u > .82), BONE[1]); c.fill(m & (k > 3), BONE[2]); c.fill(rim & ~oval(0, -11, 45, 32), BONE[5])
    for i in range(9): a = (i - 4) * .36; c.ball(math.sin(a) * 47, -13 - math.cos(a) * 33, 6, 5, BONE, False)
    i = oval(0, -10, 38, 23) & (YY < -8); c.fill(i, MAG[1]); c.fill(i & oval(2, -5, 38, 23), PURPLE[1])
    c.el(0, -7, 42, 8, MAG[2]); c.el(0, -8, 41, 7.4, PINK[3]); c.el(-3, -9, 36, 5, PINK[4])
    for x, y, R, s in ((-28, -13, GOLD, 5), (-16, -15, AQUA, 5.6), (-4, -14, CORAL, 5), (9, -15, GOLD, 5.6), (20, -14, TEAL, 5), (30, -11, MAG, 4)): c.ball(x, y, s, s, R); c.glow(oval(x, y, 2.6, 2.6), AQ)
    m = oval(0, -6, 46, 17) & (YY > -5); c.fill(m, BONE[3]); g = np.arcsin(np.clip((XX + .5) / (46 * np.sqrt(np.clip(1 - ((YY + 6) / 17) ** 2, .02, 1))), -1, 1)) * 3.2; k = np.floor(g + .5); u = g + .5 - k; c.fill(m & (u < .36) & (k < 3), BONE[4]); c.fill(m & (k > 2), BONE[2]); c.fill(m & (u > .84), BONE[1])
    for i in range(11): x = -44 + i * 8.8; c.ball(x, -4 + (1 - (x / 46) ** 2) * 3, 5.4, 3.6, PINK, False)
    for i in range(10): x = -39.6 + i * 8.8; y = -3 + (1 - (x / 46) ** 2) * 3; c.el(x, y, 2.4, 2.4, TEAL[1]); c.el(x, y, 1.6, 1.6, AQUA[4]); c.p(x, y, INK)
    for s in (-1, 1): stalk(c, s * 42, -8, s * 51, -30, PINK, GOLD, 5, 2.6, -s, s * 8)
anemone('g_home2', TEAL, MAG, GOLD, 1, -1, 8)
anemone('g_home3', LILAC, GOLD, MAG, -1, 1, 16)
