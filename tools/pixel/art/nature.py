"""Trees, rocks, crops and flowers."""
from px import *

def trunk(c, x=0, top=-16, base=10, w=4.5, R=WOOD, roots=True):
    for y in range(top, base):
        t = (y - top) / (base - top); q = w + (max(0, t - .74) * 13 if roots else 0); x0, x1 = round(x - q), round(x + q)
        for X in range(x0, x1):
            u = (X - x0) / (x1 - x0); k = 4 if u < .16 else 3 if u < .42 else 2 if u < .76 else 1
            if (X * 3 + int(math.sin(y * .5) * 2)) % 7 == 0: k = max(1, k - 1)
            if roots and t > .92 and X % 5 == 0: continue
            c.p(X, y, R[k])
    c.dim(rect(x - 12, top - 2, 24, 7), .62)

APPLE = [' hh ', 'hrrr', 'rrrd', ' dd ']
CROWN = ('oval', 9, 7, 19, 7)
def broad(R, seed, blobs, fruit=None, top=-14, bark=WOOD, w=4):
    def f(c):
        trunk(c, 0, top, 9, w, bark); foliage(c, blobs, R, seed)
        for x, y in fruit or []: c.m(x, y, APPLE, {'h': RED[4], 'r': RED[3], 'd': RED[1]}); c.p(x + 1, y, RED[5])
    return f
OAK = [(0, -16, 17, 9), (-13, -20, 11, 9), (13, -20, 11, 9), (-7, -31, 13, 11), (9, -30, 12, 11), (1, -38, 11, 9), (-1, -21, 12, 9)]
TALL = [(0, -15, 15, 8), (-10, -20, 11, 9), (11, -21, 11, 9), (-1, -30, 15, 11), (0, -41, 11, 10), (-1, -22, 11, 9)]
ROUND = [(0, -16, 16, 9), (-10, -22, 11, 10), (11, -22, 11, 10), (0, -31, 14, 11), (0, -21, 12, 9)]
art('tree0', 'hartley', shadow=CROWN)(broad(LEAF, 12, OAK))
art('tree1', 'hartley', shadow=CROWN)(broad(LEAF, 3, ROUND, [(-13, -24), (4, -33), (9, -21), (-4, -17), (-6, -32)]))
art('tree3', 'hartley', shadow=CROWN)(broad(GREEN, 21, TALL))
art('tree4', 'hartley', shadow=CROWN)(broad(BLOSSOM, 8, ROUND, bark=DARKWOOD))
@art('tree2', 'hartley', shadow=('oval', 7, 7, 15, 6))
def pine(c):
    trunk(c, 0, -8, 10, 3, DARKWOOD); r = random.Random(4)
    for y0, h, w in ((-22, 21, 17), (-33, 18, 13.5), (-42, 15, 10), (-49, 12, 6.5)):                # skirts of branches, bottom one first
        for x in range(-int(w), int(w) + 1):
            top = y0 + abs(x) * (h * .62) / w - 2; bot = y0 + h - 3 + (abs(x) * 2 // 3) % 4 - abs(x) * .16
            for y in range(math.floor(top), math.floor(bot)):
                t = (y - top) / max(1, bot - top); u = x / w; k = 3 - (u > .34) - (t > .76) + (u < .1 and t < .34); c.p(x, y, PINE[max(1, k)])
        for i in range(int(w * .8)): x = r.randint(-int(w) + 3, int(w * .35)); y = y0 + abs(x) * .7 + r.uniform(1, h * .5); c.m(x, round(y), ['a  ', 'bab', ' b '], {'a': PINE[4], 'b': PINE[3]})
        c.dim(rect(-20, y0 + h - 2, 40, 0) , .8)
    c.r(-1, -51, 2, 3, PINE[4])

def stone(c, R, cx, base, w, h):
    """One boulder, chiselled into planes."""
    P = [(cx - w, base), (cx - w * .92, base - h * .5), (cx - w * .45, base - h * .95), (cx + w * .2, base - h), (cx + w * .8, base - h * .62), (cx + w, base - h * .1), (cx + w * .9, base)]
    c.poly(P, R[2]); c.poly([P[1], P[2], P[3], (cx + w * .05, base - h * .52), (cx - w * .5, base - h * .36)], R[4]); c.poly([P[0], P[1], (cx - w * .5, base - h * .36), (cx - w * .3, base)], R[3])
    c.poly([(cx - w * .5, base - h * .36), (cx + w * .05, base - h * .52), (cx + w * .2, base), (cx - w * .3, base)], R[3]); c.poly([(cx + w * .55, base - h * .5), P[5], P[6], (cx + w * .3, base)], R[1])
    c.line(cx - w * .45, base - h * .95 + 1, cx + w * .2, base - h + 1, R[5])
def rockpile(R, bits=None, seed=1, shine=False):
    """A boulder and two friends, chiselled into planes. bits: what's worth digging out."""
    def f(c):
        stone(c, R, 3, 4, 9, 16); stone(c, R, -6, 7, 7, 10); stone(c, R, 8, 8, 5, 7)
        for x, y in ((-3, -6), (5, -3), (-8, 1), (1, 1), (8, 4)) if bits else []: c.m(x, y, [' a ', 'abb', ' c '] if not shine else [' a ', 'aab', 'abc', ' c '], {'a': bits[5], 'b': bits[4], 'c': bits[2]})
    return f
def rubble(R, bits=None):
    def f(c):
        for x, y, w, h in ((-5, -1, 4, 3), (2, -2, 4, 3.4), (6, 1, 3, 2.4), (-1, 2, 4, 2.8)): c.ball(x, y, w, h, R, False)
        if bits: c.r(3, 1, 2, 1, bits[4])
    return f
NODES = dict(rock=(STONE, ORANGE, 'hartley'), tiore=(RED, METAL, 'mars'), goldrock=(DARKWOOD, GOLD, 'belt'), silverrock=(SLATE, WHITE, 'belt'), silica=(SAND, WHITE, 'mars'), )
for n, (R, b, pg) in NODES.items(): art(n, pg)(rockpile(R, b)); art(n + 'Done', 'common' if n == 'rock' else pg)(rubble(R, b))
def crystals(R, base=STONE):
    def f(c):
        def shard(x, y, w, h, lean=0):
            t = x + lean; c.poly([(x - w, y), (t - w, y - h + w * 1.4), (t, y - h), (t + w, y - h + w * 1.4), (x + w, y)], R[3])
            c.poly([(x - w, y), (t - w, y - h + w * 1.4), (t, y - h), (t - w * .1, y - h + w * 1.5), (x - w * .1, y)], R[4]); c.poly([(x + w * .4, y), (t + w * .4, y - h + w * 1.5), (t + w, y - h + w * 1.4), (x + w, y)], R[2]); c.line(t - w + 1, y - h + w * 1.6, x - w + 1, y - 3, R[5])
        c.ball(-7, 5, 5, 3, base, False); c.ball(7, 5, 5, 3, base, False)
        shard(-5, 4, 3, 13, -4); shard(6, 4, 3, 12, 4); shard(1, 4, 4, 20, 0); shard(-3, 6, 2.5, 8, -2); shard(5, 6, 2.5, 7, 2); c.ball(0, 6, 5, 2.4, base, False)
        c.glow(rect(-14, -20, 28, 24), R[3])
    return f
def outcrop(R, V):
    """A full-size outcrop on a deposit: a stack of boulders with a seam of V running through it."""
    def f(c):
        stone(c, R, 0, 0, 13, 27); stone(c, R, -11, 5, 9, 17); stone(c, R, 11, 5, 9, 15); stone(c, R, 0, 9, 9, 10)
        # The seam: a ragged stripe that climbs across each boulder
        for x, y, n, up in ((-6, -9, 13, .55), (-3, -17, 7, .3), (-17, -1, 10, .5), (6, -1, 11, .45), (-5, 6, 9, .35)):
            for q in range(n):
                X, Y = x + q, round(y - q * up + (q * 7 % 3 == 0)); thick = 1 if q in (0, n - 1) else 2 + (q * 5 % 4 == 1)
                c.r(X, Y, 1, thick, V[3]); c.p(X, Y, V[5] if q % 3 else V[4]); c.p(X, Y + thick, V[1])
    return f
def dugout(R, V):
    def f(c):
        for x, y, w, h in ((-9, 0, 6, 4.4), (8, 0, 6, 4), (-1, -3, 6, 4.4), (1, 5, 6, 3.6), (-12, 5, 3, 2.4), (12, 5, 3, 2.4)): c.ball(x, y, w, h, R, False)
        for x, y in ((-7, -2), (3, 3), (9, -2)): c.r(x, y, 2, 1, V[4]); c.r(x, y + 1, 2, 1, V[2])
    return f
def geode(R, base):
    """A big spray of crystals growing out of broken rock."""
    def f(c):
        def shard(x, y, w, h, lean=0):
            t = x + lean; c.poly([(x - w, y), (t - w, y - h + w * 1.4), (t, y - h), (t + w, y - h + w * 1.4), (x + w, y)], R[3])
            c.poly([(x - w, y), (t - w, y - h + w * 1.4), (t, y - h), (t - w * .1, y - h + w * 1.5), (x - w * .1, y)], R[4]); c.poly([(x + w * .4, y), (t + w * .4, y - h + w * 1.5), (t + w, y - h + w * 1.4), (x + w, y)], R[2]); c.line(t - w + 1, y - h + w * 1.6, x - w + 1, y - 3, R[5])
        stone(c, base, -11, 6, 8, 11); stone(c, base, 12, 6, 7, 10)
        shard(-9, 3, 3.6, 21, -6); shard(10, 3, 3.6, 19, 6); shard(5, 2, 4, 27, 3); shard(-2, 3, 5, 34, -1); shard(-7, 6, 3, 12, -4); shard(8, 6, 3, 11, 4); shard(2, 7, 3.4, 15, 1)
        stone(c, base, -3, 10, 7, 7); stone(c, base, 6, 10, 5, 5); c.glow(rect(-18, -34, 36, 38), R[3])
    return f
art('oreRock', 'hartley')(outcrop(STONE, ORANGE)); art('oreRockDone', 'hartley')(dugout(STONE, ORANGE))
art('gemRock', 'hartley')(geode(BLUE, SLATE)); art('gemRockDone', 'hartley')(dugout(SLATE, BLUE))
CRY = dict(crystal=(BLUE, STONE, 'hartley'), lunarite=(INDIGO, STONE, 'moon'), icecrystal=(BLUE, WHITE, 'europa'), exoticnode=(TEAL, IRON, 'stars'))
for n, (R, b, pg) in CRY.items(): art(n, pg)(crystals(R, b)); art(n + 'Done', pg)(rubble(b, R))
def bush(R, seed, berry=None):
    def f(c):
        foliage(c, [(-6, 0, 7, 6), (7, 0, 7, 6), (0, -4, 9, 7), (0, 1, 9, 5)], R, seed)
        for x, y in ((-7, 0), (-1, -6), (4, 0), (8, -2), (-2, 2)) if berry else []: c.m(x, y, ['ab', 'bc'], {'a': berry[5], 'b': berry[3], 'c': berry[1]})
    return f
art('bush', 'hartley')(bush(LEAF, 5)); art('bushBerry', 'hartley')(bush(GREEN, 6, RED))
@art('hedge', 'hartley')
def hedge(c): foliage(c, [(-6, 1, 9, 7), (6, 1, 9, 7), (-6, -6, 9, 7), (6, -6, 9, 7), (0, -2, 10, 8)], GREEN, 9, .8)

BLOOMS = {'daisy': [' a ', 'aya', ' b '], 'big': [' aa ', 'ayya', 'ayyb', ' bb ']}
def bed(cols, seed):
    def f(c):
        r = random.Random(seed)
        for x, y, k in ((-6, -4, 0), (0, -6, 1), (5, -3, 2), (-3, 0, 3), (3, 1, 4)):
            q = cols[k % len(cols)]; c.r(x + 1, y + 3, 1, 4, LEAF[2]); c.m(x - 1, y + 5, ['a  b', ' ab '], {'a': LEAF[3], 'b': LEAF[2]}); c.m(x - 1, y - 1, BLOOMS['big'], {'a': q[4], 'b': q[2], 'y': GOLD[3] if q is not GOLD else GOLD[1]})
    return f
art('flowersA', 'hartley', outline=False)(bed([PINK, WHITE], 1)); art('flowersB', 'hartley', outline=False)(bed([INDIGO, WHITE, PURPLE], 2)); art('flowersC', 'hartley', outline=False)(bed([GOLD, ORANGE], 3))
@art('sunflowers', 'hartley')
def sunflowers(c):
    for x, y in ((-5, -10), (5, -12), (0, -6)):
        c.r(x, y + 3, 1, 8 - y - 3, LEAF[2]); c.m(x - 3, y + 8, ['ab  ', ' bb ', '  ba'], {'a': LEAF[4], 'b': LEAF[3]}); c.el(x + .5, y + .5, 4, 4, GOLD[3]); c.fill(oval(x + .5, y + .5, 4, 4) & (XX + YY < x + y - 1), GOLD[4]); c.el(x + .5, y + .5, 2, 2, DARKWOOD[2]); c.p(x - 1, y - 1, DARKWOOD[4])
@art('tuft', 'hartley', outline=False, shadow=None)
def tuft(c): [c.line(x, 1, x + l, 1 - h, GRASS[k]) for x, l, h, k in ((-4, -2, 4, 2), (-2, 0, 5, 4), (0, 2, 4, 2), (3, 1, 3, 4), (5, 2, 3, 2))]
@art('tuft2', 'hartley', outline=False, shadow=None)
def tuft2(c): [c.line(x, 1, x + l, 1 - h, GRASS[k]) for x, l, h, k in ((-8, -1, 3, 2), (-6, 1, 3, 4), (3, 0, 3, 4), (5, 2, 3, 2), (7, 2, 2, 4))]
@art('cabbage', 'hartley')
def cabbage(c):
    c.ball(0, -2, 9, 7, GREEN, False)
    for x, y, w in ((-5, 0, 4), (5, 0, 4), (0, 2, 5)): c.el(x, y, w, 4, GREEN[4]); c.el(x + .7, y + 1, w - .8, 3.2, GREEN[3]); c.line(x, y - 2, x, y + 3, GREEN[5])
    c.ball(0, -5, 5, 4, ramp('1f5e57', '32875f', '58ae6a', '94d07c', 'c4e88e', 'f0fac0'), False); c.line(-1, -7, 1, -3, GREEN[2])
@art('carrots', 'hartley')
def carrots(c):
    for x in (-6, 0, 6):
        c.m(x - 2, -8, ['a b a', ' bab ', 'b a b', ' bbb '], {'a': LEAF[4], 'b': LEAF[2]}); c.m(x - 2, -4, ['habbc', 'habbc', ' abb ', ' abc ', '  b  '], {'h': ORANGE[5], 'a': ORANGE[4], 'b': ORANGE[3], 'c': ORANGE[2]}); c.r(x - 1, -2, 2, 1, ORANGE[2])
@art('wheat', 'hartley', outline=False)
def wheat(c):
    for i, x in enumerate((-9, -6, -3, 0, 3, 6, 9)):
        t = -14 - (i * 5) % 4; l = (i % 3) - 1; c.line(x, 2, x + l, t + 6, STRAW[2 + i % 2]); c.m(x + l - 1, t, [' a ', 'aab', 'abc', 'aab', 'abc', ' b '], {'a': STRAW[5], 'b': STRAW[3], 'c': STRAW[1]})
@art('hay', 'hartley')
def hay(c):
    c.box(-13, -5, 26, 12, STRAW, 8); r = random.Random(3)
    for _ in range(30): x, y = r.randint(-12, 8), r.randint(-12, 5); c.r(x, y, r.choice([2, 3, 4]), 1, STRAW[r.choice([2, 4, 4])])
    for x in (-7, 5): c.r(x, -13, 2, 20, DARKWOOD[2]); c.r(x, -13, 1, 20, DARKWOOD[4])
@art('stump', 'hartley')
def stump(c):
    trunk(c, 0, -3, 7, 6); c.el(0, -3, 7, 4, WOOD[4]); c.fill(oval(0, -3, 7, 4) & ~oval(0, -2.4, 6, 3.2), WOOD[5]); c.el(0, -3, 4, 2, WOOD[3]); c.el(0, -3, 2, 1, WOOD[4]); c.m(-9, 1, ['ab ', 'bbb'], {'a': LEAF[4], 'b': LEAF[3]})
@art('stones', 'hartley')
def stones(c): c.ball(3, -4, 8, 7, STONE); c.ball(-6, 0, 6, 5, STONE, False); c.ball(8, 2, 4, 3, STONE, False); c.m(0, -10, [' ab ', 'abbb', ' b b'], {'a': LEAF[4], 'b': LEAF[3]})
@art('scarecrow', 'hartley')
def scarecrow(c):
    c.r(-1, -4, 3, 14, WOOD[2]); c.r(-1, -4, 1, 14, WOOD[4]); c.r(-13, -9, 27, 2, WOOD[3])
    c.r(-9, -11, 19, 6, BLUE[2]); c.r(-9, -11, 19, 1, BLUE[4]); c.r(-5, -11, 11, 13, BLUE[3]); c.r(-5, -11, 1, 13, BLUE[4]); c.r(4, -10, 2, 12, BLUE[1]); c.r(-3, -4, 4, 4, RED[3]); c.r(-3, -4, 4, 1, RED[4]); c.r(0, -10, 1, 11, BLUE[1])
    for x in (-13, 9): c.m(x, -11, ['a ba', ' aab', 'abab', 'b a '], {'a': STRAW[4], 'b': STRAW[2]})
    c.m(-5, 2, ['a ab ba a', 'b a a b b'], {'a': STRAW[4], 'b': STRAW[2]})
    c.ball(.5, -17, 6, 6, STRAW, False); c.el(.5, -20, 6.5, 4, WOOD[2]); c.r(-6, -20, 13, 2, WOOD[2]); c.r(-5, -23, 5, 1, WOOD[4]); c.r(-6, -17, 2, 4, WOOD[2]); c.r(5, -17, 2, 4, WOOD[1]); c.r(-4, -19, 4, 3, BLUE[4]); c.r(1, -19, 4, 3, BLUE[4]); c.r(0, -18, 1, 1, WOOD[0]); c.p(-3, -19, WHITE[5]); c.p(2, -19, WHITE[5]); c.r(-1, -13, 4, 1, WOOD[1])

def cliff(R, i, crystal=None):
    """Tumbled crags along the edge of a map. Neighbours overlap into one rock face."""
    def f(c):
        r = random.Random(i * 13 + 5); c.poly([(-13, 4), (-13, -15), (-7, -20), (6, -19), (13, -14), (13, 4)], R[1])
        for x, base, w, h in ((-7, 0, 9, 24), (7, 0, 10, 28)): stone(c, R, x + r.choice([-2, 0, 1]), base, w, h + r.choice([-3, 0, 2]))
        for x, base, w, h in ((-6, 4, 9, 13), (9, 4, 7, 11)): stone(c, R, x + r.choice([-1, 0, 1]), base, w, h + r.choice([-2, 0, 2]))
        if crystal and i == 1: [c.m(x, y, [' a ', 'aba', 'bbc', ' c '], {'a': crystal[5], 'b': crystal[4], 'c': crystal[2]}) or c.glowr(x, y, 3, 4, crystal[3]) for x, y in ((-5, -7), (2, -17))]
    return f
CLIFF = ramp('5a4460', '8a6a70', 'ac8a7c', 'c4a68c', 'd8bf9e', 'eedcba')
for i in range(4): art(f'cliff{i}', 'hartley', outline=False)(cliff(CLIFF, i))
def bank(R, G, i):
    """Rocks tumbling down where a terrace ends."""
    def f(c):
        r = random.Random(i + 11); c.poly([(-11, 8), (-12, -8), (-8, -13), (8, -13), (12, -6), (11, 8)], R[1]); P = [(-6, -10, 6, 5), (6, -9, 6, 5), (0, -4, 6, 5), (-8, 1, 5, 5), (8, 1, 5, 5), (0, 5, 6, 5)]
        for x, y, w, h in P: x += r.choice([-1, 0, 1]) * (1 if i % 2 else -1); stone(c, R, x, y + h, w + 1, h * 1.8 + 1)
        for x, y in ((-10, -2), (7, -11), (0, 8)): c.m(x, y, [' ab ', 'abbb', ' b b'], {'a': G[4], 'b': G[3]})
    return f
for i in range(4): art(f'bank{i}', 'hartley', outline=False)(bank(SAND, LEAF, i)); art(f'bankO{i}', 'ooli', outline=False)(bank(ramp('4a2456', '6e3f70', '96608c', 'bd86a4', 'dcaebc', 'f6d8d4'), TEAL, i))
def lip(G, i, bloom=None):
    """Turf hanging over the top of a bank. Each piece overlaps the next."""
    def f(c):
        r = random.Random(i + 5)
        for x in range(-15, 16): h = 5 + (x * 7 + i * 5) % 4; c.r(x, -3, 1, h, G[3]); c.r(x, -3, 1, 2, G[4]); c.p(x, -4 + h, G[2]); c.p(x, -3 + h, G[1])
        for x in range(-14, 14, 4): X = x + r.choice([0, 1, 2]); c.m(X, -4, ['a ', 'ab', ' b'], {'a': G[5], 'b': G[4]}); c.m(X + 2, 0, ['b', 'b'], {'b': G[2]})
        if bloom: [c.m(x, -2, ['ab', 'bc'], {'a': bloom[5], 'b': bloom[4], 'c': bloom[2]}) for x in (-9, 2, 9)]
    return f
for i in range(3): art(f'lip{i}', 'hartley', outline=False, shadow=None)(lip(LEAF, i)); art(f'lipO{i}', 'ooli', outline=False, shadow=None)(lip(TEAL, i, PINK))
def step(R):
    def f(c):
        for j in range(3): c.r(-12, -12 + j * 8, 24, 8, R[3]); c.r(-12, -12 + j * 8, 24, 4, R[4]); c.r(-12, -12 + j * 8, 24, 1, R[5]); c.r(-12, -5 + j * 8, 24, 1, R[1])
    return f
art('step', 'hartley', outline=False, shadow=None)(step(SAND)); art('stepO', 'ooli', outline=False, shadow=None)(step(ramp('6a3a5c', '93607c', 'c08e96', 'e4bcb0', 'f6dcc8', 'fff4e4')))
