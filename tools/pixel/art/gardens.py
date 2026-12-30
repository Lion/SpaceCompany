"""Cottage gardens: walls, gates, flower borders, and what people keep in front of their houses."""
from px import *
from nature import stone, foliage
from village import pal

@art('gwall', 'hartley', depth=3)
def gwall(c):
    c.stones(-12, -4, 24, 11, STONE, 7, 4, 3); c.r(-13, -7, 26, 4, STONE[4]); c.r(-13, -7, 26, 1, STONE[5]); c.r(-13, -4, 26, 1, STONE[1]); [c.r(x, -6, 1, 2, STONE[2]) for x in (-5, 4)]
    c.m(-10, 3, ['ab ', 'bbb'], {'a': LEAF[4], 'b': LEAF[3]})
@art('gwallV', 'hartley', depth=2)
def gwallv(c):
    c.r(-3, -19, 7, 24, STONE[4]); c.r(-3, -19, 1, 24, STONE[5]); c.r(3, -19, 1, 24, STONE[2]); [c.r(-2, y, 5, 1, STONE[2]) for y in (-13, -7, -1)]; c.r(-3, 5, 7, 3, STONE[2])
def post(c, x, y, h, R): c.r(x, y - h, 4, h, R[3]); c.r(x, y - h, 1, h, R[5]); c.r(x + 3, y - h, 1, h, R[1]); c.r(x - 1, y - h - 2, 6, 2, R[4]); c.r(x - 1, y - h - 2, 6, 1, R[5])
@art('ggate', 'hartley', depth=2)
def ggate(c):
    # Standing open, swung back against the left-hand post
    for x in (-12, 8): post(c, x, 6, 13, WHITE)
    for i in range(3): c.r(-8 + i * 2, -6 - i, 1, 11, WHITE[4 - i % 2])
    c.r(-8, -4, 6, 1, WHITE[2]); c.r(-8, 1, 6, 1, WHITE[2])
def arch(bloom, seed):
    def f(c):
        for x in (-13, 10):
            c.r(x, -30, 3, 37, WOOD[3]); c.r(x, -30, 1, 37, WOOD[5]); [c.line(x, y, x + 2, y + 3, WOOD[1]) for y in range(-28, 5, 6)]
        o = oval(0, -29, 14, 12) & ~oval(0, -28, 10, 8) & (YY < -28); c.fill(o, WOOD[3])
        r = random.Random(seed); pts = [(13 * math.cos(a), -29 - 11 * math.sin(a)) for a in np.arange(0, 3.2, .3)] + [(x, y) for x in (-12, 12) for y in (-24, -18, -12, -5, 1)]
        foliage(c, [(x + r.random() * 2 - 1, y, 4.2, 4) for x, y in pts], LEAF, seed, .8)
        for x, y in pts: x, y = round(x) + r.randint(-3, 1), round(y) + r.randint(-3, 1); c.m(x, y, [' a ', 'aba', ' b '], {'a': bloom[4], 'b': bloom[3]})
    return f
art('roseArch', 'hartley', depth=2)(arch(PINK, 4)); art('roseArchW', 'hartley', depth=2)(arch(WHITE, 7))

# A deep, crowded border: tall spires at the back, mounds and little faces in front
def border(cols, seed):
    def f(c):
        r = random.Random(seed); c.el(0, 5, 12.5, 5, DARKWOOD[3]); c.el(0, 4.5, 11.5, 4, DARKWOOD[4])
        for i, x in enumerate((-9, -4, 2, 8)):
            q = cols[(i + seed) % len(cols)]; h = r.randint(13, 17); c.r(x, 3 - h, 1, h, LEAF[2]); [c.r(x - (1 if k > 2 else 0), 3 - h + k, 3 if k > 2 else 1, 1, q[4 if k % 3 == 0 else 3]) for k in range(9)]; c.r(x + 1, 6 - h, 1, 6, q[2])
        foliage(c, [(-8, 3, 5, 4), (0, 3, 6, 4), (8, 3, 5, 4)], GREEN if seed % 2 else LEAF, seed, .8)
        for i, x in enumerate((-10, -5, 0, 5, 9)):
            q = cols[(i * 2 + seed + 1) % len(cols)]; c.m(x - 1, 1 + (i % 2) * 3, [' a ', 'aya', ' b '], {'a': q[4], 'b': q[2], 'y': GOLD[4]})
    return f
art('border0', 'hartley')(border([PINK, INDIGO, WHITE], 1)); art('border1', 'hartley')(border([PURPLE, GOLD, WHITE], 2)); art('border2', 'hartley')(border([RED, GOLD, PINK], 3)); art('border3', 'hartley')(border([BLUE, WHITE, PURPLE], 4))
@art('beans', 'hartley')
def beans(c):
    c.el(0, 6, 11, 4, DARKWOOD[3])
    for x0, x1 in ((-9, 1), (9, -1), (-3, 0), (4, 1)): c.line(x0, 6, x1, -23, WOOD[4], 2)
    foliage(c, [(-7, 1, 4, 4), (6, 2, 4, 4), (-5, -6, 4, 4), (4, -4, 4, 4), (0, 0, 4, 5), (-1, -11, 4, 4), (1, -17, 3, 4)], LEAF, 3, .8)
    [c.m(x, y, ['a', 'a', 'b'], {'a': RED[3], 'b': RED[2]}) for x, y in ((-7, 1), (-3, -6), (3, -9), (5, -2), (1, 2), (0, -15))]
@art('lettuces', 'hartley')
def lettuces(c):
    for x, R in ((-6, LEAF), (6, PURPLE)):
        c.ball(x, 1, 5, 4, R, False); c.m(x - 4, -3, [' a aa a ', 'abaabbab', ' ba  ab '], {'a': R[4], 'b': R[3]})
@art('washing', 'hartley', depth=2)
def washing(c):
    for x in (-23, 20): post(c, x, 7, 30, WOOD)
    c.curve([(-20, -23), (0, -19), (21, -23)], WHITE[4])
    def cloth(x, y, w, h, R): c.r(x, y, w, h, R[4]); c.r(x, y, w, 1, R[5]); c.r(x + w - 2, y + 1, 2, h - 1, R[3]); c.r(x + w // 2 - 1, y + 3, 1, h - 3, R[3]); c.r(x + 1, y - 1, 1, 2, WOOD[4]); c.r(x + w - 2, y - 1, 1, 2, WOOD[4])
    cloth(-18, -22, 11, 15, WHITE); cloth(-5, -20, 6, 9, RED); c.r(-8, -20, 12, 4, RED[4]); c.r(-8, -20, 12, 1, RED[5]); cloth(6, -20, 4, 8, GOLD); cloth(11, -21, 8, 12, BLUE); [c.p(x, y, WHITE[5]) for x, y in ((13, -18), (16, -15), (13, -12))]
@art('birdbath', 'hartley')
def birdbath(c):
    c.ball(0, 7, 7, 3, STONE, False); c.r(-2, -5, 5, 12, STONE[3]); c.r(-2, -5, 1, 12, STONE[5]); c.r(2, -5, 1, 12, STONE[1]); c.ball(0, -6, 10, 5, STONE, False); c.el(0, -7.5, 8, 3, BLUE[2]); c.el(0, -7, 7, 2, BLUE[4]); c.r(-4, -8, 4, 1, WHITE[5])
    c.ball(5, -12, 3, 3, RED, False); c.r(8, -12, 2, 1, GOLD[3]); c.p(6, -13, INK); c.r(1, -11, 3, 1, WOOD[2])
@art('beehive', 'hartley')
def beehive(c):
    for x in (-7, 5): c.r(x, 5, 2, 5, WOOD[2])
    for i, y in enumerate((0, -6, -12)): w = 18 - i * 2; c.box(-w // 2, y, w, 6, WHITE, 3)
    c.poly([(-10, -12), (-6, -17), (6, -17), (10, -12)], SLATE[3]); c.r(-6, -17, 12, 1, SLATE[5]); c.r(-3, 3, 6, 2, DARKWOOD[0]); [c.m(x, y, ['ab'], {'a': GOLD[4], 'b': INK}) for x, y in ((9, -4), (-12, -8), (11, -14))]
@art('barrow', 'hartley')
def barrow(c):
    c.line(-12, -3, 0, 2, WOOD[3], 2); c.r(-6, 3, 2, 6, WOOD[2]); c.ball(8, 6, 4, 4, IRON, False); c.p(8, 6, METAL[4]); c.poly([(-8, -6), (12, -6), (7, 4), (-4, 4)], TEAL[3]); c.r(-8, -6, 20, 1, TEAL[5]); c.poly([(5, -5), (11, -5), (7, 4), (4, 4)], TEAL[2]); c.ball(1, -7, 7, 3, DARKWOOD, False); [c.m(x, -13, BL, {'a': q[4], 'b': LEAF[3], 'y': GOLD[4]}) for x, q in ((-4, PINK), (1, WHITE), (5, PURPLE))]
BL = [' a ', 'aya', ' a ', ' b ', ' b ']
@art('coldframe', 'hartley')
def coldframe(c):
    c.planks(-11, -4, 22, 12, WOOD, 6); c.poly([(-11, -4), (-9, -13), (9, -13), (11, -4)], BLUE[3]); c.poly([(-9, -5), (-7, -12), (-1, -12), (-1, -5)], BLUE[4]); c.line(-6, -6, -3, -11, WHITE[5]); [c.ball(x, -7, 2, 2, LEAF, False) for x in (3, 7)]; c.r(-1, -13, 2, 9, WHITE[4]); c.r(-11, -4, 22, 1, WHITE[5])
@art('gnome', 'hartley')
def gnome(c):
    # Hartley has got the bug: a garden gnome in a space helmet
    c.box(-5, -2, 11, 9, INDIGO, 3); c.r(-5, 3, 11, 1, GOLD[3]); c.r(-5, 7, 4, 2, IRON[2]); c.r(2, 7, 4, 2, IRON[2]); c.ball(.5, -8, 7, 7, WHITE, False); c.el(.5, -8, 5, 5, SKIN[0][3]); c.poly([(-3, -7), (4, -7), (1, 1)], WHITE[5]); c.r(-2, -9, 1, 1, INK); c.r(3, -9, 1, 1, INK); c.poly([(-4, -11), (5, -11), (1, -21)], RED[3]); c.line(-3, -11, 1, -20, RED[4]); c.r(-4, -5, 1, 1, PINK[4])
