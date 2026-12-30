"""Hartley: every building in the village, and the things that stand about in it."""
from px import *
from nature import foliage, CLUMP
B = 10                                                       # where houses meet the ground

def wall(c, x, y, w, h, kind='plaster', R=CREAM, seed=1):
    """A front wall with its stone footing. The right-hand end is turned away from the sun."""
    if kind == 'boards': c.r(x, y, w, h, R[3]); [(c.r(x, j, w, 1, R[4]), c.r(x, j + 3, w, 1, R[2])) for j in range(y, y + h, 4)]
    elif kind == 'planks': c.planks(x, y, w, h, R, 5, seed)
    elif kind == 'stone': c.stones(x, y, w, h, R, 8, 4, seed)
    else:
        c.r(x, y, w, h, R[4]); r = random.Random(seed)
        for _ in range(w // 9): X, Y = r.randrange(x + 3, x + w - 8), r.randrange(y + 9, y + h - 5); c.r(X, Y, 4, 2, R[3]); c.r(X + 1, Y - 1, 4, 1, R[5])
    c.dim(rect(x + w - 9, y, 9, h), .84, (120, 70, 120))
    if kind != 'stone': c.stones(x - 1, y + h - 5, w + 2, 5, STONE, 7, 5, seed)
def timber(c, x, y, w, h, posts=(), rails=(), braces=(), R=DARKWOOD):
    def post(X, Y, W_, H_): c.r(X, Y, W_, H_, R[2]); c.r(X, Y, W_ if W_ > H_ else 1, 1 if W_ > H_ else H_, R[4]); c.r(X if W_ > H_ else X + W_ - 1, Y + H_ - 1 if W_ > H_ else Y, W_ if W_ > H_ else 1, 1 if W_ > H_ else H_, R[1])
    for a, b, e, f in braces: c.line(a, b, e, f, R[2], 2); c.line(a, b - 1, e, f - 1, R[3])
    for X in posts: post(X, y, 3, h)
    for Y in rails: post(x, Y, w, 3)
def door(c, x, R=TEAL, w=12, h=21, arch=True, y=B, stone=STONE, glass=True, step=True):
    """x: the middle of the door."""
    x0 = x - w // 2; t = y - h
    def shape(g):
        m = rect(x0 - g, t - g, w + 2 * g, h + g)
        if arch: q = w / 2 + g; m &= ~(rect(x0 - g, t - g, w + 2 * g, int(q)) & (((XX + .5 - x) / q) ** 2 + ((YY + .5 - (t - g + q)) / q) ** 2 > 1.05))
        return m
    if stone:
        m = shape(3); c.fill(m, stone[4]); c.fill(m & (XX > x), stone[3]); c.fill(m & ((XX - x0 + YY - t) % 5 == 0) & ~shape(1), stone[2])
    c.fill(shape(1), DARKWOOD[0]); m = shape(0); c.fill(m, R[3]); c.fill(m & ((XX - x0) % 4 == 3), R[1]); c.fill(m & ((XX - x0) % 4 == 0) & (XX < x), R[4]); c.fill(m & (YY == y - 6), R[2])
    if glass:
        g = rect(x - 2, t + 5, 4, 4) & ~(rect(x - 2, t + 5, 4, 1) & (np.abs(XX + .5 - x) > 1)); c.r(x - 3, t + 5, 6, 5, R[1]); c.r(x - 2, t + 4, 4, 1, R[1]); c.fill(g, BLUE[3]); c.p(x - 2, t + 6, BLUE[5]); c.p(x - 1, t + 5, BLUE[4]); c.r(x - 3, t + 10, 6, 1, R[4]); c.glow(g)
    c.r(x + w // 2 - 3, y - 9, 2, 2, GOLD[3]); c.p(x + w // 2 - 3, y - 9, GOLD[5])
    if step: c.r(x0 - 3, y - 1, w + 6, 2, STONE[5]); c.r(x0 - 3, y + 1, w + 6, 1, STONE[2]); c.r(x0 - 5, y + 2, w + 10, 2, STONE[4]); c.r(x0 - 5, y + 4, w + 10, 1, STONE[1])
def window(c, x, y, w=9, h=10, shut=None, box=None, frame=CREAM, seed=1):
    """x: the left of the glass. shut: shutters. box: the flowers in its window box."""
    c.pane(x, y, w, h, frame)
    if shut:
        for X in (x - 6, x + w + 2):
            c.r(X, y - 1, 4, h + 3, shut[3]); c.r(X, y - 1, 1, h + 3, shut[4]); c.r(X + 3, y - 1, 1, h + 3, shut[1])
            for j in range(y + 1, y + h + 1, 3): c.r(X + 1, j, 2, 1, shut[2])
    if box: c.flowers(x - 2, y + h + 1, w + 4, seed, box)
def lantern(c, x, y): c.r(x - 1, y - 2, 4, 1, IRON[1]); c.r(x - 1, y - 1, 4, 5, IRON[2]); c.r(x, y, 2, 3, GOLD[4]); c.p(x, y, GOLD[5]); c.glowr(x, y, 2, 3, GLOW['lamp'])
def chimney(c, x, top, h, R=RED, pot=True, w=9, big=0):
    c.r(x, top, w, h, R[2])
    for j in range(0, h, 3):
        c.r(x, top + j + 2, w, 1, R[1])
        for i in range((j // 3 % 2) * 2, w, 5): c.r(x + i, top + j, 1, 2, R[1])
    c.r(x, top, 1, h, R[4]); c.r(x + w - 2, top, 2, h, R[1]); c.r(x - 1, top - 1, w + 2, 3, STONE[3]); c.r(x - 1, top - 1, w + 2, 1, STONE[5]); c.r(x - 1, top + 1, w + 2, 1, STONE[1])
    if pot: c.r(x + 2, top - 4, w - 5, 3, ORANGE[2]); c.r(x + 2, top - 4, 1, 3, ORANGE[4])
    c.smoke(x + w / 2, top - 6, big)
def ivy(c, x, y0, y1, side=1, n=60, spread=6, seed=3, bloom=None, R=LEAF):
    """Up a corner, thicker at the bottom. side: which way it spreads."""
    r = random.Random(seed); q = []
    for _ in range(n): t = r.random(); q.append((round(x + side * abs(r.gauss(0, 1)) * (spread * (1 - t) + 1.5)), round(y1 - t * (y1 - y0)), 3 if r.random() < .55 else 2))
    c.leaves(q, R, seed, bloom)
def eaves(c, x, y, w, d=4): c.dim(rect(x, y, w, d) | (rect(x, y + d, w, 1) & (XX % 6 < 3)), .62)

def slope(c, R, top, bot, half, hip=6, x=0, seed=2, ridge=True):
    """A roof sloping towards you, with a ridge along the top and a scalloped edge."""
    m = (YY >= top) & (YY < bot) & (np.abs(XX + .5 - x) <= half - hip * np.clip(1 - (YY - top) / (bot - top), 0, 1) ** .8); c.tiles(m, R, seed=seed); c.dim(m & (XX + .5 - x > half - 9 - hip * (1 - (YY - top) / (bot - top))), .84)
    for X in range(-half + x, half + x):
        if X % 6 == 0: c.a[bot - 1 + OY, X + OX] = 0
    if ridge:
        q = half - hip; c.r(x - q, top - 2, 2 * q, 1, R[5]); c.r(x - q, top - 1, 2 * q, 2, R[4]); c.r(x - q, top + 1, 2 * q, 1, R[1]); [c.r(X, top - 2, 1, 3, R[2]) for X in range(x - q + 5, x + q - 1, 6)]
def gable(c, R, top, eave, half, wallfn, trim_=CREAM, thick=8, x=0, seed=2):
    """A house end-on: two roof slopes meeting over the front wall, with painted bargeboards."""
    rise = eave - top; d = np.abs(XX + .5 - x); line = top + d * rise / half
    c.tiles((YY >= top - 13 + d * .16) & (YY < line + 1) & (d <= half + 1), R, seed=seed, wide=.5); c.dim((XX + .5 > x) & (YY < line + 1) & (d <= half + 1), .80)
    c.r(x - 1, top - 14, 2, 14, R[4])
    f = (YY >= line) & (YY < eave + 4) & (d < half - 1); wallfn(f)
    c.dim(f & (YY < line + 7), .70); b = (YY >= line) & (YY < line + 3) & (d <= half + 1); c.fill(b, trim_[4]); c.fill(b & (YY < line + 1), trim_[5]); c.fill(b & (YY >= line + 2), trim_[2]); c.dim(b & (XX > x), .86, (120, 80, 130))
def dormer(c, x, y, R, w=9, h=9, face=CREAM):
    """A window standing up out of the roof. y: the top of its little gable."""
    b = w // 2 + 4; bot = y + b + h + 2
    c.r(x - b + 1, y + b - 1, 2 * b - 1, bot - y - b + 1, face[4]); c.r(x + b - 3, y + b - 1, 3, bot - y - b + 1, face[3])
    for j in range(b + 2):
        for X in range(x - j, x + j + 1):
            d = j - abs(X - x); c.p(X, y + j, (R[5] if d < 1 else R[4] if d < 2 else R[1]) if X <= x else (R[4] if d < 1 else R[2] if d < 2 else R[1])) if d < 3 else c.p(X, y + j, face[3])
    c.pane(x - w // 2, y + b, w, h, face, sill=False); c.r(x - b, bot, 2 * b + 1, 1, R[1]); c.dim(rect(x + b, y + b + 1, 5, h) & (XX - x - b < (YY - y - b) * .8), .72)
def sign(c, x, y, w, h, R, art_=None, key=None, face=None):
    c.r(x, y, w, h, R[1]); c.r(x + 1, y + 1, w - 2, h - 2, (face or R[3])); c.r(x + 1, y + 1, w - 2, 1, (R[4])); 
    if art_: c.m(x + (w - len(art_[0])) // 2, y + (h - len(art_)) // 2, art_, key)
def awning(c, x, y, w, h, R, st=5, W_=CREAM):
    for j in range(h + 3):
        for i in range(w):
            s, k = divmod(i, st)
            if j >= h and (j - h) > (0 if k in (0, st - 1) else 2 if 1 < k < st - 2 else 1): continue
            q = R if s % 2 == 0 else W_; t = 4 if j < h * .3 else 3 if q is R else 4; c.p(x + i + (1 if j < 2 and i < w / 2 else 0), y + j, q[5] if j == 0 else q[t - (k == st - 1) - (j == h - 1)])
    c.dim(rect(x + 1, y + h + 1, w - 2, 3) & ~rect(0, 0, 0, 0) & (c.a[..., 3] > 0) & (YY >= y + h + 3), .7)

HW = 33
def cottage(name, roof, wallR=CREAM, kind='plaster', d=TEAL, dx=0, wins=(-26, 17), shut=None, box=None, top=-42, eave=-15, dorm=(), chim=None, hip=6, extra=None, frame=CREAM, seed=1, darch=True):
    """The usual shape: a long roof over a low front, door in the middle."""
    @art(name, 'hartley', depth=22)
    def f(c):
        wall(c, -HW + 1, eave, 2 * HW - 2, B - eave, kind, wallR, seed)
        if extra and extra.get('wall'): extra['wall'](c)
        if chim: chimney(c, *chim)
        for x in wins: window(c, x, eave + 9, shut=shut, box=box, frame=frame, seed=seed + x)
        door(c, dx, d, arch=darch); eaves(c, -HW + 1, eave, 2 * HW - 2); slope(c, roof, top, eave + 2, HW + 3, hip, seed=seed)
        for x, y in dorm: dormer(c, x, y, roof)
        if extra and extra.get('top'): extra['top'](c)
    return f

cottage('h_no7', RED, d=BLUE, shut=BLUE, box=(RED, WHITE), chim=(-22, -51, 14), dorm=((8, -37),), extra=dict(top=lambda c: (lantern(c, 9, -6), kennel(c))))
def kennel(c):
    c.poly([(-36, 0), (-30, -7), (-24, 0)], RED[3]); c.line(-36, 0, -30, -7, RED[5]); c.r(-35, 1, 11, 11, WOOD[3]); c.r(-35, 1, 1, 11, WOOD[4]); c.r(-26, 1, 2, 11, WOOD[1]); c.fill(oval(-29.5, 8, 3, 5) & (YY < 12), DARKWOOD[0]); c.r(-31, 8, 3, 2, WOOD[4]); c.p(-29, 8, INK)
cottage('h_no9', GREEN, d=RED, shut=RED, box=(GOLD, PINK), chim=(13, -51, 14), dorm=((-10, -37),), seed=4, extra=dict(top=lambda c: (lantern(c, 9, -6), ivy(c, -32, -14, 9, 1, 34, 4, 5))))
cottage('h_no8', ORANGE, d=GREEN, chim=(16, -52, 14), seed=6, extra=dict(wall=lambda c: timber(c, -32, -15, 64, 25, (-32, -12, 9, 29), (-4 - 11,)), top=lambda c: (lantern(c, 13, -6), foliage(c, [(26, 7, 7, 5), (17, 8, 6, 4)], LEAF, 3))))
cottage('h_no4', BLUE, CREAM, d=ORANGE, shut=ORANGE, box=(WHITE, INDIGO), chim=(-21, -51, 14), dorm=((9, -37),), seed=8, extra=dict(top=lambda c: (lantern(c, 9, -6), ivy(c, 32, -20, 9, -1, 60, 5, 7, WHITE))))
cottage('h_rose', RED, CREAM, d=TEAL, wins=(16,), dx=-10, shut=TEAL, box=(PINK, WHITE), chim=(14, -51, 14), dorm=((-9, -37),), seed=9,
        extra=dict(top=lambda c: (window(c, -29, -6, 7, 9), ivy(c, -19, -14, 9, 1, 40, 2.4, 2, PINK), ivy(c, -1, -14, 9, -1, 40, 2.4, 4, PINK), c.leaves([(x, round(-14 - 3 * math.cos((x + 10) / 7)), 3) for x in range(-19, 0)] * 2, LEAF, 5, PINK))))
cottage('h_keeper', BLUE, WHITE, d=RED, shut=BLUE, chim=(14, -50, 14), seed=11, extra=dict(top=lambda c: (buoy(c, -17, -1) if False else None, boots(c), lantern(c, 9, -6))))
def boots(c): [(c.r(x, 6, 3, 5, IRON[1]), c.r(x, 6, 1, 4, IRON[3]), c.r(x + 1, 10, 4, 2, IRON[1])) for x in (24, 29)]
def buoy(c, x, y):
    m = oval(x, y, 5, 5) & ~oval(x, y, 2, 2); c.fill(m, WHITE[4]); c.fill(m & (np.abs(XX + .5 - x) < 1.6), RED[3]); c.fill(m & (np.abs(YY + .5 - y) < 1.6), RED[3]); c.p(x - 3, y - 4, WHITE[5])

def shop(name, roof, d, aw, awc, sgn, top=-44, eave=-17, extra=None, wallR=CREAM, chim=None, seed=1, goods=None, kind='plaster'):
    """A cottage with a big shop window under an awning."""
    @art(name, 'hartley', depth=22)
    def f(c):
        wall(c, -32, eave, 64, B - eave, kind, wallR, seed)
        if chim: chimney(c, *chim)
        c.r(-28, -8, 30, 13, DARKWOOD[2]); c.r(-27, -7, 28, 11, BLUE[1]); c.r(-27, -7, 28, 5, BLUE[2]); c.glowr(-27, -7, 28, 11)
        for i, (R, s) in enumerate(goods): x = -26 + i * 27 // len(goods); c.m(x, 0, s, {'a': R[5], 'b': R[4], 'c': R[3], 'd': R[2]}); c.glowr(x, 0, 5, 4, R[4])
        c.r(-29, 4, 32, 3, WOOD[3]); c.r(-29, 4, 32, 1, WOOD[5]); c.r(-29, 6, 32, 1, WOOD[1]); door(c, 16, d, arch=False); lantern(c, 26, -6); eaves(c, -32, eave, 64); awning(c, -30, eave + 3, 35, 7, awc)
        slope(c, roof, top, eave + 2, 36, 6, seed=seed); sgn(c)
        if extra: extra(c)
    return f
LOAF, POT, BOX_ = [' ab ', 'abbc', 'bccd'], [' a ', 'bcb', 'cdc', ' d '], ['aaaa', 'bccd', 'bccd']
shop('h_bakery', ORANGE, RED, 7, ORANGE, lambda c: (sign(c, -11, -30, 22, 11, WOOD, [' aabaabaa ', 'abbabbabbc', 'bccbccbccd', ' ddcddcdd '], {'a': STRAW[5], 'b': STRAW[4], 'c': STRAW[2], 'd': WOOD[2]}, CREAM[4])), chim=(-25, -53, 14, RED, True, 9), goods=[(STRAW, LOAF), (WOOD, LOAF), (STRAW, LOAF), (WOOD, LOAF), (STRAW, LOAF)], seed=3)
shop('h_post', RED, RED, 7, RED, lambda c: (sign(c, -9, -30, 18, 11, INDIGO, ['aaaaaaaaaa', 'abaaaaaaba', 'aabaaaabaa', 'aaabbbbaaa', 'aaaaaaaaaa'], {'a': WHITE[5], 'b': INDIGO[2]})), goods=[(WOOD, BOX_), (BLUE, BOX_), (WOOD, BOX_), (PINK, BOX_)], seed=5,
     extra=lambda c: (c.tube(29, -1, 6, 12, RED), c.dome(32, -1, 4, 4, RED), c.r(30, 2, 4, 1, INK), c.r(30, 5, 3, 3, WHITE[4]), c.r(28, 10, 8, 2, RED[1])))

def gabled(name, roof, front, top=-54, eave=-22, trim_=CREAM, seed=2, half=35):
    """front(c, m): paint the front wall inside mask m, then its details."""
    @art(name, 'hartley', depth=22)
    def f(c):
        def wallfn(m):
            t = C(); front(t, 'wall'); t.a[~m & (YY < eave + 4)] = 0; c.put(t)
        t = C(); front(t, 'wall'); t.a[YY < eave + 4] = 0; c.put(t); gable(c, roof, top, eave, half, wallfn, trim_, seed=seed); front(c, 'more')
    return f
def store(c, w):
    if w == 'wall': return wall(c, -31, -54, 62, 64, 'boards', SLATE)
    sign(c, -20, -31, 40, 10, RED, ['a   a  aa  a  aaa', 'aa aa a  a a a   ', 'a a a a  a   aaa ', 'a   a a  a     a ', 'a   a  aa    aaa '], {'a': CREAM[5]}); c.pane(-4, -45, 9, 7)
    for x in (-28, 10): c.r(x, -9, 18, 14, DARKWOOD[2]); c.r(x + 1, -8, 16, 12, BLUE[2]); c.r(x + 1, -8, 16, 1, BLUE[1]); c.glowr(x + 1, -8, 16, 12)
    for x, R in ((-26, RED), (-21, GOLD), (-16, GREEN), (12, BLUE), (17, ORANGE), (22, PINK)): c.m(x, -1, [' a ', 'bcc', 'bcd', 'ccd'], {'a': R[5], 'b': R[4], 'c': R[3], 'd': R[2]})
    door(c, 0, RED, arch=False); awning(c, -30, -19, 60, 7, GREEN)
    for x, R in ((-34, ORANGE), (22, LEAF)): c.box(x, 6, 12, 6, WOOD, 3); [c.ball(x + 2.5 + i * 3.4, 3.5, 2, 2.2, R, False) for i in range(3)]
gabled('h_store', BLUE, store)
def tearoom(c, w):
    if w == 'wall': return wall(c, -31, -56, 62, 66, 'plaster', PINK)
    timber(c, -31, -22, 62, 32, (), (-19,), ((-18, -20, -6, -40), (17, -20, 5, -40)), WOOD); c.pane(-5, -36, 11, 11, CREAM); c.flowers(-7, -24, 15, 4, (WHITE, PINK))
    for x in (-27, 15): window(c, x, -9, 11, 10, box=(PINK, WHITE, GOLD), seed=x)
    door(c, 0, PURPLE, 13, 22); sign(c, 14, -30, 14, 11, CREAM, ['  a a   ', ' bbbbb  ', ' bccccbb', ' bcccc b', '  dddbb '], {'a': BLUE[4], 'b': TEAL[4], 'c': TEAL[3], 'd': TEAL[2]}, CREAM[5]); awning(c, -9, -16, 18, 4, PINK); lantern(c, -12, -6)
gabled('h_tearoom', PURPLE, tearoom, -56, -22)
def cot6(c, w):
    if w == 'wall': return wall(c, -31, -52, 62, 62, 'plaster', CREAM, 5)
    timber(c, -31, -20, 62, 30, (-31, 28), (-20,), ((-19, -21, -4, -40), (18, -21, 3, -40), (-29, -5, -22, -17), (28, -5, 21, -17)), DARKWOOD); c.pane(-4, -35, 9, 10); [window(c, x, -7, box=(PURPLE, WHITE), seed=x) for x in (-24, 15)]; door(c, 0, PURPLE); lantern(c, 9, -6)
gabled('h_no6', PURPLE, cot6, -50, -21)
def seaview(c, w):
    if w == 'wall': return wall(c, -31, -52, 62, 62, 'boards', TEAL[:3] + ramp('5fc0ac', '9be0c4', 'd8f8e0'), 5)
    c.pane(-5, -36, 11, 11, WHITE); c.r(-14, -21, 28, 2, WHITE[4]); c.r(-14, -13, 28, 2, WHITE[5]); [c.r(x, -20, 1, 8, WHITE[4]) for x in range(-14, 15, 3)]; [window(c, x, -7, shut=BLUE, frame=WHITE) for x in (-23, 14)]; door(c, 0, BLUE, stone=WHITE, h=19)
gabled('h_seaview', RED, seaview, -51, -21, WHITE)
def harbour(c, w):
    if w == 'wall': return wall(c, -31, -54, 62, 64, 'boards', BLUE, 5)
    m = ['   a   ', '  aba  ', '   a   ', ' aaaaa ', '   a   ', '   a   ', 'a  a  a', 'aa a aa', ' aaaaa ']; c.m(-3, -41, m, {'a': WHITE[5], 'b': BLUE[2]}); window(c, 13, -8, 12, 10, frame=WHITE); window(c, -22, -8, 9, 10, frame=WHITE); c.pane(-6, -28, 5, 6, WHITE, False); c.pane(2, -28, 5, 6, WHITE, False)
    door(c, 0, WHITE, stone=None); buoy(c, -28, 0); lantern(c, 9, -6)
gabled('h_harbour', INDIGO, harbour, -54, -21, WHITE)

def thatch(c, top, bot, half, x=0, seed=1):
    """A deep straw roof, combed downwards and cut in a scalloped edge."""
    t = (YY - top) / (bot - top); m = (YY >= top) & (np.abs(XX + .5 - x) < half * np.clip(1 - np.clip(1 - t, 0, 1) ** 2.6 * .62, 0, 1)) & (YY < bot + 2 * np.sin((XX - x) * .32)); r = random.Random(seed); c.fill(m, STRAW[3])
    u = (XX - x) / half; c.fill(m & (u > .45), STRAW[2]); c.fill(m & (u + t * .4 < -.1) & (t < .62), STRAW[4])
    for _ in range(int(half * 6)):
        X, T = r.uniform(-1, 1), r.random(); y = round(top + 3 + T * (bot - top - 7)); q = round(x + X * half * (.6 + .4 * T)); k = 2 if X > .4 else 3; l = r.choice([3, 4, 5]); col = STRAW[k - 1] if r.random() < .5 else STRAW[k + 1]
        for j in range(l):
            Q = round(q + X * j * .5)
            if m[min(H - 1, y + j + OY), Q + OX]: c.p(Q, y + j, col)
    c.fill(m & ~np.roll(m, -1, 0), STRAW[0]); c.fill(m & ~np.roll(m, -2, 0) & np.roll(m, -1, 0), STRAW[1]); c.fill(m & ~np.roll(m, -4, 0) & np.roll(m, -2, 0) & (XX % 4 < 2), STRAW[2])
    q = round(half * .42); c.r(x - q, top - 2, 2 * q, 5, STRAW[2]); c.r(x - q, top - 2, 2 * q, 1, STRAW[5]); c.r(x - q, top - 1, 2 * q, 1, STRAW[4]); [c.line(X, top - 1, X + 3, top + 2, STRAW[0]) for X in range(x - q + 1, x + q - 3, 5)]; [c.line(X + 3, top - 1, X, top + 2, STRAW[0]) for X in range(x - q + 1, x + q - 3, 5)]
@art('h_ned', 'hartley', depth=22)
def ned(c):
    wall(c, -31, -12, 62, 22, 'plaster', CREAM, 3); [window(c, x, -5, 9, 8, box=(PINK, WHITE), seed=x) for x in (-25, 16)]; door(c, 0, GREEN); chimney(c, 14, -51, 14, STONE); eaves(c, -31, -12, 62, 5); thatch(c, -44, -9, 37, 0, 4)
    ivy(c, -9, -9, 9, 1, 26, 1.6, 6, PINK); ivy(c, 9, -9, 9, -1, 26, 1.6, 7, PINK); ivy(c, -33, -9, 9, 1, 30, 4, 8, PINK)
@art('h_netloft', 'hartley', depth=22)
def netloft(c):
    wall(c, -30, -12, 60, 22, 'stone', STONE, 5); c.r(-10, -8, 20, 18, WOOD[1]); c.r(-8, -6, 16, 16, DARKWOOD[0]); c.r(-10, -8, 20, 2, WOOD[4]); c.r(-10, -8, 2, 18, WOOD[3])
    for i in range(5): c.line(-28 + i * 4, -6, -28 + i * 4, 6, STRAW[4]); c.line(-28, -5 + i * 3, -12, -5 + i * 3, STRAW[4])
    [c.ball(x, y, 2.6, 2.6, R, False) for x, y, R in ((16, 0, ORANGE), (21, 3, BLUE), (25, -1, GOLD), (18, 6, RED))]; c.line(16, -6, 16, -2, WOOD[1]); c.line(25, -6, 25, -3, WOOD[1]); eaves(c, -30, -12, 60, 4); thatch(c, -46, -9, 35, 0, 9)
@art('h_school', 'hartley', depth=22)
def school(c):
    wall(c, -34, -18, 68, 28, 'plaster', RED[:2] + ramp('b0614e', 'd48a62', 'eab07c', 'ffd8a4'), 2)
    for y in range(-14, 5, 4): [c.r(x + (y % 8) // 2, y, 3, 1, ramp('b0614e')[0]) for x in range(-33, 30, 9)]
    for x in (-29, -17, 9, 21): window(c, x, -9, 8, 11, frame=WHITE); c.m(x + 2, -5, [' a ', 'aba', 'c c'], {'a': WHITE[5], 'b': RED[3], 'c': GOLD[4]})
    door(c, 0, BLUE, 14, 22, stone=WHITE); eaves(c, -34, -18, 68); slope(c, SLATE, -44, -16, 37, 7, seed=7)
    c.r(-7, -58, 14, 16, WHITE[4]); c.r(4, -58, 3, 16, WHITE[2]); c.r(-4, -55, 8, 9, INDIGO[0]); c.ball(0, -50, 3, 3.4, GOLD, False); c.r(-1, -47, 2, 2, GOLD[1]); c.r(-9, -44, 18, 2, WHITE[5]); c.tiles((YY >= -68) & (YY < -57) & (np.abs(XX + .5) < (YY + 69) * .85), SLATE, 5, 4); c.r(-1, -72, 2, 5, GOLD[3]); c.p(-1, -73, GOLD[5])
@art('h_forge', 'hartley', depth=22)
def forge(c):
    wall(c, -33, -16, 66, 26, 'stone', SLATE, 4); c.fill(rect(-27, -9, 28, 19) & (oval(-13, 3, 14, 13) | (YY > 2)), IRON[0]); m = rect(-25, -7, 24, 17) & (oval(-13, 4, 12, 11) | (YY > 3)); c.fill(m, RED[0]); c.fill(m & oval(-13, 11, 11, 11), RED[2]); c.fill(m & oval(-13, 11, 9, 7), ORANGE[3]); c.fill(m & oval(-13, 11, 6, 4), GOLD[4]); c.glow(m, GLOW['fire'])
    c.m(-18, 3, ['aaaaaaab ', ' abbbbb  ', '  bbb    ', ' bbbbb   ', 'bbbbbbb  '], {'a': IRON[4], 'b': IRON[1]}); window(c, 12, -7, 10, 9, frame=WOOD); c.r(26, 0, 7, 10, WOOD[2]); c.r(26, 0, 1, 10, WOOD[4]); c.r(26, 2, 7, 1, IRON[3]); c.r(26, 7, 7, 1, IRON[3]); c.r(27, 0, 5, 1, BLUE[4])
    chimney(c, 12, -58, 24, STONE, False, 13, 1); eaves(c, -33, -16, 66); slope(c, SLATE, -44, -14, 37, 6, seed=3); sign(c, 3, -25, 17, 10, WOOD, ['aaaaaabb', ' abbbb  ', '  bb    ', ' bbbb   '], {'a': IRON[4], 'b': IRON[2]}, CREAM[4])
@art('h_pub', 'hartley', depth=22)
def pub(c):
    wall(c, -33, -36, 66, 46, 'plaster', CREAM, 6); timber(c, -33, -36, 66, 46, (-33, -13, 10, 30), (-18,), ((-30, -21, -24, -33), (29, -21, 23, -33))); chimney(c, 18, -64, 14)
    for x in (-25, -4, 17): window(c, x, -32, 9, 10, box=(RED, GOLD), seed=x)
    for x in (-27, 15): window(c, x, -8, 11, 10)
    door(c, 0, GREEN, 14, 22); eaves(c, -33, -36, 66, 3); c.dim(rect(-33, -15, 66, 2), .7); slope(c, PURPLE, -58, -33, 37, 7, seed=8)
    c.r(-37, -17, 9, 1, IRON[2]); sign(c, -44, -15, 13, 14, INDIGO, ['  a  ', ' aba ', ' aaa ', ' aaa ', 'caaac', 'c d c', 'ccccc', ' ccc '], {'a': WHITE[5], 'b': RED[3], 'c': GOLD[3], 'd': ORANGE[4]}); lantern(c, -10, -7); lantern(c, 9, -7); c.tube(25, 2, 9, 11, WOOD, 2); c.r(25, 5, 9, 1, IRON[3]); c.r(25, 10, 9, 1, IRON[3]); c.light(-20, 13, 1.6)
@art('h_hall', 'hartley', depth=26)
def hall(c):
    wall(c, -47, -28, 94, 40, 'plaster', CREAM, 3); c.stones(-48, 2, 96, 10, STONE, 10, 5)
    for x in (-42, 31): c.fill(rect(x - 1, -18, 13, 20) & (oval(x + 5.5, -11, 6.5, 7.5) | (YY > -12)), WHITE[4]); m = rect(x, -17, 11, 17) & (oval(x + 5.5, -11, 5.5, 6.5) | (YY > -12)); c.fill(m, BLUE[2]); c.fill(m & ((XX + YY) % 9 < 2), BLUE[4]); c.fill(m & (XX == x + 5), WHITE[4]); c.fill(m & (YY == -9), WHITE[4]); c.glow(m); c.r(x - 2, 1, 15, 2, WHITE[5])
    eaves(c, -47, -28, 94); slope(c, INDIGO, -62, -26, 50, 10, seed=5)
    # the porch
    c.r(-27, -18, 54, 28, CREAM[2]); c.r(-27, -18, 54, 5, CREAM[1]); door(c, 0, RED, 15, 25, step=False); [(lantern(c, x, -4)) for x in (-14, 12)]
    for x in (-27, -14, 9, 22): c.tube(x, -18, 5, 27, WHITE); c.r(x - 1, -19, 7, 2, WHITE[5]); c.r(x - 1, 8, 7, 2, WHITE[3])
    for j in range(3): c.r(-30 - j * 2, 10 + j * 2, 60 + j * 4, 1, STONE[5]); c.r(-30 - j * 2, 11 + j * 2, 60 + j * 4, 1, STONE[2])
    c.poly([(-32, -18), (0, -36), (32, -18)], WHITE[4]); c.poly([(-24, -19), (0, -32), (24, -19)], CREAM[3]); c.line(-32, -19, 0, -37, WHITE[5], 2); c.line(0, -37, 32, -19, WHITE[2], 2); c.r(-33, -19, 66, 2, WHITE[5]); c.r(-33, -17, 66, 1, WHITE[2]); c.m(-3, -27, ['  a  ', ' aba ', 'abbba', ' bbb ', ' c c '], {'a': GOLD[5], 'b': GOLD[3], 'c': GOLD[2]})
    # clock tower
    c.r(-13, -88, 26, 30, CREAM[4]); c.r(6, -88, 7, 30, CREAM[3]); c.r(-15, -61, 30, 3, WHITE[4]); c.r(-15, -59, 30, 1, WHITE[2]); c.r(-15, -89, 30, 3, WHITE[5]); c.r(-15, -87, 30, 1, WHITE[2]); c.el(0, -73, 9, 9, GOLD[3]); c.el(0, -73, 7.4, 7.4, WHITE[5]); c.fill(oval(0, -73, 9, 9) & ~oval(0, -73, 7.4, 7.4) & (XX > 1), GOLD[2]); c.r(-1, -78, 1, 6, INK); c.r(-1, -73, 5, 1, INK); c.glow(oval(0, -73, 7.4, 7.4), (255, 236, 170)); [c.p(x, y, INDIGO[2]) for x, y in ((-1, -80), (6, -73), (-7, -73), (-1, -67))]
    m = (YY >= -107) & (YY < -88) & (np.abs(XX + .5) < 3 + (YY + 107) * .78); c.tiles(m, INDIGO, 5, 4); c.r(-1, -116, 1, 9, GOLD[3]); c.m(0, -116, ['aab  ', 'aaabb', 'aab  '], {'a': RED[4], 'b': RED[2]})
@art('h_club', 'hartley', depth=20)
def club(c):
    wall(c, -27, -14, 54, 24, 'plaster', WHITE, 4); [window(c, x, -7, 9, 9, frame=WHITE) for x in (-22, 13)]; door(c, 0, ORANGE, stone=TEAL); c.dome(0, -13, 29, 32, TEAL); [c.fill(oval(0, -13, w, 32) & ~oval(0, -13, w - 1, 32) & (YY < -13), TEAL[2]) for w in (10, 21)]; c.r(-30, -15, 60, 3, WHITE[4]); c.r(-30, -15, 60, 1, WHITE[5]); c.r(-30, -13, 60, 1, WHITE[2])
    c.poly([(2, -44), (9, -45), (12, -22), (4, -22)], IRON[0]); c.line(8, -30, 17, -50, GOLD[3], 5); c.line(6, -31, 15, -51, GOLD[5], 1); c.line(15, -46, 18, -52, IRON[2], 6); c.r(-13, -22, 20, 0, WHITE[4]); sign(c, -12, -22, 24, 6, INDIGO, ['a a a a a a a'], {'a': GOLD[4]}); lantern(c, 9, -5)
    c.r(29, 0, 2, 11, IRON[3]); c.ball(30, -3, 6, 6, WHITE); c.el(30, -3, 3, 3, WHITE[2]); c.r(29, -4, 2, 2, RED[3])
@art('h_lighthouse', 'hartley', depth=14)
def lighthouse(c):
    c.ball(-19, 8, 7, 5, STONE, False); c.ball(18, 8, 8, 5, STONE, False); c.ball(0, 6, 22, 9, STONE, False)
    for y in range(-68, 6):
        h = 11 + (y + 68) * .085; R = [RED, WHITE][((y + 68) // 15) % 2]
        for x in range(round(-h), round(h)): u = (x + h) / (2 * h); c.p(x, y, R[2 if u < .06 else 4 if u < .28 else 3 if u < .64 else 2 if u < .88 else 1])
    for y in (-46, -17): c.pane(-3, y, 5, 7, CREAM, False)
    door(c, 0, BLUE, 11, 18, y=6); c.r(-15, -71, 30, 4, IRON[1]); c.r(-15, -71, 30, 1, IRON[4]); [c.r(x, -77, 1, 6, WHITE[3]) for x in range(-14, 15, 4)]; c.r(-14, -78, 29, 1, WHITE[5]); c.r(-9, -86, 18, 15, GOLD[4]); c.r(-9, -86, 18, 2, GOLD[2]); c.el(0, -78, 5, 5, GOLD[5]); [c.r(x, -86, 1, 15, IRON[1]) for x in (-9, -4, 3, 8)]; c.glowr(-8, -84, 16, 13, (255, 240, 170)); c.dome(0, -85, 12, 10, RED); c.r(-13, -87, 26, 2, RED[1]); c.r(-1, -99, 2, 5, GOLD[3]); c.p(-1, -100, GOLD[5]); [c.r(x, -77, 1, 6, WHITE[4]) for x in (-14, 13)]
    c.pts.append(['beam', 0, -78 / 24, -.363, 0, ''])
@art('h_barn', 'hartley', depth=24)
def barn(c):
    P = [(-37, -26), (-27, -46), (0, -59), (27, -46), (37, -26)]; back = polygon([(-37, -26), (-27, -50), (0, -67), (27, -50), (37, -26)]); face = polygon([(-34, 10), (-34, -25), (-25, -43), (0, -55), (25, -43), (34, -25), (34, 10)]); c.tiles(back, SLATE, 6, 5, 4, wide=.5); c.dim(back & (XX > 0), .8)
    t = C(); t.planks(-34, -56, 68, 66, RED, 6, 4, 2); t.a[~face] = 0; c.put(t); c.stones(-35, 7, 70, 4)
    for a, b in zip(P, P[1:]): c.line(*a, *b, CREAM[4], 3); c.line(a[0], a[1] - 1, b[0], b[1] - 1, CREAM[5]); 
    c.dim(face & (YY < np.interp(XX, [p[0] for p in P], [p[1] for p in P]) + 7) & (YY > np.interp(XX, [p[0] for p in P], [p[1] for p in P]) + 2), .66)
    c.r(-7, -42, 14, 13, CREAM[4]); c.r(-5, -40, 10, 11, DARKWOOD[0]); c.r(-5, -34, 10, 5, STRAW[3]); c.r(-5, -34, 10, 1, STRAW[5]); c.m(-6, -30, ['a bab ab ab', ' a  b a  b '], {'a': STRAW[4], 'b': STRAW[3]}); c.glowr(-5, -40, 10, 6); c.r(-9, -29, 18, 2, CREAM[5]); c.r(-9, -27, 18, 1, CREAM[2])
    c.r(-19, -19, 38, 29, CREAM[4]); [(c.planks(x, -17, 16, 26, RED, 4, 3, 2), c.line(x, -17, x + 15, 8, CREAM[4], 2), c.line(x + 15, -17, x, 8, CREAM[4], 2), c.r(x, -5, 16, 2, CREAM[5])) for x in (-17, 1)]; c.r(-19, -19, 38, 1, CREAM[5]); lantern(c, 24, -12); c.r(-1, -76, 1, 12, IRON[3]); c.m(-5, -78, ['a   aa ', 'aa aaab', ' aaaa  ', '  aa   '], {'a': IRON[3], 'b': GOLD[3]})
@art('h_workshop', 'hartley', depth=20)
def workshop(c):
    wall(c, -32, -14, 64, 24, 'planks', WOOD, 4); window(c, -22, -7, 11, 9, frame=WOOD); c.r(-3, -10, 25, 20, DARKWOOD[1]); c.r(-1, -8, 21, 18, TEAL[1]); [c.r(-1, y, 21, 1, TEAL[2]) for y in range(-8, 10, 3)]; c.r(8, 7, 4, 1, GOLD[3]); eaves(c, -32, -14, 64)
    m = (YY >= -40) & (YY < -11) & (np.abs(XX + .5) < 37 - (-11 - YY) * .12); c.fill(m, TEAL[2]); c.fill(m & (XX % 6 == 0), TEAL[3]); c.fill(m & (XX % 6 == 5), TEAL[1]); c.fill(m & (YY < -38), TEAL[4]); c.poly([(-10, -32), (6, -35), (8, -24), (-8, -22)], ORANGE[2]); [c.line(-9 + i * 4, -31 - i, -7 + i * 4, -23 - i // 2, ORANGE[1]) for i in range(1, 4)]; c.dim(m & (XX > 27), .8)
    c.r(6, -18, 16, 5, CREAM[3]); c.r(6, -18, 16, 1, CREAM[5]); c.r(8, -16, 12, 1, WOOD[2]); ivy(c, -37, -30, 9, 1, 130, 9, 4); ivy(c, 38, -34, 9, -1, 110, 8, 6); c.leaves([(x, round(-22 + 3 * math.sin(x * .4)), 3) for x in range(-30, 4)] * 2, LEAF, 8)
@art('h_arch', 'hartley', depth=12)
def arch(c):
    for x in (-58, 40): c.stones(x, -30, 18, 40, STONE, 9, 5, x + 60); c.dim(rect(x + 14, -30, 4, 40), .8); c.r(x - 1, -32, 20, 3, STONE[5]); c.r(x - 1, -30, 20, 1, STONE[2]); c.stones(x - 1, 6, 20, 5, STONE, 10, 5)
    o = (((XX + .5) / 58) ** 2 + ((YY + 30) / 24) ** 2 < 1) & (((XX + .5) / 42) ** 2 + ((YY + 28) / 12) ** 2 > 1) & (YY < -30); c.fill(o, STONE[3]); a = np.arctan2((YY + 28) * 1.8, XX + .5); c.fill(o & ((XX + .5) ** 2 / 58 ** 2 + ((YY + 30) / 24) ** 2 > .88), STONE[5]); [c.line(46 * math.cos(q), -29 - 13 * math.sin(q), 57 * math.cos(q), -30 - 23 * math.sin(q), STONE[1]) for q in np.arange(.3, 3, .24)]; c.fill(o & ((XX + .5) ** 2 / 46 ** 2 + ((YY + 28) / 14) ** 2 < 1), STONE[2])
    c.poly([(-7, -57), (7, -57), (5, -38), (-5, -38)], STONE[4]); c.r(-7, -57, 14, 1, STONE[5]); c.r(3, -56, 2, 18, STONE[2]); [(c.ball(x, -36, 5, 5, STONE)) for x in (-49, 49)]
    c.r(-32, -37, 64, 11, GOLD[2]); c.r(-32, -37, 64, 1, GOLD[4]); c.r(-31, -36, 62, 9, INDIGO[2]); c.r(-31, -36, 62, 1, INDIGO[1]); L = ['a a  a  aa  aaa a   aaa a a', 'a a a a a a  a  a   a   a a', 'aaa aaa aa   a  a   aa   a ', 'a a a a a a  a  a   a    a ', 'a a a a a a  a  aaa aaa  a ']; c.m(-13, -34, L, {'a': CREAM[5]}); [c.r(x, -40, 1, 4, IRON[2]) for x in (-26, 25)]
    for x in (-37, 35): lantern(c, x, -14)
    ivy(c, -60, -28, 9, 1, 90, 6, 5, WHITE); ivy(c, 59, -28, 9, -1, 90, 6, 9, PINK)
