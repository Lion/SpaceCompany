"""Barnard's Star: a silent city of blue stone under old snow, its windows still lit."""
from px import *

STONEB = ramp('1c1a48', '2f3272', '4a529e', '6c79c4', '97a6e2', 'ccd8f8')     # what the city is cut from
SLATEB = ramp('15143c', '24265e', '383f86', '5260ac', '7888cc', 'a8b8ea')     # roofs, where the snow has slid off
SNOW   = ramp('3f4c94', '7488c8', 'a8bcea', 'd4e2fa', 'f0f6ff', 'ffffff')
ICE    = ramp('1f4a86', '3478b8', '58a8dc', '8cd4f2', 'c0f0fc', 'f4ffff')
CY = (150, 225, 255)

def snowline(c, x0, x1, y, seed=0, h=3, drip=True):
    """Snow lying on a ledge, rounded at both ends, with icicles under it."""
    r = random.Random(seed); ph = r.random() * 6
    for x in range(x0, x1):
        e = min(x - x0, x1 - 1 - x); t = h + round(math.sin(x * .55 + ph) * .8) - (2 if e == 0 else 1 if e == 1 else 0); b = 1 + (math.sin(x * .8 + ph * 2) > .1)
        c.r(x, y - t, 1, t + b, SNOW[4]); c.p(x, y - t, SNOW[5]); c.p(x, y + b - 1, SNOW[2])
    if drip:
        x = x0 + 2
        while x < x1 - 2: n = r.choice([2, 3, 5]); icicle(c, x, y + 2, n); x += r.choice([4, 5, 7])
def icicle(c, x, y, n): c.r(x, y, 1, n, ICE[4]); c.p(x, y + n - 1, ICE[5]); c.r(x + 1, y, 1, max(1, n - 2), ICE[2])
def lancet(c, x, y, w=5, h=11, frame=True):
    """A tall pointed window, still glowing."""
    m = (XX >= x) & (XX < x + w) & (YY < y + h) & (YY >= y + np.abs(XX - (x + (w - 1) / 2)) * 1.1)
    if frame: o = m | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1); c.fill(o, STONEB[5]); c.fill(o & (XX > x + w / 2), STONEB[4]); c.r(x - 1, y + h, w + 2, 1, STONEB[5]); c.r(x - 1, y + h + 1, w + 2, 1, STONEB[1])
    c.fill(m, ICE[3]); c.fill(m & (YY > y + h * .55), ICE[4]); c.fill(m & (YY - y > h - 3), ICE[5])
    if w >= 5: c.r(x + w // 2, y + 1, 1, h - 1, ICE[1]); c.r(x, y + h // 2, w, 1, ICE[1])
    c.glow(m, CY)
def bdoor(c, x, base=9, w=12, h=20):
    m = lambda k: (np.abs(XX - x + .0) <= w / 2 + k) & (YY < base) & (YY >= base - h - k + np.maximum(0, np.abs(XX - x) - 0) * .95)
    c.fill(m(3), STONEB[1]); c.fill(m(2), STONEB[5]); c.fill(m(2) & (XX > x), STONEB[3]); c.fill(m(0), SLATEB[1]); c.fill(m(0) & (XX % 3 == 0), SLATEB[0]); c.fill(m(0) & (XX == round(x)), SLATEB[0]); c.r(x - 2, base - 9, 1, 2, ICE[4]); c.r(x + 2, base - 9, 1, 2, ICE[4])
    for y in (base - 12, base - 4): c.fill(m(0) & (YY == y), SLATEB[3])
    c.r(round(x - w / 2) - 3, base, w + 7, 2, STONEB[4]); c.r(round(x - w / 2) - 3, base, w + 7, 1, SNOW[4]); c.r(round(x - w / 2) - 3, base + 2, w + 7, 1, STONEB[1])
def bwall(c, x, y, w, h, seed, ends=True):
    c.stones(x, y, w, h, STONEB, 9, 5, seed); c.dim(rect(x + int(w * .8), y, w, h), .86, (20, 20, 70)); c.dim(rect(x, y, w, 4), .72, (20, 20, 70)); c.r(x, y + h - 2, w, 2, STONEB[1])
    if ends:                                                         # buttresses at the corners
        for X in (x - 2, x + w - 3): c.r(X, y + 6, 5, h - 6, STONEB[3]); c.r(X, y + 6, 1, h - 6, STONEB[5]); c.r(X + 4, y + 6, 1, h - 6, STONEB[1]); c.r(X, y + 14, 5, 1, STONEB[1]); c.r(X - 1, y + h - 5, 7, 5, STONEB[3]); c.r(X - 1, y + h - 5, 7, 1, SNOW[4]); c.r(X, y + 5, 5, 1, SNOW[4])
def broof(c, x, y, w, h, seed, inset=7):
    """A steep slate roof with most of its snow; slates show along the eaves."""
    m = polygon([(x + inset, y), (x + w - inset, y), (x + w, y + h), (x, y + h)]); c.tiles(m, SLATEB, 5, 4, seed); r = random.Random(seed); ph = r.random() * 6
    for X in range(x, x + w):
        dep = h * (.50 + .13 * math.sin(X * .20 + ph) + .07 * math.sin(X * .47 + ph * 2)); s = m & (XX == X) & (YY < y + dep); c.fill(s, SNOW[4]); c.fill(m & (XX == X) & (YY >= y + dep) & (YY < y + dep + 1), SNOW[2]); c.fill(s & (YY >= y + dep - 2), SNOW[3])
    top = m & (YY < y + h * .7); c.fill(top & (c.a[..., 0] == SNOW[4][0]) & (XX > x + w * .80 + (YY - y) * .15), SNOW[3])
    snowline(c, x + inset - 2, x + w - inset + 2, y, seed + 5, 3, False); snowline(c, x - 2, x + w + 2, y + h, seed + 1, 3)
def bspire(c, cx, base, w, h, seed=0):
    """A pointed roof with snow caught on its bright side."""
    m = polygon([(cx, base - h), (cx + w / 2, base), (cx - w / 2, base)]); c.tiles(m, SLATEB, 5, 4, seed); c.fill(m & (XX > cx + (YY - base + h) * w / h * .18), SLATEB[2]); c.fill(m & (XX > cx + (YY - base + h) * w / h * .36), SLATEB[1])
    c.fill(m & ((YY < base - h * .55 + np.sin(XX * .8 + seed) * 2)), SNOW[4]); c.fill(m & (YY < base - h * .55) & (XX > cx + 1), SNOW[2]); snowline(c, round(cx - w / 2) - 2, round(cx + w / 2) + 2, base, seed, 3); c.r(cx, base - h - 7, 1, 8, ICE[4]); c.m(cx - 2, base - h - 10, ['  a  ', ' aba ', 'abbba', ' aba ', '  a  '], {'a': ICE[4], 'b': ICE[5]}); c.glow(rect(cx - 2, base - h - 10, 5, 5), CY)
def drift(c, x, y, rx, ry): o = oval(x, y, rx, ry) & (YY < y + 1.5); c.fill(o, SNOW[4]); c.fill(o & (XX > x + rx * .35), SNOW[3]); c.fill(o & (YY >= y), SNOW[2]); c.fill(o & ~oval(x + .6, y + 1, rx, ry) & (XX < x), SNOW[5])
def shard(c, cx, base, w, h, lean=0):
    """One tall crystal: a lit face, a dark face and a bright edge between them."""
    tip = (cx + lean, base - h); c.poly([(cx - w / 2, base), (cx - w / 2 + lean * .6, base - h * .68), tip, (cx + lean * .3, base)], ICE[4]); c.poly([(cx, base), tip, (cx + w / 2 + lean * .6, base - h * .72), (cx + w / 2, base)], ICE[2]); c.line(cx, base - 1, cx + lean * .8, base - h * .8, ICE[5]); c.line(cx - w / 2 + 1, base - 2, cx - w / 2 + 1 + lean * .5, base - h * .5, ICE[5])

@art('tree_barnard', 'barnard', shadow=('oval', 7, 7, 14, 5))
def tree(c):
    """Not a tree so much as the idea of one, in glass."""
    c.tube(-3, -14, 6, 21, STONEB); c.r(-5, 6, 10, 2, STONEB[2]); c.r(-5, 6, 4, 1, STONEB[4])
    for s in (-1, 1): c.curve([(0, -2), (s * 4, -8), (s * 11, -13)], STONEB[2 if s > 0 else 4], 3)
    for x, b, w, h, l in ((-6, -16, 7, 17, -5), (6, -16, 7, 18, 5), (0, -14, 8, 24, 0), (-12, -10, 6, 14, -5), (12, -10, 6, 14, 5), (-8, -9, 6, 10, -2), (8, -9, 6, 10, 3), (0, -8, 7, 12, 0)): shard(c, x, b, w, h, l)
    c.glow(oval(0, -22, 16, 16) & (c.a[..., 1] > 200), CY); drift(c, -7, 8, 5, 2)
@art('wreck', 'barnard', depth=8)
def wreck(c):
    """Somebody else came here once."""
    H = ramp('1a1a3a', '2f3158', '4c507e', '7076a6', '9aa2cc', 'd0d8f4'); c.poly([(8, -8), (22, -19), (25, -17), (17, 0)], H[2]); c.line(9, -9, 22, -19, H[5]); c.poly([(-25, 2), (-22, -9), (-8, -14), (10, -10), (18, 1), (14, 7), (-18, 8)], H[2]); c.poly([(-25, 2), (-22, -9), (-8, -14), (10, -10), (16, -2), (-10, -5)], H[3]); c.poly([(-22, -8), (-8, -13), (6, -10), (-10, -8)], H[4]); c.line(-6, -13, -2, 7, H[1]); c.line(8, -10, 9, 7, H[1])
    c.poly([(9, -2), (18, 1), (13, 7), (8, 6)], H[0]); [c.line(9, y, 14 - (y > 2), y + 1, PURPLE[3]) for y in (0, 3)]; c.el(-15, -5, 5, 4.4, H[1]); g = oval(-15, -5, 4, 3.4); c.fill(g, MAGX[3]); c.fill(g & (YY < -5), MAGX[4]); c.p(-17, -7, WHITE[5]); c.glow(g, (255, 154, 224)); [(c.p(x, y, H[5]), c.p(x, y + 1, H[1])) for x, y in ((-5, -3), (-4, 2), (6, -4), (6, 2))]; c.box(20, 3, 6, 5, H, 2); drift(c, -20, 8, 8, 5); drift(c, 2, -11, 8, 3); drift(c, 5, 8, 10, 4)
MAGX = ramp('4a1a5a', '7a2f8a', 'b84ab8', 'e87fd8', 'ffb0ee', 'ffe4fa')
@art('questMusicBox', 'barnard')
def musicbox(c):
    c.r(-9, -15, 18, 11, PURPLE[4]); c.r(-9, -15, 18, 1, PURPLE[5]); c.r(-7, -13, 14, 9, INDIGO[0]); c.r(-7, -13, 14, 3, INDIGO[1]); [c.p(x, y, GOLD[5]) for x, y in ((-5, -11), (5, -10), (4, -12))]
    c.box(-9, -4, 18, 8, PURPLE, 3); c.r(-9, -4, 18, 1, GOLD[4]); c.r(-9, 2, 18, 2, GOLD[3]); c.r(-9, 3, 18, 1, GOLD[2]); c.m(-1, -1, ['ab', 'bc'], {'a': GOLD[5], 'b': GOLD[4], 'c': GOLD[2]}); c.r(9, -1, 2, 1, GOLD[4]); c.r(10, -3, 1, 2, GOLD[5])
    c.m(-3, -13, ['   k   ', ' a s a ', '  apa  ', '   p   ', '  ppq  ', ' ppppq ', '   s   ', '   s   ', ' ggggg '], {'a': SKIN[0][4], 's': SKIN[0][4], 'k': WOOD[3], 'p': WHITE[5], 'q': WHITE[3], 'g': GOLD[4]})
