"""More of the coast: the other cottages, the working harbour, signs, and what stands along the road to the launch site."""
from px import *
from nature import stone, foliage
from hartley import *
import hartley as H_
B = 10
SLATEY = SLATE

# ---- Cottages: whitewash and slate, and a few painted fronts
cottage('h_c1', SLATE, WHITE, d=BLUE, shut=BLUE, box=(PINK, WHITE), chim=(-22, -51, 14, STONE), dorm=((-6, -37), (15, -37)), seed=12, extra=dict(top=lambda c: (lantern(c, 9, -6), ivy(c, 32, -16, 9, -1, 40, 4, 5))))
cottage('h_c2', SLATE, STONE, kind='stone', d=RED, wins=(-26, 17), chim=(13, -51, 14, STONE), seed=14, frame=WHITE, extra=dict(top=lambda c: (lantern(c, 9, -6), None)))
cottage('h_c3', INDIGO, ramp('4a4674', '7f7a9c', 'c9b98c', 'f0dc9c', 'fbefc0', 'fffbe4'), d=TEAL, dx=9, wins=(-26, -11), shut=None, box=(RED, WHITE), chim=(-22, -51, 14), dorm=((8, -37),), seed=15)
cottage('h_c5', SLATE, ramp('4a4674', '7f6a9c', 'b9a0cc', 'd8c4e4', 'eedcf4', 'fff6ff'), d=INDIGO, shut=INDIGO, box=(WHITE, PURPLE), chim=(14, -51, 14, STONE), dorm=((-10, -37),), seed=16, extra=dict(top=lambda c: lantern(c, 9, -6)))
cottage('h_c7', TEAL, WHITE, d=ORANGE, dx=-9, wins=(3, 18), box=(GOLD, RED), chim=(14, -51, 14), seed=17, extra=dict(top=lambda c: (ivy(c, -32, -14, 9, 1, 50, 5, 9, PINK), H_.boots(c))))
cottage('h_c9', RED, STONE, kind='stone', d=GREEN, dx=9, wins=(-26, -11), shut=None, box=(WHITE, PINK), chim=(-22, -51, 14, STONE), seed=21, extra=dict(top=lambda c: ivy(c, 32, -16, 9, -1, 60, 5, 8)))
cottage('h_c10', GREEN, ramp('5a3a5c', '96607c', 'd88f88', 'f4b49c', 'ffd4b8', 'fff0e0'), d=BLUE, shut=GREEN, box=(WHITE, RED), chim=(14, -51, 14), dorm=((0, -37),), seed=22, extra=dict(top=lambda c: lantern(c, 9, -6)))
cottage('h_c11', PURPLE, WHITE, d=RED, dx=-9, wins=(3, 18), box=(PURPLE, WHITE), chim=(14, -51, 14, STONE), dorm=((-9, -37), (12, -37)), seed=23)
cottage('h_c12', ORANGE, ramp('4a4674', '5f7a9c', '86b0c8', 'aed4de', 'd4eef0', 'f4ffff'), d=WOOD, shut=WHITE, box=(GOLD, WHITE), chim=(-22, -51, 14), seed=24, extra=dict(top=lambda c: (lantern(c, 9, -6), ivy(c, 32, -16, 9, -1, 30, 4, 3, PINK))))
cottage('h_c13', BLUE, WHITE, d=GOLD, wins=(-26, 17), box=(RED, GOLD), chim=(13, -51, 14), dorm=((-10, -37),), seed=25, extra=dict(top=lambda c: (lantern(c, 9, -6), H_.boots(c))))
def tall(front, col, d, seed, details):
    def f(c, w):
        if w == 'wall': return wall(c, -31, -54, 62, 64, 'plaster', col, seed)
        details(c); door(c, 0, d); lantern(c, 9, -6)
    return f
H_.gabled('h_c4', SLATE, tall(0, ramp('4a4674', '5f7a9c', '86b0c8', 'aed4de', 'd4eef0', 'f4ffff'), RED, 3, lambda c: (c.pane(-5, -36, 11, 11, WHITE), [window(c, x, -7, frame=WHITE, shut=RED, seed=x) for x in (-23, 14)])), -52, -21, WHITE)
H_.gabled('h_c6', RED, tall(0, WHITE, GREEN, 4, lambda c: (c.pane(-12, -34, 8, 10, WHITE), c.pane(5, -34, 8, 10, WHITE), [window(c, x, -7, box=(BLUE, WHITE), frame=WHITE, seed=x) for x in (-25, 16)])), -52, -21, CREAM)
H_.gabled('h_c8', BLUE, tall(0, ramp('5a3a5c', '96607c', 'd88f88', 'f4b49c', 'ffd4b8', 'fff0e0'), INDIGO, 6, lambda c: (c.pane(-5, -36, 11, 11, WHITE), c.flowers(-7, -24, 15, 4, (WHITE, BLUE)), [window(c, x, -7, shut=INDIGO, frame=WHITE, seed=x) for x in (-23, 14)])), -52, -21, WHITE)

H_.gabled('h_c14', TEAL, tall(0, ramp('4a4674', '7f7a9c', 'c9b98c', 'f0dc9c', 'fbefc0', 'fffbe4'), PURPLE, 8, lambda c: (c.pane(-5, -36, 11, 11, WHITE), c.flowers(-7, -24, 15, 4, (RED, WHITE)), [window(c, x, -7, box=(RED, WHITE), frame=WHITE, seed=x) for x in (-24, 15)])), -52, -21, WHITE)
# ---- The working buildings
@art('h_cellars', 'hartley', depth=22)
def cellars(c):
    wall(c, -33, -16, 66, 26, 'stone', STONE, 9)
    for x in (-14, 8):
        m = rect(x - 9, -11, 18, 21) & (oval(x, -2, 9, 10) | (YY > -2)); c.fill(rect(x - 11, -13, 22, 23) & (oval(x, -2, 11, 12) | (YY > -2)), STONE[4]); c.fill(m, DARKWOOD[0])
    for x, s in ((-23, 1), (2, 1)): c.planks(x, -4, 8, 14, TEAL, 4, x + 40); c.r(x, 1, 8, 1, TEAL[1])
    [c.m(6 + i * 4, -6 + i % 2, ['ab', 'ab', 'bb', ' b'], {'a': BLUE[5], 'b': BLUE[3]}) for i in range(3)]; c.r(5, -8, 13, 1, WOOD[3])
    lantern(c, -4, -8); eaves(c, -33, -16, 66); slope(c, SLATE, -42, -14, 37, 6, seed=11); sign(c, -17, -27, 34, 10, BLUE, ['  aaa   a', ' aabaaaaa', '  aaa   a'], {'a': WHITE[5], 'b': INK})
@art('h_lifeboat', 'hartley', depth=22)
def lifeboat(c):
    def wallfn(m):
        t = C(); wall(t, -33, -52, 66, 62, 'boards', WHITE, 3); t.a[~m & (YY < -18)] = 0; c.put(t)
    t = C(); wall(t, -33, -52, 66, 62, 'boards', WHITE, 3); t.a[YY < -18] = 0; c.put(t); gable(c, RED, -52, -22, 36, wallfn, BLUE, seed=5)
    m = rect(-22, -18, 44, 28) & (oval(0, -6, 22, 14) | (YY > -6)); c.fill(rect(-24, -20, 48, 30) & (oval(0, -6, 24, 16) | (YY > -6)), BLUE[2]); c.fill(m, INDIGO[0])
    c.poly([(-15, -6), (15, -6), (11, 6), (4, 10), (-4, 10), (-11, 6)], BLUE[3]); c.poly([(-15, -6), (0, -6), (0, 10), (-4, 10), (-11, 6)], BLUE[4]); c.r(-16, -8, 32, 3, ORANGE[3]); c.r(-16, -8, 32, 1, ORANGE[5]); c.r(-1, -5, 2, 15, CREAM[5]); c.r(-7, -14, 14, 6, WHITE[4]); c.r(-5, -13, 4, 3, BLUE[2]); c.r(2, -13, 4, 3, BLUE[2])
    H_.buoy(c, 0, -31); lantern(c, 27, -8); c.glowr(-5, -13, 4, 3); c.glowr(2, -13, 4, 3)
@art('h_smoke', 'hartley', depth=20)
def smokehouse(c):
    wall(c, -27, -20, 54, 30, 'planks', DARKWOOD, 8); door(c, 0, ORANGE, arch=False, stone=None); [(c.r(x, -12, 11, 8, IRON[0]), [c.m(x + 1 + i * 4, -11, ['a', 'b', 'a'], {'a': GOLD[3], 'b': GOLD[4]}) for i in range(3)], c.glowr(x, -12, 11, 8, GLOW['fire'])) for x in (-22, 12)]
    eaves(c, -27, -20, 54); slope(c, WOOD, -44, -18, 31, 5, seed=13)
    for x in (-13, 7): c.r(x, -52, 8, 9, DARKWOOD[2]); c.r(x, -52, 1, 9, DARKWOOD[4]); c.r(x - 2, -54, 12, 3, WOOD[3]); c.r(x - 2, -54, 12, 1, WOOD[5]); c.smoke(x + 4, -56, 1)

# ---- Round the harbour
def pot(c, x, y):
    c.r(x, y - 1, 15, 2, WOOD[2]); m = rect(x, y - 9, 15, 9) & (oval(x + 7.5, y - 1, 7.5, 8.5)); c.fill(m, INDIGO[0]); c.fill(m & ((XX + YY) % 4 == 0), STRAW[4]); c.fill(m & ((XX - YY) % 4 == 0), STRAW[2]); [c.fill(oval(x + 7.5, y - 1, 7.5, 8.5) & ~oval(x + 7.5, y - .2, 6.6, 7.8) & (YY < y), WOOD[4])]; c.r(x + 7, y - 9, 1, 9, WOOD[3]); c.r(x, y - 2, 15, 1, WOOD[4])
@art('pots', 'hartley', depth=5)
def pots(c): pot(c, -16, -5); pot(c, 1, -4); pot(c, -8, -12); pot(c, -20, 5); pot(c, -3, 6); c.ball(17, 3, 3, 3, ORANGE, False); c.line(13, 5, 18, 7, STRAW[4])
@art('fishCrates', 'hartley', depth=5)
def fishcrates(c):
    for x, y, R in ((-20, -3, BLUE), (1, -2, TEAL), (-11, 5, BLUE)):
        c.box(x, y, 18, 7, WOOD, 0, 3); c.r(x + 1, y - 5, 16, 5, WHITE[4]); c.r(x, y - 6, 18, 1, WOOD[5]); c.r(x, y - 5, 1, 5, WOOD[4]); c.r(x + 17, y - 5, 1, 5, WOOD[2])
        [c.m(x + 2 + i * 5, y - 5 + i % 2, ['aab b', 'aabbb', ' cc b'], {'a': R[5], 'b': R[3], 'c': R[4]}) for i in range(3)]
def dinghy(R):
    def f(c):
        c.poly([(-22, -7), (17, -8), (24, -10), (20, 1), (12, 6), (-14, 6), (-20, 2)], R[3]); c.poly([(-21, 0), (20, 0), (12, 6), (-14, 6)], R[1]); c.poly([(-22, -7), (17, -8), (24, -10), (22, -6), (-22, -5)], R[5]); c.poly([(-19, -8), (15, -9), (18, -11), (12, -12), (-16, -12)], DARKWOOD[1]); c.r(-19, -9, 34, 1, WOOD[4]); c.r(-16, -13, 28, 1, R[4])
        for x in (-10, 4): c.r(x, -13, 4, 5, WOOD[4]); c.r(x + 3, -13, 1, 5, WOOD[2])
        c.line(-14, -11, 14, -15, WOOD[5]); c.line(14, -15, 18, -16, WOOD[4], 2); c.r(-20, -2, 38, 1, R[4])
    return f
art('dinghyA', 'hartley', depth=5)(dinghy(RED)); art('dinghyB', 'hartley', depth=5)(dinghy(BLUE))
@art('sailboat', 'hartley', depth=5)
def sailboat(c):
    c.poly([(-32, -8), (26, -9), (35, -13), (29, 0), (20, 6), (-22, 6), (-29, 2)], TEAL[2]); c.poly([(-30, 1), (28, 1), (20, 6), (-22, 6)], TEAL[0]); c.poly([(-32, -8), (26, -9), (35, -13), (33, -8), (-31, -6)], CREAM[5]); c.r(-29, -4, 58, 1, TEAL[4]); c.poly([(-28, -9), (24, -10), (28, -12), (-24, -12)], WOOD[3])
    c.r(0, -62, 3, 52, WOOD[2]); c.r(0, -62, 1, 52, WOOD[5]); c.poly([(-3, -58), (-3, -16), (-30, -16)], RED[3]); c.poly([(-3, -58), (-3, -16), (-12, -16)], RED[4]); [c.line(-4, y, -3 - (y + 58) * .62, y + 1, RED[2]) for y in (-46, -36, -26)]; c.r(-31, -15, 32, 2, WOOD[4]); c.poly([(5, -54), (5, -15), (29, -14)], CREAM[4]); c.poly([(5, -54), (5, -15), (13, -15)], CREAM[5]); c.m(3, -66, ['aab ', 'aaab', 'aab '], {'a': GOLD[5], 'b': GOLD[3]})
@art('anchor', 'hartley', depth=4)
def anchor(c):
    c.r(-1, -20, 3, 25, IRON[2]); c.r(-1, -20, 1, 25, IRON[4]); c.r(-7, -14, 15, 3, IRON[2]); c.r(-7, -14, 15, 1, IRON[4]); c.fill(oval(.5, -22, 4, 4) & ~oval(.5, -22, 2, 2), IRON[3]); c.fill(oval(.5, -4, 12, 11) & ~oval(.5, -6, 9, 9) & (YY > -5), IRON[2]); c.poly([(-14, -2), (-9, -8), (-7, -2)], IRON[3]); c.poly([(15, -2), (10, -8), (8, -2)], IRON[1])
@art('buoys', 'hartley', depth=4)
def buoys(c):
    for x, y, R in ((-6, 2, RED), (5, 3, GOLD), (0, -7, GREEN)): c.ball(x, y, 6, 6.5, R); c.r(x - 5, y, 11, 2, WHITE[4]); c.r(x - 1, y - 8, 2, 2, IRON[2])
@art('fall', 'hartley', frames=6, shadow=None, outline=False)
def fall(c, f):
    """The Hart, dropping off a terrace: two tiles wide."""
    r = random.Random(3)
    for x in range(-22, 22):
        a = r.randrange(24); edge = 1 if abs(x + .5) > 20 else 0
        for y in range(-22, 13):
            q = (y - f * 4 + a) % 24; k = 5 if q < 3 else 4 if q < 8 else 3 if q < 17 else 2; c.p(x, y, (BLUE[max(1, k - 1 - edge)]) if y > -20 else BLUE[4])
    for x in range(-24, 25, 6): h = 3 + (x * 7 + f * 5) % 4; c.el(x, 13, 5, h, WHITE[5]); c.el(x + 1, 15, 4, 2, BLUE[5])
    c.r(-22, -22, 44, 1, WHITE[5])
@art('trapdoor', 'hartley', depth=1)
def trapdoor(c): c.planks(-9, -5, 18, 13, WOOD, 5, 3); c.r(-9, -5, 18, 1, WOOD[5]); c.r(-9, 7, 18, 1, WOOD[0]); c.r(-8, -2, 16, 2, IRON[2]); c.r(-8, 3, 16, 2, IRON[2]); c.fill(oval(5, 1, 3, 3) & ~oval(5, 1, 1.6, 1.6), IRON[4])
@art('caveMouth', 'hartley', depth=2)
def cave(c):
    [stone(c, STONE, x, y, w, h) for x, y, w, h in ((-19, 9, 9, 14), (19, 9, 9, 14), (-16, -4, 9, 12), (16, -4, 9, 12), (-6, -10, 9, 10), (7, -10, 9, 10))]; m = rect(-12, -11, 24, 21) & (oval(0, -1, 12, 11) | (YY > -1)); c.fill(m, INDIGO[0]); c.fill(m & oval(0, 9, 11, 5), INDIGO[1]); c.r(-14, 9, 28, 2, SAND[3])

# ---- Signs and the road
@art('fingerpost', 'common', depth=4)
def fingerpost(c):
    c.r(-2, -40, 4, 44, WHITE[4]); c.r(-2, -40, 1, 44, WHITE[5]); c.r(1, -40, 1, 44, WHITE[2]); c.r(-2, -6, 4, 9, INK); c.ball(0, -42, 3, 3, RED)
    for y, s, n in ((-36, 1, 17), (-27, -1, 16), (-18, 1, 13)):
        P = [(1, y), (1 + n, y), (5 + n, y + 3.5), (1 + n, y + 7), (1, y + 7)]; P = [(X * s, Y) for X, Y in P]; c.poly(P, WHITE[5]); x0 = 3 if s > 0 else -n; [c.r(x0 + i * 4, y + 3, 3, 1, INDIGO[1]) for i in range((n - 1) // 4)]; c.r(min(1 * s, (n + 1) * s), y + 6, n, 1, WHITE[2])
@art('milestone', 'hartley', depth=3)
def milestone(c): stone(c, STONE, 0, 7, 8, 17); [c.r(-4, y, 8, 1, STONE[1]) for y in (-5, -2, 1)]
@art('standing', 'hartley', depth=6)
def standing(c): stone(c, SLATE, 0, 8, 9, 34); c.m(-5, -16, ['a a', ' a ', 'a a'], {'a': SLATE[1]}); c.leaves([(-7, 4, 3), (-5, 6, 2), (4, 6, 3), (6, 3, 2)], GREEN, 3)
@art('busStop', 'common', depth=4)
def bus(c):
    c.r(-1, -34, 3, 38, IRON[2]); c.r(-1, -34, 1, 38, IRON[4]); c.r(-4, 2, 9, 3, STONE[3]); c.r(-9, -43, 19, 14, GREEN[1]); c.r(-8, -42, 17, 12, CREAM[5]); c.m(-6, -40, ['  bbbbbbbbb ', ' bwwbwwbwwb ', ' bwwbwwbwwb ', ' bbbbbbbbbb ', ' bbbbbbbbbb ', '  k     k   '], {'b': RED[3], 'w': BLUE[4], 'k': INK}); c.r(-8, -32, 17, 2, GREEN[3]); c.r(-5, -22, 10, 12, WOOD[2]); c.r(-4, -21, 8, 10, CREAM[4]); [c.r(-3, y, 6, 1, SLATE[2]) for y in (-19, -17, -15, -13)]
@art('siteSign', 'earth', depth=6)
def sitesign(c):
    for x in (-33, 29): c.r(x, -34, 5, 40, WOOD[2]); c.r(x, -34, 1, 40, WOOD[4]); c.r(x + 4, -34, 1, 40, WOOD[0])
    c.r(-37, -40, 74, 32, INDIGO[0]); c.r(-36, -39, 72, 30, INDIGO[2]); c.r(-36, -39, 72, 1, INDIGO[4])
    for x in range(-36, 36): c.r(x, -13, 1, 4, GOLD[4] if (x // 5) % 2 else INK)
    L = {'S': ['aaa', 'a  ', 'aaa', '  a', 'aaa'], 'P': ['aaa', 'a a', 'aaa', 'a  ', 'a  '], 'A': ['aaa', 'a a', 'aaa', 'a a', 'a a'], 'C': ['aaa', 'a  ', 'a  ', 'a  ', 'aaa'], 'D': ['aa ', 'a a', 'a a', 'a a', 'aa '], 'E': ['aaa', 'a  ', 'aa ', 'a  ', 'aaa'], 'O': ['aaa', 'a a', 'a a', 'a a', 'aaa'], 'M': ['a a', 'aaa', 'aaa', 'a a', 'a a'], 'N': ['aa ', 'a a', 'a a', 'a a', 'a a'], 'Y': ['a a', 'a a', ' a ', ' a ', ' a '], 'L': ['a  ', 'a  ', 'a  ', 'a  ', 'aaa'], 'U': ['a a', 'a a', 'a a', 'a a', 'aaa'], 'H': ['a a', 'a a', 'aaa', 'a a', 'a a'], 'I': ['aaa', ' a ', ' a ', ' a ', 'aaa'], 'T': ['aaa', ' a ', ' a ', ' a ', ' a ']}
    def word(w, x, y, col): [c.m(x + i * 4, y, L[ch], {'a': col}) for i, ch in enumerate(w) if ch != ' ']
    word('SPACEDUDE', -12, -34, CREAM[5]); word('LAUNCH SITE', -16, -24, GOLD[4])
    c.m(-32, -36, ['   a   ', '  aaa  ', '  aba  ', '  aaa  ', '  aaa  ', ' raaar ', 'rraaarr', 'rr f rr', '   f   ', '  f f  '], {'a': WHITE[5], 'b': BLUE[3], 'r': RED[3], 'f': GOLD[4]})
    [(c.r(x, -45, 6, 5, IRON[2]), c.r(x + 1, -42, 4, 2, GOLD[5]), c.glowr(x + 1, -42, 4, 2, GLOW['lamp'])) for x in (-22, 16)]; c.light(0, 0, 2.6, 'lamp')
def post(c, x, y=4, h=17):
    for j in range(h): c.r(x, y - h + j, 4, 1, (GOLD[4] if (j // 4) % 2 == 0 else IRON[1])); c.p(x, y - h + j, GOLD[5] if (j // 4) % 2 == 0 else IRON[3])
    c.r(x, y - h - 1, 4, 1, GOLD[5])
@art('siteFence', 'earth', depth=2)
def sitefence(c):
    for y in (-9, -3): c.r(-24, y, 48, 2, WOOD[4]); c.r(-24, y, 48, 1, WOOD[5]); c.r(-24, y + 2, 48, 1, WOOD[1])
    post(c, -14); post(c, 10)
@art('siteFenceV', 'earth', depth=2)
def sitefencev(c): c.r(-1, -22, 2, 24, WOOD[4]); c.r(-1, -22, 1, 24, WOOD[5]); c.r(1, -22, 1, 24, WOOD[1]); post(c, -2, 2, 14)
