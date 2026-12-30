"""The things that stand about in towns: stalls, boats, lamps, fences."""
from px import *
from nature import stone, foliage

FRUIT = [' ab ', 'abbc', 'bbbc', ' cc ']
def goods(c, x, w, kind, R, rows=2):
    """A crate of something, tilted towards you."""
    c.r(x, -8, w, 12, WOOD[1]); c.r(x + 1, -8, w - 2, 11, DARKWOOD[1]); K = {'a': R[5], 'b': R[3], 'c': R[1], 'd': R[4], 'e': R[2]}
    P = dict(round=(FRUIT, 5, 5), leaf=([' ddd ', 'dbabd', 'bdbbc', ' ccc '], 6, 5), long=(['dd  ', 'bbb ', ' bbe', '  ee'], 4, 5), loaf=([' daad ', 'dbdbbe', 'bbbbee', ' eeee '], 7, 5), bun=([' aad ', 'dbbbe', 'eeeee'], 6, 5), fish=(['  aaa  e', 'abbbbb e', ' dddddee', '  ddd  e'], 9, 5))[kind]
    m = max(1, (w - 1) // P[1]); off = (w - m * P[1] + 1) // 2
    for j in range(rows): [c.m(x + off + k * P[1], -9 + j * P[2] + (k % 2 if kind == 'fish' else 0), P[0], K) for k in range(m)]
    c.r(x, 2, w, 2, WOOD[4]); c.r(x, 3, w, 1, WOOD[2])
def posy(c, x, R, tub=TEAL):
    """A bucket of flowers."""
    c.poly([(x, -4), (x + 10, -4), (x + 9, 4), (x + 1, 4)], tub[3]); c.r(x, -4, 10, 1, tub[5]); c.r(x + 1, -3, 1, 6, tub[4]); c.r(x + 7, -3, 2, 7, tub[2])
    for i, (a, b) in enumerate(((1, -8), (5, -9), (-1, -5), (3, -6), (7, -5))): c.m(x + a, b, [' ab ', 'abyb', ' bc ', 'g g '], {'a': R[5], 'b': R[4], 'c': R[2], 'y': GOLD[4], 'g': LEAF[3]})
def stall(R, stock, W_=CREAM, wood=WOOD, extra=None, board=None):
    def f(c):
        for x in (-42, 39): c.r(x, -22, 3, 32, wood[2]); c.r(x, -22, 1, 32, wood[4]); c.r(x + 2, -22, 1, 32, wood[1])
        c.r(-39, -18, 78, 16, DARKWOOD[0]); n = len(stock); w = 78 // n
        for i, q in enumerate(stock): q(c, -39 + i * w, w) if callable(q) else goods(c, -39 + i * w, w, *q)
        c.planks(-43, 4, 86, 9, wood, 8, 4); c.r(-44, 3, 88, 2, wood[5]); c.r(-44, 5, 88, 1, wood[1]); c.r(-43, 12, 86, 1, wood[1])
        c.r(-11, 6, 22, 6, wood[1]); c.r(-10, 6, 20, 5, CREAM[4]); c.r(-10, 6, 20, 1, CREAM[5]); c.m(-7, 8, board or ['aaa aa aaaa aa'], {'a': wood[2]})
        c.dim(rect(-39, -10, 78, 4), .72)
        for j in range(24):                                              # cloth, drooping to a scalloped hem
            y = -34 + j; t = min(1, j / 18); x0 = round(-41 - 5 * t ** .7)
            for x in range(x0, -x0):
                s, i = divmod(x + 47, 9); i2 = min(i, 8 - i)
                if j >= 20 and j - 20 > (0, 2, 3, 3, 3)[i2]: continue
                q = W_ if s % 2 else R; k = 4 if t < .2 else 3 if t < .8 else 2
                if s % 2: k = min(5, k + 1)
                if i == 8 or j == 19: k -= 1
                if i in (1, 2) and .2 <= t < .45: k = min(5, k + 1)
                if x > -x0 - 7: k -= 1
                c.p(x, y, q[max(1, k)])
        c.r(-41, -34, 82, 1, R[5]); 
        for x in (-37, 34): c.r(x, -9, 3, 1, IRON[2]); c.r(x, -8, 3, 4, GOLD[4]); c.p(x, -8, GOLD[5]); c.r(x, -4, 3, 1, IRON[1]); c.glowr(x, -8, 3, 4, GLOW['lamp'])
        c.glow(rect(-39, -9, 78, 12) & (c.a[..., 3] > 0), (255, 214, 150)) if False else None
        if extra: extra(c)
        c.light(0, 12, 2.6, 'lamp')
    return f
S = dict(depth=10)
art('stall_veg', 'hartley', **S)(stall(GREEN, [('round', RED), ('leaf', LEAF), ('long', ORANGE), ('round', PURPLE), ('round', GOLD)]))
def cheese(c, x, w): goods(c, x, w, 'bun', WOOD, 0); c.poly([(x + 2, 1), (x + 2, -5), (x + 8, -8), (x + 14, -5), (x + 14, 1)], GOLD[3]); c.poly([(x + 2, -5), (x + 8, -8), (x + 14, -5)], GOLD[5]); c.r(x + 4, -3, 2, 2, GOLD[2]); c.r(x + 9, -1, 3, 1, GOLD[2]); c.r(x + 9, -4, 2, 1, GOLD[2])
art('stall_bread', 'hartley', **S)(stall(ORANGE, [('loaf', STRAW), ('bun', WOOD), cheese, ('loaf', WOOD), ('bun', STRAW)]))
def ice(R): return lambda c, x, w: (c.r(x, -8, w, 12, WHITE[4]), [c.r(x + (i * 7) % w, -7 + i * 2, 2, 1, BLUE[4]) for i in range(5)], c.m(x + 2, -7, ['   aaaa    e', ' aabbbbb  ee', 'aobbbbbbbee ', ' ddddddd ee ', '   ddd    e '], {'a': R[5], 'b': R[3], 'd': WHITE[4] if R is BLUE else R[4], 'e': R[2], 'o': INK}), c.m(x + 5, -1, [' aaaa e', 'obbbbee', ' ddd  e'], {'a': R[5], 'b': R[3], 'd': R[4], 'e': R[2], 'o': INK}), c.r(x, 2, w, 2, WHITE[3]))
art('stall_fish', 'hartley', **S)(stall(BLUE, [ice(BLUE), ice(PINK), ice(SLATE), ice(ORANGE), ice(BLUE)]))
art('stall_flowers', 'hartley', **S)(stall(PINK, [(lambda c, x, w, R=R, T=T: (c.r(x, -8, w, 12, DARKWOOD[1]), posy(c, x + 2, R, T))) for R, T in ((GOLD, BLUE), (PINK, TEAL), (WHITE, RED), (PURPLE, GOLD), (RED, INDIGO))]))
def fryer(c, x, w): c.box(x, -6, w, 10, METAL, 3); c.r(x + 2, -8, w - 4, 2, GOLD[3]); c.r(x + 2, -8, w - 4, 1, GOLD[5]); c.r(x + 3, -2, 2, 2, RED[3]); c.r(x + 8, -2, 2, 2, GREEN[3])
def chips(c, x, w): c.r(x, -8, w, 12, DARKWOOD[1]); [(c.poly([(x + o, -4), (x + o + 6, -4), (x + o + 5, 3), (x + o + 1, 3)], WHITE[4]), c.r(x + o + 1, -1, 4, 1, BLUE[3]), [c.r(x + o + i, -7 + (i * 5) % 3, 1, 4, GOLD[4 + i % 2]) for i in range(1, 6)]) for o in (1, 8)]
art('stall_chips', 'hartley', **S)(stall(GOLD, [chips, chips, chips, chips, fryer], extra=lambda c: c.smoke(30, -14, -.5)))
stall_ = stall

@art('well', 'hartley', depth=8)
def well(c):
    for x in (-15, 12): c.r(x, -16, 3, 20, WOOD[2]); c.r(x, -16, 1, 20, WOOD[4]); c.r(x + 2, -16, 1, 20, WOOD[1])
    r = random.Random(4)
    for y in range(0, 12):
        for x in range(-18, 18):
            if ((x + .5) / 18) ** 2 + (max(0, y - 5) / 7) ** 2 > 1: continue
            row = y // 4; q = (x + 40 + row * 4) % 9; u = (x + 18) / 36; k = 4 if u < .22 else 3 if u < .66 else 2
            if ((x + 40 + row * 4) // 9 * 7 + row * 5) % 4 == 0: k = max(2, k - 1)
            c.p(x, y, STONE[1 if q == 0 or y % 4 == 3 else min(5, k + 1) if y % 4 == 0 else k])
    c.el(0, 0, 18, 6, STONE[4]); c.fill(oval(0, 0, 18, 6) & ~oval(0, 1, 18, 6), STONE[5]); c.el(0, .5, 14, 4, INDIGO[0]); c.el(0, 1.6, 12.6, 2.8, BLUE[2]); c.r(-7, 1, 6, 1, BLUE[4]); c.r(2, 2, 5, 1, BLUE[3])
    c.r(-12, -12, 24, 2, WOOD[2]); c.r(-12, -12, 24, 1, WOOD[4]); c.r(15, -13, 4, 2, IRON[3]); c.r(18, -13, 2, 5, IRON[2]); c.r(-1, -10, 1, 6, CREAM[2]); c.box(-4, -5, 7, 6, WOOD, 1); c.r(-4, -3, 7, 1, METAL[3])
    m = (YY >= -31) & (YY < -14) & (np.abs(XX + .5) < 14 + (YY + 31) * .4); c.tiles(m, TEAL, 6, 4, 3); c.r(-14, -32, 28, 1, TEAL[5]); c.r(-14, -31, 28, 1, TEAL[4])
def basin(c, R, rx=24, ry=11, y=4):
    c.el(0, y + 5, rx, ry, R[1]); c.fill(oval(0, y + 5, rx, ry) & (XX < 4), R[2]); c.fill(oval(0, y + 5, rx, ry) & (XX < -12), R[3]); c.fill(oval(0, y + 5, rx, ry) & ((XX + 60) % 12 == 0) & (YY > y + 4), R[1]); c.el(0, y, rx, ry, R[4]); c.fill(oval(0, y, rx, ry) & ~oval(0, y + 1, rx, ry), R[5]); c.el(0, y + .5, rx - 4, ry - 3, R[2]); 
def water(c, f, rx=20, ry=7.4, y=5.4, R=BLUE):
    m = oval(0, y, rx, ry) & oval(0, y - .9, rx, ry - .6); c.fill(oval(0, y, rx, ry), R[1]); c.fill(m, R[3]); 
    t = (f % 6) / 6
    for k in range(2):
        q = 5 + ((t + k * .5) % 1) * (rx - 5); a = oval(0, y, q, q * ry / rx) & ~oval(0, y, q - 1.4, (q - 1.4) * ry / rx) & m; c.fill(a & ((XX * 3 + YY) % 7 < 5), R[4] if q < rx * .75 else R[3])
    [c.r(x, yy, 3, 1, R[5]) for x, yy in ((-13 + f % 2, y - 2), (9, y + 3 - f % 2), (-6, y + 4))]
@art('fountain_hartley', 'hartley', frames=6, depth=6)
def fountain(c, f):
    basin(c, STONE); water(c, f); c.tube(-3, -10, 6, 15, STONE); c.r(-5, 3, 10, 2, STONE[3]); c.el(0, -10, 12, 4.5, STONE[2]); c.el(0, -12, 12, 4.5, STONE[4]); c.el(0, -11.6, 9.6, 3.2, BLUE[3]); c.tube(-2, -20, 4, 9, STONE); c.ball(0, -21, 3.4, 3, GOLD)
    for s in (-1, 1):                                                    # arcs of water
        for t in range(9): q = t / 8; x = s * (1 + 6 * q); y = -23 + 11 * q * q - 5 * q; c.r(round(x) - 1, round(y), 2, 2, BLUE[5 if (t + f) % 3 == 0 else 4])
        for t in range(12): q = t / 11; x = s * (10 + 4 * q); y = -11 + 15 * q * q; c.r(round(x), round(y), 1 + (t % 3 == 0), 2, BLUE[5 if (t + f) % 3 == 0 else 4])
        c.r(s * 14 - 2, 4 + f % 2, 4, 1, WHITE[5])
@art('lampPost', 'common', depth=4)
def lamp(c):
    I = IRON; c.r(-1, -22, 3, 23, I[1]); c.r(-1, -22, 1, 23, I[3]); c.r(1, -22, 1, 23, I[0]); c.r(-3, -1, 7, 1, I[3]); c.r(-3, 0, 7, 2, I[1]); c.r(-2, -9, 5, 2, I[2]); c.r(-2, -21, 5, 1, I[3])
    c.r(-4, -32, 9, 9, GOLD[3]); c.r(-3, -23, 7, 1, I[1]); c.r(-3, -31, 3, 7, GOLD[4]); c.r(-2, -30, 2, 4, GOLD[5]); c.r(-4, -32, 1, 9, I[2]); c.r(4, -32, 1, 9, I[0]); c.r(1, -32, 1, 9, I[1]); c.glowr(-3, -32, 7, 9, GLOW['lamp'])
    for j, w in enumerate((3, 5, 9, 11)): c.r(-(w // 2), -36 + j, w, 1, I[2]); c.p(-(w // 2) + 1, -36 + j, I[4])
    c.r(-5, -33, 11, 1, I[1]); c.r(0, -38, 1, 2, I[3]); c.light(0, 2, 2.7, 'lamp')
@art('bench', 'common', depth=6)
def bench(c):
    for x in (-16, 13): c.r(x, -14, 3, 18, IRON[1]); c.r(x, -14, 1, 18, IRON[3]); c.r(x - 1, -5, 1, 3, IRON[2])
    for y, k in ((-15, 4), (-11, 4), (-5, 4)): c.r(-18, y, 36, 3, WOOD[3]); c.r(-18, y, 36, 1, WOOD[5]); c.r(-18, y + 2, 36, 1, WOOD[1]); c.r(15, y + 1, 3, 1, WOOD[2])
    c.r(-19, -5, 38, 3, WOOD[4]); c.r(-19, -5, 38, 1, WOOD[5]); c.r(-19, -2, 38, 2, WOOD[2]); c.r(-19, 0, 38, 1, WOOD[0])
    for x in (-17, 14): c.r(x, 1, 3, 4, IRON[1]); c.r(x, 1, 1, 4, IRON[3]); [c.p(x + 1, y, IRON[4]) for y in (-14, -10)]
def barrel(c, x, y, R=WOOD, hoop=METAL, h=14, top=None):
    for i in range(12):
        t = (i + .5) / 12; b = round(1.6 * math.sin(math.pi * t)); k = 2 if t < .1 else 4 if t < .3 else 3 if t < .62 else 2 if t < .86 else 1; c.r(x + i, y - h, 1, h + b, R[k])
    for i in (3, 7, 10): c.r(x + i, y - h + 1, 1, h, R[1])
    for yy in (-h + 3, -3): [c.r(x + i, y + yy + round(1.6 * math.sin(math.pi * (i + .5) / 12)), 1, 2, hoop[4 if 2 <= i < 5 else 3 if i < 8 else 1]) for i in range(12)]
    c.el(x + 6, y - h, 6, 2.6, R[5]); c.el(x + 6, y - h + .4, 5, 1.9, (top or R)[1 if top else 3]); 
    if top: c.el(x + 6, y - h + .4, 4, 1.4, top[3]); c.r(x + 4, y - h, 2, 1, top[5])
@art('barrels', 'common', depth=6)
def barrels(c): barrel(c, -30, 2); barrel(c, 3, 1, h=13); barrel(c, -15, 5); c.box(17, -5, 12, 9, WOOD, 3); [c.ball(19.5 + i * 3.5, -7, 2.2, 2.2, RED, False) for i in range(3)]; barrel(c, 3, 5) if False else None
@art('campfire', 'common', frames=6, depth=4)
def campfire(c, f):
    c.el(0, 4, 11, 5, DARKWOOD[0])
    for i in range(6): a = math.pi + i * math.pi / 5; stone(c, STONE, round(9.5 * math.cos(a)), round(2 + 4 * math.sin(a)) + 1, 3.2, 5)
    c.line(-7, 6, 6, 1, WOOD[2], 3); c.line(-7, 5, 6, 0, WOOD[4]); c.line(7, 6, -5, 1, WOOD[1], 3); c.line(6, 5, -5, 0, WOOD[3])
    s = [0, 1, 1, 0, -1, -1][f]; hgt = [17, 19, 16, 18, 20, 17][f]
    c.poly([(-6, 4), (-7, -2), (-3 + s, -hgt * .55), (-2, -6), (s, -hgt), (3, -7), (5 + s, -hgt * .6), (7, -1), (5, 4)], ORANGE[2]); c.poly([(-4, 4), (-4, -2), (s, -hgt * .7), (4, -2), (4, 4)], ORANGE[4]); c.poly([(-2, 4), (-2, 0), (s * .5, -hgt * .4), (2, 0), (2, 4)], GOLD[5]); c.r(-3 - s, -hgt - 2 + f % 3, 1, 1, GOLD[4])
    for x in (-8, 0, 8): stone(c, STONE, x, 10 - abs(x) // 4, 4, 5)
    c.light(0, 2, 3.2, 'fire')
def pal(c, x, y, h, w=3): c.r(x, y - h, w, h, WHITE[4]); c.r(x, y - h, 1, h, WHITE[5]); c.r(x + w - 1, y - h + 1, 1, h - 1, WHITE[2]); c.p(x + 1, y - h - 1, WHITE[5])
@art('fence', 'hartley', depth=2)
def fence(c):
    for y in (-6, -1): c.r(-13, y, 26, 2, WHITE[3]); c.r(-13, y, 26, 1, WHITE[4]); c.r(-13, y + 2, 26, 1, WHITE[1])
    for x in range(-11, 12, 5): pal(c, x, 3, 11)
def fencev(top, n):
    def f(c):
        c.r(-1, top, 2, 11 - top, WHITE[3]); c.r(-1, top, 1, 11 - top, WHITE[4])
        for i in range(n): y = top + 11 + i * 12; c.r(-2, y - 11, 4, 11, WHITE[4]); c.r(-2, y - 11, 1, 11, WHITE[5]); c.r(1, y - 10, 1, 10, WHITE[2]); c.r(-1, y - 12, 2, 1, WHITE[5])
    return f
art('fenceV', 'hartley', depth=2)(fencev(-33, 4)); art('fenceVs', 'hartley', depth=2)(fencev(-9, 2))
@art('potPlant', 'hartley', depth=3)
def potplant(c):
    for x, y, l in ((-1, -5, -6), (0, -5, 5), (0, -7, -2), (1, -6, 2), (-1, -3, -7), (1, -3, 7)): c.line(x, y + 2, x + l, y - 9 + abs(l), LEAF[2], 3); c.line(x, y, x + l, y - 9 + abs(l), LEAF[4])
    c.poly([(-6, -4), (6, -4), (4, 4), (-4, 4)], RED[3]); c.r(-7, -6, 14, 3, RED[4]); c.r(-7, -6, 14, 1, RED[5]); c.r(-7, -3, 14, 1, RED[1]); c.r(-4, -2, 1, 5, RED[4]); c.r(3, -2, 2, 5, RED[2])
@art('moorPost', 'hartley', depth=3)
def moor(c):
    c.tube(-4, -11, 8, 14, DARKWOOD, 2); c.r(-4, -11, 8, 2, WHITE[4]); c.el(0, -11, 4, 2, WHITE[5])
    for y in (-5, -3, -1): c.r(-5, y, 10, 2, STRAW[3]); c.r(-5, y, 10, 1, STRAW[5]); c.r(2, y + 1, 3, 1, STRAW[1])
@art('nets', 'hartley', depth=3)
def nets(c):
    for x in (-23, 20): c.r(x, -20, 3, 22, WOOD[2]); c.r(x, -20, 1, 22, WOOD[4]); c.r(x - 1, -21, 5, 2, WOOD[4])
    c.r(-22, -18, 44, 2, WOOD[3]); c.r(-22, -18, 44, 1, WOOD[5])
    for x in range(-19, 20):
        d = round(2.4 * math.sin((x + 19) / 38 * math.pi * 3)); 
        for y in range(-16, -2 + d):
            if (x + y) % 5 == 0 or (x - y) % 5 == 0: c.p(x, y, STRAW[4] if y < -8 else STRAW[2])
        c.p(x, -2 + d, STRAW[1])
    for x, y, R in ((-14, -7, ORANGE), (-3, -10, GOLD), (8, -6, ORANGE), (15, -10, BLUE)): c.ball(x, y, 2.6, 2.6, R, False)
def boat(R):
    def f(c):
        P = [(-33, -10), (30, -10), (33, -15), (27, -1), (19, 4), (-24, 4), (-31, -2)]; c.poly(P, R[3]); c.poly([(-33, -2), (28, -2), (19, 4), (-24, 4)], R[1]); c.r(-30, -5, 58, 1, R[1]); c.r(-32, -9, 62, 2, R[4]); c.poly([(-28, 1), (24, 1), (19, 4), (-24, 4)], CREAM[3])
        c.poly([(-32, -13), (-24, -16), (18, -16), (33, -16), (30, -11), (-33, -11)], WOOD[2]); c.r(-29, -14, 52, 2, WOOD[3]); c.r(-33, -11, 63, 2, CREAM[5]); c.r(-33, -9, 62, 1, CREAM[2]); c.line(29, -11, 33, -17, CREAM[5], 2)
        c.r(-7, -24, 20, 13, CREAM[4]); c.r(9, -24, 4, 13, CREAM[3]); c.r(-9, -28, 24, 5, R[3]); c.r(-9, -28, 24, 1, R[5]); c.r(-9, -24, 24, 1, R[1]); c.pane(-5, -21, 5, 6, WHITE, False, sill=False); c.pane(3, -21, 5, 6, WHITE, False, sill=False)
        c.r(-18, -34, 2, 22, WOOD[2]); c.r(-18, -34, 1, 22, WOOD[4]); c.m(-16, -34, ['abbb   ', 'aabbbbb', 'abbbb  ', 'ab     '], {'a': GOLD[5], 'b': GOLD[3]}); c.line(-17, -31, -31, -12, IRON[3]); [c.ball(x, -13, 2.6, 2.4, ORANGE, False) for x in (-26, -22)]
        m = oval(20, -5, 4.4, 4.4) & ~oval(20, -5, 1.7, 1.7); c.fill(m, WHITE[5]); c.fill(m & ((np.abs(XX - 20) < 1.2) | (np.abs(YY + 5) < 1.2)), RED[3]); c.m(-22, -7, ['aa a a aa a aa'], {'a': CREAM[5]})
    return f
art('boatGus', 'hartley', depth=6)(boat(BLUE)); art('boatMabel', 'hartley', depth=6)(boat(RED))
@art('shack', 'hartley', depth=14)
def shack(c):
    c.planks(-21, -10, 44, 17, WOOD, 5, 6); c.r(-21, 5, 44, 2, WOOD[0]); c.r(-14, -7, 11, 14, DARKWOOD[1]); c.planks(-13, -6, 9, 13, TEAL, 3, 2); c.p(-6, 1, GOLD[4]); c.pane(6, -6, 9, 7, WOOD); c.dim(rect(-21, -10, 44, 4), .66)
    m = (YY >= -26) & (YY < -8) & (np.abs(XX) < 25 - (-8 - YY) * .14); c.fill(m, BLUE[3]); c.fill(m & (XX % 5 == 0), BLUE[4]); c.fill(m & (XX % 5 == 4), BLUE[2]); c.fill(m & (YY < -24), BLUE[5]); c.fill(m & (YY > -10), BLUE[1]); c.poly([(3, -22), (14, -23), (15, -15), (4, -14)], RED[3]); c.line(4, -15, 15, -16, RED[1]); c.dim(m & (XX > 17), .82)
@art('telescope', 'hartley', depth=3)
def telescope(c):
    for x in (-5, 5): c.line(0, -10, x, 4, IRON[2], 2); c.line(0, -10, x, 3, IRON[3])
    c.r(-1, -10, 2, 13, IRON[1]); c.line(5, -11, -5, -25, TEAL[1], 7); c.line(4, -12, -5, -25, TEAL[3], 4); c.line(2, -13, -6, -24, TEAL[5], 1); c.line(-5, -25, -7, -28, GOLD[3], 7); c.line(-7, -26, -9, -28, GOLD[5], 1); c.r(3, -11, 4, 4, GOLD[3]); c.ball(0, -11, 3, 3, GOLD)
@art('satellite', 'hartley', depth=3)
def satellite(c):
    for x in (-23, 8): c.r(x, -6, 14, 10, WHITE[3]); [c.r(x + 1 + i * 4, -5 + j * 4, 3, 3, BLUE[2 + (i + j) % 2]) for i in range(3) for j in range(2)]; c.p(x + 1, -5, BLUE[5]); c.p(x + 9, -1, BLUE[5])
    c.box(-8, -8, 15, 13, GOLD, 4); c.r(-5, -5, 5, 4, IRON[1]); c.r(-4, -4, 2, 1, GREEN[4]); c.line(3, -12, 8, -18, IRON[3]); c.ball(8, -18, 2, 2, RED, False); c.m(-12, 5, ['  aa   aaa  aa ', 'aabbaabbbaabbaa'], {'a': SAND[3], 'b': SAND[2]})
@art('gmStone', 'hartley', depth=3)
def gmstone(c): stone(c, STONE, 0, 5, 9, 18); c.m(-4, -5, ['aaa  a a', 'a    aaa', 'a a  a a', 'aaa  a a'], {'a': STONE[1]}); c.m(-9, 2, ['ab a ', 'bbbab'], {'a': LEAF[4], 'b': LEAF[2]})
@art('bottle', 'hartley', depth=2)
def bottle(c): c.line(-3, 1, 3, -2, TEAL[3], 5); c.line(-4, 0, 2, -3, TEAL[5]); c.line(4, -3, 6, -4, TEAL[2], 3); c.r(7, -6, 2, 2, WOOD[4]); c.line(-3, 1, 1, 0, CREAM[5], 2); c.p(-1, 1, RED[3])
@art('logbook', 'hartley', depth=2)
def logbook(c):
    c.r(-7, -4, 14, 8, RED[1]); c.r(-6, -5, 13, 7, CREAM[4]); c.r(-6, -5, 13, 1, CREAM[5]); c.r(0, -5, 1, 7, CREAM[2]); [c.r(x, y, 4, 1, SLATE[3]) for x in (-5, 2) for y in (-3, -1)]; c.r(8, -7, 3, 5, GOLD[4]); c.r(8, -8, 3, 1, IRON[2]); c.r(8, -2, 3, 1, IRON[1]); c.glowr(8, -7, 3, 5); c.light(8, -2, 1.2, 'lamp')
@art('questCat', 'hartley', depth=3)
def cat(c):
    c.ball(1, -1, 9, 5.5, ORANGE, False); [c.r(x, -6, 2, 4, ORANGE[2]) for x in (0, 4, 8)]; c.line(9, 0, 12, -7, ORANGE[3], 3); c.r(11, -9, 3, 2, ORANGE[5]); c.ball(-6, -5, 6, 5.4, ORANGE, False); c.m(-12, -12, ['a     a', 'ba   ab', 'bbbbbbb'], {'a': ORANGE[4], 'b': ORANGE[3]}); c.r(-7, -10, 2, 3, ORANGE[2]); c.r(-9, -5, 1, 2, INK); c.r(-4, -5, 1, 2, INK); c.r(-8, -3, 4, 2, CREAM[5]); c.p(-6, -3, PINK[3]); [c.r(x, 3, 3, 2, CREAM[5]) for x in (-6, 1, 6)]
# Oil: a puddle that has come up through the ground by itself. Glossy black, no two the same shape, with a bubble now and then
TAR = [(16, 12, 26), (27, 21, 40), (44, 36, 62), (78, 70, 108)]
def puddle(blobs, bubbles, shine=(), k=1):
    m = np.zeros_like(XX, bool)
    for x, y, rx, ry in blobs: m |= oval(x * k, y * k, rx * k, ry * k)
    def f(c, t=0):
        rim = lambda dx, dy: np.roll(np.roll(m, dy, 0), dx, 1); wet = (m | rim(1, 0) | rim(-1, 0) | rim(0, 1)) & ~m
        c.fill(wet, (58, 44, 44)); c.fill(m, TAR[1]); c.fill(m & ~rim(0, 1), TAR[0]); c.fill(m & ~rim(0, -1), TAR[2])
        for x, y, w in shine: c.r(x, y, w, 1, TAR[3]); c.r(x + 1, y + 1, max(1, w - 3), 1, TAR[2])
        for i, (x, y, r) in enumerate(bubbles):
            q = (t + i * 3) % 8
            if q in (1, 2): c.r(x, y, 2, 1, TAR[3])
            elif q in (3, 4, 5): c.el(x + .5, y - .5, r, r * .85, TAR[2]); c.el(x + .5, y - 1, r - .8, r * .6, TAR[1]); c.p(x - (r > 2), y - round(r * .7), WHITE[4])
            elif q == 6: [c.p(x + d, y - abs(d) % 2, TAR[3]) for d in (-2, 0, 3)]
    return f
SEEPS = [([(-2, 1, 9, 4.6), (5, 3, 6.5, 3.4), (-7, 4, 4, 2)], [(-4, 1, 2), (5, 3, 1.6)], [(-8, -2, 6)]),
         ([(1, 0, 8, 4), (-5, 3, 6.5, 3.4), (8, 3, 4, 2)], [(2, 0, 2), (-6, 3, 1.6)], [(-3, -3, 6)]),
         ([(0, 2, 10, 3.8), (-3, -1, 5, 3.2), (6, 5, 4.6, 2)], [(4, 2, 2), (-3, 0, 1.6)], [(-7, -1, 5)])]
for i, a in enumerate(SEEPS): art(f'oil{i}', 'hartley', frames=8, outline=False, shadow=None)(puddle(*a, k=1.3))
art('oil', 'hartley', outline=False, shadow=None)(puddle(*SEEPS[0], k=1.3))
GUSH = ([(-1, 1, 14, 6.4), (9, 5, 9, 4.4), (-11, 6, 7, 3.4), (3, -4, 8, 3.6), (18, 7, 3, 1.4), (-18, 2, 2.4, 1.2)], [(-5, 1, 3.4), (7, 3, 2.8), (-11, 6, 2), (3, -3, 2.4)], [(-13, -1, 8), (0, -6, 6)])
art('oilGusher', 'hartley', frames=8, outline=False, shadow=None)(puddle(*GUSH, k=1.15))
# Skimmed off for now: a damp dark patch with a few drops left in it
def drained(blobs, k):
    m = np.zeros((290, 300), bool)
    for x, y, rx, ry in blobs: m |= oval(x * k, y * k, rx * k, ry * k)
    def f(c): c.fill(m, (74, 58, 54)); c.fill(m & ~np.roll(m, 1, 0), (56, 44, 46)); x, y = blobs[0][:2]; c.el(x + 1, y + 1, 3.6 * k, 1.7 * k, TAR[1]); c.r(x + 5, y + 2, 2, 1, TAR[1]); c.r(x - 5, y, 2, 1, TAR[2])
    return f
art('oilDone', 'hartley', outline=False, shadow=None)(drained(SEEPS[0][0], 1.2)); art('oilGusherDone', 'hartley', outline=False, shadow=None)(drained(GUSH[0], 1.05))
@art('cushion', 'hartley', shadow=None)
def cushion(c):
    """Luna's. Nobody else sits on it."""
    c.fill(oval(0, 1, 20, 8), PURPLE[2]); c.fill(oval(0, -.8, 19, 6.8), PURPLE[3]); c.fill(oval(-1, -1.6, 16, 5.2), PURPLE[4]); [c.r(s * 18 - 1, 0, 3, 3, GOLD[3]) for s in (-1, 1)]
@art('sparrow', 'hartley', frames=6, shadow=None)
def sparrow(c, f):
    """A small garden bird facing left: standing, pecking, then four of flying."""
    k = {'b': WOOD[3], 'd': WOOD[2], 'h': WOOD[4], 'c': CREAM[4], 'e': INK, 'y': GOLD[3], 'r': ORANGE[3]}
    if f == 0: c.m(-4, -7, ['  hh    ', ' hbeb   ', 'ybrrbb  ', ' rrrbbdd', '  crbbdd', '  cccb  ', '   y y  '], k)
    elif f == 1: c.m(-4, -6, ['     dd ', '   hbbdd', '  hbbbb ', ' hbrrb  ', 'yberc   ', '   y y  '], k)
    else:
        w = (-5, -2, 3, 0)[f - 2]; c.m(-4, -5, ['  hh    ', ' hbeb   ', 'ybrrbbd ', ' ccrbbdd', '  cccb  '], k); c.poly([(-1, -3), (3, -3), (3, -3 + w), (5, -3 + w * 1.4)], WOOD[2]); c.line(-1, -3, 4, round(-3 + w * 1.2), WOOD[4])
@art('bird', 'hartley', frames=6, shadow=None)
def bird(c, f):
    """A gull from the side, flying right. The game turns it round to fly left."""
    tip, mid = [(-11, -6), (-8, -5), (-1, -2), (7, 3), (4, 2), (-4, -2)][f]; y = [0, 0, -1, -1, 0, 0][f]
    c.poly([(1, y - 1), (4, y - 1), (1, y + mid - 1), (-3, y + tip), (-1, y + mid)], WHITE[2])                          # the far wing
    c.m(-9, y - 3, ['            aaa ', '           aaeab', 'dd  aaaaaaaaaab ', ' cdaaaaaaaaaac  ', '   cccaaaaacc   ', '      cccc      '], {'a': WHITE[5], 'b': GOLD[3], 'c': WHITE[3], 'd': WHITE[3], 'e': INK})
    c.poly([(-3, y), (3, y), (0, y + mid), (-7, y + tip), (-6, y + mid)], WHITE[4]); c.line(3, y - (mid < 0), 0, y + mid, WHITE[5]); c.line(0, y + mid, -6, y + tip, WHITE[5]); c.line(-5, y + tip, -8, y + tip + (1 if tip < 0 else -1), SLATE[1], 2)
