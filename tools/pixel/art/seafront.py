"""The Strand, Hartley's harbour front: tall, narrow, painted buildings joined in terraces, the pub in the middle, and the life outside it."""
from px import *
from nature import foliage
from hartley import *
import hartley as H_

FONT = dict(A='.a.a.aaaaa.aa.a', B='aa.a.aaa.a.aaa.', C='.aaa..a..a...aa', D='aa.a.aa.aa.aaa.', E='aaaa..aa.a..aaa', F='aaaa..aa.a..a..', G='.aaa..a.aa.a.aa', H='a.aa.aaaaa.aa.a', I='aaa.a..a..a.aaa', K='a.aa.aaa.a.aa.a', L='a..a..a..a..aaa', M='a.aaaaaaaa.aa.a',
            N='aa.a.aa.aa.aa.a', O='.a.a.aa.aa.a.a.', P='aa.a.aaa.a..a..', R='aa.a.aaa.a.aa.a', S='.aaa...a...aaa.', T='aaa.a..a..a..a.', U='a.aa.aa.aa.a.aa', W='a.aa.aaaaaaaa.a', X='a.aa.a.a.a.aa.a', Y='a.aa.a.a..a..a.', Z='aaa..a.a.a..aaa', V='a.aa.aa.aa.a.a.')
FONT['&'] = '.a.a...a.a.a.aa'; FONT["'"] = '.a..a..........'
WIDE = dict(N=['a..a', 'aa.a', 'a.aa', 'a..a', 'a..a'], M=['a...a', 'aa.aa', 'a.a.a', 'a...a', 'a...a'], W=['a...a', 'a...a', 'a.a.a', 'aa.aa', 'a...a'])
def word(c, x, y, text, col):
    """Little capitals, five pixels tall, centred on x."""
    rows = [WIDE.get(ch) or ([FONT[ch][i:i + 3] for i in range(0, 15, 3)] if ch != ' ' else ['.'] * 5) for ch in text]; X = x - (sum(len(r[0]) + 1 for r in rows) - 1) // 2
    for r in rows: [c.p(X + i, y + j, col) for j, row in enumerate(r) for i, q in enumerate(row) if q == 'a']; X += len(r[0]) + 1
def paint(h): return ramp(*h.split())
P_ = dict(white=WHITE, cream=CREAM, blue=paint('4a4674 5a7aa4 86b4d4 a4cfe6 c4e6f2 eefaff'), pink=paint('5a3a5c a46480 e0929c f4b0ac ffd0c4 fff0e4'), yellow=paint('5c4450 a8845c e0b868 f6d684 ffeaa8 fffbdc'), mint=paint('2f5466 4f8f8c 7fc4b0 a4dcc4 c8f0d8 f0fff0'),
          coral=paint('5a2c48 a44c54 dc7460 f09478 ffb89c ffe4cc'), lilac=paint('4a3f78 7c68a8 ac98d0 c8b8e4 e0d6f4 faf4ff'), navy=paint('1f2a5a 2c3f78 3c5a94 4f74ac 7898c4 b8cce0'))

def terrace(name, wallR, roofR, trim_, floors, front, roof='slope', half=36, wins=None, winR=WHITE, boxes=None, seed=1, chim=None, more=None):
    """Three tiles wide and joined to its neighbours, so it runs the full width. floors: how many above the shop."""
    @art(name, 'hartley', depth=22)
    def f(c):
        W2, sh, fl = 2 * half, 27, 19; top = B - sh - fl * floors
        # Upper floors
        c.r(-half, top, W2, B - top, wallR[4]); r = random.Random(seed)
        for y in range(top + 3, B - sh, 4): c.r(-half, y, W2, 1, wallR[3]) if seed % 2 else None
        if not seed % 2: [c.r(r.randrange(-half + 4, half - 8), r.randrange(top + 3, B - sh - 2), 5, 2, wallR[3]) for _ in range(9)]
        c.dim(rect(half - 5, top, 5, B - top), .86, (120, 70, 120)); c.r(-half, top, 2, B - top, trim_[4]); c.r(half - 2, top, 2, B - top, trim_[3])                    # corner boards mark where one house ends
        xs = wins or (-25, -5, 15)
        for k in range(floors):
            y = B - sh - fl * (k + 1) + 5
            for x in xs: c.pane(x, y, 10, 10, winR); (c.flowers(x - 2, y + 11, 14, seed + x + k, boxes) if boxes and k == 0 else None)
        if roof == 'slope':
            m = rect(-half, top - 15, W2, 17); c.tiles(m, roofR, seed=seed); c.r(-half, top - 16, W2, 1, roofR[5]); c.r(-half, top - 15, W2, 1, roofR[4]); c.r(-half, top + 1, W2, 2, trim_[4]); c.r(-half, top + 3, W2, 2, wallR[2])
            dormer(c, 0 if floors % 2 else -10, top - 17, roofR, 9, 7, trim_)
        else:                                                                                                                              # a gable end facing the sea
            h = 22; line = top - h + np.abs(XX + .5) * h / half; g = (YY >= line) & (YY < top + 1) & (np.abs(XX + .5) <= half); c.fill(g, wallR[4]); [c.fill(g & (YY % 4 == 1), wallR[3])] if seed % 2 else None
            c.fill(g & (YY < line + 3), trim_[4]); c.fill(g & (YY < line + 1), trim_[5]); c.fill(g & (YY >= line + 3) & (YY < line + 5), wallR[2]); c.pane(-5, top - 11, 10, 9, winR); back = (YY >= top - h - 1) & (YY < line) & (np.abs(XX + .5) <= half); c.tiles(back, roofR, seed=seed); c.dim(back & (XX > 0), .82)
            c.r(-half, top - h - 2, W2, 1, roofR[5])
        if chim: chimney(c, chim, top - 25, 12, big=0)
        # The shop: a dark front, then whatever is in it
        c.r(-half, B - sh, W2, 2, trim_[2]); c.r(-half + 2, B - sh + 2, W2 - 4, sh - 2, trim_[3]); c.r(-half + 2, B - 4, W2 - 4, 4, STONE[3]); c.r(-half + 2, B - 4, W2 - 4, 1, STONE[5]); front(c)
        if more: more(c)
    return f
def fascia(c, text, R, col=CREAM[5], y=-16, x=0, w=66): c.r(x - w // 2, y, w, 9, R[1]); c.r(x - w // 2 + 1, y + 1, w - 2, 7, R[2]); c.r(x - w // 2 + 1, y + 1, w - 2, 1, R[3]); word(c, x, y + 2, text, col)
def glass(c, x, w, R, goods=(), y=-6, h=12):
    c.r(x - 1, y - 1, w + 2, h + 2, R[1]); c.r(x, y, w, h, BLUE[1]); c.r(x, y, w, h // 2, BLUE[2]); c.glowr(x, y, w, h); c.line(x + 2, y + 5, x + 6, y + 1, BLUE[4])
    for i, (Q, s) in enumerate(goods): X = x + 1 + i * (w - 1) // len(goods); c.m(X, y + h - len(s), s, {'a': Q[5], 'b': Q[4], 'c': Q[3], 'd': Q[2], 'e': INK}); c.glowr(X, y + h - len(s), len(s[0]), len(s), Q[4])
JAR, FISH, BOOK, HAT, CONE, ROPE = [' aa ', 'bbcc', 'bccd', 'bccd'], ['  bb  d', 'ebbccdd', ' ccd  d'], ['b c b', 'b c b', 'b c b', 'd d d'], [' bb ', 'bbcc', 'dddd'], [' bb ', 'bbcc', ' dd ', ' d  '], [' bbb ', 'b   c', ' ccc ', 'b   c', ' ddd ']
LAMPS = lambda c, y=-19: [(c.r(x, y, 1, 3, IRON[2]), c.r(x - 1, y + 3, 3, 2, GOLD[4]), c.glowr(x - 1, y + 3, 3, 2, GLOW['lamp'])) for x in (-24, 0, 24)]

terrace('t_nets', P_['navy'], SLATE, WHITE, 1, lambda c: (glass(c, -31, 34, WHITE, [(STRAW, ROPE), (ORANGE, JAR), (RED, JAR), (STRAW, ROPE)]), door(c, 18, RED, arch=False, step=False), fascia(c, 'NETS & ROPE', WOOD), [c.ball(-33 + i * 1, 4 - i * 5, 3, 3, q, True) for i, q in enumerate((ORANGE, TEAL, GOLD))]), 'gable', seed=3)
terrace('t_fish', P_['white'], BLUE, BLUE, 2, lambda c: (door(c, -20, BLUE, arch=False, step=False), glass(c, -6, 38, WHITE, [(BLUE, FISH), (PINK, FISH), (SLATE, FISH), (ORANGE, FISH)]), fascia(c, 'FISHMONGER', BLUE), awning(c, -8, -8, 42, 5, BLUE)), seed=4, chim=-28)
terrace('t_sweets', P_['pink'], SLATE, WHITE, 1, lambda c: (glass(c, -31, 24, PINK, [(RED, JAR), (GOLD, JAR), (GREEN, JAR), (PURPLE, JAR)]), glass(c, 8, 24, PINK, [(PURPLE, JAR), (PINK, JAR), (ORANGE, JAR), (TEAL, JAR)]), door(c, 0, PINK, 11, arch=False, step=False), fascia(c, 'SWEETS', PINK), awning(c, -34, -8, 68, 5, PINK)), boxes=(WHITE, RED), seed=5)
terrace('h_bakery', P_['yellow'], ORANGE, WHITE, 2, lambda c: (glass(c, -31, 38, WOOD, [(STRAW, LOAF), (WOOD, LOAF), (STRAW, LOAF), (WOOD, LOAF), (STRAW, LOAF)]), door(c, 21, RED, arch=False, step=False), fascia(c, 'BAKERY', WOOD), awning(c, -33, -8, 42, 5, ORANGE)), boxes=(RED, WHITE), seed=7, chim=20)
terrace('h_post', P_['white'], SLATE, RED, 1, lambda c: (door(c, -20, RED, arch=False, step=False), glass(c, -6, 24, RED, [(WOOD, BOX_), (BLUE, BOX_), (WOOD, BOX_)]), fascia(c, 'POST OFFICE', RED), c.tube(24, -4, 8, 14, RED), c.dome(28, -4, 5, 4, RED), c.r(26, -1, 4, 1, INK), c.r(26, 2, 4, 4, WHITE[4])), 'gable', seed=8)
terrace('h_tearoom', P_['mint'], PURPLE, WHITE, 2, lambda c: (glass(c, -31, 24, WHITE, [(PINK, JAR), (WHITE, HAT), (GOLD, JAR)]), glass(c, 8, 24, WHITE, [(WHITE, HAT), (ORANGE, JAR), (WHITE, HAT)]), door(c, 0, PURPLE, 11, step=False), fascia(c, 'TEA ROOM', TEAL)), boxes=(PINK, WHITE), seed=10, chim=-28)
terrace('t_books', P_['lilac'], SLATE, WHITE, 1, lambda c: (glass(c, -31, 38, INDIGO, [(RED, BOOK), (GOLD, BOOK), (TEAL, BOOK), (PURPLE, BOOK), (ORANGE, BOOK)]), door(c, 21, INDIGO, arch=False, step=False), fascia(c, 'BOOKS', INDIGO)), 'gable', seed=11)
terrace('h_store', P_['blue'], RED, WHITE, 2, lambda c: (glass(c, -31, 24, GREEN, [(RED, JAR), (GOLD, JAR), (GREEN, JAR)]), glass(c, 8, 24, GREEN, [(BLUE, JAR), (ORANGE, JAR), (PINK, JAR)]), door(c, 0, RED, 11, arch=False, step=False), fascia(c, "MO'S STORE", GREEN), awning(c, -34, -8, 68, 5, GREEN)), seed=13, chim=20)
terrace('t_chips', P_['white'], TEAL, TEAL, 1, lambda c: (door(c, -20, GOLD, arch=False, step=False), glass(c, -6, 38, TEAL, [(GOLD, JAR), (WHITE, HAT), (GOLD, JAR), (WHITE, HAT)]), fascia(c, 'FISH & CHIPS', TEAL), awning(c, -8, -8, 42, 5, GOLD)), seed=14, boxes=(GOLD, WHITE), chim=-28)
terrace('t_ices', P_['coral'], SLATE, WHITE, 1, lambda c: (glass(c, -31, 38, RED, [(PINK, CONE), (CREAM, CONE), (GREEN, CONE), (WOOD, CONE), (BLUE, CONE)]), door(c, 21, WHITE, arch=False, step=False), fascia(c, 'ICES', RED), awning(c, -33, -8, 42, 5, RED)), 'gable', seed=15)
terrace('t_hotel', P_['cream'], INDIGO, WHITE, 3, lambda c: (glass(c, -31, 20, INDIGO), glass(c, 12, 20, INDIGO), door(c, 0, INDIGO, 13, 20, step=False), fascia(c, 'HARBOUR HOTEL', INDIGO), LAMPS(c, -21)), seed=16, chim=20)

@art('h_pub', 'hartley', depth=22)
def pub(c):
    # Five tiles wide, black beams and lit windows: the one building you can't miss
    H2 = 60; wall(c, -H2, -44, 120, 54, 'plaster', CREAM, 6); c.r(-H2, -18, 120, 28, GREEN[1]); c.r(-H2, -18, 120, 1, GREEN[3]); [c.r(x, -6, 1, 13, GREEN[0]) for x in range(-H2, H2, 6)]; c.stones(-H2, 6, 120, 4, STONE, 8, 4)
    timber(c, -H2, -44, 120, 26, (-60, -38, -16, 13, 35, 57), (-44, -21), ((-57, -23, -41, -40), (54, -23, 38, -40)))
    for x in (-54, -32, -5, 19, 41): c.pane(x, -38, 11, 12, WHITE); c.flowers(x - 2, -25, 15, x, (RED, GOLD, WHITE))
    for x in (-54, -32, 16, 38): c.r(x - 1, -7, 18, 14, WOOD[1]); c.r(x, -6, 16, 12, GOLD[3]); c.r(x, -6, 16, 5, GOLD[4]); [c.r(x + k, -6, 1, 12, WOOD[2]) for k in (5, 10)]; c.r(x, 0, 16, 1, WOOD[2]); c.glowr(x, -6, 16, 12)
    for x in (-50, -25, 22, 47): c.m(x - 2, 2, [' aa ', 'aaaa', 'aaaa'], {'a': DARKWOOD[1]})                               # heads at the bar
    c.r(-13, -18, 26, 28, WOOD[1]); door(c, 0, RED, 16, 23, step=False); [lantern(c, x, -8) for x in (-13, 11)]
    c.r(-58, -19, 116, 11, INDIGO[0]); c.r(-57, -18, 114, 9, INDIGO[1]); c.r(-57, -18, 114, 1, INDIGO[3]); c.r(-57, -10, 114, 1, GOLD[2]); word(c, 0, -16, 'THE ROCKET & ANCHOR', GOLD[4])
    m = rect(-64, -66, 128, 24); c.tiles(m & (np.abs(XX + .5) < 64 - (-42 - YY) * .25), RED, seed=8); c.r(-58, -67, 116, 1, RED[5]); c.r(-58, -66, 116, 1, RED[4]); c.r(-64, -43, 128, 2, DARKWOOD[1]); [dormer(c, x, -68, RED, 11, 9, CREAM) for x in (-34, 0, 34)]
    chimney(c, -56, -78, 14, big=1); chimney(c, 46, -78, 14)
    c.r(60, -40, 12, 2, IRON[2]); sign(c, 61, -37, 14, 17, INDIGO, ['  a  ', ' aba ', ' aaa ', ' aaa ', 'c a c', 'c d c', 'ccccc', ' ccc '], {'a': WHITE[5], 'b': RED[3], 'c': GOLD[3], 'd': ORANGE[4]}); c.light(-35, 13, 2); c.light(35, 13, 2); c.light(0, 14, 2)

# The street behind: plain houses whose tops show over the shops
for i, (w, r_, t, fl, ro) in enumerate((('coral', SLATE, WHITE, 1, 'slope'), ('white', RED, BLUE, 1, 'gable'), ('lilac', PURPLE, WHITE, 1, 'slope'), ('cream', SLATE, GREEN, 1, 'gable'), ('mint', ORANGE, WHITE, 1, 'slope'), ('blue', SLATE, WHITE, 1, 'gable'), ('pink', INDIGO, WHITE, 1, 'slope'), ('yellow', TEAL, WHITE, 1, 'gable'))):
    terrace(f't_back{i}', P_[w], r_, t, fl, lambda c, R=P_[w]: c.r(-36, B - 27, 72, 27, R[3]), ro, seed=20 + i, chim=(-26 if i % 4 else 22) if ro == 'slope' else None)

# ---- Outside
def trawler(R, T, text):
    def f(c):
        hull = [(-46, -13), (47, -17), (40, 6), (34, 9), (-38, 9), (-44, 3)]; c.poly(hull, R[3]); c.poly([(-45, -1), (43, -2), (40, 6), (34, 9), (-38, 9), (-44, 3)], R[2]); c.poly([(-44, 5), (40, 5), (34, 9), (-38, 9)], R[1])
        c.line(-46, -13, 47, -17, WHITE[5], 2); c.line(-46, -11, 46, -15, WHITE[3]); word(c, -26, -7, text, WHITE[4]); c.el(34, -9, 2, 2, IRON[1])
        c.box(-34, -34, 26, 20, WHITE, 3); c.r(-36, -37, 30, 4, T[3]); c.r(-36, -37, 30, 1, T[5]); [c.pane(x, -31, 8, 8, T) for x in (-32, -19)]; c.r(-28, -46, 5, 9, T[2]); c.r(-28, -46, 5, 3, R[4])
        c.r(8, -52, 3, 37, WOOD[3]); c.r(8, -52, 1, 37, WOOD[5]); c.line(10, -44, 36, -26, WOOD[2], 2); c.line(9, -51, 45, -18, IRON[2]); c.line(8, -51, -20, -38, IRON[2]); c.m(11, -52, ['aaaaa ', 'aaaaaa', 'aaaa  '], {'a': RED[3]})
        c.box(14, -22, 9, 7, BLUE, 3); c.box(24, -23, 9, 7, ORANGE, 3); [c.ball(x, -8, 3.5, 3.5, q, False) for x, q in ((0, ORANGE), (12, GOLD))]; c.r(-46, 9, 90, 1, BLUE[5])
    return f
art('trawlerR', 'hartley', depth=6)(trawler(RED, BLUE, 'MERRYN')); art('trawlerB', 'hartley', depth=6)(trawler(BLUE, ORANGE, 'TAMSIN')); art('trawlerG', 'hartley', depth=6)(trawler(GREEN, RED, 'OLD GUS'))
@art('pubTable', 'hartley', depth=6)
def pubtable(c):
    for x in (-16, 13): c.line(x, -3, x - 3, 9, WOOD[1], 2); c.line(x, -3, x + 4, 9, WOOD[2], 2)
    c.r(-22, 4, 44, 3, WOOD[3]); c.r(-22, 4, 44, 1, WOOD[5]); c.r(-20, -8, 40, 8, WOOD[4]); c.r(-20, -8, 40, 1, WOOD[5]); c.r(-20, -4, 40, 1, WOOD[3]); c.r(-20, -1, 40, 2, WOOD[2])
    for x in (-15, -3, 11): c.r(x, -13, 5, 7, GOLD[3]); c.r(x, -13, 1, 7, GOLD[5]); c.r(x - 1, -14, 7, 2, WHITE[5]); c.r(x + 5, -11, 2, 4, GOLD[2])
    c.el(5, -6, 4, 2, WHITE[4]); c.r(3, -8, 5, 2, STRAW[3])
def casks(c):
    for x, y in ((-8, 0), (6, 1)):
        c.tube(x - 6, y - 10, 13, 18, WOOD, 2); [c.r(x - 6, y + k, 13, 2, IRON[3]) for k in (-6, 3)]; c.el(x + .5, y - 10, 6, 2.6, WOOD[5]); c.el(x + .5, y - 10, 4.6, 1.8, WOOD[4])
    c.r(3, -14, 4, 6, GOLD[3]); c.r(2, -15, 6, 2, WHITE[5])
art('casks', 'hartley', depth=5)(casks)
@art('festoon', 'hartley', depth=2)
def festoon(c):
    # A string of lamps and little flags between two posts, four tiles apart; the next one shares the post
    c.r(-50, -40, 3, 50, DARKWOOD[2]); c.r(-50, -40, 1, 50, DARKWOOD[4]); c.r(-51, -42, 5, 3, GOLD[3]); c.r(-51, 7, 5, 4, IRON[2])
    c.r(46, -40, 3, 50, DARKWOOD[2]); c.r(46, -40, 1, 50, DARKWOOD[4]); c.r(45, -42, 5, 3, GOLD[3]); c.r(45, 7, 5, 4, IRON[2])
    for x in range(-48, 46):
        t = (x + 48) / 96; y = round(-39 + 13 * 4 * t * (1 - t)); c.p(x, y, DARKWOOD[1])
        if x % 12 == 6: q = [RED, GOLD, BLUE, WHITE, GREEN][(x + 48) // 12 % 5]; c.m(x - 2, y + 1, ['aaaab', ' aab ', '  b  '], {'a': q[3], 'b': q[2]})
        if x % 12 == 0 and x > -48: c.r(x - 1, y + 1, 3, 4, GOLD[4]); c.p(x - 1, y + 1, WHITE[5]); c.glowr(x - 1, y + 1, 3, 4, GLOW['lamp'])
    c.light(-24, 6, 2.2, 'lamp'); c.light(24, 6, 2.2, 'lamp')
@art('chalkboard', 'hartley', depth=3)
def chalkboard(c): c.r(-8, -14, 17, 22, WOOD[2]); c.r(-8, -14, 17, 1, WOOD[5]); c.r(-6, -12, 13, 17, IRON[1]); word(c, 0, -11, 'PIE', WHITE[4]); [c.r(-4, y, w, 1, WHITE[3]) for y, w in ((-4, 9), (-1, 6), (2, 8))]; c.r(-8, 8, 2, 3, WOOD[1]); c.r(7, 8, 2, 3, WOOD[1])
@art('gullPost', 'hartley', depth=2)
def gullpost(c):
    c.r(-3, -4, 7, 14, DARKWOOD[3]); c.r(-3, -4, 2, 14, DARKWOOD[5]); c.r(-3, -4, 7, 2, WHITE[4]); c.el(0, -9, 7, 4, WHITE[4]); c.el(2, -10, 5, 2.4, SLATE[4]); c.r(6, -10, 4, 2, IRON[2]); c.ball(-5, -13, 3.6, 3.6, WHITE, False); c.r(-11, -13, 3, 2, GOLD[3]); c.p(-6, -14, INK); c.r(-1, -5, 1, 2, ORANGE[3]); c.r(2, -5, 1, 2, ORANGE[3])

# ---- Inside the pub
@art('bar', 'rooms', depth=4)
def bar(c):
    c.planks(-84, -10, 168, 22, WOOD, 7, 4); c.r(-86, -15, 172, 6, DARKWOOD[4]); c.r(-86, -15, 172, 1, DARKWOOD[5]); c.r(-86, -10, 172, 2, DARKWOOD[1]); c.r(-84, 8, 168, 2, GOLD[2]); c.r(-84, 8, 168, 1, GOLD[4]); [c.r(x, 9, 2, 3, GOLD[1]) for x in range(-80, 84, 32)]
    for x, R in ((-50, RED), (-42, BLUE), (-34, GREEN)): c.r(x, -28, 3, 14, R[3]); c.r(x, -28, 1, 14, R[5]); c.r(x - 1, -31, 5, 4, GOLD[4]); c.r(x + 1, -17, 1, 3, METAL[4])
    for x in (-68, -14, -4, 40, 62): c.r(x, -21, 5, 7, GOLD[3]); c.r(x, -21, 1, 7, GOLD[5]); c.r(x - 1, -22, 7, 2, WHITE[5]); c.r(x + 5, -19, 2, 4, GOLD[2])
    c.el(20, -17, 8, 3, WHITE[4]); c.ball(20, -21, 6, 4, STRAW, False); c.r(14, -20, 13, 1, WOOD[3])
@art('barShelf', 'rooms', shadow=None)
def barshelf(c):
    c.r(-72, -34, 144, 38, DARKWOOD[2]); c.r(-70, -32, 140, 34, DARKWOOD[1])
    for y in (-18, 0): c.r(-70, y, 140, 3, WOOD[3]); c.r(-70, y, 140, 1, WOOD[5])
    r = random.Random(5)
    for y in (-18, 0):
        x = -67
        while x < 64:
            R = r.choice([GREEN, RED, GOLD, BLUE, PURPLE, ORANGE, TEAL]); h = r.randint(8, 11); c.r(x, y - h, 5, h, R[3]); c.r(x, y - h, 1, h, R[5]); c.r(x + 1, y - h - 3, 3, 3, R[2]); c.r(x + 1, y - h + 4, 4, 3, CREAM[4]); x += r.choice([7, 7, 8, 10])
    c.r(-14, -36, 28, 14, GOLD[2]); c.r(-13, -35, 26, 12, BLUE[4]); c.glowr(-13, -35, 26, 12); c.m(-3, -34, ['  a  ', ' aba ', ' aaa ', ' aaa ', 'ccacc', 'c d c', ' ccc '], {'a': WHITE[5], 'b': RED[3], 'c': IRON[2], 'd': ORANGE[4]})
@art('hearth', 'rooms', frames=6, depth=4)
def hearth(c, f):
    c.stones(-34, -46, 68, 54, STONE, 10, 6, 4); c.r(-38, -34, 76, 5, WOOD[3]); c.r(-38, -34, 76, 1, WOOD[5]); c.r(-38, -30, 76, 1, WOOD[1]); m = rect(-20, -20, 40, 27) & (oval(0, -8, 20, 14) | (YY > -8)); c.fill(m, INK); c.r(-16, 3, 32, 3, WOOD[2]); c.r(-12, 0, 24, 3, WOOD[1])
    s = [0, 1, 2, 1, 0, -1][f]; c.poly([(-13, 3), (-11 + s, -8), (-5, -3), (s, -15 - f % 2), (5, -4), (10 - s, -9), (13, 3)], ORANGE[3]); c.poly([(-8, 3), (-5, -3), (s, -10), (6, -3), (8, 3)], GOLD[3]); c.poly([(-4, 3), (0, -4), (4, 3)], GOLD[5]); c.glow(m & (YY > -14), GLOW['fire'])
    c.r(-28, -41, 7, 7, GOLD[3]); c.r(-27, -40, 5, 5, WHITE[5]); c.m(6, -43, ['     a   ', ' aa aaa  ', 'aaaaaaaa ', 'bbbbbbbbb', ' bbbbbb  '], {'a': WHITE[4], 'b': WOOD[1]}); c.light(0, 14, 4, 'fire')
@art('pubRound', 'rooms', depth=5)
def pubround(c):
    c.tube(-3, -4, 6, 12, WOOD); c.r(-8, 7, 16, 3, WOOD[1]); c.el(0, -4, 17, 8, WOOD[1]); c.el(0, -7, 17, 8, WOOD[3]); c.el(-1, -8, 15, 6.4, WOOD[4])
    for x, y in ((-10, -13), (5, -17)): c.r(x, y, 5, 7, GOLD[3]); c.r(x, y, 1, 7, GOLD[5]); c.r(x - 1, y - 1, 7, 2, WHITE[5]); c.r(x + 5, y + 2, 2, 4, GOLD[2])
    c.r(-1, -10, 2, 5, WHITE[5]); c.r(-1, -12, 2, 2, GOLD[4]); c.glowr(-2, -13, 4, 4, GLOW['fire'])
@art('stool', 'rooms', depth=3)
def stool(c): c.r(-5, -1, 2, 9, WOOD[2]); c.r(4, -1, 2, 9, WOOD[1]); c.r(-4, 4, 9, 1, WOOD[2]); c.el(0, -1, 7, 4, RED[1]); c.el(0, -3, 7, 4, RED[3]); c.el(-1, -4, 5, 2.4, RED[4])
@art('piano', 'rooms', depth=4)
def piano(c):
    c.planks(-23, -26, 46, 34, DARKWOOD, 9, 2); c.r(-24, -28, 48, 3, DARKWOOD[4]); c.r(-24, -28, 48, 1, DARKWOOD[5]); c.r(-23, -8, 46, 6, WHITE[5]); [c.r(x, -8, 2, 3, INK) for x in range(-20, 22, 5)]; [c.r(x, -8, 1, 6, WHITE[2]) for x in range(-22, 22, 5)]; c.r(-24, -2, 48, 3, DARKWOOD[4]); c.r(-9, -20, 18, 10, CREAM[4]); [c.r(-7, y, 14, 1, INK) for y in (-18, -15, -12)]
    c.r(-20, -34, 4, 7, GOLD[3]); c.r(-19, -37, 2, 3, WHITE[5]); c.glowr(-20, -38, 4, 5, GLOW['fire'])
@art('shipWheel', 'rooms', shadow=None)
def wheel(c):
    for k in range(4): a = k * math.pi / 4; c.line(-14 * math.cos(a), -16 - 14 * math.sin(a), 14 * math.cos(a), -16 + 14 * math.sin(a), WOOD[4], 2)
    c.fill(oval(0, -16, 11, 11) & ~oval(0, -16, 8, 8), WOOD[3]); c.fill(oval(-1, -17, 10, 10) & ~oval(0, -16, 9, 9), WOOD[5]); c.el(.5, -15.5, 3, 3, GOLD[3])
@art('dartboard', 'rooms', shadow=None)
def dartboard(c):
    c.el(0, -16, 12, 12, IRON[1])
    for r_, q in ((10, CREAM[3]), (7, RED[3]), (6, CREAM[3]), (2.5, GREEN[3]), (1.4, RED[3])): c.el(0, -16, r_, r_, q)
    c.fill(oval(0, -16, 10, 10) & ((np.floor(np.arctan2(YY + 16, XX) * 5 / math.pi) % 2) == 0) & ~oval(0, -16, 7, 7), IRON[2]); c.line(2, -18, 9, -24, GOLD[4]); c.r(9, -26, 2, 2, BLUE[3])
@art('trophyFish', 'rooms', shadow=None)
def trophy(c):
    c.r(-23, -28, 46, 24, WOOD[2]); c.r(-22, -27, 44, 22, WOOD[4]); c.fill(oval(-3, -16, 15, 6.5), BLUE[3]); c.fill(oval(-4, -18, 12, 3.4), BLUE[4]); c.fill(oval(-3, -12, 12, 2.4), WHITE[4]); c.poly([(9, -16), (18, -23), (17, -9)], BLUE[2]); c.poly([(-6, -22), (4, -26), (4, -21)], BLUE[2]); c.r(-13, -18, 2, 2, INK); c.r(-10, -7, 20, 3, GOLD[3])
@art('pubRug', 'rooms', shadow=None)
def pubrug(c):
    c.fill(oval(0, -24, 44, 32), INDIGO[1]); c.fill(oval(0, -24, 42, 30), GOLD[2]); c.fill(oval(0, -24, 39, 27), RED[2]); c.fill(oval(0, -24, 28, 18), GOLD[2]); c.fill(oval(0, -24, 26, 16), INDIGO[2]); c.fill(oval(0, -24, 12, 7), GOLD[3]); c.fill(oval(0, -24, 9, 5), INDIGO[1])
