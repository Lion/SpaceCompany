"""
The Silent City's people. Everybody is a hood with two lights in it, so what tells them apart is what
they were wearing at five to four, and what they had in their hands.

Hats and things carried are drawn once, in units of the little head (its middle is 0, 0 and it's 8
across the shoulders), and scaled up for the portrait.
"""
from px import *
import people as P
from people import tint, over, mirror, SKIN
from people_faces import mass, lump, bust, neck, sh, OX, OY
from barnard import ICE, SNOW

PALE = (240, 246, 255)
def cloth(h): return tint(h, PALE)
def dull(h): return tint(h, (225, 232, 255), (30, 24, 84))
NAVY = INDIGO[:1] + INDIGO[:5]; COAL = IRON
ROSE_, WINE, MOSS, RUST, HONEY, SEA, PLUM = (dull(h) for h in ('d88aa8', '8e4a78', '6f9e94', 'c0785e', 'dcbc78', '5aa0b4', '7a58a8'))
LINEN = ramp('5a5c94', '8488bc', 'aab0da', 'd0d6f0', 'eaeefb', 'ffffff')

class Pen:
    """Draws in head units: at size 1 on the little figure, 2.35 on the portrait."""
    def __init__(s, c, x, y, k): s.c, s.x, s.y, s.k = c, x, y, k; s.lo = 1 if k < 2 else 3
    def t(s, p): return (s.x + p[0] * s.k, s.y + p[1] * s.k)
    def poly(s, pts, R, base=3): mass(s.c, polygon([s.t(p) for p in pts]), R, lo=s.lo, base=base)
    def oval(s, x, y, rx, ry, R, base=3): X, Y = s.t((x, y)); mass(s.c, oval(X, Y, rx * s.k, ry * s.k), R, lo=s.lo, base=base)
    def box(s, x, y, w, h, R, base=3): s.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], R, base)
    def flat(s, x, y, w, h, col): X, Y = s.t((x, y)); s.c.r(round(X), round(Y), max(1, round(w * s.k)), max(1, round(h * s.k)), col)
    def line(s, a, b, col, w=1): s.c.line(*s.t(a), *s.t(b), col, max(1, round(w * s.k)))
    def curve(s, pts, col, w=1): s.c.curve([s.t(p) for p in pts], col, max(1, round(w * s.k)))
    def glow(s, x, y, w, h, col): X, Y = s.t((x, y)); s.c.glow(rect(X, Y, w * s.k, h * s.k), col)

# ---------------------------------------------------------------- hats (d: which way they're facing)
def tophat(p, d, Y, B): p.box(-5.5, -19, 11, 13, Y); p.box(-5.5, -10, 11, 2.6, B); p.oval(0, -6.6, 10, 2.2, Y)
def bowler(p, d, Y, B): p.oval(0, -9, 7, 6.4, Y); p.box(-7, -8, 14, 2, B); p.oval(0, -6, 9.4, 1.9, Y)
def boater(p, d, Y, B): p.box(-6.4, -12, 12.8, 6, Y); p.box(-6.4, -9, 12.8, 2.4, B); p.oval(0, -6.2, 11, 2.2, Y)
def toque(p, d, Y, B):
    for x, y, r in ((-5, -13, 4.6), (5, -13, 4.6), (0, -15, 5.4)): p.oval(x, y, r, r, Y)
    p.box(-6, -11, 12, 5.4, Y, 4); p.line((-3, -10), (-3, -7), Y[2]); p.line((2, -10), (2, -7), Y[2])
def mortar(p, d, Y, B): p.box(-6.4, -9, 12.8, 4, Y, 2); p.poly([(-11.5, -11), (0, -15), (11.5, -11), (0, -7)], Y); p.line((0, -11), (9, -10), B[4]); p.line((9, -10), (9, -4), B[4]); p.box(8, -5, 2.4, 3, B, 4)
def bicorne(p, d, Y, B): p.poly([(-13, -5), (-10, -10), (-4, -14), (0, -15.5), (4, -14), (10, -10), (13, -5), (6, -7), (-6, -7)], Y); p.curve([(-12, -6), (0, -9.5), (12, -6)], B[4]); p.oval(0, -11, 2.4, 2.4, B, 4) if d != 'u' else None
def nightcap(p, d, Y, B): p.poly([(-7.5, -5), (-6, -11), (0, -14), (7, -11), (12, -5), (12, 0), (9, -3), (7, -5)], Y); p.box(-8, -7, 15.6, 2.8, B, 4); p.oval(12, 1.4, 2.6, 2.6, B, 4)
def bonnet(p, d, Y, B): p.oval(0, -1.4, 10.6, 9.8, Y); [p.oval(x, y, 2.4, 2.4, B, 4) for x, y in ((-9.6, -2), (-8, -7), (-4, -10.4), (0.4, -11.4), (5, -10.4), (8.6, -7), (10, -2))]
def veil(p, d, Y, B): p.poly([(-6, -9), (6, -9), (10, -3), (12, 10), (8, 14), (-8, 14), (-12, 10), (-10, -3)], Y, 4); [p.oval(x, -8.4 + abs(x) * .2, 1.9, 1.9, B, 4) for x in (-6, -3, 0, 3, 6)]
def horns(p, d, Y, B):
    for s in (-1, 1): p.poly([(s * 6, -9), (s * 11, -9), (s * 13.4, -17), (s * 9.4, -12.4), (s * 6, -12.4)], B, 4)
    p.oval(0, -7, 8.4, 6.4, Y); p.box(-8.6, -6, 17.2, 2.6, Y, 4); [p.flat(x, -5.2, 1, 1, Y[1]) for x in (-6, -2, 2, 6)]
def tricorn(p, d, Y, B): p.poly([(-12, -8.6), (-5, -13), (5, -13), (12, -8.6), (6, -5), (0, -4), (-6, -5)], Y); p.line((-11, -8), (0, -4.4), B[4]); p.line((0, -4.4), (11, -8), B[4])
def peaked(p, d, Y, B): p.poly([(-9.5, -10), (-6, -14), (6, -14), (9.5, -10), (7, -7), (-7, -7)], Y); p.box(-7, -8, 14, 2.6, B); p.poly([(-7, -5.6), (7, -5.6), (5, -3.6), (-5, -3.6)] if d == 'd' else [(1, -5.8), (11, -5), (11, -3.6), (1, -4.6)] if d == 'r' else [(0, -5.6)] * 3, COAL, 1); p.oval(0, -10.6, 1.5, 1.5, GOLD, 4) if d == 'd' else None
def beret(p, d, Y, B): p.oval(1.5, -9.4, 9.4, 4.6, Y); p.box(-7, -7.6, 14, 2, B); p.line((2, -14), (3, -15.4), Y[2])
def scarfed(p, d, Y, B): p.poly([(-8.8, -1), (-8, -8), (-3, -11.6), (3, -11.6), (8, -8), (8.8, -1), (5.4, -5.4), (-5.4, -5.4)], Y); [p.oval(x, y, 1, 1, B, 4) for x, y in ((-4, -9), (1, -9.6), (6, -7))]; p.poly([(-2, -10), (-6, -16), (0, -13), (6, -16), (2, -10)], Y, 4)
def souwester(p, d, Y, B): p.oval(0, -8.4, 7.4, 5.6, Y); p.poly([(-11.5, -4), (-7, -8), (7, -8), (11.5, -4), (6, -5.6), (-6, -5.6)], Y, 4); p.line((0, -13), (0, -8), Y[2])
def flaps(p, d, Y, B): p.oval(0, -7.4, 9, 6.4, Y); p.box(-9, -6.4, 18, 3, B, 4); [p.box(x, -4, 3.4, 9, B, 4) for x in ((-10.4, 7) if d != 'r' else (-3,))]; p.oval(0, -14, 2.2, 2.2, B, 4)
def widebrim(p, d, Y, B): p.poly([(-5.6, -7), (-4.6, -14), (0, -13), (4.6, -14), (5.6, -7)], Y); p.box(-5.6, -8.6, 11.2, 2, B); p.oval(0, -6, 13, 2.6, Y)
def paperhat(p, d, Y, B): p.poly([(-7, -8), (0, -18), (7, -8)], Y, 4); p.line((0, -17), (0, -9), Y[2]); p.poly([(-13, -12), (-6, -9.6), (6, -9.6), (13, -12), (8.4, -4.6), (-8.4, -4.6)], Y, 3); p.line((-9, -7), (8.6, -7), B[4])
def bow(p, d, Y, B): p.poly([(-8, -14), (-1, -10), (-8, -6)], Y); p.poly([(8, -14), (1, -10), (8, -6)], Y, 3); p.oval(0, -10, 2.2, 2.2, Y, 4)
def posy(p, d, Y, B): [p.oval(x, -7.6 + abs(x) * .32, 2, 2, (Y, B, LINEN)[i % 3], 4) for i, x in enumerate((-7.6, -4.6, -1.6, 1.6, 4.6, 7.6))]
def flatcap(p, d, Y, B): p.poly([(-8.6, -6), (-8, -10), (-2, -13), (6, -11.6), (9, -7), (8, -5.6)], Y); p.poly([(-7, -6), (7, -6), (5, -3.8), (-5, -3.8)] if d != 'r' else [(1, -7), (12, -5.6), (11, -4), (1, -5)], Y, 2) if d != 'u' else None
def quill(p, d, Y, B): p.box(-8.4, -7.4, 16.8, 2.4, B); p.poly([(5, -6), (9, -13), (13, -19), (12, -12), (8, -6)], Y, 4); p.line((6, -6), (12, -17), Y[2])

# ---------------------------------------------------------------- faces, and things on them
def glasses(p, d, G):
    for x in ((-5, 1) if d == 'd' else (2,)): p.line((x, 0), (x + 4, 0), G[4]); p.line((x, 4), (x + 4, 4), G[4]); p.line((x, 0), (x, 4), G[4]); p.line((x + 4, 0), (x + 4, 4), G[4])
def loupe(p, d, G): x = 3 if d == 'd' else 4; p.oval(x, 1.6, 3.4, 3.4, GOLD, 3); p.oval(x, 1.6, 2, 2, ICE, 4)
def whiskers(p, d, B): x = 0 if d == 'd' else 4; p.poly([(x - 6, 4), (x - 3, 2.8), (x, 3.8), (x + 3, 2.8), (x + 6, 4), (x + 3, 6), (x, 5), (x - 3, 6)], B, 4)
def longbeard(p, d, B): x = 0 if d == 'd' else 3; p.poly([(x - 6, 3), (x, 4), (x + 6, 3), (x + 5, 9), (x, 14), (x - 5, 9)], B, 4); p.line((x - 1, 6), (x - 1, 11), B[2])

# ---------------------------------------------------------------- things carried, drawn from the hand (0, 0)
def lantern(p): p.line((0, -5), (0, 0), COAL[3]); p.box(-3, 0, 6, 7, GOLD); p.flat(-1.6, 1.4, 3.4, 4, GOLD[5]); p.glow(-2, 1, 4, 5, (255, 226, 140)); p.box(-3.4, -1.4, 6.8, 1.8, COAL)
def loaf(p): p.oval(0, 0, 6, 3.4, HONEY); [p.line((x, -2), (x + 1.4, 0), HONEY[5]) for x in (-3, 0, 3)]
def coats(p):
    for i, R in enumerate((WINE, HONEY, MOSS)): p.poly([(-4 + i * 2, -3 - i), (3 + i * 2, -3 - i), (4 + i * 2, 7 - i * 2), (-5 + i * 2, 7 - i * 2)], R)
def pages(p): p.poly([(-3, -4), (4, -5), (5, 3), (-2, 4)], LINEN, 4); [p.line((-1, y), (3, y - .5), LINEN[1]) for y in (-2, 0, 2)]; p.poly([(-2, 4), (5, 3), (3, 8), (-3, 8)], LINEN, 3)
def bucket(p): p.curve([(-4, 0), (0, -6), (4, 0)], COAL[3]); p.poly([(-4.4, 0), (4.4, 0), (3.2, 7), (-3.2, 7)], METAL); [p.poly([(x, 0), (x + 1, -4), (x + 3, 0)], ICE, 4) for x in (-3.6, 0)]
def ledger(p): p.box(-4, -4, 8, 9, WINE); p.box(-3, -3, 6, 7, WINE, 4); p.flat(-1.4, -1.4, 3, 1, GOLD[4]); p.line((-4, 5), (4, 5), LINEN[5])
def bouquet(p): [p.oval(x, y, 2.3, 2.3, R, 4) for x, y, R in ((-3, -2, ROSE_), (2.4, -3, LINEN), (0, -5, ROSE_), (0, 0, LINEN))]; p.poly([(-2, 1), (2, 1), (1, 7), (-1, 7)], MOSS)
def broom(p): p.line((0, -15), (0, 4), WOOD[4]); p.poly([(-2, 3), (2, 3), (4.4, 10), (-4.4, 10)], STRAW); p.line((-2, 4), (2, 4), WINE[3])
def spade(p): p.line((0, -13), (0, 2), WOOD[4]); p.line((-2, -13), (2, -13), WOOD[4]); p.poly([(-3.4, 1), (3.4, 1), (3.4, 6), (0, 10), (-3.4, 6)], METAL)
def scroll(p): p.poly([(-5, 2), (5, -5), (7, -2), (-3, 5)], CREAM, 4); p.line((-1, 0), (2, 3), WINE[3])
def chisel(p): p.line((0, -4), (0, 5), WOOD[4]); p.box(-3.6, -6, 7.2, 4, COAL, 4)
def umbrella(p): p.line((0, -2), (0, 9), WOOD[3]); p.poly([(-2, -7), (2, -7), (3, 5), (0, 7), (-3, 5)], PLUM); p.line((0, -10), (0, -7), COAL[4]); p.curve([(0, 9), (3, 11), (3, 8)], WOOD[4])
def camera(p): [p.line((0, 0), (x, 9), WOOD[4]) for x in (-4, 0, 4)]; p.box(-5, -7, 10, 8, WOOD, 3); p.oval(0, -3, 3, 3, COAL, 3); p.oval(0, -3, 1.6, 1.6, ICE, 4)
def pole(p): p.line((0, -17), (0, 10), WOOD[4]); p.line((1, -17), (1, 10), WOOD[2])
def bell(p): p.line((0, -4), (0, 0), WOOD[3]); p.poly([(-1.6, -1), (1.6, -1), (3.6, 5), (-3.6, 5)], GOLD); p.flat(-.6, 5, 2, 1.6, GOLD[2])
def fan(p): p.poly([(0, 4), (-7, -3), (-4, -7), (0, -8), (4, -7), (7, -3)], ROSE_, 4); [p.line((0, 4), (x, y), WINE[3]) for x, y in ((-4, -6), (0, -7), (4, -6))]
def watch(p): p.line((-5, -4), (0, 0), GOLD[3]); p.oval(0, 2, 3.8, 3.8, GOLD); p.oval(0, 2, 2.4, 2.4, LINEN, 5); p.line((0, 2), (0, .4), COAL[1]); p.line((0, 2), (-1.6, 1.6), COAL[1])
def ticket(p): p.box(-3, -2, 7, 5, HONEY, 4); p.line((-1, 0), (2, 0), WINE[2]); p.box(4, -1, 2, 2, COAL, 4)
def notebook(p): p.box(-3.4, -4, 7, 8, COAL, 2); p.box(-2.4, -3, 5, 6, LINEN, 4); p.line((3, -5), (6, 2), GOLD[4])
def key(p): p.oval(0, -4, 3, 3, GOLD, 4); p.oval(0, -4, 1.3, 1.3, COAL, 1); p.line((0, -1), (0, 6), GOLD[4]); p.line((0, 5), (2.6, 5), GOLD[4]); p.line((0, 3), (2, 3), GOLD[4])
def ribbonstick(p): p.line((0, -9), (0, 3), WOOD[4]); p.curve([(0, -9), (7, -12), (6, -5)], ROSE_[4]); p.curve([(6, -5), (4, -1), (9, 0)], ROSE_[3])

E = dict(blue=BLUE, gold=GOLD, pink=PINK, teal=TEAL, violet=PURPLE, white=WHITE, amber=ORANGE, green=GREEN)
def look(hood, eye, hat=None, item=None, on=None, tip=1, **k):
    return dict(kind='shade', skin=cloth(hood), eye=E[eye], robe='floor', floaty=1, top=k.pop('top', None) or cloth(hood), trim=WHITE, cap=hat, item=item, on=on, tip=tip, **k)
def X(**k): return dict(extras=k)
WHO = dict(
  dancer=look('d2a6ec', 'pink', (posy, ROSE_, HONEY), ribbonstick, tip=0, **X(scarf=ROSE_)),
  mason=look('86c0cc', 'teal', (flatcap, SLATE, SLATE), chisel, (whiskers, LINEN), wide=1, **X(apron=LINEN, strap=SLATE)),
  aldous=look('8fa0ee', 'gold', None, coats, small=1, **X(tie=WINE)),
  mayor=look('9098c4', 'blue', (bicorne, NAVY, GOLD), bell, (whiskers, LINEN), wide=1, **X(cape=WINE, medal=GOLD, collar=LINEN)),
  baker=look('ccd2f0', 'amber', (toque, LINEN, LINEN), loaf, wide=1, **X(apron=LINEN, scarf=RUST)),
  bride=look('eef2ff', 'pink', (veil, LINEN, ROSE_), bouquet, tip=0, top=LINEN, **X(lace=WHITE)),
  groom=look('7f8cc0', 'pink', (bowler, WINE, LINEN), bucket, top=dull('4e5690'), **X(tie=LINEN)),
  bestman=look('a4b4e4', 'gold', (tophat, SLATE, WINE), pages, top=SLATE, **X(tie=HONEY, buttons=GOLD)),
  watchman=look('7088c8', 'gold', (tricorn, NAVY, GOLD), lantern, wide=1, **X(cape=NAVY, belt=COAL)),
  child=look('a8e0f0', 'gold', (paperhat, LINEN, RED), None, tip=0, child=1, **X(scarf=RED)),
  forecaster=look('8cc4e6', 'blue', (flaps, SEA, LINEN), umbrella, **X(scarf=HONEY)),
  cartographer=look('b8c8a8', 'green', (quill, LINEN, MOSS), scroll, (glasses, METAL), **X(strap=WOOD, coat=MOSS)),
  critic=look('988cb8', 'violet', (beret, PLUM, COAL), notebook, (glasses, GOLD), small=1, **X(scarf=PLUM, coat=COAL)),
  taxman=look('a0a8b8', 'white', (bowler, COAL, COAL), ledger, (glasses, METAL), **X(coat=SLATE, tie=RUST)),
  singer=look('f0b4c8', 'violet', (horns, METAL, CREAM), fan, wide=1, top=WINE, **X(pads=GOLD, medal=GOLD)),
  keeper=look('a8c4d8', 'amber', (souwester, HONEY, HONEY), lantern, (longbeard, LINEN), top=HONEY, **X(buttons=COAL)),
  digger=look('8c90a8', 'green', (widebrim, COAL, MOSS), spade, **X(coat=dull('5c5a78'), scarf=MOSS)),
  twin=look('c8a8f4', 'teal', (bow, ROSE_, ROSE_), None, tip=0, child=1, **X(apron=LINEN)),
  conductor=look('88a0d4', 'green', (peaked, NAVY, RUST), ticket, (whiskers, COAL), top=NAVY, **X(buttons=GOLD, strap=RUST)),
  schoolma=look('b8b0dc', 'violet', (mortar, COAL, GOLD), bell, (glasses, GOLD), **X(cape=COAL, collar=LINEN)),
  clockmaker=look('d4c8b4', 'blue', None, watch, (loupe, None), small=1, **X(bib=RUST, belt=WOOD)),
  sweeper=look('9cc8b8', 'gold', (scarfed, RUST, HONEY), broom, tip=0, **X(apron=MOSS)),
  ferryman=look('78b0c8', 'white', (boater, STRAW, SEA), pole, (whiskers, LINEN), top=LINEN, **X(stripes=SEA)),
  photographer=look('b49cc4', 'teal', None, camera, tip=2, **X(coat=PLUM, scarf=LINEN)),
  mother=look('c4b8d0', 'amber', (nightcap, PLUM, HONEY), key, **X(apron=ROSE_, scarf=HONEY)))

def shade_head(c, d, blink, L, dy):
    """The hood, its two lights, and the hat."""
    H, Ey = L['skin'], L['eye']; k = Pen(c, 0, -19 + dy, 1); veiled = L['cap'] and L['cap'][0] in (veil, bonnet)
    if veiled: L['cap'][0](k, d, *L['cap'][1:])
    if L['tip'] == 1 and not L['cap']: c.poly([(-3, -26 + dy), (-1, -31 + dy), (3, -32 + dy), (2, -26 + dy)], H[3]); c.line(-2, -27 + dy, 0, -31 + dy, H[4])
    if L['tip'] == 2: [c.poly([(s * 2, -25 + dy), (s * 9, -30 + dy), (s * 8, -21 + dy)], H[3 if s < 0 else 2]) for s in (-1, 1)]
    if veiled: c.ball(0, -18 + dy, 7.4, 7, H)
    else: c.ball(0, -19 + dy, 8.4, 8, H)
    if d != 'u':
        x = 0 if d == 'd' else 4; w = 5.6 if d == 'd' else 3.8; c.el(x, -17.5 + dy, w + 1, 5.6, H[1]); c.el(x, -17.5 + dy, w, 4.7, INDIGO[0]); c.fill(oval(x, -17.5 + dy, w + 1, 5.6) & ~oval(x, -17 + dy, w + 1, 5.6), H[5])
        for X_ in ((-4, 2) if d == 'd' else (4,)):
            if blink: c.r(X_, -17 + dy, 2, 1, Ey[3])
            else: c.r(X_, -19 + dy, 2, 3, Ey[4]); c.p(X_, -19 + dy, WHITE[5]); c.glowr(X_, -19 + dy, 2, 3, Ey[4])
        if L['on']: L['on'][0](k, d, L['on'][1])
    elif not L['cap']: c.line(0, -25 + dy, 0, -13 + dy, H[2]); c.line(-1, -24 + dy, -1, -14 + dy, H[4])
    if L['cap'] and not veiled: o = C(); L['cap'][0](Pen(o, 0, -19 + dy, 1), d, *L['cap'][1:]); over(c, o)
    elif L['cap'][0] is veil if L['cap'] else False: [k.oval(x, -7.6 + abs(x) * .2, 1.7, 1.7, L['cap'][2], 4) for x in (-6, -3, 0, 3, 6)]
P.HEADS['shade'] = shade_head

def carrying(L):
    """The figure, with whatever it has in its hand: in front of it, or behind when it's walking away."""
    f = P.person(dict(L))
    def fn(c, fr):
        row, i = divmod(fr, 12); d = 'durr'[row]; o = C(); f(o, fr)
        if L['item']:
            dy = [-1, -2, -2, -1, 0, 0, 0, -1][i] if i < 8 else [-1, 0, -1, -1][i - 8]; w = 1 if L.get('wide') else 0
            t = C(); L['item'](Pen(t, {'d': 8 + w, 'u': -8 - w, 'r': 6}[d], -6 + dy, 1)); t = mirror(t) if row == 2 else t
            if d == 'u': b = C(); b.put(t); over(b, o); o = b
            else: over(o, t)
        c.put(o)
    return fn

def portrait(c, L):
    o = C(); H, Ey = L['skin'], L['eye']; K = 2.3; k = Pen(o, 0, -31, K); cap = L['cap']; veiled = cap and cap[0] in (veil, bonnet)
    if cap and cap[0] is veil: cap[0](k, 'd', *cap[1:])
    bust(o, dict(L, extras={q: v for q, v in L.get('extras', {}).items()})); neck(o, dict(L, kind='ghost'))
    m = oval(0, -31, 18, 16.5)
    if L['tip'] == 1 and not cap: m |= polygon([(-8, -45), (-2, -52), (6, -55), (4, -50), (10, -44)])
    if L['tip'] == 2: m |= polygon([(-7, -45), (-20, -54), (-17, -36)]) | polygon([(7, -45), (20, -54), (17, -36)])
    lump(o, m, H, lo=5); o.curve([(-14, -35), (-11, -43), (-4, -46)], H[5], 2); o.curve([(14, -39), (17, -31), (14, -22)], H[1])
    q = C(); q.el(0, -28, 13.4, 11.8, H[1]); q.fill(oval(0, -28, 13.4, 11.8) & ~oval(.8, -27, 13.4, 11.8), H[5]); q.el(0, -27.6, 12, 10.6, INDIGO[0]); q.fill(oval(0, -27.6, 12, 10.6) & (YY > -23), INDIGO[1]); o.put(q)
    n = sum(map(ord, str(sorted(L.get('extras', {}))))) % 3
    for x in (-8, 4): m = oval(x + 2, -28, 2.6, (7, 6, 5)[n] / 2 + .4); o.fill(m, Ey[4]); o.fill(m & ~sh(m, 0, 2), Ey[5]); o.fill(m & ~sh(m, 0, -1), Ey[3]); o.p(x + 1, -29, WHITE[5]); o.p(x + 1, -30, WHITE[5]); o.glow(m, Ey[4])
    if not L['on'] or L['on'][0] in (glasses, loupe): o.r(-2, -21, 1, 1, Ey[3]); o.r(-1, -20, 3, 1, Ey[3]); o.r(2, -21, 1, 1, Ey[3])
    if L['on']: t = C(); L['on'][0](Pen(t, 0, -31, K), 'd', L['on'][1]); over(o, t)
    if cap and cap[0] is veil: [Pen(o, 0, -31, K).oval(x, -7 + abs(x) * .2, 1.8, 1.8, cap[2], 4) for x in (-6, -3, 0, 3, 6)]
    elif cap: t = C(); cap[0](Pen(t, 0, -31, K * (.8 if cap[0] in (tophat, paperhat) else .92)), 'd', *cap[1:]); over(o, t)
    o.a[OY - 5:] = 0; o.g[OY - 5:] = 0; c.put(o)

for n, L in WHO.items():
    art('c_b_' + n, 'barnard', frames=48, shadow=None)(P.squash(carrying(L)) if L.get('child') else carrying(L))
    art('p_b_' + n, 'barnard', shadow=None)(lambda c, L=L: portrait(c, L))

# ---- the cat: the same in every way, except that you can see the wall through the idea of it
FUR = cloth('b4c8f4')
@art('c_b_cat', 'barnard', frames=48, shadow=None)
def cat(c, fr):
    row, i = divmod(fr, 12); d = 'durr'[row]; o = C(); w = i < 8; s = [0, 1, 2, 1, 0, -1, -2, -1][i] if w else 0; t = [0, 1, 1, 0, 0, -1, -1, 0][i] if w else [0, 1, 0, 0][i - 8]; b = i == 11; F = FUR
    def lights(xs, y):
        for x in xs: o.r(x, y + b, 2, 1 if b else 2, GOLD[3] if b else GOLD[4]); (o.p(x, y, WHITE[5]), o.glowr(x, y, 2, 2, GOLD[4])) if not b else None
    if d == 'r':
        o.curve([(-7, -5), (-13, -7), (-12 + t, -15)], F[3], 3); o.curve([(-7, -6), (-13, -8), (-13 + t, -15)], F[4])
        for x, q in ((-6, s), (-3, -s), (3, s), (6, -s)): o.r(x + q - 1, -4, 2, 4, F[2 if x in (-3, 6) else 3])
        o.ball(0, -6.5, 8.4, 4.4, F, False); o.ball(8, -11, 5.2, 4.8, F); [o.poly([(x - 2, -14), (x, -19), (x + 2, -14)], F[k]) for x, k in ((6, 2), (10, 3))]; lights((9,), -12); o.p(13, -10, PINK[4])
    else:
        o.curve([(5, -3), (12, -4), (11 + t, -12)], F[2], 3); o.ball(0, -5.5, 6, 5.6, F, False); [o.r(x, -2 - (w and (q == (s > 0))), 3, 2, F[4]) for q, x in ((0, -4), (1, 1))]
        o.ball(0, -12 + t * .3, 6.4, 5.4, F); [o.poly([(x - 2.6, -15), (x + z, -21), (x + 2.6, -15)], F[3 if z < 0 else 2]) for x, z in ((-4, -1), (4, 1))]
        if d == 'd': [o.poly([(x - 1, -16), (x + z, -19), (x + 1, -16)], PINK[4]) for x, z in ((-4, -.5), (4, .5))]; lights((-4, 2), -13); o.p(0, -10, PINK[4]); o.p(-1, -10, PINK[3])
        else: o.line(0, -16, 0, -8, F[2])
    o.a[OY - 1:, ::3] = 0; c.put(mirror(o) if row == 2 else o)
@art('p_b_cat', 'barnard', shadow=None)
def catface(c):
    F = FUR; o = C(); mass(o, polygon([(-12, -20), (12, -20), (17, -5), (-17, -5)]), F, lo=4)
    for s in (-1, 1): mass(o, polygon([(s * 5, -42), (s * 16, -56), (s * 19, -34)]), F, lo=2); o.poly([(s * 9, -42), (s * 15, -51), (s * 16, -38)], PINK[4])
    m = oval(0, -31, 20, 15); lump(o, m, F, lo=5); o.curve([(-14, -36), (-9, -42), (-3, -44)], F[5], 2)
    for x in (-11, 5): e = oval(x + 3, -32, 4, 4.4); o.fill(e, GOLD[4]); o.fill(e & (YY < -34), GOLD[5]); o.r(x + 2, -35, 2, 7, INK); o.glow(e, GOLD[4])
    o.m(-2, -26, ['ppp', '.p.'], dict(p=PINK[3])); o.line(-1, -24, -4, -22, F[1]); o.line(-1, -24, 2, -22, F[1]); [o.line(s * 10, y, s * 22, y - 1, F[5]) for s in (-1, 1) for y in (-26, -23)]; o.a[OY - 5:] = 0; c.put(o)
