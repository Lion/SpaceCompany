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

def shut(c, x, y, r, R):
    """An eye that's asleep."""
    c.el(x, y, r + 1.2, r + 1.2, R[1]); c.el(x - .3, y - .4, r + .7, r + .7, R[3]); c.fill(oval(x - r * .3, y - r * .4, r * .5, r * .4), R[5]); c.curve([(x - r, y), (x, y + r), (x + r, y)], INK, 1)
def bump(c, x, y, r, R): c.ball(x, y, r, r * .9, R, False)
def plume(c, x, y, r, R, tilt=0, wide=1.25):
    """A feathery crown, open like a fan."""
    n = 11
    for i in range(n):
        a = tilt + (i / (n - 1) - .5) * 2 * wide; k = 4 if i < 4 else 3 if i < 8 else 2; X, Y = x + math.sin(a) * r, y - math.cos(a) * r * .86; c.line(round(x), round(y), round(X), round(Y), R[k], 2); c.p(round(X), round(Y) - 1, R[5])
    for d in (.45, .72, .95):
        for i in range(26): a = tilt + (i / 25 - .5) * 2 * wide; i % 2 and c.r(round(x + math.sin(a) * r * d), round(y - math.cos(a) * r * d * .86), 2, 1, R[5 if d > .9 else 1])
    bump(c, x, y, 4, R)

# ---------------------------------------------------------------- homes, by family
def home(name, depth=14, page=PG, frames=1): return art(name, page, frames, depth=depth)

def anemone(name, R, T, I=AQUA, dx=0, flip=1, tall=0, arms=5, tips=(GOLD, AQUA), droop=0):
    @home(name)
    def f(c):
        """Somebody plump, with their arms in the air."""
        top = -44 - tall; a5 = [i / (arms - 1) * 2 - 1 for i in range(arms)]
        for i, u in enumerate(a5): h = top - 46 + abs(u) * 18 + droop * abs(u) * 16; limb(c, [(u * 16, top + 2), (u * 30, top - 22), (u * 39 + flip * (i % 2) * 4, h + 12), (u * 32 + flip * 6, h + (4 if i % 2 else 0) + droop * 9)], 5.2 if arms < 7 else 4.2, 2.2, T, tips[i % 2])
        c.el(0, top, 25, 8, R[1]); c.el(0, top - 1, 24, 7, R[4]); c.el(0, top, 20, 5, MAG[0])
        body(c, 0, [(top + 1, 24.5), (top + 7, 21), (top + 14, 19.5), (-18, 27), (-4, 31), (4, 32), (9, 30)], R, 9); c.fill(oval(0, top, 24.5, 8) & ~oval(0, top - 1.4, 24, 7.4) & (YY > top), R[5]); foot(c, 0, 31, R)
        for i in range(arms - 1): u = (a5[i] + a5[i + 1]) / 2; h = top - 27 + abs(u) * 14 + droop * 10; limb(c, [(u * 21, top + 3), (u * 34, top - 8), (u * 42, h + 8), (u * 42 + flip * 5, h + droop * 8)], 4.4, 2, T, tips[(i + 1) % 2])
        stalk(c, 24 * flip, -20, 36 * flip, -34, R, I, 5.4, 3, dx, 8 * flip); way(c, -3 * flip, 8, 9, I, T); spots(c, [(-22, -9, 3), (-17, -24, 2.4), (15, -26, 2.6), (22, -6, 3)], T)

def spout(c, x, w, top, lean, sway, R, I, dx=1, bud=0, holes=True, L=BONE, door=True, eyed=True):
    """One home's worth of sponge: a tube with a bend in it, open at the top, and somebody looking out."""
    m = x + lean; mid = (top - 14) / 2
    if bud: k = x + sway * .8 + bud * 15; limb(c, [(x + sway * .7, mid + 6), (k, mid + 2), (k + bud * 4, mid - 15)], 7, 5.4, R); c.el(k + bud * 4, mid - 17, 7, 3.4, R[5]); c.el(k + bud * 4, mid - 17, 4.6, 2, R[0])
    body(c, x, [(top, 18, lean), (top + 4, 14, lean), (top + 12, 13, lean * .9), (mid - 2, 19, sway), (mid + 14, 17, sway * .5), (-12, w - 2), (2, w + 1), (9, w - 1)], R, 6)
    c.fill(oval(m, top, 19, 7.4), R[1]); c.fill(oval(m - .5, top - .8, 18.4, 6.8), R[5]); c.fill(oval(m, top, 14.5, 4.6), R[0]); c.fill(oval(m, top + 1.4, 12, 3), MAG[1]); foot(c, x, w, R)
    if eyed: limb(c, [(m, top + 2), (m - dx * 5, top - 8), (m + dx * 5, top - 16)], 3.2, 2.4, R); look(c, m + dx * 5, top - 16, 5.8, I, R, dx * 1.5)
    c.fill(oval(m, top, 18, 6.6) & (YY > top + 2.6) & ~oval(m, top, 14.5, 4.6), R[4])
    if door: way(c, x, 8, 8, I, L)
    if holes:
        for a, b, r in ((-9, mid + 3, 3.2), (6, mid - 5, 2.6), (9, mid + 9, 2.4)): c.el(x + sway + a, b, r, r * .9, R[1]); c.el(x + sway + a, b + .6, r - 1, r * .9 - 1, R[0]); c.r(x + sway + a - r + 1, b + r * .7, r, 1, R[5])
def sponge(name, R, I, top=-70, lean=8, sway=-7, dx=1, bud=0, L=BONE, w=29):
    @home(name)
    def f(c): """A tube to live in, open at the top."""; spout(c, 0, w, top, lean, sway, R, I, dx, bud, True, L)

def burr(name, R, S, I=AQUA, n=13, long=20, seed=0):
    @home(name, 12)
    def f(c):
        """An urchin: round, and it would rather you didn't lean on it."""
        for i in range(n): a = (i / (n - 1) - .5) * 3.9; L = 30 + long * (.72 if i % 2 else 1); limb(c, [(math.sin(a) * 20, -20 - math.cos(a) * 18), (math.sin(a) * L * 1.05, -20 - math.cos(a) * L)], 4.6, 1.4, S); c.ball(math.sin(a) * L * 1.05, -20 - math.cos(a) * L, 2.6, 2.6, (GOLD, AQUA)[(i + seed) % 2], False)
        body(c, 0, [(-48, 6), (-45, 15), (-38, 24), (-26, 30), (-12, 31), (0, 27), (9, 21)], R, 8); foot(c, 0, 24, R)
        for x, y, u in ((-19, -30, -1), (18, -31, 1), (-24, -12, -1), (24, -13, 1), (-8, -41, -.4), (9, -40, .5)): limb(c, [(x, y), (x + u * 9, y - 7)], 3.4, 1.4, S); c.p(x + u * 9, y - 8, S[5])
        stalk(c, 0, -44, 5, -62, R, I, 5.6, 3, 1, -6); way(c, 0, 8, 9, I, S)

def whelk(name, R, I=AQUA, flip=1, F=PINK, turns=5, size=1.0):
    @home(name, 12)
    def f(c):
        """A tall twisty shell. There's somebody under it, and you can see their feet."""
        for s in (-1, 1): stalk(c, s * 20, 0, s * 38, -20 - 7 * (s * flip > 0), F, I, 5, 2.8, -s, s * 6)
        w, h, x, y = 30 * size, 19 * size, 0.0, -11.0; parts = []
        for i in range(turns): parts.append((x, y, w, h)); x += flip * w * .13; y -= h * 1.02; w *= .77; h *= .84
        limb(c, [(x, y + 4), (x + flip * 2, y - 5), (x + flip * 6, y - 14)], max(2.4, w * .5), 1.2, R)
        for i, (x, y, w, h) in reversed(list(enumerate(parts))):
            c.ball(x, y, w, h, R); b = oval(x, y, w, h); c.fill(b & (YY > y + h * .45) & (YY < y + h * .72), BONE[4]); c.fill(b & (YY > y + h * .45) & (YY < y + h * .72) & (XX > x + w * .35), BONE[2]); c.fill(b & (YY >= y + h * .72), R[1])
            for k in (-.62, -.25, .15, .55): bump(c, x + k * w, y - h * .42 + abs(k) * h * .3, max(1.8, w * .1), BONE if k < .3 else R)
        body(c, 0, [(-2, 26), (4, 32), (9, 31)], F, 7); foot(c, 0, 32, F); way(c, -flip * 2, 8, 9, I, BONE)

def coil(name, R, I=AQUA, flip=1, F=LILAC, stripe=BONE):
    @home(name, 14)
    def f(c):
        """A shell rolled up on itself. All of the rooms are the same room, further in."""
        for i, a in enumerate((34, 26, 40)): limb(c, [(flip * 16, 0), (flip * a, 10 - i * 5), (flip * (a + 10), 2 - i * 9), (flip * (a + 4), -7 - i * 8)], 4.4, 1.8, F, (GOLD, AQUA)[i % 2])
        X, Y = -flip * 3, -32; c.ball(X, Y, 37, 35, R); m = oval(X, Y, 37, 35); d = np.hypot((XX + .5 - X) / 37, (YY + .5 - Y) / 35); t = np.arctan2(YY + .5 - Y, flip * (XX + .5 - X)); q = (t / (2 * math.pi) + .25) % 1
        g = (t / math.pi * 9 + d * 5); st = m & ((g - np.floor(g)) < .34) & (d > .36 + q * .1); c.fill(st, stripe[4]); c.fill(st & (XX > X + 12), stripe[2]); c.fill(st & (YY > Y + 22), stripe[1])
        for k in range(3): e = np.abs(d - (.98 - .33 * k - .33 * ((1 - q) % 1))); c.fill(m & (e < .034), R[0]); c.fill(m & (np.abs(d - (.98 - .33 * k - .33 * ((1 - q) % 1)) + .06) < .026), R[5])
        body(c, flip * 2, [(-16, 17), (-6, 25), (4, 31), (9, 29)], F, 7); foot(c, flip * 2, 29, F); way(c, flip * 2, 8, 10, I, BONE); stalk(c, flip * 22, -8, flip * 40, -34, F, I, 5.4, 3, flip, flip * 8)

def cups(name, Rs, I=AQUA, flip=1, n=3):
    @home(name, 13)
    def f(c):
        """Cup corals: a cup grows out of the cup below it, whenever there's a baby."""
        P = [(-flip * 0, 9, 40, 25), (flip * 7, -29, 30, 20), (-flip * 6, -57, 26, 15), (flip * 4, -82, 22, 11)][:n]
        for i, (x, b, h, w) in reversed(list(enumerate(P))):
            R = Rs[i % len(Rs)]; t = b - h
            for k in range(7): u = k / 3 - 1; limb(c, [(x + u * w, t), (x + u * w * 1.2, t - 8 - (1 - abs(u)) * 3)], 3, 1.6, Rs[(i + 1) % len(Rs)]); c.p(round(x + u * w * 1.2) - 1, round(t - 9 - (1 - abs(u)) * 3), GOLD[4])
            c.el(x, t, w + 6, 6.4, R[1]); c.el(x - .5, t - .8, w + 5.4, 5.8, R[5]); c.el(x, t, w + 2, 3.8, R[0]); body(c, x, [(t + 2, w + 5), (t + 6, w), (t + h * .5, w * .72), (b - 3, w * (.72 if i else 1.12)), (b, w * (.7 if i else 1.08))], R, 7)
        for i, (x, b, h, w) in enumerate(P[1:]): e = (-1, 1)[i % 2] * flip; stalk(c, x + e * w * .6, b - h * .45, x + e * (w + 13), b - h * .8, Rs[(i + 1) % len(Rs)], I, 4.8, 2.6, e, e * 6)
        foot(c, 0, 27, Rs[0]); way(c, 0, 8, 9, I, Rs[1 % len(Rs)])

def squirt(name, R, I=AQUA, flip=1, G=GOLD, plaster=False, twin=False):
    @home(name, 13)
    def f(c):
        """A sea squirt: a bag with two spouts. You can see right in. They don't mind."""
        limb(c, [(flip * 14, -40), (flip * 30, -48), (flip * 34, -62)], 10, 7, R); c.el(flip * 34, -64, 10, 4.6, R[5]); c.el(flip * 34, -64, 6.6, 2.6, R[0])
        limb(c, [(-flip * 6, -52), (-flip * 12, -70), (-flip * 8, -86)], 12, 8, R); c.el(-flip * 8, -88, 11.4, 5, R[5]); c.el(-flip * 8, -88, 7.6, 3, R[0])
        body(c, 0, [(-62, 8), (-56, 18), (-44, 26), (-26, 31), (-8, 30), (4, 32), (9, 30)], R); c.fill(oval(1, -33, 22, 17), R[1]); c.fill(oval(0, -34, 21.4, 16.4), INDIGO[2]); c.fill(oval(-3, -37, 15, 10), INDIGO[3])
        c.ball(-flip * 9, -30, 6, 5, G); c.ball(-flip * 1, -26, 4.4, 4, CORAL); c.glow(oval(0, -34, 21, 16), (150, 160, 240)); look(c, flip * 8, -37, 6, I, R, -flip); c.r(-17, -46, 3, 6, WHITE[5]); c.r(-13, -49, 5, 2, WHITE[5]); foot(c, 0, 31, R)
        if plaster:
            for i in range(-13, 14):
                for j in range(-3, 4): x = round(-flip * 10 + i * .86 - j * .5); y = round(-62 + i * .5 + j * .86); [c.on(x + a, y) and c.p(x + a, y, SAND[5 if j < -1 else 4 if abs(i) > 5 else 3]) for a in (0, 1)]
        if twin: way(c, -14, 8, 8, I, G); way(c, 14, 8, 8, G, BONE)
        else: way(c, 0, 8, 9, I, G)

def worms(name, R, Ps, I=AQUA, flip=1):
    @home(name, 13)
    def f(c):
        """Fan worms: tubes, with a feathery crown out of each when they're in the mood."""
        for (x, t, a, r), P in zip(((-19, -58, -.4, 21), (20, -48, .5, 18), (0, -80, .06, 25)), Ps):
            x *= flip; a *= flip; limb(c, [(x * .8, 4), (x * 1.1, t * .5), (x + math.sin(a) * 14, t)], 13, 8, R, None, True); X, Y = x + math.sin(a) * 14, t; plume(c, X, Y - 2, r, P, a); c.el(X, Y, 9, 3.6, R[5]); c.el(X, Y, 6, 2, R[0])
        body(c, 0, [(-22, 20), (-14, 26), (0, 31), (9, 29)], R, 7); foot(c, 0, 30, R); stalk(c, flip * 24, -8, flip * 39, -26, R, I, 5.2, 2.8, flip, flip * 6); way(c, 0, 8, 9, I, Ps[0])

C1, C2 = (GOLD, AQUA), (CORAL, GOLD)
anemone('a_coral', CORAL, LILAC, AQUA, -1); anemone('a_teal', TEAL, MAG, GOLD, 1, -1, 8); anemone('a_lilac', LILAC, GOLD, MAG, -1, 1, 16, 4); anemone('a_gold', GOLD, TEAL, CORAL, 1, -1, 0, 7, C2); anemone('a_indigo', INDIGO, PINK, AQUA, 0, 1, 10, 6, C1, .7); anemone('a_moss', MOSS, CORAL, LILAC, 1, -1, 4, 5, (LILAC, GOLD), .5)
sponge('s_lilac', LILAC, AQUA, -74, -9, 7, 1, 1); sponge('s_teal', TEAL, GOLD, -58, 8, -6, 1); sponge('s_mag', MAG, AQUA, -92, 9, -9, -1, -1); sponge('s_gold', GOLD, MAG, -66, -7, 8, -1); sponge('s_coral', CORAL, TEAL, -80, 6, -10, 1, -1, AQUA); sponge('s_indigo', INDIGO, CORAL, -84, -10, 8, 1, 1, GOLD)
burr('u_purple', PURPLE, CORAL, AQUA); burr('u_coral', CORAL, TEAL, GOLD, 11, 16, 1); burr('u_teal', TEAL, GOLD, MAG, 15, 24); burr('u_gold', GOLD, MAG, AQUA, 11, 20, 1); burr('u_pink', PINK, INDIGO, GOLD, 13, 14)
whelk('w_pink', PINK, AQUA, 1, LILAC); whelk('w_gold', GOLD, MAG, -1, TEAL, 6); whelk('w_aqua', AQUA, CORAL, 1, CORAL, 5); whelk('w_lilac', LILAC, GOLD, -1, MAG, 6, .94); whelk('w_coral', CORAL, AQUA, -1, INDIGO, 4, 1.06)
coil('n_coral', CORAL, AQUA, 1, LILAC); coil('n_aqua', AQUA, MAG, -1, CORAL); coil('n_gold', GOLD, TEAL, 1, MAG); coil('n_pink', PINK, GOLD, -1, TEAL); coil('n_lilac', LILAC, CORAL, 1, GOLD)
cups('c_gold', (GOLD, CORAL, MAG), AQUA); cups('c_aqua', (TEAL, LILAC, PINK), GOLD, -1); cups('c_mag', (MAG, GOLD, AQUA), CORAL, 1, 4); cups('c_indigo', (INDIGO, CORAL, GOLD), AQUA, -1)
squirt('q_aqua', AQUA, MAG); squirt('q_pink', PINK, TEAL, -1, AQUA); squirt('q_gold', ORANGE, AQUA, 1, LILAC); squirt('q_lilac', LILAC, GOLD, -1, CORAL)
worms('f_coral', BONE, (CORAL, GOLD, MAG)); worms('f_teal', LILAC, (AQUA, PINK, TEAL), GOLD, -1); worms('f_indigo', CORAL, (INDIGO, LILAC, AQUA), MAG); worms('f_gold', TEAL, (ORANGE, MAG, GOLD), CORAL, -1)
@home('s_four', 16)
def four(c):
    """Four homes, one sponge. Each has its own spout, its own iris, and an eye to see who's at next door's."""
    for x, y, R in ((-48, -20, TEAL), (1, -24, MAG), (50, -26, MAG)): c.dome(x, 9, 18, -y + 22, R, False)
    spout(c, -72, 26, -74, -9, 7, LILAC, AQUA, 1, 1); spout(c, 25, 27, -90, 9, -9, MAG, AQUA, -1, -1); spout(c, -24, 26, -48, 6, -5, TEAL, GOLD, 1); spout(c, 74, 26, -60, -5, 8, GOLD, MAG, -1)

# ---------------------------------------------------------------- what everybody's proud of
@art('o_archive', PG, depth=16)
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

@art('o_eye', PG, 8, depth=18)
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

