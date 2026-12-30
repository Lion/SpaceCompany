"""Cottage gardens: low clipped hedges that join up, flowers one plant to a tile, round shrubs and stepping stones."""
from px import *
from nature import stone, foliage

# Hedges come in sixteen shapes, one for each set of neighbours they join (north 1, east 2, south 4, west 8)
def joined(n, half, top, bot):
    # Arms run past the edge of the tile, so the shading carries on; hedge() trims them
    m = rect(-half, top, 2 * half + 1, bot - top)
    if n & 1: m |= rect(-half, -30, 2 * half + 1, 30 + bot - 1)
    if n & 2: m |= rect(0, top, 30, bot - top)
    if n & 4: m |= rect(-half, top, 2 * half + 1, 40)
    if n & 8: m |= rect(-30, top, 31, bot - top)
    return m
def hedge(n):
    def f(c):
        m = joined(n, 6, -7, 3); up = lambda k: np.roll(m, k, 0)
        for x, y, a in ((-6, -7, 9), (6, -7, 3), (-6, 2, 12), (6, 2, 6)):       # round the free corners
            if not n & a: m[OY + y, OX + x] = False
        front = np.zeros_like(m)
        for k in range(1, 8): front |= up(k)
        front &= ~m; a = m | front; low = ~np.roll(front, -3, 0) & front
        c.fill(front, LEAF[2]); c.fill(low, LEAF[1]); c.fill(front & up(1), LEAF[3]); c.fill(front & ~low & ((XX * 5 + YY * 3) % 12 < 2), LEAF[3])
        c.fill(m, LEAF[4]); c.fill(m & ~(np.roll(m, -2, 0) & np.roll(m, -2, 1)), LEAF[3]); c.fill(m & ((XX % 8 == 2) & (YY % 12 == 1) | (XX % 8 == 3) & (YY % 12 == 2) | (XX % 8 == 6) & (YY % 12 == 7) | (XX % 8 == 7) & (YY % 12 == 8)), LEAF[3]); c.fill(m & ~up(1), LEAF[5]); c.fill(m & ~np.roll(m, 1, 1), LEAF[5])
        out = np.zeros_like(a)
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): out |= np.roll(np.roll(a, d[0], 0), d[1], 1)
        c.fill(out & ~a, (30, 58, 62)); c.a[(XX < -12) | (XX > 11) | (YY < -12) | ((YY > 11) if n & 4 else (YY > 14))] = 0
    return f
for n in range(16): art(f'hd{n}', 'hartley', outline=False, depth=2)(hedge(n))
# ---- Flowers: one plump plant to a tile, three heads, so a row of them reads as a row
def plant(head, leaf=LEAF, spots=((-6, -4), (6, -5), (0, 1)), stem=7):
    def f(c):
        for x, y in spots: c.r(x, y, 1, stem, leaf[2])
        for x, y in spots: c.m(x - 5, y + stem - 5, ['ab     ba ', 'abb   bba ', ' abb bba  ', '  bbcbb   ', '   ccc    '], {'a': leaf[4], 'b': leaf[3], 'c': leaf[2]})
        for x, y in spots: head(c, x, y)
    return f
def tulip(R): return lambda c, x, y: c.m(x - 2, y - 5, ['a b a', 'aabbc', 'aabbc', 'aabbc', ' bcc '], {'a': R[4], 'b': R[3], 'c': R[2]})
def cosmos(R): return lambda c, x, y: c.m(x - 3, y - 4, ['  aa   ', ' aaab  ', 'aayybb ', 'aayybb ', ' bbbb  ', '  bb   '], {'a': R[5] if R is WHITE else R[4], 'b': R[4] if R is WHITE else R[3], 'y': GOLD[3]})
def rose(R): return lambda c, x, y: c.m(x - 3, y - 5, [' aaab ', 'aabbab', 'abccbb', 'abbccb', 'bbbbbc', ' bccc '], {'a': R[4], 'b': R[3], 'c': R[2]})
def pansy(R): return lambda c, x, y: c.m(x - 3, y - 4, [' aa aa ', 'aaaaaab', 'abkkkba', ' bkykb ', ' abbba ', '  aba  '], {'a': R[4], 'b': R[3], 'k': R[1], 'y': GOLD[4]})
def hyacinth(R): return lambda c, x, y: c.m(x - 2, y - 8, [' aa ', 'aaba', 'abab', 'babc', 'abab', 'babc', 'abbc', ' bc '], {'a': R[4], 'b': R[3], 'c': R[2]})
for name, head in dict(tulipR=tulip(RED), tulipY=tulip(GOLD), tulipP=tulip(PINK), cosmosW=cosmos(WHITE), cosmosP=cosmos(PINK), roseR=rose(ramp('5a1434', '8a1f3c', 'b82a42', 'dc4a50', 'f47c6c', 'ffc0a0')), roseW=rose(WHITE), roseO=rose(ORANGE), pansyB=pansy(INDIGO), pansyY=pansy(GOLD), pansyV=pansy(PURPLE), hyaB=hyacinth(BLUE), hyaP=hyacinth(PURPLE)).items(): art('fl_' + name, 'hartley', depth=2)(plant(head))

# ---- Shrubs: a clipped ball, and hydrangeas
@art('topiary', 'hartley', depth=4)
def topiary(c): c.ball(0, 0, 9, 9, LEAF, False); c.fill(oval(-2, -3, 5, 4.5), LEAF[4]); c.fill(oval(-3, -5, 2.5, 1.6), LEAF[5]); [c.m(x, y, ['ab', ' b'], {'a': LEAF[2], 'b': LEAF[2]}) for x, y in ((3, 1), (-6, 2), (0, 5), (5, -4))]
def hydrangea(R, seed):
    def f(c):
        c.ball(0, 0, 11, 9, LEAF, False); c.fill(oval(-2, -2, 8, 6), LEAF[3])
        for x, y in ((-6, -4), (1, -7), (7, -3), (-3, 2), (5, 3)): c.el(x + .5, y + .5, 4.2, 3.7, R[2]); c.el(x, y, 3.7, 3.2, R[3]); c.m(x - 2, y - 2, [' a a', 'a a ', ' a a'], {'a': R[4]}); c.p(x - 1, y - 2, R[5])
    return f
art('hydraB', 'hartley', depth=4)(hydrangea(BLUE, 1)); art('hydraP', 'hartley', depth=4)(hydrangea(PINK, 2)); art('hydraV', 'hartley', depth=4)(hydrangea(PURPLE, 3))

def slabs(sp):
    def f(c):
        for x, y, w, h in sp: c.fill(oval(x + .5, y + 1.5, w, h), STONE[1]); c.fill(oval(x + .5, y + .5, w, h), STONE[3]); c.fill(oval(x, y, w - 1, h - 1), STONE[4]); c.r(x - w // 2, y - h + 1, w - 1, 1, STONE[5])
    return f
art('slabA', 'hartley', outline=False, shadow=None)(slabs([(-3, -6, 6, 4), (3, 5, 6, 4)])); art('slabB', 'hartley', outline=False, shadow=None)(slabs([(4, -6, 6, 4), (-3, 5, 6, 4)])); art('slabH', 'hartley', outline=False, shadow=None)(slabs([(-6, -1, 5, 4), (6, 2, 5, 4)]))
def mailbox(R):
    def f(c): c.r(-1, -4, 3, 13, WOOD[2]); c.r(-1, -4, 1, 13, WOOD[4]); c.box(-6, -12, 13, 9, R, 3); c.r(-6, -13, 13, 2, R[4]); c.r(-5, -14, 11, 1, R[5]); c.r(-4, -9, 9, 1, R[1]); c.r(7, -14, 2, 7, GOLD[3]); c.r(9, -14, 2, 3, GOLD[4])
    return f
art('mailR', 'hartley', depth=3)(mailbox(RED)); art('mailB', 'hartley', depth=3)(mailbox(BLUE))
@art('birdbath', 'hartley', depth=4)
def birdbath(c):
    c.ball(0, 7, 6, 3, STONE, False); c.r(-2, -2, 5, 9, STONE[3]); c.r(-2, -2, 1, 9, STONE[5]); c.r(2, -2, 1, 9, STONE[1]); c.ball(0, -3, 10, 5, STONE, False); c.el(0, -4.5, 8, 3, BLUE[2]); c.el(0, -4, 7, 2, BLUE[4]); c.r(-4, -5, 4, 1, WHITE[5])
    c.ball(5, -9, 3, 3, RED, False); c.r(8, -9, 2, 1, GOLD[3]); c.p(6, -10, INK); c.r(1, -8, 3, 1, WOOD[2])
@art('gnome', 'hartley', depth=4)
def gnome(c):
    # Hartley has got the bug: a garden gnome in a space helmet
    c.box(-5, -2, 11, 9, INDIGO, 3); c.r(-5, 3, 11, 1, GOLD[3]); c.r(-5, 7, 4, 2, IRON[2]); c.r(2, 7, 4, 2, IRON[2]); c.ball(.5, -8, 7, 7, WHITE, False); c.el(.5, -8, 5, 5, SKIN[0][3]); c.poly([(-3, -7), (4, -7), (1, 1)], WHITE[5]); c.r(-2, -9, 1, 1, INK); c.r(3, -9, 1, 1, INK); c.poly([(-4, -11), (5, -11), (1, -21)], RED[3]); c.line(-3, -11, 1, -20, RED[4]); c.r(-4, -5, 1, 1, PINK[4])
