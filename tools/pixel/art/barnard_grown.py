"""
How the Silent City is really made (a sample). Nobody here lays bricks.

The people are lights. Each one lives in a drop of something between ice and cloth, and floats. They need three things:
dark, stillness, and each other's glow on the wall. So they don't build up from the ground, they hang down from above:
  ribs    grown, not cut: dark, curved, alive once. They hold everything up
  pods    poured over a rib from the warm spring, and frozen as they ran: thin, hollow, hung clear of the ground
  thins   instead of windows: places where the shell is thin enough for the light inside to show. It drifts
  mouths  the way in: a slit in the hem, brighter than anything else, with its light spilt on the ground in front.
          If there's light on the ground, you can go in. If the shell has burst open and there are things in it, it's a shop
"""
from px import *
from people import tint

def pearl(h): return tint(h, (246, 250, 255), (34, 22, 92))
RIB = ramp('120d33', '1f1850', '32286f', '4a3f95', '7268c0', 'b2abea')
FROST, LILAC, MINT, BLUSH, SKY = (pearl(h) for h in ('9fb4ee', 'b89cec', '86cfd2', 'e39cc4', '7fb6ee'))
GOLDL = ramp('6b3a6a', 'b0627a', 'ec9a6c', 'ffc872', 'ffe9a4', 'fffbe2')      # the light inside: warm
COOL = ramp('24508c', '3a8cc0', '62cbe0', '9cf0ea', 'd2fff4', 'ffffff')         # and cold
ROSEL = ramp('5c2a7c', '9c3f96', 'dc64a8', 'ff9cc0', 'ffcfe0', 'fff4fa')
SNOWY = ramp('5468b4', '8da0dc', 'b9caf2', 'dce8fc', 'f2f8ff', 'ffffff')

def path(pts, n=60):
    """A smooth line through any number of points."""
    out = []; P = lambda i: pts[max(0, min(len(pts) - 1, i))]
    for i in range(len(pts) - 1):
        a, b, c, d = P(i - 1), P(i), P(i + 1), P(i + 2)
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1)))
    return out + [pts[-1]]
def limb(c, pts, w0, w1, R=RIB, snow=True):
    """A rib: thick at the root, thin at the tip, lit along its upper left."""
    q = path(pts); N = len(q); m = np.zeros((H, W), bool); hi = m.copy(); lo = m.copy(); lit = m.copy()
    for i, (x, y) in enumerate(q):
        r = w0 + (w1 - w0) * i / N; m |= oval(x, y, r, r); lo |= oval(x + r * .35, y + r * .4, r * .8, r * .8); hi |= oval(x - r * .3, y - r * .35, r * .55, r * .55); lit |= oval(x - r * .45, y - r * .5, max(.6, r * .22), max(.6, r * .22))
    c.fill(m, R[2]); c.fill(m & lo & ~hi, R[1]); c.fill(m & hi, R[3]); c.fill(m & lit, R[4])
    if snow: s = m & ~np.roll(m, 2, 0) & ~np.roll(m, 1, 1); c.fill(s & (np.sin(XX * .35) > -.55), SNOWY[4])
def pod(c, cx, top, bot, w, R, L=GOLDL, seed=1, mouth=0, lean=0, neck=.16, mw=5, mh=20, hem=True):
    """A hung shell. mouth: how far the way in is from the middle (None: there isn't one here)."""
    r = random.Random(seed); h = bot - top; u = np.clip((YY - top) / h, 0, 1); mid = cx + lean * u
    half = w / 2 * (neck + (1 - neck) * np.sin(np.clip(u * 1.18, 0, 1) * np.pi / 2) ** 1.25) * (1 - .10 * np.clip((u - .82) / .18, 0, 1))
    drip = np.zeros(XX.shape); ph = r.random() * 6
    if hem: drip = 2.2 * np.sin((XX - cx) * .62 + ph) + 1.2 * np.sin((XX - cx) * 1.25 + ph)
    m = (np.abs(XX + .5 - mid) <= half) & (YY >= top) & (YY < bot + drip); v = (XX + .5 - mid) / np.maximum(half, 1)
    c.fill(m, R[3]); c.fill(m & (v > .36 + .06 * np.sin(YY * .3)), R[2]); c.fill(m & (v > .78), R[1]); c.fill(m & (v < -.42), R[4]); c.fill(m & (v < -.9), R[3])
    # where it ran as it froze: soft folds from the neck to the hem
    for k in (-.62, -.2, .22, .6): f = m & (np.abs(v - k - .05 * np.sin(YY * .22 + k * 9)) < 1.0 / np.maximum(half, 1)) & (u > .12); c.fill(f, R[2] if k < .3 else R[1])
    # thins, with the light adrift behind them
    n = 0
    for _ in range(60):
        if n >= 3 + int(w * h / 1500): break
        a, b = r.uniform(-.55, .5), r.uniform(.26, .70); y = top + h * b; hw = w / 2 * math.sin(min(1, b * 1.18) * math.pi / 2) ** 1.25; x = cx + lean * b + a * hw; rx = r.uniform(3, 5.6); ry = rx * r.uniform(1.0, 1.7)
        o = oval(x, y, rx + 3, ry + 3)
        if mouth is not None and abs(x - cx - lean - mouth) < mw + rx + 2 and y + ry > bot - mh - 5: continue
        if (o & (c.g[..., 3] > 0)).any(): continue
        t = oval(x, y, rx, ry) & m; c.fill(oval(x, y, rx + 1, ry + 1) & m, R[5]); c.fill(t, L[2]); c.fill(oval(x, y + ry * .2, rx * .8, ry * .74) & m, L[3]); c.fill(oval(x - rx * .1, y + ry * .35, rx * .45, ry * .42) & m, L[5]); c.glow(t, L[4]); n += 1
    c.fill(m & ~np.roll(m, 1, 0) & (v < .5), R[5]); c.fill(m & (YY >= bot + drip - 1.2), R[5]); c.fill(m & (u < .13), SNOWY[4]); c.fill(m & (u < .13) & (v > .2), SNOWY[2])
    if mouth is not None: slit(c, cx + lean + mouth, bot + 1, mw, mh, L, R)
    return m
def slit(c, x, y, w, h, L=GOLDL, R=FROST, spill=True):
    """The way in: a drop-shaped slit in the hem, and its light on the ground."""
    k = lambda e: (np.abs(XX + .5 - x) <= (w + e) * np.clip((YY - (y - h - e * 1.6)) / (h * .8), 0, 1) ** .62) & (YY < y) & (YY >= y - h - e * 1.6)
    c.fill(k(3), R[1]); c.fill(k(2), R[5]); c.fill(k(0), L[2]); c.fill(k(-1.4), L[3]); c.fill(k(-2.8), L[5]); c.glow(k(0), L[4])
    if spill: s = oval(x, y + 2.4, w + 7, 3.6) & (YY >= y); c.fill(s, L[3]); c.fill(oval(x, y + 2, w + 3, 2.2) & (YY >= y), L[5]); c.glow(s, L[3])
def bead(c, x, y, r, L=GOLDL): c.el(x, y, r + 1, r + 1, L[1]); c.el(x, y, r, r, L[3]); c.el(x - r * .2, y + r * .2, r * .6, r * .6, L[5]); c.glow(oval(x, y, r + 1, r + 1), L[4])
def drop(c, x, y, r, h, L=GOLDL):
    """A drop of light, point upwards. y: the middle of its round part."""
    m = oval(x, y, r, r) | ((np.abs(XX + .5 - x) <= r * np.clip((YY - (y - h)) / h, 0, 1) ** 1.3) & (YY >= y - h) & (YY <= y)); c.fill(m, L[2]); c.fill(m & ((XX - x + r * .3) ** 2 + (YY - y - r * .1) ** 2 < (r * .8) ** 2) | (m & (np.abs(XX + .5 - x) < 1.6)), L[3]); c.el(x - r * .15, y + r * .1, r * .5, r * .55, L[5]); c.fill(m & ~np.roll(m, 1, 1) & (YY > y - h * .5), L[4]); c.glow(m, L[4])
def root(c, x, y=9, w=9):
    """Where a rib goes into the ground."""
    for s, k in ((-1, 1), (1, .8), (-.4, .7)): c.fill((np.abs(YY - y + 2 - np.abs(XX - x) * .25) < 2.2 - np.abs(XX - x) / w * 1.6) & ((XX - x) * s >= 0) & (np.abs(XX - x) < w * k), RIB[2])
    c.fill(oval(x, y, w * .8, 2.4) & (YY > y - 1), SNOWY[4])

# ---------------------------------------------------------------- the five
@art('bg_home', 'barnard', depth=14)
def home(c):
    """Somebody's: one pod, hung from one crook."""
    limb(c, [(27, 9), (31, -28), (22, -66), (0, -80), (-7, -70)], 6, 2.6); limb(c, [(30, -40), (38, -50), (40, -58)], 2.6, 1); bead(c, 40, -60, 2, ROSEL); root(c, 27, 9, 11)
    pod(c, -7, -70, 5, 50, LILAC, GOLDL, 4, 2, -2, mh=24, mw=6)
@art('bg_row', 'barnard', depth=16)
def row(c):
    """Four families on one spine: close enough to be warmed by next door."""
    limb(c, [(-70, 9), (-72, -30), (-56, -70), (-22, -84), (14, -78), (48, -88), (70, -60), (70, 9)], 5, 5)
    for a, b in ((-37, -80), (-1, -82), (34, -84)): limb(c, [(a, b), (a - 2, b - 11), (a + 5, b - 18)], 2.4, .9, snow=False); bead(c, a + 5, b - 20, 1.8, (GOLDL, COOL, ROSEL)[(a + 40) % 3])
    pod(c, -51, -68, 1, 40, MINT, GOLDL, 11, 0, mh=20); pod(c, 53, -76, 3, 38, FROST, GOLDL, 13, -1, mh=20); pod(c, -17, -80, 6, 42, BLUSH, GOLDL, 14, 1, mh=22); pod(c, 20, -78, 4, 40, SKY, GOLDL, 12, 0, mh=21); root(c, -70, 9, 9); root(c, 70, 9, 9)
@art('bg_shop', 'barnard', depth=16)
def shop(c):
    """A pod that has been let burst. What's inside is for sale."""
    for s in (-1, 1):       # its petals, curled back
        limb(c, [(s * 12, 8), (s * 30, 0), (s * 40, -20), (s * 47, -36), (s * 40, -42)], 6, 1.4, BLUSH, False); limb(c, [(s * 10, 6), (s * 24, -14), (s * 30, -42), (s * 38, -60), (s * 31, -66)], 6, 1.2, LILAC, False)
    m = polygon([(-26, 9), (-31, -14), (-23, -42), (-8, -58), (8, -58), (23, -42), (31, -14), (26, 9)]) & ((oval(0, -18, 31, 41)) | (YY > -10)); c.fill(m, RIB[1]); c.fill(m & oval(0, -8, 27, 34), ROSEL[0]); c.fill(m & oval(0, 0, 22, 26), ROSEL[1]); c.glow(m & oval(0, 0, 22, 26), ROSEL[2])
    for y, w in ((-34, 17), (-19, 24), (-4, 27)): c.curve([(-w, y), (0, y + 7), (w, y)], RIB[4], 2); c.curve([(-w, y - 1), (0, y + 6), (w, y - 1)], RIB[5])
    for i, (x, y, r, L) in enumerate(((-9, -36, 3.4, GOLDL), (2, -35, 4, COOL), (12, -38, 2.8, ROSEL), (-18, -21, 3.6, COOL), (-7, -20, 4.4, GOLDL), (6, -20, 3.6, ROSEL), (17, -22, 4, GOLDL), (-20, -6, 4, ROSEL), (19, -7, 4.2, COOL))): drop(c, x, y, r, r * 2.1, L)
    limb(c, [(-5, -58), (-3, -72), (6, -80), (13, -74), (8, -69)], 3.4, 1.3, BLUSH, False); drop(c, 9, -61, 3.6, 8, GOLDL); slit(c, 0, 10, 6, 13, GOLDL, BLUSH); [c.r(x, 7, 6, 3, SNOWY[4]) for x in (-28, 22)]
@art('bg_hall', 'barnard', depth=26)
def hall(c):
    """Where they meet: hollow bells, stacked without touching, so that everybody's voice goes round once."""
    for s in (-1, 1): limb(c, [(s * 54, 9), (s * 66, -30), (s * 52, -76), (s * 26, -112), (s * 10, -128)], 6.5, 2.4)
    for s in (-1, 1): limb(c, [(s * 62, -40), (s * 74, -56), (s * 70, -70)], 3, 1); bead(c, s * 70, -73, 2.4, COOL)
    def bell(y, w, h, R, L, seed): 
        m = (np.abs(XX + .5) <= w * np.sin(np.clip((YY - y) / h, 0, 1) * np.pi / 2) ** .62) & (YY >= y) & (YY < y + h + 2.2 * np.cos(XX * .33 + seed)); v = (XX + .5) / w; c.fill(oval(0, y + h, w - 4, 6), L[2]); c.fill(oval(0, y + h + 1, w - 10, 4), L[4]); c.glow(oval(0, y + h, w - 4, 6), L[4]); c.fill(m, R[3]); c.fill(m & (v > .35), R[2]); c.fill(m & (v > .8), R[1]); c.fill(m & (v < -.45), R[4]); c.fill(m & ~np.roll(m, 1, 0), SNOWY[5]); c.fill(m & ~np.roll(m, 3, 0) & (v < .4), SNOWY[4]); c.fill(m & ~np.roll(m, -1, 0), R[5])
        r = random.Random(seed)
        for i in range(-3, 4): x = i * w / 3.7 + r.uniform(-2, 2); q = y + h * .58 + abs(i) * 1.5; t = oval(x, q, 3.2, 5.4) & m; c.fill(oval(x, q, 4.2, 6.4) & m, R[5]); c.fill(t, L[2]); c.fill(oval(x, q + 1.4, 2.4, 3.4) & m, L[4]); c.glow(t, L[4])
    bell(-118, 20, 20, MINT, COOL, 1); bell(-90, 35, 26, SKY, COOL, 2); bell(-54, 50, 34, FROST, GOLDL, 3)
    m = oval(0, 4, 52, 11) & (YY < 10); c.fill(m, SNOWY[2]); c.fill(oval(0, 2, 50, 9) & (YY < 8), SNOWY[4]); pod(c, 0, -14, 6, 40, LILAC, GOLDL, 6, 0, mw=8, mh=17, neck=.5, hem=False); [root(c, s * 54, 9, 11) for s in (-1, 1)]; drop(c, 0, -126, 4, 9, COOL)
@art('bg_drop', 'barnard', depth=14)
def slowdrop(c):
    """Their clock. A drop of light, on its way down since the city began. When it lands in the bowl, it's four o'clock.
    It has a hand's breadth to go."""
    limb(c, [(34, 9), (44, -44), (38, -104), (16, -148), (-14, -152), (-22, -132), (-10, -122), (-2, -128)], 8.5, 2); limb(c, [(42, -60), (54, -76), (54, -90)], 3.4, 1.2); limb(c, [(38, -100), (52, -114), (50, -126)], 3, 1); bead(c, 54, -93, 2.6, ROSEL); bead(c, 50, -129, 2.2, COOL)
    for i in range(7): y = -112 + i * 11; c.el(-1, y, 1.6, 1.6, GOLDL[3 + i % 2]); c.glowr(-3, y - 2, 4, 4, GOLDL[4])
    drop(c, -1, -24, 11, 34, GOLDL)
    m = oval(-1, -2, 27, 10) & (YY >= -3); c.fill(oval(-1, -3, 27, 6), MINT[5]); c.fill(oval(-1, -2.6, 24, 4.6), RIB[1]); c.fill(oval(-1, -1.6, 15, 2.6), GOLDL[2]); c.fill(oval(-1, -1.4, 8, 1.6), GOLDL[4]); c.glow(oval(-1, -2, 20, 4), GOLDL[4]); c.fill(m & ~oval(-1, -3, 27, 6), MINT[3]); c.fill(m & ~oval(-1, -3, 27, 6) & (XX < -10), MINT[4]); c.fill(m & ~oval(-1, -3, 27, 6) & (XX > 10), MINT[2]); limb(c, [(-1, 6), (-1, 11)], 7, 9, MINT, False); root(c, 34, 9, 13)

# ---------------------------------------------------------------- the street
@art('bg_light', 'barnard', depth=4)
def light(c): limb(c, [(5, 8), (7, -12), (2, -30), (-7, -31), (-8, -24)], 2.6, 1.1, snow=False); drop(c, -8, -15, 4.4, 10, GOLDL); root(c, 5, 8, 6); c.light(-8, -14, 2, 'win')
@art('bg_seat', 'barnard', depth=4)
def seat(c):
    """A hollow to settle in. It fits two, if they don't mind sharing the glow."""
    m = oval(0, -2, 20, 11) & (YY >= -4); c.fill(oval(0, -4, 20, 6), FROST[5]); c.fill(oval(0, -3.4, 17, 4.6), LILAC[1]); c.fill(oval(-1, -2.6, 13, 3), LILAC[2]); c.fill(m & ~oval(0, -4, 20, 6), FROST[3]); c.fill(m & ~oval(0, -4, 20, 6) & (XX < -7), FROST[4]); c.fill(m & ~oval(0, -4, 20, 6) & (XX > 8), FROST[2]); limb(c, [(17, -4), (23, -14), (18, -21), (13, -17)], 2.6, 1, snow=False); bead(c, 13, -14, 1.8, COOL)
@art('bg_stall', 'barnard', depth=8)
def stall(c):
    """A shell on its edge, with the day's catch in its folds."""
    limb(c, [(-3, 8), (-1, 2), (0, -4)], 7, 5); m = oval(0, -20, 36, 27) & (YY < 0 + np.abs(XX) * -.10 + 2); u = np.arctan2(XX + .5, -(YY - 4)); e = 1.4 * np.cos(u * 9); m = m & (oval(0, -20, 35 + 0, 26) | (e > 0)); c.fill(m, MINT[3]); c.fill(m & (np.sin(u * 14) > .1), MINT[4]); c.fill(m & (np.sin(u * 14) < -.75), MINT[2]); c.fill(m & (XX > 20), MINT[2]); c.fill(m & ~np.roll(m, 1, 0), SNOWY[5]); c.fill(m & ~np.roll(m, 3, 0) & (np.sin(XX * .4) > -.3), SNOWY[4])
    c.fill(oval(0, -13, 26, 13) & (YY < -2), RIB[1]); c.fill(oval(0, -11, 23, 10) & (YY < -3), ROSEL[0]); [drop(c, x, y, r, r * 2, L) for x, y, r, L in ((-14, -13, 3.4, GOLDL), (-4, -16, 3.6, ROSEL), (6, -16, 3.4, COOL), (15, -13, 3.2, GOLDL), (-8, -7, 3.2, COOL), (2, -7, 3.8, GOLDL), (11, -7, 3, ROSEL))]; q = oval(0, -2, 31, 6) & (YY >= -3); c.fill(q, MINT[4]); c.fill(q & (YY > 1), MINT[2]); c.fill(q & (YY < -1), SNOWY[4]); root(c, -2, 9, 9)
