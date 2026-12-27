"""Ooli, the city under the red sun: houses grown from mushrooms, shells and coral."""
from px import *

BONE  = ramp('5c3358', '8d5a78', 'c08c96', 'e6bda8', 'f8e0c8', 'fff8e8')       # what the Ooli build with
CORAL = ramp('5a1f48', '96345c', 'd0566a', 'f28478', 'ffb694', 'ffe6c4')
MAG   = ramp('3f1448', '701f5e', 'a83478', 'd8589a', 'f594bc', 'ffd6e0')
LILAC = ramp('36205a', '573a8a', '8059b4', 'a984d6', 'd0b4ee', 'f4e4ff')
MOSS  = ramp('163a50', '1f5f64', '2f927e', '56c09a', '98e4b4', 'dcfcd0')
AQUA  = ramp('173f5c', '1f6c84', '32a4a4', '66d8c0', 'a8f6dc', 'eefff4')
AQ = (130, 245, 215)

def cap(c, x, y, rx, ry, R, seed=1, n=9, gills=True, spot=BONE, low=.24):
    """A mushroom cap with its brim at y: gills underneath, spots that flatten towards the edge."""
    if gills:
        c.el(x, y + ry * low * .55, rx - 2, ry * low + 1, R[0])
        for i in range(-6, 7): c.line(x + i * rx * .055, y - 1, x + i * rx * .135, y + ry * low * (1.25 - abs(i) * .1), R[1])
    t = C(); t.ball(x, y, rx, ry, R); keep = (YY < y) | oval(x, y, rx, ry * low); t.a[~keep] = 0; c.put(t)
    rim = keep & oval(x, y, rx, ry) & ~np.roll(keep & oval(x, y, rx, ry), -1, 0) & (YY >= y - 1); c.fill(rim, R[1]); c.fill(np.roll(rim, -1, 0) & (XX < x + rx * .3), R[3])
    r = random.Random(seed); done = []; tries = 0
    while len(done) < n and tries < 400:
        tries += 1; u, v = r.uniform(-.84, .84), r.uniform(-.86, .06); d = math.hypot(u, v)
        if d > .88 or any(math.hypot((u - a) * 1.2, v - b) < .33 for a, b, _ in done): continue
        s = r.choice([.8, 1, 1.35]); done.append((u, v, s)); w = max(1.2, 3.4 * s * math.sqrt(1 - u * u) * rx / 32); h = max(1.1, 2.9 * s * math.sqrt(max(.12, 1 - d * d)) * rx / 32); X, Y = round(x + u * rx), round(y + v * ry)
        c.el(X, Y, w, h, spot[4 if u < .45 else 3]); c.fill(oval(X, Y, w, h) & ~oval(X - .8, Y - .9, w, h), spot[3 if u < .45 else 2]); c.p(X - 1, Y - round(h * .5), spot[5]) if u < .4 else None

def stem(c, x, top, base, w0, w1, R=BONE):
    """A plump trunk to live in, swelling towards the ground."""
    for y in range(top, base):
        t = (y - top) / max(1, base - top); h = w0 + (w1 - w0) * math.sin(min(1, t * 1.15) * 1.571) - (2 if y == base - 1 else 1 if y == base - 2 else 0)
        for X in range(round(x - h), round(x + h)): u = (X + .5 - x) / h; c.p(X, y, R[2 if u < -.94 else 5 if -.80 < u < -.66 else 4 if u < .30 else 3 if u < .70 else 2])
    c.dim(rect(x - 60, top - 2, 120, 5), .72, (110, 40, 100))
def eye(c, x, y, r=5, iris=AQUA, frame=BONE):
    """The Ooli like a window to look back at you."""
    c.el(x, y, r + 1.4, r + 1.4, frame[2]); c.el(x - .4, y - .5, r + .9, r + .9, frame[5]); g = oval(x, y, r - .2, r - .2); c.fill(g, WHITE[4]); c.fill(g & (YY < y - r * .45), WHITE[3]); c.el(x, y + .4, r * .62, r * .62, iris[3]); c.el(x, y + .8, r * .28, r * .28, INK); c.p(x - max(1, r * .4), y - max(1, r * .35), WHITE[5]); c.glow(g, GLOW['win'])
def odoor(c, x, base=8, w=11, h=16, R=MAG, step=True):
    m = (rect(x - w // 2, base - h, w, h)) & (oval(x, base - h + w / 2, w / 2, w / 2) | (YY >= base - h + w // 2)); o = np.zeros_like(m)
    for dx, dy in ((-2, 0), (2, 0), (0, -2), (-1, -1), (1, -1), (-1, 0), (1, 0), (0, -1)): o |= np.roll(np.roll(m, dy, 0), dx, 1)
    c.fill(o & (YY < base), BONE[5]); c.fill(o & (YY < base) & (XX > x), BONE[3]); c.fill(m, R[3]); c.fill(m & (XX > x + w * .2), R[2]); c.fill(m & (YY == base - h), R[4]); c.fill(m & (XX == x - w // 2), R[1])
    g = oval(x, base - h + 6, 2.4, 2.4); c.fill(oval(x, base - h + 6, 3.3, 3.3), R[1]); c.fill(g, GOLD[4]); c.p(x - 1, base - h + 5, GOLD[5]); c.glow(g); c.r(x + w // 2 - 2, base - 5, 1, 2, GOLD[4])
    if step: c.r(x - w // 2 - 3, base, w + 6, 2, CORAL[4]); c.r(x - w // 2 - 3, base, w + 6, 1, CORAL[5]); c.r(x - w // 2 - 3, base + 2, w + 6, 1, CORAL[2])
def moss(c, x, y, r=5, R=MOSS, dots=True):
    c.ball(x, y, r, r * .85, R, False)
    for a, b in ((-.5, .1), (.2, -.45), (.35, .4)): c.m(round(x + a * r), round(y + b * r), ['ab', 'b '], {'a': R[5], 'b': R[4]})
def sprig(c, x, y, R=CORAL, s=1, flip=1):
    """A little branching coral."""
    for a, b, k in ((0, -9, 3), (-4, -7, 2), (4, -6, 2), (-6, -3, 1), (6, -3, 1)): c.line(x, y, round(x + a * s * flip), round(y + b * s), R[3 if k > 1 else 2], 2 if k > 1 else 1); c.p(round(x + a * s * flip), round(y + b * s) - 1, R[5])
def bud(c, x, y, R=AQUA, col=AQ): c.r(x, y, 2, 2, R[4]); c.p(x, y, R[5]); c.p(x + 1, y + 1, R[3]); c.glowr(x, y, 2, 2, col)
def vane(c, x, y, R=AQUA): c.r(x, y, 2, 6, BONE[3]); c.r(x, y, 1, 6, BONE[5]); c.ball(x + 1, y - 2, 3, 3, R, False); c.p(x, y - 4, R[5]); c.glow(oval(x + 1, y - 2, 2.4, 2.4), AQ)
def oawn(c, x, y, w, R):
    for i in range(w):
        q = R if (i // 5) % 2 == 0 else BONE; k = i % 5
        for j in range(8 + (0 if k in (0, 4) else 2 if k == 2 else 1)): c.p(x + i, y + j, q[5 if j == 0 else 4 if j < 4 else 3] if k < 4 else q[3 if j < 5 else 2])
def board(c, x, y, pic, key, w=15, h=11):
    c.el(x, y, w / 2 + 1, h / 2 + 1, LILAC[1]); c.el(x, y, w / 2, h / 2, LILAC[2]); c.el(x - .5, y - .7, w / 2 - 1, h / 2 - 1, LILAC[0]); c.m(x - len(pic[0]) // 2, y - len(pic) // 2, pic, key)

def shroom(name, R, bodyR=BONE, dc=MAG, iris=AQUA, seed=1, dx=-6, sideR=MOSS, twin=None, extra=None, rx=31, ry=36, brim=-15):
    @art(name, 'ooli', depth=14)
    def f(c):
        stem(c, 0, brim, 8, 21, 25, bodyR)
        if twin: stem(c, 23, -8, 8, 8, 9, bodyR); cap(c, 23, -9, 12, 14, twin, seed + 3, 4); eye(c, 24, -1, 3, iris)
        cap(c, 0, brim, rx, ry, R, seed); odoor(c, dx, R=dc)
        if extra: extra(c)
        else: eye(c, 11, -3, 5, iris)
        moss(c, -25, 6, 5, sideR); moss(c, -20, 8, 3, MAG); moss(c, 25 if not twin else 14, 7, 4, MAG if sideR is MOSS else MOSS); vane(c, 3, brim - ry - 5)
    return f
shroom('o_houseA', CORAL, seed=3); shroom('o_houseA2', LILAC, dc=TEAL, iris=CORAL, seed=8, sideR=MAG); shroom('o_houseA3', AQUA, seed=14, iris=GOLD)
STARP = ['   a   ', '   a   ', 'aaaaaaa', ' aabaa ', '  aba  ', ' aa aa ', ' a   a ']
shroom('o_bakery', MOSS, seed=21, extra=lambda c: (c.r(4, -5, 18, 9, LILAC[1]), c.r(5, -4, 16, 7, BLUE[2]), c.glowr(5, -4, 16, 7), [c.m(x, 0, [' ab ', 'abbc', 'bccd'], {'a': MOSS[5], 'b': MOSS[4], 'c': MOSS[3], 'd': MOSS[2]}) for x in (6, 11, 16)], c.r(3, 4, 20, 2, BONE[5]), c.r(3, 6, 20, 1, BONE[2]), oawn(c, 2, -14, 24, MOSS), board(c, -7, -19, [' aaaaa ', 'abababb', 'abbbbbc', ' ccccc '], {'a': GOLD[5], 'b': GOLD[3], 'c': GOLD[2]})))
shroom('o_tea', MAG, seed=27, dc=TEAL, extra=lambda c: (eye(c, 12, 0, 4, AQUA), oawn(c, 2, -14, 24, MAG), board(c, -7, -19, ['  a a    ', ' bbbbbb  ', ' bcccbbb ', ' bccccb b', ' dccccbb ', '  dddd   '], {'a': AQUA[5], 'b': AQUA[5], 'c': AQUA[4], 'd': AQUA[2]}, 17, 13), c.glow(oval(-7, -18, 5, 3), AQ)))
shroom('o_emporium', LILAC, seed=33, rx=33, ry=38, dc=ORANGE, extra=lambda c: (c.r(4, -5, 18, 9, LILAC[1]), c.r(5, -4, 16, 7, BLUE[2]), c.glowr(5, -4, 16, 7), c.m(6, -2, ['  a    d  ff ', ' aba  ded fgf', ' bbc  eee fgg', ' bcc   e  ggg'], {'a': AQUA[5], 'b': AQUA[4], 'c': AQUA[2], 'd': GOLD[5], 'e': GOLD[3], 'f': MAG[4], 'g': MAG[3]}), c.r(3, 4, 20, 2, BONE[5]), c.r(3, 6, 20, 1, BONE[2]), oawn(c, 2, -14, 24, GOLD), board(c, -7, -19, STARP, {'a': GOLD[4], 'b': GOLD[5]}, 16, 12)))
shroom('o_customs', TEAL, seed=39, rx=32, extra=lambda c: (eye(c, 11, -3, 5, CORAL), board(c, -6, -20, ['  aaaaa  ', ' abbbbba ', 'abbcdcbba', 'abbcccbba', ' abbbbba ', '  aaaaa  '], {'a': WHITE[5], 'b': MAG[3], 'c': WHITE[5], 'd': INK}, 18, 12)))

def shelled(name, R, trim_, dc, iris, seed):
    """A snail's shell for a roof, its spiral picked out in light and shade."""
    @art(name, 'ooli', depth=14)
    def f(c):
        stem(c, -2, -14, 8, 21, 24); t = C(); t.ball(0, -21, 28, 27, R); c.dim(rect(-40, -14, 80, 5), .7, (110, 40, 100)); t.a[(YY > -10) | (YY > -13) & (np.abs(XX) > 22)] = 0; c.put(t)
        cx, cy = 4, -24; dx, dy = XX + .5 - cx, (YY + .5 - cy) * 1.06; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); body = oval(0, -21, 28, 27) & (YY <= -11)
        turn = np.log(np.maximum(d, .5) / 2.6) / .30 - a; ph = np.mod(turn, 2 * np.pi)
        c.fill(body & (ph < .62) & (d > 3), R[1]); c.fill(body & (ph >= .62) & (ph < 1.15) & (d > 4), R[4]); c.fill(body & (ph > 5.5) & (d > 5) & (dx + dy > 0), R[2])
        rib = np.mod(a * 9 / np.pi + np.floor(turn / (2 * np.pi)) * .5, 1) < .16; c.fill(body & rib & (ph > 1.6) & (ph < 5.2) & (d > 9), trim_[4]); c.ball(cx, cy, 3.4, 3.4, trim_, False)
        c.r(-24, -11, 47, 2, BONE[5]); c.r(-24, -9, 47, 1, BONE[2]); odoor(c, -7, R=dc); eye(c, 10, -1, 4.6, iris); moss(c, -25, 5, 5, MAG); moss(c, 23, 6, 5); moss(c, 28, 8, 3, CORAL)
    return f
shelled('o_houseC', CORAL, GOLD, TEAL, AQUA, 2); shelled('o_houseC2', LILAC, CORAL, ORANGE, GOLD, 4)
def stacked(name, Rs, dc, iris, seed):
    """Three caps, one on top of the other, like a fungus on a log."""
    @art(name, 'ooli', depth=14)
    def f(c):
        stem(c, 0, -13, 8, 19, 23); stem(c, 1, -32, -22, 11, 13); cap(c, 0, -15, 30, 18, Rs[0], seed, 7); 
        stem(c, 1, -38, -28, 11, 12); eye(c, 1, -30, 3, iris); cap(c, 1, -38, 19, 16, Rs[1], seed + 2, 5)
        odoor(c, -6, R=dc); eye(c, 10, -2, 4.6, iris); moss(c, -24, 6, 5); moss(c, 24, 7, 4, CORAL); sprig(c, -29, 9, CORAL, .8); vane(c, 0, -59)
    return f
stacked('o_houseB', (GOLD, CORAL), PURPLE, AQUA, 5); stacked('o_houseB2', (AQUA, MAG), CORAL, GOLD, 11)
@art('o_inn', 'ooli', depth=14)
def inn(c):
    stem(c, -1, -15, 8, 22, 25); stem(c, 24, -6, 8, 9, 10); cap(c, 24, -7, 13, 16, GOLD, 4, 4); eye(c, 25, 1, 3, CORAL); cap(c, -1, -16, 29, 34, CORAL, 17, 8); odoor(c, -8, R=INDIGO); eye(c, 8, -2, 4.4, AQUA)
    board(c, -8, -20, [' aa   ', 'aa  b ', 'aa    ', 'aaa  a', ' aaaa '], {'a': GOLD[5], 'b': WHITE[5]}, 16, 12); [eye(c, x, y, 2.6, INDIGO) for x, y in ((-15, -34), (3, -38))]; moss(c, -26, 6, 5); moss(c, 12, 8, 3, MAG); [bud(c, x, -8 + (x % 3), CORAL, (255, 150, 120)) for x in (-24, -17, 0, 15)]; vane(c, -2, -55, GOLD)

def tower(name, R, trim_, dc, iris, seed, kind):
    @art(name, 'ooli', depth=12)
    def f(c):
        if kind == 'cap':
            stem(c, 0, -36, 8, 14, 20); 
            for y in (-24, -9): c.fill((YY >= y + np.round((XX / 9.) ** 2 * -.3)) & (YY < y + 2 + np.round((XX / 9.) ** 2 * -.3)) & (c.a[..., 3] > 0), trim_[3])
            eye(c, -7, -17, 3.4, iris); eye(c, 7, -28, 3.4, iris); cap(c, 0, -37, 28, 27, R, seed, 8); vane(c, 0, -69)
        else:                                                        # a whelk, wound up to a point
            rows = ((-6, 22, 13), (-19, 19, 12), (-31, 15, 11), (-42, 11, 10), (-52, 7, 8), (-60, 4, 6))
            stem(c, 0, -10, 8, 18, 21)
            for y, w, h in rows: c.ball(0, y - h * .35, w, h, R, False); c.fill(oval(0, y - h * .35, w, h) & ~oval(0, y - h * .35 - 2, w, h), R[1]); [c.line(x, y - h * .9, x + 2, y + h * .2, trim_[4]) for x in range(-int(w) + 5, int(w * .7), 7)]
            c.dim(rect(-30, 1, 60, 3), .75, (110, 40, 100)); eye(c, 5, -20, 3.6, iris); eye(c, -4, -44, 2.8, iris); c.r(0, -72, 1, 8, GOLD[3]); bud(c, 0, -74)
        odoor(c, 0, R=dc); moss(c, -20, 7, 4, MAG); moss(c, 21, 6, 5); sprig(c, 26, 8, CORAL, .7)
    return f
tower('o_towerA', CORAL, CORAL, PURPLE, AQUA, 6, 'cap'); tower('o_towerA2', LILAC, LILAC, TEAL, CORAL, 12, 'cap'); tower('o_towerB', AQUA, BONE, MAG, GOLD, 3, 'whelk'); tower('o_towerB2', GOLD, BONE, TEAL, AQUA, 5, 'whelk')
@art('o_archive', 'ooli', depth=14)
def archive(c):
    stem(c, 0, -52, 8, 21, 28)
    for y in (-41, -26, -11):                                         # shelves of scrolls behind long windows
        for x in (-13, 0, 13) if y != -11 else (-16, 16):
            c.el(x, y, 5.4, 6.4, BONE[2]); c.el(x - .4, y - .4, 5, 6, BONE[5]); g = oval(x, y, 3.8, 5); c.fill(g, LILAC[1]); c.fill(g & (XX % 2 == 0) & (YY > y - 2), GOLD[3]); c.fill(g & (YY == y + 1), CORAL[3]); c.glow(g)
        c.fill((YY == y + 8) & (np.abs(XX) < 28) & (c.a[..., 3] > 0), CORAL[3]); c.fill((YY == y + 9) & (np.abs(XX) < 28) & (c.a[..., 3] > 0), CORAL[1])
    cap(c, 0, -53, 31, 23, INDIGO, 9, 8, spot=GOLD); odoor(c, 0, w=13, h=19, R=INDIGO); moss(c, -28, 6, 5); moss(c, 28, 7, 4, MAG); c.r(0, -83, 1, 7, GOLD[3]); c.m(-3, -88, ['  a  ', ' aba ', 'abbba', ' aba ', '  a  '], {'a': GOLD[4], 'b': GOLD[5]})
@art('o_startower', 'ooli', depth=12)
def startower(c):
    stem(c, 0, -38, 8, 16, 21, LILAC[:2] + BONE[2:]); [c.fill((YY >= y) & (YY < y + 2) & (np.abs(XX) < 21) & (c.a[..., 3] > 0), LILAC[2]) for y in (-24, -10)]; eye(c, -7, -17, 3.6, CORAL); eye(c, 8, -30, 3.2, GOLD)
    c.el(0, -38, 24, 5, BONE[2]); c.el(0, -39, 24, 4.6, BONE[4]); c.fill(oval(0, -39, 24, 4.6) & ~oval(0, -38.4, 22, 4.2), BONE[5]); c.dome(0, -39, 20, 24, INDIGO); c.poly([(1, -63), (7, -61), (12, -40), (4, -40)], INDIGO[0]); c.line(7, -47, 18, -64, GOLD[2], 6); c.line(5, -48, 16, -65, GOLD[4], 2); c.line(16, -61, 19, -66, LILAC[1], 7); c.el(20, -66, 2.4, 2.6, AQUA[4])
    for x, y in ((-12, -48), (-6, -56), (-14, -42), (-3, -47)): c.m(x, y, [' a ', 'aba', ' a '] if x != -14 else ['a'], {'a': GOLD[4], 'b': GOLD[5]}); 
    c.glow(oval(9, -44, 3, 3)); odoor(c, 0, R=TEAL); moss(c, -20, 7, 4); moss(c, 21, 6, 5, MAG)
def urchin(name, R, rib, w, dc, iris, seed):
    """A little home in an urchin shell: ribs, rows of beads, an eye either side of the door."""
    @art(name, 'ooli', depth=12)
    def f(c):
        h = w * 1.42; t = C(); t.ball(0, 0, w, h, R); t.a[YY >= 8] = 0; c.put(t); body = oval(0, 0, w, h) & (YY < 8)
        for k in (.18, .5, .8): o = oval(0, 0, w * k, h) & (YY < 6); e = o & ~oval(0, 0, w * k - 1.2, h - .6); c.fill(e, rib[2]); c.fill(np.roll(e, -1, 1) & (XX < 0) & body & ~e, rib[4])
        for k in (.34, .66):
            for y in range(int(-h * .84), -4, 6):
                q = math.sqrt(max(0, 1 - (y / h) ** 2)) * w * k
                for s in (-1, 1): X = round(s * q); c.p(X, y, BONE[5]); c.p(X + 1, y, BONE[4] if s < 0 else BONE[3]) if k < .8 else None
        c.fill(body & (YY >= 5), R[1]); odoor(c, 0, w=10, h=14, R=dc); eye(c, -w * .62, -3, 3.4, iris); eye(c, w * .62, -3, 3.4, iris); c.ball(.5, -h, 3.4, 3, BONE, False); bud(c, 0, -h - 5); moss(c, -w + 1, 6, 3.4, MAG); moss(c, w - 1, 7, 3)
    return f
urchin('o_domeA', PINK, MAG, 20, PURPLE, AQUA, 1); urchin('o_domeA2', MOSS, TEAL, 20, CORAL, GOLD, 2); urchin('o_domeA3', GOLD, ORANGE, 20, TEAL, AQUA, 3); urchin('o_domeB', AQUA, TEAL, 23, MAG, CORAL, 4); urchin('o_domeC', ORANGE, CORAL, 24, TEAL, AQUA, 5)

@art('o_eye', 'ooli', depth=22)
def great_eye(c):
    """The Eye: it watches the red sun, kindly."""
    for j, (w, h) in enumerate(((47, 11), (42, 10), (37, 9))): y = 1 - j * 4; c.el(0, y + 2, w, h, BONE[1]); c.el(0, y, w, h, BONE[3 + (j > 0)]); c.fill(oval(0, y, w, h) & (XX < -w * .2) & ~oval(1, y + 1.5, w, h), BONE[5])
    c.r(-33, -34, 66, 30, BONE[2]); c.r(-33, -34, 66, 8, BONE[1]); c.fill(oval(0, -5, 33, 8) & (YY > -6), BONE[2])
    for x in (-35, -26, -17, 11, 20, 29):                              # coral pillars, arched together
        dy = round((1 - (x + 3) ** 2 / 1200) * 6); c.tube(x, -32, 6, 27 + dy, CORAL); c.r(x - 1, -5 + dy, 8, 3, CORAL[4]); c.r(x - 1, -3 + dy, 8, 1, CORAL[1]); c.el(x + 3, -32, 5, 4, CORAL[3]); c.el(x + 2, -33, 3, 2, CORAL[5])
    for x in (-19, 18): 
        g = rect(x - 1, -22, 3, 10); c.fill(g, AQUA[4]); c.glow(g, AQ)
    c.el(0, -32, 43, 11, MAG[1]); c.el(0, -34, 43, 10, MAG[3]); c.fill(oval(0, -34, 43, 10) & (XX < 0) & ~oval(1, -32.5, 42, 10), MAG[5]); c.el(0, -36, 38, 8, MAG[1])
    t = C(); t.ball(0, -46, 36, 34, WHITE); t.a[(YY > -40) & ~oval(0, -36, 36, 9)] = 0; c.put(t)
    for a, b, e, f in ((-31, -42, -22, -45), (-28, -34, -21, -38), (-22, -45, -18, -50), (31, -44, 23, -47), (27, -33, 22, -38), (23, -47, 19, -43)): c.line(a, b, e, f, PINK[3])
    c.el(0, -46, 20, 20, MAG[2]); c.el(-1, -47, 18.6, 18.6, MAG[4]); c.el(0, -46, 17, 17, TEAL[2]); i = oval(0, -46, 16, 16); a = np.arctan2(YY + 46.5, XX + .5); c.fill(i, AQUA[3]); c.fill(i & (np.mod(a * 14 / np.pi, 1) < .28), AQUA[4]); c.fill(i & ~oval(-2, -48, 16, 16), AQUA[2]); c.fill(oval(0, -46, 10, 10), AQUA[5]); c.el(0, -46, 8.6, 8.6, INK); c.el(1, -45, 6, 6, (24, 14, 40)); c.el(-6, -53, 4.4, 4, WHITE[5]); c.el(6, -40, 2, 1.6, AQUA[4]); c.glow(i & ~oval(0, -46, 8.6, 8.6), AQ)
    for s in (-1, 1): c.curve([(s * 17, -73), (s * 26, -88), (s * 36, -84)], BONE[2], 3); c.curve([(s * 17, -74), (s * 26, -89), (s * 36, -85)], BONE[5], 1); c.ball(s * 37, -84, 5, 5, GOLD); c.glow(oval(s * 37, -84, 4.4, 4.4))
    odoor(c, 0, 4, 17, 23, MAG, False); 
    for j in range(3): c.r(-12 - j * 2, 4 + j * 3, 24 + j * 4, 2, CORAL[5]); c.r(-12 - j * 2, 6 + j * 3, 24 + j * 4, 1, CORAL[2])
    moss(c, -42, 6, 5); moss(c, 42, 6, 5, MAG); [bud(c, x, y) for x, y in ((-46, 1), (-33, 9), (32, 9), (45, 0))]
@art('o_hangar', 'ooli', depth=20)
def hangar(c):
    """The empty shell of something very large and long gone."""
    for i in range(6):
        y = -14 + i * 1.6; R = LILAC; o = oval(0, 8, 28 - i * .3, 50 - i * 3.6) & (YY < 9); c.fill(o, R[3 - (i % 2)]); e = o & ~oval(1.4, 9.8, 28 - i * .3, 50 - i * 3.6); c.fill(e, R[5 if i % 2 == 0 else 4]); c.fill(o & (XX > 15), R[2 - (i % 2)]); c.fill(o & (XX > 23), R[1])
    m = oval(0, 9, 21, 27) & (YY < 9); c.fill(oval(0, 9, 23, 29) & (YY < 9), BONE[2]); c.fill(oval(-1, 8, 22, 28.6) & (YY < 9), BONE[5]); c.fill(m, INDIGO[0]); c.fill(m & (YY > 1), LILAC[0]); c.fill(m & (YY < -10) & (XX % 7 < 1), LILAC[1])
    for x, R, h in ((-9, CORAL, 19), (8, AQUA, 17)): c.ball(x, 1, 4.4, h * .55, R); c.poly([(x - 7, 9), (x - 3, 1), (x - 2, 8)], R[2]); c.poly([(x + 7, 9), (x + 3, 1), (x + 2, 8)], R[1]); c.el(x, -2, 2, 2, BLUE[4]); c.p(x - 1, -3, WHITE[5])
    c.box(12, 3, 8, 6, WOOD, 2); c.ball(-17, 5, 3, 3, GOLD, False); [bud(c, x, y) for x, y in ((-1, -20), (-14, -12), (13, -12))]; [c.m(x, y, ['ab', 'b '], {'a': LILAC[5], 'b': LILAC[4]}) for x, y in ((-19, -18), (-10, -30), (4, -32))]
@art('o_ruins', 'ooli', depth=14)
def ruins(c):
    R = ramp('4a2456', '74406f', 'a0688e', 'c890a4', 'e6b8b8', 'fae0d4')
    def pillar(x, h, y=8, w=10):
        c.tube(x, y - h, w, h, R); c.r(x - 2, y - 3, w + 4, 4, R[3]); c.r(x - 2, y - 3, w + 4, 1, R[5]); c.r(x - 2, y, w + 4, 1, R[1]); [c.r(x, k, w, 1, R[1]) for k in range(y - h + 8, y - 5, 11)]
        for i in range(w): c.r(x + i, y - h - (i * 5 % 4), 1, 4, R[4 if i < w * .6 else 2])
    c.stones(-50, -2, 40, 9, R, 10, 5, 3); c.stones(10, 0, 40, 7, R, 10, 5, 5); pillar(-58, 42); pillar(-36, 56); c.poly([(-61, -40), (-24, -54), (-22, -46), (-59, -32)], R[3]); c.line(-61, -41, -24, -55, R[5], 2); c.line(-59, -33, -22, -47, R[1], 1); pillar(4, 58, 4, 11); pillar(50, 47, 6); pillar(28, 26, 10); pillar(-14, 21, 10)
    c.pipe(-6, 4, 28, 8, R); c.el(-6, 8, 2.6, 4, R[4]); c.el(-6, 8, 1.4, 2.4, R[2])                      # one that fell
    c.ball(37, 3, 11, 9, BONE); eye(c, 35, 4, 4, AQUA); c.m(44, -4, ['a  ', ' a ', ' aa', '  a'], {'a': BONE[1]})
    for x, y, r, Q in ((-62, 8, 5, MOSS), (-44, 9, 6, MOSS), (-27, 9, 4, MAG), (20, 10, 5, MOSS), (46, 10, 6, MAG), (61, 8, 4, MOSS), (-30, -52, 4, MOSS), (9, -55, 4, MAG), (55, -42, 3.6, MOSS), (32, -17, 4, MOSS)): moss(c, x, y, r, Q)
    sprig(c, -52, 10, CORAL); sprig(c, 56, 11, CORAL, 1.1, -1); sprig(c, -20, 11, MAG, .8)
    for x, y in ((-53, -18), (-31, -28), (9, -24), (55, -20)): c.m(x - 2, y - 3, [' aaa ', 'a   a', 'a b a', 'a   a', ' aaa '], {'a': AQUA[4], 'b': AQUA[5]}); c.glow(rect(x - 2, y - 3, 5, 5) & (c.a[..., 0] < 200) & (c.a[..., 1] > 200), AQ)
@art('statue', 'ooli')
def statue(c):
    R = BONE; c.box(-10, 0, 20, 8, R, 4); c.box(-7, -6, 14, 5, R, 2); c.tube(-4, -17, 9, 11, R); [(c.curve([(s * 4, -14), (s * 9, -17), (s * 9, -25)], R[2 if s > 0 else 3], 3), c.p(s * 9 - (s < 0), -27, R[5])) for s in (-1, 1)]; c.ball(.5, -21, 6, 6, R); eye(c, .5, -21, 3, AQUA, BONE); moss(c, -9, 6, 3); c.r(-4, 3, 9, 1, R[1])
@art('oldStone', 'ooli')
def oldstone(c):
    R = ramp('4a2456', '74406f', 'a0688e', 'c890a4', 'e6b8b8', 'fae0d4'); c.ball(1, -4, 10, 12, R); c.dim(rect(-12, 2, 26, 6), .85, (90, 40, 90)); [c.el(x, y, r, r, k) for x, y, r, k in ((-3, -6, 3.2, MAG[1]), (-3, -6, 2.4, CORAL[3]), (6, -3, 1.8, MAG[1]), (6, -3, 1.2, GOLD[4]))]; c.line(0, -5, 4, -4, MAG[1]); c.p(-4, -7, GOLD[5]); c.glow(oval(-3, -6, 2.4, 2.4) | oval(6, -3, 1.2, 1.2), (255, 150, 110)); moss(c, -8, 4, 4)
@art('edgeSign', 'ooli', depth=4)
def edgesign(c): c.r(-1, -3, 3, 9, LILAC[2]); c.r(-1, -3, 1, 9, LILAC[4]); c.r(-9, -13, 18, 11, BONE[4]); c.r(-9, -13, 18, 1, BONE[5]); c.r(-9, -3, 18, 1, BONE[2]); c.r(8, -12, 1, 9, BONE[3]); c.m(-7, -11, ['aa    bbbb', '  a       ', ' a    bbb ', '          ', ' a     bbbb'], {'a': MAG[3], 'b': LILAC[2]})
def tree(R, stem_, wish=False):
    def f(c):
        for a, e in ((-10, -2), (10, 2)): c.curve([(0, 5), (e, -5), (a, -16)], stem_[2 if a > 0 else 3], 3)
        c.tube(-3, -16, 6, 22, stem_); c.r(-5, 5, 10, 3, stem_[2]); c.r(-5, 5, 5, 2, stem_[3]); c.r(-5, 5, 3, 1, stem_[4])
        for x, y, r in ((0, -17, 7), (-10, -17, 7), (10, -18, 7), (-6, -26, 7), (6, -28, 7.6), (0, -22, 6)):   # knobbly coral heads
            c.ball(x, y, r, r * .92, R, False)
            for u, v in ((-.5, -.35), (.05, -.6), (-.1, 0), (.45, -.1), (-.55, .3), (.15, .5)): c.m(round(x + u * r), round(y + v * r), ['ab', 'b '], {'a': R[5], 'b': R[4]})
        if wish:
            for x, y, Q in ((-14, -9, GOLD), (-7, -10, AQUA), (1, -9, GOLD), (9, -10, MAG), (15, -11, AQUA)): c.r(x, y, 1, 4, BONE[4]); c.r(x - 1, y + 4, 3, 5, Q[4]); c.p(x - 1, y + 4, Q[5]); c.r(x - 1, y + 8, 3, 1, Q[2]); c.glowr(x - 1, y + 4, 3, 5, Q[4])
        else: [bud(c, x, y, PINK, (255, 170, 200)) for x, y in ((-9, -20), (4, -30), (10, -16), (-2, -14))]
    return f
art('tree_ooli', 'ooli', shadow=('oval', 7, 7, 14, 5))(tree(MAG, LILAC)); art('wishTree', 'ooli', shadow=('oval', 7, 7, 14, 5))(tree(LILAC, INDIGO, True))
@art('orb', 'ooli', depth=4)
def orb(c):
    t = C(); orb_(t); c.put(t, 0, -4); c.glow(oval(.5, -25, 4.2, 4.2), AQ)
def orb_(c): R = LILAC; c.r(-1, -16, 3, 22, R[2]); c.r(-1, -16, 1, 22, R[4]); c.r(-3, 4, 7, 3, R[2]); c.r(-3, 4, 7, 1, R[4]); c.r(-2, -17, 5, 2, R[3]); c.ball(.5, -21, 4.6, 4.6, AQUA); c.r(-1, -23, 2, 2, AQUA[5]); [c.curve([(s * 2 + (s > 0), -17), (s * 6, -20), (s * 4, -25)], R[3]) for s in (-1, 1)]
@art('pods', 'ooli')
def pods(c):
    for x, h, Q in ((0, 15, ORANGE), (-7, 11, CORAL), (8, 11, MAG), (-3, 6, GOLD), (4, 5, CORAL)): c.curve([(x * .5, 6), (x * .6, 0), (x, -h + 4)], MOSS[2]); c.ball(x + .5, -h + 2, 3, 4, Q, False); c.p(x - 1, -h, Q[5]); c.r(x, -h - 3, 1, 1, GOLD[5]); c.glow(oval(x + .5, -h + 2, 2.4, 3.4), Q[4])
    c.m(-8, 3, ['a      a  a ', 'ba  a ab ab ', ' bab bb bb  '], {'a': MOSS[4], 'b': MOSS[2]})
@art('fernO', 'ooli')
def fern(c):
    for x, y, a in ((8, -8, 3), (-8, -8, -3), (0, -10, 0), (10, -1, 7), (-10, -1, -7)): c.curve([(0, 4), (a, y - 3), (x, y)], MOSS[2 if x > 0 else 3], 3); c.curve([(-1, 3), (a - 1, y - 4), (x - (x < 0), y - 1)], MOSS[4 if x > 0 else 5])
    [bud(c, x, y, PINK, (255, 170, 200)) for x, y in ((-3, -5), (2, -3), (-1, -1))]
@art('mossBall', 'ooli')
def mossball(c): moss(c, -3, -3, 7); moss(c, 6, 1, 4.4, AQUA); moss(c, -1, 4, 3, MAG); [bud(c, x, y, GOLD, (255, 230, 150)) for x, y in ((-7, -2), (0, -7), (6, -1))]
@art('mossTuft', 'ooli', outline=False)
def mosstuft(c):
    for x, y, k in ((-7, -4, 2), (-4, -8, 3), (0, -9, 4), (4, -8, 3), (7, -4, 2), (-2, -6, 4), (2, -5, 3)): c.line(0, 3, x, y, MAG[k]); c.p(x, y, MAG[5])
    c.r(-2, 2, 5, 2, MAG[2]); c.glow(rect(-8, -10, 17, 3), MAG[4])
@art('zorlShip', 'ooli', shadow=('oval', 2, 2, 20, 4))
def zorl(c):
    [c.line(x, -3, x + (x > 0) * 3 - (x < 0) * 3, 3, METAL[1], 2) for x in (-10, 10)]; c.r(-1, -2, 2, 5, METAL[1]); c.el(0, -6, 19, 7, GOLD[2]); c.el(0, -7.5, 19, 6.6, GOLD[4]); c.ball(0, -8.5, 18, 6.4, AQUA); c.el(0, -11, 9, 3.6, AQUA[1]); c.dome(0, -11, 8.4, 10, BLUE); g = oval(.5, -13, 3.6, 4); c.fill(g, MAG[3]); c.fill(g & (XX < 0), MAG[4]); c.el(.5, -13.5, 1.6, 1.6, WHITE[5]); c.p(0, -13, INK); c.line(-5, -17, -3, -19, WHITE[5]); c.r(-6, -16, 1, 3, BLUE[5]); [bud(c, x, y, GOLD, (255, 230, 140)) for x, y in ((-15, -6), (-8, -4), (0, -3), (8, -4), (14, -6))]
@art('fountain_ooli', 'ooli', 6, depth=10)
def fountain(c, f):
    c.el(0, 7, 24, 10, BONE[1]); c.el(0, 4, 24, 10, BONE[3]); c.fill(oval(0, 4, 24, 10) & (XX < -4), BONE[4]); c.fill(oval(0, 1, 24, 10) & ~oval(0, 2.4, 23, 9.6), BONE[5]); c.el(0, 1, 23, 9.4, BONE[4]); c.el(0, 1, 20.5, 8, AQUA[1]); c.el(0, 2, 20, 7, AQUA[3]); w = oval(0, 2, 20, 7)
    for i in range(3): r = ((i * 2 + f) % 6 + 2) / 8; e = oval(0, 1, 20 * r, 7 * r) & ~oval(0, 1, 20 * r - 1.6, 7 * r - .9) & w; c.fill(e & (XX % 7 > 1), AQUA[5 if i == 0 else 4])
    c.tube(-3, -14, 7, 15, BONE); c.el(.5, -14, 9, 3.4, BONE[2]); c.el(.5, -15, 9, 3, BONE[5]); c.el(.5, -15, 7, 2, AQUA[4]); c.ball(.5, -19, 4, 4, CORAL); 
    for s in (-1, 1):
        c.curve([(s * 3, -20), (s * 13, -24), (s * 14, 0)], AQUA[4], 1); 
        for i in range(3): t = ((i * 2 + f) % 6) / 6; x = 2 * t * (1 - t) * s * 13 + t * t * s * 14 + (1 - t) ** 2 * s * 3; y = (1 - t) ** 2 * -20 - 2 * t * (1 - t) * 24; c.r(round(x), round(y), 2, 2, AQUA[5])
        c.r(s * 14 - 2, 0 + f % 2, 4, 1, WHITE[5])
    c.glow(w, AQ); c.glow(oval(.5, -15, 7, 2), AQ); [bud(c, x, y, PINK, (255, 170, 200)) for x, y in ((-21, 6), (-10, 11), (10, 11), (20, 6))]
@art('questBread', 'ooli')
def bread(c): c.r(-10, -1, 20, 5, PINK[4]); c.r(-10, -1, 20, 1, PINK[5]); c.r(-10, 3, 20, 1, PINK[2]); c.ball(0, -3, 8, 4.6, MOSS); [c.line(x, -6, x + 2, -3, MOSS[5]) for x in (-5, -1, 3)]

def stall(name, R, post, goods):
    @art(name, 'ooli', depth=10)
    def f(c):
        for x in (-44, 40): c.tube(x, -30, 4, 39, post)
        c.r(-41, -22, 82, 18, LILAC[0]); c.r(-40, -10, 80, 8, post[1]); goods(c); c.r(-44, -2, 88, 3, BONE[4]); c.r(-44, -2, 88, 1, BONE[5]); c.r(-44, 0, 88, 1, BONE[2])
        for i, x in enumerate(range(-42, 42, 14)): c.r(x, 1, 13, 8, post[3]); c.r(x, 1, 1, 8, post[4]); c.r(x + 12, 1, 1, 8, post[1]); c.el(x + 6.5, 5, 3, 2.4, post[2]); c.p(x + 5, 4, post[4])
        c.r(-43, 9, 86, 1, post[1]); c.dim(rect(-41, -22, 82, 6), .7)
        for x in range(-46, 46):                                        # a roof of overlapping petals
            s, k = divmod(x + 46, 10); q = R if s % 2 == 0 else BONE; hem = [0, 2, 3, 4, 4, 4, 4, 3, 2, 0][k]; t0 = -35 + (2 if x < -44 or x > 43 else 0)
            for y in range(t0, -20 + hem): t = (y + 35) / 15; c.p(x, y, q[5 if y == t0 else 4 if t < .3 or q is BONE and t < .7 else 3 if y < -21 + hem else 2] if k < 8 else q[3 if t < .7 else 2])
        [(c.r(x, -19, 1, 2, LILAC[1]), c.ball(x + .5, -15, 2.4, 2.4, AQUA, False), c.glow(oval(x + .5, -15, 2, 2), AQ)) for x in (-36, 35)]
    return f
def tray(c, x, w, R, kind):
    c.r(x, -4, w, 2, WOOD[3]); c.r(x, -4, w, 1, WOOD[5])
    for i in range(w // 5):
        X = x + 1 + i * 5
        if kind == 'moss': c.m(X, -9, [' ab ', 'abbc', 'bbcc', 'bccd', 'ccdd'], {'a': R[5], 'b': R[4], 'c': R[3], 'd': R[1]})
        if kind == 'coral': c.m(X, -12, ['a  a ', 'b ab ', 'bab b', ' bbbb', '  bc ', '  c  ', ' ccc ', ' cdc '], {'a': R[5], 'b': R[4], 'c': R[3], 'd': R[1]})
        if kind == 'glow': c.m(X, -10, [' aa ', 'abbc', 'bbbc', ' cc ', '  e ', ' eee'], {'a': R[5], 'b': R[4], 'c': R[3], 'e': WOOD[4]}); c.glowr(X, -10, 4, 4, R[4])
stall('stall_moss', MOSS, LILAC, lambda c: [tray(c, x, 16, R, 'moss') for x, R in ((-36, MOSS), (-18, AQUA), (0, GOLD), (18, MOSS))])
stall('stall_coral', CORAL, MAG, lambda c: [tray(c, x, 16, R, 'coral') for x, R in ((-36, CORAL), (-18, ORANGE), (0, MAG), (18, PINK))])
stall('stall_glow', LILAC, INDIGO, lambda c: [tray(c, x, 16, R, 'glow') for x, R in ((-36, GOLD), (-18, AQUA), (0, MAG), (18, GREEN))])
