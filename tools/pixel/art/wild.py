"""
What you find on the way (js/data/wild.js): things to catch, two frames each, what comes out of the ground, and
things to put right. (0, 0) is the ground underneath; whatever flies is lifted by the game.
"""
from px import *
def wild(name, frames=1, **k): return art('wl_' + name, 'common', frames=frames, shadow=None, **k)
def flap(name, rows, key):
    """Two pictures, wings up and wings down."""
    @wild(name, 2)
    def f(c, i): r = rows[i]; c.m(-(max(map(len, r)) // 2), -len(r), r, key)

# ---- Earth
flap('blue', [['bb     bb', 'bcbb bbcb', 'bccbkbccb', ' bcckccb ', '  bbkbb  ', ' bab bab ', ' aa   aa '],
              ['         ', ' b     b ', ' cb   bc ', ' ccbkbcc ', '  bckcb  ', '  abkba  ', '   a a   ']], dict(b=BLUE[2], c=BLUE[4], a=BLUE[1], k=INK))
flap('cricket', [['        g  ', '       gg  ', ' yy   g g  ', 'yedggggg g ', ' ddddddd  g', '  d d   gg '],
                 ['       g   ', '      g g  ', ' yy  g   g ', 'yedgggg   g', ' ddddddd  g', '   d  d  g ']], dict(g=LEAF[3], d=LEAF[2], y=LEAF[4], e=INK))
flap('crab', [['a         a', 'ab       ba', ' ab w w ba ', '  bbkbkbb  ', ' bcccbbbbb ', ' bbbbbbbbb ', 'a a     a a'],
              ['  a     a  ', ' ab     ba ', ' ab w w ba ', '  bbkbkbb  ', ' bcccbbbbb ', ' bbbbbbbbb ', ' a a   a a ']], dict(a=RED[2], b=RED[3], c=RED[4], w=WHITE[4], k=INK))
@wild('glow', 2)
def glowworm(c, i):
    c.m(-5, -5, [' dd       ', 'dbbbb     ', 'kbbbbbgg  ', ' d d dyyg ', '      gg  '], dict(d=WOOD[1], b=WOOD[3], k=INK, g=GREEN[4], y=GOLD[5]))
    c.glow(oval(2.5, -2, 4 + i, 3 + i), (190, 255, 140)); c.light(2 / 24, 0, 1.4, 'win')
flap('beetle', [['  d   d  ', '   dkd   ', '  gkkkg  ', ' gyyKggg ', 'dgyyKggad', ' gyyKgga ', 'dggyKgaad', '  ggKaa  '],
                [' d     d ', '  dkkd   ', '  gkkkg  ', 'dgyyKgggd', ' gyyKgga ', 'dgyyKggad', ' ggyKgaa ', '  ggKaa  ']], dict(d=INK, k=WOOD[0], K=WOOD[1], g=GOLD[3], y=GOLD[5], a=GOLD[2]))
flap('dragonfly', [['  ww   ww    ', '   www  ww   ', '    ww ww    ', 'tkTtttbtbtbtb', 'tk tt        ', '    ww ww    ', '   ww   ww   '],
                   ['             ', '  www  www   ', '   wwwwww    ', 'tkTtttbtbtbtb', 'tk tt        ', '   wwwwww    ', '             ']], dict(t=TEAL[3], T=TEAL[5], b=TEAL[2], k=INK, w=BLUE[5]))
@wild('comet', 2)
def comet(c, i):
    r = [['pp       pp', 'pyyp   pyyp', 'pywyp pywyp', ' pywpkpwyp ', '  ppwkwpp  ', ' pyypkpyyp ', ' ppp k ppp ', '   y y y   ', '   y y y   ', '    y y    '],
         ['           ', ' pp     pp ', ' pyp   pyp ', ' pwyp pywp ', '  pwpkpwp  ', '  pypkpyp  ', '   ppkpp   ', '   y y y   ', '    yyy    ', '    y y    ']][i]
    c.m(-5, -10, r, dict(p=PURPLE[3], y=GOLD[4], w=WHITE[5], k=INK)); c.glow(oval(0, -6, 6, 5), (255, 226, 160)); c.light(0, -4, 1.8, 'lamp')
@wild('dig')
def dig(c):
    """Freshly turned earth, with something poking out."""
    c.el(0, 0, 8, 3.4, DARKWOOD[2]); c.el(-1, -1.6, 6.4, 2.8, WOOD[2]); c.el(-2, -2.4, 4, 1.6, WOOD[3]); [c.r(x, y, 2, 1, DARKWOOD[1]) for x, y in ((-6, 1), (2, 1), (4, -1))]; c.r(1, -5, 3, 3, GOLD[4]); c.r(1, -5, 2, 1, GOLD[5])
@wild('digM')
def dig_moon(c):
    c.el(0, 0, 8, 3.4, SLATE[1]); c.el(-1, -1.6, 6.4, 2.8, SLATE[3]); c.el(-2, -2.4, 4, 1.6, SLATE[4]); [c.r(x, y, 2, 1, SLATE[1]) for x, y in ((-6, 1), (2, 1), (4, -1))]; c.r(1, -5, 3, 3, WHITE[4]); c.r(1, -5, 2, 1, WHITE[5])
@wild('hive', 2)
def hive(c, i):
    """0: on its side. 1: put right."""
    if i: [c.box(-7 + a, -5 - a * 4, 14 - a * 2, 4, STRAW, 1) for a in range(3)]; c.r(-8, -1, 16, 2, WOOD[3]); c.r(-1, -3, 3, 2, INK); c.dome(0, -13, 5, 3, STRAW)
    else: [c.box(-8 + a * 4, -10 + a, 4, 10 - a * 2, STRAW, 1) for a in range(3)]; c.r(-10, -11, 2, 12, WOOD[3]); c.r(5, -6, 2, 3, INK)
    [(c.r(x, y, 2, 1, GOLD[4]), c.p(x + 1, y, INK)) for x, y in ((-10, -15), (8, -11), (3, -17))]
@wild('penny')
def penny(c): c.el(0, -5, 5, 5, WOOD[2]); c.el(0, -5, 4, 4, WOOD[4]); c.m(-2, -8, [' aa ', 'aaaa', ' aa ', 'aaaa'], dict(a=WOOD[2])); c.p(-2, -8, WOOD[5])
@wild('ammonite')
def ammonite(c): c.el(0, -6, 7, 6, STONE[2]); c.el(-.6, -6.6, 6, 5, STONE[4]); c.curve([(4, -4), (3, -11), (-3, -9)], STONE[1]); c.curve([(-3, -9), (-6, -4), (0, -3)], STONE[1]); c.curve([(0, -3), (3, -5), (0, -7)], STONE[1]); [c.p(x, y, STONE[1]) for x, y in ((-6, -8), (-6, -5), (-3, -2), (2, -2), (5, -8))]
@wild('ring')
def ring(c): c.el(0, -4, 5, 4, GOLD[3]); c.el(0, -4.4, 3, 2, INK); c.r(-3, -7, 3, 1, GOLD[5]); c.m(-1, -11, [' b ', 'bwb', ' b '], dict(b=BLUE[3], w=WHITE[5]))
# ---- The Moon
flap('mouse', [[' pp       ', ' pbbbb    ', 'kbbccbb  t', 'pbccccbbt ', ' b b bb   '], [' pp       ', ' pbbbb  tt', 'kbbccbbt  ', 'pbccccbb  ', '  b b b   ']], dict(p=PINK[4], b=WHITE[2], c=WHITE[4], k=INK, t=WHITE[2]))
flap('moth', [['cc     cc', 'cwcc ccwc', 'cwwckcwwc', ' cwwkwwc ', '  cckcc  ', ' cwc cwc ', ' cc   cc '], ['         ', ' c     c ', ' wc   cw ', ' wwckcww ', '  cwkwc  ', '  cckcc  ', '   c c   ']], dict(c=INDIGO[3], w=INDIGO[5], k=INK))
flap('skipper', [['  l   l  ', '  k   k  ', ' lllllll ', 'lLLlllldd', 'lLllllldd', ' lllllld ', '  d   d  ', ' dd   dd '], ['  l   l  ', '  k   k  ', ' lllllll ', 'lLLlllldd', 'lLllllldd', ' lllllld ', '         ', ' dd   dd ']], dict(l=TEAL[3], L=TEAL[5], d=TEAL[2], k=INK))
@wild('golf')
def golf(c): c.el(0, -4, 4.4, 4.4, WHITE[3]); c.el(-.6, -4.6, 3.6, 3.6, WHITE[5]); [c.p(x, y, WHITE[2]) for x, y in ((-2, -6), (0, -5), (2, -6), (-1, -3), (1, -3), (-3, -4), (3, -4))]
@wild('glass')
def moonglass(c): c.poly([(-5, 0), (-6, -6), (-1, -12), (4, -8), (6, -1)], INDIGO[3]); c.poly([(-5, 0), (-6, -6), (-1, -12), (0, -2)], INDIGO[4]); c.poly([(-4, -6), (-1, -10), (-1, -6)], WHITE[5]); c.line(4, -7, 5, -2, INDIGO[5])
@wild('spoon')
def spoon(c): c.line(-5, 0, 3, -8, METAL[3], 2); c.line(-5, -1, 3, -9, METAL[5]); c.el(4, -9.6, 3, 2.6, METAL[3]); c.el(4, -10, 2, 1.6, METAL[5])
@wild('beacon', 2)
def beacon(c, i):
    """0: fallen over and out. 1: up, and lit."""
    if i:
        c.poly([(-5, 0), (-1, -9), (1, -9), (5, 0)], METAL[1]); c.line(-5, 0, 0, -9, METAL[4]); c.line(5, 0, 0, -9, METAL[2]); c.tube(-2, -16, 5, 7, ORANGE); c.el(.5, -18, 3, 3, GOLD[4]); c.p(0, -19, GOLD[5]); c.glow(oval(.5, -18, 4, 4)); c.light(0, -18, 2)
    else: c.pipe(-9, -4, 11, 4, ORANGE); c.el(4, -2, 3, 3, STONE[2]); c.p(3, -3, STONE[4]); c.line(-9, 0, -12, -7, METAL[3]); c.line(-9, -1, -14, -1, METAL[2])
# ---- The vegetable patch (js/farm.js): bare, sown, coming on, ready
def soil(c):
    c.r(-11, -9, 22, 19, DARKWOOD[1]); c.r(-10, -9, 20, 18, WOOD[1])
    for y in (-7, -2, 3): c.r(-9, y, 18, 3, WOOD[2]); c.r(-9, y, 18, 1, WOOD[3]); [c.p(x, y + 1, DARKWOOD[2]) for x in (-6, 0, 5)]
@wild('plot0')
def plot0(c): soil(c)
@wild('plot1')
def plot1(c): soil(c); [c.m(x, y - 2, ['a a', ' b '], dict(a=LEAF[4], b=LEAF[2])) for x, y in ((-7, -4), (3, -4), (-7, 5), (3, 5))]
@wild('plot2')
def plot2(c): soil(c); [c.m(x, y - 5, [' a b ', 'aabab', ' bab ', '  b  '], dict(a=LEAF[4], b=LEAF[2])) for x, y in ((-8, -3), (2, -3), (-8, 6), (2, 6))]
@wild('plot3')
def plot3(c): soil(c); [c.m(x, y - 8, [' a  b ', 'aab ba', ' baab ', ' pppp ', 'pPpppq', 'wwwwwv'], dict(a=LEAF[4], b=LEAF[2], p=PURPLE[4], P=PURPLE[5], q=PURPLE[2], w=WHITE[5], v=WHITE[3])) for x, y in ((-9, -2), (2, -2), (-9, 7), (2, 7))]
@wild('turnip')
def turnip(c): c.m(-5, -13, ['  a   b   ', ' aab bba  ', '  abab b  ', '   bab    ', '  pppppp  ', ' pPPppppq ', ' pPpppppq ', ' wwwwwwwv ', '  wwwwwv  ', '   wwwv   ', '     v    '], dict(a=LEAF[4], b=LEAF[2], p=PURPLE[4], P=PURPLE[5], q=PURPLE[2], w=WHITE[5], v=WHITE[3]))
# ---- In Gus's workshop: a rocket with two seats and no engine, and the sheet over it
@art('shipTwo', 'rooms', depth=4)
def ship_two(c):
    c.r(-30, 4, 60, 4, WOOD[2]); c.r(-30, 4, 60, 1, WOOD[4]); [c.r(x, 7, 4, 4, WOOD[1]) for x in (-28, 24)]
    c.poly([(-34, 4), (-34, -14), (-24, -18), (-24, 4)], RED[2]); c.poly([(-34, -14), (-24, -18), (-24, -12), (-34, -8)], RED[4])
    c.pipe(-26, -18, 46, 22, CREAM); c.poly([(20, -18), (30, -13), (34, -7), (30, -1), (20, 4)], RED[3]); c.poly([(20, -18), (30, -13), (32, -9), (20, -12)], RED[4])
    c.r(-26, -4, 46, 2, TEAL[3]); [c.p(x, 1, CREAM[1]) for x in range(-22, 20, 6)]
    c.r(-14, -23, 30, 9, INK); c.r(-13, -22, 28, 8, SLATE[1])                       # the open cockpit
    for x, K in ((-11, WOOD), (3, WOOD)): c.r(x, -31, 9, 16, K[2]); c.r(x, -31, 9, 2, K[4]); c.r(x, -31, 1, 16, K[4]); c.r(x + 2, -27, 5, 9, K[3])
    c.r(4, -19, 8, 4, PINK[3]); c.r(4, -19, 8, 1, PINK[5]); c.r(-14, -15, 30, 3, CREAM[3]); c.r(-14, -15, 30, 1, CREAM[5])
    c.r(16, -20, 3, 5, WHITE[4]); c.r(16, -20, 3, 1, WHITE[5]); c.m(-6, -11, ['m   m  a  bb  eee l', 'mm mm a a b b e   l', 'm m m aaa bb  ee  l', 'm   m a a b b e   l', 'm   m a a bb  eee ll'], dict(m=RED[2], a=RED[2], b=RED[2], e=RED[2], l=RED[2]))
@art('shipSheet', 'rooms', depth=4)
def ship_sheet(c):
    c.poly([(-36, 9), (-34, -14), (-24, -20), (-12, -23), (-9, -32), (0, -32), (4, -32), (13, -31), (17, -22), (30, -14), (36, 0), (35, 10), (24, 8), (14, 11), (2, 8), (-10, 11), (-22, 8)], WHITE[3])
    c.poly([(-34, -14), (-24, -20), (-12, -23), (-9, -32), (0, -32), (-4, -18), (-16, -8), (-30, -4)], WHITE[4]); c.poly([(4, -32), (13, -31), (17, -22), (10, -18)], WHITE[4])
    for a in ([(-24, -18), (-20, -4), (-22, 8)], [(-6, -26), (-8, -8), (-10, 10)], [(12, -28), (16, -8), (14, 10)], [(28, -13), (28, -2), (24, 8)], [(-1, -30), (4, -10), (2, 7)]): c.curve(a, WHITE[2])
    for a in ([(-23, -18), (-19, -4), (-21, 8)], [(13, -28), (17, -8), (15, 10)]): c.curve(a, WHITE[5])
# ---- Whoever's speaking on the tape (the only picture there is of either of them)
@art('p_tape', 'common', shadow=None)
def p_tape(c):
    c.r(-26, -46, 52, 46, IRON[1]); c.r(-25, -45, 50, 44, IRON[3]); c.r(-25, -45, 50, 2, IRON[5]); c.r(-22, -40, 44, 24, SLATE[1])
    for x in (-11, 11): c.el(x, -28, 9, 9, DARKWOOD[2]); c.el(x, -28, 9, 9, WOOD[2]); c.el(x, -28, 6, 6, IRON[4]); c.el(x, -28, 2, 2, SLATE[1]); [c.r(x + a, -28 + b, 2, 2, SLATE[1]) for a, b in ((-1, -5), (-5, 1), (3, 1))]
    c.line(-11, -19, 11, -19, WOOD[2]); c.r(-20, -11, 26, 7, DARKWOOD[1]); [c.r(x, -10, 1, 5, WOOD[3]) for x in range(-18, 5, 3)]
    c.el(14, -8, 3.4, 3.4, SLATE[1]); c.el(14, -8, 2.4, 2.4, IRON[2]); c.p(13, -9, IRON[4])
# The engine he took out, under an old coat, with a plant pot on it
@art('oldEngine', 'rooms', depth=3)
def old_engine(c):
    c.poly([(-14, 5), (-9, -8), (9, -8), (14, 5)], IRON[2]); c.poly([(-14, 5), (-9, -8), (-4, -8), (-6, 5)], IRON[4]); c.r(-15, 4, 30, 3, IRON[1])
    c.pipe(-10, -20, 20, 12, IRON); c.r(-10, -14, 20, 2, GOLD[3]); c.r(-10, -14, 20, 1, GOLD[4])
    c.poly([(-15, -4), (-13, -21), (-2, -25), (11, -23), (14, -10), (9, -6), (2, -12), (-6, -3)], WOOD[2]); c.poly([(-13, -21), (-2, -25), (11, -23), (12, -19), (-3, -19), (-13, -15)], WOOD[4]); c.p(-6, -12, GOLD[4]); c.p(-7, -7, GOLD[4])
    c.r(-4, -32, 9, 7, ORANGE[2]); c.r(-5, -33, 11, 2, ORANGE[4]); c.m(-4, -40, ['  a  b  ', ' aab ba ', 'abaabaab', ' babbab ', '  bbbb  ', '   bb   '], dict(a=LEAF[4], b=LEAF[2]))
