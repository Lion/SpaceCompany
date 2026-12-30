"""The Ooli: their colours, the ruins of the old city, and what grows in it. The city itself is in the oolkanar files."""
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

def eye(c, x, y, r=5, iris=AQUA, frame=BONE):
    """The Ooli like a window to look back at you."""
    c.el(x, y, r + 1.4, r + 1.4, frame[2]); c.el(x - .4, y - .5, r + .9, r + .9, frame[5]); g = oval(x, y, r - .2, r - .2); c.fill(g, WHITE[4]); c.fill(g & (YY < y - r * .45), WHITE[3]); c.el(x, y + .4, r * .62, r * .62, iris[3]); c.el(x, y + .8, r * .28, r * .28, INK); c.p(x - max(1, r * .4), y - max(1, r * .35), WHITE[5]); c.glow(g, GLOW['win'])
def moss(c, x, y, r=5, R=MOSS, dots=True):
    c.ball(x, y, r, r * .85, R, False)
    for a, b in ((-.5, .1), (.2, -.45), (.35, .4)): c.m(round(x + a * r), round(y + b * r), ['ab', 'b '], {'a': R[5], 'b': R[4]})
def sprig(c, x, y, R=CORAL, s=1, flip=1):
    """A little branching coral."""
    for a, b, k in ((0, -9, 3), (-4, -7, 2), (4, -6, 2), (-6, -3, 1), (6, -3, 1)): c.line(x, y, round(x + a * s * flip), round(y + b * s), R[3 if k > 1 else 2], 2 if k > 1 else 1); c.p(round(x + a * s * flip), round(y + b * s) - 1, R[5])
def bud(c, x, y, R=AQUA, col=AQ): c.r(x, y, 2, 2, R[4]); c.p(x, y, R[5]); c.p(x + 1, y + 1, R[3]); c.glowr(x, y, 2, 2, col)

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
@art('questBread', 'ooli')
def bread(c): c.r(-10, -1, 20, 5, PINK[4]); c.r(-10, -1, 20, 1, PINK[5]); c.r(-10, 3, 20, 1, PINK[2]); c.ball(0, -3, 8, 4.6, MOSS); [c.line(x, -6, x + 2, -3, MOSS[5]) for x in (-5, -1, 3)]

