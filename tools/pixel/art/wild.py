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
