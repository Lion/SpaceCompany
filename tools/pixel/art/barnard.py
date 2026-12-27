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

@art('barnard_rHouse', 'barnard', depth=22)
def house(c):
    bwall(c, -36, -14, 54, 23, 3); broof(c, -42, -42, 64, 28, 4, 9)
    c.stones(16, -38, 22, 47, STONEB, 9, 5, 8); c.dim(rect(31, -38, 8, 47), .8, (20, 20, 70)); c.r(16, -38, 1, 47, STONEB[5]); c.r(14, -16, 26, 2, STONEB[5]); c.r(14, -14, 26, 1, STONEB[1]); bspire(c, 27, -38, 28, 22, 2); lancet(c, 24, -33, 6, 13); lancet(c, 24, -9, 6, 12)
    bdoor(c, -9); lancet(c, -29, -8, 6, 11); lancet(c, 4, -8, 6, 11); drift(c, -34, 9, 9, 4); drift(c, 10, 10, 7, 3); drift(c, 37, 9, 6, 3)
@art('barnard_rSmall', 'barnard', depth=20)
def small(c): bwall(c, -29, -13, 57, 22, 13); broof(c, -35, -38, 69, 25, 14, 10); bdoor(c, 0, h=18); [lancet(c, x, -7, 6, 11) for x in (-22, 15)]; c.stones(12, -47, 9, 13, STONEB, 5, 4, 2); snowline(c, 11, 22, -47, 3, 3, False); drift(c, -27, 9, 8, 4); drift(c, 27, 9, 7, 3)
@art('barnard_rTower', 'barnard', depth=16)
def ruined(c):
    """The tower lost its roof long ago; the stair inside is full of snow."""
    c.stones(-24, -4, 26, 13, STONEB, 9, 5, 5); c.r(-24, 7, 26, 2, STONEB[1]); snowline(c, -25, 0, -4, 6)
    m = polygon([(-4, -58), (0, -62), (5, -55), (9, -50), (14, -53), (19, -44), (24, -41), (24, 9), (-4, 9)]); t = C(); t.stones(-4, -64, 28, 73, STONEB, 9, 5, 9); t.a[~m] = 0; c.put(t); c.dim(m & (XX > 16), .8, (20, 20, 70)); c.fill(m & (XX == -4), STONEB[5])
    for x in range(-4, 24):
        col = np.nonzero(m[:, x + 150])[0]
        if len(col): y = col[0] - 190; c.r(x, y - 1, 1, 3, SNOW[4]); c.p(x, y + 2, SNOW[2])
    for y in (-30, -6): c.r(-6, y, 32, 2, STONEB[5]); c.r(-6, y + 2, 32, 1, STONEB[1]); [icicle(c, x, y + 2, 2 + x % 3) for x in range(-3, 24, 6)]
    lancet(c, 6, -47, 7, 14); lancet(c, 7, -23, 6, 12); bdoor(c, 10, w=10, h=14); drift(c, -22, 9, 8, 5); drift(c, 24, 9, 6, 3)
@art('barnard_rWide', 'barnard', depth=22)
def wide(c):
    """A long hall of many windows."""
    bwall(c, -62, -13, 124, 22, 21); broof(c, -68, -36, 136, 23, 24, 10); bdoor(c, 0, w=14, h=18)
    c.poly([(0, -45), (18, -20), (-18, -20)], STONEB[3]); c.poly([(0, -45), (18, -20), (4, -20)], STONEB[2]); c.el(.5, -28, 5, 5, STONEB[5]); g = oval(.5, -28, 4, 4); c.fill(g, ICE[4]); c.line(-3, -28, 4, -28, ICE[1]); c.line(0, -32, 0, -25, ICE[1]); c.glow(g, CY)
    for s in (-1, 1): c.line(0, -46, s * 20, -19, SNOW[4], 3); c.line(0, -44 + 1, s * 19, -17, SNOW[2], 1)
    for x in (-53, -39, -25, 19, 33, 47): lancet(c, x, -7, 6, 11)
    for x in (-32, 30): c.stones(x, -44, 9, 12, STONEB, 5, 4, x + 40); snowline(c, x - 1, x + 10, -44, 3, 3, False)
    drift(c, -60, 9, 9, 5); drift(c, -16, 10, 6, 3); drift(c, 60, 9, 8, 4); drift(c, 28, 10, 7, 3)
@art('barnard_bTemple', 'barnard', depth=26)
def temple(c):
    """The Hall of Echoes: a great rose window between two spires."""
    for j in range(3): x = 47 - j * 4; y = 6 - j * 4; c.r(-x, y, x * 2, 4, STONEB[3]); c.r(-x, y, x * 2, 1, SNOW[4]); c.r(-x, y + 3, x * 2, 1, STONEB[1]); c.r(x - 8, y + 1, 8, 2, STONEB[2])
    c.stones(-22, -52, 44, 50, STONEB, 9, 5, 31); g = polygon([(0, -84), (25, -48), (-25, -48)]); t = C(); t.stones(-26, -86, 52, 40, STONEB, 9, 5, 33); t.a[~g] = 0; c.put(t); c.dim((g | rect(-22, -52, 44, 50)) & (XX > 13), .85, (20, 20, 70))
    for s in (-1, 1): c.line(0, -85, s * 25, -49, SNOW[2], 5); c.line(0, -86, s * 25, -50, SNOW[4], 3)
    c.el(.5, -50, 14, 14, STONEB[1]); c.el(.5, -50, 13, 13, STONEB[5]); w = oval(.5, -50, 11, 11); c.fill(w, ICE[3]); c.fill(oval(.5, -50, 7.5, 7.5), ICE[4])
    for k in range(8): a = k * math.pi / 4 + .39; c.line(.5 + 4 * math.cos(a), -50 + 4 * math.sin(a), .5 + 11 * math.cos(a), -50 + 11 * math.sin(a), ICE[1])
    c.fill(oval(.5, -50, 7.6, 7.6) & ~oval(.5, -50, 6.6, 6.6), ICE[1]); c.el(.5, -50, 3.4, 3.4, ICE[1]); c.el(.5, -50, 2.4, 2.4, ICE[5]); c.glow(w, CY)
    for s in (-1, 1):
        x = -40 if s < 0 else 22; c.stones(x, -58, 18, 56, STONEB, 9, 5, 40 + s); c.r(x, -58, 1, 56, STONEB[5]); c.dim(rect(x + 12, -58, 6, 56), .8, (20, 20, 70)); [(c.r(x - 1, y, 20, 2, STONEB[5]), c.r(x - 1, y + 2, 20, 1, STONEB[1])) for y in (-36, -14)]; lancet(c, x + 6, -53, 6, 13); lancet(c, x + 6, -31, 6, 13); bspire(c, x + 9, -58, 22, 26, 3 + s)
    c.r(-22, -34, 44, 2, STONEB[5]); c.r(-22, -32, 44, 1, STONEB[1]); snowline(c, -21, 21, -34, 7, 2); bdoor(c, 0, -2, 17, 25); [lancet(c, x, -24, 5, 14) for x in (-19, 14)]; c.m(-2, -89, ['  a  ', ' aba ', 'abbba', ' aba ', '  a  '], {'a': ICE[4], 'b': ICE[5]}); drift(c, -44, 9, 7, 4); drift(c, 43, 9, 8, 4); drift(c, 20, -3, 6, 3)
@art('barnard_bAwning', 'barnard', depth=12)
def stall(c):
    """An old market stall, its cloth long since stiff with frost."""
    for x in (-38, 34): c.tube(x, -28, 4, 37, SLATEB)
    c.r(-34, -20, 68, 18, SLATEB[0]); c.dim(rect(-34, -20, 68, 6), .8)
    for i in range(9): shard(c, -28 + i * 7, -1, 4, 7 + i * 3 % 5, (i % 3) - 1)
    c.glow(rect(-32, -14, 64, 13) & (c.a[..., 1] > 200), CY); c.stones(-37, 1, 74, 8, STONEB, 12, 5, 3); c.r(-39, -2, 78, 3, STONEB[4]); snowline(c, -39, -14, -2, 4, 2, False); snowline(c, 14, 39, -2, 8, 3, False); c.r(-39, 1, 78, 1, STONEB[1])
    for x in range(-41, 41):
        s, k = divmod(x + 41, 9); q = [INDIGO, SNOW][s % 2]; hem = [1, 2, 2, 3, 3, 2, 3, 1, 1][k] + (s * 5 % 3); sag = round(abs(x) * .04)
        for y in range(-32 + sag, -21 + sag + hem): c.p(x, y, q[4 if y < -28 + sag else 3 if k < 7 else 2] if s % 2 == 0 else q[3 if y < -26 + sag else 2])
    snowline(c, -42, 42, -31, 12, 3, False); [icicle(c, x, -18, n) for x, n in ((-36, 4), (-22, 3), (-4, 5), (15, 3), (33, 4))]
@art('barnard_bBarrels', 'barnard')
def barrels(c):
    for x, h in ((-17, 13), (-3, 13), (11, 12)): c.tube(x - 5, 5 - h, 11, h, SLATEB, False); [(c.r(x - 5, y, 11, 1, STONEB[5]), c.r(x + 2, y, 4, 1, STONEB[3])) for y in (5 - h + 3, 2)]; drift(c, x + .5, 5 - h, 6, 3)
    icicle(c, -20, -5, 3); icicle(c, 1, -5, 4); icicle(c, 13, -4, 3)
@art('fountain_barnard', 'barnard', depth=10)
def fountain(c):
    """The water stopped in the middle of a leap."""
    R = STONEB; c.el(0, 7, 25, 10, R[1]); c.el(0, 4, 25, 10, R[3]); c.fill(oval(0, 4, 25, 10) & (XX < -5), R[4]); c.el(0, 1, 25, 10, SNOW[4]); c.fill(oval(0, 1, 25, 10) & ~oval(0, 0, 25, 10), SNOW[2]); c.el(0, 1, 21, 8, ICE[1]); c.el(0, 2, 20.5, 7, ICE[3]); c.fill(oval(-6, 1, 9, 3), ICE[4]); [c.line(a, b, d, e, ICE[5]) for a, b, d, e in ((8, 5, 14, 2), (10, 6, 16, 3), (-15, 3, -10, 5))]
    c.tube(-3, -14, 7, 15, R); c.el(.5, -14, 10, 4, R[2]); c.el(.5, -15, 10, 3.4, SNOW[4]); c.el(.5, -15, 7, 2, ICE[3]); shard(c, 0, -14, 5, 13, 0)
    for s in (-1, 1):                                                # frozen arcs, hung with ice
        c.curve([(s * 2, -20), (s * 13, -28), (s * 16, 1)], ICE[3 if s < 0 else 2], 3); c.curve([(s * 2, -21), (s * 13, -29), (s * 16, 0)], ICE[5], 1); [icicle(c, s * x - (s > 0), y, n) for x, y, n in ((8, -20, 5), (11, -17, 7), (13, -11, 5))]
        drift(c, s * 17, 4, 4, 2)
    [icicle(c, x, -11, n) for x, n in ((-7, 5), (-4, 3), (5, 4), (8, 6))]; drift(c, -18, 10, 6, 3); drift(c, 16, 11, 7, 3)
@art('lamp_barnard', 'barnard', depth=4)
def lamp(c): R = STONEB; c.r(-1, -17, 3, 18, R[2]); c.r(-1, -17, 1, 18, R[5]); c.r(-3, 0, 7, 3, R[3]); c.r(-3, 0, 7, 1, SNOW[4]); c.r(-3, -18, 7, 2, R[3]); c.r(-3, -18, 7, 1, R[5]); shard(c, 0, -18, 6, 11); c.r(-3, -21, 1, 3, R[4]); c.r(3, -21, 1, 3, R[2]); c.glow(rect(-3, -29, 7, 11), CY)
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
