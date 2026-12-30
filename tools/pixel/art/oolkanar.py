"""Ool-Kanar drawn by hand: the buildings, gardens and odds and ends that go with js/data/worlds/proxima.js. (The first houses are in ooli.py, the people in oolkanar_folk.py.)"""
from px import *
import px
from ooli import *
from ooli import stem, cap, eye, odoor, moss, sprig, bud, vane, oawn, board, shroom, stacked, tower, urchin, stall, tray, tree, BONE, CORAL, MAG, LILAC, MOSS, AQUA, AQ
PG = 'oolkanar'
def lid(c, x, y, r, R):
    """An eye that's shut."""
    c.el(x, y, r + 1.2, r + 1.2, BONE[2]); c.el(x - .4, y - .5, r + .8, r + .8, BONE[5]); c.el(x, y, r - .2, r - .2, R[3]); c.fill(oval(x, y, r - .2, r - .2) & (YY < y - 1), R[4]); c.curve([(x - r + 1, y + 1), (x, y + r * .7), (x + r - 1, y + 1)], INK)
    for a in (-1, 0, 1): c.p(x + a * r * .5, y + r * .7 + (a == 0), INK)

# ---------------------------------------------------------------- homes and shops
@art('o_gate', PG, depth=12)
def gatehouse(c):
    """Pom's hut: striped like a sentry box, and about as frightening."""
    for i in range(-16, 16): R = (CORAL, BONE)[((i + 60) // 5) % 2]; c.r(i, -30, 1, 38, R[4 if i < -4 else 3 if i < 10 else 2])
    c.dim(rect(-20, -31, 40, 4), .72, (110, 40, 100)); cap(c, 0, -29, 24, 24, TEAL, 7, 6); odoor(c, -3, w=12, h=18, R=MAG); eye(c, 9, -17, 3.6, GOLD); vane(c, 0, -57, GOLD); moss(c, -20, 7, 4, MAG); moss(c, 19, 7, 4)
@art('o_embassy', PG, depth=14)
def embassy(c):
    """A round house with a globe of somebody else's world on the roof."""
    stem(c, 0, -20, 8, 24, 27); [c.r(x, -19, 3, 24, BONE[5 if x < 5 else 4]) for x in (-24, -14, 12, 21)]; c.el(0, -20, 30, 6, INDIGO[1]); c.el(0, -21, 30, 5.6, INDIGO[3]); c.fill(oval(0, -21, 30, 5.6) & (XX < 0) & ~oval(1, -20, 29, 5.6), INDIGO[5])
    c.dome(0, -21, 24, 14, INDIGO); c.r(-5, -39, 10, 6, GOLD[2]); c.r(-5, -39, 10, 1, GOLD[5]); c.ball(0, -51, 13, 13, BLUE); m = oval(0, -51, 12.4, 12.4)
    for x, y, a, b in ((-6, -56, 5, 3.6), (-3, -49, 3, 4.4), (6, -52, 4, 5), (3, -43, 4, 2)): c.fill(m & oval(x, y, a, b), GREEN[3]); c.fill(m & oval(x - 1, y - 1, a - 1.2, b - 1.2), GREEN[4])
    c.fill(m & (YY < -61), WHITE[5]); c.curve([(-16, -43), (0, -34), (15, -58)], GOLD[4], 1); odoor(c, 0, w=13, h=19, R=INDIGO); eye(c, -16, -5, 4, AQUA); eye(c, 17, -5, 4, CORAL); c.r(27, -44, 1, 26, GOLD[3])
    for j in range(8): c.r(28, -44 + j, 11 - j // 3, 1, (CORAL if j < 4 else WHITE)[4])
    moss(c, -28, 6, 5); moss(c, 27, 7, 4, MAG)
@art('o_loaf', PG, depth=14)
def loaf(c):
    """The bakery whose bread rises: the roof is a loaf, and it's on ropes."""
    stem(c, 0, -14, 8, 21, 25)
    for x, y in ((-24, 6), (24, 6)): c.line(x, y, x * .92, -28, WOOD[4]); c.box(x - 2, y, 5, 4, STONE, 1)
    t = C(); t.ball(0, -33, 30, 19, ORANGE); t.fill(oval(0, -33, 30, 19) & (YY > -24), STRAW[3]); t.fill(oval(0, -33, 30, 19) & (YY > -19), STRAW[2])
    for x in (-17, -4, 9): t.poly([(x, -45), (x + 5, -47), (x + 9, -33), (x + 4, -32)], STRAW[5]); t.line(x, -45, x + 4, -32, ORANGE[1])
    c.put(t); [c.p(x, y, STRAW[5]) for x, y in ((-24, -34), (-9, -28), (3, -26), (20, -30))]
    for i, x in enumerate((-12, 4, 17)): c.curve([(x, -52), (x + 3, -58), (x, -63)], BONE[5]); 
    odoor(c, -8, R=ORANGE); c.r(3, -5, 18, 9, LILAC[1]); c.r(4, -4, 16, 7, BLUE[2]); c.glowr(4, -4, 16, 7)
    for x in (5, 11): c.ball(x + 2.5, -1, 3, 2, ORANGE, False); c.r(x + 2, 1, 1, 3, WOOD[4])
    c.r(2, 4, 20, 2, BONE[5]); oawn(c, 1, -14, 24, ORANGE); moss(c, -28, 9, 3, MAG)
@art('o_hats', PG, depth=14)
def hats(c):
    """The hat shop is a hat."""
    stem(c, 0, -14, 8, 21, 24); odoor(c, -7, R=TEAL); c.r(4, -6, 17, 10, LILAC[1]); c.r(5, -5, 15, 8, BLUE[2]); c.glowr(5, -5, 15, 8); c.el(9, 0, 4, 1.4, CORAL[3]); c.dome(9, 0, 2.6, 4, CORAL); c.el(16, 1, 3.6, 1.3, GOLD[3]); c.r(14, -4, 4, 5, GOLD[3]); c.r(3, 4, 19, 2, BONE[5])
    c.el(0, -15, 34, 9, PURPLE[1]); c.el(0, -17, 34, 8.6, PURPLE[3]); c.fill(oval(0, -17, 34, 8.6) & ~oval(1.4, -15.4, 34, 8.6), PURPLE[5]); c.dome(0, -18, 21, 34, PURPLE); c.fill(rect(-22, -27, 44, 7) & (c.a[..., 3] > 0), GOLD[3]); c.fill(rect(-22, -27, 44, 1) & (c.a[..., 3] > 0), GOLD[5]); c.fill(rect(-22, -21, 44, 1) & (c.a[..., 3] > 0), GOLD[1])
    c.curve([(14, -26), (26, -36), (20, -56)], TEAL[2], 5); c.curve([(13, -27), (24, -37), (19, -56)], TEAL[4], 2); [c.line(20 + (i % 2), -32 - i * 5, 26, -37 - i * 4, TEAL[5]) for i in range(4)]; eye(c, -6, -39, 4, GOLD); moss(c, -25, 7, 4); moss(c, 24, 8, 3, MAG)
@art('o_forty', PG, depth=16)
def forty(c):
    """Home to forty children: a cap for every floor, and something at every window."""
    stem(c, 0, -15, 8, 32, 37); cap(c, 0, -16, 42, 26, CORAL, 5, 10); stem(c, -16, -44, -30, 12, 14); cap(c, -16, -45, 21, 20, GOLD, 8, 5); stem(c, 15, -50, -32, 13, 15); cap(c, 15, -51, 23, 21, AQUA, 12, 6)
    for x, y, r, I in ((-20, -36, 3, AQUA), (-10, -37, 3, CORAL), (9, -42, 3, GOLD), (19, -41, 3, MAG), (15, -35, 2.4, AQUA)): eye(c, x, y, r, I)
    odoor(c, -6, w=13, h=17, R=TEAL); odoor(c, -23, w=7, h=9, R=GOLD, step=False); odoor(c, -32, w=6, h=7, R=MAG, step=False); [eye(c, x, -4, 3.4, I) for x, I in ((9, AQUA), (18, GOLD), (27, CORAL))]
    [c.ball(x, 8, 2.4, 2.4, R, False) for x, R in ((14, RED), (22, BLUE), (31, GOLD))]; moss(c, -39, 7, 5); moss(c, 38, 7, 4, MAG); vane(c, 14, -78); vane(c, -17, -71, GOLD)
@art('o_walker', PG, depth=12)
def walker(c):
    """Oolma's house. It has feet."""
    for x, k in ((-13, 0), (12, 1)): c.tube(x - 4, -8, 9, 13, CORAL); [c.r(x - 4, y, 9, 1, CORAL[1]) for y in (-3, 1)]; c.ball(x - 2 - k, 7, 9, 4.4, CORAL); [c.ball(x - 9 - k + i * 5, 8, 2.8, 2.6, CORAL, False) for i in range(3)]
    stem(c, 0, -28, -5, 20, 24); c.fill(oval(0, -6, 24, 4) & (YY > -7), BONE[2]); cap(c, 0, -29, 30, 28, LILAC, 11, 8); odoor(c, -8, base=-6, w=10, h=14, R=MAG, step=False); eye(c, 9, -15, 4.8, AQUA); c.line(-8, -5, -10, 2, WOOD[4]); c.line(-4, -5, -6, 2, WOOD[4]); [c.r(-10 + (y == -3), y, 5, 1, WOOD[5]) for y in (-3, 0)]
    c.r(28, -14, 2, 22, WOOD[3]); c.r(20, -20, 17, 9, BONE[4]); c.r(20, -20, 17, 1, BONE[5]); c.m(22, -17, ['a aa aa a', 'aa a a aa', 'a  aa  a '], {'a': MAG[2]}); vane(c, 0, -62)
@art('o_tall', PG, depth=12)
def tall(c):
    """As many floors as they could get away with, and then a hat."""
    stem(c, 0, -16, 8, 17, 21); y = -16
    for i, (w, h, R) in enumerate(((24, 14, TEAL), (20, 13, CORAL), (17, 12, GOLD), (14, 11, MAG))): cap(c, 0, y, w, h, R, 20 + i, 4, low=.2); stem(c, 0, y - h - 5, y - h + 3, w * .5, w * .52); eye(c, 0 if i % 2 else 3, y - h - 1, 2.2, AQUA) if i < 3 else None; y -= h + 4
    c.el(0, y + 2, 10, 2.6, IRON[1]); c.r(-6, y - 9, 12, 11, IRON[2]); c.r(-6, y - 9, 3, 11, IRON[3]); c.r(-6, y - 2, 12, 3, CORAL[3]); c.r(-6, y - 9, 12, 1, IRON[4]); odoor(c, 0, w=10, h=17, R=PURPLE); eye(c, -11, -4, 3, GOLD); eye(c, 11, -4, 3, GOLD); moss(c, -20, 7, 4); moss(c, 20, 7, 4, MAG)
@art('o_bells', PG, depth=14)
def bellhouse(c):
    """Two doors, two bells, one argument."""
    stem(c, 0, -16, 8, 25, 29); cap(c, 0, -17, 34, 22, GOLD, 31, 6)
    for x, R in ((-11, CORAL), (11, AQUA)): c.r(x - 7, -55, 2, 18, BONE[4]); c.r(x + 5, -55, 2, 18, BONE[3]); c.r(x - 8, -57, 16, 3, R[3]); c.r(x - 8, -57, 16, 1, R[5]); c.dome(x, -42, 4.6, 10, GOLD); c.r(x - 6, -43, 11, 2, GOLD[2]); c.r(x - 6, -43, 5, 1, GOLD[5]); c.ball(x, -40, 1.6, 1.6, IRON, False)
    odoor(c, -11, w=11, h=16, R=CORAL); odoor(c, 11, w=11, h=16, R=TEAL); eye(c, 0, -6, 3, MAG); moss(c, -28, 7, 4); moss(c, 28, 7, 4, MAG)
@art('o_clinic', PG, depth=14)
def clinic(c):
    """A sticking plaster on the roof, and hope inside."""
    stem(c, 0, -15, 8, 22, 25, WHITE); cap(c, 0, -16, 31, 34, PINK, 23, 5); t = C()
    for i in range(-15, 16):
        for j in range(-4, 5): x = round(-6 + i * .86 - j * .5); y = round(-34 + i * .5 + j * .86); [t.p(x + a, y, SAND[5 if j < -2 else 4 if abs(i) > 6 else 3]) for a in (0, 1)]
    c.put(t); [c.p(-6 + x, -34 + y, SAND[1]) for x, y in ((-2, -1), (2, 1), (-1, 2), (1, -2))]; odoor(c, -7, R=TEAL); eye(c, 10, -3, 5, PINK); c.r(-29, 2, 3, 7, WOOD[3]); c.r(-37, 1, 9, 2, WOOD[5]); c.r(-37, 3, 2, 6, WOOD[2]); moss(c, 26, 7, 4); vane(c, 3, -55, CORAL)
@art('o_quiet', PG, depth=12)
def quiet(c):
    """Gruu's: a low dome with its eyes shut."""
    c.dome(0, 8, 27, 34, INDIGO); [c.curve([(x * .5, -24), (x * 1.1, -12), (x * 1.2, 7)], INDIGO[2]) for x in (-14, 14)]; c.fill(oval(0, 8, 27, 34) & (YY > 4) & (YY < 8), INDIGO[1]); lid(c, -15, -6, 4.4, LILAC); lid(c, 15, -6, 4.4, LILAC); odoor(c, 0, w=11, h=15, R=PURPLE)
    c.r(-1, -34, 2, 8, BONE[4]); c.el(8, -37, 7, 5, WHITE[5]); c.el(1, -33, 1.6, 1.4, WHITE[4]); c.m(4, -39, [' a  a', 'a  a ', 'aa  a'], {'a': INDIGO[2]}); moss(c, -26, 7, 5); moss(c, 25, 7, 5, LILAC)
@art('o_baths', PG, depth=18)
def baths(c):
    """The Slow Baths: a great ribbed shell, open like a smile, with steam coming out."""
    m = oval(0, -4, 57, 46) & (YY < 8); c.fill(m, AQUA[3])
    g = np.arctan2(XX + .5, YY + 62) * 11; k = np.floor(g + .5); u = g + .5 - k                  # ribs, fanning out from the hinge
    c.fill(m & (k < 1) & (u < .5), AQUA[4]); c.fill(m & (k > 3), AQUA[2]); c.fill(m & (k > 3) & (u < .4), AQUA[3]); c.fill(m & (YY > -44) & (u > .86), AQUA[1])
    c.fill(m & ~oval(-2, -2, 57, 46) & (YY < -20), AQUA[5]); e = oval(0, 4, 40, 27) & (YY < 8); c.fill(oval(0, 4, 43, 30) & (YY < 8), BONE[3]); c.fill(oval(-1, 3, 42, 29) & (YY < 8), BONE[5]); c.fill(e, INDIGO[1]); c.fill(e & (YY > -8), LILAC[1]); w = oval(0, 7, 38, 9) & (YY < 8); c.fill(w, AQUA[2]); c.fill(w & (YY < 1), AQUA[4]); c.glow(w, AQ)
    for x in (-34, -27, 23, 30): c.tube(x, -14, 5, 22, CORAL)
    odoor(c, 0, w=15, h=21, R=MAG); [c.glowr(x, -9, 3, 5) or c.r(x, -9, 3, 5, GOLD[4]) for x in (-18, 15)]; board(c, 0, -34, [' a  a  a ', 'a  a  a  ', ' a  a  a ', 'bbbbbbbbb', ' ccccccc '], {'a': WHITE[5], 'b': AQUA[4], 'c': AQUA[3]}, 24, 16); moss(c, -55, 6, 6); moss(c, 54, 6, 6, MAG); c.smoke(-20, -52, 1); c.smoke(14, -54, 1)
urchin('o_domeB2', LILAC, PURPLE, 23, ORANGE, GOLD, 9)
for n in ('o_domeB2',): px.ART[n]['page'] = PG

# ---------------------------------------------------------------- stalls and street furniture
def bells(c):
    for i, x in enumerate(range(-36, 38, 9)): R = (GOLD, CORAL, AQUA, MAG)[i % 4]; c.r(x, -17, 1, 5, WOOD[4]); c.dome(x + .5, -6, 3.4, 7, R); c.r(x - 3, -7, 8, 1, R[1]); c.p(x, -5, INK)
stall('stall_bells', GOLD, INDIGO, bells); px.ART['stall_bells']['page'] = PG
@art('cartO', PG, depth=6)
def cart(c):
    c.box(-18, -8, 34, 10, MAG, 4); [c.el(x, 5, 5, 5, WOOD[1]) or c.el(x, 5, 3.6, 3.6, WOOD[4]) or c.el(x, 5, 1.2, 1.2, WOOD[1]) for x in (-10, 8)]; c.line(16, -5, 23, -1, WOOD[4], 2)
    for i, x in enumerate((-15, -7, 1, 9)): R = (MOSS, GOLD, LILAC, CORAL)[i]; c.curve([(x, -11), (x + 3, -15), (x + 6, -12)], R[2], 2); c.curve([(x, -12), (x + 3, -16), (x + 6, -13)], R[4])
@art('seatO', PG, depth=4)
def seat(c):
    c.r(-19, 0, 4, 8, CORAL[2]); c.r(15, 0, 4, 8, CORAL[1]); c.box(-21, -3, 42, 5, CORAL, 4); c.curve([(-20, -8), (0, -15), (20, -8)], CORAL[2], 4); c.curve([(-20, -10), (0, -17), (20, -10)], CORAL[4], 2); [c.r(x, -11 - round((1 - (x / 20) ** 2) * 2), 2, 6, CORAL[3]) for x in (-14, -7, 0, 7, 13)]; bud(c, -21, -11, GOLD); bud(c, 20, -11, GOLD)
@art('potO', PG, depth=4)
def pot(c): c.ball(0, 3, 7, 6, INDIGO); c.r(-6, -3, 12, 2, INDIGO[4]); [c.curve([(0, -3), (x * .6, -8), (x, y)], MOSS[3], 1) or c.ball(x + .5, y - 1, 2.6, 2.6, R, False) for x, y, R in ((-6, -10, MAG), (6, -9, GOLD), (0, -14, CORAL))]
@art('signO', PG, depth=4)
def signo(c):
    c.r(-1, -22, 3, 30, BONE[2]); c.r(-1, -22, 1, 30, BONE[5]); c.el(.5, 7, 6, 2.6, MOSS[2]); c.el(0, 6, 5, 2, MOSS[4])
    c.poly([(-12, -20), (8, -20), (13, -16), (8, -12), (-12, -12)], MAG[3]); c.r(-12, -20, 20, 1, MAG[5]); c.r(-9, -17, 13, 1, BONE[5]); c.r(-9, -15, 9, 1, BONE[5]); c.poly([(12, -10), (-7, -10), (-12, -6), (-7, -3), (12, -3)], TEAL[3]); c.r(-7, -10, 19, 1, TEAL[5]); c.r(-5, -7, 13, 1, BONE[5]); eye(c, .5, -26, 3.4, GOLD)
@art('gatePost', PG, depth=6)
def gatepost(c):
    c.box(-8, 2, 17, 7, BONE, 3); c.tube(-5, -34, 11, 37, CORAL); [c.r(-6, y, 13, 2, BONE[4]) for y in (-34, -20, -6)]; eye(c, .5, -42, 6.4, AQUA); [c.curve([(s * 4, -47), (s * 6, -54), (s * 10, -53)], BONE[3], 1) or c.ball(s * 11, -54, 2.4, 2.4, GOLD, False) for s in (-1, 1)]; c.glow(oval(.5, -42, 5, 5), AQ); moss(c, -8, 8, 3)
@art('welcomeO', PG, depth=6)
def welcome(c):
    for x in (-34, 32): c.r(x, -36, 3, 45, LILAC[3]); c.r(x, -36, 1, 45, LILAC[5]); c.ball(x + 1.5, -39, 3.4, 3.4, GOLD, False)
    for x in range(-31, 32): s = round((1 - (x / 32) ** 2) * 5); c.r(x, -33 + s, 1, 15, CORAL[4 if x < 10 else 3]); c.p(x, -33 + s, CORAL[5]); c.p(x, -19 + s, CORAL[1])
    x = -23
    for ch in 'WELCOME':
        g = dict(W=['a   a', 'a a a', 'a a a', ' a a '], E=['aaa', 'aa ', 'a  ', 'aaa'], L=['a  ', 'a  ', 'a  ', 'aaa'], C=['aaa', 'a  ', 'a  ', 'aaa'], O=['aaa', 'a a', 'a a', 'aaa'], M=['a   a', 'aa aa', 'a a a', 'a   a'])[ch]
        g = [r for r in g for _ in (0, 1)][:7]; s = round((1 - ((x + 2) / 32) ** 2) * 5); c.m(x, -30 + s, g, {'a': WHITE[5]}); x += len(g[0]) + 3
@art('notesO', PG, depth=4)
def notes(c):
    for x in (-10, 8): c.r(x, -20, 2, 28, LILAC[2]); c.r(x, -20, 1, 28, LILAC[4])
    c.box(-13, -24, 27, 17, LILAC, 2, 2); [c.r(x, y, w, h, R[5]) or c.r(x, y + h - 1, w, 1, R[3]) for x, y, w, h, R in ((-11, -22, 7, 9, WHITE), (-2, -21, 6, 6, GOLD), (6, -22, 6, 11, WHITE), (-3, -13, 7, 4, PINK))]; [c.r(x, y, 4, 1, LILAC[2]) for x, y in ((-10, -20), (-10, -18), (-10, -16), (7, -20), (7, -18), (7, -15))]
@art('oBellFrame', PG, depth=8)
def bellframe(c):
    c.box(-20, 3, 40, 6, BONE, 3); [c.tube(x, -36, 5, 40, CORAL) for x in (-17, 12)]; c.box(-20, -40, 40, 5, CORAL, 2); c.ball(0, -44, 4, 4, AQUA, False); c.dome(0, -8, 9, 24, GOLD); c.r(-11, -10, 22, 3, GOLD[2]); c.r(-11, -10, 12, 1, GOLD[5]); c.ball(0, -5, 2.4, 2.4, IRON, False); c.r(-1, -35, 3, 5, WOOD[3]); c.r(-8, -20, 16, 1, GOLD[2])
@art('oSpring', PG, 6, depth=8)
def spring(c, f):
    """Where the water comes up."""
    [c.ball(x, y, r, r * .8, BONE) for x, y, r in ((-15, 2, 8), (15, 3, 8), (-6, -5, 9), (7, -5, 9))]; c.el(0, 3, 13, 6, AQUA[1]); c.el(0, 4, 12, 5, AQUA[4]); h = (12, 14, 15, 14, 12, 11)[f]; c.poly([(-4, 4), (-2, 4 - h), (3, 4 - h), (5, 4)], AQUA[4]); c.r(-1, 5 - h, 2, h - 2, WHITE[5]); [c.ball(x, 3 - h + y, 2.6, 2.2, AQUA[1:] + [WHITE[5]], False) for x, y in ((-3, 1), (3, 0), (0, -2))]
    for i in range(3): q = ((f + i * 2) % 6) / 6; c.r(round(-11 + i * 9 + q * 3), round(-2 - q * 9), 2, 2, WHITE[5])
    c.glow(oval(0, 4, 12, 5), AQ); moss(c, -20, 7, 4); moss(c, 21, 8, 4, MAG); c.smoke(0, -14, -1)

# ---------------------------------------------------------------- water
def falls(c, f, w, top, h, soft=.5):
    """A sheet of water going over an edge: rows of light sliding down, foam at the lip."""
    x0 = -w // 2
    for i in range(w):
        r = random.Random(i // 3 * 7 + 1); o = r.randrange(24); L = h - round(r.random() ** 2 * h * soft) - i % 3
        for j in range(L):
            k = (j - f * 4 + o) % 24; t = j / h; col = AQUA[5] if k < 5 else AQUA[4] if k < 11 else AQUA[3]
            if j > L - 5: col = WHITE[5] if (j + f) % 3 == 0 else AQUA[4]
            c.p(x0 + i, top + j, WHITE[5] if j < 2 or (k < 1) else col)
    c.glow((c.a[..., 3] > 0) & (YY < top + h * .7), AQ)
@art('dropFall', PG, 6, outline=False, shadow=None)
def dropfall(c, f): falls(c, f, 142, -12, 96)
@art('streamFall', PG, 6, outline=False, shadow=None)
def streamfall(c, f): falls(c, f, 70, -26, 34, 0); [c.el(-30 + i * 12, 6 + (i + f) % 2, 7, 3, WHITE[5]) for i in range(6)]
@art('oBoat', PG, shadow=None)
def boat(c): c.poly([(-24, -2), (-14, 6), (12, 6), (25, -5), (14, -1), (-12, 0)], MOSS[2]); c.poly([(-24, -3), (-12, 1), (13, 1), (25, -6), (12, -5), (-10, -5)], MOSS[4]); c.line(-20, -2, 20, -3, MOSS[5]); c.box(-6, -7, 11, 5, CORAL, 2); c.r(-16, 7, 26, 1, AQUA[5])
@art('lilyLamp', PG, shadow=None)
def lily(c): c.el(0, 5, 9, 3.4, MOSS[2]); c.el(0, 4, 9, 3.2, MOSS[4]); [c.poly([(x, 4), (x * 1.7, -3), (x * .4, 1)], R[4]) for x, R in ((-5, MAG), (5, MAG), (-3, PINK), (3, PINK))]; c.ball(0, -1, 3.4, 3.8, GOLD); c.glow(oval(0, -1, 3.4, 3.8), GLOW['lamp']); c.light(0, -1, 1.6, 'lamp')
@art('reedO', PG, depth=3)
def reed(c): [c.curve([(x * .5, 7), (x * .7, -4), (x, y)], MOSS[k]) or c.r(x, y - 5, 2, 6, R[3]) or c.p(x, y - 5, R[5]) for x, y, k, R in ((-7, -7, 3, CORAL), (-3, -13, 4, GOLD), (2, -9, 3, CORAL), (6, -14, 4, MAG), (9, -5, 2, GOLD))]
@art('oBridgeRail', PG, shadow=None)
def rail(c): c.r(-1, -10, 3, 9, BONE[3]); c.r(-1, -10, 1, 9, BONE[5]); c.ball(.5, -12, 3, 3, AQUA, False); c.glow(oval(.5, -12, 3, 3), AQ)

# ---------------------------------------------------------------- the snail
@art('snailO', PG, 6, depth=12)
def snail(c, f):
    """The bus."""
    s = (0, 0, 1, 1, 1, 0)[f]; B = STRAW; c.poly([(-36, 8), (-30, 3), (18, 2), (28, -6), (34, -6), (36, 2), (33, 8)], B[3]); c.r(-34, 7, 68, 2, B[2]); c.ball(31, -6 - s, 6.4, 7, B); [c.line(x, -11 - s, x + a, -20 - s, B[2], 2) or c.ball(x + a, -21 - s, 2.6, 2.6, WHITE, False) or c.p(x + a, -21 - s, INK) for x, a in ((29, -2), (34, 3))]; c.r(33, -4 - s, 4, 1, B[1])
    t = C(); t.ball(-4, -13, 25, 22, CORAL); t.a[(YY > 3)] = 0; c.put(t); dx, dy = XX + 3.5, YY + 12; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); body_ = oval(-4, -13, 25, 22) & (YY <= 3); ph = np.mod(np.log(np.maximum(d, .5) / 2.4) / .3 - a, 2 * np.pi); c.fill(body_ & (ph < .6) & (d > 3), CORAL[1]); c.fill(body_ & (ph >= .6) & (ph < 1.2) & (d > 4), CORAL[5])
    c.box(-20, -41, 32, 7, WOOD, 3); [c.r(x, -47, 2, 7, WOOD[4]) for x in (-20, 10)]; c.r(-20, -48, 32, 2, WOOD[5]); c.box(-14, -43, 8, 3, MAG, 1); c.box(-3, -43, 8, 3, TEAL, 1)
@art('snailStop', PG, depth=4)
def snailstop(c):
    c.r(-1, -20, 3, 28, LILAC[2]); c.r(-1, -20, 1, 28, LILAC[4]); c.el(.5, 7, 6, 2.6, MOSS[2]); c.el(0, 6, 5, 2, MOSS[4]); c.ball(.5, -27, 9, 9, CORAL); cx, cy = 1, -27
    p = [(cx + math.cos(a * .5) * (1 + a * .55), cy + math.sin(a * .5) * (1 + a * .55)) for a in range(0, 14)]; [c.line(round(a[0]), round(a[1]), round(b[0]), round(b[1]), CORAL[1]) for a, b in zip(p, p[1:])]; c.r(-11, -16, 23, 6, GOLD[4]); c.r(-11, -16, 23, 1, GOLD[5]); c.r(-11, -11, 23, 1, GOLD[2]); [c.r(x, -14, 2, 2, INDIGO[1]) for x in (-8, -4, 0, 4, 8)]

# ---------------------------------------------------------------- green things, and what grows wild
art('oTreeB', PG, shadow=('oval', 7, 7, 14, 5))(tree(TEAL, LILAC))
art('oTreeC', PG, shadow=('oval', 7, 7, 14, 5))(tree(ORANGE, CORAL))
art('oTreeD', PG, shadow=('oval', 7, 7, 14, 5))(tree(INDIGO, IRON))
def glowcap(big):
    def f(c):
        for x, y, h, r, R in ((-8, 6, 16, 6, AQUA), (7, 7, 22, 8, LILAC), (0, 8, 11, 5, MAG)) if big else ((-5, 6, 7, 4, AQUA), (4, 7, 10, 5, MAG)):
            c.tube(x - 1, y - h, 3, h, BONE); cap(c, x, y - h + 2, r, r * 1.1, R, x + 20, 3, gills=False); c.glow(oval(x, y - h - r * .3, r, r) & (YY < y - h + 2), R[4])
        if big: c.light(0, -10, 2.2, '150,220,240')
    return f
art('glowCap', PG, depth=5)(glowcap(1)); art('glowCapS', PG, depth=4)(glowcap(0))
@art('oBulb', PG, depth=4)
def bulb(c): c.ball(0, 0, 8.6, 8.4, TEAL, False); [c.curve([(x * .3, -8), (x, -1), (x * .4, 7)], TEAL[2]) for x in (-6, 0, 6)]; c.fill(oval(-3, -4, 2.8, 2.4), TEAL[4]); [c.curve([(0, -7), (x * .5, -11), (x, -12)], MOSS[4]) for x in (-4, 0, 4)]; bud(c, -5, -14, PINK, (255, 170, 200)); bud(c, 0, -14, GOLD); bud(c, 4, -14, PINK, (255, 170, 200))
@art('rocksO', PG, depth=4)
def rocks(c): R = ramp('4a2456', '6e3f70', '96608c', 'bd86a4', 'dcaebc', 'f6d8d4'); c.ball(-4, 2, 8, 6.4, R); c.ball(6, 4, 6, 4.6, R); c.ball(0, -4, 5, 4.4, R); moss(c, -10, 7, 3)
@art('mossCrop', PG, depth=3)
def mosscrop(c): [moss(c, x, y, r, R) for x, y, r, R in ((-7, 1, 5, MOSS), (4, -1, 6, MOSS), (9, 4, 4, AQUA), (-2, 5, 4.4, MOSS))]
@art('digHole', PG, depth=4)
def dighole(c):
    R = ramp('4a2a3a', '7a4a4a', 'a87060', 'cf9a80', 'ecc4a4', 'fbe6cc'); c.el(0, 2, 22, 9, R[3]); c.el(-1, 1, 21, 8, R[4]); c.el(0, 2, 16, 5.6, INK); c.fill(oval(0, 2, 16, 5.6) & (YY > 4), R[0]); [c.r(x, -12, 2, 17, WOOD[4]) for x in (-6, 2)]; [c.r(-6, y, 10, 2, WOOD[5]) for y in (-9, -4, 1)]; c.ball(17, -3, 8, 6, R); c.line(12, -20, 15, -4, WOOD[4], 2); c.poly([(12, -6), (19, -7), (17, 1), (14, 1)], METAL[4])
@art('exoticRock', PG, depth=8)
def exrock(c):
    R = ramp('2a2450', '46386e', '6a5590', '9478b0', 'bea2cc', 'e6d0e4'); c.ball(-8, 3, 12, 8, R); c.ball(9, 4, 11, 7, R); G = ramp('16405a', '1f7a74', '2fc49a', '6ff7c0', 'b8ffe0', 'ffffff')
    for x, h, w, a in ((-12, 15, 4, -4), (12, 17, 4, 4), (-4, 25, 5, -2), (5, 21, 5, 2), (0, 13, 4, 0)): p = [(x - w, 4), (x - w + a, 4 - h * .7), (x + a, 4 - h), (x + w + a, 4 - h * .65), (x + w, 4)]; c.poly(p, G[3]); c.poly([(x + 1, 4), (x + a + 1, 4 - h), (x + w + a, 4 - h * .65), (x + w, 4)], G[2]); c.line(x - w + a + 1, 4 - h * .66, x - w + 1, 3, G[5]); c.glow(polygon(p), G[3])
    c.light(0, -8, 2, '95,240,200')
@art('exoticRockDone', PG, depth=5)
def exrockdone(c): R = ramp('2a2450', '46386e', '6a5590', '9478b0', 'bea2cc', 'e6d0e4'); c.ball(-8, 3, 12, 8, R); c.ball(9, 4, 11, 7, R); G = ramp('16405a', '1f7a74', '2fc49a', '6ff7c0', 'b8ffe0', 'ffffff'); [c.poly([(x - 3, 3), (x - 2, -2), (x + 1, -4), (x + 3, 3)], G[2]) or c.line(x - 2, -1, x - 2, 2, G[4]) for x in (-8, 0, 8)]

# ---------------------------------------------------------------- gardens
def joined(n, h, top, bot):
    m = rect(-h, top, 2 * h + 1, bot - top)
    if n & 1: m |= rect(-h, -30, 2 * h + 1, 30 + bot - 1)
    if n & 2: m |= rect(0, top, 30, bot - top)
    if n & 4: m |= rect(-h, top, 2 * h + 1, 40)
    if n & 8: m |= rect(-30, top, 31, bot - top)
    return m
def fence(n):
    """A low coral wall, knobbly on top, that joins up with its neighbours."""
    def f(c):
        m = joined(n, 4, -6, 1); front = np.zeros_like(m)
        for k in range(1, 8): front |= np.roll(m, k, 0)
        front &= ~m; c.fill(front, LILAC[2]); c.fill(front & np.roll(m, 1, 0), LILAC[1]); c.fill(front & (XX % 6 == 0), LILAC[1]); c.fill(m, LILAC[4]); c.fill(m & ~np.roll(m, 1, 0), LILAC[5]); c.fill(m & ~np.roll(m, -1, 1), LILAC[3])
        c.fill(m & (XX % 6 < 2) & (YY % 6 < 2), MAG[4]); c.fill(m & (XX % 6 == 0) & (YY % 6 == 0), MAG[5]); a = m | front; out = np.zeros_like(a)
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): out |= np.roll(np.roll(a, d[0], 0), d[1], 1)
        c.fill(out & ~a, (62, 36, 84)); c.a[(XX < -12) | (XX > 11) | (YY < -12) | ((YY > 11) if n & 4 else (YY > 14))] = 0
    return f
for n in range(16): art(f'oh{n}', PG, outline=False, depth=2)(fence(n))
@art('ohBall', PG, depth=4)
def ohball(c): c.ball(0, 0, 8, 8, LILAC, False); [c.r(x, y, 2, 2, MAG[4]) for x, y in ((-5, -2), (0, -6), (3, 0), (-2, 3))]
def slab(sp):
    def f(c): [c.fill(oval(x + .5, y + 1.5, w, h), BONE[1]) or c.fill(oval(x + .5, y + .5, w, h), BONE[3]) or c.fill(oval(x, y, w - 1, h - 1), BONE[4]) or c.r(x - w // 2, y - h + 1, w - 1, 1, BONE[5]) for x, y, w, h in sp]
    return f
art('oslabA', PG, outline=False, shadow=None)(slab([(-3, -6, 6, 4), (3, 5, 6, 4)])); art('oslabB', PG, outline=False, shadow=None)(slab([(4, -6, 6, 4), (-3, 5, 6, 4)])); art('oslabH', PG, outline=False, shadow=None)(slab([(-6, -1, 5, 4), (6, 2, 5, 4)]))
def bloom(head):
    def f(c):
        for x, y in ((-6, -4), (6, -5), (0, 1)): c.r(x, y, 1, 7, MOSS[1]); c.m(x - 4, y + 4, ['a     a', 'ab   ba', ' ab ba '], {'a': MOSS[5], 'b': MOSS[3]}); head(c, x, y)
    return f
art('fl_oBell', PG, shadow=None)(bloom(lambda c, x, y: c.m(x - 2, y - 6, [' ab  ', 'aabb ', 'aabbc', 'abbbc', 'y b y'], {'a': LILAC[5], 'b': LILAC[4], 'c': LILAC[2], 'y': GOLD[4]})))
art('fl_oStar', PG, shadow=None)(bloom(lambda c, x, y: c.m(x - 3, y - 6, ['   a   ', ' a a a ', '  ayb  ', 'aayyybb', '  byb  ', ' b b b '], {'a': PINK[5], 'b': PINK[4], 'y': GOLD[4]})))
art('fl_oPuff', PG, shadow=None)(bloom(lambda c, x, y: c.ball(x + .5, y - 4, 3.2, 3.2, GOLD, False) or c.p(x - 1, y - 6, GOLD[5])))
art('fl_oCup', PG, shadow=None)(bloom(lambda c, x, y: c.m(x - 3, y - 6, ['a  a  b', 'aa a bb', 'aabbbbc', ' abbbc ', '  bcc  '], {'a': CORAL[5], 'b': CORAL[4], 'c': CORAL[2]})))

# ---------------------------------------------------------------- the rest
@art('auntie', PG, 6, shadow=None)
def auntie(c, f):
    """Somebody's aunt, having a lie down."""
    s = (0, 0, 1, 1, 0, 0)[f]; c.el(0, 3, 22, 8, AQUA[1]); c.el(0, 2, 21, 7.4, AQUA[3]); c.fill(oval(0, 2, 21, 7.4) & ~oval(1, 3.4, 21, 7.4), AQUA[5]); c.el(1, 2, 15 + s, 4.6, AQUA[4]); c.curve([(-8, 1), (-5, 4), (-2, 1)], INK) if f in (4,) else (c.el(-5, 1, 4, 3, WHITE[5]), c.el(-5, 1.4, 2, 2, MAG[3]), c.p(-5, 1, INK)); c.curve([(3, 3), (6, 5), (9, 3)], AQUA[1])
    c.el(-5, -4, 13, 3.6, STRAW[2]); c.el(-5, -5, 13, 3.4, STRAW[4]); c.dome(-5, -5, 7, 7, STRAW); c.r(-12, -7, 14, 2, CORAL[3]); bud(c, 2, -8, MAG)
@art('washing', PG, depth=4)
def washing(c):
    [c.r(x, -26, 2, 34, WOOD[3]) or c.r(x, -26, 1, 34, WOOD[5]) for x in (-34, 32)]; c.curve([(-33, -25), (0, -18), (33, -25)], BONE[5])
    for x, w, h, R in ((-27, 10, 13, CORAL), (-13, 8, 10, GOLD), (-2, 12, 16, LILAC), (14, 7, 9, AQUA), (23, 7, 12, PINK)): y = -24 + round((1 - (x / 33) ** 2) * 3); c.r(x, y, w, h, R[3]); c.r(x, y, w, 1, R[5]); c.r(x, y, 2, h, R[4]); c.r(x + w - 1, y, 1, h, R[2]); c.r(x + w // 2, y + h - 4, 1, 4, R[1])
    [c.ball(x, y, r, r * .7, WHITE, False) for x, y, r in ((4, -40, 7), (12, -38, 6), (-4, -38, 5))]; [c.r(x, y, 1, 3, AQUA[4]) for x, y in ((-3, -32), (3, -30), (9, -32), (14, -30))]
@art('elbowO', PG, depth=4)
def elbow(c): c.box(-8, 1, 16, 7, BONE, 3); c.curve([(-5, -3), (6, -8), (-3, -20)], WHITE[2], 6); c.curve([(-6, -4), (4, -9), (-4, -20)], WHITE[4], 4); c.curve([(-7, -5), (2, -10), (-5, -20)], WHITE[5], 1)
@art('flyTable', PG, 6, depth=4)
def flytable(c, f):
    s = (0, -1, -2, -2, -1, 0)[f]; c.line(0, 6, -8, -14 + s, STRAW[4]); c.ball(2, 6, 6, 4.4, STONE); c.box(-21, -19 + s, 42, 4, WOOD, 4); [c.r(x, -15 + s, 3, 9, WOOD[3]) or c.r(x, -15 + s, 1, 9, WOOD[4]) for x in (-19, -8, 7, 16)]
    [c.ball(x, -26 + s - (i % 2) * 2, 5, 4, MOSS) for i, x in enumerate((-14, -5, 5, 14))]; c.line(-20, -23 + s, 20, -23 + s, STRAW[5]); c.ball(18, -25 + s, 3, 3, INDIGO, False)
@art('scareO', PG, depth=4)
def scare(c): c.r(-1, -14, 3, 22, WOOD[3]); c.r(-13, -12, 27, 3, WOOD[4]); c.poly([(-7, -13), (8, -13), (10, 1), (-9, 1)], PURPLE[3]); c.poly([(-7, -13), (-2, -13), (-3, 1), (-9, 1)], PURPLE[4]); [c.r(x, 0, 2, 3, PURPLE[2]) for x in (-8, -3, 2, 7)]; c.ball(.5, -20, 8, 7.4, STRAW); eye(c, .5, -20, 4.6, CORAL); c.el(.5, -26, 11, 2.6, WOOD[3]); c.dome(.5, -26, 6, 6, WOOD); [c.r(x, -10, 2, 4, STRAW[4]) for x in (-14, 13)]
@art('partsO', PG, depth=8)
def parts(c): c.ball(-12, 1, 9, 8, GOLD); c.el(-12, 1, 4, 3.6, GOLD[1]); c.box(-2, -7, 14, 14, TEAL, 4); c.pipe(4, -14, 18, 7, METAL); c.el(4, -10, 2, 3.4, IRON[1]); c.ball(17, 3, 6, 5, CORAL); c.poly([(-8, -6), (2, -18), (5, -16), (-3, -4)], METAL[3]); c.line(-7, -7, 2, -17, METAL[5])
@art('dusker', PG, depth=8)
def dusker(c): R = ramp('221d4c', '3a3470', '5a559a', '8480c0', 'b0b0e0', 'e4e4ff'); c.poly([(-10, 8), (-12, -14), (-4, -26), (6, -24), (11, -8), (12, 8)], R[3]); c.poly([(4, 8), (3, -24), (6, -24), (11, -8), (12, 8)], R[2]); c.line(-11, -13, -4, -25, R[5]); c.curve([(-12, -6), (-6, -2), (-11, 6)], R[1], 2); c.el(0, -10, 5, 5, CORAL[2]); c.r(-6, -10, 12, 6, R[3]); c.r(-6, -10, 12, 1, GOLD[4]); c.glow(oval(0, -10, 5, 5) & (YY < -9), (255, 150, 110)); moss(c, -10, 8, 4, LILAC)
@art('lunchO', PG, depth=3)
def lunch(c): c.box(-8, -3, 16, 9, PINK, 3); c.r(-1, -6, 3, 12, GOLD[4]); c.r(-8, 0, 16, 2, GOLD[4]); c.m(-3, -9, ['aa aa', 'a a a', ' aaa '], {'a': GOLD[5]})
@art('pillarO', PG, depth=6)
def pillar(c): R = ramp('4a2456', '74406f', 'a0688e', 'c890a4', 'e6b8b8', 'fae0d4'); c.tube(-5, -28, 11, 34, R); [c.r(-5, y, 11, 1, R[1]) for y in (-18, -7)]; [c.r(-5 + i, -30 - (i * 5 % 4), 1, 4, R[4 if i < 6 else 2]) for i in range(11)]; c.r(-7, 5, 15, 3, R[3]); c.r(-7, 5, 15, 1, R[5]); moss(c, -7, 7, 4); moss(c, 5, -29, 3, MAG)
@art('echoO', PG, depth=5)
def echo(c): c.r(-1, -10, 3, 18, WOOD[3]); c.poly([(-4, -12), (3, -16), (14, -25), (14, -4), (3, -9)], CORAL[3]); c.poly([(-4, -12), (3, -16), (14, -25), (14, -20), (3, -13)], CORAL[5]); c.el(14, -14.5, 3.6, 10.6, CORAL[1]); c.el(14.4, -14.5, 2.2, 8.4, INK); [c.curve([(20 + i * 4, -19 - i * 2), (22 + i * 4, -14), (20 + i * 4, -9 + i * 2)], BONE[5]) for i in range(2)]; moss(c, -3, 8, 3)
@art('bigShell', PG, depth=16)
def bigshell(c):
    t = C(); t.ball(0, -14, 40, 30, BONE); t.a[YY >= 9] = 0; c.put(t); cx, cy = 8, -14; dx, dy = XX + .5 - cx, (YY + .5 - cy) * 1.2; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); b = oval(0, -14, 40, 30) & (YY < 9); ph = np.mod(np.log(np.maximum(d, .5) / 3) / .3 - a, 2 * np.pi); c.fill(b & (ph < .5) & (d > 3), BONE[1]); c.fill(b & (ph >= .5) & (ph < 1.1) & (d > 4), BONE[5]); c.fill(b & (np.mod(a * 11 / np.pi, 1) < .14) & (ph > 1.5) & (ph < 5) & (d > 10), PINK[3])
    m = oval(-26, 3, 11, 14) & (YY < 9); c.fill(oval(-26, 3, 13, 16) & (YY < 9), BONE[5]); c.fill(m, INDIGO[0]); c.fill(m & (YY > 3), LILAC[0]); [moss(c, x, y, r, R) for x, y, r, R in ((-40, 8, 5, MOSS), (-10, 9, 5, MAG), (20, 9, 6, MOSS), (38, 8, 5, MOSS), (10, -42, 5, MOSS), (22, -36, 4, MAG))]
@art('archO', PG, depth=10)
def arch(c):
    R = ramp('4a2456', '6e3f70', '96608c', 'bd86a4', 'dcaebc', 'f6d8d4'); o = oval(0, 8, 36, 44) & (YY < 9); i = oval(1, 9, 23, 31) & (YY < 9); m = o & ~i; c.fill(m, R[3]); c.fill(m & ~np.roll(np.roll(m, 3, 0), 3, 1), R[4]); c.fill(m & ~np.roll(np.roll(m, 1, 0), 1, 1), R[5]); c.fill(m & ~np.roll(np.roll(m, -3, 0), -3, 1), R[2]); [c.line(x, y, x + a, y + b, R[1]) for x, y, a, b in ((-30, -8, 6, 2), (-16, -30, 4, 5), (12, -32, -2, 6), (28, -12, -5, 1), (-29, 3, 5, 1))]; [moss(c, x, y, r, Q) for x, y, r, Q in ((-32, 8, 5, MOSS), (30, 8, 5, MAG), (-4, -36, 5, MOSS), (8, -36, 3, MAG))]; [c.curve([(x, -26), (x + 2, -20), (x, -15)], MOSS[4]) or bud(c, x, -14, PINK) for x in (-10, 0, 9)]
@art('campO', PG, depth=4)
def camp(c): c.poly([(-22, 8), (-16, -3), (20, -3), (22, 8)], CORAL[4]); [c.poly([(-22 + i * 10, 8), (-16 + i * 9, -3), (-12 + i * 9, -3), (-17 + i * 10, 8)], BONE[5]) for i in range(5)]; c.box(4, -5, 11, 7, WOOD, 3); c.ball(-8, 1, 5, 2.4, MAG, False); c.r(-11, -6, 7, 6, INDIGO[3]); c.r(-11, -6, 7, 1, INDIGO[5]); c.line(-8, -7, -8, -13, MOSS[3]); c.m(-12, -16, ['ab ba', ' aba ', '  a  '], {'a': MOSS[4], 'b': MOSS[5]})
@art('kiteO', PG, depth=3)
def kite(c): c.poly([(0, -22), (9, -12), (2, 4), (-8, -10)], GOLD[3]); c.poly([(0, -22), (2, 4), (-8, -10)], CORAL[3]); c.line(0, -22, 2, 4, WOOD[2]); c.line(-8, -10, 9, -12, WOOD[2]); eye(c, 0, -12, 2.6, AQUA); c.curve([(2, 4), (10, 4), (12, 9)], BONE[5]); [c.r(x, y, 3, 2, MAG[4]) for x, y in ((6, 4), (10, 7))]
@art('oFlit', PG, 8, shadow=None)
def flit(c, f):
    """What they have instead of birds: a small flying cushion."""
    u = (-5, -4, -1, 2, 4, 3, 0, -3)[f]; c.poly([(-2, -1), (-11, u), (-7, 2), (0, 2)], LILAC[4]); c.poly([(1, -1), (10, u), (7, 2), (0, 2)], LILAC[3]); c.ball(0, 0, 4.4, 3.4, MAG, False); c.el(3, -.6, 1.6, 1.6, WHITE[5]); c.p(3, -1, INK); c.curve([(-4, 1), (-8, 2), (-11, 5)], MAG[4])

# ---------------------------------------------------------------- inside the Slow Baths
def pool(w, h):
    def f(c, fr):
        c.fill(oval(0, 0, w + 5, h + 5), BONE[2]); c.fill(oval(0, -1, w + 5, h + 5), BONE[4]); c.fill(oval(0, -1, w + 5, h + 5) & ~oval(1, 1, w + 5, h + 5), BONE[5]); c.el(0, 0, w, h, AQUA[1]); c.el(0, 2, w - .5, h - 1, AQUA[3]); m = oval(0, 2, w - .5, h - 1)
        for i in range(4): r = ((i * 1.5 + fr) % 6 + 1) / 7; e = oval(0, 2, w * r, h * r) & ~oval(0, 2, w * r - 2, h * r - 1.2) & m; c.fill(e & ((XX + YY) % 9 > 2), AQUA[4 if i % 2 else 5])
        c.glow(m, AQ)
    return f
art('bathPool', PG, 6, outline=False, shadow=None)(pool(66, 26)); art('bathPoolS', PG, 6, outline=False, shadow=None)(pool(30, 15))
@art('towelsO', PG, depth=4)
def towels(c): c.box(-22, -24, 44, 32, LILAC, 3, 2); [c.r(-20, y, 40, 9, LILAC[0]) for y in (-21, -10)]; [c.r(x, y + 2 + k * 2, 10, 2, R[4 - k % 2]) for y in (-20, -9) for x, R in ((-19, CORAL), (-7, GOLD), (5, AQUA)) for k in range(3)]; c.ball(16, -14, 2.4, 2.4, PINK, False); c.ball(16, -3, 2.4, 2.4, MOSS, False)
@art('kettleO', PG, 6, depth=6)
def kettle(c, f): c.box(-9, 2, 19, 6, BONE, 2); c.ball(0, -7, 11, 10, CORAL); c.r(-3, -20, 7, 4, CORAL[4]); c.ball(.5, -21, 2.4, 2, GOLD, False); c.curve([(9, -6), (17, -8), (17, -15)], CORAL[2], 3); eye(c, -2, -7, 4, GOLD); c.r(16, -19 - f % 3, 2, 2, WHITE[5]); c.smoke(17, -18, -1)
@art('barO', PG, depth=6)
def bar(c): c.box(-34, -9, 68, 17, MAG, 5); [c.r(x, -6, 1, 13, MAG[1]) for x in range(-24, 34, 12)]; [c.ball(x, -15, 3, 4, R, False) or c.glow(oval(x, -15, 3, 4), R[4]) for x, R in ((-26, AQUA), (-18, GOLD), (-10, MOSS))]; c.box(12, -17, 14, 4, WOOD, 1); [c.ball(15 + i * 4, -19, 2, 2, PINK, False) for i in range(3)]
@art('rulesO', PG, shadow=None)
def rules(c): c.box(-11, -14, 22, 20, CREAM, 1); [c.r(-8, y, w, 1, INDIGO[2]) for y, w in ((-10, 15), (-7, 12), (-4, 14), (-1, 9), (2, 13))]; eye(c, 0, -17, 2.6, CORAL)

# ---------------------------------------------------------------- Sunside, and the listening post
@art('teaTable', PG, depth=6)
def teatable(c):
    """A table for two, under a mushroom of its own."""
    c.r(-1, -30, 3, 32, BONE[3]); c.r(-1, -30, 1, 32, BONE[5]); c.el(0, 2, 13, 5, CORAL[1]); c.el(0, 0, 13, 5, CORAL[4]); c.fill(oval(0, 0, 13, 5) & ~oval(1, 1.2, 13, 5), CORAL[5]); c.r(-1, 5, 3, 4, BONE[2])
    for x, R in ((-19, AQUA), (18, GOLD)): c.r(x - 3, 4, 2, 5, R[1]); c.r(x + 2, 4, 2, 5, R[1]); c.el(x, 2, 5.4, 3, R[2]); c.el(x, 1, 5.4, 2.8, R[4])
    for x in (-6, 6): c.r(x - 1, -5, 4, 4, MAG[3]); c.r(x - 1, -5, 4, 1, AQUA[5]); c.glowr(x - 1, -5, 4, 1, AQ)
    cap(c, 0, -30, 22, 13, MAG, 41, 7)
@art('lanternsO', PG, outline=False, shadow=None)
def lanterns(c):
    """Strung overhead from lamp to lamp."""
    for x in range(-60, 60): c.p(x, -40 + round((1 - (x / 60) ** 2) * 7), LILAC[1])
    for i, x in enumerate(range(-50, 60, 20)): y = -39 + round((1 - (x / 60) ** 2) * 7); R = (GOLD, CORAL, AQUA)[i % 3]; c.r(x, y, 1, 2, LILAC[1]); c.el(x + .5, y + 5, 4, 4.4, INK); c.ball(x + .5, y + 5, 3.2, 3.6, R, False); c.glow(oval(x + .5, y + 5, 3, 3.4), R[4])
@art('crateO', PG, depth=6)
def crateo(c): c.box(-10, -3, 20, 11, STRAW, 5); [c.r(x, 1, 1, 7, STRAW[1]) for x in (-4, 3)]; [c.ball(x, y, 3.4, 3.2, R, False) for x, y, R in ((-6, -6, CORAL), (0, -8, GOLD), (6, -6, MAG), (-3, -5, ORANGE), (3, -5, CORAL))]
@art('earO', PG, depth=16)
def ear(c):
    """A listening shell, as big as a house, pointed at the yellow star."""
    c.box(-24, -2, 48, 11, BONE, 4); [c.line(x, -2, x * .3, -26, LILAC[2 if x > 0 else 3], 3) for x in (-16, 16)]
    c.poly([(-26, -20), (-30, -28), (10, -70), (34, -46), (-8, -16)], CORAL[3]); c.poly([(-26, -20), (-30, -28), (10, -70), (18, -62), (-16, -20)], CORAL[4]); [c.curve([(-22 + i * 9, -34 - i * 8), (-12 + i * 9, -26 - i * 6), (-6 + i * 8, -20 - i * 5)], CORAL[2]) for i in range(4)]
    m = np.zeros_like(XX, bool); a = .78; u = (XX - 22) * math.cos(a) + (YY + 58) * math.sin(a); v = -(XX - 22) * math.sin(a) + (YY + 58) * math.cos(a); o = (u / 23) ** 2 + (v / 9) ** 2; c.fill(o <= 1, BONE[5]); c.fill(((u / 20) ** 2 + (v / 6.6) ** 2) <= 1, CORAL[1]); c.fill(((u / 15) ** 2 + ((v + 1) / 4) ** 2) <= 1, INK)
    c.ball(-28, -23, 5, 5, GOLD); c.curve([(-30, -20), (-36, -10), (-33, -1)], WOOD[2], 2); c.dome(-33, 4, 5, 5, IRON); moss(c, -24, 9, 4); moss(c, 24, 9, 5, MAG); vane(c, 4, -22, GOLD)

# ---------------------------------------------------------------- neighbours: more of the houses in ooli.py, each with colours of its own
from ooli import shelled
shroom('o_shroomG', GOLD, dc=PURPLE, iris=CORAL, seed=51, sideR=MAG); shroom('o_shroomP', PINK, dc=INDIGO, iris=GOLD, seed=57); shroom('o_shroomI', INDIGO, dc=ORANGE, iris=AQUA, seed=63, sideR=MAG, twin=PINK); shroom('o_shroomO', ORANGE, dc=TEAL, iris=MAG, seed=69, twin=TEAL)
shelled('o_shellA', AQUA, CORAL, MAG, GOLD, 2); shelled('o_shellG', GOLD, MAG, PURPLE, AQUA, 3); shelled('o_shellP', PINK, AQUA, INDIGO, CORAL, 4)
stacked('o_stackI', (INDIGO, GOLD), ORANGE, CORAL, 15); stacked('o_stackM', (MAG, AQUA), TEAL, GOLD, 19); stacked('o_stackT', (TEAL, ORANGE), MAG, AQUA, 23)
tower('o_towerG', GOLD, ORANGE, TEAL, MAG, 27, 'cap'); tower('o_towerT', TEAL, TEAL, CORAL, GOLD, 31, 'cap'); tower('o_towerP', PINK, BONE, INDIGO, AQUA, 33, 'whelk')
urchin('o_domeI', INDIGO, LILAC, 21, GOLD, CORAL, 7); urchin('o_domeR', CORAL, MAG, 20, TEAL, GOLD, 8)
for n in 'shroomG shroomP shroomI shroomO shellA shellG shellP stackI stackM stackT towerG towerT towerP domeI domeR'.split(): px.ART['o_' + n]['page'] = PG
